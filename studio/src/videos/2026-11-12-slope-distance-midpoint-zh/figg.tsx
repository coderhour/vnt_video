import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Lbl, view, type Map } from './parts';
import { GridLines, Pnt } from './fig';

// Figure G: P = (1, 1), Q = (7, 9), staircase corner K = (7, 1). Grid 0..10, 56 px per unit.
export const GP: Pt = [1, 1];
export const GQ: Pt = [7, 9];
export const GK: Pt = [7, 1];
export const GM: Pt = [4, 5];
export const GV = view(130, 830, 56);

/** Grid + the points P and Q with their labels. `size` = label font. */
export const GBase: React.FC<{ m?: Map; pO?: number; qO?: number; size?: number; grid?: number; labels?: boolean }> = ({ m = GV, pO = 1, qO = 1, size = 48, grid = 1, labels = true }) => {
  const p = m(GP);
  const q = m(GQ);
  return (
    <>
      <GridLines m={m} x0={0} x1={10} y0={0} y1={10} o={grid} />
      <Pnt p={p} label={labels ? 'P(1, 1)' : undefined} lp={[p[0], p[1] + size * 0.85]} o={pO} size={size} />
      <Pnt p={q} label={labels ? 'Q(7, 9)' : undefined} lp={[q[0] + 26, q[1] - 6]} o={qO} size={size} anchor="start" />
    </>
  );
};

export const Txt: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) => <Lbl p={p} text={text} color={color} size={size} o={o} anchor={anchor} />;
