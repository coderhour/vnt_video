import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { NUNITO } from '../../lib/fonts';
import { ThumbFrame } from '../../lib/Thumb';
import SEGS from './segs.json';

export const SLUG = '2026-11-19-triangle-45-60-side';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const GT = 'rgba(12, 194, 129, 0.26)';
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.22)';
const BLU = C.blue;
const AMB = '#f08a0c'; // the height: warm orange
const RED = C.red;
const INK = '#6b7385';

// ---------- timing from the WAVs: voiced segments per line (segs.json), phrase position by character share ----------
const SG = SEGS as unknown as Record<string, [number, number][]>;
const clean = (t: string) => t.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').toLowerCase();
/** Scene-relative frame where `phrase` starts being spoken in line i (estimate, slightly late on purpose). */
const wf = (s: Scene, i: number, phrase: string, off = 4) => {
  const t = clean(s.lines[i].text);
  const k = t.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  const segs = SG[`${s.id}:${i}`];
  const V = segs.reduce((a, [x, y]) => a + (y - x), 0);
  let target = (k / t.length) * V;
  for (const [a, b] of segs) {
    if (target <= b - a) return s.lines[i].from + a + target + off;
    target -= b - a;
  }
  return s.lines[i].from + segs[segs.length - 1][1];
};
/** Start of the k-th voiced segment of line i (use after a <short pause>). */
const segStart = (s: Scene, i: number, k: number, off = 3) => s.lines[i].from + SG[`${s.id}:${i}`][k][0] + off;
/** Frame just after the last voiced sound of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const segs = SG[`${s.id}:${i}`];
  return s.lines[i].from + segs[segs.length - 1][1] + 2;
};

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 62, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A row built piece by piece: each part appears at its own frame. */
const Build: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; gap?: number; color?: string }> = ({ x, y, parts, end = INF, size = 64, gap = 22, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f >= end || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([tex, st], i) => (
        <div key={i} style={{ opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 14}px)` }}>
          <Tex tex={tex} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; rot?: number; pulse?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, rot = 0, pulse, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bump = pulse === undefined ? 0 : Math.max(0, Math.sin(((f - pulse) / 26) * Math.PI)) * (f >= pulse && f < pulse + 26 ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${1 + 0.28 * bump})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; color?: string; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 48, color = C.ink, border, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '20px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.28, color, border: border ? `5px solid ${border}` : 'none', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CheckMark: React.FC<{ x: number; y: number; start: number; color?: string; size?: number }> = ({ x, y, start, color = C.green, size = 70 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};


// ---------- geometry (maths units, y up; px = origin + scale * unit) ----------
type P = [number, number];
const mk = (s: number, ox: number, oy: number) => (p: P): P => [ox + p[0] * s, oy - p[1] * s];
const KQ = mk(60, 150, 670);
const KV = mk(66, 150, 640);
const QOFF = { A: [9.622, 7.518] as P, C: [12.358, 0] as P }; // drawn B 38 deg, C 70 deg (labels still say 45 and 60)
const QTRUE = { A: [6.928, 6.928] as P, C: [10.928, 0] as P };
const VOFF = { A: [3.441, 4.915] as P, C: [8.356, 0] as P }; // drawn B 55 deg, C 45 deg (labels say 45 and 30)
const VTRUE = { A: [4.243, 4.243] as P, C: [11.591, 0] as P };
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
type Tri = { A: P; B: P; C: P; D: P; E: P };
/** Pixel points for a figure; E = C mirrored over the height AD. */
const tri = (k: (p: P) => P, off: { A: P; C: P }, tru: { A: P; C: P }, m: number): Tri => {
  const A = k(lerp(off.A, tru.A, m)), C = k(lerp(off.C, tru.C, m)), B = k([0, 0]);
  const D: P = [A[0], B[1]];
  return { A, B, C, D, E: [2 * D[0] - C[0], B[1]] };
};
const unit = (v: P, p: P): P => { const dx = p[0] - v[0], dy = p[1] - v[1], L = Math.hypot(dx, dy); return [dx / L, dy / L]; };
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/** Point beside the middle of segment pq, `d` px away on the side away from `c`. */
const beside = (p: P, q: P, c: P, d: number): P => {
  const m = mid(p, q);
  let nx = -(q[1] - p[1]), ny = q[0] - p[0];
  const L = Math.hypot(nx, ny); nx /= L; ny /= L;
  if ((c[0] - m[0]) * nx + (c[1] - m[1]) * ny > 0) { nx = -nx; ny = -ny; }
  return [m[0] + nx * d, m[1] + ny * d];
};
const bis = (v: P, a: P, b: P, d: number): P => {
  const ua = unit(v, a), ub = unit(v, b);
  const sx = ua[0] + ub[0], sy = ua[1] + ub[1], L = Math.hypot(sx, sy);
  return [v[0] + (sx / L) * d, v[1] + (sy / L) * d];
};
const bump = (f: number, s: number, d = 26) => (f >= s && f < s + d ? Math.sin(((f - s) / d) * Math.PI) : 0);
const vis = (f: number, start: number, end: number) => ease(f, start, 10) * (1 - ease(f, end - 8, 8));

// ---------- svg pieces ----------
const Tx: React.FC<{ x: number; y: number; size?: number; color?: string; op?: number; children: React.ReactNode }> = ({ x, y, size = 56, color = C.ink, op = 1, children }) => (
  <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={color} opacity={op}>{children}</text>
);
const Poly: React.FC<{ pts: P[]; fill: string; start: number; end?: number; op?: number }> = ({ pts, fill, start, end = INF, op = 1 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end) * op;
  if (o <= 0) return null;
  return <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={fill} opacity={o} />;
};
/** Line from a to b that draws itself on from `start`. */
const Ln: React.FC<{ a: P; b: P; color: string; w?: number; start?: number; dur?: number; end?: number; dash?: string; op?: number }> = ({ a, b, color, w = 8, start = 0, dur = 22, end = INF, dash, op = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur), o = (1 - ease(f, end - 8, 8)) * op;
  if (p <= 0 || o <= 0) return null;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
/** Angle arc (+ svg label) at v between the rays toward a and b. */
const Ang: React.FC<{ v: P; a: P; b: P; r?: number; lr?: number; text?: string; color?: string; start?: number; end?: number; pulse?: number; size?: number; shift?: P }> = ({ v, a, b, r = 70, lr = 150, text, color = BLU, start = 0, end = INF, pulse, size = 50, shift = [0, 0] }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const ua = unit(v, a), ub = unit(v, b), cr = ua[0] * ub[1] - ua[1] * ub[0];
  const p1 = [v[0] + ua[0] * r, v[1] + ua[1] * r], p2 = [v[0] + ub[0] * r, v[1] + ub[1] * r];
  const bp = pulse === undefined ? 0 : bump(f, pulse);
  const L = bis(v, a, b, lr);
  return (
    <g opacity={o}>
      <path d={`M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${cr > 0 ? 1 : 0} ${p2[0]} ${p2[1]}`} fill="none" stroke={color} strokeWidth={6 + 5 * bp} strokeLinecap="round" />
      {text && <g transform={`translate(${L[0] + shift[0]} ${L[1] + shift[1]}) scale(${1 + 0.3 * bp})`}><Tx x={0} y={0} size={size} color={color}>{text}</Tx></g>}
    </g>
  );
};
/** Right-angle square at v between the rays toward a and b. */
const RA: React.FC<{ v: P; a: P; b: P; s?: number; start: number; end?: number; color?: string }> = ({ v, a, b, s = 34, start, end = INF, color = INK }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const ua = unit(v, a), ub = unit(v, b);
  const p1 = [v[0] + ua[0] * s, v[1] + ua[1] * s], p2 = [p1[0] + ub[0] * s, p1[1] + ub[1] * s], p3 = [v[0] + ub[0] * s, v[1] + ub[1] * s];
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};
/** Equal-side tick marks across the middle of segment ab. */
const Tk: React.FC<{ a: P; b: P; n?: number; color: string; start: number; end?: number }> = ({ a, b, n = 1, color, start, end = INF }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const m = mid(a, b), u = unit(a, b), nx = -u[1], ny = u[0];
  return (
    <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round">
      {range(n).map((i) => {
        const t = (i - (n - 1) / 2) * 16;
        return <line key={i} x1={m[0] + u[0] * t - nx * 17} y1={m[1] + u[1] * t - ny * 17} x2={m[0] + u[0] * t + nx * 17} y2={m[1] + u[1] * t + ny * 17} />;
      })}
    </g>
  );
};
/** HTML label centred on (x, y); pops in at `start`, pulses at `pulse`. */
const FL: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; pulse?: number; children: React.ReactNode }> = ({ x, y, start = 0, end = INF, size = 52, color = C.ink, pulse, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const b = pulse === undefined ? 0 : bump(f, pulse);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${(0.6 + 0.4 * Math.min(1, pop(f, start))) * (1 + 0.3 * b)})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1 }}>
      {children}
    </div>
  );
};
const FT: React.FC<{ x: number; y: number; tex: string; start?: number; end?: number; size?: number; color?: string; pulse?: number }> = ({ x, y, tex, start = 0, end = INF, size = 52, color = C.ink, pulse }) => (
  <FL x={x} y={y} start={start} end={end} size={size} color={color} pulse={pulse}><Tex tex={tex} size={size} color={color} /></FL>
);

/** Outline of the triangle plus the A, B, C letters (and D / C' when asked). */
const Core: React.FC<{ t: Tri; dStart?: number; dEnd?: number; eStart?: number; eEnd?: number }> = ({ t, dStart, dEnd, eStart, eEnd }) => {
  const f = useCurrentFrame();
  return (
    <>
      <path d={`M ${t.B.join(' ')} L ${t.C.join(' ')} L ${t.A.join(' ')} Z`} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <Tx x={t.A[0]} y={t.A[1] - 44}>A</Tx>
      <Tx x={t.B[0] - 40} y={t.B[1] + 36}>B</Tx>
      <Tx x={t.C[0] + 40} y={t.C[1] + 36}>C</Tx>
      {dStart !== undefined && <Tx x={t.D[0]} y={t.D[1] + 40} op={vis(f, dStart, dEnd ?? INF)}>D</Tx>}
      {eStart !== undefined && <Tx x={t.E[0] - 14} y={t.E[1] + 40} op={vis(f, eStart, eEnd ?? INF)}>C′</Tx>}
    </>
  );
};
/** The given angles at B and C, drawn from the live points. */
const GivenAngles: React.FC<{ t: Tri; bt?: string; ct?: string; bPulse?: number; cPulse?: number; start?: number; end?: number; color?: string; cShift?: P; cLr?: number }> = ({ t, bt = '45°', ct = '60°', bPulse, cPulse, start = 0, end = INF, color = BLU, cShift, cLr = 190 }) => (
  <>
    <Ang v={t.B} a={t.C} b={t.A} text={bt} start={start} end={end} pulse={bPulse} color={color} />
    <Ang v={t.C} a={t.B} b={t.A} lr={cLr} text={ct} start={start} end={end} pulse={cPulse} color={color} shift={cShift} />
  </>
);

// ---------- the prompt card (right panel) ----------
const PX = 1010;
const PromptCard: React.FC<{ start: number; end?: number; mark?: number; y?: number; size?: number; variant?: boolean }> = ({ start, end = INF, mark, y = 135, size = 46, variant }) => {
  const f = useCurrentFrame();
  const mkk = (p: number) => ({ background: `linear-gradient(${GT}, ${GT})`, backgroundSize: `${(mark === undefined ? 0 : ease(f, p, 16)) * 100}% 100%`, backgroundRepeat: 'no-repeat' as const, borderRadius: 8, padding: '0 4px' });
  return (
    <Card x={PX} y={y} w={850} start={start} end={end} size={size} color={C.ink}>
      {variant ? (
        <>Now ∠B = 45°, ∠C = 30° and AB = 6. <span style={mkk(mark ?? INF)}>What is AC?</span></>
      ) : (
        <>In triangle ABC, ∠B = 45°, ∠C = 60° and AC = 8. <span style={mkk(mark ?? INF)}>What is AB?</span></>
      )}
    </Card>
  );
};
const CH = ['4\\sqrt2', '4\\sqrt3', '4\\sqrt6', '8\\sqrt2', '8\\sqrt3'];
const ChoiceChip: React.FC<{ i: number; x: number; y: number; start: number; lit?: number; green?: number; end?: number; w?: number }> = ({ i, x, y, start, lit, green, end = INF, w = 262 }) => {
  const f = useCurrentFrame();
  const b = lit === undefined ? 0 : bump(f, lit);
  const g = green !== undefined && f >= green;
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', ...fadeUp(f, start, 10), background: g ? C.green : C.card, color: g ? '#fff' : C.ink, borderRadius: 20, padding: '10px 18px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${g ? C.green : b > 0 ? VIO : 'transparent'}`, transform: `scale(${(1 + 0.12 * b) * (g ? 1 + 0.1 * Math.max(0, 1 - (f - green!) / 18) : 1)})` }}>
      <span style={{ color: g ? '#fff' : C.muted, fontSize: 34, marginRight: 14 }}>{'ABCDE'[i]}</span>
      <Tex tex={CH[i]} size={52} color={g ? '#fff' : C.ink} />
    </div>
  );
};
const CHX = (i: number) => PX + (i % 3) * 282;
const CHY = (i: number, y0: number) => y0 + Math.floor(i / 3) * 96;

