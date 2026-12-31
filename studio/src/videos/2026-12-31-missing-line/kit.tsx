import { interpolateColors, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';

// Amber = the line WE add, and nothing else. Blue = the length we want. Green = the familiar shape. Purple = a length we found.
export const AMB = '#f59e0b';
export const GRN = '#0cc281';
export const GRN_T = '#d0f2e5';
export const DKG = '#0a9f6a';
export const BLU = '#3b82f6';
export const BLU_T = '#dbe7fd';
export const PUR = '#7b61ff';
export const PUR_T = '#ddd6ff';
export const RED = C.red;

export type P = [number, number];
export type M = (p: P) => P;
/** Maths coordinates (y up) to screen. */
export const map = (ox: number, oy: number, k: number): M => (p) => [ox + k * p[0], oy - k * p[1]];
const xy = (p: P) => `${p[0].toFixed(3)} ${p[1].toFixed(3)}`;
export const line = (pts: P[]) => `M ${pts.map(xy).join(' L ')}`;
export const poly = (pts: P[]) => `${line(pts)} Z`;
export const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const mid = (a: P, b: P): P => lerp(a, b, 0.5);
const unit = (a: P, b: P): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
/** The point t of the way along ab, moved d px to its left (seen on screen, walking a → b). */
export const beside = (a: P, b: P, t: number, d: number): P => { const u = unit(a, b); const p = lerp(a, b, t); return [p[0] + u[1] * d, p[1] - u[0] * d]; };
export const mix = (p: number, a: string, b: string) => interpolateColors(p, [0, 1], [a, b]);
/** 1 from frame a to frame b, with short fades. */
export const span = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
/** 0 → 1 → 0 bump of `d` frames from t. */
export const pulse = (f: number, t: number, d = 24) => (f <= t || f >= t + d ? 0 : Math.sin((Math.PI * (f - t)) / d));

export const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => <Stage>{children}</Stage>;

export const T: React.FC<{ x?: number; y?: number; at?: P; s?: number; c?: string; o?: number; halo?: string; children: React.ReactNode }> = ({ x = 0, y = 0, at, s = 50, c = C.ink, o = 1, halo = C.bg, children }) =>
  o <= 0 ? null : (
    <text x={at ? at[0] : x} y={at ? at[1] : y} fontSize={s} fontWeight={900} fill={c} opacity={o} textAnchor="middle" dominantBaseline="central" stroke={halo} strokeWidth={8} strokeLinejoin="round" style={{ paintOrder: 'stroke' }}>{children}</text>
  );

export const Seg: React.FC<{ a: P; b: P; p?: number; c?: string; w?: number; dash?: boolean; o?: number }> = ({ a, b, p = 1, c = C.ink, w = 5, dash, o = 1 }) =>
  p <= 0 || o <= 0 ? null : <path d={line([a, lerp(a, b, p)])} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '16 13' : undefined} opacity={o} />;

export const Shape: React.FC<{ pts: P[]; fill?: string; c?: string; w?: number; o?: number; dash?: boolean }> = ({ pts, fill = 'none', c = 'none', w = 5, o = 1, dash }) =>
  o <= 0 ? null : <path d={poly(pts)} fill={fill} stroke={c} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash ? '16 13' : undefined} opacity={o} />;

