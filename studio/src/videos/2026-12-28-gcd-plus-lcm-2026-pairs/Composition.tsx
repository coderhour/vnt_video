import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-gcd-plus-lcm-2026-pairs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const NEG = -999; // "already there" (static redraws of a table in the next scene)
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
/** Hyphenated words ("forty-nine") count as two tokens on the same frame. */
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([t, f]) => t.split('-').filter(Boolean).map((p) => [p, f] as [string, number]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const w = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order, starting behind the phrase `after`. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((x) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== x) k++;
    if (k >= ws.length) throw new Error(`word "${x}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** Text that is invisible (but keeps its width) until `at`. */
const Late: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 6) }}>{children}</span>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A table cell / small text: fades in at `start`, optional strike at `strike`, colour change at `colorAt`, dim at `dim`. */
const Cell: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; color2?: string; colorAt?: number; size?: number; strike?: number; dim?: number; dashed?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color = C.ink, color2, colorAt = INF, size = 52, strike, dim = INF, dashed = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 8);
  const sp = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, lineHeight: 1.2, color: f >= colorAt && color2 ? color2 : color,
      opacity: p * (1 - 0.6 * ease(f, dim, 10)) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - p) * 12}px)` }}>
      <span style={{ position: 'relative', display: 'inline-block', borderBottom: dashed ? `4px dashed ${color}` : undefined }}>
        {children}
        {strike !== undefined && f >= strike && <span style={{ position: 'absolute', left: -6, top: '54%', height: 8, width: `calc(${sp * 100}% + 12px)`, borderRadius: 4, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />}
      </span>
    </div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Round count marker. */
const Dot: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 76, height: 76, borderRadius: '50%', background: color, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>{children}</div>;
};

// ---------- the whiteboard clue ----------
type BT = { gcd: number; plus: number; lcm: number; eq: number; n: number; cards: number; wig: number; lab: number };
const BT0: BT = { gcd: NEG, plus: NEG, lcm: NEG, eq: NEG, n: NEG, cards: NEG, wig: INF, lab: NEG };
const Board: React.FC<{ x: number; y: number; scale?: number; n: number; t?: BT; labels?: boolean; start?: number }> = ({ x, y, scale = 1, n, t = BT0, labels = false, start = 0 }) => {
  const f = useCurrentFrame();
  const wig = f >= t.wig && f < t.wig + 90 ? Math.sin((f - t.wig) / 3.2) * 5 * (1 - ease(f, t.wig + 60, 30)) : 0;
  const part = (s: number, children: React.ReactNode, color: string) => (
    <span style={{ color, opacity: ease(f, s, 8), display: 'inline-block', transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>{children}</span>
  );
  const card = (i: number) => (
    <div style={{ width: 190, height: 210, boxSizing: 'border-box', borderRadius: 24, background: 'rgba(123,97,255,0.14)', border: `7px solid ${VIO}`, color: VIO, fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${i ? -wig : wig}deg)`, position: 'relative' }}>
      ?
      {labels && <span style={{ position: 'absolute', top: 208, lineHeight: 1, fontSize: 70, fontStyle: 'italic', opacity: ease(f, t.lab, 10) }}>{i ? 'n' : 'm'}</span>}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1100, height: 520, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', inset: 0, background: '#fff', border: '10px solid #cfd4e2', borderRadius: 34, boxShadow: '0 10px 40px rgba(30,40,80,0.12)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 48, display: 'flex', justifyContent: 'center', gap: 30, fontSize: 108, fontWeight: 900, transform: 'rotate(-1deg)', whiteSpace: 'nowrap' }}>
        {part(t.gcd, 'GCD', GRN)}{part(t.plus, '+', C.ink)}{part(t.lcm, 'LCM', BLU)}{part(t.eq, '=', C.ink)}{part(t.n, String(n), C.ink)}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: labels ? 186 : 240, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 80, opacity: ease(f, t.cards, 10), transform: `translateY(${(1 - ease(f, t.cards, 12)) * 20}px)` }}>
        {card(0)}
        {card(1)}
      </div>
    </div>
  );
};

// ---------- question card and the choice row ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many pairs of positive integers (<V>m</V>, <V>n</V>) with <span style={{ whiteSpace: 'nowrap' }}>{mk(m1, <><V>m</V> ≤ <V>n</V></>)}</span> satisfy {mk(m2, <>GCD(<V>m</V>, <V>n</V>) + LCM(<V>m</V>, <V>n</V>)</>)} = {mk(m3, '2026')}?
    </div>
  );
};
const CH = ['4', '6', '7', '8', '14'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; reds?: Record<number, number>; start?: number }> = ({ x, y, size, pulses = [], reds = {}, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const red = reds[i] !== undefined && f >= reds[i];
        return (
          <div key={i} style={{ background: red ? RED : C.card, color: red ? '#fff' : C.ink, border: `4px solid ${red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})`, display: 'flex', gap: 12, alignItems: 'baseline' }}>
            <span style={{ fontSize: 48, color: red ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro + question (the card slides in right behind the hook, on screen by frame 240) ----------
const ZOOM = 206; // intro frame: just after "Guess now!"
const SOON = 1e8; // a highlight that is still to come (keeps the text layout)
const Opening: React.FC<{ f0: number; t: BT; marks?: [number, number, number]; pulses?: number[] }> = ({ f0, t, marks = [SOON, SOON, SOON], pulses }) => {
  const k = ease(useCurrentFrame() + f0, ZOOM, 24);
  return (
    <>
      <Board x={410 + (1385 - 410) * k} y={230 + (170 - 230) * k} scale={1 - 0.55 * k} n={2026} t={t} start={-f0} />
      <Win from={ZOOM + 12 - f0}>
        <QCard y={160} w={1290} sz={52} start={NEG} m1={marks[0]} m2={marks[1]} m3={marks[2]} />
        <ChoiceRow x={60} y={480} size={60} pulses={pulses} start={NEG} />
      </Win>
    </>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const bt: BT = { gcd: w(scene, 0, 'gcd'), plus: w(scene, 0, 'plus'), lcm: w(scene, 0, 'lcm'), eq: w(scene, 0, 'equals'), n: w(scene, 0, 'two thousand'), cards: w(scene, 0, 'one pair'), wig: w(scene, 0, 'lots'), lab: NEG };
  return <Opening f0={0} t={bt} />;
};
const Question: SceneComponent = ({ scene }) => (
  <Opening f0={248} t={BT0} marks={[w(scene, 1, 'with'), w(scene, 2, 'greatest'), w(scene, 2, 'two thousand')]}
    pulses={[w(scene, 3, 'four'), w(scene, 3, 'six'), w(scene, 3, 'seven'), w(scene, 3, 'eight'), w(scene, 3, 'fourteen')]} />
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = (p: string, sk = 0) => w(scene, 1, p, sk);
  const card = (n: string, x: number, s: number) => (
    <div style={{ position: 'absolute', left: x, top: 670, width: 110, height: 120, boxSizing: 'border-box', borderRadius: 20, background: NEU, border: '6px solid #cfd4e2', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>{n}</div>
  );
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={60} y={335} size={52} />
      <Chip x={60} y={440} start={w(scene, 0, 'gcd')} color={GRN} soft>GCD = biggest number dividing both</Chip>
      <Chip x={60} y={540} start={w(scene, 0, 'lcm')} color={BLU} soft>LCM = first number on both times tables</Chip>
      {card('6', 60, l2('six'))}
      {card('9', 190, l2('nine'))}
      <Cell x={350} y={697} start={l2('gcd three', 1)} color={GRN} size={56}>GCD 3</Cell>
      <Cell x={650} y={697} start={l2('lcm eighteen', 1)} color={BLU} size={56}>LCM 18</Cell>
      <EqSplit x={1000} y={686} size={68} parts={[[T`3 + 18 =`, l2("that's")], [T`21`, l2('twenty one')]]} />
      <Cell x={1450} y={697} start={l2('far')} color={MET} size={56}>too small</Cell>
      <Chip x={1180} y={340} start={w(scene, 2, 'm at')} color={VIO} soft size={52}>m ≤ n</Chip>
      <Chip x={1180} y={440} start={w(scene, 2, 'each')} color={VIO} soft size={52}>each pair counts once</Chip>
      <Chip x={1180} y={540} start={w(scene, 2, 'equal')} color={OK} soft size={52}>equal is OK</Chip>
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow x={60} y={420} size={52} />
    <Board x={60} y={560} scale={0.5} n={2026} t={{ ...BT0, cards: NEG }} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: setup ----------
const Setup: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(scene, i, p, sk, off, nth);
  return (
    <>
      <Chip x={100} y={150} start={L(0, 'gcd')} color={GRN} soft size={52}>g = GCD</Chip>
      <EqSplit x={100} y={255} parts={[[T`${vc('m')} =`, L(0, 'm is')], [gc('g'), L(0, 'is g', 1)], [T`{}\cdot ${vc('x')}`, L(0, 'times x', 1)]]} />
      <EqSplit x={100} y={345} parts={[[T`${vc('n')} =`, L(0, 'n is')], [gc('g'), L(0, 'is g', 1, 0, 1)], [T`{}\cdot ${vc('y')}`, L(0, 'times y', 1)]]} />
      <Chip x={100} y={460} start={L(1, 'shared')} color={VIO} soft size={52}>x and y share no factor bigger than 1</Chip>
      <EqSplit x={100} y={575} parts={[[T`\mathrm{LCM} =`, L(2, 'lcm')], [gc('g'), L(2, 'is g', 1)], [T`{}\cdot ${vc('x')}`, L(2, 'times x', 1)], [T`{}\cdot ${vc('y')}`, L(2, 'times y', 1)]]} />
      <EqSplit x={100} y={680} end={L(3, 'pull') + 1}
        parts={[[gc('g'), L(2, 'so g', 1)], [T`\;+\; ${gc('g')}`, L(2, 'plus g', 1)], [T`{}\cdot ${vc('xy')}`, L(2, 'x y equals')], [T`\;=`, L(2, 'equals')], [T`2026`, L(2, 'two thousand')]]} />
      <EqSplit x={100} y={680}
        parts={[[gc('g'), L(3, 'the g', 1)], [ac('(1 +') + vc('xy') + ac(')'), L(3, 'bracket')], [T`\;=`, L(3, 'is two')], [T`2026`, L(3, 'two thousand')]]} />
      <Chip x={1140} y={255} start={L(4, 'go')} color={GRN} soft size={52}>g goes into <Late at={L(4, 'into two', 1)}>2026</Late></Chip>
      <EqSplit x={1140} y={355} parts={[[T`2026 =`, L(4, 'which')], [T`2 \times 1013`, L(4, 'two times')]]} />
      <Chip x={1140} y={460} start={L(5, 'one thousand')} color={OK} soft size={52}>1013 is prime</Chip>
      <Chip x={1140} y={565} start={L(5, 'no prime')} color={VIO} soft size={48}>no prime up to 31 divides it</Chip>
    </>
  );
};

// ---------- the g-ladder (sol1) ----------
const GX = 60, XX = 235, FA = 400, FB = 650, PA = 930, PB = 1180, CX = 1625;
const HEAD = 116;
const R1 = (k: number) => 190 + k * 57;
const R2L = (k: number) => 440 + k * 60;
const RY3 = 640, RY4 = 745;
const Mix: React.FC<{ a: string | number; b: string | number; ca: string; cb: string; at: number }> = ({ a, b, ca, cb, at: s }) => {
  const f = useCurrentFrame();
  return <><span style={{ color: f >= s ? ca : 'inherit' }}>{a}</span>·<span style={{ color: f >= s ? cb : 'inherit' }}>{b}</span></>;
};
/** The g-ladder for 2026. `scene` = the sol1-table scene (cues from its words); null = everything already there (static redraw). */
const Ladder: React.FC<{ scene: Scene | null }> = ({ scene }) => {
  const q = (i: number, p: string, sk = 0, off = 0, nth = 0) => (scene ? w(scene, i, p, sk, off, nth) : NEG);
  const fs = 48;
  const hd = q(0, 'so');
  const rowOn = [q(1, 'if'), q(6, 'if'), q(10, 'if'), q(11, 'if')];
  const gy = [R1(0), R2L(0), RY3, RY4];
  const gs = [q(0, 'is one', 1), q(0, 'one two', 1), q(0, 'two one', 1), q(0, 'or two', 1)];
  const gv = [1, 2, 1013, 2026];
  const OKc = OK;
  const sep = (y: number) => <div style={{ position: 'absolute', left: 60, top: y, width: 1330, height: 3, background: '#dfe3ee', opacity: ease(useCurrentFrame(), hd, 10) }} />;
  const strikeAt = (i: number, p: string, nth = 0) => (scene ? q(i, p, 0, 0, nth) : NEG);
  return (
    <>
      <Cell x={GX} y={HEAD} start={hd} color={MET} size={48}>g</Cell>
      <Cell x={XX} y={HEAD} start={hd} color={MET} size={48}>xy</Cell>
      <Cell x={FA} y={HEAD} start={hd} color={MET} size={48}>factor pairs</Cell>
      <Cell x={PA} y={HEAD} start={hd} color={MET} size={48}>(m, n)</Cell>
      {sep(R1(0) - 8)}{sep(R2L(0) - 8)}{sep(RY3 - 8)}{sep(RY4 - 8)}
      {gv.map((g, i) => (
        <Cell key={g} x={GX} y={gy[i]} start={gs[i]} color={MET} color2={GRN} colorAt={rowOn[i]} size={56}>{g}</Cell>
      ))}
      {/* g = 1: 2025 */}
      <Cell x={XX} y={R1(0)} start={q(1, 'is two', 1)} size={56}>2025</Cell>
      <Cell x={FA} y={R1(0)} start={q(2, 'one by')} color={OKc} size={fs}>1·2025{scene && <Late at={q(2, 'works')}> ✓</Late>}{!scene && ' ✓'}</Cell>
      <Cell x={FA} y={R1(1)} start={q(3, 'three by')} strike={strikeAt(3, 'shares')} color2={RED} colorAt={strikeAt(3, 'shares')} size={fs}>3·675</Cell>
      <Cell x={FA} y={R1(2)} start={q(3, 'five by')} strike={strikeAt(3, 'shares', 1)} color2={RED} colorAt={strikeAt(3, 'shares', 1)} size={fs}>5·405</Cell>
      <Cell x={FA} y={R1(3)} start={q(4, 'nine by')} strike={strikeAt(4, 'all')} color2={RED} colorAt={strikeAt(4, 'all')} size={fs}>9·225</Cell>
      <Cell x={FB} y={R1(0)} start={q(4, 'fifteen by')} strike={strikeAt(4, 'all')} color2={RED} colorAt={strikeAt(4, 'all')} size={fs}>15·135</Cell>
      <Cell x={FB} y={R1(1)} start={q(2, 'twenty five by')} color={OKc} size={fs}>
        <Mix a={25} b={81} ca={AMB} cb={VIO} at={q(2, 'only')} />{scene && <Late at={q(2, 'only')}> ✓</Late>}{!scene && ' ✓'}
      </Cell>
      <Cell x={FB} y={R1(2)} start={q(4, 'twenty seven by')} strike={strikeAt(4, 'all')} color2={RED} colorAt={strikeAt(4, 'all')} size={fs}>27·75</Cell>
      <Cell x={FB} y={R1(3)} start={q(4, 'forty five by')} strike={strikeAt(4, 'all')} color2={RED} colorAt={strikeAt(4, 'all')} size={fs}>45·45</Cell>
      {scene && <Cell x={PA} y={R1(1)} start={q(3, 'a three', 1)} end={q(3, 'five by')} color={RED} size={48}>share 3</Cell>}
      {scene && <Cell x={PA} y={R1(2)} start={q(3, 'a five', 1)} end={q(4, 'nine by')} color={RED} size={48}>share 5</Cell>}
      {scene && <Cell x={PA} y={R1(1)} start={q(4, 'all')} end={q(5, 'gives')} color={RED} size={48}>all share 3</Cell>}
      <Cell x={PA} y={R1(0)} start={q(5, 'gives')} color={OKc} size={fs}>(1, 2025)</Cell>
      <Cell x={PB} y={R1(0)} start={q(5, 'gives')} color={OKc} size={fs}>(25, 81)</Cell>
      <Chip x={CX} y={R1(0) - 4} start={q(5, 'two pairs', 1)} color={GRN} soft size={48}>2 pairs</Chip>
      {/* g = 2: 1012 */}
      <Cell x={XX} y={R2L(0)} start={q(6, 'is one', 1)} size={56}>1012</Cell>
      <Cell x={FA} y={R2L(0)} start={q(6, "that's one", 1)} color2={OKc} colorAt={q(9, 'double')} size={fs}>1·1012</Cell>
      <Cell x={FA} y={R2L(1)} start={q(6, 'two by')} strike={strikeAt(8, 'share')} color2={RED} colorAt={strikeAt(8, 'share')} size={fs}>2·506</Cell>
      <Cell x={FA} y={R2L(2)} start={q(6, 'four by')} color2={OKc} colorAt={q(9, 'double')} size={fs}>4·253</Cell>
      <Cell x={FB} y={R2L(0)} start={q(7, 'eleven by')} color2={OKc} colorAt={q(9, 'double')} size={fs}>11·92</Cell>
      <Cell x={FB} y={R2L(1)} start={q(7, 'twenty two by')} strike={strikeAt(8, 'so do')} color2={RED} colorAt={strikeAt(8, 'so do')} size={fs}>22·46</Cell>
      <Cell x={FB} y={R2L(2)} start={q(7, 'twenty three by')} color2={OKc} colorAt={q(9, 'double')} size={fs}>23·44</Cell>
      {scene && <Cell x={PA} y={R2L(2)} start={q(8, 'a two', 1)} end={q(9, 'double')} color={RED} size={48}>share 2</Cell>}
      {scene && <Chip x={1390} y={R2L(0) + 24} start={q(9, 'double')} end={q(10, 'if')} color={VIO} soft size={48}>×2 each</Chip>}
      <Cell x={PA} y={R2L(0)} start={q(9, 'two and')} color={OKc} size={fs}>(2, 2024)</Cell>
      <Cell x={PB} y={R2L(0)} start={q(9, 'eight and')} color={OKc} size={fs}>(8, 506)</Cell>
      <Cell x={PA} y={R2L(1)} start={q(9, 'twenty two and')} color={OKc} size={fs}>(22, 184)</Cell>
      <Cell x={PB} y={R2L(1)} start={q(9, 'forty six and')} color={OKc} size={fs}>(46, 88)</Cell>
      {/* g = 1013 */}
      <Cell x={XX} y={RY3} start={q(10, 'y is one', 2)} size={56}>1</Cell>
      <Cell x={FA} y={RY3} start={q(10, 'y is one', 2)} color={OKc} size={fs}>1·1</Cell>
      <Cell x={PA} y={RY3} start={q(10, 'are one', 1)} color={OKc} size={fs}>(1013, 1013)</Cell>
      <Chip x={1245} y={RY3 - 4} start={q(10, 'allowed')} color={OKc} soft size={48}>equal is OK</Chip>
      {/* g = 2026 */}
      <Cell x={XX} y={RY4} start={q(11, 'is zero', 1)} strike={strikeAt(11, "that's")} color={MET} size={56}>0</Cell>
      <Cell x={FA} y={RY4 + 4} start={q(11, "that's")} color={RED} size={48}>xy can't be 0</Cell>
    </>
  );
};

const Table: SceneComponent = ({ scene }) => <Ladder scene={scene} />;

// ---------- sol1-answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  const cs = [w(scene, 0, 'two'), w(scene, 0, 'four'), w(scene, 0, 'one')];
  const seven = at(scene, 1, 0.05);
  return (
    <>
      <Ladder scene={null} />
      <Chip x={CX} y={R2L(0) - 4} start={cs[1]} color={GRN} soft size={48}>4 pairs</Chip>
      <Chip x={CX} y={RY3 - 4} start={cs[2]} color={GRN} soft size={48}>1 pair</Chip>
      <EqSplit x={960} y={RY4 - 12} size={64} parts={[[T`2`, cs[0]], [T`\;+\; 4`, cs[1]], [T`\;+\; 1`, cs[2]]]} />
      <Cell x={1340} y={RY4 - 6} start={w(scene, 0, 'is')} end={seven} color={C.ink} size={64}>= ?</Cell>
      <Label x={1330} y={RY4 - 40} start={seven} center={false} size={110} color={OK} weight={900}>= 7</Label>
      <Chip x={1590} y={RY4 - 14} start={w(scene, 2, 'choice')} color={OK} size={56}>C  7 ✓</Chip>
      <Confetti x={1700} y={RY4 - 200} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: prime blocks ----------
const R2 = (k: number) => 318 + k * 82;
type TileSpec = { c: string };
const TILE: Record<string, TileSpec> = { '81': { c: VIO }, '25': { c: AMB }, '4': { c: GRN }, '11': { c: BLU }, '23': { c: '#e0559a' }, '2': { c: GRN }, '3': { c: VIO }, '5': { c: AMB } };
const Tile: React.FC<{ k: string; x: number; y: number; start: number; end?: number; ring?: number; ghost?: boolean; red?: boolean; label?: string }> = ({ k, x, y, start, end = INF, ring = INF, ghost = false, red = false, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = red ? RED : TILE[k].c;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 92, height: 76, boxSizing: 'border-box', borderRadius: 16, background: ghost ? '#fff' : col, border: ghost ? `5px dashed ${col}` : f >= ring ? `6px solid ${C.ink}` : 'none', color: ghost ? col : '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: ghost ? 'none' : '0 4px 10px rgba(30,40,80,0.18)' }}>
      {label ?? k}
    </div>
  );
};

const DEALS: [string, string][] = [['1', '4·11·23'], ['4', '11·23'], ['11', '4·23'], ['23', '4·11']];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(scene, i, p, sk, off, nth);
  const gAt = [L(1, 'gcd one', 1), L(1, 'gcd two', 1), L(2, 'gcd one', 1), L(2, 'gcd two', 1)];
  const lAt = [L(1, 'two thousand'), L(1, 'two thousand', 0, 0, 1), L(2, 'leaves one', 1), L(2, 'leaves zero', 1)];
  const gv = [1, 2, 1013, 2026], lv = [2025, 2024, 1013, 0];
  const out = L(2, 'out');
  const v = [L(3, 'two thousand'), L(3, 'one thousand'), L(3, 'and one', 1)];
  const bX = 880;
  const t81 = L(4, 'eighty one'), t25 = L(4, 'twenty five'), t4 = L(4, 'four'), t11 = L(4, 'eleven'), t23 = L(4, 'twenty three');
  const l5 = at(scene, 5), l6 = at(scene, 6), l7 = at(scene, 7);
  const smX = 1300, bigX = 1590, cardY = 330;
  const slide = L(5, 'goes', 0, 4);
  const sp = ease(f, slide, 22);
  const fromX = bX, fromY = R2(1) - 8;
  const toX = bigX + 40, toY = cardY + 90;
  const cards = (
    <>
      <Label x={smX + 130} y={cardY - 66} start={L(5, 'one number')} size={52} color={VIO}><V>x</V></Label>
      <Label x={bigX + 130} y={cardY - 66} start={L(5, 'one number')} size={52} color={VIO}><V>y</V></Label>
      {[smX, bigX].map((cx, i) => (
        <div key={i} style={{ position: 'absolute', left: cx, top: cardY, width: 260, height: 210, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${VIO}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      ))}
    </>
  );
  const sq6 = sq(scene, 6, 'three two each eight');
  return (
    <>
      <Chip x={100} y={150} start={L(0, 'gcd')} color={GRN} soft size={52}>GCD goes into {f >= L(0, 'total') ? <span style={{ color: C.ink }}>2026</span> : <span style={{ color: BLU }}>LCM</span>}</Chip>
      <EqSplit x={720} y={154} size={56} parts={[[T`\mathrm{LCM} =`, L(1, 'leaves')], [T`2026`, L(1, 'leaves')], [T`\;-\; \mathrm{GCD}`, L(1, 'leaves')]]} />
      <Cell x={100} y={247} start={L(1, 'lcm')} color={GRN} size={48}>GCD</Cell>
      <Cell x={280} y={247} start={L(1, 'lcm')} color={BLU} size={48}>LCM</Cell>
      {gv.map((g, k) => (
        <div key={k}>
          <Cell x={100} y={R2(k)} start={gAt[k]} color={GRN} strike={k === 3 ? out : undefined}>{g}</Cell>
          <Cell x={280} y={R2(k)} start={lAt[k]} color={BLU} strike={k === 3 ? out : undefined}>{lv[k]}</Cell>
        </div>
      ))}
      {/* L3: LCM / GCD, L4: prime blocks */}
      <Cell x={560} y={247} start={L(3, 'divide')} color={MET} size={48}>LCM ÷ GCD</Cell>
      {[2025, 1012, 1].map((n, k) => <Cell key={k} x={560} y={R2(k)} start={v[k]}>{n}</Cell>)}
      <Tile k="81" x={bX} y={R2(0) - 8} start={t81} ring={l7 + 20} />
      <Tile k="25" x={bX + 110} y={R2(0) - 8} start={t25} ring={l7 + 20} />
      <Tile k="4" x={bX} y={R2(1) - 8} start={t4} />
      <Tile k="11" x={bX + 110} y={R2(1) - 8} start={t11} />
      <Tile k="23" x={bX + 220} y={R2(1) - 8} start={t23} />
      {/* L5: a block goes whole to one card */}
      <Win from={L(5, 'each')} to={l6}>{cards}</Win>
      <Tile k="4" x={fromX + (toX - fromX) * sp} y={fromY + (toY - fromY) * sp} start={slide} end={L(5, 'both') + 7} />
      <Tile k="2" x={smX + 84} y={cardY + 90} start={L(5, 'both')} end={l6} ghost red label="2" />
      <Tile k="2" x={bigX + 84} y={cardY + 90} start={L(5, 'got a')} end={l6} ghost red label="2" />
      <Label x={1580} y={cardY + 238} start={L(5, 'would')} end={l6} size={48} color={RED}>GCD would be bigger ✗</Label>
      {/* L6: all 8 deals of 4, 11, 23, mirrors joined */}
      <Win from={sq6[0]} to={l7}>
        <Label x={960} y={478} start={sq6[0]} center={false} size={48} color={MET}><V>x</V> | <V>y</V></Label>
        {DEALS.map(([a, b], k) => (
          <div key={k}>
            <Cell x={960} y={535 + k * 56} start={sq6[1]} size={48}>{a} | {b}</Cell>
            <Cell x={1250} y={535 + k * 56} start={L(6, 'swapping')} color={VIO} size={48}>↔</Cell>
            <Cell x={1340} y={535 + k * 56} start={L(6, 'swapping')} size={48}>{b} | {a}</Cell>
          </div>
        ))}
        <EqSplit x={960} y={765} size={60} parts={[[T`2`, sq6[0]], [T`{}\times 2`, sq6[1]], [T`{}\times 2`, sq6[2]], [T`= 8`, sq6[3]]]} />
        <EqSplit x={1490} y={765} size={60} parts={[[T`8 \div 2`, L(6, 'halve')], [T`= 4`, L(6, 'four')]]} lastColor={OK} />
      </Win>
      {/* L7 */}
      <Win from={L(7, 'two blocks')}>
        <EqSplit x={960} y={480} size={64} parts={[[T`2 \times 2 = 4`, L(7, 'four')]]} />
        <EqSplit x={960} y={562} size={64} parts={[[T`4 \div 2 =`, L(7, 'half')], [T`2`, L(7, 'is two', 1)]]} />
        <Cell x={960} y={652} start={L(7, 'no blocks')} color={C.ink} size={52}><V>x</V> = 1, <V>y</V> = 1: 1 pair</Cell>
        <EqSplit x={960} y={734} size={72} parts={[[T`2 + 4 + 1`, L(7, 'seven')], [T`= 7`, L(7, 'seven')]]} lastColor={OK} />
      </Win>
      <Chip x={100} y={700} start={L(8, 'when', 0, 0, 1)} color={VIO} size={52}>Long factor list? Use blocks</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(scene, i, p, sk, off, nth);
  const l2 = at(scene, 2), l4 = at(scene, 4);
  const reds = { 1: L(0, 'choice'), 3: L(2, 'choice'), 0: L(4, 'choice'), 4: L(6, 'choice') };
  const pr = (a: number | string, b: number | string, x: number, y: number, s: number, color = C.ink, ex: Partial<{ strike: number; dashed: boolean; end: number }> = {}) => (
    <Cell x={x} y={y} start={s} color={color} size={56} {...ex}>({a}, {b})</Cell>
  );
  const six: [number, number][] = [[1, 2025], [2, 2024], [8, 506], [22, 184], [25, 81], [46, 88]];
  const allow = L(1, 'allows');
  return (
    <>
      <ChoiceRow x={60} y={135} size={52} reds={reds} />
      {/* B */}
      <Win from={L(0, 'six')} to={l2 + 60}>
        {six.map(([a, b], i) => pr(a, b, 100 + (i % 3) * 330, 290 + Math.floor(i / 3) * 75, L(0, 'left')))}
        {pr(1013, 1013, 100, 450, L(0, 'two equal'), RED, { dashed: true, end: allow })}
        {pr(1013, 1013, 100, 450, allow, OK)}
        <Chip x={560} y={450} start={allow} color={OK} soft size={52}>equal is OK</Chip>
        <Cell x={100} y={565} start={L(0, 'two equal')} color={RED} size={64}>7 − 1 = 6</Cell>
        <Cell x={560} y={570} start={L(0, 'two equal')} color={RED} size={56} strike={L(1, 'counts')}>leave out equal pairs</Cell>
      </Win>
      {/* D */}
      <Win from={L(2, 'counted')} to={l4 + 60}>
        {pr(45, 45, 100, 290, L(2, 'forty five'), AMB, { dashed: true, strike: L(3, 'only') })}
        <EqSplit x={100} y={390} size={64} parts={[[T`45 \times 45 =`, L(2, 'multiply')], [T`2025`, L(2, 'two thousand')]]} />
        <Cell x={100} y={495} start={L(2, 'counted')} color={RED} size={64}>7 + 1 = 8</Cell>
        <Cell x={100} y={590} start={L(3, 'is forty')} color={GRN} size={56}>GCD 45</Cell>
        <Cell x={430} y={590} start={L(3, 'their lcm', 1)} color={BLU} size={56}>LCM 45</Cell>
        <EqSplit x={100} y={685} size={64} parts={[[T`45 + 45 =`, L(3, 'adds')], [T`90`, L(3, 'ninety')]]} />
        <Chip x={620} y={690} start={L(3, 'only')} color={RED} size={52}>not 2026</Chip>
      </Win>
      {/* A */}
      <Win from={L(4, 'counted')} to={INF}>
        {[1, 2, 1013, 2026].map((g, i) => (
          <div key={g}>
            <Cell x={100 + i * 250} y={290} start={L(4, 'factor') + i * 8} color={GRN} size={56}>{g}</Cell>
            <Cell x={100 + i * 250} y={360} start={L(4, 'pair') + i * 8} color={RED} size={48} strike={g === 1013 ? undefined : L(5, 'but')}>1 pair</Cell>
          </div>
        ))}
        <Cell x={100} y={450} start={L(4, 'factor') + 40} color={RED} size={56}>1 + 1 + 1 + 1 = 4</Cell>
        <Cell x={100} y={555} start={L(5, 'two', 1)} color={GRN} size={56}>g = 2</Cell>
        {pr(2, 2024, 330, 555, L(5, 'four'), OK)}
        {pr(8, 506, 660, 555, L(5, 'four'), OK)}
        {pr(22, 184, 990, 555, L(5, 'four'), OK)}
        {pr(46, 88, 1320, 555, L(5, 'four'), OK)}
      </Win>
      {/* E */}
      <Win from={L(6, 'doubled')}>
        <Cell x={100} y={680} start={L(6, 'doubled')} color={RED} size={64}>7 × 2 = 14</Cell>
        <Cell x={560} y={685} start={L(6, 'both')} color={RED} size={56} strike={L(6, 'here')}>count both orders</Cell>
        <Chip x={1110} y={680} start={L(6, 'counts')} color={OK} soft size={52}>each pair counts once</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VBT = (scene: Scene): BT => ({ gcd: w(scene, 0, 'gcd'), plus: w(scene, 0, 'plus'), lcm: w(scene, 0, 'lcm'), eq: w(scene, 0, 'equal', 0, -6), n: w(scene, 0, 'sixty', 0, -6), cards: w(scene, 0, 'how many'), wig: INF, lab: w(scene, 0, 'm') });
const Variant: SceneComponent = ({ scene }) => <Board x={410} y={200} n={62} t={VBT(scene)} labels />;

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 160, width: 1330, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 60, fontWeight: 800, lineHeight: 1.35 }}>
      <span style={{ color: GRN }}>GCD</span> + <span style={{ color: BLU }}>LCM</span> = 62, <V>m</V> ≤ <V>n</V>. How many pairs?
    </div>
    <Board x={60} y={400} scale={0.7} n={62} labels t={{ ...BT0, cards: NEG, lab: NEG }} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 6);
  const V0 = 300, VP = 92, VH = 232;
  const vy = (i: number) => V0 + i * VP;
  const out = L(4, 'is zero', 1);
  const bl = sq(scene, 2, 'two three five', 'blocks');
  const fs = 56;
  return (
    <>
      <EqSplit x={100} y={140} size={60} parts={[[T`62 =`, L(0, 'sixty')], [T`2 \times 31`, L(0, 'two times')]]} />
      <Cell x={GX} y={VH} start={L(0, 'so g')} color={MET} size={48}>g</Cell>
      <Cell x={XX} y={VH} start={L(1, 'if')} color={MET} size={48}>xy</Cell>
      <Cell x={FA} y={VH} start={L(1, 'if')} color={MET} size={48}>blocks</Cell>
      <Cell x={GX} y={vy(0)} start={L(0, 'is one', 1)} color={GRN} size={fs}>1</Cell>
      <Cell x={GX} y={vy(1)} start={L(0, 'one two', 1)} color={GRN} size={fs}>2</Cell>
      <Cell x={GX} y={vy(3)} start={L(0, 'thirty one', 0, 0, 1)} color={GRN} size={fs}>31</Cell>
      <Cell x={GX} y={vy(4)} start={L(0, 'or sixty', 1)} color={GRN} size={fs}>62</Cell>
      {/* g = 1 */}
      <Cell x={XX} y={vy(0)} start={L(1, 'sixty one')} size={fs}>61</Cell>
      <Cell x={FA} y={vy(0)} start={L(1, 'prime')} color={OK} size={fs}>61 is prime</Cell>
      <Cell x={930} y={vy(0)} start={L(1, 'and sixty')} color={OK} size={fs}>(1, 61)</Cell>
      {/* g = 2 */}
      <Cell x={XX} y={vy(1)} start={L(2, 'thirty')} size={fs}>30</Cell>
      <Tile k="2" x={FA} y={vy(1) - 8} start={bl[0]} />
      <Tile k="3" x={FA + 110} y={vy(1) - 8} start={bl[1]} />
      <Tile k="5" x={FA + 220} y={vy(1) - 8} start={bl[2]} />
      <EqSplit x={930} y={vy(1) - 4} size={56} parts={[[T`8`, L(2, 'eight')], [T`{}\div 2`, L(2, 'halved')], [T`= 4`, L(2, 'four')]]} lastColor={OK} />
      <Cell x={400} y={vy(2)} start={L(3, 'two and')} color={OK} size={fs}>(2, 60)</Cell>
      <Cell x={730} y={vy(2)} start={L(3, 'four and')} color={OK} size={fs}>(4, 30)</Cell>
      <Cell x={1060} y={vy(2)} start={L(3, 'six and')} color={OK} size={fs}>(6, 20)</Cell>
      <Cell x={1390} y={vy(2)} start={L(3, 'ten and')} color={OK} size={fs}>(10, 12)</Cell>
      {/* g = 31, 62 */}
      <Cell x={XX} y={vy(3)} start={L(4, 'are thirty', 1)} size={fs}>1</Cell>
      <Cell x={930} y={vy(3)} start={L(4, 'are thirty', 1)} color={OK} size={fs}>(31, 31) ✓</Cell>
      <Cell x={XX} y={vy(4)} start={out} strike={out + 14} color={MET} size={fs}>0</Cell>
      <Cell x={FA} y={vy(4) + 4} start={out + 14} color={RED} size={48}>xy can't be 0</Cell>
      <EqSplit x={960} y={vy(4) - 8} size={64} parts={[[T`1`, L(5, 'one')], [T`\;+\; 4`, L(5, 'plus')], [T`\;+\; 1`, L(5, 'plus', 0, 0, 1)]]} />
      <Cell x={1340} y={vy(4) - 2} start={L(5, 'is')} end={end} size={64}>= ?</Cell>
      <Cell x={1340} y={vy(4) - 2} start={end} color={OK} size={64}>= 6</Cell>
      <Confetti x={1730} y={vy(4) - 30} start={end} seed={7} />
      <Badge x={1730} y={vy(4) - 30} value="6" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(scene, i, p, sk, off, nth);
  return (
    <>
      <EqSplit x={960} y={200} center size={90} parts={[[T`${vc('m')} = ${gc('g')} {}\cdot ${vc('x')}`, L(0, 'each')]]} />
      <EqSplit x={960} y={330} center size={90} parts={[[T`${vc('n')} = ${gc('g')} {}\cdot ${vc('y')}`, L(0, 'partner')]]} />
      <Chip x={960} y={520} center start={L(0, 'goes')} color={GRN} size={64}>g goes into the total</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-table': Table,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the whiteboard clue and two "?" cards. No answer, no choices, no pairs.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Who Fits', <span key="u">the <span style={{ color: RED }}>Clue?</span></span>]}>
    <div style={{ position: 'relative', width: 640, height: 520, boxSizing: 'border-box', background: '#fff', border: '10px solid #cfd4e2', borderRadius: 34, boxShadow: '0 10px 40px rgba(30,40,80,0.14)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <div style={{ fontSize: 98, fontWeight: 900, lineHeight: 1, whiteSpace: 'nowrap' }}><span style={{ color: GRN }}>GCD</span> + <span style={{ color: BLU }}>LCM</span></div>
      <div style={{ fontSize: 150, fontWeight: 900, lineHeight: 1 }}>= 2026</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 40, marginTop: 14 }}>
        {[0, 1].map((i) => (
          <div key={i} style={{ width: 110, height: 124, boxSizing: 'border-box', borderRadius: 18, background: 'rgba(123,97,255,0.14)', border: `6px solid ${VIO}`, color: VIO, fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void pop;