const cenOf = (t: Tri, pts: P[] = [t.A, t.B, t.C]): P => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
const TQO = tri(KQ, QOFF, QTRUE, 0);
const TQ = tri(KQ, QOFF, QTRUE, 1);
const TVO = tri(KV, VOFF, VTRUE, 0);
const TV = tri(KV, VOFF, VTRUE, 1);

// ---------- the off-scale question figure (intro, question, asked, pause) ----------
const QOff: React.FC<{ b?: number; c?: number; ac?: number; ab?: number; tag?: number }> = ({ b, c, ac, ab, tag }) => {
  const t = TQO, cen = cenOf(t);
  const l8 = beside(t.A, t.C, cen, 42), lq = beside(t.B, t.A, cen, 54);
  return (
    <>
      <Stage>
        <Core t={t} />
        <GivenAngles t={t} bPulse={b} cPulse={c} />
      </Stage>
      <FL x={l8[0]} y={l8[1]} start={2} pulse={ac}>8</FL>
      <FL x={lq[0]} y={lq[1]} start={2} size={80} color={VIO} pulse={ab}>?</FL>
      {tag !== undefined && <FL x={520} y={790} start={tag} size={46} color={RED}>not to scale</FL>}
    </>
  );
};
/** The off-scale variant figure (variant, pause). */
const VOff: React.FC<{ ab?: number; ac?: number; tag?: number }> = ({ ab, ac, tag }) => {
  const t = TVO, cen = cenOf(t);
  const l6 = beside(t.B, t.A, cen, 42), lq = beside(t.A, t.C, cen, 54);
  return (
    <>
      <Stage>
        <Core t={t} />
        <GivenAngles t={t} ct="30°" cLr={175} />
      </Stage>
      <FL x={l6[0]} y={l6[1]} start={2} pulse={ab}>6</FL>
      <FL x={lq[0]} y={lq[1]} start={2} size={80} color={VIO} pulse={ac}>?</FL>
      {tag !== undefined && <FL x={520} y={760} start={tag} size={46} color={RED}>not to scale</FL>}
    </>
  );
};

