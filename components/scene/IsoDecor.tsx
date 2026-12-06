/**
 * Décor de l'espace des agents en vue 3D « en coupe » (maquette architecturale),
 * aux couleurs d'Alterinno : murs blancs, sols clairs, accents turquoise / jaune / magenta.
 *
 * Tout est calculé à partir du plan de sceneMap.ts via la projection de iso.ts.
 * Le mobilier est exporté sous forme d'une liste triée en profondeur (PROPS) pour que
 * les personnages passent devant ou derrière les objets.
 */
import { memo, type ReactNode } from "react";
import { AGENTS, agentById, type AgentId } from "@/lib/data";
import { DESKS, NODES } from "./sceneMap";
import { P, depth, flatAt, FLOOR_MATRIX, pts, shade, type Pt2 } from "./iso";

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

type BoxProps = { x: number; y: number; w: number; d: number; h: number; z?: number; color: string; top?: string; front?: string; side?: string; line?: boolean };

/** Parallélépipède : dessus, face sud et face est visibles. */
export function Box({ x, y, w, d, h, z = 0, color, top, front, side, line = true }: BoxProps) {
  const A = P(x, y, z + h), B = P(x + w, y, z + h), C = P(x + w, y + d, z + h), D = P(x, y + d, z + h);
  const Cz = P(x + w, y + d, z), Dz = P(x, y + d, z), Bz = P(x + w, y, z);
  const st = line ? { stroke: "rgba(32,33,36,0.14)", strokeWidth: 0.5, strokeLinejoin: "round" as const } : {};
  return (
    <g>
      <polygon points={pts([B, C, Cz, Bz])} fill={side ?? shade(color, -0.2)} {...st} />
      <polygon points={pts([D, C, Cz, Dz])} fill={front ?? shade(color, -0.1)} {...st} />
      <polygon points={pts([A, B, C, D])} fill={top ?? color} {...st} />
    </g>
  );
}

const southQuad = (x1: number, x2: number, y: number, z1: number, z2: number): Pt2[] => [P(x1, y, z1), P(x2, y, z1), P(x2, y, z2), P(x1, y, z2)];
const eastQuad = (x: number, y1: number, y2: number, z1: number, z2: number): Pt2[] => [P(x, y1, z1), P(x, y2, z1), P(x, y2, z2), P(x, y1, z2)];

function Flat({ z = 0, children }: { z?: number; children: ReactNode }) {
  return <g transform={flatAt(z)}>{children}</g>;
}

function Cyl({ cx, cy, rx, ry = rx, h, z = 0, color, top }: { cx: number; cy: number; rx: number; ry?: number; h: number; z?: number; color: string; top?: string }) {
  const layers = Math.max(2, Math.ceil(h / 2.5));
  return (
    <g>
      {Array.from({ length: layers }).map((_, i) => (
        <Flat key={i} z={z + (h * i) / layers}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={shade(color, -0.18)} />
        </Flat>
      ))}
      <Flat z={z + h}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={top ?? color} stroke="rgba(32,33,36,0.12)" strokeWidth={0.6} />
      </Flat>
    </g>
  );
}

const LEAVES = ["#2E9C9D", "#40BFC0", "#7FD3D4", "#1F8A8B"];

