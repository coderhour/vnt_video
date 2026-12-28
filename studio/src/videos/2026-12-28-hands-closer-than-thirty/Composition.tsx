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

export const SLUG = '2026-12-28-hands-closer-than-thirty';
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
  const hi = parts.reduce((a, [t], i) => (typeof t === 'string' ? i : a), -1); // the value, not a unit word after it
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === hi && lastColor ? lastColor : INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === hi && lastColor ? lastColor : color} /> : t}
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
const CHOICES = [['A', '60'], ['B', '119'], ['C', '120'], ['D', '121'], ['E', '240']];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0, end = INF, gap = 20 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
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
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 60, y = 150, w, sz = 48, start = 0, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      A clock is read at each of the 720 {mk(m1, 'whole-minute times')} {mk(m2, 'from 12:00 to 11:59')}. At how many of these times is the {mk(m3, 'smaller angle')} between the hour hand and the minute hand {mk(m4, 'less than 30°')}?
    </div>
  );
};

/** The variant card (no choices). */
const VCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; a?: number; b?: number; c?: number; d?: number }> = ({ x = 60, y = 150, w, sz = 48, a = 0, b = 0, c = 0, d = 0 }) => {
  const f = useCurrentFrame();
  const o = (s: number) => ease(f, s, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      <span style={{ opacity: o(a) }}>Same clock, same 720 readings.</span>
      <span style={{ opacity: o(b) }}> At how many of them is</span>
      <span style={{ opacity: o(c) }}> the smaller angle less than</span>
      <span style={{ opacity: o(d) }}> 45°?</span>
    </div>
  );
};

// ---------- the minute line: 100 px a minute, the meeting at x = cx ----------
const PX = 100;
const WIN = 60 / 11; // 5 5/11 minutes
type Dot = { k: number; at: number; col?: string; colAt?: number; label?: string; labelAt?: number };
const ML: React.FC<{ cx: number; y: number; start: number; end?: number; N?: number; ticks?: boolean; meetAt?: number; ringMeet?: boolean; winAt?: number; redEdgeAt?: number; dots?: Dot[] }> = ({
  cx, y, start, end = INF, N = 7, ticks = false, meetAt = INF, ringMeet = false, winAt = INF, redEdgeAt = INF, dots = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (k: number) => cx + k * PX;
  const g = ease(f, start, 22);
  const wp = ease(f, winAt, 16);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: px(-N), top: y - 4, width: 2 * N * PX * g, height: 8, borderRadius: 4, background: MET }} />
      {ticks && Array.from({ length: 2 * N + 1 }, (_, i) => i - N).map((k) => (
        <div key={k} style={{ position: 'absolute', left: px(k) - 2, top: y - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: Math.abs(k) * PX <= N * PX * g ? 1 : 0 }} />
      ))}
      {f >= winAt && <div style={{ position: 'absolute', left: px(-WIN * wp), top: y - 24, width: 2 * WIN * PX * wp, height: 48, borderRadius: 10, background: 'rgba(33,196,93,0.28)' }} />}
      {f >= winAt + 12 && [-WIN, WIN].map((k) => (
        <div key={k} style={{ position: 'absolute', left: px(k) - 28, top: y - 28, width: 56, height: 56, borderRadius: '50%', boxSizing: 'border-box', background: '#fff', border: `8px solid ${k < 0 && f >= redEdgeAt ? RED : OK}`, transform: `scale(${pop(f, winAt + 12)})` }} />
      ))}
      {dots.map((d, i) => f >= d.at && (
        <div key={i}>
          <div style={{ position: 'absolute', left: px(d.k) - 16, top: y - 16, width: 32, height: 32, borderRadius: '50%', background: d.colAt !== undefined && f >= d.colAt ? d.col : MET, opacity: ease(f, d.at, 8), transform: d.colAt !== undefined && f >= d.colAt ? `scale(${Math.min(1.15, 0.8 + 0.35 * ease(f, d.colAt, 8))})` : undefined }} />
          {d.label && f >= (d.labelAt ?? d.at) && <div style={{ position: 'absolute', left: px(d.k) - 80, top: y + 34, width: 160, textAlign: 'center', fontSize: 48, fontWeight: 900, color: INK, opacity: ease(f, d.labelAt ?? d.at, 8) }}>{d.label}</div>}
        </div>
      ))}
      {f >= meetAt && (ringMeet
        ? <div style={{ position: 'absolute', left: px(0) - 30, top: y - 30, width: 60, height: 60, borderRadius: '50%', boxSizing: 'border-box', border: `8px solid ${GOLD}`, transform: `scale(${pop(f, meetAt)})`, boxShadow: '0 0 18px rgba(245,181,10,0.8)' }} />
        : <div style={{ position: 'absolute', left: px(0) - 22, top: y - 22, width: 44, height: 44, borderRadius: '50%', background: GOLD, transform: `scale(${pop(f, meetAt)})`, boxShadow: '0 0 18px rgba(245,181,10,0.8)' }} />)}
    </div>
  );
};
const Bracket: React.FC<{ x0: number; x1: number; y: number; color: string; start: number; end?: number }> = ({ x0, x1, y, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end || ease(f, start, 12) < 0.02) return null;
  return <div style={{ position: 'absolute', left: x0, top: y, width: (x1 - x0) * ease(f, start, 12), height: 18, boxSizing: 'border-box', border: `6px solid ${color}`, borderBottom: 'none', borderRadius: '10px 10px 0 0' }} />;
};

