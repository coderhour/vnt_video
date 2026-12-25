import { C } from '../../lib/theme';
import { NUNITO } from './kit';
import type { Pt } from './kit';

export type Fr = { x0: number; y0: number; s: number };
export const F0: Fr = { x0: 170, y0: 790, s: 660 };
export const P = (F: Fr, x: number, y: number): Pt => [F.x0 + F.s * x, F.y0 - F.s * y];
export const PUR = C.violet;
export const AMB = C.amber;
export const GRN = C.primary;
export const WEDGE = 'rgba(245,159,10,0.2)';
export const PURF = 'rgba(123,97,255,0.2)';
export const GRNF = 'rgba(12,194,129,0.85)';
export const GREYF = 'rgba(120,130,150,0.3)';
export const REDF = 'rgba(239,67,67,0.5)';

const h = 0.5;
export const TRI: Record<string, Pt[]> = {
  BL: [[0, 0], [h, 0], [0, h]],
  BR: [[h, 0], [1, 0], [h, h]],
  TL: [[0, h], [h, h], [0, 1]],
  TR: [[h, h], [1, h], [h, 1]],
};
export const WIN: Record<string, Pt[]> = {
  BL: [[0, 0], [1 / 3, 1 / 6], [1 / 6, 1 / 3]],
  BR: [[h, 1 / 4], [2 / 3, 1 / 3], [h, h]],
  TL: [[1 / 4, h], [h, h], [1 / 3, 2 / 3]],
  TR: TRI.TR,
};
export const WIN3: Record<string, Pt[]> = {
  BL: [[0, 0], [3 / 8, 1 / 8], [1 / 8, 3 / 8]],
  BR: [[h, 1 / 6], [3 / 4, 1 / 4], [h, h]],
  TL: [[1 / 6, h], [h, h], [1 / 4, 3 / 4]],
  TR: TRI.TR,
};
export const WEDGE2: Pt[] = [[0, 0], [h, 1], [1, 1], [1, h]];
export const WEDGE3: Pt[] = [[0, 0], [1 / 3, 1], [1, 1], [1, 1 / 3]];
export const SQ: Pt[] = [[0, 0], [1, 0], [1, 1], [0, 1]];
export const shift = (a: Pt[], dx: number, dy: number): Pt[] => a.map(([x, y]) => [x + dx, y + dy]);

const str = (F: Fr, a: Pt[]) => a.map(([x, y]) => P(F, x, y).join(',')).join(' ');
export const Poly: React.FC<{ F?: Fr; a: Pt[]; fill?: string; stroke?: string; w?: number; o?: number; dash?: string }> = ({ F = F0, a, fill = 'none', stroke = 'none', w = 6, o = 1, dash }) =>
  o <= 0.001 ? null : <polygon points={str(F, a)} fill={fill} stroke={stroke} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} opacity={o} />;

export const Seg: React.FC<{ F?: Fr; a: Pt; b: Pt; color?: string; w?: number; prog?: number; o?: number; dash?: string }> = ({ F = F0, a, b, color = C.ink, w = 7, prog = 1, o = 1, dash }) => {
  if (prog <= 0.001 || o <= 0.001) return null;
  const [x1, y1] = P(F, a[0], a[1]);
  const [x2, y2] = P(F, b[0], b[1]);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * prog} y2={y1 + (y2 - y1) * prog} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};

export const Dot: React.FC<{ F?: Fr; p: Pt; r?: number; color?: string; o?: number; ring?: boolean }> = ({ F = F0, p, r = 14, color = C.ink, o = 1, ring }) => {
  if (o <= 0.001) return null;
  const [x, y] = P(F, p[0], p[1]);
  return <circle cx={x} cy={y} r={r} fill={ring ? '#fff' : color} stroke={color} strokeWidth={ring ? 6 : 0} opacity={o} />;
};

export const T: React.FC<{ F?: Fr; p: Pt; text: string; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; dx?: number; dy?: number; o?: number }> = ({ F = F0, p, text, size = 48, color = C.ink, anchor = 'middle', dx = 0, dy = 0, o = 1 }) => {
  if (o <= 0.001) return null;
  const [x, y] = P(F, p[0], p[1]);
  return (
    <text x={x + dx} y={y + dy} fontSize={size} fontWeight={800} fontFamily={NUNITO} fill={color} textAnchor={anchor} opacity={o} paintOrder="stroke" stroke="#fff" strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );
};

/** Unit square with ticks 0, 1/2, 1 and axis names. */
export const Axes: React.FC<{ F?: Fr; o?: number; lab?: boolean; sw?: number }> = ({ F = F0, o = 1, lab = true, sw = 6 }) => (
  <g opacity={o}>
    <Poly F={F} a={SQ} fill="#fff" stroke="#64748b" w={sw} />
    {lab &&
      [0, 0.5, 1].map((v, i) => (
        <g key={i}>
          <T F={F} p={[v, 0]} text={['0', '1/2', '1'][i]} dy={56} size={46} color="#64748b" />
          {i > 0 && <T F={F} p={[0, v]} text={['0', '1/2', '1'][i]} dx={-18} dy={16} anchor="end" size={46} color="#64748b" />}
        </g>
      ))}
    {lab && <T F={F} p={[1, 0]} text="x" dx={50} dy={16} size={54} color={C.ink} />}
    {lab && <T F={F} p={[0, 0.75]} text="y" dx={-70} dy={16} size={54} color={C.ink} />}
  </g>
);

/** Small arrow from a to b (unit coords). */
export const Arr: React.FC<{ F?: Fr; a: Pt; b: Pt; color: string; o?: number; w?: number }> = ({ F = F0, a, b, color, o = 1, w = 8 }) => {
  if (o <= 0.001) return null;
  const [x1, y1] = P(F, a[0], a[1]);
  const [x2, y2] = P(F, b[0], b[1]);
  const d = Math.atan2(y2 - y1, x2 - x1);
  const hd = (k: number): string => `${x2 - 20 * Math.cos(d + k)},${y2 - 20 * Math.sin(d + k)}`;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${x2 + 6 * Math.cos(d)},${y2 + 6 * Math.sin(d)} ${hd(0.45)} ${hd(-0.45)}`} fill={color} />
    </g>
  );
};

export const Square: React.FC<{ F?: Fr; a: Pt; b: Pt; c: Pt; o?: number }> = ({ F = F0, a, b, c, o = 1 }) => {
  // right-angle mark at b between a and c
  const u = (p: Pt): Pt => [(p[0] - b[0]) * 0.07 * 1, (p[1] - b[1]) * 0.07];
  const ua = u(a);
  const uc = u(c);
  const ln = Math.hypot(ua[0], ua[1]) || 1;
  const k = 0.035 / ln;
  const A: Pt = [b[0] + ua[0] * k * 1, b[1] + ua[1] * k * 1];
  const Cc: Pt = [b[0] + uc[0] * k, b[1] + uc[1] * k];
  const D: Pt = [A[0] + Cc[0] - b[0], A[1] + Cc[1] - b[1]];
  return <polyline points={str(F, [A, D, Cc])} fill="none" stroke={C.ink} strokeWidth={5} opacity={o} />;
};
