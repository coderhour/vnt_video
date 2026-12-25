import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-altitudes-cross-radius-13';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const S0 = -60; // "already there" start for persistent pieces
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';
const INK = '#5b6272';
const ORG = '#f59e0b';
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
void interpolate; void clamp; void fadeUp; void BLU; void gc;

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


// ---------- extra SVG pieces ----------
/** Small chevrons (parallel marks) at the middle of a-b, pointing from a to b. */
const Par: React.FC<{ a: P; b: P; n: number; start: number; end?: number; color?: string }> = ({ a, b, n, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const u = unit(a, b);
  const nr: P = [-u[1], u[0]];
  const mid: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    <g opacity={fade(f, start, end)} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 24;
        const t: P = [mid[0] + u[0] * o, mid[1] + u[1] * o];
        return <polyline key={i} points={`${t[0] - u[0] * 14 + nr[0] * 14},${t[1] - u[1] * 14 + nr[1] * 14} ${t[0] + u[0] * 6},${t[1] + u[1] * 6} ${t[0] - u[0] * 14 - nr[0] * 14},${t[1] - u[1] * 14 - nr[1] * 14}`} />;
      })}
    </g>
  );
};
/** Angle arc at v between the directions to a and to b. */
const Arc: React.FC<{ v: P; a: P; b: P; r?: number; start: number; end?: number; color?: string; w?: number }> = ({ v, a, b, r = 70, start, end = INF, color = RED, w = 7 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ua = unit(v, a), ub = unit(v, b);
  const sweep = ua[0] * ub[1] - ua[1] * ub[0] > 0 ? 1 : 0;
  return <path d={`M${v[0] + ua[0] * r} ${v[1] + ua[1] * r} A${r} ${r} 0 0 ${sweep} ${v[0] + ub[0] * r} ${v[1] + ub[1] * r}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={fade(f, start, end)} />;
};
const Pin: React.FC<{ p: P; start: number }> = ({ p, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <g opacity={ease(f, start, 6)} transform={`translate(${p[0]} ${p[1] - 20}) scale(${s})`}>
      <line x1={0} y1={0} x2={0} y2={-26} stroke={RED} strokeWidth={6} strokeLinecap="round" />
      <circle cx={0} cy={-42} r={18} fill={RED} stroke="#fff" strokeWidth={4} />
    </g>
  );
};
const Pulse: React.FC<{ at0: number; dur?: number; children: (k: number) => React.ReactNode }> = ({ at0, dur = 34, children }) => {
  const f = useCurrentFrame();
  return <>{children(Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at0) / dur))))}</>;
};

// ---------- the figure: maths plane (y up), 28 px per unit ----------
const m = (x: number, y: number): P => [500 + 28 * x, 632 - 28 * y];
const mp = (p: P): P => m(p[0], p[1]);
const RC = 13 * 28;
const pB = m(-12, 0), pC = m(12, 0), pO = m(0, 5), pK = m(12, 10), pM = m(0, 0);
const onTop = (x: number): P => [x, 5 + Math.sqrt(169 - x * x)];
const MX = -6.6;
const proj = (p: P, a: P, b: P): P => {
  const u: P = [b[0] - a[0], b[1] - a[1]];
  const t = ((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / (u[0] * u[0] + u[1] * u[1]);
  return [a[0] + u[0] * t, a[1] + u[1] * t];
};
const geo = (ax: number) => {
  const A = onTop(ax);
  const B: P = [-12, 0], Cc: P = [12, 0];
  return { A: mp(A), H: m(A[0], A[1] - 10), D: m(A[0], 0), E: mp(proj(B, A, Cc)), F: mp(proj(Cc, A, B)) };
};
const PHI0 = Math.asin(-5.1 / 7.5);
/** A glides from -6.6 along the top arc (x between -9 and 6, always acute) and back, between frames s and e. */
const glideX = (f: number, s: number, e: number) => {
  const u = Math.min(1, Math.max(0, (f - s) / (e - s)));
  return -1.5 + 7.5 * Math.sin(PHI0 + 2 * Math.PI * (0.5 - 0.5 * Math.cos(Math.PI * u)));
};
const RING = '#b4bbcd';

/** Circle, triangle ABC, its corners and letters. */
const Base: React.FC<{ ax?: number; tri?: number; lab?: number; end?: number; noA?: boolean }> = ({ ax = MX, tri = S0, lab = S0, end = INF, noA = false }) => {
  const g = geo(ax);
  const t: P[] = [g.A, pB, pC];
  return (
    <>
      <Svg>
        <Ring c={pO} r={RC} start={S0} end={end} color={RING} w={4} />
        <Poly pts={t} start={tri} end={end} stroke={INK} w={6} />
        {[pB, pC].map((p, i) => <Dt key={i} p={p} start={tri} end={end} />)}
        {!noA && <Dt p={g.A} start={tri} end={end} />}
      </Svg>
      {!noA && <Tg p={[g.A[0] - 40, g.A[1] - 26]} start={lab} end={end}>A</Tg>}
      <Tg p={[pB[0] - 38, pB[1] + 30]} start={lab} end={end}>B</Tg>
      <Tg p={[pC[0] + 38, pC[1] + 30]} start={lab} end={end}>C</Tg>
    </>
  );
};
/** BC in purple with its length. */
const BC: React.FC<{ start?: number; label?: string; end?: number }> = ({ start = S0, label = '24', end = INF }) => (
  <>
    <Svg><Ln a={pB} b={pC} start={start} end={end} color={VIO} w={9} dur={16} /></Svg>
    <Tg p={[500, 692]} start={start + 6} end={end} color={VIO}>{label}</Tg>
  </>
);
/** Altitudes (thin grey), their right-angle marks and H. */
const Alts: React.FC<{ ax?: number; a?: number; b?: number; c?: number; h?: number; end?: number; ra?: boolean; lab?: boolean }> = ({ ax = MX, a = S0, b = S0, c = S0, h = S0, end = INF, ra = true, lab = true }) => {
  const g = geo(ax);
  return (
    <>
      <Svg>
        <Ln a={g.A} b={g.D} start={a} end={end} color={MET} w={4} dur={20} />
        <Ln a={pB} b={g.E} start={b} end={end} color={MET} w={4} dur={22} />
        <Ln a={pC} b={g.F} start={c} end={end} color={MET} w={4} dur={22} />
        {ra && <RA v={g.D} a={g.A} b={pC} start={a + 14} end={end} size={20} />}
        {ra && <RA v={g.E} a={pB} b={g.A} start={b + 16} end={end} size={20} />}
        {ra && <RA v={g.F} a={pC} b={g.A} start={c + 16} end={end} size={20} />}
        <Dt p={g.H} start={h} end={end} color={GRN} r={13} />
      </Svg>
      {lab && <Tg p={[g.H[0] - 38, g.H[1]]} start={h} end={end} color={GRN}>H</Tg>}
    </>
  );
};
const AHseg: React.FC<{ ax?: number; start?: number; end?: number; w?: number }> = ({ ax = MX, start = S0, end = INF, w = 11 }) => {
  const g = geo(ax);
  return <Svg><Ln a={g.A} b={g.H} start={start} end={end} color={GRN} w={w} dur={16} /><Dt p={g.H} start={start} end={end} color={GRN} r={13} /></Svg>;
};
/** O, the diameter B-O-K, K. */
const Dia: React.FC<{ start?: number; end?: number }> = ({ start = S0, end = INF }) => (
  <>
    <Svg>
      <Ln a={pB} b={pK} start={start} end={end} color={ORG} w={8} dur={40} />
      <Dt p={pO} start={start} end={end} color={VIO} r={12} />
      <Dt p={pK} start={start + 30} end={end} color={C.ink} />
    </Svg>
    <Tg p={[pO[0] - 14, pO[1] - 40]} start={start + 6} end={end} color={VIO}>O</Tg>
    <Tg p={[pK[0] + 38, pK[1]]} start={start + 30} end={end}>K</Tg>
  </>
);
const KC: React.FC<{ start?: number; solid?: number; end?: number }> = ({ start = S0, solid = INF, end = INF }) => {
  const f = useCurrentFrame();
  return <Svg><Ln a={pC} b={pK} start={start} end={end} color={GRN} w={f >= solid ? 11 : 8} dash={f >= solid ? undefined : '14 10'} dur={16} /></Svg>;
};
const KA: React.FC<{ ax?: number; start?: number; end?: number }> = ({ ax = MX, start = S0, end = INF }) => (
  <Svg><Ln a={pK} b={geo(ax).A} start={start} end={end} color={MET} w={6} dur={20} /></Svg>
);

// ---------- question card and choices ----------
const Q: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  const it = (t: string) => <i>{t}</i>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.34, ...fadeUp(f, 0, 8) }}>
      In acute triangle {it('ABC')}, {it('BC')} = 24 and the circle through {it('A')}, {it('B')} and {it('C')} has radius 13. The altitudes meet at {it('H')}. What is {it('AH')}?
    </div>
  );
};
const CH = [5, 10, 12, 13, 26];
const Choices: React.FC<{ x: number; y: number; size?: number; starts?: number[]; greenAt?: number; gap?: number }> = ({ x, y, size = 52, starts = [S0, S0, S0, S0, S0], greenAt = INF, gap = 14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const green = i === 1 && f >= greenAt;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${gp})`, ...(f < starts[i] ? { opacity: 0 } : fadeUp(f, starts[i], 8)) }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const RX = 950; // left edge of the right panel
const Row: React.FC<{ y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ y, start, end, tex, size = 60, color }) => <Eq x={RX} y={y} start={start} end={end} tex={tex} size={size} color={color} />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1);
  const x = -9 + 15 * ease(f, l2 + 30, Math.max(20, scene.frames - l2 - 45));
  const d3 = mp(onTop(x));
  const pl = f < l2 ? 1 + 0.3 * Math.max(0, Math.sin(f / 4)) : 1;
  return (
    <>
      <Svg>
        <circle cx={pO[0]} cy={pO[1]} r={RC} fill="rgba(150,200,245,0.35)" stroke="#8fbef0" strokeWidth={8} />
        <Ln a={pB} b={pC} start={l2} color={VIO} w={10} dur={20} />
        {[pB, pC, d3].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={16 * pl} fill={C.ink} stroke="#fff" strokeWidth={4} />)}
      </Svg>
      <Tg p={[500, 692]} start={l2 + 12} color={VIO} size={56}>24 m</Tg>
      <Tg p={[d3[0], d3[1] - 56]} start={l2 + 20} color={VIO} size={64}>?</Tg>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const x6 = mp(onTop(6));
  const rinkEnd = 22;
  return (
    <>
      {f < rinkEnd && (
        <Svg>
          <circle cx={pO[0]} cy={pO[1]} r={RC} fill="rgba(150,200,245,0.35)" stroke="#8fbef0" strokeWidth={8} opacity={1 - ease(f, 4, 16)} />
          {[pB, pC, x6].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={16} fill={C.ink} stroke="#fff" strokeWidth={4} opacity={1 - ease(f, 4, 16)} />)}
        </Svg>
      )}
      <Base tri={l(0, 0.1)} lab={l(0, 0.25)} />
      <BC start={l(0, 0.6)} />
      <Chip x={RX} y={750} start={l(1, 0.05)} color={VIO} soft size={52}>radius 13</Chip>
      <Alts a={l(1, 0.3)} b={l(1, 0.4)} c={l(1, 0.5)} h={l(1, 0.62)} />
      <Q x={RX} y={120} w={940} sz={48} />
      <Choices x={RX} y={500} starts={[l(2, 0.3), l(2, 0.55), l(2, 0.8), l(3, 0.3), l(3, 0.65)]} />
      <Chip x={RX} y={640} start={l(1, 0.85)} color={GRN} size={64}>AH = ?</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const fadeAt = l(2, 0.4);
  const gs = l(2, 0.5);
  const ax = f < gs ? MX : glideX(f, gs, scene.frames - 20);
  const gA = geo(ax).A;
  return (
    <>
      <Base ax={ax} />
      <BC />
      <Chip x={RX} y={750} start={S0} color={VIO} soft size={52}>radius 13</Chip>
      <Alts a={l(0, 0.3)} b={l(1, 0.1)} c={l(1, 0.3)} h={l(1, 0.5)} end={fadeAt} />
      <Svg><Ln a={geo(MX).A} b={geo(MX).H} start={l(1, 0.7)} end={fadeAt} color={GRN} w={12} dur={14} /></Svg>
      <Pulse at0={l(1, 0.5)}>{(k) => <Svg>{f >= l(1, 0.5) && f < fadeAt && <circle cx={geo(MX).H[0]} cy={geo(MX).H[1]} r={13 + 16 * k} fill={GRN} opacity={0.25 + 0.2 * k} />}</Svg>}</Pulse>
      <Q x={RX} y={120} w={940} sz={48} />
      <Choices x={RX} y={500} />
      <Chip x={RX} y={640} start={l(2, 0.05)} color={VIO} soft size={52}>acute: every angle &lt; 90°</Chip>
      <Tg p={[gA[0] + 46, gA[1] - 34]} start={gs} color={VIO} size={64}>?</Tg>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Base />
    <BC />
    <Chip x={RX} y={750} start={S0} color={VIO} soft size={52}>radius 13</Chip>
    <Alts />
    <Q x={RX} y={115} w={940} sz={44} />
    <Choices x={RX} y={340} size={46} gap={10} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1650px 415px' }}>
      <Countdown scene={scene} seconds={5} x={1650} y={675} tick={TICK} />
    </div>
  </>
);

