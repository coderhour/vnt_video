import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, fadeTo } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-four-circles-three-lines';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry: maths plane, y up; screen = (ox + u x, oy - u y) ----------
type V = { ox: number; oy: number; u: number };
const mk = (v: V) => (x: number, y: number): Pt => [v.ox + v.u * x, v.oy - v.u * y];
const FULL: V = { ox: 320, oy: 590, u: 40 };
const CLIP = { x: 160, y: 114, w: 660, h: 736 };
const PANEL = 900;

const GREEN = C.primary; // inside circle
const PURPLE = C.violet; // across the slanted side
const ORANGE = '#f59e0b'; // left
const BLUE = '#3b82f6'; // below
const MAG = '#d946ef'; // tangent pieces from B
const CYAN = '#0891b2'; // tangent pieces from A
const LINE = '#4b5563';
const HALO = 'rgba(60,131,246,0.38)';

type Circle = { c: [number, number]; r: number; color: string };
const INC: Circle = { c: [1, 1], r: 1, color: GREEN };
const BIG: Circle = { c: [6, 6], r: 6, color: PURPLE };
const LEFT: Circle = { c: [-2, 2], r: 2, color: ORANGE };
const LOW: Circle = { c: [3, -3], r: 3, color: BLUE };
const T_AB = { inc: [1.6, 1.8], big: [2.4, 1.2], left: [-0.8, 3.6], low: [4.8, -0.6] } as const;

const win = (f: number, a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));

// ---------- drawing helpers ----------

/** The figure: card, shading (under), triangle, the three lines, right-angle mark, then children. */
const Fig: React.FC<{
  v: V; id: string; ab?: [number, number, number]; tri?: number; hl?: [number, number, number]; lab?: number; showAB?: boolean; aOff?: [number, number]; bOff?: [number, number];
  under?: React.ReactNode; children?: React.ReactNode;
}> = ({ v, id, ab = [3, 4, 12], tri = 1, hl = [0, 0, 0], lab = 0, showAB = true, aOff = [-38, -8], bOff = [6, 48], under, children }) => {
  const P = mk(v);
  const B: Pt = [ab[2] / ab[0], 0];
  const A: Pt = [0, ab[2] / ab[1]];
  const yAt = (x: number) => (ab[2] - ab[0] * x) / ab[1];
  const l1 = P(-300, yAt(-300));
  const l2 = P(300, yAt(300));
  const O = P(0, 0);
  const ln = (a: Pt, b: Pt, w: number, color: string, o = 1) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
  const axes: [Pt, Pt][] = [[P(-300, 0), P(300, 0)], [P(0, -300), P(0, 300)]];
  const rs = Math.max(14, Math.min(22, v.u * 0.4));
  return (
    <Stage>
      <defs>
        <clipPath id={`clip-${id}`}><rect x={CLIP.x} y={CLIP.y} width={CLIP.w} height={CLIP.h} rx={26} /></clipPath>
      </defs>
      <rect x={CLIP.x} y={CLIP.y} width={CLIP.w} height={CLIP.h} rx={26} fill="#fff" stroke={C.line} strokeWidth={3} />
      <g clipPath={`url(#clip-${id})`}>
        {under}
        {tri > 0 && <path d={`M ${O.join(' ')} L ${P(B[0], 0).join(' ')} L ${P(A[0], A[1]).join(' ')} Z`} fill={C.primary} opacity={0.15 * tri} />}
        {hl[0] > 0 && ln(axes[0][0], axes[0][1], 26, HALO, hl[0])}
        {hl[1] > 0 && ln(axes[1][0], axes[1][1], 26, HALO, hl[1])}
        {showAB && hl[2] > 0 && ln(l1, l2, 26, HALO, hl[2])}
        {ln(axes[0][0], axes[0][1], 6, LINE)}
        {ln(axes[1][0], axes[1][1], 6, LINE)}
        {showAB && ln(l1, l2, 6, LINE)}
        <path d={`M ${O[0] + rs} ${O[1]} L ${O[0] + rs} ${O[1] - rs} L ${O[0]} ${O[1] - rs}`} fill="none" stroke={LINE} strokeWidth={4} />
        {children}
        {lab > 0 && (
          <>
            <Lab p={[O[0] - 36, O[1] + 38]} t="O" o={lab} />
            <Lab p={P(0, A[1])} dx={aOff[0]} dy={aOff[1]} t="A" o={lab} />
            <Lab p={P(B[0], 0)} dx={bOff[0]} dy={bOff[1]} t="B" o={lab} />
          </>
        )}
      </g>
    </Stage>
  );
};

const Lab: React.FC<{ p: Pt; t: string; color?: string; size?: number; o?: number; dx?: number; dy?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, t, color = C.ink, size = 52, o = 1, dx = 0, dy = 0, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0] + dx} y={p[1] + dy} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke="#fff" strokeWidth={9} strokeLinejoin="round">
      {t}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; o?: number; r?: number }> = ({ p, color = C.ink, o = 1, r = 9 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />);

const Circ: React.FC<{ v: V; k: Circle; prog?: number; o?: number; fill?: number; w?: number; dashed?: boolean; color?: string }> = ({ v, k, prog = 1, o = 1, fill = 0.13, w = 7, dashed = false, color }) => {
  if (prog <= 0 || o <= 0) return null;
  const [cx, cy] = mk(v)(k.c[0], k.c[1]);
  const col = color ?? k.color;
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={k.r * v.u} fill={col} opacity={fill * Math.min(1, prog * 1.5)} />
      <circle cx={cx} cy={cy} r={k.r * v.u} fill="none" stroke={col} strokeWidth={w} pathLength={1} strokeDasharray={dashed ? '0.03 0.02' : prog < 1 ? `${prog} 1` : undefined} transform={`rotate(-90 ${cx} ${cy})`} strokeLinecap="round" />
    </g>
  );
};

