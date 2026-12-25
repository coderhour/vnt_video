import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import type { Timeline } from '../../lib/Explainer';

export const SLUG = '2026-12-24-crossed-chords-8-22-48';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Map = (p: Pt) => Pt;
const mk = (ox: number, oy: number, k: number): Map => (p) => [ox + p[0] * k, oy - p[1] * k];
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke="#fff" strokeWidth={3} />);

const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 28 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

const Tri: React.FC<{ pts: Pt[]; color: string; o: number; fill?: number }> = ({ pts, color, o, fill = 0.2 }) =>
  o <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={fill * o} stroke={color} strokeOpacity={o} strokeWidth={5} strokeLinejoin="round" />;

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 16;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 18} y1={cy + ux * 18} x2={cx + uy * 18} y2={cy - ux * 18} />;
      })}
    </g>
  );
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Angle arc at c from maths angle a0 to a1 (degrees, y up). */
const Arc: React.FC<{ c: Pt; a0: number; a1: number; r: number; color: string; o: number; lbl?: string; lr?: number; size?: number; wide?: number; lp?: Pt; lo?: number }> = ({ c, a0, a1, r, color, o, lbl, lr, size = 46, wide = 0, lp, lo = 1 }) => {
  if (o <= 0) return null;
  const pt = (a: number, rr: number): Pt => [c[0] + rr * Math.cos((a * Math.PI) / 180), c[1] - rr * Math.sin((a * Math.PI) / 180)];
  const p0 = pt(a0, r);
  const p1 = pt(a1, r);
  const lab = lp ?? pt((a0 + a1) / 2, lr ?? r + 52);
  return (
    <>
      <path d={`M ${c[0]} ${c[1]} L ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 0 ${p1[0]} ${p1[1]} Z`} fill={color} fillOpacity={0.22 * o} />
      <path d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 0 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={7 + wide * 5} opacity={o} strokeLinecap="round" />
      {lbl && <Lbl p={lab} text={lbl} color={color} size={size} o={o * lo} />}
    </>
  );
};

/** Bracket parallel to a→b, `d` px to the side `n` (unit), with the label at `lp` (default: beyond the bracket). */
const Brk: React.FC<{ a: Pt; b: Pt; n: Pt; d: number; text: string; color: string; o: number; lp?: Pt; size?: number }> = ({ a, b, n, d, text, color, o, lp, size = 48 }) => {
  if (o <= 0) return null;
  const a2: Pt = [a[0] + n[0] * d, a[1] + n[1] * d];
  const b2: Pt = [b[0] + n[0] * d, b[1] + n[1] * d];
  const m2 = mid(a2, b2);
  const l: Pt = lp ?? [m2[0] + n[0] * 38, m2[1] + n[1] * 38];
  return (
    <g opacity={o}>
      <line x1={a2[0]} y1={a2[1]} x2={b2[0]} y2={b2[1]} stroke={color} strokeWidth={6} strokeLinecap="round" />
      {[a2, b2].map((p, i) => (
        <line key={i} x1={p[0] - n[0] * 11} y1={p[1] - n[1] * 11} x2={p[0] + n[0] * 11} y2={p[1] + n[1] * 11} stroke={color} strokeWidth={6} strokeLinecap="round" />
      ))}
      <Lbl p={l} text={text} color={color} size={size} />
    </g>
  );
};

const Cross: React.FC<{ p: Pt; s?: number; o: number; w?: number }> = ({ p, s = 40, o, w = 14 }) => {
  if (o <= 0) return null;
  const e = s * o;
  return (
    <g stroke={C.red} strokeWidth={w} strokeLinecap="round" opacity={Math.min(1, o * 3)}>
      <line x1={p[0] - s} y1={p[1] - s} x2={p[0] - s + 2 * e} y2={p[1] - s + 2 * e} />
      <line x1={p[0] + s} y1={p[1] - s} x2={p[0] + s - 2 * e} y2={p[1] - s + 2 * e} />
    </g>
  );
};

const Icon: React.FC<{ p: Pt; ok: boolean; o: number }> = ({ p, ok, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={p[0]} cy={p[1]} r={30} fill={ok ? C.primary : C.red} />
      {ok ? <path d={`M ${p[0] - 14} ${p[1] + 1} L ${p[0] - 4} ${p[1] + 11} L ${p[0] + 14} ${p[1] - 10}`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d={`M ${p[0] - 12} ${p[1] - 12} L ${p[0] + 12} ${p[1] + 12} M ${p[0] + 12} ${p[1] - 12} L ${p[0] - 12} ${p[1] + 12}`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />}
    </g>
  );

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Frame of the very end of line i (for chimes on the answer). */
const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;
// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1020, size = 54, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = C.green }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; border?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, start, out, border, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 26, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', border: border ? `6px solid ${border}` : undefined, boxSizing: 'border-box', ...s, opacity: o, ...style }}>
      {children}
    </div>
  );
};

const PanelFade: React.FC<{ out: number; children: React.ReactNode }> = ({ out, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: 1 - ease(f, out, 10) }}>{children}</div>;
};


// ---------- geometry (maths coordinates, y up; E is the origin) ----------
type Geo = { A: Pt; B: Pt; C: Pt; D: Pt; O: Pt; M: Pt; N: Pt; R: number; k: number; ox: number; oy: number };
const G: Geo = { A: [-8, 0], B: [0, 4], C: [22, 0], D: [0, -44], O: [7, -20], M: [7, 0], N: [0, -20], R: 25, k: 12, ox: 420, oy: 236 };
const GV: Geo = { A: [-5, 0], B: [0, 3], C: [9, 0], D: [0, -15], O: [2, -6], M: [2, 0], N: [0, -6], R: Math.sqrt(85), k: 36, ox: 520, oy: 235 };
const pts = (g: Geo) => {
  const m = mk(g.ox, g.oy, g.k);
  return { A: m(g.A), B: m(g.B), C: m(g.C), D: m(g.D), O: m(g.O), M: m(g.M), N: m(g.N), E: m([0, 0]), R: g.R * g.k };
};
type P = ReturnType<typeof pts>;
const AC_COL = C.primary;
const BD_COL = C.violet;
const OR = C.amber;
const sh = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];