// ---------- Intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QOff ab={wf(scene, 0, 'gut guess', 0)} />
      <div style={{ position: 'absolute', left: PX + 20, top: 330, width: 830, textAlign: 'center', fontSize: 84, fontWeight: 900, lineHeight: 1.18, ...fadeUp(f, 8) }}>
        Your guess for AB?
      </div>
    </>
  );
};

// ---------- Question ----------
const Question: SceneComponent = ({ scene }) => {
  const phr = ['four root two', 'four root three', 'four root six', 'eight root two', 'eight root three'];
  return (
    <>
      <QOff b={wf(scene, 0, 'forty-five', 0)} c={wf(scene, 0, 'sixty', 0)} ac={wf(scene, 1, 'side a c', 0)} ab={wf(scene, 1, 'how long', 0)} />
      <PromptCard start={0} mark={wf(scene, 1, 'how long', 0)} />
      {CH.map((_, i) => (
        <ChoiceChip key={i} i={i} x={CHX(i)} y={CHY(i, 400)} start={4 + i} lit={wf(scene, 2, phr[i], 0)} />
      ))}
    </>
  );
};

// ---------- Asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const tB = wf(scene, 1, 'forty-five at b', 0), tC = wf(scene, 1, 'sixty at c', 0), tAC = wf(scene, 1, 'a c is eight', 0);
  const tQ = wf(scene, 2, 'find side', 0);
  return (
    <>
      <QOff b={tB} c={tC} ac={tAC} ab={tQ} tag={wf(scene, 2, 'not drawn', 0)} />
      <Chip x={PX + 20} y={190} start={tB} color={BLU}>∠B = 45°</Chip>
      <Chip x={PX + 20} y={310} start={tC} color={BLU}>∠C = 60°</Chip>
      <Chip x={PX + 20} y={430} start={tAC} color={GRN}>AC = 8</Chip>
      <Chip x={PX + 20} y={580} start={tQ} color={VIO} size={54}>AB = ?</Chip>
    </>
  );
};

// ---------- Pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QOff tag={0} />
    <PromptCard start={0} size={44} y={120} />
    <Countdown scene={scene} seconds={5} x={1440} y={585} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VOff tag={0} />
    <PromptCard start={0} size={44} y={120} variant />
    <Countdown scene={scene} seconds={5} x={1440} y={585} tick={TICK} />
  </>
);

