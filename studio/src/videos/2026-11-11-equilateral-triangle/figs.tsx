import { Poly, type Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, Arc, Dot, GRN, Lbl, Pg, RightMark, Seg, Ticks, TexAt, VIO, away, kOf, R3, type Map } from './parts';

export const BLUE = '#3c83f6';
export const add = (p: Pt, q: Pt, t = 1): Pt => [p[0] + q[0] * t, p[1] + q[1] * t];
export const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
export const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const polar = (c: Pt, r: number, deg: number): Pt => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] - r * Math.sin((deg * Math.PI) / 180)];
export { polar };

// =====================================================================================
// Figure T: the main equilateral triangle, side 6 (maths coords, y up)
// =====================================================================================
export const TB: Pt = [0, 0];
export const TC: Pt = [6, 0];
export const TA: Pt = [3, 3 * R3];
export const TM: Pt = [3, 0];

export const FigT: React.FC<{
  m: Map;
  draw?: number;
  fillA?: number; // whole triangle green
  tintL?: number; // left half violet-soft (own outline)
  tintR?: number; // right half grey (own outline)
  ticks?: number; // one tick per side
  sides?: [number, number, number]; // label opacity: bottom, left, right
  sTex?: string; // what the side labels say
  arcs?: number; // blue 60° arcs at the three corners
  arcLab?: number; // their "60°" labels
  hp?: number; // height drawn 0..1
  hGlow?: number;
  hTex?: string;
  hLab?: number;
  rm?: number; // right-angle mark at M
  arc30?: number; // blue 30° arc at A
  arc60B?: number; // pulse of the arc at B
  arcBo?: number; // arc (and label) at B only
  arcBLab?: number;
  half?: number; // labels on BM and MC
  halfTex?: [string, string];
  abGlow?: number;
  midTick?: number;
  size?: number;
  children?: React.ReactNode;
}> = ({ m, draw = 1, fillA = 0, tintL = 0, tintR = 0, ticks = 0, sides = [0, 0, 0], sTex = 's', arcs = 0, arcLab = 0, hp = 0, hGlow = 0, hTex = 'h', hLab = 0, rm = 0, arc30 = 0, arc60B = 0, arcBo = 0, arcBLab = 0, half = 0, halfTex = ['\\dfrac s2', '\\dfrac s2'], abGlow = 0, midTick = 0, size = 60, children }) => {
  const k = kOf(m);
  const Bp = m(TB);
  const Cp = m(TC);
  const Ap = m(TA);
  const Mp = m(TM);
  const cen = m([3, R3]);
  const hEnd = lerp(Ap, Mp, hp);
  const sCol = VIO;
  const isNum = /^\d/.test(sTex);
  void isNum;
  return (
    <>
      <Pg p={[TB, TC, TA]} m={m} fill={C.primary} fo={0.22 * fillA} stroke="none" />
      {tintL > 0 && <Pg p={[TB, TM, TA]} m={m} fill={VIO} fo={0.2 * tintL} stroke={C.ink} w={4} o={tintL} />}
      {tintR > 0 && <Pg p={[TM, TC, TA]} m={m} fill="#9aa0ad" fo={0.2 * tintR} stroke={C.ink} w={4} o={tintR} />}
      <Poly pts={[Bp, Cp, Ap]} color={C.ink} width={7} progress={draw} />
      <Ticks p={Bp} q={Cp} n={1} color={C.ink} o={ticks} />
      <Ticks p={Bp} q={Ap} n={1} color={C.ink} o={ticks} />
      <Ticks p={Cp} q={Ap} n={1} color={C.ink} o={ticks} />
      {abGlow > 0 && <Seg a={Bp} b={Ap} color={VIO} w={16} o={abGlow} />}
      {/* arcs at the corners */}
      <Arc c={Bp} r={k * 0.75} a0={0} a1={60} color={BLUE} o={Math.max(arcs, arcBo)} w={9 + 5 * arc60B} />
      <Arc c={Cp} r={k * 0.75} a0={120} a1={180} color={BLUE} o={arcs} />
      <Arc c={Ap} r={k * 0.75} a0={240} a1={300} color={BLUE} o={arcs * (1 - arc30)} />
      <Arc c={Ap} r={k * 0.95} a0={240} a1={270} color={BLUE} o={arc30} w={10} />
      <Lbl p={polar(Bp, k * 1.45, 30)} text="60°" color={BLUE} o={Math.max(arcLab, arcBLab)} size={48} />
      <Lbl p={polar(Cp, k * 1.45, 150)} text="60°" color={BLUE} o={arcLab} size={48} />
      <Lbl p={polar(Ap, k * 1.45, 270)} text="60°" color={BLUE} o={arcLab * (1 - hp)} size={48} />
      {/* height */}
      {hp > 0 && <Seg a={Ap} b={hEnd} color={AMB} w={8 + 6 * hGlow} dash="16 12" />}
      <RightMark at={Mp} toward={Ap} along={Cp} o={rm} s={k * 0.28} />
      {midTick > 0 && <circle cx={Mp[0]} cy={Mp[1]} r={9 + 5 * midTick} fill={AMB} opacity={midTick} />}
      {/* labels */}
      <Lbl p={away(Bp, Cp, cen, 56)} text={sTex} color={sCol} o={sides[0]} size={size} />
      <Lbl p={away(Bp, Ap, cen, 52)} text={sTex} color={sCol} o={sides[1]} size={size} />
      <Lbl p={away(Cp, Ap, cen, 52)} text={sTex} color={sCol} o={sides[2]} size={size} />
      {hLab > 0 && <TexAt p={[Mp[0] + 64, (Mp[1] + Ap[1]) / 2 + k * 0.2]} tex={hTex} size={size} color={AMB} o={hLab} />}
      {half > 0 && (
        <>
          <TexAt p={[(Bp[0] + Mp[0]) / 2, Bp[1] + 62]} tex={halfTex[0]} size={/^\d/.test(halfTex[0]) ? 60 : 52} color={VIO} o={half} />
          <TexAt p={[(Mp[0] + Cp[0]) / 2, Bp[1] + 62]} tex={halfTex[1]} size={52} color={VIO} o={half} />
        </>
      )}
      {children}
    </>
  );
};

