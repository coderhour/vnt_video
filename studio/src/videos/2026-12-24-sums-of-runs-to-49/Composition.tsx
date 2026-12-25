import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-sums-of-runs-to-49';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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

const PINK = '#e0559a';
const TEAL = '#14a3b8';
/** Colour of each run length on the board. */
export const RUN = { 2: C.primary, 3: C.violet, 4: C.blue, 5: C.amber, 7: PINK, 8: TEAL } as Record<number, string>;

// Same numbers as verify.py: the sums each run length adds that no shorter run made.
const sumsOf = (len: number, max = 49) =>
  range(49)
    .map((a) => len * (a + 1) + (len * (len - 1)) / 2)
    .filter((s) => s <= max);
export const NEW: Record<number, number[]> = {};
{
  const seen = new Set<number>();
  for (let len = 2; len <= 10; len++) {
    NEW[len] = sumsOf(len).filter((s) => !seen.has(s));
    sumsOf(len).forEach((s) => seen.add(s));
  }
}
export const FAILS = [1, 2, 4, 8, 16, 32];

// ---------- small building blocks ----------

/** A maths line placed absolutely. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 54, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A number tile. */
const Chip: React.FC<{ x: number; y: number; n: number | string; color?: string; filled?: boolean; size?: number; style?: React.CSSProperties }> = ({ x, y, n, color = C.ink, filled = false, size = 88, style }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: size,
      height: size,
      borderRadius: 16,
      background: filled ? color : C.card,
      border: `5px solid ${color}`,
      color: filled ? '#fff' : color,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: size * 0.56,
      fontWeight: 900,
      boxSizing: 'border-box',
      boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
      ...style,
    }}
  >
    {n}
  </div>
);

// ---------- the 1–49 board ----------

const BX = 110;
const BY = 190;
const PITCH = 88;
const CELL = 79;
const cellXY = (n: number) => [BX + ((n - 1) % 10) * PITCH, BY + Math.floor((n - 1) / 10) * PITCH] as const;

type Lit = Record<number, { at: number; color: string }>;
type Pulse = { n: number; at: number; color: string };

const Board: React.FC<{ lit: Lit; pulses?: Pulse[]; failAt?: number[]; amber?: Record<number, number>; opacity?: number }> = ({ lit, pulses = [], failAt = [], amber = {}, opacity = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      {range(49).map((i) => {
        const n = i + 1;
        const [x, y] = cellXY(n);
        const l = lit[n];
        const p = l ? ease(f, l.at, 8) : 0;
        const pop = l ? interpolate(f, [l.at, l.at + 5, l.at + 12], [1, 1.12, 1], clamp) : 1;
        const fail = FAILS.indexOf(n);
        const fp = fail >= 0 ? ease(f, failAt[fail] ?? 1e9, 10) : 0;
        const am = amber[n] === undefined ? 0 : ease(f, amber[n], 10);
        const pulse = pulses.filter((q) => q.n === n).reduce((m, q) => Math.max(m, interpolate(f, [q.at, q.at + 8, q.at + 30, q.at + 40], [0, 1, 1, 0], clamp)), 0);
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: CELL, height: CELL, transform: `scale(${pop * (1 + 0.08 * fp)})` }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 14, background: C.card, border: `3px solid ${C.line}`, boxSizing: 'border-box' }} />
            {l && <div style={{ position: 'absolute', inset: 0, borderRadius: 14, background: l.color, opacity: p }} />}
            {fp > 0 && <div style={{ position: 'absolute', inset: -4, borderRadius: 16, border: `7px solid ${C.red}`, opacity: fp, background: 'rgba(239,67,67,0.10)' }} />}
            {am > 0 && <div style={{ position: 'absolute', inset: -4, borderRadius: 16, border: `7px solid ${C.amber}`, background: '#ffe2a8', opacity: am }} />}
            {pulse > 0 && <div style={{ position: 'absolute', inset: -6, borderRadius: 18, border: `7px solid ${pulses.find((q) => q.n === n)!.color}`, opacity: pulse }} />}
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: am > 0.5 ? C.ink : p > 0.5 ? '#fff' : fp > 0 ? C.red : C.ink }}>{n}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Light up `ns` one after another between frames a and b. */
const sweep = (lit: Lit, ns: number[], a: number, b: number, color: string) =>
  ns.forEach((n, i) => (lit[n] = { at: a + ((b - a) * i) / Math.max(1, ns.length - 1), color }));

const PX = 1010; // right panel

/** One run length on the right panel: label, maths, how many new cells. */
/** Header over the run rows. */
const RunHead: React.FC<{ start: number; opacity?: number }> = ({ start, opacity = 1 }) => {
  const f = useCurrentFrame();
  return (
    <Text x={PX} y={185} w={760} size={48} weight={800} color={C.muted} style={{ ...fadeUp(f, start), opacity: ease(f, start, 14) * opacity }}>
      run length · sums
    </Text>
  );
};

