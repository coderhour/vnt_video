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

export const SLUG = '2026-12-24-neighbor-roots-under-20';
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

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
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
          {typeof t === 'string' ? <Tex tex={i > 0 && /^(=|<|>|\\Rightarrow)/.test(t) ? `{}${t}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A run of tokens ("1, 4, 4") that each show when spoken. */
const Seq: React.FC<{ x: number; y: number; items: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, items, size = 52, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < items[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 6), transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, s))})` }}>{t}{i < items.length - 1 ? ',' : ''}</span>)}
    </div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- figure pieces ----------
const MUT = '#8d9ab3';
const U = 80; // px per unit of root length in the on-scale scenes (limit 20)
const X0 = 140;
const LIM = X0 + 20 * U;
const YB = 430;
const BH = 100;
const ST = 0.35 * U; // a gap stretched so it can be seen (always noted on screen)
const lerp = (f: number, a: number, d: number, v0: number, v1: number) => v0 + (v1 - v0) * ease(f, a, d);

const Bar: React.FC<{ x: number; y?: number; w: number; color: string; start: number; end?: number; h?: number; children?: React.ReactNode }> = ({ x, y = YB, w, color, start, end = INF, h = BH, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: h, boxSizing: 'border-box', borderRadius: 18, background: color, border: '4px solid #fff', boxShadow: '0 4px 14px rgba(30,40,80,0.12)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      <span style={{ opacity: ease(f, start + 6, 6) }}>{children}</span>
    </div>
  );
};
const Limit: React.FC<{ x: number; y: number; start?: number; lstart?: number; end?: number; label?: string }> = ({ x, y, start = 0, lstart = start, end = INF, label = 'limit 20' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <>
      <div style={{ position: 'absolute', left: x - 5, top: y - 60, width: 10, height: BH + 120, borderRadius: 5, background: INK, opacity: o }} />
      <Label x={x} y={y - 138} start={lstart} end={end} size={56} weight={900}>{label}</Label>
    </>
  );
};
/** Two root bars end to end under the limit line, both at 30% of it: NOT to scale. */
const OffBars: React.FC<{ x0: number; y: number; L: number; start?: number; lstart?: number; nstart?: number; end?: number }> = ({ x0, y, L, start = 4, lstart = start, nstart = start + 20, end = INF }) => (
  <>
    <Bar x={x0} y={y} w={0.3 * L} color={GRN} start={start} end={end}><Tex tex="\sqrt{n}" size={60} /></Bar>
    <Bar x={x0 + 0.3 * L} y={y} w={0.31 * L} color={VIO} start={start + 4} end={end}><Tex tex="\sqrt{n+1}" size={60} /></Bar>
    <Limit x={x0 + L} y={y} start={start} lstart={lstart} end={end} />
    <Label x={x0 + L / 2} y={y + BH + 80} start={nstart} end={end} size={48} color={MUT} weight={700}>not drawn to scale</Label>
  </>
);

const VAL = ['98', '99', '100', '199', '200'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; struck?: number[] }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, struck = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const bad = struck[i] !== undefined && f >= struck[i];
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : bad ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: bad ? 0.55 : 1, textDecoration: bad ? `line-through ${RED} 6px` : 'none', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : bad ? RED : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number }> = ({ x = 60, y = 150, w, sz, start = 0, m1 = INF }) => {
  const f = useCurrentFrame();
  const rule = <Tex tex={T`\sqrt{n}+\sqrt{n+1}<20`} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many positive whole numbers <Tex tex="n" size={sz} /> satisfy {m1 >= INF ? <span>{rule}</span> : <Mark on={m1}>{rule}</Mark>}?
    </div>
  );
};

