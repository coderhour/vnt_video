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

export const SLUG = '2026-12-24-mia-skips-counting';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not there. */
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

const rng = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const skipped = (n: number) => n % 3 === 0 || n % 5 === 0;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A run of tokens ("1, 2, 4") that each show when spoken. */
const Seq: React.FC<{ x: number; y: number; items: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, items, size = 64, color = C.ink, end = INF }) => {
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
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * (value.length > 2 ? 0.38 : 0.5), fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number; pulse?: number }> = ({ x, y, value, start, color, size = 120, end = INF, pulse }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pv = pulse !== undefined && f >= pulse && f < pulse + 26 ? Math.sin((Math.PI * (f - pulse)) / 26) : 0;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start)) * (1 + 0.18 * pv)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
/** A number Mia skips: dashed grey bubble with a struck number. */
const Ghost: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 130 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', border: `6px dashed ${MET}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, color: MET, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.08, pop(f, start))})` }}>
      {value}
      <div style={{ position: 'absolute', left: size * 0.12, top: size * 0.5 - 3, width: size * 0.76, height: 6, borderRadius: 3, background: MET, transform: 'rotate(-35deg)' }} />
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- number tiles ----------
const TW = 100, TH = 76, STEP = 112, X0 = 120;
const Tile: React.FC<{ n: string | number; x: number; y: number; at?: number; keep?: number; strike?: number; w?: number; h?: number; fs?: number; pulse?: number; end?: number; dashed?: boolean; qcolor?: string }> = ({
  n, x, y, at: a = -99, keep = INF, strike = INF, w = TW, h = TH, fs = 48, pulse, end = INF, dashed = false, qcolor,
}) => {
  const f = useCurrentFrame();
  if (f < a || f >= end) return null;
  const sk = f >= strike;
  const kp = !sk && f >= keep;
  const pv = pulse !== undefined && f >= pulse && f < pulse + 26 ? Math.sin((Math.PI * (f - pulse)) / 26) : 0;
  const ch = kp ? f - keep : sk ? f - strike : 99;
  const bump = ch >= 0 && ch < 14 ? Math.sin((Math.PI * ch) / 14) : 0;
  const bg = sk ? '#e3e6ee' : kp ? 'rgba(12,194,129,0.22)' : '#fff';
  const bd = sk ? '#c4cad8' : kp ? GRN : qcolor ?? '#cfd4e2';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: sk ? MET : qcolor ?? INK, background: bg,
      border: `5px ${dashed ? 'dashed' : 'solid'} ${bd}`, transform: `scale(${(1 + 0.2 * pv + 0.12 * bump) * Math.min(1.05, pop(f, a))})`, boxShadow: pv > 0.05 ? `0 0 ${24 * pv}px ${OK}` : '0 3px 8px rgba(30,40,80,0.08)', opacity: ease(f, a, 6) }}>
      {n}
      {sk && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={w} height={h}>
          <line x1={10} y1={h - 10} x2={w - 10} y2={10} stroke={MET} strokeWidth={6} strokeLinecap="round" opacity={ease(f, strike, 6)} />
        </svg>
      )}
    </div>
  );
};
/** A row of tiles for the numbers from..to, left to right from X0. */
const Tiles: React.FC<{ from: number; to: number; y: number; at?: (n: number) => number; keep?: (n: number) => number; strike?: (n: number) => number; pulse?: (n: number) => number | undefined }> = ({
  from, to, y, at: a = () => -99, keep, strike, pulse,
}) => (
  <>
    {rng(from, to).map((n) => (
      <Tile key={n} n={n} x={X0 + (n - from) * STEP} y={y} at={a(n)} keep={keep ? keep(n) : INF} strike={strike ? strike(n) : INF} pulse={pulse ? pulse(n) : undefined} />
    ))}
  </>
);
/** Final look of a block of 15 starting at `from`. */
const finalKeep = (n: number) => (skipped(n) ? INF : -99);
const finalStrike = (n: number) => (skipped(n) ? -99 : INF);

