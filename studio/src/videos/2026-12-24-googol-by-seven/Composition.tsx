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

export const SLUG = '2026-12-24-googol-by-seven';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // the lap, kept pieces
const VIO = C.violet; // current step
const OK = C.green;
const AMB = C.amber;
const RED = C.red;
const GREY = '#c3c9d6';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string, size = 50, color: string = C.ink) => <span style={{ fontSize: size, fontWeight: 900, color, marginLeft: 12 }}>{t}</span>;

const TwoLines: React.FC<{ a: string; b: string }> = ({ a, b }) => <div style={{ textAlign: 'center' }}>{a}<br />{b}</div>;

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

type Part = [string | React.ReactNode, number, string?];
/** Several parts on one baseline, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; dim?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, dim = 1,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: dim * (1 - ease(f, end - 7, 7)) }}>
      {parts.map(([t, s, col], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={col ?? (i === parts.length - 1 && lastColor ? lastColor : color)} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
};

/** A group fading in at `from` and out at `to` (absolute, fills the stage). */
const Win: React.FC<{ from?: number; to?: number; dim?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dim = 1, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * dim;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Sticky: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 300 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 18);
  return (
    <div style={{ position: 'absolute', left: x + (1 - p) * 500, top: y, width: size, height: size * 0.88, background: '#ffe66d', transform: 'rotate(-4deg)', boxShadow: '0 12px 28px rgba(30,40,80,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, color: '#5b4a00', fontFamily: 'Nunito, sans-serif' }}>
      ?
    </div>
  );
};

/** "?" that becomes the answer at `at` (green, pop). */
const QSwap: React.FC<{ at: number; v: string; size?: number }> = ({ at: a, v, size = 62 }) => {
  const f = useCurrentFrame();
  const done = f >= a;
  return <span style={{ display: 'inline-block', marginLeft: 8, fontSize: size, fontWeight: 900, color: done ? OK : C.ink, transform: `scale(${done ? Math.min(1.25, pop(f, a)) : 1})` }}>{done ? v : '?'}</span>;
};
// ---------- the 1 and its hundred zeros ----------
type ZMode = 'plain' | 'tail' | 'head';
/** Row and x of zero i. plain: rows of 20. tail: 16 sixes, then the last four. head: the four next to the 1, then 16 sixes. */
const zeroAt = (i: number, mode: ZMode, pitch: number, gap: number): [number, number] => {
  if (mode === 'plain') return [Math.floor(i / 20), (i % 20) * pitch];
  if (mode === 'head' && i < 4) return [0, i * pitch];
  const j = mode === 'head' ? i - 4 : i;
  const c = j % 24;
  return [Math.floor(j / 24) + (mode === 'head' ? 1 : 0), c * pitch + Math.floor(c / 6) * gap];
};
const Zeros: React.FC<{ x: number; y: number; mode?: ZMode; pitch: number; row: number; size: number; gap?: number; from?: number; dur?: number; one?: number; color?: (i: number) => string; gone?: (i: number) => number }> = ({
  x, y, mode = 'plain', pitch, row, size, gap = 28, from = -200, dur = 1, one = -200, color = () => C.ink, gone = () => 0,
}) => {
  const f = useCurrentFrame();
  const cell: React.CSSProperties = { position: 'absolute', width: pitch, textAlign: 'center', fontSize: size, fontWeight: 900, lineHeight: `${row}px` };
  return (
    <>
      <div style={{ ...cell, left: x - pitch, top: y, color: VIO, opacity: ease(f, one, 6) }}>1</div>
      {Array.from({ length: 100 }, (_, i) => {
        const g = gone(i);
        if (g >= 1) return null;
        const [r, dx] = zeroAt(i, mode, pitch, gap);
        return <div key={i} style={{ ...cell, left: x + dx + g * 100, top: y + r * row, color: color(i), opacity: ease(f, from + (i / 100) * dur, 5) * (1 - g) }}>0</div>;
      })}
    </>
  );
};

// ---------- the remainder lap (six beads in a ring, clockwise from the top) ----------
const L7 = [3, 2, 6, 4, 5, 1];
const L13 = [10, 9, 12, 3, 4, 1];
const BD = 110;
const Ring: React.FC<{ cx: number; cy: number; vals: number[]; fills: number[]; R?: number; arrows?: number[]; ret?: number; build?: number; ptr?: [number, number][]; q?: [number, number]; ok?: [number, number]; steps?: number[] }> = ({
  cx, cy, vals, fills, R = 235, arrows = fills, ret = INF, build = -200, ptr = [], q, ok, steps,
}) => {
  const f = useCurrentFrame();
  if (f < build) return null;
  const c = (i: number) => {
    const a = ((-90 + 60 * (i % 6)) * Math.PI) / 180;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  };
  const cur = ptr.filter(([, s]) => f >= s).pop();
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {vals.map((_, i) => {
          const s = i === 5 ? ret : arrows[i + 1];
          if (f < s) return null;
          const [x1, y1] = c(i);
          const [x2, y2] = c(i + 1);
          const ux = (x2 - x1) / R;
          const uy = (y2 - y1) / R;
          const m = BD / 2 + 12;
          const p = ease(f, s, 12);
          const len = R - 2 * m - 20;
          const ex = x1 + ux * (m + len * p);
          const ey = y1 + uy * (m + len * p);
          const col = i === 5 ? AMB : GRN;
          return (
            <g key={i} opacity={ease(f, s, 6)}>
              <line x1={x1 + ux * m} y1={y1 + uy * m} x2={ex} y2={ey} stroke={col} strokeWidth={8} strokeLinecap="round" />
              <polygon points={`${ex + ux * 22},${ey + uy * 22} ${ex - uy * 16},${ey + ux * 16} ${ex + uy * 16},${ey - ux * 16}`} fill={col} />
            </g>
          );
        })}
      </svg>
      {vals.map((v, i) => {
        const [x, y] = c(i);
        const on = f >= fills[i];
        const green = ok && ok[0] === i && f >= ok[1];
        const ask = q && q[0] === i && f >= q[1] && !on;
        const bs = build + i * 3;
        const sc = Math.min(1.1, pop(f, green ? ok[1] : on ? fills[i] : bs));
        const col = green ? OK : GRN;
        const sx = i === 0 || i === 3 ? 0 : i < 3 ? 152 : -152;
        const sy = i === 0 ? -88 : i === 3 ? 88 : 0;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x - BD / 2, top: y - BD / 2, width: BD, height: BD, boxSizing: 'border-box', borderRadius: '50%', transform: `scale(${sc})`, background: on ? col : '#fff', border: on ? 'none' : `5px dashed ${ask ? VIO : GREY}`, color: on ? '#fff' : VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, boxShadow: on ? '0 4px 14px rgba(30,40,80,0.18)' : 'none' }}>
              {on ? v : ask ? '?' : ''}
            </div>
            {cur && cur[0] === i && <div style={{ position: 'absolute', left: x - BD / 2 - 12, top: y - BD / 2 - 12, width: BD + 24, height: BD + 24, boxSizing: 'border-box', borderRadius: '50%', border: `8px solid ${green ? OK : VIO}` }} />}
            {steps && <Label x={x + sx} y={y + sy - 29} center start={steps[i]} size={48} color={VIO} weight={900}>step {i + 1}</Label>}
          </div>
        );
      })}
    </>
  );
};