/** The 30-60-90 reference card (top right in proof1). */
export const Card3060: React.FC<{ x: number; y: number; o: number; glow2?: number; glow1?: number; glow3?: number }> = ({ x, y, o, glow2 = 0, glow1 = 0, glow3 = 0 }) => {
  if (o <= 0) return null;
  const bl: Pt = [x - 55, y + 95];
  const br: Pt = [x + 55, y + 95];
  const tp: Pt = [x + 55, y - 95];
  return (
    <g opacity={o}>
      <rect x={x - 135} y={y - 175} width={310} height={355} rx={28} fill={C.card} stroke={C.line} strokeWidth={3} />
      <text x={x + 20} y={y - 140} textAnchor="middle" fontSize={32} fontWeight={800} fill={C.muted}>30-60-90 card</text>
      <Pg p={[bl, br, tp]} m={(p) => p} fill={C.ink} fo={0.06} stroke={C.ink} w={5} />
      <Seg a={bl} b={br} color={VIO} w={8 + 6 * glow1} />
      <Seg a={br} b={tp} color={AMB} w={8 + 6 * glow3} />
      <Seg a={bl} b={tp} color={VIO} w={8 + 6 * glow2} />
      <RightMark at={br} toward={tp} along={bl} s={20} />
      <TexAt p={[x, y + 140]} tex="1" size={52} color={VIO} />
      <TexAt p={[x + 104, y]} tex="\sqrt3" size={52} color={AMB} />
      <TexAt p={[x - 42, y - 20]} tex="2" size={52} color={VIO} />
    </g>
  );
};

// =====================================================================================
// Figure H: regular hexagon, side 4 (centre O, flat top and bottom)
// =====================================================================================
export const HV: Pt[] = Array.from({ length: 6 }, (_, k): Pt => [4 * Math.cos((k * Math.PI) / 3), 4 * Math.sin((k * Math.PI) / 3)]);
export const HO: Pt = [0, 0];

