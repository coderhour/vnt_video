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

export const SLUG = '2026-12-28-digit-sums-by-eleven-twice';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
/** Hyphenated words ("ninety-nine") become two tokens at the same frame. */
const WS = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []).flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json); `skip` = which word of the phrase. */
const wd = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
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
const W = (t: string) => <span style={{ fontSize: 52 }}>{t}</span>;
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
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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


// ---------- the odometer ----------
type Key = [number, string, boolean?]; // frame, new digit, flash purple while it rolls
type Wheel = { d: string; keys?: Key[]; purple?: boolean; pr?: [number, number] };
const WW = 110, WH = 140, WG = 6, PAD = 12;
const owOf = (n: number) => n * WW + (n - 1) * WG + 2 * PAD;
const OH = WH + 2 * PAD; // 164
/** Wheels from a string ('?' = unknown wheel); keys per wheel index; wheels that stay purple; purple frame ranges. */
const Ws = (s: string, keys: Record<number, Key[]> = {}, purple: number[] = [], pr: Record<number, [number, number]> = {}): Wheel[] =>
  s.split('').map((d, i) => ({ d, keys: keys[i], purple: purple.includes(i), pr: pr[i] }));
const curDigit = (w: Wheel, f: number) => {
  let d = w.d, prev = w.d, t = 999, flash = false;
  for (const [fr, nd, fl] of w.keys ?? []) {
    if (f >= fr) { prev = d; d = nd; t = f - fr; flash = !!fl; }
  }
  return { d, prev, t, flash };
};
const wheelX = (cx: number, scale: number, i: number, n = 7) => cx - (owOf(n) * scale) / 2 + scale * (PAD + i * (WW + WG) + WW / 2);

