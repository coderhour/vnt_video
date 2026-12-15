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

export const SLUG = '2026-12-14-hands-wider-seventy';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const MIN_C = '#0cc281'; // minute hand
const HR_C = '#7b61ff'; // hour hand
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken word/phrase in line i (word timing from words.json). nth = n-th occurrence. */
const wd = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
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

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const TexLabel: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${0.9 + 0.1 * ease(f, start, 10)})`, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A group that fades in at `from` and out at `to` (and can sit dimmed). */
const Win: React.FC<{ from?: number; to?: number; dim?: number; dimFrom?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dim = 1, dimFrom = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - ease(f, dimFrom, 12) * (1 - dim));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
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
const rad = (a: number) => (a * Math.PI) / 180;
const P = (a: number, r: number): [number, number] => [r * Math.sin(rad(a)), -r * Math.cos(rad(a))];
const arcPath = (a0: number, len: number, r: number) => {
  const [x0, y0] = P(a0, r);
  const [x1, y1] = P(a0 + len, r);
  return `M${x0},${y0} A${r},${r} 0 ${len > 180 ? 1 : 0} 1 ${x1},${y1}`;
};
const gapOf = (m: number) => {
  const g = (((5.5 * m) % 360) + 360) % 360;
  return Math.min(g, 360 - g);
};
const pad2 = (n: number) => String(Math.floor(n)).padStart(2, '0');
/** Piecewise-linear value over scene frames: kf = [[frame, value], ...] (frames strictly increasing). */
const kfv = (f: number, kf: [number, number][]) => interpolate(f, kf.map((k) => k[0]), kf.map((k) => k[1]), clamp);

type ClockProps = {
  cx: number; cy: number; r: number; m?: number; cone?: number; arc?: number; arcLong?: boolean;
  pulseMin?: number; pulseHr?: number; wedge?: number; opacity?: number;
};
/** Both hands always come from the same minute value m: minute hand 6m deg, hour hand 0.5m deg, clockwise from 12. */
const Clock: React.FC<ClockProps> = ({ cx, cy, r, m = 0, cone = 0, arc = 0, arcLong = true, pulseMin, pulseHr, wedge = 0, opacity = 1 }) => {
  const f = useCurrentFrame();
  const pu = (s?: number) => (s === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 26))));
  const S = r + 36;
  const mn = 6 * m;
  const hr = 0.5 * m;
  const outside = cone > 0.05 && gapOf(m) > 70.3;
  const g = (((5.5 * m) % 360) + 360) % 360;
  const shortFrom = g <= 180 ? hr : mn;
  const shortLen = Math.min(g, 360 - g);
  const longFrom = g <= 180 ? mn : hr;
  const longLen = 360 - shortLen;
  const pm = pu(pulseMin);
  const ph = pu(pulseHr);
  const [mx, my] = P(mn, r * 0.84);
  const [hx, hy] = P(hr, r * 0.5);
  const [mtx, mty] = P(mn + 180, r * 0.12);
  const [htx, hty] = P(hr + 180, r * 0.08);
  return (
    <svg width={2 * S} height={2 * S} viewBox={`${-S} ${-S} ${2 * S} ${2 * S}`} style={{ position: 'absolute', left: cx - S, top: cy - S, opacity, overflow: 'visible' }}>
      <circle r={r} fill="#fff" stroke="#cfd4e2" strokeWidth={8} />
      {Array.from({ length: 60 }, (_, k) => {
        const major = k % 5 === 0;
        const [x0, y0] = P(6 * k, r - 4);
        const [x1, y1] = P(6 * k, r - (major ? 0.1 * r : 0.05 * r));
        return <line key={k} x1={x0} y1={y0} x2={x1} y2={y1} stroke={major ? '#6b7385' : '#aab1c2'} strokeWidth={major ? 6 : 3} strokeLinecap="round" />;
      })}
      {Array.from({ length: 12 }, (_, k) => {
        const n = k === 0 ? 12 : k;
        const [x, y] = P(30 * n, r - 58);
        return <text key={k} x={x} y={y} fontSize={48} fontWeight={800} fill={C.ink} textAnchor="middle" dominantBaseline="central" stroke="#fff" strokeWidth={9} paintOrder="stroke" style={{ fontFamily: 'inherit' }}>{n}</text>;
      })}
      {cone > 0 && (
        <path d={`M0,0 L${P(hr - 70, r * 0.92).join(',')} A${r * 0.92},${r * 0.92} 0 0 1 ${P(hr + 70, r * 0.92).join(',')} Z`} fill={RED} fillOpacity={0.15 * cone} stroke={RED} strokeOpacity={cone} strokeWidth={5} strokeDasharray="16 11" strokeLinejoin="round" />
      )}
      {arc > 0 && (
        <>
          {arcLong && <path d={arcPath(longFrom, longLen, r * 0.36)} fill="none" stroke="#9aa2b3" strokeWidth={9} strokeDasharray="14 12" opacity={arc} />}
          <path d={arcPath(shortFrom, shortLen, r * 0.36)} fill="none" stroke={MIN_C} strokeWidth={14} strokeLinecap="round" opacity={arc} />
        </>
      )}
      {wedge > 0 && <path d={`M0,0 L${P(0, r * 0.84).join(',')} A${r * 0.84},${r * 0.84} 0 0 1 ${P(6, r * 0.84).join(',')} Z`} fill={MIN_C} fillOpacity={0.55 * wedge} stroke={MIN_C} strokeWidth={3} />}
      <g style={{ filter: ph > 0.02 ? `drop-shadow(0 0 ${14 * ph}px ${HR_C})` : undefined }}>
        <line x1={htx} y1={hty} x2={hx} y2={hy} stroke={HR_C} strokeWidth={15 + 5 * ph} strokeLinecap="round" />
      </g>
      <g style={{ filter: outside ? `drop-shadow(0 0 14px ${MIN_C})` : pm > 0.02 ? `drop-shadow(0 0 ${14 * pm}px ${MIN_C})` : undefined }}>
        <line x1={mtx} y1={mty} x2={mx} y2={my} stroke={MIN_C} strokeWidth={8 + 4 * pm} strokeLinecap="round" />
      </g>
      <circle r={12} fill={C.ink} />
    </svg>
  );
};

const Readout: React.FC<{ cx: number; y: number; m: number; start?: number; end?: number }> = ({ cx, y, m, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 120, top: y, width: 240, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.ink, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      12:{pad2(m)}
    </div>
  );
};

/** The abstract "smaller angle" inset: two rays from a dot, short way solid green, long way dashed grey. */
const GapInset: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 12);
  const R1 = 120, R2 = 168;
  return (
    <svg width={340} height={340} viewBox="-170 -170 340 340" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <path d={arcPath(120, 240, R2)} fill="none" stroke="#9aa2b3" strokeWidth={9} strokeDasharray="14 12" />
      <path d={arcPath(0, 120, R1)} fill="none" stroke={MIN_C} strokeWidth={14} strokeLinecap="round" />
      <line x1={0} y1={0} x2={P(0, 150)[0]} y2={P(0, 150)[1]} stroke={HR_C} strokeWidth={14} strokeLinecap="round" />
      <line x1={0} y1={0} x2={P(120, 150)[0]} y2={P(120, 150)[1]} stroke={MIN_C} strokeWidth={8} strokeLinecap="round" />
      <circle r={12} fill={C.ink} />
    </svg>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Between 12:00 and 1:00')}, for how many {mk(m2, 'minutes in all')} is the {mk(m3, 'smaller angle between the hands of a clock more than 70°')}?
    </div>
  );
};
const CHOICES = ['20', '30', '36', '40', '48'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? HR_C : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size * 0.85, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the time strip (12:00 -> 1:00) ----------
const SX0 = 920, SX1 = 1720, SY = 790;
const sx = (m: number) => SX0 + (m / 60) * (SX1 - SX0);
const Flag: React.FC<{ m: number; tex: string; start: number; pulse?: number }> = ({ m, tex, start, pulse }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26)));
  return (
    <>
      <div style={{ position: 'absolute', left: sx(m) - 4, top: SY - 78, width: 8, height: 78 * Math.min(1, p), background: MIN_C, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: sx(m) - 13, top: SY - 13, width: 26, height: 26, borderRadius: '50%', background: MIN_C, transform: `scale(${1 + 0.5 * pl})` }} />
      <div style={{ position: 'absolute', left: sx(m), top: SY - 160, transform: `translateX(-50%) scale(${(0.7 + 0.3 * Math.min(1, p)) * (1 + 0.12 * pl)})`, opacity: ease(f, start, 8), whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${MIN_C}`, borderRadius: 18, padding: '0 16px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
        <Tex tex={tex} size={56} color={C.ink} />
      </div>
    </>
  );
};
const Strip: React.FC<{ start: number; upTo: number; endLabel?: number; seg?: [number, number, number] }> = ({ start, upTo, endLabel = INF, seg }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10);
  const ticks = Array.from({ length: 7 }, (_, k) => k * 10).filter((t) => t <= upTo + 0.01);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: SX0, top: SY - 6, width: sx(upTo) - SX0, height: 12, borderRadius: 6, background: MET }} />
      {ticks.map((t) => <div key={t} style={{ position: 'absolute', left: sx(t) - 2, top: SY - 18, width: 4, height: 36, borderRadius: 2, background: MET }} />)}
      {seg && f >= seg[2] && <div style={{ position: 'absolute', left: sx(seg[0]), top: SY - 10, width: (sx(seg[1]) - sx(seg[0])) * ease(f, seg[2], 22), height: 20, borderRadius: 10, background: MIN_C, boxShadow: `0 0 16px ${MIN_C}` }} />}
      <div style={{ position: 'absolute', left: SX0 - 24 - 150, top: SY - 30, width: 150, textAlign: 'right', fontSize: 48, fontWeight: 800, color: C.muted }}>12:00</div>
      <div style={{ position: 'absolute', left: SX1 + 22, top: SY - 30, fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, endLabel, 8) }}>1:00</div>
    </div>
  );
};