// ---------- solution 1: the diameter ----------
const Sol1Diameter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = geo(MX);
  const P3 = m(13 * Math.cos((-100 * Math.PI) / 180), 5 + 13 * Math.sin((-100 * Math.PI) / 180)); // ghost point on the lower half
  const arcUp = `M${pB[0]} ${pB[1]} A${RC} ${RC} 0 0 1 ${pK[0]} ${pK[1]}`;
  const arcDn = `M${pB[0]} ${pB[1]} A${RC} ${RC} 0 0 0 ${pK[0]} ${pK[1]}`;
  const gl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - l(3, 0.05)) / 70)));
  const o3 = f >= l(3, 0.05) && f < l(4, 0.1);
  return (
    <>
      <Base />
      <BC />
      <Svg>
        <Ln a={pB} b={pO} start={l(0, 0.1)} color={VIO} w={8} dur={16} />
        <Dt p={pO} start={l(0, 0.3)} color={VIO} r={12} />
        <Ln a={pB} b={pK} start={l(1, 0.05)} color={ORG} w={8} dur={50} />
        <Dt p={pK} start={l(1, 0.5)} />
        {o3 && <path d={arcUp} fill="none" stroke={GRN} strokeWidth={6 + 10 * gl} strokeLinecap="round" opacity={0.3 + 0.6 * gl} />}
        {o3 && <path d={arcDn} fill="none" stroke={AMB} strokeWidth={6 + 10 * gl} strokeLinecap="round" opacity={0.3 + 0.6 * gl} />}
        <Ln a={P3} b={pB} start={l(3, 0.3)} end={l(4, 0.1)} color={ORG} w={4} dash="10 8" dur={14} />
        <Ln a={P3} b={pK} start={l(3, 0.3)} end={l(4, 0.1)} color={ORG} w={4} dash="10 8" dur={14} />
        <Dt p={P3} start={l(3, 0.3)} end={l(4, 0.1)} color={MET} r={10} />
        <RA v={P3} a={pB} b={pK} start={l(3, 0.5)} end={l(4, 0.1)} size={24} />
        <Ln a={pC} b={pK} start={l(4, 0.1)} color={GRN} w={8} dash="14 10" dur={16} />
        <Ln a={pK} b={g.A} start={l(4, 0.3)} color={MET} w={6} dur={20} />
        <RA v={pC} a={pB} b={pK} start={l(4, 0.5)} size={22} />
        <RA v={g.A} a={pB} b={pK} start={l(4, 0.7)} size={22} />
      </Svg>
      <Tg p={m(-6.6, 3.9)} start={l(0, 0.35)} color={VIO}>13</Tg>
      <Tg p={[pO[0] + 30, pO[1] + 36]} start={l(0, 0.3)} color={VIO}>O</Tg>
      <Tg p={[pK[0] + 38, pK[1]]} start={l(1, 0.5)}>K</Tg>
      <EqSplit x={RX} y={150} size={72} parts={[[T`BK =`, l(2, 0.15)], [T`2 \times 13`, l(2, 0.35)], [T`= 26`, l(2, 0.7)]]} />
      <Chip x={RX} y={330} start={l(3, 0.2)} color={ORG} soft size={52}>diameter → right angle</Chip>
      <Row y={460} start={l(4, 0.55)} tex={T`\angle BCK = 90^\circ`} />
      <Row y={570} start={l(4, 0.78)} tex={T`\angle BAK = 90^\circ`} />
    </>
  );
};

