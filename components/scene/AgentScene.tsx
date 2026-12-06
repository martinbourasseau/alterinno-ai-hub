"use client";

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { BarChart3, Check, FileText, ListChecks } from "lucide-react";
import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AgentFigure } from "@/components/agents/AgentFigure";
import { AGENTS, agentById, type AgentId } from "@/lib/data";
import { useHub } from "@/lib/store";
import { DESKS, NODES, SCENE_H, SCENE_W, type Pt } from "./sceneMap";
import type { ActorState, Transfer } from "./useDirector";

const FIG = 44; // largeur du personnage (px, échelle scène)
const FIG_H = (FIG * 64) / 48;

/* ------------------------------------------------------------------ Décor */

function Floor({ zone }: { zone?: string }) {
  const zoneStroke = (z: string) => (zone === z ? "#40BFC0" : "#ECEDEC");
  return (
    <svg className="absolute inset-0" width={SCENE_W} height={SCENE_H} viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} aria-hidden>
      <defs>
        <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1.1" fill="#E6E8E6" />
        </pattern>
      </defs>
      <rect width={SCENE_W} height={SCENE_H} fill="#FAFAF9" />
      <rect width={SCENE_W} height={SCENE_H} fill="url(#dots)" />

      {/* couloirs */}
      <g stroke="#DDE0DD" strokeWidth="1.4" strokeDasharray="2 7" strokeLinecap="round" fill="none">
        <path d="M120 288 H1080" />
        <path d="M205 250 V316 M600 250 V316 M995 250 V316" />
      </g>

      {/* zones hautes */}
      {[
        { x: 40, label: "Archives & documents", z: "archives", dot: "#40BFC0" },
        { x: 435, label: "Salle de réunion", z: "meeting", dot: "#C5234E" },
        { x: 830, label: "Tableau de pilotage", z: "board", dot: "#FFD333" },
      ].map((b) => (
        <g key={b.z}>
          <rect x={b.x} y={30} width={330} height={222} rx={18} fill="#fff" stroke={zoneStroke(b.z)} strokeWidth={zone === b.z ? 1.6 : 1.2} style={{ transition: "stroke 0.6s" }} />
          <circle cx={b.x + 20} cy={52} r={3} fill={b.dot} />
          <text x={b.x + 30} y={55.5} fontFamily="Archivo" fontSize="10.5" fontWeight="600" letterSpacing="1.2" fill="#73777C">
            {b.label.toUpperCase()}
          </text>
        </g>
      ))}

      {/* étagères */}
      {[70, 160, 250].map((x, i) => (
        <g key={x}>
          <rect x={x} y={70} width={80} height={62} rx={5} fill="#F4F5F4" stroke="#E6E8E6" />
          <line x1={x} x2={x + 80} y1={101} y2={101} stroke="#E6E8E6" />
          {Array.from({ length: 7 }).map((_, j) => (
            <rect key={j} x={x + 6 + j * 10} y={j % 3 === 0 ? 76 : 79} width={7} height={j % 3 === 0 ? 22 : 19} rx={1.5} fill={["#40BFC0", "#E8E9E8", "#FFD333", "#D9DCDA", "#C5234E", "#E8E9E8", "#BFE7E7"][(j + i * 2) % 7]} opacity={0.85} />
          ))}
          {Array.from({ length: 5 }).map((_, j) => (
            <rect key={j} x={x + 8 + j * 13} y={107} width={10} height={20} rx={1.5} fill={["#E8E9E8", "#BFE7E7", "#D9DCDA", "#FFE58A", "#E8E9E8"][(j + i) % 5]} />
          ))}
        </g>
      ))}

      {/* tapis de réunion */}
      <rect x={478} y={82} width={244} height={150} rx={22} fill="#F7F7F6" />

      {/* tableau de pilotage */}
      <g>
        <rect x={872} y={66} width={246} height={74} rx={7} fill="#fff" stroke="#E3E5E3" />
        {[0, 1, 2].map((c) => (
          <g key={c}>
            <rect x={882 + c * 52} y={76} width={46} height={5} rx={2} fill={["#40BFC0", "#FFD333", "#C5234E"][c]} opacity={0.8} />
            {[0, 1, 2].slice(0, 3 - c).map((r) => (
              <rect key={r} x={882 + c * 52} y={86 + r * 15} width={46} height={11} rx={3} fill="#F4F5F4" />
            ))}
          </g>
        ))}
        <rect x={1040} y={76} width={68} height={54} rx={4} fill="#FAFAF9" />
        <path d="M1046 120 L1058 110 L1068 114 L1082 98 L1100 92" stroke="#40BFC0" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x={990} y={140} width={10} height={14} fill="#E3E5E3" />
      </g>

      {/* pôles */}
      {[
        { x: 40, label: "Pôle Connaissance" },
        { x: 435, label: "Pôle Diagnostic & Formation" },
        { x: 830, label: "Pôle Pilotage" },
      ].map((p) => (
        <g key={p.x}>
          <rect x={p.x} y={316} width={330} height={274} rx={18} fill="#fff" stroke="#ECEDEC" strokeWidth={1.2} />
          <text x={p.x + 20} y={341} fontFamily="Archivo" fontSize="10.5" fontWeight="600" letterSpacing="1.2" fill="#73777C">
            {p.label.toUpperCase()}
          </text>
          <rect x={p.x + 125} y={556} width={80} height={22} rx={11} fill="#F7F7F6" />
        </g>
      ))}

      {/* plantes */}
      {[
        { x: 352, y: 576 },
        { x: 452, y: 576 },
        { x: 1142, y: 576 },
        { x: 352, y: 228 },
        { x: 1142, y: 228 },
      ].map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y - 10} r={9} fill="#BFE7E7" />
          <circle cx={p.x - 6} cy={p.y - 4} r={6.5} fill="#8FD6D6" />
          <circle cx={p.x + 6} cy={p.y - 5} r={6} fill="#A9DFDF" />
          <rect x={p.x - 6} y={p.y} width={12} height={10} rx={2.5} fill="#E8E9E8" />
        </g>
      ))}
    </svg>
  );
}

