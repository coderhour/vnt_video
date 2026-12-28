import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AMB, BLU, VIO } from './parts';

/** Figure N: the stepped number line. Maths x -> pixel ox + k (x - c). Bands [n, n+1) sit above the axis at y = oy. */
export type NLView = { ox: number; oy: number; k: number; c?: number; bh?: number; ts?: number };
export const px = (v: NLView, x: number) => v.ox + v.k * (x - (v.c ?? 0));

const SLATE = '#64748b';
const T1 = '#e9edf6';
const T2 = '#dde3f1';

export type NLProps = {
  v: NLView;
  lo: number; // first tick
  hi: number; // last tick
  /** opacity of band n (also its end dots); default 1 */
  band?: (n: number) => number;
  /** 0..1 violet "step you're on" for band n */
  lit?: (n: number) => number;
  /** 0..1 violet tick label for integer t */
  tick?: (t: number) => number;
  /** opacity of the whole axis + tick labels */
  axis?: number;
  /** extra opacity multiplier for band n (dimming) */
  dim?: (n: number) => number;
  /** how far the axis extends past the end ticks (default 0.55) */
  ext?: number;
};

/** Axis, ticks, steps with filled left dots and open right circles. Overlay markers with the same view. */
export const NumLine: React.FC<NLProps> = ({ v, lo, hi, band = () => 1, lit = () => 0, tick = () => 0, axis = 1, dim = () => 1, ext = 0.55 }) => {
  const bh = v.bh ?? 70;
  const ts = v.ts ?? 48;
  const x0 = px(v, lo - ext);
  const x1 = px(v, hi + ext);
  const dot = Math.min(14, Math.max(8, Math.round(v.k * 0.07)));
  const ns: number[] = [];
  for (let n = lo; n < hi; n++) ns.push(n);
  return (
    <g>
      {ns.map((n) => {
        const o = band(n) * dim(n);
        if (o <= 0) return null;
        const l = lit(n);
        return (
          <g key={n} opacity={o}>
            <rect x={px(v, n)} y={v.oy - bh} width={v.k} height={bh} rx={10} fill={l > 0.01 ? `rgba(123,97,255,${0.12 + 0.2 * l})` : (n - lo) % 2 ? T2 : T1} stroke={l > 0.01 ? VIO : 'none'} strokeWidth={4 * l} opacity={1} />
          </g>
        );
      })}
      <g opacity={axis}>
        <line x1={x0} x2={x1} y1={v.oy} y2={v.oy} stroke={SLATE} strokeWidth={4} strokeLinecap="round" />
        <path d={`M ${x1 - 18} ${v.oy - 12} L ${x1} ${v.oy} L ${x1 - 18} ${v.oy + 12}`} fill="none" stroke={SLATE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${x0 + 18} ${v.oy - 12} L ${x0} ${v.oy} L ${x0 + 18} ${v.oy + 12}`} fill="none" stroke={SLATE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        {Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map((t) => {
          const l = tick(t);
          return (
            <g key={t}>
              <line x1={px(v, t)} x2={px(v, t)} y1={v.oy - 9} y2={v.oy + 9} stroke={l > 0.01 ? VIO : SLATE} strokeWidth={4} />
              <text x={px(v, t)} y={v.oy + 26 + ts * 0.72} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={ts} fill={l > 0.01 ? VIO : C.ink} opacity={l > 0.01 ? 1 : 0.85}>
                {t < 0 ? `−${-t}` : t}
              </text>
            </g>
          );
        })}
      </g>
      {ns.map((n) => {
        const o = band(n) * dim(n);
        if (o <= 0) return null;
        const l = lit(n);
        const y = v.oy - Math.max(14, bh * 0.2);
        return (
          <g key={`d${n}`} opacity={o}>
            <circle cx={px(v, n) + dot * 1.5} cy={y} r={dot} fill={l > 0.01 ? VIO : SLATE} />
            <circle cx={px(v, n + 1) - dot * 1.5} cy={y} r={dot - 2} fill={C.bg} stroke={l > 0.01 ? VIO : SLATE} strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};

/** Blue x marker on the axis (and its label above the bands). */
export const XDot: React.FC<{ v: NLView; x: number; label?: string; o?: number; color?: string; r?: number; labelDy?: number; ls?: number }> = ({ v, x, label, o = 1, color = BLU, r = 13, labelDy = 0, ls = 52 }) => {
  if (o <= 0) return null;
  const X = px(v, x);
  return (
    <g opacity={o}>
      <circle cx={X} cy={v.oy} r={r + 5} fill="#fff" />
      <circle cx={X} cy={v.oy} r={r} fill={color} />
      {label && (
        <text x={X} y={v.oy - (v.bh ?? 70) - 36 + labelDy} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={ls} fill={color} stroke={C.bg} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">
          {label}
        </text>
      )}
    </g>
  );
};

/** Amber walk arrow from a to b, drawn inside the bands, with an optional label under the tick labels (bracket + text). */
export const Walk: React.FC<{ v: NLView; a: number; b: number; label?: string; o?: number; yOff?: number; ls?: number; labelBelow?: boolean }> = ({ v, a, b, label, o = 1, yOff = 0, ls = 48, labelBelow = true }) => {
  if (o <= 0 || Math.abs(b - a) < 0.001) return null;
  const A = px(v, a);
  const B = px(v, b);
  const dir = B > A ? 1 : -1;
  const y = v.oy - (v.bh ?? 70) * 0.5 + yOff;
  const by = v.oy + (v.ts ?? 48) + 44;
  return (
    <g opacity={o}>
      <line x1={A} x2={B - dir * 10} y1={y} y2={y} stroke={AMB} strokeWidth={11} strokeLinecap="round" />
      <path d={`M ${B - dir * 26} ${y - 17} L ${B} ${y} L ${B - dir * 26} ${y + 17}`} fill="none" stroke={AMB} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
      {label && labelBelow && (
        <>
          <path d={`M ${A} ${by - 12} L ${A} ${by} L ${B} ${by} L ${B} ${by - 12}`} fill="none" stroke={AMB} strokeWidth={5} strokeLinejoin="round" />
          <text x={(A + B) / 2} y={by + 12 + ls * 0.55} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={ls} fill={AMB} stroke={C.bg} strokeWidth={8} paintOrder="stroke">
            {label}
          </text>
        </>
      )}
    </g>
  );
};
