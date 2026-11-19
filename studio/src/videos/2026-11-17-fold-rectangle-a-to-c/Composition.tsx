import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-17-fold-rectangle-a-to-c';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up; 1 unit = 18 px) ----------
type Mp = (x: number, y: number) => Pt;
const mkMap = (ox: number, oy: number, k: number): Mp => (x, y) => [ox + k * x, oy - k * y];
type Dims = { W: number; H: number; E: Pt; F: Pt; Dp: Pt };
const MAIN: Dims = { W: 32, H: 24, E: [25, 0], F: [7, 24], Dp: [8.96, 30.72] };
const VAR: Dims = { W: 18, H: 12, E: [13, 0], F: [5, 12], Dp: [6.92, 16.62] };
const M0 = mkMap(130, 700, 18);
const MV = mkMap(150, 700, 28);
const PA = 860;
const INK2 = '#5b6b8c';

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
const unit = (p: Pt, q: Pt): Pt => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
};
const rotv = (v: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
};
const rotAbout = (p: Pt, c: Pt, deg: number): Pt => {
  const v = rotv([p[0] - c[0], p[1] - c[1]], deg);
  return [c[0] + v[0], c[1] + v[1]];
};
const dpath = (pts: Pt[]) => `M ${pts.map((q) => q.join(' ')).join(' L ')} Z`;
const pulse = (f: number, s: number, d = 24) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};
/** Piecewise eased keyframes: kf(f, [[frame, value], ...]). */
const kf = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    if (f < pts[i + 1][0]) return interpolate(f, [pts[i][0], pts[i + 1][0]], [pts[i][1], pts[i + 1][1]], { ...clamp, easing: Easing.bezier(0.33, 0, 0.2, 1) });
  }
  return pts[pts.length - 1][1];
};
// ease in/out windows
const win = (f: number, a: number, b: number, d = 10) => ease(f, a, d) * fadeTo(f, b, 0, d);

// ---------- drawing helpers ----------
const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 52, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; progress?: number; opacity?: number; dashed?: boolean }> = ({ a, b, color, width = 9, progress = 1, opacity = 1, dashed }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * progress} y2={a[1] + (b[1] - a[1]) * progress} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} strokeDasharray={dashed ? '16 12' : undefined} />
  );

const Fill: React.FC<{ pts: Pt[]; color: string; o: number; stroke?: string; sw?: number }> = ({ pts, color, o, stroke, sw = 6 }) =>
  o <= 0 ? null : (
    <g>
      <path d={dpath(pts)} fill={color} fillOpacity={o} />
      {stroke && <path d={dpath(pts)} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={Math.min(1, o * 4)} />}
    </g>
  );

/** Equal-length tick marks across the middle of segment a-b. */
const Ticks: React.FC<{ a: Pt; b: Pt; n?: number; color: string; opacity?: number; at?: number }> = ({ a, b, n = 1, color, opacity = 1, at: t = 0.5 }) => {
  if (opacity <= 0) return null;
  const u = unit(a, b);
  const nv: Pt = [-u[1], u[0]];
  const c = lerp(a, b, t);
  return (
    <g stroke={color} strokeWidth={7} strokeLinecap="round" opacity={opacity}>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 16;
        const p: Pt = [c[0] + u[0] * o, c[1] + u[1] * o];
        return <line key={i} x1={p[0] - nv[0] * 15} y1={p[1] - nv[1] * 15} x2={p[0] + nv[0] * 15} y2={p[1] + nv[1] * 15} />;
      })}
    </g>
  );
};

