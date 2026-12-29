import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-half-circle-on-leg';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = '#333333';
const VT = 'rgba(123, 97, 255, 0.12)';
const GT = 'rgba(12, 194, 129, 0.20)';
const VT2 = 'rgba(123, 97, 255, 0.22)';

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken `word` in line i (+ off). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, f] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + f + off;
  }
  throw new Error(`word "${word}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry ----------
type Pt = [number, number];
type Geo = { C: Pt; A: Pt; B: Pt; O: Pt; r: number; aOff: Pt; bcOff: number };
const mp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mixG = (a: Geo, b: Geo, t: number): Geo => ({
  C: mp(a.C, b.C, t), A: mp(a.A, b.A, t), B: mp(a.B, b.B, t), O: mp(a.O, b.O, t),
  r: a.r + (b.r - a.r) * t, aOff: mp(a.aOff, b.aOff, t), bcOff: a.bcOff + (b.bcOff - a.bcOff) * t,
});
const xfG = (g: Geo, tx: number, ty: number, s: number): Geo => {
  const f = (p: Pt): Pt => [tx + p[0] * s, ty + p[1] * s];
  return { C: f(g.C), A: f(g.A), B: f(g.B), O: f(g.O), r: g.r * s, aOff: g.aOff, bcOff: g.bcOff * s };
};
// pre-pause figures are OFF SCALE on purpose (too flat; the half circle clearly stops short of B), the solution figures are true scale (30 px per unit)
const GP: Geo = { C: [180, 560], A: [180, 451], B: [780, 560], O: [271, 560], r: 91, aOff: [-44, -34], bcOff: 0 };
const GS: Geo = { C: [200, 740], A: [200, 380], B: [680, 740], O: [380, 740], r: 180, aOff: [-44, -34], bcOff: 86 };
const GVP: Geo = { C: [240, 740], A: [240, 650], B: [780, 740], O: [316, 740], r: 76, aOff: [-44, -34], bcOff: 0 };
const GVS: Geo = { C: [240, 740], A: [240, 380], B: [510, 740], O: [360, 740], r: 120, aOff: [-44, -34], bcOff: 70 };
const TS: Pt = [488, 596]; // touch point, main question (AT = 12 units = 360 px)
const TV: Pt = [456, 668]; // touch point, variant

const lp = (g: Geo) => {
  const dx = g.B[0] - g.A[0], dy = g.B[1] - g.A[1];
  const len = Math.hypot(dx, dy);
  const nx = dy / len, ny = -dx / len; // outward normal of AB (up-right)
  const m = mp(g.A, g.B, 0.5);
  return {
    ac: [g.A[0] - 72, (g.A[1] + g.C[1]) / 2] as Pt,
    bc: [(g.C[0] + g.B[0]) / 2 + g.bcOff, g.C[1] + 56] as Pt,
    ab: [m[0] + nx * 66, m[1] + ny * 66] as Pt,
    ltrA: [g.A[0] + g.aOff[0], g.A[1] + g.aOff[1]] as Pt,
    ltrB: [g.B[0] + 34, g.B[1] + 34] as Pt,
    ltrC: [g.C[0] - 34, g.C[1] + 34] as Pt,
    ltrO: [g.O[0], g.O[1] + 58] as Pt,
  };
};
/** Outward label spot for a segment p->q (outside is `side` = +1/-1 of the normal (dy, -dx)). */
const outer = (p: Pt, q: Pt, d: number, side = 1, t = 0.5): Pt => {
  const dx = q[0] - p[0], dy = q[1] - p[1];
  const len = Math.hypot(dx, dy);
  const m = mp(p, q, t);
  return [m[0] + (side * dy * d) / len, m[1] - (side * dx * d) / len];
};
const sqPts = (v: Pt, d1: Pt, d2: Pt, s: number) => {
  const a: Pt = [v[0] + d1[0] * s, v[1] + d1[1] * s];
  const b: Pt = [v[0] + (d1[0] + d2[0]) * s, v[1] + (d1[1] + d2[1]) * s];
  const c: Pt = [v[0] + d2[0] * s, v[1] + d2[1] * s];
  return `${a.join(',')} ${b.join(',')} ${c.join(',')}`;
};
const unit = (p: Pt, q: Pt): Pt => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
};
const pulse = (f: number, s: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- building blocks ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>{children}</svg>
);

/** A segment that draws itself from a to b. */
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; start: number; dur?: number; end?: number; dash?: string; op?: number }> = ({ a, b, color, w = 8, start, dur = 16, end = INF, dash, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const e = mp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op * (1 - ease(f, end - 7, 7))} />;
};
const Dot: React.FC<{ p: Pt; color: string; r?: number; start: number; end?: number }> = ({ p, color, r = 12, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.25, pop(f, start))} fill={color} stroke="#fff" strokeWidth={3} />;
};
const Poly: React.FC<{ pts: Pt[]; fill: string; start: number; end?: number; stroke?: string; w?: number }> = ({ pts, fill, start, end = INF, stroke, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={stroke ? w : 0} strokeLinejoin="round" opacity={ease(f, start, 12) * (1 - ease(f, end - 7, 7))} />;
};
const RSq: React.FC<{ v: Pt; d1: Pt; d2: Pt; start: number; end?: number; color?: string; s?: number }> = ({ v, d1, d2, start, end = INF, color = INK, s = 28 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = 1 + 0.35 * pulse(f, start, 24);
  return <polyline points={sqPts(v, d1, d2, s * k)} fill="none" stroke={color} strokeWidth={5} opacity={ease(f, start, 6)} />;
};
/** Tick marks across the middle of a segment (matching ticks = equal lengths). */
const Ticks: React.FC<{ a: Pt; b: Pt; start: number; color?: string; t?: number }> = ({ a, b, start, color = GRN, t = 0.5 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const u = unit(a, b);
  const m = mp(a, b, t);
  const n: Pt = [-u[1], u[0]];
  return <line x1={m[0] - n[0] * 22} y1={m[1] - n[1] * 22} x2={m[0] + n[0] * 22} y2={m[1] + n[1] * 22} stroke={color} strokeWidth={8} strokeLinecap="round" opacity={ease(f, start, 8)} />;
};
const UpperArc: React.FC<{ o: Pt; r: number; color: string; w?: number; dash?: string; start: number; end?: number; dur?: number; fill?: string }> = ({ o, r, color, w = 8, dash, start, end = INF, dur = 14, fill }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = `M ${o[0] - r} ${o[1]} A ${r} ${r} 0 0 1 ${o[0] + r} ${o[1]}`;
  const p = ease(f, start, dur);
  const fade = 1 - ease(f, end - 7, 7);
  return (
    <>
      {fill && <path d={`${d} Z`} fill={fill} opacity={p * fade} />}
      {dash ? (
        <path d={d} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={p * fade} />
      ) : (
        <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={fade} />
      )}
    </>
  );
};

/** Text label centred on (x, y). */
const Lab: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; weight?: number; pulses?: number[]; children: React.ReactNode }> = ({ x, y, start = 0, end = INF, size = 52, color = INK, weight = 900, pulses = [], children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = 1 + 0.3 * Math.max(0, ...pulses.map((p) => pulse(f, p, 22)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${k})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Eq: React.FC<{ tex: string; x: number; y: number; start: number; end?: number; size?: number; color?: string }> = ({ tex, x, y, start, end = INF, size = 56, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const Row: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 56, color = INK, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.85, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const W = (t: string) => <span>{t}</span>;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, children }) => {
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
/** A pill whose parts show one by one. */
const SeqChip: React.FC<{ x: number; y: number; parts: Part[]; color: string; size?: number }> = ({ x, y, parts, color, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.08, pop(f, parts[0][1]))})`, transformOrigin: '0 50%', display: 'flex', gap: 14, background: color, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}>{t}</span>)}
    </div>
  );
};

