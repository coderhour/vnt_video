import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-park-between-two-ponds';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

// ---------- geometry: maths plane, y up; screen = (ox + u x, oy - u y) ----------
type Clip = { x: number; y: number; w: number; h: number };
type V = { ox: number; oy: number; u: number; clip: Clip };
/** View showing x from x0 and y from y0 (bottom-left of the clip) at u px per unit. */
const mkV = (x0: number, y0: number, u: number, clip: Clip): V => ({ ox: clip.x - u * x0, oy: clip.y + clip.h + u * y0, u, clip });
const mk = (v: V) => (x: number, y: number): Pt => [v.ox + v.u * x, v.oy - v.u * y];

const WIDE = mkV(-2.2, -2.2, 26.5, { x: 50, y: 116, w: 724, h: 724 });
const CORNER = mkV(-2.2, -1.9, 47, { x: 50, y: 116, w: 860, h: 724 });
const PARK = mkV(-0.8, -0.9, 88, { x: 50, y: 118, w: 845, h: 720 });
const VARV = mkV(-1, -1, 17.5, { x: 50, y: 116, w: 724, h: 724 });
const VARA = mkV(-3.4, -2.6, 30, { x: 50, y: 116, w: 828, h: 724 });
const PW = 840; // panel x beside the WIDE view
const PANEL = 960; // beside CORNER / PARK / VARA

const GREEN = C.primary; // the park
const PURPLE = C.violet; // small circle
const BLUE = '#3b82f6'; // big circle
const ORANGE = '#f59e0b'; // walk 1: C-A-M
const TEAL = '#0d9488'; // walk 2: C-B-M
const RED = C.red;
const LINE = '#4b5563';
const HALO = 'rgba(60,131,246,0.38)';

type Circle = { c: [number, number]; r: number; color: string };
const SMALL: Circle = { c: [2, 2], r: 2, color: PURPLE };
const BIG: Circle = { c: [12, 12], r: 12, color: BLUE };
const PA: [number, number] = [8, 0];
const PB: [number, number] = [0, 6];
const PC: [number, number] = [0, 0];
const PK: [number, number] = [12, 0];
const PL: [number, number] = [0, 12];
const PM: [number, number] = [4.8, 2.4];
const PJ: [number, number] = [12, 12];

