import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-fold-b-onto-cd';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // AD, AD'
const VIO = C.violet; // DE, ED' and the top angle
const AMB = C.amber; // BD', D'C and the lower angle
const BLUE = C.blue;
const RED = C.red;
const DP = 'D′';
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const v = (s: string) => cl(VIO, s);
const g = (s: string) => cl(GRN, s);
const o = (s: string) => cl(AMB, s);

// ---------- word cues ----------
type Words = Record<string, [string, number][]>;
/** Scene frame of the first word of `phrase` in line i (0-based). Throws if it is missing, or said twice and `nth` isn't given. */
const wf = (s: Scene, i: number, phrase: string, nth?: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.split(' ');
  const hits = ws.map((_, k) => k).filter((k) => toks.every((t, j) => ws[k + j]?.[0] === t));
  if (hits.length <= (nth ?? 0) || (nth === undefined && hits.length > 1)) throw new Error(`"${phrase}": ${hits.length} hits in line ${i} of ${s.id}`);
  return s.lines[i].from + ws[hits[nth ?? 0]][1];
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const win = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 8, 8));

// ---------- geometry (y up, A at the origin) ----------
type Map = (p: Pt) => Pt;
type Geo = { A: Pt; B: Pt; C: Pt; D: Pt; E: Pt; P: Pt };
const view = (ox: number, oy: number, k: number): Map => (p) => [ox + p[0] * k, oy - p[1] * k];
/** True fold of a w × h sheet from A: P = D' on BC with AP = h, E on CD with ED = EP. */
const fold = (w: number, h: number): Geo => {
  const r = Math.sqrt(h * h - w * w);
  return { A: [0, 0], B: [w, 0], C: [w, h], D: [0, h], E: [(w * w + (h - r) ** 2) / (2 * w), h], P: [w, r] };
};
const OFF = fold(8, 8.8); // before the pause: off scale, labels still 8 and 10
const TRUE = fold(8, 10);
const VOFF = fold(18, 22);
const VTRUE = fold(18, 30);
const MO = view(215, 765, 64);
const MT = view(230, 760, 56);
const MVO = view(215, 765, 26);
const MVT = view(250, 763, 18.5);

/** D flipped over the crease AE (0 = D, 1 = D'): the part across the crease shrinks, changes sign and grows. */
const flip = (q: Geo, t: number): Pt => {
  const l = Math.hypot(...q.E);
  const u: Pt = [q.E[0] / l, q.E[1] / l];
  const par = q.D[1] * u[1];
  const perp = q.D[1] * u[0] * Math.cos(Math.PI * t);
  return [u[0] * par - u[1] * perp, u[1] * par + u[0] * perp];
};
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const add = (p: Pt, d: Pt): Pt => [p[0] + d[0], p[1] + d[1]];
const deg = (p: Pt, q: Pt) => ((Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI + 360) % 360;

// ---------- SVG pieces (pixel points) ----------
const str = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');
const Pg: React.FC<{ p: Pt[]; fill: string; fo?: number; op?: number; stroke?: string; w?: number }> = ({ p, fill, fo = 1, op = 1, stroke = 'none', w = 6 }) =>
  op <= 0 ? null : <polygon points={str(p)} fill={fill} fillOpacity={fo} opacity={op} stroke={stroke} strokeWidth={w} strokeLinejoin="round" />;
const Ln: React.FC<{ p: Pt[]; color?: string; w?: number; op?: number; dash?: string }> = ({ p, color = C.ink, w = 7, op = 1, dash }) =>
  op <= 0 ? null : <polyline points={str(p)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={op} strokeDasharray={dash} />;
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; op?: number; anchor?: 'middle' | 'start' }> = ({ p, text, color = C.ink, size = 54, op = 1, anchor = 'middle' }) =>
  op <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );
const RightMark: React.FC<{ p: Pt; a: Pt; b: Pt; s?: number; op?: number; color?: string }> = ({ p, a, b, s = 26, op = 1, color = C.ink }) => {
  const n = (q: Pt): Pt => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [((q[0] - p[0]) / l) * s, ((q[1] - p[1]) / l) * s];
  };
  const [u, w] = [n(a), n(b)];
  return <Ln p={[add(p, u), add(add(p, u), w), add(p, w)]} color={color} w={5} op={op} />;
};
/** Filled angle wedge at pixel point c, maths degrees a0 → a1 (counter-clockwise). */
const Wedge: React.FC<{ c: Pt; r?: number; a0: number; a1: number; color: string; op?: number }> = ({ c, r = 66, a0, a1, color, op = 1 }) => {
  if (op <= 0) return null;
  const P = (a: number) => `${c[0] + r * Math.cos((a * Math.PI) / 180)} ${c[1] - r * Math.sin((a * Math.PI) / 180)}`;
  const d = `M ${c[0]} ${c[1]} L ${P(a0)} A ${r} ${r} 0 0 0 ${P(a1)} Z`;
  return (
    <g opacity={op}>
      <path d={d} fill="#fff" />
      <path d={d} fill={color} fillOpacity={0.45} stroke={color} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};
const Tick: React.FC<{ a: Pt; b: Pt; color: string; op: number }> = ({ a, b, color, op }) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uy] = [((b[0] - a[0]) / l) * 17, ((b[1] - a[1]) / l) * 17];
  const [x, y] = mid(a, b);
  return <Ln p={[[x - uy, y + ux], [x + uy, y - ux]]} color={color} w={7} op={op} />;
};