/** Text rotated -90° (for the label beside a vertical bracket). */
const LblR: React.FC<{ p: Pt; text: string; color: string; o?: number; size?: number }> = ({ p, text, color, o = 1, size = 48 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} transform={`rotate(-90 ${p[0]} ${p[1]})`} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

type FigProps = { g: Geo; circ?: number; ch?: number; letters?: number; mark?: number; acHl?: number; bdHl?: number; children?: React.ReactNode };
const Fig: React.FC<FigProps> = ({ g, circ = 1, ch = 1, letters = 1, mark = 1, acHl = 0, bdHl = 0, children }) => {
  const p = pts(g);
  return (
    <>
      <circle cx={p.O[0]} cy={p.O[1]} r={p.R} fill={C.card} opacity={circ} />
      <circle cx={p.O[0]} cy={p.O[1]} r={p.R} fill="none" stroke={C.ink} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${p.O[0]} ${p.O[1]})`} />
      <Seg a={p.A} b={lerp(p.A, p.C, ch)} color={C.ink} w={8} />
      <Seg a={p.B} b={lerp(p.B, p.D, ch)} color={C.ink} w={8} />
      <Seg a={p.A} b={p.C} color={AC_COL} w={14} o={acHl} />
      <Seg a={p.B} b={p.D} color={BD_COL} w={14} o={bdHl} />
      <RightMark at={p.E} toward={p.C} along={p.B} o={mark * ch} s={20} />
      <Dot p={p.E} color={C.ink} r={8} o={ch} />
      <Lbl p={sh(p.A, -46, 0)} text="A" o={letters} />
      <Lbl p={sh(p.B, 0, -48)} text="B" o={letters} />
      <Lbl p={sh(p.C, 46, 0)} text="C" o={letters} />
      <Lbl p={sh(p.D, 0, 50)} text="D" o={letters} />
      <Lbl p={sh(p.E, -32, 34)} text="E" o={letters} />
      {children}
    </>
  );
};

/** 8 and 22 above the two pieces of AC; the purple outside bracket for BD (left of the circle). */
const Lens: React.FC<{ g: Geo; v: [string, string, string]; o8?: number; o22?: number; o48?: number; dim?: number }> = ({ g, v, o8 = 1, o22 = 1, o48 = 1, dim = 1 }) => {
  const p = pts(g);
  const d = g.k > 20 ? 300 : 18 * g.k + 40;
  const lx = g.ox - d - 44;
  return (
    <g opacity={dim}>
      <Lbl p={sh(mid(p.A, p.E), -34, 44)} text={v[0]} o={o8} />
      <Lbl p={sh(mid(p.E, p.C), 0, 44)} text={v[1]} o={o22} />
      <Brk a={p.B} b={p.D} n={[-1, 0]} d={d} text="" color={BD_COL} o={o48} />
      {g.k > 20 ? <Lbl p={[lx, mid(p.B, p.D)[1]]} text={v[2]} color={BD_COL} o={o48} /> : <LblR p={[lx, mid(p.B, p.D)[1]]} text={`BD = ${v[2]}`} color={BD_COL} o={o48} />}
    </g>
  );
};

const Arrow: React.FC = () => null;

/** Circle arc from maths angle a0 up to a1 (degrees) around O (for arc BC). */
const CircArc: React.FC<{ p: P; a0: number; a1: number; color: string; o: number; w?: number }> = ({ p, a0, a1, color, o, w = 16 }) => {
  if (o <= 0) return null;
  const pt = (a: number): Pt => [p.O[0] + p.R * Math.cos((a * Math.PI) / 180), p.O[1] - p.R * Math.sin((a * Math.PI) / 180)];
  const s = pt(a0);
  const e = pt(a1);
  return <path d={`M ${s[0]} ${s[1]} A ${p.R} ${p.R} 0 0 0 ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} opacity={o} strokeLinecap="round" />;
};

const ORANGE_SOFT = 'rgba(245,159,10,0.28)';
const Rect: React.FC<{ p: P; o: number }> = ({ p, o }) =>
  o <= 0 ? null : <polygon points={[p.E, p.M, p.O, p.N].map((q) => q.join(',')).join(' ')} fill={ORANGE_SOFT} opacity={o} stroke={OR} strokeOpacity={o} strokeWidth={4} />;

