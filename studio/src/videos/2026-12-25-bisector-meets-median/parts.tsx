import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-bisector-meets-median';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const GREEN = C.primary;
export const PURP = C.violet;
export const ORANGE = '#f97316';
export const RED = C.red;
export const OK = C.green;
export const BLUEF = 'rgba(60,131,246,0.28)';
export const PINKF = 'rgba(236,72,153,0.24)';
export const AMBERF = 'rgba(245,158,11,0.30)';
export const PX = 900;
export const NEVER = 1e9;

export type V = [number, number];
export type View = { ox: number; oy: number; U: number };
export type Spec = { B: V; C: V; D: V };
export const MAIN: Spec = { B: [4, 3], C: [8, -6], D: [16 / 3, 0] };
export const VAR: Spec = { B: [12, 5], C: [24, -10], D: [16, 0] };
export const P: View = { ox: 140, oy: 410, U: 68 };
export const W: View = { ox: 650, oy: 370, U: 76 };
export const VV: View = { ox: 110, oy: 330, U: 31 };

export const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));

/** All the figure's points (screen coordinates) from world coordinates: same numbers as verify.py. */
export const geo = (s: Spec, v: View) => {
  const px = (x: number, y: number): V => [v.ox + x * v.U, v.oy - y * v.U];
  const A = px(0, 0), B = px(...s.B), Cc = px(...s.C), D = px(...s.D);
  const M = px(s.C[0] / 2, s.C[1] / 2), K = px(s.B[0], 0), Rr = px(s.C[0], 0);
  return { px, A, B, C: Cc, D, M, K, R: Rr };
};
export type G = ReturnType<typeof geo>;

export const Seg: React.FC<{ a: V; b: V; p?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ a, b, p = 1, color = C.ink, w = 6, dash, op = 1 }) => {
  if (p <= 0 || op <= 0) return null;
  const e = lerp(a, b, Math.min(1, p));
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};

export const RightMark: React.FC<{ at: V; to1: V; to2: V; size?: number; op?: number; color?: string }> = ({ at: p, to1, to2, size = 26, op = 1, color = C.ink }) => {
  if (op <= 0) return null;
  const u = (t: V): V => { const d = Math.hypot(t[0] - p[0], t[1] - p[1]) || 1; return [(t[0] - p[0]) / d, (t[1] - p[1]) / d]; };
  const a = u(to1), b = u(to2);
  return <path d={`M ${p[0] + a[0] * size} ${p[1] + a[1] * size} L ${p[0] + (a[0] + b[0]) * size} ${p[1] + (a[1] + b[1]) * size} L ${p[0] + b[0] * size} ${p[1] + b[1] * size}`} fill="none" stroke={color} strokeWidth={5} opacity={op} />;
};

/** Equal-length ticks across segment ab, centred `at` of the way along it. */
export const Ticks: React.FC<{ a: V; b: V; n?: number; at?: number; color?: string; op: number }> = ({ a, b, n = 1, at = 0.5, color = C.ink, op }) => {
  if (op <= 0) return null;
  const m = lerp(a, b, at);
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: V = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const nr: V = [-u[1], u[0]];
  return (
    <g stroke={color} strokeWidth={6} strokeLinecap="round" opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const c: V = [m[0] + u[0] * (i - (n - 1) / 2) * 14, m[1] + u[1] * (i - (n - 1) / 2) * 14];
        return <line key={i} x1={c[0] - nr[0] * 14} y1={c[1] - nr[1] * 14} x2={c[0] + nr[0] * 14} y2={c[1] + nr[1] * 14} />;
      })}
    </g>
  );
};

