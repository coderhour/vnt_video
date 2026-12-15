import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-right-triangles-on-65-circle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

// ---------- geometry: maths plane, y UP ----------
const mk = (ox: number, oy: number, u: number) => (p: Pt): Pt => [ox + p[0] * u, oy - p[1] * u];
const M = mk(560, 450, 4.6); // main circle, radius 65 -> 299 px
const R = 65 * 4.6;
const MV = mk(560, 450, 12); // variant circle, radius 25 -> 300 px
const RV = 300;
const O: Pt = [560, 450];

const rot = (p: Pt, k: number): Pt => {
  let [x, y] = p;
  for (let i = 0; i < k; i++) [x, y] = [-y, x];
  return [x, y];
};
const Q8: Pt[] = [[16, 63], [25, 60], [33, 56], [39, 52], [52, 39], [56, 33], [60, 25], [63, 16]]; // top-right quarter, by x
const AXIS: Pt[] = [[65, 0], [0, 65], [-65, 0], [0, -65]];
const ALL36: Pt[] = [...Q8.flatMap((p) => range(4).map((k) => rot(p, k))), ...AXIS];
const QUARTER9: Pt[] = [[65, 0], [63, 16], [60, 25], [56, 33], [52, 39], [39, 52], [33, 56], [25, 60], [16, 63]];
const V4: Pt[] = [[7, 24], [15, 20], [20, 15], [24, 7]];
const VAXIS: Pt[] = [[25, 0], [0, 25], [-25, 0], [0, -25]];
const VALL: Pt[] = [...V4.flatMap((p) => range(4).map((k) => rot(p, k))), ...VAXIS];
const sumsq = (p: Pt) => p[0] * p[0] + p[1] * p[1];
if (ALL36.length !== 36 || ALL36.some((p) => sumsq(p) !== 4225)) throw new Error('bad 36 points');
if (VALL.length !== 20 || VALL.some((p) => sumsq(p) !== 625)) throw new Error('bad 20 points');

const A: Pt = [63, 16];
const B: Pt = [-63, -16];
const CC: Pt = [-33, 56];
const D: Pt = [33, -56];
const neg = (p: Pt): Pt => [-p[0], -p[1]];
const same = (p: Pt, q: Pt) => p[0] === q[0] && p[1] === q[1];
const deg = (p: Pt) => (Math.atan2(p[1], p[0]) * 180) / Math.PI;
const rel = (p: Pt, from: Pt) => (((deg(p) - deg(from)) % 360) + 360) % 360;

// 18 diameters, one representative each (y > 0, or on the +x axis), (63,16) first, the rest by angle.
const REPS: Pt[] = [A, ...ALL36.filter((p) => (p[1] > 0 || (p[1] === 0 && p[0] > 0)) && !same(p, A)).sort((a, b) => deg(a) - deg(b))];
if (REPS.length !== 18) throw new Error('bad diameters');
// third corners for the diameter A B, going round counter-clockwise from A
const THIRD: Pt[] = ALL36.filter((p) => !same(p, A) && !same(p, B)).sort((a, b) => rel(a, A) - rel(b, A));
if (THIRD.length !== 34) throw new Error('bad third corners');
const UPPER = THIRD.filter((p) => rel(p, A) < 180);
const LOWER = THIRD.filter((p) => rel(p, A) > 180);
if (UPPER.length !== 17 || LOWER.length !== 17) throw new Error('bad halves');

// ---------- drawing helpers ----------
type MapFn = (p: Pt) => Pt;

const Axes: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g stroke={C.line} strokeWidth={3} opacity={o}>
    <line x1={220} y1={450} x2={900} y2={450} />
    <line x1={560} y1={120} x2={560} y2={780} />
  </g>
);

/** The circle (and its axes). `draw` 0→1 draws the outline on; `r` is the radius in px. */
const Circ: React.FC<{ draw?: number; r?: number; dim?: number }> = ({ draw = 1, r = R, dim = 1 }) => (
  <g opacity={dim}>
    <Axes />
    <circle cx={560} cy={450} r={r} fill={C.card} fillOpacity={Math.min(1, draw * 2)} stroke={C.ink} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform="rotate(-90 560 450)" />
  </g>
);

const Dt: React.FC<{ p: Pt; m?: MapFn; color?: string; r?: number; o?: number; s?: number }> = ({ p, m = M, color = C.ink, r = 8, o = 1, s = 1 }) => {
  if (o <= 0 || s <= 0) return null;
  const [x, y] = m(p);
  return <circle cx={x} cy={y} r={r * s} fill={color} opacity={o} stroke="#fff" strokeWidth={2.5} />;
};

const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color = C.ink, w = 6, p = 1, o = 1, dash }) =>
  p <= 0 || o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

/** Right-angle square at screen vertex v between the directions to a and b. */
const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; size?: number; color?: string; o?: number; s?: number }> = ({ v, a, b, size = 38, color = C.primary, o = 1, s = 1 }) => {
  if (o <= 0) return null;
  const ua = [a[0] - v[0], a[1] - v[1]];
  const ub = [b[0] - v[0], b[1] - v[1]];
  const la = Math.hypot(ua[0], ua[1]);
  const lb = Math.hypot(ub[0], ub[1]);
  const k = size * s;
  const p1 = [v[0] + (ua[0] / la) * k, v[1] + (ua[1] / la) * k];
  const p3 = [v[0] + (ub[0] / lb) * k, v[1] + (ub[1] / lb) * k];
  const p2 = [p1[0] + p3[0] - v[0], p1[1] + p3[1] - v[1]];
  return <path d={`M ${p1.join(' ')} L ${p2.join(' ')} L ${p3.join(' ')}`} fill="none" stroke={color} strokeWidth={6} opacity={o} strokeLinejoin="round" />;
};

