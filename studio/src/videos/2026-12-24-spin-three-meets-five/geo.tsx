import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMBER, At, BLUE, Chip, Circ, Dt, GREEN, Ln, NEVER, P2, PURPLE, Pg, Svg, win, type Map2, type XY } from './parts';

export const TEAL = '#14b8a6';
// ---------------------------------------------------------------- numbers (maths coords, y up)
export const R = 7 / Math.sqrt(3);
export const A: XY = [0, R];
export const B: XY = [-3.5, -R / 2];
export const Cc: XY = [3.5, -R / 2];
export const Pt: XY = [-8 / 7, -Math.sqrt(R * R - 64 / 49)];
export const O: XY = [0, 0];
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
export const Pp = rot(Pt, A, 60); // P spun +60 about A
export const uBP = unit(B, Pt);
export const Hh: XY = [Pt[0] + 2.5 * uBP[0], Pt[1] + 2.5 * uBP[1]]; // foot of the height from C on line BP

export const RV = Math.sqrt(13);
export const AV: XY = [0, RV];
export const BV: XY = [-RV, 0];
export const CV: XY = [RV, 0];
export const PV: XY = [-5 / RV, -12 / RV];
export const PVp = rot(PV, AV, 90);
export const MV: XY = mid(PV, PVp);

export const VB: Map2 = { ox: 440, oy: 480, s: 84 };
export const VS: Map2 = { ox: 440, oy: 425, s: 72 };
export const VSp: Map2 = { ox: 390, oy: 470, s: 80 };
export const VV: Map2 = { ox: 360, oy: 470, s: 78 };
export const mapLerp = (a: Map2, b: Map2, t: number): Map2 => ({ ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, s: a.s + (b.s - a.s) * t });
export const smooth = (f: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (f - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ---------------------------------------------------------------- marks
/** Angle wedge arc at vertex v from direction a0 to a1 (maths degrees, counter-clockwise), radius rp px. */
export const Ang: React.FC<{ m: Map2; v: XY; a0: number; a1: number; rp?: number; color: string; w?: number; start: number; end?: number; label?: string; lsize?: number; ld?: number; fill?: boolean; op?: number; lo?: XY }> = ({ m, v, a0, a1: a1r, rp = 52, color, w = 8, start, end, label, lsize = 44, ld, fill, op = 1, lo }) => {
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
        {fill ? <path d={`M${x} ${y} L${p0[0]} ${p0[1]} A${rp} ${rp} 0 ${large} 0 ${p1[0]} ${p1[1]} Z`} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={w} strokeLinejoin="round" /> : <path d={`M${p0[0]} ${p0[1]} A${rp} ${rp} 0 ${large} 0 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />}
      </Svg>
      {label && <At m={m} p={v} dx={lo ? lo[0] : l * Math.cos((am * Math.PI) / 180)} dy={lo ? lo[1] : -l * Math.sin((am * Math.PI) / 180)} o={o} color={color} size={lsize}>{label}</At>}
    </>
  );
};

/** Arc of the circle (centre O, radius r) from a0 to a1 (maths degrees, ccw). */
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
/** Circle, triangle ABC, P with BP and PC, labels. Times default to "already there". */
export const Fig: React.FC<{ m: Map2; tTri?: number; tP?: number; t3?: number; t5?: number; tOut?: number; gAt?: number; pAt?: number; pd?: XY; ad?: XY; cd?: XY; n3?: XY; n5?: XY; noNums?: boolean; noP?: boolean; ink?: string }> = ({ m, tTri = -999, tP = -999, t3 = -999, t5 = -999, tOut = NEVER, gAt = NEVER, pAt = NEVER, pd = [-54, 8], ad = [52, 2], cd = [46, -6], n3 = [-48, 26], n5 = [36, 34], noNums, noP, ink = C.ink }) => (
  <>
    <Svg>
      <Pg m={m} pts={[A, B, Cc]} fill="rgba(12,194,129,0.18)" start={gAt} />
      <Pg m={m} pts={[B, Pt, Cc]} fill="rgba(123,97,255,0.18)" start={pAt} />
      <Circ m={m} c={O} r={R} color="#9aa3b2" w={6} start={-999} />
      <Ln m={m} a={A} b={B} color={ink} w={7} start={tTri} draw={14} />
      <Ln m={m} a={B} b={Cc} color={ink} w={7} start={tTri + 10} draw={14} />
      <Ln m={m} a={Cc} b={A} color={ink} w={7} start={tTri + 20} draw={14} />
      {!noP && <Ln m={m} a={B} b={Pt} color={ink} w={7} start={tP + 4} draw={10} />}
      {!noP && <Ln m={m} a={Pt} b={Cc} color={ink} w={7} start={tP + 8} draw={10} />}
      <Ln m={m} a={A} b={B} color={ink} w={13} start={tOut} draw={10} />
      <Ln m={m} a={B} b={Pt} color={ink} w={13} start={tOut + 10} draw={10} />
      <Ln m={m} a={Pt} b={Cc} color={ink} w={13} start={tOut + 20} draw={10} />
      <Ln m={m} a={Cc} b={A} color={ink} w={13} start={tOut + 30} draw={10} />
    </Svg>
    <Dt m={m} p={A} color={ink} r={10} start={tTri} ring={false} />
    <Dt m={m} p={B} color={ink} r={10} start={tTri + 10} ring={false} />
    <Dt m={m} p={Cc} color={ink} r={10} start={tTri + 20} ring={false} />
    {!noP && <Dt m={m} p={Pt} color={AMBER} r={13} start={tP} />}
    <At m={m} p={A} dx={ad[0]} dy={ad[1]} start={tTri} size={54}>A</At>
    <At m={m} p={B} dx={-46} dy={-6} start={tTri + 10} size={54}>B</At>
    <At m={m} p={Cc} dx={cd[0]} dy={cd[1]} start={tTri + 20} size={54}>C</At>
    {!noP && <At m={m} p={Pt} dx={pd[0]} dy={pd[1]} start={tP} size={54}>P</At>}
    {!noNums && <At m={m} p={mid(B, Pt)} dx={n3[0]} dy={n3[1]} start={t3} size={58} color={PURPLE}>3</At>}
    {!noNums && <At m={m} p={mid(Pt, Cc)} dx={n5[0]} dy={n5[1]} start={t5} size={58} color={PURPLE}>5</At>}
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
export const CH = ['\\dfrac{17\\sqrt3}{2}', '\\dfrac{49\\sqrt3}{4}', '16\\sqrt3', '\\dfrac{79\\sqrt3}{4}', '32\\sqrt3'];
export const Choices: React.FC<{ x: number; y: number; w: number; start?: (i: number) => number; size?: number; gap?: number; green?: number; greenT?: number; end?: number }> = ({ x, y, w, start = () => -999, size = 44, gap = 16, green, greenT = NEVER, end }) => {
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
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={isG ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

export { Chip, BLUE, GREEN };
