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

export const SLUG = '2026-11-29-coin-racetrack-lap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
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
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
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


// ---------- geometry (px; off-scale on purpose, see brief.md) ----------
const PI = Math.PI;
type G = { cx: number; cy: number; half: number; R: number; rc: number };
const G1: G = { cx: 960, cy: 470, half: 160, R: 120, rc: 56 };
const G2: G = { cx: 960, cy: 450, half: 180, R: 140, rc: 90 };
type View = { x: number; y: number; k: number };
const FULL: View = { x: 960, y: 470, k: 1 };
const SIDE: View = { x: 1400, y: 400, k: 0.7 };
const SIDE_A: View = { x: 1400, y: 370, k: 0.7 };
const SMALL: View = { x: 1130, y: 440, k: 0.5 };
const lerpV = (a: View, b: View, t: number): View => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, k: a.k + (b.k - a.k) * t });
const mp = (g: G, v: View) => (px: number, py: number): [number, number] => [v.x + (px - g.cx) * v.k, v.y + (py - g.cy) * v.k];

const stad = (g: G, off: number) => {
  const rr = g.R + off;
  return `M ${g.cx - g.half} ${g.cy - rr} H ${g.cx + g.half} A ${rr} ${rr} 0 0 1 ${g.cx + g.half} ${g.cy + rr} H ${g.cx - g.half} A ${rr} ${rr} 0 0 1 ${g.cx - g.half} ${g.cy - rr} Z`;
};
const stadFrom = (g: G, off: number) => {
  const rr = g.R + off;
  return `M ${g.cx} ${g.cy - rr} H ${g.cx + g.half} A ${rr} ${rr} 0 0 1 ${g.cx + g.half} ${g.cy + rr} H ${g.cx - g.half} A ${rr} ${rr} 0 0 1 ${g.cx - g.half} ${g.cy - rr} H ${g.cx}`;
};
const plen = (g: G, off: number) => 4 * g.half + 2 * PI * (g.R + off);
/** Coin center after rolling s px along the center path (start: top middle, going right/clockwise); h = heading in radians. */
const pathPos = (g: G, s: number) => {
  const rr = g.R + g.rc;
  const L = plen(g, g.rc);
  let u = ((s % L) + L) % L;
  const { cx, cy, half } = g;
  if (u < half) return { x: cx + u, y: cy - rr, h: 0 };
  u -= half;
  if (u < PI * rr) { const p = u / rr; return { x: cx + half + rr * Math.sin(p), y: cy - rr * Math.cos(p), h: p }; }
  u -= PI * rr;
  if (u < 2 * half) return { x: cx + half - u, y: cy + rr, h: PI };
  u -= 2 * half;
  if (u < PI * rr) { const p = u / rr; return { x: cx - half - rr * Math.sin(p), y: cy + rr * Math.cos(p), h: PI + p }; }
  u -= PI * rr;
  return { x: cx - half + u, y: cy - rr, h: 2 * PI };
};

const EDGE = '#333333';
const TRACK = '#f1f3f5';

/** The track figure; children are drawn in the track's own coordinates (g-space). */
const Fig: React.FC<{ g: G; v: View; start?: number; end?: number; glow?: number; children?: React.ReactNode }> = ({ g, v, start = 0, end = INF, glow = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <g transform={`translate(${v.x - g.cx * v.k} ${v.y - g.cy * v.k}) scale(${v.k})`}>
        <path d={stad(g, 0)} fill={TRACK} stroke={EDGE} strokeWidth={6} strokeLinejoin="round" />
        {glow > 0 && <path d={stad(g, 0)} fill="none" stroke={VIO} strokeWidth={16} opacity={glow} />}
        {children}
      </g>
    </svg>
  );
};

/** The coin at path distance s, marker rotated by s / coin radius. */
const CoinSvg: React.FC<{ g: G; s: number; opacity?: number; arrow?: boolean; marker?: boolean }> = ({ g, s, opacity = 1, arrow = false, marker = true }) => {
  if (opacity <= 0) return null;
  const p = pathPos(g, s);
  const a = PI / 2 + s / g.rc;
  const r = g.rc;
  const dx = p.x + 0.66 * r * Math.cos(a), dy = p.y + 0.66 * r * Math.sin(a);
  return (
    <g opacity={opacity}>
      <circle cx={p.x} cy={p.y} r={r} fill={VIO} stroke="#5b43dd" strokeWidth={r * 0.07} />
      {marker && <line x1={p.x} y1={p.y} x2={dx} y2={dy} stroke="#fff" strokeWidth={r * 0.1} strokeLinecap="round" />}
      {marker && <circle cx={dx} cy={dy} r={r * 0.2} fill="#fff" />}
      {arrow && (
        <g stroke="#4b5563" fill="#4b5563">
          <line x1={p.x} y1={p.y} x2={p.x + 1.9 * r * Math.cos(p.h)} y2={p.y + 1.9 * r * Math.sin(p.h)} strokeWidth={r * 0.13} strokeLinecap="round" />
          <polygon points={[[2.35, 0], [1.8, -0.3], [1.8, 0.3]].map(([ax, ay]) => `${p.x + r * (ax * Math.cos(p.h) - ay * Math.sin(p.h))},${p.y + r * (ax * Math.sin(p.h) + ay * Math.cos(p.h))}`).join(' ')} stroke="none" />
        </g>
      )}
    </g>
  );
};