const RunRow: React.FC<{ y: number; len: number; tex: Part[]; count: string; start: number; countAt: number; color?: string; opacity?: number }> = ({ y, len, tex, count, start, countAt, color = RUN[len] ?? C.muted, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <div style={{ width: len > 9 ? 76 : 62, height: 62, borderRadius: 31, background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: len > 9 ? 6 : 20 }}>{len}</div>
      {tex.map(([t, at_], k) => (
        <span key={k} style={{ opacity: ease(f, at_, 8), marginLeft: k ? 6 : 0 }}>
          <Tex tex={t as string} size={56} />
        </span>
      ))}
      <div style={{ position: 'absolute', left: 690, fontSize: 50, fontWeight: 900, color, ...fadeUp(f, countAt, 10) }}>{count}</div>
    </div>
  );
};

// ---------- scenes ----------

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** Choice chips, 52 px. `state` marks one chip wrong or right from a frame; `glow` pulses it. */
const Opts: React.FC<{ x: number; y: number; start: (i: number) => number; wrong?: number[]; right?: number; glow?: number[] }> = ({ x, y, start, wrong = [], right = INF, glow = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26 }}>
      {CHOICES.map((c, i) => {
        const bad = f >= (wrong[i] ?? INF);
        const good = i === 2 && f >= right;
        const g = glow[i] === undefined ? 0 : interpolate(f, [glow[i], glow[i] + 6, glow[i] + 26, glow[i] + 36], [0, 1, 1, 0], clamp);
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10) }}>
            <div style={{ position: 'relative', background: good ? C.green : C.card, color: good ? '#fff' : bad ? C.red : C.ink, borderRadius: 20, border: `5px solid ${bad ? C.red : good ? C.green : g > 0.5 ? C.primary : 'transparent'}`, padding: '10px 28px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${1 + 0.1 * g})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ color: good ? '#fff' : C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
              {c}
              {(bad || good) && <span style={{ marginLeft: 12 }}>{bad ? '✗' : '✓'}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <span style={{ color: C.green, marginRight: 20 }}>✓</span>
      {children}
    </div>
  );
};

// ---------- scenes ----------

const LOOSE: [number, number, number][] = [
  [1, 260, 380], [2, 520, 620], [3, 380, 500], [4, 620, 380], [5, 1180, 600], [6, 1440, 420], [7, 1600, 630], [8, 880, 650], [9, 1300, 330],
];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [four, plus] = sq(scene, 0, 'four plus');
  const join = ease(f, four - 4, 20);
  const pos = (n: number, x: number, y: number) => {
    if (n !== 4 && n !== 5) return [x, y];
    const tx = n === 4 ? 790 : 1030;
    return [x + (tx - x) * join, y + (430 - y) * join];
  };
  return (
    <>
      <Text x={960} y={170} w={1500} size={84} weight={900} align="center" style={fadeUp(f, 0)}>
        Adding neighbors
      </Text>
      {LOOSE.map(([n, x, y], i) => {
        const [px, py] = pos(n, x, y);
        const hot = (n === 4 || n === 5) && join > 0;
        return <Chip key={n} x={px} y={py} n={n} size={110} color={hot ? C.primary : C.muted} filled={hot} style={{ ...fadeUp(f, 2 + i * 3, 10), opacity: ease(f, 2 + i * 3, 10) * (hot ? 1 : 1 - 0.5 * join) }} />;
      })}
      <Text x={965} y={437} w={100} size={76} weight={900} color={C.primary} align="center" style={fadeUp(f, plus)}>+</Text>
    </>
  );
};

export const CHOICES = ['41', '42', '43', '44', '45'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = sq(scene, 3, 'one two three four five');
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 210, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '48px 60px', fontSize: 58, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        How many whole numbers <Mark on={wf(scene, 1, 'from')}>from 1 to 49</Mark> can be written as a sum of{' '}
        <Mark on={wf(scene, 2, 'two')}>two or more consecutive positive</Mark> whole numbers?
      </div>
      <Opts x={467} y={650} start={(i) => 6 + i * 4} glow={glow} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const run = sq(scene, 0, 'four five six');
  const bad = (x: number, y: number, start: number) => (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: 80, fontWeight: 900, color: C.red, ...fadeUp(f, start, 8) }}>✗</div>
  );
  const lone = wf(scene, 1, 'five');
  const zero = wf(scene, 2, 'zero');
  const neg = wf(scene, 2, 'negative');
  return (
    <>
      {[4, 5, 6].map((n, i) => (
        <Chip key={n} x={160 + i * 108} y={210} n={n} color={C.primary} filled style={fadeUp(f, run[i], 8)} />
      ))}
      <Chip x={160} y={400} n={5} color={C.muted} filled style={fadeUp(f, lone, 8)} />
      {bad(280, 392, lone + 10)}
      <Chip x={160} y={590} n="0" color={C.muted} filled style={fadeUp(f, zero, 8)} />
      {bad(268, 582, zero + 8)}
      <Chip x={370} y={590} n="−1" color={C.muted} filled style={fadeUp(f, neg, 8)} />
      {bad(478, 582, neg + 8)}
      <Tick x={720} y={220} start={wf(scene, 0, 'next')}>Consecutive: next to each other</Tick>
      <Tick x={720} y={410} start={wf(scene, 1, 'at least')}>At least two numbers</Tick>
      <Tick x={720} y={600} start={wf(scene, 2, 'positive')}>All positive: no 0, no negatives</Tick>
    </>
  );
};