// ---------- solution 1: the parallelogram ----------
const Sol1Box: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = geo(MX);
  const f = useCurrentFrame();
  const slide = ease(f, l(4, 0.3), 40);
  const sl = (p: P, q: P): P => [p[0] + (q[0] - p[0]) * slide, p[1] + (q[1] - p[1]) * slide];
  return (
    <>
      <Base />
      <BC />
      <Dia />
      <KA />
      <Svg>
        <RA v={pC} a={pB} b={pK} start={S0} size={22} />
        <RA v={g.A} a={pB} b={pK} start={S0} size={22} />
        <Poly pts={[g.A, g.H, pC, pK]} start={l(3, 0.1)} fill={GRN} fillOp={0.22} />
        <Ln a={g.A} b={g.D} start={l(0, 0.05)} color={MET} w={4} dur={20} />
        <RA v={g.D} a={g.A} b={pC} start={l(0, 0.25)} size={20} />
        <Ln a={pC} b={g.F} start={l(1, 0.1)} color={MET} w={4} dur={40} />
        <RA v={g.F} a={pC} b={g.A} start={l(1, 0.8)} size={20} />
        <Ln a={g.A} b={g.H} start={l(0, 0.4)} color={GRN} w={11} dur={14} />
        <Dt p={g.H} start={l(0, 0.3)} color={GRN} r={13} />
        <Par a={g.A} b={g.H} n={1} start={l(0, 0.7)} />
        <Par a={pC} b={pK} n={1} start={l(0, 0.7)} />
        <Par a={pC} b={g.H} n={2} start={l(2, 0.4)} />
        <Par a={pK} b={g.A} n={2} start={l(2, 0.4)} />
        <Tk a={g.A} b={g.H} n={1} start={l(4, 0.1)} />
        <Tk a={pC} b={pK} n={1} start={l(4, 0.1)} />
        {f >= l(4, 0.25) && <line x1={sl(pC, g.H)[0]} y1={sl(pC, g.H)[1]} x2={sl(pK, g.A)[0]} y2={sl(pK, g.A)[1]} stroke={ORG} strokeWidth={9} strokeLinecap="round" opacity={0.9} />}
      </Svg>
      <KC start={l(0, 0.4)} solid={l(4, 0.2)} />
      <Pulse at0={l(2, 0.1)}>{(k) => <Svg>{f >= l(2, 0.1) && <circle cx={g.A[0]} cy={g.A[1]} r={26 + 22 * k} fill="none" stroke={RED} strokeWidth={6} opacity={k} />}</Svg>}</Pulse>
      <Tg p={[g.H[0] - 38, g.H[1]]} start={l(0, 0.3)} color={GRN}>H</Tg>
      <Row y={110} start={l(0, 0.15)} tex={T`AH \perp BC`} size={56} />
      <Row y={180} start={l(0, 0.4)} tex={T`KC \perp BC`} size={56} />
      <Row y={250} start={l(0, 0.75)} tex={T`AH \parallel KC`} size={56} color={GRN} />
      <Row y={340} start={l(1, 0.2)} tex={T`CH \perp AB`} size={56} />
      <Row y={410} start={l(2, 0.1)} tex={T`KA \perp AB`} size={56} />
      <Row y={480} start={l(2, 0.5)} tex={T`CH \parallel KA`} size={56} color={GRN} />
      <Chip x={RX} y={565} start={l(3, 0.35)} color={GRN} soft size={52}>AHCK = parallelogram</Chip>
      <Row y={655} start={l(4, 0.1)} tex={T`AH = KC`} size={84} color={OK} />
    </>
  );
};

