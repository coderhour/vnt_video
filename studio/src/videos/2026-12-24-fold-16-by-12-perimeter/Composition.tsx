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
import WORDS from './words.json';

export const SLUG = '2026-12-24-fold-16-by-12-perimeter';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);


// ---------- geometry (maths coordinates, y up) ----------
type Mp = (x: number, y: number) => Pt;
const mkMap = (ox: number, oy: number, k: number): Mp => (x, y) => [ox + k * x, oy - k * y];
/** W, H, E, F, Dp are what is drawn; lw / lh are the printed side lengths. */
type Dims = { W: number; H: number; E: Pt; F: Pt; Dp: Pt; lw: string; lh: string };
const TRUE: Dims = { W: 16, H: 12, E: [12.5, 0], F: [3.5, 12], Dp: [4.48, 15.36], lw: '16', lh: '12' };
// off-scale (20 by 12 drawn) for everything shown before the pauses
const OFF20: Dims = { W: 20, H: 12, E: [13.6, 0], F: [6.4, 12], Dp: [9.41, 17.65], lw: '16', lh: '12' };
const VAR: Dims = { ...OFF20, lw: '18' };
const M1 = mkMap(100, 725, 38);
const M0 = mkMap(110, 690, 30);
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


// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of the nth occurrence of a spoken phrase in line i; throws when it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.violet, size = 48, children }) => {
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
        {sub && <div style={{ fontSize: 48, lineHeight: 1 }}>{sub}</div>}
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

const Header: React.FC<{ text: string; start: number; end?: number; cross?: number }> = ({ text, start, end, cross = 0 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PA, top: 130, display: 'flex', alignItems: 'center', ...s, opacity: o }}>
      <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '10px 32px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</div>
      <XIcon opacity={cross} />
    </div>
  );
};


// ---------- the figure ----------
type FigProps = {
  m?: Mp;
  d?: Dims;
  /** 0 = flat, 1 = A folded onto C */
  fold?: number;
  crease?: number;
  letters?: number;
  /** opacity of the side-length labels */
  sw?: number;
  sh?: number;
  lab?: { E?: number; F?: number; M?: number; G?: number };
  /** half-turn about the centre, degrees */
  spin?: number;
  /** tag under the figure */
  nts?: boolean;
  ntsTop?: boolean;
  cText?: string;
  grow?: number;
  children?: React.ReactNode;
};

const OFFS: Record<string, Pt> = { A: [-38, 40], B: [38, 40], C: [40, -30], D: [-44, -18], E: [50, -36], F: [30, -36], M: [50, 2], G: [-34, -36] };
const spinShrink = (spin: number) => 1 - 0.25 * Math.sin((Math.PI * spin) / 180) ** 2;

const Fig: React.FC<FigProps> = ({ m = M1, d = TRUE, fold = 0, crease = 1, letters = 1, sw = 1, sh = 1, lab = {}, spin = 0, nts, ntsTop, cText = 'C', grow = 0, children }) => {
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
    const o = rotv(fold > 0.5 && name === 'F' ? [-40, 32] : fold > 0.5 && name === 'D' ? [-46, 14] : OFFS[name], spin);
    return [Mc[0] + v[0] * shrink + o[0], Mc[1] + v[1] * shrink + o[1]];
  };
  const ghost = Math.min(1, Math.abs(spinO) * 2.2) * 0.8;
  const named: [string, string, Pt, number][] = [
    ['A', 'A', A, letters * Math.max(0, 1 - 2 * fold)],
    ['B', 'B', B, letters],
    ['C', cText, Cc, letters],
    ['D', 'D', Dt, letters],
    ['E', 'E', E, lab.E ?? 0],
    ['F', 'F', F, lab.F ?? 0],
  ];
  return (
    <g>
      <path d={dpath([A, B, Cc, D])} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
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
      <Label p={[m(d.W / 2, 0)[0], A[1] + 50]} text={d.lw} opacity={sw} size={52 + 14 * grow} />
      <Label p={[B[0] + 56, Mc[1]]} text={d.lh} opacity={sh} size={52 + 14 * grow} />
      {named.map(([n, t, p, o]) => (
        <Label key={n} p={pos(n, p)} text={t} opacity={o} size={52} />
      ))}
      <Label p={pos('M', Mc)} text="M" opacity={lab.M ?? 0} size={52} color={C.violet} />
      <Label p={pos('G', m(d.F[0], 0))} text="G" opacity={lab.G ?? 0} size={52} />
      {nts && <Label p={ntsTop ? [m(d.W * 0.6, 0)[0], D[1] - 44] : [m(d.W / 2, 0)[0], A[1] + 108]} text="not to scale" color={C.muted} size={48} />}
    </g>
  );
};

/** Pixel points of a figure: the folded outline is E, B, C, D', F. */
const pts = (m: Mp, d: Dims) => ({
  A: m(0, 0), B: m(d.W, 0), C: m(d.W, d.H), D: m(0, d.H), E: m(...d.E), F: m(...d.F), Dp: m(...d.Dp), M: m(d.W / 2, d.H / 2), G: m(d.F[0], 0),
});
const P = pts(M1, TRUE);
const Q = pts(M0, OFF20);
const outlineOf = (p: typeof P): Pt[] => [p.E, p.B, p.C, p.Dp, p.F];

