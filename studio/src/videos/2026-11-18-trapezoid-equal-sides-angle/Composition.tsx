import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, Poly, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';

export const SLUG = '2026-11-18-trapezoid-equal-sides-angle';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // y angles
const VIO = C.violet; // x, 2y
const AMB = '#f5a524'; // equal-side ticks, triangles
const OK = C.green;
const RED = C.red;
const MUTED = C.muted;
const INK = '#333333';
const RX = 1020; // right panel left edge
const DEG = '^\\circ';

// ---------- geometry (verify.py): three equal sides of 380, base angle th at A and B, A fixed ----------
type G = { A: Pt; B: Pt; C: Pt; D: Pt; M: Pt };
const trap = (th: number, s = 380): G => {
  const r = (th * Math.PI) / 180;
  const A: Pt = [160, 780];
  const D: Pt = [A[0] + s * Math.cos(r), A[1] - s * Math.sin(r)];
  const C: Pt = [D[0] + s, D[1]];
  const B: Pt = [C[0] + s * Math.cos(r), A[1]];
  return { A, B, C, D, M: [A[0] + s, A[1]] };
};
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const unit = (a: Pt, b: Pt): Pt => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pulse = (f: number, start: number, dur = 30) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));
const pts = (p: Pt[]) => p.map((q) => q.join(',')).join(' ');

// ---------- small SVG helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number; italic?: boolean }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900, italic = false }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontStyle={italic ? 'italic' : 'normal'} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number }> = ({ a, b, color, w = 7, o = 1 }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;

const Dash: React.FC<{ a: Pt; b: Pt; p?: number; color?: string; w?: number; o?: number }> = ({ a, b, p = 1, color = INK, w = 5, o = 1 }) =>
  p <= 0 || o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray="12 10" strokeLinecap="round" opacity={o} />;

/** Right-angle mark at vertex `at`, between directions d1 and d2 (unit vectors). */
const RightAngle: React.FC<{ at: Pt; d1: Pt; d2: Pt; s?: number; o?: number }> = ({ at: v, d1, d2, s = 22, o = 1 }) =>
  o <= 0 ? null : (
    <path d={`M ${v[0] + d1[0] * s} ${v[1] + d1[1] * s} L ${v[0] + (d1[0] + d2[0]) * s} ${v[1] + (d1[1] + d2[1]) * s} L ${v[0] + d2[0] * s} ${v[1] + d2[1] * s}`} fill="none" stroke={INK} strokeWidth={4} opacity={o} />
  );

// ---------- HTML helpers ----------
const Eq: React.FC<{ x: number; y: number; parts: { node: React.ReactNode; start: number }[]; end?: number; gap?: number }> = ({ x, y, parts, end, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          {p.node}
        </span>
      ))}
    </div>
  );
};

const TexRow: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x = RX, y, tex, start, size = 56, color, end }) => (
  <Eq x={x} y={y} end={end} parts={[{ start, node: <Tex tex={tex} size={size} color={color} /> }]} />
);

