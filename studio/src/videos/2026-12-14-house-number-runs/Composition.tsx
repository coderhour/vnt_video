import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-house-number-runs';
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
// run colours by length (brief): 2 teal, 3 violet, 5 orange, 6 pink, 9 blue
const TEAL = '#14b8a6';
const PINK = '#ec4899';
const BLUE = '#3b82f6';
const RUNC: Record<number, string> = { 2: TEAL, 3: VIO, 5: AMB, 6: PINK, 9: BLUE };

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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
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
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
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

const Slots: React.FC<{ n: number; x: number; y: number; w: number; h: number; gap: number; pulseAt: number }> = ({ n, x, y, w, h, gap, pulseAt }) => {
  const f = useCurrentFrame();
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulseAt) / 22)));
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: y + i * (h + gap), width: w, height: h, boxSizing: 'border-box', borderRadius: 24, border: `5px dashed ${p > 0.05 ? VIO : '#c3c8d8'}`, background: p > 0.05 ? 'rgba(123,97,255,0.10)' : 'transparent', transform: `scale(${1 + 0.04 * p})`, opacity: ease(f, 6 + i * 4, 10) }} />
      ))}
    </>
  );
};

// ---------- the front door with its number plate ----------
const Door: React.FC<{ x: number; y: number; s?: number; plate?: string; plateFs?: number; good?: boolean; popAt?: number }> = ({ x, y, s = 1, plate = '?', plateFs = 110, good = false, popAt = INF }) => {
  const f = useCurrentFrame();
  const pp = f >= popAt ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - popAt) / 18)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 300, height: 470, transformOrigin: '0 0', transform: `scale(${s})` }}>
      <div style={{ position: 'absolute', left: 40, top: 0, width: 220, height: 112, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `7px solid ${good ? OK : C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: plateFs, fontWeight: 900, lineHeight: 1, color: good ? OK : C.ink, transform: `scale(${pp})`, boxShadow: '0 6px 18px rgba(30,40,80,0.14)' }}>{plate}</div>
      <div style={{ position: 'absolute', left: 0, top: 140, width: 300, height: 330, borderRadius: '24px 24px 0 0', background: '#e3e6ee' }} />
      <div style={{ position: 'absolute', left: 25, top: 165, width: 250, height: 305, borderRadius: '18px 18px 0 0', background: VIO }} />
      <div style={{ position: 'absolute', left: 75, top: 200, width: 150, height: 110, borderRadius: 16, background: '#dfe6ff', border: '6px solid #fff' }} />
      <div style={{ position: 'absolute', left: 215, top: 380, width: 22, height: 22, borderRadius: '50%', background: AMB }} />
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const PROMPT_A = 'What is the ';
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, start = 0, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {PROMPT_A}{mk(m1, 'smallest')} positive integer that can be written as the sum of {mk(m2, 'two or more consecutive positive integers')} in {mk(m3, 'exactly five ways')}?
    </div>
  );
};
const CHOICES = ['45', '63', '75', '90', '243'];
const CW = 220, CG = 20;
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; tagAt?: number; tagDim?: boolean }> = ({
  x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF, tagAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: CG, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', width: CW, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 0', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
      {tagAt < INF &&
        CHOICES.map((_, i) => (
          <div key={`t${i}`} style={{ position: 'absolute', left: i * (CW + CG), top: 84, width: CW, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color: GRN, opacity: ease(f, tagAt, 8), transform: `scale(${pop(f, tagAt + i * 2)})` }}>5 runs ✓</div>
        ))}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const five = wf(scene, 0, 'five'), ways = wf(scene, 0, 'ways');
  return (
    <>
      <Door x={200} y={190} />
      <Slots n={5} x={900} y={160} w={900} h={90} gap={22} pulseAt={ways} />
      <div style={{ position: 'absolute', left: 1350, top: 725, transform: 'translateX(-50%)', fontSize: 64, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', opacity: ease(f, five, 8) }}>5 ways</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 16);
  const pulses = [wf(scene, 3, 'forty-five'), wf(scene, 3, 'sixty-three'), wf(scene, 3, 'seventy-five'), wf(scene, 3, 'ninety'), wf(scene, 3, 'forty-three')];
  return (
    <>
      <Door x={200 - 160 * k} y={190 + 370 * k} s={1 - 0.55 * k} />
      <QCard y={150} w={1800} sz={56} start={12} m1={wf(scene, 1, 'smallest')} m2={wf(scene, 2, 'two or more')} m3={wf(scene, 2, 'exactly five ways')} />
      <ChoiceRow x={60} y={440} start={16} pulses={pulses} />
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
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={336} />
      <Door x={40} y={560} s={0.45} />
      <Label x={330} y={436} center={false} size={52} color={VIO} start={wf(scene, 0, 'run')}>run</Label>
      <Run x={330} y={500} tiles={[4, 5, 6]} color={VIO} starts={t} />
      <div style={{ position: 'absolute', left: 640, top: 506, fontSize: 72, fontWeight: 900, opacity: ease(f, fifteen, 10), whiteSpace: 'nowrap' }}>= 15</div>
      <Chip x={330} y={680} start={wf(scene, 1, 'two or more')} color={VIO} soft>2 or more numbers</Chip>
      <Chip x={880} y={680} start={wf(scene, 1, 'all positive')} color={GRN} soft>all positive</Chip>
      <Chip x={1280} y={680} start={wf(scene, 1, 'exactly')} color={VIO}>exactly 5 runs</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={440} />
    <Door x={60} y={560} s={0.45} />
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
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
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
      <EqSplit x={60} y={705} parts={[[T`30 = 2 \times`, w(1, 'twice')], [T`15`, w(1, 'fifteen', 0, 4)]]} />
      {/* rule card */}
      <Card x={RX0} y={150} w={RW} h={690} start={L3 - 4} color={GRN} />
      <EqSplit x={RX0 + 30} y={190} size={56} parts={[[T`\text{count} \times`, w(2, 'count')], [T`(\text{first} + \text{last})`, w(2, 'first')], [T`= 2 \times \text{total}`, w(2, 'twice')]]} gap={10} />
      <EqSplit x={RX0 + 30} y={270} size={56} parts={[[T`\text{first} + \text{last}`, w(3, 'first')], [T`= 2 \times \text{first}`, w(3, 'twice')]]} gap={10} />
      <EqSplit x={RX0 + 330} y={345} size={56} parts={[[T`+ (\text{count} - 1)`, w(3, 'plus', 0, 0, 1)]]} gap={10} />
      <Label x={RX0 + 30} y={440} center={false} size={48} start={w(3, 'odd')}>count {VS(3)} (odd) → first + last = {GS(10)} (even)</Label>
      <Label x={RX0 + 30} y={505} center={false} size={48} start={w(3, 'even')}>count {GS(2)} (even) → first + last = {VS(15)} (odd)</Label>
      <Run x={RX0 + 30} y={570} tiles={[7, 8]} color={TEAL} ts={64} starts={[w(3, 'even', 0, 6), w(3, 'even', 0, 12)]} />
      <EqSplit x={RX0 + 30} y={665} size={56} parts={[[T`\text{first} + \text{last}`, w(4, 'first')], [T`\ge \text{count} + 1`, w(4, 'at')]]} gap={10} />
      <Chip x={RX0 + 30} y={750} start={w(4, 'smaller')} color={GRN} size={48}>count = the SMALLER factor</Chip>
      <Label x={0} y={0} start={INF}>{''}</Label>
      <span style={{ display: 'none' }}>{L4 + L5}</span>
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
  const s3 = wf(scene, 2, 'too short'), L4 = at(scene, 3), L5 = at(scene, 4);
  const odd4 = w(3, 'odd');
  return (
    <>
      <Label x={60} y={180} center={false} size={180} weight={900} start={w(0, 'thirty')}>30</Label>
      <EqSplit x={520} y={150} parts={[[W('30 ='), w(0, 'thirty')], [VS('odd'), w(0, 'odd')], [W('×'), w(0, 'times')], [GS('even'), w(0, 'even')]]} />
      <SplitCard y={250} count={2} ends={15} run={[7, 8]} color={TEAL} start={w(1, 'two')} runStarts={[w(1, 'seven'), w(1, 'eight')]} ring={odd4 + 8} />
      <SplitCard y={354} count={3} ends={10} run={[4, 5, 6]} color={VIO} start={w(1, 'three')} runStarts={[w(1, 'four'), w(1, 'five'), w(1, 'six')]} ring={odd4 + 16} />
      <SplitCard y={458} count={5} ends={6} run={[1, 2, 3, 4, 5]} color={AMB} start={w(1, 'five', 0, 0, 1)} runStarts={seq(5, w(1, 'one'), 4)} ring={odd4 + 24} />
      <SplitCard y={562} count={1} ends={30} run={[15]} color={MET} start={w(2, 'one')} runStarts={[w(2, 'fifteen')]} ring={odd4 + 32} grey strikeAt={s3} />
      <Chip x={60} y={500} start={w(2, 'three runs')} color={GRN} size={48}>15 has 3 runs</Chip>
      {/* L4: collect the odd divisors */}
      <EqSplit x={520} y={676} size={60} parts={[[W('odd divisors of 15:'), w(3, 'divisor')], [vc('1,'), w(3, 'divisor', 0, 8)], [vc('3,'), w(3, 'divisor', 0, 16)], [vc('5,'), w(3, 'divisor', 0, 24)], [vc('15'), w(3, 'fifteen')]]} gap={18} />
      <Chip x={1150} y={165} start={w(3, 'runs equal')} color={VIO} soft size={48}>runs = (odd divisors) − 1</Chip>
      {/* L5 */}
      <EqSplit x={60} y={380} size={64} parts={[[W('= '), L5 + 2], [<span key="two" style={{ opacity: 0.35 }}>2 ×</span>, L5 + 4], [W('15'), L5 + 6]]} />
      <EqSplit x={520} y={756} size={60} parts={[[W('odd divisors of 30:'), w(4, 'odd')], [vc('1,'), w(4, 'divisors', 0, 14)], [vc('3,'), w(4, 'divisors', 0, 22)], [vc('5,'), w(4, 'divisors', 0, 30)], [vc('15'), w(4, 'fifteen')], [<span key="ok" style={{ color: OK }}>= same ✓</span>, w(4, 'fifteen', 0, 12)]]} gap={18} />
      <Label x={60} y={620} center={false} w={420} size={48} color={RED} start={w(4, 'twos')}>twos never add a run</Label>
      <span style={{ display: 'none' }}>{L4}</span>
    </>
  );
};

// ---------- solution 1: hunt ----------
const Hunt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8);
  const end8 = lineEnd(scene, 7);
  const slide = ease(f, L7 + 36, 16) * 75;
  const C1 = 100, C2 = 560;
  const bars: [number[], string][] = [[[22, 23], TEAL], [[14, 15, 16], VIO], [[7, 8, 9, 10, 11], AMB], [[5, 6, 7, 8, 9, 10], PINK], [[1, 2, 3, 4, 5, 6, 7, 8, 9], BLUE]];
  const bs = [w(8, 'twenty-two'), w(8, 'twenty-three', 0, 10), w(8, 'down'), w(8, 'down', 0, 14), w(8, 'one')];
  return (
    <>
      <Chip x={1130} y={170} start={0} color={VIO} soft>runs = (odd divisors) − 1</Chip>
      <Win from={0} to={L9}>
        <EqSplit x={60} y={165} parts={[[T`5 \text{ runs} \to`, w(0, 'five')], [T`6 \text{ odd divisors}`, w(0, 'six')]]} />
        <EqSplit x={60} y={270} size={56} parts={[[T`n = p^{a} \times q^{b}`, w(0, 'count')], [T`\to (a+1)(b+1) \text{ divisors}`, w(0, 'add')]]} />
        {/* L2 branches */}
        <Eq x={C1} y={355} start={w(1, 'six')} tex={T`6 = 6`} size={64} />
        <Eq x={C2} y={355} start={w(1, 'three')} tex={T`6 = 3 \times 2`} size={64} />
        {/* L3 */}
        <EqSplit x={C1} y={450} parts={[[T`p^{5}`, w(2, 'fifth')]]} />
        <EqSplit x={C1} y={545} parts={[[T`3^{5} =`, w(2, 'three')], [T`243`, w(2, 'forty-three')]]} />
        {/* L4 */}
        <EqSplit x={C2} y={450} parts={[[T`p^{2}`, w(3, 'squared')], [T`\times q`, w(3, 'another')]]} />
        {/* L5 / L7 rows */}
        <EqSplit x={C2} y={535} parts={[[T`3^{2} \times 5 =`, w(6, 'five')], [<Swap key="s" at={L8} />, w(6, 'five', 0, 8)]]} />
        <EqSplit x={C2} y={535 + slide} parts={[[T`3^{2} \times 7 =`, w(4, 'three')], [T`63`, w(4, 'sixty-three')]]} />
        <EqSplit x={C2} y={610 + slide} parts={[[T`3 \times 5^{2} =`, w(4, 'three', 0, 0, 1)], [T`75`, w(4, 'seventy-five')]]} />
        <Label x={1020} y={548} center={false} size={48} color={GRN} start={w(6, 'squared')} end={L8}>◀ smallest pick</Label>
        {/* L6 note */}
        <Eq x={1170} y={350} start={w(5, 'even')} tex={T`\text{even} = 2^{s} \times (\text{odd part})`} size={56} />
        <Eq x={1170} y={430} start={w(5, 'twice')} tex={T`\ge 2 \times \text{odd part}`} size={56} />
      </Win>
      <ChoiceRow x={60} y={770} start={L8 - 6} end={L9} greenAt={L8} />
      <Confetti x={1540} y={600} start={end8} seed={5} />
      <Win from={0} to={L9}><Badge x={1540} y={640} value="45" start={L8 + 2} /></Win>
      <Chime start={end8} />
      {/* L9: the five runs of 45 */}
      <Win from={L9} to={INF}>
        <Label x={60} y={170} center={false} size={56} weight={900} start={w(8, 'five')}>the five runs of 45</Label>
        {bars.map(([t, col], k) => (
          <div key={k}>
            <Run x={410} y={250 + k * 106} tiles={t} color={col} starts={seq(t.length, bs[k], 1)} ts={78} gap={6} />
            <Label x={410 + runW(t.length, 78, 6) + 24} y={258 + k * 106} center={false} size={56} weight={900} color={C.ink} start={bs[k] + 6}>= 45</Label>
          </div>
        ))}
        <Chip x={1330} y={450} start={lineEnd(scene, 8)} color={OK} size={56}>5 runs ✓</Chip>
      </Win>
      <span style={{ display: 'none' }}>{L6}</span>
    </>
  );
};
const Swap: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  return f < a ? <span style={{ color: VIO }}>?</span> : <span style={{ color: OK, fontSize: 70 }}>45</span>;
};

// ---------- solution 2: table ----------
const ODDS = Array.from({ length: 22 }, (_, i) => 2 * i + 1);
const dcount = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0).length;
const DCOL: Record<number, string> = { 1: '#d9dce6', 2: '#bdf0d6', 3: '#fde68a', 4: '#cfc4ff' };
const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L3 = at(scene, 2);
  const show = w(1, 'odd');
  const col = w(1, 'colored');
  const hl = (n: number): number => {
    // dim level for non-highlighted cells by phase
    const d = dcount(n);
    const p1 = w(2, 'primes'), p2 = w(2, 'nine'), p3 = w(2, 'none');
    if (f >= p3) return d === 4 ? 1 : 0.28;
    if (f >= p2) return d === 3 ? 1 : 0.28;
    if (f >= p1) return d === 2 ? 1 : 0.28;
    return 1;
  };
  const marked = (n: number) => {
    const d = dcount(n), p1 = w(2, 'primes'), p2 = w(2, 'nine'), p3 = w(2, 'none');
    return (f >= p3 && d === 4) || (f >= p2 && f < p3 && d === 3) || (f >= p1 && f < p2 && d === 2);
  };
  return (
    <>
      <Label x={60} y={150} center={false} size={56} weight={900} start={0}>anything below 45?</Label>
      {ODDS.map((n, i) => {
        const r = Math.floor(i / 11), c = i % 11;
        const shown = f >= show + i * 3;
        const colored = f >= col + i * 2.6;
        const d = dcount(n);
        const dim = f >= L3 ? hl(n) : 1;
        return (
          <div key={n} style={{ position: 'absolute', left: 139 + c * 150, top: 215 + r * 142, width: 142, height: 132, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, background: colored ? DCOL[d] : '#fff', border: `5px solid ${f >= L3 && marked(n) ? AMB : '#cfd4e2'}`, color: C.ink, opacity: (shown ? 1 : 0) * dim, transform: `scale(${shown ? Math.min(1, pop(f, show + i * 3)) : 0})` }}>
            {n}
          </div>
        );
      })}
      {[1, 2, 3, 4].map((d, i) => (
        <div key={d} style={{ position: 'absolute', left: 139 + i * 380, top: 500, display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 800, opacity: ease(f, col + i * 6, 10) }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: DCOL[d], border: '4px solid #cfd4e2' }} />
          {d} {d === 1 ? 'divisor' : 'divisors'}
        </div>
      ))}
      <Chip x={139} y={575} start={w(2, 'four')} color={VIO} size={48}>max = 4 divisors</Chip>
      <EqSplit x={139} y={660} size={56} parts={[[T`\text{even } n < 45`, w(3, 'even')], [T`\to \text{odd part} \le 21`, w(3, 'twenty-one')], [T`\;\to\; \le 4 \text{ odd divisors}`, w(3, 'no')]]} gap={12} />
      <EqSplit x={139} y={745} size={64} parts={[[W('below 45: at most 3 runs'), w(4, 'nothing')]]} />
      <Chip x={1010} y={745} start={w(4, 'pick')} color={GRN} soft size={48}>small numbers? just list them</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1);
  const cardsY = [350, 470, 590, 710];
  const rows: { s: number; letter: string; tex: string; note: string }[] = [
    { s: w(1, 'sixty-three'), letter: 'B', tex: T`63 = 3^{2} \times ${rc(7)}`, note: '7 where 5 would do' },
    { s: w(2, 'seventy-five'), letter: 'C', tex: T`75 = 3 \times 5^{${rc(2)}}`, note: 'squared the 5' },
    { s: w(3, 'ninety'), letter: 'D', tex: T`90 = ${rc(2)} \times 45`, note: 'double 45' },
    { s: w(4, 'two hundred forty-three'), letter: 'E', tex: T`243 = 3^{${rc(5)}}`, note: 'only threes' },
  ];
  return (
    <>
      <ChoiceRow x={60} y={160} greenAt={0} tagAt={w(0, 'every')} />
      <Win from={w(0, 'every')} to={L2}>
        <Label x={60} y={345} center={false} size={64} weight={900} start={w(0, 'every')}>every choice: 5 runs!</Label>
        <Label x={60} y={435} center={false} size={64} weight={900} start={w(0, 'exactly')}>but the question says <span style={{ borderBottom: `8px solid ${RED}`, color: RED }}>SMALLEST</span></Label>
      </Win>
      {rows.map((r, i) => (
        <div key={i}>
          <Card x={60} y={cardsY[i]} w={1170} h={100} start={r.s} color={RED} />
          <Label x={96} y={cardsY[i] + 22} center={false} size={56} weight={900} color={MET} start={r.s}>{r.letter}</Label>
          <Eq x={170} y={cardsY[i] + 14} start={r.s + 4} tex={r.tex} size={64} />
          <Label x={640} y={cardsY[i] + 30} center={false} size={48} color={RED} start={r.s + 10}>{r.note}</Label>
        </div>
      ))}
      <Card x={1290} y={350} w={590} h={440} start={w(5, 'forget')} color={RED} />
      <Label x={1330} y={375} center={false} size={52} color={RED} weight={900} start={w(5, 'forget')}>forgot the − 1?</Label>
      <Eq x={1330} y={470} start={w(5, 'five divisors')} tex={T`5 \text{ divisors}`} size={56} />
      <Eq x={1330} y={555} start={w(5, 'eighty-one')} tex={T`3^{4} = 81`} size={64} />
      <Label x={1330} y={650} center={false} size={52} color={RED} weight={900} start={w(5, 'four')}>only 4 runs ✗</Label>
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y: number; sz: number; w: number; sevenAt?: number }> = ({ y, sz, w, sevenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Smallest positive integer that is the sum of two or more consecutive positive integers in exactly {sevenAt >= INF ? <b>seven</b> : <Mark on={sevenAt}><b>seven</b></Mark>} ways?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={260} sz={56} w={1800} sevenAt={wf(scene, 0, 'seven')} />
    <Door x={160} y={500} s={0.6} />
    <Slots n={7} x={620} y={470} w={700} h={34} gap={10} pulseAt={wf(scene, 0, 'ways')} />
    <Chip x={1420} y={600} start={wf(scene, 0, 'seven')} color={VIO} size={56}>7 ways</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard y={260} sz={48} w={1240} />
    <Door x={60} y={560} s={0.45} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const X1 = 70, X2 = 560, X3 = 1090;
  return (
    <>
      <Door x={1640} y={240} s={0.6} plate={f >= L4 ? '105' : '?'} plateFs={f >= L4 ? 84 : 110} good={f >= L4} popAt={L4} />
      <EqSplit x={70} y={165} parts={[[T`7 \text{ runs} \to`, w(0, 'seven')], [T`8 \text{ odd divisors}`, w(0, 'odd')]]} />
      <Eq x={X1} y={300} start={w(0, 'is', 0, 0, 0)} tex={T`8 = 8`} size={64} />
      <Eq x={X2} y={300} start={w(0, 'four')} tex={T`8 = 4 \times 2`} size={64} />
      <Eq x={X3} y={300} start={w(0, 'two', 0, 0, 1)} tex={T`8 = 2 \times 2 \times 2`} size={64} />
      {/* L2 */}
      <EqSplit x={X1} y={410} parts={[[T`p^{7}`, w(1, 'seventh')]]} />
      <Chip x={X1 + 160} y={410} start={w(1, 'huge')} color={RED} soft size={48}>huge</Chip>
      <EqSplit x={X2} y={410} parts={[[T`p^{3} \times q`, w(1, 'cubed')]]} />
      <EqSplit x={X2} y={500} parts={[[T`3^{3} \times 5 =`, w(1, 'cubed')], [T`135`, w(1, 'thirty-five')]]} />
      {/* L3 */}
      <EqSplit x={X3} y={410} parts={[[T`p \times q \times r`, w(2, 'different')]]} />
      <EqSplit x={X3} y={500} parts={[[T`3 \times 5 \times 7`, w(2, 'three', 0, 0, 1)], [f >= L4 ? <span key="r" style={{ color: OK, fontSize: 64, fontWeight: 900 }}>= 105</span> : <span key="a" />, L4]]} />
      <Label x={X3} y={595} center={false} size={48} color={GRN} start={w(2, 'smallest')}>▲ smallest of all</Label>
      <Confetti x={1700} y={640} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <Card x={300} y={165} w={1320} h={150} start={w(0, 'runs')} color={GRN} />
      <Eq x={960} y={205} center start={w(0, 'runs')} tex={T`\text{runs} = (\text{odd divisors}) - 1`} size={76} />
      <Label x={960} y={380} start={w(1, 'twos')} size={64} weight={900} color={RED}>twos add nothing</Label>
      <Label x={960} y={480} start={w(1, 'smallest')} size={64} weight={900}>the smallest ODD number</Label>
      <Label x={960} y={580} start={w(1, 'right')} size={64} weight={900} color={GRN}>with the right divisor count</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Pick any number tonight and hunt down its runs. Until next time!" />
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
  'sol1-hunt': Hunt,
  'sol2-table': Table,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the door with a "?" plate and five blank run bars. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which House', <span key="u" style={{ color: RED }}>Number?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 560 }}>
      <Door x={0} y={40} s={1.0} />
      {[2, 3, 4, 5, 6].map((n, k) => {
        const col = [TEAL, VIO, AMB, PINK, BLUE][k];
        return (
          <div key={k} style={{ position: 'absolute', left: 340, top: 40 + k * 100, display: 'flex', gap: 6, padding: 8, borderRadius: 18, background: `${col}26`, border: `4px solid ${col}` }}>
            {Array.from({ length: n }, (_, i) => (
              <div key={i} style={{ width: 40, height: 52, borderRadius: 10, background: '#fff', border: `3px solid ${col}` }} />
            ))}
          </div>
        );
      })}
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