const makePause = (title: string, sub: string, choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 210, width: 1100, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '40px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.3 }}>{title}</div>
        <div style={{ fontSize: 52, fontWeight: 700, color: C.muted, marginTop: 24, lineHeight: 1.4 }}>{sub}</div>
      </div>
      {choices && <Opts x={100} y={650} start={(i) => 8 + i * 4} />}
      <Countdown scene={scene} seconds={5} x={1540} y={450} tick={TICK} />
    </>
  );
};

const BoardScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit: Lit = {};
  const odds = NEW[2].filter((n) => n !== 3 && n !== 5);
  lit[3] = { at: wf(scene, 1, 'equals three', 1), color: RUN[2] };
  lit[5] = { at: wf(scene, 1, 'equals five', 1), color: RUN[2] };
  sweep(lit, odds, wf(scene, 3, 'lights'), wf(scene, 3, 'forty nine'), RUN[2]);
  sweep(lit, NEW[3], wf(scene, 4, 'every'), wf(scene, 4, 'eight'), RUN[3]);
  sweep(lit, NEW[4], wf(scene, 5, 'ten'), wf(scene, 5, 'seven'), RUN[4]);
  lit[20] = { at: wf(scene, 6, 'twenty'), color: RUN[5] };
  lit[40] = { at: wf(scene, 6, 'forty', 0, 0, 1), color: RUN[5] };
  const pulses: Pulse[] = [
    ...sumsOf(5).map((n, i) => ({ n, at: wf(scene, 6, 'fifteen') + i * 8, color: C.amber })),
    ...sumsOf(6).map((n, i) => ({ n, at: wf(scene, 7, 'odd') + i * 6, color: C.ink })),
  ];
  // the run table fades out over the scene's last 10 frames, so the cut to board2 is not a jump
  const tableOut = fadeTo(f, scene.frames - 10, 0, 10);
  const parity = wf(scene, 2, 'odd');
  return (
    <>
      <Board lit={lit} pulses={pulses} />
      <div style={{ opacity: tableOut }}>
        <RunHead start={wf(scene, 1, 'runs')} />
        <RunRow y={260} len={2} tex={[['1{+}2', wf(scene, 1, 'one')], ['{=}3,', wf(scene, 1, 'equals three', 1)], ['\\;2{+}3', wf(scene, 1, 'two plus')], ['{=}5', wf(scene, 1, 'equals five', 1)]]} count="24 new" start={wf(scene, 1, 'runs', 0, 6)} countAt={wf(scene, 3, 'twenty four')} />
        <Text x={PX + 82} y={335} w={760} size={48} weight={800} color={C.muted} style={{ ...fadeUp(f, parity), opacity: ease(f, parity, 12) * fadeTo(f, at(scene, 4)) }}>
          odd + even = odd
        </Text>
        <RunRow y={400} len={3} tex={[[T`6,\;9,\;12,\;\dots`, 0]]} count="8 new" start={wf(scene, 4, 'three')} countAt={wf(scene, 4, 'eight')} />
        <RunRow y={490} len={4} tex={[[T`10,\;14,\;18,\;\dots`, 0]]} count="7 new" start={wf(scene, 5, 'four')} countAt={wf(scene, 5, 'seven')} />
        <RunRow y={580} len={5} tex={[[T`15,\;\dots,\;45`, 0]]} count="20, 40" start={wf(scene, 6, 'five')} countAt={wf(scene, 6, 'forty', 0, 0, 1)} />
        <RunRow y={670} len={6} tex={[[T`\text{always odd}`, 0]]} count="0 new" color={C.muted} start={wf(scene, 7, 'six')} countAt={wf(scene, 7, 'nothing')} />
      </div>
    </>
  );
};

const LIT_BEFORE: Lit = {};
[2, 3, 4, 5].forEach((len) => NEW[len].forEach((n) => (LIT_BEFORE[n] = { at: -100, color: RUN[len] })));
const LIT_ALL: Lit = { ...LIT_BEFORE, 28: { at: -100, color: RUN[7] }, 44: { at: -100, color: RUN[8] } };