// ---------- the figure (triangle + half circle) ----------
type Fx = { arc?: number; dia?: number; sq?: number; ab?: number; ac?: number };
const glow = (f: number, s: number | undefined) => (s === undefined ? 0 : pulse(f, s, 44));
const Fig: React.FC<{ g: Geo; arcFrom?: number; fx?: Fx; letters?: boolean; sqSize?: number; fill?: boolean }> = ({ g, arcFrom = -100, fx = {}, letters = true, sqSize = 28, fill = true }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, O, r } = g;
  const L = lp(g);
  const arcP = ease(f, arcFrom, 18);
  const arcD = `M ${O[0] - r} ${O[1]} A ${r} ${r} 0 0 1 ${O[0] + r} ${O[1]}`;
  const gl = (s: number | undefined, base = 0) => base + 0.9 * glow(f, s);
  return (
    <>
      <Svg>
        <polygon points={[A, B, Cc].map((p) => p.join(',')).join(' ')} fill={fill ? 'rgba(255,255,255,0.75)' : 'none'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`${arcD} Z`} fill={VT} opacity={arcP} />
        <line x1={O[0] - r} y1={O[1]} x2={O[0] + r} y2={O[1]} stroke={VIO} strokeWidth={8} opacity={arcP} />
        <path d={arcD} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arcP} />
        {glow(f, fx.arc) > 0.02 && <path d={arcD} fill="none" stroke={VIO} strokeWidth={26} strokeLinecap="round" opacity={gl(fx.arc) * 0.35} />}
        {glow(f, fx.dia) > 0.02 && <line x1={O[0] - r} y1={O[1]} x2={O[0] + r} y2={O[1]} stroke={VIO} strokeWidth={26} strokeLinecap="round" opacity={gl(fx.dia) * 0.35} />}
        {glow(f, fx.ab) > 0.02 && <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={GRN} strokeWidth={26} strokeLinecap="round" opacity={gl(fx.ab) * 0.35} />}
        {glow(f, fx.ac) > 0.02 && <line x1={A[0]} y1={A[1]} x2={Cc[0]} y2={Cc[1]} stroke={GRN} strokeWidth={26} strokeLinecap="round" opacity={gl(fx.ac) * 0.35} />}
        <RSq v={Cc} d1={[0, -1]} d2={[1, 0]} start={-100} s={sqSize * (1 + 0.45 * (fx.sq === undefined ? 0 : pulse(f, fx.sq, 30)))} />
      </Svg>
      {letters && (
        <>
          <Lab x={L.ltrA[0]} y={L.ltrA[1]} size={52}>A</Lab>
          <Lab x={L.ltrB[0]} y={L.ltrB[1]} size={52}>B</Lab>
          <Lab x={L.ltrC[0]} y={L.ltrC[1]} size={52}>C</Lab>
        </>
      )}
    </>
  );
};
const NotToScale: React.FC<{ x: number; y: number; start?: number; end?: number }> = ({ x, y, start = 0, end = INF }) => (
  <Lab x={x} y={y} size={48} weight={800} color="#6b7385" start={start} end={end}>not drawn to scale</Lab>
);

