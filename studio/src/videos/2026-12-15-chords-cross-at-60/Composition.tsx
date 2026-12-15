import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import type { Timeline } from '../../lib/Explainer';

export const SLUG = '2026-12-15-chords-cross-at-60';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
type Map = (p: Pt) => Pt;
const S3 = Math.sqrt(3);
const mk = (ox: number, oy: number, k: number): Map => (p) => [ox + p[0] * k, oy - p[1] * k];
const MA = mk(400, 790, 25); // main figure: X = 400 + 25x, Y = 790 - 25y
const MV = mk(400, 760, 40); // variant: X = 400 + 40x, Y = 760 - 40y

type Geo = { P: Pt; A: Pt; B: Pt; C: Pt; D: Pt; O: Pt; M: Pt; N: Pt; Q: Pt; R: number; k: number; lens: [string, string, string] };
const G: Geo = { P: [0, 0], A: [-6, 0], B: [8, 0], C: [-1, -S3], D: [12, 12 * S3], O: [1, 7 * S3], M: [1, 0], N: [5.5, 5.5 * S3], Q: [22, 0], R: 14, k: 25, lens: ['6', '8', '2'] };
const GV: Geo = { P: [0, 0], A: [-4, 0], B: [6, 0], C: [-1, -S3], D: [6, 6 * S3], O: [1, 3 * S3], M: [1, 0], N: [2.5, 2.5 * S3], Q: [10, 0], R: Math.sqrt(52), k: 40, lens: ['4', '6', '2'] };

const px = (g: Geo, m: Map) => ({ P: m(g.P), A: m(g.A), B: m(g.B), C: m(g.C), D: m(g.D), O: m(g.O), M: m(g.M), N: m(g.N), Q: m(g.Q) });

const AB_COL = C.blue;
const CD_COL = C.violet;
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

// ---------- the figure ----------
type FigProps = { noP?: boolean; pOp?: number; g: Geo; m: Map; circ?: number; ch?: number; letters?: number; lens?: number; arc?: number; rad?: number; abHl?: number; cdHl?: number; arcWide?: number; letterColor?: string; children?: React.ReactNode };

