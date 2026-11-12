import { ease } from '../../lib/anim';
import { C } from '../../lib/theme';
import { Lbl, view } from './parts';
import { NEUTRAL, SLATE, type BStyle } from './towers';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
/** Figure T view: 60 px per unit, baseline y = 760 (height 10 tops out at 160). */
export const TV = view(140, 760, 60);

const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mix = (a: string, b: string, t: number) => {
  const p = hex(a);
  const q = hex(b);
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`;
};
/** Block style tinted toward `color` by p (0..1): fill 40 % of the way, outline full. */
export const tintStyle = (color: string, p: number): BStyle | undefined => (p <= 0.01 ? undefined : { fill: mix(NEUTRAL, color, 0.4 * p), stroke: mix(SLATE, color, p), sw: 2 + 2 * p });

/** Numbers under towers. */
export const TLabels: React.FC<{ m: (p: [number, number]) => [number, number]; xs: number[]; vals: (number | string)[]; colors?: string[]; size?: number; o?: number | number[] }> = ({ m, xs, vals, colors, size = 52, o = 1 }) => (
  <>
    {vals.map((v, i) => (
      <Lbl key={i} p={m([xs[i] + 0.5, -0.8])} text={String(v)} size={size} color={colors?.[i] ?? C.ink} o={Array.isArray(o) ? o[i] : o} />
    ))}
  </>
);
