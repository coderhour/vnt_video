import { type Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, BLU, GRN, Lbl, MAG, SLATE, Seg, VIO, kOf, type Map } from './parts';

export const rad = (a: number) => (a * Math.PI) / 180;
/** Pixel point at maths angle a (degrees, counter-clockwise on screen) from pixel centre c. */
export const PT = (c: Pt, R: number, a: number): Pt => [c[0] + R * Math.cos(rad(a)), c[1] - R * Math.sin(rad(a))];
const n = (v: number) => v.toFixed(2);
const pp = (p: Pt) => `${n(p[0])} ${n(p[1])}`;
/** Open arc a0 → a1 (counter-clockwise when a1 > a0). */
export const arcD = (c: Pt, R: number, a0: number, a1: number) => `M ${pp(PT(c, R, a0))} A ${n(R)} ${n(R)} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 >= a0 ? 0 : 1} ${pp(PT(c, R, a1))}`;
/** Pie slice (sector). */
export const sectorD = (c: Pt, R: number, a0: number, a1: number) => `M ${pp(c)} L ${arcD(c, R, a0, a1).slice(2)} Z`;
/** Circular segment: the arc closed by its chord. */
export const segD = (c: Pt, R: number, a0: number, a1: number) => `${arcD(c, R, a0, a1)} Z`;
const add = (p: Pt, q: Pt, t = 1): Pt => [p[0] + q[0] * t, p[1] + q[1] * t];
export const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

/** Generic path: fill and/or stroke, optional draw-on progress `p`, dash. */
export const Sh: React.FC<{ d: string; fill?: string; fo?: number; stroke?: string; w?: number; o?: number; p?: number; dash?: string; join?: 'round' | 'miter'; tf?: string }> = ({ d, fill, fo = 0.2, stroke, w = 7, o = 1, p, dash, join = 'round', tf }) =>
  o <= 0 || (p !== undefined && p <= 0) ? null : (
    <g opacity={o} transform={tf}>
      {fill && <path d={d} fill={fill} fillOpacity={fo} />}
      {stroke && <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin={join} pathLength={1} strokeDasharray={p !== undefined ? 1 : dash} strokeDashoffset={p !== undefined ? 1 - p : undefined} />}
    </g>
  );

export const Circ: React.FC<{ c: Pt; R: number; stroke?: string; w?: number; o?: number; p?: number; dash?: string; fill?: string; fo?: number }> = ({ c, R, stroke = C.ink, w = 6, o = 1, p = 1, dash, fill, fo = 0.1 }) =>
  o <= 0 || p <= 0 ? null : (
    <g opacity={o}>
      {fill && <circle cx={c[0]} cy={c[1]} r={R} fill={fill} fillOpacity={fo * Math.min(1, p * 1.5)} />}
      <circle cx={c[0]} cy={c[1]} r={R} fill="none" stroke={stroke} strokeWidth={w} pathLength={1} strokeDasharray={dash ?? 1} strokeDashoffset={dash ? 0 : 1 - p} transform={`rotate(-90 ${c[0]} ${c[1]})`} />
    </g>
  );

/** Angle arc at pixel centre c between maths angles a0 and a1, with a label at its middle. */
export const AngleArc: React.FC<{ c: Pt; R: number; a0: number; a1: number; color?: string; o?: number; w?: number; text?: string; lr?: number; size?: number }> = ({ c, R, a0, a1, color = AMB, o = 1, w = 9, text, lr, size = 52 }) =>
  o <= 0 ? null : (
    <>
      <Sh d={arcD(c, R, a0, a1)} stroke={color} w={w} o={o} />
      {text && <Lbl p={PT(c, lr ?? R + size * 0.9, (a0 + a1) / 2)} text={text} color={color} o={o} size={size} />}
    </>
  );

