import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hands-nearest-after-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const MIN = '#0cc281'; // minute hand
const HRC = '#7b61ff'; // hour hand
const OK = C.green;
const RED = C.red;
const GOLD = '#f5b50a';
const MET = '#8d9ab3';
const INK = C.ink;
const MUTED = C.muted;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of `word` in line i (words.json), plus `off`. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, t] of ws) {
    if (w === word) {
      if (seen++ === nth) return s.lines[i].from + t + off;
    }
  }
  throw new Error(`word "${word}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;
const FR = (n: number | string, d: number | string) => T`\dfrac{${n}}{${d}}`;
const MX = (w: number | string, n: number | string, d: number | string) => T`${w}\dfrac{${n}}{${d}}`;
const HALF = FR(1, 2);

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 72, color = INK, center = false,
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
  x, y, parts, size = 72, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

// ---------- the clock ----------
const pol = (cx: number, cy: number, r: number, deg: number): [number, number] => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)];

const Dial: React.FC<{ cx: number; cy: number; R: number; start?: number; end?: number }> = ({ cx, cy, R, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const fs = Math.max(48, Math.round(R * 0.2));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <circle cx={cx} cy={cy} r={R} fill="#fff" stroke="#cfd4e2" strokeWidth={Math.max(6, R * 0.03)} style={{ filter: 'drop-shadow(0 6px 14px rgba(30,40,80,0.10))' }} />
      {Array.from({ length: 12 }, (_, k) => {
        const [tx, ty] = pol(cx, cy, R * 0.8, k * 30);
        return (
          <g key={k}>
            <text x={tx} y={ty} fontSize={fs} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={INK}>{k === 0 ? 12 : k}</text>
          </g>
        );
      })}
    </svg>
  );
};

/** Hands from exact angles: minute = 6m deg, hour = 30h + m/2 deg (from 12, clockwise). A window [from, to) fades in/out (cut/fade, never a sweep). */
const Hands: React.FC<{ cx: number; cy: number; R: number; h: number; m: number; from?: number; to?: number; hl?: 'min' | 'hour' | null }> = ({ cx, cy, R, h, m, from = 0, to = INF, hl = null }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 8) * (1 - ease(f, to - 8, 8));
  const [mx, my] = pol(cx, cy, R * 0.64, 6 * m);
  const [hx, hy] = pol(cx, cy, R * 0.44, 30 * h + m / 2);
  const wm = Math.max(10, R * 0.045);
  const wh = Math.max(16, R * 0.075);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      {hl === 'hour' && <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={HRC} strokeOpacity={0.25} strokeWidth={wh + 26} strokeLinecap="round" />}
      {hl === 'min' && <line x1={cx} y1={cy} x2={mx} y2={my} stroke={MIN} strokeOpacity={0.25} strokeWidth={wm + 26} strokeLinecap="round" />}
      <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={HRC} strokeWidth={wh} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={mx} y2={my} stroke={MIN} strokeWidth={wm} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={Math.max(9, R * 0.045)} fill={INK} />
    </svg>
  );
};

/** An arc (clockwise from angle a0 by `sweep` degrees) at radius r, drawn progressively between frames s and s+dur. */
const Arc: React.FC<{ cx: number; cy: number; r: number; a0: number; sweep: number; color: string; start: number; dur?: number; end?: number; width?: number }> = ({ cx, cy, r, a0, sweep, color, start, dur = 24, end = INF, width = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  if (p * sweep < 1) return null;
  const circ = 2 * Math.PI * r;
  const len = (circ * sweep * p) / 360;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${len} ${circ}`} transform={`rotate(${a0 - 90} ${cx} ${cy})`} />
    </svg>
  );
};

