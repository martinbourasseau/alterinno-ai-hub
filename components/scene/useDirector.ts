"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AGENTS, type AgentId } from "@/lib/data";
import type { FigureState } from "@/components/agents/AgentFigure";
import { BEATS, DEFAULT_LABEL, HOME, NODES, OPENING, pathLength, route, type Beat, type Pt } from "./sceneMap";

export const SPEED = 115; // px / s

export interface ActorState {
  node: string;
  path: Pt[];
  duration: number;
  moveKey: number;
  state: FigureState;
  target: Exclude<FigureState, "walking">;
  label: string;
}

export interface FeedItem {
  id: number;
  agent: AgentId;
  text: string;
  at: Date;
}

export interface Transfer {
  key: number;
  from: Pt;
  to: Pt;
  kind: "doc" | "chart" | "list";
}

const ids = AGENTS.map((a) => a.id);

function initialActors(): Record<AgentId, ActorState> {
  return Object.fromEntries(
    ids.map((id) => [id, { node: HOME[id], path: [NODES[HOME[id]]], duration: 0, moveKey: 0, state: "working", target: "working", label: DEFAULT_LABEL[id] }]),
  ) as Record<AgentId, ActorState>;
}

export function useDirector({ paused, reduced, demoAgent }: { paused: boolean; reduced: boolean; demoAgent: AgentId | null }) {
  const [actors, setActors] = useState<Record<AgentId, ActorState>>(initialActors);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [beatIndex, setBeatIndex] = useState(-1);
  const [transfer, setTransfer] = useState<Transfer | null>(null);
  const [zone, setZone] = useState<Beat["zone"]>();

  const actorsRef = useRef(actors);
  actorsRef.current = actors;
  const pending = useRef<Set<AgentId>>(new Set());
  const beatRef = useRef<Beat | null>(null);
  const timers = useRef<number[]>([]);
  const feedId = useRef(0);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const demoRef = useRef(demoAgent);
  demoRef.current = demoAgent;
  const nextRef = useRef<() => void>(() => {});
  const waiting = useRef(false);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const pushFeed = useCallback((items: { agent: AgentId; text: string }[]) => {
    setFeed((f) => [...items.map((i) => ({ ...i, id: ++feedId.current, at: new Date() })), ...f].slice(0, 30));
  }, []);

  const maybeTransfer = useCallback(() => {
    const beat = beatRef.current;
    if (!beat?.transfer) return;
    const { from, to, kind } = beat.transfer;
    if (pending.current.has(from) || pending.current.has(to)) return;
    const a = NODES[actorsRef.current[from].node];
    const b = NODES[actorsRef.current[to].node];
    later(() => setTransfer({ key: Date.now(), from: a, to: b, kind }), 500);
  }, []);

  const scheduleNext = useCallback(() => {
    const beat = beatRef.current;
    if (!beat || pending.current.size > 0 || waiting.current) return;
    waiting.current = true;
    later(() => {
      waiting.current = false;
      if (pausedRef.current) return;
      nextRef.current();
    }, beat.dwell * 1000);
  }, []);

  /** Appelé par chaque acteur lorsqu'il arrive à destination. */
  const arrive = useCallback(
    (id: AgentId) => {
      setActors((prev) => {
        const a = prev[id];
        if (a.state !== "walking") return prev;
        return { ...prev, [id]: { ...a, state: a.target } };
      });
      const target = actorsRef.current[id].target;
      if (target === "completed") {
        later(() => {
          setActors((prev) => (prev[id].state === "completed" ? { ...prev, [id]: { ...prev[id], state: "working", target: "working", label: DEFAULT_LABEL[id] } } : prev));
        }, 2800);
      }
      pending.current.delete(id);
      maybeTransfer();
      scheduleNext();
    },
    [maybeTransfer, scheduleNext],
  );

  const playBeat = useCallback(
    (beat: Beat) => {
      beatRef.current = beat;
      setTransfer(null);
      setZone(beat.zone);
      pushFeed(beat.feed);
      const next = { ...actorsRef.current };
      pending.current = new Set();
      for (const id of ids) {
        let asg = beat.assign[id];
        if (demoRef.current === id) asg = { node: HOME[id], state: "working", label: "Démonstration en cours" };
        if (!asg) continue;
        const cur = next[id];
        const nodes = route(cur.node, asg.node);
        const pts = nodes.map((n) => NODES[n]);
        if (nodes.length <= 1) {
          next[id] = { ...cur, state: asg.state, target: asg.state, label: asg.label };
          if (asg.state === "completed") {
            later(() => setActors((p) => (p[id].state === "completed" ? { ...p, [id]: { ...p[id], state: "working", target: "working", label: DEFAULT_LABEL[id] } } : p)), 2800);
          }
          continue;
        }
        pending.current.add(id);
        next[id] = {
          node: asg.node,
          path: pts,
          duration: reduced ? 0 : pathLength(pts) / SPEED,
          moveKey: cur.moveKey + 1,
          state: "walking",
          target: asg.state,
          label: asg.label,
        };
      }
      actorsRef.current = next;
      setActors(next);
      maybeTransfer();
      scheduleNext();
    },
    [pushFeed, reduced, maybeTransfer, scheduleNext],
  );

  const beatIdx = useRef(-1);
  nextRef.current = () => {
    const n = (beatIdx.current + 1) % BEATS.length;
    beatIdx.current = n;
    setBeatIndex(n);
    playBeat(BEATS[n]);
  };

  // démarrage
  useEffect(() => {
    playBeat(OPENING);
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // reprise après pause
  useEffect(() => {
    if (!paused && !waiting.current && pending.current.size === 0 && beatRef.current) {
      waiting.current = true;
      later(() => {
        waiting.current = false;
        nextRef.current();
      }, 800);
    }
  }, [paused]);

  // démonstration lancée depuis une fiche : l'agent rejoint son poste
  useEffect(() => {
    if (!demoAgent) return;
    const cur = actorsRef.current[demoAgent];
    const nodes = route(cur.node, HOME[demoAgent]);
    const pts = nodes.map((n) => NODES[n]);
    if (nodes.length <= 1) {
      setActors((p) => ({ ...p, [demoAgent]: { ...p[demoAgent], state: "working", target: "working", label: "Démonstration en cours" } }));
      return;
    }
    pending.current.add(demoAgent);
    setActors((p) => ({
      ...p,
      [demoAgent]: { node: HOME[demoAgent], path: pts, duration: reduced ? 0 : pathLength(pts) / SPEED, moveKey: p[demoAgent].moveKey + 1, state: "walking", target: "working", label: "Démonstration en cours" },
    }));
  }, [demoAgent, reduced]);

  return { actors, feed, beatIndex, transfer, zone, arrive, total: BEATS.length };
}