const win = (f: number, a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;

// ---------- drawing helpers ----------

const ln = (a: Pt, b: Pt, w: number, color: string, o = 1, dash?: string) => (
  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />
);

/** Right-angle mark at maths point p between the unit directions u1 and u2 (maths coordinates). */
const RA: React.FC<{ v: V; p: [number, number]; u1: [number, number]; u2: [number, number]; s?: number; color?: string; w?: number; o?: number }> = ({ v, p, u1, u2, s = 16, color = LINE, w = 4, o = 1 }) => {
  if (o <= 0) return null;
  const [x, y] = mk(v)(p[0], p[1]);
  const a: Pt = [x + s * u1[0], y - s * u1[1]];
  const b: Pt = [a[0] + s * u2[0], a[1] - s * u2[1]];
  const c: Pt = [x + s * u2[0], y - s * u2[1]];
  return <path d={`M ${a.join(' ')} L ${b.join(' ')} L ${c.join(' ')}`} fill="none" stroke={color} strokeWidth={w} opacity={o} strokeLinejoin="round" />;
};

type FigProps = {
  v: V; id: string; tri?: number; hl?: [number, number, number]; ext?: number; A?: [number, number]; B?: [number, number];
  under?: React.ReactNode; children?: React.ReactNode;
};
/** The figure card: park fill, the legs (solid), the hypotenuse, optional dashed stretches of the legs, right angle at C. */
const Fig: React.FC<FigProps> = ({ v, id, tri = 1, hl = [0, 0, 0], ext = 0, A = PA, B = PB, under, children }) => {
  const P = mk(v);
  const { clip } = v;
  const O = P(0, 0), pa = P(A[0], A[1]), pb = P(B[0], B[1]);
  const e1 = P(A[0] + 60 * ext, 0), e2 = P(0, B[1] + 60 * ext);
  const slope = (B[1] - 0) / (0 - A[0]); // hypotenuse y = B1 + slope * x
  const h1 = P(-6, B[1] + slope * -6), h2 = P(60, B[1] + slope * 60);
  const rs = Math.max(14, Math.min(22, v.u * 0.4));
  return (
    <Stage>
      <defs>
        <clipPath id={`clip-${id}`}><rect x={clip.x} y={clip.y} width={clip.w} height={clip.h} rx={26} /></clipPath>
      </defs>
      <rect x={clip.x} y={clip.y} width={clip.w} height={clip.h} rx={26} fill="#fff" stroke={C.line} strokeWidth={3} />
      <g clipPath={`url(#clip-${id})`}>
        {under}
        {tri > 0 && <path d={`M ${O.join(' ')} L ${pa.join(' ')} L ${pb.join(' ')} Z`} fill={GREEN} opacity={0.17 * tri} />}
        {hl[0] > 0 && ln(P(-6, 0), P(60, 0), 26, HALO, hl[0])}
        {hl[1] > 0 && ln(P(0, -6), P(0, 60), 26, HALO, hl[1])}
        {hl[2] > 0 && ln(h1, h2, 26, HALO, hl[2])}
        {ext > 0 && ln(pa, e1, 5, LINE, 0.75, '18 14')}
        {ext > 0 && ln(pb, e2, 5, LINE, 0.75, '18 14')}
        {ln(O, pa, 7, LINE)}
        {ln(O, pb, 7, LINE)}
        {ln(pa, pb, 7, LINE)}
        <path d={`M ${O[0] + rs} ${O[1]} L ${O[0] + rs} ${O[1] - rs} L ${O[0]} ${O[1] - rs}`} fill="none" stroke={LINE} strokeWidth={4} />
        {children}
      </g>
    </Stage>
  );
};

const Lab: React.FC<{ p: Pt; t: string; color?: string; size?: number; o?: number; dx?: number; dy?: number }> = ({ p, t, color = C.ink, size = 52, o = 1, dx = 0, dy = 0 }) =>
  o <= 0 ? null : (
    <text x={p[0] + dx} y={p[1] + dy} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke="#fff" strokeWidth={9} strokeLinejoin="round">
      {t}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; o?: number; r?: number }> = ({ p, color = C.ink, o = 1, r = 9 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />);

/** A point named by a letter: dot + label at a pixel offset. */
const Pointed: React.FC<{ v: V; at: [number, number]; t?: string; o: number; off?: [number, number]; color?: string; r?: number }> = ({ v, at: p, t, o, off = [0, 0], color = C.ink, r = 9 }) => {
  const q = mk(v)(p[0], p[1]);
  return (
    <>
      <Dot p={q} o={o} color={color} r={r} />
      {t && <Lab p={q} dx={off[0]} dy={off[1]} t={t} o={o} />}
    </>
  );
};

const Circ: React.FC<{ v: V; k: Circle; prog?: number; o?: number; fill?: number; w?: number; color?: string }> = ({ v, k, prog = 1, o = 1, fill = 0.12, w = 7, color }) => {
  if (prog <= 0 || o <= 0) return null;
  const [cx, cy] = mk(v)(k.c[0], k.c[1]);
  const col = color ?? k.color;
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={k.r * v.u} fill={col} opacity={fill * Math.min(1, prog * 1.5)} />
      <circle cx={cx} cy={cy} r={k.r * v.u} fill="none" stroke={col} strokeWidth={w} pathLength={1} strokeDasharray={prog < 1 ? `${prog} 1` : undefined} transform={`rotate(-90 ${cx} ${cy})`} strokeLinecap="round" />
    </g>
  );
};

/** A thick segment (screen points) with optional equal-length tick marks at its middle. */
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

/** Maths-coordinate segment. */
const MSeg: React.FC<{ v: V; a: [number, number]; b: [number, number]; color: string; o?: number; w?: number; prog?: number; ticks?: number }> = ({ v, a, b, ...rest }) => {
  const P = mk(v);
  return <Seg a={P(a[0], a[1])} b={P(b[0], b[1])} {...rest} />;
};

/** Filled polygon in maths coordinates. */
const Poly: React.FC<{ v: V; pts: [number, number][]; color: string; o: number; stroke?: string }> = ({ v, pts, color, o, stroke }) => {
  const P = mk(v);
  return o <= 0 ? null : <path d={`M ${pts.map(([x, y]) => P(x, y).join(' ')).join(' L ')} Z`} fill={color} opacity={o} stroke={stroke} strokeWidth={stroke ? 6 : 0} strokeLinejoin="round" />;
};

/** Bracket from a to b (maths) with end caps; the label sits at a pixel offset from its middle. */
const Brk: React.FC<{ v: V; a: [number, number]; b: [number, number]; lab: string; color?: string; o: number; lx: number; ly: number }> = ({ v, a, b, lab, color = C.ink, o, lx, ly }) => {
  if (o <= 0) return null;
  const P = mk(v);
  const [p, q] = [P(a[0], a[1]), P(b[0], b[1])];
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const [nx, ny] = [-(q[1] - p[1]) / len, (q[0] - p[0]) / len];
  const m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  return (
    <g opacity={o}>
      {ln(p, q, 6, color)}
      {ln([p[0] - nx * 14, p[1] - ny * 14], [p[0] + nx * 14, p[1] + ny * 14], 6, color)}
      {ln([q[0] - nx * 14, q[1] - ny * 14], [q[0] + nx * 14, q[1] + ny * 14], 6, color)}
      <Lab p={m} dx={lx} dy={ly} t={lab} color={color} />
    </g>
  );
};

const Qm: React.FC<{ p: Pt; o: number; size?: number }> = ({ p, o, size = 64 }) => <Lab p={p} t="?" size={size} color="#b45309" o={o} />;

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; o?: number }> = ({ y, tex, start, x = PANEL, size = 54, color = C.ink, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; size?: number; children: React.ReactNode; o?: number }> = ({ x, y, w, start, color = C.violet, size = 50, children, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Letter offsets (px) for each view. */
type Off = Partial<Record<'A' | 'B' | 'C' | 'K' | 'L' | 'M', [number, number]>>;
const OFF_WIDE: Off = { C: [-34, 36], A: [0, 40], B: [-40, 0], K: [0, 40], L: [-44, 0], M: [40, -36] };
const OFF_CORNER: Off = { C: [-30, 34], A: [32, -38], B: [40, -30], K: [30, -42], L: [44, 0], M: [42, -34] };
const OFF_PARK: Off = { C: [-36, 42], A: [0, 52], B: [-48, 0], M: [46, -40] };

const Letter: React.FC<{ v: V; p: [number, number]; t: keyof Off; off: Off; o?: number; dot?: boolean }> = ({ v, p, t, off, o = 1, dot = false }) => {
  const q = mk(v)(p[0], p[1]);
  return (
    <>
      {dot && <Dot p={q} o={o} />}
      <Lab p={q} dx={(off[t] ?? [0, 0])[0]} dy={(off[t] ?? [0, 0])[1]} t={t} o={o} />
    </>
  );
};
const Letters: React.FC<{ v: V; off: Off; o?: number }> = ({ v, off, o = 1 }) => (
  <>
    <Letter v={v} p={PC} t="C" off={off} o={o} />
    <Letter v={v} p={PA} t="A" off={off} o={o} />
    <Letter v={v} p={PB} t="B" off={off} o={o} />
  </>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(WIDE);
  const pulse = Math.max(0, Math.sin(f / 5));
  const sm = win(f, at(scene, 0, 0.05), at(scene, 0, 0.48));
  const bg = win(f, at(scene, 0, 0.55), at(scene, 0, 0.98));
  return (
    <>
      <Fig v={WIDE} id="intro">
        <Circ v={WIDE} k={BIG} fill={0.1 + 0.25 * bg * pulse} w={7 + 6 * bg * pulse} />
        <Circ v={WIDE} k={SMALL} fill={0.14 + 0.3 * sm * pulse} w={7 + 6 * sm * pulse} />
        <Qm p={P(5.1, 1.2)} o={ease(f, at(scene, 1, 0.1), 12)} size={64} />
      </Fig>
      <Text x={PW} y={230} w={940} size={88} weight={900} style={fadeUp(f, 4)}>
        A park between <span style={{ color: PURPLE }}>two ponds</span>
      </Text>
      <Pill x={PW} y={560} color={GREEN} style={{ fontSize: 68, padding: '14px 50px', ...fadeUp(f, at(scene, 1, 0.05)) }}>
        How big is the park?
      </Pill>
    </>
  );
};

const CHOICES = ['12', '20', '24', '48', '60'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(WIDE);
  const t = (i: number, a: number) => at(scene, i, a);
  const r2 = ease(f, t(0, 0.6), 12);
  const side = ease(f, t(1, 0.35), 14);
  const lc = win(f, t(2, 0.12), t(2, 0.3));
  const ll = win(f, t(2, 0.3), t(2, 0.48));
  const lab = win(f, t(1, 0.3), t(1, 0.95));
  const bigO = win(f, t(2, 0.5), t(2, 0.75));
  const r12 = ease(f, t(2, 0.8), 12);
  const I = P(2, 2), D = P(2, 0), J = P(12, 12), K = P(12, 0);
  return (
    <>
      <Fig v={WIDE} id="question" hl={[lc, ll, lab]}>
        <Poly v={WIDE} pts={[[8, 0], [40, 0], [40, 40], [0, 40], [0, 6]]} color={PURPLE} o={0.1 * side} />
        <Circ v={WIDE} k={BIG} o={0.85 + 0.15 * bigO} w={7 + 6 * bigO} />
        <Circ v={WIDE} k={SMALL} />
        <Seg a={I} b={D} color={PURPLE} w={9} prog={r2} />
        <Lab p={I} dx={34} dy={32} t="2" color={PURPLE} o={r2} />
        <Seg a={J} b={K} color={BLUE} w={9} prog={r12} />
        <Lab p={P(12, 6)} dx={40} t="12" color={BLUE} o={r12} />
        <Dot p={I} o={r2} color={PURPLE} />
        <Dot p={J} o={r12} color={BLUE} />
        <Letters v={WIDE} off={OFF_WIDE} />
      </Fig>
      <Card x={PW} y={90} w={950} start={at(scene, 0, 0.05)} color={GREEN} size={42}>
        <Mark on={t(0, 0.1)}>Right triangle ABC has its right angle at C, and its inscribed circle has radius 2.</Mark>{' '}
        <Mark on={t(1, 0.1)}>Another circle lies on the other side of line AB from C.</Mark>{' '}
        <Mark on={t(2, 0.1)}>It is tangent to line AB, line CA and line CB. Its radius is 12.</Mark>{' '}
        <Mark on={t(3, 0.2)}>What is the area of triangle ABC?</Mark>
      </Card>
      <Choices x={PW} y={640} items={CHOICES.map((c) => <Tex key={c} tex={c} size={50} />)} start={(i) => at(scene, 0, 0.3 + i * 0.1)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(WIDE);
  const d = (i: number) => ease(f, at(scene, 0, 0.2 + i * 0.25), 10);
  const k = (i: number) => ease(f, at(scene, 1, 0.1 + i * 0.1), 10);
  const stretch = ease(f, at(scene, 1, 0.55), 40);
  return (
    <>
      <Fig v={WIDE} id="asked" ext={stretch}>
        <Circ v={WIDE} k={BIG} />
        <Circ v={WIDE} k={SMALL} />
        <Letters v={WIDE} off={OFF_WIDE} />
        <Dot p={P(2, 0)} o={d(0)} color={PURPLE} r={13} />
        <Dot p={P(0, 2)} o={d(1)} color={PURPLE} r={13} />
        <Dot p={P(3.2, 3.6)} o={d(2)} color={PURPLE} r={13} />
        <Dot p={P(12, 0)} o={k(0)} color={BLUE} r={13} />
        <Dot p={P(0, 12)} o={k(1)} color={BLUE} r={13} />
        <Dot p={P(4.8, 2.4)} o={k(2)} color={BLUE} r={13} />
      </Fig>
      <Card x={PW} y={110} w={900} start={at(scene, 2, 0.05)} color={PURPLE} size={54}>
        small radius <b style={{ color: PURPLE }}>2</b>
      </Card>
      <Card x={PW} y={270} w={900} start={at(scene, 2, 0.3)} color={BLUE} size={54}>
        big radius <b style={{ color: BLUE }}>12</b>
      </Card>
      <Card x={PW} y={430} w={900} start={at(scene, 2, 0.5)} color={RED} size={54}>
        sides <b>? ? ?</b>
      </Card>
      <Pill x={PW} y={640} color={GREEN} style={{ fontSize: 56, padding: '12px 44px', ...fadeUp(f, at(scene, 2, 0.75)) }}>
        Goal: area of ABC
      </Pill>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <VarFig id="try2" />
      ) : (
        <Fig v={WIDE} id="try1">
          <Circ v={WIDE} k={BIG} />
          <Circ v={WIDE} k={SMALL} />
          <Letters v={WIDE} off={OFF_WIDE} />
        </Fig>
      )}
      <Text x={PW} y={622} w={940} size={42} weight={800} style={fadeUp(f, 4)}>
        {variant ? 'Right triangle, area 60. Big circle past the hypotenuse: radius 20. Hypotenuse = ?' : 'Right angle at C. Small circle inside: radius 2. Big circle past AB: radius 12. Area?'}
      </Text>
      {!variant && <Choices x={PW} y={748} items={CHOICES.map((c) => <Tex key={c} tex={c} size={50} />)} start={() => 10} />}
      <Countdown scene={scene} seconds={5} x={1340} y={352} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------

const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(CORNER);
  const t = (i: number, a: number) => at(scene, i, a);
  const kl = ease(f, t(0, 0.35), 10);
  const rad = ease(f, t(1, 0.1), 30);
  const lit = (i: number) => win(f, t(2, 0.18 + i * 0.22), t(2, 0.38 + i * 0.22));
  const rect = ease(f, t(2, 0.7), 12);
  const j12 = ease(f, t(3, 0.1), 10);
  const br1 = ease(f, t(3, 0.55), 12);
  const br2 = ease(f, t(3, 0.8), 12);
  const col = (x: number) => (x > 0.05 ? ORANGE : LINE);
  const flag = ease(f, t(3, 0.3), 12);
  return (
    <>
      <Fig v={CORNER} id="sq" ext={1}>
        <Poly v={CORNER} pts={[[0, 0], [12, 0], [12, 12], [0, 12]]} color="#fde68a" o={0.5 * rect} />
        <Circ v={CORNER} k={BIG} />
        <MSeg v={CORNER} a={PJ} b={PK} color={BLUE} w={9} prog={rad} />
        <MSeg v={CORNER} a={PJ} b={PL} color={BLUE} w={9} prog={rad} />
        <RA v={CORNER} p={PK} u1={[0, 1]} u2={[-1, 0]} s={20} color={col(lit(0))} w={4 + 4 * lit(0)} o={rad} />
        <RA v={CORNER} p={PL} u1={[1, 0]} u2={[0, -1]} s={20} color={col(lit(1))} w={4 + 4 * lit(1)} o={rad} />
        <RA v={CORNER} p={PC} u1={[1, 0]} u2={[0, 1]} s={20} color={col(lit(2))} w={4 + 5 * lit(2)} o={ease(f, 0, 5)} />
        <Dot p={P(12, 12)} o={rad} color={BLUE} />
        <Lab p={P(12, 6)} dx={40} t="12" color={BLUE} o={j12} />
        <Lab p={P(6, 12)} dy={40} t="12" color={BLUE} o={j12} />
        <Letters v={CORNER} off={OFF_CORNER} />
        <Pointed v={CORNER} at={PK} t="K" o={kl} off={OFF_CORNER.K} />
        <Pointed v={CORNER} at={PL} t="L" o={kl} off={OFF_CORNER.L} />
        <Brk v={CORNER} a={[0, -0.45]} b={[12, -0.45]} lab="12" o={br1} lx={0} ly={41} />
        <Brk v={CORNER} a={[-0.4, 0]} b={[-0.4, 12]} lab="12" o={br2} lx={-52} ly={0} />
      </Fig>
      <Text x={PANEL} y={150} w={900} size={64} weight={900} style={{ ...fadeUp(f, 4), opacity: 1 - ease(f, t(2, 0.5), 10) }}>
        The big circle touches the two stretched legs at <span style={{ color: BLUE }}>K</span> and <span style={{ color: BLUE }}>L</span>
      </Text>
      <Card x={PANEL} y={190} w={920} start={t(2, 0.55)} color={ORANGE} size={52}>
        3 right angles → rectangle
      </Card>
      <Card x={PANEL} y={400} w={920} start={t(3, 0.1)} color={GREEN} size={52} o={1}>
        Two meeting sides are radii → <b>square</b>
      </Card>
      <Eq y={640} tex={T`CK = 12,\quad CL = 12`} start={t(3, 0.55)} size={62} color={BLUE} o={flag} />
    </>
  );
};

/** Position along a polyline (screen points) at fraction p, and the partial path. */
const walk = (pts: Pt[], p: number) => {
  const lens = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  let d = Math.max(0, Math.min(1, p)) * lens.reduce((a, b) => a + b, 0);
  const out: Pt[] = [pts[0]];
  for (let i = 0; i < lens.length; i++) {
    if (d >= lens[i]) { out.push(pts[i + 1]); d -= lens[i]; continue; }
    const k = d / lens[i];
    out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]);
    break;
  }
  return out;
};
const Path: React.FC<{ pts: Pt[]; color: string; w?: number; o?: number }> = ({ pts, color, w = 14, o = 1 }) =>
  pts.length < 2 || o <= 0 ? null : <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

/** Reflect point p over the line through a and b, animated as a flip: s 0..1. */
const flip = (p: [number, number], a: [number, number], b: [number, number], s: number): [number, number] => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const k = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  const foot: [number, number] = [a[0] + k * dx, a[1] + k * dy];
  const c = Math.cos(Math.PI * s);
  return [foot[0] + (p[0] - foot[0]) * c, foot[1] + (p[1] - foot[1]) * c];
};

const Unroll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(CORNER);
  const t = (i: number, a: number) => at(scene, i, a);
  const mO = ease(f, t(0, 0.4), 10);
  const glowA = ease(f, t(1, 0.25), 12);
  const foldLine = ease(f, t(2, 0.12), 14);
  const flipS = ease(f, t(2, 0.5), Math.round(scene.lines[2].frames * 0.35));
  const flipO = foldLine * (1 - ease(f, t(3, 0.05), 10));
  const glowB = ease(f, t(3, 0.25), 12);
  const foldB = win(f, t(3, 0.4), t(4, 0.0));
  // walk 1: C -> A -> M, then AM swings onto AK
  const w1 = ease(f, t(4, 0.08), Math.round(scene.lines[4].frames * 0.45));
  const sw1 = ease(f, t(4, 0.58), Math.round(scene.lines[4].frames * 0.2));
  const br1 = ease(f, t(4, 0.82), 12);
  const w2 = ease(f, t(5, 0.08), Math.round(scene.lines[5].frames * 0.45));
  const sw2 = ease(f, t(5, 0.58), Math.round(scene.lines[5].frames * 0.2));
  const br2 = ease(f, t(5, 0.82), 12);
  const path1 = walk([P(0, 0), P(8, 0), P(4.8, 2.4)], w1);
  const path2 = walk([P(0, 0), P(0, 6), P(4.8, 2.4)], w2);
  const a1 = Math.atan2(2.4, -3.2) * (1 - sw1); // AM direction swings from 143 deg down to 0 (AK)
  const swing1 = P(8 + 4 * Math.cos(a1), 4 * Math.sin(a1));
  const a2 = Math.atan2(-3.6, 4.8) + (Math.PI / 2 - Math.atan2(-3.6, 4.8)) * sw2; // BM direction up onto BL
  const swing2 = P(6 * 0 + 6 * Math.cos(a2), 6 + 6 * Math.sin(a2));
  const K1 = flip(PK, PA, PJ, flipS);
  const per = ease(f, t(6, 0.1), 12);
  const per2 = ease(f, t(6, 0.7), 12);
  return (
    <>
      <Fig v={CORNER} id="unroll" ext={1}>
        <Circ v={CORNER} k={BIG} />
        <Letters v={CORNER} off={OFF_CORNER} />
        <Pointed v={CORNER} at={PK} t="K" o={1} off={OFF_CORNER.K} />
        <Pointed v={CORNER} at={PL} t="L" o={1} off={OFF_CORNER.L} />
        <Pointed v={CORNER} at={PM} t="M" o={mO} off={OFF_CORNER.M} />
        <Dot p={P(12, 12)} color={BLUE} />
        {/* L1 / L2: A's two tangent pieces and the fold */}
        <MSeg v={CORNER} a={PA} b={PK} color={ORANGE} o={glowA} ticks={1} />
        <MSeg v={CORNER} a={PA} b={PM} color={ORANGE} o={glowA} ticks={1} />
        {foldLine > 0 && ln(P(8, 0), P(12, 12), 5, '#9a6b00', foldLine, '16 12')}
        <Poly v={CORNER} pts={[PA, K1, PJ]} color={ORANGE} o={0.3 * flipO} stroke={ORANGE} />
        {/* L3: B's two tangent pieces */}
        <MSeg v={CORNER} a={PB} b={PL} color={TEAL} o={glowB} ticks={2} />
        <MSeg v={CORNER} a={PB} b={PM} color={TEAL} o={glowB} ticks={2} />
        {foldB > 0 && ln(P(0, 6), P(12, 12), 4, '#5eaaa3', 0.7 * foldB, '14 12')}
        {/* L4, L5: the walks */}
        <Path pts={path1} color={ORANGE} o={1} />
        <Path pts={path2} color={TEAL} o={1} />
        {w1 > 0 && w1 < 1 && <Dot p={path1[path1.length - 1]} color={ORANGE} r={16} />}
        {w2 > 0 && w2 < 1 && <Dot p={path2[path2.length - 1]} color={TEAL} r={16} />}
        {sw1 > 0 && sw1 < 1 && ln(P(8, 0), swing1, 12, '#b45309')}
        {sw2 > 0 && sw2 < 1 && ln(P(0, 6), swing2, 12, '#115e59')}
        <Brk v={CORNER} a={[0, -0.45]} b={[12, -0.45]} lab="12" color={ORANGE} o={br1} lx={0} ly={41} />
        <Brk v={CORNER} a={[-0.4, 0]} b={[-0.4, 12]} lab="12" color={TEAL} o={br2} lx={-52} ly={0} />
      </Fig>
      <Eq y={130} tex={T`CA + AM = CA + AK`} start={t(4, 0.7)} size={54} color="#b45309" />
      <Eq y={215} tex={T`= CK = 12`} start={t(4, 0.8)} size={54} color="#b45309" />
      <Eq y={340} tex={T`CB + BM = CB + BL`} start={t(5, 0.7)} size={54} color="#0f766e" />
      <Eq y={425} tex={T`= CL = 12`} start={t(5, 0.8)} size={54} color="#0f766e" />
      <Eq y={570} tex={T`\text{perimeter} = 12 + 12`} start={per > 0 ? t(6, 0.1) : 9999} size={64} />
      <Eq y={665} tex={T`= 24`} start={t(6, 0.72)} size={80} color={C.green} o={per2 > 0 ? 1 : 0} />
    </>
  );
};

