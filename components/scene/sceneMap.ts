import type { AgentId } from "@/lib/data";
import type { FigureState } from "@/components/agents/AgentFigure";

export const SCENE_W = 1200;
export const SCENE_H = 610;

export type Pt = { x: number; y: number };

// Graphe de circulation : chaque nœud est un point de passage ou un poste.
export const NODES: Record<string, Pt> = {
  // couloir central
  C1: { x: 205, y: 288 },
  C2: { x: 600, y: 288 },
  C3: { x: 995, y: 288 },
  // archives
  A0: { x: 205, y: 232 },
  A1: { x: 132, y: 172 },
  A2: { x: 278, y: 172 },
  // salle de réunion
  M0: { x: 600, y: 240 },
  MF1: { x: 548, y: 214 },
  MF2: { x: 652, y: 214 },
  ML: { x: 468, y: 196 },
  MR: { x: 732, y: 196 },
  MLt: { x: 468, y: 110 },
  MRt: { x: 732, y: 110 },
  MB1: { x: 536, y: 112 },
  MB2: { x: 600, y: 110 },
  MB3: { x: 664, y: 112 },
  // tableau de pilotage
  B0: { x: 995, y: 236 },
  B1: { x: 925, y: 182 },
  B2: { x: 995, y: 186 },
  B3: { x: 1065, y: 182 },
  // pôles : entrée, allée, postes, devant
  P1: { x: 205, y: 344 }, Pa1: { x: 205, y: 450 }, Pb1: { x: 205, y: 530 },
  P2: { x: 600, y: 344 }, Pa2: { x: 600, y: 450 }, Pb2: { x: 600, y: 530 },
  P3: { x: 995, y: 344 }, Pa3: { x: 995, y: 450 }, Pb3: { x: 995, y: 530 },
  S_memo: { x: 122, y: 450 },
  S_minutes: { x: 288, y: 450 },
  S_organize: { x: 517, y: 450 },
  S_formation: { x: 683, y: 450 },
  S_strategy: { x: 912, y: 450 },
  S_flow: { x: 1078, y: 450 },
  V_memo: { x: 150, y: 534 },
  V_minutes: { x: 262, y: 534 },
  V_organize: { x: 545, y: 534 },
  V_formation: { x: 655, y: 534 },
  V_strategy: { x: 940, y: 534 },
  V_flow: { x: 1050, y: 534 },
};

const EDGES: [string, string][] = [
  ["C1", "C2"], ["C2", "C3"],
  ["C1", "A0"], ["A0", "A1"], ["A0", "A2"],
  ["C2", "M0"], ["M0", "MF1"], ["M0", "MF2"], ["M0", "ML"], ["M0", "MR"],
  ["ML", "MLt"], ["MR", "MRt"], ["MLt", "MB1"], ["MRt", "MB3"], ["MB1", "MB2"], ["MB2", "MB3"],
  ["C3", "B0"], ["B0", "B1"], ["B0", "B2"], ["B0", "B3"],
  ["C1", "P1"], ["P1", "Pa1"], ["Pa1", "Pb1"], ["Pa1", "S_memo"], ["Pa1", "S_minutes"], ["Pb1", "V_memo"], ["Pb1", "V_minutes"],
  ["C2", "P2"], ["P2", "Pa2"], ["Pa2", "Pb2"], ["Pa2", "S_organize"], ["Pa2", "S_formation"], ["Pb2", "V_organize"], ["Pb2", "V_formation"],
  ["C3", "P3"], ["P3", "Pa3"], ["Pa3", "Pb3"], ["Pa3", "S_strategy"], ["Pa3", "S_flow"], ["Pb3", "V_strategy"], ["Pb3", "V_flow"],
];

const ADJ: Record<string, string[]> = {};
for (const [a, b] of EDGES) {
  (ADJ[a] ??= []).push(b);
  (ADJ[b] ??= []).push(a);
}

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

/** Plus court chemin (Dijkstra) entre deux nœuds du graphe. */
export function route(from: string, to: string): string[] {
  if (from === to) return [from];
  const d: Record<string, number> = { [from]: 0 };
  const prev: Record<string, string> = {};
  const open = new Set(Object.keys(NODES));
  while (open.size) {
    let u = "";
    let best = Infinity;
    for (const n of open) if ((d[n] ?? Infinity) < best) { best = d[n]; u = n; }
    if (!u || u === to) break;
    open.delete(u);
    for (const v of ADJ[u] ?? []) {
      const alt = d[u] + dist(NODES[u], NODES[v]);
      if (alt < (d[v] ?? Infinity)) { d[v] = alt; prev[v] = u; }
    }
  }
  const path = [to];
  while (path[0] !== from) {
    const p = prev[path[0]];
    if (!p) return [from, to];
    path.unshift(p);
  }
  return path;
}

export function pathLength(pts: Pt[]) {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += dist(pts[i - 1], pts[i]);
  return l;
}

