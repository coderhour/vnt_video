import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { BrandMark, SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-two-circles-one-touch-point';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry: maths plane, y up; screen = (ox + u x, oy - u y) ----------
type V = { ox: number; oy: number; u: number };
const mk = (v: V) => (x: number, y: number): Pt => [v.ox + v.u * x, v.oy - v.u * y];
const NV: V = { ox: 150, oy: 780, u: 110 }; // near
const WV: V = { ox: 570, oy: 800, u: 22 }; // wide
const VV: V = { ox: 570, oy: 800, u: 32 }
const ZV: V = { ox: -200, oy: 790, u: 120 }; // zoom on the small variant circle; // variant
const lerpV = (a: V, b: V, t: number): V => ({ ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, u: a.u * Math.pow(b.u / a.u, t) });
const CLIP = { x: 60, y: 100, w: 900, h: 750 };
const PANEL = 980;

const GREEN = C.primary;
const PURPLE = C.violet;
const ORANGE = '#f59e0b';
const LINE = '#4b5563';
const RED = C.red;

type Circle = { c: [number, number]; r: number; color: string };
const SM: Circle = { c: [5, 5 / 3], r: 5 / 3, color: GREEN };
const BG: Circle = { c: [-5, 15], r: 15, color: PURPLE };
const SM2: Circle = { c: [5, 2.5], r: 2.5, color: GREEN };
const BG2: Circle = { c: [-5, 10], r: 10, color: PURPLE };
const T1: [number, number] = [4, 3];
const T2: [number, number] = [3, 4];

const win = (f: number, a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));

// ---------- drawing helpers ----------

const Fig: React.FC<{
  v: V; id: string; m?: number; dot?: [number, number]; dotO?: number; pulse?: number; hlAxis?: number; hlLine?: number; under?: React.ReactNode; children?: React.ReactNode;
}> = ({ v, id, m = 0.75, dot = T1, dotO = 1, pulse = 0, hlAxis = 0, hlLine = 0, under, children }) => {
  const P = mk(v);
  const a = P(-300, -300 * m), b = P(300, 300 * m);
  const ax1 = P(-300, 0), ax2 = P(300, 0);
  const D = P(dot[0], dot[1]);
  const halo = 'rgba(60,131,246,0.38)';
  return (
    <Stage>
      <defs>
        <clipPath id={`clip-${id}`}><rect x={CLIP.x} y={CLIP.y} width={CLIP.w} height={CLIP.h} rx={26} /></clipPath>
      </defs>
      <rect x={CLIP.x} y={CLIP.y} width={CLIP.w} height={CLIP.h} rx={26} fill="#fff" stroke={C.line} strokeWidth={3} />
      <g clipPath={`url(#clip-${id})`}>
        {under}
        {hlAxis > 0 && <line x1={ax1[0]} y1={ax1[1]} x2={ax2[0]} y2={ax2[1]} stroke={halo} strokeWidth={26} opacity={hlAxis} />}
        {hlLine > 0 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={halo} strokeWidth={26} opacity={hlLine} strokeLinecap="round" />}
        <line x1={ax1[0]} y1={ax1[1]} x2={ax2[0]} y2={ax2[1]} stroke={LINE} strokeWidth={6} />
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={LINE} strokeWidth={6} />
        {children}
        {dotO > 0 && (
          <g opacity={dotO}>
            <circle cx={D[0]} cy={D[1]} r={(13 + 5) * (1 + 0.45 * pulse)} fill="#fff" />
            <circle cx={D[0]} cy={D[1]} r={13 * (1 + 0.45 * pulse)} fill={C.ink} />
          </g>
        )}
      </g>
    </Stage>
  );
};

const Lab: React.FC<{ p: Pt; t: string; color?: string; size?: number; o?: number; dx?: number; dy?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, t, color = C.ink, size = 52, o = 1, dx = 0, dy = 0, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0] + dx} y={p[1] + dy} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke="#fff" strokeWidth={10} strokeLinejoin="round">
      {t}
    </text>
  );

const Dt: React.FC<{ p: Pt; color?: string; o?: number; r?: number }> = ({ p, color = C.ink, o = 1, r = 10 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />);

const Circ: React.FC<{ v: V; k: Circle; prog?: number; o?: number; fill?: number; w?: number; dashed?: boolean }> = ({ v, k, prog = 1, o = 1, fill = 0.13, w = 7, dashed = false }) => {
  if (prog <= 0 || o <= 0) return null;
  const [cx, cy] = mk(v)(k.c[0], k.c[1]);
  const r = k.r * v.u;
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={r} fill={k.color} opacity={fill * Math.min(1, prog * 1.5)} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={k.color} strokeWidth={w} pathLength={1} strokeDasharray={dashed ? '0.02 0.012' : prog < 1 ? `${prog} 1` : undefined} transform={`rotate(-90 ${cx} ${cy})`} strokeLinecap="round" />
    </g>
  );
};

const Seg: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number; prog?: number; ticks?: number; dash?: boolean }> = ({ a, b, color, o = 1, w = 10, prog = 1, ticks = 0, dash = false }) => {
  if (o <= 0 || prog <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * prog, a[1] + (b[1] - a[1]) * prog];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [tx, ty] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const [nx, ny] = [-ty, tx];
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    <g opacity={o} stroke={color} strokeLinecap="round">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} strokeWidth={w} strokeDasharray={dash ? '16 12' : undefined} />
      {prog >= 1 &&
        Array.from({ length: ticks }, (_, i) => {
          const off = (i - (ticks - 1) / 2) * 16;
          const [cx, cy] = [m[0] + tx * off, m[1] + ty * off];
          return <line key={i} x1={cx - nx * 20} y1={cy - ny * 20} x2={cx + nx * 20} y2={cy + ny * 20} strokeWidth={6} />;
        })}
    </g>
  );
};

