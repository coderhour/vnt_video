import { Fragment } from 'react';
import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-trapezoid-midpoint-bowtie';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const T = String.raw;
export const NEVER = 1e9;
export const INK = C.ink;
export const GRN = C.primary;
export const VIO = C.violet;
export const RED = C.red;
export const OK = C.green;
export const BLU = C.blue;
export const AMB = C.amber;
export const DKG = '#087f56';

export const L = (s: Scene, i: number, t = 0) => at(s, i, t);
/** Fade in at a, fade out at b (both optional). */
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export type Pt = [number, number];
export const lp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const pts = (a: readonly Pt[]) => a.map((p) => p.join(',')).join(' ');

// ------------------------------------------------------------------ geometry (math coords, y up → screen px)
export type G = { A: Pt; B: Pt; C: Pt; D: Pt; E: Pt; P: Pt; G: Pt; M: Pt; ab: number; dc: number; k: number; h: number; m: (x: number, y: number) => Pt };
export const geo = (ab: number, dc: number, off: number, h: number, k = 36, ox = 200, oy = 760): G => {
  const m = (x: number, y: number): Pt => [ox + k * x, oy - k * y];
  const ex = (ab + off + dc) / 2;
  const ey = h / 2;
  // P = AE ∩ BD:  A + s(E−A) = B + t(D−B)
  const dx = off - ab;
  const det = ex * h - ey * dx; // (ex, ey)·(−dx, h) form
  const s = (ab * h) / (ex * h - ey * dx);
  void det;
  const P = m(s * ex, s * ey);
  return { A: m(0, 0), B: m(ab, 0), C: m(off + dc, h), D: m(off, h), E: m(ex, ey), P, G: m(2 * ex, h), M: m((ab + off) / 2, h / 2), ab, dc, k, h, m };
};
export const MG = geo(12, 8, 2, 12);

// ------------------------------------------------------------------ svg layer + primitives
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    {children}
  </svg>
);

type Win = { start?: number; end?: number };
const vis = (f: number, { start = -99, end }: Win) => win(f, start, end);

export const Seg: React.FC<{ a: Pt; b: Pt; c?: string; w?: number; dash?: string; dur?: number; op?: number } & Win> = ({ a, b, c = INK, w = 7, dash, dur = 12, op = 1, start = -99, end }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  const o = op * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (p <= 0 || o <= 0) return null;
  const q = lp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={c} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;
};

export const Poly: React.FC<{ p: readonly Pt[]; fill?: string; fo?: number; stroke?: string; w?: number; dash?: string; op?: number } & Win> = ({ p, fill, fo = 0.3, stroke, w = 7, dash, op = 1, start = -99, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, { start, end }) * op;
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {fill && <polygon points={pts(p)} fill={fill} fillOpacity={fo} />}
      {stroke && <polygon points={pts(p)} fill="none" stroke={stroke} strokeWidth={w} strokeDasharray={dash} strokeLinejoin="round" />}
    </g>
  );
};

export const Dot: React.FC<{ p: Pt; r?: number; c?: string; hollow?: boolean } & Win> = ({ p, r = 13, c = INK, hollow, start = -99, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, { start, end });
  if (o <= 0) return null;
  return hollow ? (
    <circle cx={p[0]} cy={p[1]} r={r} fill="#fff" fillOpacity={0.6} stroke={c} strokeWidth={6} strokeDasharray="8 6" opacity={o} />
  ) : (
    <circle cx={p[0]} cy={p[1]} r={r} fill={c} stroke="#fff" strokeWidth={4} opacity={o} />
  );
};

export const Lab: React.FC<{ p: Pt; t: string; c?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number } & Win> = ({ p, t, c = INK, size = 48, anchor = 'middle', weight = 800, start = -99, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, { start, end });
  if (o <= 0) return null;
  return (
    <text x={p[0]} y={p[1]} fill={c} fontSize={size} fontWeight={weight} textAnchor={anchor} dominantBaseline="central" stroke={C.bg} strokeWidth={10} paintOrder="stroke" opacity={o}>
      {t}
    </text>
  );
};

export const XM: React.FC<{ p: Pt; size?: number; c?: string } & Win> = ({ p, size = 44, c = RED, start = -99, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, { start, end });
  if (o <= 0) return null;
  const s = size / 2;
  return (
    <g opacity={o} stroke={c} strokeWidth={13} strokeLinecap="round">
      <line x1={p[0] - s} y1={p[1] - s} x2={p[0] + s} y2={p[1] + s} />
      <line x1={p[0] + s} y1={p[1] - s} x2={p[0] - s} y2={p[1] + s} />
    </g>
  );
};

