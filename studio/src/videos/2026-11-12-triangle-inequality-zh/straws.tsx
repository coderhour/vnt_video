import { clamp, ease } from '../../lib/anim';
import { ZH_FONT } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, GRN, Lbl, VIO } from './parts';

// Figure S: straws on a table. Maths coords (y up); a (violet) hinged at A, b (amber) hinged at B, c (green) lies on the table.
export type SMap = (x: number, y: number) => Pt;
export const sMap = (ox: number, oy: number, k: number): SMap => (x, y) => [ox + k * x, oy - k * y];
export const rad = (d: number) => (d * Math.PI) / 180;
export const TH = 22; // straw thickness, px

/** Piecewise-linear keyframes [frame, value] with a smooth ease between them. */
export const kf = (f: number, ks: [number, number][]): number => {
  if (f <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    if (f <= ks[i][0]) {
      const [f0, v0] = ks[i - 1];
      const [f1, v1] = ks[i];
      const t = (f - f0) / Math.max(1, f1 - f0);
      const s = t * t * (3 - 2 * t);
      return v0 + (v1 - v0) * s;
    }
  }
  return ks[ks.length - 1][1];
};

/** Angles (degrees) at which a (length a at A) and b (length lb at B) meet above the table of length c. */
export const meetAngles = (a: number, lb: number, c: number) => {
  const x = (a * a - lb * lb + c * c) / (2 * c);
  const y = Math.sqrt(Math.max(0, a * a - x * x));
  return { th: (Math.atan2(y, x) * 180) / Math.PI, ph: (Math.atan2(y, c - x) * 180) / Math.PI, x, y };
};

const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const tint = (color: string, t: number) => {
  const p = hex(color);
  return `rgb(${p.map((v) => Math.round(255 + (v - 255) * t)).join(',')})`;
};

export const Straw: React.FC<{ p: Pt; q: Pt; color: string; bright?: number; o?: number; dash?: boolean; hinge?: boolean; t?: number }> = ({ p, q, color, bright = 0, o = 1, dash, hinge = true, t = TH }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ang = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
  return (
    <g opacity={o}>
      <g transform={`translate(${p[0]} ${p[1]}) rotate(${ang})`}>
        <rect x={0} y={-t / 2} width={Math.max(len, 1)} height={t} rx={t / 2} fill={dash ? '#fff' : tint(color, 0.22 + 0.3 * bright)} stroke={color} strokeWidth={dash ? 3 : 3 + 2 * bright} strokeDasharray={dash ? '14 10' : undefined} />
      </g>
      {hinge && <circle cx={p[0]} cy={p[1]} r={t / 3.1} fill="#2d3340" />}
    </g>
  );
};

export type StrawsProps = {
  m: SMap;
  c?: number;
  a?: number;
  lb: number;
  th: number; // degrees above the table
  ph: number;
  labels?: { a: string; b: string; c: string } | null;
  labelSize?: number;
  oa?: number;
  ob?: number;
  oc?: number;
  brightA?: number;
  brightB?: number;
  brightC?: number;
  arcA?: number; // max degrees swept by the tip trail (0 = none)
  arcB?: number;
  hingeLabels?: boolean;
  table?: number;
  /** red gap bracket opacity (live: measures the horizontal gap between the tips) */
  gap?: number;
  /** shadow of the tilted straws on the table */
  shadow?: number;
  tri?: number; // pale green triangle fill
  qMark?: number; // red "?" between the tips
  meetDot?: number;
  cLabelColor?: string;
  ts?: number; // thickness scale
  hingeO?: number; // opacity of the A / B labels
};

export const tipsOf = (c: number, a: number, lb: number, th: number, ph: number) => ({
  ta: [a * Math.cos(rad(th)), a * Math.sin(rad(th))] as [number, number],
  tb: [c - lb * Math.cos(rad(ph)), lb * Math.sin(rad(ph))] as [number, number],
});

