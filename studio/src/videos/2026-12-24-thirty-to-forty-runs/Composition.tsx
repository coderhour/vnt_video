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

export const SLUG = '2026-12-24-thirty-to-forty-runs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
// run colours by length
const TEAL = '#14b8a6';
const PINK = '#ec4899';
const BLUE = '#3b82f6';
const RUNC: Record<number, string> = { 2: TEAL, 3: VIO, 4: BLUE, 5: AMB, 6: PINK, 7: '#84cc16', 8: '#64748b' };

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const VS = (t: React.ReactNode) => <span style={{ color: VIO }}>{t}</span>; // odd
const GS = (t: React.ReactNode) => <span style={{ color: GRN }}>{t}</span>; // even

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
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={`{}${t}{}`} size={size} color={color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- run bars (rows of number tiles) ----------
const runW = (n: number, ts = 84, gap = 6) => n * ts + (n - 1) * gap + 16;
/** A run: a rounded bar of number tiles. `starts[i]` = frame tile i pops in (bar shows from starts[0]). */
const Run: React.FC<{ x: number; y: number; tiles: (string | number)[]; color: string; starts: number[]; ts?: number; gap?: number; end?: number; faded?: boolean; blank?: boolean; slideFrom?: number }> = ({
  x, y, tiles, color, starts, ts = 84, gap = 6, end = INF, faded = false, blank = false, slideFrom = 0,
}) => {
  const f = useCurrentFrame();
  if (f < starts[0] || f >= end) return null;
  const sl = slideFrom ? (1 - ease(f, starts[0], 16)) * slideFrom : 0;
  return (
    <div style={{ position: 'absolute', left: x + sl, top: y, width: runW(tiles.length, ts, gap), height: ts + 16, boxSizing: 'border-box', padding: 8, borderRadius: 22, background: `${color}26`, border: `4px solid ${color}`, display: 'flex', gap, opacity: ease(f, starts[0], 8) * (1 - ease(f, end - 7, 7)) * (faded ? 0.4 : 1) }}>
      {tiles.map((t, i) => (
        <div key={i} style={{ width: ts, height: ts, boxSizing: 'border-box', flex: 'none', borderRadius: 14, background: '#fff', border: `3px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink, transform: `scale(${Math.min(1, pop(f, starts[i]))})`, opacity: f < starts[i] ? 0 : 1 }}>
          {blank ? '' : t}
        </div>
      ))}
    </div>
  );
};
const seq = (n: number, start: number, step: number) => Array.from({ length: n }, (_, i) => start + i * step);

// ---------- number cells: the row of candidates, also the tally board ----------
type At = Record<number, number>;
type MarkAt = { k: number; at: number };
/** Row of number cells. lit / dim / cross = frame per number; `marks` adds a tally area under each number. */
const Cells: React.FC<{ nums: number[]; x: number; y: number; pitch: number; w: number; h: number; fs?: number; start?: number; step?: number; end?: number; lit?: At; dim?: At; cross?: At; marks?: Record<number, MarkAt[]> }> = ({
  nums, x, y, pitch, w, h, fs = 64, start = -99, step = 0, end = INF, lit = {}, dim = {}, cross = {}, marks,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: 1 - ease(f, end - 7, 7) }}>
      {nums.map((n, i) => {
        const s = start + i * step;
        const on = f >= (lit[n] ?? INF);
        const cr = ease(f, cross[n] ?? INF, 10);
        return (
          <div key={n} style={{ position: 'absolute', left: i * pitch, top: 0, width: w, height: marks ? h + 104 : h, boxSizing: 'border-box', borderRadius: 18, background: on ? '#dff7ea' : '#fff', border: `5px solid ${on ? OK : '#cfd4e2'}`, opacity: ease(f, s, 8) * (1 - 0.6 * ease(f, dim[n] ?? INF, 10)), transform: `scale(${on ? 1 + 0.08 * Math.sin(Math.PI * Math.min(1, (f - lit[n]) / 18)) : 1})` }}>
            <div style={{ height: h - 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: C.ink }}>{n}</div>
            {marks && (
              <div style={{ height: 84, display: 'flex', gap: 14, justifyContent: 'center' }}>
                {(marks[n] ?? []).filter((m) => f >= m.at).map((m) => (
                  <div key={m.k} style={{ width: 18, height: 80, borderRadius: 9, background: RUNC[m.k], transform: `scale(${pop(f, m.at)})` }} />
                ))}
              </div>
            )}
            {cr > 0 && (
              <svg width={w} height={h} style={{ position: 'absolute', left: -5, top: -5 }}>
                <line x1={8} y1={h - 8} x2={8 + (w - 16) * cr} y2={h - 8 - (h - 16) * cr} stroke={RED} strokeWidth={8} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const N30 = range(30, 40);
const N20 = range(20, 29);

// ---------- question card and the five choice chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m2?: number; lo?: number; hi?: number }> = ({ x = 60, y = 150, w, sz, start = 0, m1 = INF, m2 = INF, lo = 30, hi = 40 }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many numbers from {lo} to {hi} can be written as the sum of {mk(m1, 'two or more')} consecutive positive integers in {mk(m2, 'exactly one way')}?
    </div>
  );
};
const CHOICES = ['3', '4', '5', '6', '11'];
const CORRECT = 2;
const CW = 220, CG = 20;
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: CG, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === CORRECT && f >= greenAt;
        return (
          <div key={i} style={{ width: CW, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 0', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : MET }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro / question / asked / pause ----------
const ROW = { nums: N30, x: 60, pitch: 164, w: 152 };
const Intro: SceneComponent = ({ scene }) => {
  const one = wf(scene, 0, 'one');
  return (
    <>
      <Cells {...ROW} y={330} h={150} start={one} step={3} fs={72} />
      <Chip x={960} y={570} center start={wf(scene, 0, 'build')} color={VIO} soft size={72}>? + ?</Chip>
      <Chip x={960} y={735} center start={wf(scene, 0, 'just once')} color={VIO} size={56}>just once?</Chip>
    </>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Cells {...ROW} y={330 + 290 * ease(f, 0, 14)} h={150} fs={72} />
      <QCard w={1800} sz={56} start={12} m1={wf(scene, 2, 'two or more')} m2={wf(scene, 2, 'exactly one way')} />
      <ChoiceRow x={60} y={450} start={16} pulses={['three', 'four', 'five', 'six', 'eleven'].map((c) => wf(scene, 3, c))} />
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={60} y={336} />
      <Label x={60} y={482} center={false} size={56} color={VIO} start={wf(scene, 0, 'run')}>run:</Label>
      <Run x={200} y={465} tiles={[4, 5, 6]} color={VIO} starts={[wf(scene, 0, 'four'), wf(scene, 0, 'five'), wf(scene, 0, 'six')]} />
      <div style={{ position: 'absolute', left: 510, top: 468, fontSize: 72, fontWeight: 900, opacity: ease(f, wf(scene, 0, 'fifteen'), 10), whiteSpace: 'nowrap' }}>= 15</div>
      <Chip x={60} y={600} start={wf(scene, 1, 'two or more')} color={VIO} soft>2 or more numbers</Chip>
      <Chip x={640} y={600} start={wf(scene, 1, 'all positive')} color={GRN} soft>all positive</Chip>
      <Chip x={1060} y={600} start={wf(scene, 1, 'exactly')} color={VIO}>exactly 1 run</Chip>
      <Cells {...ROW} y={725} h={110} />
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={440} />
    <Cells nums={N30} x={60} y={600} pitch={113} w={105} h={105} fs={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the tally board ----------
const BY: Record<number, number[]> = { 2: [31, 33, 35, 37, 39], 3: [30, 33, 36, 39], 4: [30, 34, 38], 5: [30, 35, 40], 6: [33, 39], 7: [35], 8: [36] };
/** Marks per number; `when(k, n)` = the frame the run of length k with sum n gets its mark. */
const marksOf = (when: (k: number, n: number) => number) => {
  const out: Record<number, MarkAt[]> = {};
  for (const k of [2, 3, 4, 5, 6, 7, 8]) for (const n of BY[k]) (out[n] ??= []).push({ k, at: when(k, n) });
  return out;
};
const WN: Record<number, string> = { 30: 'thirty', 31: 'thirty-one', 33: 'thirty-three', 34: 'thirty-four', 35: 'thirty-five', 36: 'thirty-six', 37: 'thirty-seven', 38: 'thirty-eight', 39: 'thirty-nine', 40: 'forty' };
const BOARD = { ...ROW, y: 140, h: 96 };

/** Work area for one run length: the first run, the same run slid up by one, and the totals it reaches. */
const LenPanel: React.FC<{ k: number; from: number; to: number; first: number; starts: number[]; second: number; upAt: number; tot: [number, number][] }> = ({ k, from, to, first, starts, second, upAt, tot }) => {
  const f = useCurrentFrame();
  const col = RUNC[k];
  const over = tot[1][0] > 40;
  const x2 = 60 + runW(k) + 24;
  return (
    <Win from={from} to={to}>
      <Chip x={60} y={375} start={from + 4} color={col} size={52}>runs of {k}</Chip>
      <Chip x={420} y={375} start={upAt} color={col} soft size={52}>slide up 1 → total + {k}</Chip>
      <Run x={60} y={482} tiles={range(first, first + k - 1)} color={col} starts={starts} />
      <Label x={x2} y={490} center={false} size={68} weight={900} start={tot[0][1]}>= {tot[0][0]}</Label>
      <Run x={60} y={600} tiles={range(first + 1, first + k)} color={col} starts={seq(k, second, 2)} />
      <Label x={x2} y={608} center={false} size={68} weight={900} start={tot[1][1]}>= {tot[1][0]}{over && <span style={{ color: RED }}> too big</span>}</Label>
      <div style={{ position: 'absolute', left: 60, top: 735, display: 'flex', gap: 22, fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={{ color: MET, opacity: ease(f, tot[0][1], 8) }}>totals:</span>
        {tot.map(([n, at0], i) => (
          <span key={n} style={{ opacity: ease(f, at0, 8), color: n > 40 ? RED : C.ink }}>{i > 0 && <span style={{ color: col }}>→ </span>}{n}{n > 40 ? ' ✗' : ''}</span>
        ))}
      </div>
    </Win>
  );
};

const TallyA: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const when = (k: number, n: number) => (k > 5 ? INF : w(k, WN[n])); // runs of length k are read out in line index k
  const tot = (k: number): [number, number][] => BY[k].map((n) => [n, when(k, n)]);
  return (
    <>
      <Cells {...BOARD} start={0} step={2} marks={marksOf(when)} />
      <Win to={at(scene, 1)}>
        <Chip x={960} y={500} center start={w(0, 'each run')} color={VIO} soft size={64}>1 run → 1 tally mark on its total</Chip>
      </Win>
      <LenPanel k={2} from={at(scene, 1)} to={at(scene, 3)} first={15} starts={[w(1, 'fifteen'), w(1, 'sixteen')]} second={w(1, 'slide')} upAt={w(1, 'total')}
        tot={[[31, w(1, 'thirty-one')], [33, w(1, 'two', 0, 1)], [35, w(2, 'thirty-five')], [37, w(2, 'thirty-seven')], [39, w(2, 'thirty-nine')]]} />
      <LenPanel k={3} from={at(scene, 3)} to={at(scene, 4)} first={9} starts={[w(3, 'nine'), w(3, 'through'), w(3, 'eleven')]} second={w(3, 'then')} upAt={w(3, 'up by')} tot={tot(3)} />
      <LenPanel k={4} from={at(scene, 4)} to={at(scene, 5)} first={6} starts={[w(4, 'six'), w(4, 'six', 4), w(4, 'six', 8), w(4, 'nine')]} second={w(4, 'then')} upAt={w(4, 'up by')} tot={tot(4)} />
      <LenPanel k={5} from={at(scene, 5)} to={INF} first={4} starts={[w(5, 'four'), w(5, 'four', 4), w(5, 'four', 8), w(5, 'four', 12), w(5, 'eight')]} second={w(5, 'then')} upAt={w(5, 'up by')} tot={tot(5)} />
    </>
  );
};

const ONLY: [number, string][] = [[31, '15 + 16'], [34, '7 + 8 + 9 + 10'], [37, '18 + 19'], [38, '8 + 9 + 10 + 11'], [40, '6 + 7 + 8 + 9 + 10']];
const TallyB: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const when = (k: number, n: number) => (k < 6 ? -99 : w(k - 6, WN[n]));
  const lit = Object.fromEntries(ONLY.map(([n]) => [n, w(4, WN[n])]));
  return (
    <>
      <Confetti x={1480} y={600} start={end} seed={5} />
      <Cells {...BOARD} marks={marksOf(when)} lit={lit} />
      <LenPanel k={6} from={0} to={at(scene, 1)} first={3} starts={[...seq(5, w(0, 'three'), 2), w(0, 'eight')]} second={w(0, 'next')} upAt={w(0, 'next')} tot={[[33, w(0, 'thirty-three')], [39, w(0, 'thirty-nine')]]} />
      <LenPanel k={7} from={at(scene, 1)} to={at(scene, 2)} first={2} starts={[...seq(6, w(1, 'two'), 1), w(1, 'eight')]} second={w(1, 'next')} upAt={w(1, 'next')} tot={[[35, w(1, 'thirty-five')], [42, w(1, 'forty-two')]]} />
      <LenPanel k={8} from={at(scene, 2)} to={L4} first={1} starts={[...seq(7, w(2, 'one'), 2), w(2, 'eight', 0, 1)]} second={w(2, 'next')} upAt={w(2, 'next')} tot={[[36, w(2, 'thirty-six')], [44, w(2, 'forty-four')]]} />
      <Win from={L4} to={L5}>
        <Chip x={60} y={375} start={L4 + 4} color={MET} size={52}>9 numbers or more</Chip>
        <Run x={60} y={490} tiles={range(1, 9)} color={MET} starts={seq(9, w(3, 'numbers'), 2)} />
        <Label x={60 + runW(9) + 24} y={498} center={false} size={68} weight={900} start={w(3, 'forty-five')}>= 45 <span style={{ color: RED }}>too big</span></Label>
        <Chip x={60} y={660} start={w(3, 'done')} color={OK} size={56}>the board is done ✓</Chip>
      </Win>
      <Win from={L5}>
        <Chip x={1240} y={400} start={w(4, 'exactly')} color={VIO} size={52}>exactly 1 mark</Chip>
        {ONLY.map(([n, sum], i) => (
          <Label key={n} x={80} y={364 + i * 72} center={false} size={56} weight={900} start={w(4, WN[n])}>{n} = {sum}</Label>
        ))}
        <Chip x={1240} y={560} start={L6} color={OK} size={84}>5 numbers</Chip>
        <ChoiceRow x={60} y={742} start={L5 + 4} greenAt={w(5, 'choice')} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: twice the total ----------
const RX0 = 790, RW = 1090;
const Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const GAPT = 46, TS = 84, X0 = 200; // tile centres at 250, 380, 510
  const cx = (i: number) => X0 + 8 + 42 + i * (TS + GAPT);
  const l1 = (p: string, sk = 0, nth = 0) => wf(scene, 0, p, sk, 0, nth);
  const four = l1('four'), five = l1('five'), six = l1('six'), back = l1('backwards');
  const ten = wf(scene, 1, 'ten');
  const L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Chip x={60} y={145} start={0} end={at(scene, 1)} color={VIO} soft size={52}>find a rule</Chip>
      <Run x={X0} y={250} tiles={[4, 5, 6]} color={VIO} starts={[four, five, six + 6]} gap={GAPT} />
      <Run x={X0} y={370} tiles={[6, 5, 4]} color={VIO} starts={[back, back + 5, back + 10]} gap={GAPT} slideFrom={300} />
      {/* L2: columns, chips, total */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: cx(i) - 56, top: 238, width: 112, height: 256, boxSizing: 'border-box', borderRadius: 28, border: `5px solid ${AMB}`, opacity: ease(f, ten + i * 8, 8) }} />
      ))}
      <Label x={cx(0)} y={178} start={w(1, 'first')} size={48} color={GRN}>first</Label>
      <Label x={cx(2)} y={178} start={w(1, 'last')} size={48} color={GRN}>last</Label>
      {[0, 1, 2].map((i) => (
        <Chip key={i} x={cx(i)} y={505} center start={ten + i * 8} color={AMB} size={52}>10</Chip>
      ))}
      <EqSplit x={60} y={615} parts={[[T`3 \times 10 =`, w(1, 'three columns')], [T`30`, w(1, 'thirty')]]} />
      <EqSplit x={60} y={705} parts={[[T`30 = 2 \times`, w(1, 'twice')], [T`15`, w(1, 'fifteen', 0, 4)]]} />
      {/* rule card */}
      <Card x={RX0} y={150} w={RW} h={690} start={L3 - 4} color={GRN} />
      <EqSplit x={RX0 + 30} y={190} size={56} parts={[[T`\text{count} \times`, w(2, 'count')], [T`(\text{first} + \text{last})`, w(2, 'first')], [T`= 2 \times \text{total}`, w(2, 'twice')]]} gap={10} />
      <EqSplit x={RX0 + 30} y={270} size={56} parts={[[T`\text{first} + \text{last}`, w(3, 'first')], [T`= 2 \times \text{first}`, w(3, 'twice')]]} gap={10} />
      <EqSplit x={RX0 + 330} y={345} size={56} parts={[[T`+ (\text{count} - 1)`, w(3, 'plus', 0, 0, 1)]]} gap={10} />
      <Label x={RX0 + 30} y={440} center={false} size={48} start={w(3, 'odd')}>count {VS(3)} (odd): first + last = {GS(10)} (even)</Label>
      <Label x={RX0 + 30} y={505} center={false} size={48} start={w(3, 'even')}>count {GS(2)} (even): first + last = {VS(15)} (odd)</Label>
      <Run x={RX0 + 30} y={570} tiles={[7, 8]} color={TEAL} ts={64} starts={[w(3, 'even', 0, 6), w(3, 'even', 0, 12)]} />
      <EqSplit x={RX0 + 30} y={655} size={56} parts={[[T`\text{first} + \text{last}`, w(4, 'first')], [T`\ge \text{count} + 1`, w(4, 'at')]]} gap={10} />
      <Chip x={RX0 + 30} y={738} start={w(4, 'smaller')} color={GRN} size={48}>count = the SMALLER factor</Chip>
    </>
  );
};

// ---------- solution 2: splits ----------
const SplitCard: React.FC<{ y: number; count: number; ends: number; run: number[]; color: string; start: number; runStarts: number[]; ring: number; grey?: boolean; strikeAt?: number; proof?: Part[] }> = ({
  y, count, ends, run, color, start, runStarts, ring, grey = false, strikeAt = INF, proof,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const oddIsCount = count % 2 === 1;
  const ringP = ease(f, ring, 8);
  const R = (v: number, odd: boolean) => (
    <span style={{ color: odd ? VIO : GRN, padding: '0 14px', borderRadius: 999, border: `5px solid ${odd ? `rgba(245,159,10,${ringP})` : 'transparent'}` }}>{v}</span>
  );
  return (
    <div style={{ position: 'absolute', left: 520, top: y, width: 1360, height: 92, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `4px solid ${grey ? '#cfd4e2' : color}`, display: 'flex', alignItems: 'center', gap: 16, padding: '0 28px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (grey ? 0.55 : 1), transform: `scale(${Math.min(1, pop(f, start))})`, transformOrigin: '0 50%' }}>
      {R(count, oddIsCount)}
      <span>×</span>
      {R(ends, !oddIsCount)}
      <span style={{ color: MET }}>→</span>
      <Inline>
        <RunInline tiles={run} color={color} starts={runStarts} />
      </Inline>
      {proof && <EqSplit x={716} y={2} size={56} gap={2} parts={proof} />}
      {grey && f >= strikeAt && <span style={{ color: RED, fontSize: 48, marginLeft: 20 }}>too short</span>}
      {grey && f >= strikeAt && <div style={{ position: 'absolute', left: 24, top: 40, width: 360 * ease(f, strikeAt, 12), height: 9, borderRadius: 5, background: RED }} />}
    </div>
  );
};
const Inline: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ display: 'flex', alignItems: 'center' }}>{children}</div>;
const RunInline: React.FC<{ tiles: number[]; color: string; starts: number[] }> = ({ tiles, color, starts }) => {
  const f = useCurrentFrame();
  const ts = 62;
  return (
    <div style={{ display: 'flex', gap: 6, padding: 6, borderRadius: 18, background: `${color}26`, border: `3px solid ${color}` }}>
      {tiles.map((t, i) => (
        <div key={i} style={{ width: ts, height: ts, boxSizing: 'border-box', borderRadius: 12, background: '#fff', border: `3px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink, opacity: f < starts[i] ? 0 : 1, transform: `scale(${Math.min(1, pop(f, starts[i]))})` }}>{t}</div>
      ))}
    </div>
  );
};

const Splits: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const s3 = w(3, 'too short'), L6 = at(scene, 5);
  const proof = (gap: string, first: number): Part[] => [[T`(${gap}`, w(2, 'gap')], [T`+ 1)`, w(2, 'plus')], [T`\div 2`, w(2, 'half')], [T`= ${first}`, w(2, 'first')]];
  const odd4 = w(4, 'odd');
  return (
    <>
      <Label x={60} y={180} center={false} size={180} weight={900} start={w(0, 'thirty')}>30</Label>
      <Chip x={60} y={392} start={0} end={L6} color={VIO} soft>every run of 15</Chip>
      <EqSplit x={520} y={150} parts={[[W('30 ='), w(0, 'thirty')], [VS('odd'), w(0, 'odd')], [W('×'), w(0, 'times')], [GS('even'), w(0, 'even')]]} />
      <SplitCard y={250} count={2} ends={15} run={[7, 8]} color={TEAL} start={w(1, 'two')} runStarts={[w(1, 'seven'), w(1, 'eight')]} ring={odd4 + 8} proof={proof('15 - 2', 7)} />
      <SplitCard y={354} count={3} ends={10} run={[4, 5, 6]} color={VIO} start={w(1, 'three')} runStarts={[w(1, 'four'), w(1, 'five'), w(1, 'six')]} ring={odd4 + 16} proof={proof('10 - 3', 4)} />
      <SplitCard y={458} count={5} ends={6} run={[1, 2, 3, 4, 5]} color={AMB} start={w(1, 'five', 0, 0, 1)} runStarts={seq(5, w(1, 'one'), 4)} ring={odd4 + 24} proof={proof('6 - 5', 1)} />
      <SplitCard y={562} count={1} ends={30} run={[15]} color={MET} start={w(3, 'one')} runStarts={[w(3, 'fifteen')]} ring={odd4 + 32} grey strikeAt={s3} />
      <Chip x={60} y={500} start={w(3, 'three runs')} color={GRN} size={48}>15 has 3 runs</Chip>
      {/* L5: collect the odd divisors */}
      <EqSplit x={520} y={676} size={62} parts={[[W('odd divisors of 15:'), w(4, 'divisor')], [vc('1,'), w(4, 'divisor', 0, 2)], [vc('3,'), w(4, 'divisor', 0, 8)], [vc('5,'), w(4, 'divisor', 0, 14)], [vc('15'), w(4, 'fifteen')]]} gap={18} />
      <Chip x={1150} y={150} start={w(2, 'gap')} end={w(4, 'runs equal')} color={GRN} soft size={48}>first = (gap + 1) ÷ 2</Chip>
      <Chip x={1150} y={150} start={w(4, 'runs equal')} color={VIO} soft size={48}>runs = (odd divisors) − 1</Chip>
      {/* L6 */}
      <EqSplit x={60} y={380} size={64} parts={[[W('= '), L6 + 2], [<span key="two" style={{ opacity: 0.35 }}>2 ×</span>, L6 + 4], [W('15'), L6 + 6]]} />
      <EqSplit x={520} y={756} size={62} parts={[[W('odd divisors of 30:'), w(5, 'odd')], [vc('1,'), w(5, 'divisors', 0, 4)], [vc('3,'), w(5, 'divisors', 0, 10)], [vc('5,'), w(5, 'divisors', 0, 16)], [vc('15'), w(5, 'fifteen')], [<span key="ok" style={{ color: OK }}>= same ✓</span>, w(5, 'fifteen', 0, 12)]]} gap={18} />
      <Label x={60} y={620} center={false} w={360} size={48} color={GRN} start={w(5, 'twos')}>twos never add a run</Label>
    </>
  );
};

