import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-circle-on-slanted-side';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = '#333333';
const TEAL = '#0aa6a6';
const VT = 'rgba(123, 97, 255, 0.22)';
const TT = 'rgba(10, 166, 166, 0.25)';

type Pt = [number, number];
const mp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (p: Pt, q: Pt): Pt => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
};
const pulse = (f: number, s: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const sqPts = (v: Pt, d1: Pt, d2: Pt, s: number) => {
  const a: Pt = [v[0] + d1[0] * s, v[1] + d1[1] * s];
  const b: Pt = [v[0] + (d1[0] + d2[0]) * s, v[1] + (d1[1] + d2[1]) * s];
  const c: Pt = [v[0] + d2[0] * s, v[1] + d2[1] * s];
  return `${a.join(',')} ${b.join(',')} ${c.join(',')}`;
};

// ---------- geometry ----------
type Geo = { C: Pt; A: Pt; B: Pt; O: Pt; r: number };
const mixG = (a: Geo, b: Geo, t: number): Geo => ({ C: mp(a.C, b.C, t), A: mp(a.A, b.A, t), B: mp(a.B, b.B, t), O: mp(a.O, b.O, t), r: a.r + (b.r - a.r) * t });
const xfG = (g: Geo, tx: number, ty: number, s: number): Geo => {
  const f = (p: Pt): Pt => [tx + p[0] * s, ty + p[1] * s];
  return { C: f(g.C), A: f(g.A), B: f(g.B), O: f(g.O), r: g.r * s };
};
// BEFORE the pause: off scale on purpose (rulers would read 4.57 / 2.86). After: exact, 50 px per unit.
const GP: Geo = { C: [300, 700], A: [300, 440], B: [1132, 700], O: [498, 502], r: 198 };
const GS: Geo = { C: [300, 700], A: [300, 400], B: [900, 700], O: [500, 500], r: 200 };
// variant answer, exact, 22 px per unit
const GV: Geo = { C: [120, 720], A: [120, 500], B: [1000, 720], O: [296, 544], r: 176 };
const GQ = xfG(GP, -46, 326, 0.62); // question card scene: figure at the left
const GPS = xfG(GP, -50, 400, 0.5); // pause card
const GSP = xfG(GS, -50, 330, 0.5); // pause card (variant, exact figure)

const lp = (g: Geo) => ({
  ac: [g.A[0] - 62, (g.A[1] + g.C[1]) / 2] as Pt,
  bc: [(g.C[0] + g.B[0]) / 2, g.C[1] + 60] as Pt,
  ltrA: [g.A[0] - 44, g.A[1] - 30] as Pt,
  ltrB: [g.B[0] + 34, g.B[1] + 34] as Pt,
  ltrC: [g.C[0] - 34, g.C[1] + 34] as Pt,
});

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
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the figure ----------
type Fx = { sq?: number; ab?: number; ac?: number; bc?: number; circ?: number };
const glow = (f: number, s: number | undefined) => (s === undefined ? 0 : pulse(f, s, 44));
const Fig: React.FC<{ g: Geo; circFrom?: number; fx?: Fx; sqSize?: number; fills?: number; noCircle?: boolean; fadeIn?: number }> = ({ g, circFrom = -100, fx = {}, sqSize = 28, fills = INF, noCircle = false, fadeIn = 0 }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, O, r } = g;
  const L = lp(g);
  const p = ease(f, circFrom, 22);
  const k = 1 + 0.45 * (fx.sq === undefined ? 0 : pulse(f, fx.sq, 30));
  const line = (a: Pt, b: Pt, s: number | undefined, c: string) => glow(f, s) > 0.02 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={26} strokeLinecap="round" opacity={0.35 * glow(f, s)} />;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: fadeIn ? ease(f, 0, fadeIn) : 1 }}>
      <Svg>
        {f >= fills && <polygon points={[A, Cc, O].map((q) => q.join(',')).join(' ')} fill={VT} opacity={ease(f, fills, 12)} />}
        {f >= fills && <polygon points={[B, Cc, O].map((q) => q.join(',')).join(' ')} fill={TT} opacity={ease(f, fills, 12)} />}
        <polygon points={[A, B, Cc].map((q) => q.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {!noCircle && <circle cx={O[0]} cy={O[1]} r={r} fill="rgba(12,194,129,0.10)" stroke={GRN} strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={p > 0 ? 1 : 0} style={{ transform: 'none' }} />}
        {!noCircle && glow(f, fx.circ) > 0.02 && <circle cx={O[0]} cy={O[1]} r={r} fill="none" stroke={GRN} strokeWidth={26} opacity={0.35 * glow(f, fx.circ)} />}
        {line(A, B, fx.ab, GRN)}
        {line(A, Cc, fx.ac, VIO)}
        {line(Cc, B, fx.bc, VIO)}
        <polyline points={sqPts(Cc, [0, -1], [1, 0], sqSize * k)} fill="none" stroke={INK} strokeWidth={5} />
      </Svg>
      <Lab x={L.ltrA[0]} y={L.ltrA[1]}>A</Lab>
      <Lab x={L.ltrB[0]} y={L.ltrB[1]}>B</Lab>
      <Lab x={L.ltrC[0]} y={L.ltrC[1]}>C</Lab>
    </div>
  );
};
const NotToScale: React.FC<{ x: number; y: number; start?: number; end?: number; pulses?: number[] }> = ({ x, y, start = 0, end = INF, pulses }) => (
  <Lab x={x} y={y} size={48} weight={800} color="#6b7385" start={start} end={end} pulses={pulses}>not drawn to scale</Lab>
);
/** A radius to a touch point with its right-angle mark and optional label. */
const Radius: React.FC<{ g: Geo; which: 'ac' | 'bc'; start: number; mark?: number; lab?: number; labEnd?: number; label?: React.ReactNode; color?: string }> = ({ g, which, start, mark = INF, lab = INF, labEnd = INF, label = 'r', color = GRN }) => {
  const { O, r, C: Cc } = g;
  const T1: Pt = which === 'ac' ? [Cc[0], O[1]] : [O[0], Cc[1]];
  const m = mp(O, T1, 0.5);
  const lx = which === 'ac' ? m[0] : m[0] + 40;
  const ly = which === 'ac' ? m[1] + 40 : m[1];
  return (
    <>
      <Svg>
        <Seg a={O} b={T1} color={color} w={10} start={start} dur={16} />
        <Dot p={T1} color={VIO} r={11} start={start + 6} />
        <RSq v={T1} d1={which === 'ac' ? [1, 0] : [0, -1]} d2={which === 'ac' ? [0, 1] : [-1, 0]} start={mark} s={Math.min(28, r * 0.15)} />
      </Svg>
      <Lab x={lx} y={ly} start={lab} end={labEnd} color={color}>{label}</Lab>
    </>
  );
};