/** n equal tick marks across a segment's middle. */
const Tick: React.FC<{ a: Pt; b: Pt; color: string; o: number; n?: number }> = ({ a, b, color, o, n = 1 }) => {
  if (o <= 0) return null;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const nrm = [-u[1] * 16, u[0] * 16];
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    <g stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o}>
      {range(n).map((i) => {
        const c = [mid[0] + u[0] * (i - (n - 1) / 2) * 14, mid[1] + u[1] * (i - (n - 1) / 2) * 14];
        return <line key={i} x1={c[0] - nrm[0]} y1={c[1] - nrm[1]} x2={c[0] + nrm[0]} y2={c[1] + nrm[1]} />;
      })}
    </g>
  );
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o: number; p?: number }> = ({ a, b, color, o, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const ang = Math.atan2(e[1] - a[1], e[0] - a[0]);
  const head = (s: number) => [e[0] - 24 * Math.cos(ang + s), e[1] - 24 * Math.sin(ang + s)].join(' ');
  return (
    <g stroke={color} strokeWidth={7} strokeLinecap="round" fill="none" opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      <path d={`M ${head(0.5)} L ${e[0]} ${e[1]} L ${head(-0.5)}`} />
    </g>
  );
};

/** Outward label spot for a circle point (screen), `d` px beyond the circle. */
const outward = (p: Pt, d = 48, c: Pt = O): Pt => {
  const v = [p[0] - c[0], p[1] - c[1]];
  const l = Math.hypot(v[0], v[1]);
  return [p[0] + (v[0] / l) * d, p[1] + (v[1] / l) * d];
};

/** Half-disc (one side of the diameter A B) as a screen path: from angle a0 going 180 degrees counter-clockwise. */
const halfPath = (a0: number): string => {
  const pts = range(61).map((i) => {
    const t = ((a0 + i * 3) * Math.PI) / 180;
    return M([65 * Math.cos(t), 65 * Math.sin(t)]);
  });
  return `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;
};

// ---------- panel helpers ----------
const PX = 1000;

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PX, size = 56, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; o?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, o = 1, children, style }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 38px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: o, ...style }}>{children}</div>
  );

const CHOICE_VALUES = ['306', '612', '648', '1224', '4900'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; start: number; hl?: number; hlColor?: string; o?: number; size?: number; gap?: number; stagger?: number }> = ({ x, y, w = 880, start, hl = -1, hlColor = C.green, o = 1, size = 48, gap = 20, stagger = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, opacity: o }}>
      {CHOICE_VALUES.map((v, i) => (
        <div key={v} style={{ ...fadeUp(f, start + i * stagger, 10), background: i === hl ? hlColor : C.card, color: i === hl ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ opacity: 0.6, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
    </div>
  );
};

/** The full bank prompt. */
const Prompt: React.FC<{ x: number; y: number; w: number; size?: number; o?: number; marks?: [number, number]; variant?: boolean }> = ({ x, y, w, size = 42, o = 1, marks, variant }) => (
  <Card x={x} y={y} w={w} o={o} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.5 }}>
    {variant ? (
      <>
        Now the circle is <Tex tex="x^2 + y^2 = 625" size={size + 4} />. How many{' '}
        {marks ? <Mark on={marks[0]}>right triangles</Mark> : 'right triangles'} have all three corners at{' '}
        {marks ? <Mark on={marks[1]}>whole-number points</Mark> : 'whole-number points'} on this circle?
      </>
    ) : (
      <>
        Let C be the circle <Tex tex="x^2 + y^2 = 4225" size={size + 4} />. How many{' '}
        {marks ? <Mark on={marks[0]}>right triangles</Mark> : 'right triangles'} have all three vertices on C at points with{' '}
        {marks ? <Mark on={marks[1]}>integer coordinates</Mark> : 'integer coordinates'}?
      </>
    )}
  </Card>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [a, b, c] = [M(A), M(B), M(CC)];
  const strike = ease(f, at(scene, 0, 0.85), 10);
  return (
    <>
      <Stage>
        <Circ draw={ease(f, 0, 14)} />
        <Poly pts={[a, b, c]} color={C.primary} width={8} progress={Math.max(0.001, ease(f, 2, 22))} />
        <RightMark v={c} a={a} b={b} o={ease(f, 22, 8)} />
        <Dt p={A} r={11} s={pop(f, 4)} />
        <Dt p={B} r={11} s={pop(f, 8)} />
        <Dt p={CC} r={11} s={pop(f, 12)} />
      </Stage>
      <Text x={PX} y={250} w={800} size={210} weight={900} color={C.red} style={fadeUp(f, at(scene, 0, 0.35))}>1224</Text>
      <div style={{ position: 'absolute', left: PX - 20, top: 380, height: 16, width: 520 * strike, background: C.ink, borderRadius: 8, opacity: 0.9 }} />
      <Pill x={PX} y={560} color={C.violet} style={fadeUp(f, at(scene, 1, 0.1))}>? How do we count?</Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Circ draw={ease(f, 4, 20)} />
        <Dt p={[65, 0]} r={11} s={pop(f, at(scene, 1, 0.55))} />
        <Lab p={[885, 450]} text="(65, 0)" anchor="start" o={ease(f, at(scene, 1, 0.6), 10)} />
      </Stage>
      <Prompt x={1060} y={130} w={820} marks={[at(scene, 2, 0.35), at(scene, 2, 0.75)]} o={ease(f, 2, 12)} />
      <ChoiceRow x={1060} y={520} w={820} start={at(scene, 3, 0.1)} stagger={at(scene, 3, 0.16) - at(scene, 3, 0.1)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.5 * Math.max(0, Math.sin(((f - at(scene, 1, 0.55)) / 24) * Math.PI)) * ease(f, at(scene, 1, 0.55), 2) * (1 - ease(f, at(scene, 1, 0.55) + 60, 4));
  return (
    <>
      <Stage>
        <Circ />
        <Seg a={O} b={M([65, 0])} color={C.violet} w={7} p={ease(f, at(scene, 0, 0.55), 18)} />
        <Lab p={[710, 412]} text="65" color={C.violet} o={ease(f, at(scene, 0, 0.8), 10)} />
        <Dt p={[65, 0]} r={11} s={pulse} color={C.ink} />
        <circle cx={859} cy={450} r={26} fill="none" stroke={C.primary} strokeWidth={6} opacity={ease(f, at(scene, 1, 0.5), 8) * (1 - ease(f, at(scene, 1, 0.9), 10))} />
        <Lab p={[885, 450]} text="(65, 0)" anchor="start" o={ease(f, at(scene, 1, 0.5), 10)} />
      </Stage>
      <Eq x={1060} y={150} tex={T`4225 = 65^2 \Rightarrow r = 65`} size={62} start={at(scene, 0, 0.1)} />
      <Card x={1060} y={320} w={820} o={ease(f, at(scene, 1, 0.05), 12)} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.4 }}>
        Corners sit on <Mark on={at(scene, 1, 0.45)}>whole-number points</Mark> exactly on the circle.
      </Card>
      <Card x={1060} y={570} w={820} o={ease(f, at(scene, 2, 0.05), 12)} style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.4, border: `5px solid ${C.primary}` }}>
        <span style={{ color: C.primary }}>Goal: </span>count the right triangles made from those points
      </Card>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {variant ? (
          <g>
            <Axes />
            <circle cx={560} cy={450} r={RV} fill={C.card} stroke={C.ink} strokeWidth={6} />
          </g>
        ) : (
          <>
            <Circ />
            <Dt p={[65, 0]} r={11} />
            <Lab p={[885, 450]} text="(65, 0)" anchor="start" />
          </>
        )}
      </Stage>
      <Prompt x={1060} y={110} w={820} size={36} variant={variant} o={ease(f, 2, 10)} />
      <ChoiceRow x={1060} y={variant ? 380 : 400} w={820} start={0} size={44} o={variant ? 0 : 1} />
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.62)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={1470 / 0.62} y={(variant ? 560 : 700) / 0.62} tick={TICK} />
      </div>
    </>
  );
};

const Thales: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [a, b, c, d] = [M(A), M(B), M(CC), M(D)];
  const l = (i: number, t = 0) => at(scene, i, t);
  const rect = ease(f, l(1, 0.05), 24) * (1 - ease(f, l(3, 0.4), 14)); // rectangle + diagonal C D + M mark
  const ticks = ease(f, l(2, 0.5), 10) * (1 - ease(f, l(3, 0.4), 14));
  const diam = ease(f, l(3, 0.15), 12);
  const radii = ease(f, l(5, 0.2), 14);
  const angles = ease(f, l(6, 0.3), 12);
  const flash = 1 + 0.6 * Math.max(0, Math.sin(((f - l(7, 0.55)) / 22) * Math.PI)) * (f > l(7, 0.55) && f < l(7, 0.55) + 22 ? 1 : 0);
  const green = f > l(7, 0.55);
  // label spots
  const aa = [720, 372] as Pt;
  const bb = [372, 442] as Pt;
  const ca = [488, 258] as Pt;
  const cb = [416, 296] as Pt;
  return (
    <>
      <Stage>
        <Circ />
        <Poly pts={[c, a, d, b]} color={C.muted} width={5} dashed progress={rect} />
        <Seg a={c} b={d} color={C.muted} w={5} p={ease(f, l(1, 0.5), 16)} o={rect} />
        <Poly pts={[a, b, c]} color={C.primary} width={8} progress={Math.max(0.001, ease(f, 4, 26))} />
        <Poly pts={[O, a, c]} color={C.primary} fill={C.primary} fillOpacity={0.22} width={1} progress={radii} opacity={radii} />
        <Poly pts={[O, b, c]} color={C.violet} fill={C.violet} fillOpacity={0.22} width={1} progress={radii} opacity={radii} />
        <Seg a={a} b={b} color={C.green} w={10} p={diam} o={diam} />
        <Poly pts={[a, b, c]} color={C.primary} width={8} progress={1} opacity={1 - diam} />
        <Seg a={c} b={O} color={C.violet} w={7} p={radii} o={radii} />
        <RightMark v={c} a={a} b={b} o={ease(f, 22, 8) * (green ? 0 : 1)} />
        <RightMark v={c} a={a} b={b} color={C.green} o={green ? 1 : 0} s={green ? flash : 1} />
        {/* equal half-diagonals */}
        <Tick a={O} b={a} color={C.ink} o={ticks} n={1} />
        <Tick a={O} b={b} color={C.ink} o={ticks} n={1} />
        <Tick a={O} b={c} color={C.ink} o={ticks} n={1} />
        <Tick a={O} b={d} color={C.ink} o={ticks} n={1} />
        {/* three equal radii: two ticks */}
        <Tick a={O} b={a} color={C.violet} o={radii} n={2} />
        <Tick a={O} b={b} color={C.violet} o={radii} n={2} />
        <Tick a={O} b={c} color={C.violet} o={radii} n={2} />
        <Dt p={A} r={11} /><Dt p={B} r={11} /><Dt p={CC} r={11} />
        <Dt p={D} r={11} o={ease(f, l(1, 0.25), 8) * (1 - ease(f, l(3, 0.4), 14))} />
        <Circle cx={O[0]} cy={O[1]} r={11} fill={C.amber} o={ease(f, l(1, 0.62), 10)} />
        <Lab p={outward(a)} text="A" o={ease(f, 8, 8)} />
        <Lab p={outward(b)} text="B" o={ease(f, 12, 8)} />
        <Lab p={outward(c)} text="C" o={ease(f, 16, 8)} />
        <Lab p={outward(d)} text="D" o={ease(f, l(1, 0.25), 8) * (1 - ease(f, l(3, 0.4), 14))} />
        <Lab p={[598, 418]} text="M" color={C.amber} o={ease(f, l(1, 0.62), 10) * (1 - ease(f, l(3, 0.4), 14))} />
        <Lab p={[702, 472]} text="diameter" color={C.green} o={diam} />
        <Lab p={aa} text="a" color={C.primary} size={46} o={angles} />
        <Lab p={bb} text="b" color={C.violet} size={46} o={angles} />
        <Lab p={ca} text="a" color={C.primary} size={46} o={angles} />
        <Lab p={cb} text="b" color={C.violet} size={46} o={angles} />
      </Stage>
      <Eq y={190} tex={T`M \text{ is the center}`} size={52} start={l(2, 0.4)} opacity={1 - ease(f, l(3, 0.4), 14)} />
      <Card x={PX} y={330} w={860} o={ease(f, l(3, 0.3), 12) * (1 - ease(f, l(4, 0.3), 12))} style={{ fontSize: 42, fontWeight: 800, border: `5px solid ${C.green}`, lineHeight: 1.35 }}>
        Right angle on a circle → long side is a diameter
      </Card>
      <Text x={PX} y={200} w={860} size={46} weight={800} color={C.violet} style={{ ...fadeUp(f, l(4, 0.2)), opacity: ease(f, l(4, 0.2), 14) * (1 - ease(f, l(5, 0.3), 12)) }}>
        Start from a diameter and any third point on the circle
      </Text>
      <Eq y={260} tex={T`a + b + (a + b) = 180^\circ`} size={62} start={l(6, 0.55)} />
      <Eq y={400} tex={T`2(a + b) = 180^\circ`} size={62} start={l(7, 0.15)} />
      <Eq y={520} tex={T`a + b = 90^\circ`} size={72} start={l(7, 0.45)} color={C.green} />
    </>
  );
};

const Circle: React.FC<{ cx: number; cy: number; r: number; fill: string; o: number }> = ({ cx, cy, r, fill, o }) => (o <= 0 ? null : <circle cx={cx} cy={cy} r={r} fill={fill} opacity={o} stroke="#fff" strokeWidth={2.5} />);

const HITS = Q8.map((p) => p[0]); // 16, 25, 33, 39, 52, 56, 60, 63
const CELL_W = 100;
const CELL_H = 72;
const GX = 1040;
const GY = 170;

const Points: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const hitT = (i: number) => l(2, 0.2 + i * 0.095);
  const scanA = l(1, 0.3);
  const scanB = l(1, 0.98);
  const scanIdx = Math.floor(interpolate(f, [scanA, scanB], [0, 64], clamp));
  const scanning = f >= scanA && f < scanB + 4;
  const gridO = ease(f, l(0, 0.4), 10) * (1 - ease(f, l(3, 0.02), 10));
  const rotT = [l(4, 0.3), l(4, 0.5), l(4, 0.7)];
  const count = f < rotT[0] ? 8 : f < rotT[1] ? 16 : f < rotT[2] ? 24 : 32;
  const axisT = (j: number) => l(5, 0.1 + j * 0.08);
  return (
    <>
      <Stage>
        <Circ />
        {Q8.map((p, i) => {
          const s = pop(f, hitT(i));
          const rise = (1 - Math.min(1, s)) * -34;
          const [x, y] = M(p);
          const hl = i === 2 || false;
          void hl;
          return <circle key={i} cx={x} cy={y + rise} r={s > 0 ? 10 * s : 0} fill={C.primary} stroke="#fff" strokeWidth={2.5} />;
        })}
        {/* quarter-turn ghost copies: rotate about O, then settle on dots */}
        {[1, 2, 3].map((k) =>
          Q8.map((p, i) => {
            const t = ease(f, rotT[k - 1] - 18, 18);
            if (f < rotT[k - 1] - 18) return null;
            const [px, py] = [p[0], p[1]];
            const prev = rot([px, py], k - 1);
            const ang = (Math.PI / 2) * t;
            const q: Pt = [prev[0] * Math.cos(ang) - prev[1] * Math.sin(ang), prev[0] * Math.sin(ang) + prev[1] * Math.cos(ang)];
            const [x, y] = M(q);
            return <circle key={`${k}-${i}`} cx={x} cy={y} r={10} fill={C.primary} opacity={0.55} stroke="#fff" strokeWidth={2.5} />;
          }),
        )}
        {AXIS.map((p, j) => (
          <Dt key={j} p={p} r={11} color={C.violet} s={pop(f, axisT(j))} />
        ))}
        <Dt p={[16, 63]} r={10} o={0} />
        <circle cx={M([16, 63])[0]} cy={M([16, 63])[1]} r={24} fill="none" stroke={C.amber} strokeWidth={6} opacity={ease(f, l(3, 0.3), 8) * (1 - ease(f, l(4, 0.1), 10))} />
        <Lab p={[700, 132]} text="(16, 63)" anchor="start" o={ease(f, l(3, 0.3), 10) * (1 - ease(f, l(4, 0.1), 10))} />
      </Stage>
      {/* panel: title, scan, grid */}
      <Text x={GX} y={92} w={400} size={52} weight={900} color={C.primary} style={fadeUp(f, l(0, 0.2))}>Make a list</Text>
      <div style={{ position: 'absolute', left: 1360, top: 94, whiteSpace: 'nowrap', opacity: ease(f, l(1, 0.05), 10) * (1 - ease(f, l(3, 0.02), 10)) }}>
        <Tex tex={T`4225 - a^2 = \square\,?`} size={50} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: gridO }}>
        {range(64).map((i) => {
          const a = i + 1;
          const hitI = HITS.indexOf(a);
          const on = hitI >= 0 && f >= hitT(hitI);
          const cur = scanning && i === scanIdx;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: GX + (i % 8) * CELL_W,
                top: GY + Math.floor(i / 8) * CELL_H,
                width: CELL_W - 8,
                height: CELL_H - 8,
                borderRadius: 14,
                background: on ? C.green : cur ? C.amber : C.card,
                color: on || cur ? '#fff' : C.ink,
                border: `3px solid ${on ? C.green : cur ? C.amber : C.line}`,
                fontSize: 48,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: on ? `scale(${1 + 0.12 * Math.max(0, 1 - (f - hitT(hitI)) / 14)})` : 'none',
              }}
            >
              {a}
            </div>
          );
        })}
      </div>
      <Eq y={200} tex={T`16^2 + 63^2 = 256 + 3969 = 4225`} size={46} start={l(3, 0.15)} x={PX} />
      {/* counter */}
      <div style={{ position: 'absolute', left: PX + 20, top: 360, whiteSpace: 'nowrap', opacity: ease(f, l(4, 0.0), 10) * (1 - ease(f, l(5, 0.1), 8)) }}>
        <span style={{ fontSize: 170, fontWeight: 900, color: C.primary }}>{count}</span>
        <span style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginLeft: 24 }}>grid points</span>
      </div>
      <div style={{ position: 'absolute', left: PX + 20, top: 360, whiteSpace: 'nowrap', opacity: ease(f, l(5, 0.1), 8) }}>
        <span style={{ fontSize: 120, fontWeight: 900, color: C.ink }}>32 + 4</span>
        <span style={{ fontSize: 120, fontWeight: 900, color: C.green, opacity: ease(f, l(5, 0.55), 8) }}> = 36</span>
      </div>
      <Text x={PX + 20} y={560} w={800} size={46} weight={800} color={C.violet} style={{ ...fadeUp(f, l(5, 0.15)) }}>4 points on the axes</Text>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const [a, b] = [M(A), M(B)];
  const dT = (i: number) => (i < 16 ? Math.round(interpolate(i, [0, 15], [l(0, 0.12), l(0, 0.95)])) : i === 16 ? l(1, 0.2) : l(1, 0.5));
  const nDiam = REPS.reduce((n, _, i) => n + (f >= dT(i) + 3 ? 1 : 0), 0);
  const fadeD = ease(f, l(2, 0.0), 14);
  const stepA = l(2, 0.14);
  const stepB = l(2, 0.9);
  const k = Math.min(33, Math.max(0, Math.floor(interpolate(f, [stepA, stepB], [0, 34], clamp))));
  const stepping = f >= stepA && f < l(3, 0.0);
  const cur = THIRD[k];
  const c = M(cur);
  const tri = ease(f, l(2, 0.0), 12) * (1 - ease(f, l(3, 0.0), 12));
  const counter = stepping ? k + 1 : 34;
  const cardIn = ease(f, l(3, 0.05), 12);
  const hide3 = 1 - ease(f, l(3, 0.0), 10);
  const chime = l(5, 0.8);
  const reveal = ease(f, l(5, 0.4), 8);
  return (
    <>
      <Stage>
        <Circ />
        {REPS.map((p, i) => {
          const first = i === 0;
          const p1 = ease(f, dT(i), 7);
          if (p1 <= 0) return null;
          return <Seg key={i} a={M(p)} b={M(neg(p))} color={first ? C.green : C.violet} w={first ? 8 : 4} p={p1} o={first ? 1 : 0.5 * (1 - fadeD)} />;
        })}
        {ALL36.map((p, i) => {
          const visited = f >= stepA && THIRD.findIndex((q) => same(q, p)) <= k && THIRD.findIndex((q) => same(q, p)) >= 0 && f < l(3, 0.6);
          return <Dt key={i} p={p} r={visited ? 9 : 8} color={visited ? C.primary : C.ink} />;
        })}
        <Dt p={A} r={12} color={C.green} o={ease(f, l(2, 0.0), 10)} />
        <Dt p={B} r={12} color={C.green} o={ease(f, l(2, 0.0), 10)} />
        {tri > 0 && (
          <g opacity={tri}>
            <Seg a={a} b={c} color={C.primary} w={5} />
            <Seg a={b} b={c} color={C.primary} w={5} />
            <RightMark v={c} a={a} b={b} size={32} />
            <circle cx={c[0]} cy={c[1]} r={20} fill="none" stroke={C.amber} strokeWidth={6} />
          </g>
        )}
      </Stage>
      {/* diameters counter (L1-L2) then third-corner counter (L3) */}
      <div style={{ position: 'absolute', left: PX + 20, top: 130, whiteSpace: 'nowrap', opacity: ease(f, l(0, 0.15), 8) * (1 - fadeD) }}>
        <span style={{ fontSize: 150, fontWeight: 900, color: C.violet }}>{nDiam}</span>
        <span style={{ fontSize: 50, fontWeight: 800, color: C.muted, marginLeft: 24 }}>diameters</span>
      </div>
      <Eq y={330} tex={T`36 \div 2 = 18`} size={72} start={l(1, 0.45)} opacity={1 - fadeD} x={PX + 20} />
      <div style={{ position: 'absolute', left: PX + 20, top: 130, whiteSpace: 'nowrap', opacity: ease(f, l(2, 0.05), 8) * hide3 }}>
        <span style={{ fontSize: 150, fontWeight: 900, color: C.green }}>{counter}</span>
        <span style={{ fontSize: 50, fontWeight: 800, color: C.muted, marginLeft: 24 }}>third corners</span>
      </div>
      <Eq y={330} tex={T`34 = 36 - 2`} size={72} start={l(2, 0.9)} opacity={hide3} x={PX + 20} />
      <Card x={PX} y={140} w={880} o={cardIn} style={{ fontSize: 46, fontWeight: 800, border: `5px solid ${C.primary}`, lineHeight: 1.4 }}>
        1 right triangle<br />→ 1 long side<br />→ 1 diameter
      </Card>
      <Eq y={400} tex={T`18 \times 34 =`} size={84} start={l(4, 0.15)} x={PX + 20} />
      <div style={{ position: 'absolute', left: PX + 20 + 480, top: 396, fontSize: 84, fontWeight: 900, color: C.green, opacity: reveal, whiteSpace: 'nowrap' }}>612</div>
      <ChoiceRow x={PX + 20} y={560} w={840} start={l(4, 0.2)} hl={f >= chime ? 1 : -1} size={46} />
      <Sequence from={chime} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const hl = ease(f, l(2, 0.55), 14);
  const q9 = ease(f, l(4, 0.1), 10);
  const copyT = [l(4, 0.4), l(4, 0.55), l(4, 0.7)];
  const total = f < copyT[0] ? 9 : f < copyT[1] ? 18 : f < copyT[2] ? 27 : 36;
  const colors = [C.green, C.violet, C.blue, C.amber];
  return (
    <>
      <Stage>
        <Circ />
        {ALL36.map((p, i) => <Dt key={i} p={p} />)}
        {QUARTER9.map((p, i) => (
          <Dt key={`q${i}`} p={p} r={12} color={colors[0]} o={q9} s={pop(f, l(4, 0.1) + i * 2)} />
        ))}
        {[1, 2, 3].map((k) =>
          QUARTER9.map((p, i) => {
            const t = ease(f, copyT[k - 1] - 16, 16);
            if (f < copyT[k - 1] - 16) return null;
            const prev = rot(p, k - 1);
            const ang = (Math.PI / 2) * t;
            const q: Pt = [prev[0] * Math.cos(ang) - prev[1] * Math.sin(ang), prev[0] * Math.sin(ang) + prev[1] * Math.cos(ang)];
            const [x, y] = M(q);
            return <circle key={`${k}-${i}`} cx={x} cy={y} r={12} fill={colors[k]} opacity={0.75} stroke="#fff" strokeWidth={2.5} />;
          }),
        )}
      </Stage>
      <Eq y={150} tex={T`4225 = 5^2 \times 13^2`} size={62} start={l(1, 0.4)} />
      <div style={{ position: 'absolute', left: PX, top: 270, whiteSpace: 'nowrap', ...fadeUp(f, l(2, 0.15)) }}>
        <Tex tex={T`5 = 4 \cdot 1 + 1,\; 13 = 4 \cdot 3 + 1`} size={52} />
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: hl }}>
          <Tex tex={T`\textcolor{transparent}{5 = 4 \cdot 1 }\colorbox{#c9f0df}{$\textcolor{#0a8f60}{+1}$}\textcolor{transparent}{,\; 13 = 4 \cdot 3 }\colorbox{#c9f0df}{$\textcolor{#0a8f60}{+1}$}`} size={52} />
        </div>
      </div>
      <Eq y={400} tex={T`(2+1)(2+1) = 3 \times 3 = 9`} size={56} start={l(3, 0.45)} />
      <Eq y={530} tex={T`4 \times 3 \times 3 = 36`} size={72} start={l(4, 0.6)} color={C.green} />
      <div style={{ position: 'absolute', left: PX, top: 680, whiteSpace: 'nowrap', fontSize: 50, fontWeight: 800, color: C.muted, opacity: q9 }}>
        grid points so far: <span style={{ color: C.ink, fontWeight: 900 }}>{total}</span>
      </div>
    </>
  );
};

const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = CC;
  const pS = M(P);
  const through = REPS.findIndex((p) => same(p, P));
  const others = REPS.filter((_, i) => i !== through);
  const stepA = l(2, 0.1);
  const stepB = l(2, 0.78);
  const k = Math.min(16, Math.max(0, Math.floor(interpolate(f, [stepA, stepB], [0, 17], clamp))));
  const stepping = f >= stepA && f < l(3, 0.0);
  const dia = others[k];
  const show18 = ease(f, l(1, 0.2), 14);
  const redIn = ease(f, l(1, 0.65), 12);
  const triO = ease(f, l(2, 0.0), 10) * (1 - ease(f, l(3, 0.0), 12));
  const e1 = M(dia);
  const e2 = M(neg(dia));
  const counter = stepping ? k + 1 : 17;
  const first = ease(f, l(0, 0.1), 12);
  return (
    <>
      <Stage>
        <Circ />
        {REPS.map((p, i) => (
          <Seg key={i} a={M(p)} b={M(neg(p))} color={i === through ? C.red : C.violet} w={i === through ? 8 : 4} p={i === through ? redIn : show18} o={i === through ? 1 : 0.4 * (1 - triO * 0.6)} />
        ))}
        {ALL36.map((p, i) => <Dt key={i} p={p} />)}
        {triO > 0 && stepping && (
          <g opacity={triO}>
            <Seg a={e1} b={pS} color={C.primary} w={6} />
            <Seg a={e2} b={pS} color={C.primary} w={6} />
            <Seg a={e1} b={e2} color={C.green} w={6} />
            <RightMark v={pS} a={e1} b={e2} size={34} />
          </g>
        )}
        <Dt p={P} r={16} color={C.violet} s={pop(f, 4)} />
        <circle cx={pS[0]} cy={pS[1]} r={30} fill="none" stroke={C.violet} strokeWidth={6} opacity={first} />
        <Lab p={outward(pS)} text="P" color={C.violet} o={first} />
        {redIn > 0 && (
          <g opacity={redIn}>
            <line x1={M(D)[0] - 30} y1={M(D)[1] - 30} x2={M(D)[0] + 30} y2={M(D)[1] + 30} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
            <line x1={M(D)[0] + 30} y1={M(D)[1] - 30} x2={M(D)[0] - 30} y2={M(D)[1] + 30} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
          </g>
        )}
      </Stage>
      <div style={{ position: 'absolute', left: PX + 20, top: 110, whiteSpace: 'nowrap', opacity: ease(f, l(2, 0.05), 8) * (1 - ease(f, l(3, 0.05), 10)) }}>
        <span style={{ fontSize: 150, fontWeight: 900, color: C.green }}>{counter}</span>
        <span style={{ fontSize: 50, fontWeight: 800, color: C.muted, marginLeft: 24 }}>diameters</span>
      </div>
      <Eq y={150} tex={T`18 - 1 = 17`} size={84} start={l(2, 0.8)} x={PX + 20} opacity={0} />
      <Eq y={290} tex={T`18 - 1 = 17`} size={72} start={l(2, 0.78)} x={PX + 20} />
      <Card x={PX} y={420} w={880} o={ease(f, l(3, 0.2), 12)} style={{ fontSize: 46, fontWeight: 800, border: `5px solid ${C.primary}` }}>
        1 triangle → 1 right angle → counted once
      </Card>
      <Eq y={640} tex={T`36 \times 17 = `} size={78} start={l(4, 0.1)} x={PX + 20} />
      <div style={{ position: 'absolute', left: PX + 20 + 440, top: 638, fontSize: 78, fontWeight: 900, color: C.green, opacity: ease(f, l(4, 0.55), 8) }}>612</div>
      <Pill x={PX} y={735} color={C.violet} style={{ ...fadeUp(f, l(5, 0.55)), fontSize: 38 }}>Huge circle? Use the prime shortcut.</Pill>
    </>
  );
};

