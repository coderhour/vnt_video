import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-no-two-prime-split';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const INK = C.ink;
const MET = C.muted;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase). Throws if it is not there. */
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
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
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
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- the maths (same numbers as verify.py) ----------
const isPrime = (n: number) => n > 1 && range(Math.floor(Math.sqrt(n)) + 1).every((d) => d < 2 || n % d);
const PR = range(60).filter(isPrime);
const SUMS = new Set(PR.flatMap((a) => PR.map((b) => a + b)));
const BAD = [1, 2, 3, 11, 17, 23, 27, 29]; // = the n in 1..30 not in SUMS (verify.py)
const FINAL = (a: number, b: number): Ev[] => range(b - a + 1).map((i) => a + i).map((n) => ({ n, at: -999, k: SUMS.has(n) ? 'g' : 'r' }));
const CH = ['5', '6', '7', '8', '9'];

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: col }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={col} /> : t}
          </span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A square number tile. */
const Tile: React.FC<{ x: number; y: number; t: React.ReactNode; start: number; end?: number; color?: string; filled?: boolean; w?: number; h?: number; size?: number; dashed?: boolean; ghostAt?: number; ghostEnd?: number }> = ({
  x, y, t, start, end = INF, color = VIO, filled = false, w = 100, h = 84, size = 52, dashed = false, ghostAt = INF, ghostEnd = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ghost = f >= ghostAt && f < ghostEnd;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, background: filled ? color : '#fff', color: filled ? '#fff' : color, border: `5px ${dashed || ghost ? 'dashed' : 'solid'} ${ghost ? '#c3c8d6' : color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size), fontWeight: 900,
      opacity: ease(f, start, 8) * (ghost ? 0.35 : 1) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.08, pop(f, start))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {t}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the number board ----------
type Ev = { n: number; at: number; k: 'g' | 'r' | 'v' | 'x' };
const Board: React.FC<{ from: number; to: number; x0: number; y0: number; pitch: number; cell: number; font: number; ev?: Ev[]; pulse?: [number, number, string][]; start?: number; end?: number }> = ({
  from, to, x0, y0, pitch, cell, font, ev = [], pulse = [], start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {range(to - from + 1).map((idx) => {
        const n = from + idx;
        const vis = ease(f, start + idx * 0.8, 8);
        if (vis <= 0) return null;
        const e = ev.filter((q) => q.n === n && f >= q.at).sort((a, b) => a.at - b.at).pop();
        const pl = pulse.filter(([m, s]) => m === n && f >= s && f < s + 30);
        const pv = pl.length ? Math.sin((Math.PI * (f - pl[0][1])) / 30) : 0;
        const x = x0 + (idx % 10) * pitch, y = y0 + Math.floor(idx / 10) * pitch;
        const k = e?.k;
        const sc = e ? 1 + 0.14 * Math.max(0, 1 - (f - e.at) / 12) : 1;
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: cell, height: cell, boxSizing: 'border-box', borderRadius: 16, opacity: vis, transform: `scale(${sc * (1 + 0.1 * pv)})`,
            background: k === 'g' ? GRN : k === 'r' ? 'rgba(239,67,67,0.14)' : k === 'v' ? VT : '#fff',
            border: `${k === 'r' ? 6 : 4}px ${k === 'x' ? 'dashed' : 'solid'} ${k === 'g' ? GRN : k === 'r' ? RED : k === 'v' ? VIO : k === 'x' ? MET : C.line}`,
            boxShadow: pv > 0.05 ? `0 0 ${26 * pv}px ${pl[0][2]}` : '0 3px 8px rgba(30,40,80,0.06)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font, fontWeight: 900, color: k === 'g' ? '#fff' : k === 'r' ? RED : k === 'v' ? VIO : k === 'x' ? MET : INK }}>
            {n}
            {k === 'x' && <div style={{ position: 'absolute', left: 6, right: 6, top: cell / 2 - 3, height: 6, borderRadius: 3, background: RED }} />}
          </div>
        );
      })}
    </div>
  );
};
const BIG = { x0: 60, y0: 165, pitch: 112, cell: 104, font: 56 };
const SMALL = { x0: 60, y0: 560, pitch: 84, cell: 78, font: 50 };

/** The "number − 2: prime?" test card. */
const TestCard: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; cue2?: number }> = ({ x, y, start, end = INF, w = 600, cue2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 230, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <Tex tex={T`\text{number} - 2`} size={64} color={INK} />
      <div style={{ opacity: ease(f, cue2 ?? start, 8), fontSize: 60, fontWeight: 900, color: VIO }}>prime?</div>
    </div>
  );
};

// ---------- the question cards ----------
const QCard: React.FC<{ m1?: number; m2?: number; m3?: number; variant?: boolean }> = ({ m1 = -99, m2 = -99, m3 = -99, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 165, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: 48, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      How many whole numbers <Mark on={m1}>{variant ? 'from 31 to 50' : 'from 1 to 30'}</Mark> cannot be written as the <Mark on={m2}>sum of two primes</Mark>?{' '}
      {variant ? 'Again, the' : 'The'} two primes <Mark on={m3}>may be the same</Mark>.
    </div>
  );
};
const ChoiceRow: React.FC<{ y: number; pulses?: number[]; greenAt?: number }> = ({ y, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CH.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tTen = wf(scene, 0, 'ten'), tThree = wf(scene, 0, 'three'), tSeven = wf(scene, 0, 'seven'), tBoth = wf(scene, 0, 'both');
  const tWhich = wf(scene, 0, 'which'), tCant = wf(scene, 0, "can't");
  const Y = 270;
  const prime = (cx: number, s: number) => <Chip x={cx} y={Y + 190} center start={s} color={VIO} size={52}>prime</Chip>;
  return (
    <>
      <Tile x={90} y={Y} w={170} h={150} t="10" start={tTen} color={INK} size={84} />
      <Label x={330} y={Y + 24} start={tTen + 8} size={84}>=</Label>
      <Tile x={400} y={Y} w={150} h={150} t="3" start={tThree} color={GRN} filled size={84} />
      <Label x={600} y={Y + 24} start={tThree + 8} size={84}>+</Label>
      <Tile x={650} y={Y} w={150} h={150} t="7" start={tSeven} color={GRN} filled size={84} />
      {prime(475, tBoth)}{prime(725, tBoth + 12)}
      <Tile x={1010} y={Y} w={170} h={150} t="?" start={tWhich} color={VIO} size={90} />
      <Label x={1250} y={Y + 24} start={tWhich + 4} size={84}>=</Label>
      <Tile x={1320} y={Y} w={150} h={150} t="" start={tWhich + 8} color={MET} dashed />
      <Label x={1520} y={Y + 24} start={tWhich + 10} size={84}>+</Label>
      <Tile x={1570} y={Y} w={150} h={150} t="" start={tWhich + 12} color={MET} dashed />
      {f >= tCant && <div style={{ position: 'absolute', left: 1406, top: Y - 105, fontSize: 280, fontWeight: 900, color: RED, opacity: ease(f, tCant, 8), transform: `scale(${Math.min(1.1, pop(f, tCant))})` }}>✗</div>}
    </>
  );
};

// ---------- question / asked / pause ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['five', 'six', 'seven', 'eight', 'nine'].map((w) => wf(scene, 3, w));
  return (
    <>
      <QCard m1={wf(scene, 1, 'from one')} m2={wf(scene, 2, 'sum')} m3={wf(scene, 2, 'may')} />
      <ChoiceRow y={440} pulses={pulses} />
      <Board from={1} to={30} {...SMALL} start={wf(scene, 1, 'from one')} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const w = sq(scene, 0, 'two two three five seven eleven');
  const ev: Ev[] = [2, 3, 5, 7, 11].map((n, i) => ({ n, at: w[i + 1], k: 'v' }));
  ev.push({ n: 1, at: wf(scene, 0, 'one is not'), k: 'x' });
  const five = wf(scene, 1, 'five plus five');
  return (
    <>
      <QCard m1={-1} m2={-1} m3={-1} />
      <ChoiceRow y={440} />
      <Board from={1} to={30} {...SMALL} ev={ev} />
      <Label x={1600} y={190} start={w[5]} size={52} color={VIO}>2, 3, 5, 7, 11, …</Label>
      <Eq x={1600} y={300} center parts={[[T`5 + 5`, five]]} size={84} color={GRN} />
      <Label x={1600} y={420} start={wf(scene, 1, 'same prime')} w={420} size={50} color={GRN}>same prime twice is fine</Label>
      <Chip x={1600} y={650} center start={wf(scene, 2, "can't")} color={RED} size={52}>count the CAN'Ts</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard m1={-1} m2={-1} m3={-1} />
    <ChoiceRow y={440} />
    <Board from={1} to={30} {...SMALL} />
    <Countdown scene={scene} seconds={5} x={1600} y={570} tick={TICK} />
  </>
);

// ---------- solution 1: even numbers ----------
const SolEven: SceneComponent = ({ scene }) => {
  const L = range(7).map((i) => at(scene, i));
  const ev: Ev[] = [];
  const g = (n: number, a: number) => ev.push({ n, at: a, k: 'g' });
  const [a1, a2, a3] = sq(scene, 1, 'one two three');
  [a1, a2, a3].forEach((a, i) => ev.push({ n: i + 1, at: a + 6, k: 'r' }));
  g(4, wf(scene, 2, 'four is')); g(6, wf(scene, 2, 'six is'));
  const pr = sq(scene, 3, 'five seven eleven thirteen seventeen nineteen twenty', 'add three to');
  const res = [...sq(scene, 4, 'eight ten fourteen sixteen twenty'), wf(scene, 4, 'twenty two'), wf(scene, 4, 'twenty six')];
  [8, 10, 14, 16, 20, 22, 26].forEach((n, i) => g(n, res[i] + 4));
  g(12, wf(scene, 5, 'is twelve', 1)); g(18, wf(scene, 5, 'is eighteen', 1)); g(24, wf(scene, 5, 'is twenty four', 1));
  g(28, wf(scene, 6, 'is twenty eight', 1)); g(30, wf(scene, 6, 'is thirty', 1));
  const sweep = range(14).map((i) => 4 + 2 * i);
  const every = wf(scene, 6, 'every');
  const pulse: [number, number, string][] = sweep.map((n, i) => [n, every + i * 2, GRN]);
  const P3 = [5, 7, 11, 13, 17, 19, 23];
  const row = (y: number, ps: Part[]) => <Eq x={60} y={y} parts={ps} size={64} />;
  return (
    <>
      <Board from={1} to={30} {...BIG} ev={ev} pulse={pulse} />
      <Win from={L[0]} to={L[2]}>{row(620, [[T`2 + 2`, wf(scene, 0, 'two plus two')], [T`= 4`, wf(scene, 0, 'is four')]])}</Win>
      <Eq x={1240} y={150} parts={[[T`4 =`, wf(scene, 2, 'four is')], [T`2 + 2`, wf(scene, 2, 'two plus two')]]} size={64} />
      <Eq x={1240} y={232} parts={[[T`6 =`, wf(scene, 2, 'six is')], [T`3 + 3`, wf(scene, 2, 'three plus three')]]} size={64} />
      <Win from={L[3]}>
        <Eq x={60} y={590} parts={[[T`3 +`, wf(scene, 3, 'add three')]]} size={72} />
        {P3.map((p, i) => <Tile key={p} x={250 + i * 128} y={600} w={112} t={p} start={pr[i]} color={VIO} />)}
        <Label x={190} y={730} start={L[4]} size={60} color={GRN}>=</Label>
        {P3.map((p, i) => <Tile key={p} x={250 + i * 128} y={720} w={112} t={p + 3} start={res[i]} color={GRN} filled />)}
      </Win>
      {([
        ['5 + 7', 5, 'five plus seven', '12', 'is twelve'],
        ['5 + 13', 5, 'five plus thirteen', '18', 'is eighteen'],
        ['5 + 19', 5, 'five plus nineteen', '24', 'is twenty four'],
        ['5 + 23', 6, 'five plus twenty three', '28', 'is twenty eight'],
        ['7 + 23', 6, 'seven plus twenty three', '30', 'is thirty'],
      ] as [string, number, string, string, string][]).map(([sum, li, cue, res2, cue2], i) => (
        <Eq key={sum} x={1240} y={314 + i * 82} parts={[[sum, wf(scene, li, cue)], [`= ${res2}`, wf(scene, li, cue2, 1)]]} size={64} lastColor={GRN} />
      ))}
      <Chip x={1240} y={735} start={every} color={GRN} size={52}>every even one works</Chip>
    </>
  );
};

// ---------- solution 1: odd numbers ----------
const SolOdd: SceneComponent = ({ scene }) => {
  const L = range(8).map((i) => at(scene, i));
  const ev: Ev[] = FINAL(1, 30).filter((e) => e.n % 2 === 0 && e.n >= 4).map((e) => ({ ...e }));
  ev.push(...[1, 2, 3].map((n) => ({ n, at: -999, k: 'r' as const })));
  const okN = [5, 7, 9, 13, 15, 19, 21, 25];
  const okT = [wf(scene, 3, 'five'), wf(scene, 3, 'seven'), wf(scene, 3, 'nine'), wf(scene, 3, 'thirteen'), wf(scene, 3, 'fifteen'), wf(scene, 3, 'nineteen'), wf(scene, 3, 'twenty one'), wf(scene, 3, 'twenty five')];
  okN.forEach((n, i) => ev.push({ n, at: okT[i] + 4, k: 'g' }));
  const left = [3, 5, 7, 11, 13, 17, 19, 23];
  const r1 = [wf(scene, 4, 'eleven leaves'), wf(scene, 4, 'seventeen leaves'), wf(scene, 4, 'twenty three leaves')];
  const r2 = [wf(scene, 5, 'twenty seven leaves'), wf(scene, 5, 'twenty nine leaves')];
  [11, 17, 23].forEach((n, i) => ev.push({ n, at: r1[i] + 4, k: 'r' }));
  [27, 29].forEach((n, i) => ev.push({ n, at: r2[i] + 4, k: 'r' }));
  const bad = (n: number, a: number, b: number, y: number, x: number, rs: number) => (
    <Eq key={n} x={x} y={y} parts={[[`${n} - 2`, a], [`= ${b}`, rs], [<span key="x" style={{ color: RED, fontSize: 64, fontWeight: 900 }}>✗</span>, rs + 10]]} size={64} lastColor={RED} />
  );
  const eight = wf(scene, 7, 'eight');
  const red5 = [11, 17, 23, 27, 29], red3 = [1, 2, 3];
  return (
    <>
      <Board from={1} to={30} {...BIG} ev={ev} />
      <Win from={L[0]} to={L[3]}>
        <Eq x={60} y={530} size={72} parts={[[T`\text{odd sum}`, wf(scene, 0, 'odd sum')], [T`= \text{odd}`, wf(scene, 0, 'one odd')], [T`+ \;\text{even}`, wf(scene, 0, 'one even')]]} />
      </Win>
      <Win from={L[1]} to={L[3]}>
        <Tile x={60} y={690} w={120} h={110} t="2" start={wf(scene, 1, 'is two', 1)} color={VIO} filled size={72} />
        <Label x={235} y={705} start={wf(scene, 1, 'is two', 1)} size={72} center>+</Label>
        <Tile x={290} y={690} w={120} h={110} t="" start={wf(scene, 1, 'must be')} color={MET} dashed />
        <Label x={470} y={710} start={wf(scene, 1, 'must be')} size={52} center={false} color={MET}>an odd prime</Label>
      </Win>
      <TestCard x={1240} y={165} start={wf(scene, 2, 'take away')} cue2={wf(scene, 2, 'a prime is left')} />
      <Chip x={1240} y={410} start={wf(scene, 2, 'number works', 1)} color={GRN} size={52}>prime left: works ✓</Chip>
      <Win from={L[3]} to={L[5]}>
        {okN.map((n, i) => (
          <Eq key={n} x={60 + (i % 4) * 440} y={500 + Math.floor(i / 4) * 80} size={64} parts={[[`${n} - 2 = ${left[i]}`, okT[i] + 8]]} lastColor={GRN} />
        ))}
      </Win>
      <Win from={L[4]} to={L[6]}>
        {bad(11, r1[0], 9, 665, 60, wf(scene, 4, 'leaves nine', 1))}
        {bad(17, r1[1], 15, 665, 640, wf(scene, 4, 'leaves fifteen', 1))}
        {bad(23, r1[2], 21, 665, 1220, wf(scene, 4, 'leaves twenty one', 1))}
        {bad(27, r2[0], 25, 745, 60, wf(scene, 5, 'leaves twenty five', 1))}
        {bad(29, r2[1], 27, 745, 640, wf(scene, 5, 'leaves twenty seven', 1))}
        <Chip x={60} y={550} start={wf(scene, 5, 'none')} color={RED} size={52}>none is prime</Chip>
      </Win>
      <Win from={L[6]}>
        {red5.map((n, i) => <Tile key={n} x={60 + i * 120} y={600} w={108} t={n} start={wf(scene, 6, 'five odd') + i * 3} color={RED} filled />)}
        <Label x={700} y={605} start={wf(scene, 6, 'plus')} size={64} center>+</Label>
        {red3.map((n, i) => <Tile key={n} x={770 + i * 120} y={600} w={108} t={n} start={wf(scene, 6, 'three small') + i * 3} color={RED} filled />)}
        <Eq x={60} y={720} parts={[[T`5 + 3 = \;?`, wf(scene, 6, 'the count')]]} size={84} color={VIO} end={eight} />
        <Eq x={60} y={720} parts={[[T`5 + 3 = 8`, eight]]} size={84} color={GRN} />
      </Win>
      <Badge x={1660} y={630} value="8" start={eight} />
      <Confetti x={1660} y={640} start={eight} seed={5} />
      <Chip x={1660} y={762} center start={wf(scene, 7, 'choice')} color={OK} size={56}>Choice D</Chip>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = range(6).map((i) => at(scene, i));
  const evens = range(14).map((i) => 4 + 2 * i);
  const e1 = wf(scene, 1, 'even numbers');
  const ps = sq(scene, 2, 'three five seven eleven thirteen seventeen nineteen twenty', 'odd prime');
  const P8 = [3, 5, 7, 11, 13, 17, 19, 23];
  const pulse: [number, number, string][] = [
    ...evens.map((n, i): [number, number, string] => [n, e1 + i * 3, GRN]),
    ...P8.map((p, i): [number, number, string] => [p + 2, ps[i] + 6, VIO]),
  ];
  const t29 = wf(scene, 3, 'twenty nine');
  return (
    <>
      <Board from={1} to={30} {...BIG} ev={FINAL(1, 30)} pulse={pulse} />
      <Eq x={60} y={525} size={68} parts={[[T`30 - \text{the ones that work}`, wf(scene, 0, 'take them away')]]} />
      <Eq x={60} y={612} size={68} parts={[[T`\text{even ones:}`, e1], [T`14`, wf(scene, 1, 'fourteen')]]} lastColor={GRN} />
      <Win from={L[2]}>
        <Eq x={60} y={710} size={64} parts={[[T`+ 2 \;\text{to}`, wf(scene, 2, 'add two', 1)]]} />
        {P8.map((p, i) => <Tile key={p} x={300 + i * 112} y={722} w={100} t={p} start={ps[i]} color={VIO} />)}
        <Tile x={300 + 8 * 112} y={722} w={100} t={29} start={t29} color={RED} />
      </Win>
      <Win from={L[3]} to={L[4]}>
        <Eq x={1240} y={190} size={68} parts={[[T`29 + 2`, t29], [T`= 31`, wf(scene, 3, 'thirty one')]]} lastColor={RED} />
        <Label x={1240} y={280} start={wf(scene, 3, 'past thirty')} size={52} color={RED} center={false}>past 30: stop</Label>
      </Win>
      <Eq x={1240} y={370} size={68} parts={[[T`\text{odd ones:}`, wf(scene, 3, 'we stop')], [T`8`, wf(scene, 3, 'eight')]]} lastColor={GRN} />
      <Eq x={1240} y={480} size={68} parts={[[T`14 + 8`, wf(scene, 4, 'fourteen plus eight')], [T`= 22`, wf(scene, 4, 'is twenty two', 1)]]} lastColor={GRN} />
      <Eq x={1240} y={590} size={68} parts={[[T`30 - 22`, wf(scene, 4, 'thirty minus')], [T`= 8`, wf(scene, 4, 'is eight', 1)]]} lastColor={GRN} />
      <Label x={1330} y={690} start={wf(scene, 5, 'when what')} w={550} size={50} color={VIO} center={false}>Easier to list what works? Count that!</Label>
    </>
  );
};

// ---------- traps ----------
const NOTES = ['forgot 1, 2, 3', 'forgot 1, 2', 'forgot only 1', '', 'counted 25 as a fail'];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(4).map((i) => at(scene, i));
  const wrongAt = [wf(scene, 0, 'choice a'), wf(scene, 1, 'choice b'), wf(scene, 2, 'choice c'), INF, wf(scene, 3, 'choice e')];
  const fg = [wf(scene, 0, 'forgot'), wf(scene, 1, 'forgot'), wf(scene, 2, 'forgot')];
  const tiles = [...BAD];
  const ghostSets: [number[], number, number][] = [[[1, 2, 3], fg[0], L[1]], [[1, 2], wf(scene, 1, 'but'), L[2]], [[1], fg[2], L[3]]];
  const e25 = wf(scene, 3, 'counts');
  const but = wf(scene, 3, 'but');
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 175, display: 'flex', gap: 30 }}>
        {CH.map((c, i) => {
          const wrong = f >= wrongAt[i];
          const right = i === 3;
          return (
            <div key={c} style={{ width: 300, ...fadeUp(f, 6 + i * 5, 12) }}>
              <div style={{ height: 190, background: C.card, borderRadius: 28, border: `6px solid ${wrong ? RED : right ? OK : 'transparent'}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.07)', position: 'relative' }}>
                <div style={{ fontSize: 48, fontWeight: 800, color: MET }}>{'ABCDE'[i]}</div>
                <div style={{ fontSize: 100, fontWeight: 900, color: wrong ? RED : right ? OK : INK, lineHeight: 1 }}>{c}</div>
                {(wrong || right) && (
                  <div style={{ position: 'absolute', top: -26, right: -26, width: 64, height: 64, borderRadius: '50%', background: wrong ? RED : OK, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{wrong ? '✗' : '✓'}</div>
                )}
              </div>
              {NOTES[i] && (
                <div style={{ marginTop: 18, fontSize: 48, fontWeight: 800, textAlign: 'center', lineHeight: 1.15, color: RED, ...fadeUp(f, i === 4 ? e25 : fg[i]) }}>{NOTES[i]}</div>
              )}
            </div>
          );
        })}
      </div>
      <Label x={960} y={545} start={20} size={48} color={MET}>the numbers that can't be made</Label>
      {tiles.map((n, i) => {
        const gs = ghostSets.filter(([ns, a, b]) => ns.includes(n) && f >= a && f < b);
        return <Tile key={n} x={480 + i * 118} y={610} w={106} t={n} start={14 + i * 3} color={RED} filled ghostAt={gs.length ? gs[0][1] : INF} ghostEnd={gs.length ? gs[0][2] : INF} />;
      })}
      <Tile x={480 + 8 * 118} y={610} w={106} t={25} start={e25} color={RED} filled end={but + 12} />
      <Tile x={480 + 8 * 118} y={610} w={106} t={25} start={but + 12} color={GRN} filled />
      <Eq x={960} y={715} center size={72} parts={[[T`25 =`, wf(scene, 3, 'is two plus')], [T`2 + 23`, wf(scene, 3, 'two plus twenty three')]]} color={GRN} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard variant m1={wf(scene, 0, 'thirty one')} m2={wf(scene, 1, 'sum')} m3={wf(scene, 1, 'may')} />
    <Board from={31} to={50} x0={60} y0={500} pitch={90} cell={84} font={50} start={wf(scene, 0, 'thirty one')} />
    <Chip x={1330} y={190} start={4} color={VIO} size={56}>Your turn!</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard variant m1={-1} m2={-1} m3={-1} />
    <Board from={31} to={50} x0={60} y0={500} pitch={90} cell={84} font={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={570} tick={TICK} />
  </>
);