// ---------- question card and the five choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 165, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Mia counts 1, 2, 4, 7, 8, 11, …, {mk(m1, 'skipping every multiple of 3')} and {mk(m2, 'every multiple of 5')}. What is the {mk(m3, '200th number')} she says?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['360', '372', '373', '374', '375'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
/** The opening of the sequence, shown as bubbles: 1, 2, 4, 7, 8, 11, … */
const SEQ = [1, 2, 4, 7, 8, 11];
const SeqBubbles: React.FC<{ x0: number; y: number; step: number; size: number; starts: number[]; dots?: number }> = ({ x0, y, step, size, starts, dots = INF }) => (
  <>
    {SEQ.map((v, i) => <Dot key={v} x={x0 + i * step} y={y} value={String(v)} start={starts[i]} color={GRN} size={size} />)}
    <Label x={x0 + 6 * step} y={y - size * 0.45} start={dots} size={Math.round(size * 0.7)} color={MET} weight={900}>…</Label>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tC = wf(scene, 0, 'counts');
  const tS = wf(scene, 0, 'skipping');
  const tW = wf(scene, 0, 'where');
  const sx = (n: number) => 300 + (n - 1) * 190;
  return (
    <>
      <Dot x={sx(1)} y={470} value="1" start={tC} color={GRN} size={130} />
      <Dot x={sx(2)} y={470} value="2" start={tC + 14} color={GRN} size={130} />
      <Ghost x={sx(3)} y={470} value="3" start={tS} />
      <Dot x={sx(4)} y={470} value="4" start={tC + 28} color={GRN} size={130} />
      <Ghost x={sx(5)} y={470} value="5" start={tS + 8} />
      <Ghost x={sx(6)} y={470} value="6" start={tS + 16} />
      <Dot x={sx(7)} y={470} value="7" start={tC + 42} color={GRN} size={130} />
      <Dot x={sx(8) + 40} y={470} value="?" start={tW} color={VIO} size={130} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const cw = sq(scene, 4, 'sixty seventy two seventy three seventy four seventy five');
  const pulses = [0, 2, 4, 6, 8].map((i) => cw[i]);
  const b = sq(scene, 1, 'one two four seven eight eleven', 'counts');
  return (
    <>
      <QCard w={1800} sz={50} m1={wf(scene, 2, 'skips')} m2={wf(scene, 2, 'every multiple of five', 0, 0, 0)} m3={wf(scene, 3, 'two hundredth')} />
      <SeqBubbles x0={170} y={470} step={150} size={110} starts={b} dots={wf(scene, 1, 'and so on')} />
      <Chip x={120} y={575} start={wf(scene, 2, 'of three')} color={VIO} size={52}>skip multiples of 3</Chip>
      <Chip x={800} y={575} start={wf(scene, 2, 'of five')} color={AMB} size={52}>skip multiples of 5</Chip>
      <Label x={1500} y={430} start={wf(scene, 3, 'two hundredth')} size={64} color={VIO} weight={900}>200th = ?</Label>
      <ChoiceRow x={120} y={720} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'careful');
  const tP = wf(scene, 0, 'place');
  const t7 = wf(scene, 0, 'seven');
  const t4 = wf(scene, 0, 'fourth');
  const bx = [210, 380, 550, 720];
  const vals = ['1', '2', '4', '7'];
  const ord = ['1st', '2nd', '3rd', '4th'];
  return (
    <>
      <QCard y={165} w={1800} sz={48} />
      <ChoiceRow x={60} y={385} size={48} />
      {bx.map((x, i) => <Dot key={i} x={x} y={570} value={vals[i]} start={t0 + i * 8} color={GRN} size={120} pulse={i === 3 ? t7 : undefined} />)}
      {bx.map((x, i) => <Label key={i} x={x} y={640} start={tP + i * 8} size={52} color={i === 3 && f >= t4 ? VIO : MET} weight={900}>{ord[i]}</Label>)}
      <Chip x={150} y={718} start={t4} color={VIO} size={52}>4th → 7</Chip>
      <Tile n={15} x={1130} y={540} w={130} h={100} fs={64} at={wf(scene, 1, 'fifteen')} strike={wf(scene, 1, 'but')} />
      <Chip x={900} y={690} start={wf(scene, 1, 'of three')} color={VIO} size={48}>multiple of 3</Chip>
      <Chip x={1330} y={690} start={wf(scene, 1, 'of five')} color={AMB} size={48}>multiple of 5</Chip>
      <Label x={1580} y={555} start={wf(scene, 1, 'just one skip')} size={64} color={RED} weight={900}>1 skip</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={165} w={1240} sz={48} />
    <SeqBubbles x0={150} y={490} step={130} size={100} starts={[-99, -99, -99, -99, -99, -99]} dots={-99} />
    <ChoiceRow x={60} y={580} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the block ----------
const Block: SceneComponent = ({ scene }) => {
  const a0 = wf(scene, 0, 'one to', 0), a1 = wf(scene, 0, 'fifteen');
  const app = (n: number) => a0 + ((a1 - a0) * (n - 1)) / 14;
  const s3 = sq(scene, 1, 'three six nine twelve fifteen');
  const s5 = sq(scene, 1, 'five ten', 'so do');
  const st = (n: number) => (n % 3 === 0 ? s3[n / 3 - 1] : n % 5 === 0 ? s5[n / 5 - 1] : INF);
  const kw = sq(scene, 2, 'one two four seven eight eleven thirteen fourteen', 'she says');
  const kv = [1, 2, 4, 7, 8, 11, 13, 14];
  const kp = (n: number) => (kv.includes(n) ? kw[kv.indexOf(n)] : INF);
  return (
    <>
      <Tiles from={1} to={15} y={250} at={app} strike={st} keep={kp} />
      <Seq x={960} y={470} items={kv.map((v, i): [string, number] => [String(v), kw[i]])} size={72} color={GRN} />
      <Chip x={960} y={600} center start={wf(scene, 2, "that's eight", 1)} color={GRN} size={64}>8 numbers</Chip>
    </>
  );
};

// ---------- solution 1: the block repeats ----------
const Repeat: SceneComponent = ({ scene }) => {
  const tAdd = wf(scene, 1, 'adding');
  const tFif = wf(scene, 1, 'fifteen');
  const app2 = (n: number) => tAdd + ((n - 16) * 28) / 14;
  const tSk = wf(scene, 1, 'skipped');
  const tSd = wf(scene, 1, 'said');
  return (
    <>
      <Tiles from={1} to={15} y={190} keep={finalKeep} strike={finalStrike} pulse={(n) => (n === 15 ? wf(scene, 0, 'fifteen') : undefined)} />
      <Label x={960} y={400} start={wf(scene, 0, 'smallest')} end={tAdd} size={56}>smallest number that 3 and 5 both divide</Label>
      <Tiles from={16} to={30} y={310} at={app2} keep={(n) => (skipped(n) ? INF : tSd)} strike={(n) => (skipped(n) ? tSk : INF)} />
      <Chip x={960} y={440} center start={tFif} color={VIO} size={56}>+15</Chip>
      <Chip x={440} y={440} center start={wf(scene, 1, 'five threes')} color={INK} soft size={52}>5 threes</Chip>
      <Chip x={1480} y={440} center start={wf(scene, 1, 'three fives')} color={INK} soft size={52}>3 fives</Chip>
      <Label x={560} y={580} start={wf(scene, 2, 'eight')} size={80} color={GRN} weight={900}>8 said</Label>
      <Label x={1340} y={580} start={wf(scene, 2, 'seven')} size={80} color={MET} weight={900}>7 skipped</Label>
    </>
  );
};

// ---------- solution 1: jump by blocks ----------
const Jump: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tN = wf(scene, 1, 'twenty five');
  const tE = wf(scene, 1, 'three hundred');
  const L2 = at(scene, 2);
  const BX = 110, SW = 60, SP = 66, BY = 420;
  const pv = f >= L2 ? Math.sin((Math.PI * Math.min(26, f - L2)) / 26) : 0;
  return (
    <>
      <EqSplit x={960} y={200} center size={84} parts={[['200', wf(scene, 0, 'two hundred')], [T`\div`, wf(scene, 0, 'divided')], ['8', wf(scene, 0, 'divided by eight', 2)], ['= 25', wf(scene, 0, 'twenty five')]]} lastColor={VIO} />
      {rng(0, 24).map((i) => {
        const s = tN + i * 2;
        if (f < s) return null;
        const last = i === 24;
        const sc = last ? 1 + 0.25 * pv : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: BX + i * SP, top: BY, width: SW, height: 80, borderRadius: 10, overflow: 'hidden', display: 'flex', opacity: ease(f, s, 5), transform: `scale(${sc})`, boxShadow: last && pv > 0.05 ? `0 0 ${28 * pv}px ${OK}` : undefined, outline: last ? `4px solid ${INK}` : undefined }}>
            {rng(1, 15).map((n) => <div key={n} style={{ width: SW / 15, background: skipped(n) ? '#cfd4e2' : GRN }} />)}
          </div>
        );
      })}
      <Label x={560} y={520} start={tN} size={56} color={GRN} weight={900}>25 blocks</Label>
      <EqSplit x={1330} y={520} center size={72} parts={[[T`25 \times 15 = 375`, tE]]} />
      <Chip x={1470} y={645} center start={L2} color={GRN} size={52}>last number said in block 25</Chip>
    </>
  );
};

