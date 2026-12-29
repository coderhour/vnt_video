import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-new-year-1896-to-1904';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const PAPER = '#f6ecd2';
const EDGE = '#c9a35f';
const BROWN = '#7a5526';
const PIN = '#f08a00';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not spoken there. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

/** Pop for something already on screen: `pop` starts at scale 0, which would make it blink out. */
const repop = (f: number, s: number) => Math.max(0.92, Math.min(1.12, pop(f, s)));

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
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

// ---------- sepia calendar page ----------
const Page: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; year?: [string, number]; day?: [string, number, string?] }> = ({
  x, y, w = 520, h = 380, start, end = INF, year, day,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const hd = Math.round(h * 0.24);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: PAPER, border: `6px solid ${EDGE}`, borderRadius: 22, boxShadow: '0 8px 24px rgba(90,60,20,0.18)', overflow: 'hidden', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)` }}>
      <div style={{ height: hd, background: BROWN, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>January 1</div>
      <div style={{ height: (h - hd) * 0.5, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: BROWN, opacity: year ? ease(f, year[1], 8) : 0 }}>{year?.[0]}</div>
      <div style={{ height: (h - hd) * 0.5, boxSizing: 'border-box', paddingBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: day?.[2] ?? INK, opacity: day ? ease(f, day[1], 8) : 0, transform: `scale(${day ? Math.min(1.1, pop(f, day[1])) : 1})` }}>{day?.[0]}</div>
    </div>
  );
};
const Arrow: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y - 40 }} width={w} height={80} viewBox={`0 0 ${w} 80`} opacity={ease(f, start, 10)}>
      <line x1={6} y1={40} x2={w - 22} y2={40} stroke={BROWN} strokeWidth={10} strokeLinecap="round" strokeDasharray={w} strokeDashoffset={w * (1 - ease(f, start, 14))} />
      <polygon points={`${w - 6},40 ${w - 36},18 ${w - 36},62`} fill={BROWN} />
    </svg>
  );
};

// ---------- question card (full text from the start, parts light up when read) ----------
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <span style={{ background: `rgba(123,97,255,${0.2 * ease(f, on, 8)})`, borderRadius: 10, padding: '0 6px', margin: '0 -6px', color: f >= on ? VIO : INK }}>{children}</span>;
};
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; l1?: number; l2?: number; r1?: number; r2?: number }> = ({ x, y, w, sz, l1 = INF, l2 = INF, r1 = INF, r2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: '6px solid #cfd4e2', borderRadius: 30, padding: '22px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 800, lineHeight: 1.3, color: INK, ...fadeUp(f, 0, 10) }}>
      <div><Hl on={l1}>January 1, 1896 was a Wednesday.</Hl></div>
      <div><Hl on={l2}>On what day of the week was January 1, 1904?</Hl></div>
      <div style={{ marginTop: 8 }}>(A year <Hl on={r1}>divisible by 100</Hl> is a leap year only if it is also <Hl on={r2}>divisible by 400</Hl>.)</div>
    </div>
  );
};

const NAMES = ['Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; w?: number; gap?: number; pulses?: number[]; greenAt?: number; struck?: (number | undefined)[] }> = ({ x, y, size, w, gap = 18, pulses = [], greenAt = INF, struck = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {NAMES.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const bad = struck[i] !== undefined && f >= struck[i];
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : bad ? 'rgba(239,67,67,0.12)' : C.card, color: green ? '#fff' : bad ? RED : C.ink, border: `4px solid ${green ? OK : bad ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', textDecoration: bad ? 'line-through' : 'none', transform: `scale(${(1 + 0.1 * p) * (green ? repop(f, greenAt) : 1)})` }}>
            <span style={{ color: green ? '#fff' : bad ? RED : VIO, textDecoration: 'none', display: 'inline-block' }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the year timeline ----------
const X0 = 130;
const STEP = 195;
type Lab = { i: number; t: string; at: number; col?: string; to?: number };
type PinD = { i: number; at: number; kind: 'ok' | 'bad' | 'none' | 'ghost'; to?: number };
type HopD = { i: number; t: string; at: number; col?: string; to?: number };
const TL: React.FC<{ y: number; y0: number; x0?: number; step?: number; n?: number; show?: number[]; labs?: Lab[]; pins?: PinD[]; hops?: HopD[]; bracket?: number; pulse?: [number, number][]; stop?: number; end?: number }> = ({
  y, y0, x0 = X0, step = STEP, n = 9, show = [], labs = [], pins = [], hops = [], bracket, pulse = [], stop, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const tx = (i: number) => x0 + i * step;
  const sh = (i: number) => show[i] ?? 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: tx(0) - 12, top: y - 5, width: (n - 1) * step + 24, height: 10, borderRadius: 5, background: BROWN, opacity: 0.55 * ease(f, sh(0), 10) }} />
      {Array.from({ length: n }, (_, i) => {
        const vis = ease(f, sh(i), 8);
        const pl = pulse.find(([c, s]) => c === i && f >= s && f < s + 26);
        const pv = pl ? Math.sin((Math.PI * (f - pl[1])) / 26) : 0;
        return (
          <div key={i} style={{ opacity: vis }}>
            <div style={{ position: 'absolute', left: tx(i) - 17, top: y - 17, width: 34, height: 34, borderRadius: '50%', background: BROWN, border: '5px solid #fff', boxSizing: 'border-box', transform: `scale(${1 + 0.7 * pv})`, boxShadow: pv > 0.05 ? `0 0 ${24 * pv}px ${OK}` : 'none' }} />
            <div style={{ position: 'absolute', left: tx(i) - 80, top: y + 28, width: 160, textAlign: 'center', fontSize: 48, fontWeight: 800, color: INK, lineHeight: '58px' }}>{y0 + i}</div>
          </div>
        );
      })}
      {labs.map((l, k) => (f >= l.at && (l.to === undefined || f < l.to) ? (
        <div key={k} style={{ position: 'absolute', left: tx(l.i) - 110, top: y - 112, width: 220, textAlign: 'center', fontSize: 56, fontWeight: 900, color: l.col ?? BROWN, lineHeight: '66px', transform: `scale(${Math.min(1.12, pop(f, l.at))})`, opacity: ease(f, l.at, 6) }}>{l.t}</div>
      ) : null))}
      {hops.map((h, k) => (f >= h.at && (h.to === undefined || f < h.to) ? (
        <div key={k} style={{ position: 'absolute', left: tx(h.i) + step / 2 - 60, top: y - 176, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: h.col ?? GRN, lineHeight: '62px', transform: `scale(${Math.min(1.12, pop(f, h.at))})`, opacity: ease(f, h.at, 6) }}>{h.t}</div>
      ) : null))}
      {pins.map((p, k) => {
        if (f < p.at || (p.to !== undefined && f >= p.to)) return null;
        const col = p.kind === 'bad' ? RED : p.kind === 'none' ? RED : PIN;
        const dashed = p.kind === 'none' || p.kind === 'ghost';
        return (
          <div key={k} style={{ position: 'absolute', left: tx(p.i) + step / 2 - 42, top: y - 42, width: 84, height: 84, borderRadius: '50%', boxSizing: 'border-box', background: dashed ? '#fff' : col, color: dashed ? col : '#fff', border: dashed ? `6px dashed ${col}` : `5px solid #fff`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, opacity: (p.kind === 'ghost' ? 0.75 : 1) * ease(f, p.at, 6), transform: `scale(${Math.min(1.12, pop(f, p.at))})`, boxShadow: '0 4px 12px rgba(30,40,80,0.18)' }}>
            {p.kind === 'none' ? '✗' : '29'}
          </div>
        );
      })}
      {stop !== undefined && f >= stop && <div style={{ position: 'absolute', left: tx(n - 1) - 6, top: y - 70, width: 12, height: 92, borderRadius: 6, background: RED, opacity: ease(f, stop, 8) }} />}
      {bracket !== undefined && f >= bracket && (
        <div style={{ opacity: ease(f, bracket, 10) }}>
          <div style={{ position: 'absolute', left: tx(0), top: y + 118, width: tx(n - 1) - tx(0), height: 8, borderRadius: 4, background: VIO }} />
          <div style={{ position: 'absolute', left: tx(0) - 4, top: y + 100, width: 8, height: 44, borderRadius: 4, background: VIO }} />
          <div style={{ position: 'absolute', left: tx(n - 1) - 4, top: y + 100, width: 8, height: 44, borderRadius: 4, background: VIO }} />
          <div style={{ position: 'absolute', left: (tx(0) + tx(n - 1)) / 2 - 150, top: y + 92, width: 300, height: 62, background: C.bg, textAlign: 'center', fontSize: 52, fontWeight: 900, color: VIO, lineHeight: '62px' }}>8 years</div>
        </div>
      )}
    </div>
  );
};
/** Frames at which the ticks fade in, spread between two spoken years. */
const spread = (a: number, b: number, n = 9) => Array.from({ length: n }, (_, i) => Math.round(a + ((b - a) * i) / (n - 1)));

// ---------- the week strip ----------
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const BX = 144;
const Week: React.FC<{ x: number; y: number; steps: [number, number][]; skip?: [number, number, number?]; green?: number; start?: number; end?: number }> = ({ x, y, steps, skip, green = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const cur = steps.filter(([, s]) => f >= s).sort((a, b) => a[1] - b[1]).pop();
  const grn = f >= green;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {DAYS.map((d, i) => {
        const act = cur && cur[0] === i;
        const sk = skip && skip[0] === i && f >= skip[1] && (skip[2] === undefined || f < skip[2]);
        const col = act ? (grn ? OK : VIO) : sk ? RED : '#cfd4e2';
        return (
          <div key={d} style={{ position: 'absolute', left: x + i * BX, top: y, width: 134, height: 84, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: act ? '#fff' : INK,
            background: act ? col : sk ? 'rgba(239,67,67,0.10)' : '#fff', border: `5px ${sk ? 'dashed' : 'solid'} ${col}`, transform: `scale(${act && cur ? repop(f, cur[1]) : 1})`, boxShadow: act ? '0 6px 16px rgba(123,97,255,0.30)' : '0 3px 8px rgba(30,40,80,0.08)' }}>{d}</div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tAn = wf(scene, 0, 'another');
  const tEight = wf(scene, 0, 'eight');
  const tWk = wf(scene, 0, 'weekday');
  return (
    <>
      <Page x={260} y={260} w={540} h={380} start={4} />
      <Page x={1120} y={260} w={540} h={380} start={tAn} day={['?', tWk, RED]} />
      <Arrow x={830} y={450} w={260} start={tEight} />
      <Label x={960} y={330} start={tEight} size={60} color={BROWN} weight={900}>8 years</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((w) => wf(scene, 5, w));
  return (
    <>
      <QCard x={60} y={170} w={1800} sz={56} l1={wf(scene, 1, 'january')} l2={wf(scene, 2, 'january')} r1={wf(scene, 3, 'divisible by')} r2={wf(scene, 4, 'divisible by')} />
      <ChoiceRow x={60} y={620} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'eighteen');
  const b = wf(scene, 0, 'nineteen oh');
  return (
    <>
      <QCard x={60} y={150} w={1800} sz={48} />
      <ChoiceRow x={60} y={420} size={48} />
      <TL y={690} y0={1896} show={spread(a, b)} labs={[{ i: 0, t: 'Wed', at: 0 }, { i: 8, t: '?', at: wf(scene, 1, 'weekday'), col: RED }]} bracket={wf(scene, 0, 'eight years')} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1240} sz={48} />
    <ChoiceRow x={60} y={452} size={48} w={1240} gap={10} />
    <TL y={762} y0={1896} x0={120} step={142} labs={[{ i: 0, t: 'Wed', at: 0 }, { i: 8, t: '?', at: 0, col: RED }]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const wy = 560, wx = 460;
  const cx = (i: number) => wx + i * BX + 65;
  const arc = (a: number, b: number, h: number) => `M ${cx(a)} ${wy - 8} Q ${(cx(a) + cx(b)) / 2} ${wy - 8 - h} ${cx(b)} ${wy - 8}`;
  const tPlus1 = wf(scene, 1, 'one weekday');
  const tPlus2 = wf(scene, 1, 'moves two');
  const w1 = wf(scene, 1, 'normal year'); // the 365 row and the +2 hop stay on into the next line
  const w2 = wf(scene, 2, 'usually');
  const f = useCurrentFrame();
  const x400 = (yr: number) => 400 + (yr - 1600) * 2.8;
  return (
    <>
      <Win from={0} to={w1}>
        <EqSplit x={960} y={330} center size={100} parts={[[T`365 = {}`, wf(scene, 0, 'three hundred')], [T`52 \times 7`, wf(scene, 0, 'fifty two')], [T`{}+ 1`, wf(scene, 0, 'one extra')]]} />
        <Label x={960} y={500} start={wf(scene, 0, 'days')} size={56} color={BROWN}>days in a normal year</Label>
      </Win>
      <Win from={w1} to={w2}>
        <Chip x={560} y={250} center start={wf(scene, 1, 'normal year')} color={GRN} size={56}>normal year</Chip>
        <Chip x={1360} y={250} center start={wf(scene, 1, 'leap year')} color={VIO} size={56}>leap year</Chip>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={arc(2, 3, 90)} fill="none" stroke={GRN} strokeWidth={10} strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - ease(f, tPlus1, 14))} />
          <path d={arc(2, 4, 150)} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - ease(f, tPlus2, 16))} />
        </svg>
        <Label x={cx(2.5)} y={wy - 190} start={tPlus1} size={64} color={GRN} weight={900}>+1</Label>
        <Label x={cx(3)} y={wy - 280} start={tPlus2} size={64} color={VIO} weight={900}>+2</Label>
        <Week x={wx} y={wy} steps={[[2, w1]]} />
      </Win>
      <Win from={w2} to={L[3]}>
        <Label x={520} y={330} start={wf(scene, 2, 'eighteen')} size={120} color={BROWN} weight={900}>1896</Label>
        <Chip x={900} y={340} start={wf(scene, 2, 'divisible by four')} color={GRN} soft size={56}>divisible by 4 ✓</Chip>
        <Chip x={900} y={470} start={wf(scene, 2, 'like')} color={OK} size={56}>leap year</Chip>
      </Win>
      <Win from={L[3]} to={L[4]}>
        <Label x={520} y={330} start={wf(scene, 3, 'nineteen hundred')} size={120} color={BROWN} weight={900}>1900</Label>
        <Chip x={900} y={270} start={wf(scene, 3, 'divisible by four')} color={GRN} soft size={56}>divisible by 4 ✓</Chip>
        <Chip x={900} y={400} start={wf(scene, 3, 'one hundred')} color={RED} soft size={56}>divisible by 100</Chip>
        <Chip x={900} y={530} start={wf(scene, 3, 'special rule')} color={VIO} size={56}>special rule</Chip>
      </Win>
      <Win from={L[4]} to={INF}>
        <Chip x={960} y={200} center start={wf(scene, 4, 'four hundred')} color={VIO} size={56}>multiples of 400</Chip>
        <div style={{ position: 'absolute', left: x400(1600) - 20, top: 456, width: x400(2000) - x400(1600) + 40, height: 10, borderRadius: 5, background: BROWN, opacity: 0.55 * ease(f, wf(scene, 4, 'sixteen hundred'), 10) }} />
        {[[1600, wf(scene, 4, 'sixteen hundred'), OK], [2000, wf(scene, 4, 'two thousand'), OK]].map(([yr, s, col]) => (
          <div key={yr as number}>
            <div style={{ position: 'absolute', left: x400(yr as number) - 26, top: 435, width: 52, height: 52, borderRadius: '50%', background: col as string, border: '5px solid #fff', boxSizing: 'border-box', opacity: ease(f, s as number, 8), transform: `scale(${Math.min(1.15, pop(f, s as number))})` }} />
            <Label x={x400(yr as number)} y={510} start={s as number} size={56} weight={900}>{String(yr)}</Label>
          </div>
        ))}
        <div style={{ position: 'absolute', left: x400(1900) - 26, top: 435, width: 52, height: 52, borderRadius: '50%', background: '#fff', border: `6px dashed ${RED}`, boxSizing: 'border-box', opacity: ease(f, wf(scene, 4, 'nineteen hundred'), 8) }} />
        <Label x={x400(1900)} y={510} start={wf(scene, 4, 'nineteen hundred')} size={56} weight={900} color={RED}>1900</Label>
        <Label x={x400(1900)} y={330} start={wf(scene, 4, 'skips')} size={100} weight={900} color={RED}>✗</Label>
        <Chip x={960} y={680} center start={wf(scene, 5, 'normal year')} color={RED} size={64}>1900: normal year</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: the walk ----------
const Walk: SceneComponent = ({ scene }) => {
  const y = 380;
  const l0 = wf(scene, 0, 'move two');
  const fri = wf(scene, 1, 'friday');
  const sat = wf(scene, 2, 'saturday');
  const sun = wf(scene, 2, 'sunday');
  const mon = wf(scene, 2, 'monday');
  const tue = wf(scene, 3, 'tuesday');
  const wed = wf(scene, 4, 'wednesday');
  const thu = wf(scene, 4, 'thursday');
  const last = wf(scene, 5, 'one last');
  const fr4 = wf(scene, 6, 'friday');
  const end = lineEnd(scene, 6);
  const labs: Lab[] = [
    { i: 0, t: 'Wed', at: 0 }, { i: 1, t: 'Fri', at: fri }, { i: 2, t: 'Sat', at: sat }, { i: 3, t: 'Sun', at: sun }, { i: 4, t: 'Mon', at: mon },
    { i: 5, t: 'Tue', at: tue }, { i: 6, t: 'Wed', at: wed }, { i: 7, t: 'Thu', at: thu }, { i: 8, t: 'Fri', at: fr4, col: OK },
  ];
  const hops: HopD[] = [
    { i: 0, t: '+2', at: l0, col: VIO }, { i: 1, t: '+1', at: sat }, { i: 2, t: '+1', at: sun }, { i: 3, t: '+1', at: mon },
    { i: 4, t: '+1', at: wf(scene, 3, 'move just one') }, { i: 5, t: '+1', at: wed }, { i: 6, t: '+1', at: thu }, { i: 7, t: '+1', at: last },
  ];
  return (
    <>
      <TL y={y} y0={1896} show={[]} labs={labs} hops={hops} pulse={[[8, wf(scene, 5, 'four')]]} />
      <Label x={tx8()} y={y - 112} start={0} end={fr4} size={56} color={RED} weight={900}>?</Label>
      <Week x={wx0()} y={560} steps={[[2, 0], [4, fri], [5, sat], [6, sun], [0, mon], [1, tue], [2, wed], [3, thu], [4, fr4]]} skip={[3, wf(scene, 0, 'thursday'), fri]} green={fr4} />
      <Chip x={1580} y={530} center start={fr4} color={OK} size={84}>Friday</Chip>
      <Confetti x={1580} y={600} start={fr4} seed={3} />
      <ChoiceRow x={60} y={700} size={48} greenAt={wf(scene, 7, 'choice c', 1)} />
      <Chime start={end} />
    </>
  );
};
const tx8 = () => X0 + 8 * STEP;
const wx0 = () => 300;

// ---------- solution 2: count all the moves ----------
const Sol2: SceneComponent = ({ scene }) => {
  const y = 320;
  const t8 = wf(scene, 1, 'eight moves');
  const hops: HopD[] = Array.from({ length: 8 }, (_, i) => ({ i, t: '+1', at: t8 + i * 5 }));
  const tFri = wf(scene, 5, 'friday');
  const wd = wf(scene, 5, 'wednesday');
  return (
    <>
      <TL y={y} y0={1896} hops={hops} bracket={0}
        pins={[
          { i: 0, at: wf(scene, 2, 'february twenty'), kind: 'ok' },
          { i: 4, at: wf(scene, 2, 'nineteen hundred'), kind: 'none' },
          { i: 8, at: wf(scene, 3, 'nineteen oh'), kind: 'ghost' },
        ]} stop={wf(scene, 3, 'stop before')} />
      <EqSplit x={100} y={510} size={84} parts={[[T`8 + 1 = {}`, wf(scene, 4, 'eight plus')], [T`9`, wf(scene, 4, 'is nine', 1)]]} />
      <EqSplit x={100} y={620} size={84} parts={[[T`9 = {}`, wf(scene, 4, 'take out')], [T`7`, wf(scene, 4, 'one full')], [T`{}+ 2`, wf(scene, 4, 'two are')]]} />
      <Chip x={1000} y={570} start={wf(scene, 5, 'pick this')} color={VIO} size={52}>Many years? Count moves.</Chip>
      <Week x={wx0() + 60} y={738} steps={[[2, wd], [3, Math.round((wd + tFri) / 2)], [4, tFri]]} start={wd - 8} green={tFri} />
      <Chime start={tFri + 16} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 1, 'saturday'); // each trap's picture stays until the next one is named
  const t2 = wf(scene, 2, 'sunday');
  const t3 = wf(scene, 3, 'needs');
  const t4 = wf(scene, 4, 'is it really');
  const nx = (k: number) => 200 + k * 93.3;
  return (
    <>
      <Win from={0} to={t3}>
        <TL y={300} y0={1896} bracket={0}
          pins={[
            { i: 0, at: wf(scene, 0, 'leap day'), to: t1, kind: 'none' },
            { i: 0, at: t1, to: t3, kind: 'ok' },
            { i: 4, at: wf(scene, 1, 'nineteen hundred'), to: t3, kind: 'bad' },
            { i: 8, at: wf(scene, 2, 'nineteen oh'), to: t3, kind: 'bad' },
          ]} />
        <Label x={960} y={540} start={wf(scene, 0, 'eighteen')} end={t1} size={56} color={RED}>1896 leap day left out</Label>
        <Label x={960} y={540} start={wf(scene, 1, 'nineteen hundred')} end={t2} size={56} color={RED}>1900 counted as a leap year</Label>
        <Label x={960} y={540} start={wf(scene, 2, 'nineteen oh')} end={t3} size={56} color={RED}>1900 and 1904 both counted</Label>
      </Win>
      <Win from={t3} to={t4}>
        <div style={{ position: 'absolute', left: nx(0) - 10, top: 396, width: nx(15) - nx(0) + 20, height: 8, borderRadius: 4, background: BROWN, opacity: 0.55 }} />
        {Array.from({ length: 16 }, (_, k) => <div key={k} style={{ position: 'absolute', left: nx(k) - 3, top: 384, width: 6, height: 32, background: BROWN, opacity: 0.55 }} />)}
        {[[7, wf(scene, 3, 'seven'), RED], [14, wf(scene, 3, 'fourteen'), RED], [9, wf(scene, 3, 'nine', 0, 0, 0), OK]].map(([v, s, col]) => (
          <div key={v as number}>
            <div style={{ position: 'absolute', left: nx(v as number) - 24, top: 376, width: 48, height: 48, borderRadius: '50%', background: col as string, border: '5px solid #fff', boxSizing: 'border-box', opacity: ease(f, s as number, 8), transform: `scale(${Math.min(1.15, pop(f, s as number))})` }} />
            <Label x={nx(v as number)} y={440} start={s as number} size={64} weight={900} color={col as string}>{String(v)}</Label>
          </div>
        ))}
        <Label x={960} y={250} start={wf(scene, 3, 'full weeks')} size={56} color={BROWN}>full weeks of 7 moves</Label>
        <Label x={nx(9)} y={540} start={wf(scene, 3, 'we made')} size={56} color={OK}>our 9 moves</Label>
      </Win>
      <Win from={t4} to={INF}>
        <div style={{ position: 'absolute', left: 120, top: 280, display: 'flex', alignItems: 'center', gap: 22, fontSize: 64, fontWeight: 900, color: INK, whiteSpace: 'nowrap', opacity: ease(f, wf(scene, 4, 'is it really'), 8) }}>
          <span style={{ color: OK, fontSize: 80 }}>✓</span> Is it really a leap year?
        </div>
        <div style={{ position: 'absolute', left: 120, top: 440, display: 'flex', alignItems: 'center', gap: 22, fontSize: 64, fontWeight: 900, color: INK, whiteSpace: 'nowrap', opacity: ease(f, wf(scene, 4, 'do we cross'), 8) }}>
          <span style={{ color: OK, fontSize: 80 }}>✓</span> Do we cross its February 29?
        </div>
      </Win>
      <ChoiceRow x={60} y={730} size={48} struck={[wf(scene, 3, 'wednesday'), wf(scene, 0, 'thursday'), undefined, wf(scene, 1, 'saturday'), wf(scene, 2, 'sunday')]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Page x={300} y={300} w={540} h={400} start={wf(scene, 0, 'january')} year={['1996', wf(scene, 0, 'nineteen ninety')]} day={['Monday', wf(scene, 0, 'monday'), BROWN]} />
    <Arrow x={870} y={500} w={180} start={at(scene, 1)} />
    <Page x={1080} y={300} w={540} h={400} start={at(scene, 1)} year={['2004', wf(scene, 1, 'two thousand')]} day={['?', wf(scene, 1, 'what day'), RED]} />
    <Label x={960} y={740} start={wf(scene, 1, 'what day')} size={60} color={VIO} weight={900}>Which day of the week?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Page x={80} y={300} w={520} h={400} start={0} year={['1996', 0]} day={['Monday', 0, BROWN]} />
    <Arrow x={620} y={500} w={140} start={0} />
    <Page x={780} y={300} w={520} h={400} start={0} year={['2004', 0]} day={['?', 0, RED]} />
    <Label x={690} y={740} start={0} size={60} color={VIO} weight={900}>Which day of the week?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const y = 314;
  const t8 = wf(scene, 0, 'eight moves');
  const hops: HopD[] = Array.from({ length: 8 }, (_, i) => ({ i, t: '+1', at: t8 + i * 5 }));
  const th = wf(scene, 4, 'thursday');
  const end = lineEnd(scene, 4);
  const d3 = wf(scene, 3, 'days');
  return (
    <>
      <TL y={y} y0={1996} hops={hops} labs={[{ i: 0, t: 'Mon', at: 0 }, { i: 8, t: '?', at: 0, to: th, col: RED }, { i: 8, t: 'Thu', at: th, col: OK }]}
        pins={[{ i: 0, at: wf(scene, 0, 'leap year'), kind: 'ok' }, { i: 4, at: wf(scene, 1, 'leap year'), kind: 'ok' }]} />
      <EqSplit x={960} y={450} center size={80} parts={[[T`2000 = 5 \times 400`, wf(scene, 1, 'four hundred')]]} />
      <EqSplit x={960} y={550} center size={84} parts={[[T`10 = {}`, wf(scene, 2, 'ten')], [T`7`, wf(scene, 2, 'one full')], [T`{}+ 3`, wf(scene, 2, 'three')]]} />
      <Week x={wx0() + 60} y={700} steps={[[0, at(scene, 3)], [1, d3 + 4], [2, d3 + 16], [3, th]]} start={at(scene, 3) - 8} green={th} />
      <Chip x={1640} y={700} center start={th} color={OK} size={72}>Thursday</Chip>
      <Chime start={end} />
      <Confetti x={1640} y={740} start={th} seed={5} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={960} y={250} center size={92} parts={[[<span key="a">each year</span>, wf(scene, 0, 'each year')], [T`+1`, wf(scene, 0, 'one ahead')]]} />
        <EqSplit x={960} y={400} center size={92} parts={[[<span key="b">each leap day crossed</span>, wf(scene, 0, 'for each')], [T`+1`, wf(scene, 0, 'plus one')]]} lastColor={VIO} />
        <Chip x={560} y={600} center start={wf(scene, 1, 'two zeros')} color={RED} soft size={56}>1900: normal</Chip>
        <Chip x={1360} y={600} center start={wf(scene, 1, 'four hundred')} color={OK} soft size={56}>2000: leap</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy New Year!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-walk': Walk,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 1896 page with its weekday, an arrow to the 1904 page with a "?". No pins, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Eight', 'Years', <span key="u" style={{ color: RED }}>Later?</span>]}>
    <div style={{ position: 'relative', width: 560, height: 600 }}>
      <Page x={30} y={0} w={500} h={260} start={-99} year={['1896', -99]} day={['Wednesday', -99, BROWN]} />
      <svg style={{ position: 'absolute', left: 230, top: 262 }} width={100} height={80} viewBox="0 0 100 80">
        <line x1={50} y1={4} x2={50} y2={50} stroke={BROWN} strokeWidth={12} strokeLinecap="round" />
        <polygon points="50,78 22,46 78,46" fill={BROWN} />
      </svg>
      <Page x={30} y={340} w={500} h={260} start={-99} year={['1904', -99]} day={['?', -99, RED]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