/** Right-angle square at corner p between the directions toward a and b (pixels). */
const RightMark: React.FC<{ p: Pt; a: Pt; b: Pt; size?: number; color?: string; opacity?: number }> = ({ p, a, b, size = 34, color = C.ink, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const u = unit(p, a);
  const v = unit(p, b);
  const P1 = [p[0] + size * u[0], p[1] + size * u[1]];
  const P2 = [p[0] + size * (u[0] + v[0]), p[1] + size * (u[1] + v[1])];
  const P3 = [p[0] + size * v[0], p[1] + size * v[1]];
  return <path d={`M ${P1.join(' ')} L ${P2.join(' ')} L ${P3.join(' ')}`} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" opacity={opacity} />;
};

const Arc: React.FC<{ p: Pt; a: Pt; b: Pt; r?: number; color?: string; opacity?: number }> = ({ p, a, b, r = 80, color = C.red, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const u = unit(p, a);
  const v = unit(p, b);
  const cross = u[0] * v[1] - u[1] * v[0];
  return <path d={`M ${p[0] + r * u[0]} ${p[1] + r * u[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${p[0] + r * v[0]} ${p[1] + r * v[1]}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" opacity={opacity} />;
};

/** Bracket beside a stretch a-b: the line sits `d` px out along n, end ticks point back, label beyond. */
const Brace: React.FC<{ a: Pt; b: Pt; n: Pt; d: number; label: string; color: string; opacity: number; size?: number }> = ({ a, b, n, d, label, color, opacity, size = 54 }) => {
  if (opacity <= 0) return null;
  const q = (p: Pt, t: number): string => `${p[0] + n[0] * t} ${p[1] + n[1] * t}`;
  const m = mid(a, b);
  return (
    <g opacity={opacity}>
      <path d={`M ${q(a, d - 16)} L ${q(a, d)} L ${q(b, d)} L ${q(b, d - 16)}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Label p={[m[0] + n[0] * (d + 38), m[1] + n[1] * (d + 38)]} text={label} color={color} size={size} />
    </g>
  );
};

/** Curved arrow from a to b bulging toward `bulge`, drawn on as progress goes 0 to 1. */
const CurveArrow: React.FC<{ a: Pt; b: Pt; ctrl: Pt; progress: number; color: string; opacity?: number }> = ({ a, b, ctrl, progress, color, opacity = 1 }) => {
  if (progress <= 0 || opacity <= 0) return null;
  const d = `M ${a.join(' ')} Q ${ctrl.join(' ')} ${b.join(' ')}`;
  const tip = unit(ctrl, b);
  const h = (s: number) => rotv(tip, 180 + s);
  const hp = (s: number): string => `${b[0] + h(s)[0] * 34} ${b[1] + h(s)[1] * 34}`;
  return (
    <g opacity={opacity} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />
      {progress > 0.95 && <path d={`M ${hp(28)} L ${b.join(' ')} L ${hp(-28)}`} />}
    </g>
  );
};

const XMark: React.FC<{ p: Pt; size?: number; opacity: number }> = ({ p, size = 60, opacity }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity} stroke={C.red} strokeWidth={13} strokeLinecap="round">
      <line x1={p[0] - size / 2} y1={p[1] - size / 2} x2={p[0] + size / 2} y2={p[1] + size / 2} />
      <line x1={p[0] + size / 2} y1={p[1] - size / 2} x2={p[0] - size / 2} y2={p[1] + size / 2} />
    </g>
  );

const Ring: React.FC<{ p: Pt; r?: number; color: string; opacity: number; dashed?: boolean }> = ({ p, r = 50, color, opacity, dashed }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={opacity} strokeDasharray={dashed ? '12 10' : undefined} />;

// ---------- the figure ----------
const OFF: Record<string, Pt> = { A: [-38, 44], B: [38, 44], C: [40, -34], D: [-40, -34], E: [38, -34], F: [0, -48], M: [50, 2], G: [42, -40] };

type FigProps = {
  m: Mp;
  d?: Dims;
  /** 0 = flat, 1 = A folded onto C */
  fold?: number;
  /** draw-on progress of the dashed crease E-F */
  crease?: number;
  letters?: number;
  /** opacity of the side-length labels (W under AB, H right of BC) */
  sw?: number;
  sh?: number;
  lab?: { E?: number; F?: number; M?: number; G?: number };
  /** half-turn about the centre, degrees (moves the letters; a ghost copy of the rectangle and crease spins too) */
  spin?: number;
  size?: number;
  under?: React.ReactNode;
  children?: React.ReactNode;
};

/** Scale of the spinning copy: 1 at 0 and 180 degrees, 0.75 at 90. */
const spinShrink = (spin: number) => 1 - 0.25 * Math.sin((Math.PI * spin) / 180) ** 2;

const Fig: React.FC<FigProps> = ({ m, d = MAIN, fold = 0, crease = 1, letters = 1, sw = 1, sh = 1, lab = {}, spin = 0, size = 52, under, children }) => {
  const A = m(0, 0);
  const B = m(d.W, 0);
  const Cc = m(d.W, d.H);
  const D = m(0, d.H);
  const E = m(...d.E);
  const F = m(...d.F);
  const Dp = m(...d.Dp);
  const Mc = m(d.W / 2, d.H / 2);
  const Ap = lerp(A, Cc, fold);
  const Dt = lerp(D, Dp, fold);
  const spinO = Math.sin((Math.PI * spin) / 180);
  const shrink = spinShrink(spin);
  const pos = (name: string, p: Pt): Pt => {
    const v = rotv([p[0] - Mc[0], p[1] - Mc[1]], spin);
    const q: Pt = [Mc[0] + v[0] * shrink, Mc[1] + v[1] * shrink];
    const o = rotv(OFF[name], spin);
    return [q[0] + o[0], q[1] + o[1]];
  };
  const ghost = Math.min(1, Math.abs(spinO) * 2.2) * 0.8;
  const named: [string, Pt, number][] = [
    ['A', A, letters],
    ['B', B, letters],
    ['C', Cc, letters],
    ['D', D, letters],
    ['E', E, lab.E ?? 0],
    ['F', F, lab.F ?? 0],
  ];
  return (
    <g>
      <path d={dpath([A, B, Cc, D])} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      {under}
      {fold > 0 && (
        <>
          <path d={dpath([A, E, F, D])} fill={C.bg} fillOpacity={Math.min(1, fold * 5)} stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" opacity={Math.min(1, fold * 5)} />
          <path d={dpath([Ap, E, F, Dt])} fill={fold < 0.5 ? C.amber : C.blue} fillOpacity={0.4} stroke={fold < 0.5 ? C.amber : C.blue} strokeWidth={8} strokeLinejoin="round" />
        </>
      )}
      <Seg a={E} b={F} color={C.primary} width={10} progress={crease} dashed />
      {ghost > 0.02 && (
        <g opacity={ghost} stroke={C.violet} strokeWidth={8} fill="none" strokeLinejoin="round" transform={`translate(${Mc[0]} ${Mc[1]}) rotate(${spin}) scale(${shrink}) translate(${-Mc[0]} ${-Mc[1]})`}>
          <path d={dpath([A, B, Cc, D])} />
          <line x1={E[0]} y1={E[1]} x2={F[0]} y2={F[1]} strokeDasharray="14 10" />
        </g>
      )}
      {children}
      <Label p={[m(d.W / 2, 0)[0], m(d.W / 2, 0)[1] + 50]} text={String(d.W)} opacity={sw} size={size} />
      <Label p={[m(d.W, d.H / 2)[0] + 54, m(d.W, d.H / 2)[1]]} text={String(d.H)} opacity={sh} size={size} />
      {named.map(([n, p, o]) => {
        const q = pos(n, p);
        return <Label key={n} p={q} text={n} opacity={o} size={size} />;
      })}
      <Label p={pos('M', Mc)} text="M" opacity={lab.M ?? 0} size={size} color={C.violet} />
      <Label p={pos('G', m(7, 0))} text="G" opacity={lab.G ?? 0} size={size} />
    </g>
  );
};

// ---------- HTML helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, end, x = PA, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.violet, size = 40, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <Pill x={x} y={y} color={color} style={{ ...s, opacity: o, fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};

/** White note card. */
const Note: React.FC<{ x?: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x = PA, y, start, end, size = 52, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: C.card, borderRadius: 28, padding: '16px 36px', fontSize: size, fontWeight: 800, color, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...s, opacity: o }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; w?: number; text: string; start: number; sub?: string }> = ({ x, y, w = 520, text, start, sub }) => {
  const f = useCurrentFrame();
  const s = Math.max(0, Math.min(1, (f - start) / 12));
  const sc = s < 1 ? 0.6 + 0.4 * s + 0.12 * Math.sin(s * Math.PI) : 1 + 0.04 * Math.max(0, 1 - (f - start - 12) / 10);
  if (s <= 0) return null;
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <div style={{ position: 'absolute', left: x - w / 2, top: y - 70, width: w, height: 140, borderRadius: 70, background: C.green, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, transform: `scale(${sc})`, opacity: s, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
        {sub && <div style={{ fontSize: 38, lineHeight: 1 }}>{sub}</div>}
        <div style={{ fontSize: 84, lineHeight: 1 }}>{text}</div>
      </div>
    </>
  );
};

const XIcon: React.FC<{ opacity: number }> = ({ opacity }) =>
  opacity <= 0 ? null : (
    <svg width={64} height={64} viewBox="0 0 64 64" style={{ opacity, marginLeft: 22 }}>
      <g stroke={C.red} strokeWidth={13} strokeLinecap="round">
        <line x1={10} y1={10} x2={54} y2={54} />
        <line x1={54} y1={10} x2={10} y2={54} />
      </g>
    </svg>
  );

const Check: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start) }}>
      <circle cx={27} cy={27} r={27} fill={C.primary} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Header: React.FC<{ text: string; start: number; end?: number; cross?: number }> = ({ text, start, end, cross = 0 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PA, top: 130, display: 'flex', alignItems: 'center', ...s, opacity: o }}>
      <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '10px 32px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</div>
      <XIcon opacity={cross} />
    </div>
  );
};

