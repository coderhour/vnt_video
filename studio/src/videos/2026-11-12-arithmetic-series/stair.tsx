import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, GRN, PINK, VIO, cl } from './parts';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const NEUTRAL = '#e8edf5';
export const SLATE = '#64748b';
export const PALE_PINK = '#fde4ef';
export const MOVE_PINK = '#fbd0e4'; // 25 % stronger tint while a piece moves
export const BASE = 770; // staircase baseline (brief says 820; lifted 50 px so labels stay above the captions)

const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mixc = (a: string, b: string, t: number) => {
  const p = hex(a);
  const q = hex(b);
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`;
};

export type BS = { fill?: string; stroke?: string; sw?: number; o?: number };

/** A staircase of unit blocks: column k has hs[k] blocks standing on `base`. */
export const Stair: React.FC<{
  x0: number;
  base?: number;
  bw: number;
  bh: number;
  hs: number[];
  appear?: (k: number, j: number) => number; // frame at which block (k, j) appears (default: visible)
  style?: (k: number, j: number) => BS | undefined;
  fill?: string;
  stroke?: string;
  step?: number; // thin amber inner outline on each column's top `step` blocks (columns k >= 1)
  stepO?: number;
  tf?: string;
  o?: number;
}> = ({ x0, base = BASE, bw, bh, hs, appear, style, fill = NEUTRAL, stroke = SLATE, step = 0, stepO = 1, tf, o = 1 }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  return (
    <g transform={tf} opacity={o}>
      {hs.map((h, k) =>
        Array.from({ length: h }, (_, j) => {
          const a = appear ? ease(f, appear(k, j), 6) : 1;
          if (a <= 0) return null;
          const s = style?.(k, j);
          const x = x0 + k * bw;
          const y = base - (j + 1) * bh;
          const isStep = step > 0 && k >= 1 && j >= h - step;
          return (
            <g key={`${k}-${j}`} opacity={a * (s?.o ?? 1)}>
              <rect x={x} y={y} width={bw} height={bh} fill={s?.fill ?? fill} stroke={s?.stroke ?? stroke} strokeWidth={s?.sw ?? 2} strokeLinejoin="round" />
              {isStep && stepO > 0 && <rect x={x + 6} y={y + 6} width={bw - 12} height={bh - 12} fill="none" stroke={AMB} strokeWidth={3} opacity={stepO} />}
            </g>
          );
        }),
      )}
    </g>
  );
};

/** Outline of the finished rectangle with a glow. */
export const RectGlow: React.FC<{ x: number; y: number; w: number; h: number; o: number; color?: string }> = ({ x, y, w, h, o, color = PINK }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx={8} fill="none" stroke={color} strokeWidth={14} opacity={0.25} />
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={color} strokeWidth={5} />
    </g>
  );

/** Curly brace from (x0, y) to (x1, y) bulging `dir` (+1 = down, -1 = up). */
export const Brace: React.FC<{ x0: number; x1: number; y: number; color: string; o?: number; dir?: 1 | -1; w?: number }> = ({ x0, x1, y, color, o = 1, dir = 1, w = 6 }) => {
  if (o <= 0) return null;
  const mid = (x0 + x1) / 2;
  const h = 18 * dir;
  return (
    <path
      d={`M ${x0} ${y} Q ${x0} ${y + h} ${x0 + 24} ${y + h} L ${mid - 24} ${y + h} Q ${mid} ${y + h} ${mid} ${y + h * 1.7} Q ${mid} ${y + h} ${mid + 24} ${y + h} L ${x1 - 24} ${y + h} Q ${x1} ${y + h} ${x1} ${y}`}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      opacity={o}
    />
  );
};

/** Vertical brace at x from y0 to y1 bulging `dir` (+1 = right, -1 = left). */
export const VBrace: React.FC<{ y0: number; y1: number; x: number; color: string; o?: number; dir?: 1 | -1; w?: number }> = ({ y0, y1, x, color, o = 1, dir = 1, w = 6 }) => {
  if (o <= 0) return null;
  const mid = (y0 + y1) / 2;
  const h = 18 * dir;
  return (
    <path
      d={`M ${x} ${y0} Q ${x + h} ${y0} ${x + h} ${y0 + 24} L ${x + h} ${mid - 24} Q ${x + h} ${mid} ${x + h * 1.7} ${mid} Q ${x + h} ${mid} ${x + h} ${mid + 24} L ${x + h} ${y1 - 24} Q ${x + h} ${y1} ${x} ${y1}`}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      opacity={o}
    />
  );
};

/** Text label in an SVG. */
export const T: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end'; weight?: number }> = ({ x, y, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

/** Amber hop arc from (x0, y0) to (x1, y1) peaking `peak` above the higher end, with a label. */
export const Hop: React.FC<{ x0: number; y0: number; x1: number; y1: number; peak?: number; label: string; o?: number; draw?: number; size?: number; color?: string; lx?: number; ly?: number }> = ({ x0, y0, x1, y1, peak = 70, label, o = 1, draw = 1, size = 44, color = AMB, lx = 0, ly = 0 }) => {
  if (o <= 0 || draw <= 0) return null;
  const cx = (x0 + x1) / 2;
  const cy = Math.min(y0, y1) - peak * 1.6;
  const ang = Math.atan2(y1 - cy, x1 - cx);
  const hd = (q: number) => `${x1 - 20 * Math.cos(ang + q)} ${y1 - 20 * Math.sin(ang + q)}`;
  return (
    <g opacity={o}>
      <path d={`M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      {draw > 0.9 && <path d={`M ${hd(0.5)} L ${x1} ${y1} L ${hd(-0.5)}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
      <T x={cx + lx} y={Math.min(y0, y1) - peak * 0.8 - 36 + ly} text={label} color={color} size={size} o={Math.min(1, draw * 2)} />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Figure N: the fence. Posts of 16 px on a line at y = 560.
export const FENCE_Y = 560;
export type PostSpec = { x: number; val: string; place?: string; valColor?: string; t: number; placeT?: number; hl?: number; h?: number };

export const Fence: React.FC<{
  posts: PostSpec[];
  arcs?: { i: number; label: string; t: number; draw?: number; pulse?: number }[];
  tf?: string;
  lineX0?: number;
  lineX1?: number;
  valSize?: number;
  rail?: number;
  o?: number;
}> = ({ posts, arcs = [], tf, lineX0 = 200, lineX1 = 1720, valSize = 56, rail = 0, o = 1 }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  return (
    <g transform={tf} opacity={o}>
      <line x1={lineX0} y1={FENCE_Y} x2={lineX1} y2={FENCE_Y} stroke={SLATE} strokeWidth={6} strokeLinecap="round" />
      {rail > 0 && <rect x={posts[0].x - 8} y={FENCE_Y - 86} width={(posts[posts.length - 1].x - posts[0].x + 16) * rail} height={14} rx={7} fill="#cbd5e1" stroke={SLATE} strokeWidth={3} />}
      {posts.map((p, i) => {
        const a = ease(f, p.t, 10);
        if (a <= 0) return null;
        const ph = p.h ?? 110;
        const col = p.valColor ?? C.ink;
        const hl = p.hl ?? 0;
        return (
          <g key={i} opacity={a}>
            <rect x={p.x - 8} y={FENCE_Y - ph * a} width={16} height={ph * a} rx={3} fill={hl > 0 ? BLU : SLATE} />
            <T x={p.x} y={FENCE_Y - ph - 44} text={p.val} color={col} size={valSize} />
            {p.place && <T x={p.x} y={FENCE_Y + 52} text={p.place} color={VIO} size={44} o={p.placeT === undefined ? 1 : ease(f, p.placeT, 8)} />}
          </g>
        );
      })}
      {arcs.map((a, k) => {
        const p0 = posts[a.i];
        const p1 = posts[a.i + 1];
        const pu = a.pulse ?? 0;
        return (
          <Hop key={k} x0={p0.x + 52} y0={FENCE_Y - 114 - 44 + 8} x1={p1.x - 52} y1={FENCE_Y - 114 - 44 + 8} peak={70} label={a.label} draw={ease(f, a.t, a.draw ?? 14)} size={44 + 8 * pu} />
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Formula cards (HTML). `t` = frame each token appears.
const Tk: React.FC<{ tex: string; size: number; color?: string; t: number; label?: string; labelColor?: string; labelBelow?: boolean; glow?: number }> = ({ tex, size, color, t, label, labelColor, labelBelow, glow = 0 }) => {
  const f = useCurrentFrame();
  const s = ease(f, t, 10);
  return (
    <span style={{ position: 'relative', display: 'inline-block', opacity: s, transform: `translateY(${(1 - s) * 18}px)`, padding: '0 6px', borderRadius: 14, background: glow > 0 ? `rgba(224,69,139,${0.16 * glow})` : undefined }}>
      <Tex tex={tex} size={size} color={color ?? C.ink} />
      {label && (
        <span style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', [labelBelow ? 'top' : 'bottom']: '100%', fontSize: 38, fontWeight: 800, color: labelColor ?? color, whiteSpace: 'nowrap', opacity: s }}>{label}</span>
      )}
    </span>
  );
};

/** a_n = a_1 + (n - 1) d, built term by term (t0 .. t0 + 5 * dt). */
export const NthCard: React.FC<{ x: number; y: number; size?: number; t0: number; dt?: number; label?: number; glow?: number }> = ({ x, y, size = 84, t0, dt = 14, label, glow = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', gap: 4 }}>
      <Tk tex="a_n" size={size} color={GRN} t={t0} label="nth term" labelBelow />
      <Tk tex="=" size={size} t={t0 + dt} />
      <Tk tex="a_1" size={size} color={BLU} t={t0 + 2 * dt} />
      <Tk tex="+" size={size} t={t0 + 3 * dt} />
      <Tk tex={`(${cl('#7b61ff', 'n')} - 1)`} size={size} t={t0 + 4 * dt} />
      <Tk tex="d" size={size} color={AMB} t={t0 + 5 * dt} />
      {glow > 0 && <span style={{ position: 'absolute', inset: -10, borderRadius: 24, boxShadow: `0 0 0 ${6 * glow}px rgba(12,194,129,${0.35 * glow})` }} />}
      
    </div>
  );
};

/** S = n (a_1 + a_n) / 2 with labels. */
export const SumCard: React.FC<{ x: number; y: number; size?: number; t0: number; dt?: number; labels?: number; glow?: number; labelSize?: number }> = ({ x, y, size = 84, t0, dt = 14, labels, glow = 0 }) => {
  const f = useCurrentFrame();
  const lab = labels === undefined ? undefined : ease(f, labels, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', gap: 4 }}>
      <Tk tex="S" size={size} color={PINK} t={t0} label={lab ? 'sum' : undefined} />
      <Tk tex="=" size={size} t={t0 + dt} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Tk tex="n" size={size} color={VIO} t={t0 + 2 * dt} label={lab ? 'count' : undefined} />
          <Tk tex="(" size={size} t={t0 + 3 * dt} />
          <Tk tex="a_1" size={size} color={BLU} t={t0 + 3 * dt} label={lab ? 'first' : undefined} />
          <Tk tex="+" size={size} t={t0 + 3 * dt} />
          <Tk tex="a_n" size={size} color={GRN} t={t0 + 4 * dt} label={lab ? 'last' : undefined} />
          <Tk tex=")" size={size} t={t0 + 4 * dt} />
        </div>
        <div style={{ height: size * 0.06, alignSelf: 'stretch', background: C.ink, borderRadius: 4, margin: '4px 0 0', opacity: ease(f, t0 + 4 * dt, 10) }} />
        <Tk tex="2" size={size} t={t0 + 5 * dt} />
      </div>
      {glow > 0 && <span style={{ position: 'absolute', inset: -10, borderRadius: 24, boxShadow: `0 0 0 ${6 * glow}px rgba(224,69,139,${0.35 * glow})` }} />}
    </div>
  );
};

/** Plain pill. */
export const PillTag: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = SLATE, size = 42, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      {children}
    </div>
  );
};