const Board2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t28 = wf(scene, 0, 'twenty eight');
  const t44 = wf(scene, 1, 'forty four');
  const lit: Lit = { ...LIT_BEFORE, 28: { at: t28, color: RUN[7] }, 44: { at: t44, color: RUN[8] } };
  const pulses: Pulse[] = [{ n: 45, at: wf(scene, 2, 'forty five'), color: C.ink }];
  const rowsOut = fadeTo(f, at(scene, 3));
  const dark = sq(scene, 3, 'one two four eight sixteen thirty');
  const stop = wf(scene, 2, 'too big');
  const t43 = wf(scene, 5, 'forty three');
  const tick = wf(scene, 5, 'choice');
  const done = lineEnd(scene, 5);
  return (
    <>
      <Board lit={lit} pulses={pulses} failAt={dark} />
      <RunHead start={0} opacity={rowsOut} />
      <RunRow y={260} len={7} tex={[[T`1+\dots+7`, wf(scene, 0, 'runs')], ['{}=28', t28]]} count="new!" start={wf(scene, 0, 'runs')} countAt={wf(scene, 0, 'new', 0, 0, 0)} opacity={rowsOut} />
      <RunRow y={360} len={8} tex={[[T`2+\dots+9`, wf(scene, 1, 'runs')], ['{}=44', t44]]} count="new!" start={wf(scene, 1, 'runs')} countAt={wf(scene, 1, 'new')} opacity={rowsOut} />
      <RunRow y={460} len={9} tex={[[T`1+\dots+9`, wf(scene, 2, 'runs')], ['{}=45', wf(scene, 2, 'forty five')]]} count="lit" color={C.muted} start={wf(scene, 2, 'runs')} countAt={wf(scene, 2, 'forty five')} opacity={rowsOut} />
      <RunRow y={560} len={10} tex={[[T`1+\dots+10`, wf(scene, 2, 'ten')], ['{}=55', wf(scene, 2, 'fifty five')]]} count="✗" color={C.red} start={wf(scene, 2, 'ten')} countAt={wf(scene, 2, 'fifty five')} opacity={rowsOut} />
      <Text x={PX} y={660} w={700} size={52} weight={900} color={C.red} style={{ ...fadeUp(f, stop), opacity: ease(f, stop, 12) * rowsOut }}>
        Too big for 49. Stop!
      </Text>
      <Text x={PX} y={185} w={760} size={52} weight={900} style={fadeUp(f, dark[0] - 10)}>
        Still dark:
      </Text>
      <div style={{ position: 'absolute', left: PX, top: 265, display: 'flex', gap: 16 }}>
        {FAILS.map((n, i) => (
          <div key={n} style={{ fontSize: 64, fontWeight: 900, color: C.red, minWidth: 90, ...fadeUp(f, dark[i], 8) }}>{n}</div>
        ))}
      </div>
      <Text x={PX} y={380} w={600} size={56} weight={900} color={C.red} style={fadeUp(f, wf(scene, 4, 'six'))}>6 numbers fail</Text>
      <EqSplit x={PX} y={480} size={80} parts={[['49 - 6', wf(scene, 4, 'take')], [T`= \textcolor{#21a355}{43}`, t43]]} />
      <Opts x={335} y={690} start={(i) => at(scene, 4) + i * 3} right={tick} />
      <Answer x={1660} y={500} value="43" chime={CHIME} start={done} />
      <Confetti x={1660} y={500} start={done} seed={7} />
    </>
  );
};

// ---------- blocks ----------

const BW = 100;
const BH = 56;
const BASE = 770;

/** A stack of `n` unit blocks with its bottom-left at (x, bottom). The number sits inside. */
const Stack: React.FC<{ x: number; bottom: number; n: number; color: string; label?: string; opacity?: number }> = ({ x, bottom, n, color, label, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      {range(n).map((i) => (
        <rect key={i} x={x + 3} y={bottom - (i + 1) * BH + 3} width={BW - 6} height={BH - 6} rx={8} fill={color} />
      ))}
      {label !== undefined && (
        <text x={x + BW / 2} y={bottom - BH / 2 + 2} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill="#fff" textAnchor="middle" dominantBaseline="middle">
          {label}
        </text>
      )}
    </g>
  );

/** Position along a hop from a to b (lift, carry, drop). */
const hop = (t: number, a: [number, number], b: [number, number], lift = 120): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(Math.PI * t) * lift];

