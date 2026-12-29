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

export const SLUG = '2026-12-24-one-more-zero-steps';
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
const NEU = '#e8eaf1';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) {
    const parts = w.split('-');
    parts.forEach((p, k) => out.push([p, fr + k * 10])); // "twenty-five" = two words, ~10 frames apart
  }
  return out;
};

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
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
/** Frames of a run of spoken words in order. */
const sq = (s: Scene, i: number, words: string): number[] => {
  const ws = WS(s, i);
  let cur = 0;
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

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={`{}${t}{}`} /* {} = normal operator spacing at the split */ size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A pill. `strike` = frame a red line crosses it (a wrong idea). */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, strike = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {f >= strike && <div style={{ position: 'absolute', left: 10, top: '50%', marginTop: -5, width: `${ease(f, strike, 12) * 94}%`, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />}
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A round token with a number in it. */
const Tok: React.FC<{ x: number; y: number; n: string | number; start: number; color?: string; end?: number }> = ({ x, y, n, start, color = VIO, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 72, height: 72, borderRadius: '50%', background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>{n}</div>
  );
};
type Kind = 'n' | 'g' | 'r' | 'v' | 'x';
type Marks = Record<number, [Kind, number][]>;
const addM = (m: Marks, n: number, k: Kind, s: number) => {
  (m[n] ||= []).push([k, s]);
  m[n].sort((a, b) => a[1] - b[1]);
};
const kindOf = (m: [Kind, number][] | undefined, f: number): [Kind, number] => {
  let r: [Kind, number] = ['n', -100];
  if (m) for (const e of m) if (f >= e[1]) r = e;
  return r;
};
const cellStyle = (k: Kind): React.CSSProperties =>
  k === 'g' ? { background: 'rgba(33,196,93,0.22)', border: `4px solid ${OK}`, color: '#16813f' }
    : k === 'r' || k === 'x' ? { background: 'rgba(239,67,67,0.14)', border: `4px solid ${RED}`, color: RED }
      : k === 'v' ? { background: 'rgba(123,97,255,0.16)', border: `4px solid ${VIO}`, color: VIO }
        : { background: NEU, border: '4px solid #cfd4e2', color: C.ink };
const ZTile: React.FC<{ x: number; y: number; start: number; w?: number; h?: number; fs?: number }> = ({ x, y, start, w = 130, h = 150, fs = 100 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: 'rgba(33,196,93,0.18)', border: `6px solid ${OK}`, color: '#16813f', fontSize: fs, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: `0 0 ${10 + 10 * Math.sin(f / 6)}px ${OK}` }}>0</div>
  );
};

// ---------- cells: one chip per multiple, placed freely ----------
type Item = { n: number; x: number; y: number; t: number };
const Cells: React.FC<{ items: Item[]; marks?: Marks; end?: number }> = ({ items, marks = {}, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map(({ n, x, y, t }) => {
        if (f < t || f >= end) return null;
        const [k, s] = kindOf(marks[n], f);
        const pp = k === 'n' ? 1 : Math.min(1.1, pop(f, s));
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: 150, height: 86, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800, opacity: ease(f, t, 8), transform: `scale(${pp})`, ...cellStyle(k) }}>
            {n}
          </div>
        );
      })}
    </>
  );
};

