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

export const SLUG = '2026-12-24-half-circle-brushes-ab';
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
// pre-pause figures are OFF SCALE on purpose (flat, so the arc ends well short of B), the solution figures are true scale (60 px per unit; variant 15)
const GP: Geo = { C: [200, 750], A: [200, 580], B: [740, 750], O: [324.7, 750], r: 124.7, aOff: [-44, -34], bcOff: 0 };
const GS: Geo = { C: [200, 740], A: [200, 380], B: [680, 740], O: [380, 740], r: 180, aOff: [-44, -34], bcOff: 0 };
const BC8: Pt = [540, 796]; // "BC = 8" once O is on the figure (a bare 8 there reads as OB = 8)
const AB10: Pt = [566, 488]; // "AB = 10" (a bare 10 sits over AT)
const GVP: Geo = { C: [240, 740], A: [240, 620], B: [780, 740], O: [336.3, 740], r: 96.3, aOff: [-44, -34], bcOff: 0 };
const GVS: Geo = { C: [240, 740], A: [240, 380], B: [510, 740], O: [360, 740], r: 120, aOff: [-44, -34], bcOff: 70 };
const TS: Pt = [488, 596]; // touch point, main question (AT = 6 units = 360 px)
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
      Right triangle {Q('ABC')} has {mk(m1, <>its right angle at {Q('C')}</>)}, with {mk(m2, <>{Q('AC = 6')} and {Q('CB = 8')}</>)}. A semicircle has {mk(m3, <>its diameter along {Q('CB')}, with one end of the diameter at {Q('C')}</>)}, and {mk(m4, <>it touches side {Q('AB')}</>)}, as shown. What is the {mk(m5, 'radius')} of the semicircle?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Right triangle {Q('ABC')} has its right angle at {Q('C')}, with {Q('AC = 24')}, {Q('BC = 18')} and {Q('AB = 30')}. A semicircle has its diameter on {Q('BC')}, with one end at {Q('C')}, and its arc touches {Q('AB')}. What is its radius?
    </div>
  );
};
const CH = ['2', '3', '4', '5', '6'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const Choices: React.FC<{ x: number; y: number; start?: number; pulses?: number[]; okAt?: number; bad?: Record<number, [number, number]>; gap?: number }> = ({ x, y, start = 0, pulses = [], okAt = INF, bad = {}, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i]);
        const ok = i === 1 && f >= okAt;
        const bd = bad[i] !== undefined && f >= bad[i][0] && f < bad[i][1];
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
  const g = xfG(GP, -100, -750, 2);
  const L = lp(g);
  return (
    <>
      <Fig g={g} arcFrom={wd(scene, 0, 'half')} fx={{ ab: wd(scene, 0, 'brushes') }} />
      <Lab x={L.ac[0]} y={L.ac[1]}>6</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]}>8</Lab>
      <NotToScale x={1160} y={300} />
      <Chip x={1010} y={370} start={wd(scene, 0, 'circle', 0, 14)} color={GRN} soft size={56}>radius = ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = lp(GP);
  const pulses = ['two', 'three', 'four', 'five', 'six'].map((w) => wd(scene, 4, w));
  const rt = wd(scene, 0, 'right', 1);
  return (
    <>
      <Fig g={GP} fx={{ sq: rt, dia: wd(scene, 2, 'half'), arc: wd(scene, 2, 'arc') }} />
      <Lab x={L.ac[0]} y={L.ac[1]} pulses={[wd(scene, 1, 'six')]}>6</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]} pulses={[wd(scene, 1, 'eight')]}>8</Lab>
      <NotToScale x={480} y={470} />
      <Chip x={330} y={330} start={0} color={GRN} soft size={48}>radius = ?</Chip>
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
  const rad = wd(scene, 0, 'radius');
  return (
    <>
      <Fig g={GP} fx={{ dia: cen, ab: arc }} />
      <Lab x={L.ac[0]} y={L.ac[1]}>6</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]}>8</Lab>
      <NotToScale x={480} y={470} />
      <Svg><Dot p={GP.O} color={GRN} r={12 + 6 * pulse(f, cen, 40)} start={cen} /></Svg>
      <Chip x={330} y={330} start={-50} color={GRN} soft size={48}>radius = ?</Chip>
      <QCard x={880} y={130} w={980} start={-50} m3={cen} m4={arc} m5={rad} />
      <Choices x={880} y={700} start={-50} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => {
  const g = xfG(GP, 10, 315, 0.6);
  const L = lp(g);
  return (
    <>
      <Fig g={g} sqSize={16} />
      <Lab x={L.ac[0]} y={L.ac[1]}>6</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]}>8</Lab>
      <NotToScale x={780} y={790} />
      <QCard x={330} y={130} w={1040} />
      <Choices x={530} y={640} gap={12} />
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
  const tDot = wd(scene, 3, 'point');
  const tLab = wd(scene, 3, 't');
  const pieces = wd(scene, 4, 'pieces', 1);
  const cAt = wd(scene, 4, 'c');
  const tAt = wd(scene, 4, 'a', 2); // "A T"
  const ten = wd(scene, 1, 'ten');
  const six = wd(scene, 5, 'six');
  const leaves = wd(scene, 5, 'leaves');
  const four = wd(scene, 5, 'four');
  return (
    <>
      <Fig g={g} fx={{ ac: wd(scene, 2, 'side'), sq: wd(scene, 2, 'straight') }} />
      <Lab x={L.ac[0]} y={L.ac[1]} pulses={[wd(scene, 1, 'thirty-six')]}>6</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]} end={oAt + 4}>8</Lab>
      <Lab x={BC8[0]} y={BC8[1]} start={oAt} pulses={[wd(scene, 1, 'sixty-four')]}>BC = 8</Lab>
      <Lab x={AB10[0]} y={AB10[1]} start={ten} end={four - 4}>AB = 10</Lab>
      <NotToScale x={780} y={560} end={20} />
      {/* L1: center O and radius r */}
      <Svg>
        <Dot p={O} color={GRN} r={13} start={oAt} />
        <Seg a={O} b={rTop} color={GRN} w={9} start={rAt} dur={18} />
        {/* L3: AC touches only at C */}
        <Dot p={GS.C} color={GRN} r={15} start={wd(scene, 2, 'only')} end={wd(scene, 2, 'only') + 70} />
        {/* L4: T */}
        <Dot p={TS} color={VIO} r={14} start={tDot} />
        {/* L5: AC and AT, matching ticks */}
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
      <Lab x={outer(GS.A, TS, 70)[0]} y={outer(GS.A, TS, 70)[1]} start={six}>6</Lab>
      <Lab x={outer(TS, GS.B, 54)[0]} y={outer(TS, GS.B, 54)[1]} start={four} color={VIO}>4</Lab>
      {/* panel */}
      <Eq tex={T`6^2 + 8^2 = AB^2`} x={860} y={115} start={wd(scene, 1, 'pythagoras')} />
      <Row x={860} y={195} parts={[[T`36`, wd(scene, 1, 'thirty-six')], [T`{+}\:64`, wd(scene, 1, 'plus')], [T`= 100`, wd(scene, 1, 'one')]]} />
      <Row x={860} y={275} parts={[[T`AB =`, wd(scene, 1, 'a')], [T`10`, ten]]} />
      <Eq tex={T`AC \perp \text{diameter}`} x={860} y={355} start={wd(scene, 2, 'straight')} />
      <Chip x={860} y={440} start={wd(scene, 2, 'touches')} color={GRN} soft size={52}>touches only at C</Chip>
      <Chip x={860} y={545} start={wd(scene, 4, 'touching')} color={GRN} soft size={52}>tangents from A are equal</Chip>
      <Row x={860} y={660} parts={[[T`AT = AC`, wd(scene, 5, 'a')], [T`= 6`, six]]} lastColor={GRN} />
      <Row x={860} y={745} parts={[[T`TB = 10`, wd(scene, 5, 'ten')], [T`{-}\:6`, wd(scene, 5, 'minus')], [T`= 4`, four]]} lastColor={VIO} />
    </>
  );
};