// ---------- solution 1: Pythagoras ----------
const Sol1Calc: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = geo(MX);
  const end = at(scene, 2, 0.93);
  return (
    <>
      <Base />
      <BC />
      <Dia />
      <KA />
      <Svg>
        <Poly pts={[g.A, g.H, pC, pK]} start={S0} end={l(0, 0.1)} fill={GRN} fillOp={0.22} />
        <Poly pts={[pB, pC, pK]} start={l(0, 0.1)} fill={BLU} fillOp={0.2} stroke={BLU} w={5} />
        <Ln a={g.A} b={g.H} start={S0} color={GRN} w={11} />
        <Dt p={g.H} start={S0} color={GRN} r={13} />
        <RA v={pC} a={pB} b={pK} start={S0} size={22} />
      </Svg>
      <Tg p={[g.H[0] - 38, g.H[1]]} start={S0} color={GRN}>H</Tg>
      <KC start={S0} />
      <Tg p={m(-4, 5.6)} start={l(0, 0.35)} color={BLU}>26</Tg>
      <Tg p={[pK[0] + 52, m(12, 5)[1]]} start={l(0, 0.55)} end={l(2, 0.78)} color={VIO} size={64}>?</Tg>
      <Tg p={[pK[0] + 62, m(12, 5)[1]]} start={l(2, 0.78)} color={OK} size={60}>10</Tg>
      <Tg p={[g.A[0] - 56, (g.A[1] + g.H[1]) / 2]} start={l(2, 0.78)} color={OK} size={60}>10</Tg>
      <Row y={150} start={l(1, 0.1)} tex={T`KC^2 = 26^2 - 24^2`} />
      <Row y={260} start={l(1, 0.55)} tex={T`= 676 - 576 = 100`} />
      <EqSplit x={RX} y={380} parts={[[T`KC = \sqrt{100}`, l(2, 0.15)], [T`= 10`, l(2, 0.78)]]} />
      <Row y={490} start={l(2, 0.78)} tex={T`AH = 10`} color={OK} size={84} />
      <Choices x={RX} y={650} greenAt={end} />
      <Confetti x={1650} y={300} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 1: slide ----------
const Sol1Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const ax = glideX(f, l(0, 0.05), l(1, 0.6));
  const g = geo(ax);
  const k = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - l(1, 0.35)) / 40)));
  return (
    <>
      <Base ax={ax} />
      <BC />
      <Dia />
      <KA ax={ax} />
      <Svg>
        <Poly pts={[g.A, g.H, pC, pK]} start={S0} fill={GRN} fillOp={0.2} />
        <Ln a={pC} b={pK} start={S0} color={GRN} w={11 + 8 * k} />
        <RA v={pC} a={pB} b={pK} start={S0} size={22} />
      </Svg>
      <Alts ax={ax} />
      <AHseg ax={ax} />
      <Tg p={[g.A[0] - 56 + (g.H[0] - g.A[0]) * 0, (g.A[1] + g.H[1]) / 2]} start={S0} color={OK} size={60}>10</Tg>
      <Tg p={[pK[0] + 62, m(12, 5)[1]]} start={S0} color={OK} size={60}>10</Tg>
      <Svg><Pin p={pB} start={l(1, 0.1)} /><Pin p={pC} start={l(1, 0.2)} /><Pin p={pK} start={l(1, 0.3)} /></Svg>
      <Chip x={RX} y={170} start={l(0, 0.2)} color={GRN} soft size={56}>A glides, H follows</Chip>
      <Chip x={RX} y={330} start={l(1, 0.1)} color={RED} soft size={56}>B, C, K never move</Chip>
      <Chip x={RX} y={470} start={l(1, 0.4)} color={GRN} soft size={56}>KC stays 10</Chip>
      <Chip x={RX} y={610} start={l(1, 0.65)} color={GRN} size={56}>so AH stays 10</Chip>
    </>
  );
};

