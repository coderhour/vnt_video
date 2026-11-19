import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-15-sat-median-doubling';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const GREEN = C.primary;
export const VIO = C.violet;
export const GOLD = C.amber;
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- the figures (same numbers as verify.py) ----------
type V = readonly [number, number];
type Map = (p: V) => Pt;
// "Tent" view: BC is the ground, A the apex, D = 2M - A hangs below the ground.
export const T = { B: [0, 0], C: [31.241, 0], A: [6.402, 7.682], M: [15.62, 0], D: [24.839, -7.682] } as const;
// Variant sketch: Q = (0,0), R, P, midpoint N, and S = 2N - P.
export const W = { Q: [0, 0], R: [43.863, 0], P: [3.693, 8.207], N: [21.932, 0], S: [40.17, -8.207] } as const;
export const mk = (k: number, ox: number, oy: number): Map => (p) => [ox + p[0] * k, oy - p[1] * k];
export const mix = (p: V, q: V, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
export const rotAbout = (p: V, c: V, th: number): V => {
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(th) - dy * Math.sin(th), c[1] + dx * Math.sin(th) + dy * Math.cos(th)];
};

const pts = (a: Pt[]) => a.map((p) => p.join(',')).join(' ');

export const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

export const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 11, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke={C.card} strokeWidth={4} opacity={o} />;

export const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; dash?: string; o?: number; p?: number }> = ({ a, b, color, w = 7, dash, o = 1, p = 1 }) =>
  o <= 0 || p <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />
  );

export const Pg: React.FC<{ p: Pt[]; fill?: string; fo?: number; stroke?: string; w?: number; o?: number; dash?: string }> = ({ p, fill, fo = 1, stroke, w = 7, o = 1, dash }) =>
  o <= 0 ? null : (
    <polygon points={pts(p)} fill={fill ?? 'none'} fillOpacity={fill ? fo : 0} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} opacity={o} />
  );

/** n little tick marks across the middle of a segment (equal-length marks). */
export const Ticks: React.FC<{ a: Pt; b: Pt; n: number; color?: string; o?: number; len?: number }> = ({ a, b, n, color = C.ink, o = 1, len = 24 }) => {
  if (o <= 0) return null;
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const s = (i - (n - 1) / 2) * 14;
        const cx = mx + ux * s;
        const cy = my + uy * s;
        return <line key={i} x1={cx - uy * len / 2} y1={cy + ux * len / 2} x2={cx + uy * len / 2} y2={cy - ux * len / 2} />;
      })}
    </g>
  );
};

/** Label position beside segment ab, on the side away from `ref`. */
export const side = (a: Pt, b: Pt, ref: Pt, d: number): Pt => {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  let nx = -dy / L;
  let ny = dx / L;
  if (nx * (mx - ref[0]) + ny * (my - ref[1]) < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

/** Right-angle square at corner `a`, between the directions to `b` and `c`. */
export const RMark: React.FC<{ a: Pt; b: Pt; c: Pt; s?: number; o?: number; color?: string }> = ({ a, b, c, s = 30, o = 1, color = C.ink }) => {
  if (o <= 0) return null;
  const u = [b[0] - a[0], b[1] - a[1]];
  const v = [c[0] - a[0], c[1] - a[1]];
  const lu = Math.hypot(u[0], u[1]);
  const lv = Math.hypot(v[0], v[1]);
  const p1: Pt = [a[0] + (u[0] / lu) * s, a[1] + (u[1] / lu) * s];
  const p3: Pt = [a[0] + (v[0] / lv) * s, a[1] + (v[1] / lv) * s];
  const p2: Pt = [p1[0] + p3[0] - a[0], p1[1] + p3[1] - a[1]];
  return <polyline points={pts([p1, p2, p3])} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" opacity={o} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => <rect x={x} y={y} width={w} height={h} rx={22} fill={C.card} opacity={o} />;

/** A tex row on the right panel. */
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 56, color, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), ...(end !== undefined && { opacity: ease(f, start, 14) * fadeTo(f, end, 0, 10) }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, size = 48, color = C.ink, weight = 800, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, ...fadeUp(f, start), ...(end !== undefined && { opacity: ease(f, start, 14) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; strike?: number; pad?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 56, strike = 0, pad = 34, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: bg, border: `5px solid ${color}`, color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      {children}
      {strike > 0 && <div style={{ position: 'absolute', left: 14, right: 14, top: '50%', height: 7, background: C.red, borderRadius: 4, transform: `scaleX(${strike})`, transformOrigin: 'left' }} />}
    </div>
  );
};

// ---------- the tent figure (shared by most scenes) ----------
type TentProps = {
  k: number; ox: number; oy: number;
  fill?: number; // 0..1 opacity of the triangle tint
  outline?: number;
  ab?: number; ac?: number; // side labels 10, 26
  med?: number; medLbl?: number; // dashed median draw progress, label opacity
  letters?: number; mLabel?: number; ticks?: number; size?: number; sw?: number; card?: boolean; medT?: number;
};
export const Tent: React.FC<TentProps> = ({ k, ox, oy, fill = 1, outline = 1, ab = 1, ac = 1, med = 1, medLbl = 1, letters = 1, mLabel = 0, ticks = 0, size = 48, sw = 7, card = true, medT = 0.5 }) => {
  const m = mk(k, ox, oy);
  const A = m(T.A);
  const B = m(T.B);
  const Cc = m(T.C);
  const M = m(T.M);
  const tri = [A, B, Cc];
  const g = size * 0.95;
  return (
    <>
      {card && <Card x={ox - 1.5 * k} y={oy - 9.5 * k} w={34.5 * k} h={19 * k} />}
      <Pg p={tri} fill={GREEN} fo={0.16 * fill} />
      <Pg p={tri} stroke={GREEN} w={sw} o={outline} />
      <Seg a={A} b={M} color={GOLD} w={sw} dash={`${sw * 2} ${sw * 1.6}`} p={med} />
      <Ticks a={B} b={M} n={1} o={ticks} len={size * 0.5} />
      <Ticks a={M} b={Cc} n={1} o={ticks} len={size * 0.5} />
      <Lbl p={side(A, B, Cc, size * 0.8)} text="10" size={size} color={C.ink} o={ab} />
      <Lbl p={side(A, Cc, B, size * 0.8)} text="26" size={size} color={C.ink} o={ac} />
      <Lbl p={side(A, mix(A, M, 2 * medT), Cc, size * 0.75)} text="12" size={size} color={GOLD} o={medLbl} />
      <Lbl p={[A[0], A[1] - g]} text="A" size={size} o={letters} />
      <Lbl p={[B[0] - g * 0.4, B[1] + g]} text="B" size={size} o={letters} />
      <Lbl p={[Cc[0] + g * 0.5, Cc[1] + g * 0.8]} text="C" size={size} o={letters} />
      <Lbl p={[M[0], M[1] + g]} text="M" size={size} o={mLabel} />
      <Dot p={M} color={GOLD} o={mLabel} r={size * 0.25} />
    </>
  );
};

const TENT = { k: 30, ox: 105, oy: 455 }; // panel at x 60..1095, y 170..740
const tentMap = mk(TENT.k, TENT.ox, TENT.oy);

// ---------- scenes ----------

const ANSWERS = ['60', '120', '130', '240'];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 34;
  const ox = 60 + 1.5 * k;
  const oy = 170 + 9.5 * k;
  const pulse = (t: number) => 1 + 0.15 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - at(scene, 0, t)) / 14)) * Math.PI));
  return (
    <>
      <Stage>
        <Tent k={k} ox={ox} oy={oy} size={56} ab={ease(f, at(scene, 0, 0.1), 8)} ac={ease(f, at(scene, 0, 0.3), 8)} med={ease(f, at(scene, 0, 0.5), 18)} medLbl={ease(f, at(scene, 0, 0.62), 8)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1330, top: 190, transform: `scale(${pulse(0.9)})`, transformOrigin: 'left', background: C.card, border: `6px solid ${VIO}`, color: VIO, borderRadius: 30, padding: '10px 44px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(123,97,255,0.18)', ...fadeUp(f, at(scene, 0, 0.86)) }}>
        Area = ?
      </div>
      {['130?', '60?', 'neither?'].map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: 1330, top: 380 + i * 120, background: '#e9ebf2', color: C.ink, borderRadius: 999, padding: '6px 46px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, [0.05, 0.42, 0.62][i]), 10) }}>
          {t}
        </div>
      ))}
    </>
  );
};