export const FigH: React.FC<{
  m: Map;
  draw?: number;
  sideTick?: number;
  bottom4?: number;
  cornerMarks?: number;
  spokes?: number[]; // 6 progress values
  spokeTicks?: number;
  centerArcs?: number;
  tint?: number[]; // 6 triangle fills (green), index k = triangle O V_k V_{k+1}
  hi?: number; // highlight triangle 0 (violet)
  baseArcs?: number;
  tri60?: number; // 60° labels in triangle 0
  triLab?: number[]; // 4√3 labels per triangle
  q?: number;
  fs?: number;
  children?: React.ReactNode;
}> = ({ m, draw = 1, sideTick = 0, bottom4 = 0, cornerMarks = 0, spokes = [0, 0, 0, 0, 0, 0], spokeTicks = 0, centerArcs = 0, tint = [0, 0, 0, 0, 0, 0], hi = 0, baseArcs = 0, tri60 = 0, triLab = [0, 0, 0, 0, 0, 0], q = 0, fs = 48, children }) => {
  const k = kOf(m);
  const Vp = HV.map(m);
  const O = m(HO);
  return (
    <>
      {tint.map((t, i) => t > 0 && <Pg key={i} p={[HO, HV[i], HV[(i + 1) % 6]]} m={m} fill={C.primary} fo={0.24 * t} stroke={C.ink} w={4} o={t} />)}
      {hi > 0 && <Pg p={[HO, HV[0], HV[1]]} m={m} fill={VIO} fo={0.22 * hi} stroke={VIO} w={8} o={hi} />}
      <Poly pts={Vp} color={C.ink} width={7} progress={draw} />
      {Vp.map((p, i) => <Ticks key={`t${i}`} p={p} q={Vp[(i + 1) % 6]} n={1} color={C.ink} o={sideTick} />)}
      {Vp.map((p, i) => <Seg key={`s${i}`} a={O} b={lerp(O, p, spokes[i])} color={C.ink} w={6} o={spokes[i] > 0 ? 1 : 0} />)}
      {Vp.map((p, i) => <Ticks key={`st${i}`} p={O} q={p} n={2} color={C.ink} o={spokeTicks} />)}
      {HV.map((_, i) => <Arc key={`c${i}`} c={Vp[i]} r={k * 0.5} a0={60 * i + 120} a1={60 * i + 240} color={BLUE} o={cornerMarks} w={7} />)}
      {HV.map((_, i) => <Arc key={`o${i}`} c={O} r={k * 0.62} a0={60 * i + 3} a1={60 * i + 57} color={BLUE} o={centerArcs} w={9} />)}
      {baseArcs > 0 && (
        <>
          <Arc c={Vp[0]} r={k * 0.62} a0={120} a1={180} color={BLUE} o={baseArcs} w={9} />
          <Arc c={Vp[1]} r={k * 0.62} a0={240} a1={300} color={BLUE} o={baseArcs} w={9} />
        </>
      )}
      {tri60 > 0 && (
        <>
          <Lbl p={polar(O, k * 1.5, 30)} text="60°" color={BLUE} o={tri60} size={fs} />
          <Lbl p={polar(Vp[0], k * 1.55, 150)} text="60°" color={BLUE} o={tri60} size={fs} />
          <Lbl p={polar(Vp[1], k * 1.55, 270)} text="60°" color={BLUE} o={tri60} size={fs} />
        </>
      )}
      {triLab.map((t, i) => t > 0 && <TexAt key={`l${i}`} p={m([(HV[i][0] + HV[(i + 1) % 6][0]) / 3, (HV[i][1] + HV[(i + 1) % 6][1]) / 3])} tex="4\sqrt3" size={fs} color={C.ink} o={t} />)}
      <Lbl p={m([0, -3.46 - 0.62])} text="4" color={VIO} o={bottom4} size={60} />
      {q > 0 && (
        <>
          <Lbl p={m([0, 0.55])} text="?" color={C.red} o={q} size={150} />
          <Lbl p={m([0, -0.95])} text="Area?" color={C.ink} o={q} size={60} />
        </>
      )}
      {children}
    </>
  );
};

// =====================================================================================
// Figure Q: square side 4 with four equilateral triangles inside
// =====================================================================================
const T3 = 2 * R3;
export const QSQ: Pt[] = [[0, 0], [4, 0], [4, 4], [0, 4]];
export const QTRI: Pt[][] = [
  [[0, 0], [4, 0], [2, T3]], // bottom
  [[4, 0], [4, 4], [4 - T3, 2]], // right
  [[0, 4], [4, 4], [2, 4 - T3]], // top
  [[0, 0], [0, 4], [T3, 2]], // left
];
export const QTB: Pt = [2, T3]; // bottom tip = the small square's TOP corner
export const QTT: Pt = [2, 4 - T3]; // top tip = BOTTOM corner
export const QTR: Pt = [T3, 2]; // left triangle's tip = RIGHT corner
export const QTL: Pt = [4 - T3, 2]; // right triangle's tip = LEFT corner
export const QDIA: Pt[] = [QTB, QTR, QTT, QTL];
export const QBOX: Pt[] = [[4 - T3, 4 - T3], [T3, 4 - T3], [T3, T3], [4 - T3, T3]];

export const FigQ: React.FC<{
  m: Map;
  tri?: number[]; // bottom, right, top, left
  hiTri?: number[]; // stronger tint
  sq?: number; // small square green
  q?: number; // "?"
  four?: number;
  children?: React.ReactNode;
}> = ({ m, tri = [1, 1, 1, 1], hiTri = [0, 0, 0, 0], sq = 0, q = 0, four = 1, children }) => (
  <>
    <Pg p={QSQ} m={m} fill={C.card} fo={1} stroke={C.ink} w={7} />
    {QTRI.map((t, i) => tri[i] > 0 && <Pg key={i} p={t} m={m} fill={VIO} fo={0.07 + 0.2 * hiTri[i]} stroke={hiTri[i] > 0 ? VIO : '#8a91a0'} w={hiTri[i] > 0 ? 7 : 4} o={tri[i]} />)}
    <Pg p={QDIA} m={m} fill={C.primary} fo={0.32 * sq} stroke={C.primary} w={6} o={sq} />
    <Pg p={QSQ} m={m} stroke={C.ink} w={7} />
    <Lbl p={m([2, -0.5])} text="4" color={VIO} o={four} size={60} />
    {q > 0 && <Lbl p={m([2, 2])} text="?" color={C.red} o={q} size={90} />}
    {children}
  </>
);

