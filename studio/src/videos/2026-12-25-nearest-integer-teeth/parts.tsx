import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-25-nearest-integer-teeth';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
/** Eased value through keyframes [frame, value] (the spinning line's slope). */
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));


export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- figures (formulas, never eyeballed)
export type Pt = [number, number];
const PURPLE = C.violet;
export const DARK = '#333';
/** distance from x to the nearest integer */
export const fd = (x: number) => Math.abs(x - Math.round(x));
export const A = (x: number, y: number): Pt => [240 + 230 * x, 760 - 800 * y];
export const V = (x: number, y: number): Pt => [240 + 330 * x, 760 - 800 * y];
/** hits of f(x) = x/10, per tooth k = 1..5: [up side, down side] */
export const HITS: [number, number][] = [1, 2, 3, 4, 5].map((k) => [(10 * (k - 1)) / 9, (10 * k) / 11]);

/** f on [a, b] as a polyline in the given mapping. */
export const zigPts = (a: number, b: number, M: (x: number, y: number) => Pt): Pt[] => {
  if (b <= a) return [];
  const xs = [a];
  for (let k = Math.ceil(a * 2 + 1e-9); k / 2 < b - 1e-9; k++) if (k / 2 > a + 1e-9) xs.push(k / 2);
  xs.push(b);
  return xs.map((x) => M(x, fd(x)));
};
export const Zig: React.FC<{ a?: number; b?: number; M?: (x: number, y: number) => Pt; color?: string; w?: number; o?: number }> = ({ a = -0.7, b = 6.3, M = A, color = C.primary, w = 10, o = 1 }) => {
  const p = zigPts(a, b, M);
  if (p.length < 2 || o <= 0) return null;
  return <polyline points={p.map((q) => q.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};
/** the line y = x/s from xa to xb */
export const LineS: React.FC<{ s: number; xa: number; xb: number; M?: (x: number, y: number) => Pt; color?: string; w?: number; o?: number }> = ({ s, xa, xb, M = A, color = PURPLE, w = 8, o = 1 }) => {
  if (xb <= xa || o <= 0) return null;
  const a = M(xa, xa / s), b = M(xb, xb / s);
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
export const HitDot: React.FC<{ at: Pt; o?: number; r?: number }> = ({ at, o = 1, r = 8 }) => {
  if (o <= 0) return null;
  return <circle cx={at[0]} cy={at[1]} r={r * (0.4 + 0.6 * Math.min(1, o))} fill={DARK} stroke="#fff" strokeWidth={3} opacity={Math.min(1, o * 2)} />;
};
export const Ring: React.FC<{ at: Pt; r?: number; color?: string; o?: number }> = ({ at, r = 26, color = C.red, o = 1 }) => (o <= 0 ? null : <circle cx={at[0]} cy={at[1]} r={r} fill="none" stroke={color} strokeWidth={6} opacity={o} />);

/** Figure A axes up to x = `to`: integer labels, y tick 1/2, optional dashed 1/2 level. */
export const AxesA: React.FC<{ level?: number; to?: number }> = ({ level = 0, to = 6.3 }) => (
  <g>
    <rect x={50} y={300} width={1680} height={560} rx={14} fill="#fff" stroke={C.line} strokeWidth={3} opacity={0} />
    <line x1={A(-0.7, 0)[0]} y1={760} x2={A(to, 0)[0]} y2={760} stroke={C.muted} strokeWidth={3} />
    <line x1={A(0, 0)[0]} y1={A(0, 0.55)[1]} x2={A(0, 0)[0]} y2={760} stroke={C.muted} strokeWidth={3} />
    {[0, 1, 2, 3, 4, 5, 6].filter((k) => k <= to).map((k) => <text key={k} x={A(k, 0)[0]} y={815} textAnchor="middle" fontSize={36} fontWeight={800} fill={C.muted}>{k}</text>)}
    <text x={A(0, 0.5)[0] - 18} y={A(0, 0.5)[1] - 20} textAnchor="end" fontSize={34} fontWeight={800} fill={C.muted}>1/2</text>
    <line x1={A(-0.7, 0)[0]} y1={360} x2={A(to, 0)[0]} y2={360} stroke={C.amber} strokeWidth={5} strokeDasharray="14 12" opacity={level} />
  </g>
);

/** Figure N: number line, x -> 240 + 230 x at py 600, ticks lo..hi, dot at x with a green bar to the nearest integer. */
export const NumLine: React.FC<{ x?: number; lo?: number; hi?: number; shift?: number; pulse?: number; bar?: boolean; tag?: boolean; dotColor?: string }> = ({ x, lo = 0, hi = 6, shift = 0, pulse = 0, bar = true, tag = true, dotColor = C.ink }) => {
  const px = (v: number) => 240 + shift + 230 * v;
  const m = x === undefined ? 0 : Math.round(x);
  return (
    <g>
      <line x1={px(lo) - 80} y1={600} x2={px(hi) + 80} y2={600} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
      {Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map((k) => (
        <g key={k}>
          <line x1={px(k)} y1={600 - 14 - 10 * pulse} x2={px(k)} y2={600 + 14 + 10 * pulse} stroke={pulse > 0 ? C.violet : C.muted} strokeWidth={4 + 3 * pulse} />
          <text x={px(k)} y={668} textAnchor="middle" fontSize={40} fontWeight={800} fill={pulse > 0 ? C.violet : C.muted}>{k < 0 ? `−${-k}` : k}</text>
        </g>
      ))}
      {x !== undefined && bar && <line x1={px(x)} y1={600} x2={px(m)} y2={600} stroke={C.primary} strokeWidth={20} strokeLinecap="round" />}
      {x !== undefined && bar && tag && Math.abs(x - m) > 0.08 && <text x={(px(x) + px(m)) / 2} y={552} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.primary}>f(x)</text>}
      {x !== undefined && <circle cx={px(x)} cy={600} r={17} fill={dotColor} stroke="#fff" strokeWidth={4} />}
    </g>
  );
};

/** Zoom panel on tooth 5's tip, over teeth 1-4: x 4.4..4.6 over px 310..810, y 0.40..0.51 over py 680..315, labels in the white column on the right. */
const IX = (x: number) => 310 + 2500 * (x - 4.4);
const IY = (y: number) => 680 - (365 / 0.11) * (y - 0.4);
export const INSET_HITS: Pt[] = [[IX(40 / 9), IY(40 / 90)], [IX(50 / 11), IY(50 / 110)]];
export const Inset: React.FC<{ o?: number; labels?: number; hits?: number }> = ({ o = 1, labels = 0, hits = 0 }) => {
  if (o <= 0) return null;
  const seg = (x1: number, y1: number, x2: number, y2: number, col: string, w: number) => <line x1={IX(x1)} y1={IY(y1)} x2={IX(x2)} y2={IY(y2)} stroke={col} strokeWidth={w} strokeLinecap="round" />;
  const ring = A(4.5, 0.45);
  return (
    <g opacity={o}>
      <Ring at={ring} r={60} color={C.amber} />
      <line x1={1120} y1={ring[1]} x2={ring[0] - 60} y2={ring[1]} stroke={C.amber} strokeWidth={6} />
      <rect x={290} y={300} width={830} height={445} rx={24} fill="#fff" stroke={C.amber} strokeWidth={6} />
      {seg(4.4, 0.4, 4.5, 0.5, C.primary, 14)}
      {seg(4.5, 0.5, 4.6, 0.4, C.primary, 14)}
      {seg(4.4, 0.44, 4.6, 0.46, PURPLE, 10)}
      <line x1={IX(4.5) + 24} y1={IY(0.5)} x2={835} y2={IY(0.5)} stroke={C.primary} strokeWidth={4} strokeDasharray="10 10" opacity={labels} />
      <circle cx={IX(4.5)} cy={IY(0.5)} r={13} fill={C.primary} />
      <circle cx={IX(4.5)} cy={IY(0.45)} r={13} fill={PURPLE} />
      <text x={850} y={IY(0.5) + 17} fontSize={50} fontWeight={900} fill={C.primary} opacity={labels}>tip 10/20</text>
      <text x={850} y={IY(0.46) + 17} fontSize={50} fontWeight={900} fill={PURPLE} opacity={labels}>line 9/20</text>
      <HitDot at={INSET_HITS[0]} r={16} o={hits} />
      <HitDot at={INSET_HITS[1]} r={16} o={hits} />
      <text x={IX(4.5)} y={725} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle">x = 4.5</text>
    </g>
  );
};
export const hitPt = (x: number): Pt => A(x, x / 10);
