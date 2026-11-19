import type { Pt } from '../../lib/grid';

// Geometry for every figure, from the same definitions as verify.py (maths coords, y up).
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** screen = (cx + s x, cy - s y) */
export const mk = (cx: number, cy: number, s: number) => (p: Pt): Pt => [cx + s * p[0], cy - s * p[1]];
export const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
export const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** The two hits of the line from P in direction `ang` (degrees) with the circle (O at origin, radius r): parameters t1 < 0 < t2 when P is inside. */
export const hits = (P: Pt, ang: number, r: number): [number, number] => {
  const u: Pt = [Math.cos(rad(ang)), Math.sin(rad(ang))];
  const b = P[0] * u[0] + P[1] * u[1];
  const disc = Math.sqrt(Math.max(0, b * b - (P[0] * P[0] + P[1] * P[1] - r * r)));
  return [-b - disc, -b + disc];
};
export const along = (P: Pt, ang: number, t: number): Pt => [P[0] + t * Math.cos(rad(ang)), P[1] + t * Math.sin(rad(ang))];

// ---- Figure H (hook): r 5, P 3 from O
export const H_R = 5;
export const H_P: Pt = [-2.4, -1.8];
export const H_STOP1 = deg(Math.atan2(0.6, 0.8)); // 36.87: through O
export const H_STOP2 = H_STOP1 + 90; // 126.87: perpendicular to OP

// ---- Figure I (inside): PA 2, PB 6, PC 3, PD 4
export const I_R = 4.2;
const dI = Math.sqrt(I_R * I_R - 12);
const uI = 150 - deg(Math.acos(-2 / dI));
const wI = 150 + deg(Math.acos(-0.5 / dI));
export const I_P: Pt = [dI * Math.cos(rad(150)), dI * Math.sin(rad(150))];
const [taI, tbI] = hits(I_P, uI, I_R);
const [tcI, tdI] = hits(I_P, wI, I_R);
export const I_A = along(I_P, uI, taI);
export const I_B = along(I_P, uI, tbI);
export const I_C = along(I_P, wI, tcI);
export const I_D = along(I_P, wI, tdI);

// ---- Figure O (outside): r 3, PO 4.5
export const O_R = 3;
export const O_P: Pt = [-4.5, 0];
const [taO, tbO] = hits(O_P, -6, O_R);
const [tcO, tdO] = hits(O_P, 30, O_R);
export const O_A = along(O_P, -6, taO);
export const O_B = along(O_P, -6, tbO);
export const O_TAN = deg(Math.asin(O_R / 4.5));
export const O_PT = Math.sqrt(4.5 * 4.5 - 9);
export const O_T = along(O_P, O_TAN, O_PT);
/** Line 2 through P at angle `ang`: near (C) and far (D) hit, or null when it misses the circle. */
export const oLine2 = (ang: number): [Pt, Pt] => {
  const [t1, t2] = hits(O_P, ang, O_R);
  return [along(O_P, ang, t1), along(O_P, ang, t2)];
};
export const O_C = along(O_P, 30, tcO);
export const O_D = along(O_P, 30, tdO);

// ---- Figure T (tangent proof): r 3, P (-5, 0)
export const T_R = 3;
export const T_P: Pt = [-5, 0];
export const T_T: Pt = [-1.8, 2.4];
export const T_S: Pt = [-1.8, -2.4];

// ---- Example 1 (to scale): r 6
export const E1_R = 6;
export const E1: Record<string, Pt> = {
  P: [-1, Math.sqrt(11)],
  A: [-5, Math.sqrt(11)],
  B: [5, Math.sqrt(11)],
  C: [0.3632, 5.989],
  D: [-4.6353, -3.8097],
};

// ---- Example 2 (off-scale): r 4, O 2 above the line, PA 4
export const E2_R = 4;
const half = Math.sqrt(16 - 4);
export const E2_O: Pt = [4 + half, 2];
export const E2: Record<string, Pt> = { P: [0, 0], A: [4, 0], M: [4 + half, 0], B: [4 + 2 * half, 0], O: E2_O };
{
  const d = Math.hypot(E2_O[0], E2_O[1]);
  const pts = Math.sqrt(d * d - 16);
  const ang = Math.atan2(E2_O[1], E2_O[0]) + Math.asin(4 / d);
  E2.T = [pts * Math.cos(ang), pts * Math.sin(ang)];
}

// ---- generic transforms (maths coords) used by the proof animations
export const scaleAbout = (X: Pt, c: Pt, k: number): Pt => [c[0] + k * (X[0] - c[0]), c[1] + k * (X[1] - c[1])];
export const rotAbout = (X: Pt, c: Pt, angDeg: number): Pt => {
  const a = rad(angDeg);
  const vx = X[0] - c[0];
  const vy = X[1] - c[1];
  return [c[0] + vx * Math.cos(a) - vy * Math.sin(a), c[1] + vx * Math.sin(a) + vy * Math.cos(a)];
};
/** Mirror flip across the line through c at angle `axisDeg`; p = 0 (no flip) .. 1 (full mirror image). The perpendicular part is scaled by 1 - 2p. */
export const flipAbout = (X: Pt, c: Pt, axisDeg: number, p: number): Pt => {
  const a = rad(axisDeg);
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const vx = X[0] - c[0];
  const vy = X[1] - c[1];
  const para = vx * ux + vy * uy;
  const perp = -vx * uy + vy * ux;
  const k = 1 - 2 * p;
  return [c[0] + para * ux - k * perp * uy, c[1] + para * uy + k * perp * ux];
};
export const angleOf = (V: Pt, X: Pt) => deg(Math.atan2(X[1] - V[1], X[0] - V[0]));
export const bisector = (V: Pt, X: Pt, Y: Pt) => {
  const a = angleOf(V, X);
  const b = angleOf(V, Y);
  return Math.abs(a - b) < 180 ? (a + b) / 2 : (a + b + 360) / 2;
};
