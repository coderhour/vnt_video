import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { C } from '../../lib/theme';
import { GRN, NUNITO, VIO, type Pt } from './kit';

export const AMB = C.amber;
export const GREY = '#9aa5b1';
export const RAIL = '#7c8798';

/** Lattice placement: maths point (x, y), y UP, to pixels. */
export type Lt = { X0: number; Y0: number; u: number };
export const LS: Lt = { X0: 240, Y0: 815, u: 95 };
export const px = (L: Lt, x: number, y: number): Pt => [L.X0 + L.u * x, L.Y0 - L.u * y];

export const walk = (word: string, from: Pt = [0, 0]): Pt[] => {
  const out: Pt[] = [from];
  let [x, y] = from;
  for (const ch of word.replace(/ /g, '')) {
    if (ch === 'R') x++;
    else y++;
    out.push([x, y]);
  }
  return out;
};
const sideOf = (p: Pt) => Math.sign(p[1] - p[0]); // +1 above, -1 below, 0 on the line
/** Colour of the segment p to q: the side of its off-line end. */
export const segColor = (p: Pt, q: Pt) => ((sideOf(p) || sideOf(q)) > 0 ? VIO : GRN);
/** Switch points (on the line, opposite sides before and after) and touches (same side) of a walked path. */
export const analyse = (pts: Pt[]) => {
  const sw: { i: number; p: Pt }[] = [];
  const touch: { i: number; p: Pt }[] = [];
  for (let i = 1; i < pts.length - 1; i++) {
    if (sideOf(pts[i]) !== 0) continue;
    const a = sideOf(pts[i - 1]);
    const b = sideOf(pts[i + 1]);
    (a !== b ? sw : touch).push({ i, p: pts[i] });
  }
  return { sw, touch };
};
/** Position after `t` steps (t may be fractional) along pts. */
export const posAt = (pts: Pt[], t: number): Pt => {
  const k = Math.max(0, Math.min(pts.length - 1, t));
  const i = Math.min(pts.length - 2, Math.floor(k));
  const fr = k - i;
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * fr, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * fr];
};