const CHOICES = ['25', '26', '27', '30', '35'];
const Lead: React.FC<{ x?: number; y: number; children: React.ReactNode; color?: string; start: number }> = ({ x = 1000, y, children, color = C.violet, start }) => {
  const f = useCurrentFrame();
  return <Text x={x} y={y} w={860} size={46} weight={900} color={color} style={fadeUp(f, start)}>{children}</Text>;
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(G);
  const ring = pulse(f, at(scene, 0, 0.35), at(scene, 0, 0.75));
  const glow = ease(f, at(scene, 1, 0.08), 12);
  const pill = fadeUp(f, at(scene, 1, 0.1));
  return (
    <>
      <Stage>
        <Fig g={G} acHl={glow}>
          <Ring p={p.E} color={OR} o={ring} r={38} />
          <Lbl p={sh(mid(p.A, p.C), 0, 52)} text="?" color={AC_COL} size={72} o={glow} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 1010, top: 380, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 900, ...pill }}>
        <span style={{ background: AC_COL, color: '#fff', borderRadius: 999, padding: '12px 34px' }}>chord AC</span>
        <span style={{ color: C.muted }}>or</span>
        <span style={{ background: OR, color: '#fff', borderRadius: 999, padding: '12px 34px' }}>radius?</span>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(G);
  const name = (1 - ease(f, at(scene, 1, 0) - 2, 8)) * ease(f, 8, 12);
  const side = (i: number) => ease(f, at(scene, 1, 0.1 + i * 0.2), 12);
  const hlA = pulse(f, at(scene, 2, 0.05), at(scene, 2, 0.3));
  const hlB = pulse(f, at(scene, 2, 0.3), at(scene, 2, 0.55));
  const mk2 = pulse(f, at(scene, 2, 0.6), at(scene, 2, 0.95));
  const q = (s: string) => <Tex tex={s} size={42} />;
  return (
    <>
      <Stage>
        <Fig g={G} acHl={hlA} bdHl={hlB}>
          <Seg a={p.A} b={lerp(p.A, p.B, side(0))} color={C.ink} w={9} />
          <Seg a={p.B} b={lerp(p.B, p.C, side(1))} color={C.ink} w={9} />
          <Seg a={p.C} b={lerp(p.C, p.D, side(2))} color={C.ink} w={9} />
          <Seg a={p.D} b={lerp(p.D, p.A, side(3))} color={C.ink} w={9} />
          <Ring p={p.E} color={OR} o={mk2} r={40} />
        </Fig>
        <Lens g={G} v={['8', '22', '48']} o8={ease(f, at(scene, 3, 0.15), 10)} o22={ease(f, at(scene, 3, 0.45), 10)} o48={ease(f, at(scene, 3, 0.75), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 660, opacity: name, textAlign: 'center', width: 880 }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 110, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 44, fontWeight: 700, color: C.muted, marginTop: -6 }}>your math tutor</div>
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 100, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 40, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        <Mark on={at(scene, 1, 0.1)}>Convex quadrilateral {q('ABCD')} is inscribed in a circle {q('\\omega')}.</Mark>{' '}
        <Mark on={at(scene, 2, 0.1)}>Its diagonals {q('\\overline{AC}')} and {q('\\overline{BD}')} are perpendicular and intersect at {q('E')}.</Mark>{' '}
        <Mark on={at(scene, 3, 0.1)}>Given that {q('AE = 8')}, {q('CE = 22')}, and {q('BD = 48')},</Mark>{' '}
        <Mark on={at(scene, 4, 0.1)}>what is the radius of circle {q('\\omega')}?</Mark>
      </div>
      <Pill x={1000} y={650} color={C.violet} style={{ ...fadeUp(f, at(scene, 4, 0.3)), fontSize: 46 }}>radius = ?</Pill>
      <Choices x={1000} y={750} start={(i) => at(scene, 5, 0.12 + i * 0.17)} items={CHOICES.map((c) => <span key={c}>{c}</span>)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(G);
  const o30 = ease(f, at(scene, 0, 0.5), 10);
  const q1 = ease(f, at(scene, 1, 0.45), 10);
  const wp: Pt[] = [[-5, -10], [16, -3], [18, -30], [-3, -32], [14, -40], [-8, -16], [0, -26], [14, -12]];
  const t0 = at(scene, 2, 0.35);
  const span = Math.max(1, scene.frames - t0 - 6);
  const u = Math.min(wp.length - 1.001, Math.max(0, ((f - t0) / span) * (wp.length - 1)));
  const i0 = Math.floor(u);
  const fr = u - i0;
  const w0 = wp[i0];
  const w1 = wp[i0 + 1];
  const wm = mk(G.ox, G.oy, G.k)([w0[0] + (w1[0] - w0[0]) * fr, w0[1] + (w1[1] - w0[1]) * fr]);
  const ringO = ease(f, t0, 8) * (1 - ease(f, scene.frames - 12, 10));
  return (
    <>
      <Stage>
        <Fig g={G}>
          <Brk a={p.A} b={p.C} n={[0, 1]} d={100} text="30" color={AC_COL} o={o30} lp={[mid(p.A, p.C)[0], p.E[1] + 150]} />
          <Lbl p={sh(mid(p.B, p.E), 38, -2)} text="?" color={BD_COL} size={60} o={q1} />
          <Lbl p={sh(mid(p.E, p.D), 38, 0)} text="?" color={BD_COL} size={60} o={q1} />
          <Ring p={wm} color={C.red} o={ringO} r={46} />
        </Fig>
        <Lens g={G} v={['8', '22', '48']} />
      </Stage>
      <Eq y={140} start={at(scene, 0, 0.1)} tex={`${cl(AC_COL, 'AC = 8 + 22 = 30')}`} />
      <Eq y={250} start={at(scene, 1, 0.1)} tex={`${cl(BD_COL, 'BE = ?')}`} />
      <Eq y={340} start={at(scene, 1, 0.5)} tex={`${cl(BD_COL, 'DE = ?')}`} />
      <Pill x={1000} y={470} color={C.violet} style={{ ...fadeUp(f, at(scene, 2, 0.3)), fontSize: 50 }}>center = ?</Pill>
    </>
  );
};

const makePause = (g: Geo, v: [string, string, string], label: string, showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={g} />
        <Lens g={g} v={v} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1440} y={360} tick={TICK} />
      <Text x={1440} y={655} w={800} size={52} weight={900} color={C.violet} align="center" style={fadeUp(f, 6)}>{label}</Text>
      {showChoices && <Choices x={1000} y={745} start={() => 0} items={CHOICES.map((c) => <span key={c}>{c}</span>)} />}
    </>
  );
};

const PAIRS: [number, number, number][] = [[1, 176, 177], [2, 88, 90], [4, 44, 48], [8, 22, 30], [11, 16, 27]];