// ---------- solution 2: a handy spot ----------
const Sol2Pick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const pA = m(0, 18);
  const xs = [-9, -6, -3, 0, 3, 6, 9];
  return (
    <>
      <Base ax={0} tri={l(2, 0.3)} lab={S0} noA />
      <Svg>
        <Dt p={pB} start={S0} /><Dt p={pC} start={S0} />
        <Ln a={pB} b={pC} start={S0} color={VIO} w={9} dur={1} />
        {xs.map((x, i) => <Dt key={i} p={mp(onTop(x))} start={l(1, 0.1 + 0.1 * i)} end={l(2, 0.25)} color={VIO} r={13} />)}
        <Ln a={pA} b={pM} start={l(2, 0.55)} color={MET} w={5} dur={20} />
        <Dt p={pA} start={l(2, 0.3)} r={15} />
        <Dt p={pM} start={l(2, 0.5)} />
        <Dt p={pO} start={l(2, 0.7)} color={VIO} r={12} />
        <Poly pts={[pO, pM, pB]} start={l(3, 0.1)} fill={VIO} fillOp={0.15} stroke={VIO} w={5} />
        <RA v={pM} a={pO} b={pB} start={l(3, 0.2)} size={24} />
        <Ln a={pO} b={pM} start={l(3, 0.55)} color={VIO} w={10} dur={14} />
        <Ln a={pO} b={pA} start={l(4, 0.1)} color={VIO} w={8} dur={18} />
        <Arc v={pA} a={pM} b={pB} r={90} start={l(5, 0.3)} />
        <Arc v={pA} a={pM} b={pC} r={90} start={l(5, 0.3)} />
      </Svg>
      <Tg p={[pA[0] + 48, pA[1] + 4]} start={l(2, 0.3)}>A</Tg>
      <Tg p={[500, 692]} start={S0} color={VIO}>24</Tg>
      <Tg p={[pB[0] - 38, pB[1] + 30]} start={S0}>B</Tg>
      <Tg p={[pC[0] + 38, pC[1] + 30]} start={S0}>C</Tg>
      <Tg p={[pM[0] + 34, pM[1] - 30]} start={l(2, 0.5)}>M</Tg>
      <Tg p={[pO[0] + 34, pO[1] + 4]} start={l(2, 0.7)} color={VIO}>O</Tg>
      <Tg p={m(-6, -1.6)} start={l(3, 0.3)} color={VIO}>12</Tg>
      <Tg p={m(-6.9, 3.9)} start={l(3, 0.3)} color={VIO}>13</Tg>
      <Tg p={m(1.4, 3.2)} start={l(3, 0.6)} color={VIO}>5</Tg>
      <Tg p={m(1.5, 11.5)} start={l(4, 0.15)} color={VIO}>13</Tg>
      <Tg p={[pA[0] - 190, pA[1] + 150]} start={l(5, 0.4)} color={RED} size={52}>&lt; 45°</Tg>
      <Tg p={[pA[0] + 190, pA[1] + 150]} start={l(5, 0.4)} color={RED} size={52}>&lt; 45°</Tg>
      <Chip x={RX} y={140} start={l(0, 0.4)} end={l(2, 0.3)} color={VIO} size={64}>Where is A?</Chip>
      <Row y={300} start={l(3, 0.45)} tex={T`5,\ 12,\ 13`} size={60} />
      <Row y={400} start={l(3, 0.6)} tex={T`OM = 5`} color={VIO} size={64} />
      <Row y={520} start={l(4, 0.4)} tex={T`AM = 5 + 13 = 18`} size={64} />
      <Row y={650} start={l(5, 0.1)} tex={T`18 > 12 \ \checkmark`} size={72} color={OK} />
      <Chip x={RX} y={740} start={l(5, 0.55)} color={OK} soft size={48}>allowed: still acute</Chip>
      <Tg p={[pA[0], pA[1] - 54]} start={S0} end={l(2, 0.3)} color={VIO} size={64}>{f < l(2, 0.3) ? '?' : ''}</Tg>
    </>
  );
};