// ---------- question card, choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const Q = (s: string) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={s} size={48} /></span>;
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number; m4?: number; nb?: boolean }> = ({ x, y, w, m1 = INF, m2 = INF, m3 = INF, m4 = INF, nb = false }) => {
  const B = nb ? <br /> : ' ';
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, whiteSpace: nb ? 'nowrap' : undefined, ...fadeUp(f, 0, 8) }}>
      Right triangle {Q('ABC')} has {mk(m1, <>a right angle at{B}{Q('C')}</>)}, {mk(m2, <>{Q('AC = 6')} and {Q('BC = 12')}</>)}. A circle has{B}{mk(m3, <>its center on {Q('AB')}</>)} and {mk(m4, <>touches both {Q('AC')}{B}and {Q('BC')}</>)}, as shown. What is the radius of{B}the circle?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Right triangle {Q('ABC')} has a right angle at {Q('C')}, {Q('AC = 10')} and {Q('BC = 40')}. A circle has its center on {Q('AB')} and touches both {Q('AC')} and {Q('BC')}. What is its radius?
    </div>
  );
};
const CH = ['3', '4', '5', '6', '9'];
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
  return (
    <>
      <Fig g={GP} circFrom={at(scene, 0, 0.3)} fadeIn={10} />
      <Chip x={1180} y={330} start={at(scene, 0, 0.7)} color={GRN} soft size={56}>radius = ?</Chip>
      <NotToScale x={720} y={800} start={6} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const g = GQ;
  const L = lp(g);
  const s = (i: number, t = 0) => at(scene, i, t);
  const pulses = [0.18, 0.36, 0.54, 0.72, 0.9].map((t) => s(5, t));
  return (
    <>
      <Fig g={g} fx={{ sq: s(1, 0.55), ab: s(3, 0.3), circ: s(3, 0.6) }} sqSize={20} />
      <Lab x={L.ac[0]} y={L.ac[1]} start={s(2, 0.2)} pulses={[s(2, 0.2)]}>6</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]} start={s(2, 0.7)} pulses={[s(2, 0.7)]}>12</Lab>
      <Svg>
        <Dot p={g.O} color={GRN} r={11} start={s(3, 0.3)} />
        <Dot p={[g.C[0], g.O[1]]} color={VIO} r={10} start={s(3, 0.6)} />
        <Dot p={[g.O[0], g.C[1]]} color={VIO} r={10} start={s(3, 0.8)} />
      </Svg>
      <NotToScale x={400} y={445} />
      <Chip x={820} y={530} start={s(4, 0.5)} color={GRN} soft size={48}>radius = ?</Chip>
      <QCard nb x={820} y={110} w={1040} m1={s(1, 0.5)} m2={s(2, 0.1)} m3={s(3, 0.1)} m4={s(3, 0.5)} />
      <Choices x={820} y={640} start={s(5)} pulses={pulses} gap={14} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = GQ;
  const L = lp(g);
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig g={g} fx={{ ab: s(0, 0.15), circ: s(0, 0.3), ac: s(0, 0.5), bc: s(0, 0.5) }} sqSize={20} />
      <Lab x={L.ac[0]} y={L.ac[1]}>6</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]}>12</Lab>
      <Svg><Dot p={g.O} color={GRN} r={11} start={s(0, 0.15)} /></Svg>
      <NotToScale x={400} y={445} pulses={[s(1, 0.3)]} />
      <Lab x={1000} y={170} size={56} start={0}>What we know</Lab>
      <Chip x={820} y={240} start={s(0, 0.15)} color={GRN} soft size={52}>center on side AB</Chip>
      <Chip x={820} y={350} start={s(0, 0.4)} color={VIO} soft size={52}>circle touches AC and BC</Chip>
      <Chip x={820} y={460} start={s(0, 0.75)} color={OK} size={52}>find: the radius</Chip>
      <Chip x={820} y={600} start={s(1, 0.2)} color="#6b7385" soft size={52}>picture not to scale</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => {
  const L = lp(GPS);
  return (
    <>
      <Fig g={GPS} sqSize={16} />
      <Lab x={L.ac[0]} y={L.ac[1]}>6</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]}>12</Lab>
      <NotToScale x={330} y={490} />
      <QCard x={620} y={130} w={780} />
      <Choices x={620} y={700} gap={12} />
      <Countdown scene={scene} seconds={5} x={1640} y={610} tick={TICK} />
    </>
  );
};

