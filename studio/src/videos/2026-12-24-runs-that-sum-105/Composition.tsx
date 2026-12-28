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

export const SLUG = '2026-12-24-runs-that-sum-105';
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
const TEAL = '#14b8a6';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const VS = (t: React.ReactNode) => <span style={{ color: VIO }}>{t}</span>; // odd
const GS = (t: React.ReactNode) => <span style={{ color: GRN }}>{t}</span>; // even

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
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
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={`{}${t}{}`} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- run bars (rows of number tiles) ----------
const runW = (n: number, ts = 84, gap = 6) => n * ts + (n - 1) * gap + 16;
/** A run: a rounded bar of number tiles. `starts[i]` = frame tile i pops in (bar shows from starts[0]). */
const Run: React.FC<{ x: number; y: number; tiles: (string | number)[]; color: string; starts: number[]; ts?: number; gap?: number; end?: number; faded?: boolean; blank?: boolean; slideFrom?: number }> = ({
  x, y, tiles, color, starts, ts = 84, gap = 6, end = INF, faded = false, blank = false, slideFrom = 0,
}) => {
  const f = useCurrentFrame();
  if (f < starts[0] || f >= end) return null;
  const sl = slideFrom ? (1 - ease(f, starts[0], 16)) * slideFrom : 0;
  return (
    <div style={{ position: 'absolute', left: x + sl, top: y, width: runW(tiles.length, ts, gap), height: ts + 16, boxSizing: 'border-box', padding: 8, borderRadius: 22, background: `${color}26`, border: `4px solid ${color}`, display: 'flex', gap, opacity: ease(f, starts[0], 8) * (1 - ease(f, end - 7, 7)) * (faded ? 0.4 : 1) }}>
      {tiles.map((t, i) => (
        <div key={i} style={{ width: ts, height: ts, boxSizing: 'border-box', flex: 'none', borderRadius: 14, background: '#fff', border: `3px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink, transform: `scale(${Math.min(1, pop(f, starts[i]))})`, opacity: f < starts[i] ? 0 : 1 }}>
          {blank ? '' : t}
        </div>
      ))}
    </div>
  );
};
const seq = (n: number, start: number, step: number) => Array.from({ length: n }, (_, i) => start + i * step);

// ---------- rows of cups, each one longer than the row above; the window crops them, so nothing can be counted ----------
const CUPC = [TEAL, VIO, AMB, GRN, '#3b82f6'];
const Cups: React.FC<{ x: number; y: number; w: number; h: number; cup?: number }> = ({ x, y, w, h, cup = 150 }) => {
  const rh = cup * 1.16;
  const n = Math.ceil(w / cup) + 3;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', overflow: 'hidden', borderRadius: 30, background: '#fff', border: '4px solid #d5daea' }}>
      {[0, 1, 2, 3, 4].map((r) =>
        Array.from({ length: n }, (_, i) => (
          <svg key={`${r}-${i}`} width={cup} height={rh} viewBox="0 0 100 116" style={{ position: 'absolute', left: (5 - r) * (cup / 2) - cup * 0.3 + i * cup, top: (h - 3 * rh) / 2 + (r - 1) * rh }}>
            <path d="M22 6 H78 L92 108 Q50 118 8 108 Z" fill={CUPC[r]} />
            <path d="M20 6 H80" stroke="#ffffff" strokeWidth={7} strokeLinecap="round" opacity={0.55} />
            <path d="M12 88 Q50 98 88 88" stroke="#ffffff" strokeWidth={6} fill="none" opacity={0.7} />
          </svg>
        )),
      )}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; total?: number; m1?: number; m2?: number; mt?: number }> = ({ x = 60, y = 150, w, sz, start = 0, total = 105, m1 = INF, m2 = INF, mt = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      In how many ways can {mk(mt, <b>{total}</b>)} be written as a sum of {mk(m1, 'two or more')} consecutive {mk(m2, 'positive')} whole numbers?
    </div>
  );
};
const CHOICES = ['3', '5', '6', '7', '8'];
const CW = 220, CG = 20;
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; strikes?: Record<number, number> }> = ({
  x, y, size = 48, pulses = [], greenAt = INF, start = 0, strikes = {},
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: CG, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const st = strikes[i] ?? INF;
        const red = f >= st;
        return (
          <div key={i} style={{ position: 'relative', width: CW, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 0', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
            {red && <div style={{ position: 'absolute', left: 50, top: 36, width: 112 * ease(f, st, 12), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-8deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the runs of 105, by length ----------
const LENS = Array.from({ length: 13 }, (_, i) => i + 2);
const left = (k: number) => 105 - (k * (k + 1)) / 2;
const RUN105 = LENS.filter((k) => left(k) % k === 0).map((k) => ({ k, a: 1 + left(k) / k, b: k + left(k) / k }));
type LS = 'plain' | 'on' | 'off' | 'miss';
/** Lengths 2…14 as tiles: green = makes a run, grey = no run, red dashes = the run a trap misses. */
const LenRow: React.FC<{ y: number; state: (k: number) => LS; start?: number }> = ({ y, state, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      {LENS.map((k, i) => {
        const s = state(k);
        return (
          <div key={k} style={{ position: 'absolute', left: 60 + i * 138, top: y, width: 124, height: 100, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, background: s === 'on' ? OK : s === 'off' ? '#e6e8ef' : '#fff', color: s === 'on' ? '#fff' : s === 'off' ? MET : s === 'miss' ? RED : C.ink, border: s === 'miss' ? `6px dashed ${RED}` : `4px solid ${s === 'on' ? OK : '#cfd4e2'}`, opacity: ease(f, start + i * 2, 8) }}>{k}</div>
        );
      })}
    </>
  );
};

/** Odd-divisor tiles (violet). From `greyAt` the tile 1 greys: its split 1 × (2 × total) is the total alone. */
const DivTiles: React.FC<{ ds: number[]; y: number; x?: number; starts: number[]; labels?: Record<number, string>; greyAt?: number; w?: number; h?: number; pitch?: number }> = ({ ds, y, x = 60, starts, labels = {}, greyAt = INF, w = 206, h = 116, pitch = 222 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {ds.map((d, i) => {
        if (f < starts[i]) return null;
        const g = d === 1 && f >= greyAt;
        return (
          <div key={d} style={{ position: 'absolute', left: x + i * pitch, top: y, width: w, textAlign: 'center', opacity: ease(f, starts[i], 8) }}>
            <div style={{ height: h, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, background: g ? '#e6e8ef' : VIO, color: g ? MET : '#fff', border: g ? `5px dashed ${RED}` : `5px solid ${VIO}`, transform: `scale(${Math.min(1.05, pop(f, starts[i]))})` }}>{d}</div>
            {labels[d] && <div style={{ fontSize: 48, fontWeight: 800, color: MET, whiteSpace: 'nowrap', lineHeight: 1.3 }}>{labels[d]}</div>}
          </div>
        );
      })}
    </>
  );
};
const D105 = [1, 3, 5, 7, 15, 21, 35, 105];
const D63 = [1, 3, 7, 9, 21, 63];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 0, 'different');
  return (
    <>
      <Cups x={60} y={150} w={1200} h={660} cup={175} />
      <div style={{ position: 'absolute', left: 1570, top: 250, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 100, fontWeight: 900, opacity: ease(f, 0, 8) }}>105 cups</div>
      <div style={{ position: 'absolute', left: 1570, top: 400, transform: `translateX(-50%) scale(${pop(f, q)})`, fontSize: 260, lineHeight: 1.1, fontWeight: 900, color: VIO, opacity: ease(f, q, 6) }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['three', 'five', 'six', 'seven', 'eight'].map((c) => wf(scene, 3, c));
  return (
    <>
      <QCard w={1800} sz={56} start={4} m1={wf(scene, 2, 'two or more')} m2={wf(scene, 2, 'positive')} />
      <ChoiceRow x={60} y={390} start={10} pulses={pulses} />
      <Cups x={300} y={520} w={1300} h={310} cup={105} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [wf(scene, 0, 'four'), wf(scene, 0, 'five'), wf(scene, 0, 'six')];
  const fifteen = wf(scene, 0, 'fifteen');
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={60} y={336} />
      <Cups x={60} y={470} w={350} h={350} cup={96} />
      <Label x={470} y={452} center={false} size={52} color={VIO} start={wf(scene, 0, 'run')}>run</Label>
      <Run x={470} y={525} tiles={[4, 5, 6]} color={VIO} starts={t} />
      <div style={{ position: 'absolute', left: 790, top: 525, fontSize: 72, fontWeight: 900, opacity: ease(f, fifteen, 10), whiteSpace: 'nowrap' }}>= 15</div>
      <Chip x={470} y={700} start={wf(scene, 1, 'two or more')} color={VIO} soft>2 or more numbers</Chip>
      <Chip x={1010} y={700} start={wf(scene, 1, 'all positive')} color={GRN} soft>all positive</Chip>
      <Chip x={1390} y={700} start={wf(scene, 1, 'one hundred')} color={VIO}>every run = 105</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={420} />
    <Cups x={300} y={550} w={760} h={280} cup={96} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: twice the total ----------
const RX0 = 790, RW = 1090;
const Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const GAPT = 46, TS = 84, X0 = 200; // tile centres at 250, 380, 510
  const cx = (i: number) => X0 + 8 + 42 + i * (TS + GAPT);
  const l1 = (p: string, sk = 0, nth = 0) => wf(scene, 0, p, sk, 0, nth);
  const four = l1('four'), five = l1('five'), six = l1('six'), back = l1('backwards');
  const ten = wf(scene, 1, 'ten');
  const L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <Run x={X0} y={250} tiles={[4, 5, 6]} color={VIO} starts={[four, five, six + 6]} gap={GAPT} />
      <Run x={X0} y={370} tiles={[6, 5, 4]} color={VIO} starts={[back, back + 5, back + 10]} gap={GAPT} slideFrom={300} />
      {/* L2: columns, chips, total */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: cx(i) - 56, top: 238, width: 112, height: 256, boxSizing: 'border-box', borderRadius: 28, border: `5px solid ${AMB}`, opacity: ease(f, ten + i * 8, 8) * (1 - ease(f, L3 + 400, 10)) }} />
      ))}
      <Label x={cx(0)} y={178} start={w(1, 'first')} size={48} color={GRN}>first</Label>
      <Label x={cx(2)} y={178} start={w(1, 'last')} size={48} color={GRN}>last</Label>
      {[0, 1, 2].map((i) => (
        <Chip key={i} x={cx(i)} y={505} center start={ten + i * 8} color={AMB} size={52}>10</Chip>
      ))}
      <EqSplit x={60} y={615} parts={[[T`3 \times 10 =`, w(1, 'three columns')], [T`30`, w(1, 'thirty')]]} />
      <EqSplit x={60} y={705} parts={[[T`30 = 2 \times {}`, w(1, 'twice')], [T`15`, w(1, 'fifteen', 0, 4)]]} />
      {/* rule card */}
      <Card x={RX0} y={150} w={RW} h={690} start={L3 - 4} color={GRN} />
      <EqSplit x={RX0 + 30} y={190} size={56} parts={[[T`\text{count} \times {}`, w(2, 'count')], [T`(\text{first} + \text{last})`, w(2, 'first')], [T`= 2 \times \text{total}`, w(2, 'twice')]]} gap={10} />
      <EqSplit x={RX0 + 30} y={270} size={56} parts={[[T`\text{first} + \text{last}`, w(3, 'first')], [T`= 2 \times \text{first}`, w(3, 'twice')]]} gap={10} />
      <EqSplit x={RX0 + 330} y={345} size={56} parts={[[T`{}+ (\text{count} - 1)`, wf(scene, 3, 'plus', 0, 0, 1)]]} gap={10} />
      <Label x={RX0 + 30} y={440} center={false} size={48} start={w(3, 'odd')}>count {VS(3)} (odd) → first + last = {GS(10)} (even)</Label>
      <Label x={RX0 + 30} y={505} center={false} size={48} start={w(3, 'even')}>count {GS(2)} (even) → first + last = {VS(15)} (odd)</Label>
      <Run x={RX0 + 30} y={570} tiles={[7, 8]} color={TEAL} ts={64} starts={[w(3, 'even', 0, 6), w(3, 'even', 0, 12)]} />
      <EqSplit x={RX0 + 30} y={655} size={56} parts={[[T`\text{first} + \text{last}`, w(4, 'first')], [T`\ge \text{count} + 1`, w(4, 'at')]]} gap={10} />
      <Chip x={RX0 + 30} y={738} start={w(4, 'smaller')} color={GRN} size={48}>count = the SMALLER factor</Chip>
    </>
  );
};

// ---------- solution 1: splits ----------
const SplitCard: React.FC<{ y: number; count: number; ends: number; run: number[]; color: string; start: number; runStarts: number[]; ring: number; grey?: boolean; strikeAt?: number }> = ({
  y, count, ends, run, color, start, runStarts, ring, grey = false, strikeAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const oddIsCount = count % 2 === 1;
  const ringP = ease(f, ring, 8);
  const R = (v: number, odd: boolean) => (
    <span style={{ color: odd ? VIO : GRN, padding: '0 14px', borderRadius: 999, border: `5px solid ${odd ? `rgba(245,159,10,${ringP})` : 'transparent'}` }}>{v}</span>
  );
  return (
    <div style={{ position: 'absolute', left: 520, top: y, width: 1340, height: 92, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `4px solid ${grey ? '#cfd4e2' : color}`, display: 'flex', alignItems: 'center', gap: 16, padding: '0 28px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (grey ? 0.55 : 1), transform: `scale(${Math.min(1, pop(f, start))})`, transformOrigin: '0 50%' }}>
      {R(count, oddIsCount)}
      <span>×</span>
      {R(ends, !oddIsCount)}
      <span style={{ color: MET }}>→</span>
      <Inline>
        <RunInline tiles={run} color={color} starts={runStarts} />
      </Inline>
      {grey && f >= strikeAt && <span style={{ color: RED, fontSize: 48, marginLeft: 20 }}>too short</span>}
      {grey && f >= strikeAt && <div style={{ position: 'absolute', left: 24, top: 40, width: 360 * ease(f, strikeAt, 12), height: 9, borderRadius: 5, background: RED }} />}
    </div>
  );
};
const Inline: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ display: 'flex', alignItems: 'center' }}>{children}</div>;
const RunInline: React.FC<{ tiles: number[]; color: string; starts: number[] }> = ({ tiles, color, starts }) => {
  const f = useCurrentFrame();
  const ts = 62;
  return (
    <div style={{ display: 'flex', gap: 6, padding: 6, borderRadius: 18, background: `${color}26`, border: `3px solid ${color}` }}>
      {tiles.map((t, i) => (
        <div key={i} style={{ width: ts, height: ts, boxSizing: 'border-box', borderRadius: 12, background: '#fff', border: `3px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink, opacity: f < starts[i] ? 0 : 1, transform: `scale(${Math.min(1, pop(f, starts[i]))})` }}>{t}</div>
      ))}
    </div>
  );
};

