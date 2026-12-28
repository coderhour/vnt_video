import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMBER, At, Dt, Ln, NEVER, P2, Pg, Svg, win, type Map2, type XY } from './parts';

export const TEAL = '#14b8a6';
export const GOOD = '#0a9a66';
// ---------------------------------------------------------------- numbers (maths coords, y up)
export const R = 7 / Math.sqrt(3);
export const O: XY = [0, 0];
export const A: XY = [0, R];
export const B: XY = [-3.5, -R / 2];
export const D: XY = [3.5, -R / 2];
export const Cp: XY = [-8 / 7, -Math.sqrt(R * R - 64 / 49)];
export const deg = (r: number) => (r * 180) / Math.PI;
export const dir = (a: XY, b: XY) => deg(Math.atan2(b[1] - a[1], b[0] - a[0]));
export const unit = (a: XY, b: XY): XY => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
export const rot = (p: XY, c: XY, d: number): XY => {
  const t = (d * Math.PI) / 180;
  const x = p[0] - c[0], y = p[1] - c[1];
  return [c[0] + x * Math.cos(t) - y * Math.sin(t), c[1] + x * Math.sin(t) + y * Math.cos(t)];
};
export const mid = (a: XY, b: XY): XY => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const cen = (a: XY, b: XY, c: XY): XY => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
export const foot = (p: XY, a: XY, b: XY): XY => {
  const u = unit(a, b);
  const t = (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1];
  return [a[0] + t * u[0], a[1] + t * u[1]];
};
const along = (a: XY, b: XY, len: number): XY => {
  const u = unit(a, b);
  return [a[0] + len * u[0], a[1] + len * u[1]];
};
export const F = along(Cp, B, 4); // foot of the height from A on line CB, past B
export const G = along(Cp, D, 4); // foot of the height from A on CD, between C and D
export const Cq = rot(Cp, A, 60); // C spun +60 about A
export const H = foot(D, Cp, B); // foot of the height from D on line BC, past C

// variant: right angle at A, AC = 6
export const RV = 3 / Math.cos((12 * Math.PI) / 180);
export const AV: XY = [0, RV];
export const BV: XY = [-RV, 0];
export const DV: XY = [RV, 0];
export const CV: XY = [RV * Math.cos((246 * Math.PI) / 180), RV * Math.sin((246 * Math.PI) / 180)];
export const CVq = rot(CV, AV, 90);

