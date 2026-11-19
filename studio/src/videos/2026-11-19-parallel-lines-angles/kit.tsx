import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, BLU, Chev, GRN, Ln, Sec, Txt, VIO, lerp, pol } from './geo';
import { F, type Map, view } from './parts';

export const TEAL = '#14b8a6';
export const RUST = '#c2410c';
export const GREY = '#c9c9c9';

export const N = (f: number, a: number, d = 12) => F(f, a, d);
/** pulse: 0 -> 1 at a, back to 0 at b */
export const PL = (f: number, a: number, b: number) => N(f, a, 5) * (1 - N(f, b, 6));
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const kOf = (m: Map) => m([1, 0])[0] - m([0, 0])[0];

// ---------------------------------------------------------------- Figure P (proof / formula figure)
export const MP = view(110, 645, 70);
export const T0: Pt = [5, 5];
export const U0: Pt = [6.82, 0];
export const TR0: Pt = [4.09, 7.5];
export const TR1: Pt = [7.73, -2.5];
export const DIRD = [0.342, -0.94]; // transversal, heading down
export const at2 = (c: Pt, d: number, a: number): Pt => [c[0] + d * Math.cos((a * Math.PI) / 180), c[1] + d * Math.sin((a * Math.PI) / 180)];

export type SecKey = 'UR' | 'UL' | 'LL' | 'LR';
export const SECS: { k: SecKey; a0: number; a1: number; col: string }[] = [
  { k: 'UR', a0: 0, a1: 110, col: AMB },
  { k: 'UL', a0: 110, a1: 180, col: BLU },
  { k: 'LL', a0: 180, a1: 290, col: AMB },
  { k: 'LR', a0: 290, a1: 360, col: BLU },
];
export type SecSpec = { o?: number; pulse?: number; fill?: string; stroke?: string; dash?: boolean; pop?: number };
export type SecFn = (c: 'T' | 'U', k: SecKey) => SecSpec | undefined;

export const midOf = (k: SecKey) => {
  const s = SECS.find((q) => q.k === k)!;
  return (s.a0 + s.a1) / 2;
};

/** A chevron ">" at maths point p of a line heading right */
export const Chevs: React.FC<{ m: Map; ys: { y: number; x: number }[]; o?: number; color?: string }> = ({ m, ys, o = 1, color = C.ink }) => (
  <g>
    {ys.map((q, i) => (
      <Chev key={i} p={m([q.x, q.y])} a={0} color={color} o={o} />
    ))}
  </g>
);

export const Glow: React.FC<{ a: Pt; b: Pt; g: number; color?: string }> = ({ a, b, g, color = GRN }) =>
  g <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={26} strokeLinecap="round" opacity={0.3 * g} />;

export const FigP: React.FC<{
  m?: Map;
  lineO?: number;
  nO?: number;
  trO?: number;
  trP?: number;
  arrows?: number;
  arrowCol?: string;
  mGlow?: number;
  nGlow?: number;
  secs?: SecFn;
  ml?: number;
  rU?: number;
}> = ({ m = MP, lineO = 1, nO = 1, trO = 1, trP = 1, arrows = 0, arrowCol, mGlow = 0, nGlow = 0, secs, ml = 1, rU = 0.8 }) => {
  const k = kOf(m);
  const R = rU * k;
  const cT = m(T0);
  const cU = m(U0);
  const lab = Math.max(44, 44 * (k / 70));
  return (
    <g>
      <Glow a={m([-1, 5])} b={m([12, 5])} g={mGlow} />
      <Glow a={m([-1, 0])} b={m([12, 0])} g={nGlow} />
      <Ln a={m([-1, 5])} b={m([12, 5])} color={C.ink} w={4} o={lineO} />
      <Ln a={m([-1, 0])} b={m([12, 0])} color={C.ink} w={4} o={lineO * nO} />
      <Txt p={m([12.55, 5])} text="m" size={lab} color={C.ink} o={lineO * ml} />
      <Txt p={m([12.55, 0])} text="n" size={lab} color={C.ink} o={lineO * nO * ml} />
      <Chevs m={m} ys={[{ x: 10.3, y: 5 }]} o={arrows * lineO} color={arrowCol ?? C.ink} />
      <Chevs m={m} ys={[{ x: 10.3, y: 0 }]} o={arrows * lineO * nO} color={arrowCol ?? C.ink} />
      <Ln a={m(TR0)} b={m(TR1)} p={trP} color={C.ink} w={4} o={trO} />
      {([['T', cT], ['U', cU]] as const).map(([cn, c]) =>
        SECS.map((s) => {
          const sp = secs ? secs(cn, s.k) : { o: 1 };
          if (!sp || (sp.o ?? 1) <= 0) return null;
          const pul = sp.pulse ?? 0;
          const pop = sp.pop ?? 0;
          const r = R * (1 + 0.28 * pul) * (1 + 0.08 * pop);
          const fill = sp.fill ?? s.col;
          return <Sec key={cn + s.k} c={c} r={r} a0={s.a0} a1={s.a1} fill={fill} fo={sp.dash ? 0 : 0.35 + 0.3 * pul} stroke={sp.stroke ?? (sp.dash ? C.muted : fill)} w={3} o={sp.o ?? 1} dash={sp.dash ? '9 8' : undefined} />;
        }),
      )}
    </g>
  );
};