// ---------- question card, choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const Q = (s: string) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={s} size={48} /></span>;
const QCard: React.FC<{ x: number; y: number; w: number; start?: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x, y, w, start = 0, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      Right triangle {Q('ABC')} has {mk(m1, <>a right angle at {Q('C')}</>)}, {mk(m2, <>{Q('AC = 12')}, {Q('BC = 16')} and {Q('AB = 20')}</>)}. A semicircle has {mk(m3, <>its diameter on {Q('BC')}, with one end at {Q('C')}</>)}, and {mk(m4, <>its arc touches {Q('AB')}</>)}, as shown. What is the {mk(m5, 'radius')} of the semicircle?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Right triangle {Q('ABC')} has a right angle at {Q('C')}, {Q('AC = 12')}, {Q('BC = 9')} and {Q('AB = 15')}. A semicircle has its diameter on {Q('BC')}, with one end at {Q('C')}, and its arc touches {Q('AB')}. What is its radius?
    </div>
  );
};
const CH = ['4', '6', '8', '10', '12'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const Choices: React.FC<{ x: number; y: number; start?: number; pulses?: number[]; okAt?: number; bad?: Record<number, number>; gap?: number }> = ({ x, y, start = 0, pulses = [], okAt = INF, bad = {}, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i]);
        const ok = i === 1 && f >= okAt;
        const bd = bad[i] !== undefined && f >= bad[i];
        const gp = ok ? Math.min(1.12, pop(f, okAt)) : 1;
        return (
          <div key={i} style={{ background: ok ? OK : C.card, color: ok ? '#fff' : INK, border: `4px solid ${ok ? OK : bd ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})`, display: 'flex', gap: 12 }}>
            <span style={{ color: ok ? '#fff' : bd ? RED : C.muted }}>{LET[i]}</span>
            <span>{c}{ok ? ' ✓' : ''}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = lp(GP);
  return (
    <>
      <Fig g={GP} arcFrom={2} />
      <Lab x={L.ac[0]} y={L.ac[1]} start={0}>12</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]} start={0}>16</Lab>
      <Lab x={L.ab[0]} y={L.ab[1]} start={0}>20</Lab>
      <NotToScale x={480} y={290} start={4} />
      <Chip x={980} y={350} start={wd(scene, 0, 'talia', 0, 2)} color={VIO} size={56}>Talia's challenge</Chip>
      <Chip x={980} y={500} start={wd(scene, 0, 'radius', 0, 2)} color={GRN} soft size={56}>radius = ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = lp(GP);
  const pulses = [wd(scene, 4, 'four'), wd(scene, 4, 'six'), wd(scene, 4, 'eight'), wd(scene, 4, 'ten'), wd(scene, 4, 'twelve')];
  const rt = wd(scene, 0, 'right', 1);
  return (
    <>
      <Fig g={GP} fx={{ sq: rt, dia: wd(scene, 2, 'half'), arc: wd(scene, 2, 'arc') }} />
      <Lab x={L.ac[0]} y={L.ac[1]} pulses={[wd(scene, 1, 'twelve')]}>12</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]} pulses={[wd(scene, 1, 'sixteen')]}>16</Lab>
      <Lab x={L.ab[0]} y={L.ab[1]} pulses={[wd(scene, 1, 'twenty')]}>20</Lab>
      <NotToScale x={480} y={290} />
      <Chip x={340} y={680} start={0} color={GRN} soft size={48}>radius = ?</Chip>
      <QCard x={880} y={130} w={980} m1={rt} m2={wd(scene, 1, 'side')} m3={wd(scene, 2, 'sits')} m4={wd(scene, 2, 'arc')} m5={wd(scene, 3, 'radius')} />
      <Choices x={880} y={700} start={22} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = lp(GP);
  const cen = wd(scene, 0, 'center');
  const arc = wd(scene, 0, 'arc');
  return (
    <>
      <Fig g={GP} fx={{ ab: arc }} />
      <Lab x={L.ac[0]} y={L.ac[1]}>12</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]}>16</Lab>
      <Lab x={L.ab[0]} y={L.ab[1]}>20</Lab>
      <NotToScale x={480} y={290} />
      <Svg><Dot p={[GP.O[0], GP.O[1]]} color={GRN} r={12 + 6 * pulse(f, cen, 40)} start={cen} /></Svg>
      <Lab x={1000} y={160} size={56} color={INK} start={0}>What we know</Lab>
      <Chip x={880} y={230} start={cen} color={VIO} soft size={52}>center on side BC</Chip>
      <Chip x={880} y={340} start={arc} color={GRN} soft size={52}>arc touches side AB</Chip>
      <Chip x={880} y={450} start={wd(scene, 0, 'radius')} color={OK} size={52}>find: the radius</Chip>
      <Choices x={880} y={700} start={0} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => {
  const g = xfG(GP, 32, 180, 0.52);
  const L = lp(g);
  return (
    <>
      <Fig g={g} sqSize={16} />
      <Lab x={L.ac[0]} y={L.ac[1]}>12</Lab>
      <Lab x={L.bc[0] + 10} y={L.bc[1]}>16</Lab>
      <Lab x={L.ab[0] + 14} y={L.ab[1]}>20</Lab>
      <NotToScale x={262} y={280} />
      <QCard x={510} y={130} w={870} />
      <Choices x={400} y={725} gap={12} />
      <Countdown scene={scene} seconds={5} x={1630} y={590} tick={TICK} />
    </>
  );
};