function Plant({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const [tx, ty] = P(x, y, 12 * s);
  return (
    <g>
      <Flat><ellipse cx={x + 3} cy={y + 3} rx={10 * s} ry={8 * s} fill="rgba(32,33,36,0.1)" /></Flat>
      <Box x={x - 6 * s} y={y - 6 * s} w={12 * s} d={12 * s} h={12 * s} color="#F1F2F1" />
      <g transform={`translate(${tx} ${ty}) scale(${s})`}>
        <circle cx={-6} cy={-9} r={7.5} fill={LEAVES[0]} />
        <circle cx={6} cy={-11} r={8} fill={LEAVES[1]} />
        <circle cx={0} cy={-18} r={7.5} fill={LEAVES[2]} />
        <circle cx={-1} cy={-6} r={5} fill={LEAVES[3]} />
      </g>
    </g>
  );
}

function Chair({ x, y, color = "#2B2D31", back = "n" }: { x: number; y: number; color?: string; back?: "n" | "s" }) {
  return (
    <g>
      <Box x={x - 2} y={y - 2} w={4} d={4} h={7} color="#73777C" line={false} />
      <Box x={x - 9} y={y - 9} w={18} d={18} h={4} z={7} color={color} />
      <Box x={x - 9} y={back === "n" ? y - 9 : y + 6} w={18} d={3} h={13} z={11} color={color} />
    </g>
  );
}

/** Bureau d'agent : plateau blanc, caisson, deux écrans vus de dos, liseré à la couleur de l'agent. */
function Desk({ x, y, w, d = 24, accent }: { x: number; y: number; w: number; d?: number; accent: string }) {
  const cx = x + w / 2;
  return (
    <g>
      <Flat><rect x={x + 4} y={y + 6} width={w} height={d} rx={3} fill="rgba(32,33,36,0.1)" /></Flat>
      <Box x={x + 3} y={y + 3} w={7} d={d - 6} h={20} color="#E4E5E4" line={false} />
      <Box x={x + w - 24} y={y + 3} w={20} d={d - 6} h={20} color="#ECEDEC" />
      <Box x={x} y={y} w={w} d={d} h={3} z={20} color="#FFFFFF" />
      <polygon points={pts(southQuad(x + 8, x + w - 8, y + d, 20.4, 22.6))} fill={accent} />
      <Flat z={23}>
        <rect x={x + 9} y={y + 8} width={14} height={10} rx={1} fill="#FAFAF9" stroke="#E8E9E8" strokeWidth={0.6} transform={`rotate(-8 ${x + 16} ${y + 13})`} />
        <rect x={cx - 12} y={y + 12} width={24} height={6} rx={1.5} fill="#E8E9E8" />
      </Flat>
      {[cx - 25, cx + 3].map((mx, i) => (
        <g key={i}>
          <Box x={mx + 10} y={y + 6} w={3} d={3} h={6} z={23} color="#73777C" line={false} />
          <Box x={mx} y={y + 4} w={23} d={2.5} h={15} z={28} color="#2B2D31" />
        </g>
      ))}
    </g>
  );
}

function Shelf({ x, y, w, d = 16, h = 58, seed = 1 }: { x: number; y: number; w: number; d?: number; h?: number; seed?: number }) {
  const books = ["#40BFC0", "#FFD333", "#C5234E", "#E8E9E8", "#202124", "#BFE7E7", "#D9DCDA", "#73777C"];
  const rows = Math.max(2, Math.floor(h / 18));
  const items: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    let bx = x + 4;
    let i = 0;
    while (bx < x + w - 8) {
      const bw = 4 + ((seed * 7 + r * 5 + i * 3) % 4);
      const bh = 10 + ((seed + i * 2 + r) % 5);
      const z0 = 3 + r * (h / rows);
      items.push(<polygon key={`${r}-${i}`} points={pts(southQuad(bx, bx + bw, y + d, z0, z0 + bh))} fill={books[(seed + i + r * 3) % books.length]} opacity={0.9} />);
      bx += bw + 1 + ((i + seed) % 3 === 0 ? 4 : 0);
      i++;
    }
  }
  return (
    <g>
      <Flat><rect x={x + 3} y={y + 4} width={w} height={d} fill="rgba(32,33,36,0.1)" /></Flat>
      <Box x={x} y={y} w={w} d={d} h={h} color="#F4F5F4" front="#DADCDA" />
      {items}
      {Array.from({ length: rows - 1 }).map((_, r) => (
        <polygon key={r} points={pts(southQuad(x, x + w, y + d, (r + 1) * (h / rows), (r + 1) * (h / rows) + 1.6))} fill="#F4F5F4" />
      ))}
    </g>
  );
}