const TrapCard: React.FC<{ o: number; letter: string; tex: string }> = ({ o, letter, tex }) =>
  o <= 0 ? null : (
    <>
      <Pill x={PX} y={120} color={C.red} style={{ opacity: o }}>Choice {letter}</Pill>
      <div style={{ position: 'absolute', left: PX, top: 205, whiteSpace: 'nowrap', opacity: o }}>
        <Tex tex={tex} size={78} color={C.red} />
      </div>
    </>
  );

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const win = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b - 10, 10));
  const oD = win(l(0, 0), l(2, 0));
  const oC = win(l(2, 0), l(4, 0));
  const oA = win(l(4, 0), l(6, 0));
  const oE = ease(f, l(6, 0), 10);
  const [a, b, c] = [M(A), M(B), M(CC)];
  // D: same triangle from A and from B
  const nrm = [0.246, 0.969]; // unit normal to A B (screen), pointing down
  const sh = (p: Pt, s: number): Pt => [p[0] + nrm[0] * s, p[1] + nrm[1] * s];
  const dTri = ease(f, l(0, 0.5), 14) * oD;
  const dA = ease(f, l(1, 0.15), 18);
  const dB = ease(f, l(1, 0.45), 18);
  // C: third corner slides to B
  const stops: Pt[] = [[-56, -33], [-60, -25], B];
  const sI = Math.min(2, Math.max(0, Math.floor(interpolate(f, [l(3, 0.1), l(3, 0.6)], [0, 3], clamp))));
  const cs = M(stops[sI]);
  const collapsed = sI === 2 && f > l(3, 0.45);
  // A: halves
  const hStart = l(4, 0.3);
  const nUp = Math.min(17, Math.max(0, Math.floor(interpolate(f, [hStart, l(4, 0.92)], [0, 17.99], clamp))));
  const lowerOn = ease(f, l(5, 0.1), 12);
  const nLow = Math.min(17, Math.max(0, Math.floor(interpolate(f, [l(5, 0.15), l(5, 0.7)], [0, 17.99], clamp))));
  const t0 = deg(A);
  return (
    <>
      <Stage>
        <Circ dim={oE > 0 ? 1 - 0.7 * oE : 1} />
        {oA > 0 && <path d={halfPath(t0)} fill={C.green} opacity={0.14 * ease(f, hStart - 10, 14) * oA} />}
        {oA > 0 && <path d={halfPath(t0 + 180)} fill={C.amber} opacity={0.16 * lowerOn * oA} />}
        {ALL36.map((p, i) => {
          const iu = UPPER.findIndex((q) => same(q, p));
          const il = LOWER.findIndex((q) => same(q, p));
          const lit = oA > 0 && ((iu >= 0 && iu < nUp) || (il >= 0 && il < nLow && lowerOn > 0));
          const col = iu >= 0 ? C.green : C.amber;
          return <Dt key={i} p={p} r={lit ? 10 : 8} color={lit ? col : C.ink} o={oE > 0 ? 1 - 0.7 * oE : 1} />;
        })}
        {/* D */}
        {oD > 0 && (
          <g opacity={oD}>
            <Seg a={a} b={b} color={C.ink} w={5} p={dTri} />
            <Poly pts={[a, b, c]} color={C.primary} width={7} progress={Math.max(0.001, dTri)} />
            <Arrow a={sh(a, 40)} b={sh(b, 40)} color={C.violet} o={dA} p={dA} />
            <Arrow a={sh(b, -40)} b={sh(a, -40)} color={C.amber} o={dB} p={dB} />
            <Lab p={[720, 515]} text="from A" color={C.violet} o={dA} />
            <Lab p={[420, 392]} text="from B" color={C.amber} o={dB} />
            <Dt p={A} r={12} /><Dt p={B} r={12} /><Dt p={CC} r={12} />
          </g>
        )}
        {/* C */}
        {oC > 0 && (
          <g opacity={oC}>
            <Seg a={a} b={b} color={collapsed ? C.red : C.green} w={9} />
            <Seg a={a} b={cs} color={collapsed ? C.red : C.primary} w={6} o={ease(f, l(3, 0.05), 8)} />
            <Seg a={b} b={cs} color={collapsed ? C.red : C.primary} w={6} o={ease(f, l(3, 0.05), 8)} />
            <Dt p={A} r={12} color={C.green} /><Dt p={B} r={12} color={C.green} />
            <circle cx={cs[0]} cy={cs[1]} r={20} fill="none" stroke={collapsed ? C.red : C.amber} strokeWidth={6} opacity={ease(f, l(3, 0.05), 8)} />
            {collapsed && <Lab p={outward(b, 50)} text="B" color={C.red} />}
          </g>
        )}
        {/* A */}
        {oA > 0 && (
          <g opacity={oA}>
            <Seg a={a} b={b} color={C.green} w={8} />
            <Dt p={A} r={12} color={C.green} /><Dt p={B} r={12} color={C.green} />
          </g>
        )}
      </Stage>
      <TrapCard o={oD} letter="D" tex={T`36 \times 34 = 1224`} />
      <TrapCard o={oC} letter="C" tex={T`18 \times 36 = 648`} />
      <TrapCard o={oA} letter="A" tex={T`18 \times 17 = 306`} />
      <TrapCard o={oE} letter="E" tex={T`50 \times 98 = 4900`} />
      {/* D extras */}
      <div style={{ position: 'absolute', left: PX, top: 340, whiteSpace: 'nowrap', opacity: ease(f, l(1, 0.6), 10) * oD }}>
        <span style={{ fontSize: 140, fontWeight: 900, color: C.red }}>× 2</span>
        <span style={{ fontSize: 46, fontWeight: 800, color: C.muted, marginLeft: 24 }}>each triangle twice</span>
      </div>
      {/* C extras */}
      <Text x={PX} y={340} w={860} size={52} weight={900} color={C.red} style={{ opacity: ease(f, l(3, 0.5), 10) * oC }}>a line, not a triangle</Text>
      {/* A extras */}
      <div style={{ position: 'absolute', left: PX, top: 340, whiteSpace: 'nowrap', opacity: ease(f, hStart, 8) * oA }}>
        <span style={{ fontSize: 140, fontWeight: 900, color: C.green }}>{nUp}</span>
        <span style={{ fontSize: 46, fontWeight: 800, color: C.muted, marginLeft: 24 }}>on this side</span>
      </div>
      <Eq y={540} tex={T`17 + 17 = 34`} size={80} start={l(5, 0.45)} opacity={oA} color={C.green} />
      {/* E extras */}
      <Text x={PX} y={330} w={860} size={48} weight={800} color={C.muted} style={{ opacity: ease(f, l(6, 0.35), 10) * oE }}>from 100 points</Text>
      <div style={{ position: 'absolute', left: PX, top: 430, whiteSpace: 'nowrap', opacity: ease(f, l(7, 0.1), 10) * oE }}>
        <Tex tex={T`\textcolor{#ef4343}{\cancel{4 \times 5 \times 5 = 100}}`} size={66} />
      </div>
      <Eq y={550} tex={T`4 \times 3 \times 3 = 36`} size={66} start={l(7, 0.45)} color={C.green} opacity={oE} />
      <Eq y={670} tex={T`\text{exponent } 2 \to 2 + 1 = 3`} size={50} start={l(7, 0.7)} opacity={oE} />
    </>
  );
};