// ---------- solution 1: equal tangents ----------
const Tangents: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 0, 26);
  const g = mixG(GP, GS, m);
  const L = lp(g);
  const O = GS.O;
  const rTop: Pt = [O[0], O[1] - GS.r];
  const oAt = wd(scene, 0, 'o');
  const rAt = wd(scene, 0, 'radius');
  const touch = wd(scene, 1, 'touches');
  const tDot = wd(scene, 2, 'point');
  const tLab = wd(scene, 2, 't');
  const pieces = wd(scene, 3, 'pieces', 1);
  const cAt = wd(scene, 3, 'c');
  const tAt = wd(scene, 3, 't');
  const twelve = wd(scene, 4, 'twelve');
  const ab20 = wd(scene, 5, 'twenty');
  const leaves = wd(scene, 5, 'leaves');
  const eight = wd(scene, 5, 'eight');
  const hide20 = twelve - 4;
  return (
    <>
      <Fig g={g} fx={{ ac: wd(scene, 1, 'side'), sq: wd(scene, 1, 'straight') }} />
      <Lab x={L.ac[0]} y={L.ac[1]}>12</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]}>16</Lab>
      <Lab x={L.ab[0]} y={L.ab[1]} end={hide20}>20</Lab>
      <NotToScale x={480} y={290} end={20} />
      {/* L1: center O and radius r */}
      <Svg>
        <Dot p={O} color={GRN} r={13} start={oAt} />
        <Seg a={O} b={rTop} color={GRN} w={9} start={rAt} dur={18} />
        {/* L2: AC touches only at C */}
        <Dot p={GS.C} color={RED} r={13} start={wd(scene, 1, 'only')} end={wd(scene, 1, 'only') + 70} />
        {/* L3: T */}
        <Dot p={TS} color={VIO} r={14} start={tDot} />
        {/* L4: AC and AT, matching ticks */}
        <Seg a={GS.A} b={GS.C} color={GRN} w={12} start={cAt} dur={14} />
        <Seg a={GS.A} b={TS} color={GRN} w={12} start={tAt} dur={14} />
        <Ticks a={GS.A} b={GS.C} start={pieces + 14} />
        <Ticks a={GS.A} b={TS} start={pieces + 24} />
        {/* L6: TB */}
        <Seg a={TS} b={GS.B} color={VIO} w={12} start={leaves} dur={16} dash="18 12" />
      </Svg>
      <Lab x={O[0]} y={O[1] + 58} start={oAt} color={GRN}>O</Lab>
      <Lab x={O[0] + 34} y={O[1] - 90} start={wd(scene, 0, 'r')} color={GRN}>r</Lab>
      <Lab x={TS[0] + 36} y={TS[1] - 38} start={tLab} color={VIO}>T</Lab>
      <Lab x={outer(GS.A, TS, 70)[0]} y={outer(GS.A, TS, 70)[1]} start={twelve}>12</Lab>
      <Lab x={outer(TS, GS.B, 54)[0]} y={outer(TS, GS.B, 54)[1]} start={eight} color={VIO}>8</Lab>
      {/* panel */}
      <Eq tex={T`AC \perp \text{diameter}`} x={860} y={190} start={wd(scene, 1, 'straight')} />
      <Chip x={860} y={280} start={wd(scene, 1, 'touches')} color={GRN} soft size={52}>touches only at C</Chip>
      <Chip x={860} y={400} start={wd(scene, 3, 'touching')} color={GRN} soft size={52}>tangents from A are equal</Chip>
      <Row x={860} y={520} parts={[[T`AT = AC =`, wd(scene, 4, 'a')], [T`12`, twelve]]} lastColor={GRN} />
      <Row x={860} y={620} parts={[[T`TB = 20 -`, ab20], [T`12 =`, wd(scene, 5, 'twelve')], [T`8`, eight]]} lastColor={VIO} />
    </>
  );
};