// =====================================================================================
// Figure 1: quarter circle in a square (maths coords, y up; O at the bottom-left corner)
// =====================================================================================
export const Quarter: React.FC<{
  m: Map;
  sq?: number; // square outline progress
  arc?: number; // arc progress
  arcColor?: string;
  chord?: number;
  slice?: number; // magenta tint
  sliceScale?: number;
  corner?: number; // slate tint
  quarter?: number; // green tint of the quarter disk
  tri?: number; // blue tint of OPQ
  glow?: number; // square outline glow
  lift?: number; // quarter disk fades away
  sqFill?: number;
  children?: React.ReactNode;
}> = ({ m, sq = 1, arc = 1, arcColor = C.ink, chord = 1, slice = 0, sliceScale = 1, corner = 0, quarter = 0, tri = 0, glow = 0, lift = 0, sqFill = 1, children }) => {
  const O = m([0, 0]);
  const P = m([2, 0]);
  const Q = m([0, 2]);
  const R = 2 * kOf(m);
  const sqd = `M ${pp(m([0, 0]))} L ${pp(m([2, 0]))} L ${pp(m([2, 2]))} L ${pp(m([0, 2]))} Z`;
  const cornerD = `M ${pp(P)} L ${pp(m([2, 2]))} L ${pp(Q)} A ${n(R)} ${n(R)} 0 0 1 ${pp(P)} Z`;
  const cen = m([1.25, 1.25]);
  return (
    <>
      <Sh d={sqd} fill={C.card} fo={sqFill} />
      <Sh d={sqd} stroke={C.ink} w={7} p={sq} />
      <Sh d={cornerD} fill={SLATE} fo={0.3 * corner} />
      <Sh d={sectorD(O, R, 0, 90)} fill={GRN} fo={0.3 * quarter * (1 - lift)} />
      <Sh d={`M ${pp(O)} L ${pp(P)} L ${pp(Q)} Z`} fill={BLU} fo={0.2 * tri} />
      <Sh d={segD(O, R, 0, 90)} fill={MAG} fo={0.32 * slice} tf={`translate(${cen[0]} ${cen[1]}) scale(${sliceScale}) translate(${-cen[0]} ${-cen[1]})`} />
      <Sh d={arcD(O, R, 0, 90)} stroke={arcColor} w={8} p={arc} />
      <Sh d={`M ${pp(P)} L ${pp(Q)}`} stroke={C.ink} w={6} p={chord} />
      <Sh d={sqd} stroke={GRN} w={14} o={glow} />
      {children}
    </>
  );
};

// =====================================================================================
// Figure 2 / 4 / 5: a sector of a circle
// =====================================================================================
export const Wedge: React.FC<{
  m: Map;
  c?: Pt; // centre in maths coords
  r: number;
  a0: number;
  a1: number;
  disc?: number; // faint circle opacity
  solid?: boolean; // circle drawn solid
  sec?: number; // sector tint
  secColor?: string;
  arc?: number; // arc stroke opacity
  arcW?: number;
  radii?: number; // both radii (violet)
  tri?: number; // triangle tint
  triLine?: number; // triangle outline (blue) incl. the chord
  chord?: number; // chord line draw progress
  seg?: number; // segment tint
  children?: React.ReactNode;
}> = ({ m, c = [0, 0], r, a0, a1, disc = 1, solid = false, sec = 0, secColor = GRN, arc = 1, arcW = 14, radii = 1, tri = 0, triLine = 0, chord = 0, seg = 0, children }) => {
  const k = kOf(m);
  const O = m(c);
  const R = r * k;
  const A = PT(O, R, a0);
  const B = PT(O, R, a1);
  return (
    <>
      <Circ c={O} R={R} stroke={solid ? C.ink : C.line} w={solid ? 6 : 5} dash={solid ? undefined : '14 12'} o={disc} />
      <Sh d={sectorD(O, R, a0, a1)} fill={secColor} fo={0.26 * sec} />
      <Sh d={`M ${pp(O)} L ${pp(A)} L ${pp(B)} Z`} fill={BLU} fo={0.2 * tri} />
      <Sh d={segD(O, R, a0, a1)} fill={MAG} fo={0.3 * seg} />
      <Sh d={`M ${pp(O)} L ${pp(A)} L ${pp(B)} Z`} stroke={BLU} w={6} o={triLine} />
      <Sh d={`M ${pp(A)} L ${pp(B)}`} stroke={chord >= 1 ? BLU : C.ink} w={6} p={chord} dash="12 9" />
      <Sh d={arcD(O, R, a0, a1)} stroke={GRN} w={arcW} o={arc} />
      <Seg a={O} b={A} color={VIO} w={9} o={radii} />
      <Seg a={O} b={B} color={VIO} w={9} o={radii} />
      {children}
    </>
  );
};

