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

export const SLUG = '2026-12-24-parity-zigzag-digits';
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
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
// hyphenated words ("twenty-five", "four-digit") become two entries at the same frame
const WSC: Record<string, [string, number][]> = {};
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  if (!WSC[key]) WSC[key] = (WORDS as unknown as Words)[key].flatMap(([w, f]) => w.split('-').filter(Boolean).map((p): [string, number] => [p, f]));
  return WSC[key];
};

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if the phrase is not spoken. */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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
/** Same frames, but at least `gap` apart (words said together still appear one after another). */
const spread = (a: number[], gap = 8) => a.reduce<number[]>((o, v) => [...o, o.length ? Math.max(v, o[o.length - 1] + gap) : v], []);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t.replace(/^(\\times|\+) ?/, '$1\\:')} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 260 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 3 ? 88 : 110, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- digit tiles: odd = violet, even = green ----------
type K = 'o' | 'e' | 'n' | 'x';
const KCOL: Record<K, string> = { o: VIO, e: GRN, n: INK, x: RED };
const KBG: Record<K, string> = { o: VT, e: C.primarySoft, n: NEU, x: 'rgba(239,67,67,0.10)' };
const TW = 150, TH = 180, TG = 14;
// ww = tile width factor (rows of the words odd / even need wider tiles)
const slotL = (cx: number, sc: number, n: number, i: number, ww = 1) => cx - ((n * TW * ww + (n - 1) * TG) * sc) / 2 + i * (TW * ww + TG) * sc;
const slotC = (cx: number, sc: number, n: number, i: number, ww = 1) => slotL(cx, sc, n, i, ww) + (TW * ww * sc) / 2;