function Desk({ id, x, y, active }: { id: AgentId; x: number; y: number; active: boolean }) {
  const a = agentById(id);
  const reduce = useReducedMotion();
  return (
    <svg className="pointer-events-none absolute" style={{ left: x - 66, top: y - 34, zIndex: y + 26 }} width={132} height={62} viewBox="0 0 132 62" aria-hidden>
      <rect x="2" y="18" width="128" height="27" rx="7" fill="#fff" stroke="#E3E5E3" />
      <rect x="6" y="45" width="120" height="14" rx="3.5" fill="#F1F2F1" stroke="#E6E8E6" strokeWidth="0.8" />
      <text x="66" y="55" textAnchor="middle" fontFamily="Archivo" fontSize="7" fontWeight="600" letterSpacing="1.4" fill="#9A9EA2">
        {a.name}
      </text>
      {/* écran (dos) */}
      <rect x="78" y="1" width="32" height="20" rx="3" fill="#2B2D31" />
      <rect x="90" y="21" width="8" height="4" fill="#3A3C41" />
      <motion.circle cx="94" cy="11" r="1.8" fill={a.accent} animate={active && !reduce ? { opacity: [1, 0.25, 1] } : { opacity: 0.35 }} transition={{ duration: 1.2, repeat: active ? Infinity : 0 }} />
      {/* objets */}
      <rect x="12" y="24" width="16" height="12" rx="1.5" fill="#FAFAF9" stroke="#E3E5E3" transform="rotate(-6 20 30)" />
      <rect x="16" y="23" width="16" height="12" rx="1.5" fill="#fff" stroke="#E3E5E3" />
      <path d="M19 27h9M19 30h7" stroke={a.accent} strokeWidth="1" strokeLinecap="round" opacity="0.8" />
      <rect x="114" y="25" width="8" height="10" rx="2" fill="#E8E9E8" />
      <path d="M122 28 q3 0 3 3 q0 3 -3 3" stroke="#E8E9E8" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

function MeetingTable() {
  return (
    <svg className="pointer-events-none absolute" style={{ left: 494, top: 114, zIndex: 172 }} width={212} height={62} viewBox="0 0 212 62" aria-hidden>
      <rect x="2" y="4" width="208" height="48" rx="22" fill="#fff" stroke="#E3E5E3" />
      <rect x="10" y="52" width="192" height="7" rx="3" fill="#F1F2F1" />
      <circle cx="106" cy="28" r="8" fill="#F4F5F4" stroke="#E3E5E3" />
      <circle cx="106" cy="28" r="2.5" fill="#40BFC0" />
      <rect x="40" y="18" width="18" height="13" rx="1.5" fill="#FAFAF9" stroke="#E3E5E3" />
      <rect x="150" y="22" width="18" height="13" rx="1.5" fill="#FAFAF9" stroke="#E3E5E3" />
    </svg>
  );
}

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
  const z = useTransform(y, (v) => Math.round(v));
  const [facing, setFacing] = useState<1 | -1>(1);
  const [hover, setHover] = useState(false);
  const arriveRef = useRef(onArrive);
  arriveRef.current = onArrive;

  useEffect(() => {
    let prev = x.get();
    return x.on("change", (v) => {
      if (Math.abs(v - prev) > 0.4) setFacing(v < prev ? -1 : 1);
      prev = v;
    });
  }, [x]);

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
    <motion.div className="absolute left-0 top-0" style={{ x, y, zIndex: z }}>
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
      <div
        className="pointer-events-none absolute left-1/2 top-[6px] -translate-x-1/2 whitespace-nowrap rounded-full border bg-white/95 px-[6px] py-[1px] font-display text-[9px] font-semibold tracking-[0.08em] text-ink shadow-card"
        style={{ borderColor: highlight ? a.accent : "#E8E9E8" }}
      >
        {a.name}
      </div>
    </motion.div>
  );
});

