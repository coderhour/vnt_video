import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-diamond-in-18-by-12';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const PA = 1060;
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

// ---------- the figure (pixels, y down) ----------
type K = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
type Pts = Record<K, Pt>;
const mk = (a: Pt, b: Pt, c: Pt, d: Pt, e: Pt, f: Pt): Pts => ({ A: a, B: b, C: c, D: d, E: e, F: f });
const OFFP = mk([120, 740], [920, 740], [920, 340], [120, 340], [620, 740], [420, 340]); // off-scale
const TRUEP = mk([120, 760], [930, 760], [930, 220], [120, 220], [705, 760], [345, 220]); // 45 px a unit
const VOFF = mk([120, 740], [920, 740], [920, 380], [120, 380], [601, 740], [439, 380]);
const VTRUE = mk([120, 760], [920, 760], [920, 280], [120, 280], [664, 760], [376, 280]); // 32 px a unit
const mixP = (a: Pts, b: Pts, k: number): Pts => {
  const o = {} as Pts;
  (Object.keys(a) as K[]).forEach((n) => (o[n] = lerp(a[n], b[n], k)));
  return o;
};
const OFFSET: Record<K, Pt> = { A: [-38, 44], B: [38, 44], C: [42, -34], D: [-42, -34], E: [0, 52], F: [0, -52] };

const Fig: React.FC<{
  P: Pts;
  fill?: number;
  outline?: number;
  letters?: number;
  eF?: number;
  w?: string;
  h?: string;
  wo?: number;
  ho?: number;
  size?: number;
  children?: React.ReactNode;
}> = ({ P, fill = 0, outline = 1, letters = 1, eF = 0, w = '18', h = '12', wo = 0, ho = 0, size = 52, children }) => {
  const rh = [P.A, P.E, P.C, P.F];
  return (
    <g>
      <path d={dpath([P.A, P.B, P.C, P.D])} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <Fill pts={rh} color={C.primary} o={fill} />
      <Seg a={P.A} b={P.E} color={C.primary} width={9} progress={clamp01(outline * 4)} />
      <Seg a={P.E} b={P.C} color={C.primary} width={9} progress={clamp01(outline * 4 - 1)} />
      <Seg a={P.C} b={P.F} color={C.primary} width={9} progress={clamp01(outline * 4 - 2)} />
      <Seg a={P.F} b={P.A} color={C.primary} width={9} progress={clamp01(outline * 4 - 3)} />
      {children}
      <Label p={[mid(P.D, P.C)[0], P.C[1] - 52]} text={w} opacity={wo} size={size} />
      <Label p={[P.C[0] + 56, mid(P.B, P.C)[1]]} text={h} opacity={ho} size={size} />
      {(['A', 'B', 'C', 'D'] as K[]).map((n) => (
        <Label key={n} p={[P[n][0] + OFFSET[n][0], P[n][1] + OFFSET[n][1]]} text={n} opacity={letters} size={size} />
      ))}
      {(['E', 'F'] as K[]).map((n) => (
        <Label key={n} p={[P[n][0] + OFFSET[n][0], P[n][1] + OFFSET[n][1]]} text={n} opacity={eF} size={size} />
      ))}
    </g>
  );
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const NotScale: React.FC<{ start?: number; end?: number }> = ({ start = 10, end }) => (
  <Chip x={PA} y={760} start={start} end={end} color={C.muted} size={34}>
    not drawn to scale
  </Chip>
);

const Tick: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start) }}>
      <circle cx={27} cy={27} r={27} fill={C.primary} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const sides = (P: Pts, n: number, o: number, color = C.violet) => (
  <>
    <Ticks a={P.A} b={P.E} n={n} color={color} opacity={o} />
    <Ticks a={P.E} b={P.C} n={n} color={color} opacity={o} />
    <Ticks a={P.C} b={P.F} n={n} color={color} opacity={o} />
    <Ticks a={P.F} b={P.A} n={n} color={color} opacity={o} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (t: number) => at(scene, 0, t);
  const fill = 0.3 * ease(f, T(0.45), 20);
  return (
    <>
      <Stage>
        <Fig P={OFFP} fill={fill} outline={ease(f, 4, 24)} letters={1} />
      </Stage>
      <div style={{ position: 'absolute', left: PA, top: 260, whiteSpace: 'nowrap', fontSize: 76, fontWeight: 900, ...fadeUp(f, 6) }}>A leaning diamond</div>
      <Eq y={430} start={T(0.5)} tex="\text{area} = \,?" size={96} color={C.primary} />
      <NotScale start={20} />
    </>
  );
};