/** A thick segment with optional equal-length tick marks at its middle. */
const Seg: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number; prog?: number; ticks?: number }> = ({ a, b, color, o = 1, w = 12, prog = 1, ticks = 0 }) => {
  if (o <= 0 || prog <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * prog, a[1] + (b[1] - a[1]) * prog];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [tx, ty] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const [nx, ny] = [-ty, tx];
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    <g opacity={o} stroke={color} strokeLinecap="round">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} strokeWidth={w} />
      {prog >= 1 &&
        Array.from({ length: ticks }, (_, i) => {
          const off = (i - (ticks - 1) / 2) * 16;
          const [cx, cy] = [m[0] + tx * off, m[1] + ty * off];
          return <line key={i} x1={cx - nx * 20} y1={cy - ny * 20} x2={cx + nx * 20} y2={cy + ny * 20} strokeWidth={6} />;
        })}
    </g>
  );
};

/** Polygon in maths coordinates (used for the seven pieces). */
const Reg: React.FC<{ v: V; pts: [number, number][]; color: string; o: number }> = ({ v, pts, color, o }) => {
  const P = mk(v);
  return o <= 0 ? null : <path d={`M ${pts.map(([x, y]) => P(x, y).join(' ')).join(' L ')} Z`} fill={color} opacity={o} />;
};

