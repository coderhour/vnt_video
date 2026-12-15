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

export const SLUG = '2026-12-15-times-six-times-ten';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary; // prime 2
const OK = C.green;
const VIO = C.violet; // prime 3
const AMB = C.amber; // prime 5
const RED = C.red;
const MET = '#6b7280'; // leftover m
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order; `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const tc = (col: string) => (s: string | number) => T`\textcolor{${col}}{${s}}`;
const gc = tc(TEAL); // prime 2
const vc = tc(VIO); // prime 3
const ac = tc(AMB); // prime 5
const rc = tc(RED);
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from`, optionally dims at `dimAt`, fades out at `to`. */
const Grp: React.FC<{ from?: number; dimAt?: number; dim?: number; to?: number; children: React.ReactNode }> = ({ from = 0, dimAt = INF, dim = 0.35, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - (1 - dim) * ease(f, dimAt, 10)) * (1 - ease(f, to - 8, 8));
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

// ---------- prime bars: one block per "divisor choice" (power + 1) ----------
const BU = 46, BS = 52; // block height, block step
/** One bar; `n` solid blocks from `start`, then (optionally) one new outlined block dropping in at `add`. */
const Bar: React.FC<{ cx: number; base: number; color: string; n: number; start: number; add?: number; bad?: boolean; end?: number }> = ({ cx, base, color, n, start, add = INF, bad = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const op = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const blocks = [];
  for (let i = 0; i < n; i++) {
    blocks.push(<div key={i} style={{ position: 'absolute', left: cx - 42, top: base - (i + 1) * BS + (BS - BU), width: 84, height: BU, borderRadius: 12, background: color, opacity: op * ease(f, start + i * 3, 8) }} />);
  }
  const p = ease(f, add, 14);
  if (f >= add) {
    blocks.push(
      <div key="new" style={{ position: 'absolute', left: cx - 42, top: base - (n + 1) * BS + (BS - BU) - (1 - p) * 110, width: 84, height: BU, boxSizing: 'border-box', borderRadius: 12, background: bad ? 'rgba(239,67,67,0.12)' : '#fff', border: `6px ${bad ? 'dashed' : 'solid'} ${bad ? RED : color}`, opacity: op * p }} />,
    );
  }
  return <>{blocks}</>;
};
const Dot: React.FC<{ cx: number; y: number; color: string; start: number; text: string; end?: number }> = ({ cx, y, color, start, text, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 34, top: y, width: 68, height: 68, borderRadius: '50%', background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>{text}</div>
  );
};
/** Before-bar and after-bar (with the new block), a prime dot under the middle. */
const Pair: React.FC<{ cx: number; base: number; color: string; prime: string; n: number; start: number; add: number; bad?: boolean; end?: number }> = ({ cx, base, color, prime, n, start, add, bad, end = INF }) => (
  <>
    <Bar cx={cx - 75} base={base} color={color} n={n} start={start} end={end} />
    <Label x={cx} y={base - 90} start={start + 6} end={end} size={48} color={C.muted}>→</Label>
    <Bar cx={cx + 75} base={base} color={color} n={n} start={start} add={add} bad={bad} end={end} />
    <Dot cx={cx} y={base + 12} color={color} start={start} text={prime} end={end} />
  </>
);

// ---------- question card and the five choice chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; children: React.ReactNode }> = ({ x = 60, y = 150, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const MainQ: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => (
  <QCard x={x} y={y} w={w} sz={sz}>
    How many positive integers {mk(m1, 'n ≤ 900')} have the property that {mk(m2, '6n has exactly twice as many positive divisors as n')}, and {mk(m3, '10n has exactly three times as many positive divisors as n')}?
  </QCard>
);
const CHOICES = ['10', '11', '12', '13', '14'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the 1-50 grid ----------
const GX = 930, GY = 180, CW = 94, CH = 92;
const SURV = [1, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 49];
const cop = (m: number) => m % 2 !== 0 && m % 3 !== 0 && m % 5 !== 0;
const cellPos = (n: number) => ({ left: GX + ((n - 1) % 10) * CW, top: GY + Math.floor((n - 1) / 10) * CH });
const Cell: React.FC<{ n: number; lit?: number; faded?: number; show: number; litColor?: string }> = ({ n, lit = INF, faded = INF, show, litColor = OK }) => {
  const f = useCurrentFrame();
  const { left, top } = cellPos(n);
  if (f < show) return null;
  const isLit = f >= lit;
  const fade = ease(f, faded, 10);
  return (
    <div style={{ position: 'absolute', left: left + 3, top: top + 3, width: CW - 6, height: CH - 6, boxSizing: 'border-box', borderRadius: 18, background: isLit ? litColor : '#fff', border: `3px solid ${isLit ? litColor : C.line}`, color: isLit ? '#fff' : C.ink, fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: ease(f, show, 8) * (isLit ? 1 : 1 - 0.75 * fade), transform: `scale(${isLit ? Math.min(1.08, pop(f, lit)) : 1})` }}>
      {n}
    </div>
  );
};
const Grid: React.FC<{ start?: number; fadeAt?: number; lit?: Record<number, number>; rowAt?: number[]; end?: number; fadeAll?: boolean }> = ({ start = 0, fadeAt = INF, lit = {}, rowAt, end = INF, fadeAll = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const cells = [];
  for (let n = 1; n <= 50; n++) {
    const row = Math.floor((n - 1) / 10);
    const show = rowAt ? rowAt[row] : start;
    cells.push(<Cell key={n} n={n} show={show} lit={lit[n]} faded={cop(n) && !fadeAll ? INF : fadeAt + (n % 10) * 1.2} />);
  }
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>{cells}</div>;
};
const SlideChip: React.FC<{ n: number; start: number; rows: number }> = ({ n, start, rows }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const { left, top } = cellPos(n);
  const p = ease(f, start, 30);
  return (
    <div style={{ position: 'absolute', left: left + 3, top: top + 3 + p * rows * CH, width: CW - 6, height: CH - 6, boxSizing: 'border-box', borderRadius: 18, background: OK, color: '#fff', fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(33,196,93,0.4)' }}>
      {n + Math.round(p * rows * 10)}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t6 = wf(scene, 0, 'times six');
  const t10 = wf(scene, 0, 'times ten');
  const dbl = wf(scene, 0, 'double');
  const tri = wf(scene, 0, 'triple');
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 260, width: 420, height: 360, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, 0, 8) }}>
        <div style={{ fontSize: 56, fontWeight: 800, color: C.muted }}>secret number</div>
        <div style={{ fontSize: 190, fontWeight: 900, color: VIO, fontStyle: 'italic', lineHeight: 1.05 }}>n ?</div>
      </div>
      <Chip x={680} y={270} start={t6} color={TEAL} size={64}>× 6</Chip>
      <Label x={930} y={278} start={t6 + 6} size={64} color={C.muted}>→</Label>
      <Chip x={1010} y={270} start={dbl} color={TEAL} soft size={64}>divisors × 2</Chip>
      <Chip x={680} y={470} start={t10} color={AMB} size={64}>× 10</Chip>
      <Label x={930} y={478} start={t10 + 6} size={64} color={C.muted}>→</Label>
      <Chip x={1010} y={470} start={tri} color={AMB} soft size={64}>divisors × 3</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 4, 'ten'), wf(scene, 4, 'eleven'), wf(scene, 4, 'twelve'), wf(scene, 4, 'thirteen'), wf(scene, 4, 'fourteen')];
  return (
    <>
      <MainQ y={200} w={1800} sz={54} m1={wf(scene, 1, 'up to')} m2={wf(scene, 2, 'six n')} m3={wf(scene, 3, 'ten n')} />
      <ChoiceRow x={120} y={540} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const dv = sq(scene, 0, 'one two four eight', 'are');
  return (
    <>
      <MainQ w={1800} sz={48} />
      <ChoiceRow x={60} y={440} size={48} />
      <Label x={120} y={560} center={false} start={wf(scene, 0, 'eight')} size={150} weight={900} color={VIO}>8</Label>
      {[1, 2, 4, 8].map((d, i) => (
        <Chip key={d} x={330 + i * 112} y={600} start={dv[i]} color={VIO} soft size={52}>{d}</Chip>
      ))}
      <Chip x={120} y={740} start={wf(scene, 0, 'four', 0, 0, 1)} color={TEAL} size={56}>4 divisors</Chip>
      <Label x={860} y={590} center={false} start={wf(scene, 1, 'times six')} size={52} color={TEAL}>divisors of 6n = 2 × divisors of n</Label>
      <Label x={860} y={700} center={false} start={wf(scene, 1, 'times ten')} size={52} color={AMB}>divisors of 10n = 3 × divisors of n</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <MainQ w={1260} sz={48} y={150} />
    <ChoiceRow x={60} y={500} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the recipe ----------
const Recipe: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Card x={200} y={150} w={1520} h={200} start={0} color={VIO} />
      <Label x={960} y={165} start={wf(scene, 0, 'add')} size={64} weight={900}>Add 1 to each prime's power,</Label>
      <Label x={960} y={250} start={wf(scene, 0, 'then multiply')} size={64} weight={900} color={VIO}>then multiply</Label>
      <EqSplit x={100} y={400} parts={[[T`50 =`, wf(scene, 1, 'fifty')], [gc('2'), wf(scene, 1, 'two')], [T`\times ${ac('5^{2}')}`, wf(scene, 1, 'times')]]} />
      <EqSplit x={100} y={530} parts={[[`(${gc('1')} + 1)`, wf(scene, 1, 'one plus one')], [`(${ac('2')} + 1)`, wf(scene, 1, 'two plus one')]]} />
      <EqSplit x={100} y={650} parts={[[T`2 \times 3 =`, wf(scene, 1, 'two times three')], [T`6`, wf(scene, 1, 'six')]]} lastColor={OK} />
      <Bar cx={1260} base={760} color={TEAL} n={2} start={wf(scene, 1, 'one plus one')} />
      <Dot cx={1260} y={772} color={TEAL} start={wf(scene, 1, 'one plus one')} text="2" />
      <Bar cx={1480} base={760} color={AMB} n={3} start={wf(scene, 1, 'two plus one')} />
      <Dot cx={1480} y={772} color={AMB} start={wf(scene, 1, 'two plus one')} text="5" />
      <Label x={1370} y={420} start={L2 + 10} size={48} color={C.muted}>divisor choices</Label>
    </>
  );
};

// ---------- solution 1: growth ----------
const PBOX = (cx: number, color: string, tex: string, start: number) => (
  <Grp from={start}>
    <div style={{ position: 'absolute', left: cx - 120, top: 140, width: 240, height: 100, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${color}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Tex tex={tex} size={64} color={color} />
    </div>
  </Grp>
);
const Growth: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const BASE = 545;
  return (
    <>
      {PBOX(480, TEAL, T`2^{a}`, wf(scene, 0, 'twos'))}
      {PBOX(760, VIO, T`3^{b}`, wf(scene, 0, 'threes'))}
      {PBOX(1040, AMB, T`5^{c}`, wf(scene, 0, 'fives'))}
      {PBOX(1320, MET, T`m`, wf(scene, 0, 'leftover'))}
      <Label x={1320} y={250} start={wf(scene, 0, 'leftover')} end={L2} size={48} color={MET}>no 2, 3, 5</Label>
      {/* L1 */}
      <Chip x={1040} y={330} center start={wf(scene, 0, 'times six')} end={L2} color={VIO} soft size={56}>× 6 = × 2 × 3</Chip>
      <Bar cx={480} base={700} color={TEAL} n={2} start={wf(scene, 0, 'twos')} add={wf(scene, 0, 'one two')} end={L2} />
      <Dot cx={480} y={712} color={TEAL} start={wf(scene, 0, 'twos')} text="2" end={L2} />
      <Bar cx={760} base={700} color={VIO} n={2} start={wf(scene, 0, 'threes')} add={wf(scene, 0, 'one three')} end={L2} />
      <Dot cx={760} y={712} color={VIO} start={wf(scene, 0, 'threes')} text="3" end={L2} />
      {/* L2: no 2s */}
      <Pair cx={400} base={BASE} color={TEAL} prime="2" n={1} start={wf(scene, 1, 'no twos')} add={wf(scene, 1, 'to two')} />
      <EqSplit x={400} y={262} center size={56} parts={[[W('no 2s:'), wf(scene, 1, 'no twos')], [T`1`, wf(scene, 1, 'from one', 1)], [T`\to 2`, wf(scene, 1, 'to two')]]} />
      <EqSplit x={400} y={628} center size={52} parts={[[T`\times 2`, wf(scene, 1, 'doubles')]]} lastColor={OK} />
      {/* L3: one 2, two 2s */}
      <Pair cx={960} base={BASE} color={TEAL} prime="2" n={2} start={wf(scene, 2, 'with one two')} add={wf(scene, 2, 'to three')} />
      <EqSplit x={960} y={262} center size={56} parts={[[W('one 2:'), wf(scene, 2, 'with one two')], [T`2`, wf(scene, 2, 'from two', 1)], [T`\to 3`, wf(scene, 2, 'to three')]]} />
      <EqSplit x={960} y={618} center size={52} parts={[[T`\times \dfrac{3}{2}`, wf(scene, 2, 'times three over two')]]} />
      <Pair cx={1520} base={BASE} color={TEAL} prime="2" n={3} start={wf(scene, 2, 'with two twos')} add={wf(scene, 2, 'to four')} />
      <EqSplit x={1520} y={262} center size={56} parts={[[W('two 2s:'), wf(scene, 2, 'with two twos')], [T`3`, wf(scene, 2, 'three to four')], [T`\to 4`, wf(scene, 2, 'to four')]]} />
      <EqSplit x={1520} y={618} center size={52} parts={[[T`\times \dfrac{4}{3}`, wf(scene, 2, 'times four over three')]]} />
      {/* L4 */}
      <Chip x={80} y={762} start={wf(scene, 3, 'at most')} color={TEAL} soft size={48}>one more copy: at most × 2</Chip>
      <Chip x={880} y={762} start={wf(scene, 3, 'only')} color={OK} size={48}>exactly × 2 only if missing</Chip>
      <div style={{ display: 'none' }}>{L3}</div>
    </>
  );
};

// ---------- solution 1: ten ----------
const CaseCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; title: string; sub: React.ReactNode; dimAt?: number }> = ({ x, y, w, h, start, color, title, sub }) => (
  <>
    <Card x={x} y={y} w={w} h={h} start={start} color={color} />
    <Label x={x + w / 2} y={y + 28} start={start + 6} size={64} weight={900} color={color}>{title}</Label>
    <Label x={x + w / 2} y={y + 130} start={start + 10} size={58}>{sub}</Label>
  </>
);
const TenScene: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  return (
    <>
      {/* L1 */}
      <Chip x={960} y={170} center start={wf(scene, 0, 'times ten')} end={L2} color={AMB} soft size={60}>× 10 = × 2 × 5</Chip>
      <Bar cx={700} base={640} color={TEAL} n={2} start={wf(scene, 0, 'times ten')} add={wf(scene, 0, 'one more two')} end={L2} />
      <Dot cx={700} y={652} color={TEAL} start={wf(scene, 0, 'times ten')} text="2" end={L2} />
      <Bar cx={1000} base={640} color={AMB} n={2} start={wf(scene, 0, 'times ten')} add={wf(scene, 0, 'one more five')} end={L2} />
      <Dot cx={1000} y={652} color={AMB} start={wf(scene, 0, 'times ten')} text="5" end={L2} />
      <Chip x={1380} y={380} start={wf(scene, 0, 'triple')} end={L2} color={OK} size={60}>count: × 3</Chip>
      {/* L2 */}
      <EqSplit x={960} y={220} center size={84} end={L3} parts={[[T`\dfrac{3}{2}`, wf(scene, 1, 'three over two')], [T`\times \dfrac{3}{2}`, wf(scene, 1, 'times three over two')], [T`= \dfrac{9}{4}`, wf(scene, 1, 'nine over four')]]} />
      <EqSplit x={960} y={480} center size={84} end={L3} lastColor={RED} parts={[[T`\dfrac{9}{4} < 3`, wf(scene, 1, 'less than')]]} />
      {/* L3 */}
      <EqSplit x={960} y={300} center size={84} end={L4} lastColor={OK} parts={[[T`2`, wf(scene, 2, 'doubles')], [T`\times \dfrac{3}{2}`, wf(scene, 2, 'three over two')], [T`= 3`, wf(scene, 2, 'so it')]]} />
      <Label x={720} y={470} start={wf(scene, 2, 'missing')} end={L4} size={48} color={TEAL}>missing prime</Label>
      <Label x={1150} y={470} start={wf(scene, 2, 'exactly once')} end={L4} size={48} color={AMB}>appears once</Label>
      {/* L4 */}
      <CaseCard x={100} y={260} w={800} h={290} start={wf(scene, 3, 'one two')} color={TEAL} title="Case 1" sub={<span>one <span style={{ color: TEAL }}>2</span>, no <span style={{ color: AMB }}>5s</span></span>} />
      <CaseCard x={1020} y={260} w={800} h={290} start={wf(scene, 3, 'one five')} color={AMB} title="Case 2" sub={<span>one <span style={{ color: AMB }}>5</span>, no <span style={{ color: TEAL }}>2s</span></span>} />
    </>
  );
};

// ---------- solution 1: six ----------
const SixScene: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const BASE = 620;
  return (
    <>
      {/* Case 2 (right) */}
      <Grp from={0} dimAt={L3 + 20} dim={0.4}>
        <Card x={960} y={150} w={900} h={690} start={0} color={AMB} />
        <Label x={1410} y={172} start={6} size={56} weight={900} color={AMB}>Case 2: one 5, no 2s</Label>
        <Strike x={1010} y={206} w={800} start={wf(scene, 1, 'impossible')} />
        <Chip x={1410} y={250} center start={wf(scene, 0, 'six')} end={L2} color={VIO} soft size={52}>× 6</Chip>
        <Pair cx={1130} base={BASE} color={TEAL} prime="2" n={1} start={wf(scene, 0, 'no twos')} add={wf(scene, 0, 'double')} />
        <Label x={1130} y={712} start={wf(scene, 0, 'already')} size={48} color={TEAL}>× 2 already</Label>
        <Pair cx={1640} base={BASE} color={VIO} prime="3" n={2} start={wf(scene, 1, 'three\'s')} add={wf(scene, 1, 'more')} />
        <Label x={1640} y={712} start={wf(scene, 1, 'grows')} size={48} color={VIO}>× more than 1</Label>
        <Chip x={1410} y={250} center start={wf(scene, 1, 'impossible')} color={RED} size={50}>more than × 2: impossible</Chip>
      </Grp>
      {/* Case 1 (left) */}
      <Grp from={L3}>
        <Card x={60} y={150} w={900} h={690} start={L3} color={OK} />
        <Label x={510} y={172} start={wf(scene, 2, 'one two')} size={56} weight={900} color={OK}>Case 1: one 2, no 5s</Label>
        <Pair cx={230} base={BASE} color={TEAL} prime="2" n={2} start={wf(scene, 2, 'one two')} add={wf(scene, 2, 'gives')} />
        <EqSplit x={230} y={702} center size={52} parts={[[T`\times \dfrac{3}{2}`, wf(scene, 2, 'three over two')]]} />
        <EqSplit x={510} y={262} center size={60} parts={[[T`2 \div \dfrac{3}{2} =`, wf(scene, 2, 'so the threes')], [T`\dfrac{4}{3}`, wf(scene, 2, 'four over three')]]} lastColor={OK} />
        <Pair cx={740} base={BASE} color={VIO} prime="3" n={3} start={L4} add={wf(scene, 3, 'to four')} />
        <Chip x={740} y={712} center start={wf(scene, 3, 'two threes')} color={VIO} size={52}>two 3s</Chip>
      </Grp>
    </>
  );
};