function Cabinet({ x, y, w, d = 18, h = 34 }: { x: number; y: number; w: number; d?: number; h?: number }) {
  const n = Math.max(2, Math.round(h / 12));
  return (
    <g>
      <Box x={x} y={y} w={w} d={d} h={h} color="#F1F2F1" />
      {Array.from({ length: n }).map((_, i) => (
        <polygon key={i} points={pts(southQuad(x + w / 2 - 4, x + w / 2 + 4, y + d, ((i + 0.5) * h) / n - 0.7, ((i + 0.5) * h) / n + 0.7))} fill="#A9ADB1" />
      ))}
    </g>
  );
}

function Sofa({ x, y, w, d = 24, color = "#2B2D31", back = "n" }: { x: number; y: number; w: number; d?: number; color?: string; back?: "n" | "s" }) {
  return (
    <g>
      <Flat><rect x={x + 3} y={y + 4} width={w} height={d} rx={4} fill="rgba(32,33,36,0.12)" /></Flat>
      <Box x={x} y={y} w={w} d={d} h={9} color={color} />
      <Box x={x} y={back === "n" ? y : y + d - 7} w={w} d={7} h={11} z={9} color={shade(color, 0.1)} />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Murs                                                                */
/* ------------------------------------------------------------------ */

type Wall = [number, number, number, number, "solid" | "glass"];

/** Cloisons : façades des pièces sur le couloir (vitrées, avec portes) et séparations. */
const WALLS: Wall[] = [
  // pièces hautes → couloir (portes en face des nœuds A0, M0, B0)
  [20, 252, 175, 252, "glass"], [235, 252, 402, 252, "glass"],
  [402, 252, 570, 252, "glass"], [630, 252, 797, 252, "glass"],
  [797, 252, 965, 252, "glass"], [1025, 252, 1180, 252, "glass"],
  // pôles ← couloir (portes en face des entrées P1, P2, P3)
  [20, 316, 175, 316, "glass"], [235, 316, 402, 316, "glass"],
  [402, 316, 570, 316, "glass"], [630, 316, 797, 316, "glass"],
  [797, 316, 965, 316, "glass"], [1025, 316, 1180, 316, "glass"],
  // séparations pleines
  [402, 20, 402, 252, "solid"], [797, 20, 797, 252, "solid"],
  [402, 316, 402, 600, "solid"], [797, 316, 797, 600, "solid"],
];

/** Façades avant, coupées bas. */
const FRONT_WALLS: Wall[] = [
  [20, 600, 1180, 600, "solid"],
  [1180, 20, 1180, 252, "solid"],
  [1180, 316, 1180, 600, "solid"],
];

const WALL_TOP = "#FFFFFF";
const WALL_SIDE = "#E3E4E3";
const LOW = 14;

function wallPieces(w: Wall, prefix: string): Prop[] {
  const [x1, y1, x2, y2, type] = w;
  const horiz = y1 === y2;
  const len = horiz ? x2 - x1 : y2 - y1;
  const n = Math.max(1, Math.ceil(len / 100));
  const out: Prop[] = [];
  for (let i = 0; i < n; i++) {
    const a = (len * i) / n;
    const b = (len * (i + 1)) / n;
    const t = type === "solid" ? 8 : 5;
    const bx = horiz ? x1 + a : x1 - t / 2;
    const by = horiz ? y1 - t / 2 : y1 + a;
    const bw = horiz ? b - a : t;
    const bd = horiz ? t : b - a;
    const el =
      type === "solid" ? (
        <Box x={bx} y={by} w={bw} d={bd} h={LOW} color={WALL_TOP} front={WALL_SIDE} side={shade(WALL_SIDE, -0.06)} />
      ) : (
        <g>
          <Box x={bx} y={by} w={bw} d={bd} h={6} color="#F4F5F4" front="#DADCDA" side="#D2D4D2" />
          <polygon
            points={pts(horiz ? southQuad(bx, bx + bw, by + bd / 2, 6, 46) : eastQuad(bx + bw / 2, by, by + bd, 6, 46))}
            fill="#DFF3F3"
            fillOpacity={0.28}
            stroke="#FFFFFF"
            strokeOpacity={0.7}
            strokeWidth={0.6}
          />
          <polyline points={pts(horiz ? [P(bx, by + bd / 2, 46), P(bx + bw, by + bd / 2, 46)] : [P(bx + bw / 2, by, 46), P(bx + bw / 2, by + bd, 46)])} stroke="#A9ADB1" strokeWidth={1.1} fill="none" />
          <polyline points={pts(horiz ? [P(bx, by + bd / 2, 6), P(bx, by + bd / 2, 46)] : [P(bx + bw / 2, by, 6), P(bx + bw / 2, by, 46)])} stroke="#A9ADB1" strokeWidth={1.1} />
        </g>
      );
    out.push({ key: `${prefix}-${i}`, d: depth(bx + bw / 2, by + bd / 2), el });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Fond : dalle, sols, lumière, murs du fond                           */
/* ------------------------------------------------------------------ */

/** Pièces de la scène (plan). */
export const ROOMS = [
  { id: "archives", label: "Archives & documents", rect: { x: 20, y: 20, w: 382, h: 232 }, floor: "url(#a-oak)", anchor: [60, 70] as const, dot: "#40BFC0" },
  { id: "meeting", label: "Salle de réunion", rect: { x: 402, y: 20, w: 395, h: 232 }, floor: "url(#a-wood)", anchor: [450, 70] as const, dot: "#C5234E" },
  { id: "board", label: "Tableau de pilotage", rect: { x: 797, y: 20, w: 383, h: 232 }, floor: "url(#a-concrete)", anchor: [850, 70] as const, dot: "#FFD333" },
  { id: "pole1", label: "Pôle Connaissance", rect: { x: 20, y: 316, w: 382, h: 284 }, floor: "url(#a-oak)", anchor: [60, 370] as const, dot: "#40BFC0" },
  { id: "pole2", label: "Pôle Diagnostic & Formation", rect: { x: 402, y: 316, w: 395, h: 284 }, floor: "url(#a-oak)", anchor: [440, 370] as const, dot: "#FFD333" },
  { id: "pole3", label: "Pôle Pilotage", rect: { x: 797, y: 316, w: 383, h: 284 }, floor: "url(#a-oak)", anchor: [840, 370] as const, dot: "#202124" },
] as const;

function Defs() {
  return (
    <defs>
      <pattern id="a-stone" width="70" height="70" patternUnits="userSpaceOnUse">
        <rect width="70" height="70" fill="#F4F5F4" />
        <path d="M0 0H70V70" fill="none" stroke="#000" strokeOpacity="0.04" />
      </pattern>
      <pattern id="a-oak" width="110" height="14" patternUnits="userSpaceOnUse">
        <rect width="110" height="14" fill="#EFE4D2" />
        <rect y="7" width="110" height="7" fill="#EADDC8" />
        <path d="M0 0H110M40 0V7M80 7V14" stroke="#000" strokeOpacity="0.05" />
      </pattern>
      <pattern id="a-wood" width="120" height="16" patternUnits="userSpaceOnUse">
        <rect width="120" height="16" fill="#E3CFB0" />
        <rect y="8" width="120" height="8" fill="#DCC6A5" />
        <path d="M0 0H120M70 0V8M20 8V16M100 8V16" stroke="#000" strokeOpacity="0.06" />
      </pattern>
      <pattern id="a-concrete" width="90" height="90" patternUnits="userSpaceOnUse">
        <rect width="90" height="90" fill="#ECEDEC" />
        <path d="M0 0H90V90" fill="none" stroke="#000" strokeOpacity="0.045" />
        <circle cx="30" cy="40" r="1" fill="#000" fillOpacity="0.05" />
      </pattern>
      <radialGradient id="a-lamp">
        <stop offset="0" stopColor="#FFF6DC" stopOpacity="0.6" />
        <stop offset="1" stopColor="#FFF6DC" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="a-ground">
        <stop offset="0" stopColor="#202124" stopOpacity="0.18" />
        <stop offset="1" stopColor="#202124" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="a-window" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#E8F6F6" />
        <stop offset="1" stopColor="#BFE3E4" />
      </linearGradient>
    </defs>
  );
}

const BACK_H = 80;
const LAMPS: [number, number, number][] = [[210, 140, 130], [600, 140, 150], [990, 140, 130], [205, 470, 140], [600, 470, 150], [995, 470, 140], [600, 285, 180]];

function BackWalls() {
  const winN: [number, number][] = [[70, 110], [250, 110], [470, 120], [880, 120], [1040, 110]];
  const winW: [number, number][] = [[60, 140], [370, 170]];
  return (
    <g>
      <Box x={14} y={14} w={1172} d={8} h={BACK_H} color={WALL_TOP} front="#F7F7F6" side={WALL_SIDE} />
      {winN.map(([x, l], i) => (
        <g key={`n${i}`}>
          <polygon points={pts(southQuad(x, x + l, 22.2, 22, 68))} fill="url(#a-window)" />
          <polyline points={pts([P(x + l / 2, 22.3, 22), P(x + l / 2, 22.3, 68)])} stroke="#FFFFFF" strokeWidth={2} />
          <polygon points={pts(southQuad(x - 3, x + l + 3, 22.3, 19, 22))} fill="#E3E4E3" />
        </g>
      ))}
      <Box x={14} y={14} w={8} d={262} h={BACK_H} color={WALL_TOP} side="#F1F2F1" front={WALL_SIDE} />
      <Box x={14} y={300} w={8} d={306} h={BACK_H} color={WALL_TOP} side="#F1F2F1" front={WALL_SIDE} />
      {winW.map(([y, l], i) => (
        <g key={`w${i}`}>
          <polygon points={pts(eastQuad(22.2, y, y + l, 22, 68))} fill="url(#a-window)" opacity={0.95} />
          <polyline points={pts([P(22.3, y + l / 2, 22), P(22.3, y + l / 2, 68)])} stroke="#FFFFFF" strokeWidth={2} />
        </g>
      ))}
      {/* écran mural de la salle de réunion */}
      <polygon points={pts(southQuad(538, 662, 22.4, 26, 60))} fill="#2B2D31" />
      <polygon points={pts(southQuad(542, 658, 22.5, 29, 57))} fill="#40BFC0" opacity={0.9} />
      <polyline points={pts([P(550, 22.6, 36), P(575, 22.6, 46), P(600, 22.6, 41), P(625, 22.6, 51), P(650, 22.6, 47)])} stroke="#FFFFFF" strokeWidth={1.4} fill="none" />
    </g>
  );
}

export const IsoBase = memo(function IsoBase({ zone }: { zone?: string }) {
  const [gx, gy] = P(610, 330);
  return (
    <g>
      <Defs />
      <ellipse cx={gx + 20} cy={gy + 50} rx={760} ry={300} fill="url(#a-ground)" />
      {/* dalle */}
      <Box x={8} y={8} w={1184} d={604} h={22} z={-22} color="#2B2D31" front="#2B2D31" side="#202124" line={false} />
      <g transform={FLOOR_MATRIX}>
        <rect x={8} y={8} width={1184} height={604} fill="#FAFAF9" />
        <rect x={20} y={20} width={1160} height={580} fill="url(#a-stone)" />
        {ROOMS.map((r) => (
          <rect
            key={r.id}
            x={r.rect.x}
            y={r.rect.y}
            width={r.rect.w}
            height={r.rect.h}
            fill={r.floor}
          />
        ))}
        {/* zone active (scénario) */}
        {ROOMS.map((r) =>
          zone === r.id ? (
            <rect key={`z-${r.id}`} x={r.rect.x + 6} y={r.rect.y + 6} width={r.rect.w - 12} height={r.rect.h - 12} rx={10} fill="#40BFC0" fillOpacity={0.08} stroke="#40BFC0" strokeWidth={2.4} />
          ) : null,
        )}
        {/* tapis */}
        <rect x={470} y={74} width={260} height={160} rx={28} fill="#F4EBDD" stroke="#E2D3BC" />
        <rect x={150} y={490} width={110} height={60} rx={10} fill="#E8F6F6" />
        <rect x={545} y={490} width={110} height={60} rx={10} fill="#FFF8DC" />
        <rect x={940} y={490} width={110} height={60} rx={10} fill="#F1F1F0" />
        {LAMPS.map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.8} fill="url(#a-lamp)" />)}
        <text x={600} y={294} fontSize={12} fontWeight={700} letterSpacing={8} fill="#202124" opacity={0.12} textAnchor="middle" fontFamily="Archivo">ALTERINNO</text>
      </g>
      <BackWalls />
    </g>
  );
});

/* ------------------------------------------------------------------ */
/* Mobilier trié en profondeur                                         */
/* ------------------------------------------------------------------ */

export interface Prop {
  key: string;
  d: number;
  el: ReactNode;
}

const p = (key: string, x: number, y: number, el: ReactNode): Prop => ({ key, d: depth(x, y), el });

/** Emprise au sol du bureau d'un agent (devant lui, côté sud). */
export const deskRect = (id: AgentId) => {
  const k = DESKS.find((d) => d.id === id)!;
  return { x: k.x - 56, y: k.y + 2, w: 112, d: 24 };
};

function buildProps(): Prop[] {
  const list: Prop[] = [];
  const add = (...items: Prop[]) => list.push(...items);

  // Postes des six agents : chaise derrière, bureau devant
  AGENTS.forEach((a) => {
    const r = deskRect(a.id);
    const ac = a.id === "strategy" ? "#FFD333" : a.accent;
    add(p(`chair-${a.id}`, r.x + r.w / 2, r.y - 26, <Chair x={r.x + r.w / 2} y={r.y - 22} color={a.id === "strategy" ? "#202124" : shade(a.accent, -0.35)} />));
    add(p(`desk-${a.id}`, r.x + r.w / 2, r.y + r.d / 2, <Desk x={r.x} y={r.y} w={r.w} d={r.d} accent={ac} />));
  });

  /* Archives : deux rayonnages autoportants devant lesquels MEMO consulte */
  add(p("arc-s1", 130, 128, <Shelf x={60} y={114} w={140} d={18} h={58} seed={2} />));
  add(p("arc-s2", 290, 128, <Shelf x={220} y={114} w={140} d={18} h={58} seed={5} />));
  add(p("arc-cab", 60, 205, <Cabinet x={40} y={196} w={36} d={20} h={30} />));
  add(p("arc-p1", 380, 40, <Plant x={380} y={40} />));
  add(p("arc-p2", 360, 232, <Plant x={372} y={232} s={0.9} />));
  add(p("arc-p3", 42, 40, <Plant x={44} y={44} s={0.9} />));

  /* Salle de réunion */
  ([[536, 98], [600, 96], [664, 98]] as const).forEach(([x, y], i) => add(p(`reu-cn${i}`, x, y - 6, <Chair x={x} y={y} />)));
  add(p("reu-table", 600, 143, (
    <g>
      <Cyl cx={600} cy={143} rx={5} h={18} color="#73777C" />
      <Cyl cx={600} cy={143} rx={104} ry={26} h={4} z={18} color="#FFFFFF" top="#FFFFFF" />
      <Flat z={22.3}>
        <ellipse cx={600} cy={143} rx={86} ry={17} fill="none" stroke="#E8E9E8" />
        <circle cx={600} cy={143} r={6} fill="#2B2D31" />
        <circle cx={600} cy={143} r={2.2} fill="#40BFC0" />
        {[[540, 136], [664, 136], [570, 152], [632, 152]].map(([x, y], i) => (
          <rect key={i} x={x - 7} y={y - 4} width={14} height={9} rx={1} fill="#FAFAF9" stroke="#E8E9E8" strokeWidth={0.6} />
        ))}
      </Flat>
    </g>
  )));
  add(p("reu-p1", 780, 40, <Plant x={778} y={42} />));
  add(p("reu-p2", 420, 40, <Plant x={422} y={42} s={0.9} />));
  add(p("reu-credenza", 760, 210, <Box x={746} y={176} w={34} d={60} h={18} color="#F1F2F1" />));

  /* Tableau de pilotage : grand écran autoportant face aux agents */
  add(p("board", 995, 125, (
    <g>
      {[890, 1094].map((x) => <Box key={x} x={x} y={120} w={6} d={6} h={14} color="#73777C" line={false} />)}
      <Box x={868} y={118} w={254} d={6} h={52} z={14} color="#FFFFFF" front="#FFFFFF" />
      {[0, 1, 2].map((c) => (
        <g key={c}>
          <polygon points={pts(southQuad(878 + c * 52, 922 + c * 52, 124.2, 58, 61))} fill={["#40BFC0", "#FFD333", "#C5234E"][c]} />
          {[0, 1, 2].slice(0, 3 - c).map((r) => (
            <polygon key={r} points={pts(southQuad(878 + c * 52, 922 + c * 52, 124.2, 44 - r * 11, 52 - r * 11))} fill="#F1F2F1" stroke="#E3E4E3" strokeWidth={0.4} />
          ))}
        </g>
      ))}
      <polygon points={pts(southQuad(1040, 1112, 124.2, 20, 60))} fill="#FAFAF9" stroke="#E3E4E3" strokeWidth={0.5} />
      <polyline points={pts([P(1046, 124.4, 28), P(1060, 124.4, 36), P(1072, 124.4, 33), P(1088, 124.4, 48), P(1106, 124.4, 52)])} stroke="#40BFC0" strokeWidth={1.8} fill="none" />
    </g>
  )));
  add(p("board-p1", 1160, 40, <Plant x={1160} y={42} />));
  add(p("board-p2", 1160, 232, <Plant x={1160} y={232} s={0.9} />));
  add(p("board-sofa", 1110, 214, <Sofa x={1086} y={196} w={64} d={22} back="s" color="#2B2D31" />));

  /* Pôles : rangements et plantes */
  [[20, "#40BFC0"], [402, "#FFD333"], [797, "#202124"]].forEach(([x0], i) => {
    const x = x0 as number;
    add(p(`pole-cab-${i}`, x + 40, 584, <Cabinet x={x + 26} y={572} w={30} d={20} h={30} />));
    add(p(`pole-cab2-${i}`, x + 72, 584, <Cabinet x={x + 58} y={572} w={30} d={20} h={30} />));
    add(p(`pole-p1-${i}`, x + 360, 340, <Plant x={x + 358} y={338} s={0.95} />));
    add(p(`pole-p2-${i}`, x + 360, 580, <Plant x={x + 358} y={582} />));
  });
  add(p("pole2-printer", 760, 400, (
    <g>
      <Box x={742} y={384} w={38} d={28} h={26} color="#F1F2F1" />
      <Flat z={26.2}><rect x={748} y={390} width={20} height={10} fill="#FFFFFF" stroke="#E3E4E3" /></Flat>
    </g>
  )));

  /* Couloir */
  add(p("cor-p1", 1150, 284, <Plant x={1150} y={284} s={0.9} />));

  WALLS.forEach((w, i) => add(...wallPieces(w, `w${i}`)));
  FRONT_WALLS.forEach((w, i) => add(...wallPieces(w, `fw${i}`)));

  return list.sort((a, b) => a.d - b.d);
}

export const PROPS: Prop[] = buildProps();

export { agentById };

/** Pièce dans laquelle se trouve un nœud du plan (pour les étiquettes). */
export function AGENT_ZONE_OF(node: string): string | null {
  const pt = NODES[node];
  if (!pt) return null;
  const r = ROOMS.find((z) => pt.x >= z.rect.x && pt.x <= z.rect.x + z.rect.w && pt.y >= z.rect.y && pt.y <= z.rect.y + z.rect.h);
  return r ? r.id : null;
}