// ---------- the graph (angle vs minutes, to scale, used after the pause) ----------
const GX = (m: number) => 260 + m * 24;
const GY = (a: number) => 700 - a * 3;
const PEAK = 360 / 11;
const Graph: React.FC<{ start: number; draw?: [number, number]; rise?: number; fall?: number }> = ({ start, rise = INF, fall = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const pa = ease(f, start, 26);
  const pr = ease(f, rise, 28);
  const pf = ease(f, fall, 28);
  const lenR = Math.hypot(GX(PEAK) - GX(0), GY(180) - GY(0));
  const lenF = Math.hypot(GX(60) - GX(PEAK), GY(30) - GY(180));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {pa > 0.001 && <line x1={GX(0)} y1={GY(0)} x2={GX(0) + (GX(60) - GX(0)) * pa} y2={GY(0)} stroke={MET} strokeWidth={6} strokeLinecap="round" />}
        {pa > 0.001 && <line x1={GX(0)} y1={GY(0)} x2={GX(0)} y2={GY(0) - (GY(0) - GY(180)) * pa} stroke={MET} strokeWidth={6} strokeLinecap="round" />}
        {[10, 20, 30, 40, 50, 60].map((t) => <line key={t} x1={GX(t)} y1={GY(0)} x2={GX(t)} y2={GY(0) + 14} stroke={MET} strokeWidth={5} opacity={pa} />)}
        {[30, 60, 90, 120, 150, 180].map((t) => <line key={t} x1={GX(0) - 14} y1={GY(t)} x2={GX(0)} y2={GY(t)} stroke={MET} strokeWidth={5} opacity={pa} />)}
        {pr > 0.001 && <line x1={GX(0)} y1={GY(0)} x2={GX(PEAK)} y2={GY(180)} stroke={MIN_C} strokeWidth={10} strokeLinecap="round" strokeDasharray={lenR} strokeDashoffset={lenR * (1 - pr)} />}
        {pf > 0.001 && <line x1={GX(PEAK)} y1={GY(180)} x2={GX(60)} y2={GY(30)} stroke={MIN_C} strokeWidth={10} strokeLinecap="round" strokeDasharray={lenF} strokeDashoffset={lenF * (1 - pf)} />}
      </svg>
      <div style={{ position: 'absolute', inset: 0, opacity: pa }}>
        {[0, 10, 20, 30, 40, 50, 60].map((t) => <div key={t} style={{ position: 'absolute', left: GX(t) - 60, top: GY(0) + 14, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{t}</div>)}
        {[30, 60, 90, 120, 150, 180].map((t) => <div key={t} style={{ position: 'absolute', left: GX(0) - 24 - 130, top: GY(t) - 30, width: 130, textAlign: 'right', fontSize: 48, fontWeight: 800, color: C.muted }}>{t}</div>)}
        <div style={{ position: 'absolute', left: GX(30), top: GY(0) + 76, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: C.ink }}>minutes after 12:00</div>
        <div style={{ position: 'absolute', left: 62, top: 430, transform: 'translate(-50%, -50%) rotate(-90deg)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: C.ink }}>smaller angle (°)</div>
      </div>
    </>
  );
};
/** Dashed level line + optional green fill above it (angle `lvl`, crossings t1 / t2). */
const Level: React.FC<{ lvl: number; start: number; fillAt?: number; label: string }> = ({ lvl, start, fillAt = INF, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const t1 = lvl / 5.5, t2 = (360 - lvl) / 5.5;
  const p = ease(f, start, 18);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {f >= fillAt && <polygon points={`${GX(t1)},${GY(lvl)} ${GX(PEAK)},${GY(180)} ${GX(t2)},${GY(lvl)}`} fill={MIN_C} fillOpacity={0.28 * ease(f, fillAt, 22)} />}
        <line x1={GX(0)} y1={GY(lvl)} x2={GX(0) + (GX(60) - GX(0)) * p} y2={GY(lvl)} stroke={RED} strokeWidth={6} strokeDasharray="18 12" />
      </svg>
      <div style={{ position: 'absolute', left: GX(60) + 20, top: GY(lvl) - 30, fontSize: 52, fontWeight: 900, color: RED, opacity: p, whiteSpace: 'nowrap' }}>{label}</div>
    </>
  );
};
/** Vertical bracket from angle a0 up to a1 at pixel column x, with a label on the `side`. */
const Bracket: React.FC<{ x: number; a0: number; a1: number; start: number; label: string; labelX: number; side: 'l' | 'r'; end?: number }> = ({ x, a0, a1, start, label, labelX, side, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 18);
  const yb = GY(a0), yt = GY(a1);
  const k = side === 'l' ? 1 : -1;
  const ya = yb - (yb - yt) * p;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
        <path d={`M${x + 18 * k},${yb} L${x},${yb} L${x},${ya} L${x + 18 * k},${ya}`} fill="none" stroke={HR_C} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <Label x={labelX} y={(yb + yt) / 2 - 32} start={start + 8} end={end} size={56} weight={900} color={HR_C}>{label}</Label>
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Clock cx={520} cy={500} r={280} />
      <Label x={520} y={140} start={0} size={56} weight={900} color={HR_C}>Ewan&apos;s lunch clock</Label>
      <div style={{ position: 'absolute', left: 1080, top: 330, opacity: ease(f, wd(scene, 0, 'times'), 10), transform: `translateY(${(1 - ease(f, wd(scene, 0, 'times'), 12)) * 16}px)`, background: C.card, borderRadius: 28, padding: '10px 36px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
        12:00 → 1:00
      </div>
      <Chip x={1080} y={500} start={wd(scene, 0, 'wide')} color={HR_C} soft size={64}>angle &gt; 70° ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 3, 'twenty'), wd(scene, 3, 'thirty'), wd(scene, 3, 'thirty-six'), wd(scene, 3, 'forty'), wd(scene, 3, 'forty-eight')];
  return (
    <>
      <Clock cx={520 - 190 * k} cy={500 - 60 * k} r={280 - 60 * k} />
      <QCard x={640} y={170} w={1220} sz={54} m1={wd(scene, 1, 'twelve')} m2={wd(scene, 2, 'minutes')} m3={wd(scene, 2, 'smaller')} />
      <ChoiceRow x={640} y={500} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  return (
    <>
      <Clock cx={330} cy={440} r={220} />
      <Label x={640} y={160} center={false} start={0} size={64} weight={900} color={HR_C}>What we know</Label>
      <GapInset x={640} y={250} start={wd(scene, 0, 'smaller')} />
      <Label x={1000} y={300} center={false} w={860} start={wd(scene, 0, 'smaller')} size={52} weight={800}>smaller angle = the gap between the hands, the short way around</Label>
      <Label x={640} y={640} center={false} start={wd(scene, 1, 'add')} size={52} weight={800}>add up every minute when the gap &gt; 70°</Label>
      <Win from={wd(scene, 1, 'add') + 6}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={640} y1={760} x2={1500} y2={760} stroke={MET} strokeWidth={6} strokeLinecap="round" />
        </svg>
        <TimelineGlyph start={wd(scene, 1, 'minute')} />
      </Win>
    </>
  );
};
/** Three green stretches on a line with "+" between them (no times). */
const TimelineGlyph: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const segs: [number, number][] = [[650, 840], [960, 1110], [1230, 1480]];
  return (
    <>
      {segs.map(([a, b], i) => (
        <div key={i} style={{ position: 'absolute', left: a, top: 749, width: (b - a) * ease(f, start + i * 8, 14), height: 22, borderRadius: 11, background: MIN_C }} />
      ))}
      {[900, 1170].map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x - 30, top: 712, width: 60, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.ink, opacity: ease(f, start + 12 + i * 8, 8) }}>+</div>
      ))}
    </>
  );
};

