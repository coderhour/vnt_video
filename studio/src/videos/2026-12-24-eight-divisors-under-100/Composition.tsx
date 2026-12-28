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

export const SLUG = '2026-12-24-eight-divisors-under-100';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const FAINT = '#b6bccb';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `word` of line i (words.json: whisper timestamps snapped to the WAV's pauses). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [t, fr] of ws) {
    if (t === word) {
      if (seen++ < nth) continue;
      return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${word}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.85), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** A group that dims to 40% from `at` (greyed-out card, finished trap card). */
const Dimmer: React.FC<{ at: number; to?: number; children: React.ReactNode }> = ({ at: a, to = 0.4, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - (1 - to) * ease(f, a, 10) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: OK, color: '#fff', borderRadius: 999, padding: '10px 52px', whiteSpace: 'nowrap', fontSize: 100, fontWeight: 900, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Small round count badge. */
const Dot: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, start, color = GRN, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 84, height: 84, borderRadius: '50%', background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 6px 16px rgba(30,40,80,0.18)' }}>{children}</div>
  );
};

/** A result number: green chip in a fixed-width slot. */
const Res: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = OK, w = 98, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 64, boxSizing: 'border-box', borderRadius: 999, background: color, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; k?: string; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, k = '8', m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many positive integers {mk(m1, 'less than 100')} have {mk(m2, `exactly ${k}`)} positive divisors?
    </div>
  );
};
const CHOICES = ['6', '7', '8', '10', '12'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- number card with divisor circles ----------
const DIVCH = 110, PITCH = 130;
const DivRow: React.FC<{ x0: number; y: number; vals: string[]; starts: number[]; color?: string; size?: number; pitch?: number }> = ({ x0, y, vals, starts, color = GRN, size = DIVCH, pitch = PITCH }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, i) => f < starts[i] ? null : (
        <div key={i} style={{ position: 'absolute', left: x0 + i * pitch, top: y, width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', background: color, color: '#fff', fontSize: size > 100 ? 56 : 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
          transform: `scale(${Math.min(1.1, pop(f, starts[i]))})`, opacity: ease(f, starts[i], 6), boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
          {v}
        </div>
      ))}
    </>
  );
};
/** n empty dashed circles: "which number has this many divisors?" */
const Blanks: React.FC<{ x0: number; y: number; n: number; cols: number; start?: number; size?: number; pitch?: number }> = ({ x0, y, n, cols, start = 0, size = 90, pitch = 106 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: x0 + (i % cols) * pitch, top: y + Math.floor(i / cols) * pitch, width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', border: `6px dashed ${GRN}`, background: '#fff', opacity: ease(f, start + i * 2, 6) }} />
      ))}
    </>
  );
};
const NumCard: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 150, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: 26, background: VIO, color: '#fff', fontSize: size * 0.6, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: ease(f, start, 6) }}>{children}</div>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (word: string, nth = 0) => wd(scene, 0, word, nth);
  const cols: { x: number; n: string; on: number; vals: string[]; cnt: string; at: number }[] = [
    { x: 60, n: '7', on: w('seven'), vals: ['1', '7'], cnt: '2 divisors', at: w('two') },
    { x: 680, n: '12', on: w('twelve'), vals: ['1', '2', '3', '4', '6', '12'], cnt: '6 divisors', at: w('six') },
    { x: 1300, n: '?', on: w('who'), vals: [], cnt: '8 divisors', at: w('eight') },
  ];
  return (
    <>
      {cols.map((c) => (
        <div key={c.n}>
          <Card x={c.x} y={170} w={560} h={650} start={c.on} color={VIO} />
          <NumCard x={c.x + 190} y={205} size={180} start={c.on}>{c.n}</NumCard>
          <DivRow x0={c.x + 71} y={430} vals={c.vals.slice(0, 4)} starts={c.vals.map((_, k) => c.at + k * 2)} size={94} pitch={108} />
          <DivRow x0={c.x + 71} y={540} vals={c.vals.slice(4)} starts={c.vals.map((_, k) => c.at + 8 + k * 2)} size={94} pitch={108} />
          <Chip x={c.x + 280} y={690} center soft={c.n === '?'} color={GRN} size={56} start={c.at}>{c.cnt}</Chip>
        </div>
      ))}
      <Blanks x0={1371} y={430} n={8} cols={4} start={w('who')} size={94} pitch={108} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const pulses = [w(3, 'six'), w(3, 'seven'), w(3, 'eight'), w(3, 'ten'), w(3, 'twelve')];
  return (
    <>
      <QCard y={170} w={1800} sz={60} m1={w(2, 'less')} m2={w(2, 'exactly')} />
      <ChoiceRow x={60} y={430} size={64} pulses={pulses} />
      <NumCard x={60} y={630} start={0}>?</NumCard>
      <Blanks x0={260} y={650} n={8} cols={8} size={110} pitch={130} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={290} size={48} />
      <Label x={60} y={440} center={false} size={52} color={GRN} start={w(0, 'divisor')}>divisor: goes into a number with no remainder</Label>
      <NumCard x={60} y={525} size={120} start={w(0, 'six')}>6</NumCard>
      <DivRow x0={230} y={530} vals={['1', '2', '3', '6']} starts={[w(0, 'one'), w(0, 'two'), w(0, 'three'), w(0, 'six', 1)]} />
      <Chip x={790} y={543} color={GRN} size={56} start={w(0, 'four')}>4 divisors</Chip>
      <NumCard x={60} y={690} size={120} start={w(1, 'exactly')}><Tex tex="n" size={80} color="#fff" /></NumCard>
      <Blanks x0={230} y={695} n={8} cols={8} size={110} pitch={130} start={w(1, 'exactly')} />
      <EqSplit x={1310} y={715} parts={[[T`n = 1, 2, \ldots,`, w(1, 'one')], [T`99`, w(1, 'ninety-nine')]]} size={60} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={52} y={150} />
    <ChoiceRow x={60} y={380} size={52} />
    <NumCard x={60} y={560} size={200} start={0}>?</NumCard>
    <Blanks x0={310} y={555} n={8} cols={4} size={96} pitch={114} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the recipe ----------
const Recipe: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const cx = (k: number) => 265 + k * 262;
  const cols = [T`\text{no } 2`, '2', T`2 \times 2`, T`2 \times 2 \times 2`];
  const cw = [w(2, 'zero'), w(2, 'one'), w(2, 'two'), w(2, 'three')];
  const RX = 1240;
  return (
    <>
      <NumCard x={60} y={165} size={120} start={w(0, 'forty')}>40</NumCard>
      <DivRow x0={230} y={170} vals={['1', '2', '4', '5', '8', '10', '20', '40']} starts={[w(0, 'one'), w(0, 'two'), w(0, 'four'), w(0, 'five'), w(0, 'eight', 1), w(0, 'ten'), w(0, 'twenty'), w(0, 'forty', 1)]} />
      <Chip x={1310} y={183} color={GRN} size={56} start={w(0, 'eight')}>8 divisors</Chip>
      <EqSplit x={60} y={320} size={64} parts={[[T`40 =`, w(1, 'forty')], [T`2`, w(1, 'two')], [T`\times\:2`, w(1, 'two', 1)], [T`\times\:2`, w(1, 'two', 2)], [T`\times\:5`, w(1, 'five')]]} lastColor={BLU} />
      {cols.map((t, k) => <Eq key={k} x={cx(k)} y={425} center start={cw[k]} tex={t} color={VIO} />)}
      <DivRow x0={cx(0) - 55} y={505} vals={['1', '2', '4', '8']} starts={cw} pitch={262} />
      <Eq x={60} y={522} start={w(3, 'skips')} tex={T`\text{no } 5`} color={BLU} />
      <Eq x={60} y={647} start={w(3, 'five')} tex={T`\times 5`} color={BLU} />
      <DivRow x0={cx(0) - 55} y={630} vals={['5', '10', '20', '40']} starts={[0, 3, 6, 9].map((o) => w(3, 'five', 0, o))} pitch={262} color={BLU} />
      <EqSplit x={60} y={765} parts={[[W('4 choices'), w(2, 'four')], [W('× 2 choices'), w(3, 'two')], [W('= 8 divisors'), w(3, 'eight')]]} lastColor={GRN} />
      <Card x={RX} y={330} w={640} h={270} start={w(4, 'recipe')} color={GRN} />
      <EqSplit x={RX + 30} y={352} parts={[[W('1.  split n into primes'), w(4, 'split')]]} />
      <EqSplit x={RX + 30} y={431} parts={[[W('2.  add 1 to each power'), w(4, 'add')]]} />
      <EqSplit x={RX + 30} y={510} parts={[[W('3.  multiply'), w(4, 'multiply')]]} />
      <Eq x={RX} y={640} start={w(4, 'primes')} tex={T`40 = 2^3 \times 5^1`} size={60} />
      <EqSplit x={RX} y={745} size={56} parts={[[T`(3+1) \times (1+1)`, w(4, 'power')], [T`= 8`, w(4, 'multiply')]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: shapes ----------
const X1 = 60, W1 = 380, X2 = 500, W2 = 580, X3 = 1160, W3 = 700;
const RES_Y = 755;
const HDR = (x: number, w: number, tex: string, start: number) => (
  <>
    <Card x={x} y={160} w={w} h={92} start={start} color={VIO} />
    <Eq x={x + w / 2} y={161} center start={start + 2} tex={tex} size={60} />
  </>
);
const Shapes: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L = (i: number) => at(scene, i);
  const P6 = [w(3, 'three'), w(3, 'five'), w(3, 'seven'), w(3, 'eleven')];
  const R6 = [w(3, 'twenty-four'), w(3, 'forty'), w(3, 'fifty-six'), w(3, 'eighty-eight')];
  const P9 = [w(6, 'five'), w(6, 'seven'), w(6, 'eleven'), w(6, 'thirteen')];
  const R9 = [w(6, 'thirty'), w(6, 'forty-two'), w(6, 'sixty-six'), w(6, 'seventy-eight')];
  const Y0 = 420, PY = 74, Y3 = Y0 + 10;
  const p6 = ['3', '5', '7', '11'], r6 = ['24', '40', '56', '88'];
  const p9 = ['5', '7', '11', '13'], r9 = ['30', '42', '66', '78'];
  const list2: [string, number][] = [...r6.map((v, k): [string, number] => [v, L(4) + k * 3]), ['54', w(4, 'fifty-four')]];
  const list3: [string, number][] = [...r9.map((v, k): [string, number] => [v, L(7) + k * 3]), ['70', w(7, 'seventy')]];
  const gather = ['24', '30', '40', '42', '54', '56', '66', '70', '78', '88'];
  const LR = L(10), end = lineEnd(scene, 10);
  return (
    <>
      <Win from={0} to={LR}>
        <Dimmer at={L(2)}>
          {HDR(X1, W1, T`8`, w(0, 'eight', 1))}
          <Eq x={X1} y={265} start={w(1, 'seventh')} tex={T`p^7`} color={VIO} />
          <EqSplit x={X1} y={Y0} parts={[[T`2^7 =`, w(1, 'two')], [T`128`, w(1, 'twenty-eight')]]} />
          <Chip x={X1} y={Y0 + 80} soft color={RED} start={w(1, 'too')}>&gt; 99</Chip>
        </Dimmer>
        {HDR(X2, W2, T`4 \times 2`, w(0, 'four'))}
        {HDR(X3, W3, T`2 \times 2 \times 2`, w(0, 'two', 1))}
        <EqSplit x={X2} y={265} parts={[[T`p^3`, w(2, 'cubed')], [T`\times\:q`, w(2, 'times', 1)]]} color={VIO} />
        <Eq x={X2} y={335} start={w(2, 'different')} tex={T`q \neq p`} color={C.muted} />
        <EqSplit x={X2} y={Y0} end={P6[0]} parts={[[T`2^3 =`, w(2, 'two', 1)], [T`8`, w(2, 'eight')]]} />
        {p6.map((p, k) => (
          <EqSplit key={k} x={X2} y={Y0 + k * PY} end={L(4)} parts={[[T`8 \times ${p} =`, P6[k]], [r6[k], R6[k]]]} lastColor={OK} />
        ))}
        <EqSplit x={X2} y={Y0 + 4 * PY} end={L(4)} parts={[[T`8 \times 13`, w(3, 'thirteen')], [T`> 99`, w(3, 'too')]]} lastColor={RED} />
        <EqSplit x={X2} y={Y0} parts={[[T`3^3 =`, w(4, 'three')], [T`27`, w(4, 'twenty-seven')]]} end={w(5, 'primes')} />
        <EqSplit x={X2} y={Y0 + PY} parts={[[T`27 \times 2 =`, w(4, 'times')], [T`54`, w(4, 'fifty-four')]]} end={w(5, 'primes')} lastColor={OK} />
        <EqSplit x={X2} y={Y0 + 2 * PY} parts={[[T`27 \times 5`, w(4, 'five')], [T`> 99`, w(4, 'too')]]} lastColor={RED} end={w(5, 'primes')} />
        <EqSplit x={X2} y={Y0 + 3 * PY} parts={[[T`5^3`, w(4, 'five', 1)], [T`> 99`, w(4, 'cubed', 1)]]} lastColor={RED} end={w(5, 'primes')} />
        {list2.map(([v, s], k) => <Res key={v} x={X2 + k * 104} y={RES_Y} start={s}>{v}</Res>)}
        <EqSplit x={X3} y={265} parts={[[T`p \times q \times r`, w(5, 'primes')]]} color={VIO} />
        <Label x={X3} y={338} center={false} size={48} color={C.muted} start={w(5, 'different')}>all different</Label>
        <EqSplit x={X3} y={Y3} end={P9[0]} parts={[[T`2 \times 3 =`, w(5, 'two', 3)], [T`6`, w(5, 'six')]]} />
        {p9.map((p, k) => (
          <EqSplit key={k} x={X3} y={Y3 + k * PY} end={L(7)} parts={[[T`6 \times ${p} =`, P9[k]], [r9[k], R9[k]]]} lastColor={OK} />
        ))}
        <EqSplit x={X3} y={Y3 + 4 * PY} end={L(7)} parts={[[T`6 \times 17`, w(6, 'seventeen')], [T`> 99`, w(6, 'too')]]} lastColor={RED} />
        <EqSplit x={X3} y={Y3} parts={[[T`2 \times 5 \times 7 =`, w(7, 'two')], [T`70`, w(7, 'seventy')]]} lastColor={OK} />
        <EqSplit x={X3} y={Y3 + PY} parts={[[W('every other trio:'), w(7, 'every')], [T`> 100`, w(7, 'one')]]} color={RED} />
        <EqSplit x={X3} y={Y3 + 2 * PY} parts={[[T`2 \times 5 \times 11 =`, w(8, 'two')], [T`110`, w(8, 'ten')]]} lastColor={RED} />
        <EqSplit x={X3} y={Y3 + 3 * PY} parts={[[T`3 \times 5 \times 7 =`, w(8, 'three')], [T`105`, w(8, 'five', 2)]]} lastColor={RED} />
        {list3.map(([v, s], k) => <Res key={v} x={X3 + k * 104} y={RES_Y} start={s}>{v}</Res>)}
        <Dot x={X2 + 532} y={RES_Y - 10} start={w(9, 'five')} color={VIO}>5</Dot>
        <Dot x={X3 + 532} y={RES_Y - 10} start={w(9, 'five', 0, 6)} color={VIO}>5</Dot>
      </Win>
      <Win from={LR}>
        {gather.map((v, k) => <Res key={v} x={326 + k * 128} y={300} w={116} start={LR + 2 + k * 2}>{v}</Res>)}
        <Badge x={960} y={510} value="10 numbers" start={w(10, 'numbers')} />
        <ChoiceRow x={470} y={680} size={64} greenAt={w(10, 'd')} />
        <Confetti x={960} y={510} start={end} seed={4} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: sort by the twos ----------
type Rng = [number, number][];
const TRow: React.FC<{ y: number; tex: string; on: number; lit: Rng; grey?: number }> = ({ y, tex, on, lit, grey = INF }) => {
  const f = useCurrentFrame();
  if (f < on) return null;
  const hot = lit.some(([a, b]) => f >= a && f < b);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 440, height: 84, boxSizing: 'border-box', borderRadius: 20, background: hot ? 'rgba(245,159,10,0.14)' : '#fff', border: `5px solid ${hot ? AMB : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, on, 8) * (1 - 0.6 * ease(f, grey, 10)) }}>
      <Tex tex={tex} size={56} color={C.ink} />
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L = (i: number) => at(scene, i);
  const ROW = [250, 350, 450, 550, 650];
  const cells = [15, 21, 27, 33, 35, 39];
  const dbl = [30, 42, 54, 66, 70, 78];
  const cw = [w(3, 'fifteen'), w(3, 'twenty-one'), w(3, 'twenty-seven'), w(3, 'thirty-three'), w(3, 'thirty-five'), w(3, 'thirty-nine')];
  const dw = [w(4, 'thirty'), w(4, 'forty-two'), w(4, 'fifty-four'), w(4, 'sixty-six'), w(4, 'seventy'), w(4, 'seventy-eight')];
  const ch = [w(6, 'three'), w(6, 'five'), w(6, 'seven'), w(6, 'eleven')];
  const eights = ['3', '5', '7', '11'];
  const XD = 540;
  return (
    <>
      <Eq x={60} y={160} start={w(0, 'sort')} tex={T`n = (\text{power of } 2) \times \text{odd}`} size={56} />
      <TRow y={ROW[0]} tex={T`\text{odd}`} on={w(0, 'first')} lit={[[w(0, 'first'), L(1)]]} grey={w(1, 'too')} />
      <TRow y={ROW[1]} tex={T`2 \times \text{odd}`} on={w(2, 'two')} lit={[[w(2, 'two'), L(5)]]} />
      <TRow y={ROW[2]} tex={T`4 \times \text{odd}`} on={w(5, 'four')} lit={[[w(5, 'four'), w(5, 'eight', 1)]]} />
      <TRow y={ROW[3]} tex={T`8 \times \text{odd}`} on={w(5, 'eight', 1)} lit={[[w(5, 'eight', 1), L(7)]]} />
      <TRow y={ROW[4]} tex={T`16 \text{ and up}`} on={w(6, 'sixteen')} lit={[[w(6, 'sixteen'), w(7, 'pick')]]} />
      {/* L1 */}
      <Win from={0} to={L(1)}>
        <EqSplit x={XD} y={ROW[0] + 14} parts={[[W("n can't be odd"), w(0, 'first')]]} color={RED} />
      </Win>
      {/* L2 */}
      <Win from={L(1)} to={w(2, 'each')}>
        <EqSplit x={XD} y={ROW[0] + 12} parts={[[T`3 \times 5 \times 7 =`, w(1, 'three')], [T`105`, w(1, 'one')]]} />
        <Chip x={XD + 560} y={ROW[0] + 6} soft color={RED} start={w(1, 'too')}>&gt; 99</Chip>
        <EqSplit x={XD} y={ROW[1] + 12} parts={[[W('smallest odd n with'), w(1, 'smallest')], [T`8`, w(1, 'eight')], [W('divisors'), w(1, 'divisors')]]} />
      </Win>
      {/* L3 */}
      <Win from={L(2)} to={w(3, 'odd')}>
        <EqSplit x={XD} y={ROW[1] + 12} parts={[[W('each odd divisor d'), w(2, 'each')]]} />
        <EqSplit x={XD} y={ROW[1] + 92} parts={[[W('shows up twice:'), w(2, 'shows')], [T`d`, w(2, 'alone')], [W('and'), w(2, 'doubled', 0, -4)], [T`2d`, w(2, 'doubled')]]} />
        <EqSplit x={XD} y={ROW[1] + 172} parts={[[W('count'), w(2, 'twice')], [T`\times 2`, w(2, 'twice')]]} lastColor={GRN} />
      </Win>
      {/* L4-L5 */}
      <Win from={L(3)} to={w(5, 'triples')}>
        <EqSplit x={XD} y={ROW[1] + 12} parts={[[W('odd part:'), w(3, 'odd')], [T`4`, w(3, 'four')], [W('divisors, below'), w(3, 'divisors')], [T`50`, w(3, 'fifty')]]} />
        {cells.map((v, k) => <Res key={v} x={XD + k * 128} y={ROW[1] + 100} w={116} color={VIO} start={cw[k]}>{v}</Res>)}
        <Label x={XD} y={ROW[1] + 185} center={false} size={48} color={GRN} start={w(4, 'doubled')}>doubled</Label>
        {dbl.map((v, k) => <Res key={v} x={XD + k * 128} y={ROW[1] + 255} w={116} start={dw[k]}>{v}</Res>)}
        <Dot x={XD + 790} y={ROW[1] + 245} start={w(4, 'six')}>6</Dot>
      </Win>
      {/* L6 */}
      <Win from={L(5)} to={L(7)}>
        <EqSplit x={XD} y={ROW[2] + 14} parts={[[T`d, 2d, 4d{:}`, w(5, 'triples')], [W('count'), w(5, 'triples')], [T`\times 3,`, w(5, 'triples')], [W('never'), w(5, 'never')], [T`8`, w(5, 'never', 0, 4)]]} lastColor={RED} />
      </Win>
      <Win from={L(5)} to={w(6, 'three')}>
        <EqSplit x={XD} y={ROW[3] + 14} parts={[[T`d, 2d, 4d, 8d{:}`, w(5, 'quadruples')], [W('count'), w(5, 'quadruples')], [T`\times 4,`, w(5, 'quadruples')], [W('odd part: 2 divisors'), w(5, 'it')], [W('→ prime'), w(5, 'prime')]]} lastColor={GRN} />
      </Win>
      {/* L7 */}
      <Win from={L(6)} to={L(7)}>
        {eights.map((v, k) => <Chip key={v} x={XD + k * 235} y={ROW[3] + 8} start={ch[k]} color={OK} size={50}><Tex tex={T`8 \times ${v}`} size={50} color="#fff" /></Chip>)}
        <Dot x={XD + 1000} y={ROW[3]} start={w(6, 'four')}>4</Dot>
      </Win>
      <Win from={L(6)} to={w(7, 'pick')}>
        <EqSplit x={XD} y={ROW[4] + 14} parts={[[T`\times 5,`, w(6, 'five', 1)], [T`\times 6,`, w(6, 'six')], [T`\times 7`, w(6, 'seven', 1)], [W('never'), w(6, 'never')], [T`8`, w(6, 'never', 0, 4)]]} lastColor={RED} />
      </Win>
      {/* L8 */}
      <Win from={L(7)}>
        <EqSplit x={1200} y={290} center size={110} parts={[[T`6\:+`, w(7, 'six')], [T`\:4 =`, w(7, 'four')], [T`10`, w(7, 'ten')]]} lastColor={OK} />
        <Chip x={560} y={500} soft color={VIO} start={w(7, 'pick')} size={52}>every n that works is even: sort by the twos</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
/** A number chip whose colour changes: `faint` = lost from the wrong list, `ring` = pointed at. */
const Cell: React.FC<{ x: number; y: number; v: string; start?: number; faint?: number; ring?: number; color?: string }> = ({ x, y, v, start = 0, faint = INF, ring = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const off = ease(f, faint, 10), r = ease(f, ring, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 118, height: 76, boxSizing: 'border-box', borderRadius: 999, background: off > 0.5 ? '#fff' : color, border: `6px ${off > 0.5 ? 'dashed' : 'solid'} ${r > 0.5 ? RED : off > 0.5 ? FAINT : color}`, color: r > 0.5 ? RED : off > 0.5 ? '#8a91a3' : '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 6), transform: `scale(${1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - ring) / 24)))})` }}>{v}</div>
  );
};
const PX = 990; // left edge of the right-hand lists
const Lists: React.FC<{ from: number; to?: number; faint?: Record<string, number>; ring?: Record<string, number>; extra?: { box: number; a: number; b: number } }> = ({ from, to = INF, faint = {}, ring = {}, extra }) => {
  const f = useCurrentFrame();
  const row = (vals: string[], y: number) => vals.map((v, k) => <Cell key={v} x={PX + k * 128} y={y} v={v} faint={faint[v]} ring={ring[v]} />);
  return (
    <Win from={from} to={to}>
      <Eq x={PX} y={210} start={from} tex={T`p^3 \times q`} color={VIO} />
      {row(['24', '40', '56', '88', '54'], 300)}
      <Eq x={PX} y={470} start={from} tex={T`p \times q \times r`} color={VIO} />
      {row(['30', '42', '66', '78', '70'], 560)}
      {extra && [300, 560].map((y, k) => {
        const t = k ? extra.b : extra.a;
        return f < extra.box ? null : (
          <div key={y} style={{ position: 'absolute', left: PX + 5 * 128, top: y - 6, width: 140, height: 88, boxSizing: 'border-box', borderRadius: 24, border: `6px ${f < t ? 'dashed' : 'solid'} ${RED}`, background: '#fff', color: RED, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, extra.box, 8) }}>{f < t ? '' : k ? '102' : '104'}</div>
        );
      })}
    </Win>
  );
};
const TrapCard: React.FC<{ from: number; to: number; letter: string; val: string; ls: number; vs: number; children: React.ReactNode }> = ({ from, to, letter, val, ls, vs, children }) => (
  <Win from={from} to={to}>
    <Card x={60} y={170} w={870} h={610} start={from} />
    <EqSplit x={110} y={200} size={90} parts={[[W(letter), ls], [W('·'), ls], [W(val), vs]]} color={RED} />
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L = (i: number) => at(scene, i);
  const TX = 110;
  return (
    <>
      {/* A: stopped after 2 x odd */}
      <TrapCard from={0} to={L(1)} letter="A" val="6" ls={w(0, 'a')} vs={w(0, 'six')}>
        <EqSplit x={TX} y={370} parts={[[W('Solution 2, stopped early'), w(0, 'stopped')]]} />
        <EqSplit x={TX} y={480} size={64} parts={[[T`2 \times \text{odd}`, w(0, 'after')], [T`\to 6`, w(0, 'after', 0, 10)]]} lastColor={RED} />
        <EqSplit x={TX} y={590} size={64} parts={[[T`8 \times \text{odd}`, w(0, 'two')], [W('not counted'), w(0, 'two')]]} color={C.muted} lastColor={RED} />
      </TrapCard>
      <Win from={0} to={L(1)}>
        <Eq x={PX} y={210} start={w(0, 'after')} tex={T`2 \times \text{odd}`} color={VIO} />
        {['30', '42', '54', '66', '70', '78'].map((v, k) => <Cell key={v} x={PX + k * 128} y={300} v={v} start={w(0, 'after', 0, k * 3)} />)}
        <Eq x={PX} y={470} start={w(0, 'two')} tex={T`8 \times \text{odd}`} color={C.muted} />
        {['24', '40', '56', '88'].map((v, k) => <Cell key={v} x={PX + k * 128} y={560} v={v} start={w(0, 'two')} faint={0} />)}
      </Win>
      {/* B: forgot 5 */}
      <TrapCard from={L(1)} to={L(2)} letter="B" val="7" ls={w(1, 'b')} vs={w(1, 'seven')}>
        <EqSplit x={TX} y={370} parts={[[W('forgot the prime'), w(1, 'forgot')], [T`5`, w(1, 'five')]]} lastColor={RED} size={60} />
        <EqSplit x={TX} y={480} size={64} parts={[[T`10 - 3 = 7`, w(1, 'loses')]]} />
      </TrapCard>
      <Lists from={L(1)} to={L(2)} faint={{ 30: w(1, 'thirty'), 40: w(1, 'forty'), 70: w(1, 'seventy') }} />
      {/* C: only 8 x prime and 6 x prime */}
      <TrapCard from={L(2)} to={L(4)} letter="C" val="8" ls={w(2, 'c')} vs={w(2, 'eight')}>
        <EqSplit x={TX} y={340} parts={[[T`8 \times \text{prime:}`, w(2, 'eight', 1)], [T`4`, w(2, 'prime')]]} size={60} />
        <EqSplit x={TX} y={430} parts={[[T`6 \times \text{prime:}`, w(2, 'six')], [T`4`, w(2, 'prime', 1)]]} size={60} />
        <EqSplit x={TX} y={520} parts={[[T`4 + 4 = 8`, w(2, 'prime', 1, 10)]]} size={60} />
        <EqSplit x={TX} y={600} parts={[[T`54 = 27 \times 2`, w(3, 'twenty-seven')]]} color={RED} size={56} />
        <EqSplit x={TX} y={685} parts={[[T`70 = 2 \times 5 \times 7`, w(3, 'two')]]} color={RED} size={56} />
      </TrapCard>
      <Lists from={L(2)} to={L(4)} faint={{ 54: w(2, 'only'), 70: w(2, 'only') }} ring={{ 54: w(3, 'fifty-four'), 70: w(3, 'seventy') }} />
      {/* E: one step too far */}
      <TrapCard from={L(4)} to={INF} letter="E" val="12" ls={w(4, 'e')} vs={w(4, 'twelve')}>
        <EqSplit x={TX} y={350} parts={[[W('all 10,'), w(4, 'ten')], [W('plus 2 too many'), w(4, 'far')]]} />
        <EqSplit x={TX} y={460} size={64} parts={[[T`8 \times 13 =`, w(5, 'eight')], [T`104`, w(5, 'four')]]} lastColor={RED} />
        <EqSplit x={TX} y={560} size={64} parts={[[T`6 \times 17 =`, w(5, 'six')], [T`102`, w(5, 'two')]]} lastColor={RED} />
        <Chip x={TX} y={670} color={RED} size={52} start={w(5, 'both')}>both over 99</Chip>
      </TrapCard>
      <Lists from={L(4)} extra={{ box: w(4, 'both'), a: w(5, 'four'), b: w(5, 'two') }} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  return (
    <>
      <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
      <QCard y={280} w={1800} sz={60} k="12" m1={w(0, 'less')} m2={w(0, 'exactly')} />
      <NumCard x={390} y={560} size={200} start={w(0, 'how')}>?</NumCard>
      <Blanks x0={650} y={555} n={12} cols={6} size={100} pitch={118} start={w(0, 'twelve')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard y={280} w={1240} sz={56} k="12" />
    <NumCard x={60} y={560} size={200} start={0}>?</NumCard>
    <Blanks x0={310} y={555} n={12} cols={6} size={100} pitch={118} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const end = lineEnd(scene, 6);
  const A = 60, AW = 280, B = 380, BW = 440, D = 860, DW = 460, E = 1360, EW = 500;
  const Y = 380, PY = 78;
  return (
    <>
      {HDR(A, AW, T`12`, w(0, 'twelve', 1))}
      {HDR(B, BW, T`6 \times 2`, w(0, 'six'))}
      {HDR(D, DW, T`4 \times 3`, w(0, 'four'))}
      {HDR(E, EW, T`3 \times 2 \times 2`, w(0, 'three', 1))}
      <Dimmer at={at(scene, 2)}>
        <Eq x={A} y={270} start={w(1, 'eleventh')} tex={T`p^{11}`} color={VIO} />
        <Eq x={A} y={Y} start={w(1, 'two')} tex={T`2^{11}`} />
        <Chip x={A} y={Y + PY} soft color={RED} start={w(1, 'too')}>&gt; 99</Chip>
      </Dimmer>
      <Eq x={B} y={270} start={w(2, 'fifth')} tex={T`p^5 \times q`} color={VIO} />
      <EqSplit x={B} y={Y} parts={[[T`2^5 =`, w(2, 'two', 1)], [T`32`, w(2, 'thirty-two')]]} />
      <EqSplit x={B} y={Y + PY} parts={[[T`32 \times 3 =`, w(2, 'times', 1)], [T`96`, w(2, 'ninety-six')]]} lastColor={OK} />
      <EqSplit x={B} y={Y + 2 * PY} parts={[[T`32 \times 5`, w(2, 'bigger')], [T`> 99`, w(2, 'out')]]} lastColor={RED} />
      <EqSplit x={B} y={Y + 3 * PY} parts={[[T`3^5`, w(2, 'bigger', 0, 5)], [T`> 99`, w(2, 'out')]]} lastColor={RED} />
      <Eq x={D} y={270} start={w(3, 'cubed')} tex={T`p^3 \times q^2`} color={VIO} />
      <EqSplit x={D} y={Y} parts={[[T`2^3 \times 3^2 =`, w(3, 'two')], [T`72`, w(3, 'seventy-two')]]} lastColor={OK} />
      <EqSplit x={D} y={Y + PY} parts={[[T`27 \times 4`, w(3, 'twenty-seven')], [T`> 99`, w(3, 'too')]]} lastColor={RED} />
      <Eq x={E} y={270} start={w(4, 'four')} tex={T`p^2 \times q \times r`} color={VIO} />
      <EqSplit x={E} y={Y} parts={[[T`4 \times 3 \times 5 =`, w(4, 'four')], [T`60`, w(4, 'sixty')]]} lastColor={OK} />
      <EqSplit x={E} y={Y + PY} parts={[[T`4 \times 3 \times 7 =`, w(4, 'four', 1)], [T`84`, w(4, 'eighty-four')]]} lastColor={OK} />
      <EqSplit x={E} y={Y + 2 * PY} parts={[[T`9 \times 2 \times 5 =`, w(5, 'nine')], [T`90`, w(5, 'ninety')]]} lastColor={OK} />
      <EqSplit x={E} y={Y + 3 * PY} parts={[[W('other mixes:'), w(5, 'every')], [T`> 100`, w(5, 'one')]]} color={RED} />
      {([['60', w(4, 'sixty')], ['72', w(3, 'seventy-two')], ['84', w(4, 'eighty-four')], ['90', w(5, 'ninety')], ['96', w(2, 'ninety-six')]] as [string, number][]).map(([v, s], k) => (
        <Res key={v} x={380 + k * 128} y={748} w={116} start={s}>{v}</Res>
      ))}
      <Badge x={1400} y={785} value="5 numbers" start={w(6, 'five')} />
      <Confetti x={1400} y={785} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L2 = at(scene, 1);
  const f = useCurrentFrame();
  const rows: [string, string][] = [[T`8`, T`p^7`], [T`4 \times 2`, T`p^3 \times q`], [T`2 \times 2 \times 2`, T`p \times q \times r`]];
  const on = w(1, 'house');
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={175} start={w(0, 'divisor')} size={70} weight={900}>8 divisors → prime shapes → lists</Label>
        {rows.map(([a, b], k) => (
          <div key={k}>
            <Card x={60 + k * 610} y={310} w={580} h={330} start={w(0, 'divisor')} color={VIO} />
            <Eq x={350 + k * 610} y={345} center start={w(0, 'divisor')} tex={a} size={80} />
            <Eq x={350 + k * 610} y={475} center start={w(0, 'shapes') + k * 5} tex={b} size={90} color={VIO} />
          </div>
        ))}
        <Chip x={960} y={700} center start={w(0, 'list')} color={GRN} size={60}>list each shape in order</Chip>
      </Win>
      <Win from={L2}>
        <Label x={960} y={175} start={w(1, 'find')} size={70} weight={900} color={GRN}>How many divisors?</Label>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L2, 10) }}>
          <rect x={740} y={500} width={440} height={320} rx={16} fill="#fff" stroke={VIO} strokeWidth={10} />
          <path d="M 680 510 L 960 290 L 1240 510 Z" fill={VIO} stroke={VIO} strokeWidth={10} strokeLinejoin="round" />
        </svg>
        <NumCard x={865} y={560} size={190} start={on}>?</NumCard>
      </Win>
      <SignOff start={w(1, 'happy')} text="Happy hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-recipe': Recipe,
  'sol1-shapes': Shapes,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a "?" card with eight blank divisor circles. No answer, no choices, none of the ten numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who has', <span key="u" style={{ color: RED }}>eight?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <div style={{ position: 'absolute', left: 195, top: 20, width: 250, height: 250, borderRadius: 40, background: VIO, color: '#fff', fontSize: 190, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 20 + (i % 4) * 155, top: 310 + Math.floor(i / 4) * 150, width: 132, height: 132, boxSizing: 'border-box', borderRadius: '50%', border: `10px dashed ${GRN}`, background: '#fff' }} />
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
