import { type Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AngleArc, F as _F, Ln, PT, Sh, arcD, sectorD } from './geo';
import { AMB, GRN, Lbl, RightMark, VIO } from './parts';

// Figure 6: three pipes (radius 2) held by a band. Maths coords, y up. A=(0,0), B=(8,0), C=(0,6). 46 px per unit.
export const BK = 46;
export const BA: Pt = [280, 625];
export const bm = (x: number, y: number): Pt => [BA[0] + x * BK, BA[1] - y * BK];
export const BR = 2 * BK;
export const PA = bm(0, 0);
export const PB = bm(8, 0);
export const PC = bm(0, 6);
export const ANG_B1 = 270;
export const ANG_B2 = 360 + Math.atan2(4.8 - 0, 3.6) * (180 / Math.PI) * 0 + 53.13010235; // 413.13
export const ANG_C1 = 53.13010235;
export const SLATE = '#3b4252';

// straight parts and their tangent points
export const T1: [Pt, Pt] = [bm(0, -2), bm(8, -2)];
export const T2: [Pt, Pt] = [bm(9.2, 1.6), bm(1.2, 7.6)];
export const T3: [Pt, Pt] = [bm(-2, 6), bm(-2, 0)];

export type BandP = {
  pipes?: number; band?: number; green?: number; arcPulse?: number; radB?: number; tri?: number; qm?: number;
  rad1?: number; rad2?: number; rad3?: number; rect1?: number; rect2?: number; rect3?: number; two?: number;
  sides?: number; arcQ?: number; quarterA?: number; triAng?: number; flashStraight?: number; sideTags?: number;
  wedges?: { show: number; move: [number, number, number] } | null; arcHide?: number; chipText?: number;
};

const poly = (ps: Pt[]) => `M ${ps.map((p) => p.join(' ')).join(' L ')} Z`;
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];

/** Draw progress of part i (of 6) for overall progress p. */
const part = (p: number, i: number) => Math.max(0, Math.min(1, p * 6 - i));