// =====================================================================================
// Figure 3: the pizza (6 slices)
// =====================================================================================
export const Pizza: React.FC<{
  c: Pt;
  R: number;
  base?: number; // circle + fill
  cuts?: number; // 0..6 cuts drawn (fractional)
  spin?: number; // angle (deg) of the spinning copy, -1 = hidden
  flash?: number; // all six outlines
  s1?: number; // S1 green tint
  s1arc?: number; // S1 crust glow
  cutsO?: number; // opacity of the six cuts
  children?: React.ReactNode;
}> = ({ c, R, base = 1, cuts = 6, spin = -1, flash = 0, s1 = 0, s1arc = 0, cutsO = 1, children }) => (
  <>
    <circle cx={c[0]} cy={c[1]} r={R} fill="#fff1cf" opacity={base} />
    <Circ c={c} R={R} stroke={GRN} w={14} o={base} />
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const p = Math.max(0, Math.min(1, cuts - i));
      const e = PT(c, R * p, i * 60);
      return p > 0 ? <Seg key={i} a={c} b={e} color={VIO} w={8} o={cutsO} /> : null;
    })}
    <Sh d={sectorD(c, R, 0, 60)} fill={GRN} fo={0.3 * s1} />
    <Sh d={arcD(c, R, 0, 60)} stroke={GRN} w={24} o={s1arc} />
    {flash > 0 && [0, 1, 2, 3, 4, 5].map((i) => <Sh key={i} d={sectorD(c, R, i * 60, i * 60 + 60)} stroke={GRN} w={8} o={flash} />)}
    {spin >= 0 && <Sh d={sectorD(c, R, 0, 60)} fill={AMB} fo={0.45} stroke={AMB} w={7} tf={`rotate(${-spin} ${c[0]} ${c[1]})`} />}
    {children}
  </>
);

// =====================================================================================
// Figure 5: Example 1, the long arc (r = 12, chord 12, central angle 60)
// =====================================================================================
export const LongArc: React.FC<{
  m: Map; // centre O at maths (0,0)
  chord?: number;
  radii?: number;
  ang?: number; // 60 deg amber arc
  major?: number; // green major arc progress
  minorColor?: string;
  tri?: number;
  glow?: number; // major sector tint
  minor?: number; // minor arc stroke opacity
  children?: React.ReactNode;
}> = ({ m, chord = 1, radii = 1, ang = 1, major = 0, minorColor = C.line, tri = 0, glow = 0, minor = 1, children }) => {
  const k = kOf(m);
  const O = m([0, 0]);
  const R = 12 * k;
  return (
    <>
      <Circ c={O} R={R} stroke={C.line} w={5} dash="12 10" o={0.9} />
      <Sh d={sectorD(O, R, 60, -240)} fill={GRN} fo={0.22 * glow} />
      <Sh d={`M ${pp(O)} L ${pp(PT(O, R, 60))} L ${pp(PT(O, R, 120))} Z`} fill={BLU} fo={0.2 * tri} />
      <Sh d={arcD(O, R, 60, 120)} stroke={minorColor} w={minorColor === C.line ? 8 : 14} o={minor} />
      <Sh d={arcD(O, R, 60, -240)} stroke={GRN} w={14 + 6 * glow} p={major} />
      <Sh d={`M ${pp(PT(O, R, 60))} L ${pp(PT(O, R, 120))}`} stroke={C.ink} w={7} p={chord} />
      <Seg a={O} b={PT(O, R, 60)} color={VIO} w={9} o={radii} />
      <Seg a={O} b={PT(O, R, 120)} color={VIO} w={9} o={radii} />
      <AngleArc c={O} R={64} a0={60} a1={120} o={ang} text="60°" lr={118} size={48} />
      {children}
    </>
  );
};