const Glow: React.FC<{ list: Pt[]; o: number; color?: string; width?: number }> = ({ list, o, color = C.amber, width = 18 }) =>
  o <= 0 ? null : <path d={dpath(list)} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" opacity={o} />;

/** One KaTeX row whose parts appear as they are spoken (hidden parts keep their space). */
const Build: React.FC<{ y: number; parts: [string, number][]; end?: number; size?: number; color?: string; x?: number }> = ({ y, parts, end, size = 60, color, x }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return <Eq y={y} x={x} start={parts[0][1]} end={end} size={size} color={color} tex={parts.map(([t, s]) => (f >= s ? t : `\\phantom{${t}}`)).join(' ')} />;
};

const HALF = (n: number) => `${n}\\dfrac{1}{2}`;

const CHOICES = ['31', '41', '46', '51', '56'];
const ChoiceRow: React.FC<{ y: number; bump?: (i: number) => number }> = ({ y, bump = () => 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PA, top: y, display: 'flex', gap: 16, ...fadeUp(f, 2) }}>
      {CHOICES.map((v, i) => (
        <div key={v} style={{ background: bump(i) > 0.05 ? C.primarySoft : C.card, border: `4px solid ${bump(i) > 0.05 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '8px 16px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.12 * bump(i)})` }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fold = ease(f, wf(scene, 0, 'fold'), 40);
  const glow = ease(f, wf(scene, 0, 'strange'), 14);
  return (
    <>
      <Stage>
        <Fig m={M0} d={OFF20} fold={fold} sw={0} sh={0}>
          <Glow list={outlineOf(Q)} o={glow * (0.7 + 0.3 * pulse(f, wf(scene, 0, 'how'), 40))} />
          <Label p={[Q.M[0] + 100, Q.M[1] - 60]} text="?" color={C.violet} size={130} opacity={glow} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: PA, top: 290, whiteSpace: 'nowrap', fontSize: 100, fontWeight: 900, ...fadeUp(f, wf(scene, 0, 'one')) }}>One fold</div>
      <Note y={480} start={wf(scene, 0, 'how')} size={72} color={C.violet}>How far around?</Note>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const words = ['thirty one', 'forty one', 'forty six', 'fifty one', 'fifty six'];
  const bump = (i: number) => pulse(f, wf(scene, 3, words[i]), 26);
  const fold = ease(f, wf(scene, 1, 'folded'), 60);
  const glow = ease(f, wf(scene, 2, 'perimeter'), 14);
  const s16 = pulse(f, wf(scene, 0, 'sixteen'), 26);
  const s12 = pulse(f, wf(scene, 0, 'twelve'), 26);
  return (
    <>
      <Stage>
        <Fig m={M0} d={OFF20} fold={fold} grow={Math.max(s16, s12)} nts>
          <Seg a={Q.A} b={Q.B} color={C.amber} width={20} opacity={s16} />
          <Seg a={Q.B} b={Q.C} color={C.amber} width={20} opacity={s12} />
          <Ring p={Q.C} r={46} color={C.amber} opacity={pulse(f, wf(scene, 1, 'corner', 1), 30)} />
          <Glow list={outlineOf(Q)} o={glow} />
        </Fig>
      </Stage>
      <Label2 p={[288, 640]} start={wf(scene, 2, 'perimeter')}>perimeter = ?</Label2>
      <Pill x={PA} y={100} color={C.violet} style={{ ...fadeUp(f, 0), fontSize: 48 }}>AMC 8-style</Pill>
      <div style={{ position: 'absolute', left: PA, top: 200, width: 920, background: C.card, borderRadius: 32, padding: '24px 40px', fontSize: 50, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        Rectangle ABCD has <Mark on={wf(scene, 0, 'has')}><span style={{ whiteSpace: 'nowrap' }}>AB = 16</span></Mark> and <Mark on={wf(scene, 0, 'and')}><span style={{ whiteSpace: 'nowrap' }}>BC = 12</span></Mark>. It is folded so that <Mark on={wf(scene, 1, 'corner')}>corner A lands exactly on corner C</Mark>. <Mark on={wf(scene, 2, 'what')}>What is the perimeter of the folded shape?</Mark>
      </div>
      <ChoiceRow y={700} bump={bump} />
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


/** Point a fraction t of the way round a closed polygon. */
const around = (list: Pt[], t: number): Pt => {
  const segs = list.map((a, i) => [a, list[(i + 1) % list.length]] as const);
  const lens = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]));
  let d = t * lens.reduce((x, y) => x + y, 0);
  for (let i = 0; i < segs.length; i++) {
    if (d <= lens[i]) return lerp(segs[i][0], segs[i][1], d / lens[i]);
    d -= lens[i];
  }
  return list[0];
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'distance');
  const t = interpolate(f, [a, a + 90], [0, 1], clamp);
  const dot = around(outlineOf(Q), t);
  return (
    <>
      <Stage>
        <Fig m={M0} d={OFF20} fold={1} nts>
          <Glow list={outlineOf(Q)} o={ease(f, wf(scene, 0, 'outside'), 12)} />
          {f >= a && <circle cx={dot[0]} cy={dot[1]} r={22} fill={C.violet} stroke="#fff" strokeWidth={6} />}
        </Fig>
      </Stage>
      <Note y={280} start={wf(scene, 0, 'flat')} size={56}>all the way around</Note>
      <Eq y={440} start={a} tex="\text{perimeter} = \,?" size={72} color={C.primary} />
      <ChoiceRow y={620} />
    </>
  );
};

const makePause = (fig: React.ReactNode, question: string, choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>{fig}</Stage>
      <div style={{ position: 'absolute', left: PA, top: 110, whiteSpace: 'nowrap', ...fadeUp(f, 6) }}>
        <div style={{ fontSize: 48, fontWeight: 800 }}>{question}</div>
      </div>
      {choices && <ChoiceRow y={190} />}
      <Countdown scene={scene} seconds={5} x={1330} y={590} tick={TICK} />
    </>
  );
};

/** Solution-1 overlay: AE, EC, EB, tint, right angle. All opacities 0..1. */
const Sol1Marks: React.FC<{ m?: typeof P; ae?: string; eb?: string; ec?: string; aeO?: number; ebO?: number; ecO?: number; ticksO?: number; tintO?: number; rightO?: number; legO?: number }> = ({
  m = P, ae = 'x', eb = '16−x', ec = 'x', aeO = 0, ebO = 0, ecO = 0, ticksO = 0, tintO = 0, rightO = 0, legO = 0,
}) => (
  <g>
    <Fill pts={[m.E, m.B, m.C]} color={C.primary} o={0.15 * tintO} />
    <Seg a={m.E} b={m.C} color={C.violet} width={9} progress={ecO} />
    <Seg a={m.E} b={m.B} color={C.amber} width={14} opacity={legO} />
    <Seg a={m.B} b={m.C} color={C.amber} width={14} opacity={legO} />
    <Ticks a={m.A} b={m.E} n={2} color={C.violet} opacity={ticksO} />
    <Ticks a={m.E} b={m.C} n={2} color={C.violet} opacity={ticksO * ecO} />
    <RightMark p={m.B} a={m.E} b={m.C} color={C.ink} opacity={rightO} />
    <Brace a={m.A} b={m.E} n={[0, 1]} d={48} label={ae} color={C.primary} opacity={aeO} size={56} />
    <Brace a={m.E} b={m.B} n={[0, 1]} d={48} label={eb} color={C.amber} opacity={ebO} size={50} />
    <Label p={[mid(m.E, m.C)[0] - (ec.length > 2 ? 100 : 60), mid(m.E, m.C)[1] - 6]} text={ec} color={C.violet} opacity={ecO > 0.9 ? 1 : 0} size={56} />
  </g>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fold = kf(f, [[wf(scene, 0, 'points'), 0], [wf(scene, 0, 'move'), 1], [wf(scene, 0, 'each'), 1], [wf(scene, 0, 'as'), 0]]);
  const X = M1(6.5, 8);
  const far = wf(scene, 0, 'far');
  const eqO = ease(f, far, 10) * fadeTo(f, scene.lines[1].from + 20, 0, 12);
  const aeO = ease(f, wf(scene, 1, 'call a e'), 10);
  const ecO = ease(f, wf(scene, 2, 'e c'), 22);
  const ebO = ease(f, wf(scene, 2, 'e b'), 10);
  const tint = ease(f, wf(scene, 3, 'triangle'), 14);
  const legs = pulse(f, wf(scene, 3, 'right'), 50);
  return (
    <>
      <Stage>
        <Fig fold={fold} sw={1 - ease(f, scene.lines[1].from, 8)} lab={{ E: ease(f, wf(scene, 1, 'e'), 10) }}>
          <Seg a={P.A} b={X} color={C.violet} width={9} opacity={eqO} progress={ease(f, far, 14)} />
          <Seg a={X} b={P.C} color={C.violet} width={9} opacity={eqO} progress={ease(f, wf(scene, 0, 'from c'), 14)} />
          <circle cx={X[0]} cy={X[1]} r={13} fill={C.primary} opacity={ease(f, wf(scene, 0, 'crease'), 8) * fadeTo(f, scene.lines[1].from + 20, 0, 12)} />
          <Ticks a={P.A} b={X} n={2} color={C.violet} opacity={eqO * ease(f, wf(scene, 0, 'a', 0), 6)} />
          <Ticks a={X} b={P.C} n={2} color={C.violet} opacity={eqO * ease(f, wf(scene, 0, 'c'), 6)} />
          <Sol1Marks aeO={aeO} ebO={ebO} ecO={ecO} ticksO={ecO} tintO={tint} rightO={ease(f, wf(scene, 3, 'right'), 10)} legO={legs} />
        </Fig>
      </Stage>
      <Eq y={200} start={wf(scene, 1, 'x')} tex="AE = x" size={64} color={C.primary} />
      <Eq y={320} start={wf(scene, 2, 'x')} tex="EC = x" size={64} color={C.violet} />
      <Eq y={440} start={wf(scene, 2, 'sixteen')} tex="EB = 16 - x" size={64} color={C.amber} />
      <Build y={620} size={68} color={C.violet} parts={[['(16 - x)^2', wf(scene, 3, 'sixteen')], ['{} + 12^2', wf(scene, 3, 'plus')], ['{} = x^2', wf(scene, 3, 'equals')]]} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const cancel = wf(scene, 1, 'cancels');
  const half = wf(scene, 3, 'twelve');
  const eb = wf(scene, 3, 'three');
  const is = f >= half;
  return (
    <>
      <Stage>
        <Fig sw={0} lab={{ E: 1 }}>
          <Sol1Marks ae={is ? '12½' : 'x'} ec={is ? '12½' : 'x'} eb={f >= eb ? '3½' : '16−x'} aeO={1} ebO={1} ecO={1} ticksO={1} tintO={1} rightO={1} />
        </Fig>
      </Stage>
      <Build y={150} end={L(2)} parts={[['(16 - x)^2', wf(scene, 0, 'sixteen')], ['{} = 256', wf(scene, 0, 'two')], ['{} - 32x', wf(scene, 0, 'minus')], ['{} + x^2', wf(scene, 0, 'plus')]]} />
      <Eq y={270} start={wf(scene, 1, 'one')} end={L(2)} tex="12^2 = 144" size={60} />
      <Eq y={420} start={wf(scene, 1, 'x')} end={cancel} tex="256 - 32x + x^2 + 144 = x^2" size={56} />
      <Eq y={420} start={cancel + 8} end={L(2)} tex="256 - 32x + \cancel{x^2} + 144 = \cancel{x^2} + 0" size={56} color={C.red} />
      <Build y={200} end={L(3)} parts={[['32x', wf(scene, 2, 'thirty two')], ['{} = 256', wf(scene, 2, 'two')], ['{} + 144', wf(scene, 2, 'one')]]} />
      <Eq y={340} start={wf(scene, 2, 'four')} end={L(3)} tex="32x = 400" size={64} />
      <Build y={220} size={66} color={C.primary} parts={[['AE = \\dfrac{400}{32}', wf(scene, 3, 'divide')], [`{} = ${HALF(12)}`, half]]} />
      <Eq y={480} start={eb} tex={`EB = 16 - ${HALF(12)} = ${HALF(3)}`} size={60} color={C.amber} />
    </>
  );
};

const Sol1c: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  // half turn in line 0, held through line 1, turned back as line 2 starts
  const spin = kf(f, [[wf(scene, 0, 'half'), 0], [wf(scene, 0, 'places') + 10, 180], [L(2) - 30, 180], [L(2) + 4, 360]]);
  const hideEC = fadeTo(f, wf(scene, 0, 'other'), 0, 20);
  const spinHide = 1 - Math.min(1, Math.sin((Math.PI * spin) / 360) * 4);
  const cf = wf(scene, 1, 'twelve');
  const df = wf(scene, 1, 'three');
  const hand = ease(f, cf, 12);
  const tf = (p: Pt): Pt => {
    const v = rotv([p[0] - P.M[0], p[1] - P.M[1]], spin);
    const k = spinShrink(spin);
    return [P.M[0] + v[0] * k, P.M[1] + v[1] * k];
  };
  const rideN = rotv([0, 1], spin);
  const rideO = (1 - hand) * (spin > 0 ? 1 : 0);
  const ag = ease(f, wf(scene, 2, 'three'), 10);
  const gO = ease(f, wf(scene, 2, 'point'), 10);
  const ge = ease(f, wf(scene, 3, 'nine'), 10);
  const fg = ease(f, wf(scene, 3, 'twelve', 1), 10);
  const hi = ease(f, wf(scene, 4, 'crease'), 10);
  const c15 = ease(f, wf(scene, 4, 'fifteen', 1), 10);
  return (
    <>
      <Stage>
        <Fig sw={0} sh={spinHide * fadeTo(f, L(2), 0, 6)} spin={spin} lab={{ E: 1, F: ease(f, wf(scene, 0, 'f'), 10), G: gO }}>
          <Fill pts={[P.E, P.B, P.C]} color={C.primary} o={0.15 * hideEC} />
          <Seg a={P.E} b={P.C} color={C.violet} width={9} opacity={hideEC} />
          <Brace a={tf(P.A)} b={tf(P.E)} n={rideN} d={48} label="12½" color={C.primary} opacity={rideO} />
          <Brace a={tf(P.E)} b={tf(P.B)} n={rideN} d={48} label="3½" color={C.amber} opacity={rideO} />
          <g opacity={spinHide}>
            <Brace a={P.A} b={P.E} n={[0, 1]} d={48} label="12½" color={C.primary} opacity={1 - ag} />
            <Brace a={P.E} b={P.B} n={[0, 1]} d={48} label="3½" color={C.amber} opacity={1} />
          </g>
          {/* C F and D F along the top, after the same half turn */}
          <Brace a={P.F} b={P.C} n={[0, -1]} d={70} label="12½" color={C.primary} opacity={hand * fadeTo(f, L(3), 0, 10)} />
          <Brace a={P.D} b={P.F} n={[0, -1]} d={70} label="3½" color={C.amber} opacity={ease(f, df, 10) * fadeTo(f, L(3), 0, 10)} />
          <Seg a={P.F} b={P.G} color={C.violet} width={8} progress={ease(f, wf(scene, 2, 'drop'), 24)} dashed />
          <Brace a={P.A} b={P.G} n={[0, 1]} d={48} label="3½" color={C.amber} opacity={ag} />
          <Fill pts={[P.F, P.G, P.E]} color={C.violet} o={0.16 * ge} />
          <Brace a={P.G} b={P.E} n={[0, 1]} d={48} label="9" color={C.primary} opacity={ge} />
          <RightMark p={P.G} a={P.E} b={P.F} opacity={ge} />
          <Label p={[P.G[0] - 46, mid(P.F, P.G)[1]]} text="12" color={C.violet} opacity={fg} />
          <Seg a={P.E} b={P.F} color={C.green} width={20} opacity={0.9 * hi} />
          <Label p={[mid(P.E, P.F)[0] + 66, mid(P.E, P.F)[1] - 6]} text="15" color={C.green} opacity={c15} size={64} />
        </Fig>
      </Stage>
      <Eq y={190} start={wf(scene, 1, 'e')} end={wf(scene, 2, 'matches') - 10} tex="E \to F, \quad A \to C" size={60} />
      <Eq y={310} start={cf} end={wf(scene, 2, 'matches') - 10} tex={`CF = ${HALF(12)}`} size={60} color={C.primary} />
      <Eq y={485} start={df} end={wf(scene, 2, 'matches') - 10} tex={`DF = ${HALF(3)}`} size={60} color={C.amber} />
      <Eq y={125} start={wf(scene, 2, 'matches')} tex={`AG = DF = ${HALF(3)}`} size={60} color={C.amber} />
      <Build y={290} color={C.primary} parts={[[`GE = ${HALF(12)} - ${HALF(3)}`, wf(scene, 3, 'twelve')], ['{} = 9', wf(scene, 3, 'nine')]]} />
      <Eq y={455} start={wf(scene, 3, 'twelve', 1)} tex="FG = 12" size={60} color={C.violet} />
      <Build y={570} parts={[['9^2', wf(scene, 4, 'nine')], ['{} + 12^2', wf(scene, 4, 'plus')], ['{} = 225', wf(scene, 4, 'two')], ['{} = 15^2', wf(scene, 4, 'fifteen')]]} />
      <Eq y={685} start={wf(scene, 4, 'fifteen', 1)} tex="EF = 15" size={72} color={C.green} />
    </>
  );
};

/** A piece of the folded outline, drawn as the pen walks it, with its length. */
const Walk: React.FC<{ a: Pt; b: Pt; from: number; at: number; text: string; label: Pt }> = ({ a, b, from, at: t, text, label }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Seg a={a} b={b} color={C.amber} width={18} progress={ease(f, from, 30)} />
      <Label p={label} text={text} color={C.ink} size={60} opacity={ease(f, t, 8)} />
    </>
  );
};