// ---------- the lead ring: 0 at the top, clockwise = the minute hand ahead ----------
const Ring: React.FC<{ cx: number; cy: number; R: number; w: number; start?: number; end?: number }> = ({ cx, cy, R, w, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#e3e7f2" strokeWidth={w} />
    </svg>
  );
};
const Zero: React.FC<{ cx: number; cy: number; R: number; start: number; end?: number; r?: number }> = ({ cx, cy, R, start, end = INF, r = 16 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = pol(cx, cy, R, 0);
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: GOLD, border: '4px solid #fff', boxSizing: 'border-box', transform: `scale(${pop(f, start)})`, boxShadow: '0 0 12px rgba(245,181,10,0.8)', opacity: 1 - ease(f, end - 7, 7) }} />;
};
const RC = { cx: 520, cy: 450, R: 290 };
const RW = 40;
const RFILL = '#9db0e8';
const AHEAD = OK;
const BEHIND = HRC;
const Tag: React.FC<{ cx: number; cy: number; R: number; r: number; ang: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ cx, cy, R: _R, r, ang, start, end = INF, color, size = 56, children }) => {
  const [x, y] = pol(cx, cy, r, ang);
  return <Chip x={x} y={y - 40} start={start} end={end} color={color} size={size} center>{children}</Chip>;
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
      <div style={{ position: 'absolute', left: 210, top: 780, width: 700, height: 18, borderRadius: 9, background: '#c9a27a' }} />
      <div style={{ position: 'absolute', left: 770, top: 712, width: 76, height: 68, borderRadius: '8px 8px 22px 22px', background: '#fff', border: `6px solid ${MET}`, boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: 836, top: 726, width: 34, height: 38, borderRadius: '50%', border: `6px solid ${MET}`, boxSizing: 'border-box' }} />
      <Chip x={1010} y={330} start={wd(scene, 0, 'calvin')} color={HRC} size={84} soft>Calvin</Chip>
      <Label x={1010} y={470} center={false} start={wd(scene, 0, 'every')} size={56} color={MUTED}>reads every minute</Label>
    </>
  );
};

// ---------- question ----------
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const c = { cx: lerp(BIG.cx, LEFT.cx, k), cy: lerp(BIG.cy, LEFT.cy, k), R: lerp(BIG.R, LEFT.R, k) };
  const pulses = [wd(scene, 3, 'sixty'), wd(scene, 3, 'nineteen'), wd(scene, 3, 'twenty'), wd(scene, 3, 'twenty-one'), wd(scene, 3, 'forty')];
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
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const neigh = wd(scene, 1, 'neighboring');
  const o = ease(f, neigh, 10);
  return (
    <>
      <Dial {...LEFT} />
      <Hands {...LEFT} h={10} m={8} />
      {f >= neigh && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
          {[120, 150].map((a) => {
            const [x, y] = pol(LEFT.cx, LEFT.cy, LEFT.R * 0.74, a);
            return <circle key={a} cx={x} cy={y} r={36} fill="none" stroke={GOLD} strokeWidth={8} />;
          })}
        </svg>
      )}
      <Arc cx={LEFT.cx} cy={LEFT.cy} r={LEFT.R * 0.52} a0={120} sweep={30} color={HRC} start={neigh + 6} dur={16} width={14} />
      <Label x={LEFT.cx - 40} y={LEFT.cy + 60} center={false} start={neigh + 12} size={48} color={HRC}>30°</Label>
      <QCard x={640} y={150} w={1230} start={-100} m1={-100} m2={-100} m3={-100} m4={-100} />
      <ChoiceRow x={640} y={500} size={56} start={-100} />
      <EqSplit x={640} y={625} size={84} end={at(scene, 1)} parts={[[T`12`, wd(scene, 0, 'twelve')], [T`\times 60`, wd(scene, 0, 'sixty')], [T`=\; 720`, wd(scene, 0, 'seven')], [W('readings'), wd(scene, 0, 'readings')]]} />
      <Label x={640} y={635} center={false} start={wd(scene, 1, 'less')} size={48}>less than 30° <span style={{ color: MUTED }}>→</span> closer than 2 neighboring numbers</Label>
      <Chip x={640} y={735} start={wd(scene, 1, 'exactly')} color={RED} soft size={56}>exactly 30° ✗</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1800} />
    <ChoiceRow x={60} y={390} size={52} />
    <Dial cx={330} cy={665} R={170} />
    <Hands cx={330} cy={665} R={170} h={10} m={8} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.88)', transformOrigin: '1500px 632px' }}>
      <Countdown scene={scene} seconds={5} x={1500} y={632} tick={TICK} />
    </div>
  </>
);