// ---------- solution 1: split the area ----------
const Split: SceneComponent = ({ scene }) => {
  const g = GS;
  const L = lp(g);
  const O = g.O;
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig g={g} fills={s(3, 0.45)} fadeIn={8} />
      <Lab x={L.ac[0]} y={L.ac[1]}>6</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]}>12</Lab>
      <Svg>
        <Dot p={O} color={GRN} r={13} start={s(0, 0.25)} />
        <Seg a={g.C} b={O} color={INK} w={9} start={s(3, 0.35)} dur={18} />
      </Svg>
      <Lab x={O[0] + 10} y={O[1] - 38} start={s(0, 0.25)} color={GRN}>O</Lab>
      <Chip x={1200} y={110} start={2} end={s(1)} color={OK} soft size={48}>now drawn to scale</Chip>
      <Radius g={g} which="ac" start={s(1, 0.2)} mark={s(1, 0.7)} lab={s(2, 0.3)} />
      <Radius g={g} which="bc" start={s(1, 0.45)} mark={s(1, 0.8)} lab={s(2, 0.6)} />
      <Chip x={1000} y={190} start={s(0, 0.6)} color={GRN} soft size={52}>center O, radius r</Chip>
      <Chip x={1000} y={310} start={s(2, 0.3)} color={VIO} soft size={52}>r from side AC</Chip>
      <Chip x={1000} y={420} start={s(2, 0.6)} color={VIO} soft size={52}>r from side BC</Chip>
      <Chip x={1000} y={560} start={s(3, 0.4)} color={INK} size={52}>CO splits the triangle in two</Chip>
    </>
  );
};