const Fig: React.FC<FigProps> = ({ noP = false, pOp = 1, g, m, circ = 1, ch = 1, letters = 1, lens = 1, arc = 1, rad = 0, abHl = 0, cdHl = 0, arcWide = 0, children }) => {
  const p = px(g, m);
  const R = g.R * g.k;
  const big = g.k > 30;
  const ab = lerp(p.A, p.B, ch);
  const cd = lerp(p.C, p.D, ch);
  const rEnd: Pt = [p.O[0] + R * Math.cos((150 * Math.PI) / 180), p.O[1] - R * Math.sin((150 * Math.PI) / 180)];
  const pc = mid(p.P, p.C);
  return (
    <>
      <circle cx={p.O[0]} cy={p.O[1]} r={R} fill={C.card} opacity={circ} />
      <circle cx={p.O[0]} cy={p.O[1]} r={R} fill="none" stroke={C.ink} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${p.O[0]} ${p.O[1]})`} />
      <Seg a={p.A} b={ab} color={C.ink} w={8} />
      <Seg a={p.C} b={cd} color={C.ink} w={8} />
      <Seg a={p.A} b={p.B} color={AB_COL} w={13} o={abHl} />
      <Seg a={p.C} b={p.D} color={CD_COL} w={13} o={cdHl} />
      {rad > 0 && (
        <>
          <Seg a={p.O} b={lerp(p.O, rEnd, rad)} color={C.amber} w={7} dash="14 10" />
          <Lbl p={[mid(p.O, rEnd)[0] + 30, mid(p.O, rEnd)[1] - 52]} text="r = ?" color={C.amber} size={52} o={rad} />
        </>
      )}
      <Dot p={p.P} color={C.ink} r={9} o={ch} />
      <Arc c={p.P} a0={0} a1={60} r={big ? 70 : 55} color={C.amber} o={arc} lbl="60°" lr={big ? 128 : 108} wide={arcWide} />
      <Lbl p={[(p.A[0] + p.P[0]) / 2, p.A[1] - 46]} text={g.lens[0]} color={C.ink} o={lens} />
      <Lbl p={[p.B[0] - 32, p.B[1] - 46]} text={g.lens[1]} color={C.ink} o={lens} />
      <Lbl p={[pc[0] + 30, pc[1] + 22]} text={g.lens[2]} color={C.ink} o={lens} />
      <Lbl p={[p.A[0] - 44, p.A[1] - 2]} text="A" o={letters} />
      <Lbl p={[p.B[0] + 44, p.B[1] + 4]} text="B" o={letters} />
      <Lbl p={[p.C[0] - 38, p.C[1] + 3]} text="C" size={44} o={letters} />
      <Lbl p={[p.D[0] + 38, p.D[1] - 28]} text="D" o={letters} />
      <Lbl p={[p.P[0] - 26, p.P[1] - 38]} text="P" o={noP ? 0 : letters * pOp} />
      {children}
    </>
  );
};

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

const CHOICES = ['7', '11', '12', '13', '14'];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slip = at(scene, 0, 0.55);
  const l2 = at(scene, 1, 0);
  const wob = f > slip ? Math.sin((f - slip) * 0.7) * 6 * Math.max(0, 1 - (f - slip) / 90) : 0;
  const out = 1 - ease(f, l2 - 4, 10);
  const skA = ease(f, at(scene, 1, 0.1), 14);
  const c1: Pt = [1230, 560];
  const c2: Pt = [1630, 560];
  const ch2y = 485;
  const hl = Math.sqrt(140 * 140 - 75 * 75);
  return (
    <>
      <Stage>
        <Fig g={G} m={MA} rad={1} />
        <g opacity={skA}>
          <circle cx={c1[0]} cy={c1[1]} r={140} fill={C.card} stroke={C.ink} strokeWidth={6} />
          <Seg a={[c1[0] - 140, c1[1]]} b={[c1[0] + 140, c1[1]]} color={C.ink} w={7} />
          <Seg a={c1} b={[c1[0] + 140, c1[1]]} color={C.green} w={13} />
          <Dot p={c1} color={C.ink} r={9} />
          <Lbl p={[c1[0], c1[1] + 200]} text="half = radius" color={C.green} size={50} />
          <Icon p={[c1[0], c1[1] - 190]} ok o={ease(f, at(scene, 1, 0.3), 8)} />
          <circle cx={c2[0]} cy={c2[1]} r={140} fill={C.card} stroke={C.ink} strokeWidth={6} />
          <Seg a={[c2[0] - hl, ch2y]} b={[c2[0] + hl, ch2y]} color={C.ink} w={7} />
          <Seg a={[c2[0], ch2y]} b={[c2[0] + hl, ch2y]} color={C.red} w={13} />
          <Seg a={c2} b={[c2[0] + hl, ch2y]} color={C.amber} w={7} dash="12 9" />
          <Dot p={c2} color={C.ink} r={9} />
          <Lbl p={[c2[0], c2[1] + 200]} text="half ≠ radius" color={C.red} size={50} />
          <Icon p={[c2[0], c2[1] - 190]} ok={false} o={ease(f, at(scene, 1, 0.6), 8)} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1180, top: 330, width: 540, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${wob}deg)`, background: C.card, border: `8px solid ${C.red}`, borderRadius: 36, fontSize: 190, fontWeight: 900, color: C.red, boxShadow: '0 8px 30px rgba(239,67,67,0.18)', opacity: fadeUp(f, at(scene, 0, 0.08)).opacity as number * out }}>
        13?
      </div>
      <Stage>
        <g opacity={out}>
          <Cross p={[1450, 480]} s={120} o={ease(f, slip, 14)} w={22} />
        </g>
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const name = 1 - ease(f, at(scene, 1, 0) - 2, 8);
  const hlA = pulse(f, at(scene, 1, 0.2), at(scene, 1, 0.4));
  const hlB = pulse(f, at(scene, 1, 0.5), at(scene, 1, 0.75));
  return (
    <>
      <Stage>
        <Fig g={G} m={MA} circ={ease(f, 2, 24)} ch={ease(f, 10, 20)} lens={ease(f, at(scene, 2, 0.15), 10)} arc={ease(f, at(scene, 3, 0.2), 10)} abHl={hlA} cdHl={hlB} />
      </Stage>
      <div style={{ position: 'absolute', left: 1240, top: 660, opacity: name * ease(f, 8, 12), textAlign: 'center' }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 110, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 44, fontWeight: 700, color: C.muted, marginTop: -6 }}>your math tutor</div>
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 120, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 42, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        In circle <Tex tex="\omega" size={44} />, <Mark on={at(scene, 1, 0.2)}>chords <Tex tex="\overline{AB}" size={44} /> and <Tex tex="\overline{CD}" size={44} /></Mark> intersect at a point <Tex tex="P" size={44} /> inside the circle such that{' '}
        <Mark on={at(scene, 2, 0.2)}><Tex tex="PA = 6" size={44} />, <Tex tex="PB = 8" size={44} />, <Tex tex="PC = 2" size={44} /></Mark>, and <Mark on={at(scene, 3, 0.15)}><Tex tex="\angle BPD = 60^\circ" size={44} /></Mark>. What is the radius of circle <Tex tex="\omega" size={44} />?
      </div>
      <Choices x={1000} y={650} start={(i) => at(scene, 4, 0.1 + i * 0.12)} items={CHOICES.map((c) => <span key={c}>{c}</span>)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = px(G, MA);
  const glow = ease(f, 6, 10) * (1 - ease(f, at(scene, 1, 0), 10));
  const arcP = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.5));
  const goal = ease(f, at(scene, 2, 0.15), 12);
  const rEnd: Pt = [p.O[0] + 350 * Math.cos((-30 * Math.PI) / 180), p.O[1] - 350 * Math.sin((-30 * Math.PI) / 180)];
  const pdMid = mid(p.P, p.D);
  return (
    <>
      <Stage>
        <Fig g={G} m={MA} arcWide={arcP} rad={1 - goal}>
          <Seg a={p.P} b={p.A} color={C.green} w={14} o={glow} />
          <Seg a={p.P} b={p.B} color={C.green} w={14} o={glow} />
          <Seg a={p.P} b={p.C} color={C.green} w={14} o={glow} />
          <Seg a={p.P} b={p.D} color={CD_COL} w={11} dash="16 12" o={ease(f, at(scene, 0, 0.45), 10)} />
          <Lbl p={[pdMid[0] + 40, pdMid[1] + 20]} text="?" color={CD_COL} size={64} o={ease(f, at(scene, 0, 0.55), 10)} />
          <Seg a={p.O} b={rEnd} color={C.amber} w={11} o={goal} />
          <Dot p={p.O} color={C.amber} r={12} o={goal} />
        </Fig>
      </Stage>
      <Check x={1040} y={180} start={at(scene, 0, 0.1)}>Three pieces known</Check>
      <Check x={1040} y={290} start={at(scene, 1, 0.1)}>Angle between chords: 60°</Check>
      <Text x={1040} y={410} w={800} size={46} weight={800} color={CD_COL} style={fadeUp(f, at(scene, 0, 0.5))}>PD is not known yet</Text>
      <Pill x={1040} y={560} color={C.violet} style={{ ...fadeUp(f, goal > 0 ? at(scene, 2, 0.15) : 9999), fontSize: 46 }}>
        Goal: the radius
      </Pill>
      <Text x={1040} y={660} w={800} size={44} weight={700} color={C.muted} style={fadeUp(f, at(scene, 2, 0.4))}>
        center to circle
      </Text>
    </>
  );
};

const makePause = (g: Geo, m: Map, label: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={g} m={m} rad={1} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1440} y={500} tick={TICK} />
      <Text x={1440} y={735} w={800} size={52} weight={900} color={C.violet} align="center" style={fadeUp(f, 6)}>{label}</Text>
    </>
  );
};