// ---------- pause 1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={260} cy={460} r={190} />
    <QCard x={500} y={170} w={940} sz={48} />
    <ChoiceRow x={500} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const CL = { cx: 390, cy: 430, r: 270 };
const RX = 780;

const Speeds: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const f = useCurrentFrame();
  const pulse = w(3, 'both');
  return (
    <>
      <Clock {...CL} wedge={ease(f, w(0, 'six'), 14) * (1 - ease(f, w(1, 'hour') - 6, 10))} pulseMin={pulse} pulseHr={pulse} />
      <HourPulse start={w(1, 'thirty')} />
      <EqSplit x={RX} y={170} color={MIN_C} parts={[[T`\text{minute hand: }`, w(0, 'minute')], [T`6^\circ`, w(0, 'six')], [T`\text{ per minute}`, w(0, 'every')]]} />
      <EqSplit x={RX} y={255} color={HR_C} parts={[[T`\text{hour hand: }`, w(1, 'hour')], [T`30^\circ`, w(1, 'thirty')], [T`\text{ per hour}`, w(1, 'an')]]} />
      <EqSplit x={RX} y={345} color={HR_C} parts={[[T`=\dfrac{1}{2}^\circ`, w(1, 'half')], [T`\text{ per minute}`, w(1, 'minute')]]} />
      <EqSplit x={RX} y={490} parts={[[T`6`, w(2, 'six')], [T`-`, w(2, 'minus')], [T`\dfrac{1}{2}`, w(2, 'half')], [T`= 5\dfrac{1}{2}`, w(2, 'five')]]} />
      <Chip x={1290} y={495} start={w(2, 'five')} color={MIN_C} soft size={50}>
        pulls ahead <Tex tex={T`5\dfrac{1}{2}^\circ`} size={50} color={MIN_C} />
      </Chip>
      <EqSplit x={RX} y={665} parts={[[T`\text{after }t\text{ min: gap}`, w(3, 'after')], [T`= 5\dfrac{1}{2}t^\circ`, w(3, 'five')]]} />
    </>
  );
};
/** A soft violet pulse ring on the hour hand tip region (clock is static at 12:00 here). */
const HourPulse: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / 30)));
  if (p < 0.02) return null;
  return <div style={{ position: 'absolute', left: CL.cx - 14, top: CL.cy - CL.r * 0.5 - 14, width: 28, height: 28, borderRadius: '50%', background: HR_C, opacity: 0.5 * p, transform: `scale(${1 + 2.2 * p})` }} />;
};