/** Right-angle mark at vertex p between unit screen directions d1 and d2. */
const RA: React.FC<{ p: Pt; d1: Pt; d2: Pt; s?: number; o?: number }> = ({ p, d1, d2, s = 26, o = 1 }) =>
  o <= 0 ? null : (
    <path d={`M ${p[0] + d1[0] * s} ${p[1] + d1[1] * s} L ${p[0] + (d1[0] + d2[0]) * s} ${p[1] + (d1[1] + d2[1]) * s} L ${p[0] + d2[0] * s} ${p[1] + d2[1] * s}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />
  );

/** Orange dashed perpendicular line through T (maths direction (3,-4)), from parameter ta to tb. */
const Perp: React.FC<{ v: V; dot?: [number, number]; ta: number; tb: number; o?: number; prog?: number; w?: number }> = ({ v, dot = T1, ta, tb, o = 1, prog = 1, w = 7 }) => {
  const P = mk(v);
  const dir = dot[0] === 4 ? [3, -4] : [4, -3];
  const a = P(dot[0] + dir[0] * ta, dot[1] + dir[1] * ta);
  const b = P(dot[0] + dir[0] * (ta + (tb - ta) * prog), dot[1] + dir[1] * (ta + (tb - ta) * prog));
  return o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={ORANGE} strokeWidth={w} strokeDasharray="18 12" strokeLinecap="round" opacity={o} />;
};

const QBadge: React.FC<{ p: Pt; o: number }> = ({ p, o }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]}) scale(${0.6 + 0.4 * o})`}>
      <circle r={38} fill="#fef3c7" stroke="#f59e0b" strokeWidth={6} />
      <text fontFamily={NUNITO} fontWeight={900} fontSize={60} fill="#b45309" textAnchor="middle" dominantBaseline="central">?</text>
    </g>
  );

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; o?: number }> = ({ y, tex, start, x = PANEL, size = 54, color = C.ink, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A row that swaps to a struck-through version at frame `sw`. */
const EqSw: React.FC<{ y: number; tex: string; tex2: string; start: number; sw: number; size?: number; x?: number; o?: number }> = ({ y, tex, tex2, start, sw, size = 52, x = PANEL, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq y={y} tex={tex} start={start} size={size} x={x} o={f < sw ? o : 0} />
      <Eq y={y} tex={tex2} start={sw} size={size} x={x} o={o} />
    </>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; size?: number; children: React.ReactNode; o?: number }> = ({ x, y, w, start, color = C.violet, size = 48, children, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 60, padding: '10px 48px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${0.7 + 0.3 * s})`, opacity: s, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {children}
        </div>
      )}
    </>
  );
};

const ChoiceGrid: React.FC<{ x: number; y: number; start: (i: number) => number; cols?: number; size?: number; w?: number }> = ({ x, y, start, cols = 3, size = 48, w = 280 }) => {
  const f = useCurrentFrame();
  const items = ['35', '40', '50', '55', '70'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'grid', gridTemplateColumns: `repeat(${cols}, ${w}px)`, gap: 18 }}>
      {items.map((n, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center' }}>
          <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 14 }}>{'ABCDE'[i]}</span>
          <Tex tex={`\\dfrac{${n}}{3}`} size={size} />
        </div>
      ))}
    </div>
  );
};