const Splits: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const s3 = wf(scene, 2, 'too short'), L5 = at(scene, 4);
  const odd4 = w(3, 'odd');
  return (
    <>
      <Label x={60} y={180} center={false} size={180} weight={900} start={w(0, 'thirty')}>30</Label>
      <Chip x={60} y={392} start={0} end={L5} color={VIO} soft>every run of 15</Chip>
      <EqSplit x={520} y={150} parts={[[W('30 ='), w(0, 'thirty')], [VS('odd'), w(0, 'odd')], [W('×'), w(0, 'times')], [GS('even'), w(0, 'even')]]} />
      <SplitCard y={250} count={2} ends={15} run={[7, 8]} color={TEAL} start={w(1, 'two')} runStarts={[w(1, 'seven'), w(1, 'eight')]} ring={odd4 + 8} />
      <SplitCard y={354} count={3} ends={10} run={[4, 5, 6]} color={VIO} start={w(1, 'three')} runStarts={[w(1, 'four'), w(1, 'five'), w(1, 'six')]} ring={odd4 + 16} />
      <SplitCard y={458} count={5} ends={6} run={[1, 2, 3, 4, 5]} color={AMB} start={w(1, 'five', 0, 0, 1)} runStarts={seq(5, w(1, 'one'), 4)} ring={odd4 + 24} />
      <SplitCard y={562} count={1} ends={30} run={[15]} color={MET} start={w(2, 'one')} runStarts={[w(2, 'fifteen')]} ring={odd4 + 32} grey strikeAt={s3} />
      <Chip x={60} y={500} start={w(2, 'three runs')} color={GRN} size={48}>15 has 3 runs</Chip>
      {/* L4: collect the odd divisors */}
      <EqSplit x={520} y={676} size={64} parts={[[W('odd divisors of 15:'), w(3, 'divisor')], [vc('1,'), w(3, 'divisor', 0, 8)], [vc('3,'), w(3, 'divisor', 0, 16)], [vc('5,'), w(3, 'divisor', 0, 24)], [vc('15'), w(3, 'fifteen')]]} gap={18} />
      <Chip x={1150} y={148} start={w(3, 'runs equal')} color={VIO} soft size={48}>runs = (odd divisors) − 1</Chip>
      {/* L5 */}
      <EqSplit x={60} y={380} size={64} parts={[[W('= '), L5 + 2], [<span key="two" style={{ opacity: 0.35 }}>2 ×</span>, L5 + 4], [W('15'), L5 + 6]]} />
      <EqSplit x={520} y={756} size={64} parts={[[W('odd divisors of 30:'), w(4, 'odd')], [vc('1,'), w(4, 'divisors', 0, 4)], [vc('3,'), w(4, 'divisors', 0, 10)], [vc('5,'), w(4, 'divisors', 0, 16)], [vc('15'), w(4, 'fifteen')], [<span key="ok" style={{ color: OK }}>= same ✓</span>, w(4, 'fifteen', 0, 12)]]} gap={18} />
      <Label x={60} y={620} center={false} w={420} size={48} color={RED} start={w(4, 'twos')}>twos never add a run</Label>
    </>
  );
};