const CHOICE_VALUES = ['108', '144', '156', '169', '216'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const bump = (i: number) => pulse(f, T(4, 0.15 + i * 0.15), 16);
  const wh = ease(f, T(1, 0.55), 10);
  const out = ease(f, T(2, 0.1), 60);
  const glow = pulse(f, T(3, 0.2), 50);
  return (
    <>
      <Stage>
        <Fig P={OFFP} fill={0.22 + 0.2 * glow} outline={out} eF={ease(f, T(2, 0.6), 10)} wo={wh} ho={wh}>
          <Ring p={OFFP.E} r={34} color={C.amber} opacity={pulse(f, T(2, 0.65), 40)} />
          <Ring p={OFFP.F} r={34} color={C.amber} opacity={pulse(f, T(2, 0.65), 40)} />
        </Fig>
      </Stage>
      <Pill x={PA} y={100} color={C.violet} style={{ ...fadeUp(f, 0), fontSize: 34 }}>AMC 8-style</Pill>
      <div style={{ position: 'absolute', left: PA, top: 170, width: 780, background: C.card, borderRadius: 32, padding: '24px 40px', fontSize: 40, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        Rectangle ABCD has <Mark on={T(1, 0.25)}><span style={{ whiteSpace: 'nowrap' }}>AB = 18</span></Mark> and <Mark on={T(1, 0.6)}><span style={{ whiteSpace: 'nowrap' }}>BC = 12</span></Mark>. The shaded shape <Mark on={T(2, 0.1)}>AECF is a rhombus</Mark>, with E on AB and F on DC. <Mark on={T(3, 0.1)}>What is the area of the rhombus?</Mark>
      </div>
      <div style={{ position: 'absolute', left: PA, top: 600, display: 'flex', gap: 10, ...fadeUp(f, 2) }}>
        {CHOICE_VALUES.map((v, i) => (
          <div key={v} style={{ background: bump(i) > 0.05 ? C.primarySoft : C.card, border: `4px solid ${bump(i) > 0.05 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '8px 12px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.1 * bump(i)})` }}>
            <span style={{ color: C.muted, fontSize: 28, marginRight: 6 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        ))}
      </div>
      <NotScale />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const tk = ease(f, T(0, 0.35), 12);
  return (
    <>
      <Stage>
        <Fig P={OFFP} fill={0.22} eF={1}>
          {sides(OFFP, 2, tk)}
        </Fig>
      </Stage>
      <Chip x={PA} y={200} start={T(0, 0.1)} color={C.violet} size={48}>4 equal sides</Chip>
      <Eq y={340} start={T(1, 0.2)} tex="\text{side} = \,?" size={90} color={C.primary} />
      <NotScale />
    </>
  );
};

const makePause = (P: Pts, w: string, h: string, tex: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig P={P} fill={0.22} eF={1} w={w} h={h} wo={1} ho={1}>
          {sides(P, 2, 1)}
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: PA, top: 140, whiteSpace: 'nowrap', ...fadeUp(f, 6) }}>
        <Tex tex={tex} size={72} />
      </div>
      <NotScale />
      <Countdown scene={scene} seconds={5} x={1480} y={500} tick={TICK} />
    </>
  );
};

// ----- Solution 1 -----
const MID = (a: Pt, b: Pt): Pt => mid(a, b);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const k = kf(f, [[T(0, 0.1), 0], [T(0, 0.55), 1]]);
  const P = mixP(OFFP, TRUEP, k);
  const aeThick = ease(f, T(1, 0.2), 10);
  const vert = ease(f, T(1, 0.5), 18);
  const xo = ease(f, T(2, 0.35), 10);
  const eco = ease(f, T(2, 0.65), 18);
  const ebo = ease(f, T(3, 0.4), 10);
  const tint = ease(f, T(4, 0.1), 14);
  const longest = pulse(f, T(4, 0.5), 50);
  const foot: Pt = [P.F[0], P.A[1]];
  return (
    <>
      <Stage>
        <Fig P={P} fill={0.22} eF={1} wo={1} ho={1}>
          <Fill pts={[P.E, P.B, P.C]} color={C.violet} o={0.2 * tint} />
          <Seg a={P.A} b={P.E} color={C.primary} width={18} opacity={aeThick} />
          <Seg a={P.F} b={foot} color={C.amber} width={8} dashed progress={vert} opacity={vert > 0 ? 1 : 0} />
          <RightMark p={foot} a={P.A} b={P.F} size={30} opacity={vert} />
          <Label p={[foot[0] + 44, mid(P.F, foot)[1]]} text="12" color={C.amber} opacity={vert} size={48} />
          <Seg a={P.E} b={P.C} color={C.violet} width={14} opacity={longest} />
          <RightMark p={P.B} a={P.E} b={P.C} opacity={tint} />
          <Label p={[mid(P.A, P.E)[0], P.A[1] - 46]} text="x" color={C.primary} opacity={xo} size={56} />
          <Label p={[mid(P.E, P.C)[0] - 56, mid(P.E, P.C)[1]]} text="x" color={C.violet} opacity={eco > 0.9 ? 1 : 0} size={56} />
          <Label p={[mid(P.E, P.B)[0], P.B[1] + 60]} text="18−x" color={C.amber} opacity={ebo} size={50} />
          {sides(P, 2, eco, C.violet)}
        </Fig>
      </Stage>
      <Eq y={150} start={T(0, 0.5)} tex="\text{area} = \text{base} \times \text{height}" size={54} />
      <Eq y={250} start={T(2, 0.3)} tex="AE = x" size={56} color={C.primary} />
      <Eq y={340} start={T(2, 0.65)} tex="EC = x" size={56} color={C.violet} />
      <Eq y={430} start={T(3, 0.4)} tex="EB = 18 - x" size={56} color={C.amber} />
      <Chip x={PA} y={530} start={T(4, 0.45)} color={C.violet} size={42}>EC is the longest side</Chip>
      <Eq y={640} start={T(5, 0.45)} tex="(18 - x)^2 + 12^2 = x^2" size={62} color={C.violet} />
      <NotScale start={0} end={T(0, 0.5)} />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const is13 = f >= T(3, 0.5);
  const cancel = T(1, 0.2);
  const P = TRUEP;
  const lab = is13 ? '13' : 'x';
  return (
    <>
      <Stage>
        <Fig P={P} fill={0.22} eF={1} wo={1} ho={1}>
          <Fill pts={[P.E, P.B, P.C]} color={C.violet} o={0.2} />
          <RightMark p={P.B} a={P.E} b={P.C} />
          <Label p={[mid(P.A, P.E)[0], P.A[1] - 46]} text={lab} color={C.primary} size={56} />
          <Label p={[mid(P.E, P.C)[0] - 56, mid(P.E, P.C)[1]]} text={lab} color={C.violet} size={56} />
          <Label p={[mid(P.E, P.B)[0], P.B[1] + 60]} text="18−x" color={C.amber} opacity={is13 ? 0 : 1} size={50} />
          {sides(P, 2, 1, C.violet)}
        </Fig>
      </Stage>
      <Eq y={130} start={0} end={T(4, 0)} tex="(18 - x)^2 + 12^2 = x^2" size={54} color={C.violet} />
      <Eq y={230} start={T(0, 0.35)} end={cancel} tex="324 - 36x + x^2 + 144 = x^2" size={52} />
      <Eq y={230} start={cancel + 8} end={T(4, 0)} tex="324 - 36x + \cancel{x^2} + 144 = \cancel{x^2}" size={52} color={C.red} />
      <Eq y={330} start={T(0, 0.5)} end={T(1, 0)} tex="2 \times 18 \times x = 36x" size={52} color={C.amber} />
      <Eq y={330} start={T(1, 0.6)} end={T(4, 0)} tex="324 + 144 = 36x" size={56} />
      <Eq y={430} start={T(2, 0.4)} end={T(4, 0)} tex="468 = 36x" size={56} />
      <Eq y={540} start={T(3, 0.15)} tex="x = \dfrac{468}{36} = 13" size={64} color={C.primary} />
      <Eq y={720} start={T(4, 0.35)} tex="13 \times 12 = \,?" size={64} />
      <Confetti x={1450} y={330} start={T(5, 0.6)} seed={7} />
      <Badge x={1450} y={330} w={520} text="156" sub="choice C" start={T(5, 0.6)} />
    </>
  );
};

// ----- Solution 2 -----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const P = TRUEP;
  const a0 = Math.PI;
  let a1 = Math.atan2(P.C[1] - P.E[1], P.C[0] - P.E[0]);
  if (a1 < a0) a1 += 2 * Math.PI;
  const sw = kf(f, [[T(1, 0.2), 0], [T(1, 0.6), 1]]);
  const ang = a0 + (a1 - a0) * sw;
  const len = P.E[0] - P.A[0];
  const tip: Pt = [P.E[0] + len * Math.cos(ang), P.E[1] + len * Math.sin(ang)];
  const hot = pulse(f, T(0, 0.5), 50);
  const is13 = f >= T(5, 0.3);
  const sumO = ease(f, T(1, 0.7), 12);
  return (
    <>
      <Stage>
        <Fig P={P} fill={0.22 * (1 - sw)} eF={1} wo={1} ho={1}>
          <Fill pts={[P.E, P.B, P.C]} color={C.violet} o={0.2} />
          <RightMark p={P.B} a={P.E} b={P.C} />
          <Seg a={P.E} b={P.C} color={C.violet} width={10 + 8 * hot} />
          <Seg a={P.E} b={P.B} color={C.amber} width={10 + 8 * hot} />
          <Seg a={P.E} b={tip} color={C.primary} width={14} opacity={sw > 0 ? 1 : 0} />
          <Brace a={P.A} b={P.B} n={[0, 1]} d={62} label="" color={C.primary} opacity={sumO} size={54} />
          <Label p={[mid(P.E, P.C)[0] - 56, mid(P.E, P.C)[1]]} text="13" color={C.violet} opacity={is13 ? 1 : 0} size={56} />
          <Label p={[mid(P.E, P.B)[0], P.B[1] + 60]} text="5" color={C.amber} opacity={is13 ? 1 : 0} size={56} />
        </Fig>
      </Stage>
      <Eq y={150} start={T(1, 0.6)} tex="EC + EB = 18" size={58} />
      <Eq y={250} start={T(2, 0.45)} tex="EC^2 - EB^2 = 12^2 = 144" size={52} color={C.violet} />
      <Eq y={350} start={T(3, 0.4)} tex="(EC + EB)(EC - EB) = 144" size={48} />
      <Eq y={450} start={T(4, 0.2)} tex="18 \times (EC - EB) = 144" size={52} />
      <Eq y={550} start={T(4, 0.65)} tex="EC - EB = 8" size={58} color={C.primary} />
      <Eq y={650} start={T(5, 0.25)} tex="13 + 5 = 18" size={58} color={C.violet} />
      <Eq y={740} start={T(5, 0.5)} tex="13 - 5 = 8" size={58} color={C.violet} />
    </>
  );
};

const Sol2Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const P = TRUEP;
  const tri = ease(f, T(0, 0.1), 16);
  return (
    <>
      <Stage>
        <Fig P={P} fill={0.22} eF={1} wo={ease(f, T(1, 0.1), 8)} ho={1}>
          <Fill pts={[P.E, P.B, P.C]} color={C.violet} o={0.4 * tri} stroke={C.violet} />
          <Fill pts={[P.F, P.D, P.A]} color={C.violet} o={0.3 * tri} stroke={C.violet} />
          <Label p={[mid(P.E, P.B)[0], P.B[1] + 60]} text="5" color={C.amber} opacity={tri} size={52} />
          <Label p={[mid(P.D, P.F)[0], P.D[1] - 52]} text="5" color={C.amber} opacity={tri} size={52} />
          <Label p={[P.D[0] - 60, mid(P.D, P.A)[1]]} text="12" color={C.amber} opacity={tri} size={52} />
        </Fig>
      </Stage>
      <Eq y={170} start={T(0, 0.4)} tex="\dfrac{1}{2} \times 5 \times 12 = 30 \text{ each}" size={56} color={C.violet} />
      <Eq y={320} start={T(1, 0.15)} tex="18 \times 12 = 216" size={58} />
      <Eq y={430} start={T(1, 0.5)} tex="216 - 60 = 156" size={64} color={C.primary} />
      <Tick x={PA + 560} y={440} start={T(1, 0.85)} />
    </>
  );
};