const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const oddOut = fadeTo(f, at(scene, 4));
  const evenIn = ease(f, at(scene, 4, 0.1), 14);
  // odd run: 4 + 5 + 6, top block of the 6 moves onto the 4
  const ox = [200, 330, 460];
  const mv = [at(scene, 2, 0.15), at(scene, 2, 0.5)] as const;
  const t = interpolate(f, mv, [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
  const landed = f >= mv[1];
  const moving = f >= mv[0] && !landed;
  const [mx, my] = hop(t, [ox[2], BASE - 5 * BH], [ox[0], BASE - 4 * BH]);
  const midLine = ease(f, at(scene, 2, 0.6), 12);
  // even run: 2 3 4 5; the 5 hops onto the 2, then the 4 onto the 3
  const ex = [200, 330, 460, 590];
  const h1 = [at(scene, 5, 0.1), at(scene, 5, 0.35)] as const;
  const h2 = [at(scene, 5, 0.4), at(scene, 5, 0.65)] as const;
  const sm = (a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
  const [p5x, p5y] = hop(sm(...h1), [ex[3], BASE], [ex[0], BASE - 2 * BH], 140);
  const [p4x, p4y] = hop(sm(...h2), [ex[2], BASE], [ex[1], BASE - 3 * BH], 140);
  const parity = ease(f, at(scene, 6, 0.1), 12);
  const ev = (base: string) => (parity > 0.5 ? C.blue : base);
  const od = (base: string) => (parity > 0.5 ? C.amber : base);
  const sevens = ease(f, wf(scene, 5, 'seven'), 10);
  const six = wf(scene, 0, 'those six');
  return (
    <>
      <div style={{ opacity: fadeTo(f, at(scene, 1) - 10, 0, 10) }}>
        <Text x={960} y={320} w={1500} size={64} weight={900} align="center" style={fadeUp(f, 4)}>
          Why can’t a run make these?
        </Text>
        {FAILS.map((n, i) => (
          <Chip key={n} x={540 + i * 144} y={470} n={n} color={C.red} size={120} style={fadeUp(f, six + i * 4, 10)} />
        ))}
      </div>
      <Pill x={130} y={170} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.4)), fontSize: 48 }}>Runs as blocks</Pill>
      <Stage>
        <g opacity={ease(f, at(scene, 1, 0.1), 12) * oddOut}>
          <Stack x={ox[0]} bottom={BASE} n={landed ? 5 : 4} color={C.primary} label={landed ? '5' : '4'} />
          <Stack x={ox[1]} bottom={BASE} n={5} color={C.primary} label="5" />
          <Stack x={ox[2]} bottom={BASE} n={landed || moving ? 5 : 6} color={C.primary} label={landed ? '5' : moving ? '' : '6'} />
          {moving && <rect x={mx + 3} y={my - BH + 3} width={BW - 6} height={BH - 6} rx={8} fill={C.amber} />}
          {landed && <rect x={ox[0] + 3} y={BASE - 5 * BH + 3} width={BW - 6} height={BH - 6} rx={8} fill={C.amber} opacity={fadeTo(f, mv[1] + 40, 0, 20)} />}
          <line x1={ox[0] - 30} x2={ox[2] + BW + 30} y1={BASE - 5 * BH} y2={BASE - 5 * BH} stroke={C.ink} strokeWidth={4} strokeDasharray="12 10" opacity={midLine} />
        </g>
        <g opacity={evenIn}>
          <Stack x={ex[0]} bottom={BASE} n={2} color={ev(C.violet)} label="2" />
          <Stack x={ex[1]} bottom={BASE} n={3} color={od(C.violet)} label="3" />
          <Stack x={p4x} bottom={p4y} n={4} color={ev(C.violet)} label="4" />
          <Stack x={p5x} bottom={p5y} n={5} color={od(C.violet)} label="5" />
          {[0, 1].map((i) => (
            <g key={i} opacity={sevens}>
              <rect x={ex[i] + 10} y={BASE - 7 * BH - 78} width={BW - 20} height={64} rx={32} fill={C.ink} />
              <text x={ex[i] + BW / 2} y={BASE - 7 * BH - 44} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill="#fff" textAnchor="middle" dominantBaseline="middle">7</text>
            </g>
          ))}
        </g>
      </Stage>
      <Text x={ox[2] + BW + 50} y={BASE - 5 * BH - 32} w={300} size={48} weight={800} color={C.muted} style={{ opacity: midLine * oddOut }}>
        middle
      </Text>
      <div style={{ opacity: oddOut }}>
        <Eq x={900} y={200} start={at(scene, 1, 0.3)} size={60} tex="4+5+6" />
        <EqSplit x={900} y={300} size={60} color={C.primary} parts={[[T`= 3 \times 5`, wf(scene, 3, 'three times')], ['= 15', wf(scene, 3, 'fifteen')]]} />
        <Text x={900} y={400} w={600} size={48} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 3, 'length times'))}>
          length × middle
        </Text>
      </div>
      <Eq x={900} y={200} start={at(scene, 4, 0.2)} size={60} tex="2+3+4+5" />
      <EqSplit x={900} y={310} size={60} color={C.violet} parts={[['2+5', wf(scene, 5, 'outside')], ['= 7', wf(scene, 5, 'seven')]]} />
      <EqSplit x={900} y={410} size={60} color={C.violet} parts={[['3+4', wf(scene, 5, 'inside')], ['= 7', wf(scene, 5, 'seven')]]} />
      <div style={{ position: 'absolute', left: 1250, top: 340, fontSize: 48, fontWeight: 800, ...fadeUp(f, at(scene, 6, 0.3)) }}>
        <span style={{ color: C.blue }}>even</span> + <span style={{ color: C.amber }}>odd</span> = odd
      </div>
      <EqSplit x={900} y={540} size={60} parts={[[<span key="p">2 pairs of 7:</span>, at(scene, 6, 0.6)], [T`2 \times 7 = 14`, at(scene, 6, 0.7)]]} />
    </>
  );
};

