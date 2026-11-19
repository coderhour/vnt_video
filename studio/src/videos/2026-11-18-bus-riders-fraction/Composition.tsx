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

export const SLUG = '2026-11-18-bus-riders-fraction';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const GT = 'rgba(12, 194, 129, 0.26)';
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.24)';
const NEU = '#dfe3ee';
const RED = C.red;

/** Scene-relative frame of a spoken phrase in line i (from the WAV's speech timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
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
/** Frame (scene-relative) just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  return s.lines[i].from + ws[ws.length - 1][1] + 12;
};

const Fr = (a: number | string, b: number | string) => T`\dfrac{${a}}{${b}}`;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const grey = (s: string | number) => T`\textcolor{#b3b9c6}{${s}}`;

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string | React.ReactNode; size?: number; color?: string; center?: boolean; dim?: number }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false, dim,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * (dim ?? 1) }}>
      {typeof tex === 'string' ? <Tex tex={tex} size={size} color={color} /> : tex}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; textColor?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, textColor, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: textColor ?? (soft ? color : '#fff'), border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Red line through a row (strike). */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Cross: React.FC<{ cx: number; cy: number; r?: number; start: number; end?: number }> = ({ cx, cy, r = 70, start, end = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0 || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: cx - r, top: cy - r }} width={2 * r} height={2 * r} viewBox="0 0 100 100">
      <path d={`M10 10 L${10 + 80 * p} ${10 + 80 * p}`} stroke={RED} strokeWidth={12} strokeLinecap="round" />
      <path d={`M90 10 L${90 - 80 * p} ${10 + 80 * p}`} stroke={RED} strokeWidth={12} strokeLinecap="round" />
    </svg>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <svg width={50} height={50} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={C.green} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
};

type Cell = { fill: string; border?: string; label?: React.ReactNode; labelColor?: string; op?: number; halfDark?: boolean };
/** A row of equal blocks. `cell(i, f)` decides each block's look, so scenes recolor it on cue. */
const Bar: React.FC<{ x: number; y: number; bw: number; h: number; n: number; start?: number; cell: (i: number, f: number) => Cell; fs?: number; end?: number }> = ({
  x, y, bw, h, n, start = 0, cell, fs = 48, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const c = cell(i, f);
        const p = pop(f, start + i * 3);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * bw, top: y, width: bw - 8, height: h, boxSizing: 'border-box', borderRadius: 16, background: c.fill, border: `5px solid ${c.border ?? 'rgba(60,70,100,0.18)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: c.labelColor ?? C.ink, opacity: (c.op ?? 1) * Math.min(1, p) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.6 + 0.4 * Math.min(1, p)})`, overflow: 'hidden' }}>
            {c.halfDark && <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '50%', background: VIO, opacity: 0.55 }} />}
            <span style={{ position: 'relative' }}>{c.label}</span>
          </div>
        );
      })}
    </>
  );
};