const SolPD: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = px(G, MA);
  const ruleOn = ease(f, at(scene, 1, 0.1), 10) * (1 - ease(f, at(scene, 3, 0), 10) * 0.6);
  const pd = ease(f, at(scene, 2, 0.7), 10);
  const qmark = ease(f, at(scene, 0, 0.5), 10) * (1 - pd);
  const abOn = ease(f, at(scene, 3, 0.1), 10);
  const cdOn = ease(f, at(scene, 3, 0.55), 10);
  const pdMid = mid(p.P, p.D);
  const ruleHl = ruleOn * (1 - ease(f, at(scene, 3, 0), 10));
  return (
    <>
      <Stage>
        <Fig g={G} m={MA} lens={1} arc={1}>
          <Seg a={p.P} b={p.D} color={CD_COL} w={11} dash="16 12" o={ease(f, 6, 10) * (1 - pd)} />
          <Seg a={p.P} b={p.D} color={CD_COL} w={13} o={pd} />
          <Seg a={p.P} b={p.A} color={AB_COL} w={14} o={ruleHl} />
          <Seg a={p.P} b={p.B} color={AB_COL} w={14} o={ruleHl} />
          <Seg a={p.P} b={p.C} color={CD_COL} w={14} o={ruleHl} />
          <Seg a={p.P} b={p.D} color={CD_COL} w={14} o={ruleHl * pd} />
          <Seg a={p.A} b={p.B} color={AB_COL} w={14} o={abOn} />
          <Seg a={p.C} b={p.D} color={CD_COL} w={14} o={cdOn} />
          <Lbl p={[pdMid[0] + 44, pdMid[1] + 22]} text="?" color={CD_COL} size={64} o={qmark} />
          <Lbl p={[pdMid[0] + 50, pdMid[1] + 22]} text="24" color={CD_COL} size={60} o={pd} />
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 1, 0.15)} tex={`${cl(AB_COL, 'PA \\cdot PB')} = ${cl(CD_COL, 'PC \\cdot PD')}`} />
      <Eq y={250} start={at(scene, 2, 0.1)} tex={`${cl(AB_COL, '6 \\cdot 8')} = ${cl(CD_COL, '2 \\cdot PD')}`} />
      <Eq y={340} start={at(scene, 2, 0.4)} tex={`48 = ${cl(CD_COL, '2 \\cdot PD')}`} />
      <Eq y={430} start={at(scene, 2, 0.72)} tex={`PD = 24`} color={C.green} size={62} />
      <Boxed x={996} y={414} w={380} h={102} start={at(scene, 2, 0.85)} />
      <Eq y={590} start={at(scene, 3, 0.2)} tex={`${cl(AB_COL, 'AB')} = 6 + 8 = 14`} />
      <Eq y={690} start={at(scene, 3, 0.62)} tex={`${cl(CD_COL, 'CD')} = 2 + 24 = 26`} />
    </>
  );
};

const SolMid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = px(G, MA);
  const inset = 1 - ease(f, at(scene, 1, 0), 10);
  const insetIn = ease(f, 4, 12);
  const mn = ease(f, at(scene, 1, 0.35), 10);
  const l3 = ease(f, at(scene, 2, 0.15), 10) * (1 - ease(f, at(scene, 3, 0), 10));
  const pm = ease(f, at(scene, 2, 0.6), 10) * (1 - ease(f, at(scene, 3, 0), 10));
  const l4 = ease(f, at(scene, 3, 0.15), 10) * (1 - ease(f, at(scene, 4, 0), 10));
  const pn = ease(f, at(scene, 3, 0.6), 10) * (1 - ease(f, at(scene, 4, 0), 10));
  const perp = ease(f, at(scene, 4, 0.15), 24);
  const oPop = ease(f, at(scene, 4, 0.6), 10);
  const tk3 = ease(f, at(scene, 2, 0.1), 10);
  const tk4 = ease(f, at(scene, 3, 0.1), 10);
  const c1: Pt = [1450, 470];
  const nL: Pt = [-0.866, -0.5];
  const nR: Pt = [0.866, 0.5];
  const oN = lerp(p.N, p.O, perp);
  const oM = lerp(p.M, p.O, perp);
  return (
    <>
      <Stage>
        <Fig g={G} m={MA} lens={0} arc={0}>
          <Seg a={p.A} b={p.M} color={AB_COL} w={13} o={l3} />
          <Seg a={p.P} b={p.M} color={C.green} w={13} o={pm} />
          <Ticks p={p.A} q={p.M} n={1} color={AB_COL} o={tk3} />
          <Ticks p={p.M} q={p.B} n={1} color={AB_COL} o={tk3} />
          <Ticks p={p.C} q={p.N} n={2} color={CD_COL} o={tk4} />
          <Ticks p={p.N} q={p.D} n={2} color={CD_COL} o={tk4} />
          <Lbl p={[325, 744]} text="7" color={AB_COL} o={l3} />
          <Lbl p={[412, 836]} text="1" color={C.green} size={44} o={pm} />
          <Brk a={p.C} b={p.N} n={nL} d={52} text="13" color={CD_COL} o={l4} />
          <Brk a={p.P} b={p.N} n={nR} d={70} text="11" color={C.green} o={pn} />
          <Seg a={p.M} b={oM} color={C.green} w={7} dash="14 10" />
          <Seg a={p.N} b={oN} color={C.green} w={7} dash="14 10" />
          <RightMark at={p.M} toward={p.O} along={p.B} o={perp >= 1 ? 1 : 0} />
          <RightMark at={p.N} toward={p.O} along={p.P} o={perp >= 1 ? 1 : 0} />
          <Dot p={p.M} color={C.green} o={mn} />
          <Dot p={p.N} color={C.green} o={mn} />
          <Lbl p={[p.M[0] + 30, p.M[1] - 26]} text="M" color={C.green} o={mn} />
          <Lbl p={[p.N[0] + 42, p.N[1] + 8]} text="N" color={C.green} o={mn} />
          <Dot p={p.O} color={C.red} r={14} o={oPop} />
          <Lbl p={[p.O[0] - 40, p.O[1]]} text="O" color={C.red} o={oPop} />
          <g opacity={insetIn * inset}>
            <circle cx={c1[0]} cy={c1[1]} r={170} fill={C.card} stroke={C.ink} strokeWidth={6} />
            <Seg a={[c1[0] - 144, c1[1] + 90]} b={[c1[0] + 144, c1[1] + 90]} color={AB_COL} w={10} />
            <Seg a={c1} b={[c1[0], c1[1] + 90]} color={C.green} w={8} />
            <RightMark at={[c1[0], c1[1] + 90]} toward={c1} along={[c1[0] + 144, c1[1] + 90]} o={1} />
            <Ticks p={[c1[0] - 144, c1[1] + 90]} q={[c1[0], c1[1] + 90]} n={1} color={C.red} o={ease(f, at(scene, 0, 0.6), 10)} />
            <Ticks p={[c1[0], c1[1] + 90]} q={[c1[0] + 144, c1[1] + 90]} n={1} color={C.red} o={ease(f, at(scene, 0, 0.6), 10)} />
            <Dot p={c1} color={C.red} r={12} />
            <Lbl p={[c1[0] - 34, c1[1] - 6]} text="O" color={C.red} />
            <Lbl p={[c1[0], c1[1] + 212]} text="two equal halves" color={C.green} size={48} o={ease(f, at(scene, 0, 0.65), 10)} />
          </g>
        </Fig>
      </Stage>
      <Eq y={120} start={4} tex={`AB = 14, \\; CD = 26`} size={50} color={C.muted} />
      <Eq y={210} start={at(scene, 2, 0.25)} tex={`AM = \\dfrac{14}{2} = 7`} />
      <Eq y={350} start={at(scene, 2, 0.65)} tex={`PM = 8 - 7 = 1`} />
      <Eq y={460} start={at(scene, 3, 0.25)} tex={`CN = \\dfrac{26}{2} = 13`} />
      <Eq y={600} start={at(scene, 3, 0.65)} tex={`PN = 24 - 13 = 11`} />
      <Pill x={1020} y={730} color={C.violet} style={{ ...fadeUp(f, at(scene, 4, 0.2)), fontSize: 44 }}>
        O is where the two lines meet
      </Pill>
    </>
  );
};