/** Expanding ring, three beats. */
export const Pulse: React.FC<{ p: Pt; c?: string; beats?: number } & Win> = ({ p, c = GRN, beats = 3, start = 0 }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > beats * 28) return null;
  const ph = (t % 28) / 28;
  return <circle cx={p[0]} cy={p[1]} r={16 + 44 * ph} fill="none" stroke={c} strokeWidth={7} opacity={1 - ph} />;
};

const unit = (a: Pt, b: Pt): Pt => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};

/** Equal-length tick marks across the middle of a segment. */
export const Ticks: React.FC<{ a: Pt; b: Pt; n?: number; c?: string; t?: number } & Win> = ({ a, b, n = 1, c = INK, t = 0.5, start = -99, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, { start, end });
  if (o <= 0) return null;
  const u = unit(a, b);
  const nv: Pt = [-u[1], u[0]];
  const mid = lp(a, b, t);
  return (
    <g opacity={o} stroke={c} strokeWidth={7} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const off = (i - (n - 1) / 2) * 14;
        const q: Pt = [mid[0] + u[0] * off, mid[1] + u[1] * off];
        return <line key={i} x1={q[0] - nv[0] * 15} y1={q[1] - nv[1] * 15} x2={q[0] + nv[0] * 15} y2={q[1] + nv[1] * 15} />;
      })}
    </g>
  );
};

/** Parallel-side arrowheads (">") on a segment, pointing a→b. */
export const Chev: React.FC<{ a: Pt; b: Pt; n?: number; c?: string; t?: number } & Win> = ({ a, b, n = 1, c = INK, t = 0.5, start = -99, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, { start, end });
  if (o <= 0) return null;
  const u = unit(a, b);
  const nv: Pt = [-u[1], u[0]];
  const mid = lp(a, b, t);
  return (
    <g opacity={o} stroke={c} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {Array.from({ length: n }, (_, i) => {
        const q: Pt = [mid[0] + u[0] * (i - (n - 1) / 2) * 20, mid[1] + u[1] * (i - (n - 1) / 2) * 20];
        return <path key={i} d={`M ${q[0] - u[0] * 15 + nv[0] * 15} ${q[1] - u[1] * 15 + nv[1] * 15} L ${q[0] + u[0] * 6} ${q[1] + u[1] * 6} L ${q[0] - u[0] * 15 - nv[0] * 15} ${q[1] - u[1] * 15 - nv[1] * 15}`} />;
      })}
    </g>
  );
};

/** Angle arc(s) at v between the rays to p1 and p2. */
export const Arc: React.FC<{ v: Pt; p1: Pt; p2: Pt; r?: number; n?: number; c?: string } & Win> = ({ v, p1, p2, r = 46, n = 1, c = AMB, start = -99, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, { start, end });
  if (o <= 0) return null;
  const u1 = unit(v, p1);
  const u2 = unit(v, p2);
  const sweep = u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0;
  return (
    <g opacity={o} stroke={c} strokeWidth={7} fill="none" strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const rr = r + i * 12;
        return <path key={i} d={`M ${v[0] + u1[0] * rr} ${v[1] + u1[1] * rr} A ${rr} ${rr} 0 0 ${sweep} ${v[0] + u2[0] * rr} ${v[1] + u2[1] * rr}`} />;
      })}
    </g>
  );
};

/** Bracket beside a segment (side = +1/−1 along the left normal) with a label. */
export const Brace: React.FC<{ a: Pt; b: Pt; side?: 1 | -1; label: string; c?: string; size?: number; gap?: number } & Win> = ({ a, b, side = -1, label, c = INK, size = 50, gap = 34, start = -99, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, { start, end });
  if (o <= 0) return null;
  const u = unit(a, b);
  const nv: Pt = [-u[1] * side, u[0] * side];
  const a2: Pt = [a[0] + nv[0] * gap, a[1] + nv[1] * gap];
  const b2: Pt = [b[0] + nv[0] * gap, b[1] + nv[1] * gap];
  const mid = lp(a2, b2, 0.5);
  return (
    <g>
      <g opacity={o} stroke={c} strokeWidth={6} strokeLinecap="round" fill="none">
        <path d={`M ${a2[0] - nv[0] * 14} ${a2[1] - nv[1] * 14} L ${a2[0]} ${a2[1]} L ${b2[0]} ${b2[1]} L ${b2[0] - nv[0] * 14} ${b2[1] - nv[1] * 14}`} />
      </g>
      <Lab p={[mid[0] + nv[0] * 40, mid[1] + nv[1] * 40]} t={label} c={c} size={size} start={start} end={end} />
    </g>
  );
};