/** Cell function: blocks 0..r-1 are riders (green), the rest others (purple), from frame `at`. */
const split = (r: number, atF: number, o: { darkR?: number; darkRAt?: number; darkO?: number; darkOAt?: number; label?: (i: number, f: number) => React.ReactNode; labelAt?: number; pulseO?: [number, number]; pulseR?: [number, number] } = {}) =>
  (i: number, f: number): Cell => {
    if (f < atF) return { fill: NEU, label: o.label && f >= (o.labelAt ?? 0) ? o.label(i, f) : undefined };
    const rider = i < r;
    const dk = rider ? i < (o.darkR ?? 0) && f >= (o.darkRAt ?? 0) : i < (o.darkO ?? 0) && f >= (o.darkOAt ?? 0);
    const pulse = rider ? o.pulseR : o.pulseO;
    const glow = pulse && f >= pulse[0] && f < pulse[1];
    const col = rider ? GRN : VIO;
    return { fill: dk ? col : rider ? GT : VT, border: col, labelColor: dk ? '#fff' : C.ink, label: o.label && f >= (o.labelAt ?? 0) ? o.label(i, f) : undefined, op: glow ? 1 : 1, halfDark: false };
  };

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the question card ----------
const CHOICES = ['70', '92', '112', '115', '120'];
const QRow: React.FC<{ on: boolean; h: number; children: React.ReactNode }> = ({ on, h, children }) => (
  <div style={{ height: h, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', background: on ? C.primarySoft : 'transparent', borderRadius: 16, padding: '0 16px', margin: '0 -16px' }}>{children}</div>
);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; hl?: number; revealFrom?: number }> = ({ x = 60, y = 128, w, sz, hl = -1, revealFrom }) => {
  const f = useCurrentFrame();
  const tx = sz * 1.05;
  const rh = Math.round(sz * 2.5);
  const rl = Math.round(sz * 1.7);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '28px 44px 16px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, ...(revealFrom === undefined ? fadeUp(f, 0, 8) : {}) }}>
      <QRow on={hl === 0} h={rh}>At a school, <Tex tex={Fr(5, 8)} size={tx} /> of the students ride the bus.</QRow>
      <QRow on={hl === 1} h={rh}>Of the bus riders, <Tex tex={Fr(2, 5)} size={tx} /> are in grade 6.</QRow>
      <QRow on={hl === 2} h={rh}>Of the students who don't ride the bus, <Tex tex={Fr(3, 7)} size={tx} /> are in grade 6.</QRow>
      <QRow on={hl === 3} h={rl}>The school has fewer than 300 students.</QRow>
      <QRow on={hl === 4} h={rl}>What's the greatest possible number of grade 6 students?</QRow>
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; hl?: number; lit?: number; litAt?: number }> = ({ x, y, size, hl = -1, lit = -1, litAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const win = i === lit && f >= litAt;
        return (
          <div key={i} style={{ background: win ? C.green : i === hl ? C.primarySoft : C.card, color: win ? '#fff' : C.ink, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', outline: i === hl ? `4px solid ${GRN}` : 'none' }}>
            <span style={{ color: win ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const under = wf(scene, 0, 'just under three hundred');
  const no = wf(scene, 0, "can't work");
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontSize: 170, fontWeight: 900, ...fadeUp(f, 0, 8) }}>
        296 <span style={{ fontSize: 100, color: C.muted }}>students</span>
      </div>
      <Label x={960} y={440} start={under} size={72} color={C.muted}>just under 300</Label>
      <Bar x={280} y={600} bw={170} h={110} n={8} cell={() => ({ fill: NEU })} />
      <Chip x={1450} y={230} start={no} color={RED} soft size={56}>impossible</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hl = [0, 1, 2, 3, 4, 5].filter((k) => f >= at(scene, k)).pop() ?? -1;
  const ride = at(scene, 0, 0.45);
  return (
    <>
      <QCard w={1800} sz={40} hl={Math.min(hl, 4)} />
      <ChoiceRow x={60} y={764} size={40} hl={hl === 5 ? Math.min(4, Math.floor(((f - at(scene, 5, 0.3)) / (scene.lines[5].frames * 0.65)) * 5)) : -1} />
      <Label x={360 + 2.5 * 150 - 4} y={625} start={ride} size={36} color={GRN}>bus</Label>
      <Label x={360 + 6.5 * 150 - 4} y={625} start={ride} size={36} color={VIO}>no bus</Label>
      <Bar x={360} y={668} bw={150} h={76} n={8} cell={split(5, ride)} />
    </>
  );
};

// ---------- asked ----------
const Person: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: p }} width={90} height={110} viewBox="0 0 90 110">
      <defs><clipPath id="half"><rect x="0" y="0" width="45" height="110" /></clipPath></defs>
      <g clipPath="url(#half)" fill={C.ink}><circle cx="45" cy="26" r="20" /><path d="M10 105 Q10 55 45 55 Q80 55 80 105 Z" /></g>
      <g fill="none" stroke={C.muted} strokeWidth="4" strokeDasharray="7 6"><circle cx="45" cy="26" r="20" /><path d="M10 105 Q10 55 45 55 Q80 55 80 105 Z" /></g>
    </svg>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const whole = wf(scene, 1, 'no half students');
  const most = wf(scene, 1, 'we want the most');
  return (
    <>
      <QCard w={1800} sz={40} />
      <Person x={150} y={630} start={whole} />
      <Cross cx={195} cy={685} r={48} start={whole + 14} />
      <Chip x={290} y={640} start={whole} color={GRN} soft size={50}>whole people only</Chip>
      <Chip x={290} y={750} start={most} color={VIO} soft size={50}>goal: most grade 6 students</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={38} />
    <ChoiceRow x={60} y={650} size={40} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: blocks ----------
const BX = 200, BW = 190;
const Sol1Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eight = wf(scene, 0, 'eight equal blocks');
  const five = wf(scene, 1, 'five blocks');
  const three = wf(scene, 1, 'three blocks');
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const two = wf(scene, 2, 'exactly two blocks');
  return (
    <>
      <Eq x={960} y={160} center start={wf(scene, 0, 'five eighths')} end={eight} tex={T`${Fr(5, 8)} \text{ must be whole}`} />
      <Bar x={BX} y={330} bw={BW} h={120} n={8} start={eight}
        cell={split(5, five, { darkR: 2, darkRAt: two, pulseO: [L3, L4], label: () => undefined })} />
      <Label x={960} y={470} start={eight + 30} size={46} color={C.muted}>8 blocks</Label>
      <Label x={BX + 2.5 * BW - 4} y={270} start={five} size={46} color={GRN}>5 blocks</Label>
      <Label x={BX + 6.5 * BW - 4} y={270} start={three} size={46} color={VIO}>3 blocks</Label>
      <Eq x={BX} y={560} start={at(scene, 2, 0.05)} end={L3} tex={T`${Fr(2, 5)} \times 5 \text{ blocks} = 2 \text{ blocks}`} />
      <Tick x={BX} y={720} end={L3} start={wf(scene, 2, 'always whole')}>always whole</Tick>
      <Eq x={BX} y={560} start={at(scene, 3, 0.05)} end={L4} tex={T`${Fr(3, 7)} \times 3 \text{ blocks} = \;?`} />
      <Eq x={BX} y={560} start={at(scene, 4, 0.02)} tex={T`\text{7 doesn't go into 3}`} size={52} />
      <Chip x={BX} y={680} start={wf(scene, 4, 'multiple of seven')} color={VIO} size={50}>block = multiple of 7</Chip>
    </>
  );
};

// ---------- solution 1: why not 296, then the list ----------
const Sol1_296: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const lab37 = wf(scene, 0, 'thirty seven');
  const seven = L3 + 10;
  const items: { v: string; p: string; nth?: number }[] = [
    { v: '56', p: 'fifty six' },
    { v: '112', p: 'one hundred twelve' },
    { v: '168', p: 'one hundred sixty eight' },
    { v: '224', p: 'two hundred twenty four' },
    { v: '280', p: 'two hundred eighty' },
  ];
  const X = (k: number) => 100 + k * 300;
  const kTimes = items.map((it) => wf(scene, 4, it.p));
  const k336 = wf(scene, 5, 'three hundred thirty six');
  const circle = wf(scene, 5, 'two hundred eighty');
  const f = useCurrentFrame();
  return (
    <>
      <Label x={960} y={190} start={0} end={L3} size={64} color={C.ink} weight={900}>296 students</Label>
      <Label x={960} y={190} start={seven} size={64} color={C.ink} weight={900}>56 students</Label>
      <Bar x={BX} y={290} bw={BW} h={110} n={8} start={0}
        cell={split(5, 0, { label: (i, f) => (f >= seven ? '7' : f >= lab37 ? '37' : undefined), pulseO: [L1, L2] })} />
      <Cross cx={1260} cy={215} r={60} start={wf(scene, 2, 'so two hundred ninety six fails')} end={L3} />
      <Eq x={BX} y={470} start={wf(scene, 0, 'two hundred ninety six')} end={L1} tex={T`296 = 8 \times 37`} />
      <Eq x={BX} y={470} start={wf(scene, 1, 'three times')} end={L2} tex={T`3 \times 37 = 111`} />
      <Eq x={BX} y={470} start={wf(scene, 2, "seven doesn't go")} end={L3} tex={T`${Fr(3, 7)} \times 111`} />
      <Chip x={BX + 560} y={474} start={wf(scene, 2, 'one hundred eleven', 2, 8)} end={L3} color={RED} size={46}>not whole</Chip>
      <Eq x={BX} y={470} start={wf(scene, 3, 'eight times seven')} end={L4} tex={T`8 \times 7 = 56`} />
      <Chip x={BX + 440} y={476} start={wf(scene, 3, 'multiple of fifty six')} end={L4} color={GRN} size={46}>school = multiple of 56</Chip>
      {items.map((it, k) => (
        <Chip key={k} x={X(k)} y={520} start={kTimes[k]} color={k === 4 && f >= circle ? C.green : VIO} soft size={64}>{it.v}</Chip>
      ))}
      {items.slice(1).map((_, k) => (
        <Label key={k} x={X(k) + 240} y={535} start={kTimes[k + 1]} size={38} color={C.muted} center>+56</Label>
      ))}
      <Label x={X(4) + 240} y={535} start={k336 - 6} size={38} color={C.muted} center>+56</Label>
      <Chip x={X(5)} y={520} start={k336} color={C.muted} soft size={64}>336</Chip>
      <Label x={X(5) + 90} y={625} start={wf(scene, 5, 'too big')} size={46} color={RED}>too big</Label>
    </>
  );
};

// ---------- solution 1: count ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const seventy = wf(scene, 1, 'two fifths');
  const f45 = wf(scene, 2, 'three sevenths');
  const ans = wf(scene, 3, 'one hundred fifteen');
  const end = lineEnd(scene, 3);
  return (
    <>
      <Label x={960} y={175} start={at(scene, 0, 0.02)} size={48} color={C.muted}>bigger school, more grade 6</Label>
      <Bar x={BX} y={290} bw={BW} h={110} n={8} start={0}
        cell={split(5, 0, { darkR: 2, darkRAt: seventy, darkO: 0, label: (i, f) => (f >= wf(scene, 0, 'thirty five') ? '35' : undefined), pulseO: [L2, L3] })} />
      <Eq x={BX} y={460} start={wf(scene, 0, 'two hundred eighty')} tex={T`280 = 8 \times 35`} end={L1} />
      <Eq x={BX} y={460} start={wf(scene, 1, 'five blocks')} end={L2} tex={T`5 \times 35 = 175`} />
      <Eq x={BX} y={580} start={seventy} end={L2} tex={T`${Fr(2, 5)} \times 175 = 70`} />
      <Eq x={BX} y={460} start={wf(scene, 2, 'three blocks')} end={L3} tex={T`3 \times 35 = 105`} />
      <Eq x={BX} y={580} start={f45} end={L3} tex={T`${Fr(3, 7)} \times 105 = 45`} />
      <Confetti x={900} y={600} start={ans} seed={5} />
      <Eq x={BX} y={540} start={wf(scene, 3, 'seventy plus')} tex={T`70 + 45 =`} size={70} />
      <Badge x={900} y={600} value="115" start={ans} />
      <Chip x={1130} y={570} start={wf(scene, 3, 'choice d')} color={C.green} size={56}>Choice D</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: a mini school ----------
const MiniBar: React.FC<{ x: number; y: number; start: number; bw?: number; h?: number; dark?: number; darkAt?: number; slideFrom?: number; slideAt?: number }> = ({ x, y, start, bw = 110, h = 58, dark = 0, darkAt = 0, slideFrom, slideAt = 0 }) => {
  const f = useCurrentFrame();
  const dy = slideFrom === undefined ? 0 : (1 - ease(f, slideAt, 12)) * (slideFrom - y);
  return (
    <div style={{ transform: `translateY(${dy}px)` }}>
      <Bar x={x} y={y} bw={bw} h={h} n={8} start={start} fs={30} cell={split(5, 0, { darkR: dark, darkRAt: darkAt })} />
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const t5 = wf(scene, 4, 'five of them');
  const stackStart = L4 + 4;
  const copyAt = (k: number) => wf(scene, 4, 'make two hundred eighty') - 70 + k * 18;
  const n = [1, 2, 3, 4, 5].filter((k) => k === 1 || f >= copyAt(k - 1)).length;
  const PX = 1080;
  return (
    <>
      <Label x={120} y={175} start={at(scene, 0, 0.05)} center={false} size={46} color={GRN}>mini school: 56</Label>
      <MiniBar x={120} y={250} start={0} dark={2} darkAt={wf(scene, 1, 'two fifths')} />
      {[1, 2, 3, 4].map((k) => (
        <div key={k} style={{ opacity: f >= copyAt(k) ? 1 : 0 }}>
          <MiniBar x={120} y={250 + k * 76} start={copyAt(k)} dark={2} slideFrom={250} slideAt={copyAt(k)} />
        </div>
      ))}
      <Label x={PX + 300} y={215} start={wf(scene, 1, 'five eighths')} end={L4} center={false} size={40} color={C.muted}>riders</Label>
      <Eq x={PX} y={250} size={50} start={wf(scene, 1, 'five eighths')} end={L4} tex={T`${Fr(5, 8)} \times 56 = 35`} />
      <Eq x={PX} y={390} size={50} start={wf(scene, 1, 'two fifths')} end={L4} tex={T`${Fr(2, 5)} \times 35 = 14`} />
      <Label x={PX + 300} y={525} start={wf(scene, 2, 'twenty one')} end={L4} center={false} size={40} color={C.muted}>others: 21</Label>
      <Eq x={PX} y={560} size={50} start={wf(scene, 2, 'three sevenths')} end={L4} tex={T`${Fr(3, 7)} \times 21 = 9`} />
      <Eq x={PX} y={705} size={50} start={wf(scene, 3, 'fourteen plus')} end={L4} tex={T`14 + 9 = 23`} />
      <Badge x={560} y={470} value="23" start={wf(scene, 3, 'twenty three')} end={L4} />
      {f >= L4 && <Label x={PX} y={260} start={t5} size={96} center={false} color={VIO} weight={900}>{`× ${n}`}</Label>}
      <Eq x={PX} y={430} start={wf(scene, 4, 'make two hundred eighty')} end={L5} tex={T`5 \times 56 = 280`} />
      <Eq x={PX} y={430} start={wf(scene, 5, 'five times')} tex={T`5 \times 23 = 115`} />
      <Tick x={PX} y={570} start={wf(scene, 5, 'same answer')}>same answer!</Tick>
      <Chip x={120} y={700} start={wf(scene, 6, 'rules repeat')} color={GRN} size={44}>rules repeat in copies: solve one small copy, then multiply</Chip>
    </>
  );
};

// ---------- traps ----------
const TBX = 120, TBW = 130;
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const barEnd = L3;
  const fx = wf(scene, 2, 'each fraction');
  return (
    <>
      <Label x={TBX + 4 * TBW - 4} y={175} start={0} end={barEnd} size={52} color={C.ink} weight={900}>280 students</Label>
      <Bar x={TBX} y={250} bw={TBW} h={100} n={8} start={0} end={barEnd}
        cell={(i, f) => {
          const rider = i < 5;
          const col = rider ? GRN : VIO;
          const A = f < L1;
          const wholeHi = f >= L1; // trap C/E: the whole bar glows red
          const darkA = A && rider && i < 2;
          return { fill: darkA ? col : wholeHi && f < fx ? 'rgba(239,67,67,0.30)' : rider ? GT : VT, border: wholeHi && f < fx ? RED : col, op: 1 };
        }} />
      {/* A */}
      <Chip x={TBX} y={400} start={at(scene, 0, 0.05)} end={L1} color={RED} size={52}>A  70</Chip>
      <Eq x={TBX} y={510} start={at(scene, 0, 0.3)} end={L1} tex={T`70 + ${grey(45)}`} />
      <Label x={TBX + 560} y={525} start={wf(scene, 0, 'forgets')} end={L1} center={false} size={44} color={RED}>forgot the 45</Label>
      {/* C */}
      <Chip x={TBX} y={400} start={L1 + 6} end={L2} color={RED} size={52}>C  112</Chip>
      <Eq x={TBX} y={510} start={wf(scene, 1, 'two fifths')} end={L2} tex={T`${Fr(2, 5)} \times 280 = 112`} />
      {/* E */}
      <Chip x={TBX} y={400} start={L2 + 6} end={L3} color={RED} size={52}>E  120</Chip>
      <Eq x={TBX} y={510} start={wf(scene, 2, 'three sevenths')} end={L3} tex={T`${Fr(3, 7)} \times 280 = 120`} />
      <Eq x={TBX + 2.5 * TBW - 4} y={665} center start={fx + 4} end={L3} tex={T`${Fr(2, 5)} \to \text{riders}`} size={50} color={GRN} />
      <Eq x={TBX + 6.5 * TBW - 4} y={665} center start={fx + 30} end={L3} tex={T`${Fr(3, 7)} \to \text{others}`} size={50} color={VIO} />
      {/* B: four mini schools */}
      {[0, 1, 2, 3].map((k) => (
        <Bar key={k} x={TBX + k * 410} y={250} bw={50} h={70} n={8} start={wf(scene, 3, 'four mini schools') + k * 8} fs={20}
          cell={split(5, 0, {})} end={INF} />
      ))}
      <Chip x={TBX} y={400} start={L3 + 6} color={RED} size={52}>B  92</Chip>
      <Eq x={TBX} y={510} start={wf(scene, 3, 'two hundred twenty four')} end={L4} tex={T`4 \times 56 = 224`} />
      <Eq x={TBX} y={510} start={wf(scene, 4, 'four times')} tex={T`4 \times 23 = 92`} />
      <Eq x={TBX} y={640} start={wf(scene, 4, 'two hundred eighty')} tex={T`${gc(280)} > 224`} />
      <Tick x={TBX + 560} y={650} start={wf(scene, 4, 'still fits')}>still fits</Tick>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ scene: Scene; reveal: boolean }> = ({ scene, reveal }) => {
  const f = useCurrentFrame();
  const sz = 40, tx = 40;
  const vis = (k: number) => (reveal ? ease(f, at(scene, k), 10) : 1);
  const row = (k: number, ch: React.ReactNode, h = 132) => (
    <div style={{ height: h, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', opacity: vis(k) }}>{ch}</div>
  );
  return (
    <div style={{ position: 'absolute', left: 60, top: 130, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '28px 44px 16px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700 }}>
      {row(0, <>At a new school, <Tex tex={Fr(3, 5)} size={tx} /> of the students ride the bus.</>)}
      {row(1, <><Tex tex={Fr(2, 3)} size={tx} /> of the bus riders are in grade 6.</>)}
      {row(1, <><Tex tex={Fr(1, 4)} size={tx} /> of the others are in grade 6.</>)}
      {row(2, <>The school has fewer than 260 students.</>, 64)}
      {row(2, <>What's the most grade 6 students it can have?</>, 64)}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard scene={scene} reveal />
    <Label x={200 + 1.5 * 190 - 4} y={706} start={at(scene, 0, 0.5)} size={38} color={GRN}>bus</Label>
    <Label x={200 + 4 * 190 - 4} y={706} start={at(scene, 0, 0.5)} size={38} color={VIO}>no bus</Label>
    <Bar x={200} y={748} bw={190} h={80} n={5} start={at(scene, 0, 0.45)} cell={split(3, 0)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard scene={scene} reveal={false} />
    <Label x={200 + 1.5 * 190 - 4} y={706} start={0} size={38} color={GRN}>bus</Label>
    <Label x={200 + 4 * 190 - 4} y={706} start={0} size={38} color={VIO}>no bus</Label>
    <Bar x={200} y={748} bw={190} h={80} n={5} start={0} cell={split(3, 0)} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const ans = wf(scene, 5, 'one hundred twenty five');
  const end = lineEnd(scene, 5);
  const VX = 150, VW = 190;
  return (
    <>
      <Label x={VX + 1.5 * VW - 4} y={235} start={at(scene, 0, 0.1)} size={44} color={GRN}>3 blocks</Label>
      <Label x={VX + 4 * VW - 4} y={235} start={at(scene, 0, 0.1)} size={44} color={VIO}>2 blocks</Label>
      <Bar x={VX} y={290} bw={VW} h={110} n={5} start={0}
        cell={(i, f) => {
          const rider = i < 3;
          const col = rider ? GRN : VIO;
          const two = f >= L2;
          const dk = f >= L3 ? (rider ? i < 2 : false) : f >= wf(scene, 0, 'two blocks') && rider && i < 2;
          return { fill: dk ? col : rider ? GT : VT, border: col, labelColor: dk ? '#fff' : C.ink, label: two ? '2' : undefined, halfDark: f >= L3 && !rider && i === 3 };
        }} />
      <Eq x={VX} y={450} start={at(scene, 0, 0.35)} end={L1} tex={T`${Fr(2, 3)} \times 3 \text{ blocks} = 2 \text{ blocks}`} />
      <Tick x={VX} y={600} end={L1} start={wf(scene, 0, 'always whole')}>always whole</Tick>
      <Eq x={VX} y={440} start={at(scene, 1, 0.02)} end={L2} tex={T`${Fr(1, 4)} \times 2 \text{ blocks} = ${Fr(1, 2)} \text{ block}`} />
      <Chip x={VX} y={630} start={wf(scene, 1, 'block just has to be even')} end={L2} color={VIO} size={50}>block must be even</Chip>
      <Chip x={VX} y={470} start={wf(scene, 2, 'mini school of ten')} end={L3} color={GRN} size={46}>mini school: 10</Chip>
      <Chip x={VX + 420} y={470} start={wf(scene, 2, 'six riders')} end={L3} color={GRN} soft size={46}>6 riders</Chip>
      <Chip x={VX + 760} y={470} start={wf(scene, 2, 'four others')} end={L3} color={VIO} soft size={46}>4 others</Chip>
      <Eq x={VX} y={470} start={wf(scene, 3, 'four plus one')} end={L4} tex={T`${gc(4)} + ${vc(1)} = 5`} size={64} />
      <Eq x={VX} y={470} start={wf(scene, 4, 'twenty five copies')} end={L5} tex={T`25 \times 10 = 250`} />
      <Eq x={VX} y={590} start={wf(scene, 4, 'twenty six')} end={L5} tex={T`26 \times 10 = 260`} color={C.muted} />
      <Strike x={VX - 10} y={632} w={620} start={wf(scene, 4, 'not fewer')} end={L5} />
      <Label x={VX + 700} y={606} start={wf(scene, 4, 'not fewer')} end={L5} center={false} size={44} color={RED}>not fewer than 260</Label>
      <Confetti x={1180} y={560} start={ans} seed={9} />
      <Eq x={VX} y={500} start={wf(scene, 5, 'twenty five times')} tex={T`25 \times 5 =`} size={70} />
      <Badge x={1180} y={560} value="125" start={ans} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const LX = 960 - 2 * 370 + 30;
  return (
    <>
      <Label x={960} y={260} start={at(scene, 0, 0.1)} end={L1} size={78} weight={900}>every fraction</Label>
      <Label x={960} y={380} start={wf(scene, 0, 'whole people')} end={L1} size={78} weight={900} color={GRN}>→ whole people</Label>
      <Label x={960} y={190} start={at(scene, 1, 0.05)} size={64} weight={900} color={GRN}>smallest school that works</Label>
      {[0, 1, 2, 3].map((k) => (
        <Bar key={k} x={LX + k * 370 - 130} y={340} bw={40} h={64} n={8} start={wf(scene, 1, 'as many copies') + k * 20} fs={20} cell={split(5, 0, {})} />
      ))}
      <div style={{ position: 'absolute', left: LX + 4 * 370 - 90, top: 300, width: 0, height: 180, borderLeft: `8px dashed ${RED}`, opacity: ease(f, wf(scene, 1, 'under the limit'), 10) }} />
      <Label x={LX + 4 * 370 - 85} y={500} start={wf(scene, 1, 'under the limit')} size={52} color={RED}>limit</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy puzzling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-blocks': Sol1Blocks,
  'sol1-296': Sol1_296,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the school bar with its three fractions. No answer.
export const Thumb: React.FC = () => {
  const BWT = 78;
  const gc5 = 10 + 2.5 * BWT - 4, pc = 10 + 6.5 * BWT - 4;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Largest', 'school', <span key="u" style={{ color: RED }}>under 300?</span>]}>
      <div style={{ position: 'relative', width: 8 * BWT + 20, height: 560 }}>
        <div style={{ position: 'absolute', left: gc5 - 40, top: 0 }}><Tex tex={Fr(5, 8)} size={86} /></div>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 10 + i * BWT, top: 245, width: BWT - 6, height: 110, borderRadius: 14, boxSizing: 'border-box', background: i < 5 ? (i < 2 ? GRN : GT) : VT, border: `5px solid ${i < 5 ? GRN : VIO}` }} />
        ))}
        <div style={{ position: 'absolute', left: gc5 - 40, top: 385 }}><Tex tex={Fr(2, 5)} size={86} color={GRN} /></div>
        <div style={{ position: 'absolute', left: pc - 40, top: 385 }}><Tex tex={Fr(3, 7)} size={86} color={VIO} /></div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