// =====================================================================================
// Figure X: hexagon with sides 3,5,3,5,3,5 on a circle
// =====================================================================================
export const XH: Pt[] = [[1.5, 3 * R3 / 2], [3, 0], [8, 0], [9.5, 3 * R3 / 2], [7, 4 * R3], [4, 4 * R3]];
export const XO: Pt = [5.5, 3.175];
export const XR = 7 / R3;
export const XP: Pt[] = [[0, 0], [11, 0], [5.5, 5.5 * R3]];
export const XLEN = [3, 5, 3, 5, 3, 5];

export const FigX: React.FC<{
  m: Map;
  circle?: number; // draw progress
  circleO?: number; // opacity
  hex?: number;
  sideLab?: number[]; // 6
  q?: number;
  tint?: number; // 3-pieces blue, 5-pieces grey
  radii?: number;
  radTicks?: number;
  children?: React.ReactNode;
}> = ({ m, circle = 1, circleO = 1, hex = 1, sideLab = [1, 1, 1, 1, 1, 1], q = 0, tint = 0, radii = 0, radTicks = 0, children }) => {
  const k = kOf(m);
  const o = m(XO);
  const Hp = XH.map(m);
  return (
    <>
      <circle cx={o[0]} cy={o[1]} r={XR * k} fill="none" stroke={VIO} strokeWidth={7} opacity={circleO} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circle} transform={`rotate(-90 ${o[0]} ${o[1]})`} />
      {tint > 0 && XH.map((_, i) => <Pg key={i} p={[XO, XH[i], XH[(i + 1) % 6]]} m={m} fill={XLEN[i] === 3 ? BLUE : '#9aa0ad'} fo={XLEN[i] === 3 ? 0.22 * tint : 0.2 * tint} stroke="none" />)}
      <Poly pts={Hp} color={C.ink} width={7} progress={hex} />
      {Hp.map((p, i) => <Seg key={i} a={o} b={lerp(o, p, radii)} color={C.ink} w={5} o={radii > 0 ? 1 : 0} />)}
      {Hp.map((p, i) => <Ticks key={`t${i}`} p={o} q={p} n={1} color={C.ink} o={radTicks} />)}
      {Hp.map((p, i) => {
        const q2 = Hp[(i + 1) % 6];
        const md = mid(p, q2);
        const L = XLEN[i];
        const dist = Math.sqrt(XR * XR - (L / 2) ** 2);
        const sag = (XR - dist) * k;
        const dx = md[0] - o[0];
        const dy = md[1] - o[1];
        const l = Math.hypot(dx, dy);
        return <Lbl key={`l${i}`} p={[md[0] + (dx / l) * (sag + 44), md[1] + (dy / l) * (sag + 44)]} text={String(L)} color={L === 3 ? BLUE : C.ink} o={sideLab[i]} size={56} />;
      })}
      {q > 0 && <Lbl p={o} text="?" color={C.red} o={q} size={110} />}
      {children}
    </>
  );
};

export { Dot };

/** Arc at V between the directions toward P and Q (pixel points), the smaller angle. */
export const ArcBetween: React.FC<{ v: Pt; p: Pt; q: Pt; r: number; color: string; o?: number; w?: number }> = ({ v, p, q, r, color, o = 1, w = 9 }) => {
  const ang = (t: Pt) => ((Math.atan2(-(t[1] - v[1]), t[0] - v[0]) * 180) / Math.PI + 360) % 360;
  let a0 = ang(p);
  let a1 = ang(q);
  const d = (a1 - a0 + 360) % 360;
  if (d > 180) [a0, a1] = [a1, a0];
  if (a1 < a0) a1 += 360;
  return <Arc c={v} r={r} a0={a0} a1={a1} color={color} o={o} w={w} />;
};
export const dirAng = (v: Pt, p: Pt, q: Pt) => {
  const ang = (t: Pt) => ((Math.atan2(-(t[1] - v[1]), t[0] - v[0]) * 180) / Math.PI + 360) % 360;
  const a0 = ang(p);
  const a1 = ang(q);
  const d = (a1 - a0 + 360) % 360;
  const lo = d > 180 ? a1 : a0;
  const span = d > 180 ? 360 - d : d;
  return lo + span / 2; // bisector (maths degrees)
};