// ---------- solution 1: Pythagoras ----------
const Pythag: SceneComponent = ({ scene }) => {
  const L = lp(GS);
  const O = GS.O;
  const L7 = at(scene, 6);
  const L8 = at(scene, 7);
  const end7 = lineEnd(scene, 6);
  const six = wd(scene, 6, 'six', 0, 2);
  const radius = wd(scene, 0, 'radius');
  const tri = wd(scene, 0, 'triangle');
  const sixteen = wd(scene, 1, 'sixteen');
  const ten = wd(scene, 7, 'ten');
  const canc = wd(scene, 4, 'cancels');
  const cross = T`\textcolor{#ef4343}{\cancel{r^2}}`;
  const rows0 = L8 - 4;
  const OT = TS;
  return (
    <>
      <Svg>
        <Poly pts={[O, TS, GS.B]} fill={VT2} start={tri} />
      </Svg>
      <Fig g={GS} />
      <Lab x={L.ac[0]} y={L.ac[1]}>12</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]} end={sixteen - 4} pulses={[sixteen - 10]}>16</Lab>
      <Lab x={(GS.C[0] + O[0]) / 2} y={O[1] + 58} start={sixteen - 6} color={GRN}>r</Lab>
      <Lab x={L.ab[0]} y={L.ab[1]}>20</Lab>
      <Svg>
        <Seg a={O} b={[O[0], O[1] - GS.r]} color={GRN} w={9} start={-50} end={radius + 6} op={0.8} />
        <Dot p={O} color={GRN} r={13} start={-50} />
        <Dot p={TS} color={VIO} r={14} start={-50} />
        <Seg a={O} b={OT} color={GRN} w={10} start={radius} dur={18} />
        <RSq v={TS} d1={unit(TS, O)} d2={unit(TS, GS.B)} start={wd(scene, 0, 'right', 0, 4)} s={26} />
      </Svg>
      <Lab x={O[0]} y={O[1] + 58} color={GRN}>O</Lab>
      <Lab x={TS[0] + 36} y={TS[1] - 38} color={VIO}>T</Lab>
      <Lab x={outer(O, OT, 46)[0]} y={outer(O, OT, 46)[1]} start={wd(scene, 1, 'r')} end={L7} color={GRN}>r</Lab>
      <Lab x={outer(O, OT, 46)[0]} y={outer(O, OT, 46)[1]} start={six} color={OK}>6</Lab>
      <Lab x={outer(TS, GS.B, 54)[0]} y={outer(TS, GS.B, 54)[1]} start={wd(scene, 1, 'eight')} color={VIO}>8</Lab>
      <Lab x={(O[0] + GS.B[0]) / 2} y={O[1] + 58} start={sixteen} end={ten}>
        <Tex tex={T`16 - r`} size={56} />
      </Lab>
      <Lab x={(O[0] + GS.B[0]) / 2} y={O[1] + 58} start={ten} color={VIO}>10</Lab>
      {/* panel */}
      <Choices x={860} y={122} okAt={six} />
      <Row x={860} y={225} end={rows0} parts={[[T`(16 - r)^2`, wd(scene, 2, 'sixteen')], [T`= r^2 +`, wd(scene, 2, 'equals')], [T`8^2`, wd(scene, 2, 'plus', 0, 2)]]} />
      <Eq tex={T`(16 - r)^2 = r^2 + 64`} x={860} y={310} start={wd(scene, 2, 'sixty-four')} end={rows0} />
      <Row x={860} y={410} end={canc} parts={[[T`256`, wd(scene, 3, 'two')], [T`{}- 32r`, wd(scene, 3, 'thirty-two')], [T`{}+ r^2`, wd(scene, 3, 'plus')], [T`= r^2 + 64`, wd(scene, 3, 'squared')]]} />
      <Eq tex={T`256 - 32r + ${cross} = ${cross} + 64`} x={860} y={410} start={canc} end={rows0} />
      <Eq tex={T`256 - 32r = 64`} x={860} y={500} start={wd(scene, 4, 'sides')} end={rows0} />
      <Row x={860} y={590} end={rows0} parts={[[T`32r =`, wd(scene, 4, 'thirty-two')], [T`192`, wd(scene, 4, 'ninety-two')]]} />
      <Chip x={1230} y={590} start={wd(scene, 5, 'divide')} end={rows0} color={GRN} soft size={52}>÷ 32</Chip>
      <Eq tex={T`r = 6`} x={860} y={690} start={six} size={96} color={OK} />
      <Row x={860} y={225} end={INF} parts={[[T`6^2`, wd(scene, 7, 'six')], [T`{}+ 8^2`, wd(scene, 7, 'eight')], [T`{}= 10^2`, wd(scene, 7, 'ten', 1)]]} />
      <Confetti x={1560} y={560} start={end7} seed={5} />
      <Chime start={end7} />
    </>
  );
};

// ---------- solution 2: split the area ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = lp(GS);
  const O = GS.O;
  const A = GS.A, B = GS.B, Cc = GS.C;
  const draw = wd(scene, 0, 'draw');
  const split = wd(scene, 0, 'splitting');
  return (
    <>
      <Svg>
        <Poly pts={[A, Cc, O]} fill={GT} start={split} />
        <Poly pts={[A, O, B]} fill={VT2} start={split} />
      </Svg>
      <Fig g={GS} />
      <Svg>
        <Dot p={O} color={GRN} r={13} start={-50} />
        <Dot p={TS} color={VIO} r={14} start={-50} />
        <Seg a={O} b={TS} color={GRN} w={10} start={-50} />
        <Seg a={A} b={O} color={GRN} w={9} start={draw} dur={22} />
        <RSq v={TS} d1={unit(TS, O)} d2={unit(TS, B)} start={wd(scene, 2, 'height')} s={26} />
        <Poly pts={[A, B, Cc]} fill="none" stroke={OK} w={12} start={wd(scene, 4, 'whole')} end={at(scene, 5, 0.6)} />
      </Svg>
      <Lab x={O[0]} y={O[1] + 58} color={GRN}>O</Lab>
      <Lab x={TS[0] + 36} y={TS[1] - 38} color={VIO}>T</Lab>
      <Lab x={L.ac[0]} y={L.ac[1]} pulses={[wd(scene, 1, 'twelve')]}>12</Lab>
      <Lab x={L.ab[0]} y={L.ab[1]} pulses={[wd(scene, 2, 'twenty')]}>20</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]} pulses={[wd(scene, 4, 'sixteen')]}>16</Lab>
      <Lab x={(Cc[0] + O[0]) / 2} y={Cc[1] + 58} start={wd(scene, 1, 'r')} color={GRN}>r</Lab>
      <Lab x={outer(O, TS, 46)[0]} y={outer(O, TS, 46)[1]} start={wd(scene, 2, 'radius')} color={GRN}>r</Lab>
      {/* panel */}
      <Row x={860} y={92} parts={[[T`\dfrac{1}{2} \times 12`, wd(scene, 1, 'twelve')], [T`{}\times r`, wd(scene, 1, 'r')], [T`= 6r`, wd(scene, 1, 'six')]]} />
      <Row x={860} y={257} parts={[[T`\dfrac{1}{2} \times 20`, wd(scene, 2, 'twenty')], [T`{}\times r`, wd(scene, 2, 'radius')], [T`= 10r`, wd(scene, 2, 'ten')]]} />
      <Row x={860} y={422} parts={[[T`6r + 10r`, wd(scene, 3, 'two')], [T`= 16r`, wd(scene, 3, 'sixteen')]]} />
      <Row x={860} y={504} parts={[[T`\dfrac{1}{2} \times`, wd(scene, 4, 'one')], [T`12`, wd(scene, 4, 'twelve')], [T`{}\times 16`, wd(scene, 4, 'sixteen')], [T`= 96`, wd(scene, 4, 'ninety-six')]]} />
      <Row x={860} y={669} parts={[[T`16r =`, wd(scene, 5, 'sixteen')], [T`96`, wd(scene, 5, 'ninety-six')]]} />
      <Eq tex={T`r = 6`} x={1330} y={669} start={wd(scene, 5, 'six')} size={72} color={OK} />
      <Chip x={860} y={760} start={wd(scene, 6, 'radius')} color={VIO} size={48}>radius = height in two triangles</Chip>
    </>
  );
};