const CH = [1, 2, 3, 4, 6];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, gap = 20 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : '#fff'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, display: 'flex', gap: 14 }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <span>{c}{green ? ' ✓' : ''}</span>
          </div>
        );
      })}
    </div>
  );
};

const QEXPR = T`10^{100}`;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, 0, 10);
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{children}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      What is the remainder when {mk(m1, <Tex tex={QEXPR} size={sz * 1.1} />)} is {mk(m2, <>divided by <Tex tex="7" size={sz * 1.1} /></>)}?
    </div>
  );
};

// ---------- intro ----------
const FACES = [C.primary, C.violet, C.blue, C.amber, '#ff7a59', '#14b8c4', '#e056a0'];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string) => wf(scene, 0, p);
  return (
    <>
      <Zeros x={150} y={140} pitch={62} row={82} size={76} from={w('hundred')} dur={34} />
      <Chip x={1480} y={160} start={w('zeros')} color={VIO} soft size={60}>100 zeros</Chip>
      {FACES.map((col, i) => {
        const s = w('seven') + i * 2;
        return f < s ? null : (
          <svg key={i} width={130} height={150} viewBox="-65 -65 130 150" style={{ position: 'absolute', left: 150 + i * 165, top: 640, transform: `scale(${Math.min(1.1, pop(f, s))})` }}>
            <path d="M -52 85 Q -52 42 0 42 Q 52 42 52 85 Z" fill={col} />
            <circle cx={0} cy={-8} r={46} fill="#ffe0bd" stroke={col} strokeWidth={7} />
            <circle cx={-15} cy={-14} r={5.5} fill={C.ink} />
            <circle cx={15} cy={-14} r={5.5} fill={C.ink} />
            <path d="M -16 8 Q 0 24 16 8" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          </svg>
        );
      })}
      <Sticky x={1480} y={480} start={w('friends')} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = ['one', 'two', 'three', 'four', 'six'].map((c) => wf(scene, 3, c));
  const tens = wf(scene, 1, 'one', 1);
  const div = wf(scene, 2, 'divided');
  return (
    <>
      <QCard w={1800} sz={52} y={150} m1={wf(scene, 1, 'ten')} m2={div} />
      <ChoiceRow x={140} y={300} size={56} start={8} pulses={pulses} />
      <Eq x={760} y={430} center start={0} tex={QEXPR} size={130} />
      <Chip x={1010} y={455} start={div} color={VIO} soft size={80}>÷ 7</Chip>
      <Eq x={860} y={630} center start={tens} tex={T`10 \times 10 \times 10 \times \cdots \times 10`} size={76} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, tens, 10) }}>
        <path d="M 404 730 Q 404 750 424 750 L 840 750 Q 860 750 860 768 Q 860 750 880 750 L 1296 750 Q 1316 750 1316 730" fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" />
      </svg>
      <Label x={860} y={772} center start={wf(scene, 1, 'hundred')} size={52} color={GRN} weight={900}>100 tens</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zero = wf(scene, 1, 'zero');
  const six = wf(scene, 1, 'six');
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={140} y={262} size={48} start={-20} />
      <Zeros x={150} y={376} pitch={46} row={58} size={56} one={wf(scene, 0, 'one')} from={wf(scene, 0, 'one', 1)} dur={34} />
      <Eq x={1290} y={385} start={-20} tex={QEXPR} size={110} />
      <Chip x={1290} y={545} start={wf(scene, 0, 'googol')} color={VIO} size={64}>a googol!</Chip>
      <Label x={104} y={722} start={wf(scene, 1, 'leftover')} size={52} weight={900}>leftover after ÷ 7:</Label>
      {Array.from({ length: 7 }, (_, v) => {
        const s = v === 0 ? zero : v === 6 ? six : zero + 2 + (v - 1) * 3;
        return (
          <div key={v} style={{ position: 'absolute', left: 640 + v * 130, top: 704, width: 104, height: 96, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `5px solid ${GREY}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, opacity: ease(f, s, 6), transform: `scale(${Math.min(1.1, pop(f, s))})` }}>{v}</div>
        );
      })}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1560} sz={48} y={150} />
    <ChoiceRow x={80} y={320} size={48} start={0} gap={14} />
    <Eq x={480} y={540} center start={0} tex={QEXPR} size={130} />
    <Chip x={730} y={565} start={0} color={VIO} soft size={80}>÷ 7</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: long division ----------
const CP = 56; // digit column
const RH = 54; // row height: the dividend + six steps of two rows
const DX = 190;
const DY = 126;
const Digits: React.FC<{ col: number; row: number; t: string; start: number; color?: string }> = ({ col, row, t, start, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  // the last character sits in column `col`
  return (
    <>
      {[...t].map((ch, k) => (
        <div key={k} style={{ position: 'absolute', left: DX + (col - t.length + 1 + k) * CP, top: DY + row * RH, width: CP, textAlign: 'center', fontSize: 50, fontWeight: 900, lineHeight: `${RH}px`, color, opacity: ease(f, start, 8) }}>{ch}</div>
      ))}
    </>
  );
};
/** The next zero of the dividend falling to its row. */
const DropZero: React.FC<{ col: number; row: number; start: number }> = ({ col, row, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  return <div style={{ position: 'absolute', left: DX + col * CP, top: DY + row * RH * p, width: CP, textAlign: 'center', fontSize: 50, fontWeight: 900, lineHeight: `${RH}px`, color: VIO }}>0</div>;
};

const RCX = 1330;
const RCY = 440;
const Divide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const st = 10;
  // per step: the number, take away, plus the rest, "leaves"
  const S: { n: number; t: number; a: number; b: number; c: number; fill: number }[] = [
    { n: 10, t: 7, a: w(1, 'ten'), b: w(1, 'once'), c: w(1, 'three'), fill: w(1, 'three', 1) },
    { n: 30, t: 28, a: w(2, 'thirty'), b: w(2, 'twenty-eight'), c: w(2, 'two'), fill: w(2, 'two', 1) },
    { n: 20, t: 14, a: w(4, 'twenty'), b: w(4, 'fourteen'), c: w(4, 'six'), fill: w(4, 'six', 1) },
    { n: 60, t: 56, a: w(4, 'sixty'), b: w(4, 'fifty-six'), c: w(4, 'four'), fill: w(4, 'four', 1) },
    { n: 40, t: 35, a: w(5, 'forty'), b: w(5, 'thirty-five'), c: w(5, 'five'), fill: w(5, 'five', 1) },
    { n: 50, t: 49, a: w(5, 'fifty'), b: w(5, 'forty-nine'), c: w(5, 'one'), fill: w(5, 'one', 1) },
  ];
  const again = w(6, 'ten');
  const drops = [w(2, 'zero'), S[2].a, S[3].a, S[4].a, S[5].a, w(6, 'zero')];
  const per = w(6, 'six');
  const fills = S.map((s) => s.fill);
  return (
    <>
      {/* 7 ) 1 0 0 0 0 0 0 0 … */}
      <Digits col={-1.35} row={0} t="7" start={st} color={VIO} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, st, 10) }}>
        <path d={`M ${DX - 14} ${DY + RH} Q ${DX + 8} ${DY + RH / 2} ${DX - 14} ${DY + 1} L ${DX + 9 * CP} ${DY + 1}`} fill="none" stroke={C.ink} strokeWidth={5} />
      </svg>
      <Digits col={8} row={0} t="10000000…" start={st} />
      <Label x={430} y={186} start={w(0, 'watch')} size={48} weight={900} color={C.muted}>We skip the answer on top:</Label>
      <Label x={430} y={246} start={w(0, 'watch')} size={48} weight={900} color={GRN}>only remainders count</Label>
      {S.map((s, k) => {
        const col = k + 1;
        return (
          <div key={k}>
            <Digits col={col} row={1 + 2 * k} t={`−${s.t}`} start={s.b} color={C.muted} />
            {f >= s.c && <div style={{ position: 'absolute', left: DX + (col - 1) * CP, top: DY + (2 + 2 * k) * RH - 2, width: 2 * CP, height: 4, background: C.ink, opacity: ease(f, s.c, 8) }} />}
            <Digits col={col} row={2 + 2 * k} t={String(L7[k])} start={s.c} color={GRN} />
            <DropZero col={col + 1} row={2 + 2 * k} start={drops[k]} />
          </div>
        );
      })}
      <Ring cx={RCX} cy={RCY} R={255} vals={L7} fills={fills} build={w(0, 'remainders')} ret={w(6, 'where')} ptr={[...fills.map((s, i) => [i, s] as [number, number]), [0, w(6, 'where')]]} />
      {S.map((s, k) => (
        <EqSplit key={k} x={RCX} y={RCY - 40} center size={58} end={k < 5 ? S[k + 1].a : again}
          parts={[[`${s.n}`, s.a], [`= ${s.t} +{}`, s.b], [`${L7[k]}`, s.c, GRN]]} />
      ))}
      <Label x={RCX} y={RCY - 36} center start={again} end={per} size={60} weight={900} color={VIO}>10 again!</Label>
      <Label x={RCX} y={RCY - 67} center start={per} size={56} weight={900} color={AMB}><TwoLines a="6 zeros" b="per lap" /></Label>
      <EqSplit x={RCX} y={775} center size={64} parts={[[W('last remainder × 10,', 50, VIO), w(3, 'last')], [W('take out 7s', 50, VIO), w(3, 'take', 1)]]} />
    </>
  );
};

// ---------- solution 1: laps ----------
const Laps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const lap = w(0, 'sixteen');
  const rest = w(1, 'four');
  const four = w(2, 'four');
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const end = lineEnd(scene, 2);
  const cx = 1440;
  const cy = 470;
  return (
    <>
      <Zeros x={110} y={125} mode="tail" pitch={33} row={60} size={54} from={0} dur={20}
        color={(i) => (i >= 96 ? (f >= rest ? VIO : C.ink) : f >= lap + Math.floor(i / 6) * 3 ? GREY : C.ink)} />
      <Label x={290} y={367} start={w(0, 'ninety-six')} end={rest} size={50} color={C.muted} weight={900}>96 zeros used</Label>
      <Label x={290} y={367} start={rest} size={50} color={VIO} weight={900}>4 zeros left</Label>
      <Label x={290} y={367} start={w(0, 'hundred')} end={w(0, 'ninety-six')} size={50} weight={900}>100 zeros</Label>
      <EqSplit x={100} y={455} size={64} parts={[[T`16 \times{}`, lap], [T`6`, w(0, 'six')], [T`= 96`, w(0, 'ninety-six')]]} />
      <EqSplit x={590} y={455} size={64} parts={[[T`100 - 96`, at(scene, 1)], [T`= 4`, rest, VIO]]} />
      <Ring cx={cx} cy={cy} vals={L7} arrows={Array(6).fill(-200)} ret={-200} fills={[w(1, 'three'), w(1, 'two'), w(1, 'six'), four, L4, L4]}
        ptr={[[0, w(1, 'three')], [1, w(1, 'two')], [2, w(1, 'six')], [3, w(1, 'and')], [0, w(3, 'step', 1)], [3, L5]]} q={[3, w(1, 'and')]} ok={[3, four]}
        steps={[0, 1, 2, 3, 4, 5].map((i) => (i === 3 ? w(3, 'step') : w(3, 'step', 1, i * 2)))} />
      <Label x={cx} y={cy - 67} center start={w(0, 'six')} end={four} size={56} weight={900} color={AMB}><TwoLines a="6 zeros" b="per lap" /></Label>
      <Chip x={cx} y={cy - 48} center start={four} color={OK} size={60}>leaves 4</Chip>
      <Win from={L4} to={w(4, 'ten')}>
        <EqSplit x={100} y={565} size={62} parts={[[W('step 4 leaves 4:', 50), w(3, 'step')], [W('just luck', 50, AMB), w(3, 'just')]]} />
        <EqSplit x={100} y={650} size={62} parts={[[W('step 1 leaves 3,', 50), w(3, 'three')], [W('not 1', 50, RED), w(3, 'not')]]} />
      </Win>
      <Win from={L5}>
        <EqSplit x={100} y={550} size={60} parts={[[T`10{,}000`, w(4, 'ten')], [W('has 4 zeros', 50, VIO), w(4, 'four')]]} />
        <EqSplit x={100} y={645} size={60} parts={[[T`7 \times 1{,}428`, w(5, 'seven')], [T`= 9{,}996`, w(5, 'nine')], [W('4 left over', 50, OK), w(5, 'four', 1)]]} />
      </Win>
      <ChoiceRow x={100} y={748} size={48} start={0} greenAt={four} gap={14} />
      <Confetti x={1040} y={300} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: chop six zeros at a time ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const L4 = at(scene, 3);
  const chop = (b: number) => (b === 15 ? w(3, 'chop') : w(4, 'sixteen') + (14 - b) * 3); // block b = 0…15, the last one goes first
  const n = Array.from({ length: 16 }, (_, b) => b).filter((b) => f >= chop(b)).length;
  const ten = w(4, 'ten');
  return (
    <>
      <Win to={L4}>
        <EqSplit x={110} y={150} size={72} parts={[[T`999{,}999`, w(0, 'nine')], [T`= 7 \times{}`, w(1, 'seven')], [T`142{,}857`, w(1, 'one')]]} />
        <Chip x={1230} y={150} start={w(0, 'multiple')} color={GRN} soft size={52}>multiple of 7</Chip>
        <EqSplit x={110} y={300} size={72} parts={[[T`1{,}000{,}000 = 999{,}999 + 1`, w(1, 'one', 1)]]} />
        <Chip x={1230} y={300} start={w(1, 'leaves')} color={VIO} size={52}>leaves 1</Chip>
        <EqSplit x={110} y={490} size={72} parts={[[T`n \times 1{,}000{,}000`, w(2, 'number')], [T`= n \times 999{,}999`, w(2, 'get'), GRN], [T`+`, w(2, 'get')], [T`n`, w(2, 'plus'), VIO]]} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w(2, 'sevens'), 10) }}>
          <path d="M 732 600 Q 732 620 752 620 L 930 620 Q 950 620 950 638 Q 950 620 970 620 L 1148 620 Q 1168 620 1168 600" fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" />
        </svg>
        <Label x={950} y={642} center start={w(2, 'sevens')} size={52} color={GRN} weight={900}>all sevens</Label>
        <Chip x={1210} y={630} start={w(2, 'itself')} color={VIO} soft size={52}>same leftover as n</Chip>
      </Win>
      <Win from={L4}>
        <Zeros x={150} y={150} mode="head" pitch={38} row={74} size={62} gap={34} from={L4 - 20} dur={1} one={L4 - 20}
          color={(i) => (i < 4 ? VIO : C.ink)} gone={(i) => (i < 4 ? 0 : ease(f, chop(Math.floor((i - 4) / 6)), 14))} />
        {n > 0 && <Label x={1290} y={170} start={chop(15)} size={64} weight={900} color={AMB}>{n} {n === 1 ? 'chop' : 'chops'}</Label>}
        <Label x={1290} y={260} start={w(3, 'zeros')} end={w(4, 'ninety-six')} size={52} weight={800} color={C.muted}>6 zeros each</Label>
        <Label x={1290} y={260} start={w(4, 'ninety-six')} size={52} weight={900} color={AMB}>96 zeros gone</Label>
        <Label x={1290} y={360} start={w(3, 'leftover')} size={52} weight={900} color={VIO}>same leftover!</Label>
        <EqSplit x={150} y={330} size={96} parts={[[T`10{,}000`, ten]]} />
        <Chip x={560} y={344} start={w(4, 'leaves')} color={OK} size={64}>leaves 4</Chip>
        <Card x={110} y={560} w={1700} h={210} start={at(scene, 5)} color={VIO} />
        <Label x={160} y={582} start={at(scene, 5)} size={54} color={VIO} weight={900}>When to use it</Label>
        <Label x={160} y={672} start={w(5, 'know')} size={54} weight={800}>You know a power that leaves 1.</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
/** The lap in a row: bead `bad` ringed red, bead 4 ringed green (from its own frame). */
const Beads: React.FC<{ x: number; y: number; start: number; bad?: [number, number]; good?: number; d?: number; pitch?: number }> = ({ x, y, start, bad, good = INF, d = 80, pitch = 112 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const ring = (i: number, s: number, col: string) => (f < s ? null : <div key={col} style={{ position: 'absolute', left: x + i * pitch - 11, top: y - 11, width: d + 22, height: d + 22, boxSizing: 'border-box', borderRadius: '50%', border: `8px solid ${col}`, transform: `scale(${Math.max(0.9, Math.min(1.1, pop(f, s)))})` }} />);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      {L7.map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y, width: d, height: d, borderRadius: '50%', background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{v}</div>
      ))}
      {bad && ring(bad[0], bad[1], RED)}
      {ring(3, good, OK)}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const trap = (k: number, x: number, y: number, letter: string, val: number, said: string, txt: React.ReactNode, bad: [number, number], good?: number) => (
    <Win key={k} from={at(scene, k)} dim={1 - 0.55 * ease(f, at(scene, k + 1) - 4, 12)}>
      <Card x={x} y={y} w={890} h={260} start={at(scene, k)} />
      <Chip x={x + 36} y={y + 26} start={w(k, said)} color={RED} size={52}>{letter}<span>{val}</span></Chip>
      {txt}
      <Beads x={x + 125} y={y + 146} start={at(scene, k) + 6} bad={bad} good={good} />
    </Win>
  );
  const cap = (x: number, y: number, s: number, t: string, end = INF, color: string = C.ink) => <Label x={x + 250} y={y + 32} start={s} end={end} size={50} weight={900} color={color}>{t}</Label>;
  const [xa, xb, ya, yb] = [60, 970, 128, 408];
  return (
    <>
      {trap(0, xa, ya, 'C', 3, 'three', cap(xa, ya, w(0, 'first'), 'only step 1'), [0, w(0, 'first')])}
      {trap(1, xb, ya, 'B', 2, 'two', <>{cap(xb, ya, w(1, 'stopped'), 'stopped at step 2', w(1, 'but'))}{cap(xb, ya, w(1, 'four'), '4 zeros are left over', INF, OK)}</>, [1, w(1, 'step')], w(1, 'four'))}
      {trap(2, xa, yb, 'E', 6, 'six', cap(xa, yb, w(2, 'stopped'), 'stopped at step 3'), [2, w(2, 'step', 1)])}
      {trap(3, xb, yb, 'A', 1, 'one', <>{cap(xb, yb, w(3, 'six'), '100 is all full laps?', w(3, 'but'))}{cap(xb, yb, w(3, 'but'), '4 steps are left over', INF, OK)}</>, [5, w(3, 'evenly')], w(3, 'four'))}
      <Card x={60} y={692} w={1800} h={130} start={at(scene, 4)} color={GRN} />
      <EqSplit x={960} y={718} center size={68} parts={[[W('steps left over', 54, VIO), w(4, 'steps')], [W('→ count them along the lap', 54, C.ink), w(4, 'count')]]} />
    </>
  );
};

// ---------- variant ----------
const VEXPR = T`10^{50}`;
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const f = useCurrentFrame();
  const seg = (s: number, children: React.ReactNode, key: string) => (
    <span key={key} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, whiteSpace: 'nowrap', marginRight: 20 }}>{children}</span>
  );
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={60}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 210, top: 330, width: 1500, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '30px 50px', fontSize: 68, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, w(1, "what's"), 8) }}>
        {seg(w(1, "what's"), 'What is the remainder when', 'a')}
        {seg(w(1, 'ten'), <Tex tex={VEXPR} size={80} />, 'b')}
        {seg(w(1, 'is'), 'is', 'c')}
        {seg(w(1, 'divided'), 'divided by', 'd')}
        {seg(w(1, 'thirteen'), <><Tex tex="13" size={76} />?</>, 'e')}
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 330, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: 60, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      What is the remainder when <span style={{ whiteSpace: 'nowrap' }}><Tex tex={VEXPR} size={70} /></span> is divided by <Tex tex="13" size={66} />?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const nine = w(4, 'nine');
  const end = lineEnd(scene, 4);
  const fills = [w(0, 'ten', 2), w(1, 'nine', 1), w(1, 'twelve', 1), w(2, 'three'), w(2, 'four'), w(2, 'one', 1)];
  const lv = (k: number): Part => [W(`leaves ${L13[k]}`, 52, GRN), fills[k]];
  const cx = 1400;
  const cy = 470;
  return (
    <>
      <EqSplit x={110} y={130} size={62} parts={[[T`10 <`, w(0, 'ten')], [T`13`, w(0, 'thirteen', 1)], lv(0)]} />
      <EqSplit x={110} y={210} size={62} parts={[[T`100`, w(1, 'one')], [T`= 91 +{}`, w(1, 'ninety-one')], [T`9`, w(1, 'nine')], lv(1)]} />
      <EqSplit x={110} y={290} size={62} parts={[[T`90`, w(1, 'ninety')], [T`= 78 +{}`, w(1, 'seventy-eight')], [T`12`, w(1, 'twelve')], lv(2)]} />
      <EqSplit x={110} y={370} size={62} parts={[[T`120`, w(2, 'twenty')], lv(3)]} />
      <EqSplit x={110} y={450} size={62} parts={[[T`30`, w(2, 'thirty')], lv(4)]} />
      <EqSplit x={110} y={530} size={62} parts={[[T`40`, w(2, 'forty')], lv(5)]} />
      <EqSplit x={110} y={640} size={66} parts={[[T`50 - 48`, w(3, 'fifty')], [T`= 2`, w(3, 'two'), VIO], [W('zeros left', 50, VIO), w(3, 'zeros', 1)]]} />
      <EqSplit x={110} y={735} size={66} parts={[[W('step 2 leaves', 54), w(3, 'second')], [<QSwap key="q" at={nine} v="9" size={70} />, w(3, 'second')]]} />
      <Ring cx={cx} cy={cy} vals={L13} fills={fills} build={w(0, 'plan')} ret={w(2, 'again')} ok={[1, nine]}
        ptr={[...fills.map((s, i) => [i, s] as [number, number]), [0, w(3, 'the', 1)], [1, nine]]}
        steps={[0, 1, 2, 3, 4, 5].map((i) => w(2, 'six', 0, i * 2))} />
      <Label x={cx} y={cy - 36} center start={w(0, 'thirteen')} end={w(2, 'lap')} size={60} weight={900} color={AMB}>÷ 13</Label>
      <Label x={cx} y={cy - 67} center start={w(2, 'six')} end={w(3, 'eight')} size={56} weight={900} color={AMB}><TwoLines a="6 steps" b="per lap" /></Label>
      <Label x={cx} y={cy - 36} center start={w(3, 'eight')} end={nine} size={56} weight={900} color={AMB}>8 full laps</Label>
      <Chip x={cx} y={cy - 48} center start={nine} color={OK} size={60}>leaves 9</Chip>
      <Confetti x={880} y={560} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const see = w(2, 'see');
  const rep = w(0, 'repeat');
  return (
    <>
      <Win to={L3}>
        <Card x={260} y={140} w={1400} h={150} start={w(0, 'one')} color={GRN} />
        <EqSplit x={960} y={172} center size={80} parts={[[W('one more zero', 64, VIO), w(0, 'one')], [W('→ last remainder × 10', 64), w(0, 'last')]]} />
        <Beads x={960 - 320} y={340} start={w(0, 'soon')} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, rep, 10) }}>
          <path d="M 1240 432 C 1240 520, 680 520, 680 462" fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" />
          <polygon points="680,434 662,466 698,466" fill={AMB} />
        </svg>
        <Label x={960} y={512} center start={rep} size={56} weight={900} color={AMB}>the remainders repeat</Label>
        <Label x={960} y={630} center start={w(1, 'skip')} size={68} weight={900} color={GRN}>Skip the full laps</Label>
        <Label x={960} y={730} center start={w(1, 'use')} size={68} weight={900} color={VIO}>Use only the steps left over</Label>
      </Win>
      <Win from={L3} to={see}>
        <Eq x={960} y={250} center start={w(2, 'divided')} tex={T`10^{100} \div 7`} size={130} />
        <Label x={960} y={480} center start={w(2, 'six')} size={76} weight={900} color={GRN}>6 tiny divisions</Label>
      </Win>
      <SignOff start={see - 6} text="See you at the next giant number!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-divide': Divide,
  'sol1-laps': Laps,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the power, "÷ 7" and a faint ribbon of zeros behind. No beads, no remainder.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['100', <span key="u" style={{ color: RED }}>Zeros!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', fontWeight: 900, fontSize: 76, lineHeight: 1.3, letterSpacing: 14, color: 'rgba(123, 97, 255, 0.17)' }}>
        {[0, 1, 2, 3, 4, 5].map((r) => <div key={r}>{'0'.repeat(10)}</div>)}
      </div>
      <div style={{ position: 'relative' }}>
        <Tex tex={QEXPR} size={190} />
      </div>
      <div style={{ position: 'relative', marginTop: 26, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 56px', fontSize: 120, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)' }}>÷ 7</div>
    </div>
  </ThumbFrame>
);
