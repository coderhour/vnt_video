import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-divisor-sum-24';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';
const INK = C.ink;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i; throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order, optionally starting after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) { cur = k + t.length; break; }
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

// ---------- building blocks ----------
/** Absolutely positioned item: fades up at `at`, gone by `out`. center: x is the middle. */
const A: React.FC<{ at: number; out?: number; x: number; y: number; w?: number; center?: boolean; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ at: a, out = INF, x, y, w, center, size = 52, color = INK, weight = 800, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= out) return null;
  const p = ease(f, a, 9);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - p) * 14}px)`, opacity: p * (1 - ease(f, out - 7, 7)), whiteSpace: w ? 'normal' : 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, textAlign: center ? 'center' : 'left' }}>
      {children}
    </div>
  );
};

/** A rounded chip. soft = white with coloured border. strike = frame of a red strike-through. */
const Chip: React.FC<{ color?: string; soft?: boolean; size?: number; strike?: number; children: React.ReactNode }> = ({ color = VIO, soft, size = 52, strike, children }) => {
  const f = useCurrentFrame();
  const s = strike === undefined ? 0 : ease(f, strike, 8);
  return (
    <span style={{ position: 'relative', display: 'inline-block', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `5px solid ${color}`, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {s > 0 && <span style={{ position: 'absolute', left: 10, top: '50%', height: 8, marginTop: -4, width: `calc((100% - 20px) * ${s})`, borderRadius: 4, background: RED }} />}
    </span>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; color: string; at: number; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, w, color, at: a, out, size = 54, children }) => (
  <A at={a} out={out} x={x} y={y} w={w} size={size}>
    <div style={{ background: '#fff', border: `6px solid ${color}`, borderRadius: 30, padding: '22px 36px', boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>{children}</div>
  </A>
);

const TexAt: React.FC<{ x: number; y: number; at: number; out?: number; tex: string; size?: number; center?: boolean; color?: string }> = ({ x, y, at: a, out, tex, size = 64, center, color }) => (
  <A at={a} out={out} x={x} y={y} center={center}><Tex tex={tex} size={size} color={color} /></A>
);

/** Several KaTeX parts on one baseline, each shown when spoken. */
const Parts: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; out?: number }> = ({ x, y, parts, size = 64, out = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= out) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', opacity: 1 - ease(f, out - 7, 7) }}>
      {parts.map(([t, s, col], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 7), transform: `translateY(${(1 - ease(f, s, 9)) * 12}px)` }}>
          <Tex tex={t} size={size} color={col ?? INK} />
        </span>
      ))}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 220 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.52, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

/** A big number tile centred at (x, y). */
const Big: React.FC<{ x: number; y: number; value: string; at: number; color?: string; dim?: number; ring?: boolean; size?: number; out?: number }> = ({ x, y, value, at: a, color = OK, dim, ring = true, size = 150, out = INF }) => {
  const f = useCurrentFrame();
  if (f < a || f >= out) return null;
  const d = dim === undefined ? 0 : ease(f, dim, 8);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `8px solid ${ring && d < 0.5 ? color : '#cfd4e2'}`, color: d < 0.5 ? INK : '#b6bccb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.48, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, a))})`, opacity: 1 - ease(f, out - 7, 7), boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>{value}</div>
  );
};

// ---------- question card and choice row ----------
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 100, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4 }}>
      For {mk(m1, 'how many')} positive whole numbers <Tex tex="n" size={sz} /> is the {mk(m2, 'sum of all the positive divisors')} of <Tex tex="n" size={sz} /> equal to {mk(m3, '24')}?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; center?: boolean }> = ({ x, y, center, size = 60, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, display: 'flex', gap: 26, whiteSpace: 'nowrap' }}>
      {['1', '2', '3', '4', '5'].map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 22)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 20, padding: '8px 36px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>{v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the "machine": n = ? with blank divisor chips adding to 24 ----------
const Machine: React.FC<{ y: number; chipsAt: number; goalAt: number }> = ({ y, chipsAt, goalAt }) => (
  <>
    <A at={0} x={960} y={y} center size={100} weight={900}>
      <div style={{ background: '#fff', border: `8px solid ${VIO}`, color: VIO, borderRadius: 34, padding: '8px 60px', boxShadow: '0 8px 28px rgba(30,40,80,0.10)' }}>n = ?</div>
    </A>
    {[0, 1, 2, 3].map((i) => (
      <A key={i} at={chipsAt + i * 6} x={250 + i * 300} y={y + 270}>
        <div style={{ width: 170, height: 130, boxSizing: 'border-box', border: `6px dashed ${MET}`, borderRadius: 28, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, color: MET }}>{i === 3 ? '…' : '?'}</div>
      </A>
    ))}
    {[0, 1, 2].map((i) => <A key={i} at={chipsAt + i * 6 + 4} x={460 + i * 300} y={y + 285} size={80} color={MET}>+</A>)}
    <A at={goalAt} x={1390} y={y + 262} size={110} weight={900} color={OK}>= 24</A>
  </>
);