// ----- Traps -----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const P = TRUEP;
  const h = (i: number, a: number, b: number) => ease(f, T(i, a), 10) * fadeTo(f, T(b, 0), 0, 8);
  const E2: Pt = [525, 760];
  const F2: Pt = [525, 220];
  const iE = h(0, 0.1, 1);
  const iA = h(1, 0.15, 3);
  const tri = h(2, 0.1, 3);
  const iD = h(3, 0.1, 4);
  const iB = h(4, 0.1, 5);
  const last = ease(f, T(5, 0.1), 12);
  const sq = 16 * 13;
  return (
    <>
      <Stage>
        <Fig P={P} fill={0.22} eF={1 - iA} wo={1} ho={1}>
          <Label p={[E2[0], E2[1] + 52]} text="E" color={C.red} opacity={iA} />
          <Fill pts={[P.A, P.B, P.C, P.D]} color={C.red} o={0.2 * iE} />
          <path d={dpath([P.A, E2, P.C, F2])} fill={C.red} fillOpacity={0.12 * iA} stroke={C.red} strokeWidth={7} strokeDasharray="14 10" opacity={iA} />
          <Label p={[mid(P.A, E2)[0], P.A[1] - 46]} text="9" color={C.red} opacity={iA} size={54} />
          <Fill pts={[E2, P.B, P.C]} color={C.red} o={0.18 * tri} stroke={C.red} />
          <Label p={[mid(E2, P.B)[0], P.B[1] + 60]} text="9" color={C.red} opacity={tri} size={54} />
          <Label p={[mid(E2, P.C)[0] - 60, mid(E2, P.C)[1] + 10]} text="15" color={C.red} opacity={tri} size={54} />
          <Seg a={P.B} b={P.C} color={C.red} width={16} opacity={iB} />
          <Seg a={P.B} b={P.C} color={C.amber} width={16} opacity={last} />
          <Seg a={P.E} b={P.C} color={C.violet} width={16} opacity={last} />
          <Label p={[mid(P.E, P.C)[0] - 56, mid(P.E, P.C)[1]]} text="EC" color={C.violet} opacity={last} size={50} />
        </Fig>
        {iD > 0 && (
          <g opacity={iD}>
            <rect x={1300} y={400} width={sq} height={sq} fill={C.red} fillOpacity={0.15} stroke={C.red} strokeWidth={7} />
            <Label p={[1300 + sq / 2, 400 + sq / 2]} text="13" color={C.red} size={56} />
          </g>
        )}
      </Stage>
      <Header text="Choice E" start={T(0, 0.05)} end={T(1, 0)} cross={1} />
      <Eq y={230} start={T(0, 0.3)} end={T(1, 0)} tex="18 \times 12 = 216" size={60} color={C.red} />
      <Header text="Choice A" start={T(1, 0.1)} end={T(4, 0)} cross={1} />
      <Eq y={230} start={T(1, 0.4)} end={T(3, 0)} tex="9 \times 12 = 108" size={60} color={C.red} />
      <Eq y={340} start={T(2, 0.1)} end={T(3, 0)} tex="9^2 + 12^2 = 15^2" size={56} color={C.red} />
      <Eq y={440} start={T(2, 0.5)} end={T(3, 0)} tex="9 \ne 15" size={64} color={C.red} />
      <Header text="Choice D" start={T(3, 0.1)} end={T(4, 0)} cross={1} />
      <Eq y={230} start={T(3, 0.3)} end={T(4, 0)} tex="13 \times 13 = 169" size={60} color={C.red} />
      <Header text="Choice B" start={T(4, 0.1)} end={T(5, 0.9)} cross={1} />
      <Eq y={230} start={T(4, 0.3)} end={T(5, 0.9)} tex="12 \times 12 = 144" size={60} color={C.red} />
      <Eq y={340} start={T(5, 0.2)} tex="EC > 12" size={64} color={C.violet} />
    </>
  );
};

