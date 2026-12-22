import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { C } from '../../lib/theme';
import { NUNITO, GRN, MUTED, RED, SLATE, VIO, type Pt } from './kit';

export const AMB = C.amber;
export const BLU = C.blue;

/** Lattice placement: maths point (x, y), y UP, to pixels. */
export type Lt = { X0: number; Y0: number; u: number };
export const LS: Lt = { X0: 300, Y0: 790, u: 105 };
export const px = (L: Lt, x: number, y: number): Pt => [L.X0 + L.u * x, L.Y0 - L.u * y];

export const stepColor = (ch: string) => (ch === 'R' ? GRN : ch === 'U' ? VIO : AMB);
export const walk = (word: string, from: Pt = [0, 0]): Pt[] => {
  const out: Pt[] = [from];
  let [x, y] = from;
  for (const ch of word) {
    if (ch === 'R') x++;
    else if (ch === 'U') y++;
    else {
      x++;
      y++;
    }
    out.push([x, y]);
  }
  return out;
};

/** Counting table: each point = left + below + lower-left; above the line or blocked = 0. */
export const makeTable = (n: number, blocked: Pt[] = [], diag = true): Record<string, number> => {
  const T: Record<string, number> = {};
  const g = (x: number, y: number) => T[`${x},${y}`] ?? 0;
  for (let y = 0; y <= n; y++)
    for (let x = 0; x <= n; x++) {
      const bl = blocked.some((b) => b[0] === x && b[1] === y);
      T[`${x},${y}`] = y > x || bl ? 0 : x === 0 && y === 0 ? 1 : g(x - 1, y) + g(x, y - 1) + (diag ? g(x - 1, y - 1) : 0);
    }
  return T;
};
/** The same table with no zeros at all (the line ignored). */
export const makeFull = (n: number): Record<string, number> => {
  const T: Record<string, number> = {};
  const g = (x: number, y: number) => T[`${x},${y}`] ?? 0;
  for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) T[`${x},${y}`] = x === 0 || y === 0 ? 1 : g(x - 1, y) + g(x, y - 1) + g(x - 1, y - 1);
  return T;
};