// ---------- shared math points (pixels) ----------
const P = {
  A: M0(0, 0),
  B: M0(32, 0),
  C: M0(32, 24),
  D: M0(0, 24),
  E: M0(25, 0),
  F: M0(7, 24),
  M: M0(16, 12),
  G: M0(7, 0),
};

/** The solution-1 overlay: AE = x / 25, EC, EB, tint, right angle. All opacities 0..1. */
const Sol1Marks: React.FC<{ ae?: string; eb?: string; ec?: string; aeO?: number; ebO?: number; ecO?: number; ticksO?: number; tintO?: number; rightO?: number; legO?: number }> = ({
  ae = 'x', eb = '32−x', ec = 'x', aeO = 0, ebO = 0, ecO = 0, ticksO = 0, tintO = 0, rightO = 0, legO = 0,
}) => (
  <g>
    <Fill pts={[P.E, P.B, P.C]} color={C.primary} o={0.15 * tintO} />
    <Seg a={P.E} b={P.C} color={C.violet} width={9} progress={ecO} />
    <Seg a={P.E} b={P.B} color={C.amber} width={14} opacity={legO} />
    <Seg a={P.B} b={P.C} color={C.amber} width={14} opacity={legO} />
    <Ticks a={P.A} b={P.E} n={2} color={C.violet} opacity={ticksO} />
    <Ticks a={P.E} b={P.C} n={2} color={C.violet} opacity={ticksO * ecO} />
    <RightMark p={P.B} a={P.E} b={P.C} color={C.ink} opacity={rightO} />
    <Brace a={P.A} b={P.E} n={[0, 1]} d={48} label={ae} color={C.primary} opacity={aeO} size={ae.length > 1 ? 54 : 58} />
    <Brace a={P.E} b={P.B} n={[0, 1]} d={48} label={eb} color={C.amber} opacity={ebO} size={eb.length > 2 ? 48 : 54} />
    <Label p={[mid(P.E, P.C)[0] - 76, mid(P.E, P.C)[1]]} text={ec} color={C.violet} opacity={ecO > 0.9 ? 1 : 0} size={54} />
  </g>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (t: number) => at(scene, 0, t);
  const fold = kf(f, [[T(0.0), 0], [T(0.24), 1], [T(0.3), 1], [T(0.43), 0]]);
  const crease = ease(f, T(0.12), 14);
  const diag = ease(f, T(0.46), 12);
  const nope = ease(f, T(0.5), 8);
  const corners = pulse(f, T(0.66), 40);
  const arrowO = 1 - ease(f, T(0.27), 8);
  return (
    <>
      <Stage>
        <Fig m={M0} fold={fold} crease={crease} sw={0} sh={0}>
          <Seg a={P.A} b={P.C} color={INK2} width={9} opacity={0.5 * diag} progress={diag} />
          <Seg a={P.B} b={P.D} color={INK2} width={9} opacity={0.5 * diag} progress={diag} />
          <XMark p={lerp(P.A, P.C, 0.22)} size={44} opacity={nope} />
          <XMark p={lerp(P.B, P.D, 0.22)} size={44} opacity={nope} />
          {[P.A, P.B, P.C, P.D].map((q, i) => (
            <Ring key={i} p={q} r={30 + 10 * corners} color={C.amber} opacity={corners} />
          ))}
        </Fig>
        <CurveArrow a={[P.A[0] + 30, P.A[1] - 40]} b={[P.C[0] - 40, P.C[1] + 20]} ctrl={[P.A[0] + 120, P.C[1] - 90]} progress={ease(f, T(0.02), 14)} color={C.primary} opacity={arrowO} />
      </Stage>
      <div style={{ position: 'absolute', left: PA, top: 250, whiteSpace: 'nowrap', fontSize: 100, fontWeight: 900, ...fadeUp(f, T(0.02)) }}>Fold A onto C</div>
      <Note y={430} start={T(0.46)} size={64} color={C.red}>Not a diagonal!</Note>
      <Note y={580} start={T(0.68)} size={64} color={C.amber}>Misses every corner</Note>
    </>
  );
};

