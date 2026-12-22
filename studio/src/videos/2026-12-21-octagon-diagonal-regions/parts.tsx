import { Audio, Sequence, staticFile } from 'remotion';
import { pop } from '../../lib/anim';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-21-octagon-diagonal-regions';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const ORANGE = C.amber;
export const TEAL = '#1aa391';

// ---------- unit geometry (maths y-up) ----------
export type U = [number, number];
export type VS = Record<string, U>;
export type Tr = { cx: number; cy: number; R: number };
export const FIG: Tr = { cx: 700, cy: 450, R: 360 };
/** Map a unit point to the screen. */
export const m = (T: Tr, p: U): Pt => [T.cx + T.R * p[0], T.cy - T.R * p[1]];
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerpT = (a: Tr, b: Tr, t: number): Tr => ({ cx: lerp(a.cx, b.cx, t), cy: lerp(a.cy, b.cy, t), R: lerp(a.R, b.R, t) });

const ang = (deg: number): U => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
export const NAMES = 'ABCDEFGH';
export const OCT: VS = Object.fromEntries(NAMES.split('').map((c, i) => [c, ang(112.5 - 45 * i)]));
export const HEX: VS = Object.fromEntries('ABCDEF'.split('').map((c, i) => [c, ang(120 - 60 * i)]));

/** All diagonals (pairs of non-adjacent corners) as names like "AC". */
export const diagsOf = (names: string): string[] => {
  const n = names.length;
  const out: string[] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (j - i !== 1 && !(i === 0 && j === n - 1)) out.push(names[i] + names[j]);
  return out;
};
export const OCT_DIAGS = diagsOf('ABCDEFGH');
export const HEX_DIAGS = diagsOf('ABCDEF');
export const OCT_LONG = ['AE', 'BF', 'CG', 'DH'];
export const HEX_LONG = ['AD', 'BE', 'CF'];

const cross = (V: VS, a: string, b: string): U | null => {
  if (a[0] === b[0] || a[0] === b[1] || a[1] === b[0] || a[1] === b[1]) return null;
  const [p, q, r, s] = [V[a[0]], V[a[1]], V[b[0]], V[b[1]]];
  const den = (p[0] - q[0]) * (r[1] - s[1]) - (p[1] - q[1]) * (r[0] - s[0]);
  if (Math.abs(den) < 1e-12) return null;
  const t = ((p[0] - r[0]) * (r[1] - s[1]) - (p[1] - r[1]) * (r[0] - s[0])) / den;
  const u = -((p[0] - q[0]) * (p[1] - r[1]) - (p[1] - q[1]) * (p[0] - r[0])) / den;
  if (t > 1e-9 && t < 1 - 1e-9 && u > 1e-9 && u < 1 - 1e-9) return [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])];
  return null;
};
export const X = (V: VS, a: string, b: string) => cross(V, a, b);

/** All meeting points inside, with the diagonals through each. */
export const meets = (V: VS, diags: string[]): { pt: U; ds: string[] }[] => {
  const map = new Map<string, { pt: U; ds: Set<string> }>();
  for (let i = 0; i < diags.length; i++)
    for (let j = i + 1; j < diags.length; j++) {
      const p = cross(V, diags[i], diags[j]);
      if (!p) continue;
      const k = `${Math.round(p[0] * 1e5)},${Math.round(p[1] * 1e5)}`;
      const e = map.get(k) ?? { pt: p, ds: new Set<string>() };
      e.ds.add(diags[i]);
      e.ds.add(diags[j]);
      map.set(k, e);
    }
  return [...map.values()].map((e) => ({ pt: e.pt, ds: [...e.ds] }));
};
export const OCT_MEETS = meets(OCT, OCT_DIAGS);
export const OCT_CENTER: U = [0, 0];
/** The 8 triple points, ordered by the long diagonal they sit on (CG first), two per long diagonal. */
export const TRIPLES: { pt: U; ds: string[] }[] = OCT_MEETS.filter((e) => e.ds.length === 3);
export const hasD = (e: { ds: string[] }, n: string) => e.ds.includes(n);
export const triOn = (n: string) => TRIPLES.filter((e) => hasD(e, n));

/** Rotate a unit point clockwise (as seen on screen) by deg. */
export const rotCW = (p: U, deg: number): U => {
  const t = (deg * Math.PI) / 180;
  return [p[0] * Math.cos(t) + p[1] * Math.sin(t), -p[0] * Math.sin(t) + p[1] * Math.cos(t)];
};

// ---------- the 10 pieces of slice OAB (unit coords) ----------
const a = OCT.A, b = OCT.B;
const k1 = 0.1585, k2 = 0.3827, k3 = 0.5412, k4 = 0.6997, k5 = 0.7654, k6 = 0.2706, k7 = 0.6533;
export const PIECES: U[][] = [
  [[0, 0], [k1, k2], [-k1, k2]],
  [[0, k3], [-k1, k2], [k1, k2]],
  [[k1, k4], [0, k3], [k1, k2], [k6, k7]],
  [[-k1, k4], [0, k3], [-k1, k2], [-k6, k7]],
  [[0, k5], [-k1, k4], [0, k3], [k1, k4]],
  [[0, k5], [k1, k4], b],
  [[0, k5], [-k1, k4], a],
  [a, [-k6, k7], [-k1, k4]],
  [b, [k6, k7], [k1, k4]],
  [a, b, [0, k5]],
];
export const PCOL = ['#7b61ff', '#3c83f6', '#0cc281', '#f59f0a', '#ef6fa4', '#22b8cf', '#a3c926', '#ff8a5c', '#9b59d0', '#4db37f'];

// ---------- hexagon slice OAB pieces ----------
const hq = 0.25, hy = 0.433, hc = 0.57735;
export const HPIECES: U[][] = [
  [[0, 0], [-hq, hy], [0, hc], [hq, hy]],
  [HEX.A, [-hq, hy], [0, hc]],
  [HEX.B, [hq, hy], [0, hc]],
  [HEX.A, HEX.B, [0, hc]],
];

// ---------- the wobbly octagon of the intro (corners moved 0.03-0.05) ----------
const W: Record<string, U> = { A: [-0.04, 0.03], B: [0.03, 0.045], C: [-0.045, -0.02], D: [0.03, 0.04], E: [-0.03, -0.05], F: [0.05, -0.03], G: [0.035, 0.04], H: [-0.04, -0.035] };
export const WOBBLY: VS = Object.fromEntries(NAMES.split('').map((c) => [c, [OCT[c][0] + W[c][0], OCT[c][1] + W[c][1]] as U]));

// ---------- chime badge ----------
export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

export const Badge: React.FC<{ x: number; y: number; start: number; value: string; sub?: string; d?: number; f: number }> = ({ x, y, start, value, sub, d = 240, f }) => {
  const s = pop(f, start);
  return (
    <>
      <Chime at={start} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', fontWeight: 900 }}>
          {sub && <div style={{ fontSize: d * 0.17, lineHeight: 1 }}>{sub}</div>}
          <div style={{ fontSize: d * 0.42, lineHeight: 1.05 }}>{value}</div>
        </div>
      )}
    </>
  );
};