const PromptCard: React.FC<{ x: number; y: number; w: number; f: number; scene?: Scene; start?: number }> = ({ x, y, w, f, scene, start = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
    A triangular tent panel <Tex tex="ABC" size={48} /> has <Tex tex="AB=10" size={48} /> feet and <Tex tex="AC=26" size={48} /> feet. The median from <Tex tex="A" size={48} /> to the midpoint of <Tex tex="BC" size={48} /> is 12 feet long.{' '}
    {scene ? <Mark on={at(scene, 2, 0.7)}>What is the area of the panel, in square feet?</Mark> : 'What is the area of the panel, in square feet?'}
  </div>
);

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; size?: number }> = ({ x, y, start, hi = 0, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {ANSWERS.map((v, i) => {
        const on = i === 1 ? hi : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? C.green : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.08 * on})` }}>
            <span style={{ color: on > 0 ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCD'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 18;
  return (
    <>
      <Pill x={700} y={130} color={VIO} style={fadeUp(f, 0)}>SAT-style · Level 5</Pill>
      <PromptCard x={700} y={205} w={1160} f={f} start={0} />
      <ChoiceRow x={700} y={575} start={(i) => 8 + i * 3} />
      <Stage>
        <Tent k={k} ox={50 + 1.5 * k} oy={330 + 9.5 * k - 60} size={40} sw={6} letters={1} />
      </Stage>
      <div style={{ position: 'absolute', left: 700, top: 730, ...fadeUp(f, at(scene, 5, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Tent {...TENT} mLabel={ease(f, at(scene, 0, 0.45), 10)} ticks={ease(f, at(scene, 0, 0.7), 12)} />
        <Lbl p={[tentMap(T.M)[0] + 40, tentMap(T.M)[1] + 105]} text="midpoint" size={44} color={C.muted} o={ease(f, at(scene, 0, 0.5), 10)} />
      </Stage>
      <TextRow x={1140} y={170} start={at(scene, 0, 0.75)} color={GREEN}>
        <Tex tex="BM = MC" size={60} color={GREEN} />
      </TextRow>
      {['AB = 10', 'AC = 26', 'AM = 12'].map((t, i) => (
        <Chip key={t} x={1130 + (i % 2) * 290} y={290 + Math.floor(i / 2) * 100} start={at(scene, 1, 0.08 + i * 0.12)} color={GREEN} size={46} pad={16}>
          <Tex tex={t} size={46} color={GREEN} />
        </Chip>
      ))}
      <Chip x={1130} y={500} start={at(scene, 1, 0.6)} color={C.muted} bg="#eef0f5" size={50} strike={ease(f, at(scene, 1, 0.8), 14)}>height?</Chip>
      <Chip x={1420} y={500} start={at(scene, 1, 0.66)} color={C.muted} bg="#eef0f5" size={50} strike={ease(f, at(scene, 1, 0.88), 14)}>angle?</Chip>
      <div style={{ position: 'absolute', left: 1130, top: 640, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${VIO}`, borderRadius: 24, padding: '8px 34px', ...fadeUp(f, at(scene, 2, 0.4)) }}>
        <Tex tex={'\\text{Area of } \\triangle ABC = \\;?'} size={56} />
      </div>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 190, width: 980, background: C.card, borderRadius: 32, padding: '36px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 44, fontWeight: 700, marginBottom: 16 }}>Tent panel <Tex tex="ABC" size={48} /></div>
        <div style={{ marginBottom: 10 }}><Tex tex="AB = 10,\; AC = 26" size={58} color={GREEN} /></div>
        <div style={{ marginBottom: 10 }}><Tex tex="\text{median } AM = 12" size={58} color={GOLD} /></div>
        <div style={{ fontSize: 50, fontWeight: 900, marginTop: 14 }}>What is the area?</div>
      </div>
      <ChoiceRow x={100} y={640} start={() => 10} />
      <Countdown scene={scene} seconds={5} x={1440} y={480} tick={TICK} />
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = tentMap;
  const A = m(T.A);
  const B = m(T.B);
  const Cc = m(T.C);
  const M = m(T.M);
  const D = m(T.D);
  const ext = ease(f, at(scene, 1, 0.2), 22);
  const tint = ease(f, at(scene, 2, 0.3), 14);
  const r0 = at(scene, 3, 0.05);
  const rot = ease(f, r0, at(scene, 3, 0.95) - r0);
  const th = Math.PI * rot;
  const rp = (p: V) => m(rotAbout(p, T.M, th));
  const moved = [rp(T.A), rp(T.M), rp(T.C)];
  const dk = ease(f, at(scene, 1, 0.9), 10);
  return (
    <>
      <Stage>
        <Tent {...TENT} mLabel={1} ticks={1} medT={0.22} />
        {/* the median doubled: M -> D, double ticks on AM and MD */}
        <Seg a={M} b={D} color={GOLD} w={7} dash="14 11" p={ext} />
        <Ticks a={A} b={M} n={2} o={dk} len={24} />
        <Ticks a={M} b={D} n={2} o={dk} len={24} />
        <Dot p={D} color={GOLD} o={ext} r={13} />
        <Lbl p={[D[0] + 14, D[1] + 50]} text="D" o={ext} />
        <Lbl p={side(M, mix(M, D, 0.5), B, 40)} text="12" size={48} color={GOLD} o={ease(f, at(scene, 1, 0.55), 10)} />
        <Lbl p={[D[0] + 60, D[1] - 130]} text="AD = 24" size={52} color={GOLD} o={ease(f, at(scene, 1, 0.8), 10)} />
        {/* triangle AMC tinted, then spun half a turn about M */}
        <Pg p={[A, M, Cc]} fill={VIO} fo={0.4 * tint * (1 - 0.7 * Math.min(1, rot * 6))} />
        <Pg p={[A, M, Cc]} stroke={VIO} w={5} dash="12 10" o={0.55 * tint * (rot > 0 ? 1 : 0)} />
        <Pg p={moved} fill={VIO} fo={0.4} stroke={VIO} w={7} o={tint * (f >= r0 ? 1 : 0)} />
        <Dot p={M} color={GOLD} r={14} o={ease(f, at(scene, 2, 0.6), 10)} />
        <Lbl p={[D[0] + 120, D[1] + 40]} text="A → D" size={46} color={VIO} o={ease(f, at(scene, 3, 0.25), 10)} />
        <Lbl p={[B[0] + 130, B[1] + 105]} text="C → B" size={46} color={VIO} o={ease(f, at(scene, 3, 0.5), 10)} />
        <Lbl p={side(B, D, M, 44)} text="26" size={52} color={VIO} o={ease(f, at(scene, 4, 0.5), 10)} />
        <Lbl p={[side(B, D, M, 44)[0] + 10, side(B, D, M, 44)[1] + 52]} text="= AC" size={40} color={C.muted} o={ease(f, at(scene, 4, 0.7), 10)} />
      </Stage>
      <TextRow x={1140} y={170} start={at(scene, 0, 0.35)} size={64} weight={900} color={GREEN}>Double the median</TextRow>
      <TexRow x={1140} y={290} start={at(scene, 1, 0.8)} tex={'AD = 2 \\cdot 12 = 24'} />
      <TextRow x={1140} y={410} start={at(scene, 2, 0.4)} size={48} color={VIO}>half-turn around M</TextRow>
      <TexRow x={1140} y={520} start={at(scene, 4, 0.55)} tex={`BD = AC = ${cl(VIO, '26')}`} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = tentMap;
  const [A, B, Cc, M, D] = [m(T.A), m(T.B), m(T.C), m(T.M), m(T.D)];
  const fade = ease(f, at(scene, 0, 0.9), 20);
  return (
    <>
      <Stage>
        <Card x={TENT.ox - 45} y={TENT.oy - 285} w={1035} h={570} />
        <Pg p={[A, B, Cc]} stroke={GREEN} w={5} dash="10 9" o={0.5 * (1 - fade) + 0.0} />
        <Pg p={[A, B, M]} fill={GREEN} fo={0.3} />
        <Pg p={[D, M, B]} fill={VIO} fo={0.3} />
        <Pg p={[A, B, D]} stroke={C.ink} w={9} o={ease(f, at(scene, 0, 0.3), 14)} />
        <Dot p={M} color={GOLD} r={13} />
        <Lbl p={[A[0], A[1] - 46]} text="A" />
        <Lbl p={[B[0] - 14, B[1] - 44]} text="B" />
        <Lbl p={[D[0] + 14, D[1] + 50]} text="D" />
        <Lbl p={[M[0] - 14, M[1] + 40]} text="M" o={1} />
        <Lbl p={side(A, B, D, 42)} text="10" size={56} o={ease(f, at(scene, 2, 0.25), 10)} />
        <Lbl p={side(A, mix(A, D, 1.4), B, 46)} text="24" size={56} o={ease(f, at(scene, 2, 0.45), 10)} />
        <Lbl p={side(B, D, M, 44)} text="26" size={56} o={ease(f, at(scene, 2, 0.65), 10)} />
        <RMark a={A} b={B} c={D} s={34} o={ease(f, at(scene, 5, 0.55), 8)} />
        <Lbl p={[A[0] + 56, A[1] - 34]} text="right angle" size={40} color={C.muted} o={ease(f, at(scene, 5, 0.7), 10)} anchor="start" />
      </Stage>
      <TexRow x={1140} y={165} start={at(scene, 1, 0.1)} size={50} tex={'\\text{Area } ABD = \\text{Area } ABC'} />
      <TexRow x={1140} y={250} start={at(scene, 3, 0.4)} size={52} tex={'(5,\\, 12,\\, 13) \\times 2'} />
      <TexRow x={1140} y={325} start={at(scene, 3, 0.75)} size={52} tex={'= (10,\\, 24,\\, 26)'} />
      <TexRow x={1140} y={420} start={at(scene, 4, 0.4)} size={54} tex={'10^2 + 24^2 = 26^2'} />
      <TexRow x={1140} y={500} start={at(scene, 4, 0.7)} size={48} color={C.muted} tex={'100 + 576 = 676'} />
      <TexRow x={1140} y={590} start={at(scene, 6, 0.55)} size={60} tex={'\\tfrac12 \\cdot 10 \\cdot 24'} />
      <ChoiceRow x={1140} y={700} start={(i) => at(scene, 0, 0.2) + i * 3} hi={ease(f, at(scene, 7, 0.3), 10)} />
      <Answer x={1730} y={500} value="120" start={at(scene, 7, 0.3)} chime={CHIME} />
      <TextRow x={1620} y={650} start={at(scene, 7, 0.9)} size={46} color={C.green}>square feet</TextRow>
      <Confetti x={1730} y={500} start={at(scene, 7, 0.3)} seed={21} />
    </>
  );
};

// ---------- Solution 2: coordinates ----------
const AXP = { k: 27, ox: 171, oy: 431, x0: 50, y0: 120, x1: -4.5, x2: 27.5, y1: -11.5, y2: 11.5 };
const PHI = -Math.atan2(T.M[1] - T.A[1], T.M[0] - T.A[0]);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 1, 0.1);
  const t1 = at(scene, 1, 0.95);
  const t = interpolate(f, [t0, t1], [0, 1], clamp);
  const eR = interpolate(t, [0, 0.55], [0, 1], clamp);
  const eF = interpolate(t, [0.55, 1], [0, 1], clamp);
  const phi = PHI * (eR * eR * (3 - 2 * eR));
  const sy = 1 - 2 * (eF * eF * (3 - 2 * eF));
  const kk = 26 + (AXP.k - 26) * t;
  const pA0: Pt = [276, 320];
  const pA1: Pt = [AXP.ox, AXP.oy];
  const pA: Pt = [pA0[0] + (pA1[0] - pA0[0]) * t, pA0[1] + (pA1[1] - pA0[1]) * t];
  const P = (p: V): Pt => {
    const qx = p[0] - T.A[0];
    const qy = p[1] - T.A[1];
    const X = qx * Math.cos(phi) - qy * Math.sin(phi);
    const Y = qx * Math.sin(phi) + qy * Math.cos(phi);
    return [pA[0] + kk * X, pA[1] - kk * Y * sy];
  };
  const [A, B, Cc, M] = [P(T.A), P(T.B), P(T.C), P(T.M)];
  const m = mk(AXP.k, AXP.ox, AXP.oy); // axis view in maths coordinates
  const ax = ease(f, t0 + 20, 14) * (t >= 1 ? 1 : 0.0) + (t >= 1 ? 0 : ease(f, t0 + 20, 14));
  const yAx = ease(f, at(scene, 2, 0.1), 12);
  const nums = ease(f, at(scene, 7, 0.6), 14);
  const settled = f >= at(scene, 7, 0.8);
  const lab = ease(f, t1 - 4, 10);
  const sh = ease(f, at(scene, 10, 0.4), 14);
  const hts = ease(f, at(scene, 10, 0.7), 14);
  const x0px = AXP.x0;
  const yTop = AXP.y0;
  const wpx = (AXP.x2 - AXP.x1) * AXP.k;
  const hpx = (AXP.y2 - AXP.y1) * AXP.k;
  const A2 = m([0, 0]);
  const B2 = m([0, 10]);
  const M2 = m([12, 0]);
  const C2 = m([24, -10]);
  const F2 = m([24, 0]);
  const rowsGone = at(scene, 8, 0.0);
  const X = 1040;
  return (
    <>
      <Stage>
        <Card x={x0px} y={yTop} w={wpx} h={hpx} />
        {/* axes */}
        <g opacity={ax} stroke={C.ink} strokeWidth={4} strokeLinecap="round">
          <line x1={x0px + 10} y1={A2[1]} x2={x0px + wpx - 12} y2={A2[1]} />
        </g>
        <g opacity={yAx * (t >= 1 ? 1 : 0)} stroke={C.ink} strokeWidth={4} strokeLinecap="round">
          <line x1={A2[0]} y1={yTop + hpx - 10} x2={A2[0]} y2={yTop + 12} />
        </g>
        <Lbl p={[x0px + wpx - 30, A2[1] + 36]} text="x" size={40} color={C.muted} o={ax} />
        <Lbl p={[A2[0] + 28, yTop + 36]} text="y" size={40} color={C.muted} o={yAx * (t >= 1 ? 1 : 0)} />
        {nums > 0 && (
          <g opacity={nums} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={40} textAnchor="middle">
            <text x={m([24, 0])[0]} y={A2[1] - 22}>24</text>
            <text x={A2[0] - 36} y={B2[1]} dominantBaseline="central">10</text>
            <text x={A2[0] - 40} y={C2[1]} dominantBaseline="central">−10</text>
          </g>
        )}
        {/* the tent in its current pose */}
        <Pg p={[A, B, Cc]} fill={GREEN} fo={0.16} stroke={GREEN} w={7} />
        <Seg a={A} b={M} color={GOLD} w={7} dash="14 11" />
        <Ticks a={B} b={M} n={1} len={24} />
        <Ticks a={M} b={Cc} n={1} len={24} />
        <Dot p={A} r={12} />
        <Dot p={M} color={GOLD} r={12} />
        <Dot p={B} r={12} color={GREEN} />
        <Dot p={Cc} r={12} color={GREEN} />
        <Lbl p={[A[0] - 34, A[1] + 36]} text="A" o={lab} />
        <Lbl p={[M[0] - 6, M[1] - 44]} text="M" o={lab * 0} />
        <Lbl p={[M[0] + 6, M[1] - 40]} text="12" color={GOLD} o={lab * (1 - sh)} />
        <Lbl p={[M[0] + 40, M[1] + 40]} text="M" o={ease(f, at(scene, 1, 0.9), 10)} />
        {/* labels: general until p = 0 is known */}
        {!settled && <Lbl p={[B[0] + 24, B[1] - 10]} text="B (p, q)" anchor="start" o={ease(f, at(scene, 2, 0.4), 10)} />}
        {!settled && <Lbl p={[Cc[0] - 36, Cc[1] + 16]} text="C (24 − p, −q)" anchor="end" o={ease(f, at(scene, 2, 0.75), 10)} />}
        {settled && <Lbl p={[B[0] + 24, B[1] - 10]} text="B (0, 10)" anchor="start" o={ease(f, at(scene, 7, 0.8), 10)} />}
        {settled && <Lbl p={[Cc[0] - 36, Cc[1] + 16]} text="C (24, −10)" anchor="end" o={ease(f, at(scene, 7, 0.8), 10)} />}
        {/* the two triangles cut by the x-axis */}
        <Pg p={[A2, B2, M2]} fill={GREEN} fo={0.3 * sh} />
        <Pg p={[A2, M2, C2]} fill={VIO} fo={0.3 * sh} />
        <Seg a={B2} b={A2} color={C.red} w={7} dash="12 10" o={hts} />
        <Seg a={C2} b={F2} color={C.red} w={7} dash="12 10" o={hts} />
        <Seg a={M2} b={F2} color={C.red} w={5} dash="3 12" o={hts * 0.8} />
        <RMark a={F2} b={C2} c={M2} s={24} o={hts} color={C.red} />
        <Lbl p={[A2[0] + 176, A2[1] - 38]} text="base 12" size={44} color={GREEN} o={sh} />
        <Lbl p={[A2[0] + 90, B2[1] + 140]} text="h = 10" size={44} color={C.red} o={hts} />
        <Lbl p={[M2[0] - 24, A2[1] + 44]} text="base 12" size={44} color={VIO} o={sh * 0} />
        <Lbl p={[m([9, -1.7])[0], m([9, -1.7])[1]]} text="base 12" size={44} color={VIO} o={sh} />
        <Lbl p={[F2[0] - 80, F2[1] + 90]} text="h = 10" size={44} color={C.red} o={hts} />
      </Stage>
      <TextRow x={X} y={140} start={at(scene, 0, 0.3)} size={56} weight={900} color={GREEN} end={at(scene, 1, 0.4)}>Coordinates, not a trick</TextRow>
      <TexRow x={X} y={135} start={at(scene, 1, 0.55)} size={52} tex={'A = (0,0),\\; M = (12,0)'} end={rowsGone} />
      <TexRow x={X} y={215} start={at(scene, 2, 0.4)} size={52} tex={'B = (p,\\, q)'} end={rowsGone} />
      <TexRow x={X} y={295} start={at(scene, 2, 0.75)} size={52} tex={'C = (24 - p,\\, -q)'} end={rowsGone} />
      <TextRow x={X + 440} y={222} start={at(scene, 2, 0.85)} size={38} color={C.muted} weight={800} end={rowsGone}>M is the midpoint</TextRow>
      <TexRow x={X} y={375} start={at(scene, 3, 0.45)} size={52} tex={`p^2 + ${cl(GOLD, 'q^2')} = 100`} end={rowsGone} />
      <TexRow x={X} y={455} start={at(scene, 4, 0.5)} size={52} tex={`(24 - p)^2 + ${cl(GOLD, 'q^2')} = 676`} end={rowsGone} />
      <TexRow x={X} y={535} start={at(scene, 5, 0.45)} size={52} tex={`(24 - p)^2 - p^2 = 576`} end={rowsGone} />
      <TexRow x={X} y={615} start={at(scene, 6, 0.3)} size={52} tex={'576 - 48p = 576'} end={rowsGone} />
      <TexRow x={X} y={695} start={at(scene, 7, 0.5)} size={60} tex={`${cl(C.green, 'p = 0')}`} end={rowsGone} />
      {/* strike the q^2 on both rows (line 6) */}
      <div style={{ position: 'absolute', left: X + 132, top: 391, width: 62, height: 7, background: C.red, borderRadius: 4, opacity: ease(f, at(scene, 5, 0.1), 8) * fadeTo(f, rowsGone, 0, 10), transform: 'rotate(-20deg)' }} />
      <div style={{ position: 'absolute', left: X + 350, top: 471, width: 62, height: 7, background: C.red, borderRadius: 4, opacity: ease(f, at(scene, 5, 0.1), 8) * fadeTo(f, rowsGone, 0, 10), transform: 'rotate(-20deg)' }} />
      {/* line 8: q and the new points */}
      <TexRow x={X} y={160} start={at(scene, 8, 0.16)} size={56} tex={'p = 0 \\;\\Rightarrow\\; q^2 = 100'} end={at(scene, 10, 0.0)} />
      <TexRow x={X} y={260} start={at(scene, 8, 0.6)} size={56} tex={'q = 10'} end={at(scene, 10, 0.0)} />
      <TexRow x={X} y={360} start={at(scene, 9, 0.0)} size={56} tex={`B = (0,\\, ${cl(C.green, '10')})`} end={at(scene, 10, 0.0)} />
      <TexRow x={X} y={460} start={at(scene, 9, 0.5)} size={56} tex={`C = (24,\\, ${cl(C.green, '-10')})`} end={at(scene, 10, 0.0)} />
      {/* line 10 */}
      <TexRow x={X} y={170} start={at(scene, 11, 0.35)} size={60} tex={'2 \\cdot \\tfrac12 \\cdot 12 \\cdot 10 = 120'} />
      <Check x={X} y={290} start={at(scene, 11, 0.8)}>same as Solution 1</Check>
      <div style={{ position: 'absolute', left: X, top: 480, display: 'flex', flexDirection: 'column', gap: 22, ...fadeUp(f, at(scene, 12, 0.1)) }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 42, fontWeight: 900, alignSelf: 'flex-start' }}>fast: double it</div>
        <div style={{ background: GREEN, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 42, fontWeight: 900, alignSelf: 'flex-start' }}>always works: coordinates</div>
      </div>
    </>
  );
};