// ---------- solution 2: halve until odd ----------
/** a → b → c, each number fading in at its own frame. `tail` = a note after the last one. */
const Chain: React.FC<{ x: number; y: number; nums: number[]; at: number[]; color?: string; tail: string; tailAt: number }> = ({ x, y, nums, at: ats, color = OK, tail, tailAt }) => {
  const f = useCurrentFrame();
  if (f < ats[0]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', fontSize: 60, fontWeight: 900, lineHeight: 1.2 }}>
      {nums.map((n, i) => (
        <span key={i} style={{ opacity: ease(f, ats[i], 8), color: i === nums.length - 1 && f >= tailAt ? color : C.ink }}>{i > 0 && <span style={{ color: MET }}>→ </span>}{n}</span>
      ))}
      <span style={{ color, fontSize: 52, alignSelf: 'center', marginLeft: 12, opacity: ease(f, tailAt, 8) }}>{tail}</span>
    </div>
  );
};

const Halve: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const end = lineEnd(scene, 5);
  const Y = [335, 425, 515, 605, 695];
  const bad = w(4, 'none'), all = w(3, 'all');
  return (
    <>
      <EqSplit x={60} y={145} size={72} gap={20} parts={[[W('1 run →'), w(0, 'one')], [W('2 odd divisors:'), w(0, 'two')], [VS('1'), w(0, 'one', 0, 1)], [W('and'), w(0, 'and')], [VS('an odd prime'), w(0, 'odd', 0, 1)]]} />
      <Cells {...ROW} y={480} h={150} fs={72} end={at(scene, 2)} />
      <Chip x={60} y={225} start={w(1, 'halve')} color={GRN} size={52}>÷ 2 until it's odd</Chip>
      <Chip x={620} y={225} start={w(1, 'if')} color={GRN} soft size={52}>prime left? it counts</Chip>
      <Chain x={60} y={Y[0]} nums={[31]} at={[w(2, 'thirty-one')]} tail="prime ✓" tailAt={w(2, 'prime')} />
      <Chain x={60} y={Y[1]} nums={[37]} at={[w(2, 'thirty-seven')]} tail="prime ✓" tailAt={w(2, 'prime')} />
      <Chain x={60} y={Y[2]} nums={[34, 17]} at={[w(2, 'thirty-four'), w(2, 'seventeen')]} tail="prime ✓" tailAt={w(2, 'seventeen', 10)} />
      <Chain x={60} y={Y[3]} nums={[38, 19]} at={[w(2, 'thirty-eight'), w(2, 'nineteen')]} tail="prime ✓" tailAt={w(2, 'nineteen', 10)} />
      <Chain x={60} y={Y[4]} nums={[40, 20, 10, 5]} at={[w(3, 'forty'), w(3, 'twenty'), w(3, 'ten'), w(3, 'five')]} tail="prime ✓" tailAt={w(3, 'prime')} />
      <Chain x={880} y={Y[0]} nums={[32, 16, 8, 4, 2, 1]} at={[w(3, 'thirty-two'), w(3, 'halves', 0, 1), all, all + 5, all + 10, w(3, 'one')]} color={RED} tail="0 runs" tailAt={w(3, 'no')} />
      <Chain x={880} y={Y[1]} nums={[30, 15]} at={[w(4, 'rest'), w(4, 'fifteen')]} color={RED} tail="= 3 × 5" tailAt={bad} />
      <Chain x={880} y={Y[1] + 80} nums={[33]} at={[w(4, 'thirty-three')]} color={RED} tail="= 3 × 11" tailAt={bad} />
      <Chain x={880} y={Y[1] + 160} nums={[35]} at={[w(4, 'thirty-five')]} color={RED} tail="= 5 × 7" tailAt={bad} />
      <Chain x={880} y={Y[1] + 240} nums={[36, 18, 9]} at={[w(4, 'nine', -8), w(4, 'nine', -4), w(4, 'nine')]} color={RED} tail="= 3 × 3" tailAt={bad} />
      <Chain x={880} y={Y[1] + 320} nums={[39]} at={[w(4, 'thirty-nine')]} color={RED} tail="= 3 × 13" tailAt={bad} />
      <Chip x={1480} y={445} start={bad} color={RED} soft size={52}>not prime ✗</Chip>
      <Chip x={1450} y={570} start={w(5, 'five')} color={OK} size={64}>5 numbers</Chip>
      <Chip x={1370} y={750} start={w(5, 'list')} color={VIO} soft size={48}>good for long lists</Chip>
      <Chime start={w(5, 'again', 20)} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; letter: string; value: string; noteAt: number; note: string; children: React.ReactNode }> = ({ x, y, start, letter, value, noteAt, note, children }) => (
  <>
    <Card x={x} y={y} w={890} h={285} start={start} color={RED} />
    <Label x={x + 36} y={y + 24} center={false} size={60} weight={900} start={start}><span style={{ color: MET }}>{letter}</span> {value}</Label>
    <Label x={x + 200} y={y + 30} center={false} size={50} color={RED} weight={900} start={noteAt}>{note}</Label>
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const XA = 60, XB = 970, Y1 = 250, Y2 = 560;
  const skip = { 31: w(0, 'thirty-one'), 37: w(0, 'thirty-seven') };
  const cross = Object.fromEntries([30, 32, 33, 35, 36, 39].map((n, i) => [n, w(3, 'six') + i * 5]));
  return (
    <>
      <ChoiceRow x={60} y={145} greenAt={-60} pulses={[at(scene, 0), at(scene, 1), -99, at(scene, 2), at(scene, 3)]} />
      <TrapCard x={XA} y={Y1} start={at(scene, 0)} letter="A" value="3" noteAt={w(0, 'skipped')} note="skipped the primes">
        <Cells nums={[31, 34, 37, 38, 40]} x={XA + 36} y={Y1 + 140} pitch={164} w={150} h={105} start={w(0, 'three')} dim={skip} cross={skip} />
      </TrapCard>
      <TrapCard x={XB} y={Y1} start={at(scene, 1)} letter="B" value="4" noteAt={w(1, 'halved')} note="halved only once">
        <Chain x={XB + 36} y={Y1 + 145} nums={[40, 20]} at={[w(1, 'forty'), w(1, 'twenty')]} color={RED} tail="stopped too soon ✗" tailAt={w(1, 'lose')} />
      </TrapCard>
      <TrapCard x={XA} y={Y2} start={at(scene, 2)} letter="D" value="6" noteAt={w(2, 'thirty-two')} note="counted 32">
        <Eq x={XA + 36} y={Y2 + 110} start={w(2, 'all twos')} tex={T`32 = 2 \times 2 \times 2 \times 2 \times 2`} size={60} />
        <Label x={XA + 36} y={Y2 + 200} center={false} size={52} color={RED} weight={900} start={w(2, 'no')}>all twos: 0 runs</Label>
      </TrapCard>
      <TrapCard x={XB} y={Y2} start={at(scene, 3)} letter="E" value="11" noteAt={w(3, 'every')} note="counted them all">
        <Cells nums={N30} x={XB + 28} y={Y2 + 115} pitch={76} w={71} h={78} fs={48} start={w(3, 'thirty')} step={2} cross={cross} />
        <Label x={XB + 36} y={Y2 + 208} center={false} size={50} color={RED} weight={900} start={w(3, "don't")}>6 don't have exactly 1 run</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={145} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard w={1800} sz={56} y={255} lo={20} hi={29} />
    <Cells nums={N20} x={60} y={580} pitch={181} w={168} h={150} fs={72} start={wf(scene, 0, 'twenty')} step={2} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={145} start={0} color={GRN} size={52}>Your turn!</Chip>
    <QCard w={1240} sz={48} y={255} lo={20} hi={29} />
    <Cells nums={N20} x={60} y={600} pitch={124} w={114} h={110} fs={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const end = lineEnd(scene, 3);
  const Y = [310, 405, 500, 595];
  const XB = 700, XC = 1310, out = w(2, 'not');
  const lit = { 20: w(0, 'five', 10), 22: w(0, 'eleven', 10), 24: w(0, 'three', 10), 26: w(1, 'thirteen', 10), 28: w(1, 'seven', 10), 23: w(1, 'prime'), 29: w(1, 'prime') };
  const gone = { 21: out, 25: out, 27: out };
  return (
    <>
      <Confetti x={960} y={740} start={end} seed={7} />
      <Cells nums={N20} x={60} y={145} pitch={181} w={168} h={110} lit={lit} dim={gone} cross={gone} />
      <Chain x={60} y={Y[0]} nums={[20, 10, 5]} at={[w(0, 'twenty'), w(0, 'leaves'), w(0, 'five')]} tail="✓" tailAt={lit[20]} />
      <Chain x={60} y={Y[1]} nums={[22, 11]} at={[w(0, 'twenty-two'), w(0, 'eleven')]} tail="✓" tailAt={lit[22]} />
      <Chain x={60} y={Y[2]} nums={[24, 12, 6, 3]} at={[w(0, 'twenty-four'), w(0, 'leaves', 0, 2), w(0, 'leaves', 8, 2), w(0, 'three')]} tail="✓" tailAt={lit[24]} />
      <Chain x={XB} y={Y[0]} nums={[26, 13]} at={[w(1, 'twenty-six'), w(1, 'thirteen')]} tail="✓" tailAt={lit[26]} />
      <Chain x={XB} y={Y[1]} nums={[28, 14, 7]} at={[w(1, 'twenty-eight'), w(1, 'leaves', -8, 1), w(1, 'seven')]} tail="✓" tailAt={lit[28]} />
      <Chain x={XB} y={Y[2]} nums={[23]} at={[w(1, 'twenty-three')]} tail="prime ✓" tailAt={lit[23]} />
      <Chain x={XB} y={Y[3]} nums={[29]} at={[w(1, 'twenty-nine')]} tail="prime ✓" tailAt={lit[29]} />
      <Chain x={XC} y={Y[0]} nums={[21]} at={[w(2, 'twenty-one')]} color={RED} tail="= 3 × 7 ✗" tailAt={out} />
      <Chain x={XC} y={Y[1]} nums={[25]} at={[w(2, 'twenty-five')]} color={RED} tail="= 5 × 5 ✗" tailAt={out} />
      <Chain x={XC} y={Y[2]} nums={[27]} at={[w(2, 'twenty-seven')]} color={RED} tail="= 3 × 9 ✗" tailAt={out} />
      <Chip x={960} y={705} center start={w(3, 'seven')} color={OK} size={84}>7 numbers ✓</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <Card x={300} y={190} w={1320} h={150} start={0} color={GRN} />
      <Eq x={960} y={212} center start={0} tex={T`\text{runs} = (\text{odd divisors}) - 1`} size={76} />
      <Chip x={960} y={560} center start={w(1, 'take')} color={GRN} size={64}>÷ 2 until it's odd</Chip>
      <Chip x={960} y={690} center start={w(1, 'odd')} color={VIO} size={64}>an odd prime is left</Chip>
      <Chip x={960} y={430} center start={w(1, 'exactly')} color={OK} soft size={64}>exactly 1 run</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Test today's date tonight. Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-board': TallyA,
  'sol1-board2': TallyB,
  'sol2-rows': Rows,
  'sol2-splits': Splits,
  'sol2-halve': Halve,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the eleven numbers over empty tally frames, plus a "?". No marks, no lit cell.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Spot the', <span key="u" style={{ color: RED }}>Loners</span>]}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 150px)', gap: 18 }}>
      {[...N30, '?'].map((n) => (
        <div key={n} style={{ height: 178, boxSizing: 'border-box', borderRadius: 22, background: n === '?' ? VIO : '#fff', border: `6px solid ${n === '?' ? VIO : '#cfd4e2'}`, color: n === '?' ? '#fff' : C.ink, fontSize: n === '?' ? 130 : 76, fontWeight: 900, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
          {n}
          {n !== '?' && <div style={{ width: 104, height: 54, marginTop: 10, borderRadius: 12, border: '5px dashed #aab2c8', boxSizing: 'border-box' }} />}
        </div>
      ))}
    </div>
  </ThumbFrame>
);