const CHOICE_VALUES = ['15', '20', '24', '30', '40'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bump = (i: number) => pulse(f, at(scene, 4, 0.2 + i * 0.15), 16);
  const fold = kf(f, [[at(scene, 2, 0.15), 0], [at(scene, 2, 0.6), 1], [at(scene, 2, 0.86), 1], [at(scene, 3, 0.0), 0]]);
  const sideO = ease(f, at(scene, 1, 0.55), 10);
  const hot = pulse(f, at(scene, 3, 0.3), 50);
  const crease = ease(f, at(scene, 0, 0.1), 14);
  return (
    <>
      <Stage>
        <Fig m={M0} fold={fold} crease={crease} sw={sideO} sh={sideO}>
          <Seg a={P.E} b={P.F} color={C.amber} width={20} opacity={0.8 * hot} />
          <Ring p={P.A} r={46} color={C.amber} opacity={pulse(f, at(scene, 1, 0.5), 30)} />
        </Fig>
      </Stage>
      <Label2 p={[mid(P.E, P.F)[0] + 70, mid(P.E, P.F)[1] + 10]} start={at(scene, 3, 0.45)}>fold line = ?</Label2>
      <Pill x={PA} y={110} color={C.violet} style={{ ...fadeUp(f, 0), fontSize: 34 }}>AMC 8-style</Pill>
      <div style={{ position: 'absolute', left: PA, top: 180, width: 960, background: C.card, borderRadius: 32, padding: '26px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.42, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        Rectangle ABCD has <Mark on={at(scene, 1, 0.25)}><span style={{ whiteSpace: 'nowrap' }}>AB = 32</span></Mark> and <Mark on={at(scene, 1, 0.6)}><span style={{ whiteSpace: 'nowrap' }}>BC = 24</span></Mark>. It is <Mark on={at(scene, 2, 0.2)}>folded along a straight line</Mark> so that corner A lands exactly on corner C. <Mark on={at(scene, 3, 0.1)}>What is the length of the fold line?</Mark>
      </div>
      <div style={{ position: 'absolute', left: PA, top: 690, display: 'flex', gap: 18, ...fadeUp(f, 2) }}>
        {CHOICE_VALUES.map((v, i) => (
          <div key={v} style={{ background: bump(i) > 0.05 ? C.primarySoft : C.card, border: `4px solid ${bump(i) > 0.05 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '10px 20px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.12 * bump(i)})` }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        ))}
      </div>
    </>
  );
};

/** Plain text tag in absolute pixels, centred. */
const Label2: React.FC<{ p: Pt; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ p, start, end, color = C.violet, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', opacity: o, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, background: C.card, borderRadius: 18, padding: '4px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.1)' }}>
      {children}
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const touch = ease(f, at(scene, 0, 0.1), 20);
  const crs = pulse(f, at(scene, 0, 0.55), 80);
  return (
    <>
      <Stage>
        <Fig m={M0}>
          <Seg a={P.A} b={P.C} color={C.violet} width={7} progress={touch} dashed opacity={0.8} />
          <Ring p={P.A} r={46} color={C.violet} opacity={touch} />
          <Ring p={P.C} r={46} color={C.violet} opacity={touch} />
          <Seg a={P.E} b={P.F} color={C.amber} width={22} opacity={0.85 * crs} />
        </Fig>
      </Stage>
      <Chip x={PA} y={200} start={at(scene, 0, 0.1)} color={C.violet}>A touches C</Chip>
      <Eq y={340} start={at(scene, 0, 0.55)} tex="\text{fold line} = \,?" size={72} color={C.primary} />
    </>
  );
};

const makePause = (fig: React.ReactNode, tex: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>{fig}</Stage>
      <div style={{ position: 'absolute', left: PA, top: 140, whiteSpace: 'nowrap', ...fadeUp(f, 6) }}>
        <Tex tex={tex} size={72} />
      </div>
      <Countdown scene={scene} seconds={5} x={1420} y={540} tick={TICK} />
    </>
  );
};

// ----- Solution 1 -----

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  // L0: Welcome back! / points on the crease don't move / so each is as far from A as from C
  const fold = kf(f, [[T(0, 0.12), 0], [T(0, 0.4), 1], [T(0, 0.52), 1], [T(0, 0.6), 0]]);
  const X: Pt = M0(10, 20);
  const eqO = win(f, T(0, 0.64), T(1, 0.1), 12);
  const eO = ease(f, T(1, 0.35), 10);
  const aeO = ease(f, T(1, 0.6), 10);
  const ecO = ease(f, T(2, 0.15), 22);
  const ebO = ease(f, T(2, 0.55), 10);
  const sideO = 1 - ease(f, T(1, 0.55), 8);
  const tint = ease(f, T(3, 0.1), 14);
  const legs = pulse(f, T(3, 0.5), 50);
  return (
    <>
      <Stage>
        <Fig m={M0} fold={fold} sw={sideO} lab={{ E: eO }}>
          <Seg a={P.A} b={X} color={C.violet} width={9} opacity={eqO} progress={ease(f, T(0, 0.64), 14)} />
          <Seg a={X} b={P.C} color={C.violet} width={9} opacity={eqO} progress={ease(f, T(0, 0.8), 14)} />
          <circle cx={X[0]} cy={X[1]} r={12} fill={C.primary} opacity={eqO} />
          <Ticks a={P.A} b={X} n={2} color={C.violet} opacity={eqO * ease(f, T(0, 0.7), 6)} />
          <Ticks a={X} b={P.C} n={2} color={C.violet} opacity={eqO * ease(f, T(0, 0.86), 6)} />
          <Sol1Marks aeO={aeO} ebO={ebO} ecO={ecO} ticksO={ecO} tintO={tint} rightO={tint} legO={legs} />
        </Fig>
      </Stage>
      <Eq y={230} start={T(1, 0.55)} tex="AE = x" size={64} color={C.primary} />
      <Eq y={340} start={T(2, 0.25)} tex="EC = x" size={64} color={C.violet} />
      <Eq y={450} start={T(2, 0.6)} tex="EB = 32 - x" size={64} color={C.amber} />
      <Eq y={570} start={T(3, 0.5)} tex="\text{legs: } 32 - x \text{ and } 24" size={52} />
      <Eq y={700} start={T(4, 0.4)} tex="(32 - x)^2 + 24^2 = x^2" size={66} color={C.violet} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const l4 = T(4, 0);
  const is25 = f >= T(4, 0.42);
  const is7 = f >= T(4, 0.7);
  const cancelAt = T(2, 0.74);
  return (
    <>
      <Stage>
        <Fig m={M0} sw={0} lab={{ E: 1 }}>
          <Sol1Marks ae={is25 ? '25' : 'x'} ec={is25 ? '25' : 'x'} eb={is7 ? '7' : '32−x'} aeO={1} ebO={1} ecO={1} ticksO={1} tintO={1} rightO={1} />
        </Fig>
      </Stage>
      <Eq y={150} start={T(0, 0.5)} end={T(3, 0.05)} tex="32^2 = 1024" size={54} />
      <Eq y={240} start={T(1, 0.1)} end={T(3, 0.05)} tex="2 \times 32 = 64" size={54} />
      <Eq y={330} start={T(2, 0.15)} end={T(3, 0.05)} tex="24^2 = 576" size={54} />
      <Eq y={450} start={T(0, 0.12)} end={T(1, 0.55)} tex="(32 - x)^2" size={56} />
      <Eq y={450} start={T(1, 0.55)} end={T(3, 0.05)} tex="(32 - x)^2 = 1024 - 64x + x^2" size={56} />
      <Eq y={570} start={T(2, 0.4)} end={cancelAt} tex="1024 - 64x + x^2 + 576 = x^2" size={56} />
      <Eq y={570} start={cancelAt + 8} end={T(3, 0.05)} tex="1024 - 64x + \cancel{x^2} + 576 = \mathbf{0}" size={56} color={C.red} />
      <Eq y={570} start={T(3, 0.05) + 8} end={T(4, 0.05)} tex="1024 - 64x + 576 = 0" size={56} />
      <Eq y={200} start={T(3, 0.5)} end={l4} tex="1024 + 576 = 1600" size={60} />
      <Eq y={290} start={T(3, 0.8)} tex="64x = 1600" size={64} />
      <Eq y={420} start={T(4, 0.1)} tex="x = \dfrac{1600}{64} = 25" size={64} color={C.primary} />
      <Eq y={620} start={T(4, 0.66)} tex="32 - 25 = 7" size={64} color={C.amber} />
    </>
  );
};

const Sol1c: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  // half-turn during L0, held through L1 (E on F, A E on C F), turned back before L2
  const spin = kf(f, [[T(0, 0.34), 0], [T(0, 0.72), 180], [T(1, 0.8), 180], [T(2, 0.05), 360]]);
  const fOn = ease(f, T(0, 0.12), 10);
  const hideEC = fadeTo(f, T(0, 0.05), 0, 20);
  const spinHide = 1 - Math.min(1, Math.sin((Math.PI * spin) / 360) * 4);
  const braceBase = ease(f, 0, 6);
  const afterAG = ease(f, T(2, 0.3), 10);
  const l1 = ease(f, T(1, 0.42), 12);
  const Mc0 = P.M;
  const shr = spinShrink(spin);
  const tf = (p: Pt): Pt => {
    const v = rotv([p[0] - Mc0[0], p[1] - Mc0[1]], spin);
    return [Mc0[0] + v[0] * shr, Mc0[1] + v[1] * shr];
  };
  const rideN = rotv([0, 1], spin);
  const rideD = 48 + 42 * Math.min(1, spin / 180);
  const rideO = (1 - l1) * (spin > 0 ? 1 : 0);
  const vG = ease(f, T(2, 0.1), 18);
  const gO = ease(f, T(2, 0.3), 10);
  const tri = ease(f, T(3, 0.5), 14);
  const hi = pulse(f, T(4, 0.1), 60);
  const l5 = ease(f, T(5, 0.3), 14);
  return (
    <>
      <Stage>
        <Fig m={M0} sw={0} sh={spinHide} spin={spin} lab={{ E: 1, F: fOn, G: gO }}>
          <Fill pts={[P.E, P.B, P.C]} color={C.primary} o={0.15 * hideEC} />
          <Seg a={P.E} b={P.C} color={C.violet} width={9} opacity={hideEC} />
          {/* solution-1 braces: ride on the spinning copy (AE lands on CF, EB on FD) */}
          <Brace a={tf(P.A)} b={tf(P.E)} n={rideN} d={rideD} label="25" color={C.primary} opacity={rideO * braceBase} />
          <Brace a={tf(P.E)} b={tf(P.B)} n={rideN} d={rideD} label="7" color={C.amber} opacity={rideO * braceBase} />
          {/* back in place once the spin has turned back */}
          <g opacity={spinHide * braceBase}>
            <Brace a={P.A} b={P.E} n={[0, 1]} d={48} label="25" color={C.primary} opacity={1 - afterAG} />
            <Brace a={P.E} b={P.B} n={[0, 1]} d={48} label="7" color={C.amber} opacity={1} />
          </g>
          {/* L1: same fold, C onto A: CF = 25 and DF = 7 along the top (the spun braces hand over to these) */}
          <Brace a={P.F} b={P.C} n={[0, -1]} d={90} label="25" color={C.primary} opacity={l1 * fadeTo(f, T(2, 0.05), 0, 10)} />
          <Brace a={P.D} b={P.F} n={[0, -1]} d={90} label="7" color={C.amber} opacity={l1 * fadeTo(f, T(3, 0.0), 0, 10)} size={54 + 10 * pulse(f, T(2, 0.45), 30)} />
          {/* L2: drop from F to G */}
          <Seg a={P.F} b={P.G} color={C.violet} width={8} progress={vG} dashed />
          <Brace a={P.A} b={P.G} n={[0, 1]} d={48} label="7" color={C.amber} opacity={afterAG} />
          {/* L3: GE = 18, FG = 24, right triangle FGE */}
          <Fill pts={[P.F, P.G, P.E]} color={C.violet} o={0.16 * tri} />
          <Brace a={P.G} b={P.E} n={[0, 1]} d={48} label="18" color={C.primary} opacity={ease(f, T(3, 0.1), 10)} />
          <RightMark p={P.G} a={P.E} b={P.F} opacity={tri} />
          <Label p={[P.G[0] - 46, mid(P.F, P.G)[1]]} text="24" color={C.violet} opacity={ease(f, T(3, 0.6), 10)} />
          <Seg a={P.E} b={P.F} color={C.green} width={22} opacity={0.9 * Math.max(hi, l5)} />
          <Label p={[mid(P.E, P.F)[0] + 96, mid(P.E, P.F)[1] + 68]} text="30" color={C.green} opacity={l5} size={64} />
        </Fig>
      </Stage>
      <Eq y={170} start={T(1, 0.5)} end={T(2, 0.0)} tex="CF = 25" size={60} color={C.primary} />
      <Eq y={270} start={T(1, 0.78)} end={T(2, 0.0)} tex="DF = 7 = EB" size={60} color={C.amber} />
      <Eq y={170} start={T(2, 0.5)} tex="AG = DF = 7" size={60} color={C.amber} />
      <Eq y={270} start={T(3, 0.15)} tex="GE = 25 - 7 = 18" size={60} color={C.primary} />
      <Eq y={370} start={T(3, 0.62)} tex="FG = 24" size={60} color={C.violet} />
      <Eq y={490} start={T(4, 0.35)} tex="18^2 + 24^2 = 324 + 576 = 900" size={56} />
      <Eq y={600} start={T(5, 0.05)} tex="30 \times 30 = 900" size={60} color={C.green} />
      <Confetti x={1560} y={760} start={T(5, 0.88)} seed={21} />
      <Badge x={1560} y={760} w={540} text="D · 30" start={T(5, 0.88)} />
    </>
  );
};