// ----- Variant -----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fig P={VOFF} fill={0.22 * ease(f, T(1, 0.1), 14)} eF={ease(f, T(1, 0.1), 10)} w="25" h="15" wo={ease(f, T(0, 0.4), 10)} ho={ease(f, T(0, 0.7), 10)} />
      </Stage>
      <Pill x={PA} y={200} color={C.violet} style={{ ...fadeUp(f, 4), fontSize: 44 }}>Your turn!</Pill>
      <Eq y={330} start={T(1, 0.4)} tex="\text{area} = \,?" size={84} color={C.primary} />
      <NotScale />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const P = VTRUE;
  const is17 = f >= T(2, 0.45);
  const done = ease(f, T(2, 0.45), 8);
  const out = fadeTo(f, T(4, 0), 0, 10);
  const hot = pulse(f, T(0, 0.4), 50);
  return (
    <>
      <Stage>
        <Fig P={P} fill={0.22} eF={1} w="25" h="15" wo={1} ho={1}>
          <Fill pts={[P.E, P.B, P.C]} color={C.violet} o={0.2} />
          <RightMark p={P.B} a={P.E} b={P.C} />
          <Seg a={P.E} b={P.C} color={C.violet} width={10 + 8 * hot} />
          <Seg a={P.E} b={P.B} color={C.amber} width={10 + 8 * hot} />
          <Label p={[mid(P.A, P.E)[0], P.A[1] - 46]} text="17" color={C.primary} opacity={done} size={54} />
          <Label p={[mid(P.E, P.C)[0] - 56, mid(P.E, P.C)[1]]} text="17" color={C.violet} opacity={done} size={54} />
          <Label p={[mid(P.E, P.B)[0], P.B[1] + 60]} text="8" color={C.amber} opacity={done} size={54} />
        </Fig>
      </Stage>
      <div style={{ opacity: out }}>
        <Eq y={150} start={T(0, 0.45)} tex="EC + EB = 25" size={56} />
        <Eq y={250} start={T(1, 0.1)} tex="15^2 = 225" size={54} />
        <Eq y={340} start={T(1, 0.55)} tex="225 \div 25 = 9" size={54} color={C.primary} />
        <Eq y={460} start={T(2, 0.25)} tex="17 + 8 = 25" size={56} color={C.violet} />
        <Eq y={550} start={T(2, 0.55)} tex="17 - 8 = 9" size={56} color={C.violet} />
      </div>
      <Eq y={690} start={T(3, 0.3)} tex="17 \times 15 = \,?" size={64} />
      <Confetti x={1450} y={340} start={T(4, 0.54)} seed={11} />
      <Badge x={1450} y={340} w={520} text="255" start={T(4, 0.54)} />
    </>
  );
};

