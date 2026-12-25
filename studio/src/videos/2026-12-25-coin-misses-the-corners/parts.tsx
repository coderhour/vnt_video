import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-coin-misses-the-corners';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const tx = String.raw;
export const S3 = Math.sqrt(3);
export type P = [number, number];
export type Tr = (p: P) => P;

// ---- maths -> pixel transforms
export const T1: Tr = ([x, y]) => [100 + 60 * x, 780 - 60 * y];
export const shiftT1 = (dx: number): Tr => ([x, y]) => [100 + 60 * x + dx, 780 - 60 * y];
export const T2: Tr = ([x, y]) => [120 + 300 * x, 760 - 300 * y];
export const TV: Tr = ([x, y]) => [100 + 68 * x, 780 - 68 * y];

// ---- the big triangle (side 12) and the variant (side 6 sqrt 3)
export const BIG: P[] = [[0, 0], [12, 0], [6, 6 * S3]];
export const OBIG: P[] = [[S3, 1], [12 - S3, 1], [6, 6 * S3 - 2]];
export const MID: P[] = [[2 * S3, 2], [12 - 2 * S3, 2], [6, 6 * S3 - 4]];
export const VAR: P[] = [[0, 0], [6 * S3, 0], [3 * S3, 9]];
export const OVAR: P[] = [[S3, 1], [5 * S3, 1], [3 * S3, 7]];
export const VMID: P[] = [[2 * S3, 2], [4 * S3, 2], [3 * S3, 5]];

/** Kites relative to the coin centre O (maths coords): corner W and the two touch points. Same for every triangle. */
export const KR = [
  { W: [-S3, -1] as P, T1: [0, -1] as P, T2: [-S3 / 2, 0.5] as P },
  { W: [S3, -1] as P, T1: [0, -1] as P, T2: [S3 / 2, 0.5] as P },
  { W: [0, 2] as P, T1: [-S3 / 2, 0.5] as P, T2: [S3 / 2, 0.5] as P },
];

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const poly = (pts: P[]) => pts.map((p) => `${p[0]},${p[1]}`).join(' ');
export const px = (c: P, k: number, r: P): P => [c[0] + k * r[0], c[1] - k * r[1]];
const arc = (c: P, k: number, a: P, b: P) => {
  const a1 = Math.atan2(a[1] - c[1], a[0] - c[0]);
  const a2 = Math.atan2(b[1] - c[1], b[0] - c[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return `A ${k} ${k} 0 0 ${d > 0 ? 1 : 0} ${b[0]} ${b[1]}`;
};
const pts = (c: P, k: number, i: number) => {
  const g = KR[i];
  return { W: px(c, k, g.W), a: px(c, k, g.T1), b: px(c, k, g.T2) };
};
export const scrapD = (i: number, c: P, k: number) => {
  const { W, a, b } = pts(c, k, i);
  return `M${W} L${a} ${arc(c, k, a, b)} Z`;
};
export const kiteD = (i: number, c: P, k: number) => {
  const { W, a, b } = pts(c, k, i);
  return `M${W} L${a} L${c} L${b} Z`;
};
export const sliceD = (i: number, c: P, k: number) => {
  const { a, b } = pts(c, k, i);
  return `M${c} L${a} ${arc(c, k, a, b)} Z`;
};
/** Sector at c between maths angles a1 < a2 (degrees). */
export const sectorD = (c: P, k: number, a1: number, a2: number) => {
  const p = (a: number): P => [c[0] + k * Math.cos((a * Math.PI) / 180), c[1] - k * Math.sin((a * Math.PI) / 180)];
  const s = p(a1), e = p(a2);
  return `M${c} L${s} A ${k} ${k} 0 0 0 ${e[0]} ${e[1]} Z`;
};

// ---- motion helpers
export const vis = (f: number, s: number, e?: number, d = 10) => ease(f, s, d) * (e === undefined ? 1 : 1 - ease(f, e, d));
export const pulse = (f: number, s: number, d = 26) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(t * Math.PI);
};
/** Coin parameter u along A->B->C->A, `n` legs from integer `from`, with a dwell in each corner. */
export const lap = (f: number, s: number, e: number, from = 0, n = 3) => {
  const p = Math.min(1, Math.max(0, (f - s) / (e - s)));
  const seg = p * n;
  const leg = Math.min(Math.floor(seg), n - 1);
  const m = Math.min(1, (seg - leg) / 0.8);
  return from + leg + m * m * (3 - 2 * m);
};
export const coinAt = (u: number, O: P[]): P => {
  const k = Math.floor(u + 1e-9) % 3;
  const t = u - Math.floor(u + 1e-9);
  const a = O[k], b = O[(k + 1) % 3];
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
};
export const Ln = (f: number, s: number, d = 14) => ease(f, s, d);

// ---- svg bits
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
export const TriFill: React.FC<{ tr: Tr; pts: P[] }> = ({ tr, pts }) => <polygon points={poly(pts.map(tr))} fill={C.card} />;
export const TriRim: React.FC<{ tr: Tr; pts: P[]; w?: number }> = ({ tr, pts, w = 8 }) => (
  <polygon points={poly(pts.map(tr))} fill="none" stroke="#333" strokeWidth={w} strokeLinejoin="round" />
);
export const Coin: React.FC<{ c: P; k?: number; o?: number }> = ({ c, k = 60, o = 1 }) => (
  <g opacity={o}>
    <circle cx={c[0]} cy={c[1]} r={k} fill="rgba(12,194,129,0.22)" stroke={C.primary} strokeWidth={6} />
    <circle cx={c[0]} cy={c[1]} r={k / 12} fill={C.primary} />
  </g>
);
export const Seg: React.FC<{ a: P; b: P; color?: string; w?: number; dash?: string; p?: number; o?: number; cap?: 'butt' | 'round' }> = ({ a, b, color = '#333', w = 6, dash, p = 1, o = 1, cap = 'round' }) => (
  <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], p)} y2={lerp(a[1], b[1], p)} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap={cap} opacity={o} />
);
export const Dot: React.FC<{ c: P; r?: number; color?: string; o?: number }> = ({ c, r = 8, color = '#333', o = 1 }) => <circle cx={c[0]} cy={c[1]} r={r} fill={color} opacity={o} />;
/** Right-angle mark at pixel V between unit directions d1 and d2 (pixel space). */
export const RightMark: React.FC<{ v: P; d1: P; d2: P; s?: number; o?: number }> = ({ v, d1, d2, s = 30, o = 1 }) => (
  <polyline points={poly([[v[0] + s * d1[0], v[1] + s * d1[1]], [v[0] + s * (d1[0] + d2[0]), v[1] + s * (d1[1] + d2[1])], [v[0] + s * d2[0], v[1] + s * d2[1]]])} fill="none" stroke="#333" strokeWidth={4} opacity={o} />
);
export const Hatch: React.FC = () => (
  <defs>
    <pattern id="hatch" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width={16} height={16} fill="rgba(239,67,67,0.10)" />
      <line x1={0} y1={0} x2={0} y2={16} stroke={C.red} strokeWidth={6} />
    </pattern>
  </defs>
);