/** Dashed offset path, drawn on up to fraction p. */
const DPath: React.FC<{ g: G; off: number; p: number; id: string; color?: string; w?: number; opacity?: number }> = ({ g, off, p, id, color = GRN, w = 5, opacity = 1 }) => {
  if (p <= 0) return null;
  const len = plen(g, off);
  return (
    <g opacity={opacity}>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={-2000} y={-2000} width={6000} height={6000}>
          <path d={stadFrom(g, off)} fill="none" stroke="#fff" strokeWidth={40} strokeDasharray={`${p * len} ${len * 2}`} />
        </mask>
      </defs>
      <path d={stadFrom(g, off)} fill="none" stroke={color} strokeWidth={w} strokeDasharray="18 12" mask={`url(#${id})`} />
    </g>
  );
};

/** The two bend half circles (right and left) as dashed arcs at radius R + off. */
const Arcs: React.FC<{ g: G; off: number; start: number; end?: number; color: string; w?: number; dash?: string; solid?: boolean }> = ({ g, off, start, end = INF, color, w = 7, dash = '16 10', solid = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const rr = g.R + off;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const a = g.cx + g.half, b = g.cx - g.half;
  return (
    <g opacity={o} fill="none" stroke={color} strokeWidth={w} strokeDasharray={solid ? undefined : dash}>
      <path d={`M ${a} ${g.cy - rr} A ${rr} ${rr} 0 0 1 ${a} ${g.cy + rr}`} />
      <path d={`M ${b} ${g.cy + rr} A ${rr} ${rr} 0 0 1 ${b} ${g.cy - rr}`} />
    </g>
  );
};

/** The two bend half circles slide together into one full circle centered at `to`, scaled by ts. */
const Halves: React.FC<{ g: G; off: number; start: number; dur?: number; to: [number, number]; ts: number; color: string; w?: number }> = ({ g, off, start, dur = 40, to, ts, color, w = 10 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const rr = g.R + off;
  const sc = 1 + (ts - 1) * p;
  const cr = [g.cx + g.half, g.cy], cl = [g.cx - g.half, g.cy];
  const tr = (c: number[]) => `translate(${c[0] + (to[0] - c[0]) * p} ${c[1] + (to[1] - c[1]) * p}) scale(${sc}) translate(${-c[0]} ${-c[1]})`;
  return (
    <g fill="none" stroke={color} strokeWidth={w} strokeLinecap="round">
      <g transform={tr(cr)}><path d={`M ${cr[0]} ${cr[1] - rr} A ${rr} ${rr} 0 0 1 ${cr[0]} ${cr[1] + rr}`} /></g>
      <g transform={tr(cl)}><path d={`M ${cl[0]} ${cl[1] + rr} A ${rr} ${rr} 0 0 1 ${cl[0]} ${cl[1] - rr}`} /></g>
    </g>
  );
};

/** A line (g-space) that draws on from `start`, optionally fading out at `end`. */
const Seg: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color: string; w?: number; dur?: number; cap?: 'round' | 'butt' }> = ({ x1, y1, x2, y2, start, end = INF, color, w = 8, dur = 14, cap = 'round' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap={cap} opacity={1 - ease(f, end - 7, 7)} />;
};

/** A pulse highlight (g-space path) that glows between start and start + dur. */
const Flash: React.FC<{ d: string; start: number; dur?: number; color?: string; w?: number }> = ({ d, start, dur = 40, color = AMB, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f > start + dur) return null;
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={Math.sin((PI * (f - start)) / dur)} />;
};

const CHOICES = ['6', '7', '8', '9', '10'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
/** The bank prompt, verbatim. m = highlight frames: radius, outside, straights, semicircles, slipping, turns. */
const QCard: React.FC<{ x?: number; y?: number; w?: number; sz?: number; m?: number[] }> = ({ x = 60, y = 140, w = 860, sz = 48, m = [] }) => {
  const f = useCurrentFrame();
  const q = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A coin with a {mk(q(0), 'radius of 1 cm')} rolls {mk(q(4), 'without slipping')} once around the {mk(q(1), 'outside')} of a track shape. The shape has {mk(q(2), <>two straight sides, each <Tex tex={T`4\pi`} size={sz} /> cm long</>)}, joined by {mk(q(3), 'semicircles of radius 3 cm')}. {mk(q(5), 'How many full turns')} does the coin make?
    </div>
  );
};
const QCardVar: React.FC<{ x?: number; y?: number; w?: number; sz?: number }> = ({ x = 60, y = 140, w = 860, sz = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A coin of radius 2 cm rolls without slipping once around the outside of a track. The track has two straight sides, each <Tex tex={T`6\pi`} size={sz} /> cm long, joined by semicircles of radius 4 cm. How many full turns does the coin make?
    </div>
  );
};

/** The rule chip kept at the top-left for the rest of solution 1. */
const RuleChip: React.FC<{ start: number; pulse?: number }> = ({ start, pulse = INF }) => {
  const f = useCurrentFrame();
  const p = f >= pulse && f < pulse + 36 ? Math.sin((PI * (f - pulse)) / 36) : 0;
  return (
    <div style={{ position: 'absolute', left: 60, top: 135, opacity: ease(f, start, 10), transform: `scale(${1 + 0.1 * p})`, transformOrigin: '0 50%', background: '#fff', border: `5px solid ${GRN}`, color: GRN, borderRadius: 999, padding: '4px 28px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      1 turn ↔ center moves 2π
    </div>
  );
};

/** Labels and radius lines shared by the question / asked / pause scenes. */
const FigMarks: React.FC<{ one?: number; three?: number }> = ({ one = INF, three = INF }) => {
  const g = G1;
  return (
    <>
      <Seg x1={g.cx} y1={g.cy - g.R - g.rc} x2={g.cx + g.rc} y2={g.cy - g.R - g.rc} start={one} color={AMB} w={6} cap="butt" />
      <Seg x1={g.cx + g.half} y1={g.cy} x2={g.cx + g.half + g.R} y2={g.cy} start={three} color={C.blue} w={7} />
    </>
  );
};
const FigLabels: React.FC<{ v: View; one?: number; four?: number; three?: number }> = ({ v, one = INF, four = INF, three = INF }) => {
  const g = G1;
  const m = mp(g, v);
  const [ox, oy] = m(g.cx + g.rc, g.cy - g.R - g.rc);
  const [fx, fy] = m(g.cx, g.cy - 55);
  const [tx, ty] = m(g.cx + g.half + g.R / 2, g.cy);
  return (
    <>
      <Label x={ox + 6} y={oy - 30} start={one} center={false} size={52} weight={900} color={VIO}>1</Label>
      <Eq x={fx} y={fy - 34} start={four} center tex={T`4\pi`} size={58} />
      <Label x={tx} y={ty - 70} start={three} size={52} weight={900} color={C.blue}>3</Label>
    </>
  );
};

const Wd = (scene: Scene) => (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const roll = wf(scene, 0, 'lap');
  const s = 100 * ease(f, roll, 45);
  const mo = ease(f, roll, 4) * (1 - ease(f, roll + 50, 10));
  const so = 1 - 0.82 * ease(f, roll, 6) * (1 - ease(f, roll + 55, 12));
  return (
    <>
      <Fig g={G1} v={FULL}>
        <CoinSvg g={G1} s={0} opacity={so} />
        {f >= roll && <CoinSvg g={G1} s={s} opacity={mo} />}
      </Fig>
      <Chip x={1090} y={150} start={wf(scene, 0, 'spins')} color={VIO} size={64}>↻ ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const v = lerpV(FULL, SIDE, ease(f, 0, 26));
  const g = G1;
  const one = w(1, 'one centimeter'), fourpi = w(2, 'four pi'), three = w(2, 'radius three', 1);
  const t1 = w(2, 'straight'), t2 = w(2, 'each'), a1 = w(2, 'half circles'), a2 = w(2, 'of radius');
  const pulses = [w(3, 'six'), w(3, 'seven'), w(3, 'eight'), w(3, 'nine'), w(3, 'ten')];
  const m = [w(1, 'one centimeter'), w(1, 'outside'), w(2, 'two straight'), w(2, 'half circles'), w(3, 'never slips'), w(3, 'how many')];
  return (
    <>
      <Fig g={g} v={v}>
        <CoinSvg g={g} s={0} />
        <FigMarks one={one} three={three} />
        <Flash d={`M ${g.cx - g.half} ${g.cy - g.R} H ${g.cx + g.half}`} start={t1} dur={34} />
        <Flash d={`M ${g.cx + g.half} ${g.cy + g.R} H ${g.cx - g.half}`} start={t2} dur={34} />
        <Flash d={`M ${g.cx + g.half} ${g.cy - g.R} A ${g.R} ${g.R} 0 0 1 ${g.cx + g.half} ${g.cy + g.R}`} start={a1} dur={30} />
        <Flash d={`M ${g.cx - g.half} ${g.cy + g.R} A ${g.R} ${g.R} 0 0 1 ${g.cx - g.half} ${g.cy - g.R}`} start={a2 + 10} dur={30} />
      </Fig>
      <FigLabels v={v} one={one} four={fourpi} three={three} />
      <QCard m={m} />
      <ChoiceRow x={60} y={725} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const g = G1;
  const cg = w(0, 'radius', 0), bg = w(0, 'radius', 0, 90);
  const bigger = w(0, 'bigger');
  const goal = w(1, 'we want');
  const lap = ease(f, w(1, 'in one'), 60);
  const glowC = (st: number, en: number) => (f >= st && f < en ? 0.5 + 0.5 * Math.sin((f - st) / 5) : 0);
  const v = SIDE_A;
  const len = plen(g, -30);
  return (
    <>
      <Fig g={g} v={v}>
        <CoinSvg g={g} s={0} />
        <FigMarks one={0} three={0} />
        {glowC(cg, cg + 60) > 0 && <circle cx={g.cx} cy={g.cy - g.R - g.rc} r={g.rc + 14} fill="none" stroke={AMB} strokeWidth={9} opacity={glowC(cg, cg + 60)} />}
        {glowC(bg, bg + 60) > 0 && <line x1={g.cx + g.half} y1={g.cy} x2={g.cx + g.half + g.R} y2={g.cy} stroke={AMB} strokeWidth={16} strokeLinecap="round" opacity={glowC(bg, bg + 60)} />}
        {lap > 0 && lap < 1 && <path d={stadFrom(g, -30)} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={0.3} strokeDasharray={`${lap * len} ${len * 2}`} />}
      </Fig>
      <FigLabels v={v} one={0} four={0} three={0} />
      <QCard />
      <ChoiceRow x={60} y={725} />
      <Chip x={990} y={560} start={cg} color={GRN} soft size={52}>coin: radius 1</Chip>
      <Chip x={990} y={650} start={bigger} color={C.blue} soft size={52}>bends: radius 3</Chip>
      <Chip x={990} y={740} start={goal} color={VIO} size={52}>Goal: full turns in one lap</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G1} v={SMALL}>
      <CoinSvg g={G1} s={0} />
    </Fig>
    <QCard />
    <ChoiceRow x={60} y={725} />
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: flat road ----------
const Flat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const X0 = 400, R = 100, Y = 640;
  const X1 = X0 + 2 * PI * R;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const t0 = L2 + 6, t1 = L2 + 66;
  const x = X0 + (X1 - X0) * ease(f, t0, t1 - t0);
  const cy = Y - R;
  const a = PI / 2 + (x - X0) / R;
  const dot = ease(f, w(0, 'dot'), 10);
  const dx = x + 0.66 * R * Math.cos(a), dy = cy + 0.66 * R * Math.sin(a);
  const mid = (X0 + X1) / 2;
  const seg = ease(f, w(2, 'unrolled'), 24);
  return (
    <>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={300} y1={Y} x2={1620} y2={Y} stroke={EDGE} strokeWidth={10} strokeLinecap="round" />
        {f >= L4 && <circle cx={X0} cy={cy} r={R} fill={VIO} opacity={0.18} />}
        <circle cx={x} cy={cy} r={R} fill={VIO} stroke="#5b43dd" strokeWidth={7} />
        {dot > 0 && (
          <g opacity={dot}>
            <line x1={x} y1={cy} x2={dx} y2={dy} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
            <circle cx={dx} cy={dy} r={20 * dot} fill="#fff" />
          </g>
        )}
        {f >= t0 && <line x1={X0} y1={Y - 22} x2={X0} y2={Y + 22} stroke={GRN} strokeWidth={9} strokeLinecap="round" />}
        {f >= t1 && <line x1={X1} y1={Y - 22} x2={X1} y2={Y + 22} stroke={GRN} strokeWidth={9} strokeLinecap="round" />}
        {seg > 0 && <line x1={X0} y1={Y} x2={X0 + (X1 - X0) * seg} y2={Y} stroke={VIO} strokeWidth={16} strokeLinecap="butt" opacity={0.85} />}
        {f >= L4 && (
          <g stroke={GRN} fill={GRN} strokeWidth={9} strokeLinecap="round">
            <line x1={X0} y1={cy} x2={X0} y2={380} strokeDasharray="6 12" strokeWidth={5} />
            <line x1={X1} y1={cy} x2={X1} y2={380} strokeDasharray="6 12" strokeWidth={5} />
            <line x1={X0} y1={380} x2={X0 + (X1 - X0 - 26) * ease(f, w(3, 'moved'), 22)} y2={380} />
            {ease(f, w(3, 'moved'), 22) > 0.95 && <polygon points={`${X1},380 ${X1 - 34},362 ${X1 - 34},398`} stroke="none" />}
          </g>
        )}
      </svg>
      <Chip x={mid} y={452} center start={w(1, 'one', 0)} color={GRN} soft size={56}>1 turn</Chip>
      <EqSplit x={mid} y={690} center parts={[[T`2\pi \times 1 =`, w(2, 'two pi')], [T`2\pi`, w(2, 'which is', 2)]]} />
      <Eq x={mid} y={285} center start={w(3, 'two pi')} tex={T`2\pi`} size={64} color={GRN} />
      <RuleChip start={w(3, 'one turn')} />
    </>
  );
};

// ---------- solution 1: the path ----------
const SolPath: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const g = G1;
  const Lt = plen(g, g.rc);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const lap = ease(f, 12, 140);
  const s = Lt * lap;
  const hl = (st: number) => (f >= st ? 0.55 + 0.25 * Math.sin((f - st) / 6) : 0);
  const rr = g.R + g.rc;
  const one = w(0, 'one centimeter');
  const cx2 = g.cx + g.half;
  return (
    <>
      <Fig g={g} v={FULL}>
        <DPath g={g} off={g.rc} p={lap} id="dp1" />
        {hl(w(1, 'along')) > 0 && <line x1={g.cx - g.half} y1={g.cy - rr} x2={g.cx + g.half} y2={g.cy - rr} stroke={GRN} strokeWidth={14} strokeLinecap="round" opacity={hl(w(1, 'along')) * ease(f, w(1, 'along'), 12)} />}
        {hl(L3) > 0 && <line x1={g.cx - g.half} y1={g.cy + rr} x2={g.cx + g.half} y2={g.cy + rr} stroke={GRN} strokeWidth={14} strokeLinecap="round" opacity={hl(L3) * ease(f, L3, 12)} />}
        {f >= w(3, 'around') && f < L5 + 40 && <path d={`M ${cx2} ${g.cy - rr} A ${rr} ${rr} 0 0 1 ${cx2} ${g.cy + rr}`} fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" opacity={0.7 * ease(f, w(3, 'around'), 12) * (1 - ease(f, L5 + 30, 10))} />}
        <Seg x1={cx2} y1={g.cy} x2={cx2 + g.R} y2={g.cy} start={w(3, 'three', 0, -10)} color={C.blue} w={12} cap="butt" />
        <Seg x1={cx2 + g.R} y1={g.cy} x2={cx2 + rr} y2={g.cy} start={w(3, 'plus', 0, 4)} color={GRN} w={12} cap="butt" />
        <Seg x1={g.cx + 100} y1={g.cy - rr} x2={g.cx + 100} y2={g.cy - g.R} start={one} color={AMB} w={8} />
        <CoinSvg g={g} s={s} marker={lap >= 1} />
        <Halves g={g} off={g.rc} start={w(4, 'full')} dur={44} to={[1640, 470]} ts={0.5} color={GRN} w={12} />
      </Fig>
      <Label x={g.cx + 128} y={g.cy - rr - 4} start={one + 8} center={false} size={52} weight={900} color={AMB}>1</Label>
      <Eq x={g.cx} y={140} center start={w(1, 'four pi')} tex={T`4\pi`} size={60} color={GRN} end={L3 + 10} />
      <Eq x={g.cx} y={715} center start={w(2, 'four pi')} tex={T`4\pi`} size={60} color={GRN} end={INF} />
      <Eq x={g.cx} y={140} center start={L3 + 10} tex={T`4\pi`} size={60} color={GRN} />
      <EqSplit x={70} y={280} parts={[[T`4\pi`, w(2, 'four pi')], [T`+`, w(2, 'plus')], [T`4\pi`, w(2, 'plus', 0, 14)], [T`= 8\pi`, w(2, 'eight')]]} />
      <Label x={cx2 + 60} y={g.cy - 70} start={w(3, 'three')} size={52} weight={900} color={C.blue}>3</Label>
      <Label x={cx2 + rr + 36} y={g.cy - 30} start={w(3, 'one')} size={52} weight={900} color={GRN}>1</Label>
      <EqSplit x={70} y={400} parts={[[T`3 +`, w(3, 'three')], [T`1`, w(3, 'plus')], [T`= 4`, w(3, 'four')]]} />
      <EqSplit x={70} y={520} parts={[[T`2\pi \times 4 =`, w(4, 'two pi')], [T`8\pi`, w(4, 'eight')]]} />
      <RuleChip start={0} />
    </>
  );
};

// ---------- solution 1: total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const g = G1;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const r = w(2, 'eight');
  const beat = f >= r ? Math.sin(PI * Math.min(1, (f - r) / 20)) : 0;
  return (
    <>
      <Fig g={g} v={{ x: 1400, y: 370, k: 0.7 + 0.06 * beat }}>
        <DPath g={g} off={g.rc} p={1} id="dp2" />
        <CoinSvg g={g} s={0} />
      </Fig>
      <RuleChip start={0} pulse={L2 + 24} />
      <EqSplit x={100} y={250} parts={[[T`8\pi`, w(0, 'eight')], [T`+`, w(0, 'plus')], [T`8\pi`, w(0, 'plus', 0, 14)], [T`= 16\pi`, w(0, 'sixteen')]]} />
      <EqSplit x={100} y={400} parts={[[T`16\pi`, w(1, 'sixteen')], [T`\div`, w(1, 'divided')], [T`2\pi`, w(1, 'divided', 2)], [T`=`, w(1, 'gives')]]} />
      {f >= r && (
        <div style={{ position: 'absolute', left: 100, top: 530, transform: `scale(${pop(f, r)})`, transformOrigin: '0 50%', whiteSpace: 'nowrap' }}>
          <Tex tex={T`= 8`} size={150} color={OK} />
        </div>
      )}
      <ChoiceRow x={60} y={760} greenAt={r} />
      <Confetti x={1000} y={600} start={r} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the bonus turn ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const g = G1;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const rr = g.R + g.rc;
  const s0 = g.half - 70, s1 = g.half + PI * rr + 70;
  const cs = s0 + (s1 - s0) * ease(f, L4 + 8, 150);
  const coinO = ease(f, L4, 10);
  const glow = 0.45 + 0.2 * Math.sin(f / 7);
  const circ = w(1, 'one circle');
  const end6 = lineEnd(scene, 5);
  const cen: [number, number] = [1700, 330];
  return (
    <>
      <Fig g={g} v={FULL} glow={glow}>
        <Halves g={g} off={0} start={circ} dur={44} to={cen} ts={0.75} color={VIO} w={10} />
        <Seg x1={cen[0]} y1={cen[1]} x2={cen[0] + 90} y2={cen[1]} start={w(1, 'radius three', 1)} color={C.blue} w={8} />
        {coinO > 0 && <CoinSvg g={g} s={cs} opacity={coinO} arrow />}
      </Fig>
      <Label x={cen[0] + 22} y={cen[1] - 70} start={w(1, 'radius three', 1)} size={52} weight={900} color={C.blue}>3</Label>
      <EqSplit x={60} y={170} parts={[[T`4\pi`, w(1, 'four pi')], [T`+`, w(1, 'plus')], [T`4\pi`, w(1, 'plus', 0, 14)], [T`= 8\pi`, w(1, 'eight')]]} />
      <EqSplit x={60} y={265} parts={[[T`2\pi \times 3 =`, w(1, 'six', 0, -30)], [T`6\pi`, w(1, 'six')]]} />
      <EqSplit x={60} y={375} parts={[[T`8\pi + 6\pi`, w(2, 'fourteen')], [T`= 14\pi`, w(2, 'pi', 0, 4)]]} />
      <EqSplit x={60} y={470} parts={[[T`14\pi \div 2\pi`, w(2, 'over')], [T`= 7`, w(2, 'seven')]]} />
      <Chip x={g.cx + g.half} y={g.cy - 36} center start={w(4, 'half')} color={VIO} size={52}>½ turn</Chip>
      <Chip x={g.cx - g.half} y={g.cy - 36} center start={w(4, 'two bends')} color={VIO} size={52}>½ turn</Chip>
      <EqSplit x={60} y={590} size={72} parts={[[W('½'), w(4, 'half')], [W('+'), w(4, 'two')], [W('½'), w(4, 'bends')], [W('= 1 bonus turn'), w(4, 'one')]]} />
      <EqSplit x={60} y={700} size={72} lastColor={OK} parts={[[T`7 + 1`, w(5, 'seven')], [T`= 8`, w(5, 'eight')]]} />
      <Chip x={1250} y={745} center start={w(6, 'when')} color={GRN} soft size={50}>Track length is easy → add the bonus turn</Chip>
      <Chime start={end6} />
    </>
  );
};

// ---------- traps ----------
const TW = 660, TH = 330;
const TX = [40, 710, 40, 710];
const TY = [130, 130, 495, 495];
const TLET = ['B', 'D', 'A', 'E'];
const TVAL = ['7', '9', '6', '10'];
const TrapCard: React.FC<{ i: number; start: number; active: boolean }> = ({ i, start, active }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: TX[i], top: TY[i], width: TW, height: i < 2 ? TH + 20 : TH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (active ? 1 : 0.35) }} />
      <div style={{ position: 'absolute', left: TX[i] + 26, top: TY[i] + 14, fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, start, 8) * (active ? 1 : 0.35) }}>{TLET[i]} · {TVAL[i]}</div>
    </>
  );
};
const TRow: React.FC<{ i: number; k: number; parts: Part[]; act: boolean; end?: number }> = ({ i, k, parts, act, end = INF }) => {
  return (
    <div style={{ opacity: act ? 1 : 0.35 }}>
      <EqSplit x={TX[i] + 28} y={TY[i] + 88 + k * 82} parts={parts} size={56} end={end} />
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const g = G1;
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const cur = [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => f >= L[k]).pop() ?? 0;
  const act = (i: number) => Math.floor(cur / 2) === i;
  const V: View = { x: 1640, y: 330, k: 0.5 };
  const m = mp(g, V);
  const sk = (i: number, k: number, x: number, ww: number, st: number) => <Strike x={TX[i] + x} y={TY[i] + 88 + k * 82 + 40} w={ww} start={st} />;
  const [bx, by] = m(g.cx + g.half, g.cy);
  const [lx] = m(g.cx - g.half, g.cy);
  return (
    <>
      <TrapCard i={0} start={0} active={act(0)} />
      <TrapCard i={1} start={L[2] - 4} active={act(1)} />
      <TrapCard i={2} start={L[4] - 4} active={act(2)} />
      <TrapCard i={3} start={L[6] - 4} active={act(3)} />
      {/* B */}
      <TRow i={0} k={0} act={act(0)} parts={[[T`8\pi + 6\pi =`, w(0, 'radius three')], [T`14\pi`, w(0, 'fourteen')]]} />
      <TRow i={0} k={1} act={act(0)} parts={[[T`\to 7`, w(0, 'fourteen', 0, 20)]]} />
      {sk(0, 1, 24, 120, w(1, 'skips'))}
      {/* D */}
      <TRow i={1} k={0} act={act(1)} parts={[[T`3 +`, w(2, 'diameter')], [T`2`, w(2, 'two')], [T`= 5`, w(2, 'five')]]} />
      <TRow i={1} k={1} act={act(1)} parts={[[T`2\pi \times 5 =`, w(3, 'bends')], [T`10\pi`, w(3, 'ten')]]} />
      <TRow i={1} k={2} act={act(1)} parts={[[T`8\pi + 10\pi =`, w(3, 'eight')], [T`18\pi`, w(3, 'eighteen')], [T`\to 9`, w(3, 'nine')]]} />
      {sk(1, 2, 500, 100, w(3, 'but'))}
      {/* A */}
      <TRow i={2} k={0} act={act(2)} parts={[[T`3 - 1`, w(4, 'subtracted', 0, 14)], [T`= 2`, w(4, 'two')]]} />
      <TRow i={2} k={1} act={act(2)} parts={[[T`2\pi \times 2 =`, w(5, 'plus')], [T`4\pi`, w(5, 'four')]]} />
      <TRow i={2} k={2} act={act(2)} parts={[[T`8\pi + 4\pi =`, w(5, 'four')], [T`12\pi`, w(5, 'twelve')], [T`\to 6`, w(5, 'six')]]} />
      {sk(2, 2, 470, 100, w(5, 'inside'))}
      {/* E */}
      <TRow i={3} k={0} act={act(3)} parts={[[T`8`, w(6, 'eight')], [T`+ 1`, w(6, 'bonus')], [T`+ 1`, w(6, 'bend')], [T`= 10`, w(6, 'bend', 0, 12)]]} />
      {sk(3, 0, 24, 330, w(7, 'already'))}
      <Fig g={g} v={V}>
        <CoinSvg g={g} s={0} />
        <Arcs g={g} off={0} start={w(0, 'radius three')} end={L[2]} color={RED} />
        <Arcs g={g} off={g.rc} start={w(1, 'four')} end={L[2]} color={GRN} />
        <Arcs g={g} off={112} start={w(2, 'diameter')} end={L[4]} color={RED} />
        <Arcs g={g} off={g.rc} start={w(3, 'but')} end={L[4]} color={GRN} />
        <Arcs g={g} off={-g.rc} start={w(4, 'bends')} end={L[6]} color={RED} />
        <DPath g={g} off={g.rc} p={f >= w(6, 'eight') ? 1 : 0} id="dp3" opacity={f >= w(6, 'eight') && f < L[7] + 400 ? 1 : 0} />
      </Fig>
      <Chip x={1640} y={430} center start={w(1, 'not')} end={L[2]} color={GRN} size={52}>4, not 3</Chip>
      <Chip x={1730} y={398} center start={w(3, 'one')} end={L[4]} color={GRN} size={52}>1</Chip>
      <Chip x={bx} y={by - 34} center start={w(6, 'bonus')} end={w(7, 'already')} color={RED} size={48}>+1</Chip>
      <Chip x={lx} y={by - 34} center start={w(6, 'per')} end={w(7, 'already')} color={RED} size={48}>+1</Chip>
      {/* A: inside vs outside insets */}
      {cur === 5 && <TrapInset a={w(5, 'inside')} b={w(5, 'ours')} />}
      {/* E notes */}
      <Label x={1400} y={500} center={false} w={480} start={w(7, "center's")} size={52} weight={900} color={OK}>center path = rolling + swing</Label>
      <Label x={1400} y={700} center={false} w={480} start={w(7, 'only')} size={52} weight={900} color={OK}>bonus turn → only with the edge</Label>
    </>
  );
};
const TrapInset: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const f = useCurrentFrame();
  return (
    <>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
        <g opacity={ease(f, a, 10)}>
          <circle cx={1480} cy={640} r={70} fill={TRACK} stroke={EDGE} strokeWidth={6} />
          <circle cx={1480 - 44} cy={640} r={26} fill={VIO} />
          <circle cx={1480 - 44} cy={640 + 16} r={7} fill="#fff" />
        </g>
        <g opacity={ease(f, b, 10)}>
          <circle cx={1720} cy={640} r={70} fill={TRACK} stroke={EDGE} strokeWidth={6} />
          <circle cx={1720 + 96} cy={640} r={26} fill={VIO} />
          <circle cx={1720 + 96 - 16} cy={640} r={7} fill="#fff" />
        </g>
      </svg>
      <Label x={1480} y={735} start={a} size={52} weight={900} color={RED}>inside</Label>
      <Label x={1750} y={735} start={b} size={52} weight={900} color={OK}>outside</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = Wd(scene);
  const g = G2;
  const rr = g.R + g.rc;
  const [cx, cy] = [g.cx, g.cy - rr];
  const two = w(0, 'two');
  const sixpi = w(1, 'six pi');
  const four = w(1, 'four');
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Fig g={g} v={{ x: 960, y: 480, k: 1 }}>
        <CoinSvg g={g} s={0} />
        <Seg x1={cx} y1={cy} x2={cx + g.rc} y2={cy} start={two} color={AMB} w={7} cap="butt" />
        <Seg x1={g.cx + g.half} y1={g.cy} x2={g.cx + g.half + g.R} y2={g.cy} start={four} color={C.blue} w={9} />
      </Fig>
      <Label x={cx + g.rc + 40} y={cy + 30 - 30 + 30} start={two} center={false} size={56} weight={900} color={AMB}>2</Label>
      <Eq x={960} y={400} center start={sixpi} tex={T`6\pi`} size={64} />
      <Label x={g.cx + g.half + g.R / 2} y={g.cy + 30 - 62 + 30 - 30} start={four} size={56} weight={900} color={C.blue}>4</Label>
      <Chip x={960} y={690} center start={w(1, 'how many')} color={GRN} size={56}>How many full turns?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G2} v={{ x: 1130, y: 450, k: 0.55 }}>
      <CoinSvg g={G2} s={0} />
    </Fig>
    <QCardVar />
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = Wd(scene);
  const g = G2;
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 4);
  const V2: View = { x: 1440, y: 380, k: 0.7 };
  const rr = g.R + g.rc;
  const m = mp(g, V2);
  const pth = ease(f, w(0, 'center'), 40);
  const two = w(0, 'two');
  const [bx, by] = m(g.cx + 100, g.cy - rr + g.rc / 2);
  return (
    <>
      <Fig g={g} v={V2}>
        <DPath g={g} off={g.rc} p={pth} id="dp4" />
        <CoinSvg g={g} s={0} />
        <Seg x1={g.cx + 100} y1={g.cy - rr} x2={g.cx + 100} y2={g.cy - g.R} start={two} color={AMB} w={9} />
      </Fig>
      <Label x={bx + 14} y={by - 32} start={two + 6} center={false} size={52} weight={900} color={AMB}>2</Label>
      <Win from={0} to={L6}>
        <EqSplit x={60} y={165} parts={[[T`6\pi`, w(0, 'six pi')], [T`{}+6\pi`, w(0, 'plus')], [T`= 12\pi`, w(0, 'twelve')]]} />
        <EqSplit x={60} y={250} parts={[[T`4`, w(1, 'four')], [T`{}+2`, w(1, 'plus')], [T`= 6`, w(1, 'six')]]} />
        <EqSplit x={60} y={335} parts={[[T`2\pi`, w(1, 'two pi')], [T`{}\times 6`, w(1, 'times')], [T`= 12\pi`, w(1, 'twelve', 0, 4)]]} />
        <EqSplit x={60} y={425} parts={[[T`12\pi + 12\pi`, L3 + 2], [T`= 24\pi`, w(2, 'twenty-four')]]} />
        <Card x={50} y={515} w={900} h={96} start={w(2, 'careful')} />
        <EqSplit x={80} y={530} size={64} parts={[[W('1 turn ='), w(2, 'one')], [T`2\pi \times 2`, w(2, 'two pi')], [T`= 4\pi`, w(2, 'four')]]} />
        <EqSplit x={60} y={640} parts={[[T`24\pi`, w(3, 'twenty-four')], [T`\div`, w(3, 'over')], [T`4\pi`, w(3, 'four')], [T`=`, w(3, 'gives')]]} />
        <EqSplit x={60} y={725} size={100} lastColor={OK} parts={[[T`= 6`, w(4, 'six')]]} />
      </Win>
      <Win from={L6} to={INF}>
        <EqSplit x={60} y={190} size={64} parts={[[T`20\pi`, w(5, 'twenty')], [W('of edge'), w(5, 'twenty', 0, 12)], [T`\to 5`, w(5, 'five')]]} />
        <EqSplit x={60} y={320} size={64} parts={[[T`5`, w(5, 'turns')], [T`{}+1`, w(5, 'plus', 0, 8)], [T`= 6`, w(5, 'makes')], [<span key="c" style={{ color: OK }}>✓</span>, w(5, 'six')]]} />
      </Win>
      {f >= w(4, 'six') && <Chip x={1440} y={700} center start={w(4, 'six')} color={OK} size={66}>6 full turns</Chip>}
      <Confetti x={1440} y={640} start={w(4, 'six')} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = Wd(scene);
  const g = G1;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const Vr: View = { x: 1400, y: 400, k: 0.7 };
  return (
    <>
      <Fig g={g} v={Vr} end={L3}>
        <DPath g={g} off={g.rc} p={ease(useCurrentFrame(), w(0, 'center'), 40)} id="dp5" />
        <CoinSvg g={g} s={0} />
      </Fig>
      <Label x={60} y={230} center={false} w={780} start={w(0, 'big')} end={L2} size={64} weight={900}>A rolling coin's center rides a path one coin radius from the track</Label>
      <Label x={60} y={230} center={false} w={780} start={w(1, 'measure')} end={L3} size={64} weight={900} color={GRN}>Turns = center path ÷ coin's circumference</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Follow the center. Happy rolling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-flat': Flat,
  'sol1-path': SolPath,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale stadium track, the coin and a spin arrow. No answer, no choices.
export const Thumb: React.FC = () => {
  const g = G1;
  const rr = g.R + g.rc;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Count the', <span key="u" style={{ color: RED }}>Spins?</span>]}>
      <svg width={680} height={470} viewBox="610 190 700 480">
        <path d={stad(g, 0)} fill={TRACK} stroke={EDGE} strokeWidth={9} strokeLinejoin="round" />
        <circle cx={g.cx} cy={g.cy - rr} r={g.rc} fill={VIO} stroke="#5b43dd" strokeWidth={5} />
        <line x1={g.cx} y1={g.cy - rr} x2={g.cx} y2={g.cy - rr + 40} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
        <circle cx={g.cx} cy={g.cy - rr + 40} r={11} fill="#fff" />
        <path d={`M ${g.cx + 70} ${g.cy - rr + 30} A 74 74 0 0 0 ${g.cx + 70} ${g.cy - rr - 40}`} fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" />
        <polygon points={`${g.cx + 70},${g.cy - rr - 62} ${g.cx + 70},${g.cy - rr - 18} ${g.cx + 100},${g.cy - rr - 40}`} fill={AMB} />
        <text x={g.cx + 132} y={g.cy - rr - 4} fontSize={88} fontWeight={900} fill={AMB} fontFamily="inherit">?</text>
        <text x={g.cx} y={g.cy - 38} fontSize={58} fontWeight={900} textAnchor="middle" fill={C.ink}>4π</text>
        <line x1={g.cx + g.half} y1={g.cy + 10} x2={g.cx + g.half + g.R} y2={g.cy + 10} stroke={C.blue} strokeWidth={9} strokeLinecap="round" />
        <text x={g.cx + g.half + g.R / 2} y={g.cy - 4} fontSize={60} fontWeight={900} textAnchor="middle" fill={C.blue}>3</text>
        <line x1={g.cx} y1={g.cy - rr} x2={g.cx - g.rc} y2={g.cy - rr} stroke={AMB} strokeWidth={7} />
        <text x={g.cx - g.rc - 14} y={g.cy - rr - 14} fontSize={58} fontWeight={900} textAnchor="end" fill={AMB}>1</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void fadeUp;