/** Text on a sector of Figure P */
export const SecLab: React.FC<{ m?: Map; c: 'T' | 'U'; k: SecKey; text: string; color?: string; size?: number; o?: number; rr?: number }> = ({ m = MP, c, k, text, color, size = 42, o = 1, rr = 1.75 }) => {
  const s = SECS.find((q) => q.k === k)!;
  const p = pol((c === 'T' ? m(T0) : m(U0)) as Pt, rr * kOf(m), (s.a0 + s.a1) / 2);
  return <Txt p={p} text={text} size={size} color={color ?? s.col} o={o} />;
};

/** Highlight path: segments (pixel pairs) drawn one after the other, p 0..1 */
export const Hl: React.FC<{ segs: [Pt, Pt][]; p?: number; color?: string; w?: number; o?: number; dash?: string }> = ({ segs, p = 1, color = VIO, w = 8, o = 0.6, dash }) => {
  if (p <= 0 || o <= 0) return null;
  const n = segs.length;
  const t = p * n;
  return (
    <g>
      {segs.map((s, i) => {
        const q = clamp01(t - i);
        return q > 0 ? <Ln key={i} a={s[0]} b={s[1]} p={q} color={color} w={w} o={o} dash={dash} /> : null;
      })}
    </g>
  );
};

/** Arrow path (pixel points) with arrow head at the end */
export const Arrow: React.FC<{ pts: Pt[]; p?: number; color?: string; w?: number; o?: number }> = ({ pts, p = 1, color = VIO, w = 7, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const segs: [Pt, Pt][] = pts.slice(0, -1).map((a, i) => [a, pts[i + 1]]);
  const n = segs.length;
  const t = p * n;
  const last = segs[n - 1];
  const ang = Math.atan2(last[1][1] - last[0][1], last[1][0] - last[0][0]);
  const e = last[1];
  const hd = (s: number): Pt => [e[0] - 26 * Math.cos(ang + s), e[1] - 26 * Math.sin(ang + s)];
  return (
    <g opacity={o}>
      {segs.map((s, i) => {
        const q = clamp01(t - i);
        return q > 0 ? <Ln key={i} a={s[0]} b={s[1]} p={q} color={color} w={w} /> : null;
      })}
      {p >= 0.97 && <path d={`M ${hd(0.5)[0]} ${hd(0.5)[1]} L ${e[0]} ${e[1]} L ${hd(-0.5)[0]} ${hd(-0.5)[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};

/** Check badge in SVG space */
export const ChkS: React.FC<{ p: Pt; o?: number; color?: string }> = ({ p, o = 1, color = C.primary }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${p[0] - 24} ${p[1] - 24})`}>
      <circle cx={24} cy={24} r={24} fill={color} />
      <path d="M13 25 L21 33 L36 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** White card (HTML) that fades in at `start`. */
export const Card: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; children: React.ReactNode; pad?: string; border?: string }> = ({ x, y, start, out, w, children, pad = '10px 34px', border }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - o) * 18, width: w, background: C.card, borderRadius: 28, padding: pad, boxShadow: '0 8px 28px rgba(30,40,80,0.08)', opacity: o, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', border }}>
      {children}
    </div>
  );
};

export const Big: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = C.ink, size = 96 }) => (
  <span style={{ fontSize: size, fontWeight: 900, color, lineHeight: 1 }}>{children}</span>
);

/** parallel line pair helper: horizontal line with chevron + optional label, y in maths coords */
export const HLine: React.FC<{ m: Map; y: number; x0: number; x1: number; w?: number; color?: string; o?: number; p?: number; dash?: string; chev?: number; chevX?: number; label?: string; labelX?: number; glow?: number; lab?: number }> = ({ m, y, x0, x1, w = 4, color = C.ink, o = 1, p = 1, dash, chev = 0, chevX, label, labelX, glow = 0, lab = 44 }) => (
  <g>
    <Glow a={m([x0, y])} b={m([x1, y])} g={glow} />
    <Ln a={m([x0, y])} b={m([x1, y])} p={p} color={color} w={w} o={o} dash={dash} />
    {chev > 0 && <Chev p={m([chevX ?? x1 - 1, y])} a={0} color={color === C.ink ? C.ink : color} o={chev * o} />}
    {label && <Txt p={m([labelX ?? x1 + 0.5, y])} text={label} size={lab} o={o} />}
  </g>
);

export { lerp };
