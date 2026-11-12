import { Poly, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, Arc, Cross, GRN, Lbl, Pg, RightMark, Seg, VIO, kOf, type Map } from './parts';

export const S3 = Math.sqrt(3);
export const S2 = Math.sqrt(2);
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const PALE_V = '#e6e1ff';
const PALE_A = '#fdecc8';
const PALE_G = '#e7eaf1';
const ARC = '#98a1b5';

/** KaTeX label inside an SVG, centred on pixel point p. */
export const TexS: React.FC<{ p: Pt; tex: string; size?: number; color?: string; o?: number; w?: number; h?: number }> = ({ p, tex, size = 56, color = C.ink, o = 1, w = 420, h }) => {
  if (o <= 0) return null;
  const hh = h ?? size * 1.9;
  return (
    <foreignObject x={p[0] - w / 2} y={p[1] - hh / 2} width={w} height={hh} opacity={o} style={{ overflow: 'visible' }}>
      <div style={{ width: w, height: hh, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', textShadow: `0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 10px ${C.bg}` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </foreignObject>
  );
};

/** Right-angle mark in maths coords. */
export const RM: React.FC<{ m: Map; at: Pt; toward: Pt; along: Pt; o?: number; s?: number }> = ({ m, at, toward, along, o = 1, s = 22 }) => (
  <RightMark at={m(at)} toward={m(toward)} along={m(along)} o={o} s={s} />
);

/** Angle marker at maths vertex v between the rays to a and b: pale arc plus an optional ink label on the bisector. */
export const Corner: React.FC<{ m: Map; v: Pt; a: Pt; b: Pt; r?: number; text?: string; tr?: number; o?: number; size?: number; dx?: number; dy?: number; arc?: boolean }> = ({
  m, v, a, b, r = 56, text, tr = 125, o = 1, size = 44, dx = 0, dy = 0, arc = true,
}) => {
  if (o <= 0) return null;
  const deg = (p: Pt) => (Math.atan2(p[1] - v[1], p[0] - v[0]) * 180) / Math.PI;
  const ta = deg(a);
  const tb = deg(b);
  const d = ((tb - ta + 540) % 360) - 180;
  const start = d > 0 ? ta : tb;
  const sweep = Math.abs(d);
  const c = m(v);
  const bis = ((start + sweep / 2) * Math.PI) / 180;
  return (
    <>
      {arc && <Arc c={c} r={r} a0={start} a1={start + sweep} color={ARC} o={o} w={8} />}
      {text && <Lbl p={[c[0] + tr * Math.cos(bis) + dx, c[1] - tr * Math.sin(bis) + dy]} text={text} size={size} o={o} />}
    </>
  );
};

/** Pill-shaped tag in an SVG (plain text). */
export const SvgTag: React.FC<{ p: Pt; text: string; color: string; size?: number; o?: number }> = ({ p, text, color, size = 40, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={p[0] - (text.length * size * 0.28 + 26)} y={p[1] - size * 0.75} width={text.length * size * 0.56 + 52} height={size * 1.5} rx={size * 0.75} fill={color} />
      <text x={p[0]} y={p[1]} fill="#fff" fontFamily="inherit" fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
        {text}
      </text>
    </g>
  );

// colours as KaTeX
export const kV = (s: string) => `{\\color{#7b61ff}${s}}`;
export const kL = (s: string) => `{\\color{#f59f0a}${s}}`;
export const kH = (s: string) => `{\\color{#0cc281}${s}}`;
export const RATIO45 = `${kV('1')} : ${kV('1')} : ${kH('\\sqrt2')}`;
export const RATIO30 = `${kV('1')} : ${kL('\\sqrt3')} : ${kH('2')}`;

// =====================================================================================
// Figure H: the hook square (side 5)
// =====================================================================================
export const FigH: React.FC<{
  m: Map;
  diag?: number; // green diagonal
  q10?: number; // "10?" tag
  x10?: number; // red cross on it
  path?: number; // red dashed route along two sides + tag
  pulse?: number; // diagonal pulses
  sideLabels?: number;
  sideText?: string; // "5" by default
  tagSide?: boolean; // short: tag "side" instead of numbers
  rootLab?: number; // 5 root 2 ✓ and 10 struck
  fs?: number;
}> = ({ m, diag = 0, q10 = 0, x10 = 0, path = 0, pulse = 0, sideLabels = 1, sideText = '5', rootLab = 0, fs = 56 }) => {
  const sq: Pt[] = [[0, 0], [5, 0], [5, 5], [0, 5]];
  const k = kOf(m);
  const mc = m([2.5, 2.5]);
  return (
    <>
      <Pg p={sq} m={m} fill={C.card} fo={1} stroke={C.ink} w={7} />
      <RM m={m} at={[0, 0]} toward={[0, 5]} along={[5, 0]} s={k * 0.22} />
      <Lbl p={m([2.5, -0.5])} text={sideText} color={VIO} o={sideLabels} size={fs} />
      <Lbl p={m([-0.5, 2.5])} text={sideText} color={VIO} o={sideLabels} size={fs} />
      {path > 0 && (
        <>
          <Seg a={m([0, 5])} b={m([0, 0])} color={C.red} w={11} dash="22 14" o={path} />
          <Seg a={m([0, 0])} b={m([5, 0])} color={C.red} w={11} dash="22 14" o={path} />
        </>
      )}
      <Seg a={m([0, 5])} b={m([5, 0])} color={GRN} w={12 + 8 * pulse} o={diag} />
      <SvgTag p={[mc[0] + k * 0.62, mc[1] - k * 0.62]} text="10?" color={C.muted} size={46} o={q10 * (1 - x10)} />
      <g opacity={x10}>
        <SvgTag p={[mc[0] + k * 0.62, mc[1] - k * 0.62]} text="10?" color={C.muted} size={46} />
        <Cross at={[mc[0] + k * 0.62 + 120, mc[1] - k * 0.62]} size={70} />
      </g>
      {rootLab > 0 && (
        <>
          <TexS p={[mc[0] + k * 0.95, mc[1] - k * 0.95]} tex={kH('5\\sqrt2')} size={64} o={rootLab} w={300} />
          <SvgTag p={[mc[0] - k * 1.0, mc[1] + k * 0.85]} text="10" color={C.red} size={48} o={rootLab} />
          <g opacity={rootLab}>
            <line x1={mc[0] - k * 1.0 - 40} y1={mc[1] + k * 0.85} x2={mc[0] - k * 1.0 + 40} y2={mc[1] + k * 0.85} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
          </g>
        </>
      )}
    </>
  );
};

// =====================================================================================
// Figure A: the 45-45-90 (legs 4)
// =====================================================================================
export const A_R: Pt = [0, 0];
export const A_P: Pt = [4, 0];
export const A_Q: Pt = [0, 4];
export const FigA: React.FC<{
  m: Map;
  tri?: number;
  angs?: number;
  rm?: number;
  legs?: number;
  hyp?: number;
  fill?: string;
  fo?: number;
  fs?: number;
  hypText?: string;
  o?: number;
  children?: React.ReactNode;
}> = ({ m, tri = 1, angs = 0, rm = 1, legs = 0, hyp = 0, fill = C.card, fo = 1, fs = 60, hypText = 'x\\sqrt2', o = 1, children }) => {
  const k = kOf(m);
  return (
    <g opacity={o}>
      <Poly pts={[A_R, A_P, A_Q].map(m)} color={C.ink} width={7} fill={fill} fillOpacity={fo} progress={tri} />
      <Seg a={m(A_R)} b={m(A_P)} color={VIO} w={14} o={legs} />
      <Seg a={m(A_R)} b={m(A_Q)} color={VIO} w={14} o={legs} />
      <Seg a={m(A_P)} b={m(A_Q)} color={GRN} w={14} o={hyp} />
      <RM m={m} at={A_R} toward={A_Q} along={A_P} o={tri > 0.95 ? rm : 0} s={k * 0.22} />
      <Corner m={m} v={A_P} a={A_R} b={A_Q} text="45°" o={angs} tr={k * 1.25} r={k * 0.5} />
      <Corner m={m} v={A_Q} a={A_R} b={A_P} text="45°" o={angs} tr={k * 1.25} r={k * 0.5} />
      <TexS p={m([2, -0.42])} tex={kV('x')} size={fs} o={legs} w={120} />
      <TexS p={m([-0.42, 2])} tex={kV('x')} size={fs} o={legs} w={120} />
      <TexS p={m([2.62, 2.62])} tex={kH(hypText)} size={fs} o={hyp} w={300} />
      {children}
    </g>
  );
};

// =====================================================================================
// Figure B: the 30-60-90 (short leg 2, long leg 2 root 3)
// =====================================================================================
export const B_R: Pt = [0, 0];
export const B_S: Pt = [2, 0];
export const B_T: Pt = [0, 2 * S3];
export const FigB: React.FC<{
  m: Map;
  tri?: number;
  angs?: number;
  rm?: number;
  short?: number;
  hyp?: number;
  long?: number;
  arrow?: number;
  fill?: string;
  fo?: number;
  fs?: number;
  o?: number;
  longText?: string;
  children?: React.ReactNode;
}> = ({ m, tri = 1, angs = 0, rm = 1, short = 0, hyp = 0, long = 0, arrow = 0, fill = C.card, fo = 1, fs = 60, o = 1, longText = 'x\\sqrt3', children }) => {
  const k = kOf(m);
  const a0 = m([0.28, 1.0]);
  const a1 = m([0.55, 0.2]);
  return (
    <g opacity={o}>
      <Poly pts={[B_R, B_S, B_T].map(m)} color={C.ink} width={7} fill={fill} fillOpacity={fo} progress={tri} />
      <Seg a={m(B_R)} b={m(B_S)} color={VIO} w={14} o={short} />
      <Seg a={m(B_S)} b={m(B_T)} color={GRN} w={14} o={hyp} />
      <Seg a={m(B_R)} b={m(B_T)} color={AMB} w={14} o={long} />
      <RM m={m} at={B_R} toward={B_T} along={B_S} o={tri > 0.95 ? rm : 0} s={k * 0.22} />
      <Corner m={m} v={B_T} a={B_R} b={B_S} text="30°" o={angs} tr={k * 1.9} r={k * 0.9} dx={16} />
      <Corner m={m} v={B_S} a={B_R} b={B_T} text="60°" o={angs} tr={k * 1.0} r={k * 0.42} />
      <TexS p={m([1, -0.42])} tex={kV('x')} size={fs} o={short} w={120} />
      <TexS p={m([1.52, 2.0])} tex={kH('2x')} size={fs} o={hyp} w={160} />
      <TexS p={m([-0.78, S3])} tex={kL(longText)} size={fs} o={long} w={220} />
      {arrow > 0 && (
        <g opacity={arrow} stroke={C.muted} strokeWidth={5} strokeLinecap="round" fill="none">
          <line x1={a0[0]} y1={a0[1]} x2={a1[0]} y2={a1[1]} strokeDasharray="4 12" />
          <path d={`M ${a1[0] - 16} ${a1[1] - 20} L ${a1[0]} ${a1[1]} L ${a1[0] + 18} ${a1[1] - 18}`} />
        </g>
      )}
      {children}
    </g>
  );
};

// =====================================================================================
// Figure P1: half a square (square side 4)
// =====================================================================================
const SQ4: Pt[] = [[0, 0], [4, 0], [4, 4], [0, 4]];
const T1: Pt[] = [[0, 0], [4, 0], [0, 4]];
const T2: Pt[] = [[4, 4], [0, 4], [4, 0]];
/** T2 point flipped over the diagonal x + y = 4 by t (0..1): the part perpendicular to the diagonal shrinks, flips and grows. */
const flipPt = (p: Pt, t: number): Pt => {
  const u: Pt = [1 / S2, -1 / S2];
  const n: Pt = [1 / S2, 1 / S2];
  const par = p[0] * u[0] + p[1] * u[1];
  const perp = p[0] * n[0] + p[1] * n[1] - 4 / S2;
  const c = Math.cos(Math.PI * t);
  return [u[0] * par + n[0] * (4 / S2 + perp * c), u[1] * par + n[1] * (4 / S2 + perp * c)];
};
export const T2at = (fold: number, slide: number): Pt[] => T2.map((p) => flipPt(p, fold)).map((p): Pt => [p[0] + 1.5 * slide, p[1] + 1.5 * slide]);

export const P1: React.FC<{
  m: Map;
  sq?: number; // square draws
  lab?: number; // x labels on the bottom and left sides
  rm4?: number; // four right-angle marks
  diag?: number; // dashed diagonal
  cut?: number; // halves tinted and outlined separately
  fold?: number; // 0..1 flip of T2 over the diagonal
  match?: number; // green glow when the halves coincide
  slide?: number; // 0..1 translation of T2 by (+1.5, +1.5)
  ghost?: number; // T2 opacity
  arcs4?: number; // two 45° arcs at P and at Q, labelled
  arcs2?: number; // T1's own 45° at P and Q
  rm1?: number; // right angle at the origin only
  legs?: number; // violet legs
  hyp?: number; // green diagonal
  dLab?: number; // label d
  rootLab?: number; // label x root 2 (replaces d)
  apart?: number; // thumbnail: halves slightly apart
  fs?: number;
  children?: React.ReactNode;
}> = ({ m, sq = 1, lab = 0, rm4 = 0, diag = 0, cut = 0, fold = 0, match = 0, slide = 0, ghost = 1, arcs4 = 0, arcs2 = 0, rm1 = 0, legs = 0, hyp = 0, dLab = 0, rootLab = 0, apart = 0, fs = 60, children }) => {
  const k = kOf(m);
  const t2 = T2at(fold, slide).map((p): Pt => [p[0] + apart, p[1] + apart]);
  const t1 = T1.map((p): Pt => [p[0] - apart, p[1] - apart]);
  const uncut = cut <= 0 && slide <= 0 && fold <= 0 && apart <= 0;
  const P: Pt = [4, 0];
  const Q: Pt = [0, 4];
  return (
    <>
      {uncut ? (
        <Poly pts={SQ4.map(m)} color={C.ink} width={7} fill={C.card} fillOpacity={1} progress={sq} />
      ) : (
        <>
          <Pg p={t1} m={m} fill={C.card} fo={1} stroke="none" />
          <Pg p={t1} m={m} fill={VIO} fo={0.14 * cut} stroke={C.ink} w={7} />
          <g opacity={ghost}>
            <Pg p={t2} m={m} fill={C.card} fo={fold > 0 && fold < 1 ? 0.7 : 1} stroke="none" />
            <Pg p={t2} m={m} fill="#9aa3b8" fo={0.2 * cut} stroke={C.ink} w={7} />
          </g>
        </>
      )}
      {match > 0 && <Pg p={T1} m={m} stroke={GRN} w={16} o={match} />}
      {diag > 0 && <Seg a={m(Q)} b={m(P)} color={C.muted} w={7} dash="16 11" o={diag * (1 - hyp)} />}
      {hyp > 0 && <Seg a={m(Q)} b={m(P)} color={GRN} w={14} o={hyp} />}
      {legs > 0 && (
        <>
          <Seg a={m([0, 0])} b={m([4, 0])} color={VIO} w={14} o={legs} />
          <Seg a={m([0, 0])} b={m([0, 4])} color={VIO} w={14} o={legs} />
        </>
      )}
      <RM m={m} at={[0, 0]} toward={[0, 4]} along={[4, 0]} o={Math.max(rm4, rm1)} s={k * 0.2} />
      <RM m={m} at={[4, 0]} toward={[4, 4]} along={[0, 0]} o={rm4} s={k * 0.2} />
      <RM m={m} at={[4, 4]} toward={[0, 4]} along={[4, 0]} o={rm4} s={k * 0.2} />
      <RM m={m} at={[0, 4]} toward={[0, 0]} along={[4, 4]} o={rm4} s={k * 0.2} />
      <TexS p={m([2, -0.42])} tex={kV('x')} size={fs} o={lab} w={120} />
      <TexS p={m([-0.42, 2])} tex={kV('x')} size={fs} o={lab} w={120} />
      {/* L4: the corner's two parts, 45° and 45° */}
      <Corner m={m} v={P} a={[0, 0]} b={Q} text="45°" o={arcs4} tr={k * 1.3} r={k * 0.5} />
      <Corner m={m} v={P} a={Q} b={[4, 4]} text="45°" o={arcs4} tr={k * 1.3} r={k * 0.5} />
      <Corner m={m} v={Q} a={[0, 0]} b={P} text="45°" o={arcs4} tr={k * 1.3} r={k * 0.5} />
      <Corner m={m} v={Q} a={P} b={[4, 4]} text="45°" o={arcs4} tr={k * 1.3} r={k * 0.5} />
      <Corner m={m} v={P} a={[0, 0]} b={Q} text="45°" o={arcs2} tr={k * 1.25} r={k * 0.5} />
      <Corner m={m} v={Q} a={[0, 0]} b={P} text="45°" o={arcs2} tr={k * 1.25} r={k * 0.5} />
      <TexS p={m([2.6, 2.6])} tex={kH('d')} size={fs} o={dLab * (1 - rootLab)} w={120} />
      <TexS p={m([2.75, 2.75])} tex={kH('x\\sqrt2')} size={fs} o={rootLab} w={300} />
      {children}
    </>
  );
};

// =====================================================================================
// Figure P2: half an equilateral triangle (side 4 = 2x, halves 2 wide)
// =====================================================================================
export const P2_B: Pt = [-2, 0];
export const P2_C: Pt = [2, 0];
export const P2_A: Pt = [0, 2 * S3];
export const P2_F: Pt = [0, 0];
export const P2: React.FC<{
  m: Map;
  tri?: number;
  sides?: number; // green sides + 2x labels
  arcs60?: number; // three 60° arcs
  hDash?: number; // dashed height
  hSolid?: number; // amber height
  rmR?: number; // right angle at F (right half)
  rmL?: number; // right angle at F (left half)
  tints?: number; // halves tinted and outlined separately
  pulseHyp?: number;
  pulseH?: number;
  split?: number; // bottom 2x splits into x and x
  ang30?: number; // top angle splits into two 30° arcs
  leftO?: number; // opacity of the left half
  angO?: number; // opacity of all angle marks
  hLab?: number; // amber h
  hText?: string;
  hLabX?: number;
  gap?: number; // thumbnail: halves apart (maths units)
  fs?: number;
  children?: React.ReactNode;
}> = ({ m, tri = 1, sides = 0, arcs60 = 0, hDash = 0, hSolid = 0, rmR = 0, rmL = 0, tints = 0, pulseHyp = 0, pulseH = 0, split = 0, ang30 = 0, leftO = 1, angO = 1, hLab = 0, hText = 'h', hLabX, gap = 0, fs = 60, children }) => {
  const k = kOf(m);
  const L = (p: Pt): Pt => [p[0] - gap, p[1]];
  const R = (p: Pt): Pt => [p[0] + gap, p[1]];
  const leftHalf = [P2_B, P2_F, P2_A].map(L);
  const rightHalf = [P2_F, P2_C, P2_A].map(R);
  const cut = tints > 0 || gap > 0;
  return (
    <>
      {!cut && <Poly pts={[P2_B, P2_C, P2_A].map(m)} color={C.ink} width={7} fill={C.card} fillOpacity={1} progress={tri} />}
      {cut && (
        <>
          <g opacity={leftO}>
            <Pg p={leftHalf} m={m} fill={C.card} fo={1} stroke="none" />
            <Pg p={leftHalf} m={m} fill="#9aa3b8" fo={0.2 * Math.max(tints, gap > 0 ? 1 : 0)} stroke={C.ink} w={7} />
          </g>
          <Pg p={rightHalf} m={m} fill={C.card} fo={1} stroke="none" />
          <Pg p={rightHalf} m={m} fill={VIO} fo={0.16 * Math.max(tints, gap > 0 ? 1 : 0)} stroke={C.ink} w={7} />
        </>
      )}
      {/* green hypotenuse sides; the bottom turns into two violet halves on the split */}
      <Seg a={m(L(P2_B))} b={m(L(P2_A))} color={GRN} w={12 + 8 * pulseHyp} o={sides * leftO} />
      <Seg a={m(R(P2_C))} b={m(R(P2_A))} color={GRN} w={12 + 8 * pulseHyp} o={sides} />
      <Seg a={m(P2_B)} b={m(P2_C)} color={GRN} w={12} o={sides * (1 - split)} />
      <Seg a={m(L(P2_B))} b={m(L(P2_F))} color={VIO} w={14} o={split * leftO} />
      <Seg a={m(R(P2_F))} b={m(R(P2_C))} color={VIO} w={14} o={split} />
      <TexS p={m([-1.62, 2.02])} tex={kH('2x')} size={fs} o={sides * leftO} w={160} />
      <TexS p={m([1.62, 2.02])} tex={kH('2x')} size={fs} o={sides} w={160} />
      <TexS p={m([0, -0.45])} tex={kH('2x')} size={fs} o={sides * (1 - split)} w={160} />
      <TexS p={m([-1, -0.45])} tex={kV('x')} size={fs} o={split * leftO} w={120} />
      <TexS p={m([1, -0.45])} tex={kV('x')} size={fs} o={split} w={120} />
      {/* height */}
      <Seg a={m(P2_A)} b={m(P2_F)} color={C.muted} w={8} dash="16 11" o={hDash * (1 - hSolid)} />
      <Seg a={m(P2_A)} b={m(P2_F)} color={AMB} w={14 + 8 * pulseH} o={hSolid} />
      <RM m={m} at={R(P2_F)} toward={P2_A} along={P2_C} o={rmR} s={k * 0.2} />
      <RM m={m} at={L(P2_F)} toward={P2_A} along={P2_B} o={rmL * leftO} s={k * 0.2} />
      {/* angles */}
      <g opacity={angO}>
        <Corner m={m} v={P2_C} a={P2_A} b={P2_B} text="60°" o={arcs60} tr={k * 1.1} r={k * 0.45} />
        <g opacity={leftO}>
          <Corner m={m} v={P2_B} a={P2_C} b={P2_A} text="60°" o={arcs60} tr={k * 1.1} r={k * 0.45} />
        </g>
        <Corner m={m} v={P2_A} a={P2_B} b={P2_C} text="60°" o={arcs60 * (1 - ang30)} tr={k * 1.5} r={k * 0.9} />
        <Corner m={m} v={P2_A} a={P2_F} b={P2_C} text="30°" o={ang30} tr={k * 2.1} r={k * 0.9} />
        <g opacity={leftO}>
          <Corner m={m} v={P2_A} a={P2_B} b={P2_F} text="30°" o={ang30} tr={k * 2.1} r={k * 0.9} />
        </g>
      </g>
      <TexS p={m(hText === 'h' ? [hLabX ?? 0.3, S3] : [hLabX ?? -0.64, 1.0])} tex={kL(hText)} size={hText === 'h' ? fs : fs - 8} o={hLab} w={220} />
      {children}
    </>
  );
};

// =====================================================================================
// Figure E1: two in one (D origin, A (0,6), B (-6,0), C (6 root 3, 0))
// =====================================================================================
export const E1_D: Pt = [0, 0];
export const E1_A: Pt = [0, 6];
export const E1_B: Pt = [-6, 0];
export const E1_C: Pt = [6 * S3, 0];
export const E1: React.FC<{
  m: Map;
  tri?: number;
  angs?: number; // 45° at B, 30° at C
  height?: number; // AD with 6 and D
  brace?: number; // BC = ?
  tintABD?: number;
  tintACD?: number;
  rmD?: number;
  arcA1?: number; // 45° at A in ABD
  arcA2?: number; // 60° at A in ACD
  bd?: number; // BD = 6
  dc?: number; // DC = 6 root 3
  hyps?: number; // AB green
  bsw?: number; // brace label swaps to the answer
  hypsC?: number; // AC green
  dl?: number; // letter D
  fs?: number;
  children?: React.ReactNode;
}> = ({ m, tri = 1, angs = 0, height = 0, brace = 0, tintABD = 0, tintACD = 0, rmD = 0, arcA1 = 0, arcA2 = 0, bd = 0, dc = 0, hyps = 0, hypsC = 0, dl = 0, bsw = 0, fs = 52, children }) => {
  const k = kOf(m);
  const lo = m([E1_B[0], -1.5]);
  const ro = m([E1_C[0], -1.5]);
  return (
    <>
      <Pg p={[E1_A, E1_B, E1_D]} m={m} fill={VIO} fo={0.2 * tintABD} stroke="none" />
      <Pg p={[E1_A, E1_D, E1_C]} m={m} fill={AMB} fo={0.24 * tintACD} stroke="none" />
      <Poly pts={[E1_A, E1_B, E1_C].map(m)} color={C.ink} width={7} fill={C.card} fillOpacity={0} progress={tri} />
      <Seg a={m(E1_A)} b={m(E1_B)} color={GRN} w={12} o={hyps} />
      <Seg a={m(E1_A)} b={m(E1_C)} color={GRN} w={12} o={hypsC} />
      <Seg a={m(E1_B)} b={m(E1_D)} color={VIO} w={12} o={bd} />
      <Seg a={m(E1_D)} b={m(E1_C)} color={AMB} w={12} o={dc} />
      <Seg a={m(E1_A)} b={m(E1_D)} color={VIO} w={dc > 0 ? 14 : 8} o={height} dash={dc > 0 ? undefined : '16 10'} />
      <RM m={m} at={E1_D} toward={E1_A} along={E1_B} o={Math.max(rmD, 0)} s={k * 0.5} />
      <RM m={m} at={E1_D} toward={E1_A} along={E1_C} o={Math.max(rmD, 0)} s={k * 0.5} />
      {/* angles */}
      <Corner m={m} v={E1_B} a={E1_D} b={E1_A} text="45°" o={angs} tr={k * 2.7} r={k * 1.5} />
      <Corner m={m} v={E1_C} a={E1_D} b={E1_A} text="30°" o={angs} tr={k * 3.7} r={k * 2.4} />
      <Corner m={m} v={E1_A} a={E1_D} b={E1_B} text="45°" o={arcA1} tr={k * 2.2} r={k * 0.8} />
      <Corner m={m} v={E1_A} a={E1_D} b={E1_C} text="60°" o={arcA2} tr={k * 1.7} r={k * 0.9} dx={14} />
      {/* letters */}
      <Lbl p={m([0, 6.75])} text="A" size={fs} o={tri} />
      <Lbl p={m([-6.8, -0.1])} text="B" size={fs} o={tri} />
      <Lbl p={m([E1_C[0] + 0.75, -0.1])} text="C" size={fs} o={tri} />
      <Lbl p={m([0.1, -0.8])} text="D" size={fs} o={dl} />
      <TexS p={m([-0.62, 3])} tex={kV('6')} size={fs + 4} o={height} w={100} />
      <TexS p={m([-3, -0.78])} tex={kV('6')} size={fs + 4} o={bd} w={100} />
      <TexS p={m([5.2, -0.78])} tex={kL('6\\sqrt3')} size={fs + 4} o={dc} w={260} />
      {brace > 0 && (
        <g opacity={brace}>
          <path d={`M ${lo[0]} ${lo[1] - 14} L ${lo[0]} ${lo[1]} L ${ro[0]} ${ro[1]} L ${ro[0]} ${ro[1] - 14}`} stroke={C.muted} strokeWidth={6} fill="none" strokeLinejoin="round" />
          <Lbl p={m([E1_C[0] / 2 - 3, -2.5])} text="BC = ?" size={fs + 4} o={1 - bsw} />
          <TexS p={m([E1_C[0] / 2 - 3, -2.5])} tex={kH('BC = 6 + 6\\sqrt3')} size={fs + 8} o={bsw} w={600} />
        </g>
      )}
      {children}
    </>
  );
};

// =====================================================================================
// Figure E2: the hidden height
// =====================================================================================
export const E2_A: Pt = [0, 0];
export const E2_B: Pt = [2 * Math.sqrt(6) - 2 * S2, 0];
export const E2_H: Pt = [2 * Math.sqrt(6), 0];
export const E2_C: Pt = [2 * Math.sqrt(6), 2 * S2];
export const E2: React.FC<{
  m: Map;
  tri?: number;
  a30?: number; // 30° at A
  b135?: number; // 135° at B and 4 on BC
  ext?: number; // dashed extension of AB to H
  ch?: number; // dashed CH, right mark and H
  chSolid?: number;
  bc4?: number; // BC green with 4
  arcCBH?: number; // angle CBH arc
  cbhText?: string;
  tintCBH?: number;
  tintACH?: number;
  chLab?: number; // 2 root 2 on CH and BH
  chShort?: number; // CH violet, "short leg"
  ahLab?: number; // AH amber label
  ahText?: string;
  a30big?: number;
  fs?: number;
  children?: React.ReactNode;
}> = ({ m, tri = 1, a30 = 0, b135 = 0, bc4 = 0, ext = 0, ch = 0, chSolid = 0, arcCBH = 0, cbhText, tintCBH = 0, tintACH = 0, chLab = 0, chShort = 0, ahLab = 0, ahText = '?', a30big = 0, fs = 52, children }) => {
  const k = kOf(m);
  return (
    <>
      <Pg p={[E2_A, E2_H, E2_C]} m={m} fill={AMB} fo={0.22 * tintACH} stroke="none" />
      <Pg p={[E2_B, E2_H, E2_C]} m={m} fill={VIO} fo={0.22 * tintCBH} stroke="none" />
      <Poly pts={[E2_A, E2_B, E2_C].map(m)} color={C.ink} width={7} fill={C.card} fillOpacity={0} progress={tri} />
      <Seg a={m(E2_B)} b={m(E2_H)} color={C.muted} w={7} dash="16 10" o={ext} />
      <Seg a={m(E2_C)} b={m(E2_H)} color={C.muted} w={7} dash="16 10" o={ch * (1 - chShort)} />
      <Seg a={m(E2_C)} b={m(E2_H)} color={VIO} w={14} o={chShort} />
      <Seg a={m(E2_B)} b={m(E2_C)} color={GRN} w={12} o={bc4} />
      <Seg a={m(E2_C)} b={m(E2_H)} color={C.ink} w={7} o={chSolid * (1 - chShort)} />
      <RM m={m} at={E2_H} toward={E2_C} along={E2_A} o={ch} s={k * 0.2} />
      <Corner m={m} v={E2_A} a={E2_C} b={E2_H} text="30°" o={a30} tr={k * 1.35} r={k * 0.9} />
      <Corner m={m} v={E2_B} a={E2_A} b={E2_C} text="135°" o={b135} tr={k * 0.82} r={k * 0.38} dx={34} dy={6} size={40} />
      <Corner m={m} v={E2_B} a={E2_H} b={E2_C} text={cbhText} o={arcCBH} tr={k * 0.75} r={k * 0.4} dx={26} dy={-8} size={40} />
      <TexS p={m([(E2_B[0] + E2_C[0]) / 2 - 0.3, (E2_B[1] + E2_C[1]) / 2 + 0.52])} tex={kH('4')} size={fs + 4} o={bc4} w={100} />
      <Lbl p={m([-0.3, -0.3])} text="A" size={fs - 4} o={tri} />
      <Lbl p={m([E2_B[0], -0.38])} text="B" size={fs - 4} o={tri} />
      <Lbl p={m([E2_C[0] + 0.22, E2_C[1] + 0.3])} text="C" size={fs - 4} o={tri} />
      <Lbl p={m([E2_H[0] + 0.28, -0.3])} text="H" size={fs - 4} o={ch} />
      <TexS p={m([E2_C[0] + 0.62, E2_C[1] / 2])} tex={kV('2\\sqrt2')} size={fs} o={chLab} w={220} />
      <TexS p={m([(E2_B[0] + E2_H[0]) / 2, -0.62])} tex={kV('2\\sqrt2')} size={fs} o={chLab} w={220} />
      <TexS p={m([0.95, -0.62])} tex={ahText === '?' ? kL('?') : kL(ahText)} size={fs} o={ahLab} w={220} />
      <Seg a={m(E2_A)} b={m(E2_H)} color={AMB} w={14} o={ahLab} />
      {children}
    </>
  );
};

// =====================================================================================
// Figure E3: crossed rectangles (6 x 1 half-sizes; second rotated 60°)
// =====================================================================================
const rot60 = (x: number, y: number): Pt => [x * 0.5 - y * (S3 / 2), x * (S3 / 2) + y * 0.5];
export const E3_R1: Pt[] = [[-6, -1], [6, -1], [6, 1], [-6, 1]];
export const E3_R2: Pt[] = E3_R1.map((p) => rot60(p[0], p[1]));
export const E3_RHO: Pt[] = [[-1 / S3, 1], [S3, 1], [1 / S3, -1], [-S3, -1]];
export const E3_UNION: Pt[] = [
  [6, 1], [S3, 1], rot60(6, -1), rot60(6, 1), [-1 / S3, 1], [-6, 1], [-6, -1], [-S3, -1], rot60(-6, 1), rot60(-6, -1), [1 / S3, -1], [6, -1],
];
export const E3_F: Pt = [2 / S3, 0];
export const E3: React.FC<{
  m: Map;
  r1?: number;
  r2?: number;
  nums?: number; // 2 and 12 on R1
  nums2?: number; // 2 and 12 on R2
  a60?: number; // 60° arc at Q
  outline?: number; // outer boundary traced in ink
  inside?: number; // the four rhombus sides flash red
  rho?: number; // rhombus tinted
  rhoSide?: number; // index of the pulsing side + 1 (0 = none)
  zoomTri?: number; // PFQ triangle tint
  pf?: number; // PF draws amber with 2
  marks?: number; // right angle at F, 60° at Q, 30° at P
  longTag?: number;
  fq?: number; // violet FQ label x
  pq?: number; // green PQ label
  sideLabs?: number; // all four rhombus sides labelled 4 root 3 over 3
  zlab?: [number, number, number, number]; // zoom labels: PF 2, FQ x, PQ 2x, 'long leg'
  zs?: number;
  slS?: number;
  fs?: number;
  children?: React.ReactNode;
}> = ({ m, r1 = 1, r2 = 1, nums = 0, nums2 = 0, a60 = 0, outline = 0, inside = 0, rho = 0, rhoSide = 0, zoomTri = 0, pf = 0, marks = 0, fq = 0, pq = 0, sideLabs = 0, zlab = [0, 0, 0, 0], zs = 20, slS = 34, fs = 52, children }) => {
  const k = kOf(m);
  const P: Pt = E3_RHO[0];
  const Q: Pt = E3_RHO[1];
  const F = E3_F;
  const rhoSides: [Pt, Pt][] = [[E3_RHO[0], E3_RHO[1]], [E3_RHO[1], E3_RHO[2]], [E3_RHO[2], E3_RHO[3]], [E3_RHO[3], E3_RHO[0]]];
  return (
    <>
      <Pg p={E3_R1} m={m} fill={VIO} fo={0.12 * r1} stroke={VIO} w={6} o={r1} />
      <Pg p={E3_R2} m={m} fill={AMB} fo={0.14 * r2} stroke={AMB} w={6} o={r2} />
      <Pg p={E3_RHO} m={m} fill={GRN} fo={0.22 * rho} stroke="none" />
      <Poly pts={E3_UNION.map(m)} color={C.ink} width={8} progress={outline} />
      {inside > 0 &&
        rhoSides.map(([a, b], i) => <Seg key={i} a={m(a)} b={m(b)} color={C.red} w={14} o={inside} />)}
      {rhoSide > 0 && <Seg a={m(rhoSides[rhoSide - 1][0])} b={m(rhoSides[rhoSide - 1][1])} color={GRN} w={16} />}
      <Lbl p={m([-4.5, 1.6])} text="12" size={fs} o={nums} color={VIO} />
      <Lbl p={m([6.8, 0])} text="2" size={fs} o={nums} color={VIO} />
      <Lbl p={m([3.64, 3.1])} text="12" size={fs} o={nums2} color={AMB} rot={-60} />
      <Lbl p={m([3.5, 6.0])} text="2" size={fs} o={nums2} color={AMB} />
      <Corner m={m} v={Q} a={[6, 1]} b={rot60(6, -1)} text="60°" o={a60} tr={k * 1.15} r={k * 0.5} size={40} dx={46} />
      {/* zoom triangle P Q F */}
      <Pg p={[P, Q, F]} m={m} fill={AMB} fo={0.3 * zoomTri} stroke="none" />
      <Seg a={m(P)} b={m(F)} color={AMB} w={14} o={pf} />
      <Seg a={m(F)} b={m(Q)} color={VIO} w={14} o={fq} />
      <Seg a={m(P)} b={m(Q)} color={GRN} w={14} o={pq} />
      <RM m={m} at={F} toward={P} along={Q} o={marks} s={k * 0.12} />
      <Corner m={m} v={Q} a={P} b={F} text="60°" o={marks} tr={k * 0.5} r={k * 0.26} size={19} dx={14} dy={-2} />
      <Corner m={m} v={P} a={Q} b={F} text="30°" o={marks} tr={k * 0.7} r={k * 0.3} size={19} dx={-26} dy={-24} />
      <Lbl p={m([0.08, 0.3])} text="2" color={AMB} size={zs + 4} o={zlab[0]} />
      <TexS p={m([1.72, 0.3])} tex={kV('x')} size={zs} o={zlab[1]} w={60} h={50} />
      <TexS p={m([0.58, 1.34])} tex={kH('2x')} size={zs} o={zlab[2]} w={80} h={50} />
      <Lbl p={m([-0.78, 0.55])} text="long leg" color={AMB} size={zs - 5} o={zlab[3]} />
      {sideLabs > 0 &&
        rhoSides.map(([a, b], i) => {
          const c = mid(a, b);
          const off: Pt[] = [[0, 0.85], [0.95, 0.15], [0, -0.85], [-0.95, 0.15]];
          return <TexS key={i} p={m([c[0] + off[i][0], c[1] + off[i][1]])} tex={kH('\\tfrac{4\\sqrt3}{3}')} size={slS} o={sideLabs} w={170} />;
        })}
      {children}
    </>
  );
};
export { lerp, mid, PALE_V, PALE_A, PALE_G };
