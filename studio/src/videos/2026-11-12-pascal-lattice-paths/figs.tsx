import { useCurrentFrame } from 'remotion';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A_B, Dots, GREY, type G, type Num, Nums, P, Streets, cnum } from './lat';
import { BLU, AMB, GRN, TEAL, VIO, cl } from './parts';
import { ease } from '../../lib/anim';

/** Figure H: 5 x 5 blocks (6 x 6 corners); tilted 135 deg it shows Pascal's triangle in rows x + y = 0..5. */
export const GH: G = { a: 5, b: 5, s: 95, X0: 200, Y0: 780, lift: 27.5 };
/** Figure S: 3 across, 2 up. */
export const GS: G = { a: 3, b: 2, s: 150, X0: 240, Y0: 700 };
/** Figure E1: 4 across, 3 up. */
export const GE1: G = { a: 4, b: 3, s: 120, X0: 320, Y0: 760 };
/** Figure E2: 5 across, 4 up. */
export const GE2: G = { a: 5, b: 4, s: 110, X0: 180, Y0: 760 };
/** Figure E3: the walled 4 x 4 grid. */
export const GE3: G = { a: 4, b: 4, s: 120, X0: 330, Y0: 760 };

export const PATH_L = `\\binom{${cl(BLU, 'a')}+${cl(AMB, 'b')}}{${cl(BLU, 'a')}}`;
export const PATH_R = `\\binom{${cl(BLU, 'a')}+${cl(AMB, 'b')}}{${cl(AMB, 'b')}}`;
export const PATH_CARD = `${PATH_L} = ${PATH_R}`;
export const PASCAL = `\\binom{n}{k} = ${cl(TEAL, '\\binom{n-1}{k-1}')} + ${cl(VIO, '\\binom{n-1}{k}')}`;

/** Lower half (x + y > 5) of Figure H dims to `lo`. */
export const lowerOp = (lo: number) => (x1: number, y1: number, x2: number, y2: number) => (Math.max(x1 + y1, x2 + y2) > 5 ? lo : 1);

/** Numbers of Figure H: the ones along the edges first, then the interior by anti-diagonals. */
export const hNums = (t1: number, t2: number, dOnes = 2, dDiag = 9, maxSum = 5): Num[] => {
  const out: Num[] = [];
  for (let s = 0; s <= maxSum; s++)
    for (let x = 0; x <= s; x++) {
      const y = s - x;
      out.push({ x, y, v: cnum(x, y), at: x === 0 || y === 0 ? t1 + s * dOnes : t2 + (s - 2) * dDiag });
    }
  return out;
};

/** Figure H with its numbers. `ring` highlights the triangle (rows 0..5) by tinting its pills green and dimming the rest. */
export const HFig: React.FC<{ g?: G; nums: Num[]; lo?: number; dotsO?: number; labels?: boolean }> = ({ g = GH, nums, lo = 1, labels = true }) => (
  <>
    <Streets g={g} o={lowerOp(lo)} />
    <Dots g={g} o={(x, y) => (x + y > 5 ? lo : 1)} />
    {labels && <A_B g={g} o={1} />}
    <Nums g={g} items={nums} />
  </>
);

/** Faint outline of rows 0..`rows` of the tilted Figure H. */
export const TriOutline: React.FC<{ g: G; rows?: number; o: number; color?: string; pad?: number }> = ({ g, rows = 5, o, color = GRN, pad = 44 }) => {
  if (o <= 0) return null;
  const a = P(g, 0, 0);
  const b = P(g, rows, 0);
  const c = P(g, 0, rows);
  const mid = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
  const out = (p: number[]) => {
    const d = Math.hypot(p[0] - mid[0], p[1] - mid[1]);
    return [p[0] + ((p[0] - mid[0]) / d) * pad, p[1] + ((p[1] - mid[1]) / d) * pad].join(',');
  };
  return <polygon points={[a, b, c].map(out).join(' ')} fill={GRN} fillOpacity={0.06 * o} stroke={color} strokeWidth={5} strokeLinejoin="round" strokeDasharray="14 10" opacity={o} />;
};

/** KaTeX card on a white rounded panel (path card, Pascal card). */
export const Card: React.FC<{ x: number; y: number; tex: string; size?: number; start: number; glow?: number; pad?: number }> = ({ x, y, tex, size = 96, start, glow = 0, pad = 26 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 20, opacity: p, whiteSpace: 'nowrap', background: C.card, borderRadius: 30, padding: `${pad / 2}px ${pad + 8}px`, boxShadow: glow > 0 ? `0 0 0 ${6 * glow}px ${GRN}, 0 10px 34px rgba(12,194,129,${0.3 * glow})` : '0 8px 30px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.04 * glow})`, transformOrigin: 'left center' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

export { GREY };
