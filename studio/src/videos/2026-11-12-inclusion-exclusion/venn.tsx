import type { Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AMB, BLU, GRN, NEUTRAL, SLATE, VIO, view, type Map } from './parts';

// Figure V (brief.md): maths units, y up. Checked in verify.py.
export const DOG: { c: Pt; r: number } = { c: [-2.2, 0], r: 3.6 };
export const CAT: { c: Pt; r: number } = { c: [2.2, 0], r: 3.2 };
export const YS = [-1.6, -0.8, 0, 0.8, 1.6];
const col = (x: number): Pt[] => YS.map((y) => [x, y] as Pt);
/** 0-14 dog only, 15-19 both, 20-29 cat only. */
export const DOTS_U: Pt[] = [...[-4.4, -3.2, -2.0].flatMap(col), ...col(0.2), ...[3.0, 4.2].flatMap(col)];
export const isDogOnly = (i: number) => i < 15;
export const isBoth = (i: number) => i >= 15 && i < 20;
export const isCatOnly = (i: number) => i >= 20;
export const inDog = (i: number) => i < 20;
export const inCat = (i: number) => i >= 15;
export const R_DOT = 0.2;

/** The default Venn view used by the long video's big scenes: 80 px per unit, origin (700, 470). */
export const VBIG = view(700, 470, 80);

export type Ring = { u: number; color: string; o: number };
export type DotSt = { p?: Pt; o?: number; fill?: string; stroke?: string; rings?: Ring[]; glow?: number; s?: number; r?: number };

