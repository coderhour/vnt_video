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

export const SLUG = '2026-12-21-hands-almost-touch';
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
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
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
        const [dx, dy] = pol(cx, cy, R * 0.93, k * 30);
        const [tx, ty] = pol(cx, cy, R * 0.74, k * 30);
        return (
          <g key={k}>
            <circle cx={dx} cy={dy} r={Math.max(3, R * 0.014)} fill="#b8bfd0" />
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
  const [mx, my] = pol(cx, cy, R * 0.82, 6 * m);
  const [hx, hy] = pol(cx, cy, R * 0.55, 30 * h + m / 2);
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

/** A gold "meeting" spark. */
const Spark: React.FC<{ x: number; y: number; r: number; start: number; end?: number }> = ({ x, y, r, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const pts = Array.from({ length: 16 }, (_, k) => {
    const rr = k % 2 === 0 ? r : r * 0.42;
    const a = (k * Math.PI) / 8;
    return `${x + rr * Math.sin(a)},${y - rr * Math.cos(a)}`;
  }).join(' ');
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <g transform={`translate(${x} ${y}) scale(${p * (1 + 0.06 * Math.sin((f - start) / 5))}) translate(${-x} ${-y})`}>
        <polygon points={pts} fill={GOLD} stroke="#fff" strokeWidth={4} style={{ filter: 'drop-shadow(0 0 10px rgba(245,181,10,0.7))' }} />
      </g>
    </svg>
  );
};

// ---------- the choice row and the question card ----------
const CHOICES = [['A', '3'], ['B', '4'], ['C', '6'], ['D', '7'], ['E', '11']];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0, end = INF, gap = 20 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? HRC : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : HRC, marginRight: 10 }}>{l}</span>
            {v}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A clock is read {mk(m1, 'at the start of each minute')} {mk(m2, 'from 12:00 to 11:59')}. At how many of these times is the {mk(m3, 'smaller angle')} between the hour hand and minute hand {mk(m4, 'less than 2°')}?
    </div>
  );
};

/** The variant card (no choices). */
const VCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; a?: number; b?: number; c?: number; d?: number }> = ({ x = 60, y = 150, w, sz = 48, a = 0, b = 0, c = 0, d = 0 }) => {
  const f = useCurrentFrame();
  const o = (s: number) => ease(f, s, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      <span style={{ opacity: o(a) }}>Same clock, read each minute from 12:00 to 11:59</span>
      <span style={{ opacity: o(b) }}> (720 readings).</span>
      <span style={{ opacity: o(c) }}> How many times is the smaller angle less than</span>
      <span style={{ opacity: o(d) }}> 4°?</span>
    </div>
  );
};

// ---------- the one-minute window line (elevenths) ----------
const U = 80; // px per 1/11 of a minute
type MinTick = { k: number; label?: string; start: number; color?: string; end?: number };
const Bracket: React.FC<{ x0: number; x1: number; y: number; color: string; start: number; end?: number }> = ({ x0, x1, y, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end || ease(f, start, 12) < 0.02) return null;
  return <div style={{ position: 'absolute', left: x0, top: y, width: (x1 - x0) * ease(f, start, 12), height: 18, boxSizing: 'border-box', border: `6px solid ${color}`, borderBottom: 'none', borderRadius: '10px 10px 0 0' }} />;
};
const WL: React.FC<{ cx: number; y: number; start: number; N?: number; dotAt?: number; win?: number; winAt?: number; minutes?: MinTick[]; end?: number; openAt?: number }> = ({
  cx, y, start, N = 9, dotAt = INF, win = 0, winAt = INF, minutes = [], end = INF, openAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (k: number) => cx + k * U;
  const g = ease(f, start, 22);
  const wp = ease(f, winAt, 16);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: px(-N), top: y - 4, width: 2 * N * U * g, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: 2 * N + 1 }, (_, i) => i - N).map((k) => (
        <div key={k} style={{ position: 'absolute', left: px(k) - 2, top: y - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: Math.abs(k) * U <= N * U * g ? 1 : 0 }} />
      ))}
      {win > 0 && f >= winAt && (
        <div style={{ position: 'absolute', left: px(-win * wp), top: y - 24, width: 2 * win * U * wp, height: 48, borderRadius: 10, background: 'rgba(33,196,93,0.28)' }} />
      )}
      {win > 0 && f >= winAt + 12 && [-win, win].map((k) => (
        <div key={k} style={{ position: 'absolute', left: px(k) - 17, top: y - 17, width: 34, height: 34, borderRadius: '50%', boxSizing: 'border-box', background: '#fff', border: `6px solid ${f >= openAt ? RED : OK}`, transform: `scale(${pop(f, winAt + 12)})` }} />
      ))}
      {minutes.map((mt) => f >= mt.start && f < (mt.end ?? INF) && (
        <div key={mt.k}>
          <div style={{ position: 'absolute', left: px(mt.k) - 5, top: y - 40, width: 10, height: 80, borderRadius: 5, background: mt.color ?? INK, transform: `scaleY(${ease(f, mt.start, 8)})` }} />
          {mt.label && <div style={{ position: 'absolute', left: px(mt.k) - 110, top: y + 44, width: 220, textAlign: 'center', fontSize: 52, fontWeight: 900, color: mt.color ?? INK, opacity: ease(f, mt.start, 8) }}>{mt.label}</div>}
        </div>
      ))}
      {f >= dotAt && <div style={{ position: 'absolute', left: px(0) - 22, top: y - 22, width: 44, height: 44, borderRadius: '50%', background: GOLD, transform: `scale(${pop(f, dotAt)})`, boxShadow: '0 0 18px rgba(245,181,10,0.8)' }} />}
    </div>
  );
};