// ---------- solution 1: the landing ----------
const Answer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const flip = wf(scene, 2, 'three hundred');
  return (
    <>
      <Tile n="?" x={520} y={290} w={260} h={170} fs={96} at={wf(scene, 1, 'right before')} qcolor={VIO} end={flip} />
      <Tile n={374} x={520} y={290} w={260} h={170} fs={96} at={flip} keep={flip} />
      <Tile n={375} x={880} y={290} w={260} h={170} fs={88} at={wf(scene, 0, 'three hundred')} strike={wf(scene, 0, 'skips')} />
      <Chip x={1010} y={480} center start={wf(scene, 0, 'seventy five', 0, 2)} color={VIO} size={52}>÷ 3 ✓</Chip>
      <Chip x={1010} y={580} center start={wf(scene, 0, 'seventy five', 0, 14)} color={AMB} size={52}>÷ 5 ✓</Chip>
      <Chip x={650} y={480} center start={wf(scene, 1, 'right before', 0, 6)} end={flip} color={RED} size={52}>÷ 3 ✗</Chip>
      <Chip x={650} y={580} center start={wf(scene, 1, 'right before', 0, 14)} end={flip} color={RED} size={52}>÷ 5 ✗</Chip>
      <Chip x={650} y={480} center start={flip} color={GRN} size={52}>said ✓</Chip>
      <Badge x={1600} y={380} value="D" start={L3} size={220} />
      <Confetti x={1600} y={380} start={L3} seed={3} />
      <ChoiceRow x={420} y={700} size={64} greenAt={L3} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2: count the skips ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const BX = 120, BW2 = 1680, BY = 200;
  const wSk = (175 / 375) * BW2;
  const tBar = wf(scene, 0, 'count');
  const tSk = wf(scene, 2, 'one hundred seventy five');
  const tSaid = wf(scene, 3, 'is two hundred', 1);
  const t25 = wf(scene, 2, 'twenty five');
  const t375 = wf(scene, 4, 'seventy five');
  const flip = wf(scene, 5, 'three hundred');
  return (
    <>
      {f >= tBar && (
        <div style={{ position: 'absolute', left: BX, top: BY, width: BW2, height: 76, borderRadius: 16, background: '#e3e6ee', opacity: ease(f, tBar, 10), overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: wSk * ease(f, tSk, 16), height: 76, background: MET, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{f >= tSk + 10 ? '175 skips' : ''}</div>
          <div style={{ position: 'absolute', left: wSk, top: 0, width: (BW2 - wSk) * ease(f, tSaid, 16), height: 76, background: GRN, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{f >= tSaid + 10 ? '200 said' : ''}</div>
        </div>
      )}
      <Label x={BX + 14} y={285} start={tBar} size={52} color={INK} weight={900} center={false}>1</Label>
      <Label x={BX + BW2 - 90} y={285} start={wf(scene, 0, 'three hundred')} size={52} color={INK} weight={900} center={false}>375</Label>
      {/* L1 */}
      <EqSplit x={1000} y={380} end={L[2]} size={72} parts={[[T`375 \div 3`, wf(scene, 1, 'divide')], ['= 125', wf(scene, 1, 'one hundred')]]} lastColor={VIO} />
      <EqSplit x={1000} y={490} end={L[2]} size={72} parts={[[T`375 \div 5`, wf(scene, 1, 'divide', 0, 0, 1)], ['= 75', wf(scene, 1, 'seventy five')]]} lastColor={AMB} />
      {/* L2 two overlapping sets */}
      {f >= wf(scene, 1, 'multiples of three') && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(scene, 1, 'multiples of three'), 10) }} width={1920} height={1080}>
          <circle cx={400} cy={645} r={165} fill="rgba(123,97,255,0.18)" stroke={VIO} strokeWidth={6} />
          {f >= wf(scene, 1, 'multiples of five') && <circle cx={600} cy={645} r={165} fill="rgba(245,159,10,0.2)" stroke={AMB} strokeWidth={6} />}
        </svg>
      )}
      <Label x={330} y={620} start={wf(scene, 1, 'multiples of three')} size={64} color={VIO} weight={900}>3s</Label>
      <Label x={670} y={620} start={wf(scene, 1, 'multiples of five')} size={64} color={AMB} weight={900}>5s</Label>
      <Label x={330} y={385} start={wf(scene, 1, 'one hundred')} size={64} color={VIO} weight={900}>125</Label>
      <Label x={670} y={385} start={wf(scene, 1, 'seventy five')} size={64} color={AMB} weight={900}>75</Label>
      <Label x={500} y={572} start={t25} size={64} color={INK} weight={900}>25</Label>
      <Label x={500} y={640} start={t25} size={48} color={INK} weight={900}>15s</Label>
      <EqSplit x={1000} y={380} size={72} parts={[['125 + 75', wf(scene, 2, 'that makes')], ['= 200', wf(scene, 2, 'two hundred')]]} lastColor={MET} end={L[3]} />
      <EqSplit x={1000} y={490} size={72} parts={[['200 - 25', t25], ['= 175', tSk]]} lastColor={MET} end={L[3]} />
      <EqSplit x={1000} y={440} size={72} parts={[[T`375 - 175`, wf(scene, 3, 'three hundred')], ['= 200', tSaid]]} lastColor={OK} />
      {/* L4-L5 the last tile */}
      <Chip x={1130} y={546} center start={wf(scene, 4, 'two hundred')} color={VIO} size={52}>number 200</Chip>
      <Tile n="?" x={1000} y={656} w={260} h={140} fs={80} at={wf(scene, 4, 'number before')} qcolor={VIO} end={flip} />
      <Tile n={374} x={1000} y={656} w={260} h={140} fs={80} at={flip} keep={flip} />
      <Tile n={375} x={1330} y={656} w={260} h={140} fs={80} at={t375 - 8} strike={wf(scene, 4, 'is a skip')} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const hdr = (l: string, v: string, a: number, e: number, sk: number) => (
    <>
      <Chip x={120} y={152} start={a} end={e} color={RED} size={56}>{l} {v}</Chip>
      {f >= sk && f < e && <div style={{ position: 'absolute', left: 120, top: 152 + 42, width: 206, height: 8, borderRadius: 4, background: INK, opacity: ease(f, sk, 6) * (1 - ease(f, e - 7, 7)) }} />}
    </>
  );
  const w = (i: number, ph: string, sk = 0) => wf(scene, i, ph, sk);
  const sE = w(0, 'but'), sC = w(1, 'short'), sB = wf(scene, 2, 'twenty four', 0, 24), sA = w(3, 'only');
  return (
    <>
      <Card x={100} y={260} w={1720} h={560} start={0} />
      {hdr('E', '375', w(0, 'choice'), L[1], sE)}
      {hdr('C', '373', w(1, 'choice'), L[2], sC)}
      {hdr('B', '372', w(2, 'choice'), L[3], sB)}
      {hdr('A', '360', w(3, 'choice'), L[4], sA)}
      {/* E */}
      <Win from={L[0]} to={L[1]}>
        <Tile n={375} x={830} y={340} w={260} h={170} fs={88} at={w(0, 'seventy five')} strike={sE} />
        <Label x={960} y={560} start={w(0, 'ends')} size={56} color={INK}>end of block 25</Label>
        <Label x={960} y={650} start={sE} size={64} color={RED} weight={900}>Mia never says it</Label>
      </Win>
      {/* C */}
      <Win from={L[1]} to={L[2]}>
        <Tile n={373} x={830} y={340} w={260} h={170} fs={88} at={w(1, 'seventy three')} keep={w(1, 'place')} />
        <Label x={960} y={560} start={sC} size={56} color={INK}>one number short</Label>
        <Chip x={960} y={650} center start={w(1, 'place')} color={VIO} size={60}>place 199</Chip>
      </Win>
      {/* B */}
      <Win from={L[2]} to={L[3]}>
        <Tile n={372} x={830} y={340} w={260} h={170} fs={88} at={w(2, 'seventy two')} strike={sB} />
        <EqSplit x={960} y={580} center size={80} parts={[['372 =', w(2, 'is')], [T`3 \times 124`, w(2, 'three times')]]} />
      </Win>
      {/* A */}
      <Win from={L[3]} to={L[4]}>
        <Tile n={360} x={830} y={340} w={260} h={170} fs={88} at={w(3, 'sixty')} strike={w(3, 'and')} />
        <Label x={960} y={560} start={w(3, 'ends')} size={56} color={INK}>end of block 24</Label>
        <Label x={960} y={650} start={w(3, 'one hundred ninety two')} size={64} color={RED} weight={900}>192 said</Label>
      </Win>
      {/* habit */}
      <Win from={L[4]} to={INF}>
        <Label x={960} y={340} start={w(4, 'ask')} size={80} weight={900}>Is it on the list?</Label>
        <Chip x={460} y={520} center start={w(4, 'answer')} color={RED} size={60}>375 ✗</Chip>
        <Chip x={960} y={520} center start={wf(scene, 4, 'answer', 0, 8)} color={RED} size={60}>372 ✗</Chip>
        <Chip x={1460} y={520} center start={wf(scene, 4, 'answer', 0, 16)} color={RED} size={60}>360 ✗</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Now Mia {mk(m1, 'skips every multiple of 2 and every multiple of 7')}. What is the {mk(m2, '60th number')} she says?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={120} y={270} w={1680} sz={56} m1={wf(scene, 0, 'skips')} m2={wf(scene, 1, 'sixtieth')} />
    <Chip x={300} y={580} start={wf(scene, 0, 'of two')} color={VIO} size={60}>skip multiples of 2</Chip>
    <Chip x={1000} y={580} start={wf(scene, 0, 'of seven')} color={AMB} size={60}>skip multiples of 7</Chip>
    <Label x={960} y={700} start={wf(scene, 1, 'sixtieth')} size={80} color={VIO} weight={900}>60th = ?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={270} w={1240} sz={48} />
    <Chip x={100} y={620} start={0} color={VIO} size={52}>skip multiples of 2</Chip>
    <Chip x={100} y={720} start={0} color={AMB} size={52}>skip multiples of 7</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = lineEnd(scene, 4);
  const a0 = wf(scene, 0, 'both'), tF = wf(scene, 0, 'fourteen', 0, 0, 1);
  const app = (n: number) => a0 + ((n - 1) * 4);
  const kv = [1, 3, 5, 9, 11, 13];
  const kw = sq(scene, 1, 'one three five nine eleven thirteen', 'she says');
  const flip = wf(scene, 4, 'one hundred');
  const tSixty = wf(scene, 2, 'sixty');
  return (
    <>
      <Win from={0} to={L[3]}>
        {rng(1, 14).map((n) => {
          const sk = n % 2 === 0 || n % 7 === 0;
          return <Tile key={n} n={n} x={X0 + (n - 1) * STEP} y={200} at={app(n)} strike={sk ? L[1] + 4 : INF} keep={sk ? INF : kw[kv.indexOf(n)]} pulse={n === 14 ? tF : undefined} />;
        })}
      </Win>
      <Win from={L[1]} to={L[3]}>
        <Seq x={960} y={340} items={kv.map((v, i): [string, number] => [String(v), kw[i]])} size={72} color={GRN} />
        <Chip x={960} y={450} center start={wf(scene, 1, "that's six", 1)} color={GRN} size={60}>6 numbers</Chip>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <EqSplit x={960} y={560} center size={76} parts={[[T`60 \div 6`, tSixty], ['= 10', wf(scene, 2, 'ten blocks', 0)]]} lastColor={VIO} />
        <EqSplit x={960} y={680} center size={76} parts={[[T`10 \times 14`, wf(scene, 2, 'ten times')], ['= 140', wf(scene, 2, 'one hundred forty')]]} lastColor={VIO} />
      </Win>
      <Win from={L[3]} to={INF}>
        <Tile n="?" x={600} y={300} w={260} h={170} fs={96} at={wf(scene, 3, 'right before')} qcolor={VIO} end={flip} />
        <Tile n={139} x={600} y={300} w={260} h={170} fs={88} at={flip} keep={flip} />
        <Tile n={140} x={960} y={300} w={260} h={170} fs={88} at={wf(scene, 3, 'one hundred')} strike={wf(scene, 3, 'forty', 0, 10)} />
        <Chip x={1090} y={510} center start={wf(scene, 3, 'one hundred', 0, 4)} color={VIO} size={52}>÷ 2 ✓</Chip>
        <Chip x={1090} y={610} center start={wf(scene, 3, 'one hundred', 0, 16)} color={AMB} size={52}>÷ 7 ✓</Chip>
        <Badge x={1560} y={400} value="139" start={flip} size={260} />
        <Confetti x={1560} y={400} start={flip} seed={9} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Hop: React.FC<{ x1: number; x2: number; y: number; H: number; start: number; color: string }> = ({ x1, x2, y, H, start, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  const mx = (x1 + x2) / 2;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M ${x1} ${y} Q ${mx} ${y - H} ${x2} ${y}`} pathLength={1} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {p > 0.92 && <polygon points={`${x2},${y + 2} ${x2 - 13},${y - 20} ${x2 + 13},${y - 20}`} fill={color} />}
    </svg>
  );
};
const MiniBlock: React.FC<{ x: number; y: number; start: number; w?: number }> = ({ x, y, start, w = 20 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 0, borderRadius: 10, overflow: 'hidden', opacity: ease(f, start, 8), border: `4px solid ${INK}`, boxSizing: 'border-box', width: w * 15 + 8 }}>
      {rng(1, 15).map((n) => <div key={n} style={{ width: w, height: 64, background: skipped(n) ? '#cfd4e2' : GRN }} />)}
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const jumps = sq(scene, 1, 'jump');
  const bx = (i: number) => 150 + i * 330;
  return (
    <>
      <MiniBlock x={560} y={200} start={wf(scene, 0, 'block')} w={52} />
      <Label x={960} y={320} start={wf(scene, 0, 'count')} size={92} color={GRN} weight={900}>8 of 15</Label>
      {rng(0, 4).map((i) => <MiniBlock key={i} x={bx(i)} y={560} start={jumps[0] + i * 10} />)}
      {rng(0, 3).map((i) => <Hop key={i} x1={bx(i) + 154} x2={bx(i + 1) + 154} y={545} H={90} start={jumps[0] + 24 + i * 12} color={VIO} />)}
      <Label x={960} y={690} start={wf(scene, 1, 'check')} size={64} color={VIO} weight={900}>then check where you land</Label>
      <SignOff start={wf(scene, 1, 'happy')} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-block': Block,
  'sol1-repeat': Repeat,
  'sol1-jump': Jump,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the first numbers Mia says, the skipped ones struck. No answer, no choices.
const TB: React.FC<{ v: number; gap?: boolean }> = ({ v, gap = false }) => (
  <div style={{ width: 92, height: 92, boxSizing: 'border-box', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', fontSize: 52, fontWeight: 900,
    background: gap ? 'transparent' : GRN, color: gap ? MET : '#fff', border: gap ? `6px dashed ${MET}` : 'none' }}>
    {v}
    {gap && <div style={{ position: 'absolute', left: 12, top: 40, width: 68, height: 7, borderRadius: 4, background: MET, transform: 'rotate(-35deg)' }} />}
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Said', 'or', <span key="u" style={{ color: RED }}>Dropped?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', gap: 34 }}>
      <div style={{ display: 'flex', gap: 18 }}>{[1, 2, 3, 4, 5, 6].map((v) => <TB key={v} v={v} gap={skipped(v)} />)}</div>
      <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
        {[7, 8, 9, 10, 11].map((v) => <TB key={v} v={v} gap={skipped(v)} />)}
        <div style={{ fontSize: 80, fontWeight: 900, color: MET }}>…</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