// ---------- the rule ----------

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const aOut = fadeTo(f, at(scene, 2));
  const bIn = at(scene, 2);
  const card = (x: number, title: string, tex: string, start: number) => (
    <div style={{ position: 'absolute', left: x, top: 170, width: 780, background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 8px 26px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>{title}</div>
      <div style={{ marginTop: 8 }}>
        <Tex tex={tex} size={64} />
      </div>
    </div>
  );
  // 44 = four pairs that each add up to 11: chips 2…9 with nested arcs
  const cx0 = 1010;
  const cp = 104;
  const cy = 640;
  const chipX = (i: number) => cx0 + i * cp;
  const pairCol = [C.primary, C.violet, C.blue, C.amber];
  const pairT = sq(scene, 6, 'two three four five');
  const five = sq(scene, 3, 'five six seven', 'around');
  const use = wf(scene, 8, 'when', 0, 0, 1);
  const headOut = fadeTo(f, at(scene, 8));
  const neg = wf(scene, 4, 'four would');
  return (
    <>
      <div style={{ opacity: aOut }}>
        {card(130, 'odd length', '15 = {\\color{#7b61ff}\\mathbf{3}} \\times 5', wf(scene, 0, 'total'))}
        {card(1010, 'odd pair sum', '14 = 2 \\times {\\color{#7b61ff}\\mathbf{7}}', wf(scene, 0, 'total', 0, 10))}
        <Text x={130} y={390} w={1600} size={52} weight={900} color={C.violet} style={fadeUp(f, wf(scene, 0, 'odd factor'))}>
          Always an odd factor bigger than 1
        </Text>
        <Text x={130} y={480} w={700} size={52} weight={900} style={fadeUp(f, wf(scene, 1, 'powers'))}>
          Powers of 2:
        </Text>
        {FAILS.map((n, i) => (
          <Chip key={n} x={480 + i * 110} y={465} n={n} color={C.red} filled style={fadeUp(f, wf(scene, 1, 'powers') + i * 4, 10)} />
        ))}
        <div style={{ position: 'absolute', left: 130, top: 590, display: 'flex', gap: 50, whiteSpace: 'nowrap', ...fadeUp(f, wf(scene, 1, 'their')) }}>
          <Tex tex={T`1:\ \text{no 2s}`} size={56} />
          <Tex tex={T`2 = 2`} size={56} />
          <Tex tex={T`4 = 2 \cdot 2`} size={56} />
          <Tex tex={T`8 = 2 \cdot 2 \cdot 2`} size={56} />
        </div>
        <div style={{ position: 'absolute', left: 130, top: 680, display: 'flex', gap: 80, whiteSpace: 'nowrap', ...fadeUp(f, wf(scene, 1, 'their', 0, 8)) }}>
          <Tex tex={T`16 = 2 \cdot 2 \cdot 2 \cdot 2`} size={56} />
          <Tex tex={T`32 = 2 \cdot 2 \cdot 2 \cdot 2 \cdot 2`} size={56} />
        </div>
        <Text x={1310} y={480} w={570} size={52} weight={900} color={C.red} style={fadeUp(f, wf(scene, 1, 'only'))}>
          Only odd factor: 1
        </Text>
        <Text x={1310} y={580} w={570} size={52} weight={900} color={C.red} style={fadeUp(f, wf(scene, 1, 'no run'))}>
          ✗ No run makes them
        </Text>
      </div>
      <div style={{ opacity: ease(f, bIn, 12) }}>
        <Text x={130} y={180} w={1700} size={52} weight={900} color={C.violet} style={{ opacity: headOut }}>
          Odd factor bigger than 1 → build a run!
        </Text>
        <Pill x={130} y={170} color={C.violet} style={{ ...fadeUp(f, use), fontSize: 52 }}>
          Use this when the range is too big for a board
        </Pill>
        <div style={{ opacity: fadeTo(f, at(scene, 3) - 10, 0, 10) }}>
          {([[6, 2, 3], [10, 2, 5], [12, 4, 3], [28, 4, 7]] as const).map(([n, a, odd], i) => (
            <Eq key={n} x={330 + (i % 2) * 720} y={400 + Math.floor(i / 2) * 150} size={80} start={wf(scene, 2, 'odd factor') + i * 10} tex={`${n} = ${a} \\times {\\color{#7b61ff}\\mathbf{${odd}}}`} />
          ))}
        </div>
        <EqSplit x={130} y={300} size={60} parts={[['18', wf(scene, 3, 'eighteen')], [T`= 3 \times 6`, wf(scene, 3, 'three times')]]} />
        {[5, 6, 7].map((n, i) => (
          <Chip key={n} x={130 + i * 108} y={420} n={n} color={C.primary} filled={n === 6} style={fadeUp(f, five[i], 10)} />
        ))}
        <Text x={130} y={530} w={700} size={48} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 3, 'three numbers'))}>
          3 numbers around 6
        </Text>
        <EqSplit x={1010} y={300} size={60} parts={[['44', wf(scene, 4, 'forty four')], [T`= 4 \times 11`, wf(scene, 4, 'four times')]]} />
        <div style={{ opacity: fadeTo(f, at(scene, 5)) }}>
          <Text x={1010} y={400} w={860} size={48} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 4, 'eleven', 0, 0, 1))}>
            11 numbers around 4:
          </Text>
          <Text x={1010} y={480} w={860} size={60} weight={900} color={C.red} style={fadeUp(f, neg)}>
            −1, 0, 1, … , 9  ✗
          </Text>
        </div>
        <Text x={1010} y={400} w={860} size={48} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 5, 'four pairs'))}>
          4 pairs, each adding up to 11
        </Text>
        <Stage>
          {range(4).map((i) => {
            const a = chipX(i) + 44;
            const b = chipX(7 - i) + 44;
            const h = 50 + (3 - i) * 32;
            return <path key={i} d={`M ${a} ${cy - 6} C ${a} ${cy - h}, ${b} ${cy - h}, ${b} ${cy - 6}`} fill="none" stroke={pairCol[i]} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, pairT[i], 12)} opacity={f >= pairT[i] ? 1 : 0} />;
          })}
        </Stage>
        {range(8).map((i) => {
          const pair = Math.min(i, 7 - i);
          const on = f >= pairT[pair];
          return <Chip key={i} x={chipX(i)} y={cy} n={i + 2} color={on ? pairCol[pair] : C.muted} filled={on} style={fadeUp(f, wf(scene, 5, 'four pairs') + i * 3, 10)} />;
        })}
        <Eq x={1010} y={755} start={wf(scene, 6, 'through')} size={56} tex="2 + 3 + \dots + 9 = 44" color={C.green} />
        <Text x={130} y={640} w={800} size={52} weight={900} color={C.red} style={fadeUp(f, wf(scene, 7, 'powers'))}>
          Only powers of 2 fail.
        </Text>
        <EqSplit x={130} y={725} size={68} parts={[['49 - 6', wf(scene, 7, 'leaves')], [T`= \textcolor{#21a355}{43}`, wf(scene, 7, 'forty three')]]} />
      </div>
    </>
  );
};