// ---------- scene geometry ----------
const BIG = { cx: 560, cy: 430, R: 300 };
const LEFT = { cx: 330, cy: 400, R: 200 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.04 * Math.sin(Math.min(1, f / 26) * Math.PI);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${pulse})`, transformOrigin: `${BIG.cx}px ${BIG.cy}px` }}>
        <Dial {...BIG} />
        <Hands {...BIG} h={10} m={8} />
      </div>
      {/* a kitchen shelf with a mug */}
      <div style={{ position: 'absolute', left: 210, top: 780, width: 700, height: 18, borderRadius: 9, background: '#c9a27a' }} />
      <div style={{ position: 'absolute', left: 770, top: 712, width: 76, height: 68, borderRadius: '8px 8px 22px 22px', background: '#fff', border: `6px solid ${MET}`, boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: 836, top: 726, width: 34, height: 38, borderRadius: '50%', border: `6px solid ${MET}`, boxSizing: 'border-box' }} />
      <Chip x={1010} y={330} start={wd(scene, 0, 'calvin')} color={HRC} size={84} soft>Calvin</Chip>
      <Label x={1010} y={470} center={false} start={wd(scene, 0, 'every')} size={56} color={MUTED}>checks every minute</Label>
    </>
  );
};

// ---------- question ----------
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const c = { cx: lerp(BIG.cx, LEFT.cx, k), cy: lerp(BIG.cy, LEFT.cy, k), R: lerp(BIG.R, LEFT.R, k) };
  const pulses = ['three', 'four', 'six', 'seven', 'eleven'].map((w) => wd(scene, 3, w));
  return (
    <>
      <Dial {...c} />
      <Hands {...c} h={10} m={8} />
      <QCard x={640} y={150} w={1230} m1={wd(scene, 1, 'once')} m2={wd(scene, 1, 'twelve')} m3={wd(scene, 2, 'smaller')} m4={wd(scene, 2, 'less')} />
      <ChoiceRow x={640} y={500} size={56} start={40} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Dial {...LEFT} />
    <Hands {...LEFT} h={10} m={8} />
    <Label x={640} y={150} center={false} start={0} size={60} color={MUTED}>What we know</Label>
    <EqSplit x={640} y={250} size={84} parts={[[T`12`, wd(scene, 0, 'twelve')], [T`\times 60`, wd(scene, 0, 'sixty')], [T`=\; 720`, wd(scene, 0, 'seven')], [W('readings'), wd(scene, 0, 'readings')]]} lastColor={INK} />
    <Label x={640} y={440} center={false} w={1200} start={wd(scene, 1, 'less')} size={56}>less than 2° <span style={{ color: MUTED }}>→</span> hands almost on top of each other</Label>
    <Chip x={640} y={640} start={wd(scene, 1, 'exactly')} color={RED} soft size={60}>exactly 2° ✗</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} />
    <ChoiceRow x={60} y={500} size={52} />
    <Dial cx={1010} cy={655} R={175} />
    <Hands cx={1010} cy={655} R={175} h={10} m={8} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1-speeds ----------
const SC = { cx: 480, cy: 450, R: 280 };
const Speeds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const tog = wd(scene, 2, 'together');
  const six = wd(scene, 0, 'six');
  const half = wd(scene, 0, 'half');
  const hl = f >= six && f < half - 10 ? 'min' : f >= half && f < at(scene, 1) ? 'hour' : null;
  return (
    <>
      <Dial {...SC} />
      <Hands {...SC} h={10} m={8} to={tog} hl={hl} />
      <Hands {...SC} h={0} m={0} from={tog} />
      <Chip x={900} y={190} start={six} color={MIN} size={56}>minute hand: 6° per minute</Chip>
      <Chip x={900} y={310} start={half} color={HRC} size={56}><span>hour hand: <span style={{ fontSize: 76 }}>½</span>° per minute</span></Chip>
      <EqSplit x={900} y={450} size={72} parts={[[T`6 - ${HALF} =`, wd(scene, 1, 'minute', 1)], [MX(5, 1, 2), wd(scene, 1, 'five')]]} lastColor={OK} end={L3} />
      <Label x={900} y={630} center={false} start={wd(scene, 1, 'gains')} end={L3} size={56}>gains 5<span style={{ fontSize: 76 }}>½</span>° per minute</Label>
      <Spark x={SC.cx} y={SC.cy - SC.R * 0.5} r={40} start={tog + 6} />
      <Label x={900} y={470} center={false} start={wd(scene, 2, 'meet')} size={72} color={GOLD}>meeting</Label>
    </>
  );
};

// ---------- sol1-meet ----------
const Meet: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const lapA = wd(scene, 0, 'gains');
  const [dx, dy] = pol(SC.cx, SC.cy, SC.R * 0.96, 360 * ease(f, lapA, 60));
  const hours = ['12', ...Array.from({ length: 11 }, (_, k) => String(k + 1))];
  const BW = 130, BG = 12;
  const bx = (k: number) => 960 - (12 * BW + 11 * BG) / 2 + k * (BW + BG);
  const t0 = wd(scene, 2, 'meet');
  const drop = (k: number) => t0 + k * 4;
  return (
    <>
      <Win from={-20} to={L3}>
        <Dial {...SC} />
        <Hands {...SC} h={0} m={0} />
        <Arc cx={SC.cx} cy={SC.cy} r={SC.R * 0.96} a0={0} sweep={360} color={MIN} start={lapA} dur={60} end={L3} width={16} />
        {f >= lapA && f < lapA + 62 && <div style={{ position: 'absolute', left: dx - 18, top: dy - 18, width: 36, height: 36, borderRadius: '50%', background: MIN, border: '5px solid #fff' }} />}
      </Win>
      <Label x={SC.cx} y={SC.cy + 30} start={wd(scene, 0, 'three')} end={L3} size={72} weight={900} color={MIN}>360°</Label>
      <EqSplit x={840} y={240} size={76} end={L3} parts={[[T`360 \div 5${HALF} =`, wd(scene, 1, 'takes')], [MX(65, 5, 11), wd(scene, 1, 'sixty-five')], [W('minutes'), wd(scene, 1, 'minutes')]]} lastColor={OK} />
      <Chip x={840} y={440} start={wd(scene, 1, 'little')} end={L3} color={GOLD} soft size={56}>a little over an hour</Chip>
      {/* L3: the hour strip */}
      {hours.map((h, k) => (
        <Win key={k} from={L3} to={INF}>
          <div style={{ position: 'absolute', left: bx(k), top: 470, width: BW, textAlign: 'center', fontSize: 56, fontWeight: 900, color: k === 11 && f >= wd(scene, 2, 'eleven') ? RED : INK }}>{h}</div>
          <div style={{ position: 'absolute', left: bx(k), top: 545, width: BW, height: 120, boxSizing: 'border-box', borderRadius: 20, background: f >= drop(k) + 10 && k < 11 ? 'rgba(245,181,10,0.18)' : '#fff', border: `5px ${k === 11 ? 'dashed' : 'solid'} ${k === 11 && f >= wd(scene, 2, 'eleven') ? RED : '#cfd4e2'}` }} />
        </Win>
      ))}
      {Array.from({ length: 11 }, (_, k) => {
        if (f < drop(k)) return null;
        const p = ease(f, drop(k), 10);
        const y = lerp(330, 605, p);
        return (
          <div key={k} style={{ position: 'absolute', left: bx(k) + BW / 2 - 24, top: y - 24, width: 48, height: 48, borderRadius: '50%', background: GOLD, boxShadow: '0 0 16px rgba(245,181,10,0.8)', opacity: ease(f, drop(k), 4) }} />
        );
      })}
      <Chip x={960} y={250} center start={wd(scene, 2, 'eleven', 1)} color={OK} size={88}>11 meetings</Chip>
      <Label x={960} y={705} start={wd(scene, 2, 'hour', 1)} size={56} color={RED}>next meeting = 12:00 again</Label>
    </>
  );
};

// ---------- sol1-window ----------
const Window1: SceneComponent = ({ scene }) => {
  const WLX = 960, WLY = 740;
  const dot = wd(scene, 0, 'meeting');
  const w = wd(scene, 1, 'closer');
  const end = wd(scene, 1, 'four');
  return (
    <>
      <EqSplit x={160} y={125} size={84} parts={[[T`5${HALF}`, wd(scene, 0, 'five')], [W('° per minute'), wd(scene, 0, 'minute')]]} />
      <EqSplit x={160} y={285} size={84} parts={[[T`2 \div 5${HALF} =`, wd(scene, 0, 'two')], [FR(4, 11), wd(scene, 0, 'four')], [W('minute'), wd(scene, 0, 'elevenths')]]} lastColor={OK} />
      <WL cx={WLX} y={WLY} start={dot - 6} dotAt={dot} win={4} winAt={w} />
      <Label x={WLX} y={WLY + 44} start={dot + 6} size={56} color={GOLD}>meeting</Label>
      <Eq x={WLX - 4 * U} y={WLY - 235} center tex={FR(4, 11)} start={end} size={72} color={OK} />
      <Eq x={WLX + 4 * U} y={WLY - 235} center tex={FR(4, 11)} start={end} size={72} color={OK} />
    </>
  );
};

// ---------- sol1-test ----------
const TC = { cx: 340, cy: 430, R: 210 };
const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const WLX = 1130, WLY = 740;
  // reading offsets, in elevenths: 27 sits 3/11 left of the meeting; 3:16 sits 4/11 left
  return (
    <>
      <Dial {...TC} />
      {/* L1 5:00 */}
      <Hands {...TC} h={5} m={0} from={0} to={L(2)} />
      <Arc {...TC} r={TC.R * 0.4} a0={0} sweep={150} color={HRC} start={wd(scene, 0, 'must')} dur={30} end={L(2)} width={18} />
      <Label x={582} y={330} center={false} start={wd(scene, 0, 'hundred')} end={L(2)} size={56} color={HRC}>150°</Label>
      <Chip x={760} y={170} start={wd(scene, 0, 'five')} end={L(2)} color={INK} soft size={60}>5 o’clock</Chip>
      {/* L3 5:27 */}
      <Hands {...TC} h={5} m={27} from={L(2)} to={L(3)} />
      <Chip x={760} y={170} start={wd(scene, 2, 'five')} end={L(3)} color={INK} soft size={60}>5:27</Chip>
      {/* L4 3:00 */}
      <Hands {...TC} h={3} m={0} from={L(3)} to={L(4)} />
      <Arc {...TC} r={TC.R * 0.4} a0={0} sweep={90} color={HRC} start={wd(scene, 3, 'catch')} dur={24} end={L(4)} width={18} />
      <Label x={530} y={185} center={false} start={wd(scene, 3, 'ninety')} end={L(4)} size={56} color={HRC}>90°</Label>
      <Chip x={760} y={170} start={wd(scene, 3, 'three')} end={L(4)} color={INK} soft size={60}>3 o’clock</Chip>
      {/* L5 3:16 */}
      <Hands {...TC} h={3} m={16} from={L(4)} />
      <Chip x={760} y={170} start={wd(scene, 4, 'sixteen')} color={INK} soft size={60}>3:16</Chip>
      {/* rows */}
      <EqSplit x={760} y={280} size={84} end={L(3)} parts={[[T`150 \div 5${HALF} =`, wd(scene, 1, 'five')], [MX(27, 3, 11), wd(scene, 1, 'twenty-seven')], [W('minutes'), wd(scene, 1, 'minutes')]]} lastColor={OK} />
      <EqSplit x={760} y={280} size={84} parts={[[T`90 \div 5${HALF} =`, wd(scene, 3, 'catch')], [MX(16, 4, 11), wd(scene, 3, 'sixteen')], [W('minutes'), wd(scene, 3, 'minutes')]]} lastColor={OK} end={L(4)} />
      {/* window line: 5:27 3/11 */}
      <WL cx={WLX} y={WLY} start={wd(scene, 1, 'that')} end={L(3)} dotAt={wd(scene, 1, 'three')} win={f >= wd(scene, 2, 'only') ? 4 : 0} winAt={wd(scene, 2, 'only')}
        minutes={[{ k: -3, label: '27', start: wd(scene, 1, 'twenty-seven') }, { k: 8, start: wd(scene, 2, 'only') + 30, color: MET }]} />
      <Label x={WLX} y={WLY + 44} start={wd(scene, 1, 'three')} end={L(3)} size={52} color={GOLD}>meeting</Label>
      <Bracket x0={WLX - 3 * U} x1={WLX} y={WLY - 52} color={OK} start={wd(scene, 2, 'three')} end={L(3)} />
      <Eq x={WLX - 1.5 * U} y={WLY - 285} center tex={FR(3, 11)} start={wd(scene, 2, 'three')} end={L(3)} size={84} color={OK} />
      <Chip x={1250} y={500} start={wd(scene, 2, 'counts')} end={L(3) + 50} color={OK} size={64}>5:27 counts ✓</Chip>
      {/* window line: 3:16 4/11 */}
      <WL cx={WLX} y={WLY} start={wd(scene, 3, 'sixteen')} dotAt={wd(scene, 3, 'four')} win={f >= wd(scene, 4, 'four') ? 4 : 0} winAt={wd(scene, 4, 'four')} openAt={wd(scene, 4, 'exactly')}
        minutes={[{ k: -4, label: '16', start: wd(scene, 3, 'sixteen') + 6 }]} />
      <Label x={WLX} y={WLY + 44} start={wd(scene, 3, 'four')} size={52} color={GOLD}>meeting</Label>
      <Bracket x0={WLX - 4 * U} x1={WLX} y={WLY - 52} color={RED} start={wd(scene, 4, 'four')} />
      <Eq x={WLX - 2 * U} y={WLY - 285} center tex={FR(4, 11)} start={wd(scene, 4, 'four')} size={84} color={RED} />
      <Chip x={1180} y={265} start={wd(scene, 4, 'exactly')} color={RED} size={60}>3:16: exactly 2° ✗</Chip>
      <Chip x={1180} y={365} start={wd(scene, 4, 'not')} color={RED} soft size={60}>not less than 2</Chip>
    </>
  );
};

// ---------- sol1-all ----------
const LEFTOVER = [0, 5, 10, 4, 9, 3, 8, 2, 7, 1, 6];
const WORD = ['zero', 'five', 'ten', 'four', 'nine', 'three', 'eight', 'two', 'seven', 'one', 'six'];
const KEEP = [0, 1, 2, 3, 8, 9, 10];
const KEEPW: Record<number, string> = { 0: 'zero', 1: 'one', 2: 'two', 3: 'three', 8: 'eight', 9: 'nine', 10: 'ten' };
const SX = (i: number) => 180 + i * 156;
const SY = 600;
const HOURS = ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
const All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const fill = WORD.map((w) => wd(scene, 2, w));
  const keepAt = (v: number) => wd(scene, 4, KEEPW[v]);
  const redAt = wd(scene, 4, 'ten', 0, 18);
  const end = lineEnd(scene, 5);
  const scY = 330;
  const grow = (s: number, d = 20) => ease(f, s, d);
  const g1 = grow(wd(scene, 3, 'zero'), 24), g2 = grow(wd(scene, 3, 'eight'), 18), g3 = grow(wd(scene, 3, 'after'), 14);
  return (
    <>
      {/* L1: the leftover of 27 3/11 */}
      <Win from={wd(scene, 0, 'fraction')} to={L2}>
        <div style={{ position: 'absolute', left: 160, top: 125 }}><Tex tex={T`27\textcolor{#0cc281}{${FR(3, 11)}}`} size={84} /></div>
        <Eq x={400} y={125} start={wd(scene, 1, 'sixty-five')} end={L2} size={72} tex={T`+65\textcolor{#0cc281}{\dfrac{5}{11}}`} />
        <Label x={460 + 400 * ease(f, L1, 14)} y={190} center={false} start={wd(scene, 0, 'leftover')} size={56} color={MIN}>← the leftover: the elevenths part</Label>
      </Win>
      {/* slots, hour labels, hop arrow */}
      <Win from={wd(scene, 1, 'grows')} to={INF}>
        {HOURS.map((h, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: SX(i) - 60, top: SY - 135, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900, color: INK }}>{h}</div>
            <div style={{ position: 'absolute', left: SX(i) - 56, top: SY - 56, width: 112, height: 112, borderRadius: '50%', boxSizing: 'border-box', border: '5px dashed #cfd4e2' }} />
          </div>
        ))}
      </Win>
      <Win from={wd(scene, 1, 'five', 1)} to={L2}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M ${SX(0)} ${SY + 66} Q ${(SX(0) + SX(1)) / 2} ${SY + 180} ${SX(1)} ${SY + 96}`} fill="none" stroke={MIN} strokeWidth={8} strokeLinecap="round" />
          <polygon points={`${SX(1)},${SY + 64} ${SX(1) - 16},${SY + 94} ${SX(1) + 16},${SY + 94}`} fill={MIN} />
        </svg>
        <Label x={(SX(0) + SX(1)) / 2} y={SY + 130} start={wd(scene, 1, 'five', 1)} size={72} weight={900} color={MIN}>+5</Label>
      </Win>
      <Win from={wd(scene, 1, 'five', 1)} to={L2}>
        <div style={{ position: 'absolute', left: 170, top: 360, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800, color: INK }}>
          <span style={{ opacity: ease(f, wd(scene, 1, 'grows'), 8) }}>+5 each meeting, </span>
          <span style={{ opacity: ease(f, wd(scene, 1, 'rolling'), 8) }}>rolling over </span>
          <span style={{ opacity: ease(f, wd(scene, 1, 'past'), 8) }}>past 11</span>
        </div>
      </Win>
      {/* L2 chips */}
      {LEFTOVER.map((v, i) => {
        if (f < fill[i]) return null;
        const keep = KEEP.includes(v);
        const on = f >= L4;
        const gAt = keep ? keepAt(v) : INF;
        const isG = keep && f >= gAt;
        const isR = !keep && f >= redAt;
        const pulse = f >= L5 && keep ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - L5) / 20)) : 1;
        void on;
        return (
          <div key={i} style={{ position: 'absolute', left: SX(i) - 56, top: SY - 56, width: 112, height: 112, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, pop(f, fill[i])) * pulse})`, opacity: isR ? 0.55 : 1,
            background: isG ? OK : isR ? '#fde8e8' : '#fff', border: `6px solid ${isG ? OK : isR ? RED : INK}`, color: isG ? '#fff' : isR ? RED : INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
            {v}
          </div>
        );
      })}
      <Label x={960} y={SY + 100} start={fill[0]} end={L3} size={52} color={MUTED}>leftover (elevenths)</Label>
      {/* L3: the mini scale */}
      <Win from={L3} to={L5 - 2}>
        <div style={{ position: 'absolute', left: 300, top: scY, width: 1320, height: 70, borderRadius: 14, background: '#eef0f6' }} />
        <div style={{ position: 'absolute', left: 300, top: scY, width: 480 * g1, height: 70, borderRadius: '14px 0 0 14px', background: OK, opacity: 0.85 }} />
        <div style={{ position: 'absolute', left: 300 + 8 * 120, top: scY, width: 360 * g2, height: 70, borderRadius: '0 14px 14px 0', background: OK, opacity: 0.85 }} />
        <div style={{ position: 'absolute', left: 300 + 4 * 120, top: scY, width: 480 * g3, height: 70, background: RED, opacity: 0.8 }} />
        {[0, 3, 8, 10].map((v) => (
          <div key={v} style={{ position: 'absolute', left: 300 + v * 120, top: scY + 6, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900, color: '#fff', opacity: ease(f, wd(scene, 3, { 0: 'zero', 3: 'three', 8: 'eight', 10: 'ten' }[v]!), 8) }}>{v}</div>
        ))}
        <Label x={300} y={scY - 80} center={false} start={wd(scene, 3, 'close')} size={50} color={OK}>close to the minute before</Label>
      </Win>
      <Win from={wd(scene, 3, 'close', 1)} to={L5 - 2}>
        <div style={{ position: 'absolute', right: 300, top: scY - 80, whiteSpace: 'nowrap', fontSize: 50, fontWeight: 800, color: OK }}>close to the minute after</div>
      </Win>
      {/* L5 */}
      <ChoiceRow x={150} y={125} size={52} start={wd(scene, 4, 'times')} greenAt={end} />
      <Confetti x={1560} y={250} start={end} seed={7} />
      <Badge x={1560} y={250} size={220} value="7" start={L5} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2 ----------