// =====================================================================================
// Figure 6: Example 2, two circles of radius 2 with AB = 2√2
// =====================================================================================
export const S2 = Math.SQRT2;
export const Two: React.FC<{
  m: Map; // A at maths (0,0)
  draw?: number;
  radii?: number; // vertical radii on each centre + "2"
  ab?: number; // dashed AB
  cres?: number; // crescent tint
  cresColor?: string;
  lens?: number; // lens outline
  xy?: number; // points X, Y
  axb?: number; // triangle A X B tint
  sqr?: number; // quadrilateral AXBY
  chordXY?: number;
  halves?: number; // two magenta halves
  glow?: number;
  children?: React.ReactNode;
}> = ({ m, draw = 1, radii = 0, ab = 0, cres = 0, cresColor = '#cfd3dd', lens = 0, xy = 0, axb = 0, sqr = 0, chordXY = 0, halves = 0, glow = 0, children }) => {
  const k = kOf(m);
  const A = m([0, 0]);
  const B = m([2 * S2, 0]);
  const X = m([S2, S2]);
  const Y = m([S2, -S2]);
  const R = 2 * k;
  const crescent = `M ${pp(X)} A ${n(R)} ${n(R)} 0 1 0 ${pp(Y)} A ${n(R)} ${n(R)} 0 0 1 ${pp(X)} Z`;
  const lensD = `M ${pp(Y)} A ${n(R)} ${n(R)} 0 0 0 ${pp(X)} A ${n(R)} ${n(R)} 0 0 0 ${pp(Y)} Z`;
  const rightHalf = `M ${pp(Y)} A ${n(R)} ${n(R)} 0 0 0 ${pp(X)} Z`;
  const leftHalf = `M ${pp(X)} A ${n(R)} ${n(R)} 0 0 0 ${pp(Y)} Z`;
  return (
    <>
      <Sh d={crescent} fill={cresColor} fo={0.9 * cres} stroke={GRN} w={glow * 8} o={1} />
      <Circ c={A} R={R} stroke={VIO} w={6} p={draw} fill={VIO} fo={0.06} />
      <Circ c={B} R={R} stroke={AMB} w={6} p={draw} fill={AMB} fo={0.06} />
      <Sh d={`M ${pp(A)} L ${pp(X)} L ${pp(B)} Z`} fill={BLU} fo={0.2 * axb} />
      <Sh d={lensD} stroke={C.ink} w={7} o={lens} />
      <Sh d={rightHalf} fill={MAG} fo={0.32 * halves} stroke={MAG} w={5} o={halves} />
      <Sh d={leftHalf} fill={MAG} fo={0.32 * halves} stroke={MAG} w={5} o={halves} />
      <Sh d={`M ${pp(A)} L ${pp(X)} L ${pp(B)} L ${pp(Y)} Z`} stroke={C.ink} w={7} o={sqr} />
      <Seg a={A} b={B} color={C.ink} w={6} o={ab} dash="12 9" />
      <Seg a={A} b={m([0, 2])} color={VIO} w={8} o={radii} />
      <Seg a={B} b={m([2 * S2, 2])} color={VIO} w={8} o={radii} />
      <Seg a={X} b={Y} color={C.ink} w={6} o={chordXY} dash="12 9" />
      {[A, B].map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={9} fill={C.ink} opacity={Math.max(draw > 0.5 ? 1 : 0, 0)} />)}
      {[X, Y].map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={9} fill={C.ink} opacity={xy} />)}
      <Lbl p={m([-0.3, -0.35])} text="A" o={draw > 0.5 ? 1 : 0} />
      <Lbl p={m([2 * S2 + 0.3, -0.35])} text="B" o={draw > 0.5 ? 1 : 0} />
      <Lbl p={m([S2 + 0.05, S2 + 0.38])} text="X" o={xy} />
      <Lbl p={m([S2 + 0.05, -S2 - 0.38])} text="Y" o={xy} />
      {children}
    </>
  );
};

// =====================================================================================
// Figure 7: Example 3, three semicircles in an equilateral triangle of side 4
// =====================================================================================
export const S3 = Math.sqrt(3);
export const TB: Pt = [0, 0];
export const TC: Pt = [4, 0];
export const TA: Pt = [2, 2 * S3];
export const MBC: Pt = [2, 0];
export const MCA: Pt = [3, S3];
export const MAB: Pt = [1, S3];