// ---------- solution 1: a split always builds a run ----------
const Build: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const four = w(1, 'four');
  return (
    <>
      <Label x={60} y={440} center={false} w={600} size={56} start={0}>does every split build a run?</Label>
      <EqSplit x={90} y={165} size={130} gap={34} parts={[[VS(3), w(0, 'three')], [W('×'), w(0, 'times')], [GS(10), w(0, 'ten')]]} />
      <Label x={125} y={320} size={48} color={VIO} start={w(0, 'three')}>count</Label>
      <Label x={385} y={320} size={48} color={GRN} start={w(0, 'ten')}>first + last</Label>
      <EqSplit x={720} y={175} size={72} parts={[[T`2 \times \text{first} =`, w(0, 'ten', 0, 1)], [T`10`, w(0, 'ten', 0, 1)], [T`{}- 3`, w(0, 'minus')], [T`{}+ 1`, w(0, 'plus')], [T`= 8`, w(0, 'eight')]]} />
      <EqSplit x={720} y={300} size={72} parts={[[T`\text{first} =`, w(1, 'half')], [T`8 \div 2`, w(1, 'half')], [T`= 4`, four]]} />
      <Run x={720} y={430} tiles={[4, 5, 6]} color={VIO} starts={[four, w(1, 'first', 0), w(1, 'first', 10)]} ts={110} />
      <Label x={1110} y={462} center={false} size={56} weight={900} start={w(1, 'first', 16)}>= 15 ✓</Label>
      <Card x={60} y={610} w={1800} h={210} start={w(1, 'odd')} color={GRN} />
      <Label x={100} y={630} center={false} size={52} start={w(1, 'odd')}>one {VS('odd')} side, one {GS('even')} side: their difference is {VS('odd')}</Label>
      <Label x={100} y={720} center={false} size={52} start={w(1, 'always')}>add 1 and it is {GS('even')}, so half of it is a whole number ✓</Label>
    </>
  );
};