// ---------- solution 2: similar triangles ----------
const Sol2Shape: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const pA = m(0, 18), pH = m(0, 8);
  const E = mp(proj([-12, 0], [0, 18], [12, 0]));
  // pulled-out copies, 12 px per unit, M at the bottom left
  const cm = (x: number, y: number): P => [x, 560 - 12 * y];
  const a1 = cm(1000, 0), a2 = cm(1000, 18), a3 = cm(1144, 0);
  const b1 = cm(1330, 0), b2 = cm(1330, 12), b3 = cm(1426, 0);
  const end5 = at(scene, 4, 0.93);
  return (
    <>
      <Base ax={0} />
      <BC />
      <Svg>
        <Ln a={pA} b={pM} start={S0} color={MET} w={5} dur={1} />
        <Dt p={pM} start={S0} />
        <Poly pts={[pB, pM, pH]} start={l(0, 0.1)} fill={ORG} fillOp={0.28} stroke={ORG} w={6} />
        <Poly pts={[pA, pM, pC]} start={l(0, 0.2)} fill={BLU} fillOp={0.18} stroke={BLU} w={6} />
        <Ln a={pB} b={E} start={l(1, 0.1)} color={MET} w={4} dur={30} />
        <RA v={E} a={pB} b={pA} start={l(1, 0.5)} size={20} />
        <Arc v={pB} a={pM} b={pH} r={64} start={l(1, 0.55)} color={RED} />
        <Arc v={pA} a={pM} b={pC} r={64} start={l(2, 0.3)} color={RED} />
        <Dt p={pH} start={S0} color={GRN} r={13} />
        <Ln a={pA} b={pH} start={l(4, 0.5)} color={GRN} w={12} dur={16} />
        <Poly pts={[a1, a2, a3]} start={l(0, 0.5)} fill={BLU} fillOp={0.18} stroke={BLU} w={5} />
        <Poly pts={[b1, b2, b3]} start={l(0, 0.6)} fill={ORG} fillOp={0.28} stroke={ORG} w={5} />
        <RA v={a1} a={a2} b={a3} start={l(0, 0.6)} size={18} />
        <RA v={b1} a={b2} b={b3} start={l(0, 0.7)} size={18} />
        <Arc v={a2} a={a1} b={a3} r={44} start={l(2, 0.4)} color={RED} w={6} />
        <Arc v={b2} a={b1} b={b3} r={44} start={l(2, 0.4)} color={RED} w={6} />
      </Svg>
      <Tg p={[pA[0] + 48, pA[1] + 4]} start={S0}>A</Tg>
      <Tg p={[pM[0] - 4, pM[1] - 38]} start={S0}>M</Tg>
      <Tg p={[pH[0] - 38, pH[1]]} start={S0} color={GRN}>H</Tg>
      <Tg p={[a1[0] - 46, (a1[1] + a2[1]) / 2]} start={l(0, 0.7)} color={BLU} size={48}>18</Tg>
      <Tg p={[(a1[0] + a3[0]) / 2, a1[1] + 40]} start={l(0, 0.7)} color={BLU} size={48}>12</Tg>
      <Tg p={[b1[0] - 46, (b1[1] + b2[1]) / 2]} start={l(0, 0.8)} color={ORG} size={48}>12</Tg>
      <Tg p={[(b1[0] + b3[0]) / 2, b1[1] + 40]} start={l(4, 0.3)} color={ORG} size={48}>8</Tg>
      <Tg p={[pH[0] + 30, (pH[1] + pM[1]) / 2]} start={l(4, 0.3)} color={ORG} size={52}>8</Tg>
      <Tg p={[pA[0] + 40, (pA[1] + pH[1]) / 2 - 10]} start={l(4, 0.75)} color={OK} size={60}>10</Tg>
      <Row y={110} start={l(1, 0.5)} tex={T`\angle HBM = 90^\circ - \angle C`} size={54} />
      <Row y={190} start={l(2, 0.35)} tex={T`\angle CAM = 90^\circ - \angle C`} size={54} />
      <Chip x={RX} y={262} start={l(2, 0.6)} color={GRN} size={44}>same shape</Chip>
      <Win from={l(3, 0.15)} to={l(4, 0)}>
        <Row y={640} start={l(3, 0.15)} tex={T`\dfrac{12}{18} = \dfrac{2}{3}`} size={64} />
      </Win>
      <Win from={l(4, 0.1)} to={l(5, 0)}>
        <Row y={630} start={l(4, 0.15)} tex={T`HM = \tfrac{2}{3} \times 12 = 8`} size={60} />
        <Row y={740} start={l(4, 0.55)} tex={T`AH = 18 - 8 = 10`} size={72} color={OK} />
      </Win>
      <Chip x={RX} y={640} start={l(5, 0.1)} color={GRN} soft size={52}>handy spot: fast</Chip>
      <Chip x={RX} y={750} start={l(5, 0.5)} color={VIO} soft size={52}>diameter: shows why</Chip>
      <Chime start={end5} />
    </>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ y?: number; start: number; end?: number; letter: string; val: string }> = ({ y = 130, start, end = INF, letter, val }) => (
  <>
    <Card x={RX} y={y} w={560} h={110} start={start} end={end} />
    <Label x={RX + 36} y={y + 14} start={start} end={end} size={70} color={RED} center={false}>
      <span style={{ color: C.muted, marginRight: 18 }}>{letter}</span>{val} ✗
    </Label>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = geo(MX);
  return (
    <>
      <Base />
      <BC />
      <Dia />
      <KA />
      <Svg>
        <Poly pts={[pB, pC, pK]} start={l(1, 0.1)} end={l(2, 0)} fill={BLU} fillOp={0.18} stroke={BLU} w={5} />
        <Ln a={pO} b={pM} start={l(0, 0.3)} end={l(2, 0)} color={VIO} w={12} dur={14} />
        <Tk a={pB} b={pO} n={1} start={l(1, 0.3)} end={l(2, 0)} />
        <Tk a={pO} b={pK} n={1} start={l(1, 0.3)} end={l(2, 0)} />
        <Tk a={pB} b={pM} n={2} start={l(1, 0.4)} end={l(2, 0)} />
        <Tk a={pM} b={pC} n={2} start={l(1, 0.4)} end={l(2, 0)} />
        <Ln a={pM} b={pC} start={l(2, 0.2)} end={l(3, 0)} color={AMB} w={13} dur={14} />
        <Ln a={g.A} b={pO} start={l(3, 0.3)} color={VIO} w={9} dur={16} />
        <Ln a={pB} b={pK} start={l(4, 0.15)} color={ORG} w={13} dur={30} />
        <Ln a={g.A} b={g.H} start={S0} color={GRN} w={11} />
        <Dt p={g.H} start={S0} color={GRN} r={13} />
        <Dt p={pM} start={S0} />
      </Svg>
      <KC start={S0} />
      <Tg p={[g.H[0] - 38, g.H[1]]} start={S0} color={GRN}>H</Tg>
      <Tg p={[pM[0] - 4, pM[1] - 38]} start={S0}>M</Tg>
      <Tg p={[pK[0] + 62, m(12, 5)[1]]} start={l(4, 0.6)} color={OK} size={52}>10</Tg>
      <Trap start={l(0, 0.05)} end={l(2, 0)} letter="A" val="5" />
      <Row y={270} start={l(0, 0.4)} end={l(2, 0)} tex={T`OM = 5`} color={VIO} size={64} />
      <Row y={380} start={l(1, 0.55)} end={l(2, 0)} tex={T`KC = 2 \times OM = 2 \times 5`} size={60} />
      <Trap start={l(2, 0.05)} end={l(3, 0)} letter="C" val="12" />
      <Row y={270} start={l(2, 0.3)} end={l(3, 0)} tex={T`24 \div 2 = 12`} size={64} />
      <Trap start={l(3, 0.05)} end={l(4, 0)} letter="D" val="13" />
      <Row y={270} start={l(3, 0.35)} end={l(4, 0)} tex={T`AO = 13 \text{ (the radius)}`} size={60} color={VIO} />
      <Trap start={l(4, 0.05)} letter="E" val="26" />
      <Chip x={RX} y={270} start={l(4, 0.3)} color={ORG} soft size={52}>BK = longest side</Chip>
      <Row y={390} start={l(4, 0.6)} tex={T`KC < BK`} size={72} />
    </>
  );
};