// ---------- sol1-speeds ----------
const SC = { cx: 480, cy: 450, R: 280 };
const Speeds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const tog = wd(scene, 2, 'meeting');
  const six = wd(scene, 0, 'six');
  const half = wd(scene, 0, 'half');
  const hl = f >= six && f < half - 10 ? 'min' : f >= half && f < L2 ? 'hour' : null;
  return (
    <>
      <Dial {...SC} />
      <Hands {...SC} h={10} m={8} to={tog} hl={hl} />
      <Hands {...SC} h={0} m={0} from={tog} />
      <Chip x={900} y={190} start={six} color={MIN} size={56}>minute hand: 6° per minute</Chip>
      <Chip x={900} y={310} start={half} color={HRC} size={56}><span>hour hand: <span style={{ fontSize: 76 }}>½</span>° per minute</span></Chip>
      <EqSplit x={900} y={460} size={72} parts={[[T`6 - ${HALF} =`, wd(scene, 1, 'gains')], [MX(5, 1, 2), wd(scene, 1, 'five')], [W('° per minute'), wd(scene, 1, 'degrees')]]} lastColor={OK} />
      <Spark x={SC.cx} y={SC.cy - SC.R * 0.5} r={40} start={tog + 6} />
      <Label x={900} y={690} center={false} start={tog} size={72} color={GOLD}>meeting</Label>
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
  void L2;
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
      <Chip x={840} y={475} start={wd(scene, 1, 'little')} end={L3} color={GOLD} soft size={56}>a little over an hour</Chip>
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
  const WLX = 960, WLY = 760;
  const dot = wd(scene, 0, 'meeting');
  const el = wd(scene, 1, 'elevenths');
  return (
    <>
      <EqSplit x={100} y={150} size={84} parts={[[MX(5, 1, 2), wd(scene, 0, 'five')], [W('° per minute'), wd(scene, 0, 'minute')]]} />
      <EqSplit x={760} y={150} size={84} parts={[[T`30 \div 5${HALF} =`, wd(scene, 1, 'thirty')], [MX(5, 5, 11), el], [W('minutes'), wd(scene, 1, 'minutes')]]} lastColor={OK} />
      <ML cx={WLX} y={WLY} start={dot - 6} ticks meetAt={dot} winAt={wd(scene, 1, 'closer')} />
      <Label x={WLX} y={WLY - 130} start={dot + 6} size={56} color={GOLD}>meeting</Label>
      <Bracket x0={WLX - WIN * PX} x1={WLX} y={WLY - 62} color={OK} start={el} />
      <Bracket x0={WLX} x1={WLX + WIN * PX} y={WLY - 62} color={OK} start={el} />
      <Eq x={WLX - (WIN * PX) / 2} y={WLY - 275} center tex={MX(5, 5, 11)} start={el} size={72} color={OK} />
      <Eq x={WLX + (WIN * PX) / 2} y={WLY - 275} center tex={MX(5, 5, 11)} start={el} size={72} color={OK} />
    </>
  );
};

// ---------- sol1-noon ----------
const NC = { cx: 330, cy: 330, R: 190 };
const Noon: SceneComponent = ({ scene }) => {
  const WLX = 960, WLY = 640;
  const L2 = at(scene, 2);
  const f5 = wd(scene, 0, 'five'), f5b = wd(scene, 0, 'five', 1);
  const dots: Dot[] = [];
  for (let k = -7; k <= 7; k++) {
    if (k === 0) { dots.push({ k, at: 0, col: OK, colAt: L2 }); continue; }
    const grn = Math.abs(k) <= 5;
    const colAt = grn ? (k < 0 ? f5 + (k + 5) * 4 : f5b + (k - 1) * 4) : undefined;
    let label: string | undefined, labelAt: number | undefined;
    if (k === -5) { label = '11:55'; labelAt = wd(scene, 1, 'fifty-five'); }
    if (k === -1) { label = '11:59'; labelAt = wd(scene, 1, 'fifty-nine'); }
    dots.push({ k, at: 0, col: OK, colAt, label, labelAt });
  }
  return (
    <>
      <Dial {...NC} />
      <Hands {...NC} h={0} m={0} />
      <ML cx={WLX} y={WLY} start={0} N={7.5} meetAt={wd(scene, 0, 'meet')} ringMeet winAt={wd(scene, 0, 'fit')} dots={dots} />
      <Label x={WLX} y={WLY - 130} start={wd(scene, 0, 'meet')} size={56} color={GOLD}>meeting</Label>
      <Chip x={660} y={WLY + 105} center start={wd(scene, 1, 'last')} soft color={RED} size={52}>end of the list</Chip>
      <EqSplit x={640} y={200} size={96} parts={[[T`5 + 1 + 5`, wd(scene, 2, 'itself')], [T`= 11`, wd(scene, 2, 'eleven')]]} lastColor={OK} />
    </>
  );
};

