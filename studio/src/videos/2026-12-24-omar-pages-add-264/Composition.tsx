import React from 'react';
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

export const SLUG = '2026-12-24-omar-pages-add-264';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const INK = C.ink;
const STRING = '#c98a4b';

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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 220 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the row of page tiles ----------
const TW = 130, TH = 90, STEP = 142;
const rx = (cx: number, n: number, i: number) => cx + (i - (n - 1) / 2) * STEP;
type Tone = 'g' | 'v' | 'r';
type TS = { txt?: string; at?: number; tone?: Tone; toneAt?: number };
const TONE: Record<Tone, [string, string]> = { g: [OK, 'rgba(33,196,93,0.18)'], v: [VIO, VT], r: [RED, 'rgba(239,67,67,0.12)'] };
const Row: React.FC<{ n: number; cx?: number; y: number; start?: number; stagger?: number; ts?: Record<number, TS>; fade?: boolean; end?: number }> = ({
  n, cx = 960, y, start = -99, stagger = 2, ts = {}, fade = false, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const mask = fade ? 'linear-gradient(to right, #000 30%, transparent 100%)' : undefined;
  return (
    <div style={{ position: 'absolute', left: rx(cx, n, 0) - TW / 2, top: y, width: (n - 1) * STEP + TW, height: TH, opacity: 1 - ease(f, end - 7, 7), WebkitMaskImage: mask, maskImage: mask }}>
      {Array.from({ length: n }, (_, i) => {
        const vis = ease(f, start + i * stagger, 8);
        if (vis <= 0) return null;
        const t = ts[i];
        const tone = t?.tone && f >= (t.toneAt ?? -99) ? t.tone : undefined;
        const [bc, bg] = tone ? TONE[tone] : ['#cfd4e2', '#fff'];
        const shown = t?.txt !== undefined && f >= (t.at ?? -99);
        return (
          <div key={i} style={{ position: 'absolute', left: i * STEP, top: 0, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 16, background: bg, border: `5px solid ${bc}`, opacity: vis, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: tone === 'v' && t?.txt === '?' ? VIO : INK, boxShadow: '0 3px 8px rgba(30,40,80,0.08)' }}>
            {shown && <span style={{ transform: `scale(${Math.min(1.12, pop(f, t?.at ?? 0))})` }}>{t?.txt}</span>}
          </div>
        );
      })}
    </div>
  );
};

/** An arc over a row from tile i to tile j (apex H above y); `arrow` ends in a head. */
const Arc: React.FC<{ n: number; cx?: number; y: number; i: number; j: number; H: number; start: number; color?: string; arrow?: boolean; dur?: number }> = ({ n, cx = 960, y, i, j, H, start, color = VIO, arrow = false, dur = 12 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const x1 = rx(cx, n, i), x2 = rx(cx, n, j), p = ease(f, start, dur);
  const yy = y - 6;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M ${x1} ${yy} Q ${(x1 + x2) / 2} ${yy - 2 * H} ${x2} ${yy}`} pathLength={1} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {arrow && p > 0.92 && <polygon points={`${x2},${yy + 2} ${x2 - 14},${yy - 22} ${x2 + 14},${yy - 22}`} fill={color} />}
    </svg>
  );
};
const apex = (y: number, H: number) => y - 6 - H;

/** A chip with a red line struck through it. */
const StrikeChip: React.FC<{ x: number; y: number; start: number; sAt: number; children: React.ReactNode }> = ({ x, y, start, sAt, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${RED}`, borderRadius: 999, padding: '8px 36px', fontSize: 56, fontWeight: 900, color: INK }}>
      {children}
      <div style={{ position: 'absolute', left: 14, top: '50%', width: `${ease(f, sAt, 10) * 100}%`, maxWidth: 'calc(100% - 28px)', height: 8, marginTop: -4, borderRadius: 4, background: RED }} />
    </div>
  );
};

/** Inline text whose parts appear at their own frames. */
const RevText: React.FC<{ parts: [string, number][]; size: number; w: number; x: number; y: number }> = ({ parts, size, w, x, y }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, lineHeight: 1.4, color: INK }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}>{t}</span>)}
    </div>
  );
};