const Tile: React.FC<{ x: number; y: number; w: number; h: number; t: string; k: K; at: number; end?: number; fs: number; pulse?: number }> = ({ x, y, w, h, t, k, at: a, end = INF, fs, pulse }) => {
  const f = useCurrentFrame();
  if (f < a || f >= end) return null;
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 22)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: Math.min(w, h) * 0.15, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: KCOL[k], background: KBG[k], border: `${Math.max(4, w * 0.04)}px solid ${k === 'n' ? '#cfd4e2' : KCOL[k]}`,
      transform: `scale(${Math.min(1.1, pop(f, a)) * (1 + 0.14 * pl)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 4px 12px rgba(30,40,80,0.10)' }}>
      {t}
      {k === 'x' && <div style={{ position: 'absolute', right: -6, top: -h * 0.12, fontSize: Math.max(52, h * 0.38), color: RED, fontWeight: 900 }}>✗</div>}
    </div>
  );
};

type Ent = { i: number; t: string; k: K; at: number; end?: number; fs?: number };
/** A row of n slots (dashed outline), tiles that appear on their words, small tags under the tiles. */
const Row: React.FC<{ cx: number; y: number; sc?: number; ww?: number; n?: number; start?: number; end?: number; ents?: Ent[]; tags?: [number, string, number, string?][]; pulses?: [number, number][]; empty?: number[] }> = ({
  cx, y, sc = 1, ww = 1, n = 4, start = -99, end = INF, ents = [], tags = [], pulses = [], empty = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const w = TW * ww * sc, h = TH * sc;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>
      {Array.from({ length: n }, (_, i) => {
        const e = empty.length ? empty[i] : start;
        if (f < e) return null;
        return <div key={i} style={{ position: 'absolute', left: slotL(cx, sc, n, i, ww), top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22 * sc, border: '5px dashed #cfd4e2', background: '#fff' }} />;
      })}
      {ents.map((e, k) => (
        <Tile key={k} x={slotL(cx, sc, n, e.i, ww)} y={y} w={w} h={h} t={e.t} k={e.k} at={e.at} end={e.end} fs={e.fs ?? 112 * sc} pulse={pulses.find(([i]) => i === e.i)?.[1]} />
      ))}
      {tags.map(([i, text, a, col], k) => f >= a && (
        <div key={k} style={{ position: 'absolute', left: slotC(cx, sc, n, i, ww), top: y + h + 6, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color: col ?? INK, opacity: ease(f, a, 8) }}>{text}</div>
      ))}
    </div>
  );
};
const rowO = (a: number[], n = 4, first: 'o' | 'e' = 'o', fs = 52): Ent[] =>
  a.slice(0, n).map((at_, i) => ((i % 2 === 0) === (first === 'o') ? { i, t: 'odd', k: 'o' as K, at: at_, fs } : { i, t: 'even', k: 'e' as K, at: at_, fs }));
const kd = (d: string): K => (Number(d) % 2 ? 'o' : 'e');
/** A strip of small digit tiles. */
const Strip: React.FC<{ x: number; y: number; digits: string[]; at: number[]; w?: number; h?: number; end?: number }> = ({ x, y, digits, at: a, w = 100, h = 118, end = INF }) => (
  <>
    {digits.map((d, i) => <Tile key={i} x={x + i * (w + 10)} y={y} w={w} h={h} t={d} k={kd(d)} at={a[i]} end={end} fs={72} />)}
  </>
);

// ---------- question card and the five lettered chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; nd?: string; m1?: number; m3?: number; appear?: number }> = ({ x = 60, y = 150, w, sz, nd = 'four-digit', m1 = INF, m3 = INF, appear = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.35, ...fadeUp(f, appear, 10) }}>
      How many {mk(m1, nd)} numbers have digits that {mk(m3, 'switch between odd and even')}?
    </div>
  );
};
const CHOICES = ['625', '1000', '1125', '1250', '1500'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; appear?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, appear = -99, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, appear, 10) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Red trap chip "A · 625", struck at `strikeAt`. */
const TrapChip: React.FC<{ letter: string; v: string; start: number; end?: number; strikeAt: number }> = ({ letter, v, start, end = INF, strikeAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 60, top: 150, width: 380, height: 88, borderRadius: 999, background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {letter} · {v}
      <Strike x={40} y={42} w={300} start={strikeAt} color={INK} />
    </div>
  );
};

// ---------- intro ----------
const SL = { cx: 500, y: 140, sc: 0.7 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 200, 30);
  const d = spread(sq(scene, 0, 'three four seven zero'), 12);
  const tk = wf(scene, 0, 'taking');
  const cx = 800 + (SL.cx - 800) * k, y = 300 + (SL.y - 300) * k, sc = 1 + (SL.sc - 1) * k;
  return (
    <>
      <Row cx={cx} y={y} sc={sc} start={d[0] - 6} empty={[-99, -99, -99, -99]}
        ents={[{ i: 0, t: '3', k: 'o', at: d[0] }, { i: 1, t: '4', k: 'e', at: d[1] }, { i: 2, t: '7', k: 'o', at: d[2] }, { i: 3, t: '0', k: 'e', at: d[3] }]}
        tags={[[0, 'odd', tk, VIO], [1, 'even', tk + 6, GRN], [2, 'odd', tk + 12, VIO], [3, 'even', tk + 18, GRN]]} />
      <Label x={800} y={200} start={tk} end={204} size={64} weight={900} color={VIO}>taking turns</Label>
      <QCard y={370} w={1300} sz={50} appear={214} />
      <ChoiceRow x={60} y={590} size={56} appear={226} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const dg = sq(scene, 1, 'three four seven zero');
  const pulses = [
    wf(scene, 3, 'six hundred twenty five'), wf(scene, 3, 'one thousand', 0, 0, 0), wf(scene, 3, 'one thousand one hundred twenty five'),
    wf(scene, 4, 'one thousand two hundred fifty'), wf(scene, 4, 'one thousand five hundred'),
  ];
  return (
    <>
      <Row cx={SL.cx} y={SL.y} sc={SL.sc} empty={[-99, -99, -99, -99]} pulses={dg.map((v, i): [number, number] => [i, v])}
        ents={[{ i: 0, t: '3', k: 'o', at: -99 }, { i: 1, t: '4', k: 'e', at: -99 }, { i: 2, t: '7', k: 'o', at: -99 }, { i: 3, t: '0', k: 'e', at: -99 }]}
        tags={[[0, 'odd', -99, VIO], [1, 'even', -99, GRN], [2, 'odd', -99, VIO], [3, 'even', -99, GRN]]} />
      <QCard y={370} w={1300} sz={50} m1={wf(scene, 2, 'four digit')} m3={wf(scene, 2, 'switch between odd and even')} />
      <ChoiceRow x={60} y={590} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const nb = w(0, 'neighbors'), nv = w(0, 'never');
  const rep = spread(sq(scene, 2, 'three four three four'), 8);
  const zero = w(1, 'zero'), start = w(1, 'start');
  const A = 380, B = 600, cy = 470, AW = 190;
  return (
    <>
      <QCard w={1240} sz={48} y={140} />
      <ChoiceRow x={60} y={340} size={48} />
      <Win from={nb - 4} to={L2}>
        <Tile x={A} y={cy} w={AW} h={TH} t="odd" k="o" at={nb} fs={56} pulse={w(0, 'odd digit', 1)} />
        <Tile x={B} y={cy} w={AW} h={TH} t="even" k="e" at={nb + 6} fs={56} pulse={w(0, 'even one', 0)} />
        <Label x={(A + B + AW) / 2} y={cy + TH + 20} start={nv} size={56} color={RED} weight={900}>never match</Label>
      </Win>
      <Win from={L2} to={w(2, 'repeat') - 2}>
        <Tile x={300} y={cy} w={TW} h={TH} t="0" k="e" at={zero} fs={112} />
        <Label x={375} y={cy + TH + 14} start={w(1, 'even')} size={56} color={GRN} weight={900}>even</Label>
        <Row cx={1250} y={cy} sc={0.7} start={start - 6} ents={[{ i: 0, t: '0', k: 'x', at: start }]} />
        <Label x={1250} y={cy + 150} start={w(1, "can't")} size={56} color={RED} weight={900}>can't start with 0</Label>
      </Win>
      <Win from={L3} to={INF}>
        <Row cx={960} y={cy} sc={1} start={rep[0] - 6} empty={[-99, -99, -99, -99]}
          ents={[{ i: 0, t: '3', k: 'o', at: rep[0] }, { i: 1, t: '4', k: 'e', at: rep[1] }, { i: 2, t: '3', k: 'o', at: rep[2] }, { i: 3, t: '4', k: 'e', at: rep[3] }]} />
        <Label x={960} y={cy + TH + 20} start={w(2, 'repeat')} size={56} color={INK} weight={900}>digits may repeat</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={430} size={48} />
    <Row cx={460} y={590} sc={0.8} empty={[-99, -99, -99, -99]}
      ents={[{ i: 0, t: '3', k: 'o', at: -99 }, { i: 1, t: '4', k: 'e', at: -99 }, { i: 2, t: '7', k: 'o', at: -99 }, { i: 3, t: '0', k: 'e', at: -99 }]}
      tags={[[0, 'odd', -99, VIO], [1, 'even', -99, GRN], [2, 'odd', -99, VIO], [3, 'even', -99, GRN]]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: two patterns ----------
const PL = 500, PR = 1420, PSC = 0.85, PY = 300;
const Patterns: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const o1 = spread(sq(scene, 1, 'odd even odd even', 'pattern'), 10);
  const e1 = spread(sq(scene, 2, 'even odd even odd', 'must'), 10);
  return (
    <>
      <Chip x={PL} y={170} center start={w(0, 'odd or even')} color={VIO} soft size={56}>first digit odd?</Chip>
      <Chip x={PR} y={170} center start={w(0, 'or even', 1)} color={GRN} soft size={56}>first digit even?</Chip>
      <Row cx={PL} y={PY} sc={PSC} ww={1.3} start={o1[0] - 8} ents={rowO(o1, 4, 'o', 52)} />
      <Row cx={PR} y={PY} sc={PSC} ww={1.3} start={e1[0] - 8} ents={rowO(e1, 4, 'e', 52)} />
      <Label x={PL} y={PY + 175} start={w(1, 'pattern')} size={56} color={VIO}>pattern 1</Label>
      <Label x={PR} y={PY + 175} start={w(2, 'must')} size={56} color={GRN}>pattern 2</Label>
      <Chip x={960} y={640} center start={w(2, 'fits')} color={INK} soft size={60}>each one we want fits ONE pattern</Chip>
    </>
  );
};

// ---------- solution 1: odd first ----------
const OddFirst: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const od = sq(scene, 0, 'one three five seven nine', 'digits');
  const ev = sq(scene, 1, 'zero two four six eight', 'digits');
  const fv = [0, 1, 2, 3].map((i) => w(2, 'has five', 1) + i * 10);
  const mul = sq(scene, 3, 'five five five five', 'multiply');
  const rowAt = w(2, 'odd-first');
  const CX = 960, RY = 470, RSC = 0.9;
  return (
    <>
      <Strip x={118} y={150} digits={['1', '3', '5', '7', '9']} at={od} />
      <Strip x={118} y={290} digits={['0', '2', '4', '6', '8']} at={ev} />
      <Label x={700} y={185} center={false} start={w(0, 'five odd')} size={52} color={VIO} weight={900}>5 odd digits</Label>
      <Label x={700} y={325} center={false} start={w(1, 'five even')} size={52} color={GRN} weight={900}>5 even digits</Label>
      <Row cx={CX} y={RY} sc={RSC} ww={1.3} start={rowAt - 6} ents={rowO([rowAt, rowAt + 8, rowAt + 16, rowAt + 24], 4, 'o', 52)} />
      {fv.map((t, i) => <Label key={i} x={slotC(CX, RSC, 4, i, 1.3)} y={RY + TH * RSC + 8} start={t} size={64} weight={900}>5</Label>)}
      <EqSplit x={CX - 300} y={RY + 275} parts={[[T`5`, mul[0]], [T`\times 5`, mul[1]], [T`\times 5`, mul[2]], [T`\times 5`, mul[3]], [T`= 625`, w(4, 'six hundred twenty five')]]} lastColor={VIO} />
    </>
  );
};

// ---------- solution 1: even first, total ----------
const EvenFirst: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const CX = 680, RY = 300, RSC = 1, WW = 1.15;
  const rowAt = w(0, 'even-first');
  const ch = sq(scene, 0, 'two four six eight', "it's");
  const zero = w(0, 'zero');
  const f4 = w(0, 'four choices');
  const f5 = [0, 1, 2].map((i) => w(1, 'five choices') + i * 10);
  const m = sq(scene, 2, 'four five five five');
  const L5 = at(scene, 4);
  const c0 = slotC(CX, RSC, 4, 0, WW);
  return (
    <>
      <Row cx={CX} y={RY} sc={RSC} ww={WW} start={rowAt - 6} ents={rowO([rowAt, rowAt + 8, rowAt + 16, rowAt + 24], 4, 'e', 56)} />
      <div style={{ position: 'absolute', left: c0 - 150, top: 609, width: 64, height: 64, borderRadius: '50%', border: `5px solid ${RED}`, color: RED, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: ease(f, zero, 8) }}>0</div>
      <Strike x={c0 - 158} y={637} w={80} start={zero + 6} />
      {[2, 4, 6, 8].map((d, i) => (
        <Chip key={d} x={c0 - 60 + i * 95} y={600} start={ch[i]} color={GRN} size={48}>{d}</Chip>
      ))}
      <Label x={c0} y={RY + TH * RSC + 8} start={f4} size={72} weight={900}>4</Label>
      {f5.map((t, i) => <Label key={i} x={slotC(CX, RSC, 4, i + 1, WW)} y={RY + TH * RSC + 8} start={t} size={72} weight={900}>5</Label>)}
      <Chip x={slotC(CX, RSC, 4, 2, WW)} y={720} center start={w(1, 'zero is fine')} color={GRN} soft size={52}>place 3: 0 is OK</Chip>
      <EqSplit x={1110} y={290} parts={[[T`4`, m[0]], [T`\times 5`, m[1]], [T`\times 5`, m[2]], [T`\times 5`, m[3]], [T`= 500`, w(2, 'five hundred')]]} size={64} lastColor={GRN} />
      <EqSplit x={1110} y={420} parts={[[T`625`, w(3, 'six hundred twenty five')], [T`+ 500`, w(3, 'plus')], [T`= \,?`, w(3, 'makes')]]} size={64} />
      <Badge x={1620} y={680} value="1125" start={w(4, 'one thousand')} />
      <Chip x={1030} y={650} start={w(4, 'choice')} color={OK} size={60}>Choice C ✓</Chip>
      <Confetti x={1620} y={680} start={L5 + 6} seed={7} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: digit by digit ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const L7 = at(scene, 6), L4 = at(scene, 4);
  const CX = 620, RY = 160, RSC = 0.9;
  const lr = w(0, 'left');
  const slots = [lr, lr + 8, lr + 16, lr + 24];
  const e = sq(scene, 4, 'nine five five five');
  const b5 = w(2, 'five choices'), a5 = w(2, 'five again', 0);
  const bx = 1010, byA = 170, byB = 330;
  return (
    <>
      <Row cx={CX} y={RY} sc={RSC} start={w(0, 'build')} empty={slots} ents={[{ i: 0, t: '1–9', k: 'n', at: w(1, 'one to nine'), fs: 64 }]} />
      <Label x={slotC(CX, RSC, 4, 0)} y={RY + TH * RSC + 8} start={w(1, 'nine choices', 0)} size={64} weight={900}>9</Label>
      {[1, 2, 3].map((i, j) => <Label key={i} x={slotC(CX, RSC, 4, i)} y={RY + TH * RSC + 8} start={w(3, 'five choices') + j * 8} size={64} weight={900}>5</Label>)}
      <Win from={w(2, 'after')} to={L4}>
        <Tile x={bx - 35} y={byA} w={165} h={110} t="odd" k="o" at={w(2, 'odd digit')} fs={52} />
        <Label x={bx + 160} y={byA + 18} center={false} start={w(2, 'comes an even')} size={64}>→</Label>
        {['0', '2', '4', '6', '8'].map((d, i) => <Tile key={d} x={bx + 235 + i * 96} y={byA} w={86} h={110} t={d} k="e" at={w(2, 'even one') + i * 4} fs={64} />)}
        <Label x={bx + 780} y={byA + 14} center={false} start={b5} size={72} weight={900}>5</Label>
        <Tile x={bx - 35} y={byB} w={165} h={110} t="even" k="e" at={w(2, 'even digit')} fs={52} />
        <Label x={bx + 160} y={byB + 18} center={false} start={w(2, 'comes an odd')} size={64}>→</Label>
        {['1', '3', '5', '7', '9'].map((d, i) => <Tile key={d} x={bx + 235 + i * 96} y={byB} w={86} h={110} t={d} k="o" at={w(2, 'odd one') + i * 4} fs={64} />)}
        <Label x={bx + 780} y={byB + 14} center={false} start={a5} size={72} weight={900}>5</Label>
      </Win>
      <EqSplit x={330} y={480} parts={[[T`9`, e[0]], [T`\times 5`, e[1]], [T`\times 5`, e[2]], [T`\times 5`, e[3]], [T`= 9 \:\times`, w(4, 'is nine', 1)], [T`125`, w(4, 'one hundred twenty five')]]} size={64} />
      <EqSplit x={330} y={590} parts={[[T`= 1125 \; \checkmark`, w(5, 'one thousand')]]} size={72} lastColor={OK} />
      <Card x={210} y={715} w={1500} h={105} start={L7 + 4} color={OK} />
      <Label x={960} y={738} start={L7 + 10} size={56} color={INK} weight={900}>same number of choices every time</Label>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  // A
  const a4 = [0, 8, 16, 24].map((k) => w(0, 'like four', 1) + k);
  const dAt = w(1, 'one thousand two hundred fifty'), cAt = w(2, 'then'), eAt = w(5, 'one thousand five hundred'), has5 = w(4, 'has five');
  // D
  const d = spread(sq(scene, 1, 'zero three four seven', 'like'), 10);
  // C
  const c5 = sq(scene, 2, 'five five five', 'then');
  const CX = 960;
  return (
    <>
      {/* A: only odd-first */}
      <Win from={L[0]} to={dAt}>
        <TrapChip letter="A" v="625" start={w(0, 'six hundred twenty five')} strikeAt={w(0, 'forgets')} />
        <Row cx={CX} y={290} sc={0.8} ww={1.3} start={w(0, 'counts only')} ents={rowO([w(0, 'odd-first'), w(0, 'odd-first') + 6, w(0, 'odd-first') + 12, w(0, 'odd-first') + 18], 4, 'o', 50)} />
        <Label x={CX} y={290 + TH * 0.8 + 12} start={w(0, 'odd-first')} size={56} color={VIO} weight={900}>odd-first only</Label>
        <Label x={CX} y={560} start={w(0, 'forgets')} size={56} color={RED} weight={900}>forgotten:</Label>
        <Row cx={CX} y={640} sc={0.7} start={a4[0] - 6} empty={[-99, -99, -99, -99]} ents={['4', '7', '2', '1'].map((t, i): Ent => ({ i, t, k: kd(t), at: a4[i] }))} />
      </Win>
      {/* D: doubling lets zero lead */}
      <Win from={dAt} to={cAt}>
        <TrapChip letter="D" v="1250" start={dAt} strikeAt={w(1, 'lead')} />
        <EqSplit x={CX} y={270} center parts={[[T`2 \times`, w(1, 'doubles')], [T`625`, w(1, 'six hundred twenty five')]]} size={72} />
        <Row cx={CX} y={440} sc={0.8} start={d[0] - 6} empty={[-99, -99, -99, -99]} ents={[
          { i: 0, t: '0', k: 'x', at: d[0] }, { i: 1, t: '3', k: 'o', at: d[1] }, { i: 2, t: '4', k: 'e', at: d[2] }, { i: 3, t: '7', k: 'o', at: d[3] }]} />
        <Label x={CX} y={440 + TH * 0.8 + 14} start={w(1, 'lead')} size={56} color={RED} weight={900}>a 0 in front: not a 4-digit number</Label>
      </Win>
      {/* C: take away the zero-first numbers */}
      <Win from={cAt} to={L[3] + 50}>
        <Row cx={CX} y={230} sc={0.75} ww={1.3} n={4} start={cAt} empty={[-99, -99, -99, -99]} ents={[
          { i: 0, t: '0', k: 'x', at: cAt }, { i: 1, t: 'odd', k: 'o', at: cAt + 4, fs: 48 }, { i: 2, t: 'even', k: 'e', at: cAt + 8, fs: 48 }, { i: 3, t: 'odd', k: 'o', at: cAt + 12, fs: 48 }]} />
        {c5.map((t, i) => <Label key={i} x={slotC(CX, 0.75, 4, i + 1, 1.3)} y={230 + TH * 0.75 + 8} start={t} size={64} weight={900}>5</Label>)}
        <EqSplit x={CX} y={470} center parts={[[T`1`, cAt], [T`\times 5`, c5[0]], [T`\times 5`, c5[1]], [T`\times 5`, c5[2]], [T`= 125`, w(2, 'one hundred twenty five')]]} size={64} />
        <EqSplit x={CX} y={590} center parts={[[T`1250 - 125`, w(2, 'take')], [T`= 1125`, w(2, 'answer')]]} size={72} lastColor={OK} />
      </Win>
      {/* B: four choices for the first digit in both patterns */}
      <Win from={L[3]} to={eAt}>
        <TrapChip letter="B" v="1000" start={w(3, 'one thousand')} strikeAt={w(4, 'but')} />
      </Win>
      <Win from={w(3, 'both')} to={eAt}>
        <Row cx={CX} y={250} sc={0.75} ww={1.3} start={w(3, 'both')} ents={rowO([w(3, 'both'), w(3, 'both') + 4, w(3, 'both') + 8, w(3, 'both') + 12], 4, 'o', 48)} />
        <Row cx={CX} y={500} sc={0.75} ww={1.3} start={w(3, 'both') + 6} ents={rowO([w(3, 'both') + 6, w(3, 'both') + 10, w(3, 'both') + 14, w(3, 'both') + 18], 4, 'e', 48)} />
        <Label x={slotC(CX, 0.75, 4, 0, 1.3)} y={250 + TH * 0.75 + 8} start={w(3, 'four choices')} end={has5} size={72} weight={900} color={RED}>4</Label>
        <Label x={slotC(CX, 0.75, 4, 0, 1.3)} y={500 + TH * 0.75 + 8} start={w(3, 'four choices') + 8} size={72} weight={900} color={INK}>4</Label>
        <EqSplit x={CX} y={730} center parts={[[T`500 + 500`, w(3, 'four choices') + 16], [T`= 1000`, w(3, 'digit', 0, 0)]]} size={64} end={has5} />
        <Label x={slotC(CX, 0.75, 4, 0, 1.3)} y={250 + TH * 0.75 + 8} start={has5} size={72} weight={900} color={OK}>5</Label>
        <Strike x={slotC(CX, 0.75, 4, 0, 1.3) - 30} y={250 + TH * 0.75 + 44} w={60} start={has5 - 10} end={has5 + 8} />
        <Strip x={1340} y={270} digits={['1', '3', '5', '7', '9']} at={[w(4, 'odd first'), w(4, 'odd first') + 4, w(4, 'odd first') + 8, w(4, 'odd first') + 12, w(4, 'odd first') + 16]} w={86} h={100} />
      </Win>
      {/* E: too big */}
      <Win from={L[5]} to={INF}>
        <TrapChip letter="E" v="1500" start={eAt} strikeAt={w(5, 'too big')} />
        <EqSplit x={CX} y={380} center parts={[[T`1500`, eAt], [T`> 1250`, w(5, 'only')]]} size={96} />
        <Label x={CX} y={540} start={w(5, 'even if')} size={56} color={INK} weight={800}>even with 0 allowed in front</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1340} sz={52} y={150} nd="three-digit" m1={wf(scene, 0, 'three digit')} m3={wf(scene, 0, 'switch between odd and even')} />
    <Row cx={960} y={450} sc={1} n={3} start={wf(scene, 0, 'how many')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} nd="three-digit" />
    <Row cx={640} y={470} sc={1} n={3} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const o = sq(scene, 0, 'odd even odd', 'means');
  const f1 = sq(scene, 0, 'five five five');
  const e = sq(scene, 1, 'even odd even', 'means');
  const f2 = sq(scene, 1, 'four five five');
  const n = sq(scene, 4, 'nine five five');
  const L4 = at(scene, 4);
  const CL = 560, CR = 1360, SC = 0.9;
  return (
    <>
      <Row cx={CL} y={150} sc={SC} ww={1.3} n={3} start={w(0, 'odd first') - 6} ents={rowO(o, 3, 'o', 52)} />
      <Row cx={CR} y={150} sc={SC} ww={1.3} n={3} start={w(1, 'even first') - 6} ents={rowO(e, 3, 'e', 52)} />
      <EqSplit x={CL - 250} y={380} parts={[[T`5`, f1[0]], [T`\times 5`, f1[1]], [T`\times 5`, f1[2]], [T`= 125`, w(0, 'one hundred twenty five')]]} size={64} lastColor={VIO} />
      <EqSplit x={CR - 250} y={380} parts={[[T`4`, f2[0]], [T`\times 5`, f2[1]], [T`\times 5`, f2[2]], [T`= 100`, w(1, 'one hundred')]]} size={64} lastColor={GRN} />
      <EqSplit x={960} y={480} center parts={[[T`125 + 100`, w(2, 'add')], [T`= \,?`, w(2, 'get')]]} size={72} />
      <Badge x={1500} y={700} value="225" start={w(3, 'two hundred')} size={240} />
      <Confetti x={1500} y={700} start={w(3, 'two hundred') + 4} seed={5} />
      <Chime start={lineEnd(scene, 3)} />
      <EqSplit x={380} y={650} parts={[[T`9`, n[0]], [T`\times 5`, n[1]], [T`\times 5`, n[2]], [T`= 225`, w(4, 'it matches')]]} size={64} lastColor={OK} />
      <Label x={380} y={760} center={false} start={L4 + 4} size={56} color={C.muted} weight={800}>digit by digit</Label>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const sp = w(0, 'split'), z = w(1, 'which place');
  return (
    <>
      <Win from={0} to={z}>
        <Row cx={640} y={200} sc={0.8} ww={1.3} start={sp} ents={rowO([sp, sp + 6, sp + 12, sp + 18], 4, 'o', 50)} />
        <Row cx={640} y={470} sc={0.8} ww={1.3} start={sp + 6} ents={rowO([sp + 6, sp + 12, sp + 18, sp + 24], 4, 'e', 50)} />
        <Label x={640} y={365} start={w(0, 'then add')} size={96} weight={900} color={INK}>+</Label>
        <EqSplit x={1130} y={235} parts={[[T`5 \times 5 \times 5 \times 5`, w(0, 'multiply')]]} size={64} lastColor={VIO} />
        <EqSplit x={1130} y={505} parts={[[T`4 \times 5 \times 5 \times 5`, w(0, 'multiply')]]} size={64} lastColor={GRN} />
        <Chip x={420} y={700} center start={sp} color={VIO} soft size={56}>split</Chip>
        <Chip x={960} y={700} center start={w(0, 'multiply')} color={VIO} soft size={56}>multiply</Chip>
        <Chip x={1440} y={700} center start={w(0, 'then add')} color={VIO} soft size={56}>then add</Chip>
      </Win>
      <Win from={z} to={INF}>
        <Row cx={960} y={260} sc={1} start={z} ents={[{ i: 0, t: '0', k: 'x', at: w(1, 'place') }]} />
        <Label x={slotC(960, 1, 4, 0)} y={260 + TH + 12} start={w(1, 'place')} size={56} color={RED} weight={900}>never 0 here</Label>
        <Chip x={960} y={600} center start={z} color={RED} soft size={60}>which place can't be 0?</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  patterns: Patterns,
  'odd-first': OddFirst,
  'even-first': EvenFirst,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the digits 3 4 7 0 and a fifth tile with "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Goes', <span key="u" style={{ color: VIO }}>Next?</span>]}>
    <div style={{ width: 640, display: 'flex', gap: 10, justifyContent: 'center', alignItems: 'center', height: 560 }}>
      {['3', '4', '7', '0', '?'].map((d, i) => (
        <div key={i} style={{ width: 118, height: 170, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, fontStyle: d === '?' ? 'italic' : 'normal',
          color: d === '?' ? RED : KCOL[kd(d)], background: d === '?' ? 'rgba(239,67,67,0.10)' : KBG[kd(d)], border: `7px ${d === '?' ? 'dashed' : 'solid'} ${d === '?' ? RED : KCOL[kd(d)]}` }}>{d}</div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