/** One split per even number, as asserted in verify.py. */
const SPLITS = [[32, 3, 29], [34, 3, 31], [36, 5, 31], [38, 7, 31], [40, 3, 37], [42, 5, 37], [44, 3, 41], [46, 3, 43], [48, 5, 43], [50, 3, 47]];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = range(6).map((i) => at(scene, i));
  const ev: Ev[] = [];
  const e0 = wf(scene, 0, 'even numbers');
  SPLITS.forEach(([n], i) => ev.push({ n, at: e0 + 4 + i * 3, k: 'g' }));
  const pass = ([[31, 'thirty one'], [33, 'thirty three'], [39, 'thirty nine'], [43, 'forty three'], [45, 'forty five'], [49, 'forty nine']] as [number, string][]).map(([n, p]): [number, number] => [n, wf(scene, 2, p) + 4]);
  pass.forEach(([n, a]) => ev.push({ n, at: a, k: 'g' }));
  const r3 = [wf(scene, 3, 'thirty five leaves'), wf(scene, 3, 'thirty seven leaves')];
  const r4 = [wf(scene, 4, 'forty one leaves'), wf(scene, 4, 'forty seven leaves')];
  [35, 37].forEach((n, i) => ev.push({ n, at: r3[i] + 4, k: 'r' }));
  [41, 47].forEach((n, i) => ev.push({ n, at: r4[i] + 4, k: 'r' }));
  const bad = (n: number, a: number, rs: number, y: number, x: number) => (
    <Eq key={n} x={x} y={y} parts={[[`${n} - 2`, a], [`= ${n - 2}`, rs], [<span key="x" style={{ color: RED, fontSize: 64, fontWeight: 900 }}>✗</span>, rs + 10]]} size={64} lastColor={RED} />
  );
  const four = wf(scene, 5, 'four');
  return (
    <>
      <Board from={31} to={50} {...BIG} ev={ev} />
      <Win from={L[0]} to={L[2]}>
        {SPLITS.map(([n, a, b], i) => (
          <Eq key={n} x={60 + (i % 4) * 450} y={430 + Math.floor(i / 4) * 115} size={60} color={i ? GRN : VIO}
            parts={i ? [[`${n} = ${a} + ${b}`, wf(scene, 0, 'splits') + i * 4]] : [[T`32 =`, wf(scene, 0, 'thirty two')], [T`3 + 29`, wf(scene, 0, 'three plus twenty nine')]]} />
        ))}
      </Win>
      <TestCard x={1240} y={165} start={wf(scene, 1, 'take away')} cue2={wf(scene, 1, 'check')} />
      <Chip x={1240} y={410} start={wf(scene, 2, 'leave a prime')} color={GRN} size={52}>prime left: works ✓</Chip>
      <Win from={L[2]}>
        {pass.map(([n, a], i) => <Eq key={n} x={60 + (i % 3) * 385} y={400 + Math.floor(i / 3) * 85} size={56} color={GRN} parts={[[`${n} - 2 = ${n - 2}`, a]]} />)}
      </Win>
      {bad(35, r3[0], wf(scene, 3, 'leaves thirty three', 1), 610, 60)}
      {bad(37, r3[1], wf(scene, 3, 'leaves thirty five', 1), 710, 60)}
      {bad(41, r4[0], wf(scene, 4, 'leaves thirty nine', 1), 610, 640)}
      {bad(47, r4[1], wf(scene, 4, 'leaves forty five', 1), 710, 640)}
      <Badge x={1660} y={660} value="4" start={four} />
      <Confetti x={1660} y={660} start={four} seed={9} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const out = 1 - ease(f, L2 - 6, 8);
  return (
    <>
      <div style={{ opacity: out }}>
        <Chip x={960} y={170} center start={4} color={GRN} size={56}>The big idea</Chip>
        <Label x={960} y={290} start={wf(scene, 0, 'odd number')} size={64} w={1500}>an odd number needs the prime 2</Label>
        <TestCard x={640} y={400} w={640} start={wf(scene, 0, 'take away')} cue2={wf(scene, 0, 'check')} />
        {[1, 2, 3].map((n, i) => <Tile key={n} x={1420 + i * 130} y={440} w={110} h={110} t={n} start={wf(scene, 1, 'tiny')} color={RED} filled />)}
        <Label x={1605} y={580} start={wf(scene, 1, 'tiny')} size={50} color={RED}>don't skip!</Label>
      </div>
      <SignOff start={L2 + 4} text="Try it with your age: can you split it into two primes?" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-even': SolEven,
  'sol1-odd': SolOdd,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a number tile splitting into two blank tiles. No board, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Split Into', <span key="p" style={{ color: RED }}>Primes?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <div style={{ width: 260, height: 220, borderRadius: 36, background: VIO, color: '#fff', fontSize: 150, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(123,97,255,0.35)' }}>?</div>
      <div style={{ fontSize: 100, fontWeight: 900, color: INK }}>=</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <div style={{ width: 200, height: 200, borderRadius: 32, border: `10px dashed ${MET}`, background: '#fff' }} />
        <div style={{ fontSize: 110, fontWeight: 900, color: INK }}>+</div>
        <div style={{ width: 200, height: 200, borderRadius: 32, border: `10px dashed ${MET}`, background: '#fff' }} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