const COLX = [1100, 1260, 1510, 1765];
const TOP = 132, RH = 58;
const GAPS = [0, 5, 1, 4, 2, 3, 3, 2, 4, 1, 5];
const GAPW = ['zero', 'five', 'one', 'four', 'two', 'three', 'three', 'two', 'four', 'one', 'five'];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4), L7 = at(scene, 6), L8 = at(scene, 7);
  const gapAt = (i: number) => {
    const w = GAPW[i];
    // the n-th time this word occurs among the gaps
    const nth = GAPW.slice(0, i).filter((x) => x === w).length;
    const ws = WS(scene, 5);
    const first = ws.findIndex(([x]) => x === 'gaps');
    let seen = 0;
    for (let k = first + 2; k < ws.length; k++) {
      if (ws[k][0] === w) { if (seen++ === nth) return scene.lines[5].from + ws[k][1]; }
    }
    throw new Error('gap word');
  };
  const rowY = (i: number) => TOP + RH * (i + 1);
  const hdr = (s: number, c: number, t: string) => (
    <div style={{ position: 'absolute', left: COLX[c] - 160, width: 320, top: TOP, textAlign: 'center', fontSize: 48, fontWeight: 900, color: MUTED, opacity: ease(f, s, 8), whiteSpace: 'nowrap' }}>{t}</div>
  );
  const cell = (c: number, i: number, t: React.ReactNode, s: number, color = INK, w = 320) => (
    <div style={{ position: 'absolute', left: COLX[c] - w / 2, width: w, top: rowY(i), height: RH, textAlign: 'center', fontSize: 48, fontWeight: 800, color, opacity: ease(f, s, 8), whiteSpace: 'nowrap', lineHeight: `${RH}px` }}>{t}</div>
  );
  return (
    <>
      {/* left column rows */}
      <Win from={0} to={L5}>
        <EqSplit x={60} y={135} size={60} parts={[[T`h =`, wd(scene, 0, 'hour')], [W('hour'), wd(scene, 0, 'hour')], [T`(12 \to 0)`, wd(scene, 0, 'twelve')]]} />
        <EqSplit x={60} y={215} size={60} parts={[[T`m =`, wd(scene, 0, 'minutes')], [W('minutes'), wd(scene, 0, 'minutes')]]} />
        <EqSplit x={60} y={300} size={72} parts={[[T`\text{angle} =`, wd(scene, 1, 'angle')], [T`|30h`, wd(scene, 1, 'thirty')], [<span key="a"><Tex tex={T`- 5`} size={72} /><span style={{ fontSize: 80 }}>½</span><Tex tex={T`m|`} size={72} /></span>, wd(scene, 1, 'minus')]]} />
        <EqSplit x={60} y={395} size={72} parts={[[T`\text{doubled:}`, wd(scene, 1, 'doubled')], [T`|60h`, wd(scene, 1, 'sixty')], [T`- 11m|`, wd(scene, 1, 'minus', 1)]]} />
        <EqSplit x={60} y={540} size={64} parts={[[T`|60h - 11m|`, wd(scene, 2, 'doubled')], [T`< 4`, wd(scene, 2, 'four')]]} />
        <EqSplit x={60} y={635} size={60} parts={[[T`11m`, wd(scene, 2, 'eleven')], [W('is always a multiple of'), wd(scene, 2, 'always')], [T`11`, wd(scene, 2, 'eleven', 1)]]} />
      </Win>
      <EqSplit x={60} y={760} size={60} parts={[[T`60h`, wd(scene, 3, 'sixty')], [W('within'), wd(scene, 3, 'within')], [T`3`, wd(scene, 3, 'three')], [W('of a multiple of'), wd(scene, 3, 'of')], [T`11`, wd(scene, 3, 'eleven')]]} />
      {/* table */}
      {hdr(wd(scene, 4, 'two'), 0, 'h')}
      {hdr(wd(scene, 4, 'one'), 1, '60h')}
      {hdr(wd(scene, 4, 'twenty-one'), 2, 'multiple of 11')}
      {hdr(wd(scene, 4, 'one', 1), 3, 'gap')}
      {cell(0, 2, '2', wd(scene, 4, 'two'))}
      {cell(1, 2, '120', wd(scene, 4, 'twenty', 0, -2), INK, 170)}
      {cell(3, 2, '1', wd(scene, 4, 'one', 1), OK, 150)}
      {cell(2, 2, '121 = 11 × 11', wd(scene, 4, 'twenty-one'), INK, 340)}
      {GAPS.map((g, i) => (i === 2 ? null : cell(3, i, String(g), gapAt(i), INK, 150)))}
      {GAPS.map((_, i) => (i === 2 ? null : cell(0, i, String(i), wd(scene, 5, 'ten'), INK, 90)))}
      {GAPS.map((g, i) => {
        const on = g < 4 && f >= wd(scene, 7, 'under', 0, 3 * i);
        return on ? <div key={i} style={{ position: 'absolute', left: 1060, width: 760, top: rowY(i) + 2, height: RH - 4, borderRadius: 14, background: 'rgba(33,196,93,0.25)', border: `3px solid ${OK}`, transform: `scale(${Math.min(1, pop(f, wd(scene, 7, 'under', 0, 3 * i)))})` }} /> : null;
      })}
      {/* L7: hour eleven */}
      <Win from={L7} to={INF}>
        <EqSplit x={60} y={190} size={64} parts={[[T`h = 11 \to m = 60`, wd(scene, 6, 'eleven')]]} color={MUTED} />
        <Strike x={50} y={228} w={560} start={wd(scene, 6, 'sixty')} color={MUTED} />
        <Label x={60} y={290} center={false} start={wd(scene, 6, 'twelve')} size={52} color={MUTED}>= the next 12 o’clock</Label>
      </Win>
      {/* L8 */}
      <Chip x={60} y={410} start={wd(scene, 7, 'seven')} color={OK} size={60}>7 gaps under 4</Chip>
      <Label x={60} y={530} center={false} start={wd(scene, 7, 'same')} size={64} color={OK}>same 7 times</Label>
      <Chip x={60} y={640} start={wd(scene, 7, 'pick')} color={HRC} soft size={52}>Pick it: whole numbers, no fractions</Chip>
    </>
  );
};

