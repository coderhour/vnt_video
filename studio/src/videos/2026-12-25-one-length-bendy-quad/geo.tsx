import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMBER, At, Hatch, Ln, NEVER, P2, Dt, Pg, Svg, win, type Map2, type XY } from './parts';

export const R3 = Math.sqrt(3);
export const D: XY = [0, 0];
export const A: XY = [3 * R3, 0];
export const B: XY = [4 * R3, 4];
export const Cc: XY = [2.5 * R3, 7.5];
export const E: XY = [8 * R3, 0];
export const F: XY = [2 * R3, 6];
export const G: XY = [4 * R3, 0];
// variant (right angles at B and D, BD = 10)
export const VD: XY = [0, 0];
export const VA: XY = [4.5, 0];
export const VB_: XY = [5 * Math.SQRT2, 5 * Math.SQRT2];
export const VC: XY = [0, 10 * Math.SQRT2 - 4.5];
export const VE: XY = [10 * Math.SQRT2, 0];

export const MQ: Map2 = { ox: 110, oy: 770, s: 80 };
export const MS: Map2 = { ox: 120, oy: 590, s: 60 };
export const MV: Map2 = { ox: 120, oy: 685, s: 55 };
export const mapLerp = (a: Map2, b: Map2, t: number): Map2 => ({ ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, s: a.s + (b.s - a.s) * t });
export const smooth = (f: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (f - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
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
export const GREEN = '#0cc281';

/** Angle wedge arc at vertex v from direction a0 to a1 (maths degrees, ccw), radius rp px. */
export const Ang: React.FC<{ m: Map2; v: XY; a0: number; a1: number; rp?: number; color: string; w?: number; start: number; end?: number; label?: string; lsize?: number; ld?: number; fill?: boolean; op?: number; lo?: [number, number]; dash?: string }> = ({ m, v, a0, a1: a1r, rp = 52, color, w = 8, start, end, label, lsize = 48, ld, fill, op = 1, lo, dash }) => {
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
        {fill ? <path d={`M${x} ${y} L${p0[0]} ${p0[1]} A${rp} ${rp} 0 ${large} 0 ${p1[0]} ${p1[1]} Z`} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={w} strokeLinejoin="round" /> : <path d={`M${p0[0]} ${p0[1]} A${rp} ${rp} 0 ${large} 0 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />}
      </Svg>
      {label && <At m={m} p={v} dx={lo ? lo[0] : l * Math.cos((am * Math.PI) / 180)} dy={lo ? lo[1] : -l * Math.sin((am * Math.PI) / 180)} o={o} color={color} size={lsize}>{label}</At>}
    </>
  );
};

/** Arc of the circle (centre c, radius r in maths units) from a0 to a1 (maths degrees, ccw). */
export const ArcOn: React.FC<{ m: Map2; c: XY; r: number; a0: number; a1: number; color: string; w?: number; start: number; end?: number; op?: number; dash?: string }> = ({ m, c, r, a0, a1, color, w = 10, start, end, op = 1, dash }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0) return null;
  const [x, y] = P2(m, c);
  const rp = r * m.s;
  const pt = (a: number): XY => [x + rp * Math.cos((a * Math.PI) / 180), y - rp * Math.sin((a * Math.PI) / 180)];
  const p0 = pt(a0), p1 = pt(a1);
  return (
    <Svg o={o}>
      <path d={`M${p0[0]} ${p0[1]} A${rp} ${rp} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} 0 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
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

/** Small padlock at a maths point (+ px offset). */
export const Lock: React.FC<{ m: Map2; p: XY; dx?: number; dy?: number; start: number }> = ({ m, p, dx = 0, dy = 0, start }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0) return null;
  const [x, y] = P2(m, p);
  return (
    <svg style={{ position: 'absolute', left: x + dx - 22, top: y + dy - 26, zIndex: 3, transform: `scale(${s})` }} width={44} height={52} viewBox="0 0 44 52">
      <path d="M11 24 V16 a11 11 0 0 1 22 0 V24" fill="none" stroke="#475569" strokeWidth={6} />
      <rect x={4} y={22} width={36} height={26} rx={6} fill={AMBER} stroke="#475569" strokeWidth={4} />
    </svg>
  );
};

export type Pts = { D: XY; A: XY; B: XY; C: XY };
export const MAINP: Pts = { D, A, B, C: Cc };
export const VARP: Pts = { D: VD, A: VA, B: VB_, C: VC };
/** Main quad with A, C sliding along rays DA, DC when `a` != 3√3 (D, B, the clues stay). */
export const morphP = (a: number): Pts => {
  const dc = 8 * R3 - a;
  return { D, A: [a, 0], B, C: [dc / 2, (dc * R3) / 2] };
};

/** The quadrilateral: outline, dots, letters, ticks on AB and BC, dashed BD with its label, optional 120/60 arcs. */
export const Quad: React.FC<{ m: Map2; P?: Pts; eight?: string; angs?: [number, number] | null; tTick?: number; trace?: number; tint?: number; lw?: number; labels?: boolean; noEight?: boolean; eightAt?: number; lock?: boolean; cd?: [number, number] }> = ({ m, P = MAINP, eight = '8', angs = [-999, -999], tTick = -999, trace = -999, tint = NEVER, lw = 7, labels = true, noEight, eightAt = -999, cd }) => {
  const f = useCurrentFrame();
  const ink = C.ink;
  const isMain = P === MAINP || P.B === B;
  const trc = ease(f, trace, 40);
  void trc;
  return (
    <>
      <Svg>
        <Pg m={m} pts={[P.D, P.A, P.B, P.C]} fill="rgba(123,97,255,0.16)" start={tint} />
        <Ln m={m} a={P.D} b={P.A} color={ink} w={lw} start={trace} draw={14} />
        <Ln m={m} a={P.A} b={P.B} color={ink} w={lw} start={trace + 8} draw={14} />
        <Ln m={m} a={P.B} b={P.C} color={ink} w={lw} start={trace + 16} draw={14} />
        <Ln m={m} a={P.C} b={P.D} color={ink} w={lw} start={trace + 24} draw={14} />
        {!noEight && <Ln m={m} a={P.B} b={P.D} color={ink} w={6} dash="14 10" start={eightAt} draw={14} />}
        <Hatch m={m} a={P.A} b={P.B} color={C.red} start={tTick} />
        <Hatch m={m} a={P.B} b={P.C} color={C.red} start={tTick} />
      </Svg>
      {[P.D, P.A, P.B, P.C].map((p, i) => <Dt key={i} m={m} p={p} color={ink} r={10} start={trace + 8 * i} ring={false} />)}
      {labels && (
        <>
          <At m={m} p={P.D} dx={-46} dy={34} start={trace} size={56}>D</At>
          <At m={m} p={P.A} dx={0} dy={50} start={trace + 8} size={56}>A</At>
          <At m={m} p={P.B} dx={48} dy={-4} start={trace + 16} size={56}>B</At>
          <At m={m} p={P.C} dx={cd ? cd[0] : isMain ? 0 : -48} dy={cd ? cd[1] : isMain ? -48 : -8} start={trace + 24} size={56}>C</At>
        </>
      )}
      {!noEight && <At m={m} p={mid(P.B, P.D)} dx={24} dy={42} start={eightAt} size={60} color={ink}>{eight}</At>}
      {angs && <Ang m={m} v={P.B} a0={dir(P.B, P.C)} a1={dir(P.B, P.A)} rp={52} color={AMBER} start={angs[0]} label="120°" ld={104} />}
      {angs && <Ang m={m} v={P.D} a0={dir(P.D, P.A)} a1={dir(P.D, P.C)} rp={64} color={AMBER} start={angs[1]} label="60°" ld={120} />}
    </>
  );
};

export const CH = ['\\dfrac{16\\sqrt3}{3}', '8\\sqrt3', '16\\sqrt3', '\\dfrac{64\\sqrt3}{3}', '32\\sqrt3'];
export const Choices: React.FC<{ x: number; y: number; w: number; size?: number; gap?: number; green?: number; greenT?: number; end?: number }> = ({ x, y, w, size = 48, gap = 16, green, greenT = NEVER, end }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  const eo = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (eo <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, opacity: eo }}>
      {CH.map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ transform: `scale(${isG ? 1 + 0.08 * Math.sin(g * Math.PI) : 1})`, display: 'flex', alignItems: 'center', background: isG ? C.green : C.card, color: isG ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px 14px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={isG ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

/**
 * Triangle ABD (green, fixed) and triangle BCD (purple) spun `spin`° ccw about B (t = 0..1).
 * A faint dashed ghost of BCD stays. `eAt`: frame E appears; `seam`: 0..1 how much of AB is faded;
 * `bold`: frame the bold D-A-E line draws; `outAt`: frame the bold outline D-B-E draws.
 */
export const SpinFig: React.FC<{ m: Map2; t: number; spin?: number; Dp?: XY; Ap?: XY; Bp?: XY; Cp?: XY; gap?: number; eAt?: number; seam?: number; bold?: number; outAt?: number; eightAt?: number; noLetters?: boolean; cLabel?: boolean; lab?: string; fillO?: number }> = ({ m, t, spin = 120, Dp = D, Ap = A, Bp = B, Cp = Cc, gap = 0, eAt = NEVER, seam = 0, bold = NEVER, outAt = NEVER, eightAt = NEVER, noLetters, cLabel = true, lab = '8', fillO = 1 }) => {
  const f = useCurrentFrame();
  const Cs = rot(Cp, Bp, spin * t), Ds = rot(Dp, Bp, spin * t);
  const Ep = rot(Dp, Bp, spin);
  const u = unit(Dp, Bp);
  const off = (p: XY, s: number): XY => [p[0] + u[0] * s, p[1] + u[1] * s];
  const px = (q: XY) => P2(m, q).join(',');
  const sm = seam;
  const landed = t >= 0.999;
  const eo = ease(f, eAt, 8);
  return (
    <>
      <Svg>
        <polygon points={[off(Dp, -gap), off(Ap, -gap), off(Bp, -gap)].map(px).join(' ')} fill={`rgba(12,194,129,${0.26 * fillO})`} stroke="none" />
        <polygon points={[Bp, Cp, Dp].map(px).join(' ')} fill="none" stroke="#64748b" strokeWidth={5} strokeDasharray="10 9" opacity={t > 0.01 ? 0.6 : 0} strokeLinejoin="round" />
        <polygon points={[off(Bp, gap), off(Cs, gap), off(Ds, gap)].map(px).join(' ')} fill={`rgba(123,97,255,${0.28 * fillO})`} stroke={PURPLE_} strokeWidth={7} strokeLinejoin="round" />
        <Ln m={m} a={Dp} b={Ap} color={C.ink} w={7} start={-999} />
        <Ln m={m} a={Bp} b={Dp} color={C.ink} w={6} dash="14 10" start={-999} />
        <Ln m={m} a={Ap} b={Bp} color={C.ink} w={7 - 4.5 * sm} start={-999} op={1 - 0.8 * sm} />
        {t < 0.001 && <Ln m={m} a={Bp} b={Cp} color={C.ink} w={7} start={-999} />}
        {t < 0.001 && <Ln m={m} a={Cp} b={Dp} color={C.ink} w={7} start={-999} />}
        <Ln m={m} a={Bp} b={Ep} color={C.ink} w={6} dash="14 10" start={eAt} draw={14} />
        <Ln m={m} a={Dp} b={Ap} color={C.ink} w={14} start={bold} draw={14} />
        <Ln m={m} a={Ap} b={Ep} color={C.ink} w={14} start={bold + 12} draw={14} />
        <Ln m={m} a={Dp} b={Bp} color={C.ink} w={14} start={outAt} draw={12} />
        <Ln m={m} a={Bp} b={Ep} color={C.ink} w={14} start={outAt + 8} draw={12} />
        <Ln m={m} a={Ep} b={Dp} color={C.ink} w={14} start={outAt + 16} draw={12} />
        <Hatch m={m} a={Ap} b={Bp} color={C.red} start={-999} />
        <Hatch m={m} a={Bp} b={Cs} color={C.red} start={-999} />
      </Svg>
      <Dt m={m} p={Dp} color={C.ink} r={10} start={-999} ring={false} />
      <Dt m={m} p={Ap} color={C.ink} r={10} start={-999} ring={false} />
      <Dt m={m} p={Bp} color={C.ink} r={10} start={-999} ring={false} />
      <Dt m={m} p={Ep} color={C.ink} r={10} start={eAt} ring={false} />
      {!noLetters && (
        <>
          <At m={m} p={Dp} dx={-46} dy={34} size={56}>D</At>
          <At m={m} p={Ap} dx={-6} dy={52} size={56} o={landed && eo > 0.5 ? 0.9 : 1}>A</At>
          <At m={m} p={Bp} dx={48} dy={-30} size={56}>B</At>
          {cLabel && !landed && <At m={m} p={Cs} dx={50} dy={-4} size={56}>C</At>}
          {t > 0.01 && t < 0.999 && null}
          {cLabel && t > 0.01 && <At m={m} p={Cp} dx={50} dy={-4} size={50} color="#94a3b8" o={0.8}>C</At>}
          <At m={m} p={Ep} dx={40} dy={48} start={eAt} size={56}>E</At>
        </>
      )}
      {eightAt < NEVER && (
        <>
          <At m={m} p={mid(Bp, Dp)} dx={-34} dy={-30} start={eightAt} size={60}>{lab}</At>
          <At m={m} p={mid(Bp, Ep)} dx={34} dy={-30} start={eightAt + 20} size={60}>{lab}</At>
        </>
      )}
    </>
  );
};
const PURPLE_ = '#7b61ff';