/** Strip of cells 1, 2, 3, …, ? | last (the first one that fails), with "count = ?". */
const CountStrip: React.FC<{ y: number; last: string; t: number[]; tAns?: number; ans?: string; end?: number }> = ({ y, last, t, tAns = INF, ans = '', end = INF }) => {
  const f = useCurrentFrame();
  if (f < t[0] || f >= end) return null;
  const cell = (x: number, s: number, txt: string, col: string, bg = '#fff', w = 130) => (
    <div key={x} style={{ position: 'absolute', left: x, top: y, width: w, height: 100, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${col}`, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: INK, opacity: ease(f, s, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.1, pop(f, s))})` }}>{txt}</div>
  );
  const done = f >= tAns;
  return (
    <>
      {cell(140, t[0], '1', OK)}
      {cell(290, t[0] + 6, '2', OK)}
      {cell(440, t[0] + 12, '3', OK)}
      {cell(590, t[0] + 18, '…', OK)}
      {cell(740, t[1], done ? ans : '?', done ? OK : VIO, done ? 'rgba(33,196,93,0.2)' : '#fff')}
      {cell(890, t[2], last, RED, 'rgba(239,67,67,0.12)', 160)}
      <div style={{ position: 'absolute', left: 140, top: y + 112, width: 730 * ease(f, t[1], 14), height: 12, borderRadius: 6, background: OK }} />
      <Label x={560} y={y + 140} start={t[1]} end={Math.min(end, tAns)} size={48} color={VIO}>just before {last}</Label>
      <Label x={970} y={y + 140} start={t[2]} end={end} size={48} color={RED}>fails</Label>
      {!done && <Chip x={1150} y={y + 10} start={t[3]} end={end} color={VIO} size={56}>count = ?</Chip>}
    </>
  );
};

// ---------- intro / question / asked / pause ----------
const Intro: SceneComponent = ({ scene }) => (
  <OffBars x0={140} y={440} L={1600} start={4} lstart={wf(scene, 0, 'twenty')} nstart={wf(scene, 0, 'roots')} />
);

const Question: SceneComponent = ({ scene }) => {
  const p = [wf(scene, 3, 'ninety eight'), wf(scene, 3, 'ninety nine'), wf(scene, 3, 'one hundred'), wf(scene, 3, 'one hundred', 0, 0, 1), wf(scene, 3, 'two hundred')];
  const s1 = at(scene, 1) + 2;
  return (
    <>
      <OffBars x0={140} y={440} L={1600} start={-40} nstart={-40} end={at(scene, 2)} />
      <QCard y={170} w={1800} sz={52} start={s1} m1={wf(scene, 2, 'square root')} />
      <EqSplit x={960} y={420} center size={104} parts={[[T`\sqrt{n}+\sqrt{n+1}`, wf(scene, 2, 'square root')], [T`<20`, wf(scene, 2, 'less than')]]} />
      <ChoiceRow x={120} y={710} size={64} start={s1 + 2} pulses={p} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  const a = sq(scene, 0, 'three three nine');
  const rt = sq(scene, 0, 'root nine three', 'so');
  const g = 100; // grid cell
  return (
    <>
      <QCard y={140} w={1800} sz={48} start={0} />
      <ChoiceRow x={60} y={340} size={48} start={0} />
      <Win from={0} to={wf(scene, 1, 'n equals')}>
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
          <div key={`${r}${c}`} style={{ position: 'absolute', left: 200 + c * g, top: 500 + r * g, width: g, height: g, boxSizing: 'border-box', border: `4px solid ${GRN}`, background: 'rgba(12,194,129,0.12)' }} />
        )))}
        <Label x={350} y={440} start={a[0]} size={56}>3</Label>
        <Label x={150} y={620} start={a[1]} size={56}>3</Label>
        <Label x={350} y={598} start={a[2]} size={96} weight={900} color={GRN}>9</Label>
      </Win>
      <Win from={0} to={wf(scene, 1, 'root nine')}>
        <EqSplit x={620} y={520} size={72} parts={[[T`3\times 3`, a[0]], [T`=9`, a[2]]]} />
        <EqSplit x={620} y={650} size={72} parts={[[T`\sqrt{9}`, rt[0]], [T`=3`, rt[2]]]} />
      </Win>
      <Win from={L1} to={L2 + 400}>
        <Chip x={150} y={562} start={wf(scene, 1, 'n equals')} color={VIO} size={52}>n = 9</Chip>
        <Bar x={400} y={560} w={300} color={GRN} start={wf(scene, 1, 'root nine')}><Tex tex={T`\sqrt{9}=3`} size={60} /></Bar>
        <Bar x={700} y={560} w={316} color={VIO} start={wf(scene, 1, 'root ten')}><Tex tex={T`\sqrt{10}`} size={60} /></Bar>
        <Label x={858} y={490} start={wf(scene, 1, 'a little more')} size={52} color={VIO}>a little more</Label>
        <EqSplit x={1100} y={560} size={64} parts={[[W('just over 6'), wf(scene, 1, 'just over')]]} />
        <Chip x={1450} y={560} start={wf(scene, 1, 'works')} color={OK} size={56}>works ✓</Chip>
      </Win>
      <Chip x={960} y={715} center start={wf(scene, 2, 'how many')} color={VIO} size={56}>goal: how many n?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={400} size={48} />
    <OffBars x0={100} y={590} L={1150} start={0} nstart={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Aim: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tEach = wf(scene, 1, 'each one');
  const tTen = wf(scene, 1, 'about ten', 1);
  const w1 = lerp(f, tEach, 22, 0.3 * 1640, 10 * U);
  const w2 = lerp(f, tEach, 22, 0.31 * 1640, 10 * U);
  const t100 = sq(scene, 2, 'ten times ten one hundred');
  return (
    <>
      <Bar x={X0} w={w1} color={GRN} start={2}><Tex tex="\sqrt{n}" size={60} /></Bar>
      <Bar x={X0 + w1} w={w2} color={VIO} start={6}><Tex tex="\sqrt{n+1}" size={60} /></Bar>
      <Limit x={LIM} y={YB} start={0} />
      <Label x={X0 + 5 * U} y={YB + BH + 50} start={tTen} size={60} color={GRN}>10</Label>
      <Label x={X0 + 15 * U} y={YB + BH + 50} start={tTen + 8} size={60} color={VIO}>10</Label>
      <Label x={960} y={YB + BH + 50} start={2} end={tEach} size={48} color={MUT} weight={700}>not drawn to scale</Label>
      <EqSplit x={600} y={650} center size={72} parts={[[T`10\times 10`, t100[0]], [T`=100`, t100[3]]]} />
      <EqSplit x={600} y={745} center size={72} parts={[[T`\sqrt{100}=10`, wf(scene, 2, 'so ten')]]} />
      <Chip x={1280} y={680} center start={wf(scene, 2, 'test')} color={VIO} size={56}>test n = 100</Chip>
    </>
  );
};

