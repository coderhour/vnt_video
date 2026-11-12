import { ease } from '../../lib/anim';
import { C } from '../../lib/theme';
import { Lbl } from './parts';

// Equal-block (tape) model primitives. All coordinates are stage pixels (1920×1080 or 1080×1920).

export const V = C.violet;
export const AM = C.amber;
export const GR = C.primary;
export const BL = C.blue;
export const GY = C.muted;
export const VF = C.violetSoft;
export const AF = 'rgba(245,159,10,0.16)';
export const GF = 'rgba(12,194,129,0.16)';
export const GYF = 'rgba(138,145,160,0.18)';
export const RF = 'rgba(239,67,67,0.14)';

export type Div = { x: number; p: number; dash?: boolean; color?: string };

/** A bar with rounded corners; `divs` are the vertical block lines (p = how far the line has been drawn top→bottom). */
export const Bar: React.FC<{ x: number; y: number; w: number; h: number; color: string; fill: string; divs?: Div[]; o?: number; dash?: string; sw?: number }> = ({ x, y, w, h, color, fill, divs = [], o = 1, dash, sw = 3 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={fill} stroke={color} strokeWidth={sw} strokeDasharray={dash} />
      {divs.map((d, i) =>
        d.p <= 0 ? null : <line key={i} x1={d.x} y1={y} x2={d.x} y2={y + h * d.p} stroke={d.color ?? color} strokeWidth={sw} strokeDasharray={d.dash ? '9 7' : undefined} strokeLinecap="round" />,
      )}
    </g>
  );

/** Block lines every `bw` px inside a bar of n blocks starting at x0, drawn one after another from `start`. */
export const blockDivs = (f: number, x0: number, bw: number, n: number, start: number, gap = 6): Div[] =>
  Array.from({ length: n - 1 }, (_, i) => ({ x: x0 + (i + 1) * bw, p: ease(f, start + i * gap, 10) }));

/** A highlighted region (tint + outline). */
export const Hl: React.FC<{ x: number; y: number; w: number; h: number; color: string; fo?: number; o?: number; sw?: number; dash?: string }> = ({ x, y, w, h, color, fo = 0.3, o = 1, sw = 4, dash }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={color} fillOpacity={fo} />
      <rect x={x} y={y} width={w} height={h} rx={8} fill="none" stroke={color} strokeWidth={sw} strokeDasharray={dash} />
    </g>
  );

/** Curly brace. dir "right": spans y1…y2 at x1, bulging right. "down"/"up": spans x1…x2 at y1. */
export const Brace: React.FC<{ x1: number; y1: number; x2?: number; y2?: number; dir: 'right' | 'down' | 'up'; color: string; o?: number; d?: number }> = ({ x1, y1, x2 = 0, y2 = 0, dir, color, o = 1, d = 28 }) => {
  if (o <= 0) return null;
  const u0 = dir === 'right' ? y1 : x1;
  const u1 = dir === 'right' ? y2 : x2;
  const m = (u0 + u1) / 2;
  const r = Math.min(14, (u1 - u0) / 4);
  const h = d / 2;
  const P = (u: number, v: number) => {
    if (dir === 'right') return `${x1 + v} ${u}`;
    if (dir === 'down') return `${u} ${y1 + v}`;
    return `${u} ${y1 - v}`;
  };
  const path = `M ${P(u0, 0)} Q ${P(u0, h)} ${P(u0 + r, h)} L ${P(m - r, h)} Q ${P(m, h)} ${P(m, d)} Q ${P(m, h)} ${P(m + r, h)} L ${P(u1 - r, h)} Q ${P(u1, h)} ${P(u1, 0)}`;
  return <path d={path} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

/** Blue "value per block" tag in the top-right corner of a block. */
export const BlkTag: React.FC<{ x: number; y: number; bw: number; text: string; o?: number; size?: number }> = ({ x, y, bw, text, o = 1, size = 34 }) => (
  <Lbl p={[x + bw - 6, y + 23]} text={text} color={BL} size={size} o={o} anchor="end" />
);

/** Row of n blocks starting at x0: tags with per-block opacity. */
export const BlkTags: React.FC<{ x0: number; y: number; bw: number; n: number; text: string; ps: number[]; size?: number }> = ({ x0, y, bw, n, text, ps, size }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <BlkTag key={i} x={x0 + i * bw} y={y} bw={bw} text={text} o={ps[i] ?? 0} size={size} />
    ))}
  </>
);

// ---------- Figure 1: the class ----------
export const K = { x: 160, bw: 100, h: 90, by: 300, gy: 440 };
export const bx = (i: number) => K.x + i * K.bw; // left edge of block i

export type ClassProps = {
  boysP?: number[]; // 2 dividers
  girlsP?: number[]; // 4 dividers
  tags?: { text: string; ps: number[] } | null; // 8 progress values: 3 boys then 5 girls
  labs?: [string, string];
  labColors?: [string, string];
  labO?: number;
  o?: number;
  mid?: Div[]; // extra half-block lines, boys then girls (same list, absolute x, with `row`)
};

export const ClassBars: React.FC<ClassProps & { children?: React.ReactNode }> = ({ boysP = [0, 0], girlsP = [0, 0, 0, 0], tags, labs = ['Boys', 'Girls'], labColors = [V, AM], labO = 1, o = 1, children }) => (
  <g opacity={o}>
    <Bar x={K.x} y={K.by} w={3 * K.bw} h={K.h} color={V} fill={VF} divs={[1, 2].map((i) => ({ x: bx(i), p: boysP[i - 1] }))} />
    <Bar x={K.x} y={K.gy} w={5 * K.bw} h={K.h} color={AM} fill={AF} divs={[1, 2, 3, 4].map((i) => ({ x: bx(i), p: girlsP[i - 1] }))} />
    <Lbl p={[146, K.by + K.h / 2]} text={labs[0]} color={labColors[0]} size={44} anchor="end" o={labO} />
    <Lbl p={[146, K.gy + K.h / 2]} text={labs[1]} color={labColors[1]} size={44} anchor="end" o={labO} />
    {tags && <BlkTags x0={K.x} y={K.by} bw={K.bw} n={3} text={tags.text} ps={tags.ps.slice(0, 3)} />}
    {tags && <BlkTags x0={K.x} y={K.gy} bw={K.bw} n={5} text={tags.text} ps={tags.ps.slice(3)} />}
    {children}
  </g>
);

/** Green total brace on the right of both class bars with a label (HTML label is separate). */
export const TotalBrace: React.FC<{ o?: number }> = ({ o = 1 }) => <Brace x1={770} y1={K.by} y2={K.gy + K.h} dir="right" color={GR} o={o} />;

/** Eight-ish pale "dice five" slots inside a block (block-relative), leaving the right 30 px for the tag. */
export const SLOTS: [number, number][] = [[22, 24], [52, 24], [37, 46], [22, 68], [52, 68]];

/** Evenly spaced pseudo-random cloud (deterministic), min distance 26. */
export const cloud = (n: number, x0: number, x1: number, y0: number, y1: number): [number, number][] => {
  let s = 7;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const pts: [number, number][] = [];
  let guard = 0;
  while (pts.length < n && guard++ < 20000) {
    const p: [number, number] = [x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0)];
    if (pts.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) >= 26 + (guard > 8000 ? -6 : 0))) pts.push(p);
  }
  return pts;
};