// ---------- sol1-test ----------
const TC = { cx: 300, cy: 330, R: 190 };
const Test: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const WLX = 960, WLY = 720;
  const m5 = (m: number) => m - 300 / 11; // minutes after 5:00, relative to the meeting
  const dots1: Dot[] = [];
  for (let m = 21; m <= 34; m++) {
    let colAt: number | undefined, col = OK, label: string | undefined, labelAt: number | undefined;
    if (m === 22) { colAt = wd(scene, 2, 'inside'); label = '5:22'; labelAt = wd(scene, 2, 'twenty-two'); }
    else if (m >= 23 && m <= 27) colAt = wd(scene, 2, 'six') + (m - 23) * 4;
    else if (m >= 28 && m <= 32) colAt = wd(scene, 3, 'only') + (m - 28) * 4;
    else if (m === 33) { colAt = wd(scene, 3, 'too'); col = RED; label = '5:33'; labelAt = wd(scene, 3, 'thirty-three'); }
    if (m === 27) label = '5:27', labelAt = wd(scene, 1, 'twenty-seven');
    dots1.push({ k: m5(m), at: L(1) + 14, col, colAt, label, labelAt });
  }
  const m1 = (m: number) => m - 60 / 11;
  const dots2: Dot[] = [];
  for (let m = 0; m <= 11; m++) {
    let colAt: number | undefined, col = OK, label: string | undefined, labelAt: number | undefined;
    if (m === 0) { colAt = wd(scene, 5, 'exactly'); col = RED; label = '1:00'; labelAt = wd(scene, 4, 'one'); }
    else if (m <= 5) colAt = wd(scene, 6, 'before') + (m - 1) * 4;
    else if (m <= 10) colAt = wd(scene, 6, 'after') + (m - 6) * 4;
    if (m === 11) { label = '1:11'; labelAt = wd(scene, 6, 'after') + 24; }
    dots2.push({ k: m1(m), at: L(4) + 14, col, colAt, label, labelAt });
  }
  const ex1 = (mid: number) => WLX + m5(mid) * PX;
  const ex2 = (mid: number) => WLX + m1(mid) * PX;
  return (
    <>
      <Dial {...TC} />
      <Hands {...TC} h={5} m={0} to={L(2)} />
      <Arc {...TC} r={TC.R * 0.4} a0={0} sweep={150} color={HRC} start={wd(scene, 0, 'must')} dur={30} end={L(2)} width={18} />
      <Label x={TC.cx + TC.R + 36} y={TC.cy - 20} center={false} start={wd(scene, 0, 'hundred')} end={L(2)} size={56} color={HRC}>150°</Label>
      <Hands {...TC} h={5} m={22} from={L(2)} to={L(3)} />
      <Hands {...TC} h={5} m={33} from={L(3)} to={L(4)} />
      <Hands {...TC} h={1} m={0} from={L(4)} />
      <Arc {...TC} r={TC.R * 0.4} a0={0} sweep={30} color={HRC} start={wd(scene, 4, 'thirty')} dur={20} width={18} />
      <Label x={TC.cx + TC.R + 36} y={TC.cy - 20} center={false} start={wd(scene, 4, 'thirty')} size={48} color={HRC}>30°</Label>
      <Chip x={TC.cx} y={TC.cy + TC.R + 40} center start={wd(scene, 0, 'five')} end={L(2)} color={INK} soft size={60}>5 o’clock</Chip>
      <Chip x={TC.cx} y={TC.cy + TC.R + 40} center start={L(2)} end={L(3)} color={INK} soft size={60}>5:22</Chip>
      <Chip x={TC.cx} y={TC.cy + TC.R + 40} center start={L(3)} end={L(4)} color={INK} soft size={60}>5:33</Chip>
      <Chip x={TC.cx} y={TC.cy + TC.R + 40} center start={wd(scene, 4, 'one')} color={INK} soft size={60}>1 o’clock</Chip>
      {/* rows */}
      <EqSplit x={680} y={135} size={72} end={L(4)} parts={[[T`150 \div 5${HALF} =`, wd(scene, 1, 'five')], [MX(27, 3, 11), wd(scene, 1, 'twenty-seven')], [W('minutes'), wd(scene, 1, 'minutes')]]} lastColor={OK} />
      <EqSplit x={680} y={330} size={72} end={wd(scene, 5, 'exactly')} parts={[[W('5 o’clock:'), wd(scene, 3, 'only')], [T`6 + 5`, wd(scene, 3, 'five', 2)], [T`= 11`, wd(scene, 3, 'eleven')]]} lastColor={OK} />
      <EqSplit x={680} y={135} size={72} parts={[[T`30 \div 5${HALF} =`, wd(scene, 4, 'thirty')], [MX(5, 5, 11), wd(scene, 4, 'elevenths')], [W('minutes'), wd(scene, 4, 'minutes')]]} lastColor={OK} />
      <Chip x={680} y={345} start={wd(scene, 5, 'exactly')} end={L(6)} color={RED} size={60}>exactly 30° ✗</Chip>
      <Chip x={1180} y={345} start={wd(scene, 5, 'not')} end={L(6)} color={RED} soft size={60}>not less than 30°</Chip>
      <EqSplit x={680} y={330} size={72} parts={[[W('1 o’clock:'), wd(scene, 6, 'five')], [T`5 + 5`, wd(scene, 6, 'after')], [T`= 10`, wd(scene, 6, 'ten')]]} lastColor={OK} />
      {/* the minute lines */}
      <ML cx={WLX} y={WLY} start={L(1)} end={L(4)} meetAt={wd(scene, 1, 'elevenths')} winAt={L(1) + 30} dots={dots1} />
      <Label x={WLX} y={WLY - 140} start={wd(scene, 1, 'elevenths')} end={L(4)} size={52} color={GOLD}>meeting</Label>
      <Bracket x0={ex1(22)} x1={WLX} y={WLY - 62} color={OK} start={wd(scene, 2, 'three')} end={L(3)} />
      <Eq x={(ex1(22) + WLX) / 2} y={WLY - 275} center tex={MX(5, 3, 11)} start={wd(scene, 2, 'three')} end={L(3)} size={72} color={OK} />
      <Chip x={(ex1(22) + ex1(27)) / 2} y={WLY + 26} center start={wd(scene, 2, 'six')} end={L(4)} color={OK} size={56}>6</Chip>
      <Bracket x0={WLX} x1={ex1(33)} y={WLY - 62} color={RED} start={wd(scene, 3, 'eight')} end={L(4)} />
      <Eq x={(ex1(33) + WLX) / 2} y={WLY - 275} center tex={MX(5, 8, 11)} start={wd(scene, 3, 'eight')} end={L(4)} size={72} color={RED} />
      <Chip x={(ex1(28) + ex1(32)) / 2} y={WLY + 26} center start={wd(scene, 3, 'only')} end={L(4)} color={OK} size={56}>5</Chip>
      <ML cx={WLX} y={WLY} start={L(4)} meetAt={wd(scene, 4, 'elevenths')} winAt={L(4) + 30} redEdgeAt={wd(scene, 5, 'exactly')} dots={dots2} />
      <Label x={WLX} y={WLY - 140} start={wd(scene, 4, 'elevenths')} size={52} color={GOLD}>meeting</Label>
      <Chip x={(ex2(1) + ex2(5)) / 2} y={WLY + 26} center start={wd(scene, 6, 'before')} color={OK} size={56}>5</Chip>
      <Chip x={(ex2(6) + ex2(10)) / 2} y={WLY + 26} center start={wd(scene, 6, 'after')} color={OK} size={56}>5</Chip>
    </>
  );
};