// ---------- the five value chips ----------
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['19', '21', '24', '29', '87'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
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
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 300, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{c}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Omar reads {mk(m2, 'more than 5 but fewer than 15 pages')} {mk(m1, 'in a row')} of a book. The page numbers add up to {mk(m3, '264')}. What is the {mk(m4, 'first page')} he reads?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tPage = wf(scene, 0, 'page numbers');
  const t264 = wf(scene, 0, 'two hundred sixty four');
  const tWhere = wf(scene, 0, 'where');
  return (
    <>
      <Row n={13} y={360} start={0} stagger={1} fade ts={{ 0: { txt: '?', at: tWhere, tone: 'v', toneAt: tWhere } }} />
      <EqSplit x={960} y={560} center size={96} parts={[[W('page numbers add up to'), tPage], [W('264'), t264]]} lastColor={VIO} />
      <Label x={960} y={720} start={tWhere} size={64} color={VIO}>first page = ?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['nineteen', 'twenty one', 'twenty four', 'twenty nine', 'eighty seven'].map((w) => wf(scene, 4, w));
  return (
    <>
      <Row n={13} y={140} fade />
      <QCard y={300} w={1800} sz={50} m1={wf(scene, 1, 'in a row')} m2={wf(scene, 2, 'more than')} m3={wf(scene, 2, 'two hundred sixty four')} m4={wf(scene, 3, 'first page')} />
      <ChoiceRow x={120} y={680} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const [a, b, c] = ['seven', 'eight', 'nine'].map((w) => wf(scene, 0, w));
  return (
    <>
      <Row n={13} y={140} fade />
      <QCard y={280} w={1800} sz={48} m2={wf(scene, 1, 'any count')} />
      <ChoiceRow x={60} y={560} size={48} />
      <Row n={3} cx={520} y={700} start={wf(scene, 0, 'like')} ts={{ 0: { txt: '7', at: a }, 1: { txt: '8', at: b }, 2: { txt: '9', at: c } }} />
      <EqSplit x={1330} y={708} center size={80} parts={[[W('6'), wf(scene, 1, 'six')], [W('to'), wf(scene, 1, 'to')], [W('14 pages'), wf(scene, 1, 'fourteen')]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={48} />
    <ChoiceRow x={60} y={560} size={48} />
    <Row n={9} cx={60 + TW / 2 + 4 * STEP} y={720} fade />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: odd counts ----------
/** A count chip: the number when said, then ✗ / ✓ at its verdict. */
const CC: React.FC<{ x: number; y: number; v: string; s: number; m: number; ok: boolean }> = ({ x, y, v, s, m, ok }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const col = f >= m ? (ok ? OK : RED) : '#cfd4e2';
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${Math.min(1.1, pop(f, s))})`, whiteSpace: 'nowrap', background: f >= m && ok ? 'rgba(33,196,93,0.18)' : '#fff', border: `5px solid ${col}`, borderRadius: 999, padding: '8px 34px', fontSize: 64, fontWeight: 900, color: INK }}>
      {v}
      {f >= m && <span style={{ color: col, marginLeft: 14 }}>{ok ? '✓' : '✗'}</span>}
    </div>
  );
};

const Odd: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const [s7, s8, s9] = ['seven', 'eight', 'nine'].map((w) => wf(scene, 0, w));
  const t24 = wf(scene, 0, 'twenty four');
  const t3 = wf(scene, 0, 'three');
  const t8m = wf(scene, 0, 'eight', 0, 0, 1);
  const e = [wf(scene, 2, 'two hundred sixty four'), wf(scene, 2, 'eight'), wf(scene, 2, 'three'), wf(scene, 2, 'eleven')];
  const d = wf(scene, 3, "don't");
  const tRow = wf(scene, 4, 'eleven', 0, 0, 1);
  return (
    <>
      <Win from={0} to={L[2]}>
        <Row n={3} y={300} start={wf(scene, 0, 'start')} ts={{ 0: { txt: '7', at: s7 }, 1: { txt: '8', at: s8, tone: 'g', toneAt: wf(scene, 0, 'middle') }, 2: { txt: '9', at: s9 } }} />
        <EqSplit x={960} y={470} center size={72} parts={[[T`7 + 8 + 9`, s9 + 8], [T`= 24`, t24], [T`= 3 \times`, t3], [T`8`, t8m]]} />
        <Arc n={3} y={300} i={0} j={2} H={70} start={wf(scene, 1, 'balance')} />
        <EqSplit x={960} y={620} center size={72} parts={[[W('total ='), wf(scene, 1, 'total')], [W('count × middle'), wf(scene, 1, 'count', 0, 0, 1)]]} lastColor={VIO} />
      </Win>
      <Win from={L[2]} to={L[4]}>
        <EqSplit x={960} y={170} center size={92} parts={[[T`264 =`, e[0]], [T`8`, e[1]], [T`\times 3`, e[2]], [T`\times 11`, e[3]]]} />
      </Win>
      <Win from={L[3]} to={tRow}>
        <CC x={420} y={400} v="7" s={wf(scene, 3, 'seven')} m={d} ok={false} />
        <CC x={780} y={400} v="9" s={wf(scene, 3, 'nine')} m={wf(scene, 3, 'only one')} ok={false} />
        <CC x={1140} y={400} v="11" s={wf(scene, 3, 'eleven')} m={wf(scene, 3, 'works')} ok />
        <CC x={1500} y={400} v="13" s={wf(scene, 3, 'thirteen')} m={d} ok={false} />
        <Label x={780} y={530} start={wf(scene, 3, 'needs')} size={52} color={RED}>needs two 3s</Label>
      </Win>
      <Win from={L[4]} to={INF}>
        <EqSplit x={960} y={170} center size={92} parts={[[T`264 \div 11`, wf(scene, 4, 'two hundred sixty four')], [T`= 24`, wf(scene, 4, 'twenty four')]]} />
        <Row n={11} y={420} start={tRow} ts={{ 5: { txt: '24', at: wf(scene, 4, 'twenty four', 0, 0, 1), tone: 'g', toneAt: wf(scene, 4, 'twenty four', 0, 0, 1) } }} />
        <Label x={960} y={540} start={wf(scene, 4, 'pages')} size={60}>11 pages</Label>
        <Label x={rx(960, 11, 5)} y={610} start={wf(scene, 4, 'middle')} size={56} color={OK}>middle</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: even counts ----------
const Even: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const tf = wf(scene, 0, 'first with last');
  const ey = 420;
  const t2 = [wf(scene, 2, 'six'), wf(scene, 2, 'three'), wf(scene, 2, 'eighty eight'),
    wf(scene, 2, 'eight', 0, 0, 1), wf(scene, 2, 'four'), wf(scene, 2, 'sixty six'),
    wf(scene, 2, 'twelve'), wf(scene, 2, 'six', 0, 0, 1), wf(scene, 2, 'forty four')];
  const rows = (y: number, k: number, a: string, b: string, c: string) => (
    <EqSplit x={960} y={y} center size={80} parts={[[W(a), t2[k * 3]], [W(b), t2[k * 3 + 1]], [W(c), t2[k * 3 + 2]]]} />
  );
  const ex = (y: number, s: number) => <Label x={1480} y={y} start={s} size={64} color={RED}>✗</Label>;
  const tx = wf(scene, 3, 'none');
  const tdn = wf(scene, 4, "don't");
  return (
    <>
      <Win from={0} to={L[2]}>
        <Row n={6} y={ey} start={wf(scene, 0, 'pair')} />
        <Arc n={6} y={ey} i={0} j={5} H={160} start={tf} />
        <Arc n={6} y={ey} i={1} j={4} H={105} start={wf(scene, 0, 'second', 0, 0, 0)} />
        <Arc n={6} y={ey} i={2} j={3} H={55} start={wf(scene, 0, 'and so on')} />
        <Label x={rx(960, 6, 0)} y={ey + 100} start={tf} size={52}>first</Label>
        <Label x={rx(960, 6, 5)} y={ey + 100} start={wf(scene, 0, 'with last', 1)} size={52}>last</Label>
        <Label x={960} y={ey + 100} start={wf(scene, 1, 'odd number')} size={52} color={RED}>odd number apart</Label>
        <Label x={960} y={620} start={wf(scene, 1, 'every')} size={64} color={VIO}>every pair: the same sum</Label>
        <EqSplit x={960} y={720} center size={72} parts={[[W('first + last'), wf(scene, 1, 'first')], [W('= odd'), wf(scene, 1, 'odd')]]} lastColor={RED} />
      </Win>
      <Win from={L[2]} to={INF}>
        {rows(190, 0, '6 pages:', '3 pairs ×', '88')}
        {rows(290, 1, '8 pages:', '4 pairs ×', '66')}
        {rows(390, 2, '12 pages:', '6 pairs ×', '44')}
        <Label x={960} y={500} start={wf(scene, 3, 'even')} size={64} color={RED}>all even, but a pair adds to an odd number</Label>
        {ex(190, tx)}{ex(290, tx)}{ex(390, tx)}
        <EqSplit x={960} y={590} center size={80} parts={[[W('10 pages:'), wf(scene, 4, 'ten')], [W('5 pairs'), wf(scene, 4, 'five')], [W('→ 264 ÷ 5'), wf(scene, 4, 'five and')]]} />
        <EqSplit x={960} y={690} center size={80} parts={[[W('14 pages:'), wf(scene, 4, 'fourteen')], [W('7 pairs'), wf(scene, 4, 'seven')], [W('→ 264 ÷ 7'), wf(scene, 4, 'and seven', 1)]]} />
        {ex(590, tdn)}{ex(690, tdn)}
      </Win>
    </>
  );
};

// ---------- solution 1: the answer ----------
const Ans: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const y = 300;
  const t5 = wf(scene, 0, 'five');
  const tone = (i: number): TS => (i === 5 ? { txt: '24', at: -99, tone: 'g', toneAt: -99 } : { tone: 'v', toneAt: t5 });
  const ts: Record<number, TS> = {};
  for (let i = 0; i < 11; i++) ts[i] = tone(i);
  const tn = wf(scene, 2, 'nineteen');
  const fin: Record<number, TS> = {};
  for (let i = 0; i < 11; i++) fin[i] = { txt: String(19 + i), at: tn + i * 3, tone: i === 0 ? 'g' : i === 5 ? 'g' : undefined, toneAt: i === 0 ? tn : -99 };
  const t24 = wf(scene, 1, 'twenty four');
  const end = lineEnd(scene, 2);
  const ta = wf(scene, 2, 'choice a', 1);
  return (
    <>
      <Win from={0} to={L[2]}>
        <Row n={11} y={y} ts={ts} />
        <Label x={rx(960, 11, 2)} y={y + 110} start={t5} size={60} color={VIO}>5 pages</Label>
        <Label x={rx(960, 11, 8)} y={y + 110} start={wf(scene, 0, 'each')} size={60} color={VIO}>5 pages</Label>
        {[5, 4, 3, 2, 1].map((i, k) => <Arc key={i} n={11} y={y} i={i} j={i - 1} H={45} start={t24 + 14 + k * 9} arrow dur={8} />)}
      </Win>
      <Win from={L[2]} to={INF}>
        <Row n={11} y={y} ts={fin} />
        <ChoiceRow x={120} y={580} size={56} greenAt={ta} />
        <Badge x={1630} y={640} value="19" start={ta} />
        <Confetti x={1630} y={640} start={ta} seed={19} />
        <Chime start={end} />
      </Win>
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const six = wf(scene, 0, 'six');
  const p0: Record<number, TS> = { 0: { txt: 'p', at: six } };
  const e1 = wf(scene, 1, 'one'), e2 = wf(scene, 1, 'two'), e3 = wf(scene, 1, 'so on');
  const ef = [-99, e1, e2, e3, e3 + 6, e3 + 12];
  const p1: Record<number, TS> = {};
  for (let i = 0; i < 6; i++) p1[i] = { txt: i === 0 ? 'p' : `p+${i}`, at: i === 0 ? -99 : ef[i] };
  const ry = 560;
  const cp = wf(scene, 2, 'six copies');
  const p2: Record<number, TS> = {};
  for (let i = 0; i < 6; i++) p2[i] = { txt: 'p', at: cp + i * 2 };
  const cnt = [7, 8, 9, 10, 11, 12, 13, 14];
  const sv = wf(scene, 3, 'seven');
  const same = wf(scene, 3, 'same');
  const t11 = wf(scene, 3, 'eleven');
  // 11's numbers are worked out aloud in the next line, so its row keeps question marks
  const Tab = (k: number) => {
    const n = cnt[k];
    const ex = (n * (n - 1)) / 2;
    const ok = n === 11;
    return <TabRow key={n} x={k < 4 ? 130 : 1030} y={270 + (k % 4) * 95} s={sv + k * 3} n={n} text={ok ? '264 − ? = ?' : `264 − ${ex} = ${264 - ex}`} ok={ok} at={ok ? t11 : same} />;
  };
  return (
    <>
      <Win from={0} to={L[1]}>
        <Label x={960} y={200} start={wf(scene, 0, 'first page')} size={72} color={VIO}>p = first page</Label>
        <Row n={6} y={420} start={six} ts={p0} />
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Row n={6} y={ry} ts={p1} />
        {[1, 2, 3, 4, 5].map((i) => Array.from({ length: i }, (_, j) => <Sq key={`${i}-${j}`} x={rx(960, 6, i) - 20} y={ry - 54 - j * 46} s={ef[i] + j * 3} />))}
        <EqSplit x={960} y={170} center size={80} parts={[[T`1 + 2 + 3 + 4 + 5`, wf(scene, 1, 'extras')], [T`= 15`, wf(scene, 1, 'fifteen')]]} />
      </Win>
      <Win from={L[2]} to={sv}>
        <EqSplit x={960} y={170} center size={80} parts={[[T`264 - 15`, wf(scene, 2, 'fifteen')], [T`= 249`, wf(scene, 2, 'forty nine')]]} />
        <Row n={6} y={340} ts={p2} />
        <EqSplit x={960} y={490} center size={80} parts={[[T`6 \times p = 249`, cp]]} />
        <EqSplit x={960} y={640} center size={80} parts={[[T`249 \div 6`, wf(scene, 2, "six doesn't")], [W('✗'), wf(scene, 2, "doesn't")]]} lastColor={RED} />
      </Win>
      <Win from={sv} to={L[4]}>
        <Label x={960} y={160} start={sv} size={60} color={VIO}>264 − extras = what's left</Label>
        {cnt.map((_, k) => Tab(k))}
        <Label x={960} y={665} start={same} size={52} color={RED}>✗ = the count doesn't divide what's left</Label>
        <Label x={960} y={750} start={t11} size={60} color={OK}>only 11 pages works</Label>
      </Win>
      <Win from={L[4]} to={INF}>
        <Chip x={60} y={150} start={0} color={GRN} size={52}>11 pages</Chip>
        <EqSplit x={960} y={230} center size={84} parts={[[T`1 + 2`, wf(scene, 4, 'one')], [T`+ \cdots`, wf(scene, 4, 'all')], [T`+\, 10`, wf(scene, 4, 'ten')], [T`= 55`, wf(scene, 4, 'fifty five')]]} />
        <EqSplit x={960} y={370} center size={84} parts={[[T`264 - 55`, wf(scene, 4, 'leaves')], [T`= 209`, wf(scene, 4, 'two hundred nine')]]} />
        <EqSplit x={960} y={510} center size={84} parts={[[T`209 \div 11`, wf(scene, 4, 'two hundred nine', 0, 0, 1)], [T`= 19`, wf(scene, 4, 'nineteen')]]} lastColor={OK} />
        <Label x={960} y={690} start={wf(scene, 5, 'only a few')} size={64} color={VIO}>few counts to try → take off the extras</Label>
      </Win>
    </>
  );
};
const Sq: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 40, height: 40, borderRadius: 8, background: VIO, opacity: 0.85, transform: `scale(${pop(f, s)})` }} />;
};
/** "7 pages: 264 − 21 = 243", then its ✗ / ✓ at `at`. */
const TabRow: React.FC<{ x: number; y: number; s: number; n: number; text: string; ok: boolean; at: number }> = ({ x, y, s, n, text, ok, at: m }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const col = ok ? OK : RED;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', whiteSpace: 'nowrap', fontSize: 54, fontWeight: 900, color: ok && f >= m ? OK : INK, opacity: ease(f, s, 6) }}>
      <span style={{ width: 270 }}>{n} pages:</span>
      <span style={{ width: 430 }}>{text}</span>
      <span style={{ color: col, opacity: ease(f, m, 6) }}>{ok ? '✓' : '✗'}</span>
    </div>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const all: Record<number, TS> = {};
  for (let i = 0; i < 11; i++) all[i] = { txt: String(19 + i), at: -99 };
  const r = (i: number, s: number): Record<number, TS> => ({ ...all, [i]: { txt: String(19 + i), at: -99, tone: 'r', toneAt: s } });
  const e = [wf(scene, 2, 'eighty seven'), wf(scene, 2, 'eighty eight'), wf(scene, 2, 'eighty nine')];
  const e3: Record<number, TS> = { 0: { txt: '87', at: e[0] }, 1: { txt: '88', at: e[1] }, 2: { txt: '89', at: e[2] } };
  const [nD, nE, nB] = [wf(scene, 1, 'twenty nine'), e[0] - 6, wf(scene, 3, 'twenty one')];
  return (
    <>
      <Win from={0} to={nD}>
        <Row n={11} y={300} ts={r(5, wf(scene, 0, 'middle'))} />
        <StrikeChip x={960} y={160} start={wf(scene, 0, 'twenty four')} sAt={wf(scene, 0, 'not')}>C&nbsp;&nbsp;24</StrikeChip>
        <Label x={960} y={450} start={wf(scene, 0, 'middle')} size={64} color={RED}>the middle page</Label>
      </Win>
      <Win from={nD} to={nE}>
        <Row n={11} y={300} ts={r(10, wf(scene, 1, 'last'))} />
        <StrikeChip x={960} y={160} start={wf(scene, 1, 'twenty nine')} sAt={wf(scene, 1, 'last')}>D&nbsp;&nbsp;29</StrikeChip>
        <Label x={960} y={450} start={wf(scene, 1, 'last')} size={64} color={RED}>the last page</Label>
      </Win>
      <Win from={nE} to={nB}>
        <Row n={3} y={300} ts={e3} start={nE} />
        <StrikeChip x={960} y={160} start={wf(scene, 2, 'eighty seven')} sAt={wf(scene, 2, 'three pages')}>E&nbsp;&nbsp;87</StrikeChip>
        <EqSplit x={960} y={450} center size={72} parts={[[T`87`, e[0]], [T`+ 88`, e[1]], [T`+ 89`, e[2]], [T`= 264`, wf(scene, 2, 'right')]]} />
        <Label x={960} y={580} start={wf(scene, 2, 'three pages')} size={64} color={RED}>only 3 pages, but he reads more than 5</Label>
      </Win>
      <Win from={nB} to={INF}>
        <StrikeChip x={960} y={160} start={wf(scene, 3, 'twenty one')} sAt={wf(scene, 3, 'fit')}>B&nbsp;&nbsp;21</StrikeChip>
        <EqSplit x={960} y={300} center size={80} parts={[[W('10 pages: 21 to 30'), wf(scene, 3, 'ten')], [W('→ 255'), wf(scene, 3, 'fifty five')]]} />
        <EqSplit x={960} y={430} center size={80} parts={[[W('11 pages: 21 to 31'), wf(scene, 3, 'eleven')], [W('→ 286'), wf(scene, 3, 'eighty six')]]} />
        <Label x={960} y={570} start={wf(scene, 3, 'eighty six') + 8} size={64} color={RED}>264 is skipped</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ scene: Scene | null; w: number; sz: number; x: number; y: number }> = ({ scene, w, sz, x, y }) => (
  <>
    <Card x={x} y={y} w={w} h={sz * 5.2} start={0} color="#cfd4e2" />
    <RevText x={x + 40} y={y + 24} w={w - 80} size={sz} parts={scene ? [
      ['Omar again reads more than 5 but fewer than 15 pages in a row. ', wf(scene, 0, 'omar again')],
      ['The page numbers add up to ', wf(scene, 1, 'page numbers')],
      ['172. ', wf(scene, 1, 'one hundred seventy two')],
      ['What is the first page?', wf(scene, 1, 'what')],
    ] : [['Omar again reads more than 5 but fewer than 15 pages in a row. The page numbers add up to 172. What is the first page?', 0]]} />
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard scene={scene} x={120} y={280} w={1680} sz={60} />
    <Row n={13} y={660} fade />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard scene={null} x={60} y={270} w={1240} sz={50} />
    <Row n={9} cx={60 + TW / 2 + 4 * STEP} y={590} fade />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = lineEnd(scene, 4);
  const d = wf(scene, 0, "don't");
  const t43 = wf(scene, 2, 'forty three');
  const ry = 520;
  const t18 = wf(scene, 4, 'eighteen');
  const fin: Record<number, TS> = {};
  for (let i = 0; i < 8; i++) fin[i] = { txt: String(18 + i), at: t18 + i * 3, tone: i === 0 ? 'g' : undefined, toneAt: t18 };
  const tf = wf(scene, 2, 'first plus last');
  const pr = [3, 4, 5, 6, 7];
  const ps = wf(scene, 1, 'three');
  const pm = wf(scene, 1, 'divides');
  return (
    <>
      <Win from={0} to={L[2]}>
        <EqSplit x={960} y={170} center size={92} parts={[[T`172 =`, wf(scene, 0, 'one hundred seventy two')], [T`4 \times`, wf(scene, 0, 'four')], [T`43`, wf(scene, 0, 'forty three')]]} />
      </Win>
      <Win from={0} to={L[1]}>
        <CC x={420} y={400} v="7" s={wf(scene, 0, 'seven')} m={d} ok={false} />
        <CC x={780} y={400} v="9" s={wf(scene, 0, 'nine')} m={d} ok={false} />
        <CC x={1140} y={400} v="11" s={wf(scene, 0, 'eleven')} m={d} ok={false} />
        <CC x={1500} y={400} v="13" s={wf(scene, 0, 'thirteen')} m={d} ok={false} />
        <Label x={960} y={540} start={wf(scene, 0, 'no odd count')} size={64} color={RED}>no odd count from 6 to 14 works</Label>
      </Win>
      <Win from={L[1]} to={L[2]}>
        {pr.map((p, i) => <CC key={p} x={440 + i * 260} y={400} v={String(p)} s={ps + i * 4} m={pm} ok={p === 4} />)}
        <Label x={960} y={540} start={ps} size={60}>6 to 14 pages → 3 to 7 pairs</Label>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Row n={8} y={ry} start={wf(scene, 2, 'four')} ts={{ 0: { txt: '', at: INF, tone: 'g', toneAt: tf }, 7: { txt: '', at: INF, tone: 'g', toneAt: tf } }} />
        {[[3, 4, 55], [2, 5, 125], [1, 6, 195], [0, 7, 265]].map(([i, j, H], k) => (
          <React.Fragment key={k}>
            <Arc n={8} y={ry} i={i} j={j} H={H} start={wf(scene, 2, 'four') + 6 + k * 8} />
            <Label x={960 + (i + j - 7) * (STEP / 2)} y={apex(ry, H) - 70} start={t43 + k * 4} size={52} color={VIO}>43</Label>
          </React.Fragment>
        ))}
        <Arc n={8} y={ry} i={0} j={7} H={265} start={tf} color={OK} />
        <Chip x={60} y={150} start={wf(scene, 2, 'eight')} color={GRN} size={52}>8 pages</Chip>
        <Label x={rx(960, 8, 0)} y={ry + 100} start={wf(scene, 2, 'first')} size={52} color={OK}>first</Label>
        <Label x={rx(960, 8, 7)} y={ry + 100} start={wf(scene, 2, 'last')} size={52} color={OK}>last</Label>
        <Label x={960} y={730} start={wf(scene, 2, 'odd')} size={60} color={OK}>43 is odd ✓</Label>
      </Win>
      <Win from={L[3]} to={L[4]}>
        <EqSplit x={960} y={170} center size={80} parts={[[T`\text{first} + \text{last} = 43`, 0]]} />
        <EqSplit x={960} y={320} center size={80} parts={[[T`\text{last} = \text{first} + 7`, wf(scene, 3, 'seven')]]} />
        <EqSplit x={960} y={470} center size={80} parts={[[T`\text{first} + \text{first} =`, wf(scene, 3, 'forty three')], [T`43 - 7`, wf(scene, 3, 'forty three')], [T`= 36`, wf(scene, 3, 'thirty six')]]} />
        <EqSplit x={960} y={620} center size={80} parts={[[T`\text{first} = 36 \div 2`, wf(scene, 3, 'half')], [T`= ?`, wf(scene, 3, 'that')]]} lastColor={VIO} />
      </Win>
      <Win from={L[4]} to={INF}>
        <Row n={8} y={300} ts={fin} />
        <Badge x={960} y={640} value="18" start={t18} />
        <Confetti x={960} y={640} start={t18} seed={18} />
        <Chime start={end} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const od = wf(scene, 0, 'odd');
  const ev = wf(scene, 0, 'even');
  const y = 380;
  return (
    <>
      <Win from={0} to={L2 + 400}>
        <Label x={520} y={170} start={od} size={64}>odd count</Label>
        <Row n={3} cx={520} y={y} start={od} ts={{ 1: { tone: 'g', toneAt: wf(scene, 0, 'middle') } }} />
        <Label x={520} y={y + 110} start={wf(scene, 0, 'middle')} size={60} color={OK}>middle page</Label>
        <Label x={1400} y={170} start={ev} size={64}>even count</Label>
        <Row n={4} cx={1400} y={y} start={ev} />
        <Arc n={4} cx={1400} y={y} i={0} j={3} H={110} start={wf(scene, 0, 'equal')} />
        <Arc n={4} cx={1400} y={y} i={1} j={2} H={60} start={wf(scene, 0, 'pairs')} />
        <Label x={1400} y={y + 110} start={wf(scene, 0, 'equal')} size={60} color={VIO}>equal pairs</Label>
        <Label x={960} y={610} start={wf(scene, 1, 'test')} size={72}>test every count that's allowed</Label>
        <Label x={960} y={710} start={wf(scene, 1, 'then')} size={72} color={VIO}>then find the first page</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy reading!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-odd': Odd,
  'sol1-even': Even,
  'sol1-answer': Ans,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): an open book over a row of blank page tiles fading out, "= 264". No answer, no choices.
const ThumbBook: React.FC = () => (
  <svg width={520} height={250} viewBox="0 0 520 250">
    <path d="M 260 40 Q 150 0 20 30 L 20 220 Q 150 190 260 230 Z" fill="#fff" stroke={VIO} strokeWidth={9} strokeLinejoin="round" />
    <path d="M 260 40 Q 370 0 500 30 L 500 220 Q 370 190 260 230 Z" fill="#fff" stroke={VIO} strokeWidth={9} strokeLinejoin="round" />
    {[80, 120, 160].map((y) => <line key={y} x1={60} y1={y} x2={220} y2={y - 6} stroke="#cfd4e2" strokeWidth={8} strokeLinecap="round" />)}
    {[80, 120, 160].map((y) => <line key={y} x1={300} y1={y - 6} x2={460} y2={y} stroke="#cfd4e2" strokeWidth={8} strokeLinecap="round" />)}
  </svg>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where', 'Did He', <span key="s" style={{ color: RED }}>Start?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
      <ThumbBook />
      <div style={{ display: 'flex', gap: 12, width: 640, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(to right, #000 25%, transparent 100%)' }}>
        {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ flex: '0 0 84px', height: 84, boxSizing: 'border-box', borderRadius: 14, border: '5px solid #cfd4e2', background: '#fff' }} />)}
      </div>
      <div style={{ fontSize: 110, fontWeight: 900, color: INK }}>= <span style={{ color: VIO }}>264</span></div>
    </div>
  </ThumbFrame>
);

export type { Scene };