const SolPieces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(G);
  const tri = ease(f, at(scene, 2, 0.25), 12) * (1 - ease(f, at(scene, 3, 0), 10));
  const marks = ease(f, at(scene, 2, 0.35), 12) * (1 - ease(f, at(scene, 3, 0), 10));
  const bePulse = pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.9));
  const l6 = ease(f, at(scene, 6, 0.1), 10);
  const lit = ease(f, at(scene, 5, 0.6), 12);
  const ruleOut = at(scene, 3, 0) - 2;
  const em = (cx: number, cy: number, y: number, text: string, col: string) => <Lbl p={[cx, cy + y]} text={text} color={col} size={40} />;
  void em;
  const me: Pt = [1650, 520];
  const mk5 = mk(me[0], me[1], 5);
  const mO = mk5([7, 20]);
  return (
    <>
      <Stage>
        <Fig g={G} mark={1}>
          <Seg a={p.B} b={p.E} color={BD_COL} w={16} o={bePulse} />
          <Seg a={p.D} b={p.E} color={BD_COL} w={16} o={bePulse} />
          <Tri pts={[p.A, p.E, p.B]} color={AC_COL} o={tri} />
          <Tri pts={[p.D, p.E, p.C]} color={BD_COL} o={tri} />
          <Seg a={p.A} b={p.B} color={AC_COL} w={10} o={tri} />
          <Seg a={p.C} b={p.D} color={BD_COL} w={10} o={tri} />
          <CircArc p={p} a0={53.13} a1={106.26} color={OR} o={marks * 0.9} />
          <Arc c={p.A} a0={0} a1={26.565} r={64} color={OR} o={marks} />
          <Arc c={p.D} a0={63.435} a1={90} r={74} color={OR} o={marks} />
          <Lbl p={sh(mid(p.E, p.B), 40, -2)} text="4" color={BD_COL} o={l6} />
          <Lbl p={sh(mid(p.E, p.D), 40, 0)} text="44" color={BD_COL} o={l6} />
        </Fig>
        <Lens g={G} v={['8', '22', '48']} />
        <g opacity={ease(f, at(scene, 6, 0.25), 12)}>
          <circle cx={mO[0]} cy={mO[1]} r={125} fill={C.card} stroke={C.ink} strokeWidth={5} />
          <Seg a={mk5([-8, 0])} b={mk5([22, 0])} color={C.ink} w={5} />
          <Seg a={mk5([0, 44])} b={mk5([0, -4])} color={C.ink} w={5} />
          <Lbl p={sh(mk5([0, 44]), 0, -32)} text="B" size={40} />
          <Lbl p={sh(mk5([0, -4]), 0, 34)} text="D" size={40} />
          <Lbl p={sh(mk5([0, 22]), 40, 0)} text="44" color={BD_COL} size={38} />
          <Lbl p={sh(mk5([0, -2]), 38, -6)} text="4" color={BD_COL} size={38} />
          <Lbl p={[me[0] + 30, 628]} text="flipped picture" color={C.muted} size={36} />
        </g>
      </Stage>
      <PanelFade out={ruleOut}>
        <Eq y={120} start={at(scene, 1, 0.3)} tex={`${cl(AC_COL, 'AE \\cdot CE')} = ${cl(BD_COL, 'BE \\cdot DE')}`} />
        <Eq y={215} start={at(scene, 2, 0.5)} tex={`\\dfrac{AE}{DE} = \\dfrac{BE}{CE}`} />
        <Text x={1000} y={420} w={880} size={44} weight={800} color={OR} style={fadeUp(f, at(scene, 2, 0.35))}>Angles A and D open to the same arc BC, so they are equal</Text>
      </PanelFade>
      <Eq y={115} start={at(scene, 3, 0.1)} tex={`${cl(AC_COL, '8 \\cdot 22')} = 176`} />
      <Eq y={200} start={at(scene, 3, 0.55)} tex={`${cl(BD_COL, 'BE \\cdot DE')} = 176`} />
      <Text x={1000} y={285} w={300} size={36} weight={800} color={C.muted} style={fadeUp(f, at(scene, 4, 0.05))}>pairs</Text>
      <Text x={1330} y={285} w={300} size={36} weight={800} color={C.muted} style={fadeUp(f, at(scene, 5, 0.05))}>sum</Text>
      {PAIRS.map(([a, b, s], i) => (
        <div key={i}>
          <Eq x={1000} y={335 + i * 68} size={50} start={at(scene, 4, 0.12 + i * 0.16)} tex={`${a} \\cdot ${b}`} out={undefined} />
          <Eq x={1330} y={335 + i * 68} size={50} start={at(scene, 5, 0.08 + i * 0.1)} tex={`${s}`} color={i === 2 ? C.green : C.ink} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 980, top: 335 + 2 * 68 - 6, width: 520, height: 72, border: `6px solid ${C.green}`, borderRadius: 18, opacity: lit }} />
    </>
  );
};

