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

export const SLUG = '2026-12-14-jumping-hour-hand';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const MIN = '#0cc281'; // minute hand
const HOUR = '#7b61ff'; // hour hand
const HT = 'rgba(123, 97, 255, 0.16)';
const AMB = '#f5a524';
const RED = '#ef4343';
const OK = '#21c45d';
const GREY = '#8d9ab3';
const INK = C.ink;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
/** Words of a line, hyphenated words split ("twenty-two" -> twenty, two) so phrases match the way they are spoken. */
const WS = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []).flatMap(([w, fr]) => w.split('-').map((p) => [p, fr] as [string, number]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word inside the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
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

// ---------- small text helpers ----------
const Tx = (t: React.ReactNode, size = 54, color: string = INK) => <span style={{ fontSize: size, fontWeight: 800, color }}>{t}</span>;

const Eq: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.1, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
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

// ---------- the clock ----------
const rad = (a: number) => (a * Math.PI) / 180;
const P = (a: number, r: number): [number, number] => [r * Math.sin(rad(a)), -r * Math.cos(rad(a))];
const arcPath = (a0: number, a1: number, r: number) => {
  const [x0, y0] = P(a0, r);
  const [x1, y1] = P(a1, r);
  return `M${x0} ${y0} A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${x1} ${y1}`;
};
const nudge = (xs: number[]) => {
  const out: number[] = [];
  xs.forEach((x, i) => out.push(i && x <= out[i - 1] ? out[i - 1] + 0.01 : x));
  return out;
};
type KF = [number[], number[]];
/** Minute-hand keyframes [frame, degrees clockwise from 12 (unwrapped)]. */
const kf = (pairs: [number, number][]): KF => [nudge(pairs.map((p) => p[0])), pairs.map((p) => p[1])];
type HourEv = [number, number][]; // [frame, degrees]; the first entry is where the hand starts

const hourAt = (ev: HourEv, f: number, smooth: boolean) => {
  if (smooth) return interpolate(f, nudge(ev.map((e) => e[0])), ev.map((e) => e[1]), clamp);
  let i = 0;
  while (i + 1 < ev.length && f >= ev[i + 1][0]) i++;
  if (i === 0) return ev[0][1];
  const p = Math.min(1, (f - ev[i][0]) / 6);
  const e = 1 - Math.pow(1 - p, 3);
  return ev[i - 1][1] + (ev[i][1] - ev[i - 1][1]) * (e + 0.12 * Math.sin(Math.PI * p));
};

type Ang = { m: number; h: number; f: number };
type ClockProps = {
  cx: number; cy: number; scale?: number; hour: HourEv; minute?: KF | null; minFrom?: number; smooth?: boolean;
  nums?: 'all' | 'quarters' | 'none'; glow?: number; lock?: number; tick?: boolean; ghost?: { ang: number; from: number; to?: number };
  under?: (a: Ang) => React.ReactNode; over?: (a: Ang) => React.ReactNode;
};

const Clock: React.FC<ClockProps> = ({ cx, cy, scale = 1, hour, minute = null, minFrom = -20, smooth = false, nums = 'all', glow, lock, tick = false, ghost, under, over }) => {
  const f = useCurrentFrame();
  const h = hourAt(hour, f, smooth);
  const m = minute ? interpolate(f, minute[0], minute[1], clamp) : 0;
  const fs = Math.max(52, 50 / scale);
  const rN = 300 - 24 - 14 - fs * 0.5;
  const a: Ang = { m, h, f };
  const mo = ease(f, minFrom, 8);
  const tip = P(h, 156);
  return (
    <>
      {tick && !smooth && hour.slice(1).map(([s], i) => (
        <Sequence key={i} from={s} durationInFrames={20} layout="none">
          <Audio src={TICK} volume={0.12} />
        </Sequence>
      ))}
      <svg style={{ position: 'absolute', left: cx - 400 * scale, top: cy - 400 * scale, width: 800 * scale, height: 800 * scale, overflow: 'visible' }} viewBox="-400 -400 800 800">
        <defs>
          <filter id="hglow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14" /></filter>
        </defs>
        <circle r={300} fill="#fff" stroke="#cfd4e2" strokeWidth={10} />
        {Array.from({ length: 60 }, (_, i) => {
          const long = i % 5 === 0;
          const [x1, y1] = P(i * 6, 292);
          const [x2, y2] = P(i * 6, 292 - (long ? 24 : 12));
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={long ? '#7c869c' : '#b9c0d0'} strokeWidth={long ? 6 : 3} strokeLinecap="round" />;
        })}
        {under?.(a)}
        {ghost && f >= ghost.from && f < (ghost.to ?? INF) && (
          <g opacity={ease(f, ghost.from, 10) * (1 - ease(f, (ghost.to ?? INF) - 8, 8))}>
            <line x1={0} y1={0} x2={P(ghost.ang, 156)[0]} y2={P(ghost.ang, 156)[1]} stroke="#aab2c4" strokeWidth={18} strokeLinecap="round" strokeDasharray="4 26" />
          </g>
        )}
        {glow !== undefined && f >= glow && (
          <g filter="url(#hglow)" opacity={ease(f, glow, 10) * (0.45 + 0.15 * Math.sin(f / 6))}>
            <line x1={0} y1={0} x2={tip[0]} y2={tip[1]} stroke={HOUR} strokeWidth={46} strokeLinecap="round" />
          </g>
        )}
        <g transform={`rotate(${h})`}>
          <line x1={0} y1={14} x2={0} y2={-156} stroke={HOUR} strokeWidth={22} strokeLinecap="round" />
        </g>
        {minute && (
          <g transform={`rotate(${m})`} opacity={mo}>
            <line x1={0} y1={36} x2={0} y2={-246} stroke={MIN} strokeWidth={12} strokeLinecap="round" />
          </g>
        )}
        {nums !== 'none' && Array.from({ length: 12 }, (_, i) => {
          const n = i + 1;
          if (nums === 'quarters' && n % 3 !== 0) return null;
          const [x, y] = P(n * 30, rN);
          return <text key={n} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill={INK} stroke="#fff" strokeWidth={9} paintOrder="stroke" style={{ fontFamily: 'inherit' }}>{n}</text>;
        })}
        <circle r={16} fill={INK} />
        {lock !== undefined && f >= lock && (
          <g transform={`translate(${tip[0] * 0.75 + P(h + 90, 72)[0]} ${tip[1] * 0.75 + P(h + 90, 72)[1] - 14}) scale(${Math.min(1.1, pop(f, lock))})`}>
            <path d="M-17 -4 v-18 a17 17 0 0 1 34 0 v18" fill="none" stroke={HOUR} strokeWidth={9} strokeLinecap="round" />
            <rect x={-30} y={-6} width={60} height={46} rx={10} fill={HOUR} />
            <circle cx={0} cy={15} r={7} fill="#fff" />
          </g>
        )}
        {over?.(a)}
      </svg>
    </>
  );
};

// layers in clock coordinates (centre 0,0, face radius 300)
const Spot: React.FC<{ a: number; start: number; end?: number; r?: number }> = ({ a, start, end = INF, r = 300 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = P(a, r);
  return <circle cx={x} cy={y} r={24 * Math.min(1.1, pop(f, start))} fill={AMB} stroke="#fff" strokeWidth={6} />;
};
const RightMark: React.FC<{ a1: number; a2: number; start: number; end?: number; m?: number; solid?: boolean }> = ({ a1, a2, start, end = INF, m = 48, solid = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [ux, uy] = P(a1, m);
  const [vx, vy] = P(a2, m);
  const o = ease(f, start, 6) * (1 - ease(f, end - 6, 6));
  return (
    <g opacity={o} transform={`scale(${0.7 + 0.3 * ease(f, start, 8)})`}>
      {solid && <path d={`M0 0 L${ux} ${uy} L${ux + vx} ${uy + vy} L${vx} ${vy} Z`} fill={AMB} opacity={0.28} />}
      <path d={`M${ux} ${uy} L${ux + vx} ${uy + vy} L${vx} ${vy}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinejoin="round" />
    </g>
  );
};
const ArcA: React.FC<{ a0: number; a1: number; r: number; start: number; end?: number; color?: string; dash?: boolean; arrow?: boolean; w?: number }> = ({ a0, a1, r, start, end = INF, color = AMB, dash = true, arrow = false, w = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [ex, ey] = P(a1, r);
  const dir = a1 > a0 ? 1 : -1;
  const tx = Math.cos(rad(a1)) * dir;
  const ty = Math.sin(rad(a1)) * dir;
  const bx = ex - tx * 28;
  const by = ey - ty * 28;
  return (
    <g opacity={ease(f, start, 10) * (1 - ease(f, end - 8, 8))}>
      <path d={arcPath(a0, a1, r)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '4 18' : undefined} />
      {arrow && <polygon points={`${ex + tx * 10},${ey + ty * 10} ${bx - ty * 15},${by + tx * 15} ${bx + ty * 15},${by - tx * 15}`} fill={color} />}
    </g>
  );
};
const Trail: React.FC<{ a0: number; m: number; show?: boolean; r?: number }> = ({ a0, m, show = true, r = 268 }) => {
  if (!show || m - a0 < 2) return null;
  return <path d={arcPath(a0, Math.min(m, a0 + 359), r)} fill="none" stroke={MIN} strokeWidth={22} strokeLinecap="round" opacity={0.3} />;
};
const RingLabels: React.FC<{ fs: number; start: number; hi?: [number, number][]; end?: number }> = ({ fs, start, hi = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <g opacity={ease(f, start, 12) * (1 - ease(f, end - 8, 8))}>
      {Array.from({ length: 12 }, (_, i) => {
        const mark = i * 5;
        const [x, y] = P(i * 30, 380);
        const h = hi.find(([k, s]) => k === mark && f >= s);
        return (
          <g key={i}>
            {h && <circle cx={x} cy={y} r={fs * 0.78} fill={AMB} />}
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill={h ? '#fff' : GREY}>{mark}</text>
          </g>
        );
      })}
    </g>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; m?: number[] }> = ({ x = 60, y = 150, w, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.25, ...fadeUp(f, 0, 8) }}>
      On a certain clock, the hour hand {mk(g(0), 'does not move smoothly')}. It {mk(g(1), 'jumps to the next number at the start of each hour')}, so at {mk(g(2), '4:40 it points exactly at the 4')}.
      The minute hand {mk(g(3), 'moves as usual')}. {mk(g(4), 'From 12:00 up to, but not including, the next 12:00')}, how many times do the hands form a right angle?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; m?: number }> = ({ x = 60, y = 150, w, m = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.25, ...fadeUp(f, 0, 8) }}>
      Same jumpy clock, from 12:00 up to, but not including, the next 12:00. How many times do the hands point in {mk(m, 'exactly opposite directions')}?
    </div>
  );
};
const CH = ['11', '22', '23', '24', '44'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; start?: number; end?: number; greenAt?: number }> = ({ x, y, pulses = [], start = 0, end = INF, greenAt = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? HOUR : 'transparent'}`, borderRadius: 18, padding: '4px 22px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: HOUR }}>{'ABCDE'[i]}</span> {c}{i === 3 && f >= greenAt ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- hour tiles (12, 1, ... 11) ----------
const TW = 150, TH = 150, TSTEP = 163, TY = [180, 345], TX = 880;
const Tiles: React.FC<{ lit: number[]; badge?: { txt: string; at: number[]; color: string }; start?: number; end?: number }> = ({ lit, badge, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end || f < start) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {lit.map((s, i) => {
        const on = f >= s;
        const b = badge && f >= badge.at[i];
        return (
          <div key={i} style={{ position: 'absolute', left: TX + (i % 6) * TSTEP, top: TY[Math.floor(i / 6)], width: TW, height: TH, boxSizing: 'border-box', borderRadius: 24, background: on ? HT : '#e8eaf1', border: `6px solid ${on ? HOUR : '#cfd4e2'}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1.05 }}>
            <span style={{ fontSize: 64, fontWeight: 900, color: INK }}>{i === 0 ? 12 : i}</span>
            <span style={{ fontSize: 48, fontWeight: 900, color: AMB, opacity: b ? 1 : 0, transform: `scale(${b ? Math.min(1.15, pop(f, badge!.at[i])) : 0.5})` }}>{badge?.txt ?? ''}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const snap = wf(scene, 0, 'three');
  const t = Math.min(1, Math.max(0, (f - snap) / 16));
  return (
    <>
      <Clock cx={560} cy={470} hour={[[0, 60], [snap, 90]]} minute={kf([[0, 348], [snap, 360]])} tick
        over={() => <RightMark a1={90} a2={0} start={wf(scene, 0, 'right angle')} />} />
      <Label x={560} y={112} start={0} size={52} color={C.muted}>Opal's clock</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {t > 0 && t < 1 && Array.from({ length: 8 }, (_, i) => {
          const a = i * 45 + 22;
          const [x1, y1] = P(a, 36 + t * 24);
          const [x2, y2] = P(a, 62 + t * 34);
          return <line key={i} x1={716 + x1} y1={470 + y1} x2={716 + x2} y2={470 + y2} stroke={AMB} strokeWidth={8} strokeLinecap="round" opacity={1 - t} />;
        })}
      </svg>
      <Chip x={1230} y={400} center start={wf(scene, 0, 'snap')} color={AMB} size={84}>snap!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const jump4 = wf(scene, 1, 'glide');
  const toTwelve = wf(scene, 3, "o'clock");
  const pulses = ['eleven', 'twenty two', 'twenty three', 'twenty four', 'forty four'].map((p) => wf(scene, 4, p));
  const fortyAt = wf(scene, 2, 'at four forty');
  return (
    <>
      <Clock cx={560 - 150 * k} cy={470 + 30 * k} scale={1 - 0.3 * k} hour={[[0, 90], [jump4, 120], [toTwelve, 360]]} tick
        minute={kf([[0, 360], [wf(scene, 2, 'so'), 360], [wf(scene, 2, 'it points'), 600], [wf(scene, 3, 'twelve'), 600], [toTwelve, 720]])}
        ghost={{ ang: 140, from: wf(scene, 2, 'it points'), to: wf(scene, 3, 'minute hand') }} />
      <Label x={560 - 150 * k} y={150 + 40 * k} start={fortyAt} end={wf(scene, 3, 'twelve')} size={64} color={MIN}>4:40</Label>
      <Label x={560 - 150 * k} y={150 + 40 * k} start={wf(scene, 3, 'twelve')} size={64} color={MIN}>12:00</Label>
      <Label x={410} y={745} start={wf(scene, 2, 'it points')} end={wf(scene, 3, 'minute hand')} size={48} color={C.muted}>dots: a normal clock</Label>
      <QCard x={850} y={140} w={1030} m={[wf(scene, 1, 'hour hand'), wf(scene, 2, 'jumps'), fortyAt, wf(scene, 3, 'minute hand'), wf(scene, 3, 'up to')]} />
      <ChoiceRow x={850} y={738} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const jumps = wf(scene, 1, 'jumps');
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, background: C.card, borderRadius: 28, padding: '8px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, whiteSpace: 'nowrap' }}>How many right angles, from 12:00 to the next 12:00?</div>
      <ChoiceRow x={60} y={226} />
      <Clock cx={400} cy={590} scale={0.7} hour={[[0, 150], [jumps, 180]]} tick
        minute={kf([[0, 330], [wf(scene, 1, 'whole'), 330], [wf(scene, 1, 'then'), 360]])} />
      {/* L1 */}
      <Eq x={900} y={335} parts={[[Tx('Right angle =', 56), wf(scene, 0, 'right angle')], [Tx('quarter turn =', 56), wf(scene, 0, 'quarter turn')], [Tx('90°', 56, AMB), wf(scene, 0, 'ninety')]]} />
      <Clock cx={1040} cy={500} scale={0.3} nums="none" hour={[[0, 0]]} minute={kf([[0, 90]])} minFrom={wf(scene, 0, 'quarter turn')}
        over={() => <RightMark a1={0} a2={90} start={wf(scene, 0, 'quarter turn')} m={70} />} />
      <Label x={1240} y={476} start={wf(scene, 0, 'either')} size={56}>or</Label>
      <Clock cx={1440} cy={500} scale={0.3} nums="none" hour={[[0, 90]]} minute={kf([[0, 0]])} minFrom={wf(scene, 0, 'either')}
        over={() => <RightMark a1={90} a2={0} start={wf(scene, 0, 'either')} m={70} />} />
      <Label x={1240} y={612} start={wf(scene, 0, 'either way')} size={52}>either way around</Label>
      {/* L2 */}
      <Label x={900} y={700} center={false} w={960} start={L2} size={52} color={HOUR}>The hour hand only jumps: it sits on one number all hour</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={140} w={1000} />
    <ChoiceRow x={40} y={728} />
    <Clock cx={1235} cy={400} scale={0.5} nums="quarters" hour={[[0, 120]]} minute={kf([[0, 600]])} />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={40} y={140} w={1000} />
    <Clock cx={1235} cy={400} scale={0.5} nums="quarters" hour={[[0, 60]]} />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: one hour ----------
const SolHour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const lapA = wf(scene, 2, 'sweeps');
  const lapB = wf(scene, 2, 'around', 0, 14);
  const t30 = wf(scene, 4, 'thirty');
  const minute = kf([[0, 360], [lapA, 360], [lapB, 714], [L4 - 2, 714], [L4, 360], [L5 + 128, 360], [t30, 540], [t30 + 30, 540], [L5 + 232, 714]]);
  const trailOn = f >= lapA && f < L4;
  return (
    <>
      <Clock cx={560} cy={470} hour={[[0, 90]]} minute={minute} glow={wf(scene, 1, 'frozen')} lock={wf(scene, 1, 'frozen', 0, 6)}
        under={({ m }) => <Trail a0={360} m={m} show={trailOn} />}
        over={() => (
          <>
            <Spot a={0} start={wf(scene, 3, 'twelve')} />
            <Spot a={180} start={wf(scene, 3, 'six')} />
            <ArcA a0={90} a1={0} r={110} start={wf(scene, 3, 'twelve')} />
            <ArcA a0={90} a1={180} r={110} start={wf(scene, 3, 'six')} />
            <RightMark a1={90} a2={0} start={wf(scene, 3, 'twelve', 0, 4)} end={L5} m={56} />
            <RightMark a1={90} a2={180} start={wf(scene, 3, 'six', 0, 4)} end={L5} m={56} />
            <RightMark a1={90} a2={0} start={wf(scene, 4, 'at three')} end={L5 + 126} m={56} />
            <RightMark a1={90} a2={180} start={t30} end={t30 + 28} m={56} />
          </>
        )} />
      <Chip x={1420} y={170} center start={wf(scene, 0, 'three')} color={HOUR} size={58}>3 o'clock hour</Chip>
      <Label x={1420} y={290} start={wf(scene, 1, 'frozen')} size={52} color={HOUR}>hour hand: frozen</Label>
      <Chip x={1420} y={380} center start={lapB} end={L4} color={MIN} size={56}>1 lap</Chip>
      <Chip x={1420} y={470} center start={wf(scene, 4, 'at three')} color={OK} soft size={56}>3:00 ✓</Chip>
      <Chip x={1420} y={570} center start={t30} color={OK} soft size={56}>3:30 ✓</Chip>
      <Chip x={1420} y={690} center start={wf(scene, 4, 'two')} color={AMB} size={60}>2 right angles</Chip>
    </>
  );
};

// ---------- solution 1: count ----------
const SolCount: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const t0 = 14;
  const hours = Array.from({ length: 12 }, (_, i) => (i === 0 ? 0 : t0 + (i - 1) * 9));
  const hourEv: HourEv = [[0, 0], ...Array.from({ length: 11 }, (_, i) => [hours[i + 1], 30 * (i + 1)] as [number, number]), [t0 + 11 * 9, 360]];
  const lapS = wf(scene, 1, 'laps');
  const p3 = wf(scene, 1, 'passing');
  const p9 = wf(scene, 1, 'spots');
  const minute = kf([[0, 360], [lapS, 360], [p3, 450], [p9, 630], [p9 + 22, 714]]);
  const x2 = Array.from({ length: 12 }, (_, i) => p9 + i * 2);
  const E5 = wf(scene, 4, 'twenty four');
  const end = lineEnd(scene, 4);
  return (
    <>
      <Clock cx={420} cy={480} scale={0.7} hour={hourEv} tick minute={minute} minFrom={lapS}
        over={() => (
          <>
            <Spot a={90} start={p3} />
            <Spot a={270} start={p9} />
          </>
        )} />
      <Tiles lit={hours.map((s, i) => (i === 0 ? 4 : s))} badge={{ txt: '×2', at: x2, color: AMB }} />
      {/* L3: the timeline bar */}
      {Array.from({ length: 12 }, (_, i) => {
        const s = wf(scene, 2, 'each hour') + i * 3;
        const e = wf(scene, 2, 'just before') + i * 5;
        return (
          <Win key={i} from={s} to={L4}>
            <div style={{ position: 'absolute', left: TX + i * 80, top: 515, width: 80, height: 30, background: HT, borderTop: `5px solid ${HOUR}`, borderBottom: `5px solid ${HOUR}`, boxSizing: 'border-box' }} />
            <div style={{ position: 'absolute', left: TX + i * 80 - 12, top: 518, width: 24, height: 24, borderRadius: '50%', background: HOUR }} />
            <Win from={e} to={L4}>
              <div style={{ position: 'absolute', left: TX + (i + 1) * 80 - 12, top: 518, width: 24, height: 24, borderRadius: '50%', background: '#fff', border: `5px solid ${HOUR}`, boxSizing: 'border-box' }} />
            </Win>
          </Win>
        );
      })}
      <Win from={wf(scene, 2, 'just before')} to={L4}>
        <Clock cx={1050} cy={690} scale={0.3} nums="none" hour={[[0, 60]]} minute={kf([[0, 354]])} />
      </Win>
      <Win from={wf(scene, 2, 'the next one')} to={L4}>
        <div style={{ position: 'absolute', left: 1112, top: 664, fontSize: 56, fontWeight: 900, color: HOUR }}>→</div>
        <Clock cx={1230} cy={690} scale={0.3} nums="none" hour={[[0, 90]]} minute={kf([[0, 360]])} />
      </Win>
      <Label x={1620} y={662} start={wf(scene, 2, 'no')} end={L4} size={56} color={HOUR}>counted once</Label>
      {/* L4-L5 */}
      <Eq x={1380} y={575} center size={100} parts={[[T`12 \times`, wf(scene, 3, 'twelve')], [T`2`, wf(scene, 3, 'two')], [T`= 24`, E5]]} />
      <Chip x={1380} y={738} center start={end} color={OK} size={60}>D · 24 ✓</Chip>
      <Confetti x={1380} y={700} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: list the times ----------
const TS: [string, string][] = [['12:15', '12:45'], ['1:20', '1:50'], ['2:25', '2:55'], ['3:00', '3:30'], ['4:05', '4:35'], ['5:10', '5:40'], ['6:15', '6:45'], ['7:20', '7:50'], ['8:25', '8:55'], ['9:00', '9:30'], ['10:05', '10:35'], ['11:10', '11:40']];
const TRow: React.FC<{ H: number; s1: number; s2?: number }> = ({ H, s1, s2 }) => {
  const f = useCurrentFrame();
  const col = H < 6 ? 0 : 1;
  const x = 880 + col * 510;
  const y = 235 + (H % 6) * 64;
  const t2 = s2 ?? s1;
  return (
    <>
      {f >= s1 && (
        <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', opacity: ease(f, s1, 8), transform: `translateY(${(1 - ease(f, s1, 10)) * 12}px)` }}>
          <div style={{ minWidth: 76, height: 60, borderRadius: 30, background: HOUR, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{H === 0 ? 12 : H}</div>
          <span style={{ fontSize: 50, fontWeight: 800, color: MIN }}>{TS[H][0]}</span>
          <span style={{ fontSize: 50, fontWeight: 800, color: INK, opacity: f >= t2 ? 1 : 0 }}>·</span>
          <span style={{ fontSize: 50, fontWeight: 800, color: MIN, opacity: ease(f, t2, 8) }}>{TS[H][1]}</span>
        </div>
      )}
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const fs = 50 / 0.7;
  const others = [0, 1, 2, 3, 5, 6, 7, 8, 9, 10];
  const row4a = wf(scene, 3, 'five past'), row4b = wf(scene, 3, 'thirty five past');
  const seq = others.map((H, i) => L5 + 22 + i * 4);
  const jump11 = wf(scene, 4, 'eleven');
  const hourEv: HourEv = [[0, 0], [wf(scene, 2, 'four'), 120], ...others.map((H, i) => [seq[i], 30 * H] as [number, number]), [jump11, 330]];
  const hi: [number, number][] = [[20, wf(scene, 2, 'twenty minute')], [35, wf(scene, 3, 'thirty five')], [5, wf(scene, 3, 'earlier')], [55, wf(scene, 4, 'fifty five')]];
  return (
    <>
      <Clock cx={420} cy={500} scale={0.7} hour={hourEv} tick
        over={() => (
          <>
            <RingLabels fs={fs} start={L2 + 6} hi={hi} />
            <ArcA a0={120} a1={210} r={324} start={wf(scene, 3, 'later')} end={L5} arrow dash={false} />
            <ArcA a0={120} a1={30} r={324} start={wf(scene, 3, 'earlier')} end={L5} arrow dash={false} />
            <ArcA a0={330} a1={420} r={324} start={wf(scene, 4, 'wraps')} end={L6} arrow dash={false} />
          </>
        )} />
      <Win from={0} to={L8}>
        <Label x={1370} y={170} start={0} size={52} color={C.muted}>hour | right angles</Label>
        {/* L2 */}
        <Chip x={880} y={290} start={wf(scene, 1, 'five minutes')} end={L3} color={HOUR} soft size={52}>1 number = 5 min</Chip>
        <Chip x={880} y={400} start={wf(scene, 1, 'fifteen')} end={L3} color={MIN} soft size={52}>quarter turn = 15 min</Chip>
        {/* L3 */}
        <Label x={880} y={650} center={false} w={980} start={wf(scene, 2, 'four')} end={L4} size={50} color={HOUR}>4 o'clock: hour hand on the 20 mark</Label>
        {/* L4 */}
        <Eq x={880} y={640} end={L5} size={56} parts={[[T`20 + 15 =`, wf(scene, 3, 'fifteen minutes later')], [T`35`, wf(scene, 3, 'thirty five')]]} />
        <Eq x={880} y={705} end={L5} size={56} parts={[[T`20 - 15 =`, wf(scene, 3, 'fifteen earlier')], [T`5`, wf(scene, 3, 'earlier is five', 2)]]} />
        <TRow H={4} s1={row4a} s2={row4b} />
        {/* L5 */}
        {others.map((H, i) => <TRow key={H} H={H} s1={seq[i]} />)}
        <Eq x={880} y={640} end={L6} size={56} parts={[[T`55 + 15 =`, wf(scene, 4, 'fifty five')], [T`70`, wf(scene, 4, 'seventy')]]} />
        <Eq x={880} y={705} end={L6} size={56} parts={[[T`70 \to`, wf(scene, 4, 'wraps')], [T`10`, wf(scene, 4, 'to ten', 1)]]} />
        {/* L6 */}
        <TRow H={11} s1={wf(scene, 5, 'eleven ten')} s2={wf(scene, 5, 'eleven forty')} />
        {/* L7 */}
        <Chip x={880} y={640} start={wf(scene, 6, 'half an hour')} color={MIN} soft size={52}>3:00</Chip>
        <Chip x={1180} y={640} start={wf(scene, 6, 'half an hour')} color={MIN} soft size={52}>3:30</Chip>
        <Label x={1100} y={725} start={wf(scene, 6, 'half an hour')} size={50} color={C.muted}>half an hour apart</Label>
        <Chip x={1470} y={632} start={wf(scene, 6, 'two different')} color={HOUR} soft size={52}>2 per hour</Chip>
        <Chip x={1470} y={735} start={wf(scene, 6, 'twenty four')} color={OK} size={56}>24 in all</Chip>
      </Win>
      {/* L8 */}
      <Card x={880} y={230} w={980} h={430} start={L8} color={HOUR} />
      <Label x={1370} y={270} start={L8 + 8} size={60} weight={900}>Pick it when</Label>
      <Label x={1370} y={380} start={wf(scene, 7, 'every moment')} w={900} size={56} weight={900} color={MIN}>you want every moment,</Label>
      <Label x={1370} y={480} start={wf(scene, 7, 'not just')} w={900} size={56} weight={900} color={HOUR}>not just the count</Label>
    </>
  );
};

// ---------- traps ----------
const CLK = { cx: 1480, cy: 470, scale: 0.7 };
const Hdr: React.FC<{ txt: string; start: number; strikeAt: number }> = ({ txt, start, strikeAt }) => (
  <>
    <Chip x={110} y={185} start={start} color={RED} size={60}>{txt}</Chip>
    <Strike x={100} y={222} w={220} start={strikeAt} color={INK} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  // block B: a normal clock
  const S = wf(scene, 1, 'creeps');
  const E = wf(scene, 1, 'eleven');
  const pass = (k: number) => S + ((E - S) * k) / 11;
  const our = wf(scene, 2, 'our');
  const laps = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((k) => f >= pass(k)).length;
  // block A: one per lap
  const A0 = L(3), A1 = L(4);
  // block E: a whole day
  return (
    <>
      <Card x={60} y={150} w={1050} h={650} start={0} />
      {/* ----- B 22 ----- */}
      <Win from={0} to={L(3)}>
        <Hdr txt="B · 22" start={wf(scene, 0, 'twenty two')} strikeAt={wf(scene, 2, 'every')} />
        <Label x={110} y={300} center={false} start={wf(scene, 0, 'normal clock')} size={52} color={C.muted}>a normal clock: the hour hand glides</Label>
        <Label x={110} y={385} center={false} start={wf(scene, 1, 'minute hand')} end={our} size={52}>minute hand laps the hour hand:</Label>
        <Label x={110} y={455} center={false} start={wf(scene, 1, 'creeps')} end={our} size={110} weight={900} color={AMB}>{laps}</Label>
        <Label x={300} y={490} center={false} start={wf(scene, 1, 'twelve hours')} end={our} size={52} color={C.muted}>in 12 hours</Label>
        <Eq x={110} y={590} size={70} color={RED} parts={[[T`11 \times 2 =`, wf(scene, 2, 'two')], [T`22`, wf(scene, 2, 'twenty two')]]} end={L(3)} />
        <Label x={110} y={705} center={false} start={wf(scene, 2, 'frozen')} size={52} color={MIN}>jumpy clock: a full lap every hour</Label>
      </Win>
      <Win from={0} to={our}>
        <Clock {...CLK} smooth hour={[[0, 0], [S, 0], [E, 360]]} minute={kf([[S, 0], [E, 4320]])}
          over={({ f: ff }) => (
            <>
              {Array.from({ length: 11 }, (_, i) => i + 1).map((k) => {
                const d = ff - pass(k);
                if (d < 0 || d > 8) return null;
                return (
                  <g key={k} transform={`rotate(${(360 * k) / 11})`} opacity={1 - d / 8}>
                    <line x1={0} y1={36} x2={0} y2={-246} stroke={MIN} strokeWidth={12} strokeLinecap="round" />
                  </g>
                );
              })}
            </>
          )} />
        <Label x={CLK.cx} y={745} start={0} size={48} color={C.muted}>normal clock</Label>
      </Win>
      <Win from={our} to={L(3)}>
        <Clock {...CLK} hour={[[0, 90]]} minute={kf([[our, 360], [wf(scene, 2, 'lap'), 714]])}
          under={({ m }) => <Trail a0={360} m={m} />} />
        <Label x={CLK.cx} y={745} start={our} size={48} color={MIN}>jumpy clock</Label>
      </Win>
      {/* ----- A 11 ----- */}
      <Win from={A0} to={L(5)}>
        <Hdr txt="A · 11" start={wf(scene, 3, 'eleven')} strikeAt={wf(scene, 4, 'angles')} />
        <Eq x={110} y={310} size={70} color={RED} end={L(5)} parts={[[T`11 \times`, wf(scene, 3, 'those eleven', 1)], [T`1 =`, wf(scene, 3, 'just one', 1)], [T`11`, wf(scene, 3, 'per lap')]]} />
        <Chip x={110} y={470} start={wf(scene, 4, 'two', 0)} color={AMB} soft size={56}>2 per lap</Chip>
        <Clock {...CLK} hour={[[0, 150]]}
          minute={kf([[A0 + 0, 360], [wf(scene, 3, 'took'), 360], [wf(scene, 3, 'lap'), 714], [A1 - 2, 714], [A1, 360], [A1 + 40, 420], [A1 + 98, 600], [A1 + 130, 714]])}
          under={({ m, f: ff }) => <Trail a0={360} m={m} show={ff < A1} />}
          over={() => (
            <>
              <Spot a={60} start={A1 + 40} />
              <Spot a={240} start={A1 + 98} />
            </>
          )} />
        <Label x={CLK.cx} y={745} start={A0} size={48} color={MIN}>jumpy clock</Label>
      </Win>
      {/* ----- C 23 ----- */}
      <Win from={L(5)} to={L(7)}>
        <Hdr txt="C · 23" start={wf(scene, 5, 'twenty three')} strikeAt={wf(scene, 6, 'take')} />
        <Eq x={110} y={310} size={70} color={RED} end={L(7)} parts={[[T`24 -`, wf(scene, 5, 'took')], [T`1 =`, wf(scene, 5, 'one')], [T`23`, wf(scene, 5, 'away')]]} />
        <Label x={110} y={440} center={false} start={wf(scene, 5, 'twelve')} end={L(6)} size={56}>next 12:00</Label>
        <Label x={110} y={440} center={false} start={wf(scene, 6, "o'clock")} size={56}>12:00: the hands point together</Label>
        <Label x={110} y={540} center={false} start={wf(scene, 6, 'no right angle')} size={56} color={RED}>no right angle here</Label>
        <Clock {...CLK} hour={[[0, 360]]} minute={kf([[0, 720]])} />
        <Label x={CLK.cx} y={745} start={L(5)} size={48} color={C.muted}>12:00</Label>
      </Win>
      {/* ----- E 44 ----- */}
      <Win from={L(7)} to={INF}>
        <Hdr txt="E · 44" start={wf(scene, 7, 'forty four')} strikeAt={wf(scene, 8, 'too')} />
        <Eq x={110} y={310} size={70} color={RED} parts={[[T`22 \times`, wf(scene, 7, 'twenty two')], [T`2 =`, wf(scene, 7, 'twice')], [T`44`, wf(scene, 7, 'twice', 0, 14)]]} />
        <Win from={0} to={L(8)}>
          <Clock {...CLK} smooth hour={[[L(7), 0], [wf(scene, 7, 'normal'), 0], [wf(scene, 7, 'twice'), 720]]} minute={kf([[wf(scene, 7, 'normal'), 0], [wf(scene, 7, 'twice'), 8640]])} />
          <Label x={CLK.cx} y={745} start={L(7)} size={48} color={C.muted}>normal clock: a whole day</Label>
        </Win>
        <Card x={110} y={440} w={880} h={150} start={wf(scene, 8, 'we stop')} color={RED} />
        <Label x={550} y={478} start={wf(scene, 8, 'we stop')} size={60} weight={900} color={RED}>stop at the next 12:00</Label>
        <Win from={L(8)}>
          <Clock {...CLK} hour={[[0, 330], [wf(scene, 8, 'jumps'), 360]]} tick minute={kf([[0, 714], [wf(scene, 8, 'jumps'), 720]])} />
          <Label x={CLK.cx} y={745} start={L(8)} size={48} color={MIN}>jumpy clock</Label>
        </Win>
      </Win>
    </>
  );
};

// ---------- the straight-line variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={160} w={1000} m={wf(scene, 1, 'exactly')} />
    <Clock {...CLK} hour={[[0, 60]]} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const k = ease(f, L4, 22);
  const sw = wf(scene, 1, 'sweeps');
  const spot = wf(scene, 2, 'spot');
  const minute = kf([[0, 360], [sw, 360], [wf(scene, 1, 'lap', 0, 10), 714], [L3 - 2, 714], [L3, 360], [spot - 20, 360], [spot + 6, 600]]);
  const tiles = Array.from({ length: 12 }, () => L4 + 6);
  const x1 = Array.from({ length: 12 }, (_, i) => wf(scene, 3, 'just one') + i * 5);
  const end = lineEnd(scene, 4);
  return (
    <>
      <Clock cx={560 - 140 * k} cy={470 + 10 * k} scale={1 - 0.3 * k} hour={[[0, 60]]} minute={minute} minFrom={sw - 4}
        under={({ m, f: ff }) => <Trail a0={360} m={m} show={ff >= sw && ff < L3} />}
        over={() => (
          <>
            <ArcA a0={60} a1={240} r={110} start={wf(scene, 2, 'both')} arrow />
            <ArcA a0={60} a1={-120} r={150} start={wf(scene, 2, 'both', 0, 4)} arrow />
            <Spot a={240} start={spot} />
          </>
        )} />
      {/* L1 */}
      <Label x={1400} y={230} start={wf(scene, 0, 'half turn')} end={L3} size={60}>opposite = half turn</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g opacity={ease(f, wf(scene, 0, 'half turn'), 12) * (1 - ease(f, L3 - 8, 8))}>
          <line x1={1060} y1={400} x2={1740} y2={400} stroke={GREY} strokeWidth={10} strokeLinecap="round" />
          <circle cx={1060} cy={400} r={26} fill={HOUR} />
          <circle cx={1740} cy={400} r={26} fill={MIN} />
        </g>
      </svg>
      <Eq x={1400} y={470} center size={110} end={L3} parts={[[T`180^{\circ}`, wf(scene, 0, 'one hundred eighty')]]} />
      {/* L4 */}
      <Tiles lit={tiles} start={L4} badge={{ txt: '×1', at: x1, color: AMB }} />
      <Win from={L4} to={INF}>
        <Chip x={1380} y={600} center start={wf(scene, 4, 'twelve')} color={OK} size={72}>12 times ✓</Chip>
      </Win>
      <Confetti x={1380} y={640} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Icon: React.FC<{ kind: 'frozen' | 'lap'; x: number; y: number; start: number }> = ({ kind, x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, opacity: ease(f, start, 10) }} viewBox="-130 -130 260 260">
      <circle r={110} fill="#fff" stroke="#cfd4e2" strokeWidth={10} />
      {kind === 'frozen' ? (
        <>
          <line x1={0} y1={0} x2={70} y2={0} stroke={HOUR} strokeWidth={20} strokeLinecap="round" />
          <g transform="translate(70 -50)">
            <path d="M-12 0 v-12 a12 12 0 0 1 24 0 v12" fill="none" stroke={HOUR} strokeWidth={7} strokeLinecap="round" />
            <rect x={-20} y={-2} width={40} height={32} rx={7} fill={HOUR} />
          </g>
        </>
      ) : (
        <>
          <path d={arcPath(0, 350, 80)} fill="none" stroke={MIN} strokeWidth={14} strokeLinecap="round" opacity={0.6} />
          <line x1={0} y1={0} x2={0} y2={-84} stroke={MIN} strokeWidth={10} strokeLinecap="round" />
          <circle cx={0} cy={-100} r={15} fill={AMB} />
          <circle cx={0} cy={100} r={15} fill={AMB} />
        </>
      )}
      <circle r={10} fill={INK} />
    </svg>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={230} start={wf(scene, 0, 'split')} end={L2} size={72} weight={900}>Split time into pieces</Label>
      <Label x={960} y={330} start={wf(scene, 0, 'where one')} end={L2} size={64} color={HOUR}>where one hand sits still</Label>
      <Icon kind="frozen" x={960} y={560} start={wf(scene, 0, 'split')} />
      <Win from={L2 - 1} to={L3 + 400}>
        <Label x={960} y={230} start={L2} size={72} weight={900} color={MIN}>Count how often</Label>
        <Label x={960} y={330} start={wf(scene, 1, 'moving hand')} size={64}>the moving hand reaches each target</Label>
        <Icon kind="lap" x={960} y={560} start={L2 + 4} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy clock spotting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-hour': SolHour,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the frozen hour hand on the 3, the minute hand mid-sweep. No answer, no counter.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Stuck on', <span key="u" style={{ color: RED }}>the 3?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 660 }}>
      <Clock cx={330} cy={330} scale={0.82} hour={[[0, 90]]} minute={kf([[0, 0]])} glow={-30} lock={-30}
        under={() => <path d={arcPath(-60, -2, 262)} fill="none" stroke={MIN} strokeWidth={34} strokeLinecap="round" opacity={0.3} />}
        over={() => <RightMark a1={90} a2={0} start={-20} m={56} />} />
    </div>
  </ThumbFrame>
);

export type { Scene };