// ---- html bits
/** Maths or label placed at (x, y): anchor 'l' = left/top, 'c' = centred. Fades in at `start`, out at `end`. */
export const T: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; anchor?: 'l' | 'c'; box?: string; bg?: string }> = ({
  x, y, tex, start, end, size = 56, color = C.ink, anchor = 'l', box, bg,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${anchor === 'c' ? 'translate(-50%,-50%) ' : ''}translateY(${(1 - o) * 16}px)`, opacity: o, whiteSpace: 'nowrap', ...(box && { border: `5px solid ${box}`, borderRadius: 18, padding: '4px 22px' }), ...(bg && { background: bg, borderRadius: 14, padding: '2px 14px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
export const Pl: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, w, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: color, color: '#fff', borderRadius: 40, padding: '10px 30px', fontSize: size, fontWeight: 900, lineHeight: 1.2, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      {children}
    </div>
  );
};
export const Card: React.FC<{ x: number; y: number; w: number; start?: number; children: React.ReactNode; size?: number }> = ({ x, y, w, start = 0, children, size = 36 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 26, padding: '22px 32px', fontSize: size, lineHeight: 1.3, fontWeight: 600, boxShadow: '0 8px 28px rgba(30,40,80,0.09)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};
export const CHOICES = [tx`3\sqrt3-\pi`, tx`48\sqrt3-72`, tx`51\sqrt3-72-\pi`, tx`51\sqrt3-72-\pi/2`, tx`51\sqrt3-72`];
export const ChoiceList: React.FC<{ x: number; y: number; start: number; gap?: number; hi?: number[]; dim?: boolean }> = ({ x, y, start, gap = 82, hi = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: y + i * gap, display: 'flex', alignItems: 'center', gap: 20, background: hi.includes(i) ? 'rgba(123,97,255,0.16)' : C.card, border: hi.includes(i) ? `4px solid ${C.violet}` : '4px solid transparent', borderRadius: 18, padding: '4px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start + i * 3, 10) }}>
          <span style={{ color: C.muted, fontSize: 38, fontWeight: 900 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={50} />
        </div>
      ))}
    </>
  );
};
export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
export const useL = (scene: Scene) => (i: number, t = 0) => at(scene, i, t);
export { clamp };