// ----- Recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const P = TRUEP;
  const a0 = ease(f, T(0, 0.3), 14);
  const tri = ease(f, T(1, 0.15), 14);
  const out = fadeTo(f, T(2, 0.02), 0, 10);
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Fig P={P} fill={0.22} eF={1}>
            <Fill pts={[P.E, P.B, P.C]} color={C.violet} o={0.25 * tri} />
            <RightMark p={P.B} a={P.E} b={P.C} opacity={tri} />
            {sides(P, 2, a0)}
            <Label p={[mid(P.A, P.E)[0], P.A[1] - 46]} text="x" color={C.primary} opacity={a0} size={56} />
            <Label p={[mid(P.E, P.C)[0] - 56, mid(P.E, P.C)[1]]} text="x" color={C.violet} opacity={a0} size={56} />
          </Fig>
        </Stage>
        <Note y={200} start={T(0, 0.3)} end={T(1, 0)} size={48}>equal sides: the same x twice</Note>
        <Note y={200} start={T(1, 0.15)} size={48}>a right triangle finds x</Note>
      </div>
      <SignOff start={T(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(OFFP, '18', '12', '\\text{rhombus area} = \\,?'),
  sol1: Sol1,
  'sol1-solve': Sol1Solve,
  sol2: Sol2,
  'sol2-area': Sol2Area,
  traps: Traps,
  variant: Variant,
  try2: makePause(VOFF, '25', '15', '\\text{rhombus area} = \\,?'),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the leaning rhombus in the rectangle, off scale, 18 and 12 on the sides. No 13, no 5, no 156.
export const Thumb: React.FC = () => {
  const s = (p: Pt): Pt => [(p[0] - 100) * 0.7 + 70, (p[1] - 300) * 0.7 + 160];
  const P = mk(s(OFFP.A), s(OFFP.B), s(OFFP.C), s(OFFP.D), s(OFFP.E), s(OFFP.F));
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Four equal', <span key="o" style={{ color: C.red }}>sides?</span>]}>
      <svg viewBox="0 0 760 640" style={{ width: '100%', height: '100%' }}>
        <Fig P={P} fill={0.35} size={54} w="18" h="12" wo={1} ho={1} />
      </svg>
    </ThumbFrame>
  );
};