// ---------- traps ----------
const GX = [60, 980], GY = [140, 490], CW = 880, CH = 335;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [0, at(scene, 1), at(scene, 2), at(scene, 3)];
  const pos = [[0, 0], [1, 0], [0, 1], [1, 1]];
  const heads = ['11', '4', '6', '3'];
  const voiced = (i: number) => (f >= starts[i] && (i === 3 || f < starts[i + 1]) ? 1 : 0.5);
  const card = (i: number) => {
    const [cxn, cyn] = pos[i];
    return (
      <div key={i} style={{ opacity: voiced(i) }}>
        <Card x={GX[cxn]} y={GY[cyn]} w={CW} h={CH} start={starts[i]} />
        <Chip x={GX[cxn] + 24} y={GY[cyn] + 18} start={starts[i]} color={RED} size={60}>{heads[i]}</Chip>
      </div>
    );
  };
  const ox = (i: number) => GX[pos[i][0]] + 36;
  const oy = (i: number) => GY[pos[i][1]];
  const crossed = [1, 3, 8, 10];
  const sp0 = wd(scene, 0, 'one');
  const cr0 = wd(scene, 0, 'four');
  return (
    <>
      {[0, 1, 2, 3].map(card)}
      {/* 11 */}
      <div style={{ opacity: voiced(0) }}>
        {Array.from({ length: 11 }, (_, k) => {
          const s = sp0 + k * 5;
          if (f < s) return null;
          const x = ox(0) + k * 76;
          return (
            <div key={k}>
              <div style={{ position: 'absolute', left: x, top: oy(0) + 125, width: 56, height: 56, borderRadius: '50%', background: GOLD, transform: `scale(${Math.min(1, pop(f, s))})`, boxShadow: '0 0 10px rgba(245,181,10,0.6)' }} />
              {crossed.includes(k) && f >= cr0 + crossed.indexOf(k) * 8 && <div style={{ position: 'absolute', left: x - 6, top: oy(0) + 150, width: 68 * ease(f, cr0 + crossed.indexOf(k) * 8, 8), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-35deg)' }} />}
            </div>
          );
        })}
        <Label x={ox(0)} y={oy(0) + 220} center={false} start={wd(scene, 0, 'too')} size={50} color={RED}>too far from a whole minute</Label>
        <Chip x={ox(0) + 520} y={oy(0) + 22} start={cr0} color={RED} soft size={56}>4 miss</Chip>
      </div>
      {/* 4 */}
      <div style={{ opacity: voiced(1) }}>
        <EqSplit x={ox(1)} y={oy(1) + 120} size={80} parts={[[T`11 - 7 =`, wd(scene, 1, 'meetings')], [T`4`, wd(scene, 1, 'miss')]]} lastColor={RED} />
        <Label x={ox(1)} y={oy(1) + 235} center={false} start={wd(scene, 1, 'miss')} size={56} color={RED}>the misses</Label>
      </div>
      {/* 6 */}
      <div style={{ opacity: voiced(2) }}>
        <EqSplit x={ox(2)} y={oy(2) + 105} size={80} parts={[[T`7 - 1 =`, wd(scene, 2, 'skipped')], [T`6`, wd(scene, 2, 'skipped', 0, 12)]]} lastColor={RED} />
        {(() => {
          const t1 = wd(scene, 2, 'twelve'), t2 = wd(scene, 2, 'zero');
          return (
            <>
              <Chip x={ox(2)} y={oy(2) + 230} start={t1} end={t2} color={RED} soft size={56}>12:00</Chip>
              <Strike x={ox(2) - 10} y={oy(2) + 262} w={190} start={t1 + 8} end={t2} />
              <Chip x={ox(2)} y={oy(2) + 230} start={t2} color={OK} size={56}>12:00 ✓ 0° counts</Chip>
            </>
          );
        })()}
      </div>
      {/* 3 */}
      <div style={{ opacity: voiced(3) }}>
        {['12:00', '2:11', '9:49'].map((t, k) => (
          <Chip key={t} x={ox(3) + k * 262} y={oy(3) + 110} start={wd(scene, 3, ['twelve', 'two', 'nine'][k])} color={HRC} soft size={56}>{t}</Chip>
        ))}
        <Chip x={ox(3)} y={oy(3) + 225} start={wd(scene, 3, 'one')} color={HRC} size={52}>under 1°</Chip>
        <Label x={ox(3) + 300} y={oy(3) + 228} center={false} start={wd(scene, 3, 'only')} size={52} color={INK}><span style={{ textDecoration: 'underline', textDecorationColor: OK, textDecorationThickness: 6 }}>rule: &lt; 2°</span></Label>
      </div>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Dial {...LEFT} />
    <Hands {...LEFT} h={10} m={8} />
    <Chip x={640} y={150} start={0} color={HRC} size={56}>Your turn!</Chip>
    <VCard x={640} y={270} w={1230} a={wd(scene, 0, 'same')} b={wd(scene, 0, 'seven')} c={wd(scene, 1, 'at')} d={wd(scene, 1, 'four')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1240} />
    <Dial cx={300} cy={650} R={190} />
    <Hands cx={300} cy={650} R={190} h={10} m={8} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const WLX = 960, WLY = 440;
  const dot = wd(scene, 0, 'degrees');
  const tickAt = (i: number) => wd(scene, 1, 'eleven', 0, 2 * i);
  const second = [4, 5, 6, 7].map((v, k) => wd(scene, 3, ['four', 'five', 'six', 'seven'][k]));
  const chipsOn = wd(scene, 1, 'every');
  return (
    <>
      <EqSplit x={100} y={150} size={80} end={L5} parts={[[T`4 \div 5${HALF} =`, wd(scene, 0, 'four')], [FR(8, 11), wd(scene, 0, 'eight')], [W('minute'), wd(scene, 0, 'minute')]]} lastColor={OK} />
      <Chip x={1350} y={150} start={tickAt(0) + 24} color={OK} size={72}>11</Chip>
      <Chip x={1600} y={150} start={wd(scene, 3, 'more')} color={HRC} size={72}>+4</Chip>
      <WL cx={WLX} y={WLY} start={dot - 6} dotAt={dot} win={8} winAt={wd(scene, 0, 'eight')} end={INF}
        minutes={[
          { k: -5.5, start: wd(scene, 0, 'half'), color: MUTED, end: L2 },
          { k: 5.5, start: wd(scene, 0, 'half'), color: MUTED, end: L2 },
          { k: -5, start: wd(scene, 1, 'five'), color: HRC, end: L3 },
          { k: -4, start: L3, color: HRC },
          { k: 7, start: wd(scene, 2, 'far'), color: HRC },
        ]} />
      <Label x={WLX} y={WLY - 100} start={dot + 6} size={52} color={GOLD}>meeting</Label>
      <Eq x={WLX - 8 * U} y={WLY + 40} center tex={FR(8, 11)} start={wd(scene, 0, 'eight', 0, 6)} end={L2} size={72} color={OK} />
      <Eq x={WLX + 8 * U} y={WLY + 40} center tex={FR(8, 11)} start={wd(scene, 0, 'eight', 0, 6)} end={L2} size={72} color={OK} />
      <Label x={WLX + 5.5 * U} y={WLY - 160} start={wd(scene, 0, 'half')} end={L2} size={56} color={MUTED}><span style={{ fontSize: 76 }}>½</span> minute</Label>
      <Eq x={WLX - 5 * U} y={WLY + 40} center tex={T`\le ${FR(5, 11)}`} start={wd(scene, 1, 'five', 0, 4)} end={L3} size={72} color={HRC} />
      <Label x={WLX - 4 * U} y={WLY + 40} start={L3} end={L4 + 40} size={52} color={HRC}>leftover 4</Label>
      <Label x={WLX + 7 * U} y={WLY - 110} start={wd(scene, 2, 'far')} end={L4 + 40} size={52} color={HRC}>far minute</Label>
      <Eq x={WLX + 7 * U} y={WLY + 30} center tex={T`< ${FR(8, 11)}`} start={wd(scene, 2, 'eight')} end={L4 + 40} size={72} color={HRC} />
      {/* leftover chips with ticks */}
      {LEFTOVER.map((v, i) => {
        if (f < chipsOn) return null;
        const t1 = tickAt(i);
        const t2 = [4, 5, 6, 7].indexOf(v);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: SX(i) - 50, top: 690, width: 100, height: 100, borderRadius: '50%', boxSizing: 'border-box', border: `6px solid ${INK}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, chipsOn))})` }}>{v}</div>
            {f >= t1 && <div style={{ position: 'absolute', left: SX(i) - 50, top: 794, width: 100, textAlign: 'center', fontSize: 52, fontWeight: 900, color: OK, transform: `scale(${Math.min(1.1, pop(f, t1))})` }}>✓</div>}
            {t2 >= 0 && f >= second[t2] && <div style={{ position: 'absolute', left: SX(i) - 50, top: 794, width: 100, textAlign: 'center', fontSize: 52, fontWeight: 900, color: HRC, transform: `translateX(30px) scale(${Math.min(1.1, pop(f, second[t2]))})` }}>✓</div>}
          </div>
        );
      })}
      {/* L5-L6 */}
      <EqSplit x={100} y={150} size={96} parts={[[T`11 + 4 =`, wd(scene, 4, 'eleven')], [T`15`, wd(scene, 5, 'fifteen')]]} lastColor={OK} />
      <Chip x={720} y={150} start={L6} color={OK} size={72}>15 readings</Chip>
      <Confetti x={1180} y={150} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={260} start={wd(scene, 0, 'tiny')} end={L2} size={72} weight={900}>A tiny angle only happens</Label>
      <Label x={960} y={360} start={wd(scene, 0, 'near')} end={L2} size={72} weight={900} color={GOLD}>near a meeting</Label>
      <Chip x={960} y={520} center start={wd(scene, 0, 'check')} end={L2} color={OK} size={64}>check just the nearest minutes</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Wave at the hands!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-speeds': Speeds,
  'sol1-meet': Meet,
  'sol1-window': Window1,
  'sol1-test': Test,
  'sol1-all': All,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 10:08 clock. No answer, no choices, no meeting.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Under 2', <span key="u" style={{ color: RED }}>Degrees?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <svg width={640} height={600} viewBox="0 0 640 600" style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={320} cy={270} r={250} fill="#fff" stroke="#cfd4e2" strokeWidth={14} />
        {Array.from({ length: 12 }, (_, k) => {
          const [tx, ty] = pol(320, 270, 250 * 0.74, k * 30);
          return <text key={k} x={tx} y={ty} fontSize={56} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={INK}>{k === 0 ? 12 : k}</text>;
        })}
        {(() => {
          const [hx, hy] = pol(320, 270, 250 * 0.55, 30 * 10 + 4);
          const [mx, my] = pol(320, 270, 250 * 0.82, 48);
          return (
            <>
              <line x1={320} y1={270} x2={hx} y2={hy} stroke={HRC} strokeWidth={26} strokeLinecap="round" />
              <line x1={320} y1={270} x2={mx} y2={my} stroke={MIN} strokeWidth={18} strokeLinecap="round" />
              <circle cx={320} cy={270} r={16} fill={INK} />
            </>
          );
        })()}
      </svg>
      <div style={{ position: 'absolute', left: 320, top: 548, transform: 'translateX(-50%)', background: GOLD, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>720 readings</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