const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const tA = wf(scene, 0, 'root one hundred');
  const tTen = wf(scene, 0, 'which is ten', 2);
  const tB = wf(scene, 0, 'plus root');
  const tMore = wf(scene, 1, 'little more');
  const tOver = wf(scene, 1, 'over twenty');
  const tFail = wf(scene, 1, 'fails');
  const tQ = wf(scene, 2, 'root one hundred');
  const tBack = wf(scene, 2, 'step back');
  const tLess = wf(scene, 3, 'little less');
  const tUnder = wf(scene, 3, 'under twenty');
  const tWorks = wf(scene, 3, 'works');
  const bw = 10 * U + ST * ease(f, tMore, 14);
  const P = 9.65 * U;
  return (
    <>
      <Limit x={LIM} y={YB} start={0} />
      <Chip x={140} y={190} start={wf(scene, 0, 'let n')} end={L[2]} color={INK} soft size={52}>n = 100</Chip>
      <Chip x={140} y={190} start={tBack} color={VIO} soft size={52}>one before 100</Chip>
      <Bar x={X0} w={10 * U} color={GRN} start={tA} end={L[2]}>{f >= tTen ? <Tex tex={T`\sqrt{100}=10`} size={60} /> : <Tex tex={T`\sqrt{100}`} size={60} />}</Bar>
      <Bar x={X0 + 10 * U} w={bw} color={VIO} start={tB} end={L[2]}><Tex tex={T`\sqrt{101}`} size={60} /></Bar>
      <Win from={tOver} to={L[2]}>
        <div style={{ position: 'absolute', left: LIM, top: YB + 2, width: ST * ease(f, tOver, 10), height: BH - 4, background: RED, opacity: 0.9, borderRadius: '0 16px 16px 0' }} />
      </Win>
      <Label x={X0 + 15 * U} y={YB + BH + 30} start={tMore} end={L[2]} size={52} color={VIO}>a little more than 10</Label>
      <Label x={960} y={YB + BH + 120} start={tMore} end={L[2]} size={48} color={MUT} weight={700}>gap stretched so you can see it</Label>
      <Chip x={960} y={720} center start={tOver} end={L[2] + 20} color={RED} size={60}>{f >= tFail ? 'n = 100 fails ✗' : 'total over 20 ✗'}</Chip>
      {/* step back by one */}
      <Bar x={X0} w={P} color={VIO} start={tBack}>?</Bar>
      <Bar x={X0 + P} w={10 * U} color={GRN} start={tQ}><Tex tex={T`\sqrt{100}=10`} size={60} /></Bar>
      <Label x={X0 + P / 2} y={YB - 80} start={tLess} size={52} color={VIO}>a little less than 10</Label>
      <Label x={960} y={YB + BH + 120} start={tLess} size={48} color={MUT} weight={700}>gap stretched so you can see it</Label>
      <Win from={tUnder} to={INF}>
        <div style={{ position: 'absolute', left: X0 + P + 10 * U, top: YB + 2, width: LIM - (X0 + P + 10 * U), height: BH - 4, border: `4px dashed ${OK}`, borderRadius: 14, boxSizing: 'border-box' }} />
      </Win>
      <Chip x={960} y={720} center start={tUnder} color={OK} size={60}>{f >= tWorks ? 'total under 20: works ✓' : 'total under 20 ✓'}</Chip>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const tSm = wf(scene, 0, 'smaller n');
  const tBig = wf(scene, 1, 'bigger n');
  const tFail = wf(scene, 1, 'fails');
  const t2 = [wf(scene, 2, 'from one'), wf(scene, 2, 'just before'), wf(scene, 2, 'one hundred', 0, 0, 0), wf(scene, 2, 'count')];
  const end = lineEnd(scene, 3);
  const a = f < tBig ? lerp(f, tSm, 30, 9.65 * U, 5.6 * U) : lerp(f, tBig, 30, 5.6 * U, 10.5 * U);
  const b = f < tBig ? lerp(f, tSm, 30, 10 * U, 5.7 * U) : lerp(f, tBig, 30, 5.7 * U, 10.55 * U);
  const bad = f >= tFail;
  return (
    <>
      <Win from={0} to={L[2]}>
        <Limit x={LIM} y={YB} start={0} />
        <Bar x={X0} w={a} color={bad ? RED : GRN} start={0}><Tex tex="\sqrt{n}" size={60} /></Bar>
        <Bar x={X0 + a} w={b} color={bad ? '#b02a2a' : VIO} start={0}><Tex tex="\sqrt{n+1}" size={60} /></Bar>
        <Chip x={960} y={720} center start={0} end={tBig} color={OK} size={60}>total under 20: works ✓</Chip>
        <Chip x={960} y={720} center start={tFail} color={RED} size={60}>total goes over 20 ✗</Chip>
      </Win>
      <CountStrip y={330} last="100" t={t2} tAns={wf(scene, 3, 'ninety nine')} ans="99" end={INF} />
      <Badge x={1550} y={400} value="99" start={wf(scene, 3, 'ninety nine')} />
      <Confetti x={1550} y={400} start={wf(scene, 3, 'ninety nine')} seed={7} />
      <ChoiceRow x={300} y={660} size={64} greenAt={wf(scene, 3, 'choice b')} start={wf(scene, 3, 'ninety nine')} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the area picture ----------
const AMB = '#f5a524';
const AMBT = '#b45309'; // amber dark enough for text
const SX = 150, SY = 300, SS = 520, SA = 255, SB = 265;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Array.from({ length: 8 }, (_, i) => at(scene, i));
  const tSq = wf(scene, 0, 'square both');
  const t20 = wf(scene, 1, 'twenty squared');
  const tSide = wf(scene, 1, 'whose side');
  const tPic = wf(scene, 1, 'picture');
  const tSplit = wf(scene, 2, 'four pieces');
  const tN = wf(scene, 2, 'areas n', 1);
  const tN1 = wf(scene, 2, 'plus one');
  const tRect = wf(scene, 3, 'rectangles');
  const tOne = wf(scene, 3, 'one root');
  const tBetween = wf(scene, 3, 'between n');
  const tMore = wf(scene, 4, 'more than');
  const tLess = wf(scene, 4, 'less than');
  const t99 = wf(scene, 5, 'ninety nine');
  const t399 = wf(scene, 5, 'three hundred');
  const t400 = wf(scene, 5, 'four hundred');
  const t100 = wf(scene, 6, 'one hundred');
  const t401 = wf(scene, 6, 'four hundred one');
  const tBig = wf(scene, 6, 'too big');
  const tLast = wf(scene, 6, 'ninety nine');
  const tHalf = wf(scene, 7, 'half the limit');
  const tFif = wf(scene, 7, 'fifteen');
  const rect = (x: number, y: number, w: number, h: number, col: string, bg: string, s: number, pulse = 0) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px solid ${col}`, background: bg, opacity: ease(f, s, 8), boxShadow: pulse > 0.05 ? `0 0 ${30 * pulse}px ${col}` : 'none' }} />
  );
  const pr = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - tRect) / 30)));
  return (
    <>
      {/* line 0: square both sides */}
      <Win from={0} to={L[1]}>
        <EqSplit x={960} y={330} center size={72} parts={[[T`\sqrt{n}+\sqrt{n+1}<20`, 0]]} />
        <EqSplit x={960} y={470} center size={72} parts={[[T`\left(\sqrt{n}+\sqrt{n+1}\right)^2<20^2`, tSq]]} />
      </Win>
      {/* the square */}
      <Win from={tPic} to={INF}>
        {rect(SX, SY, SS, SS, INK, 'rgba(255,255,255,0.6)', tPic)}
        <div style={{ position: 'absolute', left: SX, top: SY - 14, width: SA, height: 10, background: GRN, borderRadius: 5 }} />
        <div style={{ position: 'absolute', left: SX + SA, top: SY - 14, width: SB, height: 10, background: VIO, borderRadius: 5 }} />
        <div style={{ position: 'absolute', left: SX - 14, top: SY, width: 10, height: SA, background: GRN, borderRadius: 5 }} />
        <div style={{ position: 'absolute', left: SX - 14, top: SY + SA, width: 10, height: SB, background: VIO, borderRadius: 5 }} />
        <Label x={SX + SA / 2} y={SY - 90} start={tPic} size={56} color={GRN}><Tex tex={T`\sqrt{n}`} size={60} /></Label>
        <Label x={SX + SA + SB / 2} y={SY - 90} start={tPic} size={56} color={VIO}><Tex tex={T`\sqrt{n+1}`} size={60} /></Label>
        {f >= tSplit && (
          <>
            {rect(SX, SY, SA, SA, GRN, 'rgba(12,194,129,0.20)', tSplit)}
            {rect(SX + SA, SY + SA, SB, SB, VIO, 'rgba(123,97,255,0.20)', tSplit)}
            {rect(SX + SA, SY, SB, SA, AMB, 'rgba(245,165,36,0.22)', tSplit, pr)}
            {rect(SX, SY + SA, SA, SB, AMB, 'rgba(245,165,36,0.22)', tSplit, pr)}
          </>
        )}
        <Label x={SX + SA / 2} y={SY + SA / 2 - 36} start={tN} size={64} weight={900} color={GRN}>n</Label>
        <Label x={SX + SA + SB / 2} y={SY + SA + SB / 2 - 36} start={tN1} size={64} weight={900} color={VIO}>n + 1</Label>
        {[[SX + SA + SB / 2, SY + SA / 2], [SX + SA / 2, SY + SA + SB / 2]].map(([x, y]) => (
          <Label key={x} x={x} y={y - 70} start={tOne} size={48} color={AMBT}>
            <div style={{ textAlign: 'center' }}><Tex tex={T`\sqrt{n}`} size={48} color={AMBT} /></div>
            <Tex tex={T`\times\sqrt{n+1}`} size={48} color={AMBT} />
          </Label>
        ))}
      </Win>
      {/* right column */}
      <Win from={0} to={L[3]}>
        <EqSplit x={740} y={260} size={64} parts={[[T`\text{side}=\sqrt{n}+\sqrt{n+1}`, tSide]]} />
      </Win>
      <Win from={0} to={L[7]}>
        <EqSplit x={740} y={170} size={64} parts={[[T`20^2=400`, t20]]} />
        <EqSplit x={740} y={260} size={56} parts={[[T`\textcolor{#0cc281}{\sqrt{n}\sqrt{n}}<\textcolor{#b45309}{\sqrt{n}\sqrt{n+1}}<\textcolor{#7b61ff}{\sqrt{n+1}\sqrt{n+1}}`, tOne]]} />
        <EqSplit x={740} y={350} size={60} parts={[[T`n<\textcolor{#b45309}{\sqrt{n}\sqrt{n+1}}<n+1`, tBetween]]} />
        <EqSplit x={740} y={440} size={56} parts={[[T`\text{area}>n+n+1+2n`, tMore], [T`=4n+1`, wf(scene, 4, 'four n')]]} />
        <EqSplit x={740} y={530} size={56} parts={[[T`\text{area}<n+n+1+2(n+1)`, tLess], [T`=4n+3`, wf(scene, 4, 'four n', 0, 0, 1)]]} />
      </Win>
      <Win from={t99 - 4} to={t100 - 4}>
        <EqSplit x={740} y={620} size={60} parts={[[T`n=99\text{:}\ `, t99], [T`\text{area}<4\times 99+3`, t99 + 20], [T`=399`, t399]]} />
        <Chip x={740} y={715} start={t400} color={OK} size={56}>399 &lt; 400: works ✓</Chip>
      </Win>
      <Win from={t100 - 4} to={L[7]}>
        <EqSplit x={740} y={620} size={60} parts={[[T`n=100\text{:}\ `, t100], [T`\text{area}>4\times 100+1`, t100 + 20], [T`=401`, t401]]} />
        <Chip x={740} y={715} start={tBig} color={RED} size={56}>too big ✗</Chip>
        <Chip x={1100} y={715} start={tLast} color={OK} size={56}>99 is the last one</Chip>
      </Win>
      {/* line 7: when */}
      <Win from={tHalf} to={INF}>
        <Chip x={740} y={300} start={tHalf} color={VIO} size={56}>half the limit isn&apos;t whole</Chip>
        <EqSplit x={740} y={420} size={72} parts={[[T`\text{limit }15\text{: half is }7.5`, tFif - 6]]} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = Array.from({ length: 7 }, (_, i) => at(scene, i));
  const sC = wf(scene, 0, 'just over');
  const sA = wf(scene, 1, 'less than ten');
  const sD = wf(scene, 3, 'single root');
  const sE = wf(scene, 6, 'half');
  const r5 = wf(scene, 5, 'root nine');
  const s3 = sq(scene, 5, 'three plus four seven');
  const s25 = sq(scene, 5, 'nine plus sixteen twenty', 'but');
  const s5 = sq(scene, 5, 'only five');
  return (
    <>
      <ChoiceRow x={60} y={170} size={56} greenAt={0} struck={[sA, 0, sC, sD, sE].map((v, i) => (i === 1 ? INF : v))} />
      <Win from={0} to={L[1]}>
        <EqSplit x={960} y={420} center size={80} parts={[[T`n=100\text{:}\ `, wf(scene, 0, 'n equals')], [T`10+\sqrt{101}`, wf(scene, 0, 'total')], [T`>20`, wf(scene, 0, 'over twenty')]]} />
      </Win>
      <Win from={L[1]} to={L[3] + 60}>
        <EqSplit x={960} y={400} center size={72} parts={[[T`\sqrt{n}<10\ \text{and}\ \sqrt{n+1}<10`, wf(scene, 1, 'both roots')], [<span key="x" style={{ color: RED, fontWeight: 900, fontSize: 90 }}>✗</span>, sA + 10]]} />
        <EqSplit x={960} y={560} center size={72} color={OK} parts={[[T`\sqrt{100}=10`, wf(scene, 2, 'exactly ten')], [T`\ \text{and}\ \sqrt{99}<10`, wf(scene, 2, 'other one')], [<span key="v" style={{ color: OK, fontWeight: 900, fontSize: 90 }}>✓</span>, wf(scene, 2, 'less')]]} />
      </Win>
      <Win from={L[3]} to={L[5]}>
        <EqSplit x={960} y={400} center size={72} parts={[[T`\sqrt{n}+\sqrt{n+1}\ \to\ \sqrt{n+(n+1)}<20`, wf(scene, 3, 'single root')]]} />
        <EqSplit x={960} y={560} center size={72} parts={[[T`2n+1<400`, wf(scene, 4, 'two n')], [T`\ \text{so}\ n\le 199`, wf(scene, 4, 'four hundred') + 14], [<span key="x2" style={{ color: RED, fontWeight: 900, fontSize: 90 }}>✗</span>, wf(scene, 4, 'roots') + 6]]} />
        <Label x={960} y={690} start={wf(scene, 4, 'roots')} size={56} color={RED}>roots don&apos;t add that way</Label>
      </Win>
      <Win from={L[5]} to={L[6] + 36}>
        <EqSplit x={960} y={320} center size={72} parts={[[T`\sqrt{9}+\sqrt{16}`, r5], [T`=3+4`, s3[0] - 12], [T`=7`, s3[3]]]} />
        <EqSplit x={960} y={440} center size={72} parts={[[T`9+16=25`, s25[2] - 10], [T`\Rightarrow\ \sqrt{25}`, wf(scene, 5, 'its root')], [T`=5`, s5[1]]]} />
        <EqSplit x={960} y={570} center size={72} color={RED} parts={[[T`\sqrt{9}+\sqrt{16}\ne\sqrt{9+16}`, s5[0]]]} />
      </Win>
      <Win from={L[6]} to={INF}>
        <EqSplit x={960} y={400} center size={72} parts={[[T`\sqrt{n+(n+1)}<20`, L[6] + 38], [<span key="x3" style={{ color: RED, fontWeight: 900, fontSize: 90 }}>✗</span>, wf(scene, 6, 'slip')]]} />
        <EqSplit x={960} y={560} center size={80} parts={[[T`400\div 2=200`, wf(scene, 6, 'half')]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 120, top: 270, width: 1680, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', fontSize: 52, fontWeight: 700, lineHeight: 1.4, opacity: ease(useCurrentFrame(), at(scene, 0), 8) }}>
      How many positive whole numbers <Tex tex="n" size={52} /> make this one true?
    </div>
    <EqSplit x={960} y={480} center size={104} parts={[[T`\sqrt{n}+\sqrt{n+1}`, wf(scene, 1, 'square root')], [T`<14`, wf(scene, 1, 'fourteen') - 6]]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 250, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
      How many positive whole numbers <Tex tex="n" size={52} /> make this one true?
    </div>
    <EqSplit x={680} y={500} center size={80} parts={[[T`\sqrt{n}+\sqrt{n+1}<14`, 0]]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const V = 110; // px per unit, limit 14
const VX = 170;
const VLIM = VX + 14 * V;
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = lineEnd(scene, 4);
  const t7 = wf(scene, 0, 'seven');
  const t49 = wf(scene, 0, 'forty nine');
  const tTest = wf(scene, 0, 'test');
  const tMore = wf(scene, 1, 'little over');
  const tOver = wf(scene, 1, 'over fourteen');
  const tFail = wf(scene, 1, 'fails');
  const tBack = wf(scene, 2, 'step back');
  const tQ = wf(scene, 2, 'bigger root');
  const tLess = wf(scene, 2, 'little less');
  const tWorks = wf(scene, 2, 'works');
  const t3 = [wf(scene, 3, 'smaller'), wf(scene, 3, 'smaller') + 20, wf(scene, 3, 'bigger'), wf(scene, 3, 'count')];
  const tAns = wf(scene, 4, 'forty eight');
  const bw = 7 * V + 0.35 * V * ease(f, tMore, 14);
  const P = 6.65 * V;
  return (
    <>
      <Limit x={VLIM} y={YB} start={wf(scene, 0, 'fourteen')} end={L[3]} label="limit 14" />
      <Win from={0} to={L[2]}>
        <Bar x={VX} w={7 * V} color={GRN} start={t7}>{f >= L[1] ? <Tex tex={T`\sqrt{49}=7`} size={60} /> : '7'}</Bar>
        <Bar x={VX + 7 * V} w={f < L[1] ? 7 * V : bw} color={VIO} start={t7 + 6}>{f < L[1] ? '7' : <Tex tex={T`\sqrt{50}`} size={60} />}</Bar>
        <EqSplit x={VX} y={640} size={72} parts={[[T`14\div 2=7`, t7]]} />
        <EqSplit x={VX} y={750} size={72} parts={[[T`7=\sqrt{49}`, wf(scene, 0, 'root')]]} />
        <Chip x={140} y={190} start={tTest} color={INK} soft size={52}>test n = 49</Chip>
      </Win>
      {/* line 1 overrides the bars above: the second bar is root fifty */}
      <Win from={tMore} to={L[2]}>
        <div style={{ position: 'absolute', left: VLIM, top: YB + 2, width: 0.35 * V * ease(f, tOver, 10), height: BH - 4, background: RED, borderRadius: '0 16px 16px 0' }} />
        <Label x={VX + 10.5 * V} y={YB + BH + 30} start={tMore} size={52} color={VIO}>a little more than 7</Label>
        <Label x={1040} y={YB + BH + 120} start={tMore} size={48} color={MUT} weight={700}>gap stretched so you can see it</Label>
      </Win>
      <Chip x={960} y={720} center start={tOver} end={L[2] + 20} color={RED} size={60}>{f >= tFail ? 'n = 49 fails ✗' : 'total over 14 ✗'}</Chip>
      <Win from={tLess} to={L[3] + 40}>
        <Chip x={960} y={720} center start={tLess} color={OK} size={60}>{f >= tWorks ? 'it works ✓' : 'total under 14 ✓'}</Chip>
      </Win>
      <Win from={tBack - 2} to={L[3]}>
        <Chip x={140} y={190} start={tBack} color={VIO} soft size={52}>one before 49</Chip>
        <Bar x={VX} w={P} color={VIO} start={tBack} y={YB}>?</Bar>
        <Bar x={VX + P} w={7 * V} color={GRN} start={tQ} y={YB}><Tex tex={T`\sqrt{49}=7`} size={60} /></Bar>
        <Label x={VX + P / 2} y={YB - 80} start={tLess} size={52} color={VIO}>a little less than 7</Label>
        <Label x={960} y={YB + BH + 120} start={tLess} size={48} color={MUT} weight={700}>gap stretched so you can see it</Label>
      </Win>
      <CountStrip y={330} last="49" t={t3} tAns={tAns} ans="48" end={INF} />
      <Badge x={1550} y={400} value="48" start={tAns} />
      <Confetti x={1550} y={400} start={tAns} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const tSplit = wf(scene, 0, 'split');
  return (
    <Win from={0} to={L2}>
      <Label x={960} y={190} start={tSplit} size={72} weight={900} color={VIO}>split the limit in half</Label>
      <Bar x={210} y={330} w={1500} color={MUT} start={wf(scene, 0, 'two parts')} end={tSplit + 10}>limit</Bar>
      <Bar x={210} y={330} w={742} color={GRN} start={tSplit + 10}>half</Bar>
      <Bar x={968} y={330} w={742} color={VIO} start={tSplit + 10}>half</Bar>
      <Chip x={960} y={620} center start={wf(scene, 0, 'test')} color={OK} size={60}>test right there</Chip>
      <Win from={at(scene, 1)} to={INF}>
        <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
        <Chip x={700} y={330} center start={wf(scene, 1, 'last')} color={OK} size={64}>n ✓</Chip>
        <Chip x={1220} y={330} center start={wf(scene, 1, 'first')} color={RED} size={64}>n + 1 ✗</Chip>
        <Label x={700} y={470} start={wf(scene, 1, 'last')} size={52} color={OK}>last that works</Label>
        <Label x={1220} y={470} start={wf(scene, 1, 'first')} size={52} color={RED}>first that fails</Label>
      </Win>
    </Win>
  );
};
const RecapAll: SceneComponent = (p) => (
  <>
    <Recap {...p} />
    <SignOff start={at(p.scene, 2, 0.1)} text="Keep rooting for square roots!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-aim': Aim,
  'sol1-test': Test,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: RecapAll,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two root bars under a limit line, off scale. No answer, no 10, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How far', 'can n', <span key="g" style={{ color: RED }}>go?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 420 }}>
      <div style={{ position: 'absolute', left: 585, top: 40, width: 12, height: 300, background: INK, borderRadius: 6 }} />
      <div style={{ position: 'absolute', left: 535, top: -30, fontSize: 64, fontWeight: 900 }}>20</div>
      <div style={{ position: 'absolute', left: 20, top: 140, width: 240, height: 110, borderRadius: 20, background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex="\sqrt{n}" size={64} /></div>
      <div style={{ position: 'absolute', left: 268, top: 140, width: 270, height: 110, borderRadius: 20, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex="\sqrt{n+1}" size={64} /></div>
    </div>
  </ThumbFrame>
);

export type { Scene };