/** Short arrow a -> b. */
const Arrowish: React.FC<{ a: Pt; b: Pt; opacity: number }> = ({ a, b, opacity }) => {
  if (opacity <= 0) return null;
  const u = unit(a, b);
  const h = (s: number) => rotv(u, 180 + s);
  return (
    <g stroke={C.violet} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={opacity}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${b[0] + h(30)[0] * 30} ${b[1] + h(30)[1] * 30} L ${b[0]} ${b[1]} L ${b[0] + h(-30)[0] * 30} ${b[1] + h(-30)[1] * 30}`} />
    </g>
  );
};

// ----- Solution 2 -----

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const ac = ease(f, T(0, 0.3), 24);
  const mir = pulse(f, T(2, 0.1), 40);
  const arr = ease(f, T(2, 0.3), 20);
  const mO = ease(f, T(3, 0.15), 10);
  const t3 = ease(f, T(4, 0.3), 16);
  const lbl40 = ease(f, T(1, 0.86), 10);
  const lbl20 = ease(f, T(3, 0.6), 10);
  const sA = pulse(f, T(5, 0.1), 40);
  const sB = pulse(f, T(5, 0.35), 40);
  const sM = pulse(f, T(6, 0.1), 40);
  const lbl15 = ease(f, T(6, 0.75), 10);
  const rot = ease(f, T(7, 0.1), 26);
  const lbl15b = ease(f, T(7, 0.45), 10);
  const nAC: Pt = unit(P.A, P.C);
  const nrm: Pt = [nAC[1], -nAC[0]]; // up-left? (0.6, 0.8) flipped below
  const tpoint = (t: number, s: number): Pt => {
    const p = lerp(P.A, P.C, t);
    return [p[0] - nrm[0] * s, p[1] - nrm[1] * s];
  };
  // ME rotates 180 about M onto MF
  const ME = [P.M, P.E] as const;
  const rotE = rotAbout(P.E, P.M, 180 * rot);
  return (
    <>
      <Stage>
        <Fig m={M0} lab={{ E: 1, F: 1, M: mO }}>
          <Fill pts={[P.A, P.B, P.C]} color={C.primary} o={0.14 * t3} stroke={C.primary} sw={5} />
          <Fill pts={[P.A, P.M, P.E]} color={C.violet} o={0.22 * t3} stroke={C.violet} sw={5} />
          <Seg a={P.A} b={P.C} color={INK2} width={10} progress={ac} />
          <Arrowish a={lerp(P.A, P.C, 0.3)} b={lerp(P.A, P.C, 0.7)} opacity={arr * mir} />
          <Ring p={P.A} r={46} color={C.amber} opacity={mir} />
          <Ring p={P.C} r={46} color={C.amber} opacity={mir} />
          <Ticks a={P.A} b={P.M} color={C.amber} opacity={ease(f, T(2, 0.55), 10)} />
          <Ticks a={P.M} b={P.C} color={C.amber} opacity={ease(f, T(2, 0.55), 10)} />
          <RightMark p={P.M} a={P.E} b={P.A} color={C.ink} opacity={ease(f, T(2, 0.75), 10)} />
          <RightMark p={P.B} a={P.A} b={P.C} color={C.ink} opacity={t3} />
          <Arc p={P.A} a={P.B} b={P.C} r={90} color={C.red} opacity={t3} />
          <Seg a={P.B} b={P.C} color={C.amber} width={16} opacity={sA} />
          <Seg a={P.A} b={P.B} color={C.amber} width={16} opacity={sB} />
          <Seg a={P.M} b={P.E} color={C.amber} width={16} opacity={sM} />
          <Seg a={P.A} b={P.M} color={C.amber} width={16} opacity={pulse(f, T(6, 0.2), 40)} />
          <Seg a={P.M} b={P.E} color={C.violet} width={12} opacity={0.0} />
          <Seg a={P.M} b={P.F} color={C.violet} width={14} opacity={0.0} />
          <Seg a={ME[0]} b={rotE} color={C.green} width={14} opacity={rot > 0.01 ? 1 : 0} />
          <Label p={tpoint(0.72, -52)} text="40" color={INK2} opacity={lbl40} size={54} />
          <Label p={tpoint(0.24, 54)} text="20" color={INK2} opacity={lbl20} size={54} />
          <Label p={[mid(P.M, P.E)[0] + 46, mid(P.M, P.E)[1] - 34]} text="15" color={C.green} opacity={lbl15} size={54} />
          <Label p={[mid(P.M, P.F)[0] - 44, mid(P.M, P.F)[1] + 32]} text="15" color={C.green} opacity={lbl15b} size={54} />
        </Fig>
      </Stage>
      <Eq y={150} start={T(1, 0.12)} end={T(2, 0.05)} tex="AC^2 = 1024 + 576 = 1600" size={56} />
      <Eq y={330} start={T(1, 0.66)} end={T(2, 0.05)} tex="AC = 40" size={64} color={C.primary} />
      <Eq y={170} start={T(3, 0.3)} end={T(5, 0.0)} tex="AM = 40 \div 2 = 20" size={56} />
      <Eq y={170} start={T(5, 0.35)} end={T(6, 0.0)} tex="\dfrac{\text{short}}{\text{long}} = \dfrac{24}{32} = \dfrac{3}{4}" size={60} />
      <Eq y={170} start={T(6, 0.15)} end={T(7, 0.0)} tex="\dfrac{ME}{AM} = \dfrac{3}{4}" size={60} />
      <Eq y={370} start={T(6, 0.45)} end={T(7, 0.0)} tex="ME = \dfrac{3}{4} \times 20 = 15" size={60} color={C.green} />
      <Eq y={200} start={T(7, 0.62)} tex="15 + 15 = 30" size={72} color={C.green} />
      <Confetti x={1500} y={520} start={T(7, 0.9)} seed={7} />
      <Badge x={1500} y={520} w={600} text="D · 30" sub="Same answer!" start={T(7, 0.9)} />
      <Note y={660} start={T(8, 0.35)} size={48} color={C.violet}>Skip multiplying out the squares</Note>
    </>
  );
};

// ----- Traps -----

const GRAY = INK2;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  // geometry
  const Dpp = M0(23.04, -6.72); // D folded over AC
  const Ap = M0(23.04, 30.72); // A folded over BD
  // L0: both diagonals, folded one after the other
  const f0 = kf(f, [[T(0, 0.24), 0], [T(0, 0.38), 1]]);
  const f1 = kf(f, [[T(0, 0.52), 0], [T(0, 0.66), 1]]);
  const acGone = T(0, 0.47);
  // L1: left edge onto right edge
  const f3 = kf(f, [[T(1, 0.5), 0], [T(1, 0.72), 1]]);
  const flap0 = lerp(P.D, Dpp, f0);
  const flap1 = lerp(P.A, Ap, f1);
  const xmid = M0(16, 0);
  const xtop = M0(16, 24);
  const xc = M0(16, 12);
  const flap3a = lerp(P.A, P.B, f3);
  const flap3d = lerp(P.D, P.C, f3);
  const e = ease(f, T(2, 0.1), 12);
  const meHi = pulse(f, T(3, 0.08), 70);
  const mfHi = pulse(f, T(3, 0.5), 70);
  return (
    <>
      <Stage>
        <Fig m={M0} crease={e * fadeTo(f, T(3, 0.9), 1, 1)} sw={1} lab={{ E: e, M: e }}>
          {/* L0: diagonal AC, fold along it */}
          <Seg a={P.A} b={P.C} color={GRAY} width={10} progress={ease(f, T(0, 0.2), 12)} opacity={1 - ease(f, acGone, 6)} />
          {f0 > 0 && f < acGone + 6 && (
            <g opacity={1 - ease(f, acGone, 6)}>
              <path d={dpath([P.A, P.C, P.D])} fill={C.bg} fillOpacity={Math.min(1, f0 * 5)} />
              <path d={dpath([P.A, P.C, flap0])} fill={C.amber} fillOpacity={0.4} stroke={C.amber} strokeWidth={8} strokeLinejoin="round" />
            </g>
          )}
          <Ring p={P.A} r={50} color={C.amber} opacity={win(f, T(0, 0.38), acGone, 8)} />
          {/* L0: diagonal BD, fold along it */}
          <Seg a={P.B} b={P.D} color={GRAY} width={10} progress={ease(f, T(0, 0.48), 10)} opacity={1 - ease(f, T(1, 0.0), 6)} />
          {f1 > 0 && f < T(1, 0.0) + 6 && (
            <g opacity={1 - ease(f, T(1, 0.0), 6)}>
              <path d={dpath([P.A, P.B, P.D])} fill={C.bg} fillOpacity={Math.min(1, f1 * 5)} />
              <path d={dpath([flap1, P.B, P.D])} fill={C.amber} fillOpacity={0.4} stroke={C.amber} strokeWidth={8} strokeLinejoin="round" />
              <XMark p={Ap} size={46} opacity={ease(f, T(0, 0.7), 8)} />
              <Ring p={P.C} r={50} color={C.red} opacity={ease(f, T(0, 0.75), 8)} dashed />
            </g>
          )}
          {/* L1: vertical crease x = 16 */}
          <Seg a={xmid} b={xtop} color={C.primary} width={10} dashed progress={ease(f, T(1, 0.3), 14)} opacity={1 - ease(f, T(2, 0.0), 6)} />
          <Seg a={P.B} b={P.C} color={C.amber} width={16} opacity={pulse(f, T(1, 0.1), 40)} />
          {f3 > 0 && f < T(2, 0.0) + 6 && (
            <g opacity={1 - ease(f, T(2, 0.0), 6)}>
              <path d={dpath([P.A, xmid, xtop, P.D])} fill={C.bg} fillOpacity={Math.min(1, f3 * 5)} />
              <path d={dpath([flap3a, xmid, xtop, flap3d])} fill={C.amber} fillOpacity={0.4} stroke={C.amber} strokeWidth={8} strokeLinejoin="round" />
              <Ring p={P.B} r={54} color={C.green} opacity={ease(f, T(1, 0.78), 8)} />
            </g>
          )}
          <Label p={[xc[0] - 52, xc[1]]} text="24" color={C.primary} opacity={ease(f, T(1, 0.42), 10) * (1 - ease(f, T(2, 0.0), 6))} size={54} />
          {/* L2: AM across the crease */}
          <Seg a={P.A} b={P.C} color={GRAY} width={8} opacity={0.6 * e} />
          <Seg a={P.A} b={P.M} color={C.amber} width={20} opacity={e * (1 - ease(f, T(3, 0.0), 6))} />
          <RightMark p={P.M} a={P.E} b={P.A} opacity={e * ease(f, T(2, 0.5), 10)} />
          {/* L3: ME then MF */}
          <Seg a={P.M} b={P.E} color={C.amber} width={22} opacity={meHi} />
          <Seg a={P.M} b={P.F} color={C.green} width={22} opacity={mfHi} />
        </Fig>
      </Stage>
      <Header text="E · 40 = diagonal" start={T(0, 0.02)} end={T(1, 0.0)} cross={ease(f, T(0, 0.88), 8)} />
      <Note y={250} start={T(0, 0.34)} end={T(0, 0.5)} size={48}>A stays put</Note>
      <Note y={250} start={T(0, 0.62)} end={T(1, 0.0)} size={48} color={C.red}>lands above the paper</Note>
      <Note y={350} start={T(0, 0.76)} end={T(1, 0.0)} size={48} color={C.red}>not on C</Note>
      <Header text="C · 24 = side BC" start={T(1, 0.02)} end={T(2, 0.0)} cross={ease(f, T(1, 0.92), 8)} />
      <Note y={250} start={T(1, 0.38)} end={T(2, 0.0)} size={48}>left edge onto right edge</Note>
      <Note y={350} start={T(1, 0.74)} end={T(2, 0.0)} size={48} color={C.red}>A lands on B, not C</Note>
      <Header text="B · 20 = AM" start={T(2, 0.02)} end={T(3, 0.0)} cross={ease(f, T(2, 0.9), 8)} />
      <Note y={250} start={T(2, 0.5)} end={T(3, 0.0)} size={48}>AM runs across the crease</Note>
      <Header text="A · 15 = ME" start={T(3, 0.02)} cross={ease(f, T(3, 0.9), 8)} />
      <Note y={250} start={T(3, 0.15)} size={48} color={C.amber}>ME is half</Note>
      <Note y={350} start={T(3, 0.55)} size={48} color={C.green}>the other half: MF</Note>
    </>
  );
};

// ----- Variant -----

const VP = {
  A: MV(0, 0),
  B: MV(18, 0),
  C: MV(18, 12),
  D: MV(0, 12),
  E: MV(13, 0),
  F: MV(5, 12),
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const sideO = ease(f, T(0, 0.55), 10);
  const fold = kf(f, [[T(1, 0.3), 0], [T(1, 0.5), 1], [T(1, 0.68), 1], [T(1, 0.8), 0]]);
  const crease = ease(f, T(1, 0.38), 14);
  const eO = ease(f, T(1, 0.66), 10);
  return (
    <>
      <Stage>
        <Fig m={MV} d={VAR} fold={fold} crease={crease} sw={sideO} sh={sideO} lab={{ E: eO }} />
      </Stage>
      <Pill x={PA} y={200} color={C.violet} style={{ ...fadeUp(f, 4), fontSize: 44 }}>Your turn!</Pill>
      <Eq y={330} start={T(1, 0.82)} tex="AE = \,?" size={80} color={C.primary} />
    </>
  );
};

const VariantFig = (
  <Fig m={MV} d={VAR} lab={{ E: 1 }} />
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const ae = T(0, 0.35);
  const sideO = 1 - ease(f, ae, 8);
  const ecO = ease(f, T(0, 0.55), 20);
  const ebO = ease(f, T(0, 0.82), 10);
  const tint = ease(f, T(1, 0.15), 14);
  const is13 = f >= T(4, 0.5);
  const is5 = f >= T(5, 0.3);
  const rad = (a: Pt, b: Pt) => mid(a, b);
  const vCancel = T(3, 0.3);
  return (
    <>
      <Stage>
        <Fig m={MV} d={VAR} sw={sideO} lab={{ E: 1 }}>
          <Fill pts={[VP.E, VP.B, VP.C]} color={C.primary} o={0.15 * tint} />
          <Seg a={VP.E} b={VP.C} color={C.violet} width={9} progress={ecO} />
          <Ticks a={VP.A} b={VP.E} n={2} color={C.violet} opacity={ecO} />
          <Ticks a={VP.E} b={VP.C} n={2} color={C.violet} opacity={ecO} />
          <RightMark p={VP.B} a={VP.E} b={VP.C} opacity={tint} />
          <Brace a={VP.A} b={VP.E} n={[0, 1]} d={48} label={is13 ? '13' : 'x'} color={C.primary} opacity={ease(f, ae, 10)} size={58} />
          <Brace a={VP.E} b={VP.B} n={[0, 1]} d={48} label={is5 ? '5' : '18−x'} color={C.amber} opacity={ebO} size={is5 ? 58 : 50} />
          <Label p={[rad(VP.E, VP.C)[0] - 76, rad(VP.E, VP.C)[1]]} text={is13 ? '13' : 'x'} color={C.violet} opacity={ecO > 0.9 ? 1 : 0} size={54} />
        </Fig>
      </Stage>
      <Eq y={150} start={T(0, 0.3)} end={T(1, 0.0)} tex="AE = x" size={56} color={C.primary} />
      <Eq y={240} start={T(0, 0.55)} end={T(1, 0.0)} tex="EC = x" size={56} color={C.violet} />
      <Eq y={330} start={T(0, 0.8)} end={T(1, 0.0)} tex="EB = 18 - x" size={56} color={C.amber} />
      <Eq y={170} start={T(1, 0.5)} end={T(3, 0.0)} tex="(18 - x)^2 + 12^2 = x^2" size={62} color={C.violet} />
      <Eq y={290} start={T(2, 0.1)} end={T(3, 0.0)} tex="18^2 = 324" size={54} />
      <Eq y={380} start={T(2, 0.4)} end={T(3, 0.0)} tex="2 \times 18 = 36" size={54} />
      <Eq y={470} start={T(2, 0.75)} end={T(3, 0.0)} tex="12^2 = 144" size={54} />
      <Eq y={170} start={T(3, 0.0) + 8} end={vCancel} tex="324 - 36x + x^2 + 144 = x^2" size={56} />
      <Eq y={170} start={vCancel + 8} end={T(4, 0.0)} tex="324 - 36x + \cancel{x^2} + 144 = \mathbf{0}" size={56} color={C.red} />
      <Eq y={290} start={T(3, 0.55)} end={T(4, 0.0)} tex="36x = 324 + 144 = 468" size={60} />
      <Eq y={200} start={T(4, 0.08)} end={T(5, 0.05)} tex="x = \dfrac{468}{36} = 13" size={68} color={C.primary} />
      <Confetti x={1480} y={690} start={T(4, 0.62)} seed={13} />
      <Badge x={1480} y={690} w={520} text="AE = 13" start={T(4, 0.62)} />
      <Eq y={200} start={T(5, 0.15)} tex="18 - 13 = 5" size={60} color={C.amber} />
      <Eq y={330} start={T(5, 0.45)} tex="5^2 + 12^2 = 169 = 13^2" size={58} color={C.violet} />
      <Check x={PA + 780} y={345} start={T(5, 0.82)} />
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const L1 = T(1, 0.0);
  const out = fadeTo(f, T(2, 0.02), 0, 10);
  const a1 = ease(f, T(0, 0.15), 14);
  const pt: Pt = M0(10, 20);
  const o1 = ease(f, T(1, 0.25), 14);
  const tris = pulse(f, T(1, 0.6), 60);
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Fig m={M0} lab={{ E: 1, F: 1, M: a1 }}>
            <Fill pts={[P.E, P.B, P.C]} color={C.primary} o={0.2 * tris} />
            <Fill pts={[P.A, P.M, P.E]} color={C.violet} o={0.24 * tris} />
            <Seg a={P.A} b={P.C} color={INK2} width={10} progress={a1} />
            <Ticks a={P.A} b={P.M} color={C.amber} opacity={a1} />
            <Ticks a={P.M} b={P.C} color={C.amber} opacity={a1} />
            <RightMark p={P.M} a={P.E} b={P.A} opacity={a1} />
            <Seg a={P.A} b={pt} color={C.violet} width={9} opacity={o1} />
            <Seg a={pt} b={P.C} color={C.violet} width={9} opacity={o1} />
            <circle cx={pt[0]} cy={pt[1]} r={12} fill={C.primary} opacity={o1} />
            <Ticks a={P.A} b={pt} n={2} color={C.violet} opacity={o1} />
            <Ticks a={pt} b={P.C} n={2} color={C.violet} opacity={o1} />
          </Fig>
        </Stage>
        <div style={{ position: 'absolute', left: PA, top: 190, width: 900, background: C.card, borderRadius: 32, padding: '22px 40px', fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, T(0, 0.3)), opacity: ease(f, T(0, 0.3), 12) * fadeTo(f, L1, 0, 12) }}>
          the crease cuts AC in half, at a right angle
        </div>
        <div style={{ position: 'absolute', left: PA, top: 190, width: 900, background: C.card, borderRadius: 32, padding: '22px 40px', fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, T(1, 0.1), 12) }}>
          every point on the crease is as far from A as from C
        </div>
      </div>
      <SignOff start={T(2, 0.1)} text="Happy folding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(<Fig m={M0} />, '\\text{fold line} = \\,?'),
  sol1: Sol1,
  sol1b: Sol1b,
  sol1c: Sol1c,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(VariantFig, 'AE = \\,?'),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the rectangle mid-fold, A heading for C, a "?" on the crease. No answer, no 30 / 25 / 7 / 15 / 18 / 20.
export const Thumb: React.FC = () => {
  const m = mkMap(92, 560, 14);
  const A = m(0, 0);
  const Cc = m(32, 24);
  const E = m(25, 0);
  const Fp = m(7, 24);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Fold A', <span key="o" style={{ color: C.red }}>onto C</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Fig m={m} fold={0.3} sw={1} sh={1} size={54}>
          <CurveArrow a={[A[0] + 30, A[1] - 44]} b={[Cc[0] - 50, Cc[1] + 16]} ctrl={[A[0] + 140, Cc[1] - 40]} progress={1} color={C.primary} />
        </Fig>
        <g>
          <circle cx={mid(E, Fp)[0] + 46} cy={mid(E, Fp)[1] + 24} r={42} fill={C.violet} />
          <text x={mid(E, Fp)[0] + 46} y={mid(E, Fp)[1] + 26} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={64} textAnchor="middle" dominantBaseline="middle">?</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};

// keep the Scene type referenced (used by SceneComponent consumers)
export type { Scene };
