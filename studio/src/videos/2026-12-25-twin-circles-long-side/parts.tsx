import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-twin-circles-long-side';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export type P = [number, number];
export { Stage, Tex, C };

/** Maths coords (y up) -> pixels, for a figure with origin (ox, oy) and `u` px per unit. */
export const mk = (ox: number, oy: number, u: number) => (p: P): P => [ox + u * p[0], oy - u * p[1]];
export const U = 84;
export const S = mk(150, 760, U);

export const R = 10 / 7;
export const A: P = [8, 0];
export const B: P = [0, 6];
export const Z: P = [0, 0];
export const PA: P = [8 - 3 * R, R]; // twin near A
export const QB: P = [R, 6 - 2 * R]; // twin near B
export const T1: P = [8 - 2.4 * R, 1.8 * R]; // twin A touches AB
export const T2: P = [1.6 * R, 6 - 1.2 * R]; // twin B touches AB
export const M: P = [(PA[0] + QB[0]) / 2, (PA[1] + QB[1]) / 2];
export const O: P = [2, 2];
export const TB: P = [3.2, 3.6]; // big circle touches AB
export const GREEN = C.primary;
export const PURP = C.violet;
export const AMB = C.amber;
export const GREY = '#6f7fa6';
/** Point at distance d (maths units) from A along AB. */
export const onAB = (d: number): P => [8 - 0.8 * d, 0.6 * d];
/** Outward unit normal of AB in pixels (y down). */
export const NOUT: P = [0.6, -0.8];
export const off = (p: P, d: number, n: P = NOUT): P => [p[0] + n[0] * d, p[1] + n[1] * d];
export const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const pulse = (f: number, s: number, d = 22) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(t * Math.PI);
};
/** Opacity window: fades in at s, fades out at e. */
export const win = (f: number, s: number, e: number) => ease(f, s, 8) * (1 - ease(f, e, 8));

export const Circ: React.FC<{ c: P; r: number; color: string; op?: number; fill?: number; dash?: boolean; w?: number }> = ({ c, r, color, op = 1, fill = 0.16, dash, w = 7 }) =>
  op <= 0 || r <= 0 ? null : <circle cx={c[0]} cy={c[1]} r={r} fill={color} fillOpacity={fill * op} stroke={color} strokeWidth={w} strokeOpacity={op} strokeDasharray={dash ? '14 12' : undefined} />;

export const Seg: React.FC<{ a: P; b: P; color?: string; w?: number; op?: number; dash?: boolean; p?: number; cap?: 'round' | 'butt' }> = ({ a, b, color = C.ink, w = 7, op = 1, dash, p = 1, cap = 'round' }) =>
  op <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeOpacity={op} strokeLinecap={cap} strokeDasharray={dash ? '12 10' : undefined} />;

export const Dot: React.FC<{ p: P; color?: string; r?: number; op?: number }> = ({ p, color = C.ink, r = 10, op = 1 }) =>
  op <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={op} stroke="#fff" strokeWidth={3} />;

export const Poly: React.FC<{ pts: P[]; color: string; fill?: number; w?: number; op?: number; dash?: boolean }> = ({ pts, color, fill = 0, w = 7, op = 1, dash }) =>
  op <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={fill * op} stroke={fill && !w ? 'none' : color} strokeWidth={w} strokeOpacity={op} strokeLinejoin="round" strokeDasharray={dash ? '12 10' : undefined} />;

/** Text label with a white halo. */
export const Lbl: React.FC<{ p: P; t: string; color?: string; size?: number; op?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, t, color = C.ink, size = 50, op = 1, anchor = 'middle' }) =>
  op <= 0 ? null : (
    <text x={p[0]} y={p[1]} fontSize={size} fontWeight={900} textAnchor={anchor} dominantBaseline="central" fill={color} opacity={op} stroke="#fff" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">
      {t}
    </text>
  );

/** Right-angle mark at `c`, along unit vectors u and v (pixels). */
export const RA: React.FC<{ c: P; u: P; v: P; s?: number; color?: string; op?: number }> = ({ c, u, v, s = 30, color = C.ink, op = 1 }) => (
  <polyline points={`${c[0] + u[0] * s},${c[1] + u[1] * s} ${c[0] + (u[0] + v[0]) * s},${c[1] + (u[1] + v[1]) * s} ${c[0] + v[0] * s},${c[1] + v[1] * s}`} fill="none" stroke={color} strokeWidth={5} opacity={op} />
);