// ------------------------------------------------------------------ the trapezoid figure
const OFF: Record<string, Pt> = { A: [-40, 28], B: [40, 28], C: [40, -26], D: [-40, -26], E: [50, 30], P: [-46, 8], G: [42, -26] };
export const Letters: React.FC<{ g: G; keys: string; c?: string } & Win> = ({ g, keys, c = INK, start = -99, end }) => (
  <>
    {keys.split('').map((k) => {
      const p = g[k as 'A'];
      return <Lab key={k} p={[p[0] + OFF[k][0], p[1] + OFF[k][1]]} t={k} c={c} start={start} end={end} />;
    })}
  </>
);

/** Start frames: NEVER hides a part; −99 (default) means "there from frame 0". */
export const Trap: React.FC<{ g: G; ae?: number; bd?: number; shade?: number; pDot?: number; lets?: string; nums?: boolean; tag?: number; tagEnd?: number; shadeOp?: number; letEnd?: number }> = ({
  g, ae = -99, bd = -99, shade = -99, pDot = -99, lets = 'ABCDEP', nums = true, tag = NEVER, tagEnd, shadeOp = 0.35, letEnd,
}) => {
  const f = useCurrentFrame();
  const { A, B, C, D, E, P } = g;
  const dMid = lp(D, C, 0.5);
  const tg = tag >= NEVER ? 0 : win(f, tag, tagEnd);
  return (
    <>
      <Poly p={[A, B, C, D]} fill="#fff" fo={0.9} stroke={INK} w={8} />
      <Poly p={[A, B, P]} fill={GRN} fo={shadeOp} start={shade} />
      <Seg a={A} b={E} c={INK} w={7} start={ae} />
      <Seg a={B} b={D} c={INK} w={7} start={bd} />
      <Dot p={E} r={11} />
      <Dot p={P} r={14} start={pDot} />
      <Letters g={g} keys={lets} end={letEnd} />
      {nums && <Lab p={[(A[0] + B[0]) / 2, A[1] + 54]} t={String(g.ab)} />}
      {nums && <Lab p={[dMid[0], dMid[1] - 46]} t={String(g.dc)} />}
      {tg > 0 && (
        <g opacity={tg}>
          <Lab p={[(D[0] + C[0]) / 2 + 74, D[1] + 100]} t="Area" size={46} c={C_MUTED} />
          <Lab p={[(D[0] + C[0]) / 2 + 74, D[1] + 150]} t="120" size={56} c={INK} />
        </g>
      )}
    </>
  );
};
const C_MUTED = '#6b7280';

// ------------------------------------------------------------------ panel (HTML) pieces
export const Stack: React.FC<{ x?: number; y: number; gap?: number; children: React.ReactNode }> = ({ x = 1090, y, gap = 8, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap }}>{children}</div>
);
export const HRow: React.FC<{ gap?: number; children: React.ReactNode }> = ({ gap = 40, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap' }}>{children}</div>
);

export const Row: React.FC<{ x?: number; y?: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x = 1090, y, tex, start, end, size = 54, color }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ ...(y === undefined ? { position: 'relative' } : { position: 'absolute', left: x, top: y }), whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Note: React.FC<{ x?: number; y?: number; w?: number; start: number; end?: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ x = 1090, y, w = 780, start, end, size = 44, color = INK, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ ...(y === undefined ? { position: 'relative' } : { position: 'absolute', left: x, top: y }), width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)` }}>
      {children}
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const o = win(f, start, end);
  if (s <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${Math.min(1.15, s)})`, transformOrigin: 'left center', opacity: o }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x?: number; y: number; w?: number; start: number; end?: number; border?: string; children: React.ReactNode }> = ({ x = 1000, y, w = 860, start, end, border = RED, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `5px solid ${border}`, borderRadius: 26, padding: '14px 30px', opacity: o, transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

export { Fragment, clamp, fadeUp };