const Outline: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fold = ease(f, wf(scene, 0, 'fold'), 50);
  const eb = wf(scene, 0, 'three');
  const bc = wf(scene, 0, 'twelve');
  const cd = wf(scene, 1, 'twelve');
  const df = wf(scene, 2, 'three');
  const fe = wf(scene, 2, 'fifteen');
  const total = wf(scene, 4, 'forty six');
  return (
    <>
      <Stage>
        <Fig fold={fold} sw={0} sh={0} lab={{ E: 1, F: 1 }} cText={f >= wf(scene, 1, 'on') ? 'C, A' : 'C'}>
          <Walk a={P.E} b={P.B} from={wf(scene, 0, 'from e')} at={eb} text="3½" label={[mid(P.E, P.B)[0], P.E[1] + 58]} />
          <Walk a={P.B} b={P.C} from={wf(scene, 0, 'from b')} at={bc} text="12" label={[P.B[0] + 58, P.M[1]]} />
          <Walk a={P.C} b={P.Dp} from={wf(scene, 1, 'side')} at={cd} text="12" label={[mid(P.C, P.Dp)[0] + 24, mid(P.C, P.Dp)[1] - 48]} />
          <Walk a={P.Dp} b={P.F} from={wf(scene, 2, 'then')} at={df} text="3½" label={[mid(P.Dp, P.F)[0] - 80, mid(P.Dp, P.F)[1] + 14]} />
          <Walk a={P.F} b={P.E} from={wf(scene, 2, 'crease')} at={fe} text="15" label={[mid(P.F, P.E)[0] - 58, mid(P.F, P.E)[1] + 24]} />
          <Glow list={outlineOf(P)} o={ease(f, total, 12)} color={C.green} />
        </Fig>
      </Stage>
      <Build y={200} parts={[[HALF(3), eb], ['{} + 12', bc], ['{} + 12', cd], [`{} + ${HALF(3)}`, df], ['{} = 31', wf(scene, 3, 'thirty one')]]} />
      <Note y={380} start={fe} size={56} color={C.green}>crease = 15</Note>
      <Build y={510} size={72} color={C.green} parts={[['31 + 15', wf(scene, 3, 'fifteen')], ['{} = 46', total]]} />
      <Confetti x={1350} y={730} start={wf(scene, 4, 'choice')} seed={21} />
      <Badge x={1350} y={730} w={540} text="C · 46" start={wf(scene, 4, 'choice')} />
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

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const fold = kf(f, [[wf(scene, 1, 'fold'), 0], [wf(scene, 1, 'inside'), 1], [L(2) - 12, 1], [L(2) + 8, 0]]);
  const in1 = f < L(2) ? 1 : 0;
  const flat = ease(f, wf(scene, 0, 'sixteen'), 12) * fadeTo(f, L(1), 0, 10);
  const red = ease(f, wf(scene, 1, 'a e'), 10) * in1;
  const redC = ease(f, wf(scene, 1, 'c f'), 10) * in1;
  const green = ease(f, wf(scene, 1, 'crease'), 10) * in1;
  const ac = ease(f, wf(scene, 2, 'diagonal'), 24);
  const mir = pulse(f, wf(scene, 3, 'mirror'), 50);
  const half = ease(f, wf(scene, 3, 'half'), 10);
  const right = ease(f, wf(scene, 3, 'right'), 10);
  const mO = ease(f, wf(scene, 4, 'm'), 10);
  const t3 = ease(f, wf(scene, 5, 'triangle'), 16);
  const me = ease(f, wf(scene, 7, 'seven'), 10);
  const ae = ease(f, wf(scene, 7, 'twelve', 1), 10);
  const mf = ease(f, wf(scene, 8, 'm f'), 16);
  const cr = ease(f, wf(scene, 8, 'fifteen'), 10);
  const n: Pt = unit(P.A, P.C);
  const up: Pt = [n[1], -n[0]];
  const onAC = (t: number, s: number): Pt => [lerp(P.A, P.C, t)[0] + up[0] * s, lerp(P.A, P.C, t)[1] + up[1] * s];
  return (
    <>
      <Stage>
        <Fig fold={fold} cText={f >= wf(scene, 1, 'inside') && f < L(2) - 6 ? 'C, A' : 'C'} lab={{ E: 1, F: 1, M: f >= L(3) ? mO : 0 }} sw={f < L(1) || f >= L(5) ? 1 : 0} sh={f < L(1) || f >= L(5) ? 1 : 0}>
          <Glow list={[P.A, P.B, P.C, P.D]} o={flat} />
          {/* A sits on C now, so edge A E lies along E C */}
          <Seg a={P.E} b={P.C} color={C.red} width={18} opacity={red} />
          <Seg a={P.C} b={P.F} color={C.red} width={18} opacity={redC} />
          <Seg a={P.E} b={P.F} color={C.green} width={18} opacity={Math.max(green, cr)} />
          <Fill pts={[P.A, P.B, P.C]} color={C.primary} o={0.14 * t3} stroke={C.primary} sw={5} />
          <Fill pts={[P.A, P.M, P.E]} color={C.violet} o={0.22 * t3} stroke={C.violet} sw={5} />
          <Seg a={P.A} b={P.C} color={INK2} width={10} progress={ac} />
          <Arrowish a={lerp(P.A, P.C, 0.3)} b={lerp(P.A, P.C, 0.7)} opacity={mir} />
          <Ring p={P.A} r={46} color={C.amber} opacity={mir} />
          <Ring p={P.C} r={46} color={C.amber} opacity={mir} />
          <Ticks a={P.A} b={P.M} color={C.amber} opacity={half} />
          <Ticks a={P.M} b={P.C} color={C.amber} opacity={half} />
          <RightMark p={P.M} a={P.E} b={P.A} opacity={right} />
          <RightMark p={P.B} a={P.A} b={P.C} opacity={t3} />
          <Arc p={P.A} a={P.B} b={P.C} r={90} color={C.red} opacity={ease(f, wf(scene, 5, 'angle', 1), 10)} />
          <Seg a={P.M} b={P.F} color={C.green} width={14} progress={mf} />
          <Label p={onAC(0.64, 48)} text="20" color={INK2} opacity={ease(f, wf(scene, 2, 'twenty'), 10) * fadeTo(f, L(4), 0, 8)} size={56} />
          <Label p={onAC(0.3, 46)} text="10" color={INK2} opacity={ease(f, wf(scene, 4, 'ten'), 10)} size={56} />
          <Label p={[mid(P.M, P.E)[0] + 54, mid(P.M, P.E)[1] - 12]} text="7½" color={C.violet} opacity={me} size={56} />
          <Label p={[mid(P.A, P.E)[0] + 60, P.A[1] - 40]} text="12½" color={C.primary} opacity={ae} size={56} />
          <Label p={[mid(P.M, P.F)[0] - 58, mid(P.M, P.F)[1] + 12]} text="7½" color={C.green} opacity={mf} size={56} />
        </Fig>
      </Stage>
      <Build y={220} end={L(1)} parts={[['2 \\times (16', wf(scene, 0, 'sixteen')], ['{} + 12)', wf(scene, 0, 'twelve')], ['{} = 56', wf(scene, 0, 'fifty six')]]} />
      <Note y={220} start={wf(scene, 1, 'tucks')} end={L(2)} color={C.red}>AE and CF end up inside</Note>
      <Note y={360} start={wf(scene, 1, 'crease')} end={L(2)} color={C.green}>the crease is a new edge</Note>
      <Build y={220} end={L(3)} parts={[['AC^2', wf(scene, 2, 'its square')], ['{} = 256', wf(scene, 2, 'two')], ['{} + 144', wf(scene, 2, 'one')], ['{} = 400', wf(scene, 2, 'four')]]} />
      <Eq y={380} start={wf(scene, 2, 'twenty')} end={L(3)} tex="AC = 20" size={68} color={C.primary} />
      <Note y={220} start={wf(scene, 3, 'mirror')} end={L(4)}>A and C: mirror images</Note>
      <Note y={360} start={wf(scene, 3, 'half')} end={L(4)} color={C.violet}>AC is cut in half at 90°</Note>
      <Build y={220} end={L(5)} parts={[['AM = \\dfrac{20}{2}', wf(scene, 4, 'half')], ['{} = 10', wf(scene, 4, 'ten')]]} />
      <Note y={220} start={wf(scene, 5, 'compare')} end={L(6)}>triangle AME and triangle ABC</Note>
      <Build y={200} end={L(7)} size={64} parts={[['\\dfrac{AM}{AB} = \\dfrac{10}{16}', wf(scene, 6, 'ten', 1)], ['{} = \\dfrac{5}{8}', wf(scene, 6, 'five')]]} />
      <Build y={170} end={L(9)} color={C.violet} parts={[['ME = \\dfrac{5}{8} \\times 12', wf(scene, 7, 'five')], [`{} = ${HALF(7)}`, wf(scene, 7, 'seven')]]} />
      <Build y={340} end={L(8)} color={C.primary} parts={[['AE = \\dfrac{5}{8} \\times 20', wf(scene, 7, 'five', 1)], [`{} = ${HALF(12)}`, wf(scene, 7, 'twelve', 1)]]} />
      <Eq y={340} start={wf(scene, 8, 'm f')} end={L(9)} tex={`MF = ME = ${HALF(7)}`} size={60} color={C.green} />
      <Eq y={490} start={wf(scene, 8, 'fifteen')} end={L(9)} tex="EF = 15" size={64} color={C.green} />
      <Eq y={620} start={wf(scene, 8, 'twenty five')} end={L(9)} tex="AE + CF = 25" size={64} color={C.red} />
      <Build y={260} size={76} parts={[['56', wf(scene, 9, 'fifty six')], ['{} - 25', wf(scene, 9, 'minus')], ['{} + 15', wf(scene, 9, 'plus')], ['{} = 46', wf(scene, 9, 'forty six')]]} />
      <Confetti x={1350} y={560} start={wf(scene, 9, 'again')} seed={7} />
      <Badge x={1350} y={560} w={600} text="C · 46" sub="Same answer!" start={wf(scene, 9, 'again')} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const fold = ease(f, L(1), 24);
  const l = (i: number) => (i === 3 || f < L(i + 1) ? (f >= L(i) ? 1 : 0) : 0);
  const paper = [[P.E, P.B], [P.B, P.C], [P.C, P.Dp], [P.Dp, P.F]] as const;
  const end = (i: number) => L(i) + scene.lines[i].frames - 45;
  return (
    <>
      <Stage>
        <Fig fold={fold} sw={f < L(1) ? 1 : 0} sh={f < L(1) ? 1 : 0}>
          <Glow list={[P.A, P.B, P.C, P.D]} o={l(0) * ease(f, wf(scene, 0, 'perimeter'), 12)} color={C.red} />
          {paper.map(([a, b], i) => (
            <Seg key={i} a={a} b={b} color={C.amber} width={18} opacity={f >= wf(scene, 1, 'thirty one') ? 1 : 0} />
          ))}
          <Seg a={P.E} b={P.F} color={C.green} width={20} opacity={ease(f, wf(scene, 1, 'crease'), 10)} />
          <Seg a={P.A} b={P.C} color={C.red} width={10} dashed progress={ease(f, wf(scene, 2, 'whole'), 24)} opacity={l(2)} />
          <Seg a={P.A} b={P.M} color={C.red} width={14} progress={ease(f, wf(scene, 3, 'half'), 20)} opacity={l(3)} />
          <Label p={[lerp(P.A, P.C, 0.27)[0] - 30, lerp(P.A, P.C, 0.27)[1] - 40]} text="20" color={C.red} size={56} opacity={l(2) * ease(f, wf(scene, 2, 'twenty'), 8)} />
          <Label p={[mid(P.A, P.M)[0] - 20, mid(P.A, P.M)[1] - 46]} text="10" color={C.red} size={56} opacity={l(3) * ease(f, wf(scene, 3, 'ten'), 8)} />
        </Fig>
      </Stage>
      <Header text="E · 56: flat paper" start={L(0)} end={L(1)} cross={ease(f, end(0), 8)} />
      <Note y={280} start={wf(scene, 0, 'before')} end={L(1)}>that's before the fold</Note>
      <Header text="A · 31: no crease" start={L(1)} end={L(2)} cross={ease(f, end(1), 8)} />
      <Note y={280} start={wf(scene, 1, 'outside')} end={L(2)} color={C.green}>the crease is an edge too</Note>
      <Header text="D · 51: whole diagonal" start={L(2)} end={L(3)} cross={ease(f, end(2), 8)} />
      <Eq y={280} start={wf(scene, 2, 'twenty')} end={L(3)} tex="31 + 20 = 51" size={64} />
      <Note y={440} start={wf(scene, 2, 'twenty') + 8} end={L(3)} color={C.green}>the crease is 15, not 20</Note>
      <Header text="B · 41: half diagonal" start={L(3)} cross={ease(f, end(3), 8)} />
      <Eq y={280} start={wf(scene, 3, 'ten')} tex="31 + 10 = 41" size={64} />
      <Note y={440} start={wf(scene, 3, 'ten') + 8} color={C.green}>the crease is 15, not 10</Note>
    </>
  );
};

const V = pts(M0, VAR);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fold = kf(f, [[wf(scene, 1, 'fold'), 0], [wf(scene, 1, 'lands') + 14, 1], [wf(scene, 1, 'crease'), 1], [wf(scene, 1, 'crease') + 24, 0]]);
  return (
    <>
      <Stage>
        <Fig m={M0} d={VAR} fold={fold} crease={ease(f, wf(scene, 1, 'fold'), 14)} sw={ease(f, wf(scene, 0, 'eighteen'), 10)} sh={ease(f, wf(scene, 0, 'twelve'), 10)} lab={{ E: ease(f, wf(scene, 1, 'e'), 10) }} nts />
      </Stage>
      <Pill x={PA} y={200} color={C.violet} style={{ ...fadeUp(f, 4), fontSize: 56 }}>Your turn!</Pill>
      <Eq y={360} start={wf(scene, 1, 'how')} tex="AE = \,?" size={80} color={C.primary} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const x = wf(scene, 0, 'x');
  const ec = wf(scene, 0, 'e c');
  const eb = wf(scene, 0, 'e b');
  const cancel = wf(scene, 2, 'cancels');
  const done = wf(scene, 4, 'thirteen');
  const is = f >= done;
  return (
    <>
      <Stage>
        <Fig m={M0} d={VAR} sw={1 - ease(f, x, 8)} lab={{ E: 1 }} nts ntsTop>
          <Sol1Marks m={V} ae={is ? '13' : 'x'} ec={is ? '13' : 'x'} eb="18−x" aeO={ease(f, x, 10)} ecO={ease(f, ec, 20)} ebO={ease(f, eb, 10)} ticksO={ease(f, ec, 20)} tintO={ease(f, L(1), 14)} rightO={ease(f, L(1), 14)} />
        </Fig>
      </Stage>
      <Eq y={200} start={x} end={L(1)} tex="AE = x" size={60} color={C.primary} />
      <Eq y={320} start={wf(scene, 0, 'x', 1)} end={L(1)} tex="EC = x" size={60} color={C.violet} />
      <Eq y={440} start={wf(scene, 0, 'eighteen')} end={L(1)} tex="EB = 18 - x" size={60} color={C.amber} />
      <Build y={220} end={L(2)} size={64} color={C.violet} parts={[['(18 - x)^2', wf(scene, 1, 'eighteen')], ['{} + 12^2', wf(scene, 1, 'plus')], ['{} = x^2', wf(scene, 1, 'equals')]]} />
      <Eq y={170} start={L(2)} end={cancel} tex="324 - 36x + x^2 + 144 = x^2" size={56} />
      <Eq y={170} start={cancel + 8} end={L(3)} tex="324 - 36x + \cancel{x^2} + 144 = \cancel{x^2} + 0" size={56} color={C.red} />
      <Build y={310} end={L(3)} parts={[['36x', wf(scene, 2, 'thirty six')], ['{} = 324 + 144', wf(scene, 2, 'three')], ['{} = 468', wf(scene, 2, 'four')]]} />
      <Build y={220} size={72} color={C.primary} parts={[['x = \\dfrac{468}{36}', wf(scene, 3, 'divide')], ['{} = 13', done]]} />
      <Confetti x={1350} y={600} start={wf(scene, 4, 'nice')} seed={13} />
      <Badge x={1350} y={600} w={520} text="AE = 13" start={done} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const out = fadeTo(f, L(2), 0, 10);
  const a1 = ease(f, wf(scene, 0, 'crease'), 14);
  const fold = ease(f, wf(scene, 1, 'walk'), 30);
  const card: React.CSSProperties = { position: 'absolute', left: PA, top: 260, width: 920, background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: 56, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Fig fold={f >= L(1) ? fold : 0} lab={{ E: 1, F: 1, M: f < L(1) ? a1 : 0 }} sw={0} sh={0}>
            {f < L(1) && (
              <g>
                <Seg a={P.A} b={P.C} color={INK2} width={10} progress={a1} />
                <Ticks a={P.A} b={P.M} color={C.amber} opacity={a1} />
                <Ticks a={P.M} b={P.C} color={C.amber} opacity={a1} />
                <RightMark p={P.M} a={P.E} b={P.A} opacity={ease(f, wf(scene, 0, 'right'), 10)} />
              </g>
            )}
            <Glow list={outlineOf(P)} o={ease(f, wf(scene, 1, 'folded'), 12)} />
            <Seg a={P.E} b={P.F} color={C.green} width={22} opacity={ease(f, wf(scene, 1, 'crease'), 10)} />
          </Fig>
        </Stage>
        <div style={{ ...card, opacity: ease(f, wf(scene, 0, 'crease'), 12) * fadeTo(f, L(1), 0, 10) }}>the crease cuts AC in half, at a right angle</div>
        <div style={{ ...card, opacity: ease(f, L(1) + 6, 12) }}>walk around: the crease counts as an edge</div>
      </div>
      <SignOff start={L(2)} text="Happy folding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(<Fig m={M0} d={OFF20} fold={1} nts />, 'What is the folded shape’s perimeter?', true),
  sol1: Sol1,
  sol1b: Sol1b,
  sol1c: Sol1c,
  outline: Outline,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(<Fig m={M0} d={VAR} lab={{ E: 1 }} nts />, 'A is folded onto C. How long is AE?', false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: off-scale paper mid-fold, a "?" on the outline. No choices, no answer.
export const Thumb: React.FC = () => {
  const m = mkMap(70, 600, 26);
  const t = pts(m, OFF20);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['One fold.', <span key="o" style={{ color: C.red, fontSize: 84 }}>New perimeter?</span>]}>
      <svg viewBox="0 0 700 690" style={{ width: '100%', height: '100%' }}>
        <Fig m={m} d={OFF20} fold={0.72}>
          <Label p={[t.M[0] + 188, t.M[1] + 10]} text="?" color={C.violet} size={150} />
        </Fig>
      </svg>
    </ThumbFrame>
  );
};