const SolCenter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = px(G, MA);
  const ext = ease(f, at(scene, 0, 0.35), 24);
  const qIn = ease(f, at(scene, 0, 0.85), 10);
  const t1 = ease(f, at(scene, 1, 0.1), 12) * (1 - ease(f, at(scene, 4, 0.05), 12) * 0.75);
  const t2 = ease(f, at(scene, 4, 0.15), 12);
  const pq = ease(f, at(scene, 2, 0.55), 10) * (1 - ease(f, at(scene, 3, 0.1), 10));
  const mq = ease(f, at(scene, 3, 0.5), 10) * (1 - ease(f, at(scene, 4, 0.1), 10));
  const n11 = ease(f, at(scene, 2, 0.2), 10) * (1 - ease(f, at(scene, 4, 0.05), 10));
  const lo = 1 - ease(f, at(scene, 2, 0.4), 8) * (1 - ease(f, at(scene, 4, 0.2), 8));
  const om = ease(f, at(scene, 7, 0.75), 10);
  const nD: Pt = [0, 1];
  const ex = lerp(p.N, p.Q, ext);
  const kx = 60;
  return (
    <>
      <Stage>
        <Fig g={G} m={MA} lens={0} arc={0}>
          <Seg a={p.B} b={p.Q} color={C.ink} w={6} dash="12 10" o={ease(f, 4, 14)} />
          <Tri pts={[p.P, p.N, p.Q]} color={C.violet} o={t1} fill={0.2} />
          <Tri pts={[p.O, p.M, p.Q]} color={C.green} o={t2} fill={0.22} />
          <Seg a={p.M} b={p.O} color={C.green} w={7} dash="14 10" />
          <Seg a={p.O} b={p.N} color={C.green} w={7} />
          <Seg a={p.N} b={ex} color={C.green} w={7} dash="14 10" o={ext} />
          <Dot p={p.M} color={C.green} />
          <Dot p={p.N} color={C.green} />
          <Dot p={p.O} color={C.red} r={14} />
          <Dot p={p.Q} color={C.ink} o={qIn} />
          <Lbl p={[p.M[0] + 30, p.M[1] - 26]} text="M" color={C.green} />
          <Lbl p={[p.N[0] + 42, p.N[1] + 8]} text="N" color={C.green} />
          <Lbl p={[p.O[0] - 40, p.O[1]]} text="O" color={C.red} />
          <Lbl p={[p.Q[0] + 34, p.Q[1] - 36]} text="Q" color={C.ink} o={qIn} />
          <RightMark at={p.N} toward={p.O} along={p.P} o={ease(f, at(scene, 1, 0.3), 10)} />
          <Arc c={p.P} a0={0} a1={60} r={55} color={C.amber} o={t1} lbl="60°" lr={112} lo={lo} />
          <Arc c={p.Q} a0={150} a1={180} r={90} color={C.amber} o={Math.max(t1, t2)} lbl="30°" lp={[p.Q[0] - 132, p.Q[1] - 52]} lo={lo} />
          <Lbl p={[mid(p.P, p.N)[0] + 20, mid(p.P, p.N)[1] + 50]} text="11" color={C.violet} o={n11} />
          <Brk a={p.P} b={p.Q} n={nD} d={18} text="22" color={C.violet} o={pq} lp={[mid(p.P, p.Q)[0], 832]} size={46} />
          <Brk a={p.M} b={p.Q} n={nD} d={18} text="21" color={C.green} o={mq} lp={[mid(p.M, p.Q)[0], 832]} size={46} />
          <RightMark at={p.M} toward={p.O} along={p.Q} o={t2} />
          <Lbl p={[p.M[0] - 62, mid(p.M, p.O)[1]]} text="7√3" color={C.red} size={52} o={om} />
        </Fig>
      </Stage>
      <Eq y={130} start={at(scene, 2, 0.6)} tex={`PQ = 2 \\cdot 11 = 22`} out={at(scene, 6, 0)} />
      <Eq y={235} start={at(scene, 3, 0.55)} tex={`MQ = 22 - 1 = 21`} />
      <Card x={1020} y={340} w={640} h={380} start={at(scene, 5, 0.1)} out={at(scene, 6, 0) - 2}>
        <svg width={640} height={380} viewBox="0 0 640 380">
          <Tri pts={[[70 + kx, 300], [70 + kx, 80], [430 + kx, 300]]} color={C.green} o={1} fill={0.18} />
          <RightMark at={[70 + kx, 300]} toward={[70 + kx, 80]} along={[430 + kx, 300]} o={1} s={26} />
          <Arc c={[430 + kx, 300]} a0={150} a1={180} r={90} color={C.amber} o={1} />
          <Lbl p={[kx + 18, 190]} text="x" color={C.violet} size={56} />
          <Lbl p={[kx + 250, 345]} text="x√3" color={C.green} size={56} />
          <Lbl p={[kx + 300, 150]} text="2x" color={C.red} size={56} />
        </svg>
      </Card>
      <Eq y={370} start={at(scene, 6, 0.1)} tex={`21 = \\sqrt{3} \\cdot OM`} />
      <Eq y={475} start={at(scene, 6, 0.55)} tex={`OM = \\dfrac{21}{\\sqrt{3}}`} />
      <Eq y={680} start={at(scene, 7, 0.1)} tex={`\\dfrac{21}{\\sqrt{3}} = \\dfrac{21\\sqrt{3}}{3} = 7\\sqrt{3}`} color={C.ink} />
      <Boxed x={1012} y={660} w={640} h={150} start={at(scene, 7, 0.8)} />
    </>
  );
};