type GridP = {
  L?: Lt;
  N?: number;
  xmin?: number;
  tint?: number; // opacity factor of the two tints
  below?: number; // extra opacity factor for the green tint
  rails?: number;
  lbl?: number; // opacity of the "y = x" label
  tracksLbl?: number; // opacity of the "train tracks" label
  tracksAt?: Pt;
  dots?: boolean;
  greyAbove?: number; // grey wash over the area above the line
  streets?: boolean;
};
/** The street grid with the train-track diagonal, green tint below and purple tint above. */
export const Grid: React.FC<GridP> = ({ L = LS, N = 7, xmin = 0, tint = 1, below = 1, rails = 1, lbl = 0, tracksLbl = 0, tracksAt = [5, 3], dots = true, greyAbove = 0, streets = true }) => {
  const els: React.ReactNode[] = [];
  const O = px(L, 0, 0);
  const T = px(L, 0, N);
  const B = px(L, N, N);
  const R0 = px(L, N, 0);
  els.push(<polygon key="tb" points={`${O[0]},${O[1]} ${R0[0]},${R0[1]} ${B[0]},${B[1]}`} fill={GRN} opacity={0.09 * tint * below} />);
  els.push(<polygon key="ta" points={`${O[0]},${O[1]} ${T[0]},${T[1]} ${B[0]},${B[1]}`} fill={VIO} opacity={0.09 * tint} />);
  if (greyAbove > 0) els.push(<polygon key="ga" points={`${O[0]},${O[1]} ${T[0]},${T[1]} ${B[0]},${B[1]}`} fill="#e3e6ee" opacity={0.85 * greyAbove} />);
  if (streets) {
    for (let y = 0; y <= N; y++) {
      const p = px(L, xmin, y);
      const q = px(L, N, y);
      els.push(<line key={`h${y}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#d3d8e3" strokeWidth={3} />);
    }
    for (let x = xmin; x <= N; x++) {
      const p = px(L, x, 0);
      const q = px(L, x, N);
      els.push(<line key={`v${x}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#d3d8e3" strokeWidth={3} />);
    }
  }
  if (dots)
    for (let y = 0; y <= N; y++)
      for (let x = xmin; x <= N; x++) {
        const p = px(L, x, y);
        els.push(<circle key={`d${x},${y}`} cx={p[0]} cy={p[1]} r={7} fill={y > x ? '#b9bfcc' : '#64748b'} />);
      }
  if (rails > 0) {
    // two thin rails + short ties along y = x
    const dx = (B[0] - O[0]) / Math.SQRT2 / Math.SQRT2; // along unit
    const len = Math.hypot(B[0] - O[0], B[1] - O[1]);
    const ux = (B[0] - O[0]) / len;
    const uy = (B[1] - O[1]) / len;
    const nx = -uy;
    const ny = ux;
    void dx;
    const off = 7;
    els.push(<g key="rails" opacity={rails}>
      {[-1, 1].map((s) => <line key={s} x1={O[0] + nx * off * s} y1={O[1] + ny * off * s} x2={B[0] + nx * off * s} y2={B[1] + ny * off * s} stroke={RAIL} strokeWidth={4} />)}
      {Array.from({ length: Math.floor(len / 26) }, (_, k) => {
        const c = [O[0] + ux * (13 + 26 * k), O[1] + uy * (13 + 26 * k)];
        return <line key={k} x1={c[0] - nx * 15} y1={c[1] - ny * 15} x2={c[0] + nx * 15} y2={c[1] + ny * 15} stroke="#a9b2c0" strokeWidth={5} strokeLinecap="round" />;
      })}
    </g>);
  }
  if (lbl > 0) {
    const c = px(L, N + 0.45, N + 0.45);
    els.push(
      <text key="lbl" x={c[0] + 6} y={c[1] - 6} textAnchor="start" opacity={lbl} fill="#475569" fontFamily={NUNITO} fontWeight={900} fontSize={46} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
        y = x
      </text>,
    );
  }
  if (tracksLbl > 0) {
    const c = px(L, tracksAt[0], tracksAt[1]);
    els.push(
      <g key="tl" opacity={tracksLbl}>
        <rect x={c[0] - 105} y={c[1] - 26} width={210} height={52} rx={26} fill="#fff" stroke={RAIL} strokeWidth={3} />
        <text x={c[0]} y={c[1] + 2} fill="#475569" fontFamily={NUNITO} fontWeight={900} fontSize={36} textAnchor="middle" dominantBaseline="central">train tracks</text>
      </g>,
    );
  }
  return <g>{els}</g>;
};

/** Polyline through pts, drawn step by step (prog 0..1), each segment coloured by side (or `color`). */
export const Poly: React.FC<{ L?: Lt; pts: Pt[]; prog?: number; w?: number; o?: number; color?: string | ((p: Pt, q: Pt, i: number) => string); dx?: number; dy?: number; from?: number; to?: number }> = ({ L = LS, pts, prog = 1, w = 13, o = 1, color, dx = 0, dy = 0, from = 0, to }) => {
  if (o <= 0 || prog <= 0) return null;
  const n = pts.length - 1;
  const end = to ?? n;
  return (
    <g opacity={o} transform={`translate(${dx} ${dy})`}>
      {Array.from({ length: Math.max(0, end - from) }, (_, k) => {
        const i = from + k;
        const fr = Math.max(0, Math.min(1, prog * n - i));
        if (fr <= 0) return null;
        const p = px(L, pts[i][0], pts[i][1]);
        const q = px(L, pts[i + 1][0], pts[i + 1][1]);
        const e: Pt = [p[0] + (q[0] - p[0]) * fr, p[1] + (q[1] - p[1]) * fr];
        return <line key={i} x1={p[0]} y1={p[1]} x2={e[0]} y2={e[1]} stroke={typeof color === 'function' ? color(pts[i], pts[i + 1], i) : color ?? segColor(pts[i], pts[i + 1])} strokeWidth={w} strokeLinecap="round" />;
      })}
    </g>
  );
};
export const PathS: React.FC<{ L?: Lt; word: string; from?: Pt; prog?: number; w?: number; o?: number; color?: string | ((p: Pt, q: Pt, i: number) => string) }> = ({ word, from = [0, 0], ...r }) => <Poly pts={walk(word, from)} {...r} />;

export const Ring: React.FC<{ L?: Lt; p: Pt; color?: string; r?: number; o?: number; w?: number; dx?: number; dy?: number }> = ({ L = LS, p, color = AMB, r = 28, o = 1, w = 8, dx = 0, dy = 0 }) => {
  if (o <= 0) return null;
  const c = px(L, p[0], p[1]);
  return <circle cx={c[0] + dx} cy={c[1] + dy} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} />;
};
/** Ring that pops at frame `a` (orange = switch, grey = touch). */
export const PopRing: React.FC<{ L?: Lt; p: Pt; a: number; color?: string; r?: number; w?: number; o?: number; dx?: number; dy?: number }> = ({ L = LS, p, a, color = AMB, r = 28, w = 8, o = 1, dx = 0, dy = 0 }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (s <= 0.01) return null;
  const c = px(L, p[0], p[1]);
  return <circle cx={c[0] + dx} cy={c[1] + dy} r={r * Math.max(0.2, s)} fill="none" stroke={color} strokeWidth={w} opacity={o * Math.min(1, s * 2)} />;
};

/** Number tag on a lattice point (pops at frame `a`). */
export const Tag: React.FC<{ L?: Lt; p: Pt; v: string | number; at: number; color?: string; bg?: string; o?: number; size?: number; ring?: string; plain?: boolean; grow?: number }> = ({ L = LS, p, v, at: a, color = C.ink, bg = '#fff', o = 1, size = 48, ring, plain, grow = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, a, fps) * (1 + 0.25 * grow);
  const oo = o * Math.min(1, s * 2);
  if (s <= 0.01 || oo <= 0) return null;
  const c = px(L, p[0], p[1]);
  const t = String(v);
  const sz = t.length >= 3 ? size - 2 : size;
  const wd = t.length * sz * 0.55 + 14;
  const ht = sz * 1.15;
  return (
    <g transform={`translate(${c[0]} ${c[1]}) scale(${s})`} opacity={oo}>
      <rect x={-wd / 2} y={-ht / 2} width={wd} height={ht} rx={ht * 0.4} fill={bg} opacity={plain ? 0.8 : 1} stroke={plain ? 'none' : ring ?? C.line} strokeWidth={ring ? 6 : 3} />
      <text y={3} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={sz} textAnchor="middle" dominantBaseline="central">
        {t}
      </text>
    </g>
  );
};

export const PLbl: React.FC<{ L?: Lt; p: Pt; text: string; dx?: number; dy?: number; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ L = LS, p, text, dx = 0, dy = 0, color = C.ink, size = 44, o = 1, anchor = 'start' }) => {
  if (o <= 0) return null;
  const c = px(L, p[0], p[1]);
  return (
    <text x={c[0] + dx} y={c[1] + dy} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );
};