// ---------- intro / question / asked / pauses ----------
const Intro: SceneComponent = ({ scene: s }) => <Machine y={210} chipsAt={wf(s, 0, 'divisors')} goalAt={wf(s, 0, 'twenty')} />;

const Question: SceneComponent = ({ scene: s }) => (
  <>
    <QCard y={190} w={1720} sz={66} m1={wf(s, 1, 'how many')} m2={wf(s, 1, 'sum of all')} m3={wf(s, 1, 'twenty')} />
    <ChoiceRow center x={960} y={600} size={64} pulses={sq(s, 2, 'one two three four five', 'choice a')} />
  </>
);

const Asked: SceneComponent = ({ scene: s }) => {
  const tSix = wf(s, 0, 'six');
  const chips = sq(s, 0, 'one two three six', 'them');
  const t12 = wf(s, 1, 'twelve');
  const tGoal = wf(s, 1, 'twenty');
  return (
    <>
      <QCard y={125} w={1720} sz={50} />
      <ChoiceRow center x={960} y={340} size={48} />
      <A at={tSix} x={240} y={430} size={150} weight={900}>6</A>
      <A at={wf(s, 0, 'four')} x={440} y={490}><Chip soft size={52}>4 divisors</Chip></A>
      {['1', '2', '3', '6'].map((c, i) => <Big key={c} x={900 + i * 200} y={525} value={c} at={chips[i]} color={VIO} size={130} />)}
      <Parts x={620} y={615} size={76} parts={[[T`1+2+3+6`, wf(s, 1, 'those')], [T`= 12`, t12, MET]]} />
      <A at={tGoal} x={430} y={735}><Chip color={OK} size={56}>goal: sum = 24</Chip></A>
      <A at={wf(s, 1, 'counting')} x={1000} y={735}><Chip soft color={INK} size={56}>count the numbers</Chip></A>
    </>
  );
};