const SolRadius: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = px(G, MA);
  const tri = ease(f, at(scene, 0, 0.1), 14);
  const oa = ease(f, at(scene, 0, 0.0), 12);
  const lg = ease(f, at(scene, 0, 0.55), 10);
  const r14 = ease(f, at(scene, 2, 0.85), 8);
  const rl = ease(f, at(scene, 2, 0.45), 10) * (1 - r14);
  return (
    <>
      <Stage>
        <Fig g={G} m={MA} lens={0} arc={0} noP>
          <Tri pts={[p.O, p.M, p.A]} color={C.green} o={tri} fill={0.22} />
          <Seg a={p.M} b={p.O} color={C.green} w={7} />
          <Seg a={p.O} b={p.A} color={C.amber} w={11} o={oa} />
          <Dot p={p.M} color={C.green} />
          <Dot p={p.O} color={C.red} r={14} />
          <Lbl p={[p.M[0] + 30, p.M[1] - 24]} text="M" color={C.green} />
          <Lbl p={[p.O[0] + 44, p.O[1] - 6]} text="O" color={C.red} />
          <RightMark at={p.M} toward={p.O} along={p.A} o={tri} />
          <Lbl p={[mid(p.A, p.M)[0], p.M[1] - 40]} text="7" color={C.green} o={lg} />
          <Lbl p={[380, 690]} text="7√3" color={C.red} size={44} o={lg} />
          <Lbl p={[mid(p.A, p.O)[0] - 40, mid(p.A, p.O)[1] - 30]} text="R" color={C.amber} size={54} o={rl} />
          <Lbl p={[mid(p.A, p.O)[0] - 54, mid(p.A, p.O)[1] - 30]} text="14" color={C.amber} size={60} o={r14} />
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 1, 0.1)} tex={`7^2 + (7\\sqrt{3})^2`} />
      <Eq y={250} start={at(scene, 1, 0.5)} tex={`= 49 + 147`} />
      <Eq y={350} start={at(scene, 2, 0.15)} tex={`= 196`} />
      <Eq y={470} start={at(scene, 2, 0.5)} tex={`R = \\sqrt{196} = 14`} color={C.green} size={62} />
      <Boxed x={996} y={454} w={620} h={110} start={at(scene, 2, 0.88)} />
      <Chime start={endOf(scene, 2)} />
      {r14 > 0 && (
        <div style={{ position: 'absolute', left: 1070, top: 620, background: C.green, color: '#fff', borderRadius: 999, padding: '12px 44px', fontSize: 84, fontWeight: 900, transform: `scale(${0.6 + 0.4 * r14})`, opacity: r14, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
          E) 14
        </div>
      )}
    </>
  );
};

const AXC = '#b7bccb';

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = px(G, MA);
  const axes = ease(f, 4, 16);
  const ab = ease(f, at(scene, 1, 0.15), 10);
  const xl = ease(f, at(scene, 2, 0.2), 14);
  const oIn = ease(f, at(scene, 2, 0.6), 10);
  const twin = ease(f, at(scene, 3, 0.35), 12);
  const t30 = ease(f, at(scene, 4, 0.2), 12);
  const cIn = ease(f, at(scene, 5, 0.2), 10);
  const seg = ease(f, at(scene, 6, 0.1), 14);
  const tk = ease(f, at(scene, 6, 0.6), 10);
  const out = (i: number, t = 0) => 1 - ease(f, at(scene, i, t), 10);
  const dgrey = ease(f, at(scene, 11, 0.45), 12);
  const glow = ease(f, at(scene, 11, 0.6), 12);
  const hl = pulse(f, at(scene, 3, 0.5), at(scene, 3, 0.85));
  return (
    <>
      <Stage>
        <Fig g={G} m={MA} lens={0} arc={ease(f, 4, 10)} letters={1} abHl={0}>
          <Arc c={p.P} a0={180} a1={240} r={55} color={C.amber} o={twin} lbl="60°" lp={[322, 808]} size={42} wide={hl} />
          <Tri pts={[p.P, [p.C[0], p.P[1]], p.C]} color={C.violet} o={t30} fill={0.4} />
          <Seg a={p.M} b={p.O} color={C.green} w={7} dash="14 10" o={xl} />
          <Lbl p={[p.M[0] + 62, 650]} text="x = 1" color={C.green} size={46} o={xl} />
          <Dot p={p.A} color={AB_COL} o={ab} />
          <Dot p={p.B} color={AB_COL} o={ab} />
          <Lbl p={[p.A[0] - 4, p.A[1] - 52]} text="(−6, 0)" color={AB_COL} size={44} o={ab * out(2)} />
          <Lbl p={[p.B[0] + 6, p.B[1] - 52]} text="(8, 0)" color={AB_COL} size={44} o={ab * out(2)} />
          <Dot p={p.O} color={C.red} r={14} o={oIn} />
          <Lbl p={[p.O[0] - 78, p.O[1]]} text="(1, k)" color={C.red} size={46} o={oIn} />
          <Dot p={p.C} color={C.violet} o={cIn} />
          <Seg a={p.O} b={p.A} color={C.amber} w={9} o={seg} />
          <Seg a={p.O} b={p.C} color={C.violet} w={9} o={seg} />
          <Ticks p={p.O} q={p.A} n={2} color={C.amber} o={tk} />
          <Ticks p={p.O} q={p.C} n={2} color={C.violet} o={tk} />
          <Lbl p={[p.C[0] - 10, p.C[1] + 34]} text="(−1, −√3)" color={C.violet} size={42} o={cIn * out(7)} />
          {/* D greyed out, A B C glow */}
          <Cross p={p.D} s={26} o={dgrey} w={10} />
          <Ring p={p.D} color={C.bg} o={dgrey} r={34} />
          <Ring p={p.A} color={C.primary} o={glow} r={32} />
          <Ring p={p.B} color={C.primary} o={glow} r={32} />
          <Ring p={p.C} color={C.primary} o={glow} r={32} />
        </Fig>
        <g opacity={axes * 0.9}>
          <Seg a={[90, 790]} b={[820, 790]} color={AXC} w={4} />
          <Seg a={[400, 130]} b={[400, 840]} color={AXC} w={4} />
          <Lbl p={[845, 790]} text="x" color={AXC} size={44} />
          <Lbl p={[430, 140]} text="y" color={AXC} size={44} />
        </g>
      </Stage>
      {/* 30-60-90 inset at P: hypotenuse 2, legs 1 and √3 */}
      <Card x={1020} y={110} w={560} h={330} start={at(scene, 4, 0.3)} out={at(scene, 6, 0)}>
        <svg width={560} height={330} viewBox="0 0 560 330">
          <Tri pts={[[400, 60], [400, 270], [279, 270]]} color={C.violet} o={1} fill={0.2} />
          <RightMark at={[400, 270]} toward={[400, 60]} along={[279, 270]} o={1} s={24} />
          <Lbl p={[340, 306]} text="1" color={C.violet} size={52} />
          <Lbl p={[448, 165]} text="√3" color={C.violet} size={52} />
          <Lbl p={[318, 150]} text="2" color={C.red} size={56} />
          <Lbl p={[400, 36]} text="P" size={44} color={C.muted} />
        </svg>
      </Card>
      <PanelFade out={at(scene, 10, 0) - 2}>
        <Eq y={110} start={at(scene, 7, 0.45)} tex={`OA^2 = 7^2 + k^2`} />
        <Eq y={196} start={at(scene, 7, 0.8)} tex={`OC^2 = 2^2 + (k + \\sqrt{3})^2`} />
        <Eq y={300} start={at(scene, 8, 0.12)} tex={`49 + \\cancel{k^2} = 4 + \\cancel{k^2} + 2\\sqrt{3}k + 3`} />
        <Eq y={390} start={at(scene, 8, 0.7)} tex={`49 = 7 + 2\\sqrt{3}\\,k`} />
        <Eq y={500} start={at(scene, 9, 0.12)} tex={`2\\sqrt{3}\\,k = 42`} />
        <Eq y={590} start={at(scene, 9, 0.5)} tex={`k = \\dfrac{21}{\\sqrt{3}} = 7\\sqrt{3}`} />
      </PanelFade>
      <PanelFade out={at(scene, 11, 0) - 2}>
        <Eq y={130} start={at(scene, 10, 0.05)} tex={`k = 7\\sqrt{3}`} color={C.muted} />
        <Eq y={240} start={at(scene, 10, 0.12)} tex={`R^2 = 49 + 147 = 196`} />
        <Eq y={350} start={at(scene, 10, 0.55)} tex={`R = 14`} color={C.green} size={62} />
        <Boxed x={996} y={334} w={300} h={100} start={at(scene, 10, 0.8)} />
      </PanelFade>
      <Chime start={endOf(scene, 10)} />
      <Pill x={1020} y={190} color={C.muted} style={{ ...fadeUp(f, at(scene, 11, 0.3)), fontSize: 46 }}>never needed PD</Pill>
      <Check x={1020} y={330} start={at(scene, 11, 0.6)}>A, B, C pin down the circle</Check>
    </>
  );
};

