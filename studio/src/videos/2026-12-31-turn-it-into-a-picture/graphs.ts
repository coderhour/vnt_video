// Every graph, crossing and region of the video, computed from its equation. No React here: verify.py runs this file with node.
export type P = [number, number];
const { abs, sqrt, sin, cos, PI } = Math;
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const xy = (p: P) => `${p[0].toFixed(3)} ${p[1].toFixed(3)}`;
export const line = (pts: P[]) => `M ${pts.map(xy).join(' L ')}`;
export const poly = (pts: P[]) => `${line(pts)} Z`;

/** Graph of f from a to b: exact corners for straight pieces (`breaks`), or `n` samples for a curve. */
export const plot = (f: (x: number) => number, a: number, b: number, breaks: number[] = [], n = 1): P[] =>
  [...new Set([a, ...range(n - 1).map((i) => a + ((b - a) * (i + 1)) / n), ...breaks.filter((x) => x > a && x < b), b])].sort((p, q) => p - q).map((x) => [x, f(x)]);

/** Zeros of d on [a, b] when d is straight between breaks. */
export const zeros = (d: (x: number) => number, a: number, b: number, breaks: number[]): number[] => {
  const xs = plot(d, a, b, breaks);
  const out: number[] = [];
  xs.forEach(([x, v], i) => {
    if (abs(v) < 1e-12) out.push(x);
    const n = xs[i + 1];
    if (n && abs(v) > 1e-12 && abs(n[1]) > 1e-12 && v * n[1] < 0) out.push(x + ((n[0] - x) * v) / (v - n[1]));
  });
  return out;
};

/** The part of a convex polygon where g ≥ 0 (g linear). */
export const clip = (pts: P[], g: (p: P) => number): P[] =>
  pts.flatMap((p, i) => {
    const q = pts[(i + 1) % pts.length];
    const [a, b] = [g(p), g(q)];
    const cross: P[] = a * b < 0 ? [[p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)]] : [];
    return [...(a >= 0 ? [p] : []), ...cross];
  });

// ---------- Z: | ||x| − 2| − 1 | = x/2. d = how far the graph has slid down, k = how far the part below 0 has swung up
const fold = (v: number, k: number) => (v < 0 ? v * (1 - 2 * k) : v);
export const st1 = (d: number, k: number) => (x: number) => fold(abs(x) - d, k);
export const st2 = (d: number, k: number) => (x: number) => fold(abs(abs(x) - 2) - d, k);
export const zig = st2(1, 1);
export const half = (x: number) => x / 2;
export const ZB = [-3, -2, -1, 0, 1, 2, 3];
/** The graph from x = −4 until it is 4 high. */
export const g1 = (d: number, k: number) => plot(st1(d, k), -4, 4 + d, [-d, 0, d]);
export const g2 = (d: number, k: number) => plot(st2(d, k), -4, 6 + d, [-2 - d, -2, -2 + d, 0, 2 - d, 2, 2 + d]);
export const ZIG = g2(1, 1);
export const HALF = plot(half, -4, 7);
export const SOL = zeros((x) => zig(x) - half(x), -4, 7, ZB).map((x): P => [x, zig(x)]);
/** choice C: the line drawn a hair low (slope 0.45) near the corner (2, 1) */
export const low = (x: number) => 0.45 * x;
export const LOW = zeros((x) => zig(x) - low(x), 1.2, 2.8, ZB).map((x): P => [x, low(x)]);

// ---------- S: |x| ≤ 4, |y| ≤ 4, |x| + |y| ≤ 6
export const QUAD: P[] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
export const SQ: P[] = QUAD.map(([a, b]) => [4 * a, 4 * b]);
export const OCT = QUAD.reduce((p, [a, b]) => clip(p, ([x, y]) => 6 - a * x - b * y), SQ);
export const CUTS = QUAD.map(([a, b]) => clip(SQ, ([x, y]) => a * x + b * y - 6));
export const OCT1 = clip([[0, 0], [4, 0], [4, 4], [0, 4]], ([x, y]) => 6 - x - y);

// ---------- Q: PA² + PB² = PC², so P is on the circle with center (0, −4), radius √32
export const [A, B, CC, D]: P[] = [[0, 0], [4, 0], [4, 4], [0, 4]];
export const M: P = [0, -4];
export const R = sqrt(32);
export const onQ = (deg: number): P => [M[0] + R * cos((deg * PI) / 180), M[1] + R * sin((deg * PI) / 180)];
export const FAR = onQ(-90);
export const NEAR = onQ(90);

// ---------- traps
/** Where the circle of radius r meets the line x + y = s (first quarter). */
const diag = (r: number, s: number): P[] => [-1, 1].map((e) => { const x = (s + e * sqrt(2 * r * r - s * s)) / 2; return [x, s - x]; });
export const MEET8 = QUAD.flatMap(([a, b]) => diag(5, 7).map(([x, y]): P => [a * x, b * y]));
export const diamond = (s: number): P[] => [[s, 0], [0, s], [-s, 0], [0, -s]];
export const GRID13 = range(5).map((r) => range(5).map((c): P => [c - 2, 2 - r]).filter(([x, y]) => abs(x) + abs(y) <= 2));

// ---------- little generic graphs: a parabola and a line; a parabola with roots nobody can read off
export const para = (x: number) => 0.5 * (x - 2) * (x - 2) + 0.4;
export const slant = (x: number) => 0.4 * x + 1;
const pq = (a: number, b: number, c: number) => [-1, 1].map((e) => (-b + e * sqrt(b * b - 4 * a * c)) / (2 * a));
export const PL = pq(0.5, -2.4, 1.4).map((x): P => [x, slant(x)]);
export const ugly = (x: number) => 0.5 * x * x - 1.7 * x + 0.6;
export const UGLY = pq(0.5, -1.7, 0.6);