export const HOME: Record<AgentId, string> = {
  memo: "S_memo",
  minutes: "S_minutes",
  organize: "S_organize",
  formation: "S_formation",
  strategy: "S_strategy",
  flow: "S_flow",
};

export const DESKS: { id: AgentId; x: number; y: number }[] = [
  { id: "memo", x: 122, y: 458 },
  { id: "minutes", x: 288, y: 458 },
  { id: "organize", x: 517, y: 458 },
  { id: "formation", x: 683, y: 458 },
  { id: "strategy", x: 912, y: 458 },
  { id: "flow", x: 1078, y: 458 },
];

// ---------------------------------------------------------------- Chorégraphie

export interface Assignment {
  node: string;
  state: Exclude<FigureState, "walking">;
  label: string;
}

export interface Beat {
  assign: Partial<Record<AgentId, Assignment>>;
  feed: { agent: AgentId; text: string }[];
  transfer?: { from: AgentId; to: AgentId; kind: "doc" | "chart" | "list" };
  zone?: "archives" | "meeting" | "board";
  dwell: number; // secondes après la dernière arrivée
}

const W = (node: string, label: string): Assignment => ({ node, state: "working", label });
const I = (node: string, label: string): Assignment => ({ node, state: "interacting", label });
const D = (node: string, label: string): Assignment => ({ node, state: "completed", label });

export const DEFAULT_LABEL: Record<AgentId, string> = {
  memo: "Analyse un dossier",
  minutes: "Structure une réunion",
  organize: "Analyse un questionnaire",
  formation: "Conçoit un module",
  strategy: "Prépare une analyse",
  flow: "Suit les échéances",
};

export const OPENING: Beat = {
  assign: {},
  feed: [{ agent: "flow", text: "Session ouverte — 6 agents à leur poste" }],
  dwell: 4,
};

export const BEATS: Beat[] = [
  {
    assign: { memo: W("A1", "Consulte les archives"), flow: W("B3", "Actualise le pilotage") },
    feed: [
      { agent: "memo", text: "MEMO consulte les archives documentaires" },
      { agent: "flow", text: "FLOW actualise le tableau de pilotage" },
    ],
    zone: "archives",
    dwell: 5,
  },
  {
    assign: {
      memo: I("MF1", "Transmet une synthèse"),
      minutes: I("MF2", "Reçoit la synthèse"),
      flow: W(HOME.flow, "Suit les échéances"),
    },
    feed: [{ agent: "memo", text: "MEMO transmet une synthèse à MINUTES" }],
    transfer: { from: "memo", to: "minutes", kind: "doc" },
    zone: "meeting",
    dwell: 5,
  },
  {
    assign: {
      memo: D(HOME.memo, "Synthèse livrée"),
      minutes: W(HOME.minutes, "Rédige le compte rendu"),
      organize: I("B1", "Présente 3 axes"),
      strategy: I("B2", "Revoit les priorités"),
    },
    feed: [
      { agent: "memo", text: "MEMO a terminé l'analyse d'un dossier" },
      { agent: "organize", text: "ORGANIZE présente trois axes d'amélioration à STRATEGY" },
    ],
    transfer: { from: "organize", to: "strategy", kind: "chart" },
    zone: "board",
    dwell: 5,
  },
  {
    assign: {
      memo: W(HOME.memo, "Classe les documents"),
      minutes: D(HOME.minutes, "Compte rendu prêt"),
      organize: I("MB1", "Atelier diagnostic"),
      formation: I("MB2", "Atelier diagnostic"),
      strategy: I("MB3", "Atelier diagnostic"),
    },
    feed: [
      { agent: "minutes", text: "MINUTES a préparé un compte rendu" },
      { agent: "formation", text: "Réunion : ORGANIZE, FORMATION et STRATEGY alignent diagnostic et parcours" },
    ],
    transfer: { from: "organize", to: "formation", kind: "list" },
    zone: "meeting",
    dwell: 6,
  },
  {
    assign: {
      minutes: W(HOME.minutes, "Prépare le plan d'action"),
      organize: I(HOME.organize, "Partage le plan d'action"),
      formation: D(HOME.formation, "Parcours structuré"),
      strategy: W(HOME.strategy, "Compare les scénarios"),
      flow: I("V_organize", "Récupère le plan d'action"),
    },
    feed: [
      { agent: "formation", text: "FORMATION a structuré un parcours pédagogique" },
      { agent: "flow", text: "FLOW récupère le plan d'action auprès d'ORGANIZE" },
    ],
    transfer: { from: "organize", to: "flow", kind: "list" },
    dwell: 5,
  },
  {
    assign: {
      memo: { node: HOME.memo, state: "idle", label: "En pause" },
      organize: W(HOME.organize, "Analyse un questionnaire"),
      formation: W(HOME.formation, "Crée des exercices"),
      flow: D(HOME.flow, "Mission actualisée"),
    },
    feed: [{ agent: "flow", text: "FLOW a actualisé le suivi d'une mission" }],
    dwell: 5,
  },
];