export const Dot: React.FC<{ p: P; o?: number; c?: string; r?: number; ring?: number }> = ({ p, o = 1, c = C.ink, r = 11, ring = 0 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {ring > 0 && <circle cx={p[0]} cy={p[1]} r={r + 26 * ring} fill="none" stroke={c} strokeWidth={6} opacity={0.7 * ring} />}
      <circle cx={p[0]} cy={p[1]} r={r} fill={c} />
    </g>
  );

/** THE signature motion: the missing line draws itself a → b from frame `t`, dashed behind a pencil, then turns solid. */
export const Miss: React.FC<{ a: P; b: P; t: number; d?: number; w?: number; o?: number }> = ({ a, b, t, d = 20, w = 7, o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, d);
  if (p <= 0 || o <= 0) return null;
  const e = lerp(a, b, p);
  const solid = ease(f, t + d, 8);
  return (
    <g opacity={o}>
      <Seg a={a} b={e} c={AMB} w={w} dash o={1 - solid} />
      <Seg a={a} b={b} c={AMB} w={w} o={solid} />
      {solid < 1 && w > 5 && (
        <g transform={`translate(${e[0]} ${e[1]}) rotate(35)`} opacity={1 - solid}>
          <path d="M 0 0 L -9 -22 L 9 -22 Z" fill="#f3d9b1" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
          <path d="M -9 -22 H 9 V -66 H -9 Z" fill={C.ink} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

/** Right-angle mark at v between the directions to a and b. */
export const Corner: React.FC<{ v: P; a: P; b: P; s?: number; c?: string; o?: number; w?: number }> = ({ v, a, b, s = 26, c = C.ink, o = 1, w = 5 }) => {
  const [p, q] = [unit(v, a), unit(v, b)];
  return o <= 0 ? null : <path d={line([[v[0] + s * p[0], v[1] + s * p[1]], [v[0] + s * (p[0] + q[0]), v[1] + s * (p[1] + q[1])], [v[0] + s * q[0], v[1] + s * q[1]]])} fill="none" stroke={c} strokeWidth={w} opacity={o} />;
};
/** Equal-length tick across ab, at t of the way. */
export const Tick: React.FC<{ a: P; b: P; t?: number; o?: number; c?: string; n?: number; h?: number; w?: number }> = ({ a, b, t = 0.5, o = 1, c = C.ink, n = 1, h = 15, w = 6 }) => {
  const u = unit(a, b);
  const m = lerp(a, b, t);
  return o <= 0 ? null : (
    <g opacity={o}>
      {range(n).map((i) => {
        const k = (i - (n - 1) / 2) * 13;
        const [x, y] = [m[0] + u[0] * k, m[1] + u[1] * k];
        return <line key={i} x1={x - u[1] * h} y1={y + u[0] * h} x2={x + u[1] * h} y2={y - u[0] * h} stroke={c} strokeWidth={w} strokeLinecap="round" />;
      })}
    </g>
  );
};
/** Angle at v between the directions to a and b (the short way): a filled wedge, or just its arc with `open`. */
export const Wedge: React.FC<{ v: P; a: P; b: P; r: number; c: string; o?: number; open?: boolean; w?: number }> = ({ v, a, b, r, c, o = 1, open, w = 5 }) => {
  if (o <= 0) return null;
  const [p, q] = [unit(v, a), unit(v, b)];
  const arc = `${xy([v[0] + r * p[0], v[1] + r * p[1]])} A ${r} ${r} 0 0 ${p[0] * q[1] - p[1] * q[0] > 0 ? 1 : 0} ${xy([v[0] + r * q[0], v[1] + r * q[1]])}`;
  return open ? <path d={`M ${arc}`} fill="none" stroke={c} strokeWidth={w} opacity={o} /> : <path d={`M ${xy(v)} L ${arc} Z`} fill={c} opacity={o} />;
};
/** Dimension bar a–b with end marks and a label on it. */
export const Dim: React.FC<{ a: P; b: P; t: React.ReactNode; o?: number; c?: string; s?: number; w?: number; halo?: string }> = ({ a, b, t, o = 1, c = C.ink, s = 50, w = 4, halo }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <Seg a={a} b={b} c={C.muted} w={w} />
      <Tick a={a} b={b} t={0} c={C.muted} w={w} h={12} />
      <Tick a={a} b={b} t={1} c={C.muted} w={w} h={12} />
      <T at={mid(a, b)} s={s} c={c} halo={halo}><tspan stroke={halo ?? C.bg} strokeWidth={26}>{t}</tspan></T>
      <T at={mid(a, b)} s={s} c={c} halo={halo}>{t}</T>
    </g>
  );

export const Pill: React.FC<{ x: number; y: number; w?: number; t: React.ReactNode; color: string; o?: number; size?: number; solid?: boolean }> = ({ x, y, w, t, color, o = 1, size = 50, solid = true }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', opacity: o, background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '0 28px', fontSize: size, fontWeight: 900, lineHeight: 1.3 }}>{t}</div>
  );

const R3 = Math.sqrt(3);

// ================= the four figures: points from the given lengths, origins as in verify.py

// ---------- Q: rectangle in a quarter circle of radius 10; its free corner at angle `th`
export const RAD = 10;
export const TH = Math.atan2(6, 8);
export const quad = (th = TH) => ({ O: [0, 0], P: [RAD * Math.cos(th), 0], Q: [RAD * Math.cos(th), RAD * Math.sin(th)], R: [0, RAD * Math.sin(th)] }) as Record<'O' | 'P' | 'Q' | 'R', P>;
export const mQ = map(400, 760, 60);
export const FigQ: React.FC<{ m?: M; th?: number; green?: number; blue?: number; ten?: boolean; w?: number; fill?: string }> = ({ m = mQ, th = TH, green = 0, blue = 1, ten = true, w = 5, fill = C.card }) => {
  const q = quad(th);
  const [o, a, b] = [m([0, 0]), m([RAD, 0]), m([0, RAD])];
  const r = a[0] - o[0];
  const box = [q.O, q.P, q.Q, q.R].map(m);
  return (
    <>
      <path d={`M ${xy(o)} L ${xy(a)} A ${r} ${r} 0 0 0 ${xy(b)} Z`} fill={fill} stroke={C.ink} strokeWidth={w} strokeLinejoin="round" />
      <Shape pts={box} fill={GRN} o={0.18 * green} />
      <Shape pts={box} c={mix(green, C.ink, GRN)} w={w + 3 * green} />
      <Seg a={m(q.R)} b={m(q.P)} c={BLU} w={(9 * w) / 5 * blue} />
      {ten && <Dim a={[o[0], o[1] + 42]} b={[a[0], a[1] + 42]} t="10" s={54} />}
    </>
  );
};

// ---------- T: circles of radius 9 and 4 touch each other and a flat line
export const TT = { A: [0, 0], B: [Math.sqrt(13 ** 2 - 5 ** 2), 0], O1: [0, 9], O2: [Math.sqrt(13 ** 2 - 5 ** 2), 4], K: [0, 4] } as Record<'A' | 'B' | 'O1' | 'O2' | 'K', P>;
export const TOUCH: P = lerp(TT.O1, TT.O2, 9 / 13);
export const mT = map(460, 784, 36);

// ---------- H: A = 60°, B = D = 90°, BC = 10, CD = 4 (tip E)
export const HH = { A: [0, 0], B: [6 * R3, 0], C: [6 * R3, 10], D: [4 * R3, 12], E: [6 * R3, 18] } as Record<'A' | 'B' | 'C' | 'D' | 'E', P>;
export const mH = map(240, 820, 36);
export const FigH: React.FC<{ o?: number; fill?: string; ang?: number; cor?: number; ten?: number; four?: number }> = ({ o = 1, fill = BLU_T, ang = 1, cor = 1, ten = 1, four = 1 }) => {
  const [A, B, Cc, D] = [HH.A, HH.B, HH.C, HH.D].map(mH);
  return (
    <g opacity={o}>
      <Shape pts={[A, B, Cc, D]} fill={fill} c={C.ink} />
      <Wedge v={A} a={B} b={D} r={74} c={C.ink} open o={ang} />
      <T x={352} y={757} s={50} o={ang} halo="none">60°</T>
      <Corner v={B} a={A} b={Cc} o={cor} />
      <Corner v={D} a={A} b={Cc} o={cor} />
      <T x={660} y={640} s={54} o={ten}>10</T>
      <T at={beside(D, Cc, 0.5, 40)} s={54} o={four}>4</T>
      <T x={198} y={812}>A</T>
      <T x={654} y={812}>B</T>
      <T x={654} y={452}>C</T>
      <T x={448} y={366}>D</T>
    </g>
  );
};

// ---------- S: right angles at A and C, AB = AD, BC = 3, CD = 11
const S_ = (11 + 3) / 2;
export const SS = { A: [S_, S_], B: [0, 3], C: [0, 0], D: [11, 0], E: [0, S_], F: [S_, 0], M: [11 / 2, 0] } as Record<'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'M', P>;
export const mS = map(210, 690, 60);
export const FigS: React.FC<{ o?: number; m?: M; fill?: string; cor?: number; eq?: number; three?: number; eleven?: number; letters?: boolean; w?: number }> = ({ o = 1, m = mS, fill = C.card, cor = 1, eq = 1, three = 1, eleven = 1, letters = true, w = 5 }) => {
  const [A, B, Cc, D] = [SS.A, SS.B, SS.C, SS.D].map(m);
  return (
    <g opacity={o}>
      <Shape pts={[A, B, Cc, D]} fill={fill} c={C.ink} w={w} />
      <Corner v={A} a={B} b={D} o={cor} />
      <Corner v={Cc} a={B} b={D} o={cor} />
      <Tick a={A} b={B} o={eq} />
      <Tick a={A} b={D} o={eq} />
      <T x={B[0] - 42} y={(B[1] + Cc[1]) / 2 + 6} s={54} o={three}>3</T>
      <Dim a={[Cc[0], 798]} b={[D[0], 798]} t="11" s={54} o={eleven} />
      {letters && (
        <>
          <T x={A[0] + 34} y={A[1] - 30}>A</T>
          <T x={B[0] - 42} y={B[1] - 4}>B</T>
          <T x={Cc[0] - 42} y={Cc[1] + 8}>C</T>
          <T x={D[0] + 40} y={D[1]}>D</T>
        </>
      )}
    </g>
  );
};