/** Half circle on diameter pq, bulging toward `toward` (maths coords in, pixels out via m). */
const semiD = (m: Map, p: Pt, q: Pt, toward: Pt) => {
  const c = mid(p, q);
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2;
  let nx = -(q[1] - p[1]) / (2 * d);
  let ny = (q[0] - p[0]) / (2 * d);
  if ((toward[0] - c[0]) * nx + (toward[1] - c[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  const md: Pt = [c[0] + nx * d, c[1] + ny * d];
  const cross = (md[0] - p[0]) * (q[1] - md[1]) - (md[1] - p[1]) * (q[0] - md[0]);
  const R = d * kOf(m);
  return `M ${pp(m(p))} A ${n(R)} ${n(R)} 0 0 ${cross > 0 ? 0 : 1} ${pp(m(q))}`;
};
const SEMIS: [Pt, Pt, Pt][] = [
  [TC, TB, TA], // on BC, bulging toward A
  [TA, TC, TB], // on CA, toward B
  [TB, TA, TC], // on AB, toward C
];
export const SEMICOL = [VIO, AMB, BLU];

/** Region arcs (three 60-degree arcs between the midpoints). */
const regionD = (m: Map) => {
  const R = 2 * kOf(m);
  return `M ${pp(m(MAB))} A ${n(R)} ${n(R)} 0 0 1 ${pp(m(MCA))} A ${n(R)} ${n(R)} 0 0 1 ${pp(m(MBC))} A ${n(R)} ${n(R)} 0 0 1 ${pp(m(MAB))} Z`;
};
const capD = (m: Map, i: number) => {
  const R = 2 * kOf(m);
  const [p, q] = [[MAB, MCA], [MCA, MBC], [MBC, MAB]][i];
  return `M ${pp(m(p))} A ${n(R)} ${n(R)} 0 0 1 ${pp(m(q))} Z`;
};

export const Semis: React.FC<{
  m: Map; // B at maths (0,0)
  semi?: [number, number, number]; // draw progress of each semicircle
  semiFade?: [number, number, number]; // 0..1: outside part fades
  lab?: number; // A B C labels
  side4?: number;
  region?: number; // pale grey tint of the region
  regionLine?: number; // region boundary arcs
  mid3?: number; // three midpoints dots
  midTri?: number; // blue tint of middle triangle
  caps?: number; // magenta caps
  glowSemi?: number; // BC semicircle glow
  pop?: number;
  children?: React.ReactNode;
}> = ({ m, semi = [1, 1, 1], semiFade = [0, 0, 0], lab = 1, side4 = 0, region = 0, regionLine = 0, mid3 = 0, midTri = 0, caps = 0, glowSemi = 0, pop = 0, children }) => {
  const tri = `M ${pp(m(TB))} L ${pp(m(TC))} L ${pp(m(TA))} Z`;
  const cen = m([2, 1.2]);
  return (
    <>
      <Sh d={tri} fill={C.card} fo={1} stroke={C.ink} w={7} />
      <g transform={`translate(${cen[0]} ${cen[1]}) scale(${1 + 0.1 * pop}) translate(${-cen[0]} ${-cen[1]})`}>
        <Sh d={regionD(m)} fill="#b9bfce" fo={0.5 * region} />
        <Sh d={`M ${pp(m(MAB))} L ${pp(m(MCA))} L ${pp(m(MBC))} Z`} fill={BLU} fo={0.2 * midTri} />
        {[0, 1, 2].map((i) => <Sh key={i} d={capD(m, i)} fill={MAG} fo={0.3 * caps} />)}
      </g>
      {SEMIS.map(([p, q, t], i) => (
        <Sh key={i} d={semiD(m, p, q, t)} stroke={SEMICOL[i]} w={i === 0 && glowSemi > 0 ? 12 : 7} p={semi[i]} o={1 - 0.88 * semiFade[i]} />
      ))}
      <Sh d={regionD(m)} stroke={GRN} w={10} o={regionLine} />
      {[MBC, MCA, MAB].map((q, i) => <circle key={i} cx={m(q)[0]} cy={m(q)[1]} r={11} fill={C.ink} opacity={mid3} />)}
      <Lbl p={m([2, 2 * S3 + 0.42])} text="A" o={lab} />
      <Lbl p={m([-0.42, -0.38])} text="B" o={lab} />
      <Lbl p={m([4.42, -0.38])} text="C" o={lab} />
      <Lbl p={m([0.55, 2.3])} text="4" o={side4} size={52} />
      <Lbl p={m([3.45, 2.3])} text="4" o={side4} size={52} />
      <Lbl p={m([2, -0.45])} text="4" o={side4} size={52} />
      {children}
    </>
  );
};

/** The three 60-degree sectors (centre = a midpoint, radius 2) for the "count it once" trap. */
export const ThreeSectors: React.FC<{ m: Map; o?: number }> = ({ m, o = 1 }) => {
  const R = 2 * kOf(m);
  // sector at M_BC between M_AB (120 deg) and M_CA (60 deg); at M_CA between M_BC (240) and M_AB (180); at M_AB between M_CA (0) and M_BC (-60)
  const specs: [Pt, number, number][] = [[MBC, 60, 120], [MCA, 180, 240], [MAB, -60, 0]];
  return (
    <g opacity={o}>
      {specs.map(([c, a0, a1], i) => <Sh key={i} d={sectorD(m(c), R, a0, a1)} fill={GRN} fo={0.22} stroke={GRN} w={4} />)}
    </g>
  );
};

export { add };