const Odo: React.FC<{ cx: number; y: number; scale?: number; wheels: Wheel[]; start?: number; end?: number; pulse?: [number, number] }> = ({ cx, y, scale = 1, wheels, start = 0, end = INF, pulse }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cur = wheels.map((w) => curDigit(w, f));
  const pz = pulse && f >= pulse[0] && f < pulse[1] ? 1 + 0.1 * Math.abs(Math.sin((f - pulse[0]) / 6)) : 1;
  return (
    <div style={{ position: 'absolute', left: cx - (owOf(wheels.length) * scale) / 2, top: y, width: owOf(wheels.length), height: OH, boxSizing: 'border-box', padding: PAD, display: 'flex', gap: WG, background: '#1d1f27', borderRadius: 28, boxShadow: '0 8px 22px rgba(30,40,80,0.25)', transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {wheels.map((w, i) => {
        const c = cur[i];
        const lead = c.d === '0' && cur.slice(0, i).every((x) => x.d === '0') && (i < wheels.length - 1 || wheels.length === 7);
        const rolling = c.t < 8;
        const p = rolling ? ease(f, f - c.t, 8) : 1;
        const hot = w.purple || (w.pr !== undefined && f >= w.pr[0] && f < w.pr[1]) || (c.flash && c.t < 40);
        const unk = c.d === '?';
        const bg = hot ? VIO : '#333';
        const style: React.CSSProperties = { position: 'absolute', left: 0, right: 0, height: WH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, color: '#fff' };
        return (
          <div key={i} style={{ position: 'relative', width: WW, height: WH, overflow: 'hidden', borderRadius: 14, background: bg, boxSizing: 'border-box', border: unk ? `5px solid ${AMB}` : '5px solid transparent', boxShadow: unk ? `0 0 ${14 + 10 * Math.sin(f / 5)}px ${AMB}` : 'none', opacity: lead ? 0.35 : 1, transform: unk ? `scale(${pz})` : undefined }}>
            {rolling && <div style={{ ...style, top: -p * WH }}>{c.prev}</div>}
            <div style={{ ...style, top: rolling ? (1 - p) * WH : 0, color: unk ? AMB : '#fff' }}>{c.d}</div>
          </div>
        );
      })}
    </div>
  );
};

/** "digit sum = N" pill under / beside an odometer: values by frame (null hides). Green with a tick when N is a multiple of mod. */
const Sum: React.FC<{ x: number; y: number; vals: [number, number | null][]; mod: number; center?: boolean }> = ({ x, y, vals, mod, center = false }) => {
  const f = useCurrentFrame();
  let cur: [number, number | null] | null = null;
  for (const v of vals) if (f >= v[0]) cur = v;
  if (!cur || cur[1] === null) return null;
  const n = cur[1];
  const ok = n % mod === 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, pop(f, cur[0]))})`, whiteSpace: 'nowrap', background: ok ? OK : NEU, color: ok ? '#fff' : C.ink, borderRadius: 999, padding: '6px 30px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      digit sum = {n}{ok ? ' ✓' : ''}
    </div>
  );
};

const NLabel: React.FC<{ x: number; y: number; start?: number; end?: number; plus?: boolean }> = ({ x, y, start = 0, end = INF, plus = false }) => (
  <Label x={x} y={y} start={start} end={end} size={56} weight={900} color={C.ink}>
    <Tex tex={plus ? 'n + 1' : 'n'} size={56} />
  </Label>
);
const Q7 = Ws('???????');
const ocy = (y: number, sc: number) => y + (OH * sc) / 2 - 34; // label y for an odometer at y

// ---------- question card and the five choice chips ----------
const CHOICES = ['199,999', '289,999', '1,999,999', '2,899,999', '3,799,999'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const N = (sz: number) => <Tex tex="n" size={sz} />;
const N1 = (sz: number) => <Tex tex="n + 1" size={sz} />;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      What is the {mk(m1, <>smallest positive integer {N(sz)}</>)} such that the {mk(m2, <>digit sums of {N(sz)} and of {N1(sz)}</>)} are both {mk(m3, 'divisible by 11')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; wrap?: number }> = ({ x, y, pulses = [], greenAt = INF, wrap }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: wrap ? 'wrap' : 'nowrap', width: wrap, gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- drop ladder ----------
type LRow = { label: string; v: string; at: number; mark?: [number, 'x' | 'ok']; faint?: boolean };
const LX = 1370;
const LY = (i: number) => 235 + i * 88;
const Ladder: React.FC<{ rows: LRow[]; headAt: number; end?: number; head?: string; h?: number }> = ({ rows, headAt, end = INF, head = 'wheels reset → drop', h = 685 }) => {
  const f = useCurrentFrame();
  if (f < headAt || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, headAt, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: LX - 30, top: 150, width: 530, height: h, borderRadius: 28, background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: LX, top: 166, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{head}</div>
      {rows.map((r, i) => {
        if (f < r.at) return null;
        const m = r.mark && f >= r.mark[0] ? r.mark[1] : null;
        const col = m === 'x' ? RED : m === 'ok' ? OK : C.ink;
        return (
          <div key={i} style={{ position: 'absolute', left: LX, top: LY(i), whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color: col, opacity: ease(f, r.at, 8) * (r.faint ? 0.6 : 1), transform: `translateX(${(1 - ease(f, r.at, 10)) * 20}px)` }}>
            {r.label} → {r.v}
            {m && <span style={{ marginLeft: 16, display: 'inline-block', transform: `scale(${pop(f, r.mark![0])})` }}>{m === 'x' ? '✗' : '✓'}</span>}
          </div>
        );
      })}
    </div>
  );
};

const Banner: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 380, top: y - 90, width: 760, height: 180, borderRadius: 40, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1250} y={150} />
    <ChoiceRow x={60} y={405} wrap={1100} />
    <NLabel x={150} y={ocy(625, 0.6)} />
    <Odo cx={620} y={625} scale={0.6} wheels={Q7} />
    <NLabel x={150} y={ocy(738, 0.6)} plus />
    <Odo cx={620} y={738} scale={0.6} wheels={Q7} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, 188, 14);
  const lerp = (a: number, b: number) => a + (b - a) * p;
  const sc = lerp(0.8, 0.6), cx = lerp(900, 520), y1 = lerp(200, 150), y2 = lerp(420, 265);
  const pillAt = wd(scene, 0, 'multiples');
  const tk = wd(scene, 0, 'ticks');
  return (
    <>
      <Odo cx={cx} y={y1} scale={sc} wheels={Q7} />
      <Odo cx={cx} y={y2} scale={sc} wheels={Q7} start={6} />
      <NLabel x={lerp(465, 165)} y={ocy(y1, sc)} />
      <NLabel x={lerp(465, 165)} y={ocy(y2, sc)} plus />
      <Chip x={lerp(1280, 790)} y={y1 + (OH * sc) / 2 - 36} start={pillAt} color={VIO} soft size={48}>digit sum ÷ 11 ?</Chip>
      <Chip x={lerp(1280, 790)} y={y2 + (OH * sc) / 2 - 36} start={pillAt + 8} color={VIO} soft size={48}>digit sum ÷ 11 ?</Chip>
      <Chip x={900} y={610} center start={tk} end={188} color={GRN} size={52}>+1 mile</Chip>
      <Win from={196}>
        <QCard w={1800} y={395} />
        <ChoiceRow x={60} y={590} />
      </Win>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wd(scene, 2, 'one hundred'), wd(scene, 2, 'two hundred'), wd(scene, 3, 'one million'), wd(scene, 3, 'two million'), wd(scene, 4, 'three million')];
  return (
    <>
      <Odo cx={520} y={150} scale={0.6} wheels={Q7} />
      <Odo cx={520} y={265} scale={0.6} wheels={Q7} />
      <NLabel x={165} y={ocy(150, 0.6)} />
      <NLabel x={165} y={ocy(265, 0.6)} plus />
      <Chip x={790} y={150 + 49 - 36} start={0} color={VIO} soft size={48}>digit sum ÷ 11 ?</Chip>
      <Chip x={790} y={265 + 49 - 36} start={0} color={VIO} soft size={48}>digit sum ÷ 11 ?</Chip>
      <QCard w={1800} y={395} m1={wd(scene, 0, 'smallest')} m2={wd(scene, 1, 'digit sums')} m3={wd(scene, 1, 'divisible')} />
      <ChoiceRow x={60} y={590} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const N2 = () => <Tex tex="n" size={48} />;
const Asked: SceneComponent = ({ scene }) => {
  const fourteen = wd(scene, 0, 'fourteen');
  return (
    <>
      <QCard w={1800} y={150} />
      <ChoiceRow x={60} y={345} />
      <NLabel x={150} y={ocy(470, 0.8)} start={wd(scene, 0, 'for')} />
      <Odo cx={640} y={470} scale={0.8} wheels={Ws('0000000', { 5: [[fourteen, '1']], 6: [[fourteen, '4']] })} start={wd(scene, 0, 'for')} />
      <EqSplit x={420} y={640} size={64} parts={[[T`1 + 4 =`, wd(scene, 0, 'one plus four')], [T`5`, wd(scene, 0, 'four five', 1)]]} lastColor={OK} />
      <Label x={1130} y={460} start={wd(scene, 1, 'n and')} w={740} center={false} size={48} color={C.ink}>digit sum of <N2 />: multiple of 11</Label>
      <Label x={1130} y={585} start={wd(scene, 1, 'next number')} w={740} center={false} size={48} color={C.ink}>digit sum of next number: multiple of 11</Label>
      <Chip x={1130} y={722} start={wd(scene, 1, 'smallest')} color={VIO} size={52}>smallest n</Chip>
    </>
  );
};

// ---------- solution 1: watch the nines roll ----------
const OX = 532, OS = 0.75, OY1 = 175, OY2 = 325;
const pillY = (y: number) => y + (OH * OS) / 2 - 37;
const Roll: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wd(scene, i, p, sk, off);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const fourteen = w(0, 'fourteen');
  const t59 = w(2, 'fifty nine'), t60 = w(2, 'sixty');
  const nW = Ws('0000000', { 5: [[fourteen, '1'], [t59, '5']], 6: [[fourteen, '4'], [t59, '9']] });
  const mW = Ws('0000000', {
    5: [[fourteen, '1'], [t59, '5'], [t60 + 3, '6']],
    6: [[fourteen, '4'], [w(0, 'fifteen'), '5'], [t59, '9'], [t60, '0', true]],
  });
  const o = w(0, 'odometer');
  return (
    <>
      <NLabel x={124} y={ocy(OY1, OS)} start={o} />
      <NLabel x={124} y={ocy(OY2, OS)} start={o} plus />
      <Odo cx={OX} y={OY1} scale={OS} wheels={nW} start={o} />
      <Odo cx={OX} y={OY2} scale={OS} wheels={mW} start={o} />
      <Sum x={867} y={pillY(OY1)} mod={11} vals={[[w(0, 'digit sum five', 2), 5], [L3, null], [w(2, 'fourteen'), 14]]} />
      <Sum x={867} y={pillY(OY2)} mod={11} vals={[[w(0, 'six'), 6], [L3, null], [w(2, 'six'), 6]]} />
      {/* L1: neighbours on a number line */}
      <Win from={L2} to={L3}>
        <Line22 scene={scene} />
        <Chip x={140} y={520} start={w(1, 'just')} color={GRN} size={52}>5 → 6: +1</Chip>
      </Win>
      {/* L3 */}
      <Chip x={wheelX(OX, OS, 6) - 70} y={480} start={w(3, 'cost nine', 1)} color={VIO} size={52}>−9</Chip>
      <Chip x={wheelX(OX, OS, 5) - 70} y={565} start={w(3, 'ticked up one', 2)} color={GRN} size={52}>+1</Chip>
      <EqSplit x={100} y={670} size={60} parts={[[T`14 - 6 =`, w(3, 'net')], [T`8`, w(3, 'eight')]]} lastColor={OK} />
      <Chip x={620} y={676} start={w(3, 'eight')} color={AMB} size={52}>down by 8</Chip>
      <Ladder rows={[]} headAt={w(3, 'down')} />
    </>
  );
};
const Line22: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 140, st = 50, y = 640;
  const px = (v: number) => x0 + v * st;
  const t5 = wd(scene, 1, 'digit'), t6 = wd(scene, 1, 'just', 0, 6), tm = wd(scene, 1, 'multiples');
  const lab = (v: number, at_: number, col = C.ink) => (
    <div key={v} style={{ position: 'absolute', left: px(v) - 25, top: y + 26, width: 50, textAlign: 'center', fontSize: 52, fontWeight: 900, color: col, opacity: ease(f, at_, 8) }}>{v}</div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: 22 * st, height: 8, borderRadius: 4, background: '#8d9ab3' }} />
      {Array.from({ length: 23 }, (_, v) => (
        <div key={v} style={{ position: 'absolute', left: px(v) - 2, top: y - 14, width: 4, height: 28, borderRadius: 2, background: '#8d9ab3' }} />
      ))}
      {[0, 11, 22].map((v) => f >= tm && (
        <div key={v} style={{ position: 'absolute', left: px(v) - 30, top: y - 30, width: 60, height: 60, boxSizing: 'border-box', borderRadius: '50%', border: `6px solid ${OK}`, transform: `scale(${pop(f, tm + v / 2)})` }} />
      ))}
      {f >= t5 && <div style={{ position: 'absolute', left: px(5) - 14, top: y - 14, width: 28, height: 28, borderRadius: '50%', background: VIO, transform: `scale(${pop(f, t5)})` }} />}
      {f >= t6 && <div style={{ position: 'absolute', left: px(6) - 14, top: y - 14, width: 28, height: 28, borderRadius: '50%', background: AMB, transform: `scale(${pop(f, t6)})` }} />}
      {lab(5, t5)}
      {lab(6, t6)}
      {[0, 11, 22].map((v) => lab(v, tm + v / 2, OK))}
    </div>
  );
};

// ---------- solution 1: the drops ----------
const Drops: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wd(scene, i, p, sk, off);
  const L2 = at(scene, 1), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const t199 = w(0, 'one hundred'), t200 = w(0, 'two hundred');
  const nW = Ws('0000059', { 4: [[t199, '1']], 5: [[t199, '9']] });
  const mW = Ws('0000060', {
    4: [[t199, '1'], [t200 + 6, '2']],
    5: [[t199, '9'], [t200 + 3, '0', true]],
    6: [[t199, '9'], [t200, '0', true]],
  });
  const no = w(5, 'no');
  const rows: LRow[] = [
    { label: '1 reset', v: '8', at: L2, mark: [w(5, 'eight', 0, 12), 'x'] },
    { label: '2 resets', v: '17', at: w(1, 'seventeen'), mark: [w(5, 'seventeen', 0, 12), 'x'] },
    { label: '3 resets', v: '26', at: w(2, 'twenty six'), mark: [w(5, 'twenty six', 0, 12), 'x'] },
    { label: '4 resets', v: '35', at: w(2, 'thirty five'), mark: [no, 'x'] },
    { label: '5 resets', v: '44', at: w(3, 'forty'), mark: [w(5, 'yes'), 'ok'] },
    { label: '16 resets', v: '…', at: w(6, 'sixteen'), faint: true, mark: [w(6, 'sixteen', 0, 14), 'ok'] },
  ];
  return (
    <>
      <NLabel x={124} y={ocy(OY1, OS)} start={0} />
      <NLabel x={124} y={ocy(OY2, OS)} start={0} plus />
      <Odo cx={OX} y={OY1} scale={OS} wheels={nW} />
      <Odo cx={OX} y={OY2} scale={OS} wheels={mW} />
      <Sum x={867} y={pillY(OY1)} mod={11} vals={[[w(1, 'nineteen'), 19]]} />
      <Sum x={867} y={pillY(OY2)} mod={11} vals={[[w(1, 'two'), 2]]} />
      <Ladder rows={rows} headAt={0} />
      <Win from={L2} to={at(scene, 2)}>
        <EqSplit x={100} y={500} size={60} parts={[[T`19 - 2 =`, w(1, 'a drop')], [T`17`, w(1, 'seventeen')]]} lastColor={OK} />
        <EqSplit x={100} y={590} size={60} parts={[[T`9 + 9 - 1 =`, w(1, 'costs nine', 1)], [T`17`, w(1, 'ticks')]]} />
      </Win>
      <Win from={L5} to={L6}>
        <div style={{ position: 'absolute', left: 90, top: 520, width: 1000, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 24, padding: '14px 30px', fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
          <div style={{ opacity: ease(useCurrentFrame(), w(4, 'both'), 10) }}>both sums are multiples of 11</div>
          <div style={{ color: VIO, opacity: ease(useCurrentFrame(), w(4, 'drop'), 10) }}>→ so is the drop between them</div>
        </div>
      </Win>
      <Win from={L6} to={L7}>
        <EqSplit x={100} y={560} size={60} parts={[[T`44 =`, w(5, 'forty')], [T`4 \times 11`, w(5, 'four times')]]} lastColor={OK} />
      </Win>
      <Label x={LX} y={LY(6)} start={w(6, 'far')} w={470} center={false} size={48} color={C.muted} weight={800}>far bigger</Label>
      <Chip x={100} y={560} start={w(6, 'five nines')} color={VIO} size={52}>n ends in 5 nines</Chip>
    </>
  );
};

// ---------- solution 1: the front digits ----------
const FX = 620, FS = 0.85, FY = 165;
const Front: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wd(scene, i, p, sk, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8);
  const t1 = w(3, 'wait'), clearAt = L5 + 24, nineAt = w(3, 'nine');
  const tEnd = wd(scene, 6, 'ninety nine', 1, 6, 1);
  const nW = Ws('??99999', {
    0: [[t1, '1'], [clearAt, '?'], [w(6, 'two'), '2']],
    1: [[t1 + 4, '9'], [clearAt, '?'], [w(6, 'eight'), '8']],
  }, [2, 3, 4, 5, 6], { 1: [nineAt, clearAt] });
  const tr = w(8, 'one');
  const m = Ws('2899999', {
    6: [[tr, '0', true]], 5: [[tr + 3, '0', true]], 4: [[tr + 6, '0', true]], 3: [[tr + 9, '0', true]], 2: [[tr + 12, '0', true]], 1: [[tr + 15, '9']],
  });
  const red = (s: string) => <span style={{ color: RED, fontWeight: 900 }}>{s}</span>;
  return (
    <>
      <NLabel x={150} y={ocy(FY, FS)} />
      <Odo cx={FX} y={FY} scale={FS} wheels={nW} pulse={[L6, L7]} />
      <Strike x={FX - 352} y={FY + 70} w={705} start={w(3, 'fifty three', 0, 12)} end={clearAt + 12} />
      <Sum x={FX} y={330} center mod={11} vals={[[w(0, 'forty five'), 45], [L4, null], [w(7, 'fifty five'), 55]]} />
      <Win from={w(0, 'forty five')} to={L3}>
        <Label x={FX} y={415} start={w(0, 'not')} size={48} color={C.muted} weight={800}>not a multiple of 11</Label>
      </Win>
      <Win from={w(0, 'add')} to={L2}>
        <EqSplit x={100} y={500} size={56} parts={[[T`9 + 9 + 9 + 9 + 9 =`, w(0, 'add')], [T`45`, w(0, 'forty five')]]} />
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={100} y={500} size={56} parts={[[T`45`, w(1, 'next')], [T`{}+ 10`, w(1, 'ten')], [T`= 55`, w(1, 'fifty five')]]} />
        <Chip x={620} y={500} start={w(1, 'fifty five')} color={OK} soft size={48}>multiple of 11</Chip>
      </Win>
      <Win from={L2} to={L4}>
        <Label x={100} y={600} start={w(1, 'more')} w={1250} center={false} size={48} color={C.muted} weight={800}>66 would need 21 more: at least 3 digits in front</Label>
      </Win>
      {/* L2: one digit is not enough, a pair that adds to 10 */}
      <Win from={L3} to={L4}>
        <EqSplit x={1050} y={190} size={56} parts={[[W('one digit: at most 9'), w(2, 'one digit')], [<span key="x" style={{ color: RED, fontWeight: 900 }}>✗</span>, w(2, 'nine')]]} />
        <EqSplit x={1050} y={300} size={60} parts={[[T`1 + 9 =`, w(2, 'smallest')], [T`10`, w(2, 'ten')]]} />
        <Chip x={1050} y={410} start={w(2, 'nineteen')} color={VIO} soft size={52}>19 ?</Chip>
      </Win>
      {/* L3: the nine joins the row */}
      <Win from={L4} to={L5}>
        <Chip x={1050} y={190} start={w(3, 'six')} color={VIO} size={52}>6 nines</Chip>
        <EqSplit x={1050} y={300} size={60} parts={[[T`54 - 1 =`, w(3, 'reset')], [T`53`, w(3, 'fifty three')], [red('✗'), w(3, 'fifty three', 0, 14)]]} />
      </Win>
      {/* L4: 19 out, 28 in */}
      <Win from={L5} to={L6}>
        <EqSplit x={1050} y={190} size={60} parts={[[T`19`, w(4, 'nine')], [red('✗'), w(4, 'nine', 0, 8)]]} />
        <EqSplit x={1050} y={300} size={60} parts={[[T`28`, w(4, 'twenty eight')], [T`\quad 2 + 8 = 10`, w(4, 'twenty eight', 1)]]} lastColor={OK} />
      </Win>
      <ChoiceRow x={60} y={742} greenAt={tEnd + 18} />
      <Banner x={1440} y={330} value="2,899,999" start={tEnd + 18} />
      <Confetti x={1440} y={330} start={tEnd + 18} seed={5} />
      <Chime start={lineEnd(scene, 6)} />
      <Win from={L8} to={L9}>
        <EqSplit x={100} y={500} size={56} parts={[[T`2 + 8`, w(7, 'two')], [T`{}+ 45 =`, w(7, 'forty five')], [T`55`, w(7, 'fifty five')], [<span key="ok" style={{ color: OK, fontWeight: 900 }}>✓</span>, w(7, 'multiple')]]} />
      </Win>
      {/* L8: add one */}
      <NLabel x={150} y={ocy(450, FS)} start={L9} plus />
      <Odo cx={FX} y={450} scale={FS} wheels={m} start={L9} />
      <Sum x={FX} y={615} center mod={11} vals={[[w(8, 'eleven'), 11]]} />
    </>
  );
};

// ---------- solution 2: remainders ----------
const CXc = 520, CYc = 440, CR = 215, NP = 11;
const ang = (k: number) => ((-90 + (360 / NP) * k) * Math.PI) / 180;
type Step = [number, string, string]; // frame of the move, colour, label
const Clock: React.FC<{ keys: [number, number, number][]; steps: Step[]; centerTxt: [number, number, string, string][]; flash?: number; start: number; capAt: number; labAt: number }> = ({ keys, steps, centerTxt, flash = INF, start, capAt, labAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  let k = 0;
  for (const [fr, tgt] of keys) if (f >= fr) k = tgt;
  for (let i = 0; i < keys.length; i++) {
    const [fr, tgt, dur] = keys[i];
    const prev = i === 0 ? 0 : keys[i - 1][1];
    if (f >= fr && f < fr + dur) { k = prev + (tgt - prev) * ease(f, fr, dur); }
  }
  const a = ang(k);
  const fl = f >= flash ? Math.max(0, 1 - (f - flash) / 30) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: CXc - CR, top: CYc - CR, width: 2 * CR, height: 2 * CR, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: `14px solid ${fl > 0 ? OK : '#cfd4e2'}`, boxShadow: `0 6px 24px rgba(30,40,80,0.08), 0 0 ${fl * 40}px ${OK}` }} />
      {Array.from({ length: NP }, (_, j) => (
        <div key={j}>
          <div style={{ position: 'absolute', left: CXc + CR * Math.cos(ang(j)) - 10, top: CYc + CR * Math.sin(ang(j)) - 10, width: 20, height: 20, borderRadius: '50%', background: j === 0 ? OK : '#8d9ab3' }} />
          <div style={{ position: 'absolute', left: CXc + (CR + 58) * Math.cos(ang(j)) - 40, top: CYc + (CR + 58) * Math.sin(ang(j)) - 34, width: 80, textAlign: 'center', fontSize: 56, fontWeight: 900, color: j === 0 ? OK : C.ink }}>{j}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 610, top: 126, fontSize: 48, fontWeight: 800, color: OK, opacity: ease(f, labAt, 10), whiteSpace: 'nowrap' }}>← multiple of 11</div>
      <div style={{ position: 'absolute', left: CXc - 400, top: 760, width: 800, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, capAt, 10), whiteSpace: 'nowrap' }}>remainder after dividing by 11</div>
      {centerTxt.map(([s, e, t, col], i) => f >= s && f < e && (
        <div key={i} style={{ position: 'absolute', left: CXc - 110, top: CYc - 40, width: 220, textAlign: 'center', fontSize: 64, fontWeight: 900, color: col, opacity: ease(f, s, 8) * (1 - ease(f, e - 6, 6)) }}>{t}</div>
      ))}
      <div style={{ position: 'absolute', left: CXc + CR * Math.cos(a) - 30, top: CYc + CR * Math.sin(a) - 30, width: 60, height: 60, borderRadius: '50%', background: fl > 0 ? OK : AMB, boxShadow: '0 4px 14px rgba(0,0,0,0.3)', border: '5px solid #fff', boxSizing: 'border-box' }} />
      {steps.map(([sf, col, txt], i) => {
        const kk = keys.find((x) => x[0] === sf)?.[1] ?? 0;
        if (f < sf + 6 || f > sf + 40) return null;
        const aa = ang(kk);
        return <div key={i} style={{ position: 'absolute', left: CXc + (CR - 85) * Math.cos(aa) - 45, top: CYc + (CR - 85) * Math.sin(aa) - 32, width: 90, textAlign: 'center', fontSize: 56, fontWeight: 900, color: col, opacity: ease(f, sf + 6, 6) * (1 - ease(f, sf + 32, 8)) }}>{txt}</div>;
      })}
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wd(scene, i, p, sk, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8);
  const keys: [number, number, number][] = [
    [w(1, 'losing eleven'), -11, 40],
    [w(1, 'getting two'), -9, 14],
    [L3 + 2, 22, 1],
    [w(2, 'pushes'), 24, 12],
    [w(2, 'adds'), 25, 12],
    [L4 + 2, 33, 1],
    [w(3, 'tick'), 34, 10],
    [w(3, 'three'), 36, 10],
    [w(3, 'five'), 38, 10],
    [w(3, 'seven'), 40, 10],
    [w(3, 'nine eleven'), 42, 10],
    [w(3, 'eleven'), 44, 10],
  ];
  const steps: Step[] = [[keys[3][0], VIO, '+2'], [keys[4][0], OK, '+1'], [keys[6][0], OK, '+1'], [keys[7][0], VIO, '+2'], [keys[8][0], VIO, '+2'], [keys[9][0], VIO, '+2'], [keys[10][0], VIO, '+2'], [keys[11][0], VIO, '+2']];
  const tw = w(6, 'twenty'), tn = w(6, 'twenty nine', 1);
  const RX = 1010;
  return (
    <>
      <Clock keys={keys} steps={steps} flash={w(4, 'full lap')} start={w(0, "here's")} capAt={w(0, 'remainder')} labAt={w(0, 'remainder')}
        centerTxt={[[w(1, 'losing eleven'), w(1, 'then'), '−11', VIO], [w(1, 'getting two'), L3, '+2', OK]]} />
      <Win from={0} to={L2}>
        <Label x={RX} y={300} start={w(0, 'only')} size={60} weight={900} center={false}>Only the remainder matters</Label>
        <Label x={RX} y={400} start={w(0, 'matters')} w={850} center={false} size={48} weight={800} color={C.muted}>the clock starts at 0: n’s digit sum is a multiple of 11</Label>
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={RX} y={300} size={64} parts={[[T`-9 =`, w(1, 'losing nine')], [T`-11`, w(1, 'losing eleven')], [T`{}+ 2`, w(1, 'getting two')]]} />
        <Chip x={RX} y={460} start={w(1, 'never changes')} color={VIO} soft size={52}>−11: same spot</Chip>
      </Win>
      <Win from={L3} to={L4}>
        <Chip x={RX} y={300} start={w(2, 'resets')} color={VIO} size={52}>9 → 0 reset: +2 steps</Chip>
        <Chip x={RX} y={420} start={w(2, 'adds')} color={GRN} size={52}>tick: +1 step</Chip>
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={RX} y={300} size={56} parts={[[T`1`, w(3, 'tick')], [T`{}+ 2`, w(3, 'three')], [T`{}+ 2`, w(3, 'five')], [T`{}+ 2`, w(3, 'seven')], [T`{}+ 2`, w(3, 'nine eleven')], [T`{}+ 2 = 11`, w(3, 'eleven')]]} lastColor={OK} />
      </Win>
      <Win from={L5} to={L6}>
        <Label x={RX} y={300} start={w(4, 'full lap')} size={52} weight={800} color={OK} center={false}>a full lap</Label>
        <Chip x={RX} y={420} start={w(4, 'five nines')} color={VIO} size={52}>5 nines</Chip>
      </Win>
      <Win from={L6} to={L9}>
        <NLabel x={935} y={ocy(300, 0.85)} plus />
        <Odo cx={1400} y={300} scale={0.85} wheels={Ws('??00000', { 0: [[tw, '2']], 1: [[tn, '9']] })} start={0} />
      </Win>
      <Win from={L7} to={L8}>
        <EqSplit x={RX} y={500} size={64} parts={[[T`2 + 9 = 11`, tw]]} />
      </Win>
      <Win from={L8} to={L9}>
        <EqSplit x={RX} y={500} size={56} parts={[[T`2{,}900{,}000 - 1`, w(7, 'take')]]} />
        <EqSplit x={RX} y={580} size={56} parts={[[T`= ${gc('2{,}899{,}999')}`, w(7, 'same')]]} />
      </Win>
      <Win from={L9} to={INF}>
        <div style={{ position: 'absolute', left: RX, top: 300, width: 860, fontSize: 56, fontWeight: 900, lineHeight: 1.3 }}>
          <div style={{ color: C.muted }}>When to use it:</div>
          <div style={{ color: VIO }}>big drops → small remainders</div>
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const DigNum: React.FC<{ s: string; size: number }> = ({ s, size }) => (
  <span style={{ fontSize: size, fontWeight: 900, letterSpacing: 2 }}>
    {s.split('').map((d, i) => <span key={i} style={{ color: d === '9' ? VIO : C.ink }}>{d}</span>)}
  </span>
);
type TC = {
  x: number; y: number; w: number; start: number; end?: number; letter: string; num: string; nAt: number; color?: string;
  tag?: [string, number]; sum?: [string, number]; n1?: [string, number]; n1sum?: [string, number];
};
/** One choice card: n, its nines, its digit sum, n + 1, its digit sum. Result strings end in ✓ (green) or ✗ (red). */
const TrapCard: React.FC<TC> = ({ x, y, w, start, end = INF, letter, num, nAt, color = RED, tag, sum, n1, n1sum }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const vis = (at_: number) => ({ opacity: ease(f, at_, 8), transform: `translateY(${(1 - ease(f, at_, 10)) * 12}px)` });
  const sh = tag ? 0 : -70;
  const row = (top: number, at_: number, node: React.ReactNode) => (
    <div style={{ position: 'absolute', left: x + 28, top: y + top, whiteSpace: 'nowrap', ...vis(at_) }}>{node}</div>
  );
  const res = (r: [string, number], top: number, big: number) => row(top, r[1], <span style={{ fontSize: big, fontWeight: 900, color: r[0].endsWith('✓') ? OK : RED }}>digit sum {r[0]}</span>);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Card x={x} y={y} w={w} h={tag ? 494 : 424} start={start} color={color} />
      <div style={{ position: 'absolute', left: x + 28, top: y + 16, opacity: ease(f, start, 8), fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap' }}>Choice {letter}</div>
      {row(94, nAt, <><span style={{ fontSize: 56, fontWeight: 800 }}>n = </span><DigNum s={num} size={64} /></>)}
      {tag && row(176, tag[1], <span style={{ fontSize: 48, fontWeight: 800, color: VIO }}>{tag[0]}</span>)}
      {sum && res(sum, 246 + sh, 56)}
      {n1 && row(336 + sh, n1[1], <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>n + 1 = {n1[0]}</span>)}
      {n1sum && res(n1sum, 400 + sh, 52)}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wd(scene, i, p, sk, off);
  const L6 = at(scene, 6), L7 = at(scene, 7);
  const CW = 580, CY = 150;
  const ds = (i: number) => wd(scene, i, 'digit sum', 2, 0, 1); // the number after the second "digit sum"
  const dot = (x: number, col: string, at_: number) => (
    <Win from={at_}><div style={{ position: 'absolute', left: x - 22, top: 698, width: 44, height: 44, borderRadius: '50%', background: col, boxShadow: '0 4px 12px rgba(0,0,0,0.25)' }} /></Win>
  );
  const lab = (x: number, t: string, col: string, at_: number) => (
    <Label x={x} y={620} start={at_} size={52} weight={900} color={col}>{t}</Label>
  );
  return (
    <>
      <TrapCard x={50} y={CY} w={CW} start={w(0, 'choice')} end={L6} letter="A" num="199,999" nAt={w(0, 'one hundred')} tag={['5 nines', w(0, 'five nines')]}
        sum={['46 ✗', w(1, 'forty six')]} n1={['200,000', w(1, 'two hundred')]} n1sum={['2 ✗', ds(1)]} />
      <TrapCard x={670} y={CY} w={CW} start={w(2, 'choice')} end={L6} letter="B" num="289,999" nAt={w(2, 'two hundred')} tag={['4 nines', w(2, 'too few')]}
        n1={['290,000', w(3, 'add one')]} n1sum={['11 ✓', w(3, 'eleven')]} sum={['46 ✗', w(3, 'forty six')]} />
      <TrapCard x={1290} y={CY} w={CW} start={w(4, 'choice')} end={L6} letter="C" num="1,999,999" nAt={w(4, 'one million')} tag={['6 nines', w(5, 'six')]}
        sum={['55 ✓', w(5, 'fifty five')]} n1={['2,000,000', w(5, 'two million')]} n1sum={['2 ✗', ds(5)]} />
      <TrapCard x={560} y={CY} w={800} start={w(6, 'choice')} letter="E" color={AMB} num="3,799,999" nAt={w(6, 'three million')}
        sum={['55 ✓', w(6, 'fifty five')]} n1={['3,800,000', w(6, 'and')]} n1sum={['11 ✓', w(6, 'eleven')]} />
      <Win from={L7}>
        <div style={{ position: 'absolute', left: 250, top: 716, width: 1100, height: 10, borderRadius: 5, background: '#cfd4e2' }} />
      </Win>
      {dot(1150, AMB, w(7, 'both'))}
      {lab(1150, 'E  3,799,999', AMB, w(7, 'both'))}
      {dot(550, OK, w(7, 'twenty eight'))}
      {lab(550, 'D  2,899,999', OK, w(7, 'twenty eight'))}
      <Chip x={1400} y={686} start={w(7, 'smallest')} color={GRN} size={52}>smallest wins</Chip>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; y: number; nAt: number; start?: number }> = ({ w, y, nAt, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Smallest {N(48)}: digit sums of {N(48)} and {N1(48)} both multiples of <span style={{ opacity: ease(f, nAt, 8), fontWeight: 900, color: VIO }}>17</span>?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const sv = wd(scene, 0, 'seventeen');
  return (
    <>
      <Chip x={60} y={150} start={wd(scene, 0, 'turn')} color={GRN} size={52}>Your turn!</Chip>
      <VCard w={1800} y={260} nAt={sv} start={wd(scene, 0, 'smallest')} />
      <NLabel x={150} y={ocy(460, 0.85)} start={wd(scene, 0, 'smallest')} />
      <Odo cx={620} y={460} scale={0.85} wheels={Q7} start={wd(scene, 0, 'smallest')} />
      <NLabel x={150} y={ocy(630, 0.85)} start={wd(scene, 0, 'smallest')} plus />
      <Odo cx={620} y={630} scale={0.85} wheels={Q7} start={wd(scene, 0, 'smallest')} />
      <Chip x={1050} y={ocy(460, 0.85) - 2} start={sv} color={VIO} soft size={52}>digit sum ÷ 17 ?</Chip>
      <Chip x={1050} y={ocy(630, 0.85) - 2} start={sv + 8} color={VIO} soft size={52}>digit sum ÷ 17 ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard w={1250} y={250} nAt={0} />
    <NLabel x={150} y={ocy(510, 0.7)} />
    <Odo cx={620} y={510} scale={0.7} wheels={Q7} />
    <NLabel x={150} y={ocy(650, 0.7)} plus />
    <Odo cx={620} y={650} scale={0.7} wheels={Q7} />
    <Chip x={950} y={ocy(510, 0.7) - 2} start={0} color={VIO} soft size={48}>÷ 17 ?</Chip>
    <Chip x={950} y={ocy(650, 0.7) - 2} start={0} color={VIO} soft size={48}>÷ 17 ?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wd(scene, i, p, sk, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const rows: LRow[] = [
    { label: '1 reset', v: '8', at: w(0, 'eight'), mark: [w(0, 'no'), 'x'] },
    { label: '2 resets', v: '17', at: wd(scene, 0, 'seventeen', 0, 0, 1), mark: [w(0, 'yes'), 'ok'] },
  ];
  const t8 = w(4, 'eight'), t8b = w(4, 'eight hundred');
  const nW = Ws('??99', { 0: [[t8, '8']], 1: [[t8b, '8']] }, [2, 3]);
  const tEnd = wd(scene, 4, 'ninety nine', 1, 6);
  const tr = w(5, 'add');
  const m = Ws('8899', { 3: [[tr, '0', true]], 2: [[tr + 3, '0', true]], 1: [[tr + 6, '9']] });
  const red = (s: string) => <span style={{ color: RED, fontWeight: 900 }}>{s}</span>;
  return (
    <>
      <Ladder rows={rows} headAt={0} end={L4 + 20} h={290} />
      <Win from={0} to={L2}>
        <Label x={100} y={190} start={w(0, 'seventeen')} w={1000} center={false} size={52} weight={900} color={VIO}>the drop must be a multiple of 17</Label>
        <Chip x={100} y={330} start={w(0, 'two nines')} color={VIO} size={52}>2 nines</Chip>
      </Win>
      {/* L1: the front digits */}
      <Win from={L2} to={INF}>
        <NLabel x={150} y={ocy(165, 0.8)} />
        <Odo cx={450} y={165} scale={0.8} wheels={nW} start={0} pulse={[L4, L5]} />
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={100} y={340} size={60} parts={[[T`9 + 9 =`, w(1, 'add')], [T`18`, w(1, 'eighteen')]]} />
        <EqSplit x={100} y={430} size={60} parts={[[T`18`, w(1, 'eighteen')], [T`{}+ 16`, w(1, 'sixteen')], [T`= 34`, w(1, 'thirty four')]]} lastColor={OK} />
        <Label x={100} y={530} start={w(1, 'front')} w={1000} center={false} size={48} weight={800} color={C.muted}>one digit stops at 9, so two in front</Label>
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={100} y={340} size={60} parts={[[T`7 + 9 = 16`, w(2, 'seventy nine')], [red('79 ✗'), w(2, 'third')]]} />
        <Chip x={800} y={346} start={w(2, 'third')} color={VIO} size={52}>3 nines</Chip>
        <EqSplit x={100} y={430} size={60} parts={[[T`8 + 8 =`, w(2, 'eighty eight')], [T`16`, w(2, 'eighty eight', 1)]]} lastColor={OK} />
      </Win>
      <Banner x={1440} y={340} value="8,899" start={tEnd + 18} />
      <Confetti x={1440} y={340} start={tEnd + 18} seed={7} />
      <Chime start={lineEnd(scene, 4)} />
      <Win from={L6} to={INF}>
        <EqSplit x={100} y={340} size={60} parts={[[T`8 + 8 + 9 + 9 =`, w(5, 'digit sum')], [T`34`, w(5, 'thirty four')], [<span key="ok" style={{ color: OK, fontWeight: 900 }}>✓</span>, w(5, 'thirty four', 0, 10)]]} />
        <NLabel x={150} y={ocy(450, 0.8)} plus />
        <Odo cx={450} y={450} scale={0.8} wheels={m} start={tr} />
        <EqSplit x={100} y={600} size={60} parts={[[T`8 + 9 =`, w(5, 'nine hundred')], [T`17`, w(5, 'seventeen')], [<span key="ok" style={{ color: OK, fontWeight: 900 }}>✓</span>, w(5, 'seventeen', 0, 10)]]} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const t = wd(scene, 0, 'zero');
  return (
    <>
      <Win from={0} to={L3}>
        <Odo cx={700} y={200} scale={1.5} wheels={[{ d: '9', keys: [[t, '0', true]] }]} start={wd(scene, 0, 'wheel')} />
        <Label x={1100} y={280} start={wd(scene, 0, 'digit sum')} size={72} weight={900} color={C.ink} center={false}>digit sum</Label>
        <Chip x={1500} y={275} start={wd(scene, 0, 'hit of nine', 2)} color={VIO} size={72}>−9</Chip>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Label x={960} y={520} start={wd(scene, 1, 'count')} size={64} weight={900} color={C.ink}>count the resets that fit</Label>
        <Label x={960} y={650} start={wd(scene, 1, 'then')} size={64} weight={900} color={GRN}>→ smallest front, not ending in 9</Label>
      </Win>
      <SignOff start={wd(scene, 2, 'have got', 0, -10)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-roll': Roll,
  'sol1-drops': Drops,
  'sol1-front': Front,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two stacked odometers n / n + 1 with "?" wheels and green ÷ 11 ? badges. No answer, no nines.
export const Thumb: React.FC = () => {
  const wheel = (i: number) => (
    <div key={i} style={{ width: 54, height: 86, boxSizing: 'border-box', borderRadius: 12, background: '#333', color: AMB, border: `4px solid ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>?</div>
  );
  const row = (plus: boolean) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ width: 140, flexShrink: 0, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, textAlign: 'right' }}><Tex tex={plus ? 'n+1' : 'n'} size={48} /></div>
      <div style={{ display: 'flex', gap: 5, padding: 12, background: '#1d1f27', borderRadius: 22 }}>{[0, 1, 2, 3, 4, 5, 6].map(wheel)}</div>
      <div style={{ background: OK, color: '#fff', borderRadius: 999, padding: '2px 16px', fontSize: 52, flexShrink: 0, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>÷ 11 ?</div>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Just Add', <span key="u" style={{ color: RED }}>One</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 40, marginLeft: -50 }}>{row(false)}{row(true)}</div>
    </ThumbFrame>
  );
};

export type { Scene };