export const Straws: React.FC<StrawsProps> = ({
  m, c = 8, a = 3, lb, th, ph, labels = { a: '3', b: String(lb), c: '8' }, labelSize = 48,
  oa = 1, ob = 1, oc = 1, brightA = 0, brightB = 0, brightC = 0, arcA = 0, arcB = 0, hingeLabels = true, table = 1,
  gap = 0, shadow = 0, tri = 0, qMark = 0, meetDot = 0, cLabelColor = GRN, ts = 1, hingeO = 1,
}) => {
  const A = m(0, 0);
  const B = m(c, 0);
  const k = m(1, 0)[0] - m(0, 0)[0];
  const { ta, tb } = tipsOf(c, a, lb, th, ph);
  const pa = m(ta[0], ta[1]);
  const pb = m(tb[0], tb[1]);
  const tt = TH * ts;
  const tabY = A[1] + tt / 2;
  const arc = (cx: number, cy: number, r: number, from: number, to: number, sweep: 0 | 1, color: string, o: number) => {
    if (Math.abs(to - from) < 0.5 || o <= 0) return null;
    const P = (d: number) => `${cx + r * Math.cos(rad(d))} ${cy - r * Math.sin(rad(d))}`;
    return <path d={`M ${P(from)} A ${r} ${r} 0 0 ${sweep} ${P(to)}`} fill="none" stroke={color} strokeWidth={3} strokeDasharray="10 9" strokeLinecap="round" opacity={0.75 * o} />;
  };
  // normals for labels: a's label up-left of the straw, b's up-right
  const lab = (p: Pt, q: Pt, side: 1 | -1, d: number): Pt => {
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const l = Math.hypot(dx, dy) || 1;
    return [(p[0] + q[0]) / 2 + (side * dy * d) / l, (p[1] + q[1]) / 2 - (side * dx * d) / l];
  };
  const la = lab(A, pa, 1, 52);
  const lbp = lab(B, pb, -1, 52);
  return (
    <g>
      {/* table */}
      <g opacity={table}>
        <rect x={m(-1, 0)[0]} y={tabY} width={(c + 2) * k} height={46} fill="#eadfc6" />
        <line x1={m(-1, 0)[0]} x2={m(c + 1, 0)[0]} y1={tabY} y2={tabY} stroke="#9aa1ae" strokeWidth={4} />
      </g>
      {/* shadows of the tilted straws on the table */}
      {shadow > 0 && (
        <g opacity={shadow}>
          <rect x={A[0]} y={tabY + 6} width={Math.max(0, pa[0] - A[0])} height={14} fill={VIO} opacity={0.55} />
          <rect x={pb[0]} y={tabY + 6} width={Math.max(0, B[0] - pb[0])} height={14} fill={AMB} opacity={0.55} />
        </g>
      )}
      {tri > 0 && <polygon points={`${A.join(',')} ${pa.join(',')} ${B.join(',')}`} fill={C.primary} opacity={0.16 * tri} />}
      {arc(A[0], A[1], a * k, 0, arcA, 0, VIO, oa)}
      {arc(B[0], B[1], lb * k, 180, 180 - arcB, 1, AMB, ob)}
      <Straw p={A} q={B} color={GRN} bright={brightC} o={oc} t={tt} />
      <Straw p={A} q={pa} color={VIO} bright={brightA} o={oa} t={tt} />
      <Straw p={B} q={pb} color={AMB} bright={brightB} o={ob} t={tt} />
      {labels && (
        <>
          <Lbl p={la} text={labels.a} color={VIO} size={labelSize} o={oa} />
          <Lbl p={lbp} text={labels.b} color={AMB} size={labelSize} o={ob} />
          <Lbl p={[(A[0] + B[0]) / 2, tabY + 46 + 38]} text={labels.c} color={cLabelColor} size={labelSize} o={oc * table} />
        </>
      )}
      {hingeLabels && (
        <>
          <Lbl p={[A[0], tabY + 46 + 38]} text="A" size={labelSize} o={table * hingeO} />
          <Lbl p={[B[0], tabY + 46 + 38]} text="B" size={labelSize} o={table * hingeO} />
        </>
      )}
      {gap > 0 && (
        <g opacity={gap} stroke={C.red} strokeWidth={6} strokeLinecap="round" fill="none">
          <path d={`M ${pa[0]} ${tabY + 26} L ${pa[0]} ${tabY + 40} L ${pb[0]} ${tabY + 40} L ${pb[0]} ${tabY + 26}`} />
          {th > 3 && (
            <>
              <line x1={pa[0]} x2={pa[0]} y1={pa[1] + 14} y2={tabY + 26} strokeWidth={3} strokeDasharray="8 8" opacity={0.7} />
              <line x1={pb[0]} x2={pb[0]} y1={pb[1] + 14} y2={tabY + 26} strokeWidth={3} strokeDasharray="8 8" opacity={0.7} />
            </>
          )}
        </g>
      )}
      {qMark > 0 && (
        <text x={(pa[0] + pb[0]) / 2} y={(pa[1] + pb[1]) / 2 - 50} fill={C.red} opacity={qMark} fontFamily={ZH_FONT} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10}>?</text>
      )}
      {meetDot > 0 && <circle cx={pa[0]} cy={pa[1]} r={14 * meetDot} fill={C.red} />}
    </g>
  );
};

export { clamp, ease };