// ---------- Solution 1: drop a height ----------
const Sol1Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tM = wf(scene, 0, 'redraw', 0);
  const m = ease(f, tM, 45);
  const t = tri(KQ, QOFF, QTRUE, m);
  const cen = cenOf(t);
  const l8 = beside(t.A, t.C, cen, 42), lq = beside(t.B, t.A, cen, 54);
  const tH = wf(scene, 1, 'drop a line', 0), tRA = wf(scene, 1, 'right angle', 0), tD = wf(scene, 1, 'call that', 0);
  const tB = wf(scene, 2, 'a d b', 0), tC = wf(scene, 2, 'a d c', 0);
  return (
    <>
      <Stage>
        <Poly pts={[t.A, t.B, t.D]} fill={VT} start={tB} />
        <Poly pts={[t.A, t.D, t.C]} fill={GT} start={tC} />
        <Core t={t} dStart={tD} />
        <GivenAngles t={t} />
        <Ln a={t.A} b={t.D} color={AMB} start={tH} dur={26} />
        <RA v={t.D} a={t.A} b={t.C} start={tRA} />
      </Stage>
      <FL x={l8[0]} y={l8[1]} start={0}>8</FL>
      <FL x={lq[0]} y={lq[1]} start={0} size={80} color={VIO}>?</FL>
      <FL x={mid(TQ.B, TQ.D)[0]} y={TQ.D[1] + 100} start={tB} size={50} color={VIO}>ADB</FL>
      <FL x={mid(TQ.D, TQ.C)[0] + 10} y={TQ.D[1] + 100} start={tC} size={50} color={GRN}>ADC</FL>
    </>
  );
};

// ---------- Solution 1: the right triangle ADC, then the flip ----------
const Sol1Right: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TQ, cen = cenOf(t);
  const l8 = beside(t.A, t.C, cen, 42), lq = beside(t.B, t.A, cen, 54);
  const L = (i: number) => at(scene, i);
  const t8 = wf(scene, 0, 'holds the eight', 0), t60 = wf(scene, 0, 'sixty at c', 0), t90 = wf(scene, 0, 'ninety', 0);
  const t1eq = wf(scene, 1, 'one hundred', 0), t1a = wf(scene, 1, 'is thirty', 0);
  const tF = wf(scene, 2, 'flip', 0), t2a = wf(scene, 2, 'sixty, sixty', 0), t2b = wf(scene, 2, 'thirty plus', 0);
  const t3 = wf(scene, 3, 'all three', 0), t3s = wf(scene, 3, 'every side', 0);
  const t4h = wf(scene, 4, 'half', 0), t4 = wf(scene, 4, 'so d c is four', 0);
  const t5a = wf(scene, 5, 'pythagoras', 0), t5b = wf(scene, 5, 'so a d squared', 0);
  const t6a = wf(scene, 6, 'forty-eight is', 0), t6b = wf(scene, 6, 'so a d is', 0), t6c = wf(scene, 6, 'which is', 0);
  const g = ease(f, tF, 30);
  const sx = 1 - 2 * g;
  const ghostO = ease(f, tF - 4, 6) * (1 - ease(f, L(5) - 8, 8));
  const eqEnd = L(5);
  const dc = mid(t.D, t.C);
  const brY = t.B[1] + 78;
  const lac2 = beside(t.A, t.E, cenOf(t, [t.A, t.E, t.C]), 44);
  return (
    <>
      <Stage>
        <Poly pts={[t.A, t.B, t.D]} fill={VT} start={0} op={0.5} />
        <Poly pts={[t.A, t.D, t.C]} fill={GT} start={0} />
        <g opacity={ghostO} transform={`translate(${t.D[0]} 0) scale(${sx} 1) translate(${-t.D[0]} 0)`}>
          <path d={`M ${t.A.join(' ')} L ${t.D.join(' ')} L ${t.C.join(' ')} Z`} fill="rgba(12,194,129,0.14)" stroke={GRN} strokeWidth={6} strokeDasharray="14 10" strokeLinejoin="round" />
        </g>
        <Ln a={t.A} b={t.E} color={GRN} w={9} start={t3} dur={22} end={eqEnd} />
        <Ln a={t.E} b={t.C} color={GRN} w={9} start={t3 + 8} dur={22} end={eqEnd} />
        <Core t={t} dStart={0} eStart={tF + 24} eEnd={eqEnd} />
        <Ln a={t.A} b={t.D} color={AMB} w={8} start={0} dur={1} />
        <RA v={t.D} a={t.A} b={t.C} start={0} />
        <GivenAngles t={t} cPulse={t60} color={BLU} start={0} />
        <Tx x={t.D[0] + 86} y={t.D[1] - 36} size={40} color={INK} op={vis(f, t90, tF)}>90°</Tx>
        <Ang v={t.A} a={t.D} b={t.C} r={95} lr={100} text="30°" color={GRN} start={t1a} end={L(3)} shift={[120, 0]} />
        <Ang v={t.A} a={t.D} b={t.E} r={95} lr={100} text="30°" color={GRN} start={t2b} end={L(3)} shift={[-125, 0]} />
        <Ang v={t.E} a={t.D} b={t.A} r={70} lr={140} text="60°" color={GRN} start={t2a} end={eqEnd} />
        <Ang v={t.A} a={t.E} b={t.C} r={140} lr={225} text="60°" color={GRN} start={t3} end={eqEnd} />
        <g opacity={vis(f, t3s, eqEnd)} stroke={GRN} strokeWidth={6} strokeLinecap="round">
          <line x1={t.E[0]} y1={brY} x2={t.C[0]} y2={brY} />
          <line x1={t.E[0]} y1={brY - 12} x2={t.E[0]} y2={brY + 12} />
          <line x1={t.C[0]} y1={brY - 12} x2={t.C[0]} y2={brY + 12} />
        </g>
        <Tk a={t.E} b={t.D} color={GRN} start={t4h} end={eqEnd} />
        <Tk a={t.D} b={t.C} color={GRN} start={t4h} end={eqEnd} />
      </Stage>
      <FL x={l8[0]} y={l8[1]} start={0} pulse={t8}>8</FL>
      <FL x={lq[0]} y={lq[1]} start={0} size={80} color={VIO}>?</FL>
      <FL x={lac2[0]} y={lac2[1]} start={t3s} end={eqEnd}>8</FL>
      <FL x={mid(t.E, t.C)[0]} y={brY + 42} start={t3s} end={eqEnd}>8</FL>
      <FL x={dc[0]} y={t.D[1] + 40} start={t4} size={52} color={GRN}>4</FL>
      <FT x={t.D[0] - 92} y={520} tex={T`4\sqrt3`} start={t6c} color={AMB} size={54} />
      <Eq x={PX + 20} y={190} start={t1eq} end={L(4)} tex={T`180 - 60 - 90 = 30`} />
      <Eq x={PX + 20} y={310} start={t2b} end={L(4)} tex={T`30 + 30 = 60`} />
      <Eq x={PX + 20} y={190} start={t4} end={eqEnd} tex={T`DC = 8 \div 2 = 4`} />
      <Eq x={PX + 20} y={190} start={t5a} end={L(6)} tex={T`AD^2 + 4^2 = 8^2`} />
      <Eq x={PX + 20} y={310} start={t5b} end={L(6)} tex={T`AD^2 = 64 - 16 = 48`} />
      <Eq x={PX + 20} y={190} start={t6a} tex={T`48 = 16 \times 3`} />
      <Eq x={PX + 20} y={310} start={t6b} tex={T`AD = \sqrt{48} = 4\sqrt3`} />
    </>
  );
};