/** The sheet at fold progress t, with its letters. Children draw over the paper, under the letters. */
const Sheet: React.FC<{ q: Geo; m: Map; t?: number; crease?: number; letters?: number; e?: number; dp?: number; glow?: number; bottom?: string; left?: string; bo?: number; lo?: number; lc?: string; children?: React.ReactNode }> = ({
  q, m, t = 1, crease = 1, letters = 1, e = 1, dp = 1, glow = 0, bottom, left, bo = 1, lo = 1, lc = C.ink, children,
}) => {
  const [A, B, Cc, D, E, P] = [q.A, q.B, q.C, q.D, q.E, q.P].map(m);
  const F = m(flip(q, t));
  return (
    <>
      <Pg p={t > 0 ? [A, B, Cc, E] : [A, B, Cc, D]} fill={C.card} />
      {t > 0 && <Ln p={[A, D, E]} color="#b3b8c5" w={5} dash="14 11" />}
      <Pg p={[A, F, E]} fill={VIO} fo={0.17} op={t > 0 ? 1 : crease} />
      <Ln p={t > 0 ? [A, B, Cc, E] : [A, B, Cc, D, A]} />
      {t > 0 && <Ln p={[A, F, E]} />}
      <Ln p={[A, E]} color={VIO} w={20} op={glow * 0.35} />
      <Ln p={[A, E]} color={glow > 0 ? VIO : C.muted} w={7} op={crease} dash="14 11" />
      {children}
      <Lbl p={add(A, [-36, 34])} text="A" op={letters} />
      <Lbl p={add(B, [36, 34])} text="B" op={letters} />
      <Lbl p={add(Cc, [36, -34])} text="C" op={letters} />
      <Lbl p={add(D, [-36, -34])} text="D" op={letters} color={t > 0 ? C.muted : C.ink} />
      <Lbl p={add(E, [-14, -42])} text="E" op={letters * e} />
      <Lbl p={add(P, [50, 4])} text={DP} op={letters * dp} />
      {bottom && <Lbl p={add(mid(A, B), [0, 46])} text={bottom} op={bo} size={56} />}
      {left && <Lbl p={add(mid(A, D), [-54, 0])} text={left} op={lo} size={56} color={lc} />}
    </>
  );
};
/** DE lit on the top edge, with its label above. */
const DE: React.FC<{ q: Geo; m: Map; op: number; text?: string; to?: number }> = ({ q, m, op, text = '?', to }) => (
  <>
    <Ln p={[m(q.D), m(q.E)]} color={VIO} w={14} op={op} />
    <Lbl p={add(mid(m(q.D), m(q.E)), [0, -44])} text={text} color={VIO} size={60} op={to ?? op} />
  </>
);