/** Straight arrow between two lattice points. */
export const LArr: React.FC<{ L?: Lt; a: Pt; b: Pt; color: string; start: number; end?: number; w?: number; gap?: number }> = ({ L = LS, a, b, color, start, end, w = 9, gap = 30 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end !== undefined ? 1 - ease(f, end, 10) : 1);
  if (o <= 0) return null;
  const p = px(L, a[0], a[1]);
  const q = px(L, b[0], b[1]);
  const Ln = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / Ln;
  const uy = (q[1] - p[1]) / Ln;
  const s0: Pt = [p[0] + ux * gap, p[1] + uy * gap];
  const e0: Pt = [q[0] - ux * gap, q[1] - uy * gap];
  const pr = ease(f, start, 14);
  const e: Pt = [s0[0] + (e0[0] - s0[0]) * pr, s0[1] + (e0[1] - s0[1]) * pr];
  const ang = Math.atan2(uy, ux);
  const h = (d: number) => `${e[0] - 22 * Math.cos(ang + d)} ${e[1] - 22 * Math.sin(ang + d)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={s0[0]} y1={s0[1]} x2={e[0]} y2={e[1]} />
      {pr > 0.7 && <path d={`M ${h(0.5)} L ${e[0]} ${e[1]} L ${h(-0.5)}`} />}
    </g>
  );
};

export const Taxi: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <rect x={-34} y={-30} width={68} height={38} rx={12} fill="#ffd43b" stroke="#c99a00" strokeWidth={4} />
    <rect x={-14} y={-42} width={28} height={16} rx={6} fill="#ffe27a" stroke="#c99a00" strokeWidth={4} />
    <circle cx={-18} cy={10} r={8} fill="#334155" />
    <circle cx={18} cy={10} r={8} fill="#334155" />
  </g>
);

/** Red X disc at pixel (x, y). */
export const XMark: React.FC<{ x: number; y: number; at: number; r?: number }> = ({ x, y, at: a, r = 22 }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r} fill={C.red} stroke="#fff" strokeWidth={4} />
      <path d={`M${-r * 0.4} ${-r * 0.4} L${r * 0.4} ${r * 0.4} M${r * 0.4} ${-r * 0.4} L${-r * 0.4} ${r * 0.4}`} stroke="#fff" strokeWidth={r * 0.28} strokeLinecap="round" />
    </g>
  );
};