// ---------- solution 1: form ----------
const Form: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Grp from={0} to={L2}>
        <EqSplit x={100} y={190} size={72} parts={[[gc('2^{1}'), wf(scene, 0, 'two')], [T`\cdot ${vc('3^{2}')}`, wf(scene, 0, 'three')], [T`\cdot ${ac('5^{0}')}`, wf(scene, 0, 'five')], [T`\cdot m`, wf(scene, 0, 'm')]]} />
        <EqSplit x={100} y={340} size={72} parts={[[T`2 \times 3^{2} =`, wf(scene, 0, 'squared')], [T`18`, wf(scene, 0, 'eighteen')]]} lastColor={OK} />
        <EqSplit x={100} y={490} size={80} parts={[[T`n = 18`, wf(scene, 0, 'eighteen')], [T`\times m`, wf(scene, 0, 'leftover')]]} />
        <Chip x={620} y={500} start={wf(scene, 0, 'with no')} color={MET} soft size={52}>no 2, 3 or 5</Chip>
      </Grp>
      <Grp from={L2}>
        <EqSplit x={100} y={200} size={64} parts={[[T`18 \to`, wf(scene, 1, 'eighteen')], [T`6`, wf(scene, 1, 'six')], [T`\text{ divisors}`, wf(scene, 1, 'divisors')]]} />
        <EqSplit x={100} y={340} size={64} parts={[[T`6 \times 18 = 108`, wf(scene, 1, 'one hundred eight')], [T`\to 12`, wf(scene, 1, 'twelve')], [T`\text{ divisors}`, wf(scene, 1, 'twelve')]]} />
        <EqSplit x={100} y={480} size={64} parts={[[T`10 \times 18 = 180`, wf(scene, 1, 'one hundred eighty')], [T`\to 18`, wf(scene, 1, 'eighteen', 0, 0, 1)], [T`\text{ divisors}`, wf(scene, 1, 'eighteen', 0, 0, 1)]]} />
        <Chip x={1330} y={350} start={wf(scene, 1, 'twelve') + 10} color={TEAL} soft size={48}>12 = 2 × 6</Chip>
        <Chip x={1330} y={490} start={wf(scene, 1, 'eighteen', 0, 10, 1)} color={AMB} soft size={48}>18 = 3 × 6</Chip>
        <Chip x={960} y={650} center start={wf(scene, 1, 'works')} color={OK} size={64}>It works! ✓</Chip>
      </Grp>
    </>
  );
};