// ---------- HTML pieces ----------
type Part = [React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const Row: React.FC<{ x?: number; y: number; parts: Part[]; size?: number; color?: string; end?: number }> = ({ x = 900, y, parts, size = 60, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1])) || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'baseline', opacity: 1 - ease(f, end - 8, 8), color, fontSize: 52, fontWeight: 800 }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-flex', ...fadeUp(f, s, 9) }}>{typeof t === 'string' ? <Tex tex={t} size={size} /> : t}</span>
      ))}
    </div>
  );
};
const Pill: React.FC<{ x?: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x = 900, y, start, end = INF, color, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '9px 32px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: win(f, start, end) }}>{children}</div>
  );
};
const Ok: React.FC = () => (
  <svg style={{ marginBottom: -8 }} width={54} height={54} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={C.green} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Ang: React.FC<{ color: string }> = ({ color }) => (
  <svg width={72} height={54}><path d="M4 50 L66 50 A 62 62 0 0 0 53 12 Z" fill={color} fillOpacity={0.45} stroke={color} strokeWidth={5} strokeLinejoin="round" /></svg>
);
const CH = ['3', '4', '5', '6', '8'];
const Chips: React.FC<{ x?: number; y: number; w?: number; start?: number; pulses?: number[]; right?: number }> = ({ x = 900, y, w = 960, start = -20, pulses, right = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
      {CH.map((c, i) => {
        const on = i === 2 && f >= right;
        const pv = pulses ? win(f, pulses[i], pulses[i] + 26) : 0;
        return (
          <div key={c} style={{ opacity: ease(f, start + i * 3, 10) }}>
            <div style={{ background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '9px 24px', fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', transform: `scale(${1 + 0.13 * pv})`, boxShadow: `0 4px 14px rgba(30,40,80,0.09), 0 0 0 ${5 * pv}px ${VIO}` }}>
              <span style={{ color: on ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>
              {c}
              {on && ' ✓'}
            </div>
          </div>
        );
      })}
    </div>
  );
};
const Card: React.FC<{ y?: number; children: React.ReactNode }> = ({ y = 125, children }) => (
  <div style={{ position: 'absolute', left: 900, top: y, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 50, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
);
const M = (tex: string) => <Tex tex={tex} size={52} />;
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(672, 810, 72);
  const a = wf(scene, 0, 'fold');
  const t = ease(f, a, wf(scene, 0, 'side') - a + 8);
  const q = wf(scene, 0, "where's");
  const c = m(flip(OFF, t));
  return (
    <Stage>
      <Sheet q={OFF} m={m} t={t} crease={ease(f, a, 10)} letters={0} glow={ease(f, q, 10)}>
        <circle cx={c[0]} cy={c[1]} r={17} fill={RED} />
        <Lbl p={mid(m(OFF.A), m(OFF.E))} text="?" color={VIO} size={150} op={ease(f, q, 10)} />
      </Sheet>
    </Stage>
  );
};

const never = INF;
const Prompt: React.FC<{ ab?: number; ad?: number; line?: number; land?: number; de?: number }> = ({ ab = never, ad = never, line = never, land = never, de = never }) => (
  <Card>
    Rectangle {M('ABCD')} has <Mark on={ab}>{M('AB = 8')}</Mark> and <Mark on={ad}>{M('AD = 10')}</Mark>. It is folded along a <Mark on={line}>line from {M('A')} to a point {M('E')}</Mark> on side {M('CD')}, so that <Mark on={land}>corner {M('D')} lands at a point {M("D'")}</Mark> on side {M('BC')}, as shown. What is <Mark on={de}>{M('DE')}</Mark>?
  </Card>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ab = wf(scene, 1, 'a b equal');
  const ad = wf(scene, 1, 'a d equal');
  const line = wf(scene, 2, 'line');
  const land = wf(scene, 3, 'lands');
  const de = wf(scene, 3, 'd e');
  const t = ease(f, land, 50);
  const lit = (s: number) => win(f, s, s + 50);
  const [A, B, D] = [OFF.A, OFF.B, OFF.D].map(MO);
  return (
    <>
      <Stage>
        <Sheet q={OFF} m={MO} t={t} crease={ease(f, line, 12)} e={ease(f, wf(scene, 2, 'e'), 8)} dp={ease(f, wf(scene, 3, 'd prime'), 8)} bottom="8" left="10">
          <Ln p={[A, B]} color={GRN} w={14} op={lit(ab)} />
          <Ln p={[A, D]} color={GRN} w={14} op={lit(ad)} />
          <DE q={OFF} m={MO} op={ease(f, de, 8)} />
        </Sheet>
      </Stage>
      <Prompt ab={ab} ad={ad} line={line} land={land} de={de} />
      <Chips y={680} start={6} pulses={['three', 'four', 'five', 'six', 'eight'].map((n) => wf(scene, 4, n))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'triangle a d e');
  const b = wf(scene, 0, 'shaded');
  const e = wf(scene, 1, 'd e');
  const [A, D, E, P] = [OFF.A, OFF.D, OFF.E, OFF.P].map(MO);
  return (
    <>
      <Stage>
        <Sheet q={OFF} m={MO} bottom="8" left="10">
          <Pg p={[A, D, E]} fill={AMB} fo={0.25} stroke={AMB} w={9} op={win(f, a, b)} />
          <Pg p={[A, P, E]} fill={VIO} fo={0.25} stroke={VIO} w={9} op={win(f, b, scene.lines[1].from)} />
          <DE q={OFF} m={MO} op={ease(f, e, 8)} to={1} />
        </Sheet>
      </Stage>
      <Prompt de={e} />
      <Chips y={680} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Sheet q={OFF} m={MO} bottom="8" left="10"><DE q={OFF} m={MO} op={1} /></Sheet>
    </Stage>
    <Card y={120}>{M('AB = 8')} and {M('AD = 10')}. Corner {M('D')} lands on side {M('BC')}. How long is {M('DE')}?</Card>
    <Countdown scene={scene} seconds={5} x={1140} y={605} tick={TICK} />
    <Chips x={1420} y={460} w={450} />
  </>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, D, P] = [TRUE.A, TRUE.B, TRUE.D, TRUE.P].map(MT);
  const Cc = MT(TRUE.C);
  const keep = wf(scene, 0, 'folding');
  const ad = wf(scene, 1, 'ten', 0);
  const adp = wf(scene, 1, 'ten', 1);
  const tri = wf(scene, 2, 'triangle');
  const w = (p: string, n?: number) => wf(scene, 4, p, n);
  const x = (p: string, n?: number) => wf(scene, 5, p, n);
  const six = w('six', 1);
  return (
    <>
      <Stage>
        <Sheet q={TRUE} m={MT} t={ease(f, wf(scene, 0, "here's"), 50)} dp={ease(f, wf(scene, 0, "here's") + 40, 8)} bottom="8" left="10" lc={f >= ad ? GRN : C.ink}>
          <Pg p={[A, B, P]} fill={GRN} fo={0.2} op={ease(f, tri, 10)} />
          <Ln p={[A, D]} color={GRN} w={12} op={ease(f, ad, 8)} />
          <Ln p={[A, P]} color={GRN} w={12} op={ease(f, wf(scene, 1, 'd prime'), 8)} />
          <Lbl p={MT([3.5, 3.9])} text="10" color={GRN} size={56} op={ease(f, adp, 8)} />
          <RightMark p={B} a={A} b={P} op={ease(f, wf(scene, 2, 'right'), 8)} />
          <Ln p={[B, P]} color={AMB} w={12} op={ease(f, six, 8)} />
          <Ln p={[P, Cc]} color={AMB} w={12} op={ease(f, x('four'), 8)} />
          <Lbl p={add(mid(B, P), [44, 0])} text="6" color={AMB} size={56} op={ease(f, six, 8)} />
          <Lbl p={add(mid(P, Cc), [44, 0])} text="4" color={AMB} size={56} op={ease(f, x('four'), 8)} />
        </Sheet>
      </Stage>
      <Row y={240} parts={[[<span key="s" style={{ color: C.muted }}>now drawn to scale</span>, 4]]} end={wf(scene, 1, 'before')} />
      <Pill y={125} start={keep} color={VIO}>Folding keeps every length</Pill>
      <Row y={240} parts={[[g('AD = 10'), ad], [T`\;\;\rightarrow\;\; ${g("AD' = 10")}`, adp]]} />
      <Row y={355} parts={[[T`8^2 + ${o("BD'")}^2 = ${g('10')}^2`, wf(scene, 3, 'eight')]]} />
      <Row y={460} parts={[[T`${o("BD'")}^2 = 100`, w('one', 0)], ['- \\;64', w('sixty')], ['= 36', w('thirty')]]} />
      <Row y={565} parts={[[o("BD' = 6"), six]]} />
      <Row y={690} parts={[[T`${o("D'C")} = 10`, x('ten', 1)], ['- \\;6', x('six')], [o('= 4'), x('four')]]} />
    </>
  );
};

const Struck: React.FC<{ tex: string; p: number }> = ({ tex, p }) => (
  <span style={{ position: 'relative', display: 'inline-block' }}>
    <Tex tex={tex} size={60} color={p > 0 ? C.muted : C.ink} />
    <span style={{ position: 'absolute', left: -4, top: '50%', height: 8, width: `calc(${p * 100}% + ${8 * p}px)`, background: RED, borderRadius: 4, transform: 'rotate(-12deg)' }} />
  </span>
);

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [D, E, P, Cc, B] = [TRUE.D, TRUE.E, TRUE.P, TRUE.C, TRUE.B].map(MT);
  const x1 = wf(scene, 0, 'x', 0);
  const x2 = wf(scene, 0, 'x', 1);
  const ec = wf(scene, 1, 'eight');
  const tri = wf(scene, 2, 'triangle', 0);
  const w = (i: number, p: string, n?: number) => wf(scene, i, p, n);
  const five = w(7, 'five');
  const cancel = ease(f, w(5, 'cancels'), 14);
  const Y = [115, 200, 290, 380, 470, 560, 650];
  const got = f >= five;
  return (
    <>
      <Stage>
        <Sheet q={TRUE} m={MT} bottom="8" left="10">
          <Pg p={[E, Cc, P]} fill={GRN} fo={0.22} op={ease(f, tri, 10)} />
          <Ln p={[D, E]} color={VIO} w={13} op={ease(f, x1, 8)} />
          <Lbl p={add(mid(D, E), [0, -44])} text={got ? '5' : 'x'} color={VIO} size={60} op={ease(f, x1, 8)} />
          <Ln p={[E, P]} color={VIO} w={13} op={ease(f, x2, 8)} />
          <Lbl p={MT([5.75, 7.4])} text={got ? '5' : 'x'} color={VIO} size={60} op={ease(f, x2, 8)} />
          <Lbl p={add(mid(E, Cc), [8, -44])} text="8 − x" color={BLUE} size={50} op={ease(f, ec, 8)} />
          <RightMark p={Cc} a={E} b={P} op={ease(f, w(2, 'right'), 8)} />
          <Lbl p={add(mid(P, Cc), [44, 0])} text="4" color={AMB} size={56} />
          <Lbl p={add(mid(B, P), [44, 0])} text="6" color={C.muted} size={56} />
        </Sheet>
      </Stage>
      <Row y={Y[0]} parts={[[v('DE = x'), x1], [T`\;\;\;${v("ED' = x")}`, x2]]} />
      <Row y={Y[1]} parts={[[cl(BLUE, 'EC = 8 - x'), ec]]} />
      <Row y={Y[2]} parts={[[`(${cl(BLUE, '8 - x')})^2`, w(3, 'eight')], [`+ \\;${o('4')}^2`, w(3, 'four')], [`= ${v('x')}^2`, w(3, 'equals')]]} />
      <Row y={Y[3]} size={58} parts={[[`(${cl(BLUE, '8 - x')})(${cl(BLUE, '8 - x')})`, w(4, 'eight', 0)], ['= 64', w(4, 'sixty')], ['- \\;16x', w(4, 'sixteen')], ['+ \\;x^2', w(4, 'x', 3)]]} />
      <Row y={Y[4]} parts={[['64 - 16x', w(5, 'four')], [<Struck key="a" tex="+ \;x^2" p={cancel} />, w(5, 'four')], [`+ \\;${o('16')}`, w(5, 'sixteen')], ['=', w(5, 'sixteen')], [<Struck key="b" tex="x^2" p={cancel} />, w(5, 'sixteen')]]} />
      <Row y={Y[5]} parts={[['16x', w(6, 'sixteen', 1)], ['= 64', w(6, 'sixty')], ['+ \\;16', w(6, 'sixteen', 2)], ['= 80', w(6, 'eighty')]]} />
      <Row y={Y[6]} parts={[['x = 80 \\div 16', w(6, 'divide')]]} />
      <Row x={1400} y={Y[6] - 14} size={84} color={C.green} parts={[['DE = 5', five]]} />
      <Chips y={752} right={w(7, 'choice')} />
      <Chime start={lineEnd(scene, 7)} />
      <Confetti x={1520} y={600} start={five} seed={13} />
    </>
  );
};

/** Triangle A B D' turned a quarter turn, halved and moved onto D' C E (t = 1). */
const carry = (p: Pt, t: number): Pt => {
  const a = (Math.PI / 2) * t;
  const s = 1 - 0.5 * t;
  return [TRUE.P[0] * t + s * (p[0] * Math.cos(a) - p[1] * Math.sin(a)), TRUE.P[1] * t + s * (p[0] * Math.sin(a) + p[1] * Math.cos(a))];
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, D, E, P] = [TRUE.A, TRUE.B, TRUE.C, TRUE.D, TRUE.E, TRUE.P].map(MT);
  const w = (i: number, p: string, n?: number) => wf(scene, i, p, n);
  const swap = w(5, 'triangle');
  const clear = w(5, 'same', 0);
  const toA = deg(TRUE.P, TRUE.A);
  const toE = deg(TRUE.P, TRUE.E);
  const straight = w(2, 'straight');
  const two = w(2, 'two');
  const sharp = w(3, 'two');
  const match = w(4, 'matches');
  const t = ease(f, w(5, 'same', 0), 60);
  const mv = win(f, w(5, 'same', 0) - 12, w(6, 'how'));
  const half = w(6, 'cut');
  const ten = w(7, 'ten');
  const five = w(7, 'five');
  return (
    <>
      <Stage>
        <Sheet q={TRUE} m={MT} bottom="8" left="10" bo={1}>
          <RightMark p={D} a={A} b={E} color={C.muted} op={ease(f, w(1, 'square'), 8)} />
          <Pg p={[A, B, P]} fill={GRN} fo={0.2} op={ease(f, w(3, 'triangle'), 10)} />
          <Pg p={[P, Cc, E]} fill={GRN} fo={0.2} op={ease(f, swap, 10)} />
          <Ln p={[B, Cc]} color={BLUE} w={12} op={win(f, straight, two)} />
          <Wedge c={P} a0={toA} a1={270} color={AMB} op={ease(f, two, 8)} />
          <Wedge c={P} a0={90} a1={toE} color={VIO} op={ease(f, two + 8, 8)} />
          <RightMark p={P} a={A} b={E} s={34} op={ease(f, w(1, 'ninety'), 8)} />
          <RightMark p={B} a={A} b={P} op={ease(f, w(3, 'right'), 8)} />
          <RightMark p={Cc} a={P} b={E} op={ease(f, w(5, 'right'), 8)} />
          <Wedge c={A} r={92} a0={0} a1={deg(TRUE.A, TRUE.P)} color={f >= match ? VIO : BLUE} op={ease(f, sharp, 8)} />
          <Pg p={([TRUE.A, TRUE.B, TRUE.P] as Pt[]).map((p) => MT(carry(p, t)))} fill={GRN} fo={0.35} stroke={GRN} w={8} op={mv} />
          <Ln p={[A, B]} color={BLUE} w={13} op={ease(f, w(6, 'side', 0), 8)} />
          <Ln p={[P, Cc]} color={BLUE} w={13} op={ease(f, w(6, 'd prime'), 8)} />
          <Lbl p={add(mid(P, Cc), [44, 0])} text="4" color={BLUE} size={56} op={ease(f, w(6, 'four'), 8)} />
          <Ln p={[A, P]} color={GRN} w={13} op={ease(f, ten - 20, 8)} />
          <Lbl p={MT([3.5, 3.9])} text="10" color={GRN} size={56} op={ease(f, ten, 8)} />
          <Ln p={[P, E]} color={GRN} w={13} op={ease(f, five, 8)} />
          <Lbl p={MT([5.65, 7.3])} text="5" color={GRN} size={60} op={ease(f, five, 8)} />
        </Sheet>
      </Stage>
      <Pill y={125} start={6} end={clear} color={VIO}>No x this time</Pill>
      <Row y={235} end={clear} parts={[[T`\text{angle at } D'`, w(1, 'angle')], [T`= 90^\circ`, w(1, 'ninety')]]} />
      <Row y={345} end={clear} parts={[[<Ang key="a" color={AMB} />, two], ['+', two], [<Ang key="b" color={VIO} />, two], [T`+ \;90^\circ = 180^\circ`, two]]} />
      <Row y={445} end={clear} parts={[[<Ang key="a" color={AMB} />, w(2, 'add')], ['+', w(2, 'add')], [<Ang key="b" color={VIO} />, w(2, 'add')], [T`= 90^\circ`, w(2, 'ninety')]]} />
      <Row y={555} end={clear} parts={[[<Ang key="a" color={AMB} />, w(3, 'add')], ['+', w(3, 'add')], [<Ang key="b" color={BLUE} />, w(3, 'add')], [T`= 90^\circ`, w(3, 'ninety')]]} />
      <Row y={665} end={clear} parts={[['\\text{so}', match], [<Ang key="b" color={BLUE} />, match], ['=', match], [<Ang key="a" color={VIO} />, match]]} />

      <Pill y={125} start={clear} color={GRN}>Same angles, same shape</Pill>
      <Row y={250} parts={[[cl(BLUE, 'AB = 8'), w(6, 'eight')], ['\\;\\rightarrow\\;', w(6, 'matches')], [cl(BLUE, "D'C = 4"), w(6, 'four')]]} />
      <Row y={360} parts={[[<span key="h">every side is cut in half</span>, half]]} />
      <Row y={470} parts={[[g("AD' = 10"), ten], ['\\;\\rightarrow\\;', w(7, 'half')], [g("ED' = 5"), five], [<Ok key="ok" />, w(7, 'same')]]} />
      <div style={{ position: 'absolute', left: 900, top: 605, width: 930, boxSizing: 'border-box', background: C.violetSoft, borderRadius: 30, padding: '22px 36px', fontSize: 50, fontWeight: 800, lineHeight: 1.35, ...fadeUp(f, w(8, 'when', 1)) }}>
        <span style={{ color: VIO }}>Use it when:</span> a folded corner lands on a side, and two triangles match
      </div>
    </>
  );
};

const TrapCard: React.FC<{ y: number; start: number; letter: string; value: string; children: React.ReactNode }> = ({ y, start, letter, value, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 900, top: y, width: 960, height: 104, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 26, padding: '0 28px', display: 'flex', alignItems: 'center', gap: 26, fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <span style={{ position: 'relative', color: RED, fontWeight: 900 }}>
        {letter}&nbsp; {value}
        <span style={{ position: 'absolute', left: -6, top: '50%', height: 7, width: `calc(${ease(f, start + 14, 12) * 100}% + 12px)`, background: RED, borderRadius: 4, transform: 'rotate(-14deg)', opacity: ease(f, start + 14, 4) }} />
      </span>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(230, 762, 51);
  const [B, Cc, D, E, P] = [TRUE.B, TRUE.C, TRUE.D, TRUE.E, TRUE.P].map(m);
  const w = (i: number, p: string, n?: number) => wf(scene, i, p, n);
  const all = scene.lines[4].from;
  const last = w(5, 'three');
  const lit = (s: number, i: number) => Math.max(win(f, s, scene.lines[i + 1].from), win(f, all, last));
  const t6 = lit(w(0, 'b d prime'), 0);
  const t4 = lit(w(1, 'd prime'), 1);
  const t3 = lit(w(2, 'e c'), 2);
  const t8 = lit(w(3, 'all'), 3);
  const four = win(f, w(3, 'only'), all);
  const y8 = D[1] - 104;
  const fin = ease(f, last, 8);
  return (
    <>
      <Stage>
        <Sheet q={TRUE} m={m} bottom="8" left="10">
          <Pg p={[E, Cc, P]} fill={C.green} fo={0.3} op={fin} />
          <Ln p={[B, P]} color={RED} w={14} op={t6} />
          <Lbl p={add(mid(B, P), [44, 0])} text="6" color={RED} size={56} op={t6} />
          <Ln p={[P, Cc]} color={RED} w={14} op={Math.max(t4, four)} />
          <Lbl p={add(mid(P, Cc), [44, 0])} text="4" color={RED} size={56} op={Math.max(t4, four)} />
          <Ln p={[E, Cc]} color={RED} w={14} op={t3} />
          <Lbl p={add(mid(E, Cc), [8, -42])} text="3" color={RED} size={56} op={t3} />
          <g opacity={t8}>
            <Ln p={[[D[0], y8], [Cc[0], y8]]} color={RED} w={8} />
            <Ln p={[[D[0], y8 - 16], [D[0], y8 + 16]]} color={RED} w={8} />
            <Ln p={[[Cc[0], y8 - 16], [Cc[0], y8 + 16]]} color={RED} w={8} />
            <Lbl p={[(D[0] + Cc[0]) / 2, y8]} text="8" color={RED} size={56} />
          </g>
          <g opacity={win(f, w(3, 'e', 1), all)}>
            <circle cx={Cc[0]} cy={Cc[1]} r={17} fill="#fff" stroke={RED} strokeWidth={7} />
            <Lbl p={add(Cc, [100, -34])} text="E?" color={RED} />
          </g>
          <RightMark p={Cc} a={E} b={P} op={ease(f, w(5, 'right'), 8)} />
          <Ln p={[D, E]} color={VIO} w={14} op={win(f, w(4, 'one'), last)} />
          <Lbl p={add(mid(E, Cc), [8, -42])} text="3" color={C.green} size={56} op={fin} />
          <Lbl p={add(mid(P, Cc), [44, 0])} text="4" color={C.green} size={56} op={ease(f, w(5, 'four'), 8)} />
          <Lbl p={m([5.65, 7.3])} text="5" color={C.green} size={56} op={ease(f, w(5, 'five', 1), 8)} />
        </Sheet>
      </Stage>
      <TrapCard y={125} start={w(0, 'choice')} letter="D" value="6"><Row2 at={w(0, 'b d prime')}>{M("BD'")}, how far up {M('D')} lands</Row2></TrapCard>
      <TrapCard y={245} start={w(1, 'choice')} letter="B" value="4"><Row2 at={w(1, 'd prime')}>{M("D'C")}, the rest of side {M('BC')}</Row2></TrapCard>
      <TrapCard y={365} start={w(2, 'choice')} letter="A" value="3"><Row2 at={w(2, 'eight')}>{M('EC = 8 - 5')}, stays put</Row2></TrapCard>
      <TrapCard y={485} start={w(3, 'choice')} letter="E" value="8"><span><Row2 at={w(3, 'all')}>all of {M('CD')}</Row2><Row2 at={w(3, 'only')}>, but {M("D'C = 4")}</Row2></span></TrapCard>
      <Pill y={622} start={w(4, 'mark')} color={VIO}>Mark the length you want first</Pill>
      <Row y={735} color={C.green} parts={[['3^2', w(5, 'three')], ['+ \\;4^2', w(5, 'four')], ['= 5^2', w(5, 'five', 1)], [<Ok key="ok" />, w(5, 'right')]]} />
    </>
  );
};
const Row2: React.FC<{ at: number; children: React.ReactNode }> = ({ at: s, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, s, 8)}}>{children}</span>;
};

const VPrompt: React.FC<{ ab?: number; ad?: number; de?: number }> = ({ ab = never, ad = never, de = never }) => (
  <Card>
    Now <Mark on={ab}>{M('AB = 18')}</Mark> and <Mark on={ad}>{M('AD = 30')}</Mark>. Fold along a line from {M('A')} again, so {M('D')} lands on side {M('BC')}. How long is <Mark on={de}>{M('DE')}</Mark>?
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ab = wf(scene, 0, 'eighteen');
  const ad = wf(scene, 0, 'thirty');
  const de = wf(scene, 1, 'd e');
  const c = wf(scene, 1, 'fold');
  const land = wf(scene, 1, 'd lands');
  return (
    <>
      <Stage>
        <Sheet q={VOFF} m={MVO} t={ease(f, land, 45)} crease={ease(f, c, 10)} e={ease(f, c, 10)} dp={ease(f, land + 40, 8)} bottom="18" left="30" bo={ease(f, ab, 8)} lo={ease(f, ad, 8)}>
          <DE q={VOFF} m={MVO} op={ease(f, de, 8)} />
        </Sheet>
      </Stage>
      <VPrompt ab={ab} ad={ad} de={de} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Sheet q={VOFF} m={MVO} bottom="18" left="30"><DE q={VOFF} m={MVO} op={1} /></Sheet>
    </Stage>
    <Card y={120}>{M('AB = 18')} and {M('AD = 30')}. Corner {M('D')} lands on side {M('BC')}. How long is {M('DE')}?</Card>
    <Countdown scene={scene} seconds={5} x={1380} y={605} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MVT;
  const [A, B, Cc, D, E, P] = [VTRUE.A, VTRUE.B, VTRUE.C, VTRUE.D, VTRUE.E, VTRUE.P].map(m);
  const w = (i: number, p: string, n?: number) => wf(scene, i, p, n);
  const bd = w(1, 'twenty four', 1);
  const pc = w(2, 'six');
  const tri = w(3, 'triangles');
  const ten = w(4, 'ten');
  const eight = w(5, 'eight', 0);
  const Y = [115, 203, 291, 379, 467, 555, 643, 745];
  return (
    <>
      <Stage>
        <Sheet q={VTRUE} m={m} bottom="18" left="30">
          <Pg p={[A, B, P]} fill={GRN} fo={0.22} op={ease(f, tri, 10)} />
          <Pg p={[P, Cc, E]} fill={GRN} fo={0.22} op={ease(f, tri + 8, 10)} />
          <RightMark p={B} a={A} b={P} />
          <RightMark p={Cc} a={P} b={E} op={ease(f, tri, 10)} />
          <Ln p={[A, P]} color={GRN} w={12} op={ease(f, w(0, 'a d prime'), 8)} />
          <Lbl p={m([7.6, 14.2])} text="30" color={GRN} size={54} op={ease(f, w(0, 'thirty', 0), 8)} />
          <Ln p={[B, P]} color={AMB} w={12} op={ease(f, bd, 8)} />
          <Lbl p={add(mid(B, P), [52, 0])} text="24" color={AMB} size={54} op={ease(f, bd, 8)} />
          <Ln p={[P, Cc]} color={AMB} w={12} op={ease(f, pc, 8)} />
          <Lbl p={add(mid(P, Cc), [40, -4])} text="6" color={AMB} size={54} op={ease(f, pc, 8)} />
          <Ln p={[D, E, P]} color={VIO} w={12} op={ease(f, ten, 8)} />
          <Lbl p={add(mid(D, E), [-6, -44])} text="10" color={VIO} size={56} op={ease(f, ten, 8)} />
          <Ln p={[E, Cc]} color={BLUE} w={12} op={ease(f, eight, 8)} />
          <Lbl p={add(mid(E, Cc), [8, -44])} text="8" color={BLUE} size={56} op={ease(f, eight, 8)} />
        </Sheet>
      </Stage>
      <Row y={Y[0]} parts={[[g("AD' = 30"), w(0, 'thirty', 0)]]} />
      <Row x={1290} y={Y[0]} parts={[[<span key="s" style={{ color: C.muted }}>now drawn to scale</span>, 4]]} end={scene.lines[1].from} />
      <Row y={Y[1]} parts={[[T`${o("BD'")}^2 = 30^2`, w(0, 'thirty', 1)], [T`- \;18^2`, w(0, 'eighteen')], ['= 900', w(0, 'nine')], ['- \\;324', w(0, 'three')]]} />
      <Row y={Y[2]} parts={[['= 576', w(1, 'five')], ['= 24^2', w(1, 'twenty four', 0)]]} />
      <Row y={Y[3]} parts={[[o("BD' = 24"), bd]]} />
      <Row y={Y[4]} parts={[[`${o("D'C")} = 30`, w(2, 'thirty')], ['- \\;24', w(2, 'twenty four')], [o('= 6'), pc]]} />
      <Row y={Y[5]} parts={[['18', w(3, 'eighteen')], ['\\rightarrow 6', w(3, 'six')], [<span key="d" style={{ color: VIO, marginLeft: 30 }}>every side ÷ 3</span>, w(3, 'every')]]} />
      <Row y={Y[6]} parts={[[T`${v('DE')} = 30 \div 3`, w(3, 'take')], [<Tex key="t" tex="= 10" size={76} color={C.green} />, ten]]} />
      <Row y={Y[7]} parts={[[`${cl(BLUE, 'EC')} = 18`, w(5, 'eighteen')], ['- \\;10', w(5, 'ten', 0)], [cl(BLUE, '= 8'), eight], [<span key="t" style={{ color: C.green, marginLeft: 40 }}>6-8-10</span>, w(5, 'six')], [<Ok key="ok" />, w(5, 'right')]]} />
      <Chime start={lineEnd(scene, 4)} />
      <Confetti x={1450} y={600} start={ten} seed={7} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, D, E, P] = [TRUE.A, TRUE.B, TRUE.C, TRUE.D, TRUE.E, TRUE.P].map(MT);
  const mark = ease(f, wf(scene, 1, 'mark'), 10);
  const right = ease(f, wf(scene, 1, 'right'), 10);
  return (
    <>
      <Stage>
        <Sheet q={TRUE} m={MT} t={ease(f, wf(scene, 0, 'fold'), 55)} dp={ease(f, wf(scene, 0, 'fold') + 45, 8)}>
          <Pg p={[A, B, P]} fill={GRN} fo={0.2} op={right} />
          <Pg p={[P, Cc, E]} fill={GRN} fo={0.2} op={right} />
          <Ln p={[A, D]} color={GRN} w={13} op={mark} />
          <Ln p={[A, P]} color={GRN} w={13} op={mark} />
          <Ln p={[D, E]} color={VIO} w={13} op={mark} />
          <Ln p={[E, P]} color={VIO} w={13} op={mark} />
          <Tick a={A} b={D} color={GRN} op={mark} />
          <Tick a={A} b={P} color={GRN} op={mark} />
          <RightMark p={B} a={A} b={P} op={right} />
          <RightMark p={Cc} a={P} b={E} op={right} />
          <RightMark p={P} a={A} b={E} s={32} op={right} />
        </Sheet>
      </Stage>
      <Pill y={170} start={wf(scene, 0, 'mirror')} color={VIO}>A fold is a mirror</Pill>
      <Row y={290} parts={[[<span key="l">same lengths,</span>, wf(scene, 0, 'every length')], [<span key="a">same angles</span>, wf(scene, 0, 'every angle')]]} />
      <Row y={430} parts={[[<span key="1"><b style={{ color: GRN }}>1.</b> Mark the lengths that match</span>, wf(scene, 1, 'mark')]]} />
      <Row y={540} parts={[[<span key="2"><b style={{ color: GRN }}>2.</b> Look for right triangles</span>, wf(scene, 1, 'look')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Try the fold yourself!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Off-scale sheet, folded: 8 and 10 only, nothing that solves it.
export const Thumb: React.FC = () => {
  const m = view(110, 575, 56);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={["Where's", 'the', <span key="r" style={{ color: RED }}>Fold?</span>]}>
      <svg viewBox="0 0 640 660" style={{ width: '100%', height: '100%' }}>
        <Sheet q={OFF} m={m} glow={1} bottom="8" left="10">
          <DE q={OFF} m={m} op={1} />
        </Sheet>
      </svg>
    </ThumbFrame>
  );
};