const Try1: SceneComponent = ({ scene: s }) => (
  <>
    <QCard y={200} w={1200} sz={60} />
    <ChoiceRow x={100} y={640} size={48} />
    <Countdown scene={s} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the number strip ----------
const STEP = 68;
const cx = (n: number) => 76 + (n - 0.5) * STEP;
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23];
type Kind = 'prime' | 'ok' | 'bad' | 'out';
type Mk = { n: number; k: Kind; at: number; strike?: boolean };
const Strip: React.FC<{ y: number; start?: number; marks: Mk[]; hide?: number[]; hideAt?: number }> = ({ y, start = -99, marks, hide = [], hideAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 26 }, (_, i) => i + 1).map((n) => {
        const vis = ease(f, start + n, 8);
        if (vis <= 0) return null;
        const act = marks.filter((m) => m.n === n && f >= m.at).sort((a, b) => a.at - b.at);
        const m = act[act.length - 1];
        const k = m?.k;
        const struck = act.find((a) => a.strike);
        const bg = k === 'ok' ? OK : k === 'prime' ? BLU : k === 'bad' ? '#fde3e3' : k === 'out' ? '#e3e6ee' : '#fff';
        const fg = k === 'ok' || k === 'prime' ? '#fff' : k === 'bad' ? RED : k === 'out' ? '#9aa0ad' : INK;
        const gone = hide.includes(n) ? ease(f, hideAt, 8) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: cx(n) - 31, top: y, width: 62, height: 80, boxSizing: 'border-box', borderRadius: 14, background: bg, color: fg, border: `4px solid ${k === 'bad' ? RED : k === 'ok' ? OK : k === 'prime' ? BLU : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, letterSpacing: -2, opacity: vis * (1 - gone * 0.8), transform: `scale(${k === 'ok' && m ? 1 + 0.14 * Math.sin(Math.PI * Math.min(1, (f - m.at) / 20)) : 1})` }}>
            {n}
            {struck && <div style={{ position: 'absolute', left: -2, right: -2, top: 33, height: 7, borderRadius: 4, background: RED, opacity: ease(f, struck.at, 8) }} />}
          </div>
        );
      })}
    </>
  );
};
/** A small sum under tile n; low = second row so neighbours don't touch. */
const Sum: React.FC<{ n: number; v: number; at: number; y: number; color: string; low?: boolean }> = ({ n, v, at: a, y, color, low }) => (
  <A at={a} x={cx(n)} y={y + (low ? 58 : 0)} center size={48} weight={900} color={color}>{v}</A>
);

const boundMarks = (t25: number, t24: number, t1: number): Mk[] => [
  { n: 25, k: 'bad', at: t25, strike: true }, { n: 26, k: 'bad', at: t25, strike: true },
  { n: 24, k: 'bad', at: t24, strike: true }, { n: 1, k: 'out', at: t1 },
];
const DONE_BOUND = boundMarks(-99, -99, -99);

const Bound: SceneComponent = ({ scene: s }) => {
  const tPast = wf(s, 1, 'past');
  const t24 = wf(s, 1, 'itself');
  const t1 = wf(s, 2, 'number one');
  const tCheck = wf(s, 2, 'check');
  const tOwn = wf(s, 0, 'every number');
  return (
    <>
      <Win to={at(s, 1)}>
        <A at={wf(s, 0, 'how far')} x={960} y={190} center size={64} weight={900}>How far do we need to look?</A>
        <A at={tOwn} x={520} y={632} size={56}>divisors of <Tex tex="n" size={64} />:</A>
        <Big x={1010} y={670} value="1" at={tOwn + 6} color={MET} size={110} />
        <A at={tOwn + 12} x={1100} y={632} size={64} color={MET}>…</A>
        <Big x={1260} y={670} value="n" at={wf(s, 0, 'its own')} size={110} />
      </Win>
      <Strip y={400} start={wf(s, 0, 'how far')} marks={boundMarks(tPast, t24, t1)} />
      <A at={tPast} x={960} y={220} center size={56} color={RED}>past 24: sum already too big</A>
      <Parts x={620} y={590} size={76} out={at(s, 2)} parts={[[T`24+1+2+\cdots`, wf(s, 1, 'adds one'), RED], [T`> 24`, wf(s, 1, 'too big', 0), RED]]} />
      <A at={t1 + 8} x={cx(1)} y={330} size={48} color={MET}>sum 1</A>
      <A at={tCheck} x={cx(2) - 31} y={495} w={cx(23) - cx(2) + 62}>
        <div style={{ height: 30, border: `7px solid ${VIO}`, borderTop: 'none', borderRadius: '0 0 20px 20px' }} />
      </A>
      <A at={tCheck} x={(cx(2) + cx(23)) / 2} y={560} center size={60} color={VIO}>check 2 to 23</A>
    </>
  );
};

const Primes: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tP = wf(s, 0, 'primes');
  const t23 = wf(s, 1, 'and twenty');
  const tW = wf(s, 1, 'works');
  const marks: Mk[] = [
    ...DONE_BOUND,
    ...PRIMES.map((n, i): Mk => ({ n, k: 'prime', at: tP + i * 3 })),
    ...PRIMES.filter((n) => n !== 23).map((n): Mk => ({ n, k: 'out', at: tW })),
    { n: 23, k: 'ok', at: tW },
  ];
  return (
    <>
      <Strip y={400} marks={marks} />
      <Box x={420} y={180} w={1080} color={BLU} at={wf(s, 0, 'a prime')} size={56}>A prime has two divisors: <b>1</b> and itself</Box>
      <Parts x={640} y={560} size={80} out={at(s, 1)} parts={[[T`\text{sum} =`, wf(s, 0, 'so its')], [T`1 + \text{prime}`, wf(s, 0, 'the prime'), BLU]]} />
      <Parts x={640} y={560} size={90} parts={[[T`\text{prime} + 1 = 24`, wf(s, 1, 'to reach')]]} out={wf(s, 1, 'and twenty')} />
      <Parts x={720} y={560} size={90} parts={[[T`23 + 1`, t23, BLU], [T`= 24`, t23 + 8, OK]]} />
      <A at={wf(s, 1, 'is prime')} x={960} y={720} center size={60} color={OK}>23 is prime: <span style={{ opacity: ease(f, tW, 8) }}>it works!</span></A>
    </>
  );
};

const primeDone: Mk[] = [...DONE_BOUND, ...PRIMES.filter((n) => n !== 23).map((n): Mk => ({ n, k: 'out', at: -99 })), { n: 23, k: 'ok', at: -99 }];
const SMALL: [number, number][] = [[4, 7], [6, 12], [8, 15], [9, 13], [10, 18]];
const LARGE: [number, number][] = [[16, 31], [18, 39], [20, 42], [21, 32], [22, 36]];

const Rest: SceneComponent = ({ scene: s }) => {
  const tSmall = sq(s, 0, 'four six eight nine ten', 'prime');
  const tLow = wf(s, 0, 'eighteen');
  const t12 = wf(s, 1, 'twenty');
  const p12 = sq(s, 1, 'one two three four six twelve');
  const p14 = sq(s, 2, 'one two seven fourteen', 'fourteen');
  const e14 = wf(s, 2, 'twenty');
  const p15 = sq(s, 3, 'one three five fifteen', 'fifteen');
  const e15 = wf(s, 3, 'twenty');
  const tS = wf(s, 4, 'thirty');
  const marks: Mk[] = [
    ...primeDone,
    ...SMALL.map(([n], i): Mk => ({ n, k: 'out', at: tSmall[i] })),
    { n: 12, k: 'bad', at: t12 }, { n: 14, k: 'ok', at: e14 }, { n: 15, k: 'ok', at: e15 },
    ...LARGE.map(([n]): Mk => ({ n, k: 'bad', at: tS })),
  ];
  return (
    <>
      <Strip y={240} marks={marks} />
      {SMALL.map(([n, v], i) => <Sum key={n} n={n} v={v} at={tSmall[i] + 6} y={330} color={MET} low={i === 3} />)}
      <A at={tLow} x={cx(7)} y={445} center size={52} color={MET}>too small</A>
      {LARGE.map(([n, v], i) => <Sum key={n} n={n} v={v} at={tS + i * 3} y={330} color={RED} low={i === 3} />)}
      <A at={tS + 16} x={cx(19)} y={445} center size={52} color={RED}>too big</A>
      <Parts x={300} y={520} size={64} parts={[[T`12\text{:}\;`, p12[0] - 6], [T`1`, p12[0]], [T`{}+2`, p12[1]], [T`{}+3`, p12[2]], [T`{}+4`, p12[3]], [T`{}+6`, p12[4]], [T`{}+12`, p12[5]], [T`= 28`, t12, RED]]} />
      <Parts x={300} y={625} size={64} parts={[[T`14\text{:}\;`, at(s, 2)], [T`1`, p14[0]], [T`{}+2`, p14[1]], [T`{}+7`, p14[2]], [T`{}+14`, p14[3]], [T`= 24`, e14, OK]]} />
      <Parts x={300} y={730} size={64} parts={[[T`15\text{:}\;`, at(s, 3)], [T`1`, p15[0]], [T`{}+3`, p15[1]], [T`{}+5`, p15[2]], [T`{}+15`, p15[3]], [T`= 24`, e15, OK]]} />
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t = [wf(s, 0, 'fourteen'), wf(s, 0, 'fifteen'), wf(s, 0, 'twenty')];
  const t3 = wf(s, 1, 'three');
  const tC = wf(s, 1, 'choice');
  const end = lineEnd(s, 1);
  const marks: Mk[] = [
    ...primeDone,
    ...SMALL.map(([n]): Mk => ({ n, k: 'out', at: -99 })),
    ...[12, ...LARGE.map(([n]) => n)].map((n): Mk => ({ n, k: 'out', at: -99 })),
    { n: 14, k: 'ok', at: -99 }, { n: 15, k: 'ok', at: -99 },
  ];
  return (
    <>
      <Strip y={200} marks={marks} />
      {[14, 15, 23].map((n, i) => {
        const k = ease(f, t[i], 18);
        const x = cx(n) + (500 + i * 230 - cx(n)) * k;
        const y = 240 + (450 - 240) * k;
        return f >= t[i] ? <Big key={n} x={x} y={y} value={String(n)} at={-30} size={62 + 108 * k} /> : null;
      })}
      <A at={wf(s, 0, 'how many')} out={t3} x={1400} y={400} size={72} weight={900} color={VIO}>how many?</A>
      <Badge x={1500} y={450} value="3" start={t3} />
      <Confetti x={1500} y={450} start={end} seed={5} />
      <Chime start={end} />
      <A at={at(s, 1)} x={290} y={660}><ChoiceRowInline greenAt={tC} /></A>
    </>
  );
};
/** ChoiceRow placed by its parent. */
const ChoiceRowInline: React.FC<{ greenAt: number }> = ({ greenAt }) => (
  <div style={{ position: 'relative', width: 1340, height: 110 }}><ChoiceRow center x={670} y={0} size={60} greenAt={greenAt} /></div>
);

// ---------- solution 2: brackets ----------
const b2 = (t: string) => T`\textcolor{#3c83f6}{${t}}`;
const v7 = (t: string) => T`\textcolor{#7b61ff}{${t}}`;
const gr = (t: string) => T`\textcolor{#21c45d}{${t}}`;
const rd = (t: string) => T`\textcolor{#ef4343}{${t}}`;

/** 2 x 2 divisor grid of 14: rows 1, 2 (prime 2), columns 1, 7 (prime 7). */
const Grid: React.FC<{ start: number; cells: number[] }> = ({ start, cells }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const X = 260, Y = 300, W = 210, H = 150;
  const vals = ['1', '7', '2', '14'];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      {[0, 1, 2].map((k) => (
        <g key={k} stroke={MET} strokeWidth={5} strokeLinecap="round">
          <line x1={X} y1={Y + H * k} x2={X + W * 2} y2={Y + H * k} />
          <line x1={X + W * k} y1={Y} x2={X + W * k} y2={Y + H * 2} />
        </g>
      ))}
      {['1', '2'].map((v, i) => <text key={v} x={X - 60} y={Y + H * (i + 0.5)} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill={BLU}>{v}</text>)}
      {['1', '7'].map((v, j) => <text key={v} x={X + W * (j + 0.5)} y={Y - 50} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill={VIO}>{v}</text>)}
      {vals.map((v, k) => (f >= cells[k] ? (
        <text key={v} x={X + W * ((k % 2) + 0.5)} y={Y + H * (Math.floor(k / 2) + 0.5)} textAnchor="middle" dominantBaseline="central" fontSize={76} fontWeight={900} fill={INK} opacity={ease(f, cells[k], 6)}>{v}</text>
      ) : null))}
    </svg>
  );
};

const Sol2: SceneComponent = ({ scene: s }) => {
  const L = Array.from({ length: 11 }, (_, i) => at(s, i));
  const cells = sq(s, 1, 'one seven two fourteen', 'get');
  const t38 = wf(s, 1, 'three times');
  const t24 = wf(s, 1, 'twenty');
  const c4 = sq(s, 4, 'one two four seven', "it's");
  const c9 = sq(s, 4, 'one three nine thirteen', 'three times three');
  const t15 = wf(s, 5, 'fifteen');
  const tPass = wf(s, 5, 'all other');
  const t3b = sq(s, 5, 'seven thirteen fifteen', 'and');
  const tDiv = wf(s, 5, "don't");
  const a23 = wf(s, 7, 'twenty three');
  const a38 = wf(s, 7, 'three times');
  const a27 = wf(s, 7, 'two times');
  const a46 = wf(s, 8, 'four times');
  const a35 = wf(s, 8, 'three times');
  const a212 = wf(s, 8, 'two times');
  const a72 = wf(s, 9, 'too big');
  const res = [wf(s, 10, 'three'), wf(s, 10, 'pick')];
  return (
    <>
      {/* lines 0-2: 14 and its grid */}
      <Win to={L[3]}>
        <TexAt x={1000} y={180} at={wf(s, 0, 'fourteen')} tex={T`14 = ${b2('2')}\times ${v7('7')}`} size={90} />
        <Parts x={1000} y={330} size={90} parts={[[T`(1+${b2('2')})`, wf(s, 0, 'multiply')], [T`(1+${v7('7')})`, wf(s, 0, 'by')]]} />
        <Grid start={wf(s, 0, 'multiply')} cells={cells} />
        <Parts x={1000} y={480} size={90} parts={[[T`3\times 8`, t38], [T`= 24`, t24, OK]]} />
        <A at={t24 + 6} out={wf(s, 2, 'bracket')} x={1000} y={620} size={52}>= the sum of every divisor</A>
        <A at={wf(s, 2, 'bracket')} x={1000} y={620}><Chip size={56}>one bracket per prime</Chip></A>
        <A at={wf(s, 2, 'brackets multiply')} x={220} y={730} size={60}>bracket × bracket = <span style={{ color: OK }}>divisor sum</span></A>
      </Win>
      {/* lines 3-5: the bracket rule */}
      <Win from={L[3]} to={L[6] + 36}>
        <Box x={140} y={160} w={780} color={BLU} at={wf(s, 3, 'used once')}><b style={{ color: BLU }}>Used once</b><br />bracket = 1 + prime</Box>
        <Box x={1000} y={160} w={780} color={VIO} at={wf(s, 3, "it's used")}><b style={{ color: VIO }}>Used more</b><br />add its powers too</Box>
        <Parts x={300} y={400} size={64} parts={[[T`2\times 2\text{:}\;`, wf(s, 4, 'two times')], [T`1`, c4[0]], [T`{}+2`, c4[1]], [T`{}+4`, c4[2]], [T`= 7`, c4[3], VIO]]} />
        <Parts x={1100} y={400} size={64} parts={[[T`3\times 3\text{:}\;`, wf(s, 4, 'for three')], [T`1`, c9[0]], [T`{}+3`, c9[1]], [T`{}+9`, c9[2]], [T`= 13`, c9[3], VIO]]} />
        <Parts x={300} y={520} size={64} parts={[[T`2\times 2\times 2\text{:}\;`, at(s, 5)], [T`1+2+4+8`, at(s, 5) + 10], [T`= 15`, t15, VIO]]} />
        <A at={tPass} x={960} y={770} center color={RED}>other longer ones: past 24</A>
        {['7', '13', '15'].map((v, i) => (
          <A key={v} at={t3b[i]} x={500 + i * 220} y={650}><Chip soft size={60} strike={tDiv}>{v}</Chip></A>
        ))}
        <A at={tDiv} x={1180} y={668} color={RED}>don't divide 24</A>
      </Win>
      {/* lines 6-10: split 24 */}
      <Win from={L[6] + 36}>
        <A at={L[6] + 36} out={L[7]} x={960} y={220} center><Chip size={72}>every bracket = prime + 1</Chip></A>
        <TexAt x={960} y={420} center at={wf(s, 6, 'how can')} out={L[7]} tex={T`24 = \;?\times ?`} size={120} />
        <A at={L[7]} x={200} y={150} color={MET}>split 24</A>
        <A at={L[7]} x={640} y={150} color={MET}>take 1 off each</A>
        <A at={L[7]} x={1290} y={150} color={MET}><Tex tex="n" size={56} /></A>
        <TexAt x={200} y={235} at={wf(s, 7, 'twenty four')} tex={T`24`} />
        <TexAt x={640} y={235} at={a23} tex={T`\to\; 23`} />
        <Parts x={1290} y={235} parts={[[T`23`, a23 + 8, OK], [T`\checkmark`, a23 + 14, OK]]} />
        <TexAt x={200} y={340} at={a38} tex={T`3\times 8`} />
        <Parts x={640} y={340} parts={[[T`\to`, wf(s, 7, 'take one')], [T`\;2\times 7`, a27]]} />
        <Parts x={1290} y={340} parts={[[T`14`, wf(s, 7, 'fourteen'), OK], [T`\checkmark`, wf(s, 7, 'fourteen') + 6, OK]]} />
        <TexAt x={200} y={445} at={a46} tex={T`4\times 6`} />
        <TexAt x={640} y={445} at={a35} tex={T`\to\; 3\times 5`} />
        <Parts x={1290} y={445} parts={[[T`15`, wf(s, 8, 'fifteen'), OK], [T`\checkmark`, wf(s, 8, 'fifteen') + 6, OK]]} />
        <TexAt x={200} y={550} at={a212} tex={rd(T`2\times 12`)} />
        <A at={wf(s, 8, 'because')} x={640} y={556} color={RED}>2 − 1 = 1 isn't prime</A>
        <Parts x={200} y={655} out={res[1]} parts={[[T`3\times 4\times 6`, wf(s, 9, 'three times'), RED], [T`= 72`, wf(s, 9, 'seventy'), RED]]} />
        <A at={a72} out={res[1]} x={730} y={664} color={RED}>three brackets: too big</A>
        <A at={res[0]} x={1290} y={545}><Chip color={OK} size={56}>3 numbers ✓</Chip></A>
        <A at={res[1] + 8} x={200} y={665} color={VIO}>best when the target is too big to check</A>
      </Win>
    </>
  );
};

// ---------- traps ----------
const PAIRS = ['1 × 24', '2 × 12', '3 × 8', '4 × 6'];
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = Array.from({ length: 6 }, (_, i) => at(s, i));
  const Head: React.FC<{ letter: string; val: string; from: number; to: number; text: string }> = ({ letter, val, from, to, text }) => (
    <Win from={from} to={to}>
      <A at={from} x={140} y={160}><Chip color={RED} size={72}>{letter} {val}</Chip></A>
      <A at={from} x={460} y={182} color={RED} size={54}>{text}</A>
    </Win>
  );
  const tStop = wf(s, 0, 'stopped');
  const miss = wf(s, 1, 'misses');
  const blink = f >= miss ? 1 + 0.08 * Math.abs(Math.sin((f - miss) / 7)) : 1;
  const ticks = [0, 1, 2, 3].map((i) => wf(s, 2, 'every') + i * 7);
  const t212 = wf(s, 3, 'two times');
  const e8 = wf(s, 4, 'eight times');
  const e6 = wf(s, 4, 'six times');
  return (
    <>
      <Head letter="A" val="1" from={L[0]} to={L[1]} text="stopped at the prime" />
      <Win from={L[0]} to={L[1]}>
        <Big x={560} y={470} value="14" at={L[0]} dim={tStop} ring={false} size={220} />
        <Big x={960} y={470} value="15" at={L[0]} dim={tStop} ring={false} size={220} />
        <Big x={1360} y={470} value="23" at={wf(s, 0, 'twenty')} size={220} />
        <A at={wf(s, 0, 'other numbers')} x={960} y={660} center size={60}>other numbers work too</A>
      </Win>
      <Head letter="B" val="2" from={L[1]} to={L[2]} text="missed the prime" />
      <Win from={L[1]} to={L[2]}>
        <Big x={560} y={470} value="14" at={wf(s, 1, 'fourteen')} size={220} />
        <Big x={960} y={470} value="15" at={wf(s, 1, 'fifteen')} size={220} />
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${blink})`, transformOrigin: '1360px 470px' }}>
          <Big x={1360} y={470} value="23" at={miss} color={RED} size={220} />
        </div>
        <A at={miss} x={1360} y={620} center size={60} color={RED}>missing!</A>
      </Win>
      <Head letter="D" val="4" from={L[2]} to={L[4]} text="counted every factor pair" />
      <Win from={L[2]} to={L[4]}>
        {PAIRS.map((p, i) => {
          const bad = i === 1 && f >= t212;
          return (
            <A key={p} at={L[2] + i * 5} x={520} y={300 + i * 112}>
              <Chip soft color={bad ? RED : INK} size={60} strike={i === 1 ? t212 : undefined}>{p}</Chip>
            </A>
          );
        })}
        {PAIRS.map((p, i) => <A key={p} at={ticks[i]} out={t212} x={880} y={312 + i * 112} size={66} color={VIO}>✓</A>)}
        {['23', '14', '15'].map((v, i) => <A key={v} at={t212} x={880} y={[300, 524, 636][i]} size={66} color={OK}>→ {v} ✓</A>)}
        <A at={wf(s, 3, 'because')} x={880} y={418} size={56} color={RED}>1 isn't a prime</A>
      </Win>
      <Head letter="E" val="5" from={L[4]} to={s.frames + 30} text="counted flipped pairs again" />
      <Win from={L[4]}>
        {[['1 × 24', '23'], ['3 × 8', '14'], ['4 × 6', '15']].map(([p, v], i) => (
          <A key={p} at={L[4] + i * 8} x={240} y={310 + i * 130} size={60}><Chip soft color={INK} size={60}>{p}</Chip>&nbsp; → {v}</A>
        ))}
        <A at={e8} x={1100} y={440} size={60}><Chip soft color={RED} size={60}>8 × 3</Chip><span style={{ opacity: ease(f, L[5] + 30, 8) }}>&nbsp; → 14 again</span></A>
        <A at={e6} x={1100} y={570} size={60}><Chip soft color={RED} size={60}>6 × 4</Chip><span style={{ opacity: ease(f, L[5] + 30, 8) }}>&nbsp; → 15 again</span></A>
        <A at={wf(s, 5, 'count it')} x={960} y={720} center size={60} color={VIO}>same number: count it once</A>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x: number; y: number; w: number; sz: number; m?: number }> = ({ x, y, w, sz, m = INF }) => (
  <A at={0} x={x} y={y} w={w} size={sz} weight={700}>
    <div style={{ background: '#fff', borderRadius: 30, padding: '36px 48px', boxShadow: '0 8px 28px rgba(30,40,80,0.09)', lineHeight: 1.4 }}>
      How many positive whole numbers <Tex tex="n" size={sz} /> have divisors that add up to {m >= INF ? <b>32</b> : <Mark on={m}>32</Mark>}?
    </div>
  </A>
);
const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <A at={0} x={160} y={170}><Chip size={56}>Your turn!</Chip></A>
    <VQ x={160} y={320} w={1600} sz={76} m={wf(s, 0, 'thirty')} />
  </>
);
const Try2: SceneComponent = ({ scene: s }) => (
  <>
    <VQ x={100} y={280} w={1200} sz={66} />
    <Countdown scene={s} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene: s }) => {
  const br = sq(s, 0, 'seven thirteen fifteen thirty', 'are');
  const tNone = wf(s, 0, 'none');
  const t32 = wf(s, 1, 'thirty two');
  const t31 = wf(s, 1, 'thirty one');
  const tW = wf(s, 1, 'works');
  const a48 = wf(s, 2, 'four times');
  const a37 = wf(s, 2, 'three times');
  const a21 = wf(s, 2, 'twenty one');
  const c = sq(s, 2, 'one three seven twenty thirty', 'check');
  const a216 = wf(s, 3, 'two times');
  const t15 = wf(s, 3, 'fifteen');
  const t72 = wf(s, 4, 'seventy');
  const tQ = wf(s, 4, 'so the');
  const t2 = wf(s, 5, 'two');
  const end = lineEnd(s, 5);
  return (
    <>
      <A at={0} x={140} y={150}><Chip color={INK} soft size={52}>target 32</Chip></A>
      {['7', '13', '15', '31'].map((v, i) => (
        <A key={v} at={br[i]} x={520 + i * 190} y={150}><Chip soft size={52} strike={tNone}>{v}</Chip></A>
      ))}
      <A at={tNone} x={1320} y={162} color={RED} size={48}>don't divide 32</A>
      <TexAt x={200} y={270} at={t32} tex={T`32`} />
      <TexAt x={560} y={270} at={t31} tex={T`\to\; 31`} />
      <Parts x={1180} y={270} parts={[[T`31`, tW, OK], [T`\checkmark`, tW + 6, OK]]} />
      <TexAt x={200} y={380} at={a48} tex={T`4\times 8`} />
      <TexAt x={560} y={380} at={a37} tex={T`\to\; 3\times 7`} />
      <TexAt x={1180} y={380} at={a21} tex={gr('21')} />
      <Parts x={560} y={480} parts={[[T`1`, c[0]], [T`{}+3`, c[1]], [T`{}+7`, c[2]], [T`{}+21`, c[3]], [T`= 32`, c[4], OK], [T`\checkmark`, c[4] + 6, OK]]} />
      <TexAt x={200} y={590} at={a216} tex={rd(T`2\times 16`)} />
      <A at={wf(s, 3, 'one')} x={560} y={596} color={RED}>1 isn't prime</A>
      <A at={t15} x={1010} y={596} color={RED}>and 15 isn't</A>
      <Parts x={200} y={700} parts={[[T`3\times 4\times 6`, wf(s, 4, 'three'), RED], [T`= 72`, t72, RED]]} />
      <A at={t72 + 8} x={740} y={708} color={RED}>too big</A>
      <A at={tQ} out={t2} x={1620} y={590} center size={64} weight={900} color={VIO}>how many?</A>
      <Badge x={1620} y={620} value="2" start={t2} />
      <Confetti x={1620} y={620} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => (
  <>
    <Box x={160} y={170} w={1600} color={VIO} at={0} size={56}><b style={{ color: VIO }}>One bracket per prime:</b> multiply for the divisor sum</Box>
    <Box x={160} y={370} w={1600} color={OK} at={at(s, 1)} size={56}><b style={{ color: OK }}>Backwards:</b> split the target, check bracket − 1 is prime</Box>
    <A at={wf(s, 2, 'lone prime')} x={960} y={600} center size={60}>don't forget the lone prime: <Chip color={BLU} size={60}>23</Chip></A>
    <SignOff start={wf(s, 2, 'see you')} text="See you next time!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-bound': Bound,
  'sol1-primes': Primes,
  'sol1-rest': Rest,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'ones', <span key="f" style={{ color: RED }}>fit?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44 }}>
      <div style={{ background: '#fff', border: `8px solid ${VIO}`, color: VIO, borderRadius: 40, padding: '8px 70px', fontSize: 130, fontWeight: 900 }}>n = ?</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 60, fontWeight: 900, color: MET }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {i > 0 && <span>+</span>}
            <div style={{ width: 104, height: 104, boxSizing: 'border-box', border: `6px dashed ${MET}`, borderRadius: 24, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i === 3 ? '…' : '?'}</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 200, fontWeight: 900, color: OK, lineHeight: 1 }}>= 24</div>
    </div>
  </ThumbFrame>
);