const SolCenter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(G);
  const oOn = ease(f, at(scene, 1, 0.12), 10);
  const radii = ease(f, at(scene, 1, 0.3), 14);
  const mOn = ease(f, at(scene, 1, 0.6), 10);
  const perpM = ease(f, at(scene, 1, 0.7), 16);
  const oaOut = 1 - ease(f, at(scene, 2, 0), 12);
  const mc = ease(f, at(scene, 2, 0.15), 10);
  const nOn = ease(f, at(scene, 3, 0.45), 10);
  const perpN = ease(f, at(scene, 3, 0.55), 16);
  const half = ease(f, at(scene, 3, 0.6), 10);
  const flE = pulse(f, at(scene, 4, 0.05), at(scene, 4, 0.3));
  const flM = pulse(f, at(scene, 4, 0.3), at(scene, 4, 0.55));
  const flN = pulse(f, at(scene, 4, 0.55), at(scene, 4, 0.8));
  const rect = ease(f, at(scene, 4, 0.75), 14);
  const en = ease(f, at(scene, 5, 0.3), 10);
  const slide = ease(f, at(scene, 6, 0.05), 40);
  const lab20: Pt = [p.E[0] - 36 + (p.M[0] + 40 - (p.E[0] - 36)) * slide, mid(p.E, p.N)[1]];
  const l20 = ease(f, at(scene, 5, 0.6), 10);
  const halfY = mid(p.B, p.N);
  const b4 = ease(f, at(scene, 5, 0.1), 10);
  return (
    <>
      <Stage>
        <Fig g={G}>
          <Seg a={p.E} b={p.B} color={BD_COL} w={16} o={b4} />
          <Lbl p={sh(mid(p.E, p.B), 40, -2)} text="4" color={BD_COL} o={b4} />
          <Rect p={p} o={rect} />
          <Seg a={p.O} b={p.A} color={OR} w={7} o={radii * oaOut} />
          <Seg a={p.O} b={p.C} color={OR} w={7} o={radii} />
          <Ticks p={p.O} q={p.A} n={2} color={OR} o={radii * oaOut} />
          <Ticks p={p.O} q={p.C} n={2} color={OR} o={radii} />
          <Seg a={p.M} b={lerp(p.M, p.O, perpM)} color={C.ink} w={7} dash="14 10" />
          <Seg a={p.N} b={lerp(p.N, p.O, perpN)} color={C.ink} w={7} dash="14 10" />
          <Dot p={p.O} color={C.red} r={13} o={oOn} />
          <Lbl p={sh(p.O, -34, 14)} text="O" color={C.red} o={oOn} />
          <Dot p={p.M} color={AC_COL} o={mOn} />
          <Lbl p={sh(p.M, 30, -36)} text="M" color={AC_COL} o={mOn} />
          <Dot p={p.N} color={BD_COL} o={nOn} />
          <Lbl p={sh(p.N, -34, 4)} text="N" color={BD_COL} o={nOn} />
          <RightMark at={p.M} toward={p.O} along={p.C} o={perpM >= 1 ? 1 : 0} s={20} />
          <RightMark at={p.N} toward={p.O} along={p.B} o={perpN >= 1 ? 1 : 0} s={20} />
          <Ring p={p.E} color={C.red} o={flE} r={36} />
          <Ring p={p.M} color={C.red} o={flM} r={36} />
          <Ring p={p.N} color={C.red} o={flN} r={36} />
          <Seg a={p.M} b={p.C} color={AC_COL} w={14} o={mc} />
          <Lbl p={sh(mid(p.M, p.C), 0, 44)} text="15" color={AC_COL} o={mc} />
          <Seg a={p.E} b={p.N} color={OR} w={12} o={en * (1 - slide * 0.6)} />
          <Seg a={p.M} b={p.O} color={OR} w={12} o={slide} />
        </Fig>
        <Lens g={G} v={['8', '22', '48']} o22={1 - mc} />
        <Brk a={p.B} b={p.N} n={[-1, 0]} d={18 * G.k + 40} text="" color={C.green} o={half} />
        <Lbl p={[p.E[0] - (18 * G.k + 40) + 46, halfY[1] - 50]} text="24" color={C.green} o={half} />
        <Lbl p={lab20} text="20" color={OR} o={l20} />
      </Stage>
      <Pill x={1000} y={90} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.3)), fontSize: 46 }}>O = ?</Pill>
      <Eq y={190} start={at(scene, 1, 0.45)} tex={`${cl(OR, 'OA = OC')}`} />
      <Eq y={280} start={at(scene, 2, 0.3)} tex={`MC = \\dfrac{30}{2} = 15`} />
      <Eq y={430} start={at(scene, 3, 0.7)} tex={`BN = \\dfrac{48}{2} = 24`} />
      <Eq y={560} start={at(scene, 5, 0.35)} tex={`EN = 24 - 4 = 20`} />
      <Eq y={650} start={at(scene, 6, 0.2)} tex={`OM = EN = 20`} color={C.green} />
    </>
  );
};