// ---------- solution 1: Pythagoras ----------
const Pythag: SceneComponent = ({ scene }) => {
  const L = lp(GS);
  const O = GS.O;
  const L8 = at(scene, 7);
  const end7 = lineEnd(scene, 6);
  const three = wd(scene, 6, 'three', 0, 2);
  const radius = wd(scene, 0, 'radius');
  const tri = wd(scene, 0, 'triangle');
  const eight = wd(scene, 1, 'eight');
  const five = wd(scene, 7, 'five');
  const canc = wd(scene, 4, 'cancels');
  const cross = T`\textcolor{#ef4343}{\cancel{r^2}}`;
  const rows0 = L8 - 4;
  const OT = TS;
  return (
    <>
      {/* first = behind the rows, so no piece covers a number */}
      <Confetti x={1640} y={600} start={end7} seed={5} />
      <Svg>
        <Poly pts={[O, TS, GS.B]} fill={VT2} start={tri} />
      </Svg>
      <Fig g={GS} />
      <Lab x={L.ac[0]} y={L.ac[1]}>6</Lab>
      <Lab x={BC8[0]} y={BC8[1]} end={eight + 3} pulses={[eight - 10]}>BC = 8</Lab>
      <Lab x={(GS.C[0] + O[0]) / 2} y={O[1] + 58} start={eight + 3} color={GRN}>r</Lab>
      <Lab x={outer(GS.A, TS, 70)[0]} y={outer(GS.A, TS, 70)[1]}>6</Lab>
      <Svg>
        <Seg a={O} b={[O[0], O[1] - GS.r]} color={GRN} w={9} start={-50} end={radius + 6} op={0.8} />
        <Dot p={O} color={GRN} r={13} start={-50} />
        <Dot p={TS} color={VIO} r={14} start={-50} />
        <Seg a={O} b={OT} color={GRN} w={10} start={radius} dur={18} />
        <RSq v={TS} d1={unit(TS, O)} d2={unit(TS, GS.B)} start={wd(scene, 0, 'right', 0, 4)} s={26} />
      </Svg>
      <Lab x={O[0]} y={O[1] + 58} color={GRN}>O</Lab>
      <Lab x={TS[0] + 36} y={TS[1] - 38} color={VIO}>T</Lab>
      <Lab x={outer(O, OT, 46)[0]} y={outer(O, OT, 46)[1]} start={wd(scene, 1, 'r')} end={three + 4} color={GRN}>r</Lab>
      <Lab x={outer(O, OT, 46)[0]} y={outer(O, OT, 46)[1]} start={three} color={OK}>3</Lab>
      <Lab x={outer(TS, GS.B, 54)[0]} y={outer(TS, GS.B, 54)[1]} start={wd(scene, 1, 'four')} color={VIO}>4</Lab>
      <Lab x={(O[0] + GS.B[0]) / 2} y={O[1] + 58} start={eight} end={five + 4}>
        <Tex tex={T`8 - r`} size={56} />
      </Lab>
      <Lab x={(O[0] + GS.B[0]) / 2} y={O[1] + 58} start={five} color={VIO}>5</Lab>
      {/* panel */}
      <Choices x={860} y={122} okAt={three} />
      <Row x={860} y={225} end={rows0} parts={[[T`(8 - r)^2`, wd(scene, 2, 'eight')], [T`= r^2`, wd(scene, 2, 'equals')], [T`{+}\:4^2`, wd(scene, 2, 'plus')]]} />
      <Eq tex={T`(8 - r)^2 = r^2 + 16`} x={860} y={310} start={wd(scene, 2, 'sixteen', 0, 8)} end={rows0} />
      <Row x={860} y={410} end={canc} parts={[[T`64`, wd(scene, 3, 'sixty-four')], [T`{-}\:16r`, wd(scene, 3, 'sixteen')], [T`{+}\:r^2`, wd(scene, 3, 'plus')], [T`= r^2 + 16`, wd(scene, 3, 'squared', 0, 8)]]} />
      <Eq tex={T`64 - 16r + ${cross} = ${cross} + 16`} x={860} y={410} start={canc - 7} end={rows0} />
      <Eq tex={T`64 - 16r = 16`} x={860} y={500} start={wd(scene, 4, 'sides')} end={rows0} />
      <Row x={860} y={590} end={rows0} parts={[[T`16r =`, wd(scene, 4, 'sixteen')], [T`48`, wd(scene, 4, 'forty-eight')]]} />
      <Chip x={1230} y={580} start={wd(scene, 5, 'divide')} end={rows0} color={GRN} soft size={52}>÷ 16</Chip>
      <Eq tex={T`r = 3`} x={860} y={690} start={three} size={96} color={OK} />
      <Row x={860} y={225} parts={[[T`3^2`, wd(scene, 7, 'three')], [T`{+}\:4^2`, wd(scene, 7, 'four')], [T`= 5^2`, wd(scene, 7, 'five', 1)]]} />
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
        <Poly pts={[A, B, Cc]} fill="none" stroke={OK} w={12} start={wd(scene, 3, 'whole')} end={at(scene, 4, 0.6)} />
      </Svg>
      <Lab x={O[0]} y={O[1] + 58} color={GRN}>O</Lab>
      <Lab x={TS[0] + 36} y={TS[1] - 38} color={VIO}>T</Lab>
      <Lab x={L.ac[0]} y={L.ac[1]} pulses={[wd(scene, 1, 'six'), wd(scene, 3, 'six')]}>6</Lab>
      <Lab x={AB10[0]} y={AB10[1]} pulses={[wd(scene, 2, 'ten')]}>AB = 10</Lab>
      <Lab x={BC8[0]} y={BC8[1]} pulses={[wd(scene, 3, 'eight', 1)]}>BC = 8</Lab>
      <Lab x={(Cc[0] + O[0]) / 2} y={Cc[1] + 58} start={wd(scene, 1, 'r')} color={GRN}>r</Lab>
      <Lab x={outer(O, TS, 46)[0]} y={outer(O, TS, 46)[1]} start={wd(scene, 2, 'radius')} color={GRN}>r</Lab>
      {/* panel */}
      <Row x={860} y={92} parts={[[T`\dfrac{1}{2} \times 6`, wd(scene, 1, 'six')], [T`{\times}\:r`, wd(scene, 1, 'r')], [T`= 3r`, wd(scene, 1, 'three')]]} />
      <Row x={860} y={257} parts={[[T`\dfrac{1}{2} \times 10`, wd(scene, 2, 'ten')], [T`{\times}\:r`, wd(scene, 2, 'radius')], [T`= 5r`, wd(scene, 2, 'five')]]} />
      <Row x={860} y={420} parts={[[T`3r + 5r`, wd(scene, 3, 'two')], [T`= 8r`, wd(scene, 3, 'eight')]]} />
      <Row x={860} y={515} parts={[[T`\dfrac{1}{2} \times`, wd(scene, 3, 'half')], [T`6`, wd(scene, 3, 'six')], [T`{\times}\:8`, wd(scene, 3, 'eight', 1)], [T`= 24`, wd(scene, 3, 'twenty-four')]]} />
      <Row x={860} y={690} parts={[[T`8r =`, wd(scene, 4, 'eight')], [T`24`, wd(scene, 4, 'twenty-four')]]} />
      <Eq tex={T`r = 3`} x={1330} y={678} start={wd(scene, 4, 'three')} size={72} color={OK} />
    </>
  );
};