const NUM0 = 990;
const NUMK = 55;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = px(G, MA);
  const l7 = at(scene, 6, 0);
  const left = 1 - ease(f, l7 - 3, 10);
  const fig = ease(f, l7 + 2, 12);
  const x13 = NUM0 + 13 * NUMK;
  const sy = 590;
  const sx = (u: number) => NUM0 + u * NUMK;
  const miniIn = ease(f, 6, 14) * (1 - ease(f, at(scene, 1, 0), 10));
  const c1: Pt = [380, 440];
  const cardsOut = left;
  const traps: { l: string; v: number; tex: string; note: string }[] = [
    { l: 'A', v: 7, tex: '14 \\div 2 = AM', note: 'half of AB' },
    { l: 'B', v: 11, tex: '24 - 13 = PN', note: 'not the radius' },
    { l: 'C', v: 12, tex: '24 \\div 2', note: 'P is inside!' },
    { l: 'D', v: 13, tex: '26 \\div 2', note: 'not a diameter' },
  ];
  const cardPos: Pt[] = [[100, 150], [100, 400], [100, 650], [100, 650]];
  void cardPos;
  const nR = 0.866;
  void nR;
  return (
    <>
      <div style={{ opacity: cardsOut }}>
        <Stage>
          <g opacity={miniIn}>
            <circle cx={c1[0]} cy={c1[1]} r={190} fill={C.card} stroke={C.ink} strokeWidth={6} />
            <Seg a={[c1[0] - 190, c1[1]]} b={[c1[0] + 190, c1[1]]} color={C.green} w={13} />
            <Seg a={[c1[0] - 150, c1[1] - 116]} b={[c1[0] + 150, c1[1] - 116]} color={C.ink} w={7} />
            <Dot p={c1} color={C.ink} />
            <Lbl p={[c1[0], c1[1] + 62]} text="diameter" color={C.green} size={46} />
            <Lbl p={[c1[0], c1[1] - 162]} text="chord" color={C.ink} size={46} />
            <Lbl p={[c1[0], c1[1] + 252]} text="chord ≤ diameter" color={C.violet} size={52} />
          </g>
          {/* number strip */}
          <g opacity={ease(f, at(scene, 1, 0.5), 12)}>
            <rect x={NUM0} y={sy - 8} width={x13 - NUM0} height={16} rx={8} fill={C.red} opacity={0.25} />
            <rect x={x13} y={sy - 8} width={sx(16) - x13} height={16} rx={8} fill={C.green} opacity={0.4} />
            {[0, 4, 8, 12, 16].map((u) => (
              <g key={u}>
                <line x1={sx(u)} y1={sy - 14} x2={sx(u)} y2={sy + 14} stroke={C.muted} strokeWidth={4} />
                <Lbl p={[sx(u), sy + 50]} text={String(u)} color={C.muted} size={42} />
              </g>
            ))}
            <line x1={x13} y1={sy - 60} x2={x13} y2={sy + 30} stroke={C.green} strokeWidth={9} />
            <Lbl p={[x13, sy - 118]} text="13" color={C.green} size={56} />
          </g>
          {traps.map((t, i) => {
            const st = at(scene, 2 + i, 0.35);
            const o = ease(f, st + 4, 10);
            const bad = i < 3;
            return (
              <g key={t.l}>
                <circle cx={sx(t.v)} cy={sy} r={17} fill={i === 3 ? C.amber : C.red} opacity={o} stroke="#fff" strokeWidth={4} />
                {i === 3 ? null : <Lbl p={[sx(t.v), sy - 50]} text={String(t.v)} color={C.red} size={40} o={o} />}
                {bad ? null : null}
              </g>
            );
          })}
        </Stage>
        <Eq y={140} x={1000} start={at(scene, 1, 0.15)} tex={`CD = 26`} out={at(scene, 2, 0)} />
        <Eq y={140} x={1000} start={at(scene, 2, 0.0)} tex={`2R \\ge 26 \\;\\Rightarrow\\; R \\ge 13`} color={C.green} />
        {traps.map((t, i) => {
          const st = at(scene, 2 + i, 0.15);
          const x = 60 + (i % 2) * 470;
          const y = 160 + Math.floor(i / 2) * 320;
          return (
            <Card key={t.l} x={x} y={y} w={440} h={280} start={st} border={C.red}>
              <div style={{ padding: '22px 28px', textAlign: 'center' }}>
                <div style={{ fontSize: 66, fontWeight: 900, color: C.red }}>{t.l}) {t.v}</div>
                <div style={{ marginTop: 6, whiteSpace: 'nowrap' }}><Tex tex={t.tex} size={46} /></div>
                <div style={{ marginTop: 6, fontSize: 44, fontWeight: 800, color: C.red }}>{t.note}</div>
              </div>
            </Card>
          );
        })}
        <Text x={1000} y={700} w={850} size={46} weight={800} color={C.muted} style={fadeUp(f, at(scene, 2, 0.5))}>
          All of these are below 13, except D
        </Text>
      </div>
      <Stage>
        <g opacity={fig}>
          <Fig g={G} m={MA} lens={0} arc={0} circ={fig}>
            <Seg a={p.M} b={p.O} color={C.green} w={7} dash="14 10" />
            <Seg a={p.N} b={[p.N[0], p.N[1]]} color={C.red} w={7} />
            <Dot p={p.M} color={C.green} />
            <Dot p={p.O} color={C.green} r={14} o={ease(f, l7 + 12, 10)} />
            <Lbl p={[p.O[0] - 40, p.O[1]]} text="O" color={C.green} o={ease(f, l7 + 12, 10)} />
            <circle cx={p.N[0]} cy={p.N[1]} r={22} fill={C.red} fillOpacity={0.25} stroke={C.red} strokeWidth={6} strokeDasharray="8 6" opacity={ease(f, at(scene, 6, 0.2), 10)} />
            <Lbl p={[p.N[0] + 52, p.N[1] + 8]} text="N" color={C.red} o={ease(f, at(scene, 6, 0.2), 10)} />
            <Cross p={p.N} s={30} o={ease(f, at(scene, 6, 0.7), 12)} w={10} />
            <Seg a={p.N} b={[p.N[0], p.M[1]]} color={C.red} w={6} dash="10 8" o={ease(f, at(scene, 6, 0.3), 10)} />
            <Lbl p={[p.N[0] + 6, p.M[1] + 38]} text="5.5" color={C.red} size={42} o={ease(f, at(scene, 6, 0.3), 10)} />
            <Lbl p={[p.M[0] - 4, p.M[1] + 38]} text="1" color={C.green} size={42} o={ease(f, at(scene, 6, 0.3), 10)} />
          </Fig>
        </g>
      </Stage>
      <div style={{ opacity: fig }}>
        <Eq y={200} start={l7 + 8} tex={`x_N = 5.5`} color={C.red} />
        <Eq y={310} start={l7 + 20} tex={`x_O = 1`} color={C.green} />
        <Eq y={450} start={at(scene, 6, 0.6)} tex={`5.5 \\ne 1`} color={C.red} size={62} />
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={GV} m={MV} circ={ease(f, 2, 24)} ch={ease(f, 8, 20)} lens={ease(f, at(scene, 0, 0.4), 10)} arc={ease(f, at(scene, 1, 0.1), 10)} rad={ease(f, at(scene, 1, 0.55), 10)} />
      </Stage>
      <Eq y={200} start={at(scene, 0, 0.35)} tex={`PA = 4,\\; PB = 6,\\; PC = 2`} />
      <Eq y={310} start={at(scene, 1, 0.1)} tex={`\\angle BPD = 60^\\circ`} />
      <Pill x={1020} y={450} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.55)), fontSize: 46 }}>
        radius = ?
      </Pill>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GV;
  const p = px(g, MV);
  const pdMid = mid(p.P, p.D);
  const pd = ease(f, at(scene, 0, 0.7), 10);
  const mn = ease(f, at(scene, 1, 0.1), 10);
  const l2 = ease(f, at(scene, 1, 0.2), 10) * (1 - ease(f, at(scene, 2, 0), 10));
  const pnB = ease(f, at(scene, 1, 0.55), 10) * (1 - ease(f, at(scene, 2, 0), 10));
  const perp = ease(f, at(scene, 1, 0.7), 20);
  const oPop = ease(f, at(scene, 2, 0.0), 10);
  const ext = ease(f, at(scene, 2, 0.05), 20);
  const l3 = ease(f, at(scene, 2, 0.3), 10) * (1 - ease(f, at(scene, 2, 0.5), 10));
  const l3b = ease(f, at(scene, 2, 0.5), 10) * (1 - ease(f, at(scene, 3, 0), 10));
  const oa = ease(f, at(scene, 3, 0.1), 12);
  const oM = lerp(p.M, p.O, perp);
  const oN = lerp(p.N, p.O, perp);
  const nL: Pt = [-0.866, -0.5];
  const nR: Pt = [0.866, 0.5];
  const ex = lerp(p.N, p.Q, ext);
  return (
    <>
      <Stage>
        <Fig g={g} m={MV} lens={1 - ease(f, at(scene, 1, 0.1), 8)} arc={0} pOp={1 - ease(f, at(scene, 2, 0.7), 8)}>
          <Seg a={p.P} b={p.D} color={CD_COL} w={13} o={pd} />
          <Lbl p={[pdMid[0] + 52, pdMid[1] + 24]} text="12" color={CD_COL} size={58} o={pd * (1 - mn)} />
          <Seg a={p.B} b={p.Q} color={C.ink} w={6} dash="12 10" o={ext} />
          <Seg a={p.A} b={p.M} color={AB_COL} w={13} o={l2} />
          <Seg a={p.P} b={p.M} color={C.green} w={13} o={l2} />
          <Lbl p={[300, 714]} text="5" color={AB_COL} o={l2} />
          <Lbl p={[424, 806]} text="1" color={C.green} size={44} o={l2} />
          <Brk a={p.C} b={p.N} n={nL} d={52} text="7" color={CD_COL} o={pnB} />
          <Brk a={p.P} b={p.N} n={nR} d={70} text="5" color={C.green} o={pnB} />
          <Seg a={p.M} b={oM} color={C.green} w={7} dash="14 10" />
          <Seg a={p.N} b={oN} color={C.green} w={7} dash="14 10" />
          <Seg a={p.N} b={ex} color={C.green} w={7} dash="14 10" o={ext} />
          <Dot p={p.M} color={C.green} o={mn} />
          <Dot p={p.N} color={C.green} o={mn} />
          <Lbl p={[p.M[0] + 32, p.M[1] - 26]} text="M" color={C.green} o={mn} />
          <Lbl p={[p.N[0] + 42, p.N[1] + 8]} text="N" color={C.green} o={mn} />
          <Dot p={p.O} color={C.red} r={14} o={oPop} />
          <Lbl p={[p.O[0] - 40, p.O[1]]} text="O" color={C.red} o={oPop} />
          <Dot p={p.Q} color={C.ink} o={ext} />
          <Lbl p={[p.Q[0] + 34, p.Q[1] - 36]} text="Q" color={C.ink} o={ext} />
          <Brk a={p.P} b={p.Q} n={[0, 1]} d={18} text="10" color={C.violet} o={l3} lp={[mid(p.P, p.Q)[0], 826]} size={46} />
          <Brk a={p.M} b={p.Q} n={[0, 1]} d={18} text="9" color={C.green} o={l3b} lp={[mid(p.M, p.Q)[0], 826]} size={46} />
          <Lbl p={[p.M[0] - 60, 700]} text="3√3" color={C.red} size={42} o={ease(f, at(scene, 2, 0.8), 10)} />
          <Seg a={p.O} b={p.A} color={C.amber} w={11} o={oa} />
        </Fig>
      </Stage>
      <PanelFade out={at(scene, 2, 0) - 2}>
        <Eq y={110} start={at(scene, 0, 0.2)} tex={`4 \\cdot 6 = 2 \\cdot PD`} />
        <Eq y={196} start={at(scene, 0, 0.7)} tex={`PD = 12`} color={C.green} />
        <Eq y={300} start={at(scene, 1, 0.3)} tex={`AM = 5 \\;\\Rightarrow\\; PM = 1`} />
        <Eq y={386} start={at(scene, 1, 0.65)} tex={`CN = 7 \\;\\Rightarrow\\; PN = 5`} />
      </PanelFade>
      <PanelFade out={at(scene, 3, 0) - 2}>
        <Eq y={120} start={at(scene, 2, 0.3)} tex={`PQ = 10,\\; MQ = 9`} />
        <Eq y={205} start={at(scene, 2, 0.7)} tex={`OM = \\dfrac{9}{\\sqrt{3}} = 3\\sqrt{3}`} />
      </PanelFade>
      <Eq y={140} start={at(scene, 3, 0.1)} tex={`R^2 = 5^2 + (3\\sqrt{3})^2`} />
      <Eq y={235} start={at(scene, 3, 0.4)} tex={`= 25 + 27 = 52`} />
      <Eq y={340} start={at(scene, 3, 0.62)} tex={`R = \\sqrt{52} = 2\\sqrt{13}`} color={C.green} size={62} />
      <Boxed x={996} y={324} w={640} h={104} start={at(scene, 3, 0.85)} />
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = px(G, MA);
  const perp = ease(f, at(scene, 0, 0.3), 24);
  const steps = ['perpendiculars', 'center', 'Pythagoras'];
  return (
    <>
      <Stage>
        <Fig g={G} m={MA} lens={0} arc={0}>
          <Seg a={p.M} b={lerp(p.M, p.O, perp)} color={C.green} w={9} />
          <Seg a={p.N} b={lerp(p.N, p.O, perp)} color={C.green} w={9} />
          <Dot p={p.M} color={C.green} />
          <Dot p={p.N} color={C.green} />
          <RightMark at={p.M} toward={p.O} along={p.B} o={perp >= 1 ? 1 : 0} />
          <RightMark at={p.N} toward={p.O} along={p.P} o={perp >= 1 ? 1 : 0} />
          <Dot p={p.O} color={C.red} r={15} o={ease(f, at(scene, 0, 0.8), 10)} />
          <Lbl p={[p.O[0] - 40, p.O[1]]} text="O" color={C.red} o={ease(f, at(scene, 0, 0.8), 10)} />
        </Fig>
      </Stage>
      <Text x={1020} y={200} w={820} size={52} weight={900} color={C.violet} style={fadeUp(f, at(scene, 0, 0.3))}>
        The center is on both lines
      </Text>
      <div style={{ position: 'absolute', left: 1020, top: 380, display: 'flex', flexDirection: 'column', gap: 26 }}>
        {steps.map((s, i) => (
          <div key={s} style={{ ...fadeUp(f, at(scene, 1, 0.1 + i * 0.28)), display: 'flex', alignItems: 'center', gap: 22 }}>
            <div style={{ width: 70, height: 70, borderRadius: 35, background: C.primary, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ background: C.card, borderRadius: 22, padding: '12px 34px', fontSize: 54, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>{s}</div>
          </div>
        ))}
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(G, MA, 'Radius = ?'),
  'sol1-pd': SolPD,
  'sol1-mid': SolMid,
  'sol1-center': SolCenter,
  'sol1-radius': SolRadius,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(GV, MV, 'Radius = ?'),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the problem's own figure, no answer, no construction.
export const Thumb: React.FC = () => {
  const m = mk(318.6, 579.5, 21.43);
  const g: Geo = { ...G, k: 21.43 };
  const p = px(g, m);
  const R = 14 * 21.43;
  const rEnd: Pt = [p.O[0] + R * Math.cos((150 * Math.PI) / 180), p.O[1] - R * Math.sin((150 * Math.PI) / 180)];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="n" style={{ color: C.red }}>13?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <circle cx={p.O[0]} cy={p.O[1]} r={R} fill={C.card} stroke={C.ink} strokeWidth={8} />
        <Seg a={p.A} b={p.B} color={C.ink} w={11} />
        <Seg a={p.C} b={p.D} color={C.ink} w={11} />
        <Seg a={p.O} b={rEnd} color={C.amber} w={9} dash="16 11" />
        <Lbl p={[mid(p.O, rEnd)[0] + 70, mid(p.O, rEnd)[1] - 44]} text="r = ?" color={C.amber} size={60} />
        <Dot p={p.P} color={C.ink} r={10} />
        <Arc c={p.P} a0={0} a1={60} r={50} color={C.amber} o={1} lbl="60°" lr={102} size={50} />
        <Lbl p={[(p.A[0] + p.P[0]) / 2, p.A[1] - 42]} text="6" size={56} />
        <Lbl p={[p.B[0] + 4, p.B[1] - 42]} text="8" size={56} />
        <Lbl p={[mid(p.P, p.C)[0] + 28, mid(p.P, p.C)[1] + 30]} text="2" size={56} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