// ---------- common traps ----------
const TrapCard: React.FC<{ from: number; to: number; title: string; note: string; noteAt: number }> = ({ from, to, title, note, noteAt }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const o = ease(f, from, 8) * (1 - ease(f, to - 8, 8));
  return (
    <div style={{ position: 'absolute', left: 860, top: 225, width: 1000, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, padding: '10px 36px 14px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      <Tex tex={title} size={60} />
      <div style={{ fontSize: 50, fontWeight: 800, color: RED, opacity: ease(f, noteAt, 10), lineHeight: 1.2 }}>{note}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = lp(GS);
  const A = GS.A, B = GS.B, Cc = GS.C;
  const s = (i: number) => at(scene, i);
  // inset (same triangle at 18 px per unit, bottom-left at IC)
  const k = 18;
  const IC: Pt = [1330, 770];
  const iA: Pt = [IC[0], IC[1] - 12 * k], iB: Pt = [IC[0] + 16 * k, IC[1]];
  const mid: Pt = [IC[0] + 8 * k, IC[1] - 6 * k];
  const inc: Pt = [IC[0] + 4 * k, IC[1] - 4 * k];
  const touches: Pt[] = [[IC[0], inc[1]], [inc[0], IC[1]], mp(iA, iB, 0.4)];
  const circ = (c: Pt, r: number, color: string, start: number, end: number, dash?: string) => <FullCircle c={c} r={r} color={color} start={start} end={end} dash={dash} />;
  return (
    <>
      <Svg>
        <Dot p={TS} color={VIO} r={14} start={-50} />
        <Seg a={TS} b={B} color={RED} w={14} start={wd(scene, 0, 'piece')} end={s(1)} />
        <UpperArc o={[440, 740]} r={240} color={RED} dash="22 14" start={wd(scene, 1, 'covered')} end={s(2)} dur={24} />
        <Seg a={A} b={Cc} color={RED} w={14} start={wd(scene, 2, 'side')} end={s(3)} />
      </Svg>
      <Fig g={GS} />
      <Lab x={L.ac[0]} y={L.ac[1]}>12</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]}>16</Lab>
      <Lab x={TS[0] + 36} y={TS[1] - 38} color={VIO}>T</Lab>
      <Lab x={outer(TS, B, 54)[0]} y={outer(TS, B, 54)[1]} start={wd(scene, 0, 'eight')} end={s(1)} color={RED}>8</Lab>
      <Choices x={860} y={122} okAt={-50} bad={{ 2: wd(scene, 0, 'eight'), 4: wd(scene, 2, 'twelve'), 3: wd(scene, 3, 'ten'), 0: wd(scene, 5, 'four') }} />
      <TrapCard from={s(0) + 10} to={s(1)} title={T`\text{C: }8 = TB`} note="a tangent length, not a radius" noteAt={wd(scene, 0, 'tangent')} />
      <TrapCard from={s(1) + 4} to={s(2)} title={T`\dfrac{16}{2} = 8`} note="covers all of BC: cuts through AB" noteAt={wd(scene, 1, 'arc')} />
      <TrapCard from={s(2) + 4} to={s(3)} title={T`\text{E: }12 = AC`} note="a tangent piece" noteAt={wd(scene, 2, 'tangent')} />
      <TrapCard from={s(3) + 4} to={s(4)} title={T`\text{D: }20 \div 2 = 10`} note="half of AB" noteAt={wd(scene, 3, 'halved')} />
      <TrapCard from={s(4) + 4} to={s(5)} title={T`\text{D: }10`} note="circle through all three corners" noteAt={wd(scene, 4, 'through')} />
      <TrapCard from={s(5) + 4} to={s(6)} title={T`\text{A: }4`} note="circle touching all three sides" noteAt={wd(scene, 5, 'touches')} />
      <TrapCard from={s(6) + 4} to={INF} title={T`\text{a different circle}`} note="ours has its center on BC" noteAt={wd(scene, 6, 'ours')} />
      {/* insets */}
      <Svg>
        <Poly pts={[iA, iB, IC]} fill="rgba(255,255,255,0.8)" stroke={INK} start={s(4) + 6} end={INF} w={5} />
        {circ(mid, 10 * k, RED, wd(scene, 4, 'through'), s(5))}
        {circ(inc, 4 * k, RED, wd(scene, 5, 'touches'), INF, '16 10')}
        {touches.map((p, i) => <Dot key={i} p={p} color={RED} r={9} start={wd(scene, 5, 'sides') + i * 5} />)}
        <UpperArc o={[IC[0] + 6 * k, IC[1]]} r={6 * k} color={VIO} start={wd(scene, 6, 'ours')} dur={20} fill={VT} />
      </Svg>
    </>
  );
};
const FullCircle: React.FC<{ c: Pt; r: number; color: string; start: number; end: number; dash?: string }> = ({ c, r, color, start, end, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={7} strokeDasharray={dash} opacity={ease(f, start, 12) * (1 - ease(f, end - 7, 7))} />;
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = lp(GVP);
  const twelve = wd(scene, 0, 'twelve');
  const nine = wd(scene, 0, 'nine');
  const fifteen = wd(scene, 0, 'fifteen');
  return (
    <>
      <Fig g={GVP} />
      <Lab x={L.ac[0]} y={L.ac[1]} start={twelve}>12</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]} start={nine}>9</Lab>
      <Lab x={L.ab[0]} y={L.ab[1]} start={fifteen}>15</Lab>
      <NotToScale x={510} y={560} />
      <Chip x={900} y={190} start={twelve} color={VIO} soft size={60}><Tex tex={T`AC = 12`} size={60} color={VIO} /></Chip>
      <Chip x={900} y={315} start={nine} color={VIO} soft size={60}><Tex tex={T`BC = 9`} size={60} color={VIO} /></Chip>
      <Chip x={900} y={440} start={fifteen} color={VIO} soft size={60}><Tex tex={T`AB = 15`} size={60} color={VIO} /></Chip>
      <Chip x={900} y={600} start={wd(scene, 1, 'radius')} color={GRN} size={72}>radius = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = xfG(GVP, 0, 250, 0.6);
  const L = lp(g);
  return (
    <>
      <Fig g={g} sqSize={16} />
      <Lab x={L.ac[0]} y={L.ac[1]}>12</Lab>
      <Lab x={L.bc[0] + 10} y={L.bc[1]}>9</Lab>
      <Lab x={L.ab[0] + 14} y={L.ab[1] - 6}>15</Lab>
      <VCard x={450} y={150} w={920} />
      <Countdown scene={scene} seconds={5} x={1630} y={590} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mixG(GVP, GVS, ease(f, 0, 26));
  const L = lp(g);
  const O = GVS.O, A = GVS.A, B = GVS.B;
  const end5 = lineEnd(scene, 4);
  const at12 = wd(scene, 0, 'twelve');
  const three = wd(scene, 0, 'three');
  const nine = wd(scene, 1, 'nine');
  const five = wd(scene, 5, 'five');
  const cross = T`\textcolor{#ef4343}{\cancel{r^2}}`;
  const mt = (x: number) => Math.max(26, x);
  return (
    <>
      <Svg>
        <Poly pts={[O, TV, B]} fill={VT2} start={wd(scene, 1, 'then')} />
      </Svg>
      <Fig g={g} />
      <Lab x={L.ac[0]} y={L.ac[1]}>12</Lab>
      <Lab x={L.ab[0]} y={L.ab[1]} end={at12 - 4}>15</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]} end={nine}>9</Lab>
      <Svg>
        <Dot p={TV} color={VIO} r={14} start={mt(wd(scene, 0, 'tangents', 0, 10))} />
        <Seg a={A} b={GVS.C} color={GRN} w={12} start={mt(wd(scene, 0, 'tangents', 0, 6))} dur={14} />
        <Seg a={A} b={TV} color={GRN} w={12} start={mt(wd(scene, 0, 'a'))} dur={14} />
        <Ticks a={A} b={GVS.C} start={mt(wd(scene, 0, 'a', 0, 10))} />
        <Ticks a={A} b={TV} start={mt(wd(scene, 0, 'a', 0, 16))} />
        <Seg a={TV} b={B} color={VIO} w={12} start={mt(wd(scene, 0, 'so'))} dur={14} dash="18 12" />
        <Dot p={O} color={GRN} r={13} start={wd(scene, 1, 'then')} />
        <Seg a={O} b={TV} color={GRN} w={10} start={wd(scene, 1, 'then')} dur={16} />
        <RSq v={TV} d1={unit(TV, O)} d2={unit(TV, B)} start={wd(scene, 1, 'then', 0, 10)} s={22} />
      </Svg>
      <Lab x={TV[0] + 36} y={TV[1] - 38} start={mt(wd(scene, 0, 'tangents', 0, 10))} color={VIO}>T</Lab>
      <Lab x={O[0] - 52} y={O[1] + 58} start={wd(scene, 1, 'then')} color={GRN}>O</Lab>
      <Lab x={outer(A, TV, 70)[0]} y={outer(A, TV, 70)[1]} start={mt(at12)} color={GRN}>12</Lab>
      <Lab x={outer(TV, B, 54)[0]} y={outer(TV, B, 54)[1]} start={mt(three)} color={VIO}>3</Lab>
      <Lab x={outer(O, TV, 46)[0]} y={outer(O, TV, 46)[1]} start={wd(scene, 1, 'r')} end={end5} color={GRN}>r</Lab>
      <Lab x={outer(O, TV, 46)[0]} y={outer(O, TV, 46)[1]} start={end5} color={OK}>4</Lab>
      <Lab x={(O[0] + B[0]) / 2} y={O[1] + 58} start={nine} end={five} >
        <Tex tex={T`9 - r`} size={56} />
      </Lab>
      <Lab x={(O[0] + B[0]) / 2} y={O[1] + 58} start={five} color={VIO}>5</Lab>
      {/* panel */}
      <Eq tex={T`AT = 12`} x={860} y={120} start={at12} />
      <Row x={860} y={200} parts={[[T`TB = 15 \;-\;`, wd(scene, 0, 'fifteen')], [T`12 =`, wd(scene, 0, 'twelve', 1)], [T`3`, three]]} lastColor={VIO} />
      <Row x={860} y={285} parts={[[T`(9 - r)^2`, nine], [T`= r^2`, wd(scene, 1, 'equals')], [T`{}+ 9`, wd(scene, 1, 'nine', 1)]]} />
      <Row x={860} y={375} parts={[[T`81 - 18r`, wd(scene, 2, 'expand')], [T`{}+ ${cross}`, wd(scene, 2, 'cancels')], [T`= ${cross} + 9`, wd(scene, 2, 'cancels', 0, 10)]]} />
      <Eq tex={T`81 - 18r = 9`} x={860} y={460} start={wd(scene, 2, 'equals')} />
      <Row x={860} y={545} parts={[[T`18r =`, wd(scene, 2, 'eighteen', 1)], [T`72`, wd(scene, 2, 'seventy-two')]]} />
      <Chip x={1230} y={545} start={wd(scene, 3, 'radius')} color={GRN} soft size={52}>÷ 18</Chip>
      <Eq tex={T`r = 4`} x={860} y={625} start={wd(scene, 4, 'four', 0, 2)} size={90} color={OK} />
      <SeqChip x={860} y={755} color={GRN} size={56} parts={[['3', wd(scene, 5, 'three')], ['· 4', wd(scene, 5, 'four')], ['· 5', wd(scene, 5, 'five', 1)]]} />
      <Confetti x={1620} y={560} start={end5} seed={7} />
      <Chime start={end5} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const O = GS.O, B = GS.B, A = GS.A, Cc = GS.C;
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const one = wd(scene, 0, 'two');
  return (
    <>
      <Svg>
        <Poly pts={[O, TS, B]} fill={VT2} start={wd(scene, 1, 'leftover')} />
      </Svg>
      <Fig g={GS} />
      <Svg>
        <Dot p={O} color={GRN} r={13} start={-50} />
        <Dot p={TS} color={VIO} r={14} start={-50} />
        <Seg a={A} b={Cc} color={GRN} w={12} start={one} dur={14} />
        <Seg a={A} b={TS} color={GRN} w={12} start={one + 10} dur={14} />
        <Ticks a={A} b={Cc} start={one + 14} />
        <Ticks a={A} b={TS} start={one + 24} />
        <Seg a={O} b={TS} color={GRN} w={10} start={wd(scene, 1, 'radius')} dur={14} />
        <Seg a={TS} b={B} color={VIO} w={12} start={wd(scene, 1, 'leftover')} dash="18 12" />
        <RSq v={TS} d1={unit(TS, O)} d2={unit(TS, B)} start={wd(scene, 1, 'right')} s={26} />
      </Svg>
      <Lab x={O[0]} y={O[1] + 58} color={GRN}>O</Lab>
      <Lab x={TS[0] + 36} y={TS[1] - 38} color={VIO}>T</Lab>
      <Lab x={1370} y={300} size={64} start={wd(scene, 0, 'two')} end={L2}>
        <div style={{ width: 960, whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.25 }}>Tangent pieces from one point are <span style={{ color: GRN }}>equal</span></div>
      </Lab>
      <Lab x={1370} y={300} size={64} start={wd(scene, 1, 'so')} end={L3 + 300}>
        <div style={{ width: 960, whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.25 }}>leftover piece + radius → <span style={{ color: VIO, whiteSpace: 'nowrap' }}>right triangle</span></div>
      </Lab>
      <SignOff start={at(scene, 2, 0.1)} text="Until the next triangle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-tangents': Tangents,
  'sol1-pythag': Pythag,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the flat off-scale triangle (GP) with the glowing half circle. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Prove', 'Talia', <span key="w" style={{ color: RED }}>Wrong</span>]}>
    <svg width={800} height={385} viewBox="50 230 1040 500">
      <defs>
        <filter id="gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <polygon points="180,342 1050,500 180,500" fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 180 500 A 131.9 131.9 0 0 1 443.8 500 Z" fill="rgba(123,97,255,0.25)" />
      <path d="M 180 500 A 131.9 131.9 0 0 1 443.8 500" fill="none" stroke={VIO} strokeWidth={22} filter="url(#gl)" opacity={0.8} />
      <path d="M 180 500 A 131.9 131.9 0 0 1 443.8 500" fill="none" stroke={VIO} strokeWidth={13} strokeLinecap="round" />
      <line x1="180" y1="500" x2="443.8" y2="500" stroke={VIO} strokeWidth={13} />
      <line x1="311.9" y1="500" x2="405.2" y2="406.7" stroke={GRN} strokeWidth={12} strokeLinecap="round" />
      <circle cx="311.9" cy="500" r="12" fill={GRN} />
      <polyline points="180,470 210,470 210,500" fill="none" stroke={INK} strokeWidth={7} />
      <text x="156" y="448" fontSize="76" fontWeight="900" fill={INK} textAnchor="end">12</text>
      <text x="615" y="590" fontSize="76" fontWeight="900" fill={INK} textAnchor="middle">16</text>
      <text x="740" y="390" fontSize="76" fontWeight="900" fill={INK} textAnchor="middle">20</text>
      <rect x="210" y="545" width="204" height="86" rx="43" fill={GRN} />
      <text x="312" y="607" fontSize="64" fontWeight="900" fill="#fff" textAnchor="middle">r = ?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