type LatP = {
  L?: Lt;
  w: number;
  h?: number;
  N?: number; // the line runs (0,0)..(N,N)
  tint?: number; // 0..1 opacity factor of the red region
  dash?: number; // 0..1 draw progress of the dashed line
  lineW?: number;
  off?: number; // opacity of the "off limits" label
  lbl?: number; // opacity of the "y = x" label
};
/** The lattice: grid lines, red tint above y = x, dashed line, dots. */
export const Lattice: React.FC<LatP> = ({ L = LS, w, h = w, N = Math.min(w, h), tint = 1, dash = 1, lineW = 6, off = 0, lbl = 0 }) => {
  const els: React.ReactNode[] = [];
  const A = px(L, 0, 0);
  const T = px(L, 0, N);
  const B = px(L, N, N);
  if (tint > 0) els.push(<polygon key="tint" points={`${A[0]},${A[1]} ${T[0]},${T[1]} ${B[0]},${B[1]}`} fill={RED} opacity={0.09 * tint} />);
  for (let y = 0; y <= h; y++) {
    const p = px(L, 0, y);
    const q = px(L, w, y);
    els.push(<line key={`h${y}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#d3d8e3" strokeWidth={3} />);
  }
  for (let x = 0; x <= w; x++) {
    const p = px(L, x, 0);
    const q = px(L, x, h);
    els.push(<line key={`v${x}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#d3d8e3" strokeWidth={3} />);
  }
  for (let y = 0; y <= h; y++)
    for (let x = 0; x <= w; x++) {
      const p = px(L, x, y);
      const above = y > x;
      els.push(<circle key={`d${x},${y}`} cx={p[0]} cy={p[1]} r={above ? 6 : 8} fill={above ? '#b9bfcc' : SLATE} />);
    }
  if (dash > 0) {
    const E = px(L, (N + 0.4) * dash, (N + 0.4) * dash);
    els.push(<line key="dg" x1={A[0]} y1={A[1]} x2={E[0]} y2={E[1]} stroke="#475569" strokeWidth={lineW} strokeDasharray="18 12" strokeLinecap="round" />);
  }
  if (lbl > 0) {
    const c = px(L, N + 0.5, N + 0.5);
    els.push(
      <text key="lbl" x={c[0] - 4} y={c[1] - 36} textAnchor="end" opacity={lbl} fill="#475569" fontFamily={NUNITO} fontWeight={900} fontSize={44} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
        y = x
      </text>,
    );
  }
  if (off > 0) {
    const c = px(L, N * 0.3, N * 0.7);
    els.push(
      <g key="off" opacity={off}>
        <rect x={c[0] - 100} y={c[1] - 24} width={200} height={48} rx={24} fill="#fff" stroke={C.line} strokeWidth={3} />
        <text x={c[0]} y={c[1] + 2} fill={RED} fontFamily={NUNITO} fontWeight={900} fontSize={34} textAnchor="middle" dominantBaseline="central">
          off limits
        </text>
      </g>,
    );
  }
  return <g>{els}</g>;
};

/** A path (word of R/U/D), drawn step by step (`prog` 0..1), each step in its own colour (or `color`). */
export const PathS: React.FC<{ L?: Lt; word: string; from?: Pt; prog?: number; w?: number; o?: number; color?: string; hi?: number[]; hiO?: number }> = ({ L = LS, word, from = [0, 0], prog = 1, w = 11, o = 1, color, hi = [], hiO = 0 }) => {
  if (o <= 0 || prog <= 0) return null;
  const pts = walk(word, from);
  const n = pts.length - 1;
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const fr = Math.max(0, Math.min(1, prog * n - i));
        if (fr <= 0) return null;
        const p = px(L, pts[i][0], pts[i][1]);
        const q = px(L, pts[i + 1][0], pts[i + 1][1]);
        const e: Pt = [p[0] + (q[0] - p[0]) * fr, p[1] + (q[1] - p[1]) * fr];
        const g = hi.includes(i) && hiO > 0;
        return (
          <g key={i}>
            {g && <line x1={p[0]} y1={p[1]} x2={e[0]} y2={e[1]} stroke="#ffd43b" strokeWidth={w + 22 * hiO} strokeLinecap="round" opacity={0.6 * hiO} />}
            <line x1={p[0]} y1={p[1]} x2={e[0]} y2={e[1]} stroke={color ?? stepColor(word[i])} strokeWidth={w} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

export const Ring: React.FC<{ L?: Lt; p: Pt; color?: string; r?: number; o?: number; w?: number }> = ({ L = LS, p, color = GRN, r = 40, o = 1, w = 8 }) => {
  if (o <= 0) return null;
  const c = px(L, p[0], p[1]);
  return <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} />;
};

/** Number tag on a lattice point (pops at frame `at`). */
export const Tag: React.FC<{ L?: Lt; p: Pt; v: string | number; at: number; color?: string; bg?: string; o?: number; size?: number; ring?: string; plain?: boolean; grow?: number; dx?: number; dy?: number }> = ({ L = LS, p, v, at: a, color = C.ink, bg = '#fff', o = 1, size = 48, ring, plain, grow = 0, dx = 0, dy = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, a, fps) * (1 + 0.25 * grow);
  const oo = o * Math.min(1, s * 2);
  if (s <= 0.01 || oo <= 0) return null;
  const c = px(L, p[0], p[1]);
  const t = String(v);
  const wd = t.length * size * 0.58 + 16;
  const ht = size * 1.2;
  return (
    <g transform={`translate(${c[0] + dx} ${c[1] + dy}) scale(${s})`} opacity={oo}>
      {!plain && <rect x={-wd / 2} y={-ht / 2} width={wd} height={ht} rx={ht * 0.4} fill={bg} stroke={ring ?? C.line} strokeWidth={ring ? 6 : 3} />}
      <text y={3} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
        {t}
      </text>
    </g>
  );
};

/** Straight arrow in pixels, shortened by `gap` at both ends. */
export const Arr: React.FC<{ p: Pt; q: Pt; color: string; w?: number; o?: number; gap?: number; head?: number; prog?: number }> = ({ p, q, color, w = 8, o = 1, gap = 30, head = 22, prog = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  const Ln = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / Ln;
  const uy = (q[1] - p[1]) / Ln;
  const a: Pt = [p[0] + ux * gap, p[1] + uy * gap];
  const b0: Pt = [q[0] - ux * gap, q[1] - uy * gap];
  const b: Pt = [a[0] + (b0[0] - a[0]) * prog, a[1] + (b0[1] - a[1]) * prog];
  const ang = Math.atan2(uy, ux);
  const h = (d: number) => `${b[0] - head * Math.cos(ang + d)} ${b[1] - head * Math.sin(ang + d)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      {prog > 0.7 && <path d={`M ${h(0.5)} L ${b[0]} ${b[1]} L ${h(-0.5)}`} />}
    </g>
  );
};

/** Arrow between two lattice points. */
export const LArr: React.FC<{ L?: Lt; a: Pt; b: Pt; color: string; start: number; end?: number; w?: number; gap?: number }> = ({ L = LS, a, b, color, start, end, w = 9, gap = 30 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end !== undefined ? 1 - ease(f, end, 10) : 1);
  return <Arr p={px(L, a[0], a[1])} q={px(L, b[0], b[1])} color={color} w={w} gap={gap} o={o} prog={ease(f, start, 14)} />;
};

/** SVG text label with a halo. */
export const PLbl: React.FC<{ L?: Lt; p: Pt; text: string; dx?: number; dy?: number; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ L = LS, p, text, dx = 0, dy = 0, color = C.ink, size = 44, o = 1, anchor = 'start' }) => {
  if (o <= 0) return null;
  const c = px(L, p[0], p[1]);
  return (
    <text x={c[0] + dx} y={c[1] + dy} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );
};

/** Red X / green check disc, centred on pixel (x, y) or on a lattice point. */
export const Mk: React.FC<{ x: number; y: number; ok: boolean; at: number; r?: number }> = ({ x, y, ok, at: a, r = 24 }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r} fill={ok ? C.green : RED} stroke="#fff" strokeWidth={4} />
      {ok ? <path d={`M${-r * 0.45} ${r * 0.05} L${-r * 0.1} ${r * 0.4} L${r * 0.5} ${-r * 0.35}`} stroke="#fff" strokeWidth={r * 0.28} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d={`M${-r * 0.4} ${-r * 0.4} L${r * 0.4} ${r * 0.4} M${r * 0.4} ${-r * 0.4} L${-r * 0.4} ${r * 0.4}`} stroke="#fff" strokeWidth={r * 0.28} strokeLinecap="round" />}
    </g>
  );
};

/** One step arrow glyph in the legend / text (SVG). */
export const StepArrow: React.FC<{ ch: 'R' | 'U' | 'D'; x: number; y: number; len?: number; w?: number; o?: number }> = ({ ch, x, y, len = 72, w = 12, o = 1 }) => {
  if (o <= 0) return null;
  const d = ch === 'R' ? [len, 0] : ch === 'U' ? [0, -len] : [len * 0.8, -len * 0.8];
  const ang = Math.atan2(d[1], d[0]);
  const e: Pt = [x + d[0], y + d[1]];
  const h = (a: number) => `${e[0] - 24 * Math.cos(ang + a)} ${e[1] - 24 * Math.sin(ang + a)}`;
  return (
    <g opacity={o} stroke={stepColor(ch)} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={x} y1={y} x2={e[0]} y2={e[1]} />
      <path d={`M ${h(0.55)} L ${e[0]} ${e[1]} L ${h(-0.55)}`} />
    </g>
  );
};

/** The "→ ↑ ↗" legend, top of the figure. `dAt` = when the diagonal arrow pops in. */
export const Legend: React.FC<{ x: number; y: number; dAt: number; scale?: number }> = ({ x, y, dAt, scale = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, dAt);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <StepArrow ch="R" x={0} y={0} />
      <StepArrow ch="U" x={150} y={36} />
      <g transform={`translate(${260} ${36}) scale(${Math.max(0, s)})`}>
        <StepArrow ch="D" x={0} y={0} />
      </g>
    </g>
  );
};