// ---------- sol1-all ----------
const LEFTOVER = [0, 5, 10, 4, 9, 3, 8, 2, 7, 1, 6];
const WORD = ['zero', 'five', 'ten', 'four', 'nine', 'three', 'eight', 'two', 'seven', 'one', 'six'];
const SX = (i: number) => 180 + i * 156;
const SY = 610;
const HOURS = ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
const All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const fill = WORD.map((w) => wd(scene, 2, w));
  const end = lineEnd(scene, 7);
  const tagA = wd(scene, 3, 'six'), tagB = wd(scene, 4, 'five'), tagE = wd(scene, 4, 'eleven'), tagC = wd(scene, 5, 'only'), tagT = wd(scene, 5, 'ten'), tag0 = wd(scene, 6, 'eleven');
  return (
    <>
      <Win from={wd(scene, 0, 'fraction')} to={L2}>
        <div style={{ position: 'absolute', left: 150, top: 135 }}><Tex tex={T`27\textcolor{#0cc281}{${FR(3, 11)}}`} size={72} /></div>
        <Label x={400} y={185} center={false} start={wd(scene, 0, 'leftover')} size={56} color={MIN}>← leftover 3</Label>
        <Eq x={860} y={135} start={wd(scene, 1, 'sixty-five')} end={L2} size={72} tex={T`+65\textcolor{#0cc281}{\dfrac{5}{11}}`} />
      </Win>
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
      <Win from={wd(scene, 1, 'grows')} to={L3}>
        <div style={{ position: 'absolute', left: 150, top: 350, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800, color: INK }}>
          <span style={{ opacity: ease(f, wd(scene, 1, 'grows'), 8) }}>+5 each meeting, </span>
          <span style={{ opacity: ease(f, wd(scene, 1, 'rolling'), 8) }}>rolling over </span>
          <span style={{ opacity: ease(f, wd(scene, 1, 'past'), 8) }}>past 11</span>
        </div>
      </Win>
      <EqSplit x={150} y={150} size={72} end={L3} parts={[[T`10 + 5 = 15`, wd(scene, 2, 'ten', 0, 14)], [T`\;\to\; 15 - 11 = 4`, fill[3]]]} lastColor={MIN} />
      {/* what each leftover means, while the chips below turn */}
      <Label x={150} y={150} center={false} start={wd(scene, 3, 'one')} end={L6} size={56}>leftover 1 to 4: <span style={{ color: OK, opacity: ease(f, tagA, 8) }}>6 before, 5 after</span></Label>
      <Label x={150} y={250} center={false} start={wd(scene, 4, 'seven')} end={L6} size={56}>leftover 7 to 10: <span style={{ color: OK, opacity: ease(f, tagB, 8) }}>5 before, 6 after</span></Label>
      <Label x={150} y={350} center={false} start={wd(scene, 5, 'six')} end={L6} size={56}>leftover 5 or 6: <span style={{ color: GOLD, opacity: ease(f, tagC, 8) }}>5 before, 5 after</span></Label>
      {LEFTOVER.map((v, i) => {
        if (f < fill[i]) return null;
        const grp = v >= 1 && v <= 4 ? 'A' : v >= 7 && v <= 10 ? 'B' : v === 5 || v === 6 ? 'C' : 'Z';
        const cAt = grp === 'A' ? tagA : grp === 'B' ? tagB : grp === 'C' ? tagC : tag0;
        const col = grp === 'C' ? GOLD : OK;
        const on = f >= cAt;
        const pulse = on ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - cAt) / 20)) : 1;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: SX(i) - 56, top: SY - 56, width: 112, height: 112, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, pop(f, fill[i])) * pulse})`,
              background: on ? col : '#fff', border: `6px solid ${on ? col : INK}`, color: on ? '#fff' : INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
              {v}
            </div>
            {grp === 'A' && f >= tagA && <div style={{ position: 'absolute', left: SX(i) - 78, top: SY + 70, width: 156, textAlign: 'center', fontSize: 52, fontWeight: 800, color: INK, opacity: ease(f, tagA, 8) }}>6 + 5</div>}
            {grp === 'B' && f >= tagB && <div style={{ position: 'absolute', left: SX(i) - 78, top: SY + 70, width: 156, textAlign: 'center', fontSize: 52, fontWeight: 800, color: INK, opacity: ease(f, tagB, 8) }}>5 + 6</div>}
            {(grp === 'A' || grp === 'B') && f >= tagE && f >= (grp === 'A' ? tagA : tagB) && <div style={{ position: 'absolute', left: SX(i) - 78, top: SY + 130, width: 156, textAlign: 'center', fontSize: 56, fontWeight: 900, color: OK, opacity: ease(f, tagE, 8) }}>11</div>}
            {grp === 'C' && f >= tagC && <div style={{ position: 'absolute', left: SX(i) - 78, top: SY + 70, width: 156, textAlign: 'center', fontSize: 52, fontWeight: 800, color: INK, opacity: ease(f, tagC, 8) }}>5 + 5</div>}
            {grp === 'C' && f >= tagT && <div style={{ position: 'absolute', left: SX(i) - 78, top: SY + 130, width: 156, textAlign: 'center', fontSize: 56, fontWeight: 900, color: GOLD, opacity: ease(f, tagT, 8) }}>10</div>}
            {grp === 'Z' && f >= tag0 && <div style={{ position: 'absolute', left: SX(i) - 78, top: SY + 70, width: 156, textAlign: 'center', fontSize: 56, fontWeight: 900, color: OK, opacity: ease(f, tag0, 8) }}>11</div>}
          </div>
        );
      })}
      <Label x={960} y={SY + 110} start={fill[0]} end={L3} size={52} color={MUTED}>leftover (elevenths)</Label>
      {/* L6, L7 */}
      <ChoiceRow x={150} y={135} size={52} start={L6} greenAt={end} />
      <EqSplit x={150} y={250} size={72} parts={[[T`9 \times 11`, wd(scene, 6, 'nine')], [T`= 99`, wd(scene, 6, 'ninety-nine')]]} />
      <EqSplit x={150} y={345} size={72} parts={[[T`2 \times 10`, wd(scene, 6, 'two')], [T`= 20`, wd(scene, 6, 'twenty')]]} />
      <EqSplit x={680} y={297} size={72} end={L7} parts={[[T`99 + 20 =`, wd(scene, 6, 'twenty', 0, 12)], [T`?`, wd(scene, 6, 'twenty', 0, 12)]]} />
      <Eq x={680} y={297} start={L7} size={72} tex={T`99 + 20 = 119`} color={OK} />
      <Confetti x={1560} y={300} start={end} seed={7} />
      <Badge x={1560} y={300} size={220} value="119" start={L7} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const { cx, cy, R } = RC;
  const run = wd(scene, 2, 'zero');
  const runEnd = wd(scene, 2, 'nineteen');
  const runDur = Math.max(20, runEnd - run);
  const p = ease(f, run, runDur);
  const [rx, ry] = pol(cx, cy, R, 359.5 * p);
  const px = 900;
  return (
    <>
      <Ring {...RC} w={RW} />
      <Label x={cx} y={cy + 40} start={wd(scene, 1, 'lead')} end={L(7)} size={52} color={MUTED}>minute hand’s lead</Label>
      <Label x={cx} y={cy - R + 70} start={wd(scene, 1, 'lead')} size={52} weight={900} color={INK}>0</Label>
      {/* L0, L1 */}
      <EqSplit x={px} y={150} size={72} end={L(3)} parts={[[T`360^\circ =`, wd(scene, 0, 'full')], [T`720`, wd(scene, 0, 'twenty')], [W('half degrees'), wd(scene, 0, 'of')]]} />
      <EqSplit x={px} y={270} size={72} end={L(3)} parts={[[T`${MX(5, 1, 2)}^\circ =`, wd(scene, 1, 'five')], [T`11`, wd(scene, 1, 'eleven')], [W('half degrees'), wd(scene, 1, 'half', 1)]]} />
      <Arc cx={cx} cy={cy} r={R} a0={0} sweep={5.5} color={MIN} start={wd(scene, 1, 'grows')} dur={10} end={L(2)} width={RW + 8} />
      <Tag {...RC} r={230} ang={30} start={wd(scene, 1, 'grows')} end={L(2)} color={MIN} size={56}>+11</Tag>
      {/* L2: the lead runs 0 ... 719 */}
      {f >= run && f < runEnd + 30 && <div style={{ position: 'absolute', left: rx - 22, top: ry - 22, width: 44, height: 44, borderRadius: '50%', background: MIN, border: '5px solid #fff', opacity: 1 - ease(f, runEnd + 20, 10) }} />}
      <Arc cx={cx} cy={cy} r={R} a0={0} sweep={359.5} color={RFILL} start={run} dur={runDur} end={L(3)} width={10} />
      <Label x={cx - 100} y={cy - R + 72} start={runEnd} end={L(3)} size={48} color={MUTED}>719</Label>
      <EqSplit x={px} y={465} size={64} end={L(3)} parts={[[T`\text{lead} =`, wd(scene, 2, 'always')], [T`0, 1, 2, \dots, 719`, runEnd]]} />
      <Chip x={px} y={590} start={wd(scene, 2, 'over')} end={L(3)} color={HRC} soft size={52}>a full lap: starts over</Chip>
      {/* L3-L5 */}
      <EqSplit x={px} y={150} size={64} end={L(6)} parts={[[T`11 \times`, wd(scene, 3, 'eleven')], [W('minutes between'), wd(scene, 3, 'minutes')]]} />
      <EqSplit x={px} y={250} size={64} end={L(6)} parts={[[T`= \text{a multiple of } 720`, wd(scene, 3, 'multiple')]]} />
      <Label x={px} y={370} center={false} start={wd(scene, 4, 'shares')} end={L(6)} size={52} color={HRC}>11 and 720: no shared factor</Label>
      <Chip x={px} y={460} start={wd(scene, 4, 'multiple')} end={L(6)} color={OK} soft size={48}>minutes between = multiple of 720</Chip>
      <EqSplit x={px} y={570} size={64} end={L(6)} parts={[[T`\text{minutes between} < 720`, wd(scene, 5, 'less')]]} />
      <Chip x={px} y={690} start={wd(scene, 5, 'so')} end={L(6)} color={RED} soft size={56}>same lead twice</Chip>
      <Strike x={px - 10} y={738} w={515} start={wd(scene, 5, 'repeats')} end={L(6)} />
      {/* L6: the whole ring */}
      <Arc cx={cx} cy={cy} r={R} a0={0} sweep={360} color={RFILL} start={wd(scene, 6, 'possible')} dur={40} width={RW} />
      <Chip x={px} y={200} start={wd(scene, 6, 'each')} end={L(7)} color={HRC} size={60}>720 readings = 720 leads</Chip>
      {/* L7: ahead, L8: behind */}
      <EqSplit x={px} y={150} size={72} parts={[[T`30^\circ =`, wd(scene, 7, 'thirty')], [T`60`, wd(scene, 7, 'sixty')], [W('half degrees'), wd(scene, 7, 'half')]]} />
      <EqSplit x={px} y={270} size={64} parts={[[T`\text{ahead: leads } 0 \text{ to}`, wd(scene, 7, 'zero')], [T`59`, wd(scene, 7, 'fifty-nine')]]} color={AHEAD} lastColor={AHEAD} />
      <Arc cx={cx} cy={cy} r={R} a0={0} sweep={30} color={AHEAD} start={wd(scene, 7, 'zero')} dur={24} width={RW + 6} />
      <Tag {...RC} r={190} ang={40} start={wd(scene, 7, 'sixty', 1)} color={AHEAD} size={56}>60</Tag>
      <EqSplit x={px} y={390} size={64} parts={[[T`\text{behind: by } 1 \text{ to}`, wd(scene, 8, 'one')], [T`59`, wd(scene, 8, 'fifty-nine')]]} color={BEHIND} lastColor={BEHIND} />
      <Arc cx={cx} cy={cy} r={R} a0={330} sweep={29.5} color={BEHIND} start={wd(scene, 8, 'one')} dur={24} width={RW + 6} />
      <Tag {...RC} r={190} ang={320} start={wd(scene, 8, 'fifty-nine', 1)} color={BEHIND} size={56}>59</Tag>
      <Zero {...RC} start={wd(scene, 1, 'lead')} />
      {/* L9 */}
      <EqSplit x={px} y={520} size={96} parts={[[T`60 + 59 =`, wd(scene, 9, 'plus')], [T`119`, wd(scene, 9, 'nineteen')]]} lastColor={OK} />
      <Chip x={px} y={690} start={wd(scene, 9, 'no')} color={HRC} soft size={56}>no gap can repeat</Chip>
    </>
  );
};

// ---------- traps ----------
const TR = { cx: 240, cy: 480, R: 150 };
const GX = [460, 1170], GY = [130, 490], CW = 700, CH = 340;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const starts = [0, L(1), L(2), L(3)];
  const pos = [[0, 0], [1, 0], [0, 1], [1, 1]];
  const heads = ['A  60', 'C  120', 'D  121', 'E  240'];
  const voiced = (i: number) => (f >= starts[i] && (i === 3 || f < starts[i + 1]) ? 1 : 0.5);
  const ox = (i: number) => GX[pos[i][0]] + 30;
  const oy = (i: number) => GY[pos[i][1]];
  const struck = (i: number) => <Strike x={GX[pos[i][0]] + 14} y={GY[pos[i][1]] + 60} w={i === 0 ? 212 : 250} start={lineEnd(scene, i) - 20} color={INK} />;
  const redRing = wd(scene, 1, 'twice');
  const [zx, zy] = pol(TR.cx, TR.cy, TR.R, 0);
  return (
    <>
      <Ring {...TR} w={28} />
      <Arc cx={TR.cx} cy={TR.cy} r={TR.R} a0={0} sweep={30} color={AHEAD} start={wd(scene, 0, 'level')} dur={20} width={34} />
      <Arc cx={TR.cx} cy={TR.cy} r={TR.R} a0={330} sweep={29.5} color={BEHIND} start={wd(scene, 1, 'doubled')} dur={20} width={34} />
      <Zero {...TR} start={0} r={14} />
      {f >= wd(scene, 2, 'exactly') && f < L(3) && [-30, 30].map((a) => {
        const [x, y] = pol(TR.cx, TR.cy, TR.R, a);
        return <div key={a} style={{ position: 'absolute', left: x - 20, top: y - 20, width: 40, height: 40, borderRadius: '50%', background: RED, border: '5px solid #fff', boxSizing: 'border-box', transform: `scale(${pop(f, wd(scene, 2, 'exactly'))})` }} />;
      })}
      {f >= redRing && f < L(2) && <div style={{ position: 'absolute', left: zx - 34, top: zy - 34, width: 68, height: 68, borderRadius: '50%', border: `8px solid ${RED}`, boxSizing: 'border-box', transform: `scale(${pop(f, redRing)})` }} />}
      <Label x={TR.cx} y={TR.cy - TR.R + 60} start={0} size={48} weight={900}>0</Label>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ opacity: voiced(i) }}>
          <Card x={GX[pos[i][0]]} y={GY[pos[i][1]]} w={CW} h={CH} start={starts[i]} />
          <Chip x={GX[pos[i][0]] + 24} y={GY[pos[i][1]] + 18} start={starts[i]} color={RED} size={60}>{heads[i]}</Chip>
          {struck(i)}
        </div>
      ))}
      {/* A 60 */}
      <div style={{ opacity: voiced(0) }}>
        <Label x={ox(0)} y={oy(0) + 125} center={false} start={wd(scene, 0, 'only')} size={56} color={RED}>one side only</Label>
        <Label x={ox(0)} y={oy(0) + 215} center={false} start={wd(scene, 0, 'level')} size={52} color={AHEAD}>level or ahead</Label>
      </div>
      {/* C 120 */}
      <div style={{ opacity: voiced(1) }}>
        <EqSplit x={ox(1)} y={oy(1) + 115} size={72} parts={[[T`2 \times 60`, wd(scene, 1, 'doubled')], [T`= 120`, wd(scene, 1, 'sixty')]]} />
        <Chip x={ox(1)} y={oy(1) + 235} start={wd(scene, 1, 'twice')} color={RED} soft size={52}>12:00 counted twice</Chip>
      </div>
      {/* D 121 */}
      <div style={{ opacity: voiced(2) }}>
        <Label x={ox(2) + 260} y={oy(2) + 28} center={false} start={wd(scene, 2, 'exactly')} size={52} color={RED}>exactly 30°</Label>
        <EqSplit x={ox(2)} y={oy(2) + 115} size={72} parts={[[T`119 + 2`, wd(scene, 2, 'adds')], [T`= 121`, wd(scene, 2, 'eleven', 0, 14)]]} />
        <Chip x={ox(2)} y={oy(2) + 235} start={wd(scene, 2, 'one', 1)} color={HRC} soft size={52}>1:00</Chip>
        <Chip x={ox(2) + 190} y={oy(2) + 235} start={wd(scene, 2, 'eleven')} color={HRC} soft size={52}>11:00</Chip>
      </div>
      {/* E 240 */}
      <div style={{ opacity: voiced(3) }}>
        <Label x={ox(3) + 260} y={oy(3) + 28} center={false} start={wd(scene, 3, 'third')} size={52} color={RED}>a third of 720</Label>
        <EqSplit x={ox(3)} y={oy(3) + 140} size={60} parts={[[FR(60, 360), wd(scene, 3, 'side')], [T`= ${FR(1, 6)}`, wd(scene, 3, 'sixth')]]} lastColor={OK} />
        <Chip x={ox(3) + 284} y={oy(3) + 175} start={wd(scene, 3, 'sixth')} color={OK} soft size={48}>only a sixth</Chip>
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
    <VCard x={640} y={270} w={1230} a={wd(scene, 0, 'same')} b={wd(scene, 1, 'at')} c={wd(scene, 1, 'smaller')} d={wd(scene, 1, 'forty-five')} />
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
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const px = 900;
  return (
    <>
      <Ring {...RC} w={RW} />
      <Arc cx={RC.cx} cy={RC.cy} r={RC.R} a0={0} sweep={360} color={RFILL} start={0} dur={20} width={RW} />
      <EqSplit x={px} y={150} size={72} parts={[[T`45^\circ =`, wd(scene, 0, 'forty-five')], [T`90`, wd(scene, 0, 'ninety')], [W('half degrees'), wd(scene, 0, 'half')]]} />
      <Arc cx={RC.cx} cy={RC.cy} r={RC.R} a0={0} sweep={45} color={AHEAD} start={wd(scene, 1, 'zero')} dur={26} width={RW + 6} />
      <EqSplit x={px} y={270} size={64} parts={[[T`\text{ahead: leads } 0 \text{ to } 89`, wd(scene, 1, 'eighty-nine')]]} color={AHEAD} lastColor={AHEAD} />
      <Tag {...RC} r={200} ang={30} start={wd(scene, 1, 'ninety')} color={AHEAD} size={56}>90</Tag>
      <Arc cx={RC.cx} cy={RC.cy} r={RC.R} a0={315} sweep={44.5} color={BEHIND} start={wd(scene, 2, 'one')} dur={26} width={RW + 6} />
      <EqSplit x={px} y={390} size={64} parts={[[T`\text{behind: by } 1 \text{ to } 89`, wd(scene, 2, 'eighty-nine', 0)]]} color={BEHIND} lastColor={BEHIND} />
      <Tag {...RC} r={200} ang={330} start={wd(scene, 2, 'eighty-nine', 1)} color={BEHIND} size={56}>89</Tag>
      <Zero {...RC} start={0} />
      <EqSplit x={px} y={520} size={96} end={L(4)} parts={[[T`90 + 89 =`, wd(scene, 3, 'ninety')], [T`?`, wd(scene, 3, 'makes')]]} />
      <EqSplit x={px} y={520} size={96} parts={[[T`90 + 89 =`, L(4)], [T`179`, wd(scene, 4, 'seventy-nine')]]} lastColor={OK} />
      <Confetti x={1560} y={760} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const { cx, cy, R } = { cx: 480, cy: 450, R: 270 };
  return (
    <>
      <Ring cx={cx} cy={cy} R={R} w={RW} start={0} />
      <Arc cx={cx} cy={cy} r={R} a0={0} sweep={360} color={RFILL} start={wd(scene, 0, 'every')} dur={40} width={RW} end={L2} />
      <Arc cx={cx} cy={cy} r={R} a0={0} sweep={30} color={AHEAD} start={wd(scene, 0, 'both')} dur={20} width={RW + 6} end={L2} />
      <Arc cx={cx} cy={cy} r={R} a0={330} sweep={29.5} color={BEHIND} start={wd(scene, 0, 'both')} dur={20} width={RW + 6} end={L2} />
      <Label x={1240} y={300} start={wd(scene, 0, 'every')} end={L2} size={64} weight={900}>every half-degree lead</Label>
      <Label x={1240} y={390} start={wd(scene, 0, 'once')} end={L2} size={64} weight={900} color={HRC}>comes up once</Label>
      <Chip x={1240} y={540} center start={wd(scene, 0, 'count')} end={L2} color={OK} size={60}>count the leads on both sides</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Try the variant again!" />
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
  'sol1-noon': Noon,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 10:08 clock. No answer, no choices, no meeting.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Close', <span key="u" style={{ color: RED }}>Enough?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <svg width={640} height={560} viewBox="0 0 640 560" style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={320} cy={280} r={250} fill="#fff" stroke="#cfd4e2" strokeWidth={14} />
        {Array.from({ length: 12 }, (_, k) => {
          const [tx, ty] = pol(320, 280, 250 * 0.74, k * 30);
          return <text key={k} x={tx} y={ty} fontSize={56} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={INK}>{k === 0 ? 12 : k}</text>;
        })}
        {(() => {
          const [hx, hy] = pol(320, 280, 250 * 0.55, 30 * 10 + 4);
          const [mx, my] = pol(320, 280, 250 * 0.82, 48);
          return (
            <>
              <line x1={320} y1={280} x2={hx} y2={hy} stroke={HRC} strokeWidth={26} strokeLinecap="round" />
              <line x1={320} y1={280} x2={mx} y2={my} stroke={MIN} strokeWidth={18} strokeLinecap="round" />
              <circle cx={320} cy={280} r={16} fill={INK} />
            </>
          );
        })()}
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
