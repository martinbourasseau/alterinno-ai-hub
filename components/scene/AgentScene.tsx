"use client";

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { BarChart3, Check, FileText, ListChecks } from "lucide-react";
import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AgentFigure } from "@/components/agents/AgentFigure";
import { AGENTS, agentById, type AgentId } from "@/lib/data";
import { useHub } from "@/lib/store";
import { NODES, type Pt } from "./sceneMap";
import { AGENT_ZONE_OF, IsoBase, PROPS, ROOMS, deskRect } from "./IsoDecor";
import { ISO, P, depth } from "./iso";
import type { ActorState, Transfer } from "./useDirector";

const FIG = 40; // largeur du personnage (px, échelle scène)
const FIG_H = (FIG * 64) / 48;

/** Ordre d'empilement commun au mobilier et aux personnages (profondeur de la vue 3D). */
const zOf = (d: number) => Math.round(d * 2) + 10;

/* ------------------------------------------------------------------ Bulles d'état */

function StatusBubble({ state, accent }: { state: ActorState["state"]; accent: string }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence mode="wait">
      {state === "working" && (
        <motion.div key="w" initial={{ opacity: 0, y: 4, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="flex h-[16px] items-end gap-[2px] rounded-full border border-line bg-white px-[6px] pb-[4px] pt-[3px] shadow-card">
          {[0, 1, 2].map((i) => (
            <motion.span key={i} className="block w-[2.5px] rounded-full" style={{ backgroundColor: accent, height: 7 }} animate={reduce ? {} : { scaleY: [0.4, 1, 0.5, 0.9, 0.4] }} transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18 }} />
          ))}
        </motion.div>
      )}
      {state === "interacting" && (
        <motion.div key="i" initial={{ opacity: 0, y: 4, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="relative flex h-[17px] items-center gap-[3px] rounded-[9px] border border-line bg-white px-[6px] shadow-card">
          {[0, 1, 2].map((i) => (
            <motion.span key={i} className="block h-[3.5px] w-[3.5px] rounded-full bg-ink" animate={reduce ? {} : { opacity: [0.25, 1, 0.25] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }} />
          ))}
          <span className="absolute -bottom-[3px] left-[8px] h-[5px] w-[5px] rotate-45 border-b border-r border-line bg-white" />
        </motion.div>
      )}
      {state === "completed" && (
        <motion.div key="c" initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ type: "spring", stiffness: 420, damping: 16 }} className="relative grid h-[18px] w-[18px] place-items-center rounded-full bg-teal text-white shadow-card">
          <Check size={11} strokeWidth={3} />
          {!reduce && <motion.span className="absolute inset-0 rounded-full border-2 border-teal" initial={{ scale: 1, opacity: 0.7 }} animate={{ scale: 2.4, opacity: 0 }} transition={{ duration: 0.9 }} />}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ Acteur */

const Actor = memo(function Actor({
  id,
  actor,
  onArrive,
  highlight,
  demo,
}: {
  id: AgentId;
  actor: ActorState;
  onArrive: (id: AgentId) => void;
  highlight: boolean;
  demo: boolean;
}) {
  const a = agentById(id);
  const { setOpenAgent } = useHub();
  const last = actor.path[actor.path.length - 1];
  const x = useMotionValue(last.x);
  const y = useMotionValue(last.y);
  // plan → écran (vue 3D en coupe)
  const sx = useTransform([x, y], ([a, b]: number[]) => P(a, b)[0]);
  const sy = useTransform([x, y], ([a, b]: number[]) => P(a, b)[1]);
  const z = useTransform([x, y], ([a, b]: number[]) => zOf(depth(a, b)));
  const [facing, setFacing] = useState<1 | -1>(1);
  const [hover, setHover] = useState(false);
  const arriveRef = useRef(onArrive);
  arriveRef.current = onArrive;

  useEffect(() => {
    let prev = sx.get();
    return sx.on("change", (v) => {
      if (Math.abs(v - prev) > 0.4) setFacing(v < prev ? -1 : 1);
      prev = v;
    });
  }, [sx]);

  useEffect(() => {
    if (actor.moveKey === 0 || actor.path.length < 2) return;
    const pts = actor.path;
    if (actor.duration <= 0) {
      x.set(pts[pts.length - 1].x);
      y.set(pts[pts.length - 1].y);
      arriveRef.current(id);
      return;
    }
    // temps cumulés proportionnels aux distances → vitesse constante
    const seg = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
    const total = seg.reduce((s, v) => s + v, 0) || 1;
    let acc = 0;
    const times = [0, ...seg.map((s) => (acc += s) / total)];
    const opts = { duration: actor.duration, times, ease: "linear" as const };
    const cx = animate(x, pts.map((p) => p.x), opts);
    const cy = animate(y, pts.map((p) => p.y), opts);
    let cancelled = false;
    Promise.all([cx, cy]).then(() => {
      if (!cancelled) arriveRef.current(id);
    });
    return () => {
      cancelled = true;
      cx.stop();
      cy.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actor.moveKey]);

  const showRing = highlight || demo;

  return (
    <motion.div className="absolute left-0 top-0" style={{ x: sx, y: sy, zIndex: z }}>
      <div className="absolute" style={{ left: -FIG / 2, top: -FIG_H + 2, width: FIG, height: FIG_H }}>
        {showRing && (
          <motion.div
            className="absolute left-1/2 rounded-full"
            style={{ bottom: -6, width: 46, height: 14, marginLeft: -23, border: `1.5px solid ${a.accent}`, backgroundColor: `${a.accent}1a` }}
            animate={{ scale: [1, 1.12, 1], opacity: [0.9, 0.5, 0.9] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        )}
        <button
          type="button"
          onClick={() => setOpenAgent(id)}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          className="relative block cursor-pointer rounded-lg outline-none transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-teal/60"
          aria-label={`Ouvrir la fiche de ${a.name} — ${actor.label}`}
        >
          <AgentFigure id={id} state={actor.state} size={FIG} facing={facing} />
        </button>
        <div className="pointer-events-none absolute left-1/2 top-[-22px] flex -translate-x-1/2 justify-center">
          <StatusBubble state={actor.state} accent={a.id === "strategy" ? "#FFD333" : a.accent} />
        </div>
        <AnimatePresence>
          {hover && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="pointer-events-none absolute bottom-[calc(100%+26px)] left-1/2 z-10 w-max -translate-x-1/2 rounded-lg bg-ink px-2.5 py-1.5 text-center text-white shadow-float"
            >
              <p className="font-display text-[11px] font-semibold tracking-wide">{a.name}</p>
              <p className="text-[10.5px] text-white/70">{actor.state === "walking" ? `En route · ${actor.label}` : actor.label}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {(actor.state === "walking" || !actor.node.startsWith("S_")) && <div
        className="pointer-events-none absolute left-1/2 top-[6px] -translate-x-1/2 whitespace-nowrap rounded-full border bg-white/95 px-[6px] py-[1px] font-display text-[9px] font-semibold tracking-[0.08em] text-ink shadow-card"
        style={{ borderColor: highlight ? a.accent : "#E8E9E8" }}
      >
        {a.name}
      </div>}
    </motion.div>
  );
});

/* ------------------------------------------------------------------ Transfert */

function Packet({ t }: { t: Transfer }) {
  const Icon = t.kind === "doc" ? FileText : t.kind === "chart" ? BarChart3 : ListChecks;
  const reduce = useReducedMotion();
  const [fx0, fy0] = P(t.from.x, t.from.y);
  const [tx0, ty0] = P(t.to.x, t.to.y);
  const fy = fy0 - FIG_H - 16;
  const ty = ty0 - FIG_H - 16;
  const midY = Math.min(fy, ty) - 34;
  const from = { x: fx0 };
  const to = { x: tx0 };
  return (
    <motion.div
      key={t.key}
      className="pointer-events-none absolute left-0 top-0 grid h-[24px] w-[24px] place-items-center rounded-[7px] border border-line bg-white text-teal-ink shadow-float"
      style={{ zIndex: 2000, marginLeft: -12, marginTop: -12 }}
      initial={{ x: from.x, y: fy, opacity: 0, scale: 0.6 }}
      animate={reduce ? { x: to.x, y: ty, opacity: [0, 1, 0], scale: 1 } : { x: [from.x, (from.x + to.x) / 2, to.x], y: [fy, midY, ty], opacity: [0, 1, 1, 0], scale: [0.6, 1, 1, 0.7] }}
      transition={{ duration: reduce ? 1.2 : 1.6, ease: "easeInOut", times: reduce ? undefined : [0, 0.5, 1] }}
    >
      <Icon size={13} strokeWidth={2.2} />
    </motion.div>
  );
}

/* ------------------------------------------------------------------ Scène */

export function AgentScene({
  actors,
  transfer,
  zone,
  onArrive,
  showRoutes,
}: {
  actors: Record<AgentId, ActorState>;
  transfer: Transfer | null;
  zone?: string;
  onArrive: (id: AgentId) => void;
  showRoutes: boolean;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const { openAgent, demoAgent } = useHub();
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1.2, e.contentRect.width / ISO.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const walking = AGENTS.filter((a) => actors[a.id].state === "walking");

  return (
    <div ref={wrap} className="iso-scene relative w-full overflow-hidden rounded-[12px]" style={{ height: ISO.height * scale }}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: ISO.width, height: ISO.height, transform: `scale(${scale})` }}>
        {/* Dalle, sols, murs du fond */}
        <svg className="absolute inset-0" width={ISO.width} height={ISO.height} viewBox={`0 0 ${ISO.width} ${ISO.height}`} style={{ overflow: "visible", zIndex: 0 }} aria-hidden>
          <IsoBase zone={zone} />
        </svg>

        {/* Trajectoires au sol */}
        {showRoutes && (
          <svg className="pointer-events-none absolute inset-0" width={ISO.width} height={ISO.height} style={{ zIndex: 1 }} aria-hidden>
            {walking.map((a) => {
              const pts = actors[a.id].path.map((pt: Pt) => P(pt.x, pt.y));
              const end = pts[pts.length - 1];
              const c = a.id === "strategy" ? "#73777C" : a.accent;
              return (
                <g key={`${a.id}-${actors[a.id].moveKey}`}>
                  <motion.polyline
                    points={pts.map(([px, py]) => `${px},${py}`).join(" ")}
                    fill="none"
                    stroke={c}
                    strokeOpacity={0.55}
                    strokeWidth={1.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.6 }}
                  />
                  <circle cx={end[0]} cy={end[1]} r={3.5} fill="#fff" stroke={c} strokeWidth={1.5} />
                </g>
              );
            })}
          </svg>
        )}

        {/* Mobilier, cloisons : chaque élément porte sa profondeur */}
        {PROPS.map((pr) => (
          <svg key={pr.key} className="pointer-events-none absolute left-0 top-0" width={1} height={1} style={{ overflow: "visible", zIndex: zOf(pr.d) }} aria-hidden>
            {pr.el}
          </svg>
        ))}

        {/* Voyant d'activité des postes */}
        {AGENTS.map((a) => {
          const r = deskRect(a.id);
          const on = actors[a.id].node === `S_${a.id}` && actors[a.id].state === "working";
          const [lx, ly] = P(r.x + r.w / 2 + 14, r.y + 5, 37);
          return (
            <motion.span
              key={`led-${a.id}`}
              className="pointer-events-none absolute block h-[4px] w-[4px] rounded-full"
              style={{ left: lx - 2, top: ly - 2, zIndex: zOf(depth(r.x + r.w / 2, r.y + r.d / 2)) + 1, backgroundColor: a.id === "strategy" ? "#FFD333" : a.accent }}
              animate={on && !reduce ? { opacity: [1, 0.25, 1] } : { opacity: 0.35 }}
              transition={{ duration: 1.2, repeat: on ? Infinity : 0 }}
            />
          );
        })}

        {AGENTS.map((a) => (
          <Actor key={a.id} id={a.id} actor={actors[a.id]} onArrive={onArrive} highlight={openAgent === a.id} demo={demoAgent === a.id} />
        ))}

        <RoomLabels actors={actors} zone={zone} />

        <AnimatePresence>{transfer && <Packet key={transfer.key} t={transfer} />}</AnimatePresence>
      </div>
    </div>
  );
}

/** Étiquettes de pièces reliées au sol, avec les agents présents (comme la maquette de référence). */
function RoomLabels({ actors, zone }: { actors: Record<AgentId, ActorState>; zone?: string }) {
  return (
    <svg className="pointer-events-none absolute inset-0" width={ISO.width} height={ISO.height} style={{ overflow: "visible", zIndex: 4000 }} aria-hidden>
      {ROOMS.map((room) => {
        const [ax, ay] = room.anchor;
        const [fx, fy] = P(ax, ay, 0);
        const [tx, ty] = P(ax, ay, 64);
        const present = AGENTS.filter((a) => AGENT_ZONE_OF(actors[a.id].node) === room.id && actors[a.id].state !== "walking");
        const title = room.label.toUpperCase();
        const sub = present.length ? present.map((a) => a.name).join(" · ") : "Libre";
        const w = Math.max(title.length * 6.6, sub.length * 6.4 + 18) + 26;
        const h = 38;
        const active = zone === room.id;
        return (
          <g key={room.id}>
            <line x1={fx} y1={fy} x2={tx} y2={ty} stroke="#202124" strokeOpacity={0.35} strokeWidth={0.9} />
            <circle cx={fx} cy={fy} r={2.6} fill="#FFFFFF" stroke="#202124" strokeOpacity={0.5} strokeWidth={0.9} />
            <g transform={`translate(${tx - 14} ${ty - h})`}>
              <rect width={w} height={h} rx={9} fill={active ? "#202124" : "#FFFFFF"} fillOpacity={active ? 0.95 : 0.94} stroke={active ? "#202124" : "#E8E9E8"} />
              <circle cx={13} cy={14} r={3.2} fill={room.dot} />
              <text x={22} y={17.5} fontSize={10} fontWeight={600} letterSpacing={1.1} fontFamily="Archivo" fill={active ? "#FFFFFF" : "#202124"}>{title}</text>
              {present.length > 0 ? (
                present.slice(0, 3).map((a, i) => <rect key={a.id} x={10 + i * 5} y={24} width={7} height={7} rx={2} fill={a.id === "strategy" ? "#202124" : a.accent} stroke="#fff" strokeWidth={0.8} />)
              ) : (
                <circle cx={13.5} cy={27.5} r={3} fill="none" stroke="#A9ADB1" strokeWidth={1} />
              )}
              <text x={present.length > 1 ? 14 + present.slice(0, 3).length * 5 + 6 : 22} y={31} fontSize={9.5} fontWeight={500} fontFamily="Manrope" fill={active ? "#D9DCDA" : "#73777C"}>{sub}</text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export { NODES };