/** n tick marks across the segment a-b at its middle. */
export const Ticks: React.FC<{ a: P; b: P; n: number; color?: string; op?: number }> = ({ a, b, n, color = C.ink, op = 1 }) => {
  const m = mid(a, b);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d: P = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const nv: P = [-d[1], d[0]];
  return (
    <g opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const c: P = [m[0] + d[0] * (i - (n - 1) / 2) * 14, m[1] + d[1] * (i - (n - 1) / 2) * 14];
        return <line key={i} x1={c[0] - nv[0] * 15} y1={c[1] - nv[1] * 15} x2={c[0] + nv[0] * 15} y2={c[1] + nv[1] * 15} stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Angle wedge at vertex v from direction d1 to d2 (unit px vectors), radius r. */
export const Wedge: React.FC<{ v: P; d1: P; d2: P; r?: number; color: string; sweep: 0 | 1; fill?: number; op?: number }> = ({ v, d1, d2, r = 90, color, sweep, fill = 0.3, op = 1 }) => (
  <path d={`M ${v[0]} ${v[1]} L ${v[0] + d1[0] * r} ${v[1] + d1[1] * r} A ${r} ${r} 0 0 ${sweep} ${v[0] + d2[0] * r} ${v[1] + d2[1] * r} Z`} fill={color} fillOpacity={fill * op} stroke={color} strokeWidth={5} strokeOpacity={op} />
);

/** The 8-6-10 triangle with optional side labels. `sideOp` fades the 8 / 6 / 10 labels separately. */
export const Tri: React.FC<{ s?: (p: P) => P; op8?: number; op6?: number; op10?: number; verts?: number; raC?: number }> = ({ s = S, op8 = 1, op6 = 1, op10 = 1, verts = 0, raC = 0 }) => {
  const [c, a, b] = [s(Z), s(A), s(B)];
  return (
    <g>
      <Poly pts={[c, a, b]} color={C.ink} fill={0.04} w={8} />
      <RA c={c} u={[1, 0]} v={[0, -1]} op={raC} />
      <Lbl p={[(c[0] + a[0]) / 2, c[1] + 62]} t="8" op={op8} />
      <Lbl p={[c[0] - 52, (c[1] + b[1]) / 2]} t="6" op={op6} />
      <Lbl p={off(mid(a, b), 62)} t="10" op={op10} />
      <Lbl p={[a[0] + 46, a[1] + 34]} t="A" color={GREEN} op={verts} />
      <Lbl p={[b[0] + 6, b[1] - 46]} t="B" color={PURP} op={verts} />
      <Lbl p={[c[0] - 44, c[1] + 40]} t="C" op={verts} />
    </g>
  );
};

/** Overlay a Tex row at pixel (x, y), fading up at `start`. */
export const Eq: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; op?: number }> = ({ x, y, start, tex, size = 56, color = C.ink, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const FPill: React.FC<{ x: number; y: number; start: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 40, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

export const CHOICES = ['1', '\\dfrac{10}{9}', '\\dfrac{10}{7}', '\\dfrac{5}{3}', '2'];
export const ChoiceRow: React.FC<{ x: number; y: number; start: number; lit?: number; litAt?: number; size?: number }> = ({ x, y, start, lit = -1, litAt = 0, size = 44 }) => {
  const f = useCurrentFrame();
  const on = ease(f, litAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, alignItems: 'center', ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const l = i === lit ? on : 0;
        return (
          <div key={i} style={{ background: l > 0.5 ? C.green : C.card, color: l > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px', fontSize: 32, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ color: l > 0.5 ? '#fff' : C.muted, fontSize: 30 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w?: number; size?: number; start?: number; emph?: boolean; short?: boolean }> = ({ x, y, w = 900, size = 38, start = 0, emph = false, short = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 24, padding: '22px 32px', fontSize: size, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {short ? (
        <>
          Two equal circles touch each other and AB; one also touches AC, the other BC. <b>What is their radius?</b>
        </>
      ) : (<>Right triangle ABC has legs AC = 8 and BC = 6 and hypotenuse AB = 10. Two circles with the same radius lie inside the triangle and touch each other. Both touch AB; one also touches AC, and the other also touches BC.{' '}
      <b style={{ color: emph ? C.violet : C.ink }}>What is their radius?</b></>)}
    </div>
  );
};

/** The two twins, as circles in pixels via `s`. */
export const Twins: React.FC<{ s?: (p: P) => P; u?: number; op?: number; w?: number; wa?: number; wb?: number }> = ({ s = S, u = U, op = 1, w = 7, wa, wb }) => (
  <g>
    <Circ c={s(PA)} r={R * u} color={GREEN} op={op} fill={0.3} w={wa ?? w} />
    <Circ c={s(QB)} r={R * u} color={PURP} op={op} fill={0.3} w={wb ?? w} />
  </g>
);

export const Chime: React.FC<{ from: number }> = ({ from }) => {
  return (
    <Sequence from={from} durationInFrames={60} layout="none">
      <Audio src={CHIME} volume={0.3} />
    </Sequence>
  );
};