const SolRadius: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(G);
  const tri = ease(f, 6, 14);
  const bars = ease(f, at(scene, 3, 0.15), 18);
  const won = ease(f, at(scene, 3, 0.55), 10);
  const aGreen = ease(f, endOf(scene, 2), 6);
  const hyp: Pt = mid(p.O, p.C);
  return (
    <>
      <Stage>
        <Fig g={G}>
          <Lbl p={sh(mid(p.E, p.B), 40, -2)} text="4" color={BD_COL} o={0.35} />
          <Tri pts={[p.O, p.M, p.C]} color={OR} o={tri} fill={0.22} />
          <Seg a={p.O} b={p.C} color={OR} w={12} o={tri} />
          <Seg a={p.M} b={p.O} color={C.ink} w={7} dash="14 10" o={tri} />
          <RightMark at={p.M} toward={p.O} along={p.C} o={tri} s={20} />
          <Dot p={p.O} color={C.red} r={13} />
          <Lbl p={sh(p.O, -34, 14)} text="O" color={C.red} />
          <Dot p={p.M} color={AC_COL} />
          <Lbl p={sh(p.M, 30, -36)} text="M" color={AC_COL} />
          <Lbl p={sh(mid(p.M, p.C), 38, 44)} text="15" color={AC_COL} o={ease(f, at(scene, 0, 0.5), 10)} />
          <Lbl p={sh(mid(p.M, p.O), 40, 0)} text="20" color={OR} o={ease(f, at(scene, 0, 0.7), 10)} />
          <Lbl p={sh(hyp, 38, 38)} text="r" color={OR} size={56} o={tri} />
        </Fig>
        <Lens g={G} v={['8', '22', '48']} o22={0} dim={0.45} />
      </Stage>
      <Eq y={110} start={at(scene, 1, 0.15)} tex={`r^2 = 15^2 + 20^2`} />
      <Eq y={200} start={at(scene, 1, 0.6)} tex={`= 225 + 400 = 625`} />
      <Eq y={310} start={at(scene, 2, 0.2)} tex={`r = \\sqrt{625} = 25`} color={C.green} size={62} />
      <Boxed x={996} y={296} w={560} h={104} start={at(scene, 2, 0.5)} />
      <Answer x={1700} y={300} value="25" start={endOf(scene, 2)} chime={CHIME} />
      <div style={{ position: 'absolute', left: 1000, top: 470, display: 'flex', gap: 22, opacity: ease(f, at(scene, 2, 0.1), 10) }}>
        {CHOICES.map((c, i) => (
          <div key={c} style={{ background: i === 0 && aGreen > 0 ? C.green : C.card, color: i === 0 && aGreen > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: i === 0 && aGreen > 0 ? '#fff' : C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 620, opacity: bars }}>
        <div style={{ width: 600 * bars, height: 66, background: AC_COL, borderRadius: 14, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', paddingLeft: 22, overflow: 'hidden', whiteSpace: 'nowrap' }}>chord AC = 30</div>
        <div style={{ width: 500 * bars, height: 66, background: OR, borderRadius: 14, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', paddingLeft: 22, marginTop: 20, overflow: 'hidden', whiteSpace: 'nowrap' }}>radius = 25</div>
      </div>
      <Text x={1640} y={630} w={240} size={44} weight={900} color={AC_COL} style={{ opacity: won }}>longer!</Text>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(G);
  const gone = ease(f, at(scene, 0, 0.5), 14);
  const dim = 1 - 0.7 * ease(f, at(scene, 1, 0.05), 12);
  const emP = ease(f, at(scene, 1, 0.45), 10) * (1 - ease(f, at(scene, 2, 0), 10));
  const emHl = ease(f, at(scene, 1, 0.45), 10);
  const l15 = ease(f, at(scene, 2, 0.05), 10);
  const l7 = ease(f, at(scene, 2, 0.7), 10);
  const slide = ease(f, at(scene, 3, 0.1), 36);
  const l7pos: Pt = [p.E[0] + (p.M[0] - p.E[0]) / 2, p.E[1] + 42 + (mid(p.N, p.O)[1] - 40 - (p.E[1] + 42)) * slide];
  const nd = ease(f, at(scene, 4, 0.3), 10);
  const tri = ease(f, at(scene, 5, 0.2), 14);
  const f8 = ease(f, at(scene, 8, 0.1), 10);
  const no20 = 1 - ease(f, at(scene, 2, 0), 8);
  const br22 = ease(f, at(scene, 2, 0.05), 10) * (1 - ease(f, at(scene, 3, 0), 10));
  return (
    <>
      <Stage>
        <Fig g={G}>
          <Rect p={p} o={1} />
          <Lbl p={sh(mid(p.E, p.N), -38, 0)} text="20" color={OR} o={dim * no20} />
          <Lbl p={sh(mid(p.M, p.O), 40, 0)} text="20" color={OR} o={dim * no20} />
          <Brk a={p.E} b={p.C} n={[0, 1]} d={100} text="22" color={AC_COL} o={br22} />
          <Lbl p={sh(mid(p.E, p.B), 40, -2)} text="4" color={BD_COL} o={1 - gone} />
          <Lbl p={sh(mid(p.E, p.D), 40, 0)} text="44" color={BD_COL} o={1 - gone} />
          <Cross p={sh(mid(p.E, p.B), 40, -2)} s={26} w={8} o={gone * (1 - gone) * 4} />
          <Cross p={sh(mid(p.E, p.D), 40, 0)} s={34} w={8} o={gone * (1 - gone) * 4} />
          <Seg a={p.E} b={p.M} color={C.green} w={16} o={emHl} />
          <Lbl p={sh(mid(p.E, p.M), 0, 112)} text="?" color={C.green} size={56} o={emP * 0} />
          <Lbl p={sh(mid(p.E, p.M), 0, 42)} text="?" color={C.green} size={52} o={emP} />
          <Dot p={p.O} color={C.red} r={13} />
          <Lbl p={sh(p.O, 30, 36)} text="O" color={C.red} />
          <Dot p={p.M} color={AC_COL} />
          <Lbl p={sh(p.M, 30, -36)} text="M" color={AC_COL} />
          <Dot p={p.N} color={BD_COL} />
          <Lbl p={sh(p.N, -34, 4)} text="N" color={BD_COL} />
          <Lbl p={sh(mid(p.M, p.C), 38, 44)} text="15" color={AC_COL} o={l15} />
          <Lbl p={l7pos} text="7" color={C.green} o={l7} />
          <Seg a={p.N} b={p.O} color={C.green} w={14} o={slide} />
          <Tri pts={[p.O, p.N, p.D]} color={OR} o={tri} fill={0.22} />
          <Seg a={p.N} b={p.D} color={BD_COL} w={14} o={nd} />
          <Seg a={p.O} b={p.D} color={OR} w={12} o={tri} />
          <RightMark at={p.N} toward={p.O} along={p.D} o={tri} s={20} />
          <Lbl p={sh(mid(p.N, p.D), -38, 0)} text="24" color={BD_COL} o={nd} />
          <Lbl p={sh(mid(p.O, p.D), 40, 8)} text="r" color={OR} size={56} o={tri} />
        </Fig>
        <Lens g={G} v={['8', '22', '48']} o22={ease(f, at(scene, 2, 0), 8) > 0 ? 0 : 1} />
        <g opacity={f8}>
          <Seg a={[1010, 750]} b={[1090, 750]} color={AC_COL} w={12} />
          <Dot p={[1050, 750]} color={C.ink} r={9} />
          <Seg a={[1010, 805]} b={[1090, 805]} color={BD_COL} w={12} />
        </g>
      </Stage>
      <Eq y={100} start={at(scene, 2, 0.2)} tex={`EM = 22 - 15 = 7`} />
      <Eq y={185} start={at(scene, 4, 0.35)} tex={`ND = \\dfrac{48}{2} = 24`} />
      <Eq y={325} start={at(scene, 6, 0.2)} tex={`r^2 = 7^2 + 24^2`} />
      <Eq y={410} start={at(scene, 6, 0.55)} tex={`= 49 + 576`} />
      <Eq y={490} start={at(scene, 7, 0.1)} tex={`= 625`} />
      <Eq y={570} start={at(scene, 7, 0.45)} tex={`r = 25`} color={C.green} size={62} />
      <Chime start={endOf(scene, 7)} />
      <Text x={1260} y={570} w={200} size={64} weight={900} color={C.green} style={{ opacity: ease(f, endOf(scene, 7), 8) }}>✓</Text>
      <Text x={1000} y={678} w={880} size={44} weight={900} color={C.violet} style={{ opacity: f8 }}>Pick this one when you know</Text>
      <Text x={1110} y={725} w={460} size={44} weight={800} color={AC_COL} style={{ opacity: f8 }}>both pieces</Text>
      <Text x={1110} y={780} w={460} size={44} weight={800} color={BD_COL} style={{ opacity: f8 }}>the whole chord</Text>
    </>
  );
};

const TRAPS: { ch: string; val: string; tex: string; line: number }[] = [
  { ch: 'B', val: '26', tex: 'CE + BE = 22 + 4 = 26', line: 0 },
  { ch: 'C', val: '27', tex: 'ON + NE = 7 + 20 = 27', line: 2 },
  { ch: 'D', val: '30', tex: 'AE + CE = 8 + 22 = 30', line: 4 },
  { ch: 'E', val: '35', tex: 'MC + OM = 15 + 20 = 35', line: 5 },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(G);
  const w = (a: number, b: number) => ease(f, at(scene, a, 0), 10) * (1 - ease(f, at(scene, b, 0), 10));
  const pathB = w(0, 2);
  const pathC = w(2, 4);
  const pathD = w(4, 5);
  const pathE = w(5, 7);
  const oOn = ease(f, at(scene, 1, 0.2), 10);
  const cornerB = ease(f, at(scene, 1, 0.1), 10) * (1 - ease(f, at(scene, 2, 0), 10));
  const eFlash = pulse(f, at(scene, 3, 0.3), at(scene, 3, 0.8));
  const insideTxt = ease(f, at(scene, 3, 0.35), 10) * (1 - ease(f, at(scene, 4, 0), 8));
  const straight = ease(f, at(scene, 6, 0.1), 14);
  const ok = ease(f, at(scene, 6, 0.5), 10);
  return (
    <>
      <Stage>
        <Fig g={G}>
          <Seg a={p.C} b={p.E} color={C.red} w={14} o={pathB} />
          <Seg a={p.E} b={p.B} color={C.red} w={14} o={pathB} />
          <Ring p={p.E} color={C.red} o={cornerB} r={38} />
          <Lbl p={sh(mid(p.E, p.C), 0, 46)} text="22" color={C.red} o={pathB} />
          <Lbl p={sh(mid(p.E, p.B), 40, -2)} text="4" color={C.red} o={pathB} />
          <Seg a={p.O} b={p.N} color={C.red} w={14} o={pathC} />
          <Seg a={p.N} b={p.E} color={C.red} w={14} o={pathC} />
          <Lbl p={sh(mid(p.N, p.O), 0, 44)} text="7" color={C.red} o={pathC} />
          <Lbl p={sh(mid(p.E, p.N), -38, 0)} text="20" color={C.red} o={pathC} />
          <Ring p={p.E} color={C.red} o={eFlash} r={38} />
          <Seg a={p.A} b={p.C} color={C.red} w={14} o={pathD} />
          <Lbl p={sh(mid(p.A, p.C), 0, 46)} text="30" color={C.red} o={pathD} />
          <Seg a={p.O} b={p.M} color={C.red} w={14} o={pathE * (1 - straight * 0.6)} />
          <Seg a={p.M} b={p.C} color={C.red} w={14} o={pathE * (1 - straight * 0.6)} />
          <Lbl p={sh(mid(p.M, p.O), 40, 0)} text="20" color={C.red} o={pathE} />
          <Seg a={p.O} b={p.C} color={C.green} w={14} o={straight * pathE} />
          <Lbl p={sh(mid(p.M, p.C), 0, 44)} text="15" color={C.red} o={pathE} />
          <Lbl p={sh(mid(p.O, p.C), 42, 34)} text="25" color={C.green} o={straight * pathE} />
          <Dot p={p.O} color={C.red} r={13} o={Math.max(oOn, pathC, pathE)} />
          <Lbl p={sh(p.O, 36, 14)} text="O" color={C.red} o={Math.max(oOn, pathC, pathE)} />
          <Dot p={p.N} color={BD_COL} o={pathC} />
          <Lbl p={sh(p.N, -34, 4)} text="N" color={BD_COL} o={pathC} />
          <Dot p={p.M} color={AC_COL} o={pathE} />
          <Lbl p={sh(p.M, 30, -36)} text="M" color={AC_COL} o={pathE} />
        </Fig>
        <Lens g={G} v={['8', '22', '48']} o8={0} o22={0} />
      </Stage>
      {TRAPS.map((t, i) => (
        <Card key={t.ch} x={1000} y={108 + i * 154} w={880} h={140} start={at(scene, t.line, 0.05)} border={C.red}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, height: '100%', paddingLeft: 26 }}>
            <div style={{ width: 76, height: 76, borderRadius: 38, background: C.red, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t.ch}</div>
            <Tex tex={t.tex} size={46} />
          </div>
        </Card>
      ))}
      <Text x={1000} y={742} w={880} size={44} weight={900} color={C.red} style={{ opacity: insideTxt }}>E is inside the circle, not on it</Text>
      <div style={{ position: 'absolute', left: 1000, top: 745, opacity: ok }}>
        <Tex tex={`15^2 + 20^2 = 25^2`} size={54} color={C.green} />
      </div>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={GV} circ={ease(f, 2, 20)} />
        <Lens g={GV} v={['5', '9', '18']} o8={ease(f, at(scene, 1, 0.12), 10)} o22={ease(f, at(scene, 1, 0.35), 10)} o48={ease(f, at(scene, 1, 0.55), 10)} />
      </Stage>
      <Text x={1000} y={120} w={880} size={62} weight={900} color={C.violet} style={fadeUp(f, at(scene, 0, 0.1))}>Your turn!</Text>
      <Text x={1000} y={230} w={880} size={44} weight={700} color={C.muted} style={fadeUp(f, at(scene, 0, 0.45))}>A new circle, two perpendicular chords</Text>
      <Eq y={380} start={at(scene, 1, 0.12)} tex={`AE = 5,\\; CE = 9,\\; BD = 18`} />
      <Pill x={1000} y={540} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.75)), fontSize: 50 }}>radius = ?</Pill>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(GV);
  const mOn = ease(f, at(scene, 0, 0.6), 10);
  const oOn = ease(f, at(scene, 0, 0.75), 10);
  const l7 = ease(f, at(scene, 0, 0.85), 10);
  const nOn = ease(f, at(scene, 1, 0.1), 10);
  const rect = ease(f, at(scene, 1, 0.3), 12);
  const l2 = ease(f, at(scene, 1, 0.55), 10);
  const slide = ease(f, at(scene, 1, 0.75), 30);
  const l2pos: Pt = [mid(p.E, p.M)[0], p.E[1] + 44 + (mid(p.N, p.O)[1] - 40 - (p.E[1] + 44)) * slide];
  const nd = ease(f, at(scene, 2, 0.3), 10);
  const tri = ease(f, at(scene, 2, 0.5), 12);
  return (
    <>
      <Stage>
        <Fig g={GV}>
          <Rect p={p} o={rect} />
          <Seg a={p.M} b={p.O} color={C.ink} w={7} dash="14 10" o={oOn} />
          <Seg a={p.N} b={p.O} color={C.ink} w={7} dash="14 10" o={nOn} />
          <Tri pts={[p.O, p.N, p.D]} color={OR} o={tri} fill={0.22} />
          <Seg a={p.O} b={p.D} color={OR} w={12} o={tri} />
          <Seg a={p.N} b={p.D} color={BD_COL} w={14} o={nd} />
          <RightMark at={p.N} toward={p.O} along={p.D} o={tri} s={22} />
          <Dot p={p.M} color={AC_COL} o={mOn} />
          <Lbl p={sh(p.M, 30, -36)} text="M" color={AC_COL} o={mOn} />
          <Dot p={p.O} color={C.red} r={13} o={oOn} />
          <Lbl p={sh(p.O, 36, 4)} text="O" color={C.red} o={oOn} />
          <Dot p={p.N} color={BD_COL} o={nOn} />
          <Lbl p={sh(p.N, -34, 4)} text="N" color={BD_COL} o={nOn} />
          <Lbl p={sh(mid(p.M, p.C), 0, -44)} text="7" color={AC_COL} o={l7} />
          <Lbl p={l2pos} text="2" color={C.green} o={l2} />
          <Lbl p={sh(mid(p.N, p.D), -38, 0)} text="9" color={BD_COL} o={nd} />
        </Fig>
        <Lens g={GV} v={['5', '9', '18']} />
      </Stage>
      <Eq y={105} start={at(scene, 0, 0.15)} tex={`AC = 5 + 9 = 14`} />
      <Eq y={185} start={at(scene, 0, 0.7)} tex={`MC = \\dfrac{14}{2} = 7`} />
      <Eq y={315} start={at(scene, 1, 0.35)} tex={`EM = 9 - 7 = 2`} />
      <Eq y={395} start={at(scene, 2, 0.35)} tex={`ND = \\dfrac{18}{2} = 9`} />
      <Eq y={530} start={at(scene, 3, 0.15)} tex={`r^2 = 2^2 + 9^2`} />
      <Eq y={615} start={at(scene, 3, 0.55)} tex={`= 4 + 81 = 85`} />
      <Eq y={715} start={at(scene, 4, 0.3)} tex={`r = \\sqrt{85}`} color={C.green} size={64} />
      <Boxed x={996} y={701} w={400} h={108} start={at(scene, 4, 0.6)} />
      <Chime start={endOf(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(G);
  const perpM = ease(f, at(scene, 0, 0.25), 18);
  const perpN = ease(f, at(scene, 0, 0.5), 18);
  const oOn = ease(f, at(scene, 0, 0.85), 10);
  const rect = ease(f, at(scene, 1, 0.1), 14);
  const tri = ease(f, at(scene, 1, 0.5), 14);
  return (
    <>
      <Stage>
        <Fig g={G}>
          <Rect p={p} o={rect} />
          <Tri pts={[p.O, p.M, p.C]} color={OR} o={tri} fill={0.2} />
          <Seg a={p.O} b={p.C} color={OR} w={12} o={tri} />
          <Seg a={p.M} b={lerp(p.M, p.O, perpM)} color={AC_COL} w={9} />
          <Seg a={p.N} b={lerp(p.N, p.O, perpN)} color={BD_COL} w={9} />
          <Dot p={p.M} color={AC_COL} o={perpM} />
          <Dot p={p.N} color={BD_COL} o={perpN} />
          <RightMark at={p.M} toward={p.O} along={p.C} o={perpM >= 1 ? 1 : 0} s={20} />
          <RightMark at={p.N} toward={p.O} along={p.B} o={perpN >= 1 ? 1 : 0} s={20} />
          <Dot p={p.O} color={C.red} r={14} o={oOn} />
          <Lbl p={sh(p.O, -34, 14)} text="O" color={C.red} o={oOn} />
          <Lbl p={sh(mid(p.M, p.C), 38, 44)} text="15" color={AC_COL} o={tri} />
          <Lbl p={sh(mid(p.M, p.O), 40, 0)} text="20" color={OR} o={tri} />
          <Lbl p={sh(mid(p.O, p.C), 42, 34)} text="25" color={OR} o={tri} />
        </Fig>
      </Stage>
      <Text x={1000} y={150} w={880} size={52} weight={900} color={C.violet} style={fadeUp(f, at(scene, 0, 0.25))}>
        Middle of a chord, then go off at a right angle
      </Text>
      <Text x={1000} y={330} w={880} size={50} weight={900} color={OR} style={fadeUp(f, at(scene, 1, 0.1))}>a rectangle</Text>
      <Eq y={430} start={at(scene, 1, 0.5)} tex={`15,\\; 20,\\; 25`} color={C.green} size={62} />
      <Eq y={520} start={at(scene, 1, 0.7)} tex={`15^2 + 20^2 = 25^2`} />
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(G, ['8', '22', '48'], 'Radius = ?', true),
  'sol1-pieces': SolPieces,
  'sol1-center': SolCenter,
  'sol1-radius': SolRadius,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause(GV, ['5', '9', '18'], 'Radius = ?', false),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the question in a few words, the figure with 8 and 22, a big "?" off the center.
export const Thumb: React.FC = () => {
  const k = 11.6;
  const m = mk(259, 88, k);
  const O = m([7, -20]);
  const R = 25 * k;
  const [A, B, Cc, D] = [m([-8, 0]), m([0, 4]), m([22, 0]), m([0, -44])];
  const E = m([0, 0]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Where’s the', <span key="n" style={{ color: C.red }}>Center?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <circle cx={O[0]} cy={O[1]} r={R} fill={C.card} stroke={C.ink} strokeWidth={8} />
        <Seg a={A} b={Cc} color={C.ink} w={11} />
        <Seg a={B} b={D} color={C.ink} w={11} />
        <RightMark at={E} toward={Cc} along={B} o={1} s={24} />
        <Lbl p={sh(mid(A, E), 8, 48)} text="8" size={60} color={AC_COL} />
        <Lbl p={sh(mid(E, Cc), 0, 48)} text="22" size={60} color={AC_COL} />
        <Lbl p={m([13, -28])} text="?" size={190} color={C.red} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