/** Pill chip. `cx` centres it on that x instead of anchoring the left edge at x. */
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; cx?: boolean; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, cx = false, solid = false, children }) => {
  const f = useCurrentFrame();
  const inner = (
    <div style={{ background: solid ? color : bg, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
  return cx ? <div style={{ position: 'absolute', left: x - 500, top: y, width: 1000, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

/** Red strike line through its children (draws left to right at `start`). */
const Strike: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap', flexShrink: 0 }}>
      {children}
      <span style={{ position: 'absolute', left: -8, top: '50%', marginTop: -4, height: 8, width: `calc(${p * 100}% + ${p * 16}px)`, background: RED, borderRadius: 4 }} />
    </span>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- angle arcs, figure ----------
/** Arc at v between the rays toward a and b, with an optional label on the bisector (`to` = label opacity). */
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; o?: number; text?: string; to?: number; lr?: number; la?: number; tc?: string; size?: number; w?: number; italic?: boolean }> = ({ v, a, b, r = 70, color, o = 1, text, to, lr, la = 0, tc, size = 48, w = 7, italic = false }) => {
  if (o <= 0) return null;
  const ua = unit(v, a);
  const ub = unit(v, b);
  const a1 = Math.atan2(ua[1], ua[0]);
  let d = Math.atan2(ub[1], ub[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const am = a1 + d / 2 + la;
  const L = lr ?? r + 50;
  return (
    <g opacity={o}>
      <path d={`M ${v[0] + r * ua[0]} ${v[1] + r * ua[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${v[0] + r * ub[0]} ${v[1] + r * ub[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      {text && <Lbl p={[v[0] + L * Math.cos(am), v[1] + L * Math.sin(am)]} text={text} color={tc ?? color} size={size} italic={italic} o={to ?? 1} />}
    </g>
  );
};

type Fl = { p: Pt[]; c: string; o: number };
type FigP = {
  g: G;
  draw?: number;
  letters?: number;
  diag?: number;
  ticks?: number;
  tickPulse?: number;
  ra?: number;
  raColor?: string;
  raPulse?: number;
  xText?: string;
  xO?: number;
  xColor?: string;
  xPulse?: number;
  hi?: number;
  fills?: Fl[];
  children?: React.ReactNode;
};
const Fig: React.FC<FigP> = ({ g, draw = 1, letters = 1, diag = 1, ticks = 1, tickPulse = 0, ra = 1, raColor = INK, raPulse = 0, xText = 'x°', xO = 1, xColor = VIO, xPulse = 0, hi = 0, fills = [], children }) => {
  const out: Pt[] = [g.A, g.B, g.C, g.D];
  const tk = (a: Pt, b: Pt, i: number) => {
    const m = mid(a, b);
    const u = unit(a, b);
    const n: Pt = [-u[1], u[0]];
    const L = 22 + 14 * tickPulse;
    return <line key={i} x1={m[0] - n[0] * L} y1={m[1] - n[1] * L} x2={m[0] + n[0] * L} y2={m[1] + n[1] * L} stroke={AMB} strokeWidth={8 + 7 * tickPulse} strokeLinecap="round" opacity={ticks} />;
  };
  const wide = g.B[0] - g.C[0] > 0 && Math.abs(Math.atan2(g.A[1] - g.D[1], g.D[0] - g.A[0])) < 0.9; // narrow base angle: push the x label out
  const dc = draw > 0.8 ? 1 : 0;
  return (
    <g>
      {fills.map((fl, i) => (fl.o > 0 ? <polygon key={i} points={pts(fl.p)} fill={fl.c} opacity={fl.o} /> : null))}
      <Poly pts={out} progress={draw} color={INK} width={7} />
      {hi > 0 && (
        <>
          <Seg a={g.A} b={g.B} color={VIO} w={16} o={hi} />
          <Seg a={g.D} b={g.C} color={VIO} w={16} o={hi} />
        </>
      )}
      <Seg a={g.A} b={g.C} color={INK} w={5} o={diag * dc} />
      {ticks > 0 && dc > 0 && (
        <>
          {tk(g.A, g.D, 0)}
          {tk(g.D, g.C, 1)}
          {tk(g.C, g.B, 2)}
        </>
      )}
      <RightAngle at={g.C} d1={unit(g.C, g.A)} d2={unit(g.C, g.B)} s={34 + 8 * raPulse} o={ra * dc * diag} />
      {ra * dc * diag > 0 && raColor !== INK && <path d={`M ${g.C[0] + unit(g.C, g.A)[0] * 34} ${g.C[1] + unit(g.C, g.A)[1] * 34} L ${g.C[0] + (unit(g.C, g.A)[0] + unit(g.C, g.B)[0]) * 34} ${g.C[1] + (unit(g.C, g.A)[1] + unit(g.C, g.B)[1]) * 34} L ${g.C[0] + unit(g.C, g.B)[0] * 34} ${g.C[1] + unit(g.C, g.B)[1] * 34}`} fill="none" stroke={raColor} strokeWidth={8} opacity={ra} />}
      <Arc v={g.B} a={g.A} b={g.C} r={62} color={xColor} o={xO * dc} text={xText} lr={wide ? 175 : 122} w={7 + 5 * xPulse} italic={xText.length === 1 || xText === '2y'} size={52 + 8 * xPulse} />
      {children}
      <Lbl p={[g.A[0] - 40, g.A[1] + 34]} text="A" o={letters} />
      <Lbl p={[g.B[0] + 40, g.B[1] + 34]} text="B" o={letters} />
      <Lbl p={[g.C[0] + 40, g.C[1] - 26]} text="C" o={letters} />
      <Lbl p={[g.D[0] - 40, g.D[1] - 26]} text="D" o={letters} />
    </g>
  );
};

/** The three y angles (CAB, DAC at A; DCA at C), the merged 2y at A (m), labels `lab`. */
const YMarks: React.FC<{ g: G; a1?: number; a1t?: number; a2?: number; a2t?: number; c1?: number; c1t?: number; m?: number; mt?: number; lab?: string; color?: string }> = ({ g, a1 = 0, a1t = 0, a2 = 0, a2t = 0, c1 = 0, c1t = 0, m = 0, mt = 0, lab = 'y', color = GRN }) => {
  const it = lab === 'y';
  return (
    <g>
      <Arc v={g.A} a={g.B} b={g.C} r={96} color={color} o={a1 * (1 - m)} text={lab} to={a1t * (1 - m)} lr={180} italic={it} />
      <Arc v={g.A} a={g.C} b={g.D} r={96} color={color} o={a2 * (1 - m)} text={lab} to={a2t * (1 - m)} lr={180} italic={it} />
      <Arc v={g.A} a={g.B} b={g.D} r={110} color={VIO} o={m} text="2y" to={mt * m} lr={190} la={0.25} italic w={9} />
      <Arc v={g.C} a={g.D} b={g.A} r={72} color={color} o={c1} text={lab} to={c1t} lr={125} italic={it} />
    </g>
  );
};

const Mirror: React.FC<{ g: G; o: number; y0?: number }> = ({ g, o, y0 = 405 }) => (o <= 0 ? null : <Dash a={[(g.A[0] + g.B[0]) / 2, y0]} b={[(g.A[0] + g.B[0]) / 2, 810]} color={VIO} w={6} o={o} />);

// ---------- question card + choices ----------
const CHOICES = ['30°', '45°', '54°', '60°', '72°'];
type CMark = { i: number; from: number; color: string };
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; pulseAt?: (i: number) => number; size?: number; end?: number }> = ({ x, y, start, pulseAt, size = 44, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {CHOICES.map((v, i) => {
        const on = pulseAt ? pulse(f, pulseAt(i), 26) : 0;
        const ring = on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)';
        return (
          <div key={v} style={{ ...(start ? fadeUp(f, start(i), 10) : {}), background: C.card, borderRadius: 18, padding: '6px 16px', display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 800, boxShadow: ring, transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: MUTED, fontSize: 30, fontWeight: 800, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>;
};

const QX = 900;
const QCard: React.FC<{ start?: number; end?: number; m?: [number, number, number, number] }> = ({ start = 0, end, m = [-999, -999, -999, -999] }) => {
  const f = useCurrentFrame();
  const z = 44;
  return (
    <div style={{ position: 'absolute', left: QX, top: 130, width: 960, background: C.card, borderRadius: 30, padding: '22px 38px', fontSize: z, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start), opacity: ease(f, start, 14) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      In trapezoid ABCD, <ColMark on={m[0]} bg={C.violetSoft}><Tex tex="AB \parallel DC" size={z} /></ColMark>, <ColMark on={m[1]} bg="rgba(245,165,36,0.28)"><Tex tex="AD = DC = CB" size={z} /></ColMark>, and <ColMark on={m[2]} bg={C.primarySoft}><Tex tex="AC \perp CB" size={z} /></ColMark>. What is the value of <ColMark on={m[3]} bg={C.violetSoft}><Tex tex="x" size={z} /></ColMark>?
    </div>
  );
};

/** Plain white card on the right (variant card, trap cards, recap). */
const Card: React.FC<{ x?: number; y: number; w?: number; h?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x = RX, y, w = 840, h, start, end, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, padding: '20px 34px', boxSizing: 'border-box', borderLeft: color ? `14px solid ${color}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 50, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, start), opacity: ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
};

/** Red cross badge. */
const Cross: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={64} height={64} viewBox="0 0 64 64" style={{ position: 'absolute', left: x, top: y, opacity: p * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), transform: `scale(${0.6 + 0.4 * p})` }}>
      <circle cx={32} cy={32} r={32} fill={RED} />
      <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

const Sticker: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; rot?: number; children: React.ReactNode }> = ({ x, y, start, end, color = RED, size = 46, rot = -3, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `5px solid ${color}`, color, borderRadius: 18, padding: '4px 22px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `rotate(${rot}deg) scale(${0.85 + 0.15 * p})`, opacity: p * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), boxShadow: '0 6px 20px rgba(30,40,80,0.1)' }}>
      {children}
    </div>
  );
};

const NOTE_X = 160;
const Note: React.FC<{ start: number; glow?: number; end?: number }> = ({ start, glow = 0, end }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: NOTE_X, top: 300, fontSize: 40, fontWeight: 700, color: glow > 0.1 ? AMB : MUTED, opacity: ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), transform: `scale(${1 + 0.06 * glow})`, transformOrigin: 'left center' }}>Figure not drawn to scale</div>;
};

// ---------- scenes ----------
const T0 = trap(72); // off-scale: base angle 72 (trap E's story)
const T1 = trap(60); // true shape
const TV = trap(55); // variant, off-scale
const TW = trap(40); // variant, true shape
const morph = (f: number, a: number, b: number, from: number, dur = 30) => lerp(a, b, ease(f, from, dur));

const triA = (g: G): Pt[] => [g.A, g.M, g.D];
const triB = (g: G): Pt[] => [g.M, g.C, g.D];
const triC = (g: G): Pt[] => [g.M, g.B, g.C];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fig g={T0} draw={ease(f, 0, 16)} diag={ease(f, 8, 12)} letters={ease(f, 10, 10)} tickPulse={pulse(f, s(0, 0.04), 36)} raPulse={pulse(f, s(0, 0.3), 30)} xPulse={pulse(f, s(0, 0.7), 30)} />
      </Stage>
      <QCard start={s(0, 0.62)} />
      <ChoiceRow x={QX} y={420} start={(i) => s(0, 0.8) + i * 3} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const hi = ease(f, s(0, 0.3), 10) * (1 - ease(f, s(1, 0.1), 10));
  const tickP = pulse(f, s(1, 0.4), 40);
  const raP = pulse(f, s(2, 0.45), 30);
  const xP = pulse(f, s(3, 0.1), 36);
  const noteG = pulse(f, s(3, 0.55), 45);
  return (
    <>
      <Stage>
        <Fig g={T0} hi={hi} tickPulse={tickP} raPulse={raP} xPulse={xP} />
      </Stage>
      <Chip x={NOTE_X} y={185} start={s(0, 0.35)} end={s(1, 0.1)} color={VIO} size={54}>
        <Tex tex="AB \parallel DC" size={54} />
      </Chip>
      <Note start={s(3, 0.5)} glow={noteG} />
      <QCard start={-30} m={[s(0, 0.3), s(1, 0.3), s(2, 0.3), s(3, 0.12)]} />
      <ChoiceRow x={QX} y={420} pulseAt={(i) => [s(4, 0.25), s(4, 0.42), s(4, 0.58), s(4, 0.74), s(4, 0.9)][i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const xP = pulse(f, s(1, 0.45), 40);
  return (
    <>
      <Stage>
        <Fig g={T0} xPulse={xP} />
      </Stage>
      <Note start={-30} />
      <QCard start={-30} end={4} />
      <ChoiceRow x={QX} y={420} end={4} />
      <Chip x={1000} y={170} start={s(0, 0.3)} color={VIO} size={56}>
        <Tex tex="AB \parallel DC" size={56} />
      </Chip>
      <Chip x={1000} y={300} start={s(0, 0.55)} color={AMB} size={56}>
        <Tex tex="AD = DC = CB" size={56} />
      </Chip>
      <Chip x={1000} y={430} start={s(0, 0.8)} color={GRN} size={56}>
        <Tex tex="AC \perp CB" size={56} />
      </Chip>
      <Chip x={1000} y={600} start={s(1, 0.1)} color={OK} size={56} solid>
        <span>Find</span>
        <Tex tex="x = \angle ABC" size={56} color="#fff" />
      </Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig g={T0} />
    </Stage>
    <Note start={-30} />
    <QCard start={-30} />
    <ChoiceRow x={QX} y={420} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: '1400px 700px' }}>
      <Countdown scene={scene} seconds={5} x={1400} y={700} tick={TICK} />
    </div>
  </>
);

const SolName: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = trap(morph(f, 72, 60, s(0, 0.2), 36));
  const zp = ease(f, s(2, 0.42), 36);
  const zO = zp * (1 - ease(f, s(3, 0.35), 14) * 0.5);
  return (
    <>
      <Chip x={RX} y={150} start={s(0, 0.55)} color={GRN} size={54}>
        Name one angle
      </Chip>
      <Stage>
        <Fig g={g} xPulse={0}>
          <path d={`M ${g.D.join(' ')} L ${g.C.join(' ')} L ${g.A.join(' ')} L ${g.B.join(' ')}`} fill="none" stroke={GRN} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - zp} opacity={zO * 0.85} />
          <YMarks g={g} a1={ease(f, s(1, 0.4), 12)} a1t={ease(f, s(1, 0.88), 8)} c1={ease(f, s(3, 0.72), 12)} c1t={ease(f, s(3, 0.84), 8)} />
        </Fig>
      </Stage>
      <TexRow y={300} tex="\angle DCA = \angle CAB = y" start={s(3, 0.55)} size={56} />
    </>
  );
};

const SolIso: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = T1;
  const m = ease(f, s(2, 0.55), 14);
  const tkP = Math.max(pulse(f, s(0, 0.4), 36), pulse(f, s(3, 0.15), 36));
  const mir = ease(f, s(3, 0.62), 12);
  const rp = ease(f, s(4, 0.08), 26); // reflect 2y across the mirror
  const mx = (g.A[0] + g.B[0]) / 2;
  const fill = ease(f, s(0, 0.15), 14) * 0.2;
  return (
    <>
      <Stage>
        <Fig g={g} xText={rp > 0.5 ? '2y' : 'x°'} tickPulse={tkP} xPulse={pulse(f, s(4, 0.5), 36)} fills={[{ p: [g.A, g.C, g.D], c: GRN, o: fill }]}>
          <YMarks g={g} a1={1} a1t={1} c1={1} c1t={1} a2={ease(f, s(1, 0.55), 12)} a2t={ease(f, s(1, 0.88), 8)} m={m} mt={ease(f, s(2, 0.8), 8)} />
          <Mirror g={g} o={mir} />
          {rp > 0 && rp < 1 && (
            <g transform={`translate(${mx} 0) scale(${Math.cos(Math.PI * rp)} 1) translate(${-mx} 0)`} opacity={0.9}>
              <Arc v={g.A} a={g.B} b={g.D} r={110} color={VIO} w={9} />
            </g>
          )}
        </Fig>
      </Stage>
      <Chip x={RX} y={150} start={s(0, 0.8)} color={GRN} size={50}>
        isosceles
      </Chip>
      <TexRow y={270} tex="\angle DAC = y" start={s(1, 0.7)} size={56} />
      <TexRow y={380} tex="\angle DAB = 2y" start={s(2, 0.8)} size={56} color={VIO} />
      <TexRow y={490} tex="x = 2y" start={s(4, 0.75)} size={62} color={VIO} />
    </>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = T1;
  const sh = ease(f, s(0, 0.05), 14) * 0.2;
  const lab30 = f >= s(1, 0.93);
  const lab60 = f >= s(2, 0.84);
  return (
    <>
      <Stage>
        <Fig g={g} xText={lab60 ? '60°' : '2y'} xColor={lab60 ? OK : VIO} xPulse={pulse(f, s(2, 0.84), 30)} fills={[{ p: [g.A, g.B, g.C], c: VIO, o: sh * 0.6 }]}>
          <Arc v={g.A} a={g.B} b={g.C} r={96} color={GRN} text={lab30 ? '30°' : 'y'} lr={180} italic={!lab30} />
          <Arc v={g.A} a={g.C} b={g.D} r={96} color={GRN} text={lab30 ? '30°' : 'y'} lr={180} italic={!lab30} />
          <Arc v={g.C} a={g.D} b={g.A} r={72} color={GRN} text={lab30 ? '30°' : 'y'} lr={125} italic={!lab30} />
        </Fig>
      </Stage>
      <Eq x={RX} y={150} parts={[{ start: s(0, 0.34), node: <Tex tex="y" size={56} /> }, { start: s(0, 0.55), node: <Tex tex="+\ 90^\circ" size={56} /> }, { start: s(0, 0.68), node: <Tex tex="+\ 2y" size={56} color={VIO} /> }, { start: s(0, 0.9), node: <Tex tex="=\, 180^\circ" size={56} /> }]} />
      <TexRow y={250} tex="3y = 180^\circ - 90^\circ" start={s(1, 0.25)} />
      <TexRow y={350} tex="3y = 90^\circ" start={s(1, 0.56)} />
      <TexRow y={450} tex="y = 30^\circ" start={s(1, 0.88)} color={GRN} />
      <Sticker x={RX} y={560} start={s(2, 0.08)} end={s(2, 0.45)} size={44}>
        30° = y, not x
      </Sticker>
      <Eq x={RX} y={560} parts={[{ start: s(2, 0.5), node: <Tex tex="x = 2y" size={62} color={VIO} /> }, { start: s(2, 0.84), node: <Tex tex="=\, 60^\circ" size={62} color={OK} /> }]} />
      <Confetti x={1200} y={700} start={s(2, 0.97)} seed={7} />
      <Chip x={RX} y={670} start={s(2, 0.93)} color={OK} size={60} solid>
        60° · Choice D
      </Chip>
      <Chime at={s(2, 0.97)} />
      <Eq x={RX} y={780} parts={[{ start: s(3, 0.3), node: <Tex tex="30^\circ + 90^\circ" size={50} /> }, { start: s(3, 0.5), node: <Tex tex="+\ 60^\circ" size={50} /> }, { start: s(3, 0.72), node: <Tex tex="=\, 180^\circ" size={50} /> }, { start: s(3, 0.82), node: <span style={{ color: OK, fontSize: 56, fontWeight: 900 }}>✓</span> }]} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = T1;
  const tri = [ease(f, s(0, 0.25), 14), ease(f, s(0, 0.4), 14), ease(f, s(0, 0.55), 14)];
  const l60 = ease(f, s(0, 0.85), 10) * (1 - ease(f, s(3, 0.3), 10));
  const sideO = (i: number) => ease(f, [s(1, 0.5), s(1, 0.68), s(1, 0.85)][i], 10) * (1 - ease(f, s(2, 0.05), 10));
  const abO = ease(f, s(2, 0.2), 10);
  // corner C (60 + 60 -> 120) and corner D
  const c60 = ease(f, s(3, 0.45), 10) * (1 - ease(f, s(3, 0.82), 8));
  const c120 = ease(f, s(3, 0.84), 10) * (1 - ease(f, s(4, 0.08), 10));
  const d60 = ease(f, s(4, 0.52), 10) * (1 - ease(f, s(4, 0.86), 8));
  const d120 = ease(f, s(4, 0.88), 10) * (1 - ease(f, s(5, 0.05), 10));
  const diag = ease(f, s(4, 0.02), 10);
  const a30 = ease(f, s(5, 0.85), 10);
  const adc = ease(f, s(4, 0.05), 14) * 0.22;
  const label = (p: Pt, o: number) => <Lbl p={p} text="60°" color={OK} size={44} o={o} />;
  return (
    <>
      <Stage>
        <Fig g={g} diag={diag} ra={0} xO={0} fills={[{ p: triA(g), c: AMB, o: 0.28 * tri[0] }, { p: triB(g), c: AMB, o: 0.28 * tri[1] }, { p: triC(g), c: AMB, o: 0.28 * tri[2] }, { p: [g.A, g.C, g.D], c: GRN, o: adc }]} ticks={ease(f, s(1, 0.45), 10)} tickPulse={pulse(f, s(4, 0.25), 36)}>
          <Seg a={g.M} b={g.D} color={AMB} w={6} o={tri[0]} />
          <Seg a={g.M} b={g.C} color={AMB} w={6} o={tri[1]} />
          {label([g.A[0] + 105, g.A[1] - 52], tri[0] * l60)}
          {label([g.M[0], g.M[1] - 112], tri[1] * l60)}
          {label([g.B[0] - 100, g.B[1] - 56], tri[2] * l60)}
          <Seg a={g.D} b={g.C} color={AMB} w={15} o={sideO(0)} />
          <Seg a={g.A} b={g.D} color={AMB} w={15} o={sideO(1)} />
          <Seg a={g.C} b={g.B} color={AMB} w={15} o={sideO(2)} />
          <Seg a={g.A} b={g.M} color={AMB} w={15} o={abO} />
          <Seg a={g.M} b={g.B} color={VIO} w={15} o={abO} />
          <circle cx={g.M[0]} cy={g.M[1]} r={9} fill={INK} opacity={tri[0]} />
          {/* corner C */}
          <Arc v={g.C} a={g.D} b={g.M} r={70} color={OK} o={c60 * ease(f, s(3, 0.45), 6)} text="60°" lr={118} size={44} />
          <Arc v={g.C} a={g.M} b={g.B} r={70} color={OK} o={c60 * ease(f, s(3, 0.6), 6)} text="60°" lr={118} size={44} />
          <Arc v={g.C} a={g.D} b={g.B} r={80} color={VIO} o={c120} text="120°" lr={150} la={0.4} size={46} w={9} />
          {/* corner D */}
          <Arc v={g.D} a={g.A} b={g.M} r={70} color={OK} o={d60 * ease(f, s(4, 0.52), 6)} text="60°" lr={118} size={44} />
          <Arc v={g.D} a={g.M} b={g.C} r={70} color={OK} o={d60 * ease(f, s(4, 0.66), 6)} text="60°" lr={118} size={44} />
          <Arc v={g.D} a={g.A} b={g.C} r={80} color={VIO} o={d120} text="120°" lr={150} la={-0.4} size={46} w={9} />
          <Arc v={g.A} a={g.C} b={g.D} r={96} color={GRN} o={a30} text="30°" lr={180} />
          <Arc v={g.C} a={g.D} b={g.A} r={72} color={GRN} o={a30} text="30°" lr={125} />
        </Fig>
      </Stage>
      <Chip x={RX} y={150} start={s(2, 0.6)} end={s(3, 0.05)} color={VIO} size={52}>
        <Tex tex="DC \parallel AB" size={52} />
      </Chip>
      <Eq x={RX} y={160} parts={[{ start: s(3, 0.4), node: <Tex tex="\angle DCB =" size={52} /> }, { start: s(3, 0.5), node: <Tex tex="60^\circ" size={52} color={OK} /> }, { start: s(3, 0.62), node: <Tex tex="+\ 60^\circ" size={52} color={OK} /> }, { start: s(3, 0.88), node: <Tex tex="=\, 120^\circ" size={52} color={VIO} /> }]} />
      <Eq x={RX} y={270} parts={[{ start: s(4, 0.45), node: <Tex tex="\angle ADC =" size={52} /> }, { start: s(4, 0.55), node: <Tex tex="60^\circ" size={52} color={OK} /> }, { start: s(4, 0.68), node: <Tex tex="+\ 60^\circ" size={52} color={OK} /> }, { start: s(4, 0.9), node: <Tex tex="=\, 120^\circ" size={52} color={VIO} /> }]} />
      <TexRow y={380} tex="180^\circ - 120^\circ = 60^\circ" start={s(5, 0.55)} size={52} />
      <TexRow y={490} tex="60^\circ \div 2 = 30^\circ" start={s(5, 0.82)} size={52} color={GRN} />
    </>
  );
};

/** A small trapezoid with its diagonal and the angle at C, for "steeper / flatter". */
const Mini: React.FC<{ x: number; y: number; th: number; o: number; color: string }> = ({ x, y, th, o, color }) => {
  const g = trap(th, 110);
  const sx = x - g.A[0] + 0;
  const sy = y - g.A[1];
  const sh = (p: Pt): Pt => [p[0] + sx, p[1] + sy];
  const A = sh(g.A);
  const B = sh(g.B);
  const Cc = sh(g.C);
  const D = sh(g.D);
  return (
    <g opacity={o}>
      <polygon points={pts([A, B, Cc, D])} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <Seg a={A} b={Cc} color={INK} w={4} />
      <Arc v={Cc} a={A} b={B} r={44} color={color} w={9} />
    </g>
  );
};

const Sol2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = T1;
  const raG = ease(f, s(0, 0.72), 10);
  const mini = ease(f, s(1, 0.08), 12) * (1 - ease(f, s(2, 0.02), 10));
  const th1 = 60 + 6 * ease(f, s(1, 0.3), 12) + 6 * ease(f, s(1, 0.42), 12);
  const th2 = 60 - 6 * ease(f, s(1, 0.66), 12) - 6 * ease(f, s(1, 0.8), 12);
  return (
    <>
      <Stage>
        <Fig g={g} xO={0} raColor={raG > 0.5 ? OK : INK} raPulse={pulse(f, s(0, 0.72), 24)}>
          <Arc v={g.C} a={g.D} b={g.A} r={72} color={GRN} text="30°" lr={125} />
          <Arc v={g.B} a={g.A} b={g.C} r={62} color={OK} o={ease(f, s(2, 0.6), 10)} w={7 + 6 * pulse(f, s(2, 0.7), 30)} text="60°" lr={122} size={52 + 8 * pulse(f, s(2, 0.7), 30)} />
        </Fig>
        <Mini x={1040} y={560} th={th1} o={mini} color={RED} />
        <Mini x={1450} y={560} th={th2} o={mini} color={OK} />
      </Stage>
      <Eq x={RX} y={150} parts={[{ start: s(0, 0.22), node: <Tex tex="\angle ACB =" size={52} /> }, { start: s(0, 0.4), node: <Tex tex="120^\circ - 30^\circ" size={52} /> }, { start: s(0, 0.66), node: <Tex tex="=\, 90^\circ" size={52} color={OK} /> }, { start: s(0, 0.9), node: <span style={{ color: OK, fontSize: 56, fontWeight: 900 }}>✓</span> }]} />
      <div style={{ position: 'absolute', left: 1030, top: 380, fontSize: 52, fontWeight: 900, color: RED, opacity: ease(f, s(1, 0.28), 10) * mini }}>steeper</div>
      <div style={{ position: 'absolute', left: 1440, top: 380, fontSize: 52, fontWeight: 900, color: OK, opacity: ease(f, s(1, 0.64), 10) * mini }}>flatter</div>
      <div style={{ position: 'absolute', left: 1030, top: 600, fontSize: 52, fontWeight: 900, color: RED, opacity: ease(f, s(1, 0.42), 10) * mini }}>smaller</div>
      <div style={{ position: 'absolute', left: 1440, top: 600, fontSize: 52, fontWeight: 900, color: OK, opacity: ease(f, s(1, 0.8), 10) * mini }}>bigger</div>
      <Chip x={RX - 20} y={330} start={s(3, 0.5)} color={GRN} size={44}>
        Equal sides → a shape you know?
      </Chip>
    </>
  );
};

const Protractor: React.FC<{ v: Pt; a: Pt; c: Pt; o: number; reading: number }> = ({ v, a, c, o, reading }) => {
  if (o <= 0) return null;
  const R = 150;
  const ua = unit(v, a);
  const uc = unit(v, c);
  const ticksN = Array.from({ length: 19 }, (_, i) => i);
  return (
    <g opacity={o}>
      <path d={`M ${v[0] + R} ${v[1]} A ${R} ${R} 0 0 0 ${v[0] - R} ${v[1]} Z`} fill="rgba(60,131,246,0.12)" stroke={C.blue} strokeWidth={5} />
      {ticksN.map((i) => {
        const t = (Math.PI * i) / 18;
        const r2 = R - (i % 3 === 0 ? 24 : 12);
        return <line key={i} x1={v[0] + R * Math.cos(t)} y1={v[1] - R * Math.sin(t)} x2={v[0] + r2 * Math.cos(t)} y2={v[1] - r2 * Math.sin(t)} stroke={C.blue} strokeWidth={3} />;
      })}
      <line x1={v[0]} y1={v[1]} x2={v[0] + uc[0] * (R + 30)} y2={v[1] + uc[1] * (R + 30)} stroke={RED} strokeWidth={6} />
      <Lbl p={[v[0] + uc[0] * (R + 40) + 92, v[1] + uc[1] * (R + 40) - 6]} text={`${reading}°`} color={RED} size={56} />
      <line x1={v[0]} y1={v[1]} x2={v[0] + ua[0] * R} y2={v[1] + ua[1] * R} stroke={C.blue} strokeWidth={3} />
    </g>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const th = morph(f, 60, 72, s(3, 0.02), 30); // our first picture: base angle 72, y = 36
  const g = trap(th);
  const hdr = (txt: string, start: number, end?: number) => (
    <Card y={130} h={560} start={start} end={end} color={RED}>
      <div style={{ color: RED, fontSize: 56, fontWeight: 900 }}>{txt}</div>
    </Card>
  );
  const e6 = f >= s(5, 0);
  return (
    <>
      <Stage>
        <Fig g={g} xText="x°" xO={1}>
          <Arc v={g.A} a={g.B} b={g.C} r={96} color={RED} o={ease(f, s(0, 0.4), 10) * (1 - ease(f, s(1, 0), 10))} text="y" lr={150} italic />
          <Protractor v={g.A} a={g.B} c={g.C} o={ease(f, s(3, 0.3), 10) * (1 - ease(f, s(4, 0), 10))} reading={36} />
          <Protractor v={g.B} a={g.A} c={g.C} o={ease(f, s(5, 0.45), 10) * (1 - ease(f, s(6, 0), 10))} reading={72} />
        </Fig>
      </Stage>
      {hdr('Choice A · 30°', s(0, 0.08), s(1, 0))}
      {hdr('Choice B · 45°', s(1, 0.05), s(3, 0))}
      {hdr('Choice C · 54°', s(3, 0.05), s(5, 0))}
      {hdr('Choice E · 72°', s(5, 0.05))}
      {/* A */}
      <Eq x={RX + 40} y={260} end={s(1, 0)} parts={[{ start: s(0, 0.45), node: <Tex tex="30^\circ = y" size={56} /> }]} />
      <Sticker x={RX + 40} y={380} start={s(0, 0.78)} end={s(1, 0)} size={44}>
        stopped one step early
      </Sticker>
      {/* B */}
      <Eq x={RX + 40} y={260} end={s(3, 0)} parts={[{ start: s(1, 0.7), node: <Tex tex="x = y\ ?" size={56} color={RED} /> }]} />
      <Cross x={RX + 700} y={262} start={s(2, 0.85)} end={s(3, 0)} />
      <Eq x={RX + 40} y={380} end={s(3, 0)} parts={[{ start: s(2, 0.2), node: <Tex tex="y + 90^\circ + y = 180^\circ" size={52} color={RED} /> }]} />
      <Eq x={RX + 40} y={490} end={s(3, 0)} parts={[{ start: s(2, 0.68), node: <Tex tex="x = y = 45^\circ" size={52} color={RED} /> }]} />
      {/* C */}
      <Eq x={RX + 40} y={240} end={s(5, 0)} parts={[{ start: s(3, 0.35), node: <Tex tex="y \approx 36^\circ" size={52} /> }]} />
      <Eq x={RX + 40} y={335} end={s(5, 0)} parts={[{ start: s(3, 0.68), node: <Tex tex="180^\circ - 90^\circ - 36^\circ = 54^\circ" size={50} /> }]} />
      <Eq x={RX + 40} y={430} end={s(5, 0)} parts={[{ start: s(4, 0.35), node: <Tex tex="x = 54^\circ \Rightarrow y = 27^\circ" size={50} /> }]} />
      <Eq x={RX + 40} y={525} end={s(5, 0)} parts={[{ start: s(4, 0.6), node: <Tex tex="27^\circ + 90^\circ + 54^\circ = 171^\circ" size={50} color={RED} /> }]} />
      <Cross x={RX + 740} y={525} start={s(4, 0.93)} end={s(5, 0)} />
      {/* E */}
      <Sticker x={NOTE_X} y={250} start={s(5, 0.78)} end={s(6, 0.05)} size={44}>
        not to scale!
      </Sticker>
      {e6 && <Eq x={RX + 40} y={260} parts={[{ start: s(6, 0.3), node: <Tex tex="x = 72^\circ" size={56} /> }]} />}
      {e6 && <Eq x={RX + 40} y={370} parts={[{ start: s(6, 0.38), node: <Tex tex="y = 36^\circ" size={56} /> }]} />}
      {e6 && <Eq x={RX + 40} y={480} parts={[{ start: s(6, 0.58), node: <Tex tex="36^\circ + 90^\circ + 72^\circ = 198^\circ" size={50} color={RED} /> }]} />}
      <Cross x={RX + 40} y={590} start={s(6, 0.93)} />
    </>
  );
};

const VarCard: React.FC<{ start: number; hiAt?: number }> = ({ start, hiAt = -999 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1060, top: 130, width: 800, background: C.card, borderRadius: 30, padding: '22px 36px', fontSize: 44, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Same setup: <Tex tex="AB \parallel DC" size={44} /> and <Tex tex="AD = DC = CB" size={44} />. But now <ColMark on={hiAt} bg={C.violetSoft}><Tex tex="\angle ACB = 120^\circ" size={44} /></ColMark>. Find <Tex tex="x" size={44} />.
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = TV;
  return (
    <>
      <Stage>
        <Fig g={g} draw={ease(f, 0, 18)} diag={ease(f, 10, 12)} ra={0} letters={ease(f, 12, 10)}>
          <Arc v={g.C} a={g.A} b={g.B} r={62} color={VIO} o={ease(f, s(0, 0.6), 10)} text="120°" lr={125} size={46} w={8} />
        </Fig>
      </Stage>
      <Note start={s(0, 0.2)} />
      <VarCard start={4} hiAt={s(0, 0.62)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const g = TV;
  return (
    <>
      <Stage>
        <Fig g={g} ra={0}>
          <Arc v={g.C} a={g.A} b={g.B} r={62} color={VIO} text="120°" lr={125} size={46} w={8} />
        </Fig>
      </Stage>
      <Note start={-30} />
      <VarCard start={-30} />
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: '1460px 700px' }}>
        <Countdown scene={scene} seconds={5} x={1460} y={700} tick={TICK} />
      </div>
    </>
  );
};

const VRX = 1200;
const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = trap(morph(f, 55, 40, s(0, 0.04), 40));
  const zp = ease(f, s(0, 0.4), 30);
  const zO = zp * (1 - ease(f, s(0, 0.78), 12) * 0.6);
  const m = ease(f, s(0, 0.8), 14);
  const rp = ease(f, s(1, 0.4), 26);
  const mx = (g.A[0] + g.B[0]) / 2;
  const lab40 = f >= s(4, 0.75);
  const sh = ease(f, s(2, 0.1), 14) * 0.2;
  return (
    <>
      <Stage>
        <Fig g={g} ra={0} xText={lab40 ? '40°' : 'x°'} xColor={lab40 ? OK : VIO} xPulse={Math.max(pulse(f, s(4, 0.75), 30), pulse(f, s(1, 0.65), 36))} fills={[{ p: [g.A, g.B, g.C], c: VIO, o: sh * 0.6 }]}>
          <Arc v={g.C} a={g.A} b={g.B} r={62} color={VIO} text="120°" lr={125} size={46} w={8} />
          <path d={`M ${g.D.join(' ')} L ${g.C.join(' ')} L ${g.A.join(' ')} L ${g.B.join(' ')}`} fill="none" stroke={GRN} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - zp} opacity={zO * 0.85} />
          <YMarks g={g} a1={ease(f, s(0, 0.2), 12)} a1t={ease(f, s(0, 0.2), 12)} c1={ease(f, s(0, 0.65), 12)} c1t={ease(f, s(0, 0.65), 12)} a2={ease(f, s(0, 0.72), 12)} a2t={ease(f, s(0, 0.72), 12)} m={m} mt={m} />
          <Mirror g={g} o={ease(f, s(1, 0.15), 12)} y0={g.D[1] - 40} />
          {rp > 0 && rp < 1 && (
            <g transform={`translate(${mx} 0) scale(${Math.cos(Math.PI * rp)} 1) translate(${-mx} 0)`} opacity={0.9}>
              <Arc v={g.A} a={g.B} b={g.D} r={110} color={VIO} w={9} />
            </g>
          )}
        </Fig>
      </Stage>
      <TexRow x={VRX} y={150} tex="x = 2y" start={s(1, 0.8)} size={52} color={VIO} />
      <Eq x={VRX} y={245} parts={[{ start: s(2, 0.3), node: <Tex tex="y" size={52} /> }, { start: s(2, 0.45), node: <Tex tex="+\ 120^\circ" size={52} /> }, { start: s(2, 0.6), node: <Tex tex="+\ 2y" size={52} color={VIO} /> }, { start: s(2, 0.8), node: <Tex tex="=\, 180^\circ" size={52} /> }]} />
      <Eq x={VRX} y={340} parts={[{ start: s(3, 0.15), node: <Tex tex="3y = 180^\circ - 120^\circ" size={52} /> }, { start: s(3, 0.55), node: <Tex tex="=\, 60^\circ" size={52} /> }]} />
      <TexRow x={VRX} y={435} tex="y = 20^\circ" start={s(3, 0.88)} size={52} color={GRN} />
      <Eq x={VRX} y={530} parts={[{ start: s(4, 0.15), node: <Tex tex="x = 2y" size={56} color={VIO} /> }, { start: s(4, 0.75), node: <Tex tex="=\, 40^\circ" size={56} color={OK} /> }]} />
      <Confetti x={1400} y={720} start={s(4, 0.94)} seed={11} />
      <Chip x={VRX} y={650} start={s(4, 0.9)} color={OK} size={64} solid>
        40°
      </Chip>
      <Chime at={s(4, 0.94)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = T1;
  return (
    <>
      <Stage>
        <Fig g={g}>
          <YMarks g={g} a1={ease(f, s(0, 0.5), 12)} a1t={ease(f, s(0, 0.5), 12)} a2={ease(f, s(0, 0.65), 12)} a2t={ease(f, s(0, 0.65), 12)} c1={ease(f, s(0, 0.8), 12)} c1t={ease(f, s(0, 0.8), 12)} />
        </Fig>
      </Stage>
      <Card y={150} start={s(0, 0.1)} color={GRN} w={860}>
        <div>Name one angle</div>
        <div style={{ fontSize: 44, fontWeight: 700, color: MUTED }}>→ parallel lines + equal sides copy it</div>
      </Card>
      <TexRow y={400} tex="y + 90^\circ + 2y = 180^\circ" start={s(1, 0.3)} size={56} />
      <Card y={540} start={s(2, 0.1)} color={VIO} w={860}>
        Found <span style={{ fontStyle: 'italic' }}>y</span>? Is <span style={{ fontStyle: 'italic' }}>y</span> what they asked?
      </Card>
      <Sticker x={RX + 60} y={720} start={s(2, 0.7)} color={RED} size={56} rot={-4}>
        <Tex tex="y \neq x" size={56} color={RED} />
      </Sticker>
      <SignOff start={at(scene, 3, 0.1)} text="Go chase some angles!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-name': SolName,
  'sol1-iso': SolIso,
  'sol1-sum': SolSum,
  sol2: Sol2,
  'sol2-check': Sol2Check,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the off-scale trapezoid with a big x = ? at B. No 60°, no 30° on the figure, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['3 Equal', 'Sides.', <span key="a" style={{ color: C.violet }}>Find x?</span>]}>
    <svg viewBox="70 360 800 560" style={{ width: '100%', height: '100%' }}>
      <Fig g={T0} xText="" />
      <rect x={430} y={635} width={290} height={125} rx={30} fill={C.card} stroke={VIO} strokeWidth={9} />
      <text x={575} y={698} fill={VIO} fontFamily={NUNITO} fontWeight={900} fontSize={100} textAnchor="middle" dominantBaseline="central" fontStyle="italic">
        x = ?
      </text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
