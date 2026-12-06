/**
 * Projection axonométrique de la scène (vue 3D « en coupe »).
 *
 * Les déplacements des agents restent calculés dans le plan
 * de la scène (1200 × 610, sceneMap.ts). Ce module convertit un point (x, y, z) du plan en point écran :
 * rotation du plan, inclinaison de la caméra et hauteur verticale.
 */

const THETA = (24 * Math.PI) / 180;
const COS = Math.cos(THETA);
const SIN = Math.sin(THETA);
/** Écrasement vertical du sol (inclinaison de la caméra). */
const TILT = 0.56;
/** Échelle des hauteurs. */
export const ZS = 0.9;

/** Décalage pour que tout le bâtiment soit en coordonnées positives. */
const OX = 272;
const OY = 96;

/** Taille de l'espace écran de la scène (avant zoom caméra). */
export const ISO = { width: 1390, height: 720 } as const;

export type Pt2 = [number, number];

/** Point du plan (x, y) à la hauteur z → point écran. */
export function P(x: number, y: number, z = 0): Pt2 {
  return [x * COS - y * SIN + OX, (x * SIN + y * COS) * TILT - z * ZS + OY];
}

/** Profondeur (plus grand = plus proche de la caméra). */
export function depth(x: number, y: number) {
  return x * SIN + y * COS;
}

/** Matrice SVG qui projette le plan au sol (z = 0). */
export const FLOOR_MATRIX = `matrix(${COS} ${SIN * TILT} ${-SIN} ${COS * TILT} ${OX} ${OY})`;

/** Transformation d'un élément plat posé à la hauteur z (plateau de table, tapis…). */
export const flatAt = (z: number) => (z ? `translate(0 ${-z * ZS}) ${FLOOR_MATRIX}` : FLOOR_MATRIX);

export const pts = (list: Pt2[]) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** Rectangle du plan → boîte englobante à l'écran. */
export function screenRect(r: { x: number; y: number; w: number; h: number }, zTop = 0) {
  const c = [P(r.x, r.y), P(r.x + r.w, r.y), P(r.x, r.y + r.h), P(r.x + r.w, r.y + r.h), P(r.x, r.y, zTop), P(r.x + r.w, r.y, zTop)];
  const xs = c.map((p) => p[0]);
  const ys = c.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

/** Assombrit / éclaircit une couleur hexadécimale. */
export function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}