/** The smaller angle between the hands as a gold sector, live from the exact time h:m. */
const Gap: React.FC<{ cx: number; cy: number; R: number; h: number; m: number; start: number; end?: number }> = ({ cx, cy, R, h, m, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const hour = 30 * h + m / 2, min = 6 * m;
  const rel = ((((min - hour) % 360) + 540) % 360) - 180; // minute hand ahead > 0
  if (Math.abs(rel) < 0.3) return null; // hands coincide: no stray hairline
  const a0 = rel >= 0 ? hour : min;
  const [x0, y0] = pol(cx, cy, R, a0);
  const [x1, y1] = pol(cx, cy, R, a0 + Math.abs(rel));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <path d={`M ${cx} ${cy} L ${x0} ${y0} A ${R} ${R} 0 0 1 ${x1} ${y1} Z`} fill={GOLD} fillOpacity={0.55} stroke={GOLD} strokeWidth={3} strokeLinejoin="round" />
    </svg>
  );
};
/** Three 30° steps from 12 to 3 on the rim. */
const Steps: React.FC<{ cx: number; cy: number; R: number; start: number; end?: number }> = ({ start, end, R, ...c }) => (
  <>{[0, 1, 2].map((k) => <Arc key={k} {...c} r={R * 1.05} a0={30 * k + 2} sweep={26} color={GOLD} start={start + 10 * k} dur={10} end={end} />)}</>
);
/** Linear clock time (minutes) running from a to b between frames s and e. */
const run = (f: number, s: number, e: number, a: number, b: number) => interpolate(f, [s, e], [a, b], clamp);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- the choice row and the question cards ----------
const CHOICES = [['A', '3:15'], ['B', '3:16'], ['C', '3:17'], ['D', '3:18'], ['E', '3:20']];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; redAt?: (number | undefined)[] }> = ({ x, y, size = 56, pulses = [], greenAt = INF, start = -20, redAt = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const r = redAt[i];
        const red = r !== undefined && f >= r;
        const now = red && !redAt.some((o) => o !== undefined && o > r && f >= o); // the trap being told
        const on = green || now;
        const bg = green ? OK : now ? RED : C.card;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: bg, color: on ? '#fff' : red ? RED : INK, border: `4px solid ${on ? bg : p > 0.01 ? HRC : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${green ? lerp(0.85, 1, pop(f, greenAt)) : 1 + 0.08 * p})` }}>
            <span style={{ color: on ? '#fff' : red ? RED : HRC, marginRight: 10 }}>{l}</span>
            {v}
            {green && <span style={{ position: 'absolute', right: -24, top: -30, width: 56, height: 56, boxSizing: 'border-box', borderRadius: 28, border: `4px solid ${OK}`, background: '#fff', color: OK, fontSize: 48, lineHeight: '48px', textAlign: 'center' }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const cardStyle = (x: number, y: number, w: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.36 });
/** Highlight at a constant weight: lib's Mark turns bolder and re-wraps the card. */
const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = on >= INF ? 0 : ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const QCard: React.FC<{ x: number; y: number; w: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, start = -20, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardStyle(x, y, w), ...fadeUp(f, start, 8) }}>
      Mia looks at a clock at every time <Hi on={m2}>from 3:00 to 3:59</Hi> that is a <Hi on={m1}>whole number of minutes</Hi>. At which of these times are the hour hand and the minute hand <Hi on={m3}>closest together</Hi>?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; start?: number; b?: number }> = ({ x, y, w, start = -20, b = -20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardStyle(x, y, w), ...fadeUp(f, start, 8) }}>
      Now Mia looks at the clock at every whole minute from 6:00 to 6:59.
      <span style={{ opacity: ease(f, b, 10) }}> At which of these times are the hour hand and the minute hand closest together?</span>
    </div>
  );
};

