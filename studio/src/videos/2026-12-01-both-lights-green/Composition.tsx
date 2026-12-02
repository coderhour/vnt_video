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

export const SLUG = '2026-12-01-both-lights-green';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#21c45d'; // green phase
const YEL = '#f5b300'; // yellow phase
const RED = '#ef4343'; // red phase / traps
const TEAL = C.primary; // Light 2 accent, overlap
const VIO = C.violet; // Light 1 accent
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of a spoken phrase in line i (word k of the phrase, nth occurrence), plus an offset. */
const wd = (s: Scene, i: number, phrase: string, nth = 0, skip = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(' ').filter(Boolean);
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

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, gap = 12,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; dashed?: boolean; r?: number; bw?: number }> = ({
  x, y, w, h, start, end = INF, color = TEAL, fill = 'transparent', dashed = false, r = 10, bw = 5,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: r, border: `${bw}px ${dashed ? 'dashed' : 'solid'} ${color}`, background: fill, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- traffic light icon + cycle bars ----------
type Lamp = 'g' | 'y' | 'r';
/** Which lamp is lit at time t (seconds) of a loop g/y/r. */
const lampAt = (t: number, g: number, y: number, r: number): Lamp => {
  const m = ((t % (g + y + r)) + (g + y + r)) % (g + y + r);
  return m < g ? 'g' : m < g + y ? 'y' : 'r';
};
const LightIcon: React.FC<{ x: number; y: number; scale?: number; lit: Lamp; start?: number; end?: number }> = ({ x, y, scale = 1, lit, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cols: Record<Lamp, string> = { r: RED, y: YEL, g: GRN };
  return (
    <div style={{ position: 'absolute', left: x - 45 * scale, top: y, width: 90, height: 220, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), background: '#2b2f3a', borderRadius: 30, boxShadow: '0 8px 24px rgba(30,40,80,0.25)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-around', padding: '10px 0' }}>
      {(['r', 'y', 'g'] as Lamp[]).map((l) => (
        <div key={l} style={{ width: 56, height: 56, borderRadius: '50%', background: lit === l ? cols[l] : '#454b5a', boxShadow: lit === l ? `0 0 26px ${cols[l]}` : 'none' }} />
      ))}
    </div>
  );
};

const SEGC = [GRN, YEL, RED];
/** One loop bar (off-scale: always `w` px wide, whatever the loop length). Each segment grows at its own frame and shows its seconds. */
const CycleBar: React.FC<{ x: number; y: number; w?: number; h?: number; ph: [number, number, number]; starts: [number, number, number]; end?: number; labels?: boolean }> = ({
  x, y, w = 900, h = 60, ph, starts, end = INF, labels = true,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const tot = ph[0] + ph[1] + ph[2];
  let off = 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: 1 - ease(f, end - 7, 7) }}>
      {ph.map((v, i) => {
        const sw = (w * v) / tot;
        const left = off;
        off += sw;
        const p = ease(f, starts[i], 16);
        if (f < starts[i]) return null;
        return (
          <div key={i} style={{ position: 'absolute', left, top: 0, width: sw, height: h, boxSizing: 'border-box', border: '3px solid #fff', background: SEGC[i], clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: i === 1 ? '#3a2a00' : '#fff' }}>
            {labels && p > 0.6 ? v : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- timeline strip (to scale) ----------
const px = (x0: number, x1: number, lo: number, hi: number) => (t: number) => x0 + ((t - lo) / (hi - lo)) * (x1 - x0);
/** Phases of a light over [lo, hi]; everything left of `rev(f)` seconds is drawn. Green solid, yellow/red pale. */
const TStrip: React.FC<{ x0: number; x1: number; lo: number; hi: number; y: number; h: number; ph: [number, number, number]; start: number; reveal?: [number, number]; end?: number; showYR?: boolean }> = ({
  x0, x1, lo, hi, y, h, ph, start, reveal, end = INF, showYR = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const X = px(x0, x1, lo, hi);
  const tot = ph[0] + ph[1] + ph[2];
  const tNow = reveal ? lo + (hi - lo) * ease(f, reveal[0], reveal[1] - reveal[0]) : hi;
  const segs: React.ReactNode[] = [];
  for (let c = 0; c * tot < hi; c++) {
    let t0 = c * tot;
    ph.forEach((v, i) => {
      const a = Math.max(t0, lo), b = Math.min(t0 + v, hi, tNow);
      if (b > a && (i === 0 || showYR)) {
        segs.push(<div key={`${c}-${i}`} style={{ position: 'absolute', left: X(a) - x0, top: 0, width: X(b) - X(a), height: h, background: SEGC[i], opacity: i === 0 ? 1 : 0.28 }} />);
      }
      t0 += v;
    });
  }
  return (
    <div style={{ position: 'absolute', left: x0, top: y, width: x1 - x0, height: h, borderRadius: 8, background: '#e9ecf4', overflow: 'hidden', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {segs}
    </div>
  );
};
/** Vertical band across both strips + its seconds count underneath. */
const Band: React.FC<{ x0: number; x1: number; a: number; b: number; lo: number; hi: number; y1: number; y2: number; start: number; end?: number; glow?: boolean }> = ({ x0, x1, a, b, lo, hi, y1, y2, start, end = INF, glow = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const X = px(x0, x1, lo, hi);
  const wv = Math.max(X(b) - X(a), 6);
  const pulse = glow ? 0.25 + 0.15 * Math.sin((f - start) / 4) : 0;
  return <div style={{ position: 'absolute', left: X(a), top: y1, width: wv, height: y2 - y1, boxSizing: 'border-box', background: `rgba(12,194,129,${0.28 + pulse})`, border: `4px solid ${TEAL}`, borderRadius: 6, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** The "Light 1" / "Light 2" accent chips. */
const LCHIP = (n: 1 | 2, x: number, y: number, start: number, end = INF) => (
  <Chip x={x} y={y} start={start} end={end} color={n === 1 ? VIO : TEAL} size={48}>Light {n}</Chip>
);

// ---------- question card + choices ----------
const PROMPT_Y = 112;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; variant?: boolean }> = ({ x = 60, y = PROMPT_Y, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, variant = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.28, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>
          {mk(m1, 'Light 1 is green for 20 seconds, yellow for 5 seconds and red for 15 seconds, over and over.')} {mk(m2, 'Light 2 is green for 15 seconds, yellow for 5 seconds and red for 10 seconds, over and over.')} Both turn green at time 0. {mk(m3, 'In the first 6 minutes, for how many seconds are both lights green?')}
        </>
      ) : (
        <>
          {mk(m1, 'Light 1 is green for 25 seconds, yellow for 5 seconds and red for 30 seconds, over and over.')} {mk(m2, 'Light 2 is green for 20 seconds, yellow for 5 seconds and red for 25 seconds, over and over.')} {mk(m3, 'Both turn green at time 0. In the first 10 minutes, for how many seconds are both lights green?')}
        </>
      )}
    </div>
  );
};
const CHOICES = ['50', '80', '100', '120', '200'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? 0.85 + 0.15 * pop(f, greenAt) : 1;
        return (
          <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? GRN : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? GRN : p > 0.05 ? VIO : C.line}`, borderRadius: 22, padding: '4px 26px', fontSize: size, fontWeight: 900, transform: `scale(${(1 + 0.12 * p) * Math.min(1, gp) * (green ? 1 + 0.06 * Math.sin(Math.min(1, (f - greenAt) / 20) * Math.PI) : 1)})`, boxShadow: p > 0.05 ? `0 0 ${16 * p}px ${VIO}` : '0 3px 10px rgba(30,40,80,0.08)' }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span>
            <span>{c}</span>
            {green && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};
const CARD_W = 1800;
const CH_Y = 470;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <LightIcon x={640} y={200} scale={1.5} lit="g" />
    <LightIcon x={1280} y={200} scale={1.5} lit="g" />
    {LCHIP(1, 640 - 95, 560, 0)}
    {LCHIP(2, 1280 - 95, 560, 0)}
    <Chip x={960} y={340} center start={0} color={C.ink} soft size={64}>t = 0</Chip>
    <Chip x={960} y={700} center start={wd(scene, 0, 'guess')} color={VIO} size={64}>Guess!</Chip>
  </>
);

// ---------- question ----------
const BAR_X = 520;
const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, w: string, k = 0, off = 0) => wd(scene, i, w, 0, k, off);
  const pulses = [wd(scene, 4, 'fifty'), wd(scene, 4, 'eighty'), wd(scene, 4, 'one hundred'), wd(scene, 4, 'one hundred', 1), wd(scene, 4, 'two hundred')];
  const f = useCurrentFrame();
  const frz = f >= at(scene, 3) && f <= wd(scene, 3, 'zero') + 30;
  const lampA = (spd: number, f: number, p: [number, number, number]): Lamp => (frz ? 'g' : lampAt((f / 30) * spd, p[0], p[1], p[2]));
  const s1 = at(scene, 1), s2 = at(scene, 2);
  return (
    <>
      <QCard w={CARD_W} m1={s1 + 6} m2={s2 + 6} m3={at(scene, 3) + 6} />
      <ChoiceRow x={60} y={CH_Y} size={52} pulses={pulses} />
      {/* Light 1 row */}
      {LCHIP(1, 60, 620, l(1, 'light'))}
      <LightIcon x={330} y={596} scale={0.5} lit={lampA(8, f, [25, 5, 30])} start={l(1, 'light')} />
      <CycleBar x={BAR_X} y={625} ph={[25, 5, 30]} starts={[l(1, 'twenty-five'), l(1, 'five', 0, -4), l(1, 'thirty', 0, -4)]} />
      {/* Light 2 row */}
      {LCHIP(2, 60, 730, l(2, 'light'))}
      <LightIcon x={330} y={706} scale={0.5} lit={lampA(8, f, [20, 5, 25])} start={l(2, 'light')} />
      <CycleBar x={BAR_X} y={735} ph={[20, 5, 25]} starts={[l(2, 'twenty'), l(2, 'five', 0, -4), l(2, 'twenty-five', 0, -4)]} />
      <Label x={1760} y={640} start={wd(scene, 3, 'zero') - 4} end={wd(scene, 3, 'zero') + 70} size={48} color={TEAL}>time 0</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={CARD_W} />
    <ChoiceRow x={60} y={CH_Y} size={48} />
    <EqSplit x={60} y={590} size={56} parts={[[W('Light 1 loop:'), wd(scene, 0, 'light one')], [T`25 + 5 + 30 =`, wd(scene, 0, 'light one')], [T`60\text{ s}`, wd(scene, 0, 'sixty-second')]]} lastColor={VIO} />
    <EqSplit x={60} y={668} size={56} parts={[[W('Light 2 loop:'), wd(scene, 0, 'light two')], [T`20 + 5 + 25 =`, wd(scene, 0, 'light two')], [T`50\text{ s}`, wd(scene, 0, 'fifty-second')]]} lastColor={TEAL} />
    <EqSplit x={60} y={756} size={56} parts={[[T`10\text{ minutes} = `, wd(scene, 1, 'ten')], [T`600\text{ s}`, wd(scene, 1, 'six hundred')]]} />
    <Chip x={900} y={758} start={wd(scene, 1, 'we want')} color={TEAL} soft size={48}>seconds when BOTH are green</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1230} />
    <ChoiceRow x={60} y={620} size={48} />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

// ---------- sol1: the repeat ----------
const SolRepeat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const mult = [60, 120, 180, 240, 300];
  const mw = [wd(scene, 2, 'sixty'), wd(scene, 2, 'one hundred twenty'), wd(scene, 2, 'one hundred eighty'), wd(scene, 2, 'two hundred forty'), wd(scene, 2, 'three hundred')];
  const lampA = (g: number, y: number, r: number) => lampAt((f / 30) * 6, g, y, r);
  return (
    <>
      <LightIcon x={300} y={130} scale={0.8} lit={lampA(25, 5, 30)} />
      <LightIcon x={1080} y={130} scale={0.8} lit={lampA(20, 5, 25)} />
      {LCHIP(1, 360, 140, 0)}
      {LCHIP(2, 1140, 140, 0)}
      <Chip x={360} y={225} start={wd(scene, 0, 'sixty')} color={VIO} soft>every 60 s</Chip>
      <Chip x={1140} y={225} start={wd(scene, 0, 'fifty')} color={TEAL} soft>every 50 s</Chip>
      <EqSplit x={960} y={355} center parts={[[T`\text{restart together} = \text{LCM}(`, wd(scene, 1, 'restart')], [T`60,\;`, wd(scene, 1, 'sixty')], [T`50)`, wd(scene, 1, 'fifty')]]} gap={0} />
      <Label x={960} y={450} start={mw[0] + 18} end={L4} color={C.muted}>does 50 divide it?</Label>
      {mult.map((m, i) => {
        const cx = 360 + i * 300;
        const mk = i === 4 ? wd(scene, 2, 'divides') : mw[i] + 26;
        const strong = i === 4 ? Math.max(0, 1 - Math.abs(f - mk - 10) / 20) : 0;
        return (
          <div key={m}>
            <Chip x={cx} y={510} center start={mw[i]} color={i === 4 ? GRN : C.ink} soft size={56}>{m}</Chip>
            <Label x={cx} y={595} start={mk} size={72} weight={900} color={i === 4 ? GRN : RED}>{i === 4 ? '✓' : '✗'}</Label>
            {i === 4 && <Box x={cx - 105} y={496} w={210} h={94} start={mk} color={GRN} r={40} bw={6 + 4 * strong} />}
          </div>
        );
      })}
      <EqSplit x={960} y={715} center parts={[[T`\text{LCM} = `, L4 + 4], [T`300\text{ s}`, wd(scene, 3, 'three hundred')], [T`= 5\text{ minutes}`, wd(scene, 3, 'five')]]} lastColor={C.ink} />
      <Chip x={1620} y={700} center start={wd(scene, 3, 'starts over')} color={VIO} size={48}>↻ starts over</Chip>
    </>
  );
};

// ---------- sol1: windows (5-minute strips, to scale) ----------
const SX0 = 160, SX1 = 1760;
const SX = px(SX0, SX1, 0, 300);
const S1Y = 376, S2Y = 516, SH = 56;
const OVL = [[0, 20, 20], [60, 70, 10], [120, 120, 0], [200, 205, 5], [250, 265, 15]];
const SolWindows: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, k = 0, off = 0) => wd(scene, i, p, n, k, off);
  const t0 = w(0, 'strips');
  const cnt = (i: number, v: string, at_: number, color = TEAL) => (
    <Label key={i} x={(SX((OVL[i][0] + OVL[i][1]) / 2))} y={676} start={at_} size={64} weight={900} color={color}>{v}</Label>
  );
  const e5 = w(5, 'five', 1);
  const BAND_Y1 = S1Y - 10, BAND_Y2 = S2Y + SH + 10;
  return (
    <>
      <Label x={960} y={150} start={w(0, 'five')} size={56} weight={900}>5 minutes</Label>
      {LCHIP(1, 1500, 252, t0)}
      {LCHIP(2, 1500, 582, t0)}
      <TStrip x0={SX0} x1={SX1} lo={0} hi={300} y={S1Y} h={SH} ph={[25, 5, 30]} start={t0} reveal={[w(0, 'zero'), w(0, 'on')]} />
      <TStrip x0={SX0} x1={SX1} lo={0} hi={300} y={S2Y} h={SH} ph={[20, 5, 25]} start={t0} reveal={[w(1, 'zero'), w(1, 'on')]} />
      {/* window labels */}
      <Label x={SX(12.5)} y={316} start={w(0, 'twenty-five')} size={48} color={GRN}>0–25</Label>
      <Label x={SX(72.5) + 20} y={316} start={w(0, 'eighty-five')} size={48} color={GRN}>60–85</Label>
      <Label x={SX(10)} y={582} start={w(1, 'twenty')} size={48} color={GRN}>0–20</Label>
      <Label x={SX(60)} y={582} start={w(1, 'seventy')} size={48} color={GRN}>50–70</Label>
      <Label x={SX(110) + 30} y={582} start={w(1, 'one hundred twenty', 0, 2)} size={48} color={GRN}>100–120</Label>
      {/* overlaps */}
      <Band x0={SX0} x1={SX1} a={0} b={20} lo={0} hi={300} y1={BAND_Y1} y2={BAND_Y2} start={w(2, 'both')} />
      {cnt(0, '20', w(2, 'twenty', 1))}
      <Band x0={SX0} x1={SX1} a={60} b={70} lo={0} hi={300} y1={BAND_Y1} y2={BAND_Y2} start={w(3, 'seventy')} />
      {cnt(1, '10', w(3, 'ten'))}
      <Box x={SX(120) - 62} y={(S1Y + S2Y + SH) / 2 - 62} w={124} h={124} start={w(3, 'light', 1)} end={INF} color={YEL} r={62} bw={8} />
      {cnt(2, '0', w(3, 'zero'), C.ink)}
      <Band x0={SX0} x1={SX1} a={200} b={205} lo={0} hi={300} y1={BAND_Y1} y2={BAND_Y2} start={w(4, 'five')} />
      {cnt(3, '5', w(4, 'five'))}
      <Band x0={SX0} x1={SX1} a={250} b={265} lo={0} hi={300} y1={BAND_Y1} y2={BAND_Y2} start={w(4, 'sixty-five')} />
      {cnt(4, '15', w(4, 'fifteen'))}
      <EqSplit x={SX0} y={756} size={64} gap={8} parts={[[T`20`, w(5, 'twenty')], [T`+\,10`, w(5, 'ten')], [T`+\,0`, w(5, 'zero')], [T`+\,5`, w(5, 'five')], [T`+\,15`, w(5, 'fifteen')], [T`=\,50`, w(5, 'fifty')]]} lastColor={GRN} />
      <Label x={SX(160)} y={676} start={at(scene, 4)} size={48} color={C.muted}>red</Label>
      <Chip x={1090} y={760} start={e5} color={VIO} soft size={48}>per 5 minutes</Chip>
    </>
  );
};

// ---------- sol1: answer ----------
const AX0 = 160, AX1 = 1760;
const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const AX = px(AX0, AX1, 0, 600);
  const end = lineEnd(scene, 1);
  const bands = [0, 300].flatMap((o) => OVL.filter((v) => v[1] > v[0]).map((v) => [v[0] + o, v[1] + o]));
  const braceP = ease(f, wd(scene, 0, 'two'), 16);
  return (
    <>
      <ChoiceRow x={60} y={130} size={52} greenAt={end} />
      <TStrip x0={AX0} x1={AX1} lo={0} hi={600} y={310} h={52} ph={[25, 5, 30]} start={4} reveal={[6, 40]} />
      <TStrip x0={AX0} x1={AX1} lo={0} hi={600} y={382} h={52} ph={[20, 5, 25]} start={4} reveal={[6, 40]} />
      {bands.map(([a, b]) => (
        <Band key={a} x0={AX0} x1={AX1} a={a} b={b} lo={0} hi={600} y1={302} y2={442} start={26} />
      ))}
      <Box x={AX(300) - 3} y={282} w={6} h={176} start={20} color={C.ink} bw={3} r={3} />
      <Label x={AX1 - 50} y={452} start={wd(scene, 0, 'ten')} size={48} color={C.ink}>10 min</Label>
      <div style={{ position: 'absolute', left: AX0, top: 520, width: (AX1 - AX0) * braceP, height: 40, boxSizing: 'border-box', borderLeft: `8px solid ${VIO}`, borderRight: `8px solid ${VIO}`, borderBottom: `8px solid ${VIO}`, borderRadius: '0 0 24px 24px', opacity: braceP }} />
      <Label x={960} y={568} start={wd(scene, 0, 'two')} size={64} weight={900} color={VIO}>2 repeats</Label>
      <EqSplit x={960} y={676} center size={80} parts={[[T`50 \times 2 =`, L2 + 2], [T`100`, wd(scene, 1, 'hundred', 0, 0, 2)]]} lastColor={GRN} />
      <Chip x={1290} y={684} start={wd(scene, 1, 'seconds')} color={GRN} size={72}>100 seconds</Chip>
      <Confetti x={1500} y={560} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2: slide the green bar ----------
const BX0 = 260;
const BPS = 1400 / 60; // minute bar px per second
const BX = (t: number) => BX0 + t * BPS;
const MinuteBar: React.FC<{ y: number; start: number; end?: number; h?: number; showGhost?: boolean; x0?: number; pps?: number }> = ({ y, start, end = INF, h = 56, showGhost = true, x0 = BX0, pps = BPS }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const X = (t: number) => x0 + t * pps;
  const clipR = 1880;
  const seg = (a: number, b: number, c: string, o = 1, key = '') => <div key={key} style={{ position: 'absolute', left: X(a) - x0, top: 0, width: Math.min(X(b), clipR) - X(a), height: h, background: c, opacity: o }} />;
  return (
    <div style={{ position: 'absolute', left: x0, top: y, width: clipR - x0, height: h, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {seg(0, 25, GRN, 1, 'g')}
      {seg(25, 30, YEL, 0.9, 'y')}
      {seg(30, 60, RED, 0.35, 'r')}
      {showGhost && seg(60, 90, GRN, 0.4, 'gh')}
    </div>
  );
};
const interval = (a: number, b: number, c: number, d: number) => [Math.max(a, c), Math.min(b, d)] as [number, number];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, k = 0, off = 0) => wd(scene, i, p, n, k, off);
  const L4 = at(scene, 3), L8 = at(scene, 7);
  // --- stage A: Light 2's greens every 50 s, where is light 1 in its loop? ---
  const DX = (i: number) => 260 + i * 290;
  const dotStart = [w(0, 'fifty', 0, 0, -50), w(0, 'fifty', 0, 0, -30), w(0, 'fifty', 0, 0, -8), w(0, 'time', 0, 0, -12), w(0, 'time', 0, 0, -6), w(0, 'time')];
  const vals = ['', '50', '40', '30', '20', '10'];
  const valAt = [0, w(1, 'fifty', 1), w(1, 'forty'), w(2, 'thirty'), w(2, 'twenty'), w(2, 'ten')];
  // --- stage B: slide ---
  const starts = [0, 10, 20, 30, 40, 50];
  const slideT = [w(4, 'zero'), w(4, 'ten'), w(4, 'twenty'), w(4, 'thirty'), w(4, 'forty'), w(4, 'fifty')];
  const ovT = [w(5, 'twenty'), w(5, 'fifteen'), w(5, 'five'), w(5, 'zero'), w(5, 'zero', 1), w(5, 'ten')];
  const ov = [20, 15, 5, 0, 0, 10];
  const L6s = at(scene, 5), L7s = at(scene, 6);
  // current dock index
  let dock = -1;
  if (f >= L6s) {
    ov.forEach((_, k) => { if (f >= ovT[k] - 6) dock = k; });
  } else slideT.forEach((t, k) => { if (f >= t - 4) dock = k; });
  const barX = dock >= 0 ? BX(starts[dock]) : BX(0);
  const bS = starts[Math.max(dock, 0)];
  const ovr = [interval(bS, bS + 20, 0, 25), interval(bS, bS + 20, 60, 85)].filter(([a, b]) => b > a);
  return (
    <>
      {/* stage A */}
      <Win from={0} to={L4}>
        <Chip x={100} y={150} start={0} color={TEAL} size={48}>Light 2 turns green</Chip>
        <div style={{ position: 'absolute', left: DX(0), top: 330, width: DX(5) - DX(0), height: 8, background: MET, borderRadius: 4, opacity: ease(f, 0, 14) }} />
        {[0, 1, 2, 3, 4, 5].map((i) => f >= dotStart[i] && (
          <div key={i} style={{ position: 'absolute', left: DX(i) - 20, top: 314, width: 40, height: 40, borderRadius: '50%', background: TEAL, transform: `scale(${pop(f, dotStart[i])})` }} />
        ))}
        <Label x={880} y={160} start={w(0, 'every')} size={48} color={TEAL}>every 50 s</Label>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Label key={i} x={DX(i)} y={262} start={dotStart[i]} size={48} color={MET}>{`${i * 50} s`}</Label>
        ))}
        {[1, 2, 3, 4, 5].map((i) => (
          <Label key={i} x={DX(i)} y={375} start={valAt[i]} size={60} weight={900} color={VIO}>{vals[i]}</Label>
        ))}
        <Label x={DX(0)} y={375} start={w(0, 'where')} size={48} color={VIO}>0 s in</Label>
        <Label x={960} y={560} start={w(0, 'where')} size={48} color={VIO}>Light 1: how many seconds into its loop?</Label>
        {[1, 2, 3, 4].map((i) => (
          <Label key={i} x={(DX(i) + DX(i + 1)) / 2} y={465} start={i === 1 ? w(2, 'each') + 10 : w(2, 'time') + 4 + i * 10} size={52} weight={900} color={RED}>−10</Label>
        ))}
        <Chip x={960} y={650} center start={w(2, 'each')} color={VIO} soft size={56}>−10 each time</Chip>
      </Win>
      {/* stage B */}
      <Win from={L4 - 2}>
        <Label x={960} y={130} start={L4} end={L8} size={56} weight={900} color={VIO}>Light 1: one minute</Label>
        {LCHIP(1, 30, 268, w(3, 'light'), L8 + 60)}
        <MinuteBar y={270} start={w(3, 'one')} end={INF} />
        <Label x={BX(0)} y={332} start={w(3, 'zero')} size={48} color={GRN}>0</Label>
        <Label x={BX(25)} y={332} start={w(3, 'twenty-five')} size={48} color={GRN}>25</Label>
        {LCHIP(2, 30, 440, w(4, 'light'))}
        {/* ghosts + start labels */}
        {starts.map((s, k) => (
          <div key={k}>
            <div style={{ position: 'absolute', left: BX(s) - 3, top: 438, width: 6, height: f >= slideT[k] ? 64 : 0, background: TEAL, opacity: 0.4 }} />
            <Label x={BX(s)} y={510} start={slideT[k]} size={48} color={TEAL}>{s}</Label>
          </div>
        ))}
        {f >= slideT[0] - 4 && (
          <div style={{ position: 'absolute', left: barX, top: 440, width: Math.min(barX + 20 * BPS, 1880) - barX, height: 56, background: TEAL, borderRadius: 10, opacity: 0.92 * ease(f, slideT[0] - 4, 8), boxShadow: '0 4px 14px rgba(12,194,129,0.4)' }}>
            <span style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', color: '#fff', fontSize: 48, fontWeight: 900, lineHeight: '56px' }}>20</span>
          </div>
        )}
        {/* overlap highlight on the current dock */}
        {f >= L6s && dock >= 0 && f < L7s + 150 && ovr.map(([a, b], i) => (
          <div key={i} style={{ position: 'absolute', left: BX(a), top: 262, width: Math.min(BX(b), 1880) - BX(a), height: 244, border: `5px solid ${YEL}`, boxSizing: 'border-box', borderRadius: 8, background: 'rgba(245,179,10,0.18)', opacity: dock === 5 ? 0.7 + 0.3 * Math.sin(f / 4) : 1 }} />
        ))}
        {starts.map((s, k) => (
          <Label key={k} x={BX(s)} y={590} start={ovT[k]} size={60} weight={900} color={ov[k] === 0 ? C.muted : TEAL}>{ov[k]}</Label>
        ))}
        <Label x={1620} y={205} start={w(5, 'spills')} end={L7s} size={48} color={GRN}>the next green!</Label>
        <EqSplit x={160} y={672} size={60} gap={8} parts={[[T`20`, w(6, 'they')], [T`+\,15`, w(6, 'they')], [T`+\,5`, w(6, 'they')], [T`+\,0`, w(6, 'they')], [T`+\,0`, w(6, 'they')], [T`+\,10`, w(6, 'they')], [T`=\,50`, w(6, 'fifty')]]} lastColor={GRN} />
        <EqSplit x={160} y={762} size={64} parts={[[T`50 \times 2 =`, w(6, 'twice')], [T`100`, w(6, 'one hundred')]]} lastColor={GRN} />
        <Chip x={960} y={140} center start={L8} color={VIO} size={52}>starts make a tidy list: 10 s apart</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TRAP_X = [140, 520, 900, 1280];
const TRAPS = [['A', '50'], ['E', '200'], ['D', '120'], ['B', '80']];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, k = 0, off = 0) => wd(scene, i, p, n, k, off);
  const ls = [at(scene, 0), at(scene, 1), at(scene, 3), at(scene, 5)];
  const le = [at(scene, 1), at(scene, 3), at(scene, 5), scene.frames];
  const strikeAt = [lineEnd(scene, 0), lineEnd(scene, 2), lineEnd(scene, 4), lineEnd(scene, 6)];
  const SX0_ = 300, SX1_ = 1800;
  const Z = px(SX0_, SX1_, 0, 120);
  const Z2 = px(SX0_, SX1_, 50, 85);
  const MB = px(300, 1700, 0, 60);
  return (
    <>
      {TRAPS.map(([l, v], k) => {
        const act = f >= ls[k] - 4 && f < le[k];
        const tw = 250;
        return (
          <div key={l}>
            <div style={{ position: 'absolute', left: TRAP_X[k], top: 118, width: tw, height: 72, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${RED}`, background: '#fff', color: RED, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: f < ls[k] - 4 ? 0.35 : act ? 1 : 0.4 }}>
              <span>{l}</span><span>{v}</span>
            </div>
            <Strike x={TRAP_X[k] + 20} y={150} w={tw - 40} start={strikeAt[k]} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 60, top: 215, width: 1800, height: 600, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {/* A: 50 = one repeat */}
      <Win from={ls[0]} to={le[0]}>
        <EqSplit x={110} y={245} size={60} parts={[[T`50 = \text{one }5\text{-minute repeat}`, w(0, 'only')]]} />
        <Box x={160} y={430} w={800} h={80} start={w(0, 'one')} color={TEAL} fill="rgba(12,194,129,0.35)" r={8} />
        <Box x={960} y={430} w={800} h={80} start={w(0, 'ten')} color={RED} dashed r={8} />
        <Label x={560} y={530} start={w(0, 'five-minute')} size={52} color={TEAL}>5 minutes</Label>
        <Label x={1360} y={530} start={w(0, 'ten')} size={64} weight={900} color={RED}>10 minutes!</Label>
      </Win>
      {/* E: 200 */}
      <Win from={ls[1]} to={le[1]}>
        <EqSplit x={110} y={245} size={64} parts={[[T`20`, w(1, 'twenty')], [T`\times 10`, w(1, 'ten')], [T`= 200`, w(1, 'times')]]} />
        <Label x={720} y={252} start={w(1, 'restart')} size={52} color={RED} center={false}>restart every minute?</Label>
        <Strike x={715} y={290} w={520} start={strikeAt[1]} />
        <div style={{ opacity: f >= at(scene, 2) ? 1 : 0 }}>
          {LCHIP(1, 40, 395, at(scene, 2))}
          {LCHIP(2, 40, 505, at(scene, 2))}
          <TStrip x0={SX0_} x1={SX1_} lo={0} hi={120} y={400} h={56} ph={[25, 5, 30]} start={at(scene, 2)} />
          <TStrip x0={SX0_} x1={SX1_} lo={0} hi={120} y={510} h={56} ph={[20, 5, 25]} start={at(scene, 2)} />
          <Label x={Z(50)} y={580} start={w(2, 'fifty')} size={48}>50</Label>
          <Box x={Z(60) - 3} y={380} w={6} h={210} start={w(2, 'sixty')} color={C.ink} dashed bw={4} r={2} />
          <Label x={Z(60) + 6} y={580} start={w(2, 'sixty')} size={48}>60</Label>
          <Box x={Z(50)} y={645} w={Z(60) - Z(50)} h={30} start={w(2, 'ten')} color={RED} bw={6} r={4} />
          <Label x={(Z(50) + Z(60)) / 2} y={690} start={w(2, 'ten')} size={56} weight={900} color={RED}>10 s</Label>
        </div>
      </Win>
      {/* D: 120 */}
      <Win from={ls[2]} to={le[2]}>
        <EqSplit x={110} y={245} size={64} parts={[[T`20`, w(3, 'twenty')], [T`\times 6`, w(3, 'six')], [T`= 120`, w(3, 'times')]]} />
        <Label x={740} y={252} start={w(3, 'restart')} size={52} color={RED} center={false}>restart together every 100 s?</Label>
        <Strike x={735} y={290} w={800} start={strikeAt[2]} />
        <div style={{ opacity: f >= at(scene, 4) ? 1 : 0 }}>
          {LCHIP(1, 30, 442, at(scene, 4))}
          <MinuteBar y={445} start={at(scene, 4)} showGhost={false} x0={300} pps={1400 / 60} />
          <Box x={MB(40) - 4} y={410} w={8} h={130} start={w(4, 'forty')} color={C.ink} bw={4} r={3} />
          <EqSplit x={960} y={575} center size={60} parts={[[T`t = 100`, w(4, 'one hundred')], [T`\to\;40\text{ s in:}`, w(4, 'forty')], [T`\textcolor{#ef4343}{\text{red}}`, w(4, 'red')]]} />
        </div>
      </Win>
      {/* B: 80 */}
      <Win from={ls[3]} to={le[3]}>
        <EqSplit x={110} y={245} size={64} parts={[[T`40`, w(5, 'forty')], [T`\times 2`, w(5, 'times')], [T`= 80`, w(5, 'two')]]} />
        <EqSplit x={720} y={252} size={52} color={RED} gap={10} parts={[[W('missed 60'), w(5, 'sixty')], [W('to 70'), w(5, 'seventy')]]} />
        <Strike x={715} y={290} w={380} start={strikeAt[3]} />
        <div style={{ opacity: f >= at(scene, 6) ? 1 : 0 }}>
          {LCHIP(1, 30, 400, at(scene, 6))}
          {LCHIP(2, 30, 520, at(scene, 6))}
          <TStrip x0={SX0_} x1={SX1_} lo={50} hi={85} y={405} h={56} ph={[25, 5, 30]} start={at(scene, 6)} />
          <TStrip x0={SX0_} x1={SX1_} lo={50} hi={85} y={525} h={56} ph={[20, 5, 25]} start={at(scene, 6)} />
          <Band x0={SX0_} x1={SX1_} a={60} b={70} lo={50} hi={85} y1={392} y2={594} start={w(6, 'into')} glow />
          <Box x={Z2(60) - 3} y={370} w={6} h={260} start={w(6, 'past')} color={C.ink} dashed bw={4} r={2} />
          <Label x={Z2(60)} y={640} start={w(6, 'past')} size={48}>60</Label>
          <Label x={Z2(77)} y={338} start={w(6, 'light', 1)} size={48} color={GRN}>Light 1's next green</Label>
          <Label x={Z2(60)} y={715} start={w(6, 'spills')} size={48} color={GRN}>Light 2's green spills over</Label>
        </div>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VBAR_X = 560;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, k = 0, off = 0) => wd(scene, i, p, n, k, off);
  const frz = f >= at(scene, 1) && f <= w(1, 'zero') + 30;
  const lampA = (g: number, y: number, r: number): Lamp => (frz ? 'g' : lampAt((f / 30) * 6, g, y, r));
  return (
    <>
      <LightIcon x={400} y={170} scale={0.85} lit={lampA(20, 5, 15)} start={w(0, 'first')} />
      {LCHIP(1, 40, 245, w(0, 'first'))}
      <CycleBar x={VBAR_X} y={235} h={70} ph={[20, 5, 15]} starts={[w(0, 'twenty'), w(0, 'five', 0, 0, -6), w(0, 'fifteen')]} />
      <LightIcon x={400} y={390} scale={0.85} lit={lampA(15, 5, 10)} start={w(1, 'second')} />
      {LCHIP(2, 40, 465, w(1, 'second'))}
      <CycleBar x={VBAR_X} y={455} h={70} ph={[15, 5, 10]} starts={[w(1, 'fifteen'), w(1, 'five', 0, 0, -6), w(1, 'ten')]} />
      <Chip x={VBAR_X + 450} y={575} center start={w(1, 'zero')} color={GRN} size={52}>both green at 0</Chip>
      <Chip x={960} y={690} center start={w(2, 'six')} color={VIO} soft size={52}>first 6 minutes: both green for how many seconds?</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1230} variant />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, k = 0, off = 0) => wd(scene, i, p, n, k, off);
  const L3 = at(scene, 2), L5 = at(scene, 4), L4 = at(scene, 3);
  const end = lineEnd(scene, 5);
  // stage 1: rows + ticks (L1-L2)
  const TX = (s: number) => 260 + s * 12;
  // stage 2: 40-s bar
  const BXs = (t: number) => 260 + t * 30;
  const docks = [0, 30, 20, 10];
  const dockT = [w(2, 'zero'), w(2, 'thirty'), w(2, 'twenty'), w(2, 'ten')];
  const ovT = [w(3, 'fifteen'), w(3, 'five'), w(3, 'zero'), w(3, 'ten')];
  const ovv = [15, 5, 0, 10];
  let dk = -1;
  if (f >= L4) ovT.forEach((t, k) => { if (f >= t - 8) dk = k; });
  const bs = dk >= 0 ? docks[dk] : 0;
  const ovr = [interval(bs, bs + 15, 0, 20), interval(bs, bs + 15, 40, 60)].filter(([a, b]) => b > a);
  const AXX = px(160, 1760, 0, 360);
  const ax = ease(f, L5, 20);
  return (
    <>
      <Win from={0} to={L3}>
        <EqSplit x={160} y={140} size={64} parts={[[W('loops:'), w(0, 'loops')], [T`40\text{ s}`, w(0, 'forty')], [W('and'), w(0, 'and')], [T`30\text{ s}`, w(0, 'thirty')]]} />
        <EqSplit x={160} y={235} size={64} parts={[[T`\text{LCM}(40,\,30) =`, w(0, 'restart')], [T`120\text{ s}`, w(0, 'one hundred twenty')]]} lastColor={VIO} />
        <Label x={160} y={400} start={at(scene, 1)} size={48} color={TEAL} center={false}>Light 2 turns green at</Label>
        <div style={{ position: 'absolute', left: TX(0), top: 535, width: TX(90) - TX(0), height: 8, background: MET, borderRadius: 4, opacity: ease(f, at(scene, 1), 12) }} />
        {[0, 30, 60, 90].map((s, i) => {
          const t = [w(1, 'zero'), w(1, 'thirty'), w(1, 'sixty'), w(1, 'ninety')][i];
          return (
            <div key={s}>
              {f >= t && <div style={{ position: 'absolute', left: TX(s) - 20, top: 519, width: 40, height: 40, borderRadius: '50%', background: TEAL, transform: `scale(${pop(f, t)})` }} />}
              <Label x={TX(s)} y={580} start={t} size={60} weight={900} color={TEAL}>{s}</Label>
            </div>
          );
        })}
      </Win>
      <Win from={L3 - 2} to={L5}>
        <Label x={960} y={130} start={w(2, 'forty-second')} size={56} weight={900} color={VIO}>Light 1: a 40 s loop</Label>
        {LCHIP(1, 40, 360, L3)}
        <div style={{ position: 'absolute', left: BXs(0), top: 360, width: 1880 - BXs(0), height: 56, opacity: ease(f, L3, 10) }}>
          {[[0, 20, GRN, 1], [20, 25, YEL, 0.9], [25, 40, RED, 0.35], [40, 60, GRN, 0.4]].map(([a, b, c, o], i) => (
            <div key={i} style={{ position: 'absolute', left: BXs(a as number) - 260, top: 0, width: Math.min(BXs(b as number), 1880) - BXs(a as number), height: 56, background: c as string, opacity: o as number }} />
          ))}
        </div>
        {docks.map((s, k) => (
          <Label key={k} x={BXs(s)} y={500} start={dockT[k]} size={52} weight={900} color={TEAL}>{s}</Label>
        ))}
        {f >= L4 && (
          <div style={{ position: 'absolute', left: BXs(bs), top: 290, width: 15 * 30, height: 56, background: TEAL, borderRadius: 10, opacity: 0.92, boxShadow: '0 4px 14px rgba(12,194,129,0.4)' }}>
            <span style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', color: '#fff', fontSize: 48, fontWeight: 900, lineHeight: '56px' }}>15</span>
          </div>
        )}
        {f >= L4 && dk >= 0 && ovr.map(([a, b], i) => (
          <div key={i} style={{ position: 'absolute', left: BXs(a), top: 282, width: Math.min(BXs(b), 1880) - BXs(a), height: 144, border: `5px solid ${YEL}`, boxSizing: 'border-box', borderRadius: 8, background: 'rgba(245,179,10,0.18)' }} />
        ))}
        {docks.map((s, k) => (
          <Label key={k} x={BXs(s)} y={570} start={ovT[k]} size={60} weight={900} color={ovv[k] === 0 ? C.muted : TEAL}>{ovv[k]}</Label>
        ))}
        <EqSplit x={160} y={680} size={64} gap={8} parts={[[T`15`, w(3, 'fifteen')], [T`+\,5`, w(3, 'five')], [T`+\,0`, w(3, 'zero')], [T`+\,10`, w(3, 'ten')], [T`=\,30`, w(3, 'thirty')]]} lastColor={GRN} />
        <Chip x={1090} y={684} start={w(3, 'two')} color={VIO} soft size={48}>per 2 minutes</Chip>
      </Win>
      <Win from={L5}>
        <TStrip x0={160} x1={1760} lo={0} hi={360} y={330} h={56} ph={[20, 5, 15]} start={L5} reveal={[L5, L5 + 25]} />
        <TStrip x0={160} x1={1760} lo={0} hi={360} y={400} h={56} ph={[15, 5, 10]} start={L5} reveal={[L5, L5 + 25]} />
        {[0, 1, 2].map((k) => <Box key={k} x={AXX(120 * k)} y={318} w={6} h={150} start={L5} color={C.ink} bw={3} r={2} />)}
        <Label x={AXX(360)} y={475} start={w(4, 'six')} size={48}>6 min</Label>
        <div style={{ position: 'absolute', left: 160, top: 530, width: 1600 * ax, height: 40, boxSizing: 'border-box', borderLeft: `8px solid ${VIO}`, borderRight: `8px solid ${VIO}`, borderBottom: `8px solid ${VIO}`, borderRadius: '0 0 24px 24px', opacity: ax }} />
        <Label x={960} y={580} start={w(4, 'three')} size={64} weight={900} color={VIO}>3 repeats</Label>
        <EqSplit x={160} y={690} size={80} parts={[[T`30 \times 3 =`, at(scene, 5) + 2], [T`90`, w(5, 'ninety')]]} lastColor={GRN} />
        <Chip x={900} y={702} start={w(5, 'seconds')} color={GRN} size={72}>90 seconds</Chip>
        <Confetti x={1500} y={600} start={end} seed={7} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const steps: [string, string, number][] = [
    ['1. When does the pattern repeat? (LCM)', VIO, wd(scene, 0, 'find')],
    ['2. Count the overlap in one repeat', TEAL, wd(scene, 0, 'count')],
    ['3. Multiply', GRN, wd(scene, 0, 'then')],
  ];
  return (
    <>
      {steps.map(([t, c, s], i) => (
        <div key={i} style={{ position: 'absolute', left: 160, top: 220 + i * 170, width: 1600, boxSizing: 'border-box', background: '#fff', border: `6px solid ${c}`, borderRadius: 30, padding: '20px 40px', fontSize: 64, fontWeight: 900, color: c, opacity: ease(f, s, 10) * (1 - ease(f, L2 + 380, 7)), transform: `translateY(${(1 - ease(f, s, 12)) * 24}px)` }}>
          {t}
        </div>
      ))}
      <SignOff start={at(scene, 1, 0.1)} text="Catch you on the green!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-repeat': SolRepeat,
  'sol1-windows': SolWindows,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the two lights and their (off-scale) loop bars. No answer, no choices.
const TBar: React.FC<{ ph: [number, number, number]; w: number }> = ({ ph, w }) => {
  const tot = ph[0] + ph[1] + ph[2];
  return (
    <div style={{ display: 'flex', width: w, height: 64, borderRadius: 14, overflow: 'hidden', border: '4px solid #fff', boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>
      {ph.map((v, i) => (
        <div key={i} style={{ width: (w * v) / tot, background: SEGC[i], display: 'flex', alignItems: 'center', justifyContent: 'center', color: i === 1 ? '#3a2a00' : '#fff', fontSize: i === 1 ? 0 : 40, fontWeight: 900 }}>{v}</div>
      ))}
    </div>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Do They', <span key="u" style={{ color: RED }}>Line Up?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      {[0, 1].map((k) => (
        <div key={k} style={{ position: 'absolute', left: k * 340, top: 0, width: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
          <div style={{ width: 130, height: 320, background: '#2b2f3a', borderRadius: 40, boxShadow: '0 10px 30px rgba(30,40,80,0.3)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-around', padding: '14px 0' }}>
            {(['r', 'y', 'g'] as Lamp[]).map((l) => (
              <div key={l} style={{ width: 84, height: 84, borderRadius: '50%', background: l === 'g' ? GRN : '#454b5a', boxShadow: l === 'g' ? `0 0 40px ${GRN}` : 'none' }} />
            ))}
          </div>
          <TBar ph={k === 0 ? [25, 5, 30] : [20, 5, 25]} w={k === 0 ? 300 : 300} />
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