/** Arc (screen) round `c` from screen angle a0 to a1 (degrees, y down, +angle = clockwise). */
export const ArcAt: React.FC<{ c: V; r: number; a0: number; a1: number; color: string; w?: number; op?: number }> = ({ c, r, a0, a1, color, w = 8, op = 1 }) => {
  if (op <= 0) return null;
  const p = (a: number) => `${c[0] + r * Math.cos((a * Math.PI) / 180)} ${c[1] + r * Math.sin((a * Math.PI) / 180)}`;
  return <path d={`M ${p(a0)} A ${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${p(a1)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} />;
};

/** "Parallel" chevrons on a vertical segment pointing up. */
export const Par: React.FC<{ at: V; op: number; color?: string }> = ({ at: p, op, color = ORANGE }) => {
  if (op <= 0) return null;
  return (
    <g fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={op}>
      {[-9, 9].map((d) => <path key={d} d={`M ${p[0] - 13} ${p[1] + d + 8} L ${p[0]} ${p[1] + d - 8} L ${p[0] + 13} ${p[1] + d + 8}`} />)}
    </g>
  );
};

export const poly = (...pts: V[]) => pts.map((p) => `${p[0]},${p[1]}`).join(' ');

export type LP = {
  tri?: number; triOp?: number; ad?: number; adGlow?: number; bm?: number; bmOp?: number; bmGlow?: number;
  arcs?: number; rm?: number; mOn?: number; mTicks?: number; five?: number; fiveTex?: string; bm6?: number; kOn?: number; dOn?: number; num?: string;
};
const pos = (n?: number) => (n ?? 0) > 0;

/** The figure for one triangle: `L` picks the layers, `under` goes below the lines, `svg` above, `html` adds labels. */
export const Fig: React.FC<{ s?: Spec; v: View; L?: LP; under?: (g: G) => React.ReactNode; svg?: (g: G) => React.ReactNode; html?: (g: G) => React.ReactNode; lab?: boolean }> = ({ s = MAIN, v, L = {}, under, svg, html, lab = true }) => {
  const g = geo(s, v);
  const { A, B, C: Cc, D, M, K } = g;
  const tri = L.tri ?? 1;
  const adP = L.ad ?? 1, bmP = L.bm ?? 1, mOn = L.mOn ?? 1, dOn = L.dOn ?? adP;
  return (
    <>
      <Stage>
        {under?.(g)}
        <polygon points={poly(A, B, Cc)} fill={`rgba(51,51,51,0.04)`} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" opacity={(L.triOp ?? 1) * tri} />
        {pos(L.adGlow) && <Seg a={A} b={D} p={1} color={PURP} w={24} op={0.28 * (L.adGlow ?? 0)} />}
        {pos(L.bmGlow) && <Seg a={B} b={M} p={1} color={GREEN} w={24} op={0.28 * (L.bmGlow ?? 0)} />}
        <Seg a={A} b={D} p={adP} color={PURP} w={9} />
        <Seg a={B} b={M} p={bmP * (L.bmOp ?? 1)} color={GREEN} w={9} op={L.bmOp ?? 1} />
        <ArcAt c={A} r={58} a0={-33} a1={-3} color={PURP} w={8} op={L.arcs ?? 0} />
        <ArcAt c={A} r={58} a0={3} a1={33} color={PURP} w={8} op={L.arcs ?? 0} />
        <ArcAt c={A} r={74} a0={-33} a1={-3} color={PURP} w={8} op={L.arcs ?? 0} />
        <ArcAt c={A} r={74} a0={3} a1={33} color={PURP} w={8} op={L.arcs ?? 0} />
        <RightMark at={K} to1={A} to2={M} op={L.rm ?? 0} />
        <Ticks a={A} b={M} n={2} at={0.75} op={L.mTicks ?? 0} />
        <Ticks a={M} b={Cc} n={2} at={0.25} op={L.mTicks ?? 0} />
        {svg?.(g)}
        <g>
          <circle cx={A[0]} cy={A[1]} r={10} fill={C.ink} />
          <circle cx={B[0]} cy={B[1]} r={10} fill={C.ink} />
          <circle cx={Cc[0]} cy={Cc[1]} r={10} fill={C.ink} />
          {dOn > 0.9 && <circle cx={D[0]} cy={D[1]} r={10} fill={PURP} stroke="#fff" strokeWidth={3} />}
          {mOn > 0.5 && <circle cx={M[0]} cy={M[1]} r={11} fill={GREEN} stroke="#fff" strokeWidth={3} />}
          {pos(L.kOn) && <circle cx={K[0]} cy={K[1]} r={9} fill={C.ink} opacity={L.kOn} />}
        </g>
      </Stage>
      {lab && (
        <>
          <Lbl x={A[0] - 38} y={A[1]} tex="A" />
          <Lbl x={B[0]} y={B[1] - 44} tex="B" />
          <Lbl x={Cc[0] + 42} y={Cc[1]} tex="C" />
          <Lbl x={D[0] + 36} y={D[1] - 34} tex="D" op={dOn > 0.9 ? 1 : 0} />
          <Lbl x={M[0] - 40} y={M[1] + 30} tex="M" op={mOn} />
          <Lbl x={K[0] - 36} y={K[1] - 34} tex="K" op={L.kOn ?? 0} />
        </>
      )}
      {pos(L.five) && <Lbl x={(A[0] + B[0]) / 2 - 36} y={(A[1] + B[1]) / 2 - 36} tex={L.fiveTex ?? '5'} op={L.five} />}
      {pos(L.bm6) && (
        <Lbl x={K[0] + 88} y={(K[1] + M[1]) / 2 + (L.num ? 0 : 30)} tex={`BM=${L.num ?? '6'}`} op={L.bm6} size={44} />
      )}
      {html?.(g)}
    </>
  );
};

export const Lbl: React.FC<{ x: number; y: number; tex: string; op?: number; size?: number; color?: string; halo?: boolean }> = ({ x, y, tex, op = 1, size = 52, color = C.ink, halo = true }) => {
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: op, whiteSpace: 'nowrap', ...(halo && { background: 'rgba(255,255,255,0.88)', borderRadius: 14, padding: '0 8px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Maths row in the right panel. */
export const R: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, end = NEVER, x = PX, size = 52, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; w?: number; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = NEVER, color, w, bg = C.card, size = 52, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: bg, border: `6px solid ${color}`, borderRadius: 30, padding: '12px 30px', fontSize: size, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 10px 30px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', ...s, opacity: o }}>{children}</div>
  );
};

export const AnsChip: React.FC<{ x: number; y: number; start: number; chime: number; tex: string; letter?: string }> = ({ x, y, start, chime, tex, letter = 'D' }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: OK, color: '#fff', borderRadius: 36, padding: tex.includes('frac') ? '26px 40px' : '8px 40px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', opacity: s, transform: `scale(${0.85 + 0.15 * s})`, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          {letter && <span style={{ fontSize: 84, fontWeight: 900 }}>{letter}</span>}
          <Tex tex={tex} size={80} color="#fff" />
        </div>
      )}
    </>
  );
};