// ---------- solution 1: count ----------
const Count: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const a = sq(scene, 1, 'one seven eleven thirteen seventeen nineteen twenty-three twenty-nine', 'list');
  const b = sq(scene, 2, 'thirty-one thirty-seven forty-one forty-three forty-seven forty-nine');
  const lit: Record<number, number> = {};
  SURV.slice(0, 8).forEach((n, i) => { lit[n] = a[i]; });
  SURV.slice(8).forEach((n, i) => { lit[n] = b[i]; });
  return (
    <>
      <EqSplit x={100} y={190} size={64} parts={[[T`18 \times m \le`, wf(scene, 0, 'eighteen')], [T`900`, wf(scene, 0, 'nine hundred')]]} />
      <EqSplit x={100} y={310} size={72} parts={[[T`m \le`, wf(scene, 0, 'so')], [T`50`, wf(scene, 0, 'fifty')]]} lastColor={OK} />
      <Grid start={wf(scene, 0, 'fifty')} fadeAt={L2 + 10} lit={lit} />
      <Label x={1560} y={660} start={b[5]} end={L4} size={48} color={C.muted}>49 = 7 × 7</Label>
      <ChoiceRow x={60} y={730} size={48} greenAt={end} />
      <Badge x={460} y={560} value="14" start={end} />
      <Confetti x={460} y={560} start={end} seed={3} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L3}</div>
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const surv = SURV.slice(0, 8);
  const dodge = wf(scene, 1, 'dodge');
  const lit: Record<number, number> = {};
  surv.forEach((n, i) => { lit[n] = dodge + i * 5; });
  const slide = wf(scene, 2, 'ones');
  const six = [1, 7, 11, 13, 17, 19];
  return (
    <>
      <Grid start={0} fadeAt={4} lit={lit} />
      <div style={{ position: 'absolute', left: GX - 8, top: GY - 6, width: 10 * CW + 10, height: 3 * CH + 6, boxSizing: 'border-box', border: `6px solid ${TEAL}`, borderRadius: 24, opacity: ease(useCurrentFrame(), wf(scene, 0, 'pattern'), 10) }} />
      <div style={{ position: 'absolute', left: GX - 8, top: GY + 3 * CH + 2, width: 10 * CW + 10, height: 2 * CH + 4, boxSizing: 'border-box', border: `6px dashed ${AMB}`, borderRadius: 24, opacity: ease(useCurrentFrame(), wf(scene, 2, 'thirty-one'), 10) }} />
      {six.map((n) => <SlideChip key={n} n={n} start={slide} rows={3} />)}
      {/* L1 */}
      <EqSplit x={100} y={200} size={64} end={L2} parts={[[gc('2'), wf(scene, 0, 'two')], [T`\times ${vc('3')}`, wf(scene, 0, 'three')], [T`\times ${ac('5')}`, wf(scene, 0, 'five')], [T`= 30`, wf(scene, 0, 'thirty')]]} />
      <Chip x={100} y={330} start={wf(scene, 0, 'repeats')} end={L2} color={TEAL} soft size={52}>repeats every 30</Chip>
      {/* L2 */}
      <Chip x={100} y={200} start={wf(scene, 1, 'eight')} end={L4} color={TEAL} size={56}>1 to 30: 8 dodge</Chip>
      {/* L3 */}
      <Chip x={100} y={310} start={wf(scene, 2, 'thirty-one')} end={L4} color={AMB} soft size={52}>31 to 50</Chip>
      <Chip x={100} y={420} start={wf(scene, 2, 'add thirty')} end={L4} color={AMB} size={52}>+ 30</Chip>
      <Chip x={100} y={530} start={wf(scene, 2, 'twenty')} end={L4} color={VIO} soft size={52}>from 1 to 20</Chip>
      <Chip x={100} y={640} start={wf(scene, 2, 'six')} end={L4} color={OK} size={56}>6 more</Chip>
      {/* L4 */}
      <Grp from={L4}>
        <EqSplit x={100} y={250} size={92} lastColor={OK} parts={[[T`8 + 6 =`, wf(scene, 3, 'eight plus six')], [T`14`, wf(scene, 3, 'fourteen')]]} />
        <Chip x={100} y={460} start={wf(scene, 3, 'pick')} color={VIO} soft size={50}>long list: repeat every 30</Chip>
      </Grp>
    </>
  );
};