const Area: SceneComponent = ({ scene }) => {
  const g = GS;
  const L = lp(g);
  const O = g.O;
  const s = (i: number, t = 0) => at(scene, i, t);
  const end6 = Math.min(at(scene, 5, 1) - 4, s(5, 0.9));
  const cross: Pt = [g.C[0], O[1]];
  const down: Pt = [O[0], g.C[1]];
  return (
    <>
      <Fig g={g} fills={-50} />
      <Radius g={g} which="ac" start={-50} mark={-50} />
      <Radius g={g} which="bc" start={-50} mark={-50} />
      <Svg>
        <Seg a={g.C} b={O} color={INK} w={9} start={-50} />
        <Seg a={g.A} b={g.C} color={VIO} w={14} start={s(0, 0.25)} end={s(1)} dur={14} />
        <Seg a={g.C} b={g.B} color={TEAL} w={14} start={s(1, 0.25)} end={s(2)} dur={14} />
        <Seg a={O} b={cross} color={VIO} w={12} start={s(0, 0.55)} end={s(1)} />
        <Seg a={O} b={down} color={TEAL} w={12} start={s(1, 0.55)} end={s(2)} />
        <Poly pts={[g.A, g.B, g.C]} fill="none" stroke={OK} w={12} start={s(3, 0.35)} end={s(4)} />
      </Svg>
      <Lab x={L.ac[0]} y={L.ac[1]}>6</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]}>12</Lab>
      <Lab x={O[0] + 10} y={O[1] - 38} color={GRN}>O</Lab>
      <Lab x={(cross[0] + O[0]) / 2} y={O[1] + 40} end={s(5)} color={GRN}>r</Lab>
      <Lab x={O[0] + 40} y={(O[1] + down[1]) / 2} end={s(5)} color={GRN}>r</Lab>
      <Lab x={(cross[0] + O[0]) / 2} y={O[1] + 40} start={s(5)} color={OK}>4</Lab>
      <Lab x={O[0] + 40} y={(O[1] + down[1]) / 2} start={s(5)} color={OK}>4</Lab>
      {/* panel */}
      <Row x={1000} y={100} parts={[[T`\dfrac{6 \cdot r}{2}`, s(0, 0.1)], [T`= 3r`, s(0, 0.7)]]} lastColor={VIO} />
      <Row x={1420} y={100} parts={[[T`\dfrac{12 \cdot r}{2}`, s(1, 0.1)], [T`= 6r`, s(1, 0.7)]]} lastColor={TEAL} />
      <Row x={1000} y={270} parts={[[T`3r + 6r`, s(2, 0.1)], [T`= 9r`, s(2, 0.6)]]} />
      <Row x={1000} y={370} parts={[[T`\dfrac{1}{2} \times 6 \times 12`, s(3, 0.15)], [T`= 36`, s(3, 0.85)]]} lastColor={OK} />
      <Row x={1000} y={535} parts={[[T`9r =`, s(4, 0.1)], [T`36`, s(4, 0.35)]]} />
      <Eq tex={T`r = 4`} x={1000} y={640} start={s(5, 0.05)} size={96} color={OK} />
      <Choices x={1000} y={820} start={s(6)} okAt={s(6, 0.1)} />
      <Confetti x={1560} y={600} start={end6} seed={5} />
      <Chime start={end6} />
    </>
  );
};