const First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const x1 = 140 / 11;
  const m = kfv(f, [[0, 0], [at(scene, 0, 0.95), 12], [w(2, "that's") - 1, 12], [w(2, 'minutes'), x1]]);
  const cone = ease(f, 6, 18);
  const flagAt = w(2, 'eleven', 1);
  return (
    <>
      <Clock {...CL} m={m} cone={cone} />
      <Readout cx={CL.cx} y={CL.cy + CL.r + 28} m={m} />
      <TexLabel x={715} y={335} start={w(2, 'minutes')} tex={T`70^\circ`} size={56} color={RED} />
      <Eq x={RX} y={165} start={w(0, 'equals', 0, 4)} tex={T`5\dfrac{1}{2}t = 70`} />
      <Eq x={RX} y={320} start={w(1, 'eleven')} tex={T`11t = 140`} />
      <Chip x={1330} y={320} start={w(1, 'double')} color={HR_C} soft size={50}>×2 both sides</Chip>
      <Eq x={RX} y={440} start={w(2, 'one')} tex={T`t = \dfrac{140}{11}`} />
      <Eq x={1180} y={450} start={flagAt - 4} tex={T`t = 12\dfrac{8}{11}\text{ min}`} color={MIN_C} />
      <Strip start={w(2, "that's")} upTo={kfv(f, [[w(2, "that's"), 20], [INF, 20]])} />
      <Flag m={x1} tex={T`12\dfrac{8}{11}`} start={flagAt} />
    </>
  );
};

