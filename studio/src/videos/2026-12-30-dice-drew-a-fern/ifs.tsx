// Fractal engine for this video and its short: affine maps, the seeded chaos game, exact Sierpinski drawing, a canvas stage.
import { useLayoutEffect, useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import { mulberry32 } from '../../lib/anim';

/** x' = a x + b y + e, y' = c x + d y + f, picked with chance p (y points up). Numbers checked in verify.py. */
export type M = readonly [a: number, b: number, c: number, d: number, e: number, f: number, p: number];
export type Dots = { x: Float32Array; y: Float32Array; k: Uint8Array };
export type V2 = readonly [number, number];

export const GREEN = '#5dffb0', AMBER = '#ffc247', BLUE = '#8fa8ff', PINK = '#ff7ab8';
export const ABC = [GREEN, AMBER, BLUE];

export const H = Math.sqrt(3) / 2;
export const TRI: V2[] = [[0, 0], [1, 0], [0.5, H]];
export const SQ: V2[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
export const FERN: M[] = [
  [0.85, 0.04, -0.04, 0.85, 0, 1.6, 0.85], [0.2, -0.26, 0.23, 0.22, 0, 1.6, 0.07], [-0.15, 0.28, 0.26, 0.24, 0, 0.44, 0.07], [0, 0, 0, 0.16, 0, 0, 0.01],
];
/** Jump the share r of the way to one of the corners. */
export const toCorners = (cs: readonly V2[], r = 0.5): M[] => cs.map(([x, y]) => [1 - r, 0, 0, 1 - r, x * r, y * r, 1 / cs.length]);
export const SIER = toCorners(TRI);
/** The Sierpinski rules with every copy turned by `deg` about its own centre (120 degrees = the plain triangle again). */
export const swirl = (deg: number): M[] => {
  const t = (deg * Math.PI) / 180, c = Math.cos(t) / 2, s = Math.sin(t) / 2, g: V2 = [0.5, H / 3];
  return TRI.map(([x, y]) => {
    const mx = (g[0] + x) / 2, my = (g[1] + y) / 2;
    return [c, -s, s, c, mx - c * g[0] + s * g[1], my - s * g[0] - c * g[1], 1 / 3];
  });
};
export const CARPET: M[] = [0, 1, 2, 3, 5, 6, 7, 8].map((i) => [1 / 3, 0, 0, 1 / 3, (i % 3) / 3, Math.floor(i / 3) / 3, 1 / 8]);
export const DRAGON: M[] = [[0.5, -0.5, 0.5, 0.5, 0, 0, 0.5], [-0.5, -0.5, 0.5, -0.5, 1, 0, 0.5]];
const s3 = Math.sqrt(3) / 6;
export const KOCH: M[] = [
  [1 / 3, 0, 0, 1 / 3, 0, 0, 0.25], [1 / 6, -s3, s3, 1 / 6, 1 / 3, 0, 0.25], [1 / 6, s3, -s3, 1 / 6, 0.5, s3, 0.25], [1 / 3, 0, 0, 1 / 3, 2 / 3, 0, 0.25],
];

export const ap = (m: M, [x, y]: V2): V2 => [m[0] * x + m[1] * y + m[4], m[2] * x + m[3] * y + m[5]];

/** n dots of the chaos game (after `skip` warm-up jumps). Same seed = same dice, so changing the rules moves the dots smoothly. */
export const chaos = (maps: readonly M[], n: number, seed: number, start: V2 = [0.3, 0.2], skip = 24): Dots => {
  const rnd = mulberry32(seed);
  const out = { x: new Float32Array(n), y: new Float32Array(n), k: new Uint8Array(n) };
  let p = start;
  for (let i = -skip; i < n; i++) {
    let r = rnd(), k = 0;
    while (k < maps.length - 1 && r >= maps[k][6]) r -= maps[k++][6];
    p = ap(maps[k], p);
    if (i >= 0) { out.x[i] = p[0]; out.y[i] = p[1]; out.k[i] = k; }
  }
  return out;
};

/** World -> screen: [X, Y] = [a x + b y + e, c x + d y + f]. */
export type View = readonly [number, number, number, number, number, number];
/** Put world point `at` on screen point (X, Y), `s` px per unit, turned `deg` clockwise. */
export const view = (at: V2, X: number, Y: number, s: number, deg = 0): View => {
  const t = (deg * Math.PI) / 180, c = Math.cos(t) * s, n = Math.sin(t) * s;
  // screen = rot(deg) * (x, -y)
  return [c, n, n, -c, X - c * at[0] - n * at[1], Y - n * at[0] + c * at[1]];
};
export const px = (v: View, [x, y]: V2): V2 => [v[0] * x + v[1] * y + v[4], v[2] * x + v[3] * y + v[5]];

export const drawDots = (ctx: CanvasRenderingContext2D, d: Dots, v: View, o: { n?: number; size?: number; alpha?: number; color?: (k: number) => string; add?: boolean } = {}) => {
  const { n = d.x.length, size = 2, alpha = 0.8, color = (k) => ABC[k % 3], add = true } = o;
  ctx.save();
  ctx.globalCompositeOperation = add ? 'lighter' : 'source-over';
  ctx.globalAlpha = alpha;
  const W = ctx.canvas.width, Hh = ctx.canvas.height, m = Math.min(Math.floor(n), d.x.length), r = size / 2;
  for (let k = 0; k < 8; k++) {
    ctx.fillStyle = color(k);
    for (let i = 0; i < m; i++) {
      if (d.k[i] !== k) continue;
      const X = v[0] * d.x[i] + v[1] * d.y[i] + v[4], Y = v[2] * d.x[i] + v[3] * d.y[i] + v[5];
      if (X < -size || Y < -size || X > W + size || Y > Hh + size) continue;
      if (size > 5) { ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.fill(); } else ctx.fillRect(X - r, Y - r, size, size);
    }
  }
  ctx.restore();
};

/** The exact Sierpinski triangle under any view, split until pieces are `min` px, off-screen pieces skipped: an endless zoom. */
export const drawSier = (ctx: CanvasRenderingContext2D, v: View, color: (X: number, Y: number) => string, min = 5) => {
  const W = ctx.canvas.width, Hh = ctx.canvas.height;
  const go = (a: V2, b: V2, c: V2) => {
    const x0 = Math.min(a[0], b[0], c[0]), x1 = Math.max(a[0], b[0], c[0]), y0 = Math.min(a[1], b[1], c[1]), y1 = Math.max(a[1], b[1], c[1]);
    if (x1 < 0 || y1 < 0 || x0 > W || y0 > Hh) return;
    if (x1 - x0 < min) {
      ctx.fillStyle = color(a[0], a[1]);
      ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.fill();
      return;
    }
    const m = (p: V2, q: V2): V2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const ab = m(a, b), bc = m(b, c), ca = m(c, a);
    go(a, ab, ca); go(ab, b, bc); go(ca, bc, c);
  };
  go(px(v, TRI[0]), px(v, TRI[1]), px(v, TRI[2]));
};

const mul = (p: View, q: readonly number[]): View => [
  p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3],
  p[0] * q[4] + p[1] * q[5] + p[4], p[2] * q[4] + p[3] * q[5] + p[5],
];
/** View after rule m, or partway there: t = 0 leaves the picture alone, t = 1 is the finished copy. */
export const partway = (v: View, m: M, t = 1): View => mul(v, [1 + (m[0] - 1) * t, m[1] * t, m[2] * t, 1 + (m[3] - 1) * t, m[4] * t, m[5] * t]);
const inverse = (m: readonly number[]) => {
  const D = m[0] * m[3] - m[1] * m[2];
  const a = m[3] / D, b = -m[1] / D, c = -m[2] / D, d = m[0] / D;
  return [a, b, c, d, -(a * m[4] + b * m[5]), -(c * m[4] + d * m[5])];
};
/** Zoom into the copy made by m: at t = 1 that copy fills exactly the place the whole picture had at t = 0. */
export const zoomInto = (v: View, m: M, t: number): View => mul(v, inverse([1 + (m[0] - 1) * t, m[1] * t, m[2] * t, 1 + (m[3] - 1) * t, m[4] * t, m[5] * t]));
/** The dots of the copy made by m. */
export const imageOf = (d: Dots, m: M): Dots => {
  const o = { x: new Float32Array(d.x.length), y: new Float32Array(d.x.length), k: d.k };
  for (let i = 0; i < d.x.length; i++) [o.x[i], o.y[i]] = ap(m, [d.x[i], d.y[i]]);
  return o;
};

/** All copies after `depth` rounds: calls draw with the view of each copy and the first rule used (its corner). */
export const copies = (v: View, maps: readonly M[], depth: number, draw: (v: View, first: number) => void, first = -1) => {
  if (depth === 0) return draw(v, first);
  maps.forEach((m, i) => copies(partway(v, m), maps, depth - 1, draw, first < 0 ? i : first));
};
/** Fill a Path2D given in world units under a view. */
export const fillPath = (ctx: CanvasRenderingContext2D, v: View, path: Path2D, color: string) => {
  ctx.setTransform(v[0], v[2], v[1], v[3], v[4], v[5]);
  ctx.fillStyle = color;
  ctx.fill(path, 'evenodd');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
};

/** Canvas redrawn from scratch every frame (deterministic: `draw` depends only on the frame). */
export const Cv: React.FC<{ draw: (ctx: CanvasRenderingContext2D, f: number) => void; w?: number; h?: number; glow?: number; style?: React.CSSProperties }> = ({ draw, w = 1920, h = 1080, glow = 0, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const f = useCurrentFrame();
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    draw(ctx, f);
  });
  return <canvas ref={ref} width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, filter: glow ? `drop-shadow(0 0 ${glow}px rgba(93,255,176,0.45))` : undefined, ...style }} />;
};

