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
import { Confetti } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-trapezoid-diagonal-angle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // y angles
const VIO = C.violet; // x, 2y
const AMB = '#f5a524'; // equal-side ticks
const OK = C.green;
const RED = C.red;
const MUTED = C.muted;
const INK = '#333333';
const RX = 1020; // right panel left edge

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of the nth occurrence of a spoken phrase in line i. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (verify.py): three equal sides s, both base angles th ----------
type Sh = { th: number; s: number; x: number };
type G = { A: Pt; B: Pt; C: Pt; D: Pt; O: Pt };
const shape = ({ th, s, x }: Sh, y = 780): G => {
  const r = (th * Math.PI) / 180;
  const A: Pt = [x, y];
  const D: Pt = [x + s * Math.cos(r), y - s * Math.sin(r)];
  const Cc: Pt = [D[0] + s, D[1]];
  const B: Pt = [Cc[0] + s * Math.cos(r), y];
  const t = (B[0] - A[0]) / (B[0] - A[0] + s); // AO : AC = AB : (AB + DC)
  return { A, B, C: Cc, D, O: [A[0] + t * (Cc[0] - A[0]), A[1] + t * (Cc[1] - A[1])] };
};
const OFF = shape({ th: 50, s: 340, x: 140 }, 760); // off-scale
const TRUE_SH: Sh = { th: 70, s: 400, x: 180 };
const T1 = shape(TRUE_SH);
const VOFF = shape({ th: 72, s: 380, x: 180 }); // variant, off-scale
const VTRUE_SH: Sh = { th: 56, s: 380, x: 140 };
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
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; cx?: boolean; solid?: boolean; h?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, cx = false, solid = false, h, children }) => {
  const f = useCurrentFrame();
  const inner = (
    <div style={{ background: solid ? color : bg, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: h ? `0 ${pad}px` : `4px ${pad}px`, height: h, boxSizing: h ? 'border-box' : undefined, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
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

type Fl = { p: Pt[]; c: string; o: number };
type FigP = {
  g: G;
  draw?: number;
  letters?: number;
  bd?: number;
  ticks?: number;
  tickPulse?: number;
  hi?: number;
  x?: string;
  xColor?: string;
  xPulse?: number;
  b70?: number;
  bColor?: string;
  fills?: Fl[];
  children?: React.ReactNode;
};
const Fig: React.FC<FigP> = ({ g, draw = 1, letters = 1, bd = 1, ticks = 1, tickPulse = 0, hi = 0, x = '', xColor = VIO, xPulse = 0, b70 = 0, bColor = INK, fills = [], children }) => {
  const tk = (a: Pt, b: Pt, i: number) => {
    const m = mid(a, b);
    const u = unit(a, b);
    const n: Pt = [-u[1], u[0]];
    const L = 22 + 14 * tickPulse;
    return <line key={i} x1={m[0] - n[0] * L} y1={m[1] - n[1] * L} x2={m[0] + n[0] * L} y2={m[1] + n[1] * L} stroke={AMB} strokeWidth={8 + 7 * tickPulse} strokeLinecap="round" opacity={ticks} />;
  };
  const dc = draw > 0.8 ? 1 : 0;
  return (
    <g>
      {fills.map((fl, i) => (fl.o > 0 ? <polygon key={i} points={pts(fl.p)} fill={fl.c} opacity={fl.o} /> : null))}
      <Poly pts={[g.A, g.B, g.C, g.D]} progress={draw} color={INK} width={7} />
      {hi > 0 && (
        <>
          <Seg a={g.A} b={g.B} color={VIO} w={16} o={hi} />
          <Seg a={g.D} b={g.C} color={VIO} w={16} o={hi} />
        </>
      )}
      <Seg a={g.A} b={g.C} color={INK} w={5} o={dc} />
      <Seg a={g.B} b={g.D} color={INK} w={5} o={dc * bd} />
      {ticks > 0 && dc > 0 && (
        <>
          {tk(g.A, g.D, 0)}
          {tk(g.D, g.C, 1)}
          {tk(g.C, g.B, 2)}
        </>
      )}
      {x && <Arc v={g.O} a={g.A} b={g.B} r={46} color={xColor} text={x} lr={100 + 8 * xPulse} w={7 + 5 * xPulse} size={52 + 8 * xPulse} italic={x === 'x°'} />}
      <Arc v={g.B} a={g.A} b={g.C} r={62} color={bColor} o={b70} text="70°" lr={128} />
      {children}
      <circle cx={g.O[0]} cy={g.O[1]} r={8} fill={INK} opacity={dc * bd} />
      <Lbl p={[g.A[0] - 40, g.A[1] + 34]} text="A" o={letters} />
      <Lbl p={[g.B[0] + 40, g.B[1] + 34]} text="B" o={letters} />
      <Lbl p={[g.C[0] + 40, g.C[1] - 26]} text="C" o={letters} />
      <Lbl p={[g.D[0] - 40, g.D[1] - 26]} text="D" o={letters} />
      <Lbl p={[g.O[0] + 52, g.O[1] - 4]} text="O" o={letters * bd} />
    </g>
  );
};

/** The y angles (CAB, DAC at A; DCA at C) and the merged 2y at A (m). */
const YMarks: React.FC<{ g: G; a1?: number; a2?: number; c1?: number; m?: number }> = ({ g, a1 = 0, a2 = 0, c1 = 0, m = 0 }) => (
  <g>
    <Arc v={g.A} a={g.B} b={g.C} r={96} color={GRN} o={a1 * (1 - m)} text="y" lr={180} italic />
    <Arc v={g.A} a={g.C} b={g.D} r={96} color={GRN} o={a2 * (1 - m)} text="y" lr={180} italic />
    <Arc v={g.A} a={g.B} b={g.D} r={110} color={VIO} o={m} text="2y" lr={175} la={0.24} italic w={9} />
    <Arc v={g.C} a={g.D} b={g.A} r={84} color={GRN} o={c1} text="y" lr={130} italic />
  </g>
);
/** The mirrored copy at B: ABD (y) or the whole angle ABC (2y). */
const BMark: React.FC<{ g: G; o: number; two?: boolean; text?: string; lr?: number; la?: number }> = ({ g, o, two, text, lr = two ? 160 : 180, la = two ? 0.24 : 0 }) => (
  <Arc v={g.B} a={g.A} b={two ? g.C : g.D} r={two ? 110 : 96} color={two ? VIO : GRN} o={o} text={text ?? (two ? '2y' : 'y')} lr={lr} la={la} italic={(text ?? 'y').endsWith('y')} w={two ? 9 : 7} />
);

const Mirror: React.FC<{ g: G; o: number }> = ({ g, o }) => (o <= 0 ? null : <Dash a={[(g.A[0] + g.B[0]) / 2, g.D[1] - 40]} b={[(g.A[0] + g.B[0]) / 2, 815]} color={VIO} w={6} o={o} />);

/** An angle arc copying itself across the mirror line. */
const Flip: React.FC<{ g: G; p: number; to: Pt; color: string }> = ({ g, p, to, color }) => {
  const mx = (g.A[0] + g.B[0]) / 2;
  return p <= 0 || p >= 1 ? null : (
    <g transform={`translate(${mx} 0) scale(${Math.cos(Math.PI * p)} 1) translate(${-mx} 0)`} opacity={0.9}>
      <Arc v={g.A} a={g.B} b={to} r={110} color={color} w={9} />
    </g>
  );
};

// ---------- question card + choices ----------
const CHOICES = ['35°', '70°', '105°', '110°', '140°'];
const ChoiceRow: React.FC<{ pulseAt?: (i: number) => number; start?: (i: number) => number }> = ({ pulseAt, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: RX, top: 610, width: 860, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
      {CHOICES.map((v, i) => {
        const on = pulseAt ? pulse(f, pulseAt(i), 26) : 0;
        return (
          <div key={v} style={{ ...(start ? fadeUp(f, start(i), 10) : {}), background: C.card, borderRadius: 20, padding: '6px 24px', fontSize: 54, fontWeight: 800, boxShadow: on > 0.05 ? `0 0 0 ${6 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: MUTED, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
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
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};

const QCard: React.FC<{ start?: number; m?: number[] }> = ({ start = -30, m = [1e9, 1e9, 1e9, 1e9] }) => {
  const f = useCurrentFrame();
  const z = 48;
  return (
    <div style={{ position: 'absolute', left: RX, top: 130, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '20px 36px', fontSize: z, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      In trapezoid ABCD, <ColMark on={m[0]} bg={C.violetSoft}><Tex tex="AB \parallel DC" size={z} /></ColMark>, <ColMark on={m[1]} bg="rgba(245,165,36,0.28)"><Tex tex="AD = DC = CB" size={z} /></ColMark>, and <ColMark on={m[2]} bg={C.primarySoft}><Tex tex="\angle ABC = 70^\circ" size={z} /></ColMark>. Diagonals AC and BD meet at O. <ColMark on={m[3]} bg={C.violetSoft}>What is the value of <Tex tex="x" size={z} /></ColMark>?
    </div>
  );
};

const Note: React.FC<{ start?: number; glow?: number; y?: number }> = ({ start = -30, glow = 0, y = 300 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 60, top: y, fontSize: 48, fontWeight: 700, color: glow > 0.1 ? AMB : MUTED, opacity: ease(f, start, 12), transform: `scale(${1 + 0.06 * glow})`, transformOrigin: 'left center' }}>Figure not drawn to scale</div>;
};

// ---------- scenes ----------
const lerpSh = (a: Sh, b: Sh, t: number): Sh => ({ th: lerp(a.th, b.th, t), s: lerp(a.s, b.s, t), x: lerp(a.x, b.x, t) });
const Count: React.FC<{ scene: Scene; x: number; y: number; k: number }> = ({ scene, x, y, k }) => (
  <div style={{ position: 'absolute', inset: 0, transform: `scale(${k})`, transformOrigin: `${x}px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <g transform="translate(960 560) scale(1.15) translate(-528 -630)">
        <Fig g={OFF} draw={ease(f, 0, 16)} letters={ease(f, 10, 10)} tickPulse={pulse(f, wf(scene, 0, 'equal sides'), 36)} x={f >= wf(scene, 0, 'angle between') ? 'x°' : ''} xPulse={pulse(f, wf(scene, 0, 'angle between'), 36)} />
      </g>
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t70 = wf(scene, 2, 'seventy');
  const tx = wf(scene, 3, 'what is x');
  const tn = wf(scene, 3, 'picture');
  const hi = ease(f, wf(scene, 0, 'parallel'), 10) * (1 - ease(f, scene.lines[1].from, 10));
  const ch = ['thirty five', 'seventy', 'one hundred five', 'one hundred ten', 'one hundred forty'].map((p) => wf(scene, 4, p));
  return (
    <>
      <Stage>
        <Fig g={OFF} hi={hi} tickPulse={pulse(f, wf(scene, 1, 'equal'), 40)} b70={ease(f, t70, 10)} x="x°" xPulse={pulse(f, tx, 40)} />
      </Stage>
      <Note start={tn} glow={pulse(f, tn, 45)} />
      <QCard start={0} m={[wf(scene, 0, 'parallel'), wf(scene, 1, 'equal'), t70, tx]} />
      <ChoiceRow start={(i) => 4 + 2 * i} pulseAt={(i) => ch[i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const goal = wf(scene, 1, 'x at');
  return (
    <>
      <Stage>
        <Fig g={OFF} b70={1} x="x°" xPulse={pulse(f, goal, 40)} fills={[{ p: [OFF.A, OFF.B, OFF.O], c: VIO, o: 0.18 * ease(f, goal, 12) }]} />
      </Stage>
      <QCard />
      <ChoiceRow />
      <Chip h={88} x={60} y={126} start={wf(scene, 0, 'parallel')} color={VIO} size={52}>
        <Tex tex="AB \parallel DC" size={56} />
      </Chip>
      <Chip h={88} x={60} y={226} start={wf(scene, 0, 'equal')} color={AMB} size={52}>
        <Tex tex="AD = DC = CB" size={56} />
      </Chip>
      <Chip h={88} x={440} y={126} start={wf(scene, 0, 'seventy')} color={GRN} size={52}>
        <Tex tex="\angle ABC = 70^\circ" size={56} />
      </Chip>
      <Chip h={88} x={440} y={326} start={goal} color={OK} size={52} solid>
        <span>Find</span>
        <Tex tex="x = \angle AOB" size={56} color="#fff" />
      </Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig g={OFF} b70={1} x="x°" />
    </Stage>
    <Note />
    <QCard />
    <ChoiceRow />
    <Count scene={scene} x={820} y={268} k={0.76} />
  </>
);

const SolName: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = shape(lerpSh({ th: 50, s: 340, x: 140 }, TRUE_SH, ease(f, 8, 36)), lerp(760, 780, ease(f, 8, 36)));
  const ty = wf(scene, 1, 'y');
  const tz = wf(scene, 2, 'cuts');
  const tc = wf(scene, 3, 'also y');
  const zp = ease(f, tz, 36);
  return (
    <>
      <Stage>
        <Fig g={g} bd={0.22}>
          <path d={`M ${g.D.join(' ')} L ${g.C.join(' ')} L ${g.A.join(' ')} L ${g.B.join(' ')}`} fill="none" stroke={GRN} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - zp} opacity={zp * (1 - ease(f, tc, 14) * 0.5) * 0.85} />
          <YMarks g={g} a1={ease(f, ty, 8)} c1={ease(f, tc, 8)} />
        </Fig>
      </Stage>
      <Chip x={RX} y={150} start={wf(scene, 0, 'name')} color={GRN} size={54}>
        Name one angle
      </Chip>
      <TexRow y={300} tex="\angle CAB = y" start={ty} size={58} />
      <TexRow y={420} tex="\angle DCA = \angle CAB = y" start={tc} size={58} />
    </>
  );
};

const SolIso: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = T1;
  const tD = wf(scene, 1, 'y as');
  const t2 = wf(scene, 2, 'two y');
  const tm = wf(scene, 3, 'mirror');
  const t70 = wf(scene, 4, 'seventy');
  const t2y = wf(scene, 4, 'two y');
  const t35 = wf(scene, 4, 'thirty five');
  const m = ease(f, t2, 12);
  const rp = ease(f, wf(scene, 4, 'matches'), 24);
  const tkP = Math.max(pulse(f, wf(scene, 0, 'equal'), 36), pulse(f, wf(scene, 3, 'equal'), 36));
  return (
    <>
      <Stage>
        <Fig g={g} bd={0.22} tickPulse={tkP} fills={[{ p: [g.A, g.C, g.D], c: GRN, o: 0.2 * ease(f, wf(scene, 0, 'triangle'), 14) * (1 - ease(f, scene.lines[3].from, 10)) }]}>
          <YMarks g={g} a1={1} c1={1} a2={ease(f, tD, 8)} m={m} />
          <Mirror g={g} o={ease(f, tm, 12)} />
          <Flip g={g} p={rp} to={g.D} color={VIO} />
          <BMark g={g} two o={rp >= 1 ? 1 : 0} text={f >= t70 ? '70°' : '2y'} />
        </Fig>
      </Stage>
      <Chip x={RX} y={150} start={wf(scene, 0, 'isosceles')} color={GRN} size={52}>
        isosceles
      </Chip>
      <TexRow y={270} tex="\angle DAC = y" start={tD} size={58} />
      <TexRow y={380} tex="\angle DAB = 2y" start={t2} size={58} color={VIO} />
      <TexRow y={510} tex="2y = 70^\circ" start={t2y} size={62} color={VIO} />
      <TexRow y={630} tex="y = 35^\circ" start={t35} size={62} color={GRN} />
    </>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = T1;
  const rp = ease(f, wf(scene, 0, 'copies'), 24);
  const l35 = f >= wf(scene, 0, 'thirty five');
  const lab = l35 ? '35°' : 'y';
  const reveal = wf(scene, 3, 'one hundred ten');
  const end = lineEnd(scene, 3);
  return (
    <>
      <Stage>
        <Fig g={g} bd={ease(f, 0, 12) * 0.78 + 0.22} x={f >= reveal ? '110°' : f >= scene.lines[1].from ? 'x°' : ''} xColor={f >= reveal ? OK : VIO} xPulse={pulse(f, reveal, 34)} fills={[{ p: [g.A, g.B, g.O], c: VIO, o: 0.2 * ease(f, wf(scene, 1, 'triangle'), 14) }]}>
          <Arc v={g.A} a={g.B} b={g.C} r={96} color={GRN} text={lab} lr={180} italic={!l35} />
          <Flip g={g} p={rp} to={g.C} color={GRN} />
          <BMark g={g} o={rp >= 1 ? 1 : 0} text={lab} />
          <Mirror g={g} o={1 - ease(f, scene.lines[1].from, 12)} />
        </Fig>
      </Stage>
      <TexRow y={150} tex="\angle ABD = 35^\circ" start={wf(scene, 0, 'thirty five')} size={58} color={GRN} />
      <Eq x={RX} y={270} parts={[{ start: wf(scene, 1, 'thirty five'), node: <Tex tex="35^\circ" size={58} color={GRN} /> }, { start: wf(scene, 1, 'thirty five', 1), node: <Tex tex="+\ 35^\circ" size={58} color={GRN} /> }, { start: wf(scene, 1, 'and x'), node: <Tex tex="+\ x" size={58} color={VIO} /> }, { start: wf(scene, 1, 'one hundred eighty'), node: <Tex tex="= 180^\circ" size={58} /> }]} />
      <Eq x={RX} y={390} parts={[{ start: wf(scene, 2, 'take'), node: <Tex tex="180^\circ" size={60} /> }, { start: wf(scene, 2, 'seventy'), node: <Tex tex="-\ 70^\circ" size={60} /> }, { start: wf(scene, 2, 'left'), node: <Tex tex="= x" size={60} color={VIO} /> }]} />
      <Chip x={RX} y={560} start={wf(scene, 3, 'choice')} color={OK} size={64} solid>
        110° · Choice D
      </Chip>
      <Confetti x={1300} y={640} start={end} seed={7} />
      <Chime at={end} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = T1;
  const fadeW = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
  const tAB = wf(scene, 1, 'parallel');
  const tsum = wf(scene, 1, 'one hundred eighty');
  const tC = wf(scene, 2, 'one hundred ten');
  const tmir = wf(scene, 2, 'mirror');
  const tD = wf(scene, 2, 'one hundred ten', 1);
  const t35c = wf(scene, 3, 'thirty five');
  const tC2 = wf(scene, 4, 'one hundred ten');
  const t35d = wf(scene, 4, 'thirty five');
  const t35s = wf(scene, 5, 'thirty five');
  const tO = wf(scene, 5, 'one hundred ten');
  const turn = ease(f, wf(scene, 6, 'across'), 30);
  const tx = wf(scene, 6, 'one hundred ten');
  const side = (a: Pt, b: Pt) => <Seg a={a} b={b} color={AMB} w={15} o={fadeW(tAB, scene.lines[2].from)} />;
  const c110 = Math.max(fadeW(tC, scene.lines[3].from + 200), fadeW(tC2, t35d));
  const d110 = fadeW(tD, scene.lines[3].from + 200);
  const O: Pt = g.O;
  return (
    <>
      <Stage>
        <Fig
          g={g}
          x={f >= tx ? '110°' : ''}
          xColor={OK}
          xPulse={pulse(f, tx, 34)}
          b70={1}
          fills={[
            { p: [g.D, g.O, g.C], c: VIO, o: 0.2 * Math.max(fadeW(wf(scene, 0, 'd o c'), scene.lines[1].from), ease(f, scene.lines[5].from, 10)) },
            { p: [g.A, g.C, g.D], c: GRN, o: 0.22 * fadeW(scene.lines[3].from, scene.lines[4].from) },
            { p: [g.B, g.C, g.D], c: GRN, o: 0.22 * fadeW(scene.lines[4].from, scene.lines[5].from) },
          ]}
        >
          {side(g.A, g.B)}
          {side(g.D, g.C)}
          {side(g.C, g.B)}
          <Lbl p={[O[0], O[1] - 52]} text="?" color={VIO} size={60} o={fadeW(wf(scene, 0, 'd o c'), tO)} />
          <Arc v={g.C} a={g.D} b={g.B} r={62} color={VIO} o={c110} text="110°" lr={126} la={-0.25} w={9} />
          <Arc v={g.D} a={g.A} b={g.C} r={62} color={VIO} o={d110} text="110°" lr={126} la={0.25} w={9} />
          <Arc v={g.C} a={g.D} b={g.A} r={70} color={GRN} o={ease(f, t35c, 8)} text="35°" lr={122} w={7 + 6 * pulse(f, t35s, 30)} />
          <Arc v={g.D} a={g.C} b={g.B} r={70} color={GRN} o={ease(f, t35d, 8)} text="35°" lr={122} w={7 + 6 * pulse(f, t35s, 30)} />
          {f >= tO && <Arc v={O} a={g.D} b={g.C} r={34} color={OK} text="110°" lr={58} w={8} size={48} />}
          {turn > 0 && turn < 1 && (
            <g transform={`rotate(${180 * turn} ${O[0]} ${O[1]})`}>
              <Arc v={O} a={g.D} b={g.C} r={46} color={VIO} w={10} />
            </g>
          )}
        </Fig>
      </Stage>
      <Chip x={RX} y={150} start={tAB} end={scene.lines[2].from} color={VIO} size={52}>
        <Tex tex="DC \parallel AB" size={56} />
      </Chip>
      <Eq x={RX} y={270} end={scene.lines[3].from} parts={[{ start: tsum, node: <Tex tex="\angle B + \angle C = 180^\circ" size={58} /> }]} />
      <Eq x={RX} y={390} end={scene.lines[3].from} parts={[{ start: tC, node: <Tex tex="\angle C = 110^\circ" size={58} color={VIO} /> }]} />
      <Eq x={RX} y={500} end={scene.lines[3].from} parts={[{ start: tmir, node: <Tex tex="\text{mirror:}" size={58} /> }, { start: tD, node: <Tex tex="\angle D = 110^\circ" size={58} color={VIO} /> }]} />
      <Eq x={RX} y={160} end={scene.lines[7].from} parts={[{ start: wf(scene, 3, 'one hundred eighty'), node: <Tex tex="180^\circ - 110^\circ" size={58} /> }, { start: wf(scene, 3, 'seventy'), node: <Tex tex="= 70^\circ" size={58} /> }]} />
      <TexRow y={270} end={scene.lines[7].from} tex="\angle DCA = 70^\circ \div 2 = 35^\circ" start={t35c} size={58} color={GRN} />
      <TexRow y={390} end={scene.lines[7].from} tex="\angle BDC = 35^\circ" start={t35d} size={58} color={GRN} />
      <Eq x={RX} y={520} end={scene.lines[7].from} parts={[{ start: tO, node: <Tex tex="\angle DOC = 110^\circ" size={58} color={OK} /> }]} />
      <Eq x={RX} y={640} end={scene.lines[7].from} parts={[{ start: tx, node: <Tex tex="x = \angle DOC = 110^\circ" size={60} color={OK} /> }, { start: tx + 10, node: <span style={{ color: OK, fontSize: 60, fontWeight: 900 }}>✓</span> }]} />
      <Card y={220} start={wf(scene, 7, 'angle you want')} color={GRN} w={860}>
        <div>The angle you want has a twin that&apos;s easier to find?</div>
        <div style={{ color: GRN }}>Find the twin!</div>
      </Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = T1;
  const L = (i: number) => scene.lines[i].from;
  const hdr = (txt: string, start: number, end?: number) => (
    <Card y={130} h={520} start={start} end={end} color={RED}>
      <div style={{ color: RED, fontSize: 58, fontWeight: 900 }}>{txt}</div>
    </Card>
  );
  const X = RX + 40;
  const inA = f < L(1);
  const inB = f >= L(1) && f < L(2);
  const arrow = ease(f, wf(scene, 1, 'but'), 24);
  const sum = (i: number, big: string, total: number, at3: number) => (
    <Eq x={X} y={390} end={i} parts={[{ start: wf(scene, at3, 'thirty five'), node: <Tex tex="35^\circ" size={58} /> }, { start: wf(scene, at3, 'thirty five', 1), node: <Tex tex="+\ 35^\circ" size={58} /> }, { start: wf(scene, at3, big), node: <Tex tex={`+\\ ${total - 70}^\\circ`} size={58} /> }, { start: wf(scene, at3, at3 === 3 ? 'one hundred seventy five' : 'two hundred ten'), node: <Tex tex={`= ${total}^\\circ`} size={58} color={RED} /> }]} />
  );
  return (
    <>
      <Stage>
        <Fig g={g} x="x°" xPulse={pulse(f, wf(scene, 1, 'x is'), 34)}>
          <Arc v={g.A} a={g.B} b={g.C} r={96} color={RED} o={inA ? ease(f, wf(scene, 0, 'thirty five'), 10) : 0} text="35°" lr={180} w={9} />
          <Arc v={g.B} a={g.A} b={g.C} r={62} color={RED} o={inB ? ease(f, wf(scene, 1, 'seventy'), 10) : 0} text="70°" lr={128} w={9} />
          {[3, 5].map((k) => {
            const o = ease(f, wf(scene, k, 'thirty five'), 10) * (k === 3 ? 1 - ease(f, L(4), 10) : 1);
            return (
              <g key={k}>
                <Arc v={g.A} a={g.B} b={g.C} r={96} color={GRN} o={o} text="35°" lr={180} />
                <Arc v={g.B} a={g.A} b={g.D} r={96} color={GRN} o={ease(f, wf(scene, k, 'thirty five', 1), 10) * o} text="35°" lr={180} />
              </g>
            );
          })}
          {inB && arrow > 0 && <Dash a={[g.B[0] - 140, g.B[1] - 130]} b={[g.O[0] + 50, g.O[1] + 40]} p={arrow} color={RED} w={7} />}
          {inB && arrow >= 1 && <path d={`M ${g.O[0] + 50} ${g.O[1] + 40} l 36 4 l -18 26 z`} fill={RED} />}
        </Fig>
      </Stage>
      {hdr('Choice A · 35°', 4, L(1))}
      {hdr('Choice B · 70°', L(1), L(2))}
      {hdr('Choice C · 105°', L(2), L(4))}
      {hdr('Choice E · 140°', L(4))}
      <Eq x={X} y={260} end={L(1)} parts={[{ start: wf(scene, 0, 'just y'), node: <Tex tex="35^\circ = y" size={60} /> }]} />
      <Sticker x={X} y={400} start={wf(scene, 0, 'step')} end={L(1)} size={48}>
        only one step along
      </Sticker>
      <Eq x={X} y={260} end={L(2)} parts={[{ start: wf(scene, 1, 'corner'), node: <Tex tex="\angle B = 70^\circ" size={60} /> }]} />
      <Sticker x={X} y={400} start={wf(scene, 1, 'crossing')} end={L(2)} size={48}>
        x is at O, not B
      </Sticker>
      <Eq x={X} y={260} end={L(4)} parts={[{ start: wf(scene, 2, 'seventy'), node: <Tex tex="70^\circ" size={58} /> }, { start: wf(scene, 2, 'thirty five'), node: <Tex tex="+\ 35^\circ = 105^\circ" size={58} /> }]} />
      {sum(L(4), 'one hundred five', 175, 3)}
      <Sticker x={X} y={520} start={wf(scene, 3, 'only')} end={L(4)} size={56}>
        not 180°
      </Sticker>
      <Cross x={X + 330} y={522} start={wf(scene, 3, 'one hundred seventy five')} end={L(4)} />
      <Eq x={X} y={260} parts={[{ start: wf(scene, 4, 'doubles'), node: <Tex tex="2 \times 70^\circ" size={58} /> }, { start: wf(scene, 4, 'seventy'), node: <Tex tex="= 140^\circ" size={58} /> }]} />
      {f >= L(5) && sum(1e9, 'one hundred forty', 210, 5)}
      <Sticker x={X} y={520} start={wf(scene, 5, 'two hundred ten')} size={56}>
        not 180°
      </Sticker>
      <Cross x={X + 330} y={522} start={wf(scene, 5, 'two hundred ten')} />
    </>
  );
};

const VarCard: React.FC<{ start: number; show: number }> = ({ start, show }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: RX, top: 130, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '22px 36px', fontSize: 50, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Same setup: <Tex tex="AB \parallel DC" size={50} /> and <Tex tex="AD = DC = CB" size={50} />.
      <div style={{ opacity: ease(f, show, 10) }}>
        But now <ColMark on={show} bg={C.violetSoft}><Tex tex="\angle AOB = 124^\circ" size={50} /></ColMark>. Find <Tex tex="\angle ABC" size={50} />.
      </div>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t124 = wf(scene, 1, 'one hundred twenty four');
  const tq = wf(scene, 1, 'find');
  return (
    <>
      <Stage>
        <Fig g={VOFF} draw={ease(f, 0, 18)} letters={ease(f, 12, 10)} x={f >= t124 ? '124°' : ''} xPulse={pulse(f, t124, 34)}>
          <Arc v={VOFF.B} a={VOFF.A} b={VOFF.C} r={62} color={VIO} o={ease(f, tq, 10)} text="?" lr={125} la={0.35} size={60} />
        </Fig>
      </Stage>
      <Note y={240} start={wf(scene, 1, 'degrees')} />
      <VarCard start={4} show={t124} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig g={VOFF} x="124°">
        <Arc v={VOFF.B} a={VOFF.A} b={VOFF.C} r={62} color={VIO} text="?" lr={125} la={0.35} size={60} />
      </Fig>
    </Stage>
    <Note y={240} />
    <VarCard start={-30} show={-30} />
    <Count scene={scene} x={1440} y={684} k={0.76} />
  </>
);

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, 4, 36);
  const g = shape(lerpSh({ th: 72, s: 380, x: 180 }, VTRUE_SH, t));
  const ty = wf(scene, 0, 'y again');
  const t2a = wf(scene, 0, 'two y');
  const tmir = wf(scene, 1, 'puts');
  const t2b = wf(scene, 1, 'two y');
  const reveal = wf(scene, 4, 'fifty six');
  const end = lineEnd(scene, 4);
  const rp = ease(f, tmir, 24);
  const m = ease(f, t2a, 12);
  const two = f >= t2b;
  return (
    <>
      <Stage>
        <Fig g={g} x="124°" fills={[{ p: [g.A, g.B, g.O], c: VIO, o: 0.2 * ease(f, wf(scene, 2, 'triangle'), 14) }]}>
          <YMarks g={g} a1={ease(f, ty, 8)} c1={ease(f, wf(scene, 0, 'z'), 8)} a2={ease(f, wf(scene, 0, 'isosceles'), 8)} m={m * (1 - ease(f, tmir, 10))} />
          {/* bottom y at A stays once the mirror copies it */}
          <Arc v={g.A} a={g.B} b={g.C} r={96} color={GRN} o={ease(f, tmir, 10)} text="y" lr={180} italic />
          <Flip g={g} p={rp} to={g.C} color={GRN} />
          <BMark g={g} o={rp >= 1 ? 1 : 0} />
          <BMark g={g} two lr={174} la={0.19} o={two ? 1 : 0} text={f >= reveal ? '56°' : '2y'} />
        </Fig>
      </Stage>
      <TexRow y={150} tex="\angle DAB = 2y" start={t2a} size={56} color={VIO} />
      <TexRow y={260} tex="\angle ABC = 2y" start={t2b} size={56} color={VIO} />
      <Eq x={RX} y={380} parts={[{ start: wf(scene, 2, 'y'), node: <Tex tex="y" size={58} color={GRN} /> }, { start: wf(scene, 2, 'plus y'), node: <Tex tex="+\ y" size={58} color={GRN} /> }, { start: wf(scene, 2, 'one hundred twenty four'), node: <Tex tex="+\ 124^\circ" size={58} /> }, { start: wf(scene, 2, 'one hundred eighty'), node: <Tex tex="= 180^\circ" size={58} /> }]} />
      <Eq x={RX} y={500} parts={[{ start: wf(scene, 3, 'two y'), node: <Tex tex="2y" size={58} color={VIO} /> }, { start: wf(scene, 3, 'one hundred eighty'), node: <Tex tex="= 180^\circ" size={58} /> }, { start: wf(scene, 3, 'minus'), node: <Tex tex="-\ 124^\circ" size={58} /> }, { start: wf(scene, 3, 'and two'), node: <Tex tex="=\ ?" size={58} color={VIO} /> }]} />
      <Chip x={RX} y={640} start={reveal} color={OK} size={64} solid>
        ∠ABC = 56°
      </Chip>
      <Confetti x={1300} y={720} start={end} seed={11} />
      <Chime at={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = T1;
  const t = wf(scene, 0, 'name one');
  const tc = wf(scene, 0, 'copy');
  return (
    <>
      <Stage>
        <Fig g={g} x="x°">
          <YMarks g={g} a1={ease(f, t, 12)} a2={ease(f, tc, 12)} c1={ease(f, tc + 10, 12)} />
          <BMark g={g} o={ease(f, tc + 20, 12)} />
        </Fig>
      </Stage>
      <Card y={150} start={t} color={GRN} w={860}>
        <div>Name one angle</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: MUTED }}>parallel lines + equal sides copy it</div>
      </Card>
      <TexRow y={400} tex="35^\circ + 35^\circ + x = 180^\circ" start={wf(scene, 1, 'angle sum')} size={58} />
      <Card y={540} start={wf(scene, 2, 'find')} color={VIO} w={860}>
        Found <span style={{ fontStyle: 'italic' }}>y</span>? Is <span style={{ fontStyle: 'italic' }}>y</span> what they asked?
      </Card>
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
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: the off-scale trapezoid with 70° at B and x° at O. No 35, no 110.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Can you', <span key="a">chase <span style={{ color: RED }}>it?</span></span>]}>
    <svg viewBox="80 410 900 400" style={{ width: '100%', height: '100%' }}>
      <Fig g={OFF} b70={1} x="x°" xPulse={1} />
    </svg>
  </ThumbFrame>
);
