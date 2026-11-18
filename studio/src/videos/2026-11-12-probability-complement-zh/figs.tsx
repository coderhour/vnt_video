import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { GRN, NEUTRAL, SLATE, VIO, mix } from './parts';

const rad = (d: number) => (d * Math.PI) / 180;

// ---------- Figure S: the spinner ----------
export const wedge = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => `${cx + r * Math.cos(rad(a))} ${cy + r * Math.sin(rad(a))}`;
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${p(a0)} A ${r} ${r} 0 ${large} 1 ${p(a1)} Z`;
};

export type SpinnerProps = {
  cx: number;
  cy: number;
  r: number;
  n?: number;
  /** fill colour of slice k */
  fill: (k: number) => string;
  /** 0..1 draw-in of slice k (default 1) */
  appear?: (k: number) => number;
  /** outward offset in px of slice k (default 0) */
  gap?: number | ((k: number) => number);
  /** extra outline per slice */
  ring?: (k: number) => { color: string; w: number } | undefined;
  /** spin angle in degrees (rotates the whole disc; slices keep their colours) */
  rot?: number;
  /** glow (0..1) in blue around the whole */
  glow?: number;
  o?: number;
  hub?: boolean;
  pointer?: boolean;
  /** custom slice angles (degrees, start at -90) instead of n equal slices */
  spans?: number[];
  /** slice numbers shown (1..n) */
  numbers?: boolean;
  numSize?: number;
};

export const Spinner: React.FC<SpinnerProps> = ({ cx, cy, r, n = 8, fill, appear, gap = 0, ring, rot = 0, glow = 0, o = 1, hub = true, pointer = false, spans, numbers = false, numSize = 56 }) => {
  if (o <= 0) return null;
  const edges: number[] = [-90];
  if (spans) spans.forEach((s) => edges.push(edges[edges.length - 1] + s));
  else for (let k = 1; k <= n; k++) edges.push(-90 + (360 / n) * k);
  const cnt = spans ? spans.length : n;
  return (
    <g opacity={o}>
      {glow > 0 && <circle cx={cx} cy={cy} r={r + 14} fill="none" stroke={C.blue} strokeWidth={22} opacity={0.55 * glow} />}
      <g transform={`rotate(${rot} ${cx} ${cy})`}>
        {Array.from({ length: cnt }, (_, k) => {
          const a0 = edges[k];
          const a1 = edges[k + 1];
          const mid = (a0 + a1) / 2;
          const g = typeof gap === 'function' ? gap(k) : gap;
          const ap = appear ? appear(k) : 1;
          if (ap <= 0) return null;
          const rg = ring?.(k);
          const sc = 0.6 + 0.4 * ap;
          const tx = Math.cos(rad(mid)) * g;
          const ty = Math.sin(rad(mid)) * g;
          return (
            <g key={k} opacity={ap} transform={`translate(${tx} ${ty}) translate(${cx} ${cy}) scale(${sc}) translate(${-cx} ${-cy})`}>
              <path d={wedge(cx, cy, r, a0, a1)} fill={fill(k)} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
              {rg && <path d={wedge(cx, cy, r - 3, a0, a1)} fill="none" stroke={rg.color} strokeWidth={rg.w} strokeLinejoin="round" />}
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.ink} strokeWidth={4} opacity={0.0} />
      </g>
      {numbers &&
        Array.from({ length: cnt }, (_, k) => {
          const mid = (edges[k] + edges[k + 1]) / 2;
          const g = typeof gap === 'function' ? gap(k) : gap;
          const ap = appear ? appear(k) : 1;
          return (
            <text key={k} x={cx + Math.cos(rad(mid)) * (r * 0.62 + g)} y={cy + Math.sin(rad(mid)) * (r * 0.62 + g)} fontSize={numSize} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central" opacity={ap} fontFamily={ZH_FONT}>
              {k + 1}
            </text>
          );
        })}
      {hub && <circle cx={cx} cy={cy} r={Math.max(10, r * 0.06)} fill={C.ink} />}
      {pointer && <polygon points={`${cx - 24},${cy - r - 52} ${cx + 24},${cy - r - 52} ${cx},${cy - r - 8}`} fill={C.ink} />}
    </g>
  );
};

/** Slice mid-angle point at radius fraction. */
export const slicePt = (cx: number, cy: number, r: number, k: number, n: number, frac: number, gap = 0): [number, number] => {
  const mid = -90 + (360 / n) * (k + 0.5);
  return [cx + Math.cos(rad(mid)) * (r * frac + gap), cy + Math.sin(rad(mid)) * (r * frac + gap)];
};

// ---------- coins ----------
export const FACE = { H: AMBc(), T: SLATE } as const;
function AMBc() {
  return C.amber;
}
export const Coin: React.FC<{ x: number; y: number; r: number; face: 'H' | 'T' | '?'; flip?: number; o?: number; ring?: string; font?: number }> = ({ x, y, r, face, flip = 1, o = 1, ring, font }) => {
  if (o <= 0) return null;
  const col = face === 'H' ? C.amber : face === 'T' ? SLATE : '#cbd5e1';
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${flip} 1)`}>
      <circle r={r} fill={col} stroke={ring ?? 'rgba(0,0,0,0.18)'} strokeWidth={ring ? 7 : 3} />
      <text fontSize={font ?? r * 1.05} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" fontFamily={ZH_FONT}>
        {face === 'H' ? '正' : face === 'T' ? '反' : face}
      </text>
    </g>
  );
};

// ---------- generic grid ----------
export type GridProps = {
  x0: number;
  y0: number;
  cw: number;
  ch: number;
  rows: number;
  cols: number;
  fill?: (r: number, c: number) => string;
  o?: (r: number, c: number) => number;
  ring?: (r: number, c: number) => { color: string; w: number } | undefined;
};
export const Grid: React.FC<GridProps> = ({ x0, y0, cw, ch, rows, cols, fill, o, ring }) => (
  <>
    {Array.from({ length: rows * cols }, (_, i) => {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const op = o ? o(r, c) : 1;
      if (op <= 0) return null;
      const rg = ring?.(r, c);
      return (
        <g key={i} opacity={op}>
          <rect x={x0 + c * cw + 2} y={y0 + r * ch + 2} width={cw - 4} height={ch - 4} rx={8} fill={fill ? fill(r, c) : NEUTRAL} stroke={SLATE} strokeWidth={2} />
          {rg && <rect x={x0 + c * cw + 4} y={y0 + r * ch + 4} width={cw - 8} height={ch - 8} rx={7} fill="none" stroke={rg.color} strokeWidth={rg.w} />}
        </g>
      );
    })}
  </>
);

/** Plain text label in the stage SVG. */
export const T: React.FC<{ x: number; y: number; s: string | number; size?: number; color?: string; o?: number; anchor?: 'start' | 'middle' | 'end'; rot?: number }> = ({ x, y, s, size = 48, color = C.ink, o = 1, anchor = 'middle', rot = 0 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} opacity={o} textAnchor={anchor} dominantBaseline="central" fontFamily={ZH_FONT} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} paintOrder="stroke" stroke={color === '#fff' ? 'none' : C.bg} strokeWidth={8} strokeLinejoin="round">
      {s}
    </text>
  );

export const GREEN_FILL = mix(NEUTRAL, GRN, 0.75);
export const VIOLET_FILL = mix(NEUTRAL, VIO, 0.75);