const Glow: React.FC<{ p: Pt; o: number }> = ({ p, o }) => (
  <g opacity={o}>
    <defs>
      <radialGradient id="glowq">
        <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.85} />
        <stop offset="100%" stopColor="#fbbf24" stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={p[0]} cy={p[1]} r={64} fill="url(#glowq)" />
    <Lab p={p} t="?" size={72} color="#b45309" />
  </g>
);

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; o?: number }> = ({ y, tex, start, x = PANEL, size = 56, color = C.ink, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; size?: number; children: React.ReactNode; o?: number }> = ({ x, y, w, start, color = C.violet, size = 52, children, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; on?: number; children: React.ReactNode }> = ({ x, y, start, on = 0, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: on > 0.5 ? '#e0ecff' : C.card, border: `4px solid ${on > 0.5 ? C.blue : C.line}`, borderRadius: 22, padding: '4px 30px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...s }}>
      {children}
    </div>
  );
};

const RED = C.red;

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = Math.sin(f / 7);
  const P = mk(FULL);
  const [cx, cy] = P(1, 1);
  return (
    <>
      <Fig v={FULL} id="intro">
        <circle cx={cx} cy={cy} r={FULL.u * (1 + 0.1 * Math.max(0, pulse))} fill={GREEN} opacity={0.14} />
        <circle cx={cx} cy={cy} r={FULL.u} fill="none" stroke={GREEN} strokeWidth={7 + 3 * Math.max(0, pulse)} />
      </Fig>
      <Text x={PANEL} y={190} w={940} size={88} weight={900} style={fadeUp(f, 4)}>
        How many circles touch <span style={{ color: C.violet }}>all 3 lines</span>?
      </Text>
      <Pill x={PANEL} y={640} color={C.violet} style={{ fontSize: 72, padding: '14px 50px', ...fadeUp(f, at(scene, 1, 0.05)) }}>
        Guess now!
      </Pill>
    </>
  );
};

const CHOICES = ['1', '6', '11', '12', '15'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const t1 = (a: number) => at(scene, 1, a);
  const hx = win(f, t1(0.5), t1(0.7)); // y = 0: horizontal axis
  const hy = win(f, t1(0.27), t1(0.47)); // x = 0: vertical axis
  const hab = win(f, t1(0.72), t1(0.97));
  const mark = ease(f, t1(0.8), 12);
  return (
    <>
      <Fig v={FULL} id="question" hl={[hx, hy, hab]}>
        <Circ v={FULL} k={INC} />
        <Lab p={P(4, 0)} dy={48} t="4" o={mark} />
        <Lab p={P(0, 3)} dx={-34} t="3" o={mark} />
        <Dot p={P(4, 0)} o={mark} />
        <Dot p={P(0, 3)} o={mark} />
      </Fig>
      <Chip x={PANEL} y={130} start={at(scene, 0, 0.1)} on={hy}><Tex tex="x=0" size={54} /></Chip>
      <Chip x={PANEL + 250} y={130} start={at(scene, 0, 0.2)} on={hx}><Tex tex="y=0" size={54} /></Chip>
      <Chip x={PANEL + 500} y={130} start={at(scene, 0, 0.3)} on={hab}><Tex tex="3x+4y=12" size={54} /></Chip>
      <Card x={PANEL} y={290} w={940} start={at(scene, 0, 0.4)} color={C.violet} size={50}>
        <Mark on={at(scene, 2, 0.4)}>Every circle tangent to all three lines is drawn.</Mark>{' '}
        <Mark on={at(scene, 3, 0.3)}>What is the sum of the radii?</Mark>
      </Card>
      <Choices x={PANEL} y={640} items={CHOICES.map((c) => <Tex key={c} tex={c} size={54} />)} start={(i) => at(scene, 0, 0.5 + i * 0.1)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const l1 = (a: number) => at(scene, 1, a);
  const tOn = (k: number) => ease(f, l1(0.1 + k * 0.28), 10);
  const pulseAB = (a: number) => win(f, a, a + 40);
  return (
    <>
      <Fig v={FULL} id="asked" lab={ease(f, 0, 10)} hl={[0, 0, 0]}>
        <Circ v={FULL} k={INC} o={0.9} />
        <Dot p={P(4, 0)} o={ease(f, at(scene, 0, 0.35), 10)} color={MAG} r={13} />
        <Dot p={P(0, 3)} o={ease(f, at(scene, 0, 0.7), 10)} color={CYAN} r={13} />
        <Lab p={P(0, 1.5)} dx={-30} t="3" color={CYAN} o={tOn(0)} />
        <Lab p={P(2, 0)} dy={50} t="4" color={MAG} o={tOn(1)} />
        <Lab p={P(2, 1.5)} dx={38} dy={-30} t="5" color={C.ink} o={tOn(2)} size={60} />
      </Fig>
      <Eq y={190} tex={'B=(4,\\ 0)'} start={at(scene, 0, 0.3)} color={MAG} size={64} />
      <Eq y={310} tex={'A=(0,\\ 3)'} start={at(scene, 0, 0.65)} color={CYAN} size={64} />
      <Card x={PANEL} y={470} w={760} start={l1(0.05)} color={C.primary} size={54}>
        Right triangle: sides <span style={{ color: CYAN }}>3</span>, <span style={{ color: MAG }}>4</span>, 5
      </Card>
      <div style={{ display: 'none' }}>{pulseAB(0)}</div>
    </>
  );
};

const makePause = (prompt: string, variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  return (
    <>
      {variant ? <VariantFig id="try2" lab={1} /> : (
        <Fig v={FULL} id="try1" lab={1}>
          <Circ v={FULL} k={INC} o={0.9} />
          <Lab p={P(2, 0)} dy={50} t="4" color={MAG} />
          <Lab p={P(0, 1.5)} dx={-30} t="3" color={CYAN} />
          <Lab p={P(2, 1.5)} dx={38} dy={-30} t="5" size={60} />
        </Fig>
      )}
      <Text x={1390} y={680} w={900} size={52} weight={800} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={5} x={1390} y={420} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------

const Where: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const l1 = (a: number) => at(scene, 1, a);
  const l2 = (a: number) => at(scene, 2, a);
  const l3 = (a: number) => at(scene, 3, a);
  const BIGV = 100;
  const tri = ease(f, l1(0.12), 12);
  const cA = ease(f, l1(0.38), 10), cB = ease(f, l1(0.48), 10), cC = ease(f, l1(0.58), 10);
  const sA = ease(f, l1(0.72), 10), sB = ease(f, l1(0.82), 10), sC = ease(f, l1(0.92), 10);
  const GREY = 'rgba(138,145,160,0.5)';
  const PURP = 'rgba(123,97,255,0.2)';
  const fadeCorner = fadeTo(f, l3(0), 0.45);
  const xo = ease(f, l2(0.2), 12);
  return (
    <>
      <Fig
        v={FULL}
        id="where"
        lab={1}
        tri={0.0}
        under={
          <>
            <Reg v={FULL} pts={[[0, 0], [4, 0], [0, 3]]} color={C.primary} o={0.3 * tri} />
            <Reg v={FULL} pts={[[0, 0], [-BIGV, 0], [-BIGV, -BIGV], [0, -BIGV]]} color={GREY} o={cA * fadeCorner} />
            <Reg v={FULL} pts={[[0, 3], [0, BIGV], [-BIGV, BIGV], [-BIGV, 78]]} color={GREY} o={cB * fadeCorner} />
            <Reg v={FULL} pts={[[4, 0], [BIGV, 0], [BIGV, -72]]} color={GREY} o={cC * fadeCorner} />
            <Reg v={FULL} pts={[[0, 3], [4, 0], [BIGV, 0], [BIGV, BIGV], [0, BIGV]]} color={PURP} o={sA} />
            <Reg v={FULL} pts={[[0, 0], [0, 3], [-BIGV, 78], [-BIGV, 0]]} color={PURP} o={sB} />
            <Reg v={FULL} pts={[[0, 0], [4, 0], [BIGV, -72], [BIGV, -BIGV], [0, -BIGV]]} color={PURP} o={sC} />
          </>
        }
      >
        {/* L2: a small circle in the corner at A touches only two lines */}
        <Circ v={FULL} k={{ c: [-1, 5], r: 1, color: '#6b7280' }} o={ease(f, l2(0.45), 12)} fill={0.12} />
        <XMark at={P(-2.2, -2.2)} size={46} opacity={xo} />
        <XMark at={P(-3, 8.5)} size={46} opacity={xo} />
        <XMark at={P(8.5, -2)} size={46} opacity={xo} />
        <Glow p={P(1, 1)} o={ease(f, l3(0.25), 12)} />
        <Glow p={P(6, 6)} o={ease(f, l3(0.4), 12)} />
        <Glow p={P(-2, 2)} o={ease(f, l3(0.55), 12)} />
        <Glow p={P(3, -3)} o={ease(f, l3(0.7), 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={70} weight={900} style={fadeUp(f, 4)}>
        Where can a circle sit?
      </Text>
      <div style={{ position: 'absolute', left: PANEL, top: 300, display: 'flex', flexDirection: 'column', gap: 26, fontSize: 52, fontWeight: 800 }}>
        <Swatch o={ease(f, l1(0.1), 10)} color="rgba(12,194,129,0.5)">the triangle</Swatch>
        <Swatch o={ease(f, l1(0.35), 10)} color="rgba(138,145,160,0.7)">3 corners</Swatch>
        <Swatch o={ease(f, l1(0.7), 10)} color="rgba(123,97,255,0.45)">3 across the sides</Swatch>
      </div>
      <Card x={PANEL} y={630} w={940} start={l2(0.05)} color={RED} size={46} o={1 - ease(f, l3(0), 10)}>
        A corner piece touches only 2 of the lines
      </Card>
      <Card x={PANEL} y={630} w={940} start={l3(0.05)} color={C.primary} size={50}>
        4 spots: 1 inside + 3 across the sides
      </Card>
    </>
  );
};

const Swatch: React.FC<{ color: string; o: number; children: React.ReactNode }> = ({ color, o, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 24, opacity: o }}>
    <div style={{ width: 60, height: 44, borderRadius: 12, background: color }} />
    {children}
  </div>
);

/** Tangent points from an outside point p to circle (c, r). */
const tangentPts = (p: Pt, c: Pt, r: number): [Pt, Pt] => {
  const d = Math.hypot(p[0] - c[0], p[1] - c[1]);
  const base = Math.atan2(p[1] - c[1], p[0] - c[0]);
  const a = Math.acos(r / d);
  return [
    [c[0] + r * Math.cos(base + a), c[1] + r * Math.sin(base + a)],
    [c[0] + r * Math.cos(base - a), c[1] + r * Math.sin(base - a)],
  ];
};

const Tools: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V1: V = { ox: 400, oy: 690, u: 90 };
  const P = mk(V1);
  const K: Circle = { c: [2, 2], r: 2, color: GREEN };
  const l0 = (a: number) => at(scene, 0, a);
  const l1 = (a: number) => at(scene, 1, a);
  const O = P(0, 0), X = P(2, 0), Y = P(0, 2), Cc = P(2, 2);
  const cc: Pt = [1260, 640], rr = 110, pp: Pt = [1730, 470];
  const [t1, t2] = tangentPts(pp, cc, rr);
  const o2 = ease(f, l1(0.1), 12);
  return (
    <>
      <Fig v={V1} id="tools" showAB={false} tri={0}>
        <Circ v={V1} k={K} prog={ease(f, 6, 24)} />
        <rect x={O[0]} y={Cc[1]} width={Cc[0] - O[0]} height={O[1] - Cc[1]} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" opacity={ease(f, l0(0.2), 12)} />
        <Seg a={O} b={X} color={GREEN} o={ease(f, l0(0.3), 10)} />
        <Seg a={O} b={Y} color={GREEN} o={ease(f, l0(0.45), 10)} />
        <Dot p={X} color={GREEN} o={ease(f, l0(0.3), 10)} />
        <Dot p={Y} color={GREEN} o={ease(f, l0(0.45), 10)} />
        <Lab p={[(O[0] + X[0]) / 2 + 50, O[1]]} dy={56} t="r from O" o={ease(f, l0(0.35), 10)} color={GREEN} />
        <Lab p={[O[0], (O[1] + Y[1]) / 2]} dx={-12} t="r from O" anchor="end" o={ease(f, l0(0.5), 10)} color={GREEN} />
        <Lab p={Cc} t="(r, r)" o={ease(f, l0(0.7), 10)} />
      </Fig>
      <Text x={PANEL} y={130} w={940} size={56} weight={900} style={fadeUp(f, 4)}>
        Tool 1: touch both axes
      </Text>
      <Eq y={215} tex={'\\text{touch points: } (r,\\ 0)\\text{ and }(0,\\ r)'} start={l0(0.45)} size={48} />
      <Text x={PANEL} y={330} w={940} size={56} weight={900} style={fadeUp(f, l1(0))}>
        Tool 2: two touching lines
      </Text>
      <Stage>
        <g opacity={o2}>
          <circle cx={cc[0]} cy={cc[1]} r={rr} fill={C.violet} opacity={0.14} />
          <circle cx={cc[0]} cy={cc[1]} r={rr} fill="none" stroke={C.violet} strokeWidth={7} />
          <Seg a={pp} b={t1} color={MAG} ticks={2} />
          <Seg a={pp} b={t2} color={MAG} ticks={2} />
          <Dot p={pp} color={C.ink} r={12} />
        </g>
        <Lab p={[1480, 790]} t="equal lengths" o={ease(f, l1(0.55), 12)} color={MAG} size={54} />
      </Stage>
    </>
  );
};

const Inside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 360, oy: 730, u: 100 };
  const P = mk(v);
  const B = P(4, 0), A = P(0, 3), T = P(1.6, 1.8), X = P(1, 0), Y = P(0, 1);
  const a1 = (a: number) => at(scene, 1, a);
  const s0 = ease(f, at(scene, 0, 0.4), 10);
  const s1 = ease(f, a1(0.2), 14), s2 = ease(f, a1(0.5), 14);
  return (
    <>
      <Fig v={v} id="inside" lab={1}>
        <Circ v={v} k={INC} prog={ease(f, 4, 30)} w={8} />
        <Dot p={X} color={GREEN} o={s0} />
        <Dot p={Y} color={GREEN} o={s0} />
        <Seg a={P(0, 0)} b={X} color={GREEN} o={s0} w={10} />
        <Seg a={P(0, 0)} b={Y} color={GREEN} o={s0} w={10} />
        <Lab p={[(P(0, 0)[0] + X[0]) / 2, P(0, 0)[1]]} dy={-30} t="r" color={GREEN} o={s0} />
        <Lab p={[P(0, 0)[0], (P(0, 0)[1] + Y[1]) / 2]} dx={-30} t="r" color={GREEN} o={s0} />
        <Seg a={B} b={X} color={MAG} o={s1} ticks={1} />
        <Seg a={B} b={T} color={MAG} o={s1} ticks={1} />
        <Seg a={A} b={Y} color={CYAN} o={s2} ticks={2} />
        <Seg a={A} b={T} color={CYAN} o={s2} ticks={2} />
        <Dot p={T} o={s1} />
        <Lab p={[(B[0] + X[0]) / 2, B[1]]} dy={56} t="4 − r" color={MAG} o={s1} />
        <Lab p={[A[0], (A[1] + Y[1]) / 2]} dx={-38} anchor="end" t="3 − r" color={CYAN} o={s2} />
        <Lab p={P(1, 1)} t="r = 1" color={GREEN} size={50} o={ease(f, at(scene, 2, 0.8), 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={50} weight={800} style={fadeUp(f, at(scene, 0, 0.4))}>
        Touching the legs: <span style={{ color: GREEN }}>r</span> from the corner
      </Text>
      <Eq y={270} tex={'\\text{from } B:\\ 4-r'} start={a1(0.2)} color={MAG} />
      <Eq y={370} tex={'\\text{from } A:\\ 3-r'} start={a1(0.5)} color={CYAN} />
      <Eq y={530} tex={'(4-r)+(3-r)=5'} start={at(scene, 2, 0.3)} size={64} />
      <Eq y={650} tex={'r=1'} start={at(scene, 2, 0.75)} size={72} color={C.green} />
    </>
  );
};

const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 215, oy: 745, u: 48 };
  const P = mk(v);
  const B = P(4, 0), A = P(0, 3), T = P(2.4, 1.2);
  const l0 = (a: number) => at(scene, 0, a);
  const l1 = (a: number) => at(scene, 1, a);
  const s0 = ease(f, l0(0.5), 10);
  const s1 = ease(f, l1(0.2), 14), s2 = ease(f, l1(0.5), 14);
  return (
    <>
      <Fig v={v} id="big" lab={1}>
        <Circ v={v} k={BIG} prog={ease(f, 4, 40)} w={8} />
        <Dot p={P(6, 0)} color={PURPLE} o={s0} />
        <Dot p={P(0, 6)} color={PURPLE} o={s0} />
        <Seg a={B} b={P(6, 0)} color={MAG} o={s1} ticks={1} />
        <Seg a={A} b={P(0, 6)} color={CYAN} o={s2} ticks={2} />
        <Seg a={B} b={T} color={MAG} o={s1} ticks={1} />
        <Seg a={A} b={T} color={CYAN} o={s2} ticks={2} />
        <Dot p={T} o={s2} />
        <Lab p={P(5, 0)} dy={-40} t="r − 4" color={MAG} o={s1} />
        <Lab p={P(0, 4.5)} dx={58} anchor="start" t="r − 3" color={CYAN} o={s2} />
        <Lab p={P(6, 6)} t="r = 6" color={PURPLE} size={64} o={ease(f, l1(0.97), 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={50} weight={800} style={fadeUp(f, l0(0.2))}>
        Across the slanted side
      </Text>
      <Eq y={270} tex={'\\text{from } B:\\ r-4'} start={l1(0.2)} color={MAG} />
      <Eq y={370} tex={'\\text{from } A:\\ r-3'} start={l1(0.5)} color={CYAN} />
      <Eq y={520} tex={'(r-4)+(r-3)=5'} start={at(scene, 2, 0.1)} size={64} />
      <Eq y={625} tex={'2r=12'} start={at(scene, 2, 0.5)} size={64} />
      <Eq y={730} tex={'r=6'} start={at(scene, 2, 0.8)} size={72} color={C.green} />
    </>
  );
};

const Left: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 465, oy: 520, u: 75 };
  const P = mk(v);
  const B = P(4, 0), A = P(0, 3), T = P(-0.8, 3.6);
  const s0 = ease(f, at(scene, 0, 0.5), 12);
  const s1 = ease(f, at(scene, 1, 0.35), 12);
  const s2 = ease(f, at(scene, 2, 0.3), 14);
  const s3 = ease(f, at(scene, 3, 0.1), 14);
  return (
    <>
      <Fig v={v} id="left" lab={1} aOff={[34, -30]}>
        <Circ v={v} k={LEFT} prog={ease(f, 4, 36)} w={8} />
        <Dot p={P(0, 2)} color={ORANGE} o={s1} />
        <Dot p={P(-2, 0)} color={ORANGE} o={s2} />
        <Seg a={B} b={P(-2, 0)} color={MAG} o={s2} ticks={1} />
        <Seg a={B} b={A} color={MAG} o={s3} ticks={0} />
        <Seg a={A} b={P(0, 2)} color={CYAN} o={s1} ticks={2} />
        <Seg a={A} b={T} color={CYAN} o={s3} ticks={2} />
        <Dot p={T} o={s3} />
        <Lab p={P(0, 2.5)} dx={-44} anchor="end" t="3 − r" color={CYAN} o={s1} />
        <Lab p={P(1, 0)} dy={56} t="4 + r" color={MAG} o={s2} />
        <Lab p={P(2, 1.5)} dx={44} dy={-30} t="5" color={MAG} o={s3} />
        <Lab p={P(-1, 3.75)} dx={34} dy={-40} anchor="start" t="3 − r" color={CYAN} o={s3} />
        <Lab p={P(-2, 1.1)} t="r = 2" color={ORANGE} size={56} o={ease(f, at(scene, 3, 0.9), 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={50} weight={800} style={fadeUp(f, at(scene, 0, 0.3))}>
        Across the side on the y-axis
      </Text>
      <Eq y={250} tex={'\\text{from } A:\\ 3-r'} start={at(scene, 1, 0.55)} color={CYAN} />
      <Eq y={350} tex={'\\text{from } B:\\ 4+r'} start={at(scene, 2, 0.55)} color={MAG} />
      <Eq y={490} tex={'4+r=5+(3-r)'} start={at(scene, 3, 0.35)} size={64} />
      <Eq y={595} tex={'4+r=8-r'} start={at(scene, 3, 0.62)} size={64} />
      <Eq y={700} tex={'r=2'} start={at(scene, 3, 0.85)} size={72} color={C.green} />
    </>
  );
};

const Low: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 300, oy: 375, u: 70 };
  const P = mk(v);
  const B = P(4, 0), A = P(0, 3), T = P(4.8, -0.6);
  const s0 = ease(f, at(scene, 0, 0.5), 12);
  const s1 = ease(f, at(scene, 1, 0.35), 12);
  const s2 = ease(f, at(scene, 2, 0.3), 14);
  const s3 = ease(f, at(scene, 3, 0.3), 14);
  return (
    <>
      <Fig v={v} id="low" lab={1} bOff={[44, -34]}>
        <Circ v={v} k={LOW} prog={ease(f, 4, 36)} w={8} />
        <Dot p={P(3, 0)} color={BLUE} o={s0} />
        <Dot p={P(0, -3)} color={BLUE} o={s0} />
        <Seg a={A} b={P(0, -3)} color={CYAN} o={s1} />
        <Seg a={A} b={B} color={CYAN} o={s2} />
        <Seg a={B} b={T} color={MAG} o={s2} ticks={1} />
        <Seg a={B} b={P(3, 0)} color={MAG} o={s2} ticks={1} />
        <Dot p={T} o={s2} />
        <Lab p={P(0, -1.5)} dx={-18} anchor="end" t="3 + r" color={CYAN} o={s1} />
        <Lab p={P(2, 1.5)} dx={44} dy={-30} t="5" color={CYAN} o={s2} />
        <Lab p={P(3.5, 0)} dy={68} t="4 − r" color={MAG} o={s2} />
        <Lab p={T} dx={34} dy={40} anchor="start" t="4 − r" color={MAG} o={s2} />
        <Lab p={P(3, -3)} t="r = 3" color={BLUE} size={56} o={ease(f, at(scene, 3, 0.9), 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={50} weight={800} style={fadeUp(f, at(scene, 0, 0.3))}>
        Across the side on the x-axis
      </Text>
      <Eq y={250} tex={'\\text{along the y-axis, from } A:\\ 3+r'} start={at(scene, 1, 0.55)} color={CYAN} size={50} />
      <Eq y={350} tex={'\\text{along the slant, from } A:\\ 5+(4-r)'} start={at(scene, 2, 0.6)} color={CYAN} size={50} />
      <Eq y={500} tex={'3+r=9-r'} start={at(scene, 3, 0.25)} size={64} />
      <Eq y={620} tex={'r=3'} start={at(scene, 3, 0.7)} size={72} color={C.green} />
    </>
  );
};

const ALL = [INC, BIG, LEFT, LOW];

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = scene.lines[0];
  const P = mk(FULL);
  const times = [0.3, 0.4, 0.5, 0.58];
  const labels = ['1', '6', '2', '3'];
  return (
    <>
      <Fig v={FULL} id="answer" lab={1}>
        {ALL.map((k, i) => (
          <Circ key={i} v={FULL} k={k} prog={ease(f, at(scene, 0, times[i] - 0.05), 20)} />
        ))}
        {ALL.map((k, i) => (
          <Lab key={i} p={P(k.c[0], k.c[1])} t={labels[i]} color={k.color} size={i === 0 ? 52 : 72} o={ease(f, at(scene, 0, times[i]), 8)} />
        ))}
      </Fig>
      <Eq y={300} tex={'1+6+2+3=12'} start={at(scene, 0, 0.66)} size={84} />
      <Answer x={1500} y={640} value="D" chime={CHIME} start={l.from + l.frames - 20} />
    </>
  );
};

// ---------- solution 2 ----------

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const l1 = (a: number) => at(scene, 1, a);
  const l2 = (a: number) => at(scene, 2, a);
  const l3 = (a: number) => at(scene, 3, a);
  const d1 = ease(f, l1(0.1), 12);
  const dots = ease(f, l1(0.45), 12) * (1 - ease(f, l2(0), 8));
  const foot: Pt = [1 + 0.6, 1 + 0.8];
  const perp = ease(f, l2(0.15), 14);
  return (
    <>
      <Fig v={FULL} id="setup" lab={1}>
        <line x1={P(-9, -9)[0]} y1={P(-9, -9)[1]} x2={P(14, 14)[0]} y2={P(14, 14)[1]} stroke={C.muted} strokeWidth={4} strokeDasharray="14 10" opacity={d1} />
        <line x1={P(-9, 9)[0]} y1={P(-9, 9)[1]} x2={P(9, -9)[0]} y2={P(9, -9)[1]} stroke={C.muted} strokeWidth={4} strokeDasharray="14 10" opacity={d1} />
        <Lab p={P(9, 9)} dx={40} dy={-18} t="y = x" color={C.muted} size={48} o={d1} />
        <Lab p={P(-8, 8)} dx={20} dy={30} t="y = −x" color={C.muted} size={48} o={d1} />
        {[[2.5, 2.5], [-2.5, 2.5], [2.5, -2.5], [-2.5, -2.5]].map(([x, y], i) => (
          <Dot key={i} p={P(x, y)} color={PURPLE} o={dots} r={13} />
        ))}
        <Circ v={FULL} k={INC} o={0.9 * ease(f, l2(0.05), 10)} />
        <Seg a={P(1, 1)} b={P(foot[0], foot[1])} color={MAG} prog={perp} w={8} />
        <Dot p={P(1, 1)} color={GREEN} o={perp} />
        <Lab p={P(1.6, 1.8)} dx={56} dy={-34} t="= r" color={MAG} size={52} o={ease(f, l2(0.5), 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={60} weight={900} style={fadeUp(f, 4)}>
        A faster way: algebra
      </Text>
      <Eq y={240} tex={'\\text{center }(\\pm r,\\ \\pm r)'} start={l1(0.45)} size={60} color={PURPLE} />
      <Eq y={320} tex={'\\text{distance to the line}=r'} start={l2(0.4)} size={56} color={MAG} />
      <Eq y={420} tex={'3x+4y-12'} start={l3(0.2)} size={60} />
      <Eq y={510} tex={'\\left|3x+4y-12\\right|'} start={l3(0.5)} size={60} />
      <Eq y={600} tex={'\\text{distance}=\\dfrac{\\left|3x+4y-12\\right|}{5}'} start={l3(0.78)} size={60} color={C.green} />
    </>
  );
};

const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const ghostK: Circle = { c: [-1.5, -1.5], r: 1.5, color: '#9ca3af' };
  const c = (i: number, a: number) => at(scene, i, a);
  const lit = (i: number, a: number, dur = 22) => ease(f, c(i, a), dur);
  const rowH = 78;
  const y0 = 120;
  const ghost = ease(f, c(3, 0.55), 14);
  return (
    <>
      <Fig v={FULL} id="cases" lab={1}>
        <Circ v={FULL} k={INC} prog={lit(0, 0.72)} w={8} />
        <Circ v={FULL} k={BIG} prog={lit(0, 0.6)} w={8} />
        <Circ v={FULL} k={LEFT} prog={lit(1, 0.7)} w={8} />
        <Circ v={FULL} k={LOW} prog={lit(2, 0.7)} w={8} />
        <Circ v={FULL} k={ghostK} dashed fill={0.05} o={ghost} />
        <XMark at={P(-1.5, -1.5)} size={44} opacity={ghost} />
      </Fig>
      <Eq y={y0} tex={'(r,\\ r):\\ \\left|7r-12\\right|=5r'} start={c(0, 0.2)} size={52} />
      <Eq y={y0 + rowH} tex={`r=\\textcolor{${PURPLE}}{6}\\ \\text{ or }\\ r=\\textcolor{${GREEN}}{1}`} start={c(0, 0.62)} size={52} x={PANEL + 60} />
      <Eq y={y0 + 2 * rowH + 8} tex={'(-r,\\ r):\\ \\left|r-12\\right|=5r'} start={c(1, 0.12)} size={52} />
      <Eq y={y0 + 3 * rowH + 8} tex={`12-r=5r\\ \\Rightarrow\\ r=\\textcolor{${ORANGE}}{2}`} start={c(1, 0.55)} size={52} x={PANEL + 60} />
      <Eq y={y0 + 4 * rowH + 16} tex={'(r,\\ -r):\\ r+12=5r'} start={c(2, 0.12)} size={52} />
      <Eq y={y0 + 5 * rowH + 16} tex={`r=\\textcolor{${BLUE}}{3}`} start={c(2, 0.55)} size={52} x={PANEL + 60} />
      <Eq y={y0 + 6 * rowH + 24} tex={'(-r,\\ -r):\\ 7r+12=5r'} start={c(3, 0.12)} size={52} />
      <Eq y={y0 + 7 * rowH + 24} tex={`\\textcolor{${RED}}{\\text{no } r>0}`} start={c(3, 0.55)} size={52} x={PANEL + 60} />
      <Eq y={y0 + 8 * rowH + 36} tex={'1+6+2+3=12'} start={c(4, 0.1)} size={64} color={C.green} />
    </>
  );
};

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const l1 = (a: number) => at(scene, 1, a);
  const pul = (a: number) => 1 + 0.25 * win(f, a, a + 30);
  const on = ease(f, l1(0.2), 10);
  return (
    <>
      <Fig v={FULL} id="bonus" lab={1}>
        {ALL.map((k, i) => <Circ key={i} v={FULL} k={k} />)}
        <g opacity={on} transform={`translate(${P(0, 1.5)[0] - 34} ${P(0, 1.5)[1]}) scale(${pul(l1(0.5))})`}><Lab p={[0, 0]} t="3" color={CYAN} size={60} /></g>
        <g opacity={on} transform={`translate(${P(2, 0)[0]} ${P(2, 0)[1] + 50}) scale(${pul(l1(0.6))})`}><Lab p={[0, 0]} t="4" color={MAG} size={60} /></g>
        <g opacity={on} transform={`translate(${P(2, 1.5)[0] + 38} ${P(2, 1.5)[1] - 30}) scale(${pul(l1(0.7))})`}><Lab p={[0, 0]} t="5" size={60} /></g>
      </Fig>
      <Text x={PANEL} y={150} w={940} size={56} weight={900} style={fadeUp(f, 4)}>
        Hard to draw? Trust the formula.
      </Text>
      <Eq y={330} tex={'1+2+3+6=12=3+4+5'} start={l1(0.15)} size={56} />
      <Text x={PANEL} y={440} w={940} size={52} weight={800} color={C.primary} style={fadeUp(f, l1(0.75))}>
        = the perimeter!
      </Text>
      <Card x={PANEL} y={560} w={940} start={at(scene, 2, 0.15)} color={C.violet} size={52}>
        Every right triangle: the 4 radii add up to the perimeter
      </Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const l = (i: number, a = 0) => at(scene, i, a);
  const op = (i: number) => {
    // [inside, big, left, low] opacity
    const st = [[1, 0.15, 0.15, 0.15], [0.15, 1, 1, 1], [1, 0.15, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]][Math.min(4, i)];
    return st;
  };
  const cur = (k: number) => {
    let o = op(0)[k];
    for (let i = 1; i <= 4; i++) o += (op(i)[k] - op(i - 1)[k]) * ease(f, l(i, 0), 14);
    return o;
  };
  const ghost = ease(f, l(4, 0.4), 14);
  const ys = [130, 260, 390, 520];
  return (
    <>
      <Fig v={FULL} id="traps" lab={1}>
        {ALL.map((k, i) => <Circ key={i} v={FULL} k={k} o={cur(i)} />)}
        <Circ v={FULL} k={{ c: [-1.5, -1.5], r: 1.5, color: '#9ca3af' }} dashed fill={0.05} o={ghost} />
        <XMark at={P(-1.5, -1.5)} size={44} opacity={ghost} />
      </Fig>
      <Card x={PANEL} y={ys[0]} w={940} start={l(0, 0.1)} color={RED} size={50}>
        <Tex tex={'\\text{A}:\\ 1\\ =\\ \\text{inside only}'} size={52} />
      </Card>
      <Card x={PANEL} y={ys[1]} w={940} start={l(1, 0.1)} color={RED}>
        <Tex tex={'\\text{C}:\\ 2+3+6=11'} size={52} />
      </Card>
      <Card x={PANEL} y={ys[2]} w={940} start={l(2, 0.1)} color={RED}>
        <Tex tex={'\\text{B}:\\ 1+2+3=6'} size={52} />
      </Card>
      <Card x={PANEL} y={ys[3]} w={940} start={l(3, 0.1)} color={RED}>
        <Tex tex={'\\text{E}:\\ 15>1+6+2+3'} size={52} />
      </Card>
      <Text x={PANEL} y={680} w={940} size={48} weight={800} color={RED} style={fadeUp(f, l(4, 0.3))}>
        Bottom-left corner: no circle reaches the slanted line
      </Text>
    </>
  );
};

// ---------- variant ----------

const VAR: [number, number, number] = [5, 12, 60];

const VariantFig: React.FC<{ id: string; lab?: number; small?: boolean; children?: React.ReactNode }> = ({ id, lab = 1, small = false, children }) => {
  const v: V = small ? { ox: 250, oy: 540, u: 14 } : { ox: 250, oy: 560, u: 30 };
  const P = mk(v);
  return (
    <Fig v={v} id={id} ab={VAR} lab={lab}>
      <Lab p={P(6, 0)} dy={small ? 34 : 50} t="12" color={MAG} size={small ? 40 : 52} o={small ? 0 : 1} />
      <Lab p={P(0, 2.5)} dx={small ? -30 : -34} t="5" color={CYAN} size={small ? 40 : 52} o={small ? 0 : 1} />
      {children}
    </Fig>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantFig id="variant" />
      <Chip x={PANEL} y={140} start={at(scene, 0, 0.3)}><Tex tex="x=0" size={54} /></Chip>
      <Chip x={PANEL + 250} y={140} start={at(scene, 0, 0.45)}><Tex tex="y=0" size={54} /></Chip>
      <Chip x={PANEL} y={260} start={at(scene, 0, 0.6)}><Tex tex="5x+12y=60" size={54} /></Chip>
      <Card x={PANEL} y={440} w={940} start={at(scene, 1, 0.1)} color={C.violet} size={56}>
        <Mark on={at(scene, 1, 0.3)}>Sum of the radii</Mark> of every circle touching all three?
      </Card>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 250, oy: 540, u: 14 };
  const P = mk(v);
  const l = (i: number, a = 0) => at(scene, i, a);
  const K: Circle[] = [
    { c: [2, 2], r: 2, color: GREEN },
    { c: [15, 15], r: 15, color: PURPLE },
    { c: [-3, 3], r: 3, color: ORANGE },
    { c: [10, -10], r: 10, color: BLUE },
  ];
  const lastLine = scene.lines[5];
  const mid = (i: number, a: number) => ease(f, l(i, a), 14);
  const sideO = ease(f, l(0, 0.1), 10);
  const ys = [60, 140, 220, 300];
  const tx = ['(12-r)+(5-r)=13', '(r-12)+(r-5)=13', '12+r=13+(5-r)', '5+r=13+(12-r)'];
  const res = ['r=2', 'r=15', 'r=3', 'r=10'];
  return (
    <>
      <Fig v={v} id="vans" ab={VAR} lab={1}>
        {K.map((k, i) => <Circ key={i} v={v} k={k} prog={mid(i + 1, 0.55)} w={5} />)}
        <Lab p={P(6, 0)} dy={36} t="12" color={MAG} size={42} o={sideO} />
        <Lab p={P(0, 2.5)} dx={-34} t="5" color={CYAN} size={42} o={sideO} />
        <Lab p={P(6, 2.5)} dx={30} dy={-34} t="13" size={46} o={sideO} />
      </Fig>
      <Eq y={105} tex={'\\text{sides } 5,\\ 12,\\ 13'} start={l(0, 0.2)} size={52} x={PANEL} />
      {tx.map((t, i) => (
        <Eq key={i} y={ys[i] + 130} tex={`${t}\\ \\Rightarrow\\ \\textcolor{${K[i].color}}{${res[i]}}`} start={l(i + 1, 0.35)} size={52} />
      ))}
      <Eq y={560} tex={'2+15+3+10=30'} start={l(5, 0.12)} size={68} />
      <Eq y={660} tex={'=5+12+13'} start={l(5, 0.55)} size={68} x={PANEL + 40} color={C.green} />
      <Answer x={1790} y={650} value="30" chime={CHIME} start={lastLine.from + lastLine.frames - 20} />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig v={FULL} id="recap" lab={1}>
        {ALL.map((k, i) => <Circ key={i} v={FULL} k={k} prog={ease(f, 4 + i * 10, 24)} />)}
      </Fig>
      <Card x={PANEL} y={190} w={940} start={at(scene, 0, 0.1)} color={C.primary} size={56}>
        3 lines → 4 touching circles: 1 inside + 1 across each side
      </Card>
      <Card x={PANEL} y={500} w={940} start={at(scene, 1, 0.1)} color={C.violet} size={56}>
        r from the corner + equal tangents
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Sum of the radii of every circle touching all 3 lines?', false),
  'sol1-where': Where,
  'sol1-tools': Tools,
  'sol1-inside': Inside,
  'sol1-big': Big,
  'sol1-left': Left,
  'sol1-low': Low,
  'sol1-answer': SolAnswer,
  'sol2-setup': Setup,
  'sol2-cases': Cases,
  'sol2-bonus': Bonus,
  traps: Traps,
  variant: Variant,
  try2: makePause('Sum of the radii of every circle touching all 3 lines?', true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the three lines, the solid inside circle, three faint "?" outlines. No radii, no answer.
export const Thumb: React.FC = () => {
  const v: V = { ox: 150, oy: 430, u: 34 };
  const P = mk(v);
  const ghosts: Circle[] = [BIG, LEFT, LOW];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="j">Just <span style={{ color: RED }}>1</span>?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <defs><clipPath id="tclip"><rect x={0} y={0} width={680} height={640} rx={20} /></clipPath></defs>
        <g clipPath="url(#tclip)">
          <path d={`M ${P(0, 0).join(' ')} L ${P(4, 0).join(' ')} L ${P(0, 3).join(' ')} Z`} fill={C.primary} opacity={0.2} />
          <line x1={P(-9, 0)[0]} y1={P(-9, 0)[1]} x2={P(20, 0)[0]} y2={P(20, 0)[1]} stroke={LINE} strokeWidth={8} />
          <line x1={P(0, -9)[0]} y1={P(0, -9)[1]} x2={P(0, 20)[0]} y2={P(0, 20)[1]} stroke={LINE} strokeWidth={8} />
          <line x1={P(-4, 6)[0]} y1={P(-4, 6)[1]} x2={P(13, -6.75)[0]} y2={P(13, -6.75)[1]} stroke={LINE} strokeWidth={8} />
          {ghosts.map((k, i) => {
            const [cx, cy] = P(k.c[0], k.c[1]);
            return (
              <g key={i}>
                <circle cx={cx} cy={cy} r={k.r * v.u} fill="none" stroke="#9ca3af" strokeWidth={7} strokeDasharray="16 12" opacity={0.85} />
                <text x={cx} y={cy} fontFamily={NUNITO} fontWeight={900} fontSize={k === BIG ? 150 : 80} fill="#9ca3af" textAnchor="middle" dominantBaseline="middle">?</text>
              </g>
            );
          })}
          <circle cx={P(1, 1)[0]} cy={P(1, 1)[1]} r={v.u} fill={GREEN} opacity={0.2} />
          <circle cx={P(1, 1)[0]} cy={P(1, 1)[1]} r={v.u} fill="none" stroke={GREEN} strokeWidth={9} />
        </g>
      </svg>
    </ThumbFrame>
  );
};