/* ------------------------------------------------------------------ Transfert */

function Packet({ t }: { t: Transfer }) {
  const Icon = t.kind === "doc" ? FileText : t.kind === "chart" ? BarChart3 : ListChecks;
  const reduce = useReducedMotion();
  const fy = t.from.y - FIG_H - 16;
  const ty = t.to.y - FIG_H - 16;
  const midY = Math.min(fy, ty) - 34;
  return (
    <motion.div
      key={t.key}
      className="pointer-events-none absolute left-0 top-0 grid h-[24px] w-[24px] place-items-center rounded-[7px] border border-line bg-white text-teal-ink shadow-float"
      style={{ zIndex: 2000, marginLeft: -12, marginTop: -12 }}
      initial={{ x: t.from.x, y: fy, opacity: 0, scale: 0.6 }}
      animate={reduce ? { x: t.to.x, y: ty, opacity: [0, 1, 0], scale: 1 } : { x: [t.from.x, (t.from.x + t.to.x) / 2, t.to.x], y: [fy, midY, ty], opacity: [0, 1, 1, 0], scale: [0.6, 1, 1, 0.7] }}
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

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1.25, e.contentRect.width / SCENE_W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const walking = AGENTS.filter((a) => actors[a.id].state === "walking");

  return (
    <div ref={wrap} className="relative w-full overflow-hidden rounded-[12px]" style={{ height: SCENE_H * scale }}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: SCENE_W, height: SCENE_H, transform: `scale(${scale})` }}>
        <Floor zone={zone} />

        {showRoutes && (
          <svg className="pointer-events-none absolute inset-0" width={SCENE_W} height={SCENE_H} style={{ zIndex: 1 }} aria-hidden>
            {walking.map((a) => {
              const pts = actors[a.id].path;
              return (
                <motion.polyline
                  key={`${a.id}-${actors[a.id].moveKey}`}
                  points={pts.map((p: Pt) => `${p.x},${p.y}`).join(" ")}
                  fill="none"
                  stroke={a.id === "strategy" ? "#9A9EA2" : a.accent}
                  strokeOpacity={0.3}
                  strokeWidth={1.6}
                  strokeDasharray="1 6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6 }}
                />
              );
            })}
            {walking.map((a) => {
              const end = actors[a.id].path[actors[a.id].path.length - 1];
              return <circle key={`end-${a.id}`} cx={end.x} cy={end.y} r={3.5} fill="#fff" stroke={a.accent} strokeWidth={1.5} />;
            })}
          </svg>
        )}

        <MeetingTable />
        {DESKS.map((d) => (
          <Desk key={d.id} {...d} active={actors[d.id].node === `S_${d.id}` && actors[d.id].state === "working"} />
        ))}

        {AGENTS.map((a) => (
          <Actor key={a.id} id={a.id} actor={actors[a.id]} onArrive={onArrive} highlight={openAgent === a.id} demo={demoAgent === a.id} />
        ))}

        <AnimatePresence>{transfer && <Packet key={transfer.key} t={transfer} />}</AnimatePresence>
      </div>
    </div>
  );
}

export { NODES };