// ---------- Traps ----------
const CARD_X = [15, 655, 1295];
const CARD_W = 610;
const CARD_TOP = 120;
const MiniCard: React.FC<{ i: number; start: number; answer: string; note: string; noteStart: number; children?: React.ReactNode }> = ({ i, start, answer, note, noteStart, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: CARD_X[i], top: CARD_TOP, width: CARD_W, height: 615, background: C.card, borderRadius: 28, border: `5px solid ${C.red}`, boxShadow: '0 8px 30px rgba(239,67,67,0.1)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 24, top: 6, fontSize: 70, fontWeight: 900, color: C.red }}>{answer}</div>
      <div style={{ position: 'absolute', left: 175, top: 34, fontSize: 32, fontWeight: 800, color: C.red, whiteSpace: 'nowrap', ...fadeUp(f, noteStart) }}>{note}</div>
      {children}
    </div>
  );
};

const CRow: React.FC<{ top: number; start: number; tex?: string; text?: string; color?: string; size?: number }> = ({ top, start, tex, text, color, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 24, top, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, ...fadeUp(f, start) }}>
      {tex ? <Tex tex={tex} size={48} color={color} /> : text}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 16;
  // card 1 (60): true height from C to line AB
  const c1 = mk(k, CARD_X[0] + 55, 461);
  // card 3 (240): parallelogram
  const c3 = mk(14, CARD_X[2] + 80, 375);
  // card 2: real tent (k 8) and a right-angled ghost
  const k2 = 9;
  const c2 = mk(k2, CARD_X[1] + 25, 370);
  const g2 = mk(k2, CARD_X[1] + 345, 370);
  const u = (a: V, b: V) => {
    const d = [b[0] - a[0], b[1] - a[1]];
    const L = Math.hypot(d[0], d[1]);
    return [d[0] / L, d[1] / L];
  };
  const dirAB = u(T.A, T.B);
  const dirAC = u(T.A, T.C);
  const a2 = c2(T.A);
  const r = 30;
  const arcA: Pt = [a2[0] + dirAB[0] * r, a2[1] - dirAB[1] * r];
  const arcB: Pt = [a2[0] + dirAC[0] * r, a2[1] - dirAC[1] * r];
  // foot of the perpendicular from C onto line AB
  const ABu = u(T.B, T.A);
  const tproj = T.C[0] * ABu[0] + T.C[1] * ABu[1];
  const Fp: V = [ABu[0] * tproj, ABu[1] * tproj];
  const [A1, B1, C1, M1, F1] = [c1(T.A), c1(T.B), c1(T.C), c1(T.M), c1(Fp)];
  const [A3, B3, C3, D3] = [c3(T.A), c3(T.B), c3(T.C), c3(T.D)];
  const gA = g2([0, 0]);
  const gB = g2([0, 10]);
  const gC = g2([26, 0]);
  const gM = g2([13, 5]);
  const [A2, B2, C2, M2] = [c2(T.A), c2(T.B), c2(T.C), c2(T.M)];
  return (
    <>
      <MiniCard i={0} start={at(scene, 0, 0.3)} answer="60" note="median used as height" noteStart={at(scene, 1, 0.5)} />
      <MiniCard i={1} start={at(scene, 0, 0.55)} answer="130" note="assumed angle A = 90°" noteStart={at(scene, 4, 0.5)} />
      <MiniCard i={2} start={at(scene, 0, 0.8)} answer="240" note="forgot the one half" noteStart={at(scene, 7, 0.45)} />
      <div style={{ position: 'absolute', left: CARD_X[0], top: CARD_TOP + 410, width: CARD_W, height: 190 }}>
        <CRow top={0} start={at(scene, 1, 0.3)} tex={`${cl(C.red, '\\tfrac12 \\cdot 10 \\cdot 12 = 60')}`} />
        <CRow top={80} start={at(scene, 2, 0.7)} text="true height to AB: 24" color={C.ink} size={44} />
        <CRow top={135} start={at(scene, 3, 0.5)} text="60 is only half the panel" color={GREEN} size={44} />
      </div>
      <div style={{ position: 'absolute', left: CARD_X[1], top: CARD_TOP + 410, width: CARD_W, height: 190 }}>
        <CRow top={0} start={at(scene, 4, 0.3)} tex={`${cl(C.red, '\\tfrac12 \\cdot 10 \\cdot 26 = 130')}`} />
        <CRow top={80} start={at(scene, 5, 0.6)} text="at 90° the median is ≈ 14" color={C.ink} size={40} />
        <CRow top={135} start={at(scene, 6, 0.2)} text="ours is 12: angle A is wider" color={GREEN} size={40} />
      </div>
      <div style={{ position: 'absolute', left: CARD_X[2], top: CARD_TOP + 410, width: CARD_W, height: 190 }}>
        <CRow top={0} start={at(scene, 7, 0.3)} tex={`${cl(C.red, '10 \\cdot 24 = 240')}`} />
        <CRow top={80} start={at(scene, 8, 0.1)} text="the whole parallelogram" color={C.ink} size={40} />
        <CRow top={135} start={at(scene, 8, 0.55)} text="the panel is exactly half" color={GREEN} size={44} />
      </div>
      <Stage>
        {/* card 1 */}
        <g opacity={ease(f, at(scene, 0, 0.3), 12)}>
          <Pg p={[A1, B1, C1]} stroke={C.muted} w={4} />
          <Pg p={[A1, B1, M1]} fill={GREEN} fo={0.45 * ease(f, at(scene, 3, 0.2), 12)} />
          <Seg a={A1} b={F1} color={C.muted} w={5} dash="9 8" o={ease(f, at(scene, 1, 0.9), 10)} />
          <Seg a={C1} b={F1} color={C.red} w={6} dash="10 8" o={ease(f, at(scene, 2, 0.1), 12)} />
          <Seg a={A1} b={M1} color={GOLD} w={6} dash="10 8" />
          <RMark a={F1} b={A1} c={C1} s={20} o={ease(f, at(scene, 2, 0.4), 8)} color={C.red} />
          <Lbl p={[(C1[0] + F1[0]) / 2 + 40, (C1[1] + F1[1]) / 2 - 8]} text="24" size={48} color={C.red} o={ease(f, at(scene, 2, 0.6), 10)} />
          <Lbl p={[M1[0] - 10, M1[1] - 28]} text="12" size={40} color={GOLD} o={ease(f, at(scene, 1, 0.3), 10)} />
        </g>
        {/* card 2 */}
        <g opacity={ease(f, at(scene, 0, 0.55), 12)}>
          <Pg p={[A2, B2, C2]} fill={GREEN} fo={0.16} stroke={GREEN} w={5} />
          <Seg a={A2} b={M2} color={GOLD} w={5} dash="8 7" />
          <path d={`M ${arcA[0]} ${arcA[1]} A ${r} ${r} 0 0 0 ${arcB[0]} ${arcB[1]}`} fill="none" stroke={C.red} strokeWidth={6} opacity={ease(f, at(scene, 6, 0.2), 10)} />
          <Lbl p={[(A2[0] + M2[0]) / 2 + 28, (A2[1] + M2[1]) / 2 - 14]} text="12" size={40} color={GOLD} o={ease(f, at(scene, 5, 0.6), 10)} />
          <Pg p={[gA, gB, gC]} fill={C.muted} fo={0.14} stroke={C.muted} w={5} o={ease(f, at(scene, 5, 0.0), 12)} />
          <Seg a={gA} b={gM} color={C.muted} w={5} dash="8 7" o={ease(f, at(scene, 5, 0.0), 12)} />
          <RMark a={gA} b={gB} c={gC} s={18} o={ease(f, at(scene, 5, 0.0), 12)} color={C.muted} />
          <Lbl p={side(gA, gM, gB, 36)} text="≈ 14" size={40} color={C.muted} o={ease(f, at(scene, 5, 0.1), 10)} />
          <Lbl p={[(A2[0] + C2[0]) / 2, 415]} text="ours" size={36} color={C.muted} o={ease(f, at(scene, 4, 0.7), 10)} />
          <Lbl p={[(gA[0] + gC[0]) / 2, 415]} text="if A = 90°" size={36} color={C.muted} o={ease(f, at(scene, 5, 0.1), 10)} />
        </g>
        {/* card 3 */}
        <g opacity={ease(f, at(scene, 0, 0.8), 12)}>
          <Pg p={[A3, B3, D3, C3]} stroke={C.ink} w={6} o={ease(f, at(scene, 7, 0.4), 14)} />
          <Pg p={[A3, B3, C3]} fill={GREEN} fo={0.4 * ease(f, at(scene, 8, 0.45), 12)} />
          <Pg p={[B3, D3, C3]} fill={C.red} fo={0.12 * ease(f, at(scene, 8, 0.3), 12)} />
          <Lbl p={[A3[0], A3[1] - 30]} text="A" size={40} o={ease(f, at(scene, 7, 0.5), 10)} />
          <Lbl p={[B3[0] - 24, B3[1] + 6]} text="B" size={40} o={ease(f, at(scene, 7, 0.5), 10)} />
          <Lbl p={[D3[0] + 6, D3[1] + 34]} text="D" size={40} o={ease(f, at(scene, 7, 0.5), 10)} />
          <Lbl p={[C3[0] + 28, C3[1] - 6]} text="C" size={40} o={ease(f, at(scene, 7, 0.5), 10)} />
          <Lbl p={[(A3[0] + B3[0]) / 2 - 36, (A3[1] + B3[1]) / 2]} text="10" size={40} o={ease(f, at(scene, 7, 0.3), 10)} />
          <Seg a={A3} b={D3} color={GOLD} w={5} dash="8 7" o={ease(f, at(scene, 7, 0.2), 10)} />
          <RMark a={A3} b={B3} c={D3} s={16} o={ease(f, at(scene, 7, 0.4), 8)} />
          <Lbl p={side(A3, mix(A3, D3, 0.6), B3, 36)} text="24" size={40} color={GOLD} o={ease(f, at(scene, 7, 0.3), 10)} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 250, top: 760, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${C.primary}`, borderRadius: 999, padding: '4px 44px', fontSize: 46, fontWeight: 900, boxShadow: '0 6px 20px rgba(12,194,129,0.18)', ...fadeUp(f, at(scene, 9, 0.1)) }}>
        a median is not a height → <span style={{ color: C.primary }}>find a real right angle</span>
      </div>
    </>
  );
};

// ---------- Variant ----------
const VK = { k: 20, ox: 70, oy: 420 }; // panel x 40..980, y 230..610
const vm = mk(VK.k, VK.ox, VK.oy);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [P, Q, R, N] = [vm(W.P), vm(W.Q), vm(W.R), vm(W.N)];
  return (
    <>
      <Stage>
        <Card x={VK.ox - 30} y={VK.oy - 190} w={940} h={380} />
        <Pg p={[P, Q, R]} fill={GREEN} fo={0.16 * ease(f, 6, 14)} stroke={GREEN} w={7} o={ease(f, 4, 20)} />
        <Seg a={P} b={N} color={GOLD} w={7} dash="14 11" p={ease(f, at(scene, 2, 0.7), 18)} />
        <Ticks a={Q} b={N} n={1} o={ease(f, at(scene, 2, 0.9), 10)} />
        <Ticks a={N} b={R} n={1} o={ease(f, at(scene, 2, 0.9), 10)} />
        <Lbl p={[P[0], P[1] - 46]} text="P" o={ease(f, 8, 10)} />
        <Lbl p={[Q[0] - 14, Q[1] + 44]} text="Q" o={ease(f, 8, 10)} />
        <Lbl p={[R[0] + 14, R[1] + 44]} text="R" o={ease(f, 8, 10)} />
        <Lbl p={[N[0], N[1] + 46]} text="N" o={ease(f, at(scene, 2, 0.8), 10)} />
        <Dot p={N} color={GOLD} r={11} o={ease(f, at(scene, 2, 0.8), 10)} />
        <Lbl p={side(P, Q, R, 38)} text="9" o={ease(f, at(scene, 1, 0.45), 10)} />
        <Lbl p={side(P, R, Q, 40)} text="41" o={ease(f, at(scene, 1, 0.9), 10)} />
        <Lbl p={side(P, N, R, 36)} text="20" color={GOLD} o={ease(f, at(scene, 2, 0.95), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1010, top: 180, width: 860, background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.3)) }}>
        Triangle <Tex tex="PQR" size={50} /> has <Tex tex="PQ = 9" size={50} /> and <Tex tex="PR = 41" size={50} />. The median from <Tex tex="P" size={50} /> to the midpoint of <Tex tex="QR" size={50} /> is <Tex tex="20" size={50} />.
        <div style={{ marginTop: 8, fontWeight: 900 }}><Mark on={at(scene, 2, 0.5)}>What is the area of <span style={{ whiteSpace: 'nowrap' }}>triangle <Tex tex="PQR" size={50} />?</span></Mark></div>
      </div>
      <Pill x={1010} y={640} color={VIO} style={fadeUp(f, at(scene, 0, 0.2))}>same idea, new numbers</Pill>
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [P, Q, R, N, S] = [vm(W.P), vm(W.Q), vm(W.R), vm(W.N), vm(W.S)];
  const ext = ease(f, at(scene, 0, 0.25), 22);
  const r0 = at(scene, 1, 0.05);
  const rot = ease(f, r0, at(scene, 1, 0.9) - r0);
  const th = Math.PI * rot;
  const moved = [W.P, W.N, W.R].map((p) => vm(rotAbout(p, W.N, th)));
  const X = 1040;
  return (
    <>
      <Stage>
        <Card x={VK.ox - 30} y={VK.oy - 190} w={940} h={380} />
        <Pg p={[P, Q, R]} fill={GREEN} fo={0.16} stroke={GREEN} w={7} />
        <Seg a={P} b={N} color={GOLD} w={7} dash="14 11" />
        <Ticks a={Q} b={N} n={1} />
        <Ticks a={N} b={R} n={1} />
        <Seg a={N} b={S} color={GOLD} w={7} dash="14 11" p={ext} />
        <Dot p={S} color={GOLD} r={13} o={ext} />
        <Lbl p={[S[0] + 12, S[1] + 46]} text="S" o={ext} />
        <Lbl p={[P[0], P[1] - 46]} text="P" />
        <Lbl p={[Q[0] - 14, Q[1] + 44]} text="Q" />
        <Lbl p={[R[0] + 14, R[1] - 40]} text="R" />
        <Lbl p={[N[0] - 4, N[1] - 44]} text="N" />
        <Lbl p={side(P, Q, R, 38)} text="9" />
        <Lbl p={side(P, R, Q, 40)} text="41" />
        <Lbl p={side(N, S, Q, 40)} text="20" color={GOLD} o={ease(f, at(scene, 0, 0.5), 10)} />
        <Lbl p={side(P, N, R, 70)} text="PS = 40" size={44} color={GOLD} o={ease(f, at(scene, 0, 0.8), 10)} />
        <Pg p={[P, N, R]} fill={VIO} fo={0.12 * Math.min(1, ease(f, at(scene, 0, 0.9), 10) * (1 - rot))} />
        <Pg p={moved} fill={VIO} fo={0.38} stroke={VIO} w={7} o={ease(f, at(scene, 0, 0.95), 10)} />
        <Lbl p={side(Q, S, N, 44)} text="41" color={VIO} o={ease(f, at(scene, 1, 0.9), 10)} />
        <RMark a={P} b={Q} c={S} s={30} o={ease(f, at(scene, 4, 0.35), 8)} />
      </Stage>
      <TexRow x={X} y={140} start={at(scene, 2, 0.5)} size={52} tex={'9^2 + 40^2 = 81 + 1600'} />
      <TexRow x={X} y={225} start={at(scene, 3, 0.2)} size={52} tex={`= 1681 = ${cl(VIO, '41^2')}`} />
      <TexRow x={X} y={350} start={at(scene, 4, 0.6)} size={60} tex={'\\tfrac12 \\cdot 9 \\cdot 40'} />
      <Answer x={1650} y={600} value="180" start={at(scene, 5, 0.3)} chime={CHIME} />
      <Confetti x={1650} y={600} start={at(scene, 5, 0.3)} seed={9} />
      <TextRow x={X} y={470} start={at(scene, 6, 0.3)} size={46} color={C.red}>360? forgot the ½</TextRow>
      <TextRow x={X} y={545} start={at(scene, 6, 0.75)} size={46} color={C.red}>90? median ≠ height</TextRow>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { text: string; color: string }[] = [
    { text: 'Median? Double it.', color: GREEN },
    { text: 'Same area; sides AB, AC, 2·median', color: VIO },
    { text: 'Right triangle → ½ · leg · leg', color: GOLD },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 220, top: 200 + i * 190, width: 1480, background: C.card, borderRadius: 28, padding: '34px 50px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 62, fontWeight: 900, color: r.color, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, i, 0.15)) }}>
          {r.text}
        </div>
      ))}
      <SignOff start={at(scene, 3, 0.1)} text="Go double some medians!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: ({ scene }) => {
    const f = useCurrentFrame();
    return (
      <>
        <div style={{ position: 'absolute', left: 100, top: 190, width: 980, background: C.card, borderRadius: 32, padding: '36px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
          <div style={{ fontSize: 44, fontWeight: 700, marginBottom: 16 }}>Triangle <Tex tex="PQR" size={48} /></div>
          <div style={{ marginBottom: 10 }}><Tex tex="PQ = 9,\; PR = 41" size={58} color={GREEN} /></div>
          <div style={{ marginBottom: 10 }}><Tex tex="\text{median from } P = 20" size={58} color={GOLD} /></div>
          <div style={{ fontSize: 50, fontWeight: 900, marginTop: 14 }}>What is the area?</div>
        </div>
        <Countdown scene={scene} seconds={5} x={1440} y={480} tick={TICK} />
      </>
    );
  },
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="SAT-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the tent with 10, 26 and the median 12; no D, no right-angle mark, no answer.
export const Thumb: React.FC = () => {
  const m = mk(20, 24, 400);
  const [A, B, Cc, M] = [m(T.A), m(T.B), m(T.C), m(T.M)];
  return (
    <ThumbFrame chip="SAT Math Practice" lines={['Area from', <span style={{ color: VIO }}>a median?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Pg p={[A, B, Cc]} fill={GREEN} fo={0.18} stroke={GREEN} w={13} />
        <Seg a={A} b={M} color={GOLD} w={13} dash="26 20" />
        <Dot p={M} color={GOLD} r={14} />
        <Lbl p={side(A, B, Cc, 56)} text="10" size={76} />
        <Lbl p={side(A, Cc, B, 56)} text="26" size={76} />
        <Lbl p={side(A, M, Cc, 52)} text="12" size={76} color={GOLD} />
        <text x={340} y={560} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={104} fill={VIO}>Area = ?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