const PIECES: { pts: [number, number][]; color: string }[] = [
  { pts: [[2, 2], [0, 0], [8, 0]], color: '#fbbf24' }, // base CA
  { pts: [[2, 2], [0, 0], [0, 6]], color: '#38bdf8' }, // base CB
  { pts: [[2, 2], [8, 0], [0, 6]], color: '#fb7185' }, // base AB
];

const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(PARK);
  const t = (i: number, a: number) => at(scene, i, a);
  const join = ease(f, t(0, 0.25), 30);
  const tint = (i: number) => ease(f, t(0, 0.55 + i * 0.12), 12);
  const rad = (i: number) => ease(f, t(1, 0.1 + i * 0.12), 20);
  const base = (i: number) => win(f, t(1, 0.45 + i * 0.12), t(2, 0.0) + 1000);
  const row = (i: number) => ease(f, t(2, 0.05 + i * 0.3), 10);
  const I = P(2, 2);
  const feet: [number, number][] = [[2, 0], [0, 2], [3.2, 3.6]];
  const dirs: [[number, number], [number, number]][] = [
    [[0, 1], [1, 0]], // at D: up to I, along CA
    [[1, 0], [0, 1]], // at E: right to I, along CB
    [[-0.6, -0.8], [-0.8, 0.6]], // at F: toward I, along AB
  ];
  const q = ease(f, t(5, 0.2), 12);
  const colors = ['#b45309', '#0369a1', '#be123c'];
  return (
    <>
      <Fig v={PARK} id="area" tri={0.3}>
        {PIECES.map((p, i) => <Poly key={i} v={PARK} pts={p.pts} color={p.color} o={0.4 * tint(i)} />)}
        <Circ v={PARK} k={SMALL} fill={0.08} />
        {[PA, PB, PC].map((p, i) => {
          const e = P(p[0], p[1]);
          return <g key={i}>{ln(I, [I[0] + (e[0] - I[0]) * join, I[1] + (e[1] - I[1]) * join], 6, PURPLE)}</g>;
        })}
        {feet.map((p, i) => (
          <g key={i}>
            <MSeg v={PARK} a={[2, 2]} b={p} color={PURPLE} w={9} prog={rad(i)} />
            <RA v={PARK} p={p} u1={dirs[i][0]} u2={dirs[i][1]} s={20} o={rad(i) >= 1 ? 1 : 0} />
          </g>
        ))}
        <MSeg v={PARK} a={PC} b={PA} color={colors[0]} w={14} o={Math.min(base(0), 1)} />
        <MSeg v={PARK} a={PC} b={PB} color={colors[1]} w={14} o={Math.min(base(1), 1)} />
        <MSeg v={PARK} a={PA} b={PB} color={colors[2]} w={14} o={Math.min(base(2), 1)} />
        <Lab p={P(2, 1)} dx={34} t="2" color={PURPLE} o={rad(0)} />
        <Lab p={P(1, 2)} dx={0} dy={-38} t="2" color={PURPLE} o={rad(1)} />
        <Lab p={P(2.6, 2.8)} dx={0} dy={-40} t="2" color={PURPLE} o={rad(2)} />
        <Dot p={I} color={PURPLE} />
        <Letters v={PARK} off={OFF_PARK} />
        <Qm p={P(4, -0.45)} o={q} size={56} />
        <Qm p={P(-0.45, 3)} o={q} size={56} />
        <Qm p={P(4.4, 3.5)} o={q} size={56} />
      </Fig>
      <Eq y={90} tex={T`\dfrac12 \cdot CA \cdot 2`} start={t(2, 0.05)} color="#b45309" o={row(0)} />
      <Eq y={90} x={1340} tex={T`\dfrac12 \cdot CB \cdot 2`} start={t(2, 0.35)} color="#0369a1" o={row(1)} />
      <Eq y={240} tex={T`\dfrac12 \cdot AB \cdot 2`} start={t(2, 0.65)} color="#be123c" o={row(2)} />
      <Eq y={390} tex={T`\text{area} = \dfrac12 \cdot (CA + CB + AB) \cdot 2`} start={t(3, 0.15)} size={52} />
      <Eq y={520} tex={T`= \dfrac12 \cdot \text{perimeter} \cdot 2`} start={t(3, 0.55)} size={52} />
      <Eq y={668} tex={T`= \dfrac12 \cdot 24 \cdot 2`} start={t(4, 0.1)} size={56} color={C.green} />
      <Eq y={668} x={1310} tex={T`= 12 \cdot 2`} start={t(4, 0.35)} size={56} color={C.green} />
      <Eq y={668} x={1590} tex={T`= 24`} start={t(4, 0.65)} size={56} color={C.green} />
      <AnswerBadge scene={scene} />
      <Check x={PANEL} y={845} start={t(5, 0.15)}>No side length needed</Check>
    </>
  );
};