export const BandFig: React.FC<{ p: BandP }> = ({ p }) => {
  const { pipes = 1, band = 1, green = 0, arcPulse = 0, radB = 0, tri = 0, qm = 0, rad1 = 0, rad2 = 0, rad3 = 0, rect1 = 0, rect2 = 0, rect3 = 0, two = 0, sides = 0, arcQ = 0, quarterA = 0, triAng = 0, flashStraight = 0, sideTags = 0, wedges = null, arcHide = 0 } = p;
  const arcs: { c: Pt; a0: number; a1: number; i: number }[] = [
    { c: PB, a0: ANG_B1, a1: ANG_B2, i: 1 },
    { c: PC, a0: ANG_C1, a1: 180, i: 3 },
    { c: PA, a0: 180, a1: 270, i: 5 },
  ];
  const straights: { s: [Pt, Pt]; i: number }[] = [{ s: T1, i: 0 }, { s: T2, i: 2 }, { s: T3, i: 4 }];
  const rects: [Pt[], number][] = [
    [[PA, PB, T1[1], T1[0]], rect1],
    [[PB, PC, T2[1], T2[0]], rect2],
    [[PC, PA, T3[1], T3[0]], rect3],
  ];
  const radii: [Pt, Pt, number][] = [
    [PA, T1[0], rad1], [PB, T1[1], rad1],
    [PB, T2[0], rad2], [PC, T2[1], rad2],
    [PC, T3[0], rad3], [PA, T3[1], rad3],
  ];
  const rm = (t: Pt, centre: Pt, other: Pt, o: number) => <RightMark key={`${t}`} at={t} toward={centre} along={other} o={o} s={22} color={C.ink} />;
  const lab = (pt: Pt, text: string, o: number, color: string = C.ink, size = 50) => <Lbl p={pt} text={text} color={color} o={o} size={size} />;
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const bandO = 1 - arcHide;
  return (
    <>
      {[PA, PB, PC].map((c, i) => (
        <circle key={i} cx={c[0]} cy={c[1]} r={BR} fill="#e3e6ee" stroke="#b3b9c6" strokeWidth={4} opacity={pipes} />
      ))}
      {/* rectangles on each side */}
      {rects.map(([ps, o], i) => (o > 0 ? <path key={i} d={poly(ps)} fill={VIO} fillOpacity={0.18 * o} stroke={VIO} strokeWidth={3} strokeOpacity={0.6 * o} /> : null))}
      {/* band: straight parts slate, arcs slate -> green */}
      {straights.map(({ s, i }) => (
        <Ln key={`s${i}`} a={s[0]} b={s[1]} color={SLATE} w={10 + 6 * flashStraight} p={part(band, i)} />
      ))}
      {arcs.map(({ c, a0, a1, i }) => (
        <g key={`a${i}`} opacity={bandO}>
          <Sh d={arcD(c, BR, a0, a1)} stroke={SLATE} w={10} p={part(band, i)} />
          <Sh d={arcD(c, BR, a0, a1)} stroke={GRN} w={12 + 8 * arcPulse} o={green} />
        </g>
      ))}
      {quarterA > 0 && <Sh d={arcD(PA, BR, 180, 270)} stroke={GRN} w={18} o={quarterA} />}
      {/* radii */}
      {radii.map(([c, t, o], i) => (o > 0 ? <Ln key={i} a={c} b={t} color={VIO} w={7} p={o} /> : null))}
      {rm(T1[0], PA, T1[1], rad1)}
      {rm(T1[1], PB, T1[0], rad1)}
      {rm(T2[0], PB, T2[1], rad2)}
      {rm(T2[1], PC, T2[0], rad2)}
      {rm(T3[0], PC, T3[1], rad3)}
      {rm(T3[1], PA, T3[0], rad3)}
      {lab([PA[0] + 78, PA[1] + 20] as Pt, '2', two, VIO, 46)}
      {lab([PB[0] - 78, PB[1] + 20] as Pt, '2', two, VIO, 46)}
      {/* r = 2 on pipe B */}
      <Ln a={PB} b={PT(PB, BR, 35)} color={VIO} w={8} p={radB} />
      {lab([PB[0] + 175, PB[1] - 25] as Pt, 'r = 2', radB, VIO, 50)}
      {/* triangle of centres */}
      <g opacity={tri}>
        <path d={poly([PA, PB, PC])} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="14 10" />
        <RightMark at={PA} toward={PB} along={PC} s={26} color={C.ink} />
        {lab([PA[0] + 4 * BK, PA[1] - 42] as Pt, '8', 1, C.ink, 50)}
        {lab([PA[0] + 40, PA[1] - 3 * BK] as Pt, '6', 1, C.ink, 50)}
        {lab([PA[0] + 4 * BK + 30, PA[1] - 3 * BK - 38] as Pt, '10', 1, C.ink, 50)}
      </g>
      {qm > 0 && <Lbl p={[bm(5.2, 4.6)[0] + 50, bm(5.2, 4.6)[1] - 70] as Pt} text="?" size={80} color={C.ink} o={qm} pill />}
      {/* straight-part labels */}
      {lab([PA[0] + 4 * BK, T1[0][1] + 46] as Pt, '8', sides, C.ink, 50)}
      {lab([bm(5.2, 4.6)[0] + 80, bm(5.2, 4.6)[1] - 107] as Pt, '10', sides, C.ink, 50)}
      {lab([bm(-2, 3)[0] - 52, bm(-2, 3)[1]] as Pt, '6', sides, C.ink, 50)}
      {lab([PA[0] + 4 * BK, T1[0][1] + 46] as Pt, '= side', sideTags, C.ink, 44)}
      {lab([bm(5.2, 4.6)[0] + 100, bm(5.2, 4.6)[1] - 107] as Pt, '= side', sideTags, C.ink, 44)}
      {lab([bm(-2, 3)[0] - 72, bm(-2, 3)[1]] as Pt, '= side', sideTags, C.ink, 44)}
      {/* "?" at each pipe's arc angle */}
      {arcQ > 0 && [PB, PC, PA].map((c, i) => <Lbl key={i} p={PT(c, BR + 58, [341.6, 116.6, 225][i])} text="?" size={64} color={AMB} o={arcQ} />)}
      {/* triangle's three angles flash */}
      {triAng > 0 && (
        <>
          <AngleArc c={PA} R={46} a0={0} a1={90} o={triAng} w={9} />
          <AngleArc c={PB} R={46} a0={143.13} a1={180} o={triAng} w={9} />
          <AngleArc c={PC} R={46} a0={270} a1={323.13} o={triAng} w={9} />
        </>
      )}
      {wedges && [0, 1, 2].map((i) => <Wedge key={i} i={i} show={wedges.show} move={wedges.move[i]} />)}
    </>
  );
};

export const WEDGE_T: Pt = [1750, 340];
const WEDGES: { c: Pt; a0: number; a1: number }[] = [
  { c: PA, a0: 180, a1: 270 },
  { c: PB, a0: 270, a1: 270 + 143.13010235 },
  { c: PC, a0: 270 + 143.13010235, a1: 540 },
];
const WCOL = ['#bfeedb', '#a5e6cc', '#8fe0bf'];
const Wedge: React.FC<{ i: number; show: number; move: number }> = ({ i, show, move }) => {
  const w = WEDGES[i];
  const d = sub(WEDGE_T, w.c);
  return (
    <g opacity={show} transform={`translate(${d[0] * move} ${d[1] * move})`}>
      <path d={sectorD(w.c, BR, w.a0, w.a1)} fill={WCOL[i]} fillOpacity={0.9} stroke={VIO} strokeWidth={4} strokeLinejoin="round" />
      <Sh d={arcD(w.c, BR, w.a0, w.a1)} stroke={GRN} w={10} />
    </g>
  );
};
void _F;