const VariantFig: React.FC<{ extra?: React.ReactNode }> = ({ extra }) => (
  <Stage>
    <g>
      <Axes />
      <circle cx={560} cy={450} r={RV} fill={C.card} stroke={C.ink} strokeWidth={6} />
    </g>
    {extra}
  </Stage>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantFig />
      <Eq x={1060} y={190} tex="x^2 + y^2 = 625" size={80} start={at(scene, 0, 0.45)} opacity={fadeTo(f, at(scene, 1, 0.0), 0, 10)} />
      <Prompt x={1060} y={130} w={820} variant marks={[at(scene, 1, 0.4), at(scene, 1, 0.75)]} o={ease(f, at(scene, 1, 0.0), 12)} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const dropT = (i: number) => l(2, 0.3 + i * 0.16);
  const rotT = [l(3, 0.2), l(3, 0.35), l(3, 0.5)];
  const axisT = (j: number) => l(3, 0.62 + j * 0.05);
  const chime = l(4, 0.97);
  return (
    <>
      <VariantFig
        extra={
          <>
            {V4.map((p, i) => {
              const s = pop(f, dropT(i));
              const [x, y] = MV(p);
              return <circle key={i} cx={x} cy={y + (1 - Math.min(1, s)) * -34} r={s > 0 ? 11 * s : 0} fill={C.primary} stroke="#fff" strokeWidth={2.5} />;
            })}
            {[1, 2, 3].map((k) =>
              V4.map((p, i) => {
                if (f < rotT[k - 1] - 16) return null;
                const t = ease(f, rotT[k - 1] - 16, 16);
                const prev = rot(p, k - 1);
                const ang = (Math.PI / 2) * t;
                const q: Pt = [prev[0] * Math.cos(ang) - prev[1] * Math.sin(ang), prev[0] * Math.sin(ang) + prev[1] * Math.cos(ang)];
                const [x, y] = MV(q);
                return <circle key={`${k}-${i}`} cx={x} cy={y} r={11} fill={C.primary} opacity={0.55} stroke="#fff" strokeWidth={2.5} />;
              }),
            )}
            {VAXIS.map((p, j) => <Dt key={`a${j}`} p={p} m={MV} r={12} color={C.violet} s={pop(f, axisT(j))} />)}
          </>
        }
      />
      <Eq y={125} tex={T`625 = 25^2 = 5^4`} size={56} start={l(0, 0.3)} />
      <Eq y={215} tex={T`5 = 4 \cdot 1 + 1:\; 4 \times (4+1) = 20`} size={46} start={l(1, 0.5)} />
      <div style={{ position: 'absolute', left: PX, top: 305, display: 'flex', gap: 14, whiteSpace: 'nowrap' }}>
        {V4.map((p, i) => (
          <div key={i} style={{ ...fadeUp(f, dropT(i), 10), background: C.card, borderRadius: 16, padding: '4px 14px', fontSize: 44, fontWeight: 800, color: C.primary, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            ({p[0]}, {p[1]})
          </div>
        ))}
      </div>
      <Eq y={395} tex={T`4 \times 4 + 4 = 20`} size={54} start={l(3, 0.5)} />
      <Eq y={480} tex={T`20 \div 2 = 10`} size={54} start={l(3, 0.75)} />
      <Eq y={565} tex={T`20 - 2 = 18`} size={54} start={l(4, 0.0)} />
      <Eq y={650} tex={T`10 \times 18 = 180`} size={72} start={l(4, 0.6)} color={C.green} />
      <Sequence from={chime} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cardOut = fadeTo(f, l(2, 0.05));
  const [a, b, c] = [M(A), M(B), M(CC)];
  return (
    <>
      <Stage>
        <g opacity={cardOut}>
          <Circ />
          <Poly pts={[a, b, c]} color={C.primary} width={8} />
          <Seg a={a} b={b} color={C.green} w={10} />
          <RightMark v={c} a={a} b={b} />
          <Dt p={A} r={11} /><Dt p={B} r={11} /><Dt p={CC} r={11} />
        </g>
      </Stage>
      <div style={{ opacity: cardOut }}>
        <Card x={PX} y={150} w={880} o={ease(f, 4, 12)} style={{ fontSize: 50, fontWeight: 900, lineHeight: 1.3 }}>
          Right angle on a circle → its long side is a diameter
        </Card>
        <Card x={PX} y={390} w={880} o={ease(f, l(1, 0.05), 12)} style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.35, color: C.violet }}>
          Count diameters × third corners
          <div style={{ fontSize: 40, color: C.ink, marginTop: 14, opacity: ease(f, l(1, 0.45), 10) }}>Grid points: a list, or the prime shortcut</div>
        </Card>
      </div>
      <SignOff start={l(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-thales': Thales,
  'sol1-points': Points,
  'sol1-count': Count,
  'sol2-primes': Primes,
  'sol2-corner': Corner,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

void (null as unknown as Scene);

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the circle with all 36 grid dots and a right triangle on a diameter. No answer.
export const Thumb: React.FC = () => {
  const m = mk(330, 305, 4.5);
  const [a, b, c] = [m(A), m(B), m(CC)];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', "it's", <span key="n" style={{ color: C.red }}>1224?</span>]}>
      <svg viewBox="0 0 660 680" style={{ width: '100%', height: '100%' }}>
        <circle cx={330} cy={305} r={65 * 4.5} fill={C.card} stroke={C.ink} strokeWidth={8} />
        <Poly pts={[a, b, c]} color={C.primary} fill={C.primary} fillOpacity={0.18} width={10} />
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.green} strokeWidth={13} strokeLinecap="round" />
        <RightMark v={c} a={a} b={b} size={44} />
        {ALL36.map((p, i) => {
          const [x, y] = m(p);
          return <circle key={i} cx={x} cy={y} r={9.5} fill={C.ink} stroke="#fff" strokeWidth={3} />;
        })}
        <text x={330} y={660} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={46} textAnchor="middle">x² + y² = 4225</text>
      </svg>
    </ThumbFrame>
  );
};