export const Venn: React.FC<{
  m: Map;
  k: number;
  uid?: string;
  a?: number; // dog circle draw progress
  b?: number; // cat circle draw progress
  pa?: number; // pulse 0..1 dog
  pb?: number;
  lens?: number; // violet lens tint
  union?: number; // green outline around both circles
  box?: number; // everyone box
  slot?: number; // dashed neither slot
  slotFill?: number; // neither slot success tint
  slotLabel?: string;
  names?: number; // "Dog" / "Cat" labels
  nameSize?: number;
  dots?: ((i: number) => DotSt | null) | null;
  boxLabel?: number;
  circleLabels?: [string, string];
  fadeCircles?: number;
}> = ({ m, k, uid = 'v', a = 1, b = 1, pa = 0, pb = 0, lens = 0, union = 0, box = 0, slot = 0, slotFill = 0, slotLabel = 'neither', names = 0, nameSize = 56, dots, boxLabel, circleLabels = ['Dog', 'Cat'], fadeCircles = 1 }) => {
  const cA = m(DOG.c);
  const cB = m(CAT.c);
  const rA = DOG.r * k;
  const rB = CAT.r * k;
  const circ = (c: Pt, r: number, p: number, color: string, pl: number, key: string) =>
    p <= 0 ? null : (
      <g key={key} opacity={fadeCircles}>
        <circle cx={c[0]} cy={c[1]} r={r} fill={color} fillOpacity={0.12 * Math.min(1, p * 1.4)} />
        <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={5 + 6 * pl} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform={`rotate(-90 ${c[0]} ${c[1]})`} strokeLinecap="round" />
      </g>
    );
  const bx0 = m([-6.4, 4.4]);
  const bx1 = m([6.0, -4.7]);
  const sl = [m([0.4, -3.4]), m([5.9, -4.5])]; // neither slot: bottom-right inside the box
  const dst = (i: number): DotSt | null => (dots === undefined ? {} : dots === null ? null : dots(i));
  return (
    <>
      <defs>
        <clipPath id={`${uid}-ca`}><circle cx={cA[0]} cy={cA[1]} r={rA} /></clipPath>
        <mask id={`${uid}-noB`}>
          <rect x={-100} y={-100} width={3000} height={3000} fill="#fff" />
          <circle cx={cB[0]} cy={cB[1]} r={rB} fill="#000" />
        </mask>
        <mask id={`${uid}-noA`}>
          <rect x={-100} y={-100} width={3000} height={3000} fill="#fff" />
          <circle cx={cA[0]} cy={cA[1]} r={rA} fill="#000" />
        </mask>
      </defs>
      {box > 0 && (
        <g opacity={box}>
          <rect x={bx0[0]} y={bx0[1]} width={bx1[0] - bx0[0]} height={bx1[1] - bx0[1]} rx={22} fill="none" stroke={SLATE} strokeWidth={5} />
          <text x={bx0[0] + 18} y={bx1[1] - 32} fill={SLATE} fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(44, 0.6 * k)} dominantBaseline="central" opacity={boxLabel ?? 1}>everyone</text>
        </g>
      )}
      {slot > 0 && (
        <g opacity={slot}>
          <rect x={sl[0][0]} y={sl[0][1]} width={sl[1][0] - sl[0][0]} height={sl[1][1] - sl[0][1]} rx={16} fill={C.green} fillOpacity={0.3 * slotFill} stroke={slotFill > 0 ? C.green : SLATE} strokeWidth={5} strokeDasharray="14 10" />
          <text x={(sl[0][0] + sl[1][0]) / 2} y={(sl[0][1] + sl[1][1]) / 2} fill={slotFill > 0 ? C.green : SLATE} fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(44, 0.6 * k)} textAnchor="middle" dominantBaseline="central">{slotLabel}</text>
        </g>
      )}
      {union > 0 && (
        <g opacity={union} fill="none" stroke={GRN} strokeWidth={20} strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 10px rgba(12,194,129,0.65))' }}>
          <circle cx={cA[0]} cy={cA[1]} r={rA} mask={`url(#${uid}-noB)`} />
          <circle cx={cB[0]} cy={cB[1]} r={rB} mask={`url(#${uid}-noA)`} />
        </g>
      )}
      {circ(cA, rA, a, BLU, pa, 'a')}
      {circ(cB, rB, b, AMB, pb, 'b')}
      {lens > 0 && <circle cx={cB[0]} cy={cB[1]} r={rB} clipPath={`url(#${uid}-ca)`} fill={VIO} fillOpacity={0.3 * lens} />}
      {names > 0 && (
        <>
          <text x={m([-4.6, 3.9])[0]} y={m([-4.6, 3.9])[1]} fill={BLU} opacity={names * Math.min(1, a * 2)} fontFamily={NUNITO} fontWeight={900} fontSize={nameSize} textAnchor="middle" dominantBaseline="central">{circleLabels[0]}</text>
          <text x={m([4.4, 3.6])[0]} y={m([4.4, 3.6])[1]} fill={AMB} opacity={names * Math.min(1, b * 2)} fontFamily={NUNITO} fontWeight={900} fontSize={nameSize} textAnchor="middle" dominantBaseline="central">{circleLabels[1]}</text>
        </>
      )}
      {dots !== null &&
        DOTS_U.map((u, i) => {
          const st = dst(i);
          if (!st || (st.o ?? 1) <= 0) return null;
          const p = st.p ?? m(u);
          const s = st.s ?? 1;
          return (
            <g key={i} opacity={st.o ?? 1}>
              {(st.glow ?? 0) > 0 && <circle cx={p[0]} cy={p[1]} r={0.5 * k * s} fill={VIO} fillOpacity={0.35 * (st.glow ?? 0)} stroke={VIO} strokeWidth={4} strokeOpacity={st.glow} />}
              <circle cx={p[0]} cy={p[1]} r={(st.r ?? R_DOT) * k * s} fill={st.fill ?? NEUTRAL} stroke={st.stroke ?? SLATE} strokeWidth={2} />
              {(st.rings ?? []).map((rg, j) => rg.o > 0 && <circle key={j} cx={p[0]} cy={p[1]} r={rg.u * k * s} fill="none" stroke={rg.color} strokeWidth={4} opacity={rg.o} />)}
            </g>
          );
        })}
    </>
  );
};