// ---------- one minute, cut into 11 parts, with Mia's two looks at the ends ----------
type Ends = [number, number];
const MinLine: React.FC<{ x: number; y: number; U: number; k: number; start: number; dotAt: number; flags: Ends; names: [string, string]; green?: 0 | 1; greenAt?: number; end?: number }> = ({ x, y, U, k, start, dotAt, flags, names, green, greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = ease(f, start, 20);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={x} y1={y} x2={x + 11 * U * g} y2={y} stroke={MET} strokeWidth={8} strokeLinecap="round" />
        {Array.from({ length: 12 }, (_, i) => i <= 11 * g && <line key={i} x1={x + i * U} y1={y - 16} x2={x + i * U} y2={y + 16} stroke={MET} strokeWidth={5} strokeLinecap="round" />)}
        {([0, 1] as const).map((s) => {
          if (f < flags[s]) return null;
          const fx = x + 11 * U * s, d = s ? 1 : -1, c = green === s && f >= greenAt ? OK : INK;
          return (
            <g key={s} opacity={ease(f, flags[s], 8)}>
              <line x1={fx} y1={y + 16} x2={fx} y2={y - 100} stroke={c} strokeWidth={9} strokeLinecap="round" />
              <polygon points={`${fx},${y - 104} ${fx + d * 74},${y - 78} ${fx},${y - 52}`} fill={c} />
            </g>
          );
        })}
        {f >= dotAt && <circle cx={x + k * U} cy={y} r={24 * pop(f, dotAt)} fill={GOLD} stroke="#fff" strokeWidth={5} />}
      </svg>
      {([0, 1] as const).map((s) => <Label key={s} x={x + 11 * U * s} y={y + 28} start={flags[s]} color={green === s && f >= greenAt ? OK : INK}>{names[s]}</Label>)}
      <Label x={x + k * U} y={y + 28} start={dotAt} color="#b07f00">meet</Label>
    </div>
  );
};
const Bracket: React.FC<{ x0: number; x1: number; y: number; color: string; start: number }> = ({ x0, x1, y, color, start }) => {
  const f = useCurrentFrame();
  if (ease(f, start, 12) < 0.05) return null;
  return <div style={{ position: 'absolute', left: x0, top: y, width: (x1 - x0) * ease(f, start, 12), height: 20, boxSizing: 'border-box', border: `6px solid ${color}`, borderBottom: 'none', borderRadius: '10px 10px 0 0' }} />;
};
/** Dashed empty time box that is filled with the answer at `fill`. */
const TimeBox: React.FC<{ x: number; y: number; start: number; fill: number; value: string }> = ({ x, y, start, fill, value }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f >= fill;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', fontSize: 60, fontWeight: 900, opacity: ease(f, start, 10) }}>
      closest at
      <div style={{ width: 300, height: 120, boxSizing: 'border-box', borderRadius: 26, border: `6px ${on ? 'solid' : 'dashed'} ${on ? OK : MET}`, background: on ? OK : '#fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, transform: `scale(${on ? lerp(0.9, 1, pop(f, fill)) : 1})` }}>{on ? value : ''}</div>
    </div>
  );
};
const Half = () => <span style={{ fontSize: '1.3em', lineHeight: 0.8 }}>½</span>;

// ---------- scene geometry ----------
const BIG = { cx: 560, cy: 460, R: 310 };
const LEFT = { cx: 330, cy: 400, R: 220 };
const SC = { cx: 330, cy: 430, R: 240 }; // sol1-gain, sol1-meet, variant-answer
const SM = { cx: 280, cy: 430, R: 200 }; // beside the minute line
const LN = { x: 640, y: 520, U: 100, k: 4 };
const MEET = 180 / 11; // minutes past 3:00

// ---------- question ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const beat = wd(scene, 0, 'every');
  const pulse = 1 + 0.03 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - beat) / 24)));
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${pulse})`, transformOrigin: `${BIG.cx}px ${BIG.cy}px` }}>
        <Dial {...BIG} start={-20} />
        <Hands {...BIG} h={3} m={0} from={-20} />
      </div>
      <Chip x={1010} y={330} start={wd(scene, 0, 'mia')} color={HRC} size={84} soft>Mia</Chip>
      <Label x={1010} y={480} center={false} start={beat} size={60} color={MUTED}>checks every minute</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 24);
  const c = { cx: lerp(BIG.cx, LEFT.cx, k), cy: lerp(BIG.cy, LEFT.cy, k), R: lerp(BIG.R, LEFT.R, k) };
  return (
    <>
      <Dial {...c} start={-20} />
      <Hands {...c} h={3} m={0} from={-20} />
      <QCard x={640} y={150} w={1230} start={14} m1={wd(scene, 1, 'whole')} m2={wd(scene, 1, 'from')} m3={wd(scene, 2, 'closest')} />
      <ChoiceRow x={640} y={490} start={40} pulses={['fifteen', 'sixteen', 'seventeen', 'eighteen', 'twenty'].map((w) => wd(scene, 3, w))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Dial {...LEFT} start={-20} />
    <Hands {...LEFT} h={3} m={0} from={-20} />
    <QCard x={640} y={150} w={1230} m3={wd(scene, 0, 'closest')} m1={wd(scene, 1, 'whole')} />
    <ChoiceRow x={640} y={490} />
    <Chip x={640} y={650} start={wd(scene, 0, 'smallest')} color={HRC} size={50}>closest = smallest angle</Chip>
    <Chip x={1300} y={650} start={wd(scene, 1, 'whole')} color={HRC} size={50} soft>whole minutes only</Chip>
  </>
);

const PC = { cx: 270, cy: 380, R: 200 };
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Dial {...PC} start={-20} />
    <Hands {...PC} h={3} m={0} from={-20} />
    <QCard x={510} y={140} w={840} />
    <ChoiceRow x={60} y={680} />
    <Countdown scene={scene} seconds={5} x={1610} y={520} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Gain: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const min = wd(scene, 0, 'minute'), hour = wd(scene, 0, 'hour');
  const steps = wd(scene, 2, 'three', 1);
  return (
    <>
      <Dial {...SC} />
      <Hands {...SC} h={3} m={0} hl={f >= hour && f < L2 ? 'hour' : f >= min && f < hour ? 'min' : null} />
      <Chip x={700} y={140} start={wd(scene, 0, 'six')} color={MIN} size={56}>minute hand: 6° a minute</Chip>
      <Chip x={700} y={250} start={wd(scene, 0, 'half')} color={HRC} size={56}><span>hour hand: <Half />° a minute</span></Chip>
      <EqSplit x={700} y={385} size={80} parts={[[T`6 - ${HALF} =`, wd(scene, 1, 'gains')], [MX(5, 1, 2), wd(scene, 1, 'five')], [W('° gained a minute'), wd(scene, 1, 'degrees')]]} />
      <Steps {...SC} start={steps} />
      <EqSplit x={700} y={620} size={80} parts={[[T`3`, steps], [T`\times\;30^\circ`, wd(scene, 2, 'thirty')], [T`= 90^\circ`, wd(scene, 2, 'ninety')], [W('ahead'), wd(scene, 2, 'ninety')]]} />
      <Label x={580} y={180} start={wd(scene, 2, 'ninety')} size={60} color="#b07f00">90°</Label>
      <Label x={330} y={700} start={L3} size={56} color={MUTED}>3:00</Label>
    </>
  );
};

const Meet: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const go = wd(scene, 1, 'sixteen');
  const k = ease(f, L3, 20);
  const c = { cx: lerp(SC.cx, SM.cx, k), cy: SC.cy, R: lerp(SC.R, SM.R, k) };
  const m = run(f, go, wd(scene, 1, 'minutes'), 0, MEET);
  return (
    <>
      <Dial {...c} start={-20} />
      <Gap {...c} h={3} m={m} start={go} />
      <Hands {...c} h={3} m={m} from={-20} />
      <Win from={-20} to={go}>
        <Steps {...SC} start={-60} />
        <Label x={580} y={180} start={-20} size={60} color="#b07f00">90°</Label>
      </Win>
      <EqSplit x={700} y={125} size={84} end={L3} parts={[[T`\phantom{=}\;90`, wd(scene, 0, 'ninety')], [T`\div\;5${HALF}`, wd(scene, 0, 'five')]]} />
      <EqSplit x={700} y={345} size={84} end={L3} parts={[[T`=\;180`, wd(scene, 1, 'one', 0, -23)], [T`\div\;11`, wd(scene, 1, 'eleven')]]} />
      <EqSplit x={700} y={478} size={84} end={L3} parts={[[T`=\;16`, go], [FR(4, 11), wd(scene, 1, 'four')], [W('minutes'), wd(scene, 1, 'minutes')]]} />
      <EqSplit x={840} y={150} size={76} parts={[[W('they meet'), L3], [MX(16, 4, 11), L3], [W('minutes past 3:00'), L3]]} />
      <MinLine {...LN} start={L3} dotAt={wd(scene, 2, 'exact')} flags={[wd(scene, 2, 'before'), wd(scene, 2, 'after')]} names={['Mia looks', 'Mia looks']} />
    </>
  );
};

const Compare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const early = wd(scene, 1, 'early'), a = wd(scene, 2, 'three'), end = lineEnd(scene, 2);
  const dot = LN.x + LN.k * LN.U, right = LN.x + 11 * LN.U;
  const b1 = wd(scene, 0, 'four'), b2 = wd(scene, 0, 'seven');
  const col = f >= early ? OK : INK;
  return (
    <>
      <Confetti x={1650} y={740} start={end} seed={7} />
      <Dial {...SM} start={-20} />
      <Hands {...SM} h={3} m={run(f, a, a + 12, MEET, 16)} from={-20} />
      <ChoiceRow x={640} y={125} greenAt={end} />
      <MinLine {...LN} start={-30} dotAt={-60} flags={[-20, -20]} names={f >= a ? ['3:16', '3:17'] : ['Mia looks', 'Mia looks']} green={0} greenAt={early} />
      <Bracket x0={LN.x + 14} x1={dot - 6} y={LN.y - 62} color={col} start={b1} />
      <Bracket x0={dot + 6} x1={right - 14} y={LN.y - 62} color={MET} start={b2} />
      <Eq x={(LN.x + dot) / 2} y={LN.y - 270} center tex={FR(4, 11)} start={b1} size={72} color={col} />
      <Eq x={(dot + right) / 2} y={LN.y - 270} center tex={FR(7, 11)} start={b2} size={72} color={MUTED} />
      <Label x={1190} y={620} start={wd(scene, 1, 'steady')} size={54}>steady speed: shorter time, smaller gap</Label>
      <TimeBox x={880} y={704} start={wd(scene, 1, 'closest')} fill={a} value="3:16" />
      <Chime start={end} />
    </>
  );
};

const CK = { cx: 440, cy: 460, R: 320 };
const CheckS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const at59 = wd(scene, 2, 'three');
  const m = f < L3 ? run(f, wd(scene, 1, 'after'), wd(scene, 1, 'turn'), 16, 540 / 11) : run(f, L3, at59, 540 / 11, 59);
  const two = wd(scene, 0, 'two');
  const [tx, ty] = pol(CK.cx, CK.cy, CK.R, 97);
  return (
    <>
      <Dial {...CK} />
      <Gap {...CK} h={3} m={m} start={wd(scene, 0, 'gap')} />
      <Hands {...CK} h={3} m={m} />
      <Win from={two} to={L2}>
        <div style={{ position: 'absolute', left: tx + 14, top: ty - 5, width: 50, height: 8, borderRadius: 4, background: GOLD }} />
        <Label x={tx + 76} y={ty - 38} center={false} start={two} size={60} color="#b07f00">2°</Label>
      </Win>
      <Chip x={960} y={140} start={-20} color={OK} size={60}>at 3:16</Chip>
      <EqSplit x={960} y={265} size={80} parts={[[FR(4, 11), wd(scene, 0, 'four')], [T`\times\;5${HALF}`, wd(scene, 0, 'five')], [T`= 2^\circ`, two]]} lastColor={OK} />
      <Label x={960} y={500} center={false} start={wd(scene, 1, 'after')} size={56}>after the meeting:</Label>
      <Label x={960} y={580} center={false} start={wd(scene, 1, 'half')} size={56} color="#b07f00">opens up to a half turn</Label>
      <Label x={960} y={690} center={false} start={wd(scene, 2, 'more')} size={56}>
        at 3:59: still more than <span style={{ opacity: ease(f, wd(scene, 2, 'one'), 8), color: RED }}>120°</span>
      </Label>
    </>
  );
};

// ---------- solution 2 ----------
const NX = (n: number) => 960 + 40 * (n - 180);
const NY = 710;
const S2 = { cx: 1450, cy: 450, R: 280 };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const line = wd(scene, 3, 'multiple'), t180 = wd(scene, 3, 'one');
  const n176 = wd(scene, 4, 'one'), n187 = wd(scene, 5, 'one');
  const four = wd(scene, 4, 'four'), seven = wd(scene, 5, 'seven'), win = wd(scene, 5, 'sixteen');
  const g = ease(f, line, 20);
  const col = f >= win ? OK : INK;
  const m = run(f, wd(scene, 1, 'drops'), wd(scene, 1, 'minus'), 0, 10); // the gap shrinks, far from the meeting
  return (
    <>
      <Win from={0} to={at(scene, 2)}>
        <Dial {...S2} start={-20} />
        <Gap {...S2} h={3} m={m} start={wd(scene, 1, 'gap')} />
        <Hands {...S2} h={3} m={m} from={-20} />
      </Win>
      <EqSplit x={80} y={120} size={72} parts={[[T`m`, wd(scene, 0, 'm')], [W('= minutes past 3:00'), wd(scene, 0, 'minutes')]]} />
      <EqSplit x={80} y={215} size={64} parts={[[W('gap ='), wd(scene, 1, 'gap')], [T`90`, wd(scene, 1, 'ninety', 1)], [T`-\;5${HALF}m`, wd(scene, 1, 'minus')]]} />
      <EqSplit x={80} y={395} size={64} end={at(scene, 2)} parts={[[W('starts at 90°,'), wd(scene, 1, 'ninety')], [<span>drops 5<Half />° a minute</span>, wd(scene, 1, 'drops')]]} />
      <EqSplit x={80} y={385} size={64} parts={[[W('doubled ='), wd(scene, 2, 'double')], [T`180`, wd(scene, 2, 'one')], [T`-`, wd(scene, 2, 'minus')], [T`11m`, wd(scene, 2, 'eleven')]]} />
      <Label x={960} y={384} center={false} start={wd(scene, 2, 'm')} end={win} size={50} color={MUTED}>after the meeting: <Tex tex={T`11m - 180`} size={60} color={MUTED} /></Label>
      {f >= line && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={NX(180) - 860 * g} y1={NY} x2={NX(180) + 860 * g} y2={NY} stroke={MET} strokeWidth={8} strokeLinecap="round" />
          {[165, 176, 187, 198].map((n) => <circle key={n} cx={NX(n)} cy={NY} r={16 * ease(f, line + 10, 10)} fill={n === 176 && f >= win ? OK : HRC} />)}
          {f >= t180 && <line x1={NX(180)} y1={NY + 20} x2={NX(180)} y2={NY - 150} stroke={GOLD} strokeWidth={10} strokeLinecap="round" />}
        </svg>
      )}
      <Label x={NX(198) + 10} y={NY + 28} start={line + 10} end={n187} size={50} color={HRC}>multiples of 11</Label>
      <Chip x={NX(180)} y={NY - 222} center start={t180} color={GOLD} size={56}>180</Chip>
      <Eq x={1050} y={140} tex={T`11 \times 16 =`} start={at(scene, 4)} size={80} />
      <Eq x={1486} y={140} tex="176" start={n176} size={80} color={col} />
      <Label x={NX(176)} y={NY + 28} start={n176} size={60} color={col}>176</Label>
      <Bracket x0={NX(176)} x1={NX(180) - 8} y={NY - 48} color={col} start={four} />
      <Label x={NX(176) + 48} y={NY - 122} start={four} size={50} color={col}>4 away</Label>
      <Eq x={1050} y={250} tex={T`11 \times 17 =`} start={at(scene, 5)} size={80} />
      <Eq x={1486} y={250} tex="187" start={n187} size={80} />
      <Label x={NX(187)} y={NY + 28} start={n187} size={60}>187</Label>
      <Bracket x0={NX(180) + 8} x1={NX(187)} y={NY - 48} color={INK} start={seven} />
      <Label x={NX(187) - 140} y={NY - 122} start={seven} size={50}>7 away</Label>
      <Chip x={1050} y={370} start={win} color={OK} size={64}>16 minutes ✓</Chip>
      <Chip x={80} y={505} start={wd(scene, 6, 'compare')} color={HRC} size={52}>Pick it: to compare gaps</Chip>
    </>
  );
};

// ---------- traps: one clock, its hands cut to each true time together with the choice chip ----------
const TR = { cx: 370, cy: 470, R: 290 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = [-20, at(scene, 2), at(scene, 3), at(scene, 5)]; // A, C, D, E
  const now = f >= s[3] ? 3 : f >= s[2] ? 2 : f >= s[1] ? 1 : 0;
  const m = [15, 17, 18, 20][now];
  const gapAt = [wd(scene, 1, 'crept'), wd(scene, 2, 'gap'), wd(scene, 4, 'minute'), wd(scene, 6, 'hands')][now];
  const X = 760;
  return (
    <>
      <Dial {...TR} />
      <Gap {...TR} h={3} m={m} start={gapAt} />
      <Hands {...TR} h={3} m={m} from={-20} hl={now === 0 && f >= wd(scene, 0, 'points') && f < at(scene, 1) ? 'min' : now === 0 && f >= at(scene, 1) ? 'hour' : null} />
      <ChoiceRow x={X} y={140} size={54} start={-20} redAt={[s[0], undefined, s[1], s[2], s[3]]} />
      <Win from={-20} to={s[1]}>
        <Label x={X} y={310} center={false} start={wd(scene, 0, 'points')} size={60} color={MIN}>minute hand right on the 3</Label>
        <Label x={X} y={420} center={false} start={wd(scene, 1, 'hour')} size={60} color={HRC}>the hour hand didn’t wait</Label>
        <Label x={X} y={530} center={false} start={wd(scene, 1, 'seven')} size={72} color={RED}>gap = 7<Half />°</Label>
      </Win>
      <Win from={s[1]} to={s[2]}>
        <Label x={X} y={310} center={false} start={s[1]} size={60}>just after the meeting</Label>
        <Label x={X} y={420} center={false} start={wd(scene, 2, 'gap')} size={68} color={OK}>3:16 gap = 2°</Label>
        <Label x={X} y={530} center={false} start={wd(scene, 2, 'three', 1)} size={68} color={RED}>3:17 gap = 3<Half />°</Label>
      </Win>
      <Win from={s[2]} to={s[3]}>
        <Label x={X} y={310} center={false} start={wd(scene, 3, 'rounded')} size={60} color={RED}>gain 5<Half /> rounded down to 5 ✗</Label>
        <EqSplit x={X} y={420} size={80} parts={[[T`90 \div 5`, wd(scene, 3, 'ninety')], [T`= 18`, wd(scene, 3, 'eighteen', 1)]]} />
        <Label x={X} y={550} center={false} start={wd(scene, 4, 'nine')} size={72} color={RED}>9° too far</Label>
      </Win>
      <Win from={s[3]}>
        <Label x={X} y={310} center={false} start={wd(scene, 5, 'hour')} size={60} color={RED}>hour hand on the 4 already ✗</Label>
        <Label x={X} y={420} center={false} start={wd(scene, 5, 'only')} size={60} color={HRC}>it gets there at 4:00</Label>
        <Label x={X} y={530} center={false} start={wd(scene, 6, 'twenty', 1)} size={72} color={RED}>gap = 20°</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Dial {...LEFT} />
    <Hands {...LEFT} h={6} m={0} />
    <Chip x={640} y={150} start={0} color={HRC} size={56}>Your turn!</Chip>
    <VCard x={640} y={270} w={1230} start={wd(scene, 0, 'now')} b={wd(scene, 1, 'at')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Dial {...PC} start={-20} />
    <Hands {...PC} h={6} m={0} from={-20} />
    <VCard x={510} y={140} w={840} />
    <Countdown scene={scene} seconds={5} x={1610} y={520} tick={TICK} />
  </>
);

const VL = { x: 740, y: 725, U: 88, k: 8 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wd(scene, 4, 'six'), end = lineEnd(scene, 4), L6 = at(scene, 5);
  const half = wd(scene, 0, 'half');
  const dot = VL.x + VL.k * VL.U;
  return (
    <>
      <Confetti x={1600} y={530} start={end} seed={11} />
      <Dial {...SC} />
      <Hands {...SC} h={6} m={run(f, a, a + 24, 0, 33)} />
      <Arc {...SC} r={SC.R * 1.05} a0={2} sweep={176} color={GOLD} start={half} dur={30} end={a} />
      <Label x={330} y={700} start={wd(scene, 0, 'one')} end={a} size={60} color="#b07f00">180° ahead</Label>
      <Label x={330} y={700} start={a}><Tex tex={T`11 \times 33 = 363`} size={60} /></Label>
      <EqSplit x={700} y={130} size={80} parts={[[T`2 \times 180`, wd(scene, 1, 'double')], [T`= 360`, wd(scene, 1, 'three')]]} />
      <EqSplit x={700} y={240} size={80} parts={[[T`11 \times 32`, wd(scene, 2, 'eleven')], [T`= 352`, wd(scene, 2, 'three')]]} />
      <Chip x={1370} y={242} start={wd(scene, 2, 'eight')} color={MUTED} soft size={54}>8 away</Chip>
      <EqSplit x={700} y={350} size={80} parts={[[T`352 + 11`, wd(scene, 3, 'add')], [T`= 363`, wd(scene, 3, 'three', 0, -26)]]} />
      <Chip x={1370} y={352} start={wd(scene, 3, 'three', 1)} color={OK} size={54}>3 away</Chip>
      <TimeBox x={700} y={470} start={wd(scene, 3, 'closest')} fill={a} value="6:33" />
      <Chime start={end} />
      <MinLine {...VL} start={L6} dotAt={L6 + 10} flags={[L6 + 14, L6 + 14]} names={['before', 'after']} green={1} greenAt={wd(scene, 5, 'after')} />
      <Bracket x0={dot + 6} x1={VL.x + 11 * VL.U - 12} y={VL.y - 54} color={OK} start={wd(scene, 5, 'after')} />
    </>
  );
};

// ---------- recap ----------
const RC = { cx: 960, cy: 470, R: 320 };
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const m = run(f, L2, wd(scene, 1, 'up'), 5, MEET);
  const bye = wd(scene, 1, 'bye');
  const cmp = wd(scene, 0, 'compare');
  return (
    <>
      <Win from={-20} to={L2}>
        <Label x={960} y={190} start={wd(scene, 0, 'find')} size={68} weight={900}>1. Find when the hands meet</Label>
        <Label x={960} y={300} start={cmp} size={68} weight={900}>2. Compare the whole minutes on either side</Label>
        <MinLine x={410} y={620} U={100} k={4} start={-30} dotAt={wd(scene, 0, 'meet')} flags={[cmp, cmp + 10]} names={['before', 'after']} />
      </Win>
      <Win from={L2} to={bye}>
        <Dial {...RC} start={-20} />
        <Gap {...RC} h={3} m={m} start={-20} />
        <Hands {...RC} h={3} m={m} from={-20} />
      </Win>
      <SignOff start={bye} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-gain': Gain,
  'sol1-meet': Meet,
  'sol1-compare': Compare,
  'sol1-check': CheckS,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the clock at 3:00 and an arrow for the minute hand. No near-touching hands, no answer.
export const Thumb: React.FC = () => {
  const c = { cx: 310, cy: 300, R: 285 };
  const line = (deg: number, r: number, color: string, w: number) => {
    const [x, y] = pol(c.cx, c.cy, c.R * r, deg);
    return <line x1={c.cx} y1={c.cy} x2={x} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" />;
  };
  const [ax, ay] = pol(c.cx, c.cy, c.R * 0.5, 8);
  const [bx, by] = pol(c.cx, c.cy, c.R * 0.5, 52);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Tiniest', <span key="g" style={{ color: RED }}>Gap?</span>]}>
      <svg width={620} height={600}>
        <circle cx={c.cx} cy={c.cy} r={c.R} fill="#fff" stroke="#cfd4e2" strokeWidth={14} />
        {Array.from({ length: 12 }, (_, k) => {
          const [tx, ty] = pol(c.cx, c.cy, c.R * 0.8, k * 30);
          return <text key={k} x={tx} y={ty} fontSize={60} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={INK}>{k || 12}</text>;
        })}
        <path d={`M ${ax} ${ay} A ${c.R * 0.5} ${c.R * 0.5} 0 0 1 ${bx} ${by}`} fill="none" stroke={GOLD} strokeWidth={18} strokeLinecap="round" />
        <polygon points="0,-30 38,0 0,30" fill={GOLD} transform={`translate(${bx} ${by}) rotate(54)`} />
        {line(90, 0.52, HRC, 32)}
        {line(0, 0.66, MIN, 22)}
        <circle cx={c.cx} cy={c.cy} r={20} fill={INK} />
      </svg>
    </ThumbFrame>
  );
};