const Second: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const x1 = 140 / 11, x2 = 580 / 11;
  const m = kfv(f, [
    [0, x1], [w(0, 'eighty'), PEAK], [at(scene, 1, 0), PEAK], [at(scene, 1, 0.95), 38], [w(6, 'fifty-two'), 38], [w(6, 'minutes'), x2],
  ]);
  const arc = ease(f, at(scene, 1, 0), 14) * (1 - ease(f, w(6, 'fifty-two') - 6, 10));
  const upTo = kfv(f, [[0, 20], [w(6, 'fifty-two'), 20], [w(6, 'minutes'), 56], [w(7, 'one'), 56], [w(7, "o'clock"), 60]]);
  const readoutEnd = at(scene, 1, 0);
  return (
    <>
      <Clock {...CL} m={m} cone={1} arc={arc} />
      <Readout cx={CL.cx} y={CL.cy + CL.r + 28} m={m} end={readoutEnd} />
      {/* 180 across the dial */}
      <Win from={w(0, 'degrees') - 12} to={at(scene, 1, 0.2)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={CL.cx - 295 * Math.sin(rad(PEAK * 6))} y1={CL.cy + 295 * Math.cos(rad(PEAK * 6))} x2={CL.cx + 295 * Math.sin(rad(PEAK * 6))} y2={CL.cy - 295 * Math.cos(rad(PEAK * 6))} stroke={RED} strokeWidth={5} strokeDasharray="14 10" transform="rotate(0)" />
        </svg>
        <Chip x={590} y={140} start={w(0, 'degrees') - 12} color={RED} soft size={52}>180°</Chip>
      </Win>
      <Eq x={RX} y={165} start={w(2, 'three')} tex={T`\text{smaller angle} = 360 - \text{gap}`} />
      <EqSplit x={RX} y={255} parts={[[T`360 - 70`, w(3, 'seventy')], [T`= 290`, w(4, 'two')]]} />
      <Eq x={RX} y={345} start={w(5, 'five')} tex={T`5\dfrac{1}{2}t = 290`} />
      <Eq x={RX} y={485} start={w(5, 'eleven')} tex={T`11t = 580`} />
      <Eq x={1180} y={480} start={w(6, 'fifty-two')} tex={T`t = 52\dfrac{8}{11}\text{ min}`} color={MIN_C} />
      <TexLabel x={140} y={185} start={w(6, 'minutes')} tex={T`70^\circ`} size={56} color={RED} />
      <Strip start={0} upTo={upTo} endLabel={w(7, "o'clock")} />
      <Flag m={x1} tex={T`12\dfrac{8}{11}`} start={0} pulse={w(7, 'both')} />
      <Flag m={x2} tex={T`52\dfrac{8}{11}`} start={w(6, 'eleven')} pulse={w(7, 'both')} />
      <Win from={w(7, 'before')}>
        <TexLabel x={1560} y={330} start={w(7, 'before')} tex={T`52\dfrac{8}{11} < 60\;\checkmark`} size={56} color={OK} />
      </Win>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const x1 = 140 / 11, x2 = 580 / 11;
  const end = lineEnd(scene, 1);
  const cancelAt = w(0, 'elevens');
  return (
    <>
      <Clock {...CL} m={x2} cone={1} />
      <Strip start={0} upTo={60} endLabel={0} seg={[x1, x2, w(0, 'subtract')]} />
      <Flag m={x1} tex={T`12\dfrac{8}{11}`} start={0} />
      <Flag m={x2} tex={T`52\dfrac{8}{11}`} start={0} />
      <Eq x={RX} y={170} start={w(0, 'subtract')} end={cancelAt} tex={T`52\dfrac{8}{11} - 12\dfrac{8}{11}`} />
      <Eq x={RX} y={170} start={cancelAt} tex={T`52\cancel{\dfrac{8}{11}} - 12\cancel{\dfrac{8}{11}}`} />
      <Eq x={RX} y={290} start={w(1, 'forty')} tex={T`= 40\text{ minutes}`} size={104} color={OK} />
      <ChoiceRow x={RX} y={500} size={54} greenAt={w(1, 'forty')} />
      <Confetti x={1780} y={330} start={end} seed={5} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- solution 2: graph ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const L6 = at(scene, 6, 0);
  return (
    <>
      <Win from={0} dim={0.18} dimFrom={L6 - 4}>
        <Graph start={w(0, 'graph')} rise={w(1, 'climbs')} fall={w(2, 'slides')} />
        <TexLabel x={1450} y={190} start={w(1, 'five')} end={at(scene, 2, 0)} tex={T`\text{slope }5\dfrac{1}{2}^\circ\text{ per minute}`} size={56} color={MIN_C} />
        <Dot x={GX(60)} y={GY(30)} start={w(2, 'thirty')} />
        <Label x={GX(60) - 60} y={GY(30) + 22} start={w(2, 'thirty')} size={52} weight={900} color={C.ink}>30° at 1:00</Label>
        <Level lvl={70} start={w(3, 'line')} fillAt={w(3, 'above')} label="70°" />
        <Bracket x={520} a0={70} a1={180} start={w(4, 'going')} label="110°" labelX={430} side="l" />
        <Bracket x={1580} a0={70} a1={180} start={w(5, 'drops')} label="110°" labelX={1700} side="r" />
      </Win>
      <Win from={0} to={L6 - 2}>
        <EqSplit x={GX(32.7)} y={GY(46)} center parts={[[T`110 + 110`, w(5, 'one')], [T`= 220`, w(5, 'two')]]} size={60} />
      </Win>
      <Eq x={960} y={170} center start={L6 + 2} tex={T`220 \div 5\dfrac{1}{2}`} size={72} />
      <Eq x={960} y={360} center start={w(6, 'double')} tex={T`= 440 \div 11`} size={72} />
      <Eq x={960} y={490} center start={at(scene, 7, 0) + 6} tex={T`= 40`} size={120} color={OK} />
      <Win from={w(8, 'when')}>
        <div style={{ position: 'absolute', left: 140, top: 650, width: 1640, boxSizing: 'border-box', background: '#fff', border: `5px solid ${HR_C}`, borderRadius: 30, padding: '14px 36px', textAlign: 'center', fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <span style={{ color: HR_C, fontWeight: 900 }}>When to use it:</span> an angle must stay above or below a level → graph it
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const MX = (m: number) => 170 + m * 12.667;
const MY = (a: number) => 740 - a * 2.444;
const Mini: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wd(s, i, p, n, o);
  const t1 = 140 / 11, t2 = 580 / 11;
  const up = w(0, 'a'); // choice A named
  const pr = ease(f, up, 14);
  const dn = ease(f, w(1, 'coming'), 14);
  const full = (a: number) => a;
  void full;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={MX(0)} y1={MY(0)} x2={MX(60)} y2={MY(0)} stroke={MET} strokeWidth={6} strokeLinecap="round" />
        <line x1={MX(0)} y1={MY(0)} x2={MX(0)} y2={MY(180)} stroke={MET} strokeWidth={6} strokeLinecap="round" />
        <polyline points={`${MX(0)},${MY(0)} ${MX(PEAK)},${MY(180)} ${MX(60)},${MY(30)}`} fill="none" stroke={MIN_C} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
        <line x1={MX(0)} y1={MY(70)} x2={MX(60)} y2={MY(70)} stroke={RED} strokeWidth={5} strokeDasharray="16 11" />
        {pr > 0 && <line x1={MX(t1)} y1={MY(70)} x2={MX(t1) + (MX(PEAK) - MX(t1)) * pr} y2={MY(70) + (MY(180) - MY(70)) * pr} stroke={f >= w(1, 'coming') ? OK : RED} strokeWidth={16} strokeLinecap="round" />}
        {dn > 0 && <line x1={MX(PEAK)} y1={MY(180)} x2={MX(PEAK) + (MX(t2) - MX(PEAK)) * dn} y2={MY(180) + (MY(70) - MY(180)) * dn} stroke={OK} strokeWidth={16} strokeLinecap="round" />}
      </svg>
      {[0, 30, 60].map((t) => <Label key={t} x={MX(t)} y={MY(0) + 8} start={0} size={48} weight={800} color={C.muted}>{String(t)}</Label>)}
      <Label x={105} y={MY(180) - 30} center start={0} size={48} weight={800} color={C.muted}>180</Label>
      <Label x={105} y={MY(70) - 30} center start={0} size={48} weight={800} color={RED}>70</Label>
    </>
  );
};

const TrapCard: React.FC<{ x: number; w: number; start: number; full: [number, number]; children: React.ReactNode }> = ({ x, w, start, full, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f >= full[0] && f < full[1];
  const dim = on ? 1 : 0.35;
  return (
    <div style={{ position: 'absolute', left: x, top: 140, width: w, height: 96, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: RED, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * dim, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const L = (i: number) => at(scene, i, 0);
  const cE = w(5, 'e');
  return (
    <>
      <Mini s={scene} />
      <TrapCard x={60} w={560} start={L(0)} full={[L(0), L(2)]}>A 20: only the climb</TrapCard>
      <TrapCard x={660} w={600} start={L(2)} full={[L(2), L(5)]}>B 30, C 36: too short</TrapCard>
      <TrapCard x={1300} w={560} start={L(5)} full={[L(5), INF]}>E 48: too long</TrapCard>
      {/* line 2: the climb over 5.5 = 20, plus the way down */}
      <Win from={L(1)} to={L(2)}>
        <EqSplit x={1010} y={330} size={64} parts={[[T`110 \div 5\dfrac{1}{2}`, w(1, 'one')], [T`= 20`, w(1, 'twenty')]]} />
        <Label x={1010} y={520} center={false} start={w(1, 'but')} size={56} weight={900} color={OK}>+ the way down</Label>
      </Win>
      {/* lines 4-5: 12:13 and 12:52 */}
      <Win from={L(3)} to={L(5)}>
        <Win from={L(3)} to={L(4)}>
          <Clock cx={1450} cy={495} r={200} m={13} cone={1} />
          <Chip x={1450} y={218} center start={w(3, 'thirteen')} color={HR_C} soft size={52}>12:13</Chip>
          <TexLabel x={1450} y={690} start={w(3, 'seventy-one')} tex={T`71\dfrac{1}{2}^\circ`} size={56} />
        </Win>
        <Win from={L(4)} to={L(5)}>
          <Clock cx={1450} cy={495} r={200} m={52} cone={1} />
          <Chip x={1450} y={218} center start={w(4, 'fifty-two')} color={HR_C} soft size={52}>12:52</Chip>
          <TexLabel x={1450} y={700} start={w(4, 'seventy-four')} tex={T`74^\circ`} size={64} />
        </Win>
      </Win>
      {/* dots + 39 min on the tent */}
      <Win from={w(3, 'seventy-one')} to={L(5)}>
        <Dot x={MX(13)} y={MY(71.5)} start={w(3, 'seventy-one')} />
      </Win>
      <Win from={w(4, 'seventy-four')} to={L(5)}>
        <Dot x={MX(13)} y={MY(71.5)} start={0} />
        <Dot x={MX(52)} y={MY(74)} start={w(4, 'seventy-four')} />
        <Brace x0={MX(13)} x1={MX(52)} y={MY(40)} start={w(4, 'thirty-nine')} />
        <Label x={(MX(13) + MX(52)) / 2} y={MY(40) + 14} start={w(4, 'thirty-nine')} size={52} weight={900} color={HR_C}>39 min</Label>
      </Win>
      {/* line 7: 12:12 and 12:53 */}
      <Win from={L(6)} to={L(7)}>
        <Clock cx={1230} cy={498} r={200} m={12} cone={1} />
        <Chip x={1230} y={224} center start={w(6, 'twelve')} color={HR_C} soft size={52}>12:12</Chip>
        <TexLabel x={1230} y={698} start={w(6, 'sixty-six')} tex={T`66^\circ`} size={56} />
        <Win from={w(6, 'fifty-three')}>
          <Clock cx={1680} cy={498} r={200} m={53} cone={1} />
          <Chip x={1680} y={224} center start={w(6, 'fifty-three')} color={HR_C} soft size={52}>12:53</Chip>
          <TexLabel x={1680} y={698} start={w(6, 'sixty-eight')} tex={T`68\dfrac{1}{2}^\circ`} size={56} />
        </Win>
      </Win>
      {/* lines 8-9: fits inside 41, then shrinks past 180 */}
      <Win from={w(7, 'wide')}>
        <Brace x0={MX(12)} x1={MX(53)} y={MY(55)} start={w(7, 'wide')} />
        <Label x={(MX(12) + MX(53)) / 2} y={MY(55) + 14} start={w(7, 'fits')} size={50} weight={900} color={HR_C}>fits inside <span>41</span> min</Label>
      </Win>
      <Win from={w(7, 'wide')}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[12, 53].map((t) => <line key={t} x1={MX(t)} y1={MY(55)} x2={MX(t)} y2={MY(0) + 6} stroke={HR_C} strokeWidth={4} strokeDasharray="8 8" />)}
        </svg>
        {[12, 53].map((t) => <Label key={t} x={MX(t)} y={MY(0) + 8} start={w(7, 'wide')} size={48} weight={900} color={HR_C}>{String(t)}</Label>)}
      </Win>
      <Win from={w(8, 'climbs')}>
        <Label x={1030} y={420} center={false} start={w(8, 'climbs')} size={54} weight={900} color={RED}>outside 12 to 53, under 70°</Label>
      </Win>
      <div style={{ display: 'none' }}>{cE}</div>
    </>
  );
};
const Dot: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 14, top: y - 14, width: 28, height: 28, borderRadius: '50%', background: HR_C, border: '4px solid #fff', transform: `scale(${pop(f, start)})`, boxShadow: '0 3px 10px rgba(30,40,80,0.25)' }} />;
};
const Brace: React.FC<{ x0: number; x1: number; y: number; start: number }> = ({ x0, x1, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 18);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <path d={`M${x0},${y - 16} L${x0},${y} L${x0 + (x1 - x0) * p},${y} L${x0 + (x1 - x0) * p},${y - 16}`} fill="none" stroke={HR_C} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wd(scene, 0, 'ninety-two');
  return (
    <>
      <Clock cx={330} cy={470} r={220} />
      <Chip x={640} y={170} start={0} color={MIN_C} size={60}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 640, top: 300, width: 1220, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 58, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, wd(scene, 0, 'same'), 10) }}>
        Between 12:00 and 1:00: minutes with smaller angle &gt; <span style={{ opacity: ease(f, q, 10), display: 'inline-block', fontWeight: 900, color: HR_C }}>92°</span>?
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={330} cy={470} r={220} />
    <Chip x={640} y={170} start={0} color={MIN_C} size={60}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 640, top: 300, width: 800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 58, fontWeight: 700, lineHeight: 1.4 }}>
      Between 12:00 and 1:00: minutes with smaller angle &gt; <span style={{ fontWeight: 900, color: HR_C }}>92°</span>?
    </div>
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const end = lineEnd(scene, 4);
  const L2 = at(scene, 2, 0);
  const t1 = 92 / 5.5, t2 = 268 / 5.5;
  return (
    <>
      <Win from={0} dim={0.18} dimFrom={L2 - 4}>
        <Graph start={-30} rise={-30} fall={-30} />
        <Level lvl={92} start={w(0, 'ninety-two')} fillAt={w(0, 'ninety-two') + 14} label="92°" />
        <Bracket x={GX(t1) - 40} a0={92} a1={180} start={w(0, 'ninety-two')} label="88°" labelX={GX(t1) - 130} side="l" />
        <Bracket x={GX(t2) + 50} a0={92} a1={180} start={w(1, 'eighty-eight')} label="88°" labelX={GX(t2) + 140} side="r" />
      </Win>
      <Win from={0} to={L2 - 2}>
        <EqSplit x={GX(PEAK)} y={GY(46)} center parts={[[T`88 + 88`, w(1, 'together', 0, -8)], [T`= 176`, w(1, 'seventy-six')]]} size={60} />
      </Win>
      <Eq x={960} y={170} center start={w(2, 'one')} tex={T`176 \div 5\dfrac{1}{2}`} size={72} />
      <Eq x={960} y={360} center start={w(2, 'double')} tex={T`= 352 \div 11`} size={72} />
      <Eq x={960} y={490} center start={at(scene, 3, 0) + 4} tex={T`\text{wider than }92^\circ\text{ for}`} size={68} />
      <Eq x={960} y={610} center start={at(scene, 4, 0) + 2} tex={T`= 32\text{ minutes}`} size={112} color={OK} />
      <Confetti x={1560} y={440} start={end} seed={9} />
      <Badge x={1600} y={380} value="32" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1, 0), L3 = at(scene, 2, 0);
  const m = kfv(f, [[0, 0], [at(scene, 0, 0.9), 20], [INF, 20]]);
  return (
    <>
      <Win from={0} to={L2}>
        <Clock cx={420} cy={480} r={250} m={m} />
        <Chip x={800} y={235} start={wd(scene, 0, 'minute', 0)} color={MIN_C} soft size={54}>minute hand pulls ahead</Chip>
        <TexLabel x={1220} y={335} start={wd(scene, 0, 'five')} tex={T`5\dfrac{1}{2}^\circ\text{ / minute}`} size={72} color={MIN_C} />
        <Chip x={800} y={545} start={wd(scene, 0, 'ahead')} color={HR_C} soft size={54}>of the hour hand</Chip>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <polyline points="140,720 460,200 780,480" fill="none" stroke={MIN_C} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
          <line x1={140} y1={720} x2={780} y2={720} stroke={MET} strokeWidth={6} />
          <line x1={140} y1={420} x2={780} y2={420} stroke={RED} strokeWidth={5} strokeDasharray="16 11" />
          <path d="M120,420 L100,420 L100,200 L120,200" fill="none" stroke={HR_C} strokeWidth={8} strokeLinecap="round" opacity={ease(f, wd(scene, 1, 'climb'), 14)} />
          <path d="M800,420 L820,420 L820,200 L800,200" fill="none" stroke={HR_C} strokeWidth={8} strokeLinecap="round" opacity={ease(f, wd(scene, 1, 'slide'), 14)} />
        </svg>
        <Label x={1330} y={270} start={wd(scene, 1, 'climb')} size={60} weight={900} color={MIN_C}>count the climb up to 180°</Label>
        <Label x={1330} y={420} start={wd(scene, 1, 'slide')} size={60} weight={900} color={HR_C}>and the slide back down</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Next time lunch starts at noon, peek at the clock and watch the gap open. Enjoy your lunch!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-speeds': Speeds,
  'sol1-first': First,
  'sol1-second': Second,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the clock at 12:20 with a "> 70°" badge on the gap. No cone, graph, times or answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Wide', 'Open', <span key="u" style={{ color: RED }}>Minutes?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Clock cx={330} cy={300} r={265} m={20} arc={1} arcLong={false} />
      <div style={{ position: 'absolute', left: 330 + 0.45 * 265 * Math.sin(rad(70)), top: 300 - 0.45 * 265 * Math.cos(rad(70)), transform: 'translate(-50%, -50%) rotate(-4deg)', background: HR_C, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>&gt; 70°</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
