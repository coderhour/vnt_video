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

export const SLUG = '2026-12-15-orthocenter-aoh-area';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const S0 = -60; // "already there" start for persistent pieces
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.14)';
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';
const INK = '#5b6272';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `word` of line i (words.json: whisper-aligned, lower-case tokens, hyphens kept). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0): number => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.82, fontWeight: 800, color: C.ink }}>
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

/** A fraction whose numerator, bar and denominator each appear on their spoken word. */
const FR: React.FC<{ n: string; d: string; tn: number; tb: number; td: number; size?: number; color?: string; neg?: boolean }> = ({ n, d, tn, tb, td, size = 60, color = C.ink, neg = false }) => {
  const f = useCurrentFrame();
  const w = Math.max(n.length, d.length) * size * 0.58 + 14;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: size, fontWeight: 800, color }}>
      {neg && <span style={{ opacity: ease(f, tn - 6, 8) }}>−</span>}
      <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', width: w, lineHeight: 1.05 }}>
        <span style={{ opacity: ease(f, tn, 8) }}>{n}</span>
        <span style={{ height: 5, width: '100%', background: color, borderRadius: 3, opacity: ease(f, tb, 8) }} />
        <span style={{ opacity: ease(f, td, 8) }}>{d}</span>
      </span>
    </span>
  );
};

