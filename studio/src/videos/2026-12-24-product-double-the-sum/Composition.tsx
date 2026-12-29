import { Fragment } from 'react';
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

export const SLUG = '2026-12-24-product-double-the-sum';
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


// ---------- shared pieces ----------
const SQ = T`\square`;
const RX = 620, RY = 170, U = 70; // generic rectangle (not to scale): 7 x 6 units
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['1', '2', '3', '4', '5'];

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 160, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: m1 >= INF ? 700 : 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For how many {mk(m1, 'two-digit numbers')} is {mk(m2, 'the product of the digits')} {mk(m3, 'exactly twice')} the sum of the digits?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; bad?: [number, number][] }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, bad = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const b = bad.find(([j, s]) => j === i && f >= s);
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : b ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, opacity: b ? 0.6 : 1, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}{b ? <span style={{ color: RED }}> ✗</span> : null}
          </div>
        );
      })}
    </div>
  );
};

const Tile: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; text?: string; color?: string; round?: boolean; solid?: boolean }> = ({ x, y, start, end = INF, size = 130, text = '?', color = VIO, round = false, solid = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: round ? '50%' : 26, background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `6px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(size * 0.6), fontWeight: 900, transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{text}</div>
  );
};
/** A machine row: two digit tiles, a symbol (x or +) and what comes out. */
const MRow: React.FC<{ x: number; y: number; sym: string; col: string; label: string; t0: number; t1: number; t2: number; end?: number; size?: number }> = ({ x, y, sym, col, label, t0, t1, t2, end = INF, size = 130 }) => (
  <>
    <Tile x={x} y={y} start={t0} end={end} size={size} />
    <Tile x={x + size + 30} y={y} start={t0} end={end} size={size} />
    <Label x={x + 2 * size + 50} y={y + size / 2 - 40} start={t1} end={end} center={false} size={72} color={MET}>→</Label>
    <Tile x={x + 2 * size + 150} y={y} start={t1} end={end} size={size} text={sym} color={col} round solid />
    <Label x={x + 3 * size + 190} y={y + size / 2 - 40} start={t2} end={end} center={false} size={72} color={MET}>→</Label>
    <Chip x={x + 3 * size + 290} y={y + size / 2 - 42} start={t2} end={end} color={col} soft size={56}>{label}</Chip>
  </>
);

const ST = (txt: string, c: string, at0: number, x: number, y: number) => <Label key={`${x}${y}${at0}`} x={x} y={y} start={at0} center={false} size={56} color={c} weight={900}>{txt}</Label>;
const BAD = '✗';

// ---------- the generic rectangle ----------
type RectP = { start?: number; end?: number; swapAt?: number; swapBack?: number; tensAt?: number; onesAt?: number; t?: number; g?: number; v?: number; gn?: number; vn?: number; corner?: number; glow?: number; glowEnd?: number };
const RectFig: React.FC<RectP> = ({ start = -99, end = INF, swapAt = INF, swapBack = INF, tensAt = INF, onesAt = INF, t = 2, g = INF, v = INF, gn = INF, vn = INF, corner = INF, glow = INF, glowEnd = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sw = Math.max(0, ease(f, swapAt, 16) - ease(f, swapBack, 16));
  const w = 7 * U - U * sw, h = 6 * U + U * sw, th = t * U;
  const flip = sw > 0.5;
  const lo = Math.abs(1 - 2 * sw);
  const pulse = 0.7 + 0.3 * Math.sin(f / 4);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <rect x={RX} y={RY} width={w} height={h} rx={6} fill="#fff" />
      {f >= g && <rect x={RX + w - th} y={RY} width={th} height={h} fill="rgba(12,194,129,0.40)" opacity={ease(f, g, 10)} />}
      {f >= v && <rect x={RX} y={RY} width={w} height={th} fill="rgba(123,97,255,0.40)" opacity={ease(f, v, 10)} />}
      {f >= glow && f < glowEnd && <rect x={RX} y={RY + th} width={w - th} height={h - th} fill="rgba(123,97,255,0.14)" stroke={VIO} strokeWidth={8} strokeDasharray="18 12" opacity={ease(f, glow, 10) * pulse} />}
      {f >= corner && <rect x={RX + w - th} y={RY} width={th} height={th} fill="none" stroke={RED} strokeWidth={9} opacity={ease(f, corner, 8) * pulse} />}
      <rect x={RX} y={RY} width={w} height={h} rx={6} fill="none" stroke={INK} strokeWidth={6} />
      {f >= gn && <text x={RX + w - th / 2} y={RY + th + (h - th) / 2} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill={INK} opacity={ease(f, gn, 8)}>{t}</text>}
      {f >= vn && <text x={RX + (w - th) / 2} y={RY + th / 2} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill={INK} opacity={ease(f, vn, 8)}>{t}</text>}
      {f >= tensAt && <text x={RX + w / 2} y={RY + h + 52} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={800} fill={flip ? GRN : VIO} opacity={ease(f, tensAt, 10) * lo}>{flip ? 'ones digit' : 'tens digit'}</text>}
      {f >= onesAt && <text x={RX - 26} y={RY + h / 2} textAnchor="end" dominantBaseline="central" fontSize={52} fontWeight={800} fill={flip ? VIO : GRN} opacity={ease(f, onesAt, 10) * lo}>{flip ? 'tens digit' : 'ones digit'}</text>}
    </svg>
  );
};
/** A small whole-number rectangle (w x h units) with optional strips grown around it (t units, right and top). */
const Piece: React.FC<{ x: number; by: number; w: number; h: number; u: number; start: number; end?: number; grow?: number; t?: number }> = ({ x, by, w, h, u, start, end = INF, grow = INF, t = 2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const top = by - (h + t) * u;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      {f >= grow && <rect x={x + w * u} y={top} width={t * u} height={(h + t) * u} fill="rgba(12,194,129,0.40)" opacity={ease(f, grow, 12)} />}
      {f >= grow && <rect x={x} y={top} width={(w + t) * u} height={t * u} fill="rgba(123,97,255,0.40)" opacity={ease(f, grow, 12)} />}
      <rect x={x} y={by - h * u} width={w * u} height={h * u} fill="rgba(123,97,255,0.10)" stroke={INK} strokeWidth={5} />
      {f >= grow && <rect x={x} y={top} width={(w + t) * u} height={(h + t) * u} fill="none" stroke={INK} strokeWidth={5} opacity={ease(f, grow, 12)} />}
    </svg>
  );
};
const NOTSCALE = (s: number, end = INF) => <Label x={1560} y={140} start={s} end={end} size={50} color="#4a5470" weight={800}>not drawn to scale</Label>;

// ---------- the table of tens digits ----------
type Row = { k: number; prod: Part[]; twice: Part[]; st?: [string, string, number] };
const TY = (k: number) => 200 + (k - 1) * 68;
const Table: React.FC<{ head: number; digs: number; rows: Row[] }> = ({ head, digs, rows }) => (
  <>
    <Label x={40} y={134} start={head} center={false} size={48} color={MET} weight={800}>tens</Label>
    <Label x={200} y={134} start={head} center={false} size={48} color={MET} weight={800}>product</Label>
    <Label x={450} y={134} start={head} center={false} size={48} color={MET} weight={800}>twice the sum</Label>
    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => <Label key={k} x={84} y={TY(k) + 2} start={digs + (k - 1) * 3} size={56} color={VIO} weight={900}>{String(k)}</Label>)}
    {rows.map((r) => (
      <Fragment key={r.k}>
        <EqSplit x={200} y={TY(r.k)} parts={r.prod} size={56} />
        <EqSplit x={450} y={TY(r.k)} parts={r.twice} size={56} />
        {r.st && ST(r.st[0], r.st[1], r.st[2], 820, TY(r.k) + 2)}
      </Fragment>
    ))}
  </>
);
const PROD = (k: number, t: number): Part[] => [[T`${k} \times ${SQ}`, t]];
const TWICE = (k: number, t: number): Part[] => [[T`${2 * k} + 2 \times ${SQ}`, t]];
const NO = '✗';
const noSt = (at0: number): [string, string, number] => [NO, RED, at0];
const okSt = (n: number, at0: number): [string, string, number] => [`${n} ✓`, OK, at0];
const S = -99;
const staticRows = (): Row[] => [
  { k: 1, prod: PROD(1, S), twice: TWICE(1, S), st: noSt(S) },
  { k: 2, prod: PROD(2, S), twice: TWICE(2, S), st: noSt(S) },
  { k: 3, prod: PROD(3, S), twice: TWICE(3, S), st: okSt(36, S) },
];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  return (
    <>
      <MRow x={120} y={300} sym="×" col={GRN} label="product" t0={-99} t1={wf(scene, 0, 'multiply', 0, 2)} t2={wf(scene, 0, 'digits', 0, 8)} />
      <MRow x={120} y={520} sym="+" col={VIO} label="sum" t0={wf(scene, 0, 'then')} t1={wf(scene, 0, 'add')} t2={wf(scene, 0, 'them')} />
      <Chip x={1180} y={318} start={wf(scene, 0, 'double')} color={RED} size={56}>= 2 × sum ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['one', 'two', 'three', 'four', 'five'].map((w) => wf(scene, 3, w));
  const tT = wf(scene, 1, 'two digit');
  return (
    <>
      <QCard y={160} w={1760} sz={50} m1={wf(scene, 2, 'two digit')} m2={wf(scene, 2, 'product')} m3={wf(scene, 2, 'exactly')} />
      <ChoiceRow x={60} y={400} size={56} pulses={pulses} />
      <MRow x={120} y={560} sym="×" col={GRN} label="product" t0={tT} t1={wf(scene, 1, 'multiply')} t2={wf(scene, 1, 'digits', 0, 4)} size={110} />
      <MRow x={120} y={700} sym="+" col={VIO} label="sum" t0={tT} t1={wf(scene, 1, 'add')} t2={wf(scene, 1, 'them')} size={110} />
      <Chip x={1180} y={640} start={wf(scene, 2, 'exactly')} color={RED} size={56}>product = 2 × sum</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const t45 = wf(scene, 0, 'forty five');
  const w = sq(scene, 0, 'four times five twenty');
  const w2 = sq(scene, 0, 'four plus five nine', 'twenty');
  return (
    <>
      <QCard y={160} w={1800} sz={48} />
      <ChoiceRow x={60} y={370} size={48} />
      <Tile x={140} y={520} start={t45} text="4" color={GRN} />
      <Tile x={300} y={520} start={t45} text="5" color={VIO} />
      <EqSplit x={560} y={500} size={64} parts={[[T`4 \times 5`, w[0]], [T`= 20`, w[3]]]} />
      <EqSplit x={560} y={650} size={64} parts={[[T`4 + 5`, w2[0]], [T`= 9`, w2[3]]]} />
      <EqSplit x={1180} y={500} size={64} parts={[[T`2 \times 9`, wf(scene, 1, 'twice')], [T`= 18`, wf(scene, 1, 'eighteen')]]} />
      <EqSplit x={1180} y={650} size={64} color={RED} parts={[[T`18 \ne 20`, wf(scene, 1, 'not twenty')]]} />
      <Chip x={1180} y={758} start={wf(scene, 1, 'forty five', 0, 24)} color={RED} size={52}>45 doesn't count ✗</Chip>
    </>
  );
};

const HintFig: React.FC<{ y: number }> = ({ y }) => (
  <>
    <Tile x={60} y={y} start={0} size={110} />
    <Tile x={190} y={y} start={0} size={110} />
    <Chip x={340} y={y + 10} start={0} color={RED} size={56}>product = 2 × sum ?</Chip>
  </>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={48} />
    <ChoiceRow x={60} y={500} size={48} />
    <HintFig y={680} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Legend: React.FC<{ s: number }> = ({ s }) => (
  <Label x={1000} y={134} start={s} center={false} size={52} color={MET} weight={800}><Tex tex={T`${SQ} = \text{the ones digit}`} size={52} color={MET} /></Label>
);
const Small: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const head = wf(scene, 0, 'go through');
  const rows: Row[] = [
    { k: 1, prod: PROD(1, wf(scene, 1, 'product')), twice: TWICE(1, wf(scene, 1, 'twice')), st: noSt(wf(scene, 1, 'bigger')) },
    { k: 2, prod: PROD(2, wf(scene, 2, 'twice', 0, 0, 0)), twice: TWICE(2, wf(scene, 2, 'four more')), st: noSt(wf(scene, 2, 'that')) },
    { k: 3, prod: PROD(3, wf(scene, 3, 'three times')),
      twice: [[T`6 \: +`, wf(scene, 3, 'six')], [T`2 \times ${SQ}`, wf(scene, 3, 'twice')]], st: okSt(36, wf(scene, 5, 'works')) },
  ];
  const wk = sq(scene, 5, 'three times six eighteen', 'thirty six');
  const wk2 = sq(scene, 5, 'twice nine eighteen', 'eighteen');
  return (
    <>
      <Table head={head} digs={wf(scene, 0, 'one')} rows={rows} />
      <Legend s={wf(scene, 1, 'ones digit')} />
      <Win from={L(3)} to={L(5)}>
        <EqSplit x={1000} y={260} size={60} parts={[[T`3 \times ${SQ}`, wf(scene, 3, 'three times')], [T`= 6 \: +`, wf(scene, 3, 'six')], [T`2 \times ${SQ}`, wf(scene, 3, 'twice')]]} />
      </Win>
      <Win from={L(4)} to={L(5) + 6}>
        <Label x={1440} y={372} start={wf(scene, 4, 'twice')} size={52} color={RED}><Tex tex={T`-\,2 \times ${SQ} \text{ on both sides}`} size={52} color={RED} /></Label>
      </Win>
      <Win from={L(4)}>
        <EqSplit x={1000} y={490} size={64} color={OK} parts={[[SQ, wf(scene, 4, 'ones digit', 0)], [T`= 6`, wf(scene, 4, 'six')]]} />
      </Win>
      <Win from={L(5)}>
        <Chip x={1000} y={240} start={wf(scene, 5, 'thirty six')} color={OK} size={60}>36</Chip>
        <Chip x={1230} y={240} start={wf(scene, 5, 'works')} color={OK} soft size={56}>It works ✓</Chip>
        <EqSplit x={1000} y={620} size={60} parts={[[T`3 \times 6`, wk[0]], [T`= 18`, wk[3]]]} />
        <EqSplit x={1000} y={730} size={60} parts={[[T`2 \times (3 + 6)`, wk2[0]], [T`= 2 \times 9`, wf(scene, 5, 'nine')], [T`= 18`, wk2[2]]]} />
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

const Rest: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const Wk = 1000;
  const DIG: Record<number, [number, string, number]> = { 4: [0, 'tens digit four', 2], 5: [1, 'tens digit five', 2], 6: [2, 'tens digit six', 2], 7: [3, 'tens digit seven', 2], 8: [3, 'for eight', 1], 9: [4, 'tens digit nine', 2] };
  /** Frame where tens digit k is said. */
  const dig = (k: number) => wf(scene, ...DIG[k]);
  const rows: Row[] = [
    ...staticRows(),
    { k: 4, prod: PROD(4, dig(4)), twice: [[T`8 + 2 \times ${SQ}`, wf(scene, 0, 'eight')]], st: okSt(44, wf(scene, 0, 'works')) },
    { k: 5, prod: PROD(5, dig(5)), twice: [[T`10 + 2 \times ${SQ}`, wf(scene, 1, 'ten')]], st: noSt(wf(scene, 1, 'no whole')) },
    { k: 6, prod: PROD(6, dig(6)), twice: [[T`12 + 2 \times ${SQ}`, wf(scene, 2, 'twelve')]], st: okSt(63, wf(scene, 2, 'works')) },
    { k: 7, prod: PROD(7, dig(7)), twice: [[T`14 + 2 \times ${SQ}`, wf(scene, 3, 'fourteen')]], st: noSt(wf(scene, 3, 'both')) },
    { k: 8, prod: PROD(8, dig(8)), twice: [[T`16 + 2 \times ${SQ}`, wf(scene, 3, 'sixteen')]], st: noSt(wf(scene, 3, 'fail')) },
    { k: 9, prod: PROD(9, dig(9)), twice: [[T`18 + 2 \times ${SQ}`, wf(scene, 4, 'eighteen')]], st: noSt(wf(scene, 4, 'fails')) },
  ];
  // k x box - 2 x box = 2k, then (k - 2) x box = 2k: the step from the table to what the voice says
  const eq = (k: number, y: number, ph1: string, ph2: string, endAt: number) => {
    const l = DIG[k][0], tot = wf(scene, l, ph2);
    return (
      <Win key={k} from={dig(k)} to={endAt}>
        <EqSplit x={Wk} y={y} size={56} parts={[[T`${k} \times ${SQ}`, dig(k)], [rc(T`-\: 2 \times ${SQ}`), dig(k) + 14], [T`= ${2 * k}`, tot]]} />
        <EqSplit x={Wk} y={y + 90} size={60} parts={[[T`${k - 2} \times ${SQ}`, wf(scene, l, ph1)], [T`= ${2 * k}`, tot]]} />
      </Win>
    );
  };
  const dots = [wf(scene, 5, 'thirty six'), wf(scene, 5, 'forty four'), wf(scene, 5, 'sixty three')];
  return (
    <>
      <Table head={-99} digs={-99} rows={rows} />
      <Legend s={-99} />
      {eq(4, 230, 'twice the ones', 'eight', dig(5))}
      <Win from={L(0)} to={dig(5)}>
        <EqSplit x={Wk} y={430} size={64} color={OK} parts={[[T`${SQ} = 4`, wf(scene, 0, 'four', 0, 0, 1)]]} />
        <Chip x={Wk} y={550} start={wf(scene, 0, 'forty four')} color={OK} size={60}>44 ✓</Chip>
      </Win>
      {eq(5, 230, 'three times', 'ten', dig(6))}
      <Win from={L(1)} to={dig(6)}>
        <Label x={Wk} center={false} y={440} start={wf(scene, 1, 'no whole')} color={RED} size={52}>{NO} no whole number</Label>
      </Win>
      {eq(6, 230, 'four times', 'twelve', dig(7))}
      <Win from={L(2)} to={dig(7)}>
        <EqSplit x={Wk} y={430} size={64} color={OK} parts={[[T`${SQ} = 3`, wf(scene, 2, 'three')]]} />
        <Chip x={Wk} y={550} start={wf(scene, 2, 'sixty three')} color={OK} size={60}>63 ✓</Chip>
      </Win>
      {eq(7, 230, 'five times', 'fourteen', dig(9))}
      {eq(8, 480, 'six times', 'sixteen', dig(9))}
      <Win from={L(3)} to={dig(9)}>
        {ST(NO, RED, wf(scene, 3, 'both'), 1620, 320)}
        {ST(NO, RED, wf(scene, 3, 'fail'), 1620, 570)}
      </Win>
      {eq(9, 230, 'seven times', 'eighteen', dots[0])}
      <Win from={L(4)} to={dots[0]}>{ST(NO, RED, wf(scene, 4, 'fails'), 1620, 320)}</Win>
      <Win from={L(5)}>
        {[36, 44, 63].map((n, i) => <Dot key={n} x={1070 + i * 190} y={440} value={String(n)} start={dots[i]} color={OK} size={140} />)}
        <Tile x={1600} y={340} start={wf(scene, 5, 'makes')} end={L(6)} size={200} text="" color={MET} />
      </Win>
      <Win from={L(6)}>
        <Badge x={1700} y={440} value="3" start={L(6)} />
        <Confetti x={1700} y={440} start={L(6)} seed={7} />
        <ChoiceRow x={1000} y={650} size={48} greenAt={wf(scene, 6, 'choice')} start={L(6)} />
      </Win>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2: shade a rectangle ----------
const Cut: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const tf = wf(scene, 3, 'two wide'), tv = wf(scene, 3, 'two tall');
  const cx = RX + 228;
  return (
    <>
      <RectFig start={wf(scene, 0, 'rectangle')} tensAt={wf(scene, 0, 'tens digit')} onesAt={wf(scene, 0, 'ones digit')} swapAt={wf(scene, 1, 'swapping')} swapBack={L(2) - 6}
        t={2} g={tf} v={tv} gn={tf} vn={tv} corner={wf(scene, 5, 'overlap')} />
      {NOTSCALE(wf(scene, 0, 'rectangle', 0, 20))}
      <EqSplit x={cx} y={RY + 190} center size={48} end={L(3)} parts={[[W('area'), wf(scene, 0, 'area')], [W('= product'), wf(scene, 0, 'product')]]} />
      <Win from={wf(scene, 1, 'one and two')} to={L(2) - 6}>
        <Chip x={40} y={470} start={wf(scene, 1, 'one and two')} color={RED} soft size={48}>1 and 2: too small</Chip>
        <Chip x={985} y={668} start={wf(scene, 1, 'one and two')} color={RED} soft size={48}>1 and 2: too small</Chip>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Chip x={1560} y={230} center start={wf(scene, 2, 'zero')} color={RED} soft size={56}>0 {NO}</Chip>
        <Chip x={1560} y={360} center start={wf(scene, 2, 'both sides')} color={OK} size={56}>both ≥ 3</Chip>
      </Win>
      <Label x={RX + 490 + 24} y={205} start={wf(scene, 5, 'two by two')} center={false} size={52} color={RED}>2 × 2 overlap</Label>
      <Chip x={1560} y={300} center start={wf(scene, 4, 'twice', 0, 0, 0)} color={GRN} size={56}>2 × ones</Chip>
      <Chip x={1560} y={412} center start={wf(scene, 4, 'twice', 0, 0, 1)} color={VIO} size={56}>+ 2 × tens</Chip>
      <Label x={1560} y={530} start={wf(scene, 4, 'twice the sum')} size={64} weight={900}>= 2 × sum</Label>
      <Label x={1560} y={630} start={wf(scene, 5, 'whole rectangle')} size={56} color={OK}>= the whole rectangle</Label>
    </>
  );
};

const Left: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const P: [number, number, number][] = [[1, 4, 360], [2, 2, 800], [4, 1, 1260]]; // w, h (units), left x
  const UU = 48, BY = 590;
  const t1 = [wf(scene, 1, 'one by four'), wf(scene, 1, 'two by two'), wf(scene, 1, 'four by one')];
  const g2 = [wf(scene, 2, 'three and six'), wf(scene, 2, 'four and four'), wf(scene, 2, 'six and three')];
  const tiles = ['36', '44', '63'];
  const lab1 = ['1 × 4', '2 × 2', '4 × 1'];
  const lab2 = ['3 × 6', '4 × 4', '6 × 3'];
  return (
    <>
      <Win from={0} to={t1[0]}>
        <RectFig t={2} g={-99} v={-99} gn={-99} vn={-99} corner={-99} tensAt={-99} onesAt={-99}
          glow={wf(scene, 0, 'rest')} />
        {NOTSCALE(0)}
        <Label x={RX + 490 + 24} y={205} start={wf(scene, 0, 'twice', 0, 0, 0)} center={false} size={52} color={RED}>counted twice</Label>
        <Label x={1560} y={440} start={wf(scene, 0, 'four', 0, 0, 0)} size={52}><Tex tex={T`\text{strips} = \text{whole} - 4`} size={52} /></Label>
        <Label x={RX + 175} y={RY + 190} start={wf(scene, 0, 'four', 0, 0, 1)} size={56} color={VIO} weight={900}>area 4</Label>
      </Win>
      <Win from={t1[0]} to={L(3)}>
        <Label x={960} y={190} start={t1[0]} end={wf(scene, 2, 'two')} size={60} color={VIO}>area 4</Label>
        {P.map(([w, h, x], i) => <Piece key={i} x={x} by={BY} w={w} h={h} u={UU} start={t1[i]} grow={g2[i]} t={2} />)}
        {P.map(([w], i) => <Label key={i} x={P[i][2] + (w * UU) / 2} y={BY + 26} start={t1[i]} end={g2[i]} size={56}>{lab1[i]}</Label>)}
        <Label x={960} y={190} start={wf(scene, 2, 'two', 0, 0, 0)} size={60} color={VIO}>+2 on each side</Label>
        {P.map(([w, h], i) => <Label key={i} x={P[i][2] + ((w + 2) * UU) / 2} y={BY + 26} start={g2[i]} size={56}>{lab2[i]}</Label>)}
        {tiles.map((t, i) => <Chip key={t} x={P[i][2] + ((P[i][0] + 2) * UU) / 2} y={BY + 105} center start={g2[i] + 8} color={OK} size={64}>{t}</Chip>)}
      </Win>
      <Win from={L(3)}>
        <Card x={260} y={250} w={1400} h={470} start={L(3)} color={VIO} />
        <Label x={960} y={290} start={L(3)} size={64} color={VIO}>Pick this one when</Label>
        <Label x={960} y={400} start={wf(scene, 3, 'rule')} size={64}>a rule mixes</Label>
        <Chip x={600} y={540} center start={wf(scene, 3, 'product')} color={GRN} size={64}>a product</Chip>
        <Label x={960} y={555} start={wf(scene, 3, 'product')} size={56} color={MET}>and</Label>
        <Chip x={1320} y={540} center start={wf(scene, 3, 'sum')} color={VIO} size={64}>a sum</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const pulses = [wf(scene, 0, 'one'), wf(scene, 1, 'two'), 99999, wf(scene, 2, 'four'), wf(scene, 3, 'five')];
  pulses[2] = INF;
  const num = (n: string, s: number, x: number, y: number, c = OK, e = INF, struck = false) => (
    <Chip key={`${n}${x}${y}`} x={x} y={y} center start={s} end={e} color={c} soft size={64}>{struck ? <span style={{ textDecoration: 'line-through' }}>{n}</span> : n}</Chip>
  );
  return (
    <>
      <ChoiceRow x={60} y={150} size={56} pulses={pulses.map((p) => (p >= INF ? undefined : p)) as number[]}
        bad={[[0, wf(scene, 0, 'digits')], [1, wf(scene, 1, 'match')], [3, wf(scene, 2, 'number')], [4, wf(scene, 4, 'number')]]} />
      <Card x={80} y={310} w={1760} h={470} start={0} color={RED} />
      <Win from={0} to={wf(scene, 1, 'two')}>
        <Label x={960} y={350} start={wf(scene, 0, 'what')} size={60}>Found only</Label>
        {num('44', wf(scene, 0, 'forty four'), 960, 470)}
        <Label x={960} y={610} start={wf(scene, 0, 'equal')} size={60} color={RED}>equal digits: 4 and 4</Label>
      </Win>
      <Win from={L(1)} to={wf(scene, 2, 'four')}>
        {num('36', wf(scene, 1, 'two'), 700, 400)}
        {num('63', wf(scene, 1, 'two', 0, 6), 1220, 400)}
        {num('44', wf(scene, 1, 'forty four'), 960, 400, RED)}
        <Label x={960} y={525} start={wf(scene, 1, 'forty four', 0, 6)} size={56} color={RED}>left out</Label>
        <Label x={960} y={620} start={wf(scene, 1, 'allowed')} size={60} color={OK}>equal digits are allowed!</Label>
      </Win>
      <Win from={L(2)} to={wf(scene, 3, 'five', 0, 20)}>
        {num('44', wf(scene, 2, 'forty four'), 700, 420)}
        <Label x={960} y={430} start={wf(scene, 2, 'flipped')} size={72} color={MET}>⇄</Label>
        {num('44', wf(scene, 2, 'counted'), 1220, 420, RED, INF, true)}
        <Label x={960} y={620} start={wf(scene, 2, 'same')} size={60} color={RED}>the same number</Label>
      </Win>
      <Win from={L(3)}>
        {num('44', wf(scene, 3, 'forty four'), 640, 420)}
        {num('44', wf(scene, 3, 'twice'), 960, 420, RED, INF, true)}
        {num('00', wf(scene, 3, 'zero'), 1280, 420, RED, INF, true)}
        <Win from={L(4)}>
          <EqSplit x={960} y={560} center size={64} parts={[[T`0 \times 0`, wf(scene, 4, 'zero')], [T`= 2 \times 0`, wf(scene, 4, 'twice')]]} />
          <Label x={960} y={680} start={wf(scene, 4, "isn't")} size={56} color={RED}>00 isn't a two-digit number</Label>
        </Win>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; s: number; t5: number }> = ({ x, y, w, sz, s, t5 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, s, 8) }}>
      How many two-digit numbers have a digit product exactly <span style={{ opacity: ease(f, t5, 6), fontWeight: 900, color: VIO }}>5</span> more than their digit sum?
    </div>
  );
};
const VarFig: React.FC<{ x: number; y: number; s: number; t5: number; t1: number; t2: number }> = ({ x, y, s, t5, t1, t2 }) => (
  <>
    <Tile x={x} y={y} start={s} size={110} />
    <Tile x={x + 130} y={y} start={s} size={110} />
    <EqSplit x={x + 320} y={y + 12} size={64} parts={[[T`\text{product}`, t1], [T`=`, t2], [T`5 + \text{sum}`, t5]]} />
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={260} w={1800} sz={58} s={wf(scene, 0, 'now')} t5={wf(scene, 0, 'five')} />
    <VarFig x={160} y={560} s={wf(scene, 0, 'digits')} t1={wf(scene, 0, 'product')} t2={wf(scene, 0, 'exactly')} t5={wf(scene, 0, 'five')} />
    <Chip x={1180} y={730} start={wf(scene, 1, 'how many')} color={VIO} size={60}>How many?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={272} w={1240} sz={52} s={0} t5={0} />
    <VarFig x={60} y={640} s={0} t1={0} t2={0} t5={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const tg = wf(scene, 1, 'one wide'), tv = wf(scene, 1, 'one tall');
  const P: [number, number, number][] = [[1, 6, 300], [2, 3, 540], [3, 2, 820], [6, 1, 1180]];
  const UU = 50, BY = 600;
  const t3 = [wf(scene, 3, 'one by six'), wf(scene, 3, 'two by three'), wf(scene, 3, 'three by two'), wf(scene, 3, 'six by one')];
  const t4 = wf(scene, 4, 'add');
  const nums = [wf(scene, 4, 'twenty seven'), wf(scene, 4, 'thirty four'), wf(scene, 4, 'forty three'), wf(scene, 4, 'seventy two')];
  const lab3 = ['1 × 6', '2 × 3', '3 × 2', '6 × 1'];
  const vals = ['27', '34', '43', '72'];
  return (
    <>
      <Win from={0} to={t3[0]}>
        <RectFig t={1} tensAt={0} onesAt={0} g={tg} v={tv} gn={tg} vn={tv} corner={wf(scene, 1, 'overlap')} glow={wf(scene, 2, 'area')} />
        {NOTSCALE(0)}
        <Win from={0} to={L(2)}>
          <Label x={1560} y={285} start={wf(scene, 0, 'zero')} size={52} color={RED}>0 or 1:</Label>
          <Label x={1560} y={345} start={wf(scene, 0, 'smaller')} size={52} color={RED}><Tex tex={T`\text{product} < \text{sum}`} size={52} color={RED} /></Label>
          <Chip x={1560} y={450} center start={wf(scene, 0, 'at least')} color={OK} size={56}>both ≥ 2</Chip>
        </Win>
        <Label x={RX + 490 + 24} y={205} start={wf(scene, 1, 'one little')} center={false} size={52} color={RED}>1 × 1 overlap</Label>
        <Label x={1560} y={320} start={L(2)} size={52}><Tex tex={T`\text{whole} = \text{sum} + 5`} size={52} /></Label>
        <Label x={1560} y={420} start={wf(scene, 2, 'cover')} size={52}><Tex tex={T`\text{strips} = \text{sum} - 1`} size={52} /></Label>
        <EqSplit x={1330} y={540} size={64} parts={[[T`\text{rest} = 5`, wf(scene, 2, 'five')], [T`+\: 1`, wf(scene, 2, 'plus')], [T`= 6`, wf(scene, 2, 'six')]]} />
      </Win>
      <Win from={t3[0]}>
        <Label x={960} y={200} start={t3[0]} end={t4} size={60} color={VIO}>area 6</Label>
        {P.map(([w, h, x], i) => <Piece key={i} x={x} by={BY} w={w} h={h} u={UU} start={t3[i]} grow={t4} t={1} />)}
        {P.map(([w], i) => <Label key={i} x={P[i][2] + (w * UU) / 2} y={BY + 26} start={t3[i]} end={t4} size={56}>{lab3[i]}</Label>)}
        {P.map(([w], i) => <Chip key={i} x={P[i][2] + ((w + 1) * UU) / 2} y={BY + 40} center start={nums[i]} color={OK} size={72}>{vals[i]}</Chip>)}
        <Label x={960} y={200} start={t4} size={60} color={VIO}>+1 on each side</Label>
        <Badge x={1700} y={300} value="4" start={L(5)} size={220} />
        <Confetti x={1700} y={300} start={L(5)} seed={5} />
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const fp = wf(scene, 0, 'factor');
  return (
    <>
      <EqSplit x={960} y={660} center size={80} end={L2 + 400} parts={[[W('digit rule'), wf(scene, 0, 'digit')], [W('→ product'), wf(scene, 0, 'product')], [W('→ factor pairs'), fp]]} />
      <Win from={0} to={L2 + 400}>
        <RectFig t={2} start={wf(scene, 0, 'turn')} g={wf(scene, 0, 'product')} v={wf(scene, 0, 'product')} />
        <Chip x={1560} y={200} center start={wf(scene, 0, 'check')} color={VIO} soft size={64}>1 × 4</Chip>
        <Chip x={1560} y={330} center start={wf(scene, 0, 'each')} color={VIO} soft size={64}>2 × 2</Chip>
        <Chip x={1560} y={460} center start={wf(scene, 0, 'way')} color={VIO} soft size={64}>4 × 1</Chip>
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Shade, count, keep going!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-small': Small,
  'sol1-rest': Rest,
  'sol2-cut': Cut,
  'sol2-left': Left,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two digit tiles feeding a big "x" bubble over a half-size "+" bubble. No answer, no choices.
const TB: React.FC<{ d: number; sym: string; col: string }> = ({ d, sym, col }) => (
  <div style={{ width: d, height: d, borderRadius: '50%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.7, fontWeight: 900, lineHeight: 1 }}>{sym}</div>
);
const TT: React.FC = () => (
  <div style={{ width: 150, height: 150, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `8px solid ${VIO}`, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900 }}>?</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Times', 'vs.', <span key="p" style={{ color: RED }}>Plus</span>]}>
    <div style={{ width: 640, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}><TT /><TT /></div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
        <TB d={230} sym="×" col={GRN} />
        <TB d={115} sym="+" col={VIO} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