// ---------- Solution 1: the left triangle ADB ----------
const Sol1Left: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TQ, cen = cenOf(t);
  const lq = beside(t.B, t.A, cen, 54), l8 = beside(t.A, t.C, cen, 42);
  const L3 = at(scene, 3);
  const t45B = wf(scene, 0, 'forty-five at b', 0), t90 = wf(scene, 0, 'ninety', 0), t45A = wf(scene, 0, 'so forty-five', 0);
  const tEq = wf(scene, 1, 'two equal sides', 0), tBD = wf(scene, 1, 'so b d is', 0);
  const t2a = wf(scene, 2, 'a b squared', 0), t2b = wf(scene, 2, 'and ninety-six', 0);
  const t4 = segStart(scene, 4, 0), tC = segStart(scene, 4, 1);
  const end = lineEnd(scene, 4);
  return (
    <>
      <Stage>
        <Poly pts={[t.A, t.B, t.D]} fill={VT} start={0} />
        <Poly pts={[t.A, t.D, t.C]} fill={GT} start={0} op={0.4} />
        <Core t={t} dStart={0} />
        <GivenAngles t={t} bPulse={t45B} />
        <Ln a={t.A} b={t.D} color={AMB} w={8} start={0} dur={1} />
        <RA v={t.D} a={t.A} b={t.C} start={0} />
        <Tx x={t.D[0] - 82} y={t.D[1] - 40} size={46} color={INK} op={vis(f, t90, INF)}>90°</Tx>
        <Ang v={t.A} a={t.D} b={t.B} r={80} lr={175} text="45°" color={VIO} start={t45A} />
        <Tk a={t.A} b={t.D} color={VIO} start={tEq} />
        <Tk a={t.B} b={t.D} color={VIO} start={tEq} />
      </Stage>
      <FL x={l8[0]} y={l8[1]} start={0}>8</FL>
      <FL x={lq[0]} y={lq[1]} start={0} size={80} color={VIO} end={t4}>?</FL>
      <FT x={t.D[0] - 92} y={520} tex={T`4\sqrt3`} start={0} color={AMB} size={54} />
      <FT x={mid(t.B, t.D)[0]} y={t.B[1] + 100} tex={T`BD = 4\sqrt3`} start={tBD} color={VIO} size={54} />
      <FT x={lq[0] - 20} y={lq[1]} tex={T`4\sqrt6`} start={t4} color={C.green} size={64} />
      <Eq x={PX + 20} y={170} start={t2a} tex={T`AB^2 = 48 + 48 = 96`} />
      <Eq x={PX + 20} y={290} start={t2b} tex={T`96 = 16 \times 6`} />
      <Eq x={PX + 20} y={410} start={t4} tex={T`AB = \sqrt{96} = 4\sqrt6`} color={C.green} size={68} />
      {CH.map((_, i) => (
        <ChoiceChip key={i} i={i} x={CHX(i)} y={CHY(i, 560)} start={L3} green={i === 2 ? tC : undefined} />
      ))}
      <Chime start={end} />
    </>
  );
};