const AnswerBadge: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s = lineEnd(scene, 4);
  const p = ease(f, s, 12);
  return (
    <>
      <Chime at={s} />
      {p > 0 && (
        <div style={{ position: 'absolute', left: 1500, top: 225, opacity: p, transform: `scale(${0.7 + 0.3 * p})`, background: C.green, color: '#fff', borderRadius: 40, padding: '14px 36px', fontSize: 84, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          C&nbsp; 24
        </div>
      )}
    </>
  );
};

// ---------- solution 2 ----------

const Sides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(PARK);
  const t = (i: number, a: number) => at(scene, i, a);
  const pulse = win(f, t(0, 0.2), t(0, 0.8)) * Math.max(0, Math.sin(f / 5));
  const sq = ease(f, t(1, 0.1), 14);
  const two = ease(f, t(1, 0.45), 10);
  const xy = ease(f, t(2, 0.2), 10);
  const afbf = ease(f, t(3, 0.1), 10);
  const bar = ease(f, t(5, 0.1), 20);
  const l6 = ease(f, t(6, 0.1), 10);
  return (
    <>
      <Fig v={PARK} id="sides">
        <Circ v={PARK} k={SMALL} fill={0.12 + 0.3 * pulse} w={7 + 6 * pulse} />
        <Poly v={PARK} pts={[[0, 0], [2, 0], [2, 2], [0, 2]]} color={PURPLE} o={0.18 * sq} />
        <RA v={PARK} p={[2, 0]} u1={[0, 1]} u2={[-1, 0]} s={20} o={sq} />
        <RA v={PARK} p={[0, 2]} u1={[1, 0]} u2={[0, -1]} s={20} o={sq} />
        <RA v={PARK} p={[2, 2]} u1={[0, -1]} u2={[-1, 0]} s={0} o={0} />
        <Dot p={P(2, 2)} color={PURPLE} o={sq} />
        <Dot p={P(2, 0)} color={PURPLE} o={sq} />
        <Dot p={P(0, 2)} color={PURPLE} o={sq} />
        <Lab p={P(1, 0)} dy={46} t="2" color={PURPLE} o={two} />
        <Lab p={P(0, 1)} dx={-40} t="2" color={PURPLE} o={two} />
        <MSeg v={PARK} a={[2, 0]} b={PA} color={ORANGE} w={11} o={xy} ticks={1} />
        <MSeg v={PARK} a={[0, 2]} b={PB} color={TEAL} w={11} o={xy} ticks={2} />
        <Lab p={P(5, 0)} dy={46} t="x" color="#b45309" o={xy} />
        <Lab p={P(0, 4)} dx={-46} t="y" color="#0f766e" o={xy} />
        <MSeg v={PARK} a={PA} b={[3.2, 3.6]} color={ORANGE} w={11} o={afbf} ticks={1} />
        <MSeg v={PARK} a={PB} b={[3.2, 3.6]} color={TEAL} w={11} o={afbf} ticks={2} />
        <Dot p={P(3.2, 3.6)} color={PURPLE} o={afbf} />
        <Lab p={P(5.6, 1.8)} dx={40} dy={-14} t="x" color="#b45309" o={afbf} />
        <Lab p={P(1.6, 4.8)} dx={34} dy={-46} t="y" color="#0f766e" o={afbf} />
        <Letters v={PARK} off={OFF_PARK} />
      </Fig>
      <Eq y={95} tex={T`AB = x + y`} start={t(3, 0.45)} size={56} />
      <Eq y={170} tex={T`\text{legs} = (x + 2) + (y + 2)`} start={t(4, 0.1)} size={52} />
      <Eq y={240} tex={T`= x + y + 4 = AB + 4`} start={t(4, 0.55)} size={52} />
      {/* L5: a bar of 24 cut into AB, AB and 4 */}
      <div style={{ position: 'absolute', left: PANEL, top: 320, width: 900, opacity: bar }}>
        <div style={{ textAlign: 'center', fontSize: 52, fontWeight: 900, marginBottom: 6 }}>24</div>
        <div style={{ height: 8, background: C.ink, borderRadius: 4, margin: '0 0 10px' }} />
        <div style={{ display: 'flex', height: 70, borderRadius: 16, overflow: 'hidden', fontSize: 52, fontWeight: 900, color: '#fff', transformOrigin: 'left', transform: `scaleX(${bar})` }}>
          <div style={{ flex: 10, background: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '4px solid #fff' }}>AB</div>
          <div style={{ flex: 10, background: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '4px solid #fff' }}>AB</div>
          <div style={{ flex: 4, background: ORANGE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>4</div>
        </div>
      </div>
      <Eq y={515} tex={T`24 = AB + (AB + 4)`} start={t(5, 0.35)} size={52} />
      <Eq y={590} tex={T`24 - 4 = 20 = 2 \cdot AB`} start={t(5, 0.65)} size={52} />
      <Eq y={670} tex={T`AB = 10`} start={t(6, 0.1)} size={60} color={C.green} />
      <Eq y={750} tex={T`\text{legs: } 10 + 4 = 14`} start={t(6, 0.45)} size={56} color={C.green} o={l6 > 0 ? 1 : 0} />
    </>
  );
};

const Area2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(PARK);
  const t = (i: number, a: number) => at(scene, i, a);
  const ten = ease(f, t(2, 0.35), 10);
  const nums = ease(f, t(5, 0.5), 14);
  const out = 1 - ease(f, t(6, 0.0), 10);
  return (
    <>
      <Fig v={PARK} id="area2">
        <Letters v={PARK} off={OFF_PARK} />
        <Lab p={P(0, 3)} dx={-50} t="p" color="#0f766e" o={1 - nums} />
        <Lab p={P(4, 0)} dy={50} t="q" color="#b45309" o={1 - nums} />
        <Lab p={P(0, 3)} dx={-50} t="6" color="#0f766e" o={nums} />
        <Lab p={P(4, 0)} dy={50} t="8" color="#b45309" o={nums} />
        <Lab p={P(4, 3)} dx={44} dy={-26} t="10" color={C.ink} o={ten} />
      </Fig>
      <div style={{ opacity: out }}>
        <Eq y={95} tex={T`p + q = 14`} start={t(0, 0.2)} size={54} />
        <Eq y={175} tex={T`14^2 = p^2 + q^2 + 2pq`} start={t(1, 0.35)} size={54} />
        <Eq y={255} tex={T`p^2 + q^2 = 10^2 = 100`} start={t(2, 0.4)} size={54} />
        <Eq y={355} tex={T`196 = 100 + 2pq`} start={t(3, 0.1)} size={54} />
        <Eq y={430} tex={T`2pq = 96`} start={t(3, 0.4)} size={54} />
        <Eq y={505} tex={T`pq = 48`} start={t(3, 0.7)} size={54} />
        <Eq y={590} tex={T`\text{area} = \dfrac12 pq = \dfrac12 \cdot 48 = 24`} start={t(4, 0.35)} size={54} color={C.green} />
        <Eq y={770} tex={T`6 + 8 = 14`} start={t(5, 0.4)} size={54} />
        <Eq y={770} x={1380} tex={T`6 \times 8 = 48`} start={t(5, 0.6)} size={54} />
      </div>
      <Card x={PANEL} y={190} w={900} start={t(6, 0.25)} color={GREEN} size={54}>
        Only the area? → <b>Solution 1</b>
      </Card>
      <Card x={PANEL} y={400} w={900} start={t(6, 0.6)} color={PURPLE} size={54}>
        Sides too? → <b>Solution 2</b>
      </Card>
    </>
  );
};

// ---------- traps ----------

const TrapCard: React.FC<{ head: string; color?: string; children: React.ReactNode; o: number }> = ({ head, color = RED, children, o }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: PANEL, top: 110, width: 900, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ display: 'inline-block', background: color, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 52, fontWeight: 900 }}>{head}</div>
      <div style={{ marginTop: 28, background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '20px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', gap: 18 }}>
        {children}
      </div>
    </div>
  );

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(PARK);
  const t = (i: number, a: number) => at(scene, i, a);
  const slot = (i: number, last = false) => ease(f, t(i, 0.0), 10) * (last ? 1 : 1 - ease(f, t(i + 1, 0.0) - 10, 10));
  const flash = 0.55 + 0.45 * Math.sin(f / 4);
  const e3 = ease(f, t(3, 0.0), 14);
  const corner = e3;
  const abO = ease(f, t(1, 0.1), 10) * (1 - ease(f, t(3, 0), 10));
  const perim = win(f, t(0, 0.1), t(0, 0.9));
  const abc = ease(f, t(4, 0.1), 16);
  return (
    <>
      <div style={{ opacity: 1 - corner }}>
        <Fig
          v={PARK}
          id="traps"
          under={
            <path d={`M ${P(0, 0).join(' ')} L ${P(8, 0).join(' ')} L ${P(0, 6).join(' ')} Z`} fill="none" stroke={HALO} strokeWidth={24} strokeLinejoin="round" opacity={perim} />
          }
        >
          <Circ v={PARK} k={SMALL} fill={0.08} />
          <Letters v={PARK} off={OFF_PARK} />
          <Lab p={P(4, 3)} dx={44} dy={-26} t="10" o={abO} />
        </Fig>
      </div>
      <div style={{ opacity: corner }}>
        <Fig v={CORNER} id="traps-e" ext={1}>
          <Circ v={CORNER} k={BIG} fill={0.08} />
          <Poly v={CORNER} pts={[PA, PB, PJ]} color={RED} o={0.25 * abc} stroke={RED} />
          <MSeg v={CORNER} a={PM} b={PJ} color={RED} w={9} prog={abc} />
          <RA v={CORNER} p={PM} u1={[0.8, -0.6]} u2={[0.6, 0.8]} s={22} color={RED} w={5} o={abc} />
          <Dot p={mk(CORNER)(12, 12)} color={BLUE} />
          <Lab p={mk(CORNER)(8.4, 7.2)} dx={44} dy={-10} t="12" color={RED} o={abc} />
          <Lab p={mk(CORNER)(4, 3)} dx={-40} dy={-26} t="10" color={RED} o={abc} />
          <Letters v={CORNER} off={OFF_CORNER} />
        </Fig>
      </div>
      <TrapCard head="Choice D: 48" o={slot(0)}>
        <Tex tex={T`2 \times 24 = 48`} size={56} />
        <div style={{ fontSize: 46, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 14, opacity: flash }}>
          <span style={{ color: RED }}>missing</span> <Tex tex={T`\dfrac12`} size={56} color={RED} />
        </div>
      </TrapCard>
      <TrapCard head="Choice B: 20" o={slot(1)}>
        <Tex tex={T`2 \times 10 = 20`} size={56} color={RED} />
        <Tex tex={T`2 \times 12 = 24`} size={56} color={C.green} />
        <div style={{ fontSize: 44, fontWeight: 800 }}>half the perimeter = 12, not 10</div>
      </TrapCard>
      <TrapCard head="Choice A: 12" o={slot(2)}>
        <Tex tex={T`\dfrac12 \cdot 12 \cdot 2 = 12`} size={56} />
        <div style={{ fontSize: 44, fontWeight: 800 }}>12 is <b>HALF</b> the perimeter, not all of it</div>
      </TrapCard>
      <TrapCard head="Choice E: 60" o={slot(3, true)}>
        <Tex tex={T`\dfrac12 \cdot 10 \cdot 12 = 60`} size={56} />
        <div style={{ fontSize: 44, fontWeight: 800, opacity: abc }}>That is the red triangle, not the park</div>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------

const VA: [number, number] = [15, 0];
const VB: [number, number] = [0, 8];
const VBIG: Circle = { c: [20, 20], r: 20, color: BLUE };
const VSMALL: Circle = { c: [3, 3], r: 3, color: PURPLE };

const VarFig: React.FC<{ id: string }> = ({ id }) => {
  const P = mk(VARV);
  return (
    <Fig v={VARV} id={id} A={VA} B={VB} ext={1}>
      <Circ v={VARV} k={VBIG} />
      <Circ v={VARV} k={VSMALL} />
      <MSeg v={VARV} a={[20, 20]} b={[20, 0]} color={BLUE} w={8} />
      <Lab p={P(20, 10)} dx={42} t="20" color={BLUE} />
      <Lab p={P(7.5, 4)} dx={34} dy={-26} t="?" color="#b45309" />
      <Lab p={P(4, 1.4)} dx={0} dy={-4} t="?" color="#b45309" size={48} />
    </Fig>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(VARV);
  const t = (i: number, a: number) => at(scene, i, a);
  const a60 = ease(f, t(0, 0.5), 12) * (1 - ease(f, t(2, 0.35), 10));
  const bigP = ease(f, t(1, 0.15), 40);
  const r20 = ease(f, t(1, 0.6), 12);
  const ext = ease(f, t(1, 0.3), 30);
  const q1 = ease(f, t(2, 0.1), 10);
  const sm = ease(f, t(2, 0.35), 25);
  return (
    <>
      <Fig v={VARV} id="variant" A={VA} B={VB} ext={ext}>
        <Circ v={VARV} k={VBIG} prog={bigP} />
        <MSeg v={VARV} a={[20, 20]} b={[20, 0]} color={BLUE} w={8} o={r20} />
        <Dot p={P(20, 20)} color={BLUE} o={r20} />
        <Lab p={P(20, 10)} dx={42} t="20" color={BLUE} o={r20} />
        <Lab p={P(5, 2.7)} t="60" color={GREEN} size={60} o={a60} />
        <Circ v={VARV} k={VSMALL} prog={sm} />
        <Lab p={P(7.5, 4)} dx={34} dy={-26} t="?" color="#b45309" o={q1} />
        <Lab p={P(4.2, 1.6)} t="?" color="#b45309" size={52} o={ease(f, t(2, 0.7), 10)} />
      </Fig>
      <Card x={PW} y={120} w={940} start={t(0, 0.1)} color={GREEN} size={56}>
        Right triangle, <b>area 60</b>
      </Card>
      <Card x={PW} y={290} w={940} start={t(1, 0.2)} color={BLUE} size={56}>
        Big circle past the hypotenuse: <b>radius 20</b>
      </Card>
      <Card x={PW} y={510} w={940} start={t(2, 0.15)} color={RED} size={56}>
        Hypotenuse = <b>?</b>
      </Card>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(VARA);
  const t = (i: number, a: number) => at(scene, i, a);
  const br = ease(f, t(0, 0.3), 12);
  const sq = ease(f, t(2, 0.12), 14);
  const lab3 = ease(f, t(2, 0.35), 10);
  const circ = ease(f, t(1, 0.1), 25);
  const fin = ease(f, t(4, 0.0), 10);
  const keep = 1 - fin;
  const brk = 1 - ease(f, t(2, 0.0), 10);
  const sides = ease(f, t(4, 0.12), 12);
  const VK: [number, number] = [20, 0], VL: [number, number] = [0, 20];
  const OFF_VA: Off = { C: [-30, 34], A: [10, 42], B: [-40, -6], K: [26, -38], L: [44, 0] };
  return (
    <>
      <Fig v={VARA} id="vans" A={VA} B={VB} ext={1}>
        <Circ v={VARA} k={{ ...VBIG, color: BLUE }} fill={0.08} />
        <Letter v={VARA} p={PC} t="C" off={OFF_VA} />
        <Letter v={VARA} p={VA} t="A" off={OFF_VA} />
        <Letter v={VARA} p={VB} t="B" off={OFF_VA} />
        <Pointed v={VARA} at={VK} t="K" o={br} off={OFF_VA.K} color={BLUE} />
        <Pointed v={VARA} at={VL} t="L" o={br} off={OFF_VA.L} color={BLUE} />
        <Brk v={VARA} a={[0, -0.5]} b={[20, -0.5]} lab="20" color={ORANGE} o={br * brk} lx={0} ly={41} />
        <Brk v={VARA} a={[-0.5, 0]} b={[-0.5, 20]} lab="20" color={TEAL} o={br * brk} lx={-52} ly={0} />
        <g opacity={keep}>
          <Circ v={VARA} k={VSMALL} prog={circ} />
          <Poly v={VARA} pts={[[0, 0], [3, 0], [3, 3], [0, 3]]} color={PURPLE} o={0.2 * sq} />
          <RA v={VARA} p={[3, 0]} u1={[0, 1]} u2={[-1, 0]} s={16} o={sq} />
          <RA v={VARA} p={[0, 3]} u1={[1, 0]} u2={[0, -1]} s={16} o={sq} />
          <Lab p={P(1.5, 0)} dy={36} t="3" color={PURPLE} o={lab3} size={48} />
          <Lab p={P(0, 1.5)} dx={-34} t="3" color={PURPLE} o={lab3} size={48} />
        </g>
        <Lab p={P(0, 4)} dx={-44} t="8" color="#0f766e" o={sides} />
        <Lab p={P(7.5, 0)} dy={38} t="15" color="#b45309" o={sides} />
        <Lab p={P(7.5, 4)} dx={52} dy={-14} t="17" color={C.ink} o={sides} />
      </Fig>
      <div style={{ opacity: keep }}>
        <Eq y={95} tex={T`\text{perimeter} = 20 + 20 = 40`} start={t(0, 0.5)} size={52} />
        <Eq y={185} tex={T`\dfrac12 \cdot 40 \cdot r = 60`} start={t(1, 0.15)} size={52} />
        <Eq y={315} tex={T`20\,r = 60`} start={t(1, 0.45)} size={52} />
        <Eq y={395} tex={T`r = 3`} start={t(1, 0.78)} size={56} color={C.green} />
        <Eq y={485} tex={T`\text{legs} = AB + 3 + 3 = AB + 6`} start={t(2, 0.5)} size={52} />
        <Eq y={570} tex={T`40 = AB + (AB + 6)`} start={t(3, 0.1)} size={52} />
        <Eq y={655} tex={T`40 - 6 = 34 = 2 \cdot AB`} start={t(3, 0.4)} size={52} />
        <Eq y={740} tex={T`AB = 17`} start={t(3, 0.7)} size={64} color={C.green} />
      </div>
      <Chime at={lineEnd(scene, 3)} />
      <Eq y={200} tex={T`\text{sides } 8,\ 15,\ 17`} start={t(4, 0.1)} size={64} />
      <Eq y={330} tex={T`\dfrac12 \cdot 8 \cdot 15 = 60`} start={t(4, 0.5)} size={62} color={C.green} />
      <Check x={PANEL} y={540} start={t(4, 0.65)}>Area 60</Check>
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig v={WIDE} id="recap">
        <Circ v={WIDE} k={BIG} />
        <Circ v={WIDE} k={SMALL} />
        <Letters v={WIDE} off={OFF_WIDE} />
      </Fig>
      <Card x={PW} y={110} w={940} start={at(scene, 0, 0.1)} color={BLUE} size={52}>
        big radius = ½ × perimeter
      </Card>
      <Eq y={290} x={PW + 30} tex={T`12 = \dfrac12 \cdot 24`} start={at(scene, 0, 0.5)} size={60} color={BLUE} />
      <Card x={PW} y={470} w={940} start={at(scene, 1, 0.1)} color={GREEN} size={52}>
        area = small radius × big radius
      </Card>
      <Eq y={640} x={PW + 30} tex={T`2 \times 12 = 24`} start={at(scene, 1, 0.5)} size={60} color={C.green} />
      <Pill x={PW} y={755} color={PURPLE} style={{ fontSize: 44, ...fadeUp(f, at(scene, 1, 0.7)) }}>
        right triangles only
      </Pill>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-square': Square,
  'sol1-unroll': Unroll,
  'sol1-area': Area,
  'sol2-sides': Sides,
  'sol2-area': Area2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the park, the small and the giant circle with their radii, a "?" beside the park. No letters, no sides, no answer.
export const Thumb: React.FC = () => {
  const v: V = { ox: 90, oy: 560, u: 36, clip: { x: 0, y: 0, w: 680, h: 660 } };
  const P = mk(v);
  const ring = (k: Circle, w: number) => {
    const [cx, cy] = P(k.c[0], k.c[1]);
    return (
      <g>
        <circle cx={cx} cy={cy} r={k.r * v.u} fill={k.color} opacity={0.13} />
        <circle cx={cx} cy={cy} r={k.r * v.u} fill="none" stroke={k.color} strokeWidth={w} />
      </g>
    );
  };
  const txt = (p: Pt, t: string, size: number, color: string) => (
    <text x={p[0]} y={p[1]} fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke="#fff" strokeWidth={10}>{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['No Side', <span key="l" style={{ color: RED }}>Lengths?</span>]}>
      <svg viewBox="0 0 680 660" style={{ width: '100%', height: '100%' }}>
        <defs><clipPath id="tclip"><rect x={0} y={0} width={680} height={660} rx={20} /></clipPath></defs>
        <g clipPath="url(#tclip)">
          {ring(BIG, 9)}
          <path d={`M ${P(0, 0).join(' ')} L ${P(8, 0).join(' ')} L ${P(0, 6).join(' ')} Z`} fill={GREEN} opacity={0.3} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
          {ring(SMALL, 9)}
          {ln(P(2, 2), P(4, 2), 8, PURPLE)}
          {txt(P(3, 2.75), '2', 64, PURPLE)}
          {ln(P(12, 12), P(12, 0), 8, BLUE)}
          {txt(P(13.1, 6), '12', 76, BLUE)}
          {ln(P(8.6, -1.1), P(6.7, 0.4), 7, '#b45309', 1, '14 10')}
          {txt(P(9.5, -1.6), '?', 110, '#b45309')}
        </g>
      </svg>
    </ThumbFrame>
  );
};
