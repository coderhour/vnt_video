import { ease } from '../../lib/anim';
import { C } from '../../lib/theme';
import { BLU, GRN, VIO } from './parts';

// Figure P: the 5 x 5 grid. Cell (r, c) 0-based from the top-left. EMPTY = bad cells (white, violet outline); the other 21 are green.
export const EMPTY: [number, number][] = [[0, 3], [1, 1], [3, 4], [4, 0]];
export const isBad = (r: number, c: number) => EMPTY.some(([a, b]) => a === r && b === c);
/** The 21 good cells in row-major order. */
export const GOODS: [number, number][] = [0, 1, 2, 3, 4].flatMap((r) => [0, 1, 2, 3, 4].filter((c) => !isBad(r, c)).map((c): [number, number] => [r, c]));
export const goodIndex = (r: number, c: number) => GOODS.findIndex(([a, b]) => a === r && b === c);
export const badIndex = (r: number, c: number) => EMPTY.findIndex(([a, b]) => a === r && b === c);

export type Pose = { x: number; y: number; s: number; hi?: boolean };
export const BRIGHT = '#3de8ae';

export const GridP: React.FC<{
  ox: number;
  oy: number;
  u?: number;
  outline?: number; // 0..1 draw-on of the blue frame
  pose?: (r: number, c: number) => Pose | null;
  show?: (r: number, c: number) => number; // opacity of each cell
  glowGood?: number;
  glowBad?: number;
  glowAll?: number;
  pulseBad?: (j: number) => number; // per bad cell 0..1
  jiggle?: number;
  f?: number;
  frameStroke?: number;
}> = ({ ox, oy, u = 100, outline = 1, pose, show, glowGood = 0, glowBad = 0, glowAll = 0, pulseBad, jiggle = 0, f = 0, frameStroke = 4 }) => {
  const cells: { r: number; c: number; p: Pose; o: number }[] = [];
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 5; c++) {
      const p = pose?.(r, c) ?? { x: ox + c * u, y: oy + r * u, s: u };
      cells.push({ r, c, p, o: show ? show(r, c) : 1 });
    }
  cells.sort((a, b) => Number(!!a.p.hi) - Number(!!b.p.hi));
  const k = (s: number) => s / u;
  return (
    <g>
      {glowAll > 0 && <rect x={ox - 8} y={oy - 8} width={5 * u + 16} height={5 * u + 16} rx={10} fill="none" stroke={BLU} strokeWidth={14 * glowAll} opacity={0.35 * glowAll} />}
      {outline > 0 && (
        <rect x={ox} y={oy} width={5 * u} height={5 * u} fill="none" stroke={BLU} strokeWidth={frameStroke + 4 * glowAll} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - outline} />
      )}
      {cells.map(({ r, c, p, o }) => {
        if (o <= 0) return null;
        const bad = isBad(r, c);
        const g = 3 * k(p.s);
        const jx = jiggle ? Math.sin(f / 2.2 + r * 1.7 + c * 2.3) * jiggle : 0;
        const jy = jiggle ? Math.cos(f / 2.6 + r * 2.1 + c * 1.3) * jiggle : 0;
        const x = p.x + g + jx;
        const y = p.y + g + jy;
        const s = p.s - 2 * g;
        if (bad) {
          const j = badIndex(r, c);
          const pl = Math.max(glowBad, pulseBad ? pulseBad(j) : 0);
          return (
            <rect key={`${r}-${c}`} x={x} y={y} width={s} height={s} rx={8 * k(p.s)} opacity={o} fill={p.hi ? '#e4defd' : pl > 0 ? `rgba(123,97,255,${0.12 + 0.28 * pl})` : '#fff'} stroke={VIO} strokeWidth={Math.max(3, 4 * k(p.s)) + 3 * pl} />
          );
        }
        return (
          <rect key={`${r}-${c}`} x={x} y={y} width={s} height={s} rx={8 * k(p.s)} opacity={o} fill={p.hi || glowGood > 0 ? BRIGHT : GRN} fillOpacity={p.hi || glowGood > 0 ? 1 : 0.85} stroke={p.hi ? '#067a54' : glowGood > 0 ? '#fff' : 'none'} strokeWidth={p.hi ? 4 : 3} />
        );
      })}
    </g>
  );
};

/** Pose of a cell between its grid spot and a pile spot: p = 0 grid, 1 pile. */
export const lerpPose = (a: Pose, b: Pose, p: number, hi: boolean): Pose => ({ x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, s: a.s + (b.s - a.s) * p, hi });

export const GOOD_PILE = { x: 1000, y: 220, u: 70 };
export const BAD_PILE = { x: 1000, y: 560, u: 70 };
export const pilePose = (r: number, c: number): Pose => {
  if (isBad(r, c)) {
    const j = badIndex(r, c);
    return { x: BAD_PILE.x + j * BAD_PILE.u, y: BAD_PILE.y, s: BAD_PILE.u };
  }
  const k = goodIndex(r, c);
  return { x: GOOD_PILE.x + (k % 7) * GOOD_PILE.u, y: GOOD_PILE.y + Math.floor(k / 7) * GOOD_PILE.u, s: GOOD_PILE.u };
};

/** Check mark centred at (cx, cy). */
export const Tick: React.FC<{ cx: number; cy: number; o: number; s?: number }> = ({ cx, cy, o, s = 1 }) =>
  o <= 0 ? null : <path d={`M ${cx - 24 * s} ${cy + 2 * s} L ${cx - 6 * s} ${cy + 20 * s} L ${cx + 26 * s} ${cy - 20 * s}`} fill="none" stroke={C.green} strokeWidth={10 * s} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

export const E = (f: number, a: number, d = 12) => ease(f, a, d);