/** Inset: a circle and a line, touching (1 point) or crossing. */
const TanInset: React.FC<{ x: number; y: number; mode: 'touch' | 'cross'; o: number; radius?: number }> = ({ x, y, mode, o, radius = 0 }) => {
  const r = 70;
  const cx = x + 190, ly = y + 190;
  const cy = mode === 'touch' ? ly - r : ly - r * 0.45;
  return (
    <Stage>
      <g opacity={o}>
        <rect x={x} y={y} width={380} height={250} rx={24} fill="#fff" stroke={mode === 'touch' ? C.green : RED} strokeWidth={5} />
        <line x1={x + 20} y1={ly} x2={x + 360} y2={ly} stroke={LINE} strokeWidth={6} />
        <circle cx={cx} cy={cy} r={r} fill={GREEN} opacity={0.15} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={GREEN} strokeWidth={7} />
        {mode === 'touch' && <circle cx={cx} cy={ly} r={10} fill={C.ink} />}
        {mode === 'touch' && radius > 0 && (
          <>
            <line x1={cx} y1={cy} x2={cx} y2={ly} stroke={ORANGE} strokeWidth={7 * radius} opacity={radius} />
            <path d={`M ${cx - 24} ${ly} L ${cx - 24} ${ly - 24} L ${cx} ${ly - 24}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={radius} />
          </>
        )}
        {mode === 'cross' && (
          <>
            <circle cx={cx - 62} cy={ly} r={10} fill={RED} />
            <circle cx={cx + 62} cy={ly} r={10} fill={RED} />
          </>
        )}
      </g>
    </Stage>
  );
};

const WinText: React.FC<{ x: number; y: number; w: number; a: number; b: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, a, b, color = C.ink, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (b > 0 ? 1 - ease(f, b, 10) : 1);
  return <Text x={x} y={y} w={w} size={size} weight={800} color={color} align="center" style={{ opacity: o }}>{children}</Text>;
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(NV);
  const l = (i: number, a = 0) => at(scene, i, a);
  const [cx, cy] = P(SM.c[0], SM.c[1]);
  const pulse = win(f, l(0, 0.05), l(0, 0.3)) * (0.5 + 0.5 * Math.sin(f / 4));
  const spots = ease(f, l(0, 0.25), 10);
  const dp = win(f, l(0, 0.5), l(0, 0.8));
  const badge = ease(f, l(0, 0.6), 12);
  return (
    <>
      <Fig v={NV} id="intro" pulse={dp}>
        <circle cx={cx} cy={cy} r={SM.r * NV.u * (1 + 0.04 * pulse)} fill={GREEN} opacity={0.14} />
        <circle cx={cx} cy={cy} r={SM.r * NV.u * (1 + 0.04 * pulse)} fill="none" stroke={GREEN} strokeWidth={7 + 3 * pulse} />
        <Dt p={P(5, 0)} color={GREEN} o={spots} r={13} />
        <QBadge p={[P(6, 4.5)[0], P(6, 4.5)[1] - 70]} o={badge} />
      </Fig>
      <Text x={PANEL} y={190} w={900} size={84} weight={900} style={fadeUp(f, 4)}>
        One dot. <span style={{ color: C.violet }}>Two</span> circles?
      </Text>
      <Text x={PANEL} y={420} w={900} size={92} weight={900} color={C.violet} style={fadeUp(f, l(1, 0.05))}>
        ? × as wide
      </Text>
      <Pill x={PANEL} y={620} color={C.violet} style={{ fontSize: 72, padding: '14px 50px', ...fadeUp(f, l(1, 0.5)) }}>
        Guess now!
      </Pill>
    </>
  );
};

const PromptCard: React.FC<{ x: number; y: number; w: number; start: number; size: number; markAt?: number }> = ({ x, y, w, start, size, markAt }) => (
  <Card x={x} y={y} w={w} start={start} color={C.violet} size={size}>
    Two different circles are tangent to the line <Tex tex="3x-4y=0" size={size} /> at the point <Tex tex="(4,\ 3)" size={size} />, and both are also tangent to the <i>x</i>-axis.{' '}
    {markAt !== undefined ? <Mark on={markAt}>What is the sum of their radii?</Mark> : <>What is the sum of their radii?</>}
  </Card>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(NV);
  const l = (i: number, a = 0) => at(scene, i, a);
  const ln = win(f, l(0, 0.3), l(0, 0.9));
  const ax = win(f, l(1, 0.55), l(1, 0.95));
  const ro = ease(f, l(0, 0.35), 12);
  const dl = ease(f, l(1, 0.15), 12);
  const circO = 1 - 0.65 * ease(f, 8, 20);
  const [cx, cy] = P(SM.c[0], SM.c[1]);
  return (
    <>
      <Fig v={NV} id="question" hlLine={ln} hlAxis={ax}>
        <circle cx={cx} cy={cy} r={SM.r * NV.u} fill="none" stroke={GREEN} strokeWidth={7} opacity={circO} />
        <Lab p={[500, 300]} t="3x − 4y = 0" size={50} o={ro} />
        <Lab p={P(4, 3)} dx={-110} dy={-44} t="(4, 3)" size={50} o={dl} />
        <Lab p={[300, 740]} t="x-axis" size={46} o={ease(f, l(1, 0.6), 12)} />
      </Fig>
      <PromptCard x={PANEL} y={110} w={900} start={l(0, 0.05)} size={48} markAt={l(2, 0.3)} />
      <ChoiceGrid x={PANEL} y={560} start={(i) => l(3, 0.08 + i * 0.16)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(NV);
  const l = (i: number, a = 0) => at(scene, i, a);
  const s1 = ease(f, l(0, 0.45), 12), s2 = ease(f, l(0, 0.7), 12);
  const [cx, cy] = P(SM.c[0], SM.c[1]);
  return (
    <>
      <Fig v={NV} id="asked">
        <circle cx={cx} cy={cy} r={SM.r * NV.u} fill="none" stroke={GREEN} strokeWidth={7} opacity={0.3} />
        <Seg a={P(0, 0)} b={P(4, 0)} color={GREEN} prog={s1} />
        <Seg a={P(4, 0)} b={P(4, 3)} color={C.blue} prog={s2} />
        <Dt p={P(0, 0)} color={C.ink} o={ease(f, 4, 10)} />
        <Lab p={P(0, 0)} dx={10} dy={50} t="(0, 0)" size={46} o={ease(f, 4, 10)} />
        <Lab p={P(2, 0)} dy={-34} t="4" color={GREEN} o={s1} />
        <Lab p={P(4, 1.5)} dx={-50} t="3" color={C.blue} o={s2} />
      </Fig>
      <TanInset x={PANEL} y={140} mode="touch" o={ease(f, l(1, 0.1), 12)} />
      <TanInset x={PANEL + 450} y={140} mode="cross" o={ease(f, l(1, 0.5), 12)} />
      <Text x={PANEL + 190} y={420} w={380} size={44} weight={800} color={C.green} align="center" style={fadeUp(f, l(1, 0.15))}>
        one point ✓
      </Text>
      <Text x={PANEL + 640} y={420} w={380} size={44} weight={800} color={RED} align="center" style={fadeUp(f, l(1, 0.55))}>
        crosses ✗
      </Text>
      <Card x={PANEL} y={560} w={900} start={l(2, 0.1)} color={C.primary} size={50}>
        <Tex tex={'r_{\\text{one}}+r_{\\text{other}}=\\,?'} size={60} />
      </Card>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(NV);
  const [cx, cy] = P(SM.c[0], SM.c[1]);
  return (
    <>
      {variant ? (
        <Fig v={VV} id="try2" m={4 / 3} dot={T2}>
          <Lab p={[690, 400]} t="4x − 3y = 0" size={50} />
          <Lab p={mk(VV)(3, 4)} dx={-100} dy={-44} t="(3, 4)" size={50} />
        </Fig>
      ) : (
        <Fig v={NV} id="try1">
          <circle cx={cx} cy={cy} r={SM.r * NV.u} fill="none" stroke={GREEN} strokeWidth={7} opacity={0.35} />
          <Lab p={[500, 300]} t="3x − 4y = 0" size={50} />
          <Lab p={P(4, 3)} dx={-110} dy={-44} t="(4, 3)" size={50} />
        </Fig>
      )}
      <Countdown scene={scene} seconds={5} x={1430} y={400} tick={TICK} />
      <Text x={1430} y={640} w={900} size={46} weight={800} align="center" style={fadeUp(f, 6)}>
        {variant ? 'Sum of their radii?' : 'Sum of the radii of both circles?'}
      </Text>
      {!variant && <ChoiceGrid x={PANEL} y={730} start={() => 4} cols={3} size={48} w={280} />}
    </>
  );
};

// ---------- solution 1 ----------

const Where: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(NV);
  const l = (i: number, a = 0) => at(scene, i, a);
  const [cx, cy] = P(SM.c[0], SM.c[1]);
  const D = P(4, 3);
  const draw = ease(f, l(1, 0.15), 30);
  const ra = ease(f, l(1, 0.6), 10);
  const below = win(f, l(2, 0.15), l(2, 0.45));
  const above = win(f, l(2, 0.5), l(2, 0.9));
  const pulseB = ease(f, l(2, 0.5), 8) * (0.5 + 0.5 * Math.sin(f / 4)) * (1 - ease(f, l(2, 0.9), 10));
  return (
    <>
      <Fig v={NV} id="where">
        <circle cx={cx} cy={cy} r={SM.r * NV.u} fill={GREEN} opacity={0.06} />
        <Circ v={NV} k={SM} dashed fill={0} w={6} />
        <Perp v={NV} ta={-0.75} tb={0.75} prog={draw} />
        {below > 0 && <Perp v={NV} ta={0} tb={0.75} o={below} w={26} />}
        {above > 0 && <Perp v={NV} ta={-0.75} tb={0} o={above} w={26} />}
        <RA p={D} d1={[0.8, -0.6]} d2={[0.6, 0.8]} o={ra} />
        <QBadge p={[P(6, 4.5)[0], P(6, 4.5)[1] - 70]} o={ease(f, l(2, 0.5), 10) * (1 + 0.15 * pulseB)} />
      </Fig>
      <TanInset x={PANEL} y={140} mode="touch" o={ease(f, 6, 12)} radius={ease(f, l(0, 0.45), 12)} />
      <Text x={PANEL + 400} y={190} w={500} size={46} weight={800} style={fadeUp(f, l(0, 0.5))}>
        radius ⟂ tangent line
      </Text>
      <Card x={PANEL} y={430} w={900} start={l(1, 0.6)} color={ORANGE} size={46}>
        Both centers are on this line
      </Card>
      <Card x={PANEL} y={560} w={900} start={l(2, 0.15)} color={GREEN} size={46} o={1 - ease(f, l(2, 0.5), 10)}>
        Below the slanted line: one circle
      </Card>
      <Card x={PANEL} y={560} w={900} start={l(2, 0.5)} color={PURPLE} size={46}>
        Above the slanted line: <span style={{ color: PURPLE }}>?</span>
      </Card>
    </>
  );
};

const Tilt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(NV);
  const l = (i: number, a = 0) => at(scene, i, a);
  const t0 = ease(f, 6, 14);
  const move = ease(f, l(1, 0.05), 20);
  const turn = ease(f, l(1, 0.15), 24);
  const gone = 1 - ease(f, l(3, 0), 10);
  const O = P(0, 0);
  const u = 110;
  const U = 60;
  const sc = 1 - (1 - U / u) * move;
  const tx = O[0] + (1100 - O[0]) * move, ty = O[1] + (170 - O[1]) * move;
  const [cx, cy] = P(SM.c[0], SM.c[1]);
  const ax = ease(f, l(3, 0.15), 12);
  return (
    <>
      <Fig v={NV} id="tilt" hlAxis={ax}>
        <circle cx={cx} cy={cy} r={SM.r * NV.u} fill="none" stroke={GREEN} strokeWidth={6} opacity={0.3} strokeDasharray="14 10" />
        <Perp v={NV} ta={-0.75} tb={0.75} />
        <path d={`M ${O.join(' ')} L ${P(4, 0).join(' ')} L ${P(4, 3).join(' ')} Z`} fill={GREEN} opacity={0.15 * t0 * (1 - 0.6 * move) * gone} />
        <Seg a={O} b={P(4, 0)} color={GREEN} o={t0 * gone} />
        <Seg a={P(4, 0)} b={P(4, 3)} color={C.blue} o={t0 * gone} />
        <Lab p={P(2, 0)} dy={-34} t="4" color={GREEN} o={t0 * gone * (1 - move)} />
        <Lab p={P(4, 1.5)} dx={-50} t="3" color={C.blue} o={t0 * gone * (1 - move)} />
        <Lab p={P(2, 1.5)} dx={-24} dy={-40} t="5" o={t0 * gone * (1 - move)} />
        <Seg a={P(SM.c[0], SM.c[1])} b={P(5, 0)} color={GREEN} o={ease(f, l(3, 0.3), 12)} prog={ease(f, l(3, 0.3), 12)} />
        <Dt p={P(SM.c[0], SM.c[1])} color={ORANGE} o={ease(f, l(3, 0.3), 10)} />
        <Lab p={P(5, 0.85)} dx={44} t="r" color={GREEN} o={ease(f, l(3, 0.5), 10)} />
      </Fig>
      {/* the copy that turns in the panel */}
      <Stage>
        <g transform={`translate(${tx} ${ty}) rotate(${90 * turn}) scale(${sc})`} opacity={move > 0 ? 1 : 0}>
          <path d={`M 0 0 L ${4 * u} 0 L ${4 * u} ${-3 * u} Z`} fill={GREEN} opacity={0.18} />
          <line x1={0} y1={0} x2={4 * u} y2={0} stroke={GREEN} strokeWidth={10 / sc} strokeLinecap="round" />
          <line x1={4 * u} y1={0} x2={4 * u} y2={-3 * u} stroke={C.blue} strokeWidth={10 / sc} strokeLinecap="round" />
          <line x1={0} y1={0} x2={4 * u} y2={-3 * u} stroke={ORANGE} strokeWidth={10 / sc} strokeLinecap="round" />
        </g>
        <Lab p={[1100 + 90, 170 + 260]} t="3" color={C.blue} o={ease(f, l(1, 0.45), 10)} size={52} />
        <Lab p={[1100 - 30, 170 + 120]} t="4" color={GREEN} o={ease(f, l(1, 0.6), 10)} size={52} />
        <Lab p={[1100 + 125, 170 + 95]} t="5" o={ease(f, l(1, 0.85), 10)} size={52} />
      </Stage>
      <Eq y={470} tex={'\\text{move } 5\\ \\to\\ \\text{height changes } 4'} start={l(2, 0.3)} size={50} />
      <Eq y={570} tex={'\\text{move } r\\ \\to\\ \\text{height changes } \\dfrac{4}{5}r'} start={l(2, 0.7)} size={50} />
      <Card x={PANEL} y={730} w={900} start={l(3, 0.4)} color={C.primary} size={50}>
        height of center = <span style={{ color: GREEN }}>r</span>
      </Card>
    </>
  );
};

const Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(NV);
  const l = (i: number, a = 0) => at(scene, i, a);
  const s0 = ease(f, l(0, 0.2), 12), s1 = ease(f, l(0, 0.45), 12), s2 = ease(f, l(0, 0.7), 12);
  const bar = ease(f, l(2, 0.05), 12);
  const BW = 90, BX = 990, BY = 540;
  const five = ease(f, l(2, 0.55), 12);
  return (
    <>
      <Fig v={NV} id="small">
        <Circ v={NV} k={SM} w={8} />
        <Perp v={NV} ta={-0.4} tb={0.75} />
        <Seg a={P(4, 0)} b={P(4, 3)} color={C.blue} prog={s0} o={s0 * (1 - s2)} />
        <Seg a={P(4, 0)} b={P(4, 5 / 3)} color={GREEN} o={s2} />
        <Seg a={P(4, 3)} b={P(SM.c[0], SM.c[1])} color={GREEN} prog={s1} o={s1} />
        <Seg a={P(4, 3)} b={P(4, 5 / 3)} color={ORANGE} prog={s2} o={s2} w={12} />
        <Dt p={P(SM.c[0], SM.c[1])} color={ORANGE} o={s1} />
        <path d={`M ${P(6.9, 0)[0] - 14} ${P(6.9, 0)[1]} L ${P(6.9, 0)[0]} ${P(6.9, 0)[1]} L ${P(6.9, 3)[0]} ${P(6.9, 3)[1]} L ${P(6.9, 3)[0] - 14} ${P(6.9, 3)[1]}`} fill="none" stroke={C.blue} strokeWidth={6} opacity={s0} />
        <Lab p={P(6.9, 1.5)} dx={32} t="3" color={C.blue} o={s0} />
        <Lab p={P(4, 0.83)} dx={-44} t="r" color={GREEN} o={s2} />
        <Lab p={P(4.55, 2.55)} dx={50} dy={-20} t="r" color={GREEN} o={s1} />
        <Lab p={P(4, 2.35)} dx={-78} dy={34} t="4/5 r" color={ORANGE} o={s2} size={50} />
      </Fig>
      <Eq y={105} tex={'3-\\dfrac{4}{5}r=r'} start={l(1, 0.1)} size={50} />
      <Eq y={225} tex={'3=r+\\dfrac{4}{5}r'} start={l(1, 0.45)} size={50} />
      <Eq y={345} tex={'3=\\dfrac{9}{5}r'} start={l(1, 0.75)} size={50} />
      <Stage>
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={BX + i * BW} y={BY} width={BW - 6} height={80} rx={10} fill={i < 5 ? GREEN : C.violet} opacity={0.3 * bar * (i < 5 ? 1 : 1)} stroke={i < 5 ? GREEN : C.violet} strokeWidth={4} />
        ))}
        <Lab p={[BX + 4.5 * BW, BY - 40]} t="3 in total" color={C.ink} o={bar} size={50} />
        <path d={`M ${BX} ${BY + 100} L ${BX} ${BY + 116} L ${BX + 5 * BW - 6} ${BY + 116} L ${BX + 5 * BW - 6} ${BY + 100}`} fill="none" stroke={GREEN} strokeWidth={6} opacity={five} />
        <Lab p={[BX + 2.5 * BW, BY + 170]} t="r = 5/3" color={GREEN} o={five} size={56} />
        <Lab p={[BX + 4.5 * BW + 3 * BW, BY + 170]} t="each 1/3" color={C.violet} o={ease(f, l(2, 0.3), 12)} size={48} />
      </Stage>
    </>
  );
};

const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const z = ease(f, l(2, 0), 45);
  const v = lerpV(NV, WV, z);
  const P = mk(v);
  const T = P(4, 3);
  const arrow = ease(f, l(0, 0.45), 14);
  const m1 = ease(f, l(1, 0.15), 12);
  const draw = ease(f, l(2, 0.15), 40);
  const ext = ease(f, l(2, 0.1), 14);
  const bx = 990, by = 330, bw = 150;
  const [cx, cy] = P(-5, 15);
  // slanted piece (length r along the line) and its vertical climb (4/5 r): end point in maths coords
  const x2 = ease(f, l(2, 0.05), 40);
  const E: [number, number] = [2.5 - 7.5 * x2, 5 + 10 * x2];
  const EP = P(E[0], E[1]), TP = P(4, E[1]);
  const bad = ease(f, l(2, 0.35), 10);
  return (
    <>
      <Fig v={v} id="big">
        <Circ v={v} k={SM} w={8 - 4 * z} />
        <Perp v={v} ta={-1.0 - 2 * ext} tb={0.75} />
        <Seg a={T} b={[T[0] + (EP[0] - T[0]) * arrow, T[1] + (EP[1] - T[1]) * arrow]} color={PURPLE} w={10} o={arrow} />
        <Seg a={T} b={[T[0], T[1] + (TP[1] - T[1]) * arrow]} color={ORANGE} w={12} o={arrow} />
        <line x1={TP[0]} y1={TP[1]} x2={EP[0]} y2={EP[1]} stroke={C.muted} strokeWidth={4} strokeDasharray="10 8" opacity={arrow} />
        <Lab p={[(T[0] + EP[0]) / 2, (T[1] + EP[1]) / 2]} dx={-44} dy={-8} t="r" color={PURPLE} size={50} o={arrow} />
        <Lab p={[T[0], T[1] + 0.85 * (TP[1] - T[1])]} dx={18} t="+ 4/5 r" color={ORANGE} size={48} o={arrow} anchor="start" />
        <QBadge p={[P(6, 4.5)[0], P(6, 4.5)[1] - 70]} o={ease(f, l(0, 0.1), 10) * (1 - ease(f, l(2, 0.15), 10))} />
        <Circ v={v} k={BG} prog={draw} w={8} />
        <Dt p={[cx, cy]} color={ORANGE} o={bad} />
      </Fig>
      <Eq y={105} tex={'3+\\dfrac{4}{5}r=r'} start={l(1, 0.15)} size={50} />
      <Stage>
        {Array.from({ length: 5 }, (_, i) => (
          <rect key={i} x={bx + i * bw} y={by} width={bw - 6} height={80} rx={10} fill={i < 4 ? C.violet : ORANGE} opacity={0.32 * m1} stroke={i < 4 ? C.violet : ORANGE} strokeWidth={4} />
        ))}
        <Lab p={[bx + 2.5 * bw, by - 36]} t="r" color={C.ink} o={m1} size={52} />
        <Lab p={[bx + 2 * bw, by + 155]} t="4/5 r" color={C.violet} o={ease(f, l(1, 0.5), 12)} size={52} />
        <Lab p={[bx + 4.5 * bw, by + 155]} t="3" color="#b45309" o={ease(f, l(1, 0.75), 12)} size={56} />
        <path d={`M ${bx} ${by + 98} L ${bx} ${by + 108} L ${bx + 4 * bw - 6} ${by + 108} L ${bx + 4 * bw - 6} ${by + 98}`} fill="none" stroke={C.violet} strokeWidth={6} opacity={ease(f, l(1, 0.5), 12)} />
      </Stage>
      <Eq y={540} tex={'\\dfrac{1}{5}r=3'} start={l(2, 0.1)} size={50} />
      <Eq y={680} tex={'r=15'} start={l(2, 0.55)} size={72} color={PURPLE} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const P = mk(WV);
  const line0 = scene.lines[0];
  const n = ease(f, l(1, 0.3), 70) * 9;
  const sr = SM.r * WV.u;
  return (
    <>
      <Fig v={WV} id="answer">
        <Circ v={WV} k={SM} w={5} />
        <Circ v={WV} k={BG} w={5} />
        {Array.from({ length: 9 }, (_, i) => {
          const o = Math.max(0, Math.min(1, n - i));
          const X = P(-5, 15)[0] - 15 * WV.u + sr * (2 * i + 1);
          return <circle key={i} cx={X} cy={P(-5, 15)[1]} r={sr - 2} fill={GREEN} opacity={0.4 * o} stroke={GREEN} strokeWidth={3} />;
        })}
        <Lab p={P(-5, 15)} dy={-100} t={`× ${Math.min(9, Math.ceil(n))}`} color={GREEN} size={72} o={ease(f, l(1, 0.3), 8)} />
      </Fig>
      <Eq y={80} tex={'15=\\dfrac{45}{3}'} start={at(scene, 0, 0.15)} size={60} />
      <Eq y={250} tex={'\\dfrac{45}{3}+\\dfrac{5}{3}=\\dfrac{50}{3}'} start={at(scene, 0, 0.45)} size={60} />
      <Badge x={PANEL + 20} y={420} start={line0.from + line0.frames - 2}>C · 50/3</Badge>
      <Eq y={545} tex={'9\\times\\dfrac{5}{3}=15'} start={l(1, 0.15)} size={60} />
      <Pill x={PANEL} y={735} color={C.violet} style={{ fontSize: 60, padding: '10px 44px', ...fadeUp(f, l(1, 0.7)) }}>
        9 × as wide
      </Pill>
    </>
  );
};

// ---------- solution 2 ----------

const Spots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const z = ease(f, l(3, 0.03), 40);
  const v = lerpV(NV, WV, z);
  const P = mk(v);
  const O = P(0, 0), T = P(4, 3);
  const o0 = win(f, 2, l(0, 0.8));
  const hinge = ease(f, l(2, 0.45), 30);
  const ang = -Math.atan2(3, 4) * (1 - hinge); // screen angle of the moving piece
  const len = 5 * v.u;
  const tipX = O[0] + len * Math.cos(ang), tipY = O[1] + len * Math.sin(ang);
  const ins = ease(f, l(1, 0.1), 12);
  const L1 = ease(f, l(2, 0.15), 12);
  // inset: outside point, circle, two equal tangent pieces
  const cc: Pt = [1250, 560], rr = 100, pp: Pt = [1700, 420];
  const d = Math.hypot(pp[0] - cc[0], pp[1] - cc[1]);
  const base = Math.atan2(pp[1] - cc[1], pp[0] - cc[0]);
  const aa = Math.acos(rr / d);
  const t1: Pt = [cc[0] + rr * Math.cos(base + aa), cc[1] + rr * Math.sin(base + aa)];
  const t2: Pt = [cc[0] + rr * Math.cos(base - aa), cc[1] + rr * Math.sin(base - aa)];
  const lab = ease(f, l(3, 0.45), 12);
  return (
    <>
      <Fig v={v} id="spots">
        <circle cx={O[0]} cy={O[1]} r={26 + 18 * Math.sin(f / 4)} fill="none" stroke={ORANGE} strokeWidth={6} opacity={o0} />
        <Seg a={O} b={T} color={C.blue} w={12} o={L1} ticks={2} />
        <Seg a={O} b={[tipX, tipY]} color={C.blue} w={12} o={hinge > 0 ? 1 : 0} ticks={hinge >= 1 ? 2 : 0} />
        {l(3, 0.3) < f && <Seg a={O} b={P(-5, 0)} color={C.blue} w={12} o={ease(f, l(3, 0.3), 12)} ticks={2} />}
        <Dt p={O} o={ease(f, 2, 10)} />
        <Lab p={O} dx={10} dy={50} t="(0, 0)" size={46} o={ease(f, 2, 10) * (1 - z)} />
        <Lab p={[(O[0] + T[0]) / 2, (O[1] + T[1]) / 2]} dx={-48} dy={-34} t="5" color={C.blue} o={L1 * (1 - ease(f, l(3, 0.05), 6))} />
        <Dt p={P(5, 0)} color={ORANGE} o={lab} r={12} />
        <Dt p={P(-5, 0)} color={ORANGE} o={lab} r={12} />
        <Lab p={P(5, 0)} dy={-34} t="5" color={ORANGE} o={lab} />
        <Lab p={P(-5, 0)} dy={-34} t="−5" color={ORANGE} o={lab} />
      </Fig>
      <Text x={PANEL} y={140} w={900} size={50} weight={900} style={fadeUp(f, l(1, 0))}>
        Equal tangents
      </Text>
      <Stage>
        <g opacity={ins}>
          <circle cx={cc[0]} cy={cc[1]} r={rr} fill={C.violet} opacity={0.14} />
          <circle cx={cc[0]} cy={cc[1]} r={rr} fill="none" stroke={C.violet} strokeWidth={7} />
          <Seg a={pp} b={t1} color={C.blue} ticks={2} />
          <Seg a={pp} b={t2} color={C.blue} ticks={2} />
          <Dt p={pp} color={C.ink} r={12} />
        </g>
        <Lab p={[1500, 790]} t="equal lengths" color={C.blue} size={52} o={ease(f, l(1, 0.55), 12)} />
      </Stage>
    </>
  );
};

const Sol2Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(NV);
  const l = (i: number, a = 0) => at(scene, i, a);
  const C0 = P(SM.c[0], SM.c[1]);
  const s0 = ease(f, l(0, 0.5), 12);
  const s1 = ease(f, l(1, 0.15), 14);
  return (
    <>
      <Fig v={NV} id="sol2small">
        <Circ v={NV} k={SM} w={8} />
        <path d={`M ${C0.join(' ')} L ${P(4, 5 / 3).join(' ')} L ${P(4, 3).join(' ')} Z`} fill={ORANGE} opacity={0.2 * s1} />
        <Seg a={P(5, 0)} b={C0} color={GREEN} o={s0} prog={s0} />
        <Dt p={C0} color={ORANGE} o={s0} />
        <Lab p={P(5, 0.85)} dx={44} t="r" color={GREEN} o={s0} />
        <Dt p={P(5, 0)} color={ORANGE} o={s0} r={12} />
        <Lab p={P(5, 0)} dy={36} t="5" color={ORANGE} o={s0} size={48} />
        <Seg a={C0} b={P(4, 5 / 3)} color={C.blue} o={s1} prog={s1} />
        <Seg a={P(4, 5 / 3)} b={P(4, 3)} color={ORANGE} o={s1} prog={s1} />
        <Seg a={C0} b={P(4, 3)} color={GREEN} o={s1} prog={s1} />
        <Lab p={P(4.5, 5 / 3)} dy={42} t="1" color={C.blue} o={ease(f, l(1, 0.55), 10)} />
        <Lab p={P(4, 2.3)} dx={-70} dy={80} t="3 − r" color={ORANGE} o={ease(f, l(1, 0.7), 10)} />
        <Lab p={P(4.55, 2.45)} dx={52} dy={-16} t="r" color={GREEN} o={ease(f, l(1, 0.85), 10)} />
      </Fig>
      <Eq y={120} tex={'5-4=1'} start={l(1, 0.4)} color={C.blue} o={1 - ease(f, l(2, 0.4), 8)} />
      <Eq y={120} tex={'1+(3-r)^2=r^2'} start={l(2, 0.55)} />
      <EqSw y={215} tex="1+9-6r+r^2=r^2" tex2={'1+9-6r+\\cancel{r^2}=\\cancel{r^2}'} start={l(3, 0.5)} sw={l(4, 0.05)} />
      <Eq y={320} tex={'10-6r=0'} start={l(4, 0.2)} />
      <Eq y={415} tex={'6r=10'} start={l(4, 0.45)} />
      <Eq y={515} tex={'r=\\dfrac{10}{6}=\\dfrac{5}{3}'} start={l(4, 0.7)} color={GREEN} />
    </>
  );
};

const Sol2Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(WV);
  const l = (i: number, a = 0) => at(scene, i, a);
  const s0 = ease(f, l(0, 0.3), 14);
  const BC = P(-5, 15), K = P(-5, 3), T = P(4, 3);
  return (
    <>
      <Fig v={WV} id="sol2big">
        <Circ v={WV} k={SM} w={5} />
        <Circ v={WV} k={BG} w={6} />
        <path d={`M ${BC.join(' ')} L ${K.join(' ')} L ${T.join(' ')} Z`} fill={ORANGE} opacity={0.22 * s0} />
        <Seg a={BC} b={K} color={C.blue} o={s0} prog={s0} w={8} />
        <Seg a={K} b={T} color={ORANGE} o={s0} prog={s0} w={8} />
        <Seg a={BC} b={T} color={PURPLE} o={s0} prog={s0} w={8} />
        <Dt p={BC} color={ORANGE} o={s0} />
        <line x1={K[0]} y1={K[1]} x2={P(-5, 0)[0]} y2={P(-5, 0)[1]} stroke={C.muted} strokeWidth={4} strokeDasharray="10 8" opacity={s0} />
        <Dt p={P(-5, 0)} color={ORANGE} o={s0} r={12} />
        <Lab p={P(-5, 0)} dy={30} t="−5" color={ORANGE} o={s0} size={48} />
        <Lab p={[(BC[0] + K[0]) / 2, (BC[1] + K[1]) / 2]} dx={-62} t="r − 3" color={C.blue} o={ease(f, l(0, 0.6), 10)} size={48} />
        <Lab p={[(K[0] + T[0]) / 2, K[1]]} dy={-34} t="9" color={ORANGE} o={ease(f, l(0, 0.8), 10)} size={48} />
        <Lab p={[(BC[0] + T[0]) / 2, (BC[1] + T[1]) / 2]} dx={50} dy={-34} t="r" color={PURPLE} o={ease(f, l(0, 0.95), 10)} size={48} />
      </Fig>
      <Eq y={115} tex={'4-(-5)=9'} start={l(0, 0.7)} color={ORANGE} o={1 - ease(f, l(1, 0.35), 8)} />
      <Eq y={115} tex={'81+(r-3)^2=r^2'} start={l(1, 0.5)} />
      <EqSw y={200} tex="81+r^2-6r+9=r^2" tex2={'81+\\cancel{r^2}-6r+9=\\cancel{r^2}'} start={l(2, 0.15)} sw={l(2, 0.45)} />
      <Eq y={285} tex={'90=6r'} start={l(2, 0.6)} />
      <Eq y={370} tex={'r=15'} start={l(2, 0.85)} color={PURPLE} />
      <Eq y={455} tex={'\\dfrac{5}{3}+15=\\dfrac{50}{3}\\ \\checkmark'} start={l(3, 0.2)} color={C.green} />
      <Card x={PANEL} y={600} w={900} start={l(4, 0.55)} color={GREEN} size={40}>
        Touch point given → follow the radius
      </Card>
      <Card x={PANEL} y={700} w={900} start={l(4, 0.8)} color={C.blue} size={40}>
        Lines cross at a known point → equal tangents
      </Card>
    </>
  );
};

// ---------- traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(WV);
  const l = (i: number, a = 0) => at(scene, i, a);
  const smO = 1 - 0.8 * win(f, l(0, 0.55), l(1, 0)); // big only highlighted: dim the small
  const bgO = 1 - 0.8 * win(f, l(0, 0.05), l(0, 0.5));
  const dia = ease(f, l(3, 0.5), 12) * (1 - ease(f, l(4, 0), 8));
  const [sx, sy] = P(SM.c[0], SM.c[1]);
  return (
    <>
      <Fig v={WV} id="traps">
        <Circ v={WV} k={SM} o={Math.max(0.2, smO)} w={5} />
        <Circ v={WV} k={BG} o={Math.max(0.2, bgO)} w={5} />
        <Seg a={[sx - SM.r * WV.u, sy]} b={[sx + SM.r * WV.u, sy]} color={RED} w={8} o={dia} />
        <Lab p={[sx + 60, sy - 70]} t="10/3" color={RED} size={48} o={dia} anchor="start" />
      </Fig>
      <WinText x={PANEL + 450} y={150} w={900} a={l(0, 0.05)} b={l(0, 0.5)} color={RED} size={64}>5/3 alone ✗</WinText>
      <WinText x={PANEL + 450} y={150} w={900} a={l(0, 0.55)} b={l(1, 0)} color={RED} size={64}>15 alone ✗</WinText>
      <TrapCard y={130} a={l(1, 0.1)} b={l(2, 0)} tex={'\\text{B}:\\ 15-\\dfrac{5}{3}=\\dfrac{40}{3}'} />
      <TrapCard y={130} a={l(2, 0.1)} b={l(3, 0)} tex={'\\text{A}:\\ \\dfrac{35}{3}<\\dfrac{45}{3}=15'} />
      <TrapCard y={130} a={l(3, 0.1)} b={l(4, 0)} tex={'\\text{D}:\\ 15+\\dfrac{10}{3}=\\dfrac{55}{3}'} />
      <TrapCard y={130} a={l(4, 0.1)} b={0} tex={'\\text{E}:\\ \\dfrac{70}{3}-\\dfrac{45}{3}=\\dfrac{25}{3}'} />
      <TrapCard y={330} a={l(4, 0.5)} b={0} tex={'\\dfrac{25}{3}=5\\times\\dfrac{5}{3}'} />
    </>
  );
};

const TrapCard: React.FC<{ y: number; a: number; b: number; tex: string }> = ({ y, a, b, tex }) => {
  const f = useCurrentFrame();
  const o = b > 0 ? 1 - ease(f, b, 8) : 1;
  return (
    <Card x={PANEL} y={y} w={900} start={a} color={RED} o={o}>
      <Tex tex={tex} size={56} color={RED} />
    </Card>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const swing = ease(f, l(0, 0.12), 30);
  const m = 0.75 + (4 / 3 - 0.75) * swing;
  const P = mk(VV);
  const fin = ease(f, l(0, 0.55), 14);
  return (
    <>
      <Fig v={VV} id="variant" m={m} dot={T2} dotO={fin}>
        <Lab p={[690, 400]} t="4x − 3y = 0" size={50} o={fin} />
        <Lab p={P(3, 4)} dx={-100} dy={-44} t="(3, 4)" size={50} o={fin} />
      </Fig>
      <Eq y={150} tex={'4x-3y=0'} start={l(0, 0.2)} size={64} />
      <Eq y={250} tex={'\\text{dot at }(3,\\ 4)'} start={l(0, 0.5)} size={64} />
      <Card x={PANEL} y={420} w={900} start={l(1, 0.1)} color={C.violet} size={52}>
        <Mark on={l(1, 0.5)}>sum of their radii</Mark> = ?
      </Card>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const z = ease(f, l(1, 0), 25) * (1 - ease(f, l(3, 0), 25));
  const v = lerpV(VV, ZV, z);
  const P = mk(v);
  const O = P(0, 0), T = P(3, 4), R = P(5, 0), Lp = P(-5, 0);
  const s0 = ease(f, l(0, 0.1), 12), s0b = ease(f, l(0, 0.5), 12), s0c = ease(f, l(0, 0.8), 12);
  const fo = 1 - ease(f, l(1, 0), 8); // the equal-tangent working fades once line 1 starts
  const C1 = P(5, 2.5), K1 = P(3, 2.5);
  const t1 = ease(f, l(1, 0.1), 14);
  const C2 = P(-5, 10), K2 = P(-5, 4);
  const t3 = ease(f, l(3, 0.05), 14);
  const circ2 = ease(f, l(3, 0.05), 35);
  const last = scene.lines[4];
  const lf = 1 - ease(f, l(1, 0), 8);
  const out3 = 1 - ease(f, l(3, 0.05), 8);
  const mv = ease(f, l(3, 0), 10); // line 3: the right circle's working fades, its result moves up
  return (
    <>
      <Fig v={v} id="vsol" m={4 / 3} dot={T2}>
        <Circ v={v} k={SM2} prog={ease(f, l(1, 0), 30)} w={7} />
        <Circ v={v} k={BG2} prog={circ2} w={7} />
        <Seg a={O} b={P(3, 0)} color={GREEN} o={s0 * fo} />
        <Seg a={P(3, 0)} b={T} color={C.blue} o={s0b * fo} />
        <Seg a={O} b={T} color={ORANGE} o={s0c * fo} ticks={2} />
        <Lab p={P(1.5, 0)} dy={36} t="3" color={GREEN} o={s0 * lf} size={48} />
        <Lab p={P(3, 2)} dx={36} t="4" color={C.blue} o={s0b * lf} size={48} />
        <Lab p={P(1.5, 2)} dx={-40} dy={-14} t="5" color={ORANGE} o={s0c * lf} size={48} />
        <Seg a={O} b={R} color={ORANGE} o={s0c * fo} ticks={2} />
        <Seg a={O} b={Lp} color={ORANGE} o={s0c * fo} ticks={2} />
        <Dt p={R} color={ORANGE} o={s0c} r={11} />
        <Dt p={Lp} color={ORANGE} o={s0c} r={11} />
        <Lab p={R} dy={30} t="5" color={ORANGE} o={s0c} size={48} />
        <Lab p={Lp} dy={30} t="−5" color={ORANGE} o={s0c} size={48} />
        <path d={`M ${C1.join(' ')} L ${K1.join(' ')} L ${T.join(' ')} Z`} fill={ORANGE} opacity={0.22 * t1} />
        <Seg a={C1} b={K1} color={C.blue} o={t1} prog={t1} w={7} />
        <Seg a={K1} b={T} color={ORANGE} o={t1} prog={t1} w={7} />
        <Seg a={C1} b={T} color={GREEN} o={ease(f, l(1, 0.8), 12)} prog={ease(f, l(1, 0.8), 12)} w={7} />
        <Lab p={P(4, 2.5)} dy={36} t="2" color={C.blue} o={ease(f, l(1, 0.5), 10) * out3} size={48} />
        <Lab p={P(3, 3.05)} dx={14} t="4 − r" color={ORANGE} o={ease(f, l(1, 0.65), 10) * out3} size={48} anchor="start" />
        <Lab p={P(4, 3.25)} dx={44} dy={-14} t="r" color={GREEN} o={ease(f, l(1, 0.85), 10) * out3} size={48} />
        <path d={`M ${C2.join(' ')} L ${K2.join(' ')} L ${T.join(' ')} Z`} fill={ORANGE} opacity={0.2 * t3} />
        <Seg a={C2} b={K2} color={C.blue} o={t3} prog={t3} w={7} />
        <Seg a={K2} b={T} color={ORANGE} o={t3} prog={t3} w={7} />
        <Seg a={C2} b={T} color={GREEN} o={ease(f, l(3, 0.6), 12)} prog={ease(f, l(3, 0.6), 12)} w={7} />
        <Lab p={P(-1, 4)} dy={-34} t="8" color={ORANGE} o={ease(f, l(3, 0.3), 10)} size={48} />
        <Lab p={P(-5, 7)} dx={-80} t="r − 4" color={C.blue} o={ease(f, l(3, 0.45), 10)} size={48} />
        <Lab p={P(-1, 7)} dx={34} dy={-28} t="r" color={GREEN} o={ease(f, l(3, 0.65), 10)} size={48} />
      </Fig>
      <Eq y={105} tex={'4+(4-r)^2=r^2'} start={l(1, 0.6)} size={48} o={1 - mv} />
      <EqSw y={180} tex="4+16-8r+r^2=r^2" tex2={'4+16-8r+\\cancel{r^2}=\\cancel{r^2}'} start={l(2, 0.1)} sw={l(2, 0.4)} size={48} o={1 - mv} />
      <Eq y={255} tex={'20=8r'} start={l(2, 0.55)} size={48} o={1 - mv} />
      <Eq y={330 - 225 * mv} tex={'r=\\dfrac{5}{2}'} start={l(2, 0.8)} size={52} color={GREEN} />
      <Eq y={275} tex={'64+(r-4)^2=r^2'} start={l(3, 0.4)} size={48} />
      <EqSw y={350} tex="64+r^2-8r+16=r^2" tex2={'64+\\cancel{r^2}-8r+16=\\cancel{r^2}'} start={l(3, 0.55)} sw={l(3, 0.68)} size={48} />
      <Eq y={425} tex={'64+16=8r'} start={l(3, 0.76)} size={48} />
      <Eq y={500} tex={'r=10'} start={l(3, 0.9)} size={52} color={PURPLE} />
      <Eq y={650} tex={'10+\\dfrac{5}{2}=\\dfrac{25}{2}'} start={l(4, 0.15)} size={60} />
      <Badge x={1620} y={650} start={last.from + last.frames - 2}>25/2</Badge>
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(WV);
  const l = (i: number, a = 0) => at(scene, i, a);
  const D = P(4, 3);
  const ra = ease(f, l(0, 0.2), 10);
  const rr = ease(f, l(0, 0.55), 20);
  const tintB = win(f, l(1, 0.05), l(1, 0.45));
  const tintA = win(f, l(1, 0.5), l(1, 0.95));
  const a = P(-300, -225), b = P(300, 225);
  return (
    <>
      <Fig
        v={WV}
        id="recap"
        under={
          <>
            {/* below the line */}
            <path d={`M ${a.join(' ')} L ${b.join(' ')} L ${P(300, -300).join(' ')} L ${P(-300, -300).join(' ')} Z`} fill={GREEN} opacity={0.14 * tintB} />
            <path d={`M ${a.join(' ')} L ${b.join(' ')} L ${P(300, 300).join(' ')} L ${P(-300, 300).join(' ')} Z`} fill={PURPLE} opacity={0.14 * tintA} />
          </>
        }
      >
        <Circ v={WV} k={SM} w={6} />
        <Circ v={WV} k={BG} w={6} />
        <Seg a={D} b={P(5, 5 / 3)} color={ORANGE} prog={rr} o={rr} w={7} />
        <Seg a={D} b={P(-5, 15)} color={ORANGE} prog={rr} o={rr} w={7} />
        <Dt p={P(5, 5 / 3)} color={ORANGE} o={rr} r={8} />
        <Dt p={P(-5, 15)} color={ORANGE} o={rr} r={8} />
        <RA p={D} d1={[0.8, -0.6]} d2={[0.6, 0.8]} s={22} o={ra} />
      </Fig>
      <Card x={PANEL} y={200} w={900} start={l(0, 0.1)} color={ORANGE} size={50}>
        touch point → right angle → center
      </Card>
      <Card x={PANEL} y={420} w={900} start={l(1, 0.1)} color={PURPLE} size={50}>
        check <b>both</b> sides of the line
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-where': Where,
  'sol1-tilt': Tilt,
  'sol1-small': Small,
  'sol1-big': Big,
  'sol1-answer': SolAnswer,
  'sol2-spots': Spots,
  'sol2-small': Sol2Small,
  'sol2-big': Sol2Big,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): both lines, the small circle solid, the big circle only as an outline cropped by the frame. No radii, no answer.
export const Thumb: React.FC = () => {
  const v: V = { ox: 760, oy: 640, u: 40 };
  const P = mk(v);
  const a = P(-300, -225), b = P(300, 225);
  const D = P(4, 3);
  const [sx, sy] = P(5, 5 / 3);
  const [bx, by] = P(-5, 15);
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
      <svg viewBox="0 0 1280 720" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <circle cx={bx} cy={by} r={15 * v.u} fill={PURPLE} opacity={0.1} />
        <circle cx={bx} cy={by} r={15 * v.u} fill="none" stroke={PURPLE} strokeWidth={9} />
        <line x1={0} y1={640} x2={1280} y2={640} stroke={LINE} strokeWidth={9} />
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={LINE} strokeWidth={9} />
        <circle cx={sx} cy={sy} r={(5 / 3) * v.u} fill={GREEN} opacity={0.2} />
        <circle cx={sx} cy={sy} r={(5 / 3) * v.u} fill="none" stroke={GREEN} strokeWidth={9} />
        <circle cx={D[0]} cy={D[1]} r={22} fill="#fff" />
        <circle cx={D[0]} cy={D[1]} r={16} fill={C.ink} />
      </svg>
      <div style={{ position: 'absolute', left: 60, top: 56, background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 40, fontWeight: 800 }}>AMC 10 Practice</div>
      <div style={{ position: 'absolute', left: 130, top: 170, width: 576, fontSize: 112, fontWeight: 900, lineHeight: 1.06 }}>
        <div>How much</div>
        <div style={{ color: RED }}>wider?</div>
      </div>
      <div style={{ position: 'absolute', right: 50, bottom: 8 }}><BrandMark size={52} /></div>
    </AbsoluteFill>
  );
};