// ---------- variant (radius 10, AH = 12) ----------
const vm = (x: number, y: number): P => [500 + 36 * x, 680 - 36 * y];
const VB = vm(-8, 0), VC = vm(8, 0), VO = vm(0, 6), VK = vm(8, 12), VA = vm(-4, 15.165), VH = vm(-4, 3.165);
const VarFig: React.FC<{ lab?: string; children?: React.ReactNode }> = ({ lab = '?', children }) => (
  <>
    <Svg>
      <Ring c={VO} r={360} start={S0} color={RING} w={4} />
      <Poly pts={[VA, VB, VC]} start={S0} stroke={INK} w={6} />
      <Ln a={VB} b={VC} start={S0} color={VIO} w={9} dur={1} />
      {[VA, VB, VC].map((p, i) => <Dt key={i} p={p} start={S0} />)}
      {children}
    </Svg>
    <Tg p={[VA[0] + 48, VA[1] + 4]} start={S0}>A</Tg>
    <Tg p={[VB[0] - 38, VB[1] + 30]} start={S0}>B</Tg>
    <Tg p={[VC[0] + 38, VC[1] + 30]} start={S0}>C</Tg>
    <Tg p={[500, 772]} start={S0} color={VIO} size={56}>{lab}</Tg>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VarFig>
        <Ln a={VA} b={VH} start={l(1, 0.1)} color={GRN} w={12} dur={16} />
        <Dt p={VH} start={l(1, 0.1)} color={GRN} r={13} />
      </VarFig>
      <Tg p={[VH[0] - 38, VH[1]]} start={l(1, 0.1)} color={GRN}>H</Tg>
      <Tg p={[VA[0] - 70, (VA[1] + VH[1]) / 2]} start={l(1, 0.3)} color={GRN} size={56}>12</Tg>
      <Chip x={RX} y={170} start={l(0, 0.35)} color={VIO} soft size={56}>radius 10</Chip>
      <Chip x={RX} y={300} start={l(1, 0.3)} color={GRN} size={56}>AH = 12</Chip>
      <Chip x={RX} y={430} start={l(1, 0.6)} color={VIO} size={56}>BC = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarFig>
      <Ln a={VA} b={VH} start={S0} color={GRN} w={12} />
      <Dt p={VH} start={S0} color={GRN} r={13} />
    </VarFig>
    <Tg p={[VH[0] - 38, VH[1]]} start={S0} color={GRN}>H</Tg>
    <Tg p={[VA[0] - 70, (VA[1] + VH[1]) / 2]} start={S0} color={GRN} size={56}>12</Tg>
    <Chip x={RX} y={170} start={S0} color={VIO} soft size={56}>radius 10</Chip>
    <Chip x={RX} y={300} start={S0} color={GRN} size={56}>AH = 12</Chip>
    <Chip x={RX} y={430} start={S0} color={VIO} size={56}>BC = ?</Chip>
    <Countdown scene={scene} seconds={5} x={1650} y={640} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const end = at(scene, 3, 0.93);
  const f = useCurrentFrame();
  return (
    <>
      <VarFig lab={f >= end ? '16' : '?'}>
        <Poly pts={[VA, VH, VC, VK]} start={l(1, 0.1)} fill={GRN} fillOp={0.22} />
        <Ln a={VA} b={VH} start={S0} color={GRN} w={12} />
        <Ln a={VB} b={VK} start={l(0, 0.1)} color={ORG} w={8} dur={50} />
        <Dt p={VO} start={l(0, 0.1)} color={VIO} r={12} />
        <Dt p={VK} start={l(0, 0.5)} />
        <Ln a={VC} b={VK} start={l(1, 0.2)} color={GRN} w={11} dash="14 10" dur={16} />
        <Ln a={VK} b={VA} start={l(1, 0.4)} color={MET} w={6} dur={20} />
        <RA v={VC} a={VB} b={VK} start={l(2, 0.1)} size={22} />
        <Dt p={VH} start={S0} color={GRN} r={13} />
      </VarFig>
      <Tg p={[VO[0] + 30, VO[1] + 36]} start={l(0, 0.15)} color={VIO}>O</Tg>
      <Tg p={[VK[0] + 38, VK[1]]} start={l(0, 0.5)}>K</Tg>
      <Tg p={[VH[0] - 38, VH[1]]} start={S0} color={GRN}>H</Tg>
      <Tg p={[VC[0] + 52, (VC[1] + VK[1]) / 2]} start={l(1, 0.5)} color={GRN} size={52}>12</Tg>
      <Tg p={[VA[0] - 70, (VA[1] + VH[1]) / 2]} start={S0} color={GRN} size={52}>12</Tg>
      <EqSplit x={RX} y={150} size={64} parts={[[T`BK =`, l(0, 0.5)], [T`2 \times 10`, l(0, 0.65)], [T`= 20`, l(0, 0.85)]]} />
      <Row y={260} start={l(1, 0.55)} tex={T`KC = AH = 12`} size={64} color={GRN} />
      <Row y={380} start={l(2, 0.25)} tex={T`BC^2 = 20^2 - 12^2`} size={64} />
      <Row y={490} start={l(2, 0.6)} tex={T`= 400 - 144`} size={64} />
      <Row y={600} start={l(3, 0.2)} tex={T`= 256`} size={64} />
      <EqSplit x={RX} y={720} size={72} color={OK} parts={[[T`BC = \sqrt{256}`, l(3, 0.5)], [T`= 16`, l(3, 0.89)]]} />
      <Confetti x={1650} y={300} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = geo(MX);
  return (
    <>
      <Base />
      <BC />
      <Dia start={l(0, 0.3)} />
      <KA start={l(0, 0.5)} />
      <Svg>
        <Poly pts={[g.A, g.H, pC, pK]} start={l(0, 0.65)} fill={GRN} fillOp={0.22} />
        <Ln a={pC} b={pK} start={l(0, 0.55)} color={GRN} w={9} dur={14} />
        <Ln a={pC} b={g.H} start={l(0, 0.6)} color={MET} w={5} dur={14} />
        <Ln a={g.A} b={g.H} start={S0} color={GRN} w={11} />
        <Dt p={g.H} start={S0} color={GRN} r={13} />
        <Ln a={pO} b={pM} start={l(1, 0.15)} color={VIO} w={12} dur={16} />
        <Dt p={pM} start={l(1, 0.1)} />
      </Svg>
      <Tg p={[g.H[0] - 38, g.H[1]]} start={S0} color={GRN}>H</Tg>
      <Tg p={[pM[0] - 4, pM[1] - 38]} start={l(1, 0.1)}>M</Tg>
      <EqSplit x={RX} y={300} size={100} parts={[[gc('AH'), l(1, 0.2)], [T`= 2 \times`, l(1, 0.35)], [T`OM`, l(1, 0.5)]]} lastColor={VIO} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-diameter': Sol1Diameter,
  'sol1-box': Sol1Box,
  'sol1-calc': Sol1Calc,
  'sol1-slide': Sol1Slide,
  'sol2-pick': Sol2Pick,
  'sol2-shape': Sol2Shape,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): circle, BC = 24, MAIN triangle with AH and "?", two ghost corners. No O, K, answer.
export const Thumb: React.FC = () => {
  const s = (x: number, y: number): P => [330 + 24 * x, 18 + 24 * (18 - y)];
  const lab = (p: P, t: string, color: string) => (
    <text x={p[0]} y={p[1]} fontSize={72} fontWeight={900} textAnchor="middle" fill={color} stroke="#f6f7fb" strokeWidth={10} paintOrder="stroke" fontFamily="Nunito, sans-serif">{t}</text>
  );
  const a = s(-6.6, 16.2), h = s(-6.6, 6.2), b = s(-12, 0), c = s(12, 0);
  const g1 = s(-9, onTop(-9)[1]), g2 = s(6, onTop(6)[1]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['One corner', <span key="u" style={{ color: RED }}>unknown?</span>]}>
      <svg width={660} height={660} viewBox="0 0 660 660" style={{ overflow: 'visible' }}>
        <circle cx={330} cy={s(0, 5)[1]} r={312} fill="none" stroke="#b4bbcd" strokeWidth={7} />
        <polygon points={[a, b, c].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <line x1={b[0]} y1={b[1]} x2={c[0]} y2={c[1]} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
        <line x1={a[0]} y1={a[1]} x2={h[0]} y2={h[1]} stroke={GRN} strokeWidth={16} strokeLinecap="round" />
        {[g1, g2].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={16} fill={VIO} opacity={0.4} />)}
        {[a, b, c].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={15} fill={C.ink} stroke="#fff" strokeWidth={4} />)}
        <circle cx={h[0]} cy={h[1]} r={16} fill={GRN} stroke="#fff" strokeWidth={4} />
        {lab([a[0] - 44, a[1] - 14], 'A', C.ink)}
        {lab([b[0] - 6, b[1] + 70], 'B', C.ink)}
        {lab([c[0] + 6, c[1] + 70], 'C', C.ink)}
        {lab([b[0] / 2 + c[0] / 2, b[1] + 70], '24', VIO)}
        {lab([h[0] + 52, (a[1] + h[1]) / 2 + 24], '?', GRN)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