// ---------- common traps ----------
/** One card that stays up while its content cuts from trap to trap, together with the chip and the picture. */
const TrapCard: React.FC<{ from: number; to: number; first?: boolean; title: Part[]; note: string; noteAt: number }> = ({ from, to, first = false, title, note, noteAt }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return (
    <div style={{ position: 'absolute', left: 860, top: 225, width: 1000, height: 180, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, padding: '10px 36px 14px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: first ? ease(f, from, 8) : 1 }}>
      <div style={{ display: 'flex', gap: 14 }}>
        {title.map(([x, s], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}>{typeof x === 'string' ? <Tex tex={x} size={60} /> : x}</span>)}
      </div>
      <div style={{ fontSize: 50, fontWeight: 800, color: RED, opacity: ease(f, noteAt, 10), lineHeight: 1.2 }}>{note}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = lp(GS);
  const A = GS.A, B = GS.B, Cc = GS.C;
  // each trap runs from the word that names its choice to the next one
  const c = wd(scene, 0, 'four'), e = wd(scene, 1, 'six'), d = wd(scene, 2, 'five'), a = wd(scene, 4, 'two');
  const halved = wd(scene, 2, 'halved'), circle = wd(scene, 3, 'circle'), diff = wd(scene, 5, 'different');
  // inset (same triangle at 36 px per unit, right angle at IC)
  const k = 36;
  const IC: Pt = [1330, 738];
  const iA: Pt = [IC[0], IC[1] - 6 * k], iB: Pt = [IC[0] + 8 * k, IC[1]];
  const mid: Pt = [IC[0] + 4 * k, IC[1] - 3 * k];
  const inc: Pt = [IC[0] + 2 * k, IC[1] - 2 * k];
  const touches: Pt[] = [[IC[0], inc[1]], [inc[0], IC[1]], mp(iA, iB, 0.4)];
  return (
    <>
      <Fig g={GS} />
      <Svg>
        <Seg a={TS} b={B} color={RED} w={14} start={c} end={e + 7} />
        <Seg a={A} b={Cc} color={RED} w={14} start={e} end={d + 7} />
        <Seg a={A} b={B} color={RED} w={14} start={d} end={a + 7} />
        <Dot p={mp(A, B, 0.5)} color={RED} r={13} start={halved} end={a} />
        <Dot p={TS} color={VIO} r={14} start={-50} />
      </Svg>
      <Lab x={L.ac[0]} y={L.ac[1]} pulses={[e]}>6</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]}>8</Lab>
      <Lab x={TS[0] + 36} y={TS[1] - 38} color={VIO}>T</Lab>
      <Lab x={outer(TS, B, 54)[0]} y={outer(TS, B, 54)[1]} start={c} end={e + 7} color={RED}>4</Lab>
      <Lab x={L.ab[0]} y={L.ab[1]} start={halved} end={a + 7} color={RED}>10</Lab>
      <Choices x={860} y={122} okAt={-50} bad={{ 2: [c, e], 4: [e, d], 3: [d, a], 0: [a, INF] }} />
      <TrapCard first from={c} to={e} title={[[T`\text{C: }4`, c], [T`= TB`, wd(scene, 0, 'piece')]]} note="a tangent length, not a radius" noteAt={wd(scene, 0, 'tangent')} />
      <TrapCard from={e} to={d} title={[[T`\text{E: }6`, -50], [T`= AC`, wd(scene, 1, 'side')]]} note="a tangent piece, not the radius" noteAt={wd(scene, 1, 'tangent')} />
      <TrapCard from={d} to={circle} title={[[T`\text{D: }5`, -50], [T`= 10 \div 2`, halved]]} note="half of AB" noteAt={halved} />
      <TrapCard from={circle} to={a} title={[[T`\text{D: }5 = 10 \div 2`, -50]]} note="circle through all three corners" noteAt={-50} />
      <TrapCard from={a} to={diff} title={[[T`\text{A: }2`, -50]]} note="circle touching all three sides" noteAt={wd(scene, 4, 'touches')} />
      <TrapCard from={diff} to={INF} title={[[T`\text{A: a different circle}`, -50]]} note="ours has its center on BC" noteAt={wd(scene, 5, 'ours')} />
      {/* insets */}
      <Svg>
        <Poly pts={[iA, iB, IC]} fill="rgba(255,255,255,0.8)" stroke={INK} start={circle - 8} w={5} />
        <FullCircle c={mid} r={5 * k} color={RED} start={circle} end={a + 7} />
        <FullCircle c={inc} r={2 * k} color={RED} start={a} end={INF} dash="16 10" />
        {touches.map((p, i) => <Dot key={i} p={p} color={RED} r={9} start={wd(scene, 4, 'all') + i * 6} />)}
        <UpperArc o={[IC[0] + 3 * k, IC[1]]} r={3 * k} color={VIO} start={wd(scene, 5, 'ours')} dur={20} fill={VT} />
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
  const ac = wd(scene, 0, 'twenty-four');
  const bc = wd(scene, 0, 'eighteen');
  const ab = wd(scene, 0, 'thirty');
  return (
    <>
      <Fig g={GVP} />
      <Lab x={L.ac[0]} y={L.ac[1]} start={ac}>24</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]} start={bc}>18</Lab>
      <Lab x={L.ab[0]} y={L.ab[1]} start={ab}>30</Lab>
      <NotToScale x={560} y={530} />
      <Chip x={900} y={190} start={ac} color={VIO} soft size={60}><Tex tex={T`AC = 24`} size={60} color={VIO} /></Chip>
      <Chip x={900} y={315} start={bc} color={VIO} soft size={60}><Tex tex={T`BC = 18`} size={60} color={VIO} /></Chip>
      <Chip x={900} y={440} start={ab} color={VIO} soft size={60}><Tex tex={T`AB = 30`} size={60} color={VIO} /></Chip>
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
      <Lab x={L.ac[0]} y={L.ac[1]}>24</Lab>
      <Lab x={L.bc[0] + 10} y={L.bc[1]}>18</Lab>
      <Lab x={L.ab[0] + 14} y={L.ab[1] - 6}>30</Lab>
      <NotToScale x={780} y={730} />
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
  const at24 = wd(scene, 0, 'twenty-four');
  const six = wd(scene, 0, 'six');
  const bc = wd(scene, 1, 'eighteen');
  const eight = wd(scene, 4, 'eight', 0, 2);
  const ten = wd(scene, 5, 'ten');
  const cross = T`\textcolor{#ef4343}{\cancel{r^2}}`;
  const canc = wd(scene, 2, 'cancels');
  const mt = (x: number) => Math.max(26, x);
  return (
    <>
      <Confetti x={1700} y={640} start={end5} seed={7} />
      <Svg>
        <Poly pts={[O, TV, B]} fill={VT2} start={wd(scene, 1, 'then')} />
      </Svg>
      <Fig g={g} />
      <Lab x={L.ac[0]} y={L.ac[1]}>24</Lab>
      <Lab x={L.ab[0]} y={L.ab[1]} end={six - 4}>30</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]} end={bc + 4}>18</Lab>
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
      <Lab x={O[0] - 60} y={O[1] + 58} start={wd(scene, 1, 'then')} color={GRN}>O</Lab>
      <Lab x={outer(A, TV, 70, 1, 0.3)[0]} y={outer(A, TV, 70, 1, 0.3)[1]} start={mt(at24)} color={GRN}>24</Lab>
      <Lab x={outer(TV, B, 54, 1, 0.7)[0]} y={outer(TV, B, 54, 1, 0.7)[1]} start={mt(six)} color={VIO}>6</Lab>
      <Lab x={outer(O, TV, 46)[0]} y={outer(O, TV, 46)[1]} start={wd(scene, 1, 'r')} end={eight + 4} color={GRN}>r</Lab>
      <Lab x={outer(O, TV, 46)[0]} y={outer(O, TV, 46)[1]} start={eight} color={OK}>8</Lab>
      <Lab x={(O[0] + B[0]) / 2 - 8} y={O[1] + 58} start={bc} end={ten + 4}>
        <Tex tex={T`18 - r`} size={50} />
      </Lab>
      <Lab x={(O[0] + B[0]) / 2} y={O[1] + 58} start={ten} color={VIO}>10</Lab>
      {/* panel */}
      <Row x={860} y={120} parts={[[T`AT =`, wd(scene, 0, 'a')], [T`24`, at24]]} lastColor={GRN} />
      <Row x={860} y={200} parts={[[T`TB = 30`, wd(scene, 0, 'thirty')], [T`{-}\:24`, wd(scene, 0, 'twenty-four', 1)], [T`= 6`, six]]} lastColor={VIO} />
      <Row x={860} y={285} parts={[[T`(18 - r)^2`, bc], [T`= r^2`, wd(scene, 1, 'equals')], [T`{+}\:36`, wd(scene, 1, 'thirty-six')]]} />
      {/* the squares stay unworked until the voice says 324 and 36r */}
      <Eq tex={T`18^2 - 2 \cdot 18r + r^2 = r^2 + 36`} x={860} y={375} start={wd(scene, 2, 'expand')} end={canc + 3} />
      <Eq tex={T`18^2 - 2 \cdot 18r + ${cross} = ${cross} + 36`} x={860} y={375} start={canc - 4} />
      <Row x={860} y={460} parts={[[T`324`, wd(scene, 2, 'three')], [T`{-}\:36r`, wd(scene, 2, 'thirty-six')], [T`= 36`, wd(scene, 2, 'equals')]]} />
      <Row x={860} y={545} parts={[[T`36r =`, wd(scene, 2, 'thirty-six', 2)], [T`288`, wd(scene, 2, 'two')]]} />
      <Chip x={1230} y={543} start={wd(scene, 3, 'radius')} color={GRN} soft size={52}>÷ 36</Chip>
      <Eq tex={T`r = 8`} x={860} y={625} start={eight} size={90} color={OK} />
      <SeqChip x={1160} y={655} color={GRN} size={56} parts={[['6,', wd(scene, 5, 'six')], ['8,', wd(scene, 5, 'eight')], ['10', wd(scene, 5, 'ten', 1)]]} />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the flat off-scale triangle with the glowing half circle. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Just a', <span key="w" style={{ color: RED }}>Touch?</span>]}>
    <svg width={660} height={560} viewBox="0 0 660 560">
      <defs>
        <filter id="gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <polygon points="80,254 640,430 80,430" fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 80 430 A 129.2 129.2 0 0 1 338.4 430 Z" fill="rgba(123,97,255,0.25)" />
      <path d="M 80 430 A 129.2 129.2 0 0 1 338.4 430" fill="none" stroke={VIO} strokeWidth={20} filter="url(#gl)" opacity={0.8} />
      <path d="M 80 430 A 129.2 129.2 0 0 1 338.4 430" fill="none" stroke={VIO} strokeWidth={11} strokeLinecap="round" />
      <line x1="80" y1="430" x2="338.4" y2="430" stroke={VIO} strokeWidth={11} />
      <line x1="209.2" y1="430" x2="125.8" y2="346.6" stroke={GRN} strokeWidth={11} strokeLinecap="round" />
      <circle cx="209.2" cy="430" r="12" fill={GRN} />
      <polyline points="80,402 108,402 108,430" fill="none" stroke={INK} strokeWidth={7} />
      <text x="52" y="370" fontSize="80" fontWeight="900" fill={INK} textAnchor="end">6</text>
      <text x="360" y="520" fontSize="80" fontWeight="900" fill={INK} textAnchor="middle">8</text>
      <rect x="260" y="110" width="250" height="106" rx="53" fill={GRN} />
      <text x="385" y="188" fontSize="78" fontWeight="900" fill="#fff" textAnchor="middle">r = ?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