// ---------- the two famous triangles (sol2, recap) ----------
const ShapeCard: React.FC<{ x: number; y: number; w?: number; start: number; kind: '369' | '455'; nums: [number, number, number]; title?: string; hot?: number }> = ({ x, y, w = 420, start, kind, nums, title, hot }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = kind === '369';
  const R: P = [x + 80, y + 335];
  const u = k ? 130 : 170;
  const P1: P = [R[0], R[1] - (k ? u : u)];
  const P2: P = [R[0] + (k ? 1.732 * u : u), R[1]];
  const hm = mid(P1, P2);
  const out: P = [0.5 * (k ? 0.5 : 0.7071) * 2, -(k ? 0.866 : 0.7071)];
  const b = hot === undefined ? 0 : bump(f, hot);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 390, boxSizing: 'border-box', background: C.card, borderRadius: 26, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start), opacity: ease(f, start, 12), transform: `scale(${1 + 0.04 * b})` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontSize: 50, fontWeight: 900, color: k ? GRN : VIO }}>{title ?? (k ? '30-60-90' : '45-45-90')}</div>
      <svg style={{ position: 'absolute', left: -x, top: -y }} width={1920} height={1080} viewBox="0 0 1920 1080">
        <path d={`M ${R.join(' ')} L ${P1.join(' ')} L ${P2.join(' ')} Z`} fill={k ? GT : VT} stroke={k ? GRN : VIO} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M ${R[0] + 26} ${R[1]} L ${R[0] + 26} ${R[1] - 26} L ${R[0]} ${R[1] - 26}`} fill="none" stroke={INK} strokeWidth={4} />
      </svg>
      <FL x={R[0] - 34 - x} y={(R[1] + P1[1]) / 2 - y} start={nums[0]} size={54} color={AMB}>1</FL>
      <FL x={(R[0] + P2[0]) / 2 - x} y={R[1] + 44 - y} start={nums[1]} size={54} color={AMB}>{k ? <Tex tex={T`\sqrt3`} size={54} color={AMB} /> : '1'}</FL>
      <FL x={hm[0] + out[0] * 52 - x} y={hm[1] + out[1] * 52 - y} start={nums[2]} size={54} color={AMB}>{k ? '2' : <Tex tex={T`\sqrt2`} size={54} color={AMB} />}</FL>
    </div>
  );
};

// ---------- the true figure with both triangles colored (sol2, traps, recap) ----------
const TrueFig: React.FC<{ t: Tri; end?: number }> = ({ t }) => (
  <Stage>
    <Poly pts={[t.A, t.B, t.D]} fill={VT} start={0} />
    <Poly pts={[t.A, t.D, t.C]} fill={GT} start={0} />
    <Core t={t} dStart={0} />
    <GivenAngles t={t} />
    <Ln a={t.A} b={t.D} color={AMB} w={8} start={0} dur={1} />
    <RA v={t.D} a={t.A} b={t.C} start={0} />
  </Stage>
);

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const t = TQ, cen = cenOf(t);
  const L = (i: number) => at(scene, i);
  const l8 = beside(t.A, t.C, cen, 42), lq = beside(t.B, t.A, cen, 54);
  const tC1 = wf(scene, 0, 'two famous', 0), tC2 = tC1 + 22;
  const a1 = wf(scene, 1, 'sides one', 0), a2 = wf(scene, 1, 'root three', 0), a3 = wf(scene, 1, 'two. a d c', 0);
  const tX = wf(scene, 1, 'four times', 0), n1 = wf(scene, 1, 'that: four', 0), n2 = wf(scene, 1, 'four root three', 0), n3 = wf(scene, 1, 'eight', 0);
  const b1 = wf(scene, 2, 'sides one', 0), b2 = wf(scene, 2, 'one, root', 0), b3 = wf(scene, 2, 'root two', 0), bq = wf(scene, 2, 'since', 0);
  const c0 = wf(scene, 3, 'a c is', 0), c1 = wf(scene, 3, 'the height', 0);
  const d0 = wf(scene, 4, 'then a b', 0), d1 = wf(scene, 4, 'root three times', 0), d2 = wf(scene, 4, 'so a b is', 0), d3 = wf(scene, 4, 'four root six', 0);
  const e0 = wf(scene, 5, 'when a height', 0);
  const dc = mid(t.D, t.C);
  return (
    <>
      <TrueFig t={t} />
      <FL x={l8[0]} y={l8[1]} start={0} pulse={c0}>8</FL>
      <FL x={lq[0]} y={lq[1]} start={0} size={80} color={VIO} end={d3}>?</FL>
      <FL x={dc[0]} y={t.D[1] + 44} start={n1} size={52} color={GRN} pulse={n1}>4</FL>
      <FT x={t.D[0] - 92} y={520} tex={T`4\sqrt3`} start={n2} color={AMB} size={54} pulse={c1} />
      <FT x={lq[0] - 20} y={lq[1]} tex={T`4\sqrt6`} start={d3} color={C.green} size={64} />
      <ShapeCard x={1000} y={150} w={430} start={tC1} kind="369" nums={[a1, a2, a3]} hot={tC1} />
      <ShapeCard x={1450} y={150} w={410} start={tC2} kind="455" nums={[b1, b2, b3]} hot={tC2} />
      <Build x={1000} y={570} parts={[[T`\times 4:`, tX], [T`4,`, n1], [T`4\sqrt3,`, n2], [T`8`, n3]]} end={L(2)} size={60} gap={18} />
      <Eq x={1000} y={570} start={bq} end={L(3)} tex={T`1^2 + 1^2 = 2`} />
      <Eq x={1000} y={560} start={c1} end={L(4)} tex={T`AD = 8 \times \dfrac{\sqrt3}{2} = 4\sqrt3`} size={56} />
      <Eq x={1000} y={560} start={d0} end={L(5)} tex={T`AB = 4\sqrt3 \times \sqrt2`} size={56} />
      <Eq x={1000} y={645} start={d1} end={L(5)} tex={T`\sqrt3 \times \sqrt2 = \sqrt6`} size={56} />
      <Eq x={1000} y={735} start={d2} end={L(5)} tex={T`AB = 4\sqrt6`} size={64} color={C.green} />
      <Card x={PX} y={570} w={850} start={e0} size={48} border={GRN}>
        Pick it when a height makes 30°, 60° or 45° right triangles.
      </Card>
    </>
  );
};

// ---------- Common traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TQ, cen = cenOf(t);
  const L = (i: number) => at(scene, i);
  const l8 = beside(t.A, t.C, cen, 42), lq = beside(t.B, t.A, cen, 54);
  const tAD = wf(scene, 0, 'four root three', 0), tBn = wf(scene, 0, 'the height', 0);
  const tRot = wf(scene, 1, 'used a c', 0), tMul = wf(scene, 1, 'multiplied', 0);
  const tReal = wf(scene, 2, 'the real height', 0), tShort = wf(scene, 2, 'shorter', 0), t8 = wf(scene, 2, 'eight', 0);
  const tSk = wf(scene, 3, 'rule on', 0), tDiv = wf(scene, 3, 'eight over', 0);
  const t4a = wf(scene, 4, 'eight over', 0), t4b = wf(scene, 4, 'because', 0);
  const t5 = wf(scene, 5, 'sixty', 0);
  const t6 = wf(scene, 6, 'doubled', 0), t6b = wf(scene, 6, 'as if', 0);
  const t7 = wf(scene, 7, 'two times', 0), t7s = wf(scene, 7, 'but forty', 0), t7c = wf(scene, 7, 'needs', 0);
  const hab = wf(scene, 8, 'good habit', 0);
  // trap windows: B [0,1) D [1,3) A [3,6) E [6,8) habit [8,)
  const win = [[0, L(1)], [L(1), L(3)], [L(3), L(6)], [L(6), L(8)]];
  const heads: [string, string][] = [['B', '4\\sqrt3'], ['D', '8\\sqrt2'], ['A', '4\\sqrt2'], ['E', '8\\sqrt3']];
  const M = mid(t.A, t.C);
  const apex: P = [M[0] + 240 * 0.866, M[1] - 240 * 0.5];
  const cLab = bis(t.C, t.B, t.A, 150);
  const dbl: P = [t.B[0] + 832 * 0.7071, t.B[1] - 832 * 0.7071];
  const rot = -30 * (1 - ease(f, tRot, 26));
  const upTop: P = [t.C[0], t.C[1] - 480];
  return (
    <>
      <TrueFig t={t} />
      <Stage>
        <g opacity={vis(f, tRot, L(3))} transform={`rotate(${rot} ${t.C[0]} ${t.C[1]})`}>
          <line x1={t.C[0]} y1={t.C[1]} x2={upTop[0]} y2={upTop[1]} stroke={RED} strokeWidth={8} strokeDasharray="16 12" strokeLinecap="round" />
        </g>
        <Ln a={t.A} b={apex} color={RED} w={7} start={tSk} dur={20} end={L(5)} dash="14 10" />
        <Ln a={apex} b={t.C} color={RED} w={7} start={tSk + 8} dur={20} end={L(5)} dash="14 10" />
        <circle cx={cLab[0]} cy={cLab[1]} r={64} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="12 9" opacity={vis(f, t5, L(6))} />
        <Ln a={t.B} b={dbl} color={RED} w={8} start={t6} dur={26} end={L(8)} dash="16 12" />
      </Stage>
      <FL x={l8[0]} y={l8[1]} start={0}>8</FL>
      <FL x={lq[0]} y={lq[1]} start={0} size={80} color={VIO}>?</FL>
      <FT x={t.D[0] - 92} y={520} tex={T`4\sqrt3`} start={tAD} end={L(6)} color={AMB} size={54} pulse={tAD} />
      <FL x={t.C[0] + 56} y={t.C[1] - 240} start={t8} end={L(3)} color={RED}>8</FL>
      <FL x={880} y={apex[1] - 85} start={tSk + 10} end={L(5)} size={44} color={RED}>45-45-90?</FL>
      <FL x={t.C[0] + 100} y={t.C[1] - 130} start={t5 + 8} end={L(6)} size={50} color={RED}>not 45°</FL>
      <FL x={850} y={100} start={t6 + 18} end={L(8)} size={50} color={RED}>2 × AD</FL>
      <FL x={PX + 150} y={355} start={t6b} end={L(7)} size={54} color={RED}>30-60-90?</FL>
      <Strike x={PX + 20} y={350} w={270} start={t6b + 24} end={L(7)} />
      {win.map(([s, e], i) => (
        <Card key={i} x={PX + 20} y={150} w={810} start={s} end={e} size={54} color={RED} border={RED}>
          Choice {heads[i][0]}: <Tex tex={heads[i][1]} size={58} color={RED} />
        </Card>
      ))}
      <Label x={PX + 20} y={330} start={tBn} end={L(1)} size={54} color={RED} center={false}>that&apos;s AD, not AB</Label>
      <Eq x={PX + 20} y={330} start={tMul} end={L(2)} tex={T`8 \times \sqrt2 = 8\sqrt2`} />
      <Eq x={PX + 20} y={330} start={tShort} end={L(3)} tex={T`4\sqrt3 < 8`} />
      <Eq x={PX + 20} y={330} start={tDiv} end={L(4)} tex={T`\dfrac{8}{\sqrt2}`} size={70} />
      <Eq x={PX + 20} y={330} start={t4a} end={L(6)} tex={T`\dfrac{8}{\sqrt2} = 4\sqrt2`} size={70} />
      <Eq x={PX + 20} y={540} start={t4b} end={L(6)} tex={T`4\sqrt2 \times \sqrt2 = 8`} />
      <Eq x={PX + 20} y={330} start={t7} end={L(8)} tex={T`2 \times 4\sqrt3 = 8\sqrt3`} />
      <Strike x={PX + 20} y={372} w={105} start={t7s} end={L(8)} />
      <Chip x={PX + 20} y={500} start={t7c} end={L(8)} color={VIO} size={46}>45-45-90: × √2, not × 2</Chip>
      <Card x={PX + 20} y={190} w={810} start={hab} size={56} border={GRN}>
        Name each small triangle&apos;s angles first.
      </Card>
    </>
  );
};

// ---------- Variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const tA = wf(scene, 0, 'angle b', 0), tAC = wf(scene, 1, 'how long', 0);
  return (
    <>
      <VOff ab={wf(scene, 0, 'side a b', 0)} ac={tAC} tag={wf(scene, 0, 'angle b', 0) + 60} />
      <PromptCard start={tA} variant mark={tAC} />
      <Chip x={PX + 20} y={380} start={tAC} color={VIO} size={54}>AC = ?</Chip>
    </>
  );
};

// ---------- Variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const m = ease(f, at(scene, 0) + 4, 40);
  const t = tri(KV, VOFF, VTRUE, m), cen = cenOf(t);
  const l6 = beside(t.B, t.A, cen, 42), lq = beside(t.A, t.C, cen, 54);
  const tH = wf(scene, 0, 'd again', 0) + 6, tB = wf(scene, 0, 'triangle a d b', 0), tA45 = wf(scene, 0, 'forty-five and', 0), t90 = wf(scene, 0, 'ninety', 0), t6 = wf(scene, 0, 'is six', 0);
  const t1a = wf(scene, 1, 'are equal', 0), t1b = wf(scene, 1, 'so each leg', 0), t1c = wf(scene, 1, 'half of', 0);
  const t2a = wf(scene, 2, 'root eighteen', 0), t2b = wf(scene, 2, 'because', 0), t2c = wf(scene, 2, 'so a d is', 0);
  const t3 = wf(scene, 3, 'triangle a d c', 0), t3b = wf(scene, 3, 'thirty at c', 0), t3c = wf(scene, 3, 'in a thirty', 0);
  const t4 = wf(scene, 4, 'a d is across', 0), t4b = wf(scene, 4, 'so a c is', 0);
  const t5 = segStart(scene, 6, 0), end = lineEnd(scene, 6);
  const acM = beside(t.A, t.C, cen, 56);
  return (
    <>
      <Stage>
        <Poly pts={[t.A, t.B, t.D]} fill={VT} start={tB} />
        <Poly pts={[t.A, t.D, t.C]} fill={GT} start={t3} />
        <Core t={t} dStart={tH} />
        <GivenAngles t={t} bt="45°" ct="30°" cPulse={t3b} cLr={150} />
        <Ln a={t.A} b={t.D} color={AMB} w={8 + 5 * bump(f, t4)} start={tH} dur={24} />
        <RA v={t.D} a={t.A} b={t.B} start={tH + 20} />
        <Tx x={t.D[0] - 82} y={t.D[1] + 40} size={44} color={INK} op={vis(f, t90, INF)}>90°</Tx>
        <Ang v={t.A} a={t.D} b={t.B} r={80} lr={175} text="45°" color={VIO} start={tA45} />
        <Tk a={t.A} b={t.D} color={VIO} start={t1a} />
        <Tk a={t.B} b={t.D} color={VIO} start={t1a} />
      </Stage>
      <FL x={l6[0]} y={l6[1]} start={0} pulse={t6}>6</FL>
      <FL x={lq[0]} y={lq[1]} start={0} size={80} color={VIO} end={t5}>?</FL>
      <FT x={t.D[0] + 128} y={600} tex={T`AD = 3\sqrt2`} start={t2c} color={AMB} size={38} />
      <FT x={acM[0]} y={acM[1]} tex={T`6\sqrt2`} start={t5} color={C.green} size={62} />
      <Eq x={PX + 20} y={170} start={t1b} end={L(2)} tex={T`\text{leg}^2 + \text{leg}^2 = 36`} />
      <Eq x={PX + 20} y={290} start={t1c} end={L(2)} tex={T`\text{leg}^2 = 36 \div 2 = 18`} />
      <Eq x={PX + 20} y={170} start={t2a} end={L(3)} tex={T`\sqrt{18} = 3\sqrt2`} />
      <Eq x={PX + 20} y={290} start={t2b} end={L(3)} tex={T`18 = 9 \times 2`} />
      <Card x={PX + 20} y={150} w={810} start={t3c} size={46} border={GRN}>
        30-60-90: the side across 30° is half the longest side.
      </Card>
      <Eq x={PX + 20} y={400} start={t4b} tex={T`AC = 2 \times AD`} />
      <Eq x={PX + 20} y={520} start={t5} tex={T`AC = 2 \times 3\sqrt2 = 6\sqrt2`} color={C.green} size={66} />
      <Chime start={end} />
    </>
  );
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = TQ, cen = cenOf(t);
  const l8 = beside(t.A, t.C, cen, 42), lq = beside(t.B, t.A, cen, 54);
  const L1 = at(scene, 1);
  const c1 = wf(scene, 1, 'thirty-sixty', 0), c2 = wf(scene, 1, 'forty-five-forty', 0);
  const a1 = wf(scene, 1, 'go one', 0), a2 = wf(scene, 1, 'root three', 0), a3 = wf(scene, 1, 'two. forty', 0);
  const b1 = wf(scene, 1, 'go one, one', 0), b2 = wf(scene, 1, 'one, root', 0), b3 = wf(scene, 1, 'root two', 0);
  return (
    <>
      <TrueFig t={t} />
      <FL x={l8[0]} y={l8[1]} start={0}>8</FL>
      <FL x={lq[0]} y={lq[1]} start={0} size={80} color={C.green}><Tex tex={T`4\sqrt6`} size={64} color={C.green} /></FL>
      <Card x={PX} y={170} w={850} start={wf(scene, 0, 'drop a height', 0)} end={at(scene, 2, 0.05)} size={52} border={GRN}>
        Drop a height, then use each right triangle&apos;s side ratios.
      </Card>
      <ShapeCard x={1000} y={400} w={430} start={c1} kind="369" nums={[a1, a2, a3]} />
      <ShapeCard x={1450} y={400} w={410} start={c2} kind="455" nums={[b1, b2, b3]} />
      <SignOff start={at(scene, 2, 0.1)} text="Pick two new angles!" />
      {L1 < 0 && null}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-height': Sol1Height,
  'sol1-right': Sol1Right,
  'sol1-left': Sol1Left,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale drawing with 45, 60, 8 and a bold ?. No height, no answer, no choices.
export const Thumb: React.FC = () => {
  const k = mk(42, 44, 350);
  const B = k([0, 0]), A = k(QOFF.A), Cc = k(QOFF.C);
  const t: Tri = { A, B, C: Cc, D: [A[0], B[1]], E: B };
  const l8 = beside(A, Cc, cenOf(t), 44), lq = beside(B, A, cenOf(t), 56);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Long', 'Is AB?']}>
      <div style={{ position: 'relative', width: 640, height: 400 }}>
        <svg width={640} height={400} viewBox="0 0 640 400" style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${B.join(' ')} L ${Cc.join(' ')} L ${A.join(' ')} Z`} fill={GT} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <Ang v={B} a={Cc} b={A} r={70} lr={140} text="45°" color={BLU} start={-100} size={46} />
          <Ang v={Cc} a={B} b={A} r={60} lr={118} text="60°" color={BLU} start={-100} size={46} />
        </svg>
        <div style={{ position: 'absolute', left: l8[0], top: l8[1], transform: 'translate(-50%,-50%)', fontSize: 64, fontWeight: 900 }}>8</div>
        <div style={{ position: 'absolute', left: lq[0], top: lq[1], transform: 'translate(-50%,-50%)', fontSize: 110, fontWeight: 900, color: VIO }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