// ---------- solution 1: count for 105 ----------
const Count: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const ds = ['one', 'three', 'five', 'seven', 'fifteen', 'twenty-one', 'thirty-five', 'one hundred five'].map((p) => w(1, p));
  const alone = w(3, 'one hundred five');
  const seven = w(4, 'seven'), end = lineEnd(scene, 4);
  return (
    <>
      <Confetti x={1540} y={600} start={end} seed={5} />
      <EqSplit x={60} y={160} size={84} parts={[[T`105 =`, w(0, 'one hundred')], [T`3`, w(0, 'three')], [T`{}\times 5`, w(0, 'times')], [T`{}\times 7`, w(0, 'times', 0, 1)]]} />
      <Chip x={1130} y={165} start={0} color={VIO} soft>runs = (odd divisors) − 1</Chip>
      <DivTiles ds={D105} y={295} starts={ds} labels={{ 15: '3 × 5', 21: '3 × 7', 35: '5 × 7', 105: '3 × 5 × 7' }} greyAt={alone} />
      <Chip x={60} y={510} start={w(2, 'eight')} color={VIO}>8 odd divisors</Chip>
      <Label x={520} y={520} center={false} size={52} start={w(2, 'no twos')}>no 2s inside 105, so all are odd</Label>
      <EqSplit x={60} y={620} size={72} parts={[[T`8`, w(3, 'take')], [T`{}- 1`, w(3, 'one')], [<span key="r" style={{ color: OK, fontSize: 72, fontWeight: 900 }}>= 7 ways</span>, seven]]} />
      <EqSplit x={740} y={625} size={64} parts={[[T`${vc(1)} \times 210`, alone], [W('→ just 105, standing alone'), w(3, 'standing')]]} />
      <ChoiceRow x={60} y={740} start={at(scene, 3)} greenAt={w(4, 'd')} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: share the leftovers ----------
const UB = 58, CWD = 130, BASE = 768;
const Stacks: React.FC<{ n: number; x: number; starts: number[]; barAt?: number; tops?: number[] }> = ({ n, x, starts, barAt = INF, tops = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, c) => {
        const X = x + c * (CWD + 30), h = (c + 1) * UB;
        const p = ease(f, barAt + c * 6, 16);
        return (
          <div key={c} style={{ opacity: ease(f, starts[c], 8) }}>
            {Array.from({ length: c + 1 }, (_, r) => (
              <div key={r} style={{ position: 'absolute', left: X, top: BASE - (r + 1) * UB, width: CWD, height: UB - 4, borderRadius: 10, background: VIO }} />
            ))}
            <div style={{ position: 'absolute', left: X, top: BASE + 2, width: CWD, textAlign: 'center', fontSize: 48, fontWeight: 900, color: VIO }}>{c + 1}</div>
            <div style={{ position: 'absolute', left: X, top: BASE - h - 194 - (1 - p) * 120, width: CWD, height: 190, borderRadius: 14, background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: p }}>+33</div>
            {tops[c] !== undefined && <div style={{ position: 'absolute', left: X, top: BASE - h - 270, width: CWD, textAlign: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, tops[c], 8) }}>{34 + c}</div>}
          </div>
        );
      })}
    </>
  );
};
const Share: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const L4 = at(scene, 3);
  const s = [w(0, 'one'), w(0, 'two'), w(0, 'three', 0, 1)];
  const t = [w(2, 'thirty-four'), w(2, 'thirty-five'), w(2, 'thirty-six')];
  return (
    <>
      <Win from={0} to={L4}>
        <Chip x={60} y={160} start={w(0, 'test')} end={w(0, 'run of three')} color={VIO} soft size={52}>test each length</Chip>
        <Chip x={60} y={160} start={w(0, 'run of three')} color={VIO} size={52}>length 3</Chip>
        <Stacks n={3} x={130} starts={s} barAt={w(1, 'thirty-three')} tops={t} />
        <EqSplit x={820} y={170} size={72} parts={[[T`1`, s[0]], [T`{}+ 2`, s[1]], [T`{}+ 3`, s[2]], [T`= 6`, w(0, 'six')]]} />
        <EqSplit x={820} y={290} size={72} parts={[[T`105`, w(1, 'one hundred')], [T`{}- 6`, w(1, 'minus')], [T`= 99`, w(1, 'ninety-nine')]]} />
        <Label x={1370} y={308} center={false} size={48} color={GRN} start={w(1, 'leaves')}>left over</Label>
        <EqSplit x={820} y={410} size={72} parts={[[T`99 \div 3`, w(1, 'share')], [T`= 33`, w(1, 'thirty-three')]]} />
        <Label x={1370} y={428} center={false} size={48} color={GRN} start={w(1, 'each')}>more for each</Label>
        <Run x={820} y={550} tiles={[34, 35, 36]} color={VIO} starts={t} ts={110} />
        <Label x={1210} y={580} center={false} size={56} weight={900} start={t[2] + 8}>= 105 ✓</Label>
        <Label x={820} y={720} center={false} size={52} color={GRN} start={w(2, 'divides')}>3 divides 99, so it works</Label>
      </Win>
      <Win from={L4}>
        <Chip x={60} y={160} start={L4} color={VIO} size={52}>length 4</Chip>
        <Stacks n={4} x={80} starts={[0, 3, 6, 9].map((d) => w(3, 'one', d))} />
        <EqSplit x={820} y={170} size={72} parts={[[T`1 + 2 + 3 + 4`, w(3, 'one')], [T`= 10`, w(3, 'ten')]]} />
        <EqSplit x={820} y={290} size={72} parts={[[T`105 - 10`, w(3, 'and')], [T`= 95`, w(3, 'ninety-five')]]} />
        <EqSplit x={820} y={410} size={72} parts={[[T`95 \div 4`, w(3, 'doesn\'t')], [<span key="n" style={{ color: RED, fontSize: 60 }}>leaves a remainder ✗</span>, w(3, 'divide')]]} />
        <Chip x={820} y={550} start={w(3, 'no run')} color={RED} size={56}>no run of length 4</Chip>
      </Win>
    </>
  );
};