// ---------- traps ----------
const TX0 = 370, TSTEP = 84, TD = 70;
const TChip: React.FC<{ n: number; i: number; y: number; show: number; green?: number; out?: number; back?: number; dimAt?: number }> = ({ n, i, y, show, green = INF, out = INF, back = INF, dimAt = INF }) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  const g = f >= green;
  const gone = f >= out && f < back ? 0.12 : 1;
  const dim = 1 - 0.75 * ease(f, dimAt, 8);
  return (
    <div style={{ position: 'absolute', left: TX0 + i * TSTEP, top: y, width: TD, height: TD, boxSizing: 'border-box', borderRadius: '50%', background: g ? OK : NEU, color: g ? '#fff' : C.ink, border: `3px solid ${g ? OK : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, opacity: ease(f, show, 6) * gone * dim, transform: `scale(${g ? Math.min(1.1, pop(f, green)) : 1})` }}>
      {n}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const y0 = [150, 365, 580];
  const hdr = (val: string, y: number, s: number, yy = 0) => (
    <Chip x={90} y={y + 62 + yy} start={s} color={RED} size={56}>{val}</Chip>
  );
  const cy = (k: number) => y0[k] + 100;
  const primeT = sq(scene, 1, 'seven forty-seven', 'from');
  const cStart = wf(scene, 1, 'only');
  const a2 = wf(scene, 2, 'stopped', 0, 0, 0);
  const b2 = wf(scene, 2, 'stopped', 0, 0, 1);
  const cutX = (k: number) => TX0 + k * TSTEP - 7;
  return (
    <>
      {/* D: 13 */}
      <Grp from={0} dimAt={L2} to={L4}>
        <Card x={60} y={y0[0]} w={1800} h={200} start={0} />
        {hdr('D · 13', y0[0], wf(scene, 0, 'thirteen'))}
        {SURV.map((n, i) => (
          <TChip key={n} n={n} i={i} y={cy(0)} show={wf(scene, 0, 'get')}
            out={n === 1 ? wf(scene, 0, 'one') : n === 49 ? wf(scene, 0, 'forty-nine') : INF}
            back={wf(scene, 0, 'both')} green={n === 1 || n === 49 ? wf(scene, 0, 'both', 0, 6) : INF} />
        ))}
        <Label x={1570} y={y0[0] + 78} center={false} start={wf(scene, 0, 'no', 0, 0, 0)} size={48} color={OK}>no 2, 3, 5</Label>
      </Grp>
      {/* C: 12 */}
      <Grp from={L2} dimAt={L3} to={L4}>
        <Card x={60} y={y0[1]} w={1800} h={200} start={L2} />
        {hdr('C · 12', y0[1], wf(scene, 1, 'twelve'))}
        {SURV.map((n, i) => {
          const pi = SURV.slice(1, 13).indexOf(n);
          const g = pi >= 0 ? primeT[0] + (primeT[1] - primeT[0]) * (pi / 11) : INF;
          return <TChip key={n} n={n} i={i} y={cy(1)} show={L2 + 4} green={g} dimAt={n === 1 || n === 49 ? cStart : INF} />;
        })}
      </Grp>
      {/* A: 10, B: 11 */}
      <Grp from={L3} to={L4}>
        <Card x={60} y={y0[2]} w={1800} h={200} start={L3} />
        {hdr('A · 10', y0[2], wf(scene, 2, 'ten'), -50)}
        {hdr('B · 11', y0[2], wf(scene, 2, 'eleven'), 30)}
        {SURV.map((n, i) => (
          <TChip key={n} n={n} i={i} y={cy(2)} show={L3 + 4} green={i < 10 ? wf(scene, 2, 'ten') + i * 2 : i === 10 ? wf(scene, 2, 'forty-one') : INF}
            dimAt={i >= 11 ? wf(scene, 2, 'forty') : INF} />
        ))}
        <div style={{ position: 'absolute', left: cutX(10), top: y0[2] + 55, width: 0, height: 120, borderLeft: `6px dashed ${RED}`, opacity: ease(useCurrentFrame(), wf(scene, 2, 'forty'), 8) }} />
        <Label x={cutX(10) - 75} y={y0[2] + 6} start={wf(scene, 2, 'forty')} size={48} color={RED}>A: 10</Label>
        <div style={{ position: 'absolute', left: cutX(11), top: y0[2] + 55, width: 0, height: 120, borderLeft: `6px dashed ${RED}`, opacity: ease(useCurrentFrame(), wf(scene, 2, 'forty-one'), 8) }} />
        <Label x={cutX(11) + 75} y={y0[2] + 6} start={wf(scene, 2, 'forty-one')} size={48} color={RED}>B: 11</Label>
      </Grp>
      <div style={{ display: 'none' }}>{a2 + b2}</div>
      {/* L4 */}
      <EqSplit x={100} y={300} size={80} lastColor={OK} parts={[[T`18`, wf(scene, 3, 'eighteen')], [T`\times 50`, wf(scene, 3, 'fifty')], [T`= 900`, wf(scene, 3, 'nine hundred')]]} />
      <Grid start={L4} fadeAt={L4 + 6} rowAt={[L4, L4, L4, L4, wf(scene, 3, 'fifty', 0, 0, 1)]}
        lit={Object.fromEntries(SURV.map((n, i) => [n, n > 40 ? wf(scene, 3, 'fifty', 0, 6 + (i - 10) * 4, 1) : L4 + 10 + i * 2]))} />
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x?: number; y?: number; w: number; m1?: number; m2?: number }> = ({ x, y, w, m1 = INF, m2 = INF }) => (
  <QCard x={x} y={y} w={w} sz={48}>
    How many positive integers {mk(m1, 'n ≤ 1500')} have this property: {mk(m2, '6n has 3 times as many divisors as n, and 15n has twice as many')}?
  </QCard>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={TEAL} size={56}>Your turn!</Chip>
    <VQ y={290} w={1800} m1={wf(scene, 0, 'up to')} m2={wf(scene, 1, 'six n')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={TEAL} size={52}>Your turn!</Chip>
    <VQ y={270} w={1240} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const f = useCurrentFrame();
  const ch = sq(scene, 4, 'one seven eleven thirteen seventeen nineteen');
  const SX = 60, SW = 90;
  return (
    <>
      {/* L1 */}
      <Grp from={0} to={L2}>
        <Chip x={960} y={170} center start={wf(scene, 0, 'triples')} color={VIO} soft size={60}>× 6 → count × 3</Chip>
        <EqSplit x={960} y={300} center size={92} lastColor={OK} parts={[[T`2`, wf(scene, 0, 'missing')], [T`\times \dfrac{3}{2}`, wf(scene, 0, 'appears')], [T`= 3`, wf(scene, 0, 'once')]]} />
        <Label x={640} y={545} start={wf(scene, 0, 'missing')} size={48} color={TEAL}>missing prime</Label>
        <Label x={1330} y={545} start={wf(scene, 0, 'appears')} size={48} color={VIO}>the other appears once</Label>
      </Grp>
      {/* L2 */}
      <Grp from={L2} to={L3}>
        <Chip x={960} y={150} center start={wf(scene, 1, 'doubles')} color={AMB} soft size={60}>× 15 → count × 2</Chip>
        <Card x={100} y={260} w={1720} h={580} start={L2} color={RED} />
        <Label x={960} y={280} start={wf(scene, 1, 'no')} size={56} weight={900} color={RED}>Case: no 3s</Label>
        <Pair cx={560} base={660} color={VIO} prime="3" n={1} start={wf(scene, 1, 'threes')} add={wf(scene, 1, 'alone')} />
        <Label x={560} y={750} start={wf(scene, 1, 'double')} size={48} color={VIO}>× 2 already</Label>
        <Pair cx={1260} base={660} color={AMB} prime="5" n={2} start={wf(scene, 1, 'room')} add={wf(scene, 1, 'fives')} bad />
        <Label x={1260} y={750} start={wf(scene, 1, 'fives')} size={48} color={RED}>no room to grow</Label>
        <Chip x={960} y={400} center start={wf(scene, 1, 'impossible')} color={RED} size={56}>Impossible</Chip>
      </Grp>
      {/* L3 */}
      <Grp from={L3} to={L4}>
        <Card x={100} y={160} w={1720} h={680} start={L3} color={OK} />
        <Label x={960} y={180} start={wf(scene, 2, 'one three')} size={56} weight={900} color={OK}>Case: one 3, no 2s</Label>
        <Pair cx={400} base={570} color={VIO} prime="3" n={2} start={wf(scene, 2, 'one three')} add={wf(scene, 2, 'three', 0, 0, 0)} />
        <EqSplit x={400} y={665} center size={52} parts={[[T`\times \dfrac{3}{2}`, wf(scene, 2, 'three')]]} />
        <Pair cx={1000} base={570} color={AMB} prime="5" n={3} start={wf(scene, 2, 'the fives')} add={wf(scene, 2, 'two fives')} />
        <EqSplit x={1520} y={290} center size={60} parts={[[T`2 \div \dfrac{3}{2} =`, wf(scene, 2, 'the fives')], [T`\dfrac{4}{3}`, wf(scene, 2, 'four over three')]]} lastColor={OK} />
        <Chip x={1520} y={520} center start={wf(scene, 2, 'fives', 0, 0, 1)} color={AMB} size={56}>two 5s</Chip>
      </Grp>
      {/* L4-L6 */}
      <Grp from={L4}>
        <EqSplit x={100} y={170} size={72} parts={[[T`3 \times ${ac('5^{2}')} =`, wf(scene, 3, 'three times five squared')], [T`75`, wf(scene, 3, 'seventy-five')]]} lastColor={OK} />
        <EqSplit x={100} y={290} size={72} parts={[[T`n = 75`, wf(scene, 3, 'seventy-five')], [T`\times m`, wf(scene, 3, 'times m')]]} />
        <EqSplit x={100} y={410} size={72} parts={[[T`75 \times 20 = 1500`, wf(scene, 3, 'twenty')]]} />
        <EqSplit x={100} y={520} size={72} parts={[[T`m \le 20`, wf(scene, 3, 'twenty')]]} />
        <Label x={560} y={530} center={false} start={wf(scene, 3, 'with no')} size={48} color={MET}>no 2, 3, 5</Label>
      </Grp>
      <Grp from={L5}>
        {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
          const k = [1, 7, 11, 13, 17, 19].indexOf(n);
          const lit = k >= 0 ? ch[k] : INF;
          const fade = cop(n) ? 0 : ease(f, L5 + 6 + (n % 5) * 2, 10);
          return (
            <div key={n} style={{ position: 'absolute', left: SX + (n - 1) * SW + 4, top: 640, width: SW - 8, height: 88, boxSizing: 'border-box', borderRadius: 18, background: f >= lit ? OK : '#fff', border: `3px solid ${f >= lit ? OK : C.line}`, color: f >= lit ? '#fff' : C.ink, fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - 0.75 * fade, transform: `scale(${f >= lit ? Math.min(1.08, pop(f, lit)) : 1})` }}>
              {n}
            </div>
          );
        })}
      </Grp>
      <Badge x={1500} y={330} value="6" start={wf(scene, 5, 'six', 0, 2)} />
      <Confetti x={1500} y={330} start={wf(scene, 5, 'six', 0, 2)} seed={9} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L6}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={230} start={wf(scene, 0, 'one more')} end={L2} size={74} weight={900}>One more copy of a prime:</Label>
      <Chip x={960} y={370} center start={wf(scene, 0, 'at most')} end={L2} color={TEAL} size={72}>at most × 2</Chip>
      <Label x={960} y={540} start={wf(scene, 0, 'pin')} end={L2} size={64} weight={800} color={VIO}>Pin each power, then count.</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Happy factoring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-recipe': Recipe,
  'sol1-growth': Growth,
  'sol1-ten': TenScene,
  'sol1-six': SixScene,
  'sol1-form': Form,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the secret number and its two machines. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Double,', 'Then', <span key="u" style={{ color: RED }}>Triple?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
      <div style={{ width: 190, height: 250, boxSizing: 'border-box', background: '#fff', border: `8px solid ${VIO}`, borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: VIO, fontStyle: 'italic', boxShadow: '0 8px 24px rgba(30,40,80,0.15)' }}>n?</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        {[['× 6', '× 2', TEAL], ['× 10', '× 3', AMB]].map(([a, b, col]) => (
          <div key={a} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ background: col, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 64, fontWeight: 900 }}>{a}</div>
            <div style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>→</div>
            <div style={{ border: `7px solid ${col}`, color: col, borderRadius: 999, padding: '0px 22px', fontSize: 72, fontWeight: 900, background: '#fff' }}>{b}</div>
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