// ---------- question card and choice chips ----------
const nf = T`n!`;
const pf = T`(n-1)!`;
const QC: React.FC<{ y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; variant?: boolean }> = ({ y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, variant = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {!variant && <>Here <Tex tex={nf} size={Math.max(sz, 56)} /> means {mk(m1, <Tex tex={T`1 \times 2 \times \cdots \times n`} size={Math.max(sz, 56)} />)}. </>}
      For how many positive integers <Tex tex="n" size={Math.max(sz, 56)} /> {mk(m2, variant ? <span style={{ color: VIO, fontWeight: 900 }}>from 1 to 200</span> : 'from 1 to 100')} does <Tex tex={nf} size={Math.max(sz, 56)} /> end in{' '}
      {mk(m3, variant ? <span>exactly <span style={{ color: VIO, fontWeight: 900 }}>TWO</span> more zeros</span> : 'exactly one more zero')} than {mk(m4, <span style={{ whiteSpace: 'nowrap' }}><Tex tex={pf} size={Math.max(sz, 56)} /></span>)}<span style={{ marginLeft: 12 }}>?</span>
    </div>
  );
};
const CHOICES = ['4', '16', '18', '20', '24'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro: a staircase of factorial cards, the last one gains a 0 ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ez = wf(scene, 0, 'extra zero');
  const cards = ['1!', '2!', '3!', '…', 'n!'];
  return (
    <>
      {cards.map((c, i) => {
        const s = i * 7;
        const h = 300 + i * 50;
        const x = 130 + i * 340 + (1 - ease(f, s, 24)) * 500;
        const last = i === 4;
        return (
          <div key={c} style={{ position: 'absolute', left: x, top: 760 - h, width: 300, height: h, boxSizing: 'border-box', background: C.card, border: `5px solid ${last && f >= ez ? OK : C.line}`, borderRadius: 36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, s, 10), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
            <div style={{ fontSize: 96, fontWeight: 900, color: C.ink }}>{c}</div>
            {c !== '…' && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {(last ? [0, 1, 2] : [2]).map((j) => (last && j === 2 && f >= ez ? <div key={j} style={{ width: 70, height: 92, boxSizing: 'border-box', borderRadius: 14, background: 'rgba(33,196,93,0.18)', border: `5px solid ${OK}`, color: '#16813f', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, ez))})`, boxShadow: `0 0 ${10 + 10 * Math.sin(f / 6)}px ${OK}` }}>0</div> : <div key={j} style={{ width: 58, height: 76, borderRadius: 12, background: MET, filter: 'blur(9px)' }} />))}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 4, 'four'), wf(scene, 4, 'sixteen'), wf(scene, 4, 'eighteen'), wf(scene, 4, 'twenty'), wf(scene, 4, 'twenty four')];
  return (
    <>
      <QC y={170} w={1800} sz={56} m1={wf(scene, 1, 'one times two')} m2={wf(scene, 2, 'one to one hundred')} m3={wf(scene, 3, 'exactly one more zero')} m4={wf(scene, 3, 'just before')} />
      <ChoiceRow x={150} y={600} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked: 4! and 5! ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QC y={140} w={1800} sz={50} />
    <ChoiceRow x={150} y={440} size={52} />
    <EqSplit x={150} y={570} size={72} parts={[[T`4! =`, wf(scene, 0, 'four factorial')], [T`24`, wf(scene, 0, 'twenty four')]]} />
    <Chip x={620} y={575} start={wf(scene, 0, 'no zeros')} color={VIO} soft size={52}>0 zeros</Chip>
    <EqSplit x={150} y={690} size={72} parts={[[T`5! =`, wf(scene, 1, 'five factorial')], [T`12{\color{#21c45d}0}`, wf(scene, 1, 'one hundred twenty')]]} />
    <Chip x={620} y={695} start={wf(scene, 1, 'one zero')} color={OK} size={52}>1 zero</Chip>
    <Chip x={920} y={695} start={wf(scene, 1, 'five counts')} color={OK} soft size={52}>n = 5 ✓</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QC y={150} w={1300} sz={50} />
    <ChoiceRow x={60} y={620} size={52} />
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: the new five ----------
const Fives: SceneComponent = ({ scene }) => {
  const L4 = wf(scene, 3, 'which whole'); // keeps "one new 0" up over 2 s
  const fv = wf(scene, 2, 'fives');
  const tw = Array.from({ length: 14 }, (_, i) => wf(scene, 2, 'twos') + i * 2);
  return (
    <>
      <Win from={0} to={L4}>
        <EqSplit x={150} y={150} size={72} parts={[[T`n! =`, wf(scene, 0, 'each factorial')], [T`(n-1)! \times`, wf(scene, 0, 'one before')], [T`n`, wf(scene, 0, 'new number')]]} lastColor={GRN} />
        <ZTile x={150} y={290} start={wf(scene, 1, 'zero at')} w={90} h={110} fs={70} />
        <EqSplit x={290} y={308} size={72} parts={[[T`10 =`, wf(scene, 1, 'every ten')], [T`2 \times`, wf(scene, 1, 'a two')], [T`5`, wf(scene, 1, 'a five')]]} lastColor={GRN} />
        {tw.map((s, i) => <Tok key={i} x={150 + i * 78} y={450} n="2" start={s} color={VIO} />)}
        {[0, 1, 2].map((i) => <Tok key={i} x={150 + i * 78} y={550} n="5" start={fv + i * 3} color={GRN} />)}
        <Chip x={450} y={545} start={wf(scene, 2, 'decide')} color={GRN} size={52}>the fives decide</Chip>
        <EqSplit x={150} y={680} size={64} parts={[[T`\text{each new } 5`, wf(scene, 2, 'each new five')], [T`\to \text{ one new } 0`, wf(scene, 2, 'one new zero')]]} lastColor={OK} />
      </Win>
      <Win from={L4}>
        <Label x={960} y={260} start={L4} size={72} weight={900}>Which whole numbers bring exactly one <Tex tex="5" size={80} color={GRN} />?</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: count the multiples of five, take out the multiples of 25 ----------
const M5 = Array.from({ length: 20 }, (_, i) => (i + 1) * 5);
const List: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const t0 = wf(scene, 0, 'bring');
  const items: Item[] = M5.map((n, i) => ({ n, x: 130 + (i % 5) * 170, y: 170 + Math.floor(i / 5) * 105, t: t0 + i * 3 }));
  const marks: Marks = {};
  addM(marks, 25, 'v', wf(scene, 1, 'twenty five'));
  addM(marks, 25, 'r', wf(scene, 2, 'is out'));
  addM(marks, 50, 'r', wf(scene, 3, 'fifty'));
  addM(marks, 75, 'r', wf(scene, 3, 'seventy five'));
  addM(marks, 100, 'r', wf(scene, 3, 'one hundred'));
  const done = wf(scene, 5, 'sixteen');
  const end = lineEnd(scene, 5);
  return (
    <>
      <Cells items={items} marks={marks} />
      <EqSplit x={1060} y={180} size={64} parts={[[T`100 \div 5 =`, wf(scene, 0, 'one hundred')], [T`20`, wf(scene, 0, 'twenty')]]} />
      <Win from={L(1)} to={L(3)}>
        <EqSplit x={1060} y={310} size={64} parts={[[T`25 =`, wf(scene, 1, 'twenty five')], [T`5 \times`, wf(scene, 1, 'five times')], [T`5`, wf(scene, 1, 'times five', 1)]]} lastColor={VIO} />
        <Chip x={1060} y={405} start={wf(scene, 1, 'brings two')} color={VIO} soft size={52}>brings 2 fives</Chip>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={1060} y={525} size={64} parts={[[T`24! \to`, wf(scene, 2, 'twenty four')], [T`4 \text{ zeros}`, wf(scene, 2, 'four zeros')]]} />
        <EqSplit x={1060} y={615} size={64} parts={[[T`25! \to`, wf(scene, 2, 'twenty five factorial')], [T`6 \text{ zeros}`, wf(scene, 2, 'in six')]]} />
        <Chip x={1060} y={715} start={wf(scene, 2, 'two more')} color={RED} size={52}>+2: 25 is out</Chip>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Chip x={1060} y={310} start={wf(scene, 3, 'multiples of')} color={RED} soft size={52}>multiples of 25: 2 fives</Chip>
      </Win>
      <EqSplit x={1060} y={310} size={80} end={INF} parts={[[T`20`, wf(scene, 4, 'twenty')], [T`-`, wf(scene, 4, 'take away')], [T`4`, wf(scene, 4, 'those four')], [T`=`, wf(scene, 4, 'leaves')], [T`16`, done]]} lastColor={OK} />
      <ChoiceRow x={130} y={720} size={52} start={L(5)} greenAt={done} />
      <Badge x={1640} y={640} value="16" start={done} />
      <Confetti x={1640} y={640} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: four blocks of 25 ----------
const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardT = wf(scene, 0, 'blocks');
  const items: Item[] = M5.map((n, i) => ({ n, x: 330 + (i % 5) * 170, y: 154 + Math.floor(i / 5) * 112, t: Math.floor(i / 5) * 4 }));
  const marks: Marks = {};
  const g = (n: number, t: number) => addM(marks, n, 'g', t);
  g(5, wf(scene, 1, 'five')); g(10, wf(scene, 1, 'ten')); g(15, wf(scene, 1, 'fifteen')); g(20, wf(scene, 1, 'twenty'));
  addM(marks, 25, 'r', wf(scene, 1, 'twenty five'));
  g(30, wf(scene, 3, 'thirty')); g(35, wf(scene, 3, 'thirty five')); g(40, wf(scene, 3, 'forty')); g(45, wf(scene, 3, 'forty five'));
  addM(marks, 50, 'r', wf(scene, 3, 'fifty'));
  const fb = wf(scene, 4, 'four blocks');
  [55, 60, 65, 70].forEach((n, i) => g(n, fb + i * 4));
  [80, 85, 90, 95].forEach((n, i) => g(n, fb + 8 + i * 4));
  addM(marks, 75, 'r', fb + 16); addM(marks, 100, 'r', fb + 20);
  const four = [wf(scene, 2, 'four'), wf(scene, 3, 'work'), wf(scene, 4, 'four numbers'), wf(scene, 4, 'four numbers', 0, 6)];
  const labels = ['1–25', '26–50', '51–75', '76–100'];
  const prod = wf(scene, 4, 'four times four');
  return (
    <>
      {labels.map((l, r) => (
        <div key={l} style={{ position: 'absolute', left: 100, top: 145 + r * 112, width: 1500, height: 104, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.06)', opacity: ease(f, cardT + r * 8, 8) }}>
          <div style={{ position: 'absolute', left: 28, top: 14, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{l}</div>
        </div>
      ))}
      <Cells items={items} marks={marks} />
      {four.map((t, r) => <Chip key={r} x={1250} y={156 + r * 112} start={t} color={OK} size={48}>4 work</Chip>)}
      <EqSplit x={960} y={600} center size={84} parts={[[T`4 \times 4 =`, prod], [T`16`, wf(scene, 4, 'sixteen')]]} lastColor={OK} />
      <Chip x={960} y={735} center start={wf(scene, 5, 'pattern')} color={VIO} size={48}>pattern repeats: count one block, then multiply</Chip>
    </>
  );
};

// ---------- traps ----------
type Seg = { node: React.ReactNode; t: number };
const TrapRow: React.FC<{ y: number; letter: string; value: string; start: number; strike: number; segs: Seg[]; note?: Seg }> = ({ y, letter, value, start, strike, segs, note }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const wrong = f >= strike;
  return (
    <div style={{ position: 'absolute', left: 100, top: y, width: 1720, height: 120, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `6px solid ${wrong ? RED : 'transparent'}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', padding: '0 30px', gap: 30, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, width: 40 }}>{letter}</div>
      <div style={{ fontSize: 64, fontWeight: 900, color: wrong ? RED : C.ink, width: 100, textDecoration: wrong ? 'line-through' : 'none', textDecorationThickness: 6 }}>{value}</div>
      {segs.map((s, i) => <div key={i} style={{ opacity: ease(f, s.t, 10), marginLeft: i ? 30 : 0 }}>{s.node}</div>)}
      {note && <div style={{ marginLeft: 'auto', fontSize: 48, fontWeight: 800, color: RED, opacity: ease(f, note.t, 10) }}>{note.node}</div>}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const k = (s: string, c = C.ink) => <Tex tex={s} size={56} color={c} />;
  return (
    <>
      <TrapRow y={140} letter="A" value="4" start={at(scene, 0, 0.05)} strike={wf(scene, 0, 'do not work')}
        segs={[{ node: k(T`\text{only }25,\,50,\,75,\,100`), t: wf(scene, 0, 'twenty five') }]} note={{ node: 'these do NOT work', t: wf(scene, 0, 'do not work') }} />
      <TrapRow y={290} letter="D" value="20" start={at(scene, 1, 0.05)} strike={wf(scene, 1, 'but')}
        segs={[{ node: k(T`\text{every multiple of } 5`), t: wf(scene, 1, 'every multiple') }]} note={{ node: '4 add 2 zeros at once', t: wf(scene, 1, 'add two zeros') }} />
      <TrapRow y={440} letter="C" value="18" start={at(scene, 2, 0.05)} strike={wf(scene, 3, 'they go')}
        segs={[{ node: k(T`\text{out: } 25,\,50`), t: wf(scene, 2, 'only twenty five') }, { node: k(T`75 = 3 \times 25`, RED), t: wf(scene, 3, 'seventy five') }, { node: k(T`100 = 4 \times 25`, RED), t: wf(scene, 3, 'one hundred') }]} />
      <TrapRow y={590} letter="E" value="24" start={at(scene, 4, 0.05)} strike={wf(scene, 4, 'instead')}
        segs={[{ node: k(T`20 + 4`, RED), t: wf(scene, 4, 'adds') }, { node: k(T`100! \to 24 \text{ zeros}`), t: wf(scene, 5, 'one hundred factorial') }]} note={{ node: 'different question', t: wf(scene, 5, 'different question') }} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={300} center start={wf(scene, 0, 'your turn')} end={at(scene, 1)} color={VIO} size={80}>Your turn!</Chip>
    <Label x={960} y={480} start={wf(scene, 0, 'one to two hundred')} end={at(scene, 1)} size={72} weight={900}><Tex tex="n" size={80} /> from 1 to 200</Label>
    <Win from={at(scene, 1)}>
      <QC y={240} w={1800} sz={64} variant m2={at(scene, 1, 0.05)} m3={wf(scene, 1, 'exactly two')} m4={wf(scene, 1, 'just before')} />
    </Win>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QC y={170} w={1300} sz={56} variant />
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const L = (i: number) => at(scene, i);
  const seven = w(4, 'seven');
  const end = lineEnd(scene, 4);
  const t0 = w(1, 'over twenty five');
  const items: Item[] = [25, 50, 75, 100, 125, 150, 175, 200].map((n, i) => ({ n, x: 140 + i * 165, y: 380, t: t0 + i * 4 }));
  items.push({ n: 250, x: 1590, y: 380, t: w(3, 'two hundred fifty') });
  const marks: Marks = {};
  addM(marks, 125, 'r', w(2, "it's out"));
  const endMark = w(3, 'past the end');
  return (
    <>
      <EqSplit x={140} y={150} size={64} parts={[[T`2 \text{ new zeros}`, w(0, 'two new zeros')], [T`\to 2 \text{ fives}`, w(0, 'two fives')], [T`\to \text{multiple of } 25`, w(0, 'multiple of twenty five')]]} />
      <EqSplit x={140} y={250} size={64} parts={[[T`200 \div 25 =`, w(1, 'over twenty five')], [T`8`, w(1, 'is eight')]]} />
      <Cells items={items} marks={marks} />
      {f >= endMark && <div style={{ position: 'absolute', left: 1500, top: 350, width: 6, height: 150, borderRadius: 3, background: C.ink, opacity: ease(f, endMark, 8) }} />}
      <Label x={1500} y={500} start={endMark} size={48} color={C.muted}>end: 200</Label>
      <EqSplit x={140} y={520} size={64} parts={[[T`125 =`, w(2, 'one hundred twenty five')], [T`5 \times`, w(2, 'five times')], [T`5 \times`, w(2, 'times five', 1)], [T`5`, w(2, 'times five', 1, 1)]]} lastColor={RED} />
      <Label x={140} y={610} start={w(2, 'three fives')} center={false} size={52} color={RED}>brings 3 fives: out</Label>
      <EqSplit x={140} y={700} size={80} parts={[[T`8 - 1 =`, w(3, 'eight minus')], [T`7`, seven]]} lastColor={OK} />
      <Badge x={1640} y={720} value="7" start={seven} />
      <Confetti x={1640} y={720} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L3}>
        <Chip x={960} y={260} center start={wf(scene, 0, 'new zeros')} color={GRN} soft size={64}>new zeros = fives in <Tex tex="n" size={64} color={GRN} /></Chip>
        <Chip x={960} y={445} center start={wf(scene, 1, 'multiples of five')} color={VIO} size={64}>count the multiples of 5</Chip>
        <Chip x={960} y={630} center start={wf(scene, 1, 'take out')} color={RED} size={64}>take out the multiples of 25</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-fives': Fives,
  'sol1-list': List,
  sol2: Blocks,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail (`<slug>-thumb`): n! with one extra glowing 0. No fives, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What', 'makes a', <span key="u" style={{ color: VIO }}>new 0?</span>]}>
    <div style={{ width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 50 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 100, fontWeight: 900 }}>n!</span>
        <span style={{ fontSize: 70, fontWeight: 900, color: MET, margin: '0 6px' }}>=</span>
        <span style={{ fontSize: 80, fontWeight: 900, color: MET }}>…</span>
        {[0, 1].map((i) => (
          <div key={i} style={{ width: 84, height: 116, boxSizing: 'border-box', borderRadius: 18, background: NEU, border: '5px solid #cfd4e2', color: MET, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>0</div>
        ))}
        <div style={{ width: 84, height: 116, boxSizing: 'border-box', borderRadius: 18, background: 'rgba(33,196,93,0.18)', border: `6px solid ${OK}`, color: '#16813f', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 22px ${OK}` }}>0</div>
      </div>
      <div style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>vs</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap' }}>(n−1)!</span>
        <span style={{ fontSize: 70, fontWeight: 900, color: MET, margin: '0 6px' }}>=</span>
        <span style={{ fontSize: 80, fontWeight: 900, color: MET }}>…</span>
        {[0, 1].map((i) => (
          <div key={i} style={{ width: 84, height: 116, boxSizing: 'border-box', borderRadius: 18, background: NEU, border: '5px solid #cfd4e2', color: MET, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>0</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