// ---------- solution 2: every length ----------
const WORDK: Record<number, string> = { 2: 'two', 3: 'three', 5: 'five', 6: 'six', 7: 'seven', 10: 'ten' };
const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const hit = (k: number) => (k === 14 ? w(1, 'fourteen', 0, 1) : w(1, WORDK[k]));
  const grey = w(2, 'other');
  const runs = RUN105.map((r) => r.k);
  return (
    <>
      <EqSplit x={60} y={155} size={68} parts={[[T`1 + 2 + \dots + 14`, w(0, 'one')], [T`= 105`, w(0, 'one hundred')], [<span key="o" style={{ color: OK, fontSize: 60 }}>✓ 14 numbers fit</span>, w(0, 'five', 6)]]} />
      <EqSplit x={60} y={245} size={68} parts={[[T`1 + 2 + \dots + 15`, w(0, 'fifteen')], [T`= 120`, w(0, 'fifteen', 10)], [<span key="n" style={{ color: RED, fontSize: 60 }}>✗ too big</span>, w(0, 'fifteen', 20)]]} />
      <Label x={60} y={350} center={false} size={48} start={w(1, 'length')}>length of the run</Label>
      <Label x={1840} y={350} size={48} color={MET} start={grey}><span style={{ position: 'absolute', right: 0, whiteSpace: 'nowrap' }}>grey: a remainder, no run</span></Label>
      <LenRow y={420} start={w(1, 'length')} state={(k) => (runs.includes(k) ? (f >= hit(k) ? 'on' : 'plain') : f >= grey ? 'off' : 'plain')} />
      {RUN105.map(({ k, a, b }, i) => (
        <Chip key={k} x={60 + (i % 4) * 450} y={565 + Math.floor(i / 4) * 120} start={hit(k) + 4} color={OK} soft size={52}>
          <span style={{ color: MET }}>{k}:</span> <span style={{ color: C.ink }}>{k === 2 ? `${a} + ${b}` : `${a} to ${b}`}</span>
        </Chip>
      ))}
      <Chip x={1410} y={682} start={w(3, 'seven')} color={OK} size={60}>7 runs ✓</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y?: number; start: number; letter: string; value: number; children: React.ReactNode }> = ({ y = 460, start, letter, value, children }) => (
  <>
    <Card x={60} y={y} w={1800} h={350} start={start} color={RED} />
    <Label x={110} y={y + 30} center={false} size={64} weight={900} start={start}><span style={{ color: MET }}>{letter}</span> {value} <span style={{ color: RED }}>✗</span></Label>
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const oddHit: Record<number, number> = { 3: w(0, 'three', 0, 1), 5: w(0, 'five'), 7: w(0, 'seven') };
  const works = RUN105.map((r) => r.k);
  const st = (k: number): LS => {
    if (!works.includes(k)) return 'off';
    if (f < L[2]) return k % 2 ? (f >= oddHit[k] ? 'on' : 'plain') : k === 2 && f >= w(1, 'fifty-two') ? 'miss' : 'plain';
    if (f < L[3]) return k <= 7 ? 'on' : f >= (k === 10 ? w(2, 'ten') : w(2, 'fourteen')) ? 'miss' : 'plain';
    return k < 14 ? 'on' : f >= w(3, 'one') ? 'miss' : 'plain';
  };
  const fiftytwo = w(1, 'fifty-two');
  const Y = 460;
  return (
    <>
      <ChoiceRow x={60} y={150} greenAt={0} strikes={{ 0: w(0, 'three'), 1: w(2, 'five'), 2: w(3, 'six'), 4: w(4, 'eight') }} />
      <Win from={0} to={L[4]}>
        <Label x={1270} y={165} center={false} size={48} color={MET} start={0}>length of the run ▼</Label>
        <LenRow y={290} state={st} />
      </Win>
      <Win from={0} to={L[2]}>
        <TrapCard start={w(0, 'three')} letter="A" value={3}>
          <Label x={400} y={Y + 38} center={false} size={56} color={RED} start={w(0, 'only')}>tried only odd lengths: 3, 5, 7</Label>
          <Label x={110} y={Y + 200} center={false} size={56} start={w(1, 'even')}>length 2 works too:</Label>
          <Run x={700} y={Y + 175} tiles={[52, 53]} color={TEAL} starts={[fiftytwo, w(1, 'fifty-three')]} ts={100} />
          <Label x={960} y={Y + 200} center={false} size={56} weight={900} start={w(1, 'fifty-three', 10)}>= 105</Label>
        </TrapCard>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <TrapCard start={w(2, 'five')} letter="B" value={5}>
          <Label x={400} y={Y + 38} center={false} size={56} color={RED} start={w(2, 'stopped')}>stopped at length 7</Label>
          <EqSplit x={110} y={Y + 140} size={64} parts={[[W('missed 10:'), w(2, 'ten')], [T`6 + 7 + \dots + 15 = 105`, w(2, 'ten', 4)]]} gap={30} />
          <EqSplit x={110} y={Y + 235} size={64} parts={[[W('missed 14:'), w(2, 'fourteen')], [T`1 + 2 + \dots + 14 = 105`, w(2, 'fourteen', 4)]]} gap={30} />
        </TrapCard>
        {f >= w(2, 'stopped') && <div style={{ position: 'absolute', left: 60 + 6 * 138 - 11, top: 270, width: 8, height: 140 * ease(f, w(2, 'stopped'), 10), borderRadius: 4, background: RED }} />}
      </Win>
      <Win from={L[3]} to={L[4]}>
        <TrapCard start={w(3, 'six')} letter="C" value={6}>
          <Label x={400} y={Y + 38} center={false} size={56} color={RED} start={w(3, 'missed')}>missed the longest run</Label>
          <EqSplit x={110} y={Y + 185} size={72} parts={[[T`1 + 2 + 3 + \dots + 14 = 105`, w(3, 'one')]]} />
        </TrapCard>
      </Win>
      <Win from={L[4]}>
        <Label x={1270} y={165} center={false} size={48} color={VIO} start={L[4]}>odd divisors ▼</Label>
        <DivTiles ds={D105} y={285} starts={D105.map((_, i) => L[4] + 4 + i * 3)} greyAt={w(4, 'one', 0, 0)} />
        <TrapCard start={w(4, 'eight')} letter="E" value={8}>
          <Label x={400} y={Y + 38} center={false} size={56} color={RED} start={w(4, 'all')}>counted all 8 odd divisors</Label>
          <EqSplit x={110} y={Y + 185} size={72} parts={[[T`${vc(1)} \times 210`, w(4, 'one')], [W('→ just 105 by itself, not a run'), w(4, 'one hundred')]]} />
        </TrapCard>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard y={280} sz={56} w={1800} total={126} mt={wf(scene, 0, 'one hundred')} />
    <Cups x={60} y={520} w={1100} h={310} cup={105} />
    <Chip x={1260} y={580} start={wf(scene, 1, 'two or more')} color={VIO} soft size={52}>2 or more numbers</Chip>
    <Chip x={1260} y={700} start={wf(scene, 1, 'make')} color={VIO} size={52}>every run = 126</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={52}>Your turn!</Chip>
    <QCard y={270} sz={48} w={1240} total={126} />
    <Cups x={300} y={550} w={760} h={280} cup={96} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const sx = w(0, 'sixty-three');
  const ds = ['one', 'three', 'seven', 'nine', 'twenty-one'].map((p) => w(1, p)).concat(w(1, 'sixty-three', 0, 1));
  const alone = w(2, 'number');
  const five = w(3, 'five'), end = lineEnd(scene, 3);
  return (
    <>
      <Confetti x={1640} y={430} start={end} seed={7} />
      <Label x={1130} y={175} center={false} size={56} color={RED} start={w(0, 'twos')}>twos never add a run</Label>
      <EqSplit x={60} y={160} size={84} parts={[[T`126 =`, 0], [<span key="t" style={{ opacity: 1 - 0.7 * ease(f, sx + 14, 12) }}><Tex tex={T`2 \times {}`} size={84} /></span>, w(0, 'two')], [T`63`, sx]]} />
      <DivTiles ds={D63} y={295} starts={ds} labels={{ 9: '3 × 3', 21: '3 × 7', 63: '3 × 3 × 7' }} greyAt={alone} />
      <Chip x={60} y={510} start={w(1, 'six')} color={VIO}>6 odd divisors</Chip>
      <EqSplit x={60} y={620} size={72} parts={[[T`6`, w(2, 'take')], [T`{}- 1`, w(2, 'one')], [<span key="r" style={{ color: OK, fontSize: 72, fontWeight: 900 }}>= 5 ways ✓</span>, five]]} />
      <EqSplit x={740} y={625} size={64} parts={[[T`${vc(1)} \times 252`, alone], [W('→ just 126, standing alone'), w(2, 'standing')]]} />
      {[[41, 43], [30, 33], [15, 21], [10, 18], [5, 16]].map(([a, b], i) => (
        <Chip key={a} x={60 + i * 350} y={740} start={five + 6 + i * 3} color={OK} soft size={48}>{a} to {b}</Chip>
      ))}
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0) => wf(scene, i, p, 0, off);
  const works = RUN105.map((r) => r.k);
  return (
    <>
      <Card x={300} y={150} w={1320} h={140} start={w(0, 'runs')} color={GRN} />
      <Eq x={960} y={164} center start={w(0, 'runs')} tex={T`\text{runs} = (\text{odd divisors}) - 1`} size={76} />
      <Label x={60} y={325} center={false} size={56} weight={900} color={VIO} start={w(1, 'count')}>count the odd divisors: how many</Label>
      <DivTiles ds={D105} y={405} starts={D105.map((_, i) => w(1, 'count') + i * 3)} greyAt={0} />
      <Label x={60} y={580} center={false} size={56} weight={900} color={GRN} start={w(1, 'share')}>share the leftovers: which ones</Label>
      <LenRow y={665} start={w(1, 'share')} state={(k) => (works.includes(k) ? 'on' : 'off')} />
      <SignOff start={at(scene, 2, 0.1)} text="Try it with your own age. See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rows': Rows,
  'sol1-splits': Splits,
  'sol1-build': Build,
  'sol1-count': Count,
  'sol2-share': Share,
  'sol2-table': Table,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): cropped rows of cups, each one longer, and the total. No count, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Can You', <span key="u" style={{ color: RED }}>Stack It?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Cups x={0} y={150} w={660} h={450} cup={125} />
      <div style={{ position: 'absolute', left: 0, width: 660, top: -20, textAlign: 'center', fontSize: 130, lineHeight: 1.2, fontWeight: 900, color: VIO }}>105</div>
    </div>
  </ThumbFrame>
);