// ---------- SVG primitives (screen px) ----------
type P = [number, number];
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Ln: React.FC<{ a: P; b: P; start: number; end?: number; color?: string; w?: number; dash?: string; dur?: number; op?: number }> = ({ a, b, start, end = INF, color = MET, w = 5, dash, dur = 14, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={op * (1 - ease(f, end - 7, 7))} />;
};
const Dt: React.FC<{ p: P; start: number; end?: number; color?: string; r?: number }> = ({ p, start, end = INF, color = C.ink, r = 11 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.15, pop(f, start))} fill={color} stroke="#fff" strokeWidth={3} opacity={1 - ease(f, end - 7, 7)} />;
};
const Ring: React.FC<{ c: P; r: number; start: number; end?: number; color?: string; w?: number; dash?: string; op?: number; fill?: string }> = ({ c, r, start, end = INF, color = MET, w = 4, dash, op = 1, fill = 'none' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={c[0]} cy={c[1]} r={r} fill={fill} stroke={color} strokeWidth={w} strokeDasharray={dash} opacity={op * fade(f, start, end)} />;
};
const Poly: React.FC<{ pts: P[]; start: number; end?: number; fill?: string; fillOp?: number; stroke?: string; w?: number; dash?: string }> = ({ pts, start, end = INF, fill = 'none', fillOp = 1, stroke = 'none', w = 5, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} fillOpacity={fillOp} stroke={stroke} strokeWidth={w} strokeDasharray={dash} strokeLinejoin="round" opacity={fade(f, start, end)} />;
};
const unit = (a: P, b: P): P => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
/** Right-angle mark at v, between the directions to a and to b. */
const RA: React.FC<{ v: P; a: P; b: P; start: number; end?: number; size?: number; color?: string }> = ({ v, a, b, start, end = INF, size = 22, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ua = unit(v, a), ub = unit(v, b);
  const p1: P = [v[0] + ua[0] * size, v[1] + ua[1] * size];
  const p3: P = [v[0] + ub[0] * size, v[1] + ub[1] * size];
  const p2: P = [p1[0] + ub[0] * size, p1[1] + ub[1] * size];
  return <polyline points={[p1, p2, p3].map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={4} opacity={fade(f, start, end)} />;
};
/** n small tick marks across the middle of segment a-b. */
const Tk: React.FC<{ a: P; b: P; n: number; start: number; end?: number; color?: string }> = ({ a, b, n, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const u = unit(a, b);
  const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const nrm: P = [-u[1], u[0]];
  return (
    <g opacity={fade(f, start, end)} stroke={color} strokeWidth={5} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 12;
        const c: P = [m[0] + u[0] * o, m[1] + u[1] * o];
        return <line key={i} x1={c[0] - nrm[0] * 12} y1={c[1] - nrm[1] * 12} x2={c[0] + nrm[0] * 12} y2={c[1] + nrm[1] * 12} />;
      })}
    </g>
  );
};
/** Straight arrow a -> b with a head. */
const Arrow: React.FC<{ a: P; b: P; start: number; end?: number; color?: string; w?: number }> = ({ a, b, start, end = INF, color = AMB, w = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const u = unit(a, b);
  const tip: P = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const n: P = [-u[1], u[0]];
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <line x1={a[0]} y1={a[1]} x2={tip[0]} y2={tip[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${tip[0]},${tip[1]} ${tip[0] - u[0] * 26 + n[0] * 14},${tip[1] - u[1] * 26 + n[1] * 14} ${tip[0] - u[0] * 26 - n[0] * 14},${tip[1] - u[1] * 26 - n[1] * 14}`} fill={color} opacity={p > 0.85 ? 1 : 0} />
    </g>
  );
};
/** Text centred on a screen point (>= 48 px), with a light halo so lines never hide it. */
const Tg: React.FC<{ p: P; start: number; end?: number; size?: number; color?: string; pulse?: number; children: React.ReactNode }> = ({ p, start, end = INF, size = 48, color = C.ink, pulse = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26)));
  const halo = '0 0 6px #f6f7fb, 0 0 6px #f6f7fb, 0 0 10px #f6f7fb, 0 0 10px #f6f7fb';
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(-50%, -50%) scale(${(1 + 0.3 * pl) * (0.85 + 0.15 * ease(f, start, 8))})`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', color, textShadow: halo, opacity: fade(f, start, end) }}>{children}</div>
  );
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

// ---------- to-scale figure (post-pause): M at the origin, 9 px per unit ----------
const pt = (u: number, v: number): P => [560 + 9 * u, 700 - 9 * v];
const PB = pt(-24, 0), PC = pt(24, 0), PM = pt(0, 0), PO = pt(0, 10), PA = pt(10, 34), PH = pt(10, 14), PD = pt(10, 0), PP = pt(-10, -14);
const isect = (p1: P, p2: P, p3: P, p4: P): P => {
  const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
  const a = p1[0] * p2[1] - p1[1] * p2[0], b = p3[0] * p4[1] - p3[1] * p4[0];
  return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d];
};
const PF = isect(PB, PH, PA, PC); // foot of the altitude from B on AC
const GRID = (() => {
  let d = '';
  for (let x = 326; x <= 794; x += 18) d += `M${x} 376V844`;
  for (let y = 376; y <= 844; y += 18) d += `M326 ${y}H794`;
  return d;
})();
const Grid: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <g opacity={fade(f, start, end)}>
      <path d={GRID} stroke="#dfe3ee" strokeWidth={2} />
      <line x1={326} y1={700} x2={794} y2={700} stroke="#b9c0d2" strokeWidth={3} />
      <line x1={560} y1={376} x2={560} y2={844} stroke="#b9c0d2" strokeWidth={3} />
    </g>
  );
};
const circ2 = (c: P, r: number, start: number, end = INF, op = 1) => <Ring c={c} r={r} start={start} end={end} color="#b4bbcd" w={4} op={op} />;

// ---------- question card, choices ----------
const Q = (props: { x: number; y: number; w: number; sz: number; m48?: number; m34?: number; mH?: number; mA?: number }) => {
  const { x, y, w, sz, m48 = INF, m34 = INF, mH = INF, mA = INF } = props;
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  const it = (t: string) => <i>{t}</i>;
  const ov = (t: string) => <i>{t}</i>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Acute triangle {it('ABC')} is inscribed in a circle with center {it('O')} and radius 26. Side {ov('BC')} has length {mk(m48, '48')}, and the altitude from {it('A')} to {ov('BC')} has length {mk(m34, '34')}. Let {mk(mH, <>{it('H')} be the orthocenter</>)} of triangle {it('ABC')}. What is {mk(mA, <>the area of triangle {it('AOH')}</>)}?
    </div>
  );
};
const CH = [50, 100, 170, 200, 240];
const Choices: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF, gap = 12 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- off-scale figure 1 (pre-pause) ----------
const O1: P = [620, 470], A1: P = [801, 230], B1: P = [354, 608], C1: P = [886, 608], H1: P = [801, 506], D1: P = [801, 608];
const Fig1: React.FC<{ s: number; tx: number; ty: number; pulse?: boolean; hlH?: number; hlTri?: number; hl48?: number; hl34?: number; alt?: number; rad?: number; dim?: boolean }> = ({ s, tx, ty, pulse = false, hlH = INF, hlTri = INF, hl48 = INF, hl34 = INF, alt = INF, rad = INF, dim = false }) => {
  const f = useCurrentFrame();
  const g = (p: P): P => [p[0] * s + tx, p[1] * s + ty];
  const sw = (w: number) => w * Math.max(0.75, s);
  const o = g(O1), a = g(A1), b = g(B1), c = g(C1), h = g(H1), d = g(D1);
  const fb = g(isect(B1, H1, A1, C1)), fc = g(isect(C1, H1, A1, B1));
  const fillOp = pulse ? 0.24 + 0.12 * Math.sin(f / 9) : 0.3;
  const hlt = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hlTri) / 40)));
  return (
    <>
      <Svg>
        <circle cx={o[0]} cy={o[1]} r={300 * s} fill="none" stroke="#b4bbcd" strokeWidth={sw(4)} />
        <polygon points={[a, o, h].map((p) => p.join(',')).join(' ')} fill={AMB} fillOpacity={fillOp + 0.25 * hlt} stroke={AMB} strokeWidth={sw(4) + 6 * hlt} strokeLinejoin="round" />
        <polygon points={[a, b, c].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={sw(6)} strokeLinejoin="round" />
        <line x1={a[0]} y1={a[1]} x2={d[0]} y2={d[1]} stroke={MET} strokeWidth={sw(5)} strokeDasharray="14 10" />
        <polyline points={[[d[0] - 24 * s - 4, d[1]], [d[0] - 24 * s - 4, d[1] - 24 * s - 4], [d[0], d[1] - 24 * s - 4]].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={3} />
        <line x1={o[0]} y1={o[1]} x2={b[0]} y2={b[1]} stroke={rad < INF ? VIO : MET} strokeWidth={sw(5)} strokeDasharray="14 10" opacity={rad < INF ? 0.6 : 1} />
        <Ln a={b} b={fb} start={alt} color={MET} w={sw(5)} dash="14 10" dur={22} />
        <Ln a={c} b={fc} start={alt + 8} color={MET} w={sw(5)} dash="14 10" dur={22} />
        <Ln a={o} b={a} start={rad} color={VIO} w={sw(5)} dash="14 10" dur={18} op={0.6} />
        <Ln a={o} b={c} start={rad + 10} color={VIO} w={sw(5)} dash="14 10" dur={18} op={0.6} />
        {[a, b, c].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={sw(11)} fill={C.ink} stroke="#fff" strokeWidth={3} />)}
        <circle cx={o[0]} cy={o[1]} r={sw(12)} fill={VIO} stroke="#fff" strokeWidth={3} />
        <circle cx={h[0]} cy={h[1]} r={sw(12) * (1 + 0.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hlH) / 30))))} fill={GRN} stroke="#fff" strokeWidth={3} />
      </Svg>
      <Tg p={[a[0] + 34, a[1] - 30]} start={S0}>A</Tg>
      <Tg p={[b[0] - 36, b[1] + 28]} start={S0}>B</Tg>
      <Tg p={[c[0] + 36, c[1] + 28]} start={S0}>C</Tg>
      <Tg p={[o[0] + 6, o[1] + 44]} start={S0} color={VIO}>O</Tg>
      <Tg p={[h[0] + 34, h[1] + 30]} start={S0} color={GRN}>H</Tg>
      <Tg p={g([440, 508])} start={S0} color={dim ? VIO : MET}>26</Tg>
      <Tg p={g([620, 668])} start={S0} pulse={hl48}>48</Tg>
      <Tg p={g([850, 420])} start={S0} pulse={hl34}>34</Tg>
    </>
  );
};
const FIG_Q = { s: 0.72, tx: -150, ty: 48 };
const FIG_P = { s: 0.55, tx: -126, ty: 106 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = g1([741, 402]);
  return (
    <>
      <Fig1 s={1} tx={0} ty={0} pulse />
      <div style={{ position: 'absolute', left: q[0], top: q[1], transform: 'translate(-50%, -50%)', width: 76, height: 76, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, 6, 10) }}>?</div>
      <Chip x={60} y={140} start={wd(scene, 0, "priya's")} color={VIO} soft size={48}>Priya's triangle</Chip>
      <Chip x={1000} y={360} start={wd(scene, 0, 'big')} color={VIO} size={66}>How big?</Chip>
      <Chip x={1000} y={500} start={wd(scene, 0, 'piece')} color={GRN} soft size={66}>Area of triangle AOH</Chip>
    </>
  );
};
const g1 = (p: P): P => p;

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const s = 1 + (FIG_Q.s - 1) * k, tx = FIG_Q.tx * k, ty = FIG_Q.ty * k;
  const pulses = [wd(scene, 4, 'fifty'), wd(scene, 4, 'one'), wd(scene, 4, 'seventy'), wd(scene, 5, 'two'), wd(scene, 5, 'forty')];
  return (
    <>
      <Fig1 s={s} tx={tx} ty={ty} hl48={wd(scene, 2, 'forty-eight')} hl34={wd(scene, 2, 'thirty-four')} hlH={wd(scene, 3, 'h')} hlTri={wd(scene, 3, 'triangle')} />
      <Q x={580} y={130} w={1300} sz={48} m48={wd(scene, 2, 'forty-eight')} m34={wd(scene, 2, 'thirty-four')} mH={wd(scene, 3, 'orthocenter')} mA={wd(scene, 3, 'area')} />
      <Choices x={580} y={560} size={52} pulses={pulses} gap={16} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Fig1 {...FIG_Q} alt={wd(scene, 0, 'all')} rad={wd(scene, 1, 'twenty-six')} dim />
    <Q x={580} y={130} w={1300} sz={48} />
    <Choices x={580} y={560} size={52} gap={16} />
    <Chip x={580} y={700} start={wd(scene, 1, 'twenty-six')} color={VIO} soft size={52}>OA = OB = OC = 26</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig1 {...FIG_P} alt={S0} />
    <Q x={440} y={120} w={900} sz={48} />
    <Choices x={440} y={660} size={48} gap={10} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: grid, O ----------
const Sol1O: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const r0 = w(2, 'sits'), r1 = w(2, 'above', 0, 14);
  const rise = ease(f, r0, r1 - r0);
  const Op: P = [560, 700 - 90 * rise];
  const L4 = at(scene, 3);
  return (
    <>
      <Svg>
        <Grid start={w(0, 'grid')} />
        <Ln a={PB} b={PC} start={w(0, 'b')} color={C.ink} w={7} dur={22} />
        <Dt p={PM} start={w(0, 'm')} color={C.ink} />
        <Dt p={PB} start={w(1, 'b')} />
        <Dt p={PC} start={w(1, 'c')} />
        {circ2(PO, 234, w(2, 'because'))}
        <Ln a={PM} b={Op} start={r0} color={VIO} w={5} dash="12 9" dur={1} />
        {f >= r0 && <circle cx={Op[0]} cy={Op[1]} r={12} fill={VIO} stroke="#fff" strokeWidth={3} />}
        <Poly pts={[PO, PM, PB]} start={L4} fill={VIO} fillOp={0.12} stroke={VIO} w={6} />
        <Ln a={PO} b={PB} start={w(3, 'long')} color={VIO} w={9} />
        <RA v={PM} a={PO} b={PB} start={w(3, 'right')} size={26} />
        <Ln a={PM} b={PO} start={w(4, 'o', 0)} color={VIO} w={9} />
      </Svg>
      <Tg p={[600, 750]} start={w(0, 'm')}>M (0, 0)</Tg>
      <Tg p={[318, 652]} start={w(1, 'b')}>B</Tg>
      <Tg p={[802, 652]} start={w(1, 'c')}>C</Tg>
      <Tg p={[344, 750]} start={w(1, 'twenty-four')}>−24</Tg>
      <Tg p={[776, 750]} start={w(1, 'twenty-four', 1)}>24</Tg>
      <Tg p={[520, 584]} start={r1} color={VIO}>O</Tg>
      <Tg p={[418, 614]} start={w(3, 'twenty-six')} color={VIO}>26</Tg>
      <Tg p={[452, 750]} start={w(3, 'twenty-four')} color={VIO}>24</Tg>
      <Tg p={[598, 656]} start={w(4, 'ten', 1)} color={VIO}>10</Tg>
      <EqSplit x={1000} y={300} size={58} parts={[
        [T`(10,`, w(4, 'ten')], [T`24,`, w(4, 'twenty-four')], [T`26)`, w(4, 'twenty-six')],
        [T`=\,(5,`, w(4, 'five')], [T`12,`, w(4, 'twelve')], [T`13)`, w(4, 'thirteen')], [T`\times 2`, w(4, 'times')],
      ]} />
      <EqSplit x={1000} y={430} size={72} parts={[[T`OM =`, w(4, 'm')], [T`10`, w(4, 'ten', 1)]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: A ----------
const Sol1A: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const A2: P = [560, 394];
  return (
    <>
      <Svg>
        <Grid start={S0} />
        <Ln a={PB} b={PC} start={S0} color={C.ink} w={7} />
        {circ2(PO, 234, S0)}
        <Poly pts={[PO, PM, PB]} start={S0} fill={VIO} fillOp={0.08} stroke={VIO} w={4} />
        <Ln a={PM} b={PO} start={S0} color={VIO} w={8} />
        <Dt p={PM} start={S0} /><Dt p={PB} start={S0} /><Dt p={PC} start={S0} />
        <Dt p={PO} start={S0} color={VIO} r={12} />
        {/* the height scale at the left */}
        <Ln a={[140, 700]} b={[140, 394]} start={w(0, 'thirty-four')} color={MET} w={5} dur={22} />
        {[700, 394].map((y) => <Ln key={`t${y}`} a={[128, y]} b={[152, y]} start={w(0, 'thirty-four')} color={MET} w={5} dur={6} />)}
        <Ln a={[250, 700]} b={[250, 394]} start={w(0, 'twenty-four')} color={MET} w={5} dur={14} />
        {[700, 394].map((y) => <Ln key={y} a={[238, y]} b={[262, y]} start={w(0, 'twenty-four')} color={MET} w={5} dur={6} />)}
        <Ln a={[238, 610]} b={[262, 610]} start={w(0, 'twenty-four')} color={MET} w={5} dur={6} />
        <Ln a={[250, 610]} b={[800, 610]} start={w(0, 'so')} color={MET} w={4} dash="12 9" dur={26} />
        <Ln a={PO} b={PA} start={w(0, 'o', 1)} color={VIO} w={8} dur={18} />
        <Dt p={PA} start={w(0, 'a', 1)} />
        <Ln a={PO} b={A2} start={w(1, 'triangle')} color={VIO} w={6} dur={16} />
        <Ln a={A2} b={PA} start={w(1, 'triangle', 0, 12)} color={VIO} w={6} dur={16} />
        <RA v={A2} a={PO} b={PA} start={w(1, 'triangle', 0, 26)} size={24} />
        <Ring c={pt(-10, 34)} r={12} start={w(1, 'side')} end={w(1, 'right')} color={MET} w={5} dash="6 6" />
      </Svg>
      <Tg p={[318, 652]} start={S0}>B</Tg><Tg p={[802, 652]} start={S0}>C</Tg>
      <Tg p={[560, 750]} start={S0}>M</Tg>
      <Tg p={[520, 584]} start={S0} color={VIO}>O</Tg>
      <Tg p={[598, 656]} start={S0} color={VIO}>10</Tg>
      <Tg p={[88, 547]} start={w(0, 'thirty-four')}>34</Tg>
      <Tg p={[204, 502]} start={w(0, 'twenty-four')}>24</Tg>
      <Tg p={[204, 655]} start={w(0, 'twenty-four', 0, 8)}>10</Tg>
      <Tg p={[690, 515]} start={w(0, 'twenty-six')} color={VIO}>26</Tg>
      <Tg p={[605, 350]} start={w(1, 'ten')} color={VIO}>10</Tg>
      <Tg p={[810, 350]} start={w(1, 'right')}>A (10, 34)</Tg>
    </>
  );
};

// ---------- solution 1: H ----------
const Sol1H: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L3 = at(scene, 2), L5 = at(scene, 4);
  return (
    <>
      <Svg>
        <Grid start={S0} />
        {circ2(PO, 234, S0)}
        <Poly pts={[PA, PB, PC]} start={S0} stroke={INK} w={6} />
        <Dt p={PM} start={S0} /><Dt p={PB} start={S0} /><Dt p={PC} start={S0} /><Dt p={PA} start={S0} />
        <Dt p={PO} start={S0} color={VIO} r={12} />
        <Ln a={PA} b={PD} start={w(0, 'altitude')} color={GRN} w={6} dash="12 9" dur={24} />
        <Dt p={PD} start={w(0, 'vertical')} r={8} />
        <Ln a={[560, 735]} b={[650, 735]} start={w(0, 'ten')} end={L3} color={MET} w={5} dur={10} />
        <Ln a={PB} b={PF} start={w(1, 'altitude')} color={GRN} w={6} dash="12 9" dur={30} />
        <RA v={PF} a={PA} b={PB} start={w(1, 'right')} size={22} />
        <Arrow a={PC} b={PD} start={w(2, 'fourteen')} end={L5} />
        <Arrow a={PD} b={PA} start={w(2, 'thirty-four')} end={L5} />
        <Ln a={[344, 735]} b={[650, 735]} start={w(4, 'thirty-four')} color={MET} w={5} dur={16} />
        {[344, 650].map((x) => <Ln key={x} a={[x, 723]} b={[x, 747]} start={w(4, 'thirty-four')} color={MET} w={5} dur={6} />)}
        <Dt p={PH} start={w(4, 'fourteen')} color={GRN} r={13} />
        <Ln a={PA} b={PH} start={w(5, 'a')} color={GRN} w={11} dur={14} />
        <Ln a={[618, 394]} b={[618, 574]} start={w(5, 'twenty')} color={MET} w={5} dur={14} />
        {[394, 574].map((y) => <Ln key={y} a={[606, y]} b={[630, y]} start={w(5, 'twenty')} color={MET} w={5} dur={6} />)}
      </Svg>
      <Tg p={[318, 652]} start={S0}>B</Tg><Tg p={[802, 652]} start={S0}>C</Tg>
      <Tg p={[528, 674]} start={S0}>M</Tg>
      <Tg p={[520, 584]} start={S0} color={VIO}>O</Tg>
      <Tg p={[632, 350]} start={S0}>A</Tg>
      <Tg p={[605, 785]} start={w(0, 'ten')} end={L3}>10</Tg>
      <Tg p={[736, 748]} start={w(2, 'fourteen')} end={L5} color="#b97a00">14 left</Tg>
      <Tg p={[576, 468]} start={w(2, 'thirty-four')} end={L5} color="#b97a00">34 up</Tg>
      <Tg p={[497, 785]} start={w(4, 'thirty-four')}>34</Tg>
      <Tg p={[690, 612]} start={w(4, 'fourteen')} color={GRN}>H</Tg>
      <Tg p={[574, 484]} start={w(5, 'twenty')} color={GRN}>20</Tg>
      <EqSplit x={1000} y={290} size={58} parts={[[T`\text{slope of }AC =`, w(2, 'slope')], [<FR key="a" neg n="17" d="7" tn={w(2, 'seventeen')} tb={w(2, 'over')} td={w(2, 'seven')} />, w(2, 'negative')]]} />
      <EqSplit x={1000} y={410} size={58} parts={[[T`\text{perpendicular slope} =`, w(3, 'slope')], [<FR key="b" n="7" d="17" tn={w(3, 'seven')} tb={w(3, 'over')} td={w(3, 'seventeen')} />, w(3, 'seven')]]} />
      <EqSplit x={1000} y={530} size={58} parts={[[T`34 \times`, w(4, 'thirty-four', 1)], [<FR key="c" n="7" d="17" tn={w(4, 'seven')} tb={w(4, 'over')} td={w(4, 'seventeen')} />, w(4, 'seven')], [T`= 14`, w(4, 'fourteen')]]} />
      <EqSplit x={1000} y={650} size={58} parts={[[T`AH =`, w(5, 'a')], [T`34`, w(5, 'thirty-four')], [T`-\,14`, w(5, 'fourteen', 1)], [T`= 20`, w(5, 'twenty')]]} />
    </>
  );
};

// ---------- solution 1: area ----------
const Sol1Area: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  return (
    <>
      <Svg>
        {circ2(PO, 234, S0, INF, 0.7)}
        <Poly pts={[PA, PB, PC]} start={S0} stroke={INK} w={4} />
        <Ln a={PA} b={PD} start={S0} color={MET} w={4} dash="12 9" />
        <Poly pts={[PA, PO, PH]} start={w(0, 'triangle')} fill={AMB} fillOp={0.32} stroke={AMB} w={5} />
        <Ln a={PA} b={PH} start={w(0, 'stands')} color={GRN} w={12} dur={16} />
        <Ln a={PO} b={[650, 610]} start={w(0, 'far')} color={VIO} w={7} dash="12 9" dur={20} />
        <Dt p={PB} start={S0} /><Dt p={PC} start={S0} />
        <Dt p={PA} start={S0} /><Dt p={PO} start={S0} color={VIO} r={12} /><Dt p={PH} start={S0} color={GRN} r={13} />
      </Svg>
      <Tg p={[318, 652]} start={S0}>B</Tg><Tg p={[802, 652]} start={S0}>C</Tg>
      <Tg p={[632, 350]} start={S0}>A</Tg>
      <Tg p={[520, 584]} start={S0} color={VIO}>O</Tg>
      <Tg p={[690, 612]} start={S0} color={GRN}>H</Tg>
      <Tg p={[605, 646]} start={w(0, 'ten')} color={VIO}>10</Tg>
      <EqSplit x={1000} y={230} size={60} parts={[[T`\text{Area} =`, w(1, 'area')], [T`\dfrac{1}{2}`, w(1, 'one')], [T`\times 20`, w(1, 'twenty')], [T`\times 10`, w(1, 'ten')]]} />
      <EqSplit x={1000} y={360} size={72} parts={[[T`= 100`, w(2, 'one')]]} color={OK} />
      <Choices x={900} y={620} size={48} start={L3} greenAt={end} gap={14} />
      <Confetti x={1700} y={470} start={end} seed={3} />
      <Badge x={1700} y={470} value="100" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L5 = at(scene, 4);
  const PUR = '#a08bff';
  const flash = (a: P, b: P, color: string, start: number, n: number) => (
    <>
      <Ln a={a} b={b} start={start} color={color} w={10} dur={10} />
      <Tk a={a} b={b} n={n} start={start + 8} color={color} />
    </>
  );
  return (
    <>
      <Svg>
        {circ2(PO, 234, S0)}
        <Poly pts={[PA, PB, PC]} start={S0} stroke={INK} w={5} />
        <Ln a={PB} b={PF} start={S0} color={GRN} w={5} dash="12 9" op={0.55} />
        <Poly pts={[PB, PH, PC, PP]} start={w(3, 'parallelogram')} fill={BLU} fillOp={0.12} stroke={BLU} w={4} />
        <Ln a={PA} b={PP} start={w(0, 'diameter')} color={VIO} w={7} dur={40} />
        <Ln a={PP} b={PC} start={w(1, 'p')} color={VIO} w={7} dur={20} />
        <RA v={PC} a={PA} b={PP} start={w(1, 'ninety')} size={26} />
        <Ln a={PB} b={PF} start={w(1, 'b')} color={GRN} w={9} dur={10} />
        <RA v={PF} a={PA} b={PB} start={w(1, 'does')} size={22} />
        {flash(PB, PH, AMB, w(2, 'parallel'), 1)}
        {flash(PP, PC, AMB, w(2, 'parallel'), 1)}
        {flash(PC, PH, BLU, w(2, 'c', 1), 2)}
        {flash(PP, PB, BLU, w(2, 'c', 1), 2)}
        <Ln a={PH} b={PP} start={w(3, 'diagonals')} color={C.ink} w={7} dur={18} />
        <Tk a={PM} b={PB} n={1} start={w(3, 'half')} end={L5} color={MET} />
        <Tk a={PM} b={PC} n={1} start={w(3, 'half')} end={L5} color={MET} />
        <Tk a={PM} b={PH} n={2} start={w(3, 'half')} end={L5} color={MET} />
        <Tk a={PM} b={PP} n={2} start={w(3, 'half')} end={L5} color={MET} />
        <Ring c={PM} r={20} start={w(3, 'middle')} end={L5} color={AMB} w={6} />
        <Poly pts={[PA, PH, PP]} start={w(4, 'triangle')} stroke={PUR} w={6} />
        <Tk a={PA} b={PO} n={1} start={w(4, 'o')} color={VIO} />
        <Tk a={PO} b={PP} n={1} start={w(4, 'o')} color={VIO} />
        <Tk a={PH} b={PM} n={1} start={w(4, 'm')} color={VIO} />
        <Tk a={PM} b={PP} n={1} start={w(4, 'm')} color={VIO} />
        <Ring c={PO} r={20} start={w(4, 'o')} color={VIO} w={6} />
        <Ring c={PM} r={20} start={w(4, 'm')} color={VIO} w={6} />
        <Ln a={PM} b={PO} start={w(4, 'o', 1)} color={VIO} w={11} dur={14} />
        <Poly pts={[PA, PO, PH]} start={w(5, 'same')} fill={AMB} fillOp={0.32} stroke={AMB} w={5} />
        <Ln a={PA} b={PH} start={w(5, 'a')} color={GRN} w={11} dur={14} />
        <Ln a={PO} b={[650, 610]} start={w(5, 'still')} color={VIO} w={7} dash="12 9" dur={14} />
        <Dt p={PB} start={S0} /><Dt p={PC} start={S0} /><Dt p={PA} start={S0} /><Dt p={PM} start={S0} r={9} />
        <Dt p={PO} start={S0} color={VIO} r={12} /><Dt p={PH} start={S0} color={GRN} r={13} />
        <Dt p={PP} start={w(0, 'p')} color={VIO} r={12} />
      </Svg>
      <Tg p={[318, 652]} start={S0}>B</Tg><Tg p={[802, 652]} start={S0}>C</Tg>
      <Tg p={[632, 350]} start={S0}>A</Tg>
      <Tg p={[520, 584]} start={S0} color={VIO}>O</Tg>
      <Tg p={[712, 592]} start={S0} color={GRN}>H</Tg>
      <Tg p={[560, 745]} start={S0}>M</Tg>
      <Tg p={[432, 800]} start={w(0, 'p')} color={VIO}>P</Tg>
      <Tg p={[862, 696]} start={w(1, 'ninety')}>90°</Tg>
      <Tg p={[605, 646]} start={w(5, 'ten', 1)} color={VIO}>10</Tg>
      <EqSplit x={1000} y={300} size={60} parts={[[T`OM =`, w(4, 'm', 1)], [T`\dfrac{1}{2} \cdot AH`, w(4, 'half')]]} />
      <EqSplit x={1000} y={450} size={60} parts={[[T`AH = 2`, w(5, 'two')], [T`\times 10`, w(5, 'ten')], [T`= 20`, w(5, 'twenty')]]} lastColor={GRN} />
      <Chip x={1000} y={600} start={w(5, 'same')} color={AMB} soft size={52}>same area</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const nxt = (i: number) => (i < 3 ? L[i + 1] : INF);
  const gp = (p: P): P => [330 + (p[0] - 560) * 0.6, 480 + (p[1] - 610) * 0.6];
  const gO = gp(PO), gA = gp(PA), gH = gp(PH), gM = gp(PM), gB = gp(PB), gC = gp(PC), gD = gp(PD);
  const hdr = (i: number, val: string, s: number) => (
    <>
      <Chip x={700} y={230} start={s} end={nxt(i)} color={RED} soft size={64}>{val}</Chip>
    </>
  );
  return (
    <>
      <Svg>
        <circle cx={gO[0]} cy={gO[1]} r={140} fill="none" stroke="#b4bbcd" strokeWidth={3} />
        <Poly pts={[gA, gB, gC]} start={S0} stroke={INK} w={4} />
        <Poly pts={[gA, gO, gH]} start={S0} fill={AMB} fillOp={0.28} stroke={AMB} w={3} />
        {[gA, gB, gC, gM].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={7} fill={C.ink} />)}
        <circle cx={gO[0]} cy={gO[1]} r={8} fill={VIO} /><circle cx={gH[0]} cy={gH[1]} r={8} fill={GRN} />
        <Ln a={gM} b={gO} start={w(0, 'ten')} end={L[1]} color={RED} w={9} />
        <Ln a={gA} b={gD} start={w(1, 'whole')} end={L[2]} color={RED} w={9} />
        <Ln a={gA} b={gH} start={w(2, 'twenty')} end={L[3]} color={RED} w={9} />
        <Ln a={gB} b={gC} start={w(3, 'b')} color={RED} w={9} />
      </Svg>
      <Tg p={[gA[0] + 32, gA[1] - 30]} start={S0}>A</Tg>
      <Tg p={[gO[0] - 32, gO[1] - 4]} start={S0} color={VIO}>O</Tg>
      <Tg p={[gH[0] + 34, gH[1] + 6]} start={S0} color={GRN}>H</Tg>
      <Tg p={[gM[0], gM[1] + 44]} start={S0}>M</Tg>
      <Tg p={[gB[0] - 8, gB[1] + 44]} start={S0}>B</Tg>
      <Tg p={[gC[0] + 8, gC[1] + 44]} start={S0}>C</Tg>
      <Card x={650} y={170} w={1230} h={580} start={0} />
      {/* A */}
      {hdr(0, 'A  50', w(0, 'fifty'))}
      <Strike x={690} y={273} w={236} start={w(0, 'but')} end={L[1]} />
      <EqSplit x={700} y={380} size={64} end={L[1]} parts={[[T`\dfrac{1}{2} \times 10 \times 10 = 50`, w(0, 'ten')]]} />
      <Chip x={700} y={560} start={w(0, 'twice')} end={L[1]} color={GRN} soft size={52}>AH is twice OM</Chip>
      {/* C */}
      {hdr(1, 'C  170', w(1, 'seventy'))}
      <Strike x={690} y={273} w={282} start={w(1, 'instead')} end={L[2]} />
      <EqSplit x={700} y={380} size={64} end={L[2]} parts={[[T`\dfrac{1}{2} \times 34 \times 10 = 170`, w(1, 'thirty-four')]]} />
      <Chip x={700} y={560} start={w(1, 'whole')} end={L[2]} color={RED} soft size={52}>base = the whole height</Chip>
      {/* D */}
      {hdr(2, 'D  200', w(2, 'hundred'))}
      <Strike x={690} y={273} w={282} start={w(2, 'forgets')} end={L[3]} />
      <EqSplit x={700} y={380} size={64} end={L[3]} parts={[[T`20 \times 10 = 200`, w(2, 'twenty')]]} />
      <Chip x={700} y={560} start={w(2, 'forgets')} end={L[3]} color={RED} size={56}>½ missing!</Chip>
      {/* E */}
      {hdr(3, 'E  240', w(3, 'forty'))}
      <Strike x={690} y={273} w={282} start={w(3, 'height')} />
      <EqSplit x={700} y={380} size={64} parts={[[T`\dfrac{1}{2} \times 48 \times 10 = 240`, w(3, 'forty-eight')]]} />
      <Chip x={700} y={560} start={w(3, 'b')} color={RED} soft size={52}>base = BC</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Chip x={120} y={260} start={w(0, 'radius')} color={VIO} soft size={64}>radius 17</Chip>
      <Chip x={120} y={380} start={w(0, 'b')} color={VIO} soft size={64}>BC = 30</Chip>
      <Chip x={120} y={500} start={w(0, 'height')} color={VIO} soft size={64}>height from A = 23</Chip>
      <Chip x={1000} y={260} start={w(1, 'acute')} color={GRN} soft size={64}>acute triangle</Chip>
      <Chip x={1000} y={380} start={w(1, 'orthocenter')} color={GRN} soft size={64}>H = orthocenter</Chip>
      <Chip x={1000} y={500} start={w(1, 'area')} color={GRN} size={64}>Area of AOH = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 100, top: 250, width: 1200, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 54, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
        Acute triangle <i>ABC</i> in a circle with center <i>O</i>, radius 17. <span style={{ whiteSpace: 'nowrap' }}><i>BC</i> = 30</span>, altitude from <i>A</i> = 23. <span style={{ whiteSpace: 'nowrap' }}><i>H</i> = orthocenter</span>. Area of triangle <i>AOH</i>?
      </div>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 4);
  const v = (u: number, y: number): P => [330 + 9 * u, 640 - 9 * y];
  const VM = v(0, 0), VB = v(-15, 0), VC = v(15, 0), VO = v(0, 8), VA = v(8, 23), VH = v(8, 7);
  const VA0 = v(0, 23), VO8 = v(8, 8);
  return (
    <>
      <Svg>
        <Ring c={VO} r={153} start={S0} color="#b4bbcd" w={4} />
        <Ln a={VB} b={VC} start={S0} color={C.ink} w={6} />
        <Dt p={VM} start={S0} /><Dt p={VB} start={S0} /><Dt p={VC} start={S0} />
        <Ln a={[195, 668]} b={[330, 668]} start={w(0, 'fifteen')} color={MET} w={5} dur={14} />
        {[195, 330].map((x) => <Ln key={x} a={[x, 656]} b={[x, 680]} start={w(0, 'fifteen')} color={MET} w={5} dur={6} />)}
        <Poly pts={[VO, VM, VB]} start={w(0, 'eight')} fill={VIO} fillOp={0.12} stroke={VIO} w={5} />
        <RA v={VM} a={VO} b={VB} start={w(0, 'eight')} size={20} />
        <Ln a={VM} b={VO} start={w(0, 'eight', 1)} color={VIO} w={9} dur={10} />
        <Ln a={VH} b={VA} start={w(1, 'a')} color={GRN} w={10} dur={16} />
        <Dt p={VA} start={w(1, 'a')} /><Dt p={VH} start={w(1, 'a')} color={GRN} r={12} />
        <Ln a={[177, 568]} b={[483, 568]} start={w(2, 'minus')} color={MET} w={4} dash="12 9" dur={20} />
        <Ln a={VO} b={VA0} start={w(2, 'above')} color={VIO} w={6} dur={14} />
        <Ln a={VA0} b={VA} start={w(2, 'puts')} color={VIO} w={6} dur={14} />
        <Ln a={VO} b={VA} start={w(2, 'seventeen')} color={VIO} w={6} dur={14} />
        <Poly pts={[VA, VO, VH]} start={w(3, 'area')} fill={AMB} fillOp={0.32} stroke={AMB} w={4} />
        <Ln a={VO} b={VO8} start={w(3, 'times', 1)} color={VIO} w={7} dash="12 9" dur={12} />
        <Dt p={VO} start={S0} color={VIO} r={11} />
      </Svg>
      <Tg p={[170, 610]} start={S0}>B</Tg><Tg p={[490, 610]} start={S0}>C</Tg>
      <Tg p={[330, 706]} start={S0}>M</Tg>
      <Tg p={[364, 556]} start={S0} color={VIO}>O</Tg>
      <Tg p={[262, 710]} start={w(0, 'fifteen')}>15</Tg>
      <Tg p={[306, 606]} start={w(0, 'eight', 1)} color={VIO}>8</Tg>
      <Tg p={[232, 574]} start={w(0, 'seventeen')} color={VIO}>17</Tg>
      <Tg p={[446, 505]} start={w(1, 'sixteen')} color={GRN}>16</Tg>
      <Tg p={[420, 405]} start={w(1, 'a')}>A</Tg>
      <Tg p={[440, 590]} start={w(1, 'a')} color={GRN}>H</Tg>
      <Tg p={[292, 500]} start={w(2, 'fifteen')} color={VIO}>15</Tg>
      <Tg p={[366, 398]} start={w(2, 'eight', 2)} color={VIO}>8</Tg>
      <Tg p={[366, 604]} start={w(3, 'times', 1)} color={VIO}>8</Tg>
      <Win from={0} to={L3}>
        <EqSplit x={720} y={225} size={60} parts={[[T`\dfrac{30}{2}`, w(0, 'thirty')], [T`= 15`, w(0, 'fifteen')]]} />
        <EqSplit x={720} y={400} size={60} parts={[[T`(8,`, w(0, 'eight')], [T`15,`, w(0, 'fifteen', 1)], [T`17)`, w(0, 'seventeen')]]} />
        <EqSplit x={720} y={510} size={64} parts={[[T`OM =`, w(0, 'o')], [T`8`, w(0, 'eight', 1)]]} lastColor={GRN} />
        <EqSplit x={720} y={640} size={60} parts={[[T`AH = 2 \times 8`, w(1, 'double')], [T`= 16`, w(1, 'sixteen')]]} lastColor={GRN} />
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={720} y={260} size={60} parts={[[T`23`, w(2, 'twenty-three')], [T`- 8`, w(2, 'minus')], [T`= 15`, w(2, 'fifteen')]]} />
        <EqSplit x={720} y={380} size={60} parts={[[T`(8,`, w(2, 'eight', 1)], [T`15,`, w(2, 'fifteen', 1)], [T`17)`, w(2, 'seventeen')], [T`\Rightarrow\ 8\ \text{across}`, w(2, 'puts')]]} />
        <EqSplit x={720} y={500} size={60} parts={[[T`\text{Area} =`, w(3, 'area')], [T`\dfrac{1}{2}`, w(3, 'one')], [T`\times 16`, w(3, 'sixteen')], [T`\times 8`, w(3, 'eight')]]} />
        <EqSplit x={720} y={640} size={80} parts={[[T`= 64`, w(4, 'sixty-four')]]} color={OK} />
        <Confetti x={1650} y={700} start={end} seed={9} />
        <Badge x={1650} y={700} value="64" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L3 = at(scene, 2);
  const gp = (p: P): P => [330 + (p[0] - 560) * 0.55, 500 + (p[1] - 610) * 0.55];
  const gO = gp(PO), gA = gp(PA), gH = gp(PH), gM = gp(PM), gB = gp(PB), gC = gp(PC);
  return (
    <>
      <Svg>
        <circle cx={gO[0]} cy={gO[1]} r={129} fill="none" stroke="#b4bbcd" strokeWidth={3} />
        <Poly pts={[gA, gB, gC]} start={S0} stroke={INK} w={4} />
        <Ln a={gA} b={gH} start={w(0, 'h')} color={GRN} w={11} dur={12} />
        <Ln a={gM} b={gO} start={w(0, "o's")} color={VIO} w={11} dur={12} />
        {[gA, gB, gC, gM].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={7} fill={C.ink} />)}
        <circle cx={gO[0]} cy={gO[1]} r={9} fill={VIO} /><circle cx={gH[0]} cy={gH[1]} r={9} fill={GRN} />
      </Svg>
      <Tg p={[gA[0] + 32, gA[1] - 30]} start={S0}>A</Tg>
      <Tg p={[gO[0] - 32, gO[1] - 6]} start={S0} color={VIO}>O</Tg>
      <Tg p={[gH[0] + 32, gH[1] + 4]} start={S0} color={GRN}>H</Tg>
      <Tg p={[gM[0], gM[1] + 46]} start={S0}>M</Tg>
      <EqSplit x={800} y={200} size={96} parts={[[gc('AH'), w(0, 'h')], [T`= 2 \cdot`, w(0, 'double')], [vc('OM'), w(0, "o's")]]} />
      <Chip x={800} y={400} start={w(1, 'pythagoras')} color={VIO} soft size={60}>Pythagoras → OM</Chip>
      <Chip x={800} y={510} start={w(1, 'double')} color={GRN} soft size={60}>× 2 → AH</Chip>
      <Chip x={800} y={620} start={w(1, 'base')} color={AMB} soft size={60}>½ · AH · across</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Sketch a triangle in a circle tonight, and track down its orthocenter. Keep sketching!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-o': Sol1O,
  'sol1-a': Sol1A,
  'sol1-h': Sol1H,
  'sol1-area': Sol1Area,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale figure, O violet, H green, AOH amber with "?". No answer, no choices.
export const Thumb: React.FC = () => {
  const pts = (ps: P[]) => ps.map((p) => p.join(',')).join(' ');
  const lab = (x: number, y: number, t: string, color: string) => (
    <text x={x} y={y} fontSize={72} fontWeight={900} textAnchor="middle" fill={color} stroke="#f6f7fb" strokeWidth={10} paintOrder="stroke" fontFamily="Nunito, sans-serif">{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Where', 'Does', <span key="h"><span style={{ color: GRN }}>H</span> Land?</span>]}>
      <svg width={660} height={660} viewBox="290 150 640 640">
        <circle cx={620} cy={470} r={300} fill="none" stroke="#b4bbcd" strokeWidth={6} />
        <polygon points={pts([A1, O1, H1])} fill={AMB} fillOpacity={0.5} stroke={AMB} strokeWidth={7} strokeLinejoin="round" />
        <polygon points={pts([A1, B1, C1])} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <line x1={A1[0]} y1={A1[1]} x2={D1[0]} y2={D1[1]} stroke={MET} strokeWidth={6} strokeDasharray="16 12" />
        {[A1, B1, C1].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={15} fill={C.ink} stroke="#fff" strokeWidth={4} />)}
        <circle cx={O1[0]} cy={O1[1]} r={18} fill={VIO} stroke="#fff" strokeWidth={4} />
        <circle cx={H1[0]} cy={H1[1]} r={18} fill={GRN} stroke="#fff" strokeWidth={4} />
        {lab(840, 215, 'A', C.ink)}
        {lab(318, 668, 'B', C.ink)}
        {lab(912, 668, 'C', C.ink)}
        {lab(622, 540, 'O', VIO)}
        {lab(768, 566, 'H', GRN)}
        <circle cx={738} cy={398} r={36} fill={VIO} />
        <text x={738} y={424} fontSize={62} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily="Nunito, sans-serif">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