export const PIPS: Record<number, V2[]> = {
  1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
/** A die, 200 units wide, centred on 0,0 (inside an svg). */
export const DieArt: React.FC<{ n: number; color?: string }> = ({ n, color = '#fff' }) => (
  <>
    <rect x={-100} y={-100} width={200} height={200} rx={42} fill={color} stroke="rgba(0,0,0,0.18)" strokeWidth={6} />
    {PIPS[n].map(([x, y], i) => <circle key={i} cx={x * 52} cy={y * 52} r={20} fill="#1a1640" />)}
  </>
);
/** Die that tumbles for `dur` frames from `start`, then rests on n. */
export const Die: React.FC<{ x: number; y: number; size: number; n: number; start: number; dur?: number; color?: string }> = ({ x, y, size, n, start, dur = 16, color }) => {
  const f = useCurrentFrame();
  const t = Math.max(0, Math.min(1, (f - start) / dur));
  const face = t >= 1 || f < start ? n : 1 + ((n + Math.floor((f - start) / 3) * 2 + 1) % 6);
  return (
    <svg style={{ position: 'absolute', left: x - size, top: y - size, overflow: 'visible' }} width={size * 2} height={size * 2} viewBox="-200 -200 400 400">
      <g transform={`translate(0 ${-90 * Math.sin(t * Math.PI)}) rotate(${(1 - t) * -360 + 8})`}><DieArt n={face} color={color} /></g>
    </svg>
  );
};

// ---------- the square game with a banned corner ----------
const RING = [0, 1, 3, 2]; // SQ corner -> its place going around the square
/** May corner c follow corner p? `ban` = steps around the square from the last corner: 0 the same corner, 2 the opposite one, 1 the next one. */
export const allowed = (ban: number, c: number, p: number) => (RING[c] - RING[p] + 4) % 4 !== ban;
export const chaosBan = (ban: number, n: number, seed: number, skip = 24): Dots => {
  const rnd = mulberry32(seed), maps = toCorners(SQ);
  const out = { x: new Float32Array(n), y: new Float32Array(n), k: new Uint8Array(n) };
  let p: V2 = [0.3, 0.34], last = 0;
  for (let i = -skip; i < n; i++) {
    const ok = [0, 1, 2, 3].filter((c) => allowed(ban, c, last));
    last = ok[Math.floor(rnd() * ok.length)];
    p = ap(maps[last], p);
    if (i >= 0) { out.x[i] = p[0]; out.y[i] = p[1]; out.k[i] = last; }
  }
  return out;
};
/** The small squares the last `depth` jumps can reach (outermost = the last jump). */
export const banCells = (v: View, ban: number, depth: number, draw: (v: View, first: number) => void, first = -1, next = -1) => {
  if (depth === 0) return draw(v, first);
  toCorners(SQ).forEach((m, c) => { if (next < 0 || allowed(ban, next, c)) banCells(partway(v, m), ban, depth - 1, draw, first < 0 ? c : first, c); });
};