// ---------- traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = wf(scene, 0, 'choice');
  const e = wf(scene, 1, 'choice');
  const b = wf(scene, 2, 'choice');
  const a = wf(scene, 3, 'choice');
  const i = f >= at(scene, 3) ? 3 : f >= at(scene, 2) ? 2 : f >= at(scene, 1) ? 1 : 0;
  const red = (on: Record<number, number>) => FAILS.map((n) => on[n] ?? INF);
  const all = (t: number) => Object.fromEntries(FAILS.map((n) => [n, t]));
  const without = (t: number, skip: number[]) => red(Object.fromEntries(FAILS.filter((n) => !skip.includes(n)).map((n) => [n, t])));
  const lit6 = Object.fromEntries(Object.entries(LIT_BEFORE).map(([n, v]) => [n, v]));
  const cards = [
    { board: <Board lit={LIT_ALL} failAt={without(d, [1])} amber={{ 1: wf(scene, 0, 'forgets') }} />, title: 'Choice D: 44', note: '1 was left out of the fails', noteAt: wf(scene, 0, 'forgets'), tex: '49 - 5 = 44' },
    { board: <Board lit={LIT_ALL} failAt={without(e, [1, 2])} amber={{ 1: wf(scene, 1, 'forgot'), 2: wf(scene, 1, 'two') }} pulses={[{ n: 3, at: wf(scene, 1, 'makes'), color: C.ink }]} />, title: 'Choice E: 45', note: 'forgot 1 and 2', noteAt: wf(scene, 1, 'forgot'), tex: '49 - 4 = 45' },
    { board: <Board lit={LIT_ALL} failAt={red(all(b))} />, title: 'Choice B: 42', note: '64 is past 49', noteAt: wf(scene, 2, 'crossed'), tex: '49 - 7 = 42' },
    { board: <Board lit={lit6} failAt={red(all(a))} amber={{ 28: wf(scene, 3, 'twenty eight'), 44: wf(scene, 3, 'forty four', 0, 0, 0) }} />, title: 'Choice A: 41', note: 'stopped at runs of 6', noteAt: wf(scene, 3, 'stopped'), tex: T`43 - 2 = 41` },
  ];
  const c = cards[i];
  return (
    <>
      {c.board}
      <Text x={PX} y={200} w={860} size={64} weight={900} color={C.red}>{c.title}</Text>
      <Text x={PX} y={320} w={860} size={52} weight={800} style={fadeUp(f, c.noteAt)}>{c.note}</Text>
      <Eq x={PX} y={440} start={c.noteAt + 10} size={72} tex={c.tex} />
      {i === 2 && <Chip x={PX} y={550} n="64" color={C.red} size={96} style={{ ...fadeUp(f, wf(scene, 2, 'sixty four')), borderStyle: 'dashed' }} />}
      {i === 3 && <Text x={PX} y={560} w={860} size={52} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 3, 'miss'))}>misses 28 and 44</Text>}
      <Opts x={335} y={690} start={(k) => 4 + k * 3} wrong={[a, b, INF, d, e]} right={0} />
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const range200 = wf(scene, 0, 'one', 0, 0, 0);
  return (
    <>
      <Pill x={130} y={180} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.1)), fontSize: 52 }}>Your turn!</Pill>
      <Text x={130} y={300} w={1600} size={80} weight={900} style={fadeUp(f, wf(scene, 0, 'same'))}>
        Whole numbers from 1 to 200
      </Text>
      <Text x={130} y={440} w={1500} size={56} weight={700} style={fadeUp(f, wf(scene, 0, 'same'))}>
        How many can be written as a sum of two or more consecutive positive whole numbers?
      </Text>
      <Eq x={130} y={650} start={range200} size={80} tex="1,\; 2,\; 3,\; \dots,\; 200" color={C.violet} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P2 = [1, 2, 4, 8, 16, 32, 64];
  const t = sq(scene, 0, 'one two four eight sixteen thirty sixty');
  const t128 = at(scene, 1);
  const past = wf(scene, 1, 'that\'s');
  const t192 = at(scene, 2, 0.05);
  const done = lineEnd(scene, 2);
  return (
    <>
      <Text x={130} y={180} w={1100} size={56} weight={900} style={fadeUp(f, wf(scene, 0, 'fails'))}>
        The numbers that fail: powers of 2
      </Text>
      {[...P2, 128].map((n, i) => (
        <Chip key={n} x={130 + i * 130} y={290} n={n} color={C.red} filled size={112} style={{ ...fadeUp(f, i < 7 ? t[i] : t128, 10), fontSize: n > 99 ? 52 : 62 }} />
      ))}
      <Text x={1200} y={310} w={600} size={52} weight={800} color={C.muted} style={fadeUp(f, past)}>256 is past 200</Text>
      <Text x={130} y={480} w={700} size={60} weight={900} color={C.red} style={fadeUp(f, wf(scene, 1, 'eight fails'))}>8 numbers fail</Text>
      <EqSplit x={130} y={600} size={88} parts={[['200 - 8', wf(scene, 1, 'take')], [T`= \textcolor{#21a355}{192}`, t192]]} />
      <Answer x={1500} y={640} value="192" chime={CHIME} start={done} />
      <Confetti x={1500} y={640} start={done} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 190, width: 1600, height: 540, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) }}>
        <div style={{ position: 'absolute', left: 70, top: 56, fontSize: 52, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 170, width: 1450, fontSize: 64, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, wf(scene, 0, 'find')) }}>
          Find the numbers that fail: the <span style={{ color: C.red }}>powers of 2</span>.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 380, width: 1450, fontSize: 64, fontWeight: 900, color: C.violet, ...fadeUp(f, wf(scene, 0, 'take')) }}>
          Total − fails = the numbers you can build
        </div>
      </div>
      <SignOff start={at(scene, 1)} text="Happy stacking!" />
      <Confetti x={960} y={380} start={wf(scene, 1, 'happy')} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Whole numbers from 1\u00a0to\u00a049', 'How many are a sum of two or more consecutive positive whole numbers?', true),
  board: BoardScene,
  board2: Board2,
  blocks: Blocks,
  rule: Rule,
  traps: Traps,
  variant: Variant,
  try2: makePause('Whole numbers from 1\u00a0to\u00a0200', 'How many are a sum of two or more consecutive positive whole numbers?', false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Can You', <span style={{ color: C.primary }}>Make 14?</span>]}>
    <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', overflow: 'hidden' }}>
      {([[1, 8, 8], [2, 40, 5], [3, 72, 11], [4, 18, 29], [5, 58, 27], [6, 80, 46], [7, 6, 52], [8, 40, 47], [9, 66, 67]] as const).map(([n, x, y]) => (
        <div key={n} style={{ position: 'absolute', left: `${x}%`, top: `${y * 0.9}%`, width: 96, height: 96, borderRadius: 18, border: `5px solid ${C.violet}`, color: C.violet, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900 }}>{n}</div>
      ))}
      <div style={{ position: 'absolute', left: '14%', bottom: '5%', width: 260, height: 140, borderRadius: 24, border: `8px dashed ${C.primary}`, color: C.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900 }}>14</div>
    </div>
  </ThumbFrame>
);