export const VB: Map2 = { ox: 470, oy: 480, s: 84 };
export const VSp: Map2 = { ox: 390, oy: 470, s: 80 };
export const VV: Map2 = { ox: 360, oy: 470, s: 84 };
export const smooth = (f: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (f - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ---------------------------------------------------------------- marks
/** Angle arc at vertex v from direction a0 to a1 (maths degrees, counter-clockwise), radius rp px. */
export const Ang: React.FC<{ m: Map2; v: XY; a0: number; a1: number; rp?: number; color: string; w?: number; start: number; end?: number; label?: string; lsize?: number; ld?: number; op?: number; lo?: XY }> = ({ m, v, a0, a1: a1r, rp = 52, color, w = 8, start, end, label, lsize = 48, ld, op = 1, lo }) => {
  const a1 = a1r < a0 ? a1r + 360 : a1r;
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0) return null;
  const [x, y] = P2(m, v);
  const pt = (a: number, r: number): XY => [x + r * Math.cos((a * Math.PI) / 180), y - r * Math.sin((a * Math.PI) / 180)];
  const p0 = pt(a0, rp), p1 = pt(a1, rp);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const am = (a0 + a1) / 2;
  const l = ld ?? rp + 44;
  return (
    <>
      <Svg o={o}>
        <path d={`M${p0[0]} ${p0[1]} A${rp} ${rp} 0 ${large} 0 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      </Svg>
      {label && <At m={m} p={v} dx={lo ? lo[0] : l * Math.cos((am * Math.PI) / 180)} dy={lo ? lo[1] : -l * Math.sin((am * Math.PI) / 180)} o={o} color={color} size={lsize}>{label}</At>}
    </>
  );
};

/** Arc of the circle (centre c, radius r) from a0 to a1 (maths degrees, ccw). */
export const ArcOn: React.FC<{ m: Map2; c?: XY; r: number; a0: number; a1: number; color: string; w?: number; start: number; end?: number; op?: number }> = ({ m, c = O, r, a0, a1, color, w = 16, start, end, op = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0) return null;
  const [x, y] = P2(m, c);
  const rp = r * m.s;
  const pt = (a: number): XY => [x + rp * Math.cos((a * Math.PI) / 180), y - rp * Math.sin((a * Math.PI) / 180)];
  const p0 = pt(a0), p1 = pt(a1);
  return (
    <Svg o={o}>
      <path d={`M${p0[0]} ${p0[1]} A${rp} ${rp} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} 0 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
    </Svg>
  );
};

export const Pulse: React.FC<{ m: Map2; p: XY; color: string; start: number; r?: number }> = ({ m, p, color, start, r = 30 }) => {
  const f = useCurrentFrame();
  const t = Math.min(1, Math.max(0, (f - start) / 36));
  if (t <= 0 || t >= 1) return null;
  const [x, y] = P2(m, p);
  return <Svg><circle cx={x} cy={y} r={r + 28 * t} fill="none" stroke={color} strokeWidth={9} opacity={1 - t} /></Svg>;
};

// ---------------------------------------------------------------- the main figure
export type FigT = { tTri?: number; tC?: number; tAC?: number; t7?: number; t8?: number; tOut?: number; gAt?: number; pAt?: number; bd?: number; n3?: number; n5?: number; ink?: string; noAC?: boolean; al?: XY; dl?: XY; cl?: XY; bl?: XY; ab7?: XY };
/** Circle, triangle ABD, point C with CB and CD, thin AC, labels A B C D, 7 and 8. Times default to "already there". */
export const Fig: React.FC<{ m: Map2 } & FigT> = ({ m, tTri = -999, tC = -999, tAC = -999, t7 = -999, t8 = -999, tOut = NEVER, gAt = NEVER, pAt = NEVER, bd = 1, n3 = NEVER, n5 = NEVER, ink = C.ink, noAC, al = [52, -8], dl = [46, -6], cl = [-50, 22], bl = [-46, -6], ab7 = [-44, -26] }) => (
  <>
    <Svg>
      <Pg m={m} pts={[A, B, D]} fill="rgba(12,194,129,0.18)" start={gAt} />
      <Pg m={m} pts={[B, Cp, D]} fill="rgba(123,97,255,0.18)" start={pAt} />
      <circle cx={P2(m, O)[0]} cy={P2(m, O)[1]} r={R * m.s} fill="none" stroke="#9aa3b2" strokeWidth={6} />
      <Ln m={m} a={A} b={B} color={ink} w={7} start={tTri} draw={14} />
      <Ln m={m} a={B} b={D} color={ink} w={7} start={tTri + 10} draw={14} op={bd} />
      <Ln m={m} a={D} b={A} color={ink} w={7} start={tTri + 20} draw={14} />
      <Ln m={m} a={B} b={Cp} color={ink} w={7} start={tC + 4} draw={10} />
      <Ln m={m} a={Cp} b={D} color={ink} w={7} start={tC + 8} draw={10} />
      {!noAC && <Ln m={m} a={A} b={Cp} color={ink} w={5} start={tAC} draw={14} />}
      <Ln m={m} a={A} b={B} color={ink} w={13} start={tOut} draw={10} />
      <Ln m={m} a={B} b={Cp} color={ink} w={13} start={tOut + 10} draw={10} />
      <Ln m={m} a={Cp} b={D} color={ink} w={13} start={tOut + 20} draw={10} />
      <Ln m={m} a={D} b={A} color={ink} w={13} start={tOut + 30} draw={10} />
    </Svg>
    <Dt m={m} p={A} color={ink} r={10} start={tTri} ring={false} />
    <Dt m={m} p={B} color={ink} r={10} start={tTri + 10} ring={false} />
    <Dt m={m} p={D} color={ink} r={10} start={tTri + 20} ring={false} />
    <Dt m={m} p={Cp} color={AMBER} r={13} start={tC} />
    <At m={m} p={A} dx={al[0]} dy={al[1]} start={tTri} size={54}>A</At>
    <At m={m} p={B} dx={bl[0]} dy={bl[1]} start={tTri + 10} size={54}>B</At>
    <At m={m} p={D} dx={dl[0]} dy={dl[1]} start={tTri + 20} size={54}>D</At>
    <At m={m} p={Cp} dx={cl[0]} dy={cl[1]} start={tC} size={54}>C</At>
    <At m={m} p={mid(A, B)} dx={ab7[0]} dy={ab7[1]} start={t7} size={58} color={C.violet}>7</At>
    <At m={m} p={mid(A, D)} dx={44} dy={-26} start={t7} size={58} color={C.violet}>7</At>
    {!noAC && <At m={m} p={mid(A, Cp)} dx={46} dy={-10} start={t8} size={58} color={C.violet}>8</At>}
    <At m={m} p={mid(B, Cp)} dx={-40} dy={42} start={n3} size={58} color={GOOD}>3</At>
    <At m={m} p={mid(Cp, D)} dx={30} dy={44} start={n5} size={58} color={GOOD}>5</At>
  </>
);

// ---------------------------------------------------------------- the spin
/** Rigid rotation of triangle (a, b, p) about a by `d` degrees between frames s0 and s1; a faint ghost stays. */
export const Spin: React.FC<{ m: Map2; a: XY; b: XY; p: XY; d: number; s0: number; s1: number; color?: string }> = ({ m, a, b, p, d, s0, s1, color = AMBER }) => {
  const f = useCurrentFrame();
  const t = smooth(f, s0, s1);
  const o = win(f, s0 - 10);
  if (o <= 0) return null;
  const pts = [a, rot(b, a, d * t), rot(p, a, d * t)];
  const px = (q: XY) => P2(m, q).join(',');
  return (
    <Svg>
      <polygon points={[a, b, p].map(px).join(' ')} fill="none" stroke={color} strokeWidth={6} strokeDasharray="12 10" opacity={0.55 * o} strokeLinejoin="round" />
      <polygon points={pts.map(px).join(' ')} fill={color} fillOpacity={0.3 * o} stroke={color} strokeWidth={9} strokeLinejoin="round" opacity={o} />
    </Svg>
  );
};

// ---------------------------------------------------------------- answer choices
export const CH = ['\\dfrac{49\\sqrt3}{4}', '14\\sqrt3', '15\\sqrt3', '16\\sqrt3', '\\dfrac{79\\sqrt3}{4}'];
export const Choices: React.FC<{ x: number; y: number; w: number; start?: (i: number) => number; size?: number; gap?: number; green?: number; greenT?: number; end?: number }> = ({ x, y, w, start = () => -999, size = 48, gap = 16, green, greenT = NEVER, end }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  const eo = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (eo <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, opacity: eo }}>
      {CH.map((c, i) => {
        const isG = green === i && g > 0;
        const p = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${isG ? 1 + 0.08 * Math.sin(g * Math.PI) : 1})`, display: 'flex', alignItems: 'center', background: isG ? C.green : C.card, color: isG ? '#fff' : C.ink, borderRadius: 18, padding: '4px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={isG ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};