// ---------- solution 2: follow the slant ----------
const Slant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GS;
  const L = lp(g);
  const O = g.O;
  const s = (i: number, t = 0) => at(scene, i, t);
  const slideT = ease(f, s(0, 0.35), s(0, 0.9) - s(0, 0.35));
  const slide = mp(g.A, g.B, Math.min(1, slideT));
  const P0: Pt = [1180, 190];
  const drop: Pt = [g.A[0], O[1]];
  return (
    <>
      <Fig g={g} fx={{ ab: s(0, 0.4) }} noCircle={false} />
      <Lab x={L.ac[0]} y={L.ac[1]} pulses={[s(1, 0.15)]}>6</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]} pulses={[s(1, 0.5)]}>12</Lab>
      <Svg>
        {f < s(2) && f >= s(0, 0.3) && <circle cx={slide[0]} cy={slide[1]} r={15} fill={RED} stroke="#fff" strokeWidth={3} />}
        <Dot p={O} color={RED} r={14} start={s(2)} />
        <Seg a={g.C} b={[O[0], g.C[1]]} color={GRN} w={12} start={s(2, 0.3)} dur={14} />
        <Seg a={[O[0], g.C[1]]} b={O} color={GRN} w={12} start={s(2, 0.6)} dur={14} />
        <Seg a={g.A} b={drop} color={RED} w={12} start={s(3, 0.1)} dur={16} dash="16 10" />
        {/* step picture */}
        <Seg a={P0} b={[P0[0], P0[1] + 100]} color={RED} w={10} start={s(1, 0.55)} dur={12} />
        <Seg a={[P0[0], P0[1] + 100]} b={[P0[0] + 200, P0[1] + 100]} color={GRN} w={10} start={s(1, 0.75)} dur={12} />
        <Seg a={P0} b={[P0[0] + 200, P0[1] + 100]} color={INK} w={8} start={s(1, 0.55)} dur={14} />
      </Svg>
      <Lab x={O[0]} y={O[1] - 40} start={s(2)} color={RED}>O</Lab>
      <Lab x={(g.C[0] + O[0]) / 2} y={g.C[1] + 60} start={s(2, 0.4)} color={GRN}>r</Lab>
      <Lab x={O[0] + 40} y={(O[1] + g.C[1]) / 2} start={s(2, 0.7)} color={GRN}>r</Lab>
      <Lab x={g.A[0] - 120} y={(g.A[1] + drop[1]) / 2} start={s(3, 0.1)} color={RED}><Tex tex={T`6 - r`} size={52} color={RED} /></Lab>
      <Lab x={P0[0] - 100} y={P0[1] + 50} start={s(1, 0.55)} size={48} color={RED}>1 down</Lab>
      <Lab x={P0[0] + 100} y={P0[1] + 150} start={s(1, 0.75)} size={48} color={GRN}>2 across</Lab>
      <Row x={1000} y={420} parts={[[T`r = 2(6 - r)`, s(3, 0.5)], [T`= 12 - 2r`, s(3, 0.8)]]} />
      <Chip x={1450} y={530} start={s(4, 0.05)} color={GRN} soft size={44}>+ 2r both sides</Chip>
      <Eq tex={T`3r = 12`} x={1000} y={530} start={s(4, 0.3)} />
      <Eq tex={T`r = 4`} x={1000} y={630} start={s(4, 0.65)} size={90} color={OK} />
      <Chip x={1290} y={640} start={s(5, 0.5)} color={VIO} size={56}>1 down, 2 across</Chip>
    </>
  );
};

// ---------- common traps ----------
const TrapCard: React.FC<{ from: number; to: number; title: string; note: string; noteAt: number }> = ({ from, to, title, note, noteAt }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const o = ease(f, from, 8) * (1 - ease(f, to - 8, 8));
  return (
    <div style={{ position: 'absolute', left: 1000, top: 250, width: 840, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, padding: '10px 36px 14px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      <Tex tex={title} size={60} />
      <div style={{ fontSize: 48, fontWeight: 800, color: RED, opacity: ease(f, noteAt, 10), lineHeight: 1.2 }}>{note}</div>
    </div>
  );
};
const Circ: React.FC<{ c: Pt; r: number; color: string; start: number; end: number }> = ({ c, r, color, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={7} strokeDasharray="22 14" opacity={ease(f, start, 12) * (1 - ease(f, end - 7, 7))} />;
};
const Traps: SceneComponent = ({ scene }) => {
  const g = GS;
  const L = lp(g);
  const s = (i: number, t = 0) => at(scene, i, t);
  const Cc = g.C;
  const half: Pt = [Cc[0], 550];
  const d6: Pt = [600, 400];
  const d6ab: Pt = [600, 550];
  const e9: Pt = [750, 250];
  const c5: Pt = [550, 450];
  const c5ab: Pt = [550, 525];
  return (
    <>
      <Fig g={g} noCircle />
      <Lab x={L.ac[0]} y={L.ac[1]}>6</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]}>12</Lab>
      <Svg>
        {/* A: half of AC */}
        <Seg a={g.A} b={half} color={RED} w={14} start={s(0, 0.5)} end={s(1)} />
        <Dot p={half} color={RED} r={13} start={s(0, 0.5)} end={s(1)} />
        <Circ c={g.O} r={200} color={GRN} start={s(1)} end={s(2)} />
        <Dot p={[Cc[0], Cc[1] - 200]} color={VIO} r={13} start={s(1, 0.5)} end={s(2)} />
        {/* D: 6 up is as high as A; then 6 across */}
        <Seg a={g.A} b={d6} color={RED} w={8} start={s(2, 0.5)} end={s(4)} dash="16 10" dur={16} />
        <Seg a={Cc} b={[Cc[0] + 300, Cc[1]]} color={RED} w={8} start={s(3, 0.1)} end={s(4)} dash="16 10" dur={16} />
        <Dot p={d6} color={RED} r={14} start={s(3, 0.3)} end={s(4)} />
        <Circ c={d6} r={300} color={RED} start={s(3, 0.3)} end={s(4)} />
        <Seg a={d6ab} b={[d6ab[0], Cc[1]]} color={OK} w={12} start={s(3, 0.6)} end={s(4)} dur={14} />
        <Dot p={d6ab} color={OK} r={12} start={s(3, 0.6)} end={s(4)} />
        {/* E: 9 up */}
        <Seg a={[e9[0], Cc[1]]} b={e9} color={RED} w={8} start={s(4, 0.3)} end={s(5)} dash="16 10" dur={16} />
        <Dot p={e9} color={RED} r={14} start={s(4, 0.5)} end={s(5)} />
        {/* C: 5 across, 5 up */}
        <Seg a={[c5[0], Cc[1]]} b={c5} color={RED} w={8} start={s(5, 0.15)} dash="16 10" dur={16} />
        <Circ c={c5} r={250} color={RED} start={s(5, 0.3)} end={INF} />
        <Dot p={c5} color={RED} r={14} start={s(5, 0.3)} />
        <Seg a={c5ab} b={[c5ab[0], Cc[1]]} color={OK} w={12} start={s(5, 0.55)} dur={14} />
        <Dot p={c5ab} color={OK} r={12} start={s(5, 0.55)} />
      </Svg>
      <Lab x={Cc[0] + 50} y={half[1] - 36} start={s(0, 0.5)} end={s(1)} color={RED}>3</Lab>
      <Lab x={d6[0] + 100} y={d6[1] - 36} start={s(3, 0.3)} end={s(4)} color={RED}>6 up</Lab>
      <Lab x={d6ab[0] + 50} y={620} start={s(3, 0.6)} end={s(4)} color={OK}>3</Lab>
      <Lab x={e9[0] + 90} y={e9[1] + 120} start={s(4, 0.5)} end={s(5)} color={RED}>9 up</Lab>
      <Lab x={c5ab[0] + 62} y={625} start={s(5, 0.55)} color={OK}>3½</Lab>
      <Lab x={c5[0] + 100} y={c5[1] - 36} start={s(5, 0.3)} color={RED}>5 up</Lab>
      <Choices x={1000} y={120} okAt={-50} bad={{ 0: s(0, 0.3), 3: s(2, 0.3), 4: s(4, 0.3), 2: s(5, 0.1) }} gap={12} />
      <TrapCard from={s(0) + 6} to={s(1)} title={T`\text{A: }6 \div 2 = 3`} note="half of side AC" noteAt={s(0, 0.4)} />
      <TrapCard from={s(1) + 4} to={s(2)} title={T`\text{A: }3`} note="the circle touches AC only once" noteAt={s(1, 0.4)} />
      <TrapCard from={s(2) + 4} to={s(3)} title={T`\text{D: }6 = AC`} note="6 up is as high as corner A" noteAt={s(2, 0.5)} />
      <TrapCard from={s(3) + 4} to={s(4)} title={T`\text{D: }6 \text{ across}`} note="AB is only 3 high there" noteAt={s(3, 0.6)} />
      <TrapCard from={s(4) + 4} to={s(5)} title={T`\text{E: }(6 + 12) \div 2 = 9`} note="above the whole triangle" noteAt={s(4, 0.5)} />
      <TrapCard from={s(5) + 4} to={INF} title={T`\text{C: }5 \text{ across}`} note="AB is only 3½ high there" noteAt={s(5, 0.55)} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g = GS;
  const L = lp(g);
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig g={g} fx={{ circ: s(1, 0.3) }} circFrom={0} />
      <Lab x={L.ac[0]} y={L.ac[1] } start={s(0, 0.45)} pulses={[s(0, 0.45)]}>10</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]} start={s(0, 0.85)} pulses={[s(0, 0.85)]}>40</Lab>
      <NotToScale x={640} y={230} start={s(0, 0.6)} />
      <Chip x={1000} y={190} start={s(0, 0.45)} color={VIO} soft size={60}><Tex tex={T`AC = 10`} size={60} color={VIO} /></Chip>
      <Chip x={1000} y={315} start={s(0, 0.85)} color={VIO} soft size={60}><Tex tex={T`BC = 40`} size={60} color={VIO} /></Chip>
      <Chip x={1000} y={470} start={s(1, 0.1)} color={GRN} soft size={52}>center on AB, touches legs</Chip>
      <Chip x={1000} y={600} start={s(1, 0.7)} color={GRN} size={72}>radius = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = GSP;
  const L = lp(g);
  return (
    <>
      <Fig g={g} sqSize={16} />
      <Lab x={L.ac[0]} y={L.ac[1]}>10</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]}>40</Lab>
      <NotToScale x={330} y={420} />
      <VCard x={620} y={150} w={780} />
      <Countdown scene={scene} seconds={5} x={1640} y={610} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mixG(GS, GV, ease(f, 0, 26));
  const L = lp(g);
  const O = GV.O, A = GV.A, Cc = GV.C;
  const s = (i: number, t = 0) => at(scene, i, t);
  const end4 = Math.min(at(scene, 3, 1) - 4, s(3, 0.9));
  const stepY: Pt = [A[0], O[1]];
  const down: Pt = [O[0], Cc[1]];
  return (
    <>
      <Fig g={g} fills={s(0, 0.1)} circFrom={-100} />
      <Lab x={L.ac[0]} y={L.ac[1]}>10</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]}>40</Lab>
      <Svg>
        <Seg a={Cc} b={O} color={INK} w={9} start={s(0, 0.1)} />
        <Seg a={A} b={stepY} color={RED} w={12} start={s(4, 0.35)} dur={12} />
        <Seg a={stepY} b={O} color={GRN} w={12} start={s(4, 0.55)} dur={14} />
        <Seg a={O} b={down} color={GRN} w={12} start={s(4, 0.75)} dur={14} />
      </Svg>
      <Lab x={O[0] + 38} y={O[1] - 38} color={GRN} start={s(0, 0.1)}>O</Lab>
      <Lab x={A[0] - 58} y={(A[1] + stepY[1]) / 2} start={s(4, 0.35)} color={RED}>2</Lab>
      <Lab x={(stepY[0] + O[0]) / 2} y={O[1] + 40} start={s(4, 0.55)} color={GRN}>8</Lab>
      <Lab x={O[0] + 40} y={(O[1] + down[1]) / 2 + 20} start={s(4, 0.75)} color={GRN}>8</Lab>
      <Radius g={g} which="ac" start={0} mark={0} lab={0} labEnd={s(4, 0.55)} />
      <Radius g={g} which="bc" start={0} mark={0} lab={0} labEnd={s(4, 0.75)} />
      <Row x={1100} y={100} parts={[[T`\dfrac{10r}{2}`, s(0, 0.15)], [T`{}+ \dfrac{40r}{2}`, s(0, 0.4)]]} />
      <Row x={1100} y={245} parts={[[T`= 5r`, s(0, 0.6)], [T`{}+ 20r`, s(0, 0.75)], [T`{}= 25r`, s(0, 0.9)]]} lastColor={GRN} />
      <Row x={1100} y={350} parts={[[T`\dfrac{1}{2} \times 10 \times 40`, s(1, 0.15)], [T`= 200`, s(1, 0.85)]]} lastColor={OK} />
      <Row x={1100} y={520} parts={[[T`25r =`, s(2, 0.1)], [T`200`, s(2, 0.35)]]} />
      <Eq tex={T`r = 8`} x={1100} y={605} start={s(3, 0.05)} size={96} color={OK} />
      <Row x={1100} y={725} parts={[[T`1 \text{ down} \to 4 \text{ across}`, s(4, 0.1)]]} size={48} />
      <Row x={1100} y={782} parts={[[T`2 \text{ down} \to 8 \text{ across}`, s(4, 0.5)]]} size={48} />
      <Confetti x={1640} y={560} start={end4} seed={7} />
      <Chime start={end4} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = GS;
  const L = lp(g);
  const O = g.O;
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig g={g} fills={s(0, 0.1)} />
      <Lab x={L.ac[0]} y={L.ac[1]}>6</Lab>
      <Lab x={L.bc[0]} y={L.bc[1]}>12</Lab>
      <Svg>
        <Seg a={g.C} b={O} color={INK} w={9} start={s(0, 0.1)} />
        <Dot p={O} color={GRN} r={13} start={-50} />
      </Svg>
      <Radius g={g} which="ac" start={s(0, 0.5)} mark={s(0, 0.6)} lab={s(0, 0.6)} />
      <Radius g={g} which="bc" start={s(0, 0.6)} mark={s(0, 0.7)} lab={s(0, 0.7)} />
      <Lab x={1380} y={300} size={60} start={s(0, 0.4)}>
        <div style={{ width: 760, whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.25 }}>The radius is the <span style={{ color: GRN }}>height</span> of both triangles</div>
      </Lab>
      <Lab x={1380} y={520} size={60} start={s(1, 0.1)}>
        <div style={{ width: 760, whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.25 }}>Their areas add up to the <span style={{ color: OK }}>whole</span></div>
      </Lab>
      <SignOff start={s(1, 0.62)} text="Happy splitting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-area': Area,
  sol2: Slant,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale triangle with the circle on the slanted side. No answer, no radius lines.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What', <span key="w" style={{ color: RED }}>Radius?</span>]}>
    <svg width={690} height={420} viewBox="130 290 1050 520">
      <polygon points="300,440 1132,700 300,700" fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <circle cx="498" cy="502" r="198" fill="rgba(12,194,129,0.18)" stroke={GRN} strokeWidth={14} />
      <polyline points="300,660 340,660 340,700" fill="none" stroke={INK} strokeWidth={8} />
      <text x="225" y="590" fontSize="84" fontWeight="900" fill={INK} textAnchor="end">6</text>
      <text x="716" y="790" fontSize="84" fontWeight="900" fill={INK} textAnchor="middle">12</text>
      <text x="470" y="660" fontSize="110" fontWeight="900" fill={INK} textAnchor="middle">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
