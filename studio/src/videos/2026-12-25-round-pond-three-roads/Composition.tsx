import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, fadeTo } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-round-pond-three-roads';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry: maths plane, y up; screen = (ox + u x, oy - u y) ----------
type V = { ox: number; oy: number; u: number };
const mk = (v: V) => (x: number, y: number): Pt => [v.ox + v.u * x, v.oy - v.u * y];
const N_: V = { ox: 90, oy: 810, u: 34 };
const S_: V = { ox: 120, oy: 810, u: 110 };
const C_: V = { ox: 90, oy: 760, u: 34 }; // N_ with room under the flat road
const W_: V = { ox: 100, oy: 760, u: 22 };
const V_: V = { ox: 100, oy: 770, u: 26 };
const lerpV = (a: V, b: V, t: number): V => ({ ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, u: a.u + (b.u - a.u) * t });
const CARD = { x: 30, y: 50, w: 910, h: 800 };
const PANEL = 975;

const ROAD = '#4b5563';
const STREET = '#6b7280';
const MIDC = C.violet;
const GREEN = C.primary;
const ORANGE = '#f59e0b';
const BLUE = '#3b82f6';
const RED = C.red;
const OK = C.green;

type Circle = { c: [number, number]; r: number; color: string };
const SMALL: Circle = { c: [8, 4], r: 4, color: GREEN };
const BIG: Circle = { c: [24, 12], r: 12, color: C.violet };
const VSMALL: Circle = { c: [9, 3], r: 3, color: GREEN };
const VBIG: Circle = { c: [18, 6], r: 6, color: C.violet };
const LOOSE: Circle = { c: [8.6, 5.4], r: 2.4, color: C.blue };
const SM = 4 / 3;

const win = (f: number, a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));

// ---------- drawing helpers ----------
const Lab: React.FC<{ p: Pt; t: string; color?: string; size?: number; o?: number; dx?: number; dy?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, t, color = C.ink, size = 50, o = 1, dx = 0, dy = 0, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0] + dx} y={p[1] + dy} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke="#fff" strokeWidth={10} strokeLinejoin="round">
      {t}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; o?: number; r?: number }> = ({ p, color = C.ink, o = 1, r = 10 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />);

const Ln: React.FC<{ a: Pt; b: Pt; w?: number; color?: string; o?: number; dash?: string; prog?: number }> = ({ a, b, w = 8, color = ROAD, o = 1, dash, prog = 1 }) =>
  o <= 0 || prog <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * prog} y2={a[1] + (b[1] - a[1]) * prog} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;

const Circ: React.FC<{ v: V; k: Circle; prog?: number; o?: number; fill?: number; w?: number; dashed?: boolean; color?: string; ctr?: [number, number]; r?: number }> = ({ v, k, prog = 1, o = 1, fill = 0.15, w = 8, dashed = false, color, ctr, r }) => {
  if (prog <= 0 || o <= 0) return null;
  const [cx, cy] = mk(v)(...(ctr ?? k.c));
  const rr = (r ?? k.r) * v.u;
  const col = color ?? k.color;
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={rr} fill={col} opacity={fill * Math.min(1, prog * 1.5)} />
      <circle cx={cx} cy={cy} r={rr} fill="none" stroke={col} strokeWidth={w} pathLength={1} strokeDasharray={dashed ? '0.03 0.022' : prog < 1 ? `${prog} 1` : undefined} transform={`rotate(-90 ${cx} ${cy})`} strokeLinecap="round" />
    </g>
  );
};

/** Arrow from a to b (screen), head at b, drawn to `prog`. */
const Arrow: React.FC<{ a: Pt; b: Pt; color: string; prog?: number; w?: number; o?: number; label?: string; ldy?: number; lsize?: number }> = ({ a, b, color, prog = 1, w = 9, o = 1, label, ldy = -34, lsize = 50 }) => {
  if (prog <= 0 || o <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * prog, a[1] + (b[1] - a[1]) * prog];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [tx, ty] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const h = 26;
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d={`M ${e[0]} ${e[1]} L ${e[0] - tx * h - ty * h * 0.6} ${e[1] - ty * h + tx * h * 0.6} L ${e[0] - tx * h + ty * h * 0.6} ${e[1] - ty * h - tx * h * 0.6} Z`} fill={color} />
      {label && prog > 0.6 && <Lab p={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + ldy]} t={label} color={color} size={lsize} />}
    </g>
  );
};

/** Right-angle mark at p: unit screen directions d1, d2. */
const RA: React.FC<{ p: Pt; d1: Pt; d2: Pt; k?: number; o?: number }> = ({ p, d1, d2, k = 22, o = 1 }) =>
  o <= 0 ? null : <path d={`M ${p[0] + d1[0] * k} ${p[1] + d1[1] * k} L ${p[0] + (d1[0] + d2[0]) * k} ${p[1] + (d1[1] + d2[1]) * k} L ${p[0] + d2[0] * k} ${p[1] + d2[1] * k}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;

/** Short tick across a line at p (screen), direction d (unit), n ticks. */
const Tick: React.FC<{ p: Pt; d: Pt; color?: string; n?: number; len?: number; o?: number; w?: number }> = ({ p, d, color = C.ink, n = 1, len = 16, o = 1, w = 5 }) => {
  if (o <= 0) return null;
  const nx = -d[1], ny = d[0];
  return (
    <g stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const off = (i - (n - 1) / 2) * 12;
        const cx = p[0] + d[0] * off, cy = p[1] + d[1] * off;
        return <line key={i} x1={cx - nx * len} y1={cy - ny * len} x2={cx + nx * len} y2={cy + ny * len} />;
      })}
    </g>
  );
};

const House: React.FC<{ p: Pt; o?: number }> = ({ p, o = 1 }) => (
  <g opacity={o} transform={`translate(${p[0] - 58} ${p[1] - 62})`}>
    <path d="M 0 22 L 26 0 L 52 22 L 52 52 L 0 52 Z" fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <rect x={20} y={30} width={12} height={22} fill={C.ink} />
  </g>
);

const Pt2: React.FC<{ v: V; x: number; y: number; t: string; o?: number; color?: string; dx?: number; dy?: number; size?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ v, x, y, t, o = 1, color = C.ink, dx = 0, dy = 0, size = 50, anchor }) => <Lab p={mk(v)(x, y)} t={t} o={o} color={color} dx={dx} dy={dy} size={size} anchor={anchor} />;

/** The figure card with roads. prog = how far each road is drawn; w = road width; hl = glow per road. */
const Fig: React.FC<{
  v: V; id: string; s?: number; prog?: [number, number, number]; w?: number; hl?: [number, number, number]; labs?: number; house?: number;
  region?: number; regionColor?: string; under?: React.ReactNode; children?: React.ReactNode; labsOn?: boolean[];
}> = ({ v, id, s = SM, prog = [1, 1, 1], w = 8, hl = [0, 0, 0], labs = 0, house = 1, region = 0, regionColor = C.violet, under, children }) => {
  const P = mk(v);
  const O = P(0, 0);
  const far = 90;
  const flat: [Pt, Pt] = [P(-0.8, 0), P(far, 0)];
  const slant: [Pt, Pt] = [O, P(far, far * s)];
  const street: [Pt, Pt] = [P(12, -40), P(12, far)];
  const slabel = P(1, 1);
  void slabel;
  const fx = v.ox + 130, sx = (v.u > 0 ? 230 : 0) / v.u;
  return (
    <Stage>
      <defs>
        <clipPath id={`clip-${id}`}><rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={26} /></clipPath>
      </defs>
      <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={26} fill="#fff" stroke={C.line} strokeWidth={3} />
      <g clipPath={`url(#clip-${id})`}>
        {region > 0 && <path d={`M ${O.join(' ')} L ${P(far, 0).join(' ')} L ${P(far, far * s).join(' ')} Z`} fill={regionColor} opacity={0.1 * region} />}
        {under}
        {hl[0] > 0 && <Ln a={flat[0]} b={flat[1]} w={34} color="rgba(60,131,246,0.35)" o={hl[0]} />}
        {hl[1] > 0 && <Ln a={slant[0]} b={slant[1]} w={34} color="rgba(60,131,246,0.35)" o={hl[1]} />}
        {hl[2] > 0 && <Ln a={street[0]} b={street[1]} w={34} color="rgba(60,131,246,0.35)" o={hl[2]} />}
        <Ln a={flat[0]} b={flat[1]} w={w} color={ROAD} prog={prog[0]} />
        <Ln a={slant[0]} b={slant[1]} w={w} color={ROAD} prog={prog[1]} />
        <Ln a={street[0]} b={street[1]} w={w} color={STREET} prog={prog[2]} />
        {w > 5 && <Ln a={flat[0]} b={flat[1]} w={1.5} color="#fff" dash="14 14" o={0.5 * prog[0]} />}
        {children}
        <House p={O} o={house} />
        {labs > 0 && (
          <>
            <Lab p={[fx, v.oy - 36]} t="y = 0" size={46} o={labs} />
            <Lab p={P(sx, s * sx)} t="y = 4/3 x" size={46} o={labs} anchor="end" dx={-26} dy={-26} />
            <Lab p={P(12, s * 12 + 3.2)} t="x = 12" size={46} o={labs} anchor="end" dx={-26} />
          </>
        )}
      </g>
    </Stage>
  );
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; o?: number }> = ({ y, tex, start, x = PANEL, size = 58, color = C.ink, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; color?: string; size?: number; children: React.ReactNode; o?: number }> = ({ x = PANEL, y, w = 900, start, color = C.violet, size = 52, children, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '14px 28px', fontSize: size, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, start, color = C.violet, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `5px solid ${color}`, borderRadius: 22, padding: '4px 28px', whiteSpace: 'nowrap', fontSize: 50, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

/** Middle line y = m x from the town, drawn dashed to `prog`. */
const Mid: React.FC<{ v: V; m: number; prog?: number; o?: number; to?: number }> = ({ v, m, prog = 1, o = 1, to = 60 }) => {
  const P = mk(v);
  return <Ln a={P(0, 0)} b={P(to, to * m)} w={7} color={MIDC} dash="22 14" prog={prog} o={o} />;
};

const Walker: React.FC<{ p: Pt; o?: number }> = ({ p, o = 1 }) => <Dot p={p} color={C.amber} r={16} o={o} />;

// ---------- reusable figure parts ----------
const PROMPT = (
  <>
    A circle has its center in the region <Tex tex={'0<y<\\tfrac43 x'} size={50} />. It is tangent to the lines <Tex tex={'y=0'} size={50} />, <Tex tex={'y=\\tfrac43x'} size={50} /> and <Tex tex={'x=12'} size={50} />.
  </>
);
const CHOICES = ['4', '8', '10', '12', '16'];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(N_);
  const pf = ease(f, 0, 28), ps = ease(f, 6, 28), pst = ease(f, at(scene, 0, 0.45), 24);
  const drop = ease(f, at(scene, 1, 0.1), 18);
  const bob = Math.sin(f / 9) * 6 * drop;
  const [cx, cy] = P(...LOOSE.c);
  const glow = (p: number) => (p > 0 && p < 1 ? 0.8 : 0);
  return (
    <>
      <Fig v={N_} id="intro" prog={[pf, ps, pst]} hl={[glow(pf), glow(ps), glow(pst)]}>
        <g opacity={drop} transform={`translate(0 ${-(1 - drop) * 260 + bob})`}>
          <circle cx={cx} cy={cy} r={LOOSE.r * N_.u} fill={C.blue} opacity={0.15} />
          <circle cx={cx} cy={cy} r={LOOSE.r * N_.u} fill="none" stroke={C.blue} strokeWidth={8} strokeDasharray="22 14" />
          <Lab p={[cx, cy]} t="?" size={90} color={C.blue} />
        </g>
      </Fig>
      <Text x={PANEL} y={230} w={900} size={80} weight={900} style={fadeUp(f, 4)}>
        Two roads leave a town, and a street cuts across.
      </Text>
      <Text x={PANEL} y={560} w={900} size={80} weight={900} style={fadeUp(f, at(scene, 1, 0.05))}>
        A round pond must <span style={{ color: C.blue }}>touch all three</span>.
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const P = mk(N_);
  const pulse = (a: number) => win(f, a, a + 22);
  const dotO = ease(f, l(0, 0.55), 10);
  return (
    <>
      <Fig v={N_} id="question" labs={ease(f, l(0, 0.3), 12)} region={ease(f, l(0, 0.45), 20)} hl={[pulse(l(1, 0.05)), pulse(l(1, 0.3)), pulse(l(1, 0.65))]}>
        <Dot p={P(9, 3)} color={C.blue} o={dotO} r={13} />
        <Lab p={P(9, 3)} t="center" size={44} color={C.blue} o={dotO} dy={-34} />
      </Fig>
      <Card y={110} start={l(0, 0.05)} color={C.violet} size={50}>
        {PROMPT} <Mark on={l(2, 0.15)}>What is the sum of all possible radii?</Mark>
      </Card>
      <Choices x={PANEL} y={560} items={CHOICES.map((c) => <Tex key={c} tex={c} size={54} />)} start={(i) => l(3, 0.15 + i * 0.13)} />
      <Text x={PANEL} y={720} w={900} size={52} weight={800} color={C.muted} style={fadeUp(f, l(4, 0.1))}>A tutor will walk you through it.</Text>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const pulse = (a: number) => win(f, a, a + 26);
  const P = mk(N_);
  const rows: [string, string, string][] = [['flat road', 'y = 0', ROAD], ['slanted road', 'y = 4/3 x', ROAD], ['street', 'x = 12', STREET]];
  const insetO = ease(f, l(1, 0.1), 12);
  return (
    <>
      <Fig v={N_} id="asked" labs={1} region={1} hl={[pulse(l(0, 0.18)), pulse(l(0, 0.45)), pulse(l(0, 0.78))]} />
      {rows.map(([n, t], i) => (
        <div key={n} style={{ position: 'absolute', left: PANEL, top: 100 + i * 100, display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 800, ...fadeUp(f, l(0, 0.1 + i * 0.28)) }}>
          <div style={{ width: 70, height: 12, borderRadius: 6, background: rows[i][2] }} />
          <span>{n} = <span style={{ color: C.violet }}>{t}</span></span>
        </div>
      ))}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: insetO }}>
        <Ln a={[1010, 610]} b={[1400, 610]} w={8} />
        <circle cx={1200} cy={530} r={80} fill={GREEN} opacity={0.15} />
        <circle cx={1200} cy={530} r={80} fill="none" stroke={GREEN} strokeWidth={8} />
        <Dot p={[1200, 610]} color={OK} r={13} />
        <Lab p={[1330, 530]} t="✓" color={OK} size={90} />
        <Ln a={[1530, 610]} b={[1900, 610]} w={8} />
        <circle cx={1700} cy={570} r={80} fill={RED} opacity={0.12} />
        <circle cx={1700} cy={570} r={80} fill="none" stroke={RED} strokeWidth={8} />
        <Lab p={[1830, 530]} t="✗" color={RED} size={90} />
      </svg>
      <Text x={PANEL} y={740} w={900} size={60} weight={900} style={fadeUp(f, l(2, 0.05))}>
        <Mark on={l(2, 0.45)}>sum of all possible radii</Mark>
      </Text>
      <div style={{ display: 'none' }}>{P(0, 0)[0]}</div>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? <VFig id="try2" /> : <Fig v={N_} id="try1" labs={1} region={1}><LoosePond /></Fig>}
      <div style={{ position: 'absolute', inset: 0, transform: variant ? undefined : 'scale(0.8)', transformOrigin: '1425px 400px' }}>
        <Countdown scene={scene} seconds={5} x={1425} y={650} tick={TICK} />
      </div>
      <Text x={PANEL} y={100} w={900} size={variant ? 56 : 44} weight={800} style={fadeUp(f, 6)}>
        {variant ? 'Sum of all possible radii?' : 'A circle is tangent to y = 0, y = 4/3 x and x = 12, with its center between the first two. Sum of all possible radii?'}
      </Text>
      {!variant && <Choices x={PANEL} y={285} items={CHOICES.map((c) => <Tex key={c} tex={c} size={50} />)} start={(i) => 8 + i * 3} />}
    </>
  );
};

const LoosePond: React.FC = () => {
  const [cx, cy] = mk(N_)(...LOOSE.c);
  return (
    <g>
      <circle cx={cx} cy={cy} r={LOOSE.r * N_.u} fill={C.blue} opacity={0.12} />
      <circle cx={cx} cy={cy} r={LOOSE.r * N_.u} fill="none" stroke={C.blue} strokeWidth={7} strokeDasharray="22 14" />
      <Lab p={[cx, cy]} t="?" size={80} color={C.blue} />
    </g>
  );
};

// ---------- solution 1 ----------
const dirs = (v: V) => {
  const P = mk(v);
  const unit = (a: Pt, b: Pt): Pt => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  return { P, unit };
};

const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const t = ease(f, l(2, 0.1), 26);
  const v = lerpV(N_, S_, t);
  const { P, unit } = dirs(v);
  const r0 = ease(f, l(0, 0.2), 14);
  const circFade = 1 - ease(f, l(2, 0.05), 14);
  const c = P(6, 3), t1 = P(6, 0), t2 = P(3.6, 4.8);
  const mid = ease(f, l(1, 0.25), 30);
  const th1 = Math.atan(0.5), th2 = Math.atan(SM);
  const arc = (a0: number, a1: number, R: number) => {
    const O = P(0, 0);
    const p0: Pt = [O[0] + R * Math.cos(a0), O[1] - R * Math.sin(a0)];
    const p1: Pt = [O[0] + R * Math.cos(a1), O[1] - R * Math.sin(a1)];
    return `M ${p0.join(' ')} A ${R} ${R} 0 0 0 ${p1.join(' ')}`;
  };
  const arcO = ease(f, l(1, 0.6), 14);
  const R = 150 * Math.min(1, 34 / 34);
  const tickAt = (k: number): [Pt, Pt] => [P(k, 0), P(0.6 * k, 0.8 * k)];
  const tk = ease(f, l(2, 0.6), 14);
  const oc = (a: number) => [P(0, 0)[0] + R * Math.cos(a), P(0, 0)[1] - R * Math.sin(a)] as Pt;
  return (
    <>
      <Fig v={v} id="middle" w={5}>
        <Circ v={v} k={{ c: [6, 3], r: 3, color: GREEN }} dashed o={circFade * r0} />
        <Ln a={c} b={t1} w={8} color={GREEN} prog={r0} o={circFade} />
        <Ln a={c} b={t2} w={8} color={GREEN} prog={r0} o={circFade} />
        <RA p={t1} d1={[0, -1]} d2={[1, 0]} o={r0 * circFade} />
        <RA p={t2} d1={unit(t2, c)} d2={unit(P(0, 0), P(0.6, 0.8))} o={r0 * circFade} />
        <Lab p={P(6, 1.5)} t="r" dx={34} color={GREEN} o={r0 * circFade} />
        <Lab p={P(4.8, 3.9)} t="r" dx={-34} dy={34} color={GREEN} o={r0 * circFade} />
        <Mid v={v} m={0.5} prog={mid} to={20} />
        <path d={arc(0, th1, R)} fill="none" stroke={MIDC} strokeWidth={8} opacity={arcO} />
        <path d={arc(th1, th2, R)} fill="none" stroke={MIDC} strokeWidth={8} opacity={arcO} />
        <Tick p={oc(th1 / 2)} d={[Math.cos(th1 / 2), -Math.sin(th1 / 2)]} color={MIDC} n={1} o={arcO} />
        <Tick p={oc((th1 + th2) / 2)} d={[Math.cos((th1 + th2) / 2), -Math.sin((th1 + th2) / 2)]} color={MIDC} n={1} o={arcO} />
        {[1, 2, 3, 4, 5].map((k) => {
          const [a, b] = tickAt(k);
          return (
            <g key={k} opacity={tk}>
              <Tick p={a} d={[1, 0]} color={C.ink} len={14} />
              <Tick p={b} d={unit(P(0, 0), P(0.6, 0.8))} color={C.ink} len={14} />
            </g>
          );
        })}
      </Fig>
      <Text x={PANEL} y={150} w={900} size={64} weight={900} style={fadeUp(f, l(0, 0.1))}>
        Same distance <span style={{ color: GREEN }}>r</span> from both roads
      </Text>
      <Text x={PANEL} y={330} w={900} size={64} weight={900} color={MIDC} style={fadeUp(f, l(1, 0.15))}>
        So the center is on the <span style={{ borderBottom: `6px dashed ${MIDC}` }}>middle line</span>
      </Text>
      <Text x={PANEL} y={560} w={900} size={60} weight={900} style={fadeUp(f, l(2, 0.3))}>
        How steep is it? <span style={{ color: C.muted }}>5 steps along each road</span>
      </Text>
    </>
  );
};

const Slope: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const v = S_;
  const P = mk(v);
  const O = P(0, 0);
  const unit: Pt = [0.6, 0.8];
  const ticks = (dir: 'f' | 's', n: number, on = 1) =>
    Array.from({ length: n }, (_, i) => {
      const k = i + 1;
      const p = dir === 'f' ? P(k, 0) : P(0.6 * k, 0.8 * k);
      return <Tick key={dir + k} p={p} d={dir === 'f' ? [1, 0] : [unit[0], -unit[1]]} len={14} o={on} />;
    });
  // walker 1
  const w1 = ease(f, l(0, 0.1), 40);
  const s1 = P(5, 0), s2 = P(3, 4);
  const w1p: Pt = [O[0] + (s1[0] - O[0]) * w1, O[1]];
  // legs on slanted road
  const l2a = ease(f, l(1, 0.05), 16), l2b = ease(f, l(1, 0.2), 16), l2c = ease(f, l(1, 0.55), 40);
  const w2: Pt = [O[0] + (s2[0] - O[0]) * l2c, O[1] + (s2[1] - O[1]) * l2c];
  // fold: dot swings along the chord (3,4)->(5,0) and back
  const fold = ease(f, l(2, 0.3), 26) * (1 - ease(f, l(2, 0.72), 26));
  const fp: Pt = [3 + 2 * fold, 4 - 4 * fold];
  const folding = f >= l(2, 0.25) && f < l(3, 0);
  const seg = ease(f, l(3, 0.15), 16);
  const m = P(4, 2);
  const m4 = ease(f, l(4, 0.1), 12), m5 = ease(f, l(4, 0.6), 12);
  const leg = ease(f, l(5, 0.1), 22);
  const ghost = ease(f, l(5, 0.55), 14);
  const old = 1 - ease(f, l(5, 0), 10); // the 3-4-5 walk leaves before the punchline
  const segO = 0.25 + 0.75 * old;
  const aside = ease(f, l(3, 0), 12); // (5, 0) steps off the segment
  return (
    <>
      <Fig v={v} id="slope" w={5} prog={[1, 1, 0]} house={1}>
        <Mid v={v} m={0.5} to={7} />
        {ticks('f', Math.min(5, Math.ceil(w1 * 5)))}
        {f >= l(1, 0.5) && ticks('s', 5)}
        <Ln a={O} b={w1p} w={8} color={C.amber} o={w1 > 0 ? old : 0} />
        <Walker p={f < l(1, 0) ? w1p : s1} o={f < l(2, 0) ? 1 : 0.9} />
        <Lab p={s1} t="(5, 0)" anchor="start" dx={-62 + 86 * aside} dy={-46 + 6 * aside} size={46} o={ease(f, l(0, 0.7), 10)} />
        {/* legs 3 across, 4 up */}
        <Ln a={O} b={P(3, 0)} w={7} color={ORANGE} prog={l2a} o={old} />
        <Ln a={P(3, 0)} b={s2} w={7} color={BLUE} prog={l2b} o={old} />
        <Lab p={P(1.5, 0)} t="3" dy={-34} color={ORANGE} o={l2a * old} />
        <Lab p={P(3, 2)} t="4" dx={-30} color={BLUE} o={l2b * old} />
        <Lab p={P(1.5, 2.1)} t="5" dx={52} dy={-4} o={ease(f, l(1, 0.4), 10) * old} />
        {!folding && f >= l(1, 0.5) && f < l(2, 0.25) && <Walker p={w2} />}
        {f >= l(1, 0.85) && f < l(2, 0.25) && <Lab p={s2} t="(3, 4)" dx={-20} dy={-48} size={46} anchor="end" />}
        {/* fold */}
        {folding && (
          <>
            <Ln a={O} b={P(fp[0], fp[1])} w={9} color={C.amber} o={0.9} />
            <Walker p={P(fp[0], fp[1])} />
          </>
        )}
        {/* segment between stops */}
        {f >= l(3, 0) && (
          <>
            <Ln a={s1} b={s2} w={8} color={MIDC} prog={seg} o={segO} />
            <Tick p={P(4.5, 1)} d={unit.map((x, i) => (i === 1 ? -(s2[1] - s1[1]) / Math.hypot(s2[0] - s1[0], s2[1] - s1[1]) : (s2[0] - s1[0]) / Math.hypot(s2[0] - s1[0], s2[1] - s1[1]))) as Pt} color={MIDC} o={seg * segO} />
            <Tick p={P(3.5, 3)} d={unit.map((x, i) => (i === 1 ? -(s2[1] - s1[1]) / Math.hypot(s2[0] - s1[0], s2[1] - s1[1]) : (s2[0] - s1[0]) / Math.hypot(s2[0] - s1[0], s2[1] - s1[1]))) as Pt} color={MIDC} o={seg * segO} />
            <Dot p={m} color={MIDC} o={seg} r={14} />
            <Lab p={s2} t="(3, 4)" dx={-20} dy={-48} size={46} anchor="end" />
          </>
        )}
        {f >= l(4, 0) && <Lab p={m} t="(4, 2)" dx={44} dy={44} anchor="start" size={46} color={MIDC} o={m5} />}
        {f >= l(5, 0) && (
          <>
            <Ln a={O} b={P(4, 0)} w={9} color={ORANGE} prog={leg} />
            <Ln a={P(4, 0)} b={P(4, 2)} w={9} color={BLUE} prog={leg} />
            <Lab p={P(1.5, 0)} t="4" color={ORANGE} dy={-34} o={leg} />
            <Lab p={P(4, 1)} t="2" color={BLUE} dx={-30} o={leg} />
            {[[2, 1], [6, 3]].map(([x, y], i) => (
              <g key={i} opacity={ghost}>
                <Dot p={P(x, y)} color={MIDC} r={11} />
                <Lab p={P(x, y)} t={`(${x}, ${y})`} dx={i ? -14 : 14} dy={i ? -40 : 30} size={40} anchor={i ? 'end' : 'start'} />
              </g>
            ))}
          </>
        )}
      </Fig>
      <Eq y={110} tex={'\\text{flat: } 5 \\text{ across},\\ 0 \\text{ up}'} start={l(0, 0.25)} size={52} />
      <Eq y={210} tex={'\\text{slanted: } 3 \\text{ across},\\ 4 \\text{ up}'} start={l(1, 0.2)} size={52} />
      <Eq y={300} tex={'3,\\ 4,\\ 5'} start={l(1, 0.45)} size={56} color={C.green} />
      <Chip x={PANEL} y={400} start={l(2, 0.6)} color={C.green}>same 5 steps</Chip>
      <Eq y={510} tex={'\\text{across: } \\tfrac{5+3}{2} = 4'} start={l(4, 0.1)} size={54} />
      <Eq y={610} tex={'\\text{up: } \\tfrac{0+4}{2} = 2'} start={l(4, 0.6)} size={54} />
      <Card y={720} w={700} start={l(5, 0.45)} color={MIDC} size={54}>
        <Tex tex={'\\text{across} = 2 \\times \\text{up}'} size={56} />
      </Card>
      <div style={{ display: 'none' }}>{m4}</div>
    </>
  );
};

const Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const v = C_;
  const P = mk(v);
  const a0 = ease(f, l(0, 0.3), 18), a1 = ease(f, l(1, 0.1), 22);
  return (
    <>
      <Fig v={v} id="center" w={5}>
        <Mid v={v} m={0.5} to={20} />
        <Circ v={v} k={{ c: [6, 3], r: 3, color: GREEN }} dashed />
        <Ln a={P(6, 3)} b={P(6, 0)} w={9} color={GREEN} prog={a0} />
        <RA p={P(6, 0)} d1={[0, -1]} d2={[-1, 0]} o={a0} />
        <Lab p={P(6, 1.5)} t="r" dx={32} color={GREEN} o={a0} />
        <Arrow a={P(0, -0.0)} b={P(6, 0)} color={ORANGE} prog={a1} />
        <Lab p={P(3, 0)} t="2r" dy={36} color={ORANGE} o={a1} />
        <Dot p={P(6, 3)} color={C.ink} r={12} />
      </Fig>
      <Text x={PANEL} y={170} w={900} size={60} weight={900} style={fadeUp(f, l(0, 0.1))}>
        Height of the center = <span style={{ color: GREEN }}>r</span>
      </Text>
      <Text x={PANEL} y={330} w={900} size={60} weight={900} style={fadeUp(f, l(1, 0.1))}>
        across = <span style={{ color: MIDC }}>double</span> the height = <span style={{ color: ORANGE }}>2r</span>
      </Text>
      <Eq y={540} tex={'\\text{center} = (2r,\\ r)'} start={l(1, 0.5)} size={76} color={MIDC} />
    </>
  );
};

const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const zt = ease(f, l(1, 0.05), 30);
  const v = lerpV(C_, W_, zt);
  const P = mk(v);
  const street = win(f, l(0, 0.3), l(0, 0.95)) * (1 - zt);
  const twoHalves = ease(f, l(1, 0.5), 20);
  const case1 = f >= l(2, 0) && f < l(3, 0);
  const smallProg = ease(f, l(2, 0.75), 22);
  const a1 = ease(f, l(2, 0.12), 20), a2 = ease(f, l(2, 0.3), 18);
  const case2 = f >= l(3, 0);
  const b1 = ease(f, l(3, 0.12), 24), b2 = ease(f, l(3, 0.35), 20);
  const bigProg = ease(f, l(3, 0.78), 24);
  const smallO = 1 - ease(f, l(3, 0), 10) * 0.55;
  const tw = (poly: Pt[], color: string, o: number) => <path d={`M ${poly.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} opacity={o} />;
  const far = 60;
  return (
    <>
      <Fig
        v={v}
        id="cases"
        w={5}
        hl={[0, 0, street]}
        under={
          <>
            {tw([P(0, 0), P(12, 0), P(12, 16)], ORANGE, 0.14 * twoHalves)}
            {tw([P(12, 0), P(far, 0), P(far, far * SM), P(12, 16)], BLUE, 0.1 * twoHalves)}
          </>
        }
      >
        <Mid v={v} m={0.5} to={far} />
        {f < l(2, 0) && <Circ v={v} k={{ c: [6, 3], r: 3, color: GREEN }} dashed fill={0.1} o={1 - zt} />}
        <Pt2 v={v} x={12} y={0} t="12" dx={34} dy={-30} size={46} o={ease(f, l(0, 0.3), 10)} />
        {twoHalves > 0 && <Lab p={P(6, 3)} t="?" size={62} color={ORANGE} o={twoHalves * (1 - ease(f, l(2, 0.75), 8))} />}
        {twoHalves > 0 && <Lab p={P(20, 10)} t="?" size={62} color={BLUE} o={twoHalves * (1 - ease(f, l(3, 0.78), 8))} />}
        <Circ v={v} k={SMALL} prog={smallProg} o={smallO} />
        {case1 && (
          <>
            <Arrow a={[P(0, 0)[0], v.oy + 26]} b={[P(8, 0)[0], v.oy + 26]} color={ORANGE} prog={a1} label="2r" ldy={-0} lsize={44} />
            <Arrow a={[P(8, 0)[0], v.oy + 26]} b={[P(12, 0)[0], v.oy + 26]} color={BLUE} prog={a2} label="r" ldy={-0} lsize={44} />
            <Dot p={P(8, 0)} color={C.ink} o={smallProg > 0.9 ? 1 : 0} />
            <Dot p={P(12, 4)} color={C.ink} o={smallProg > 0.9 ? 1 : 0} />
            <Dot p={P(4.8, 6.4)} color={C.ink} o={smallProg > 0.9 ? 1 : 0} />
          </>
        )}
        {case2 && (
          <>
            <Arrow a={[P(0, 0)[0], v.oy + 26]} b={[P(24, 0)[0], v.oy + 26]} color={ORANGE} prog={b1} label="2r" ldy={-0} lsize={44} />
            <Arrow a={[P(24, 0)[0], v.oy + 54]} b={[P(12, 0)[0], v.oy + 54]} color={BLUE} prog={b2} label="r" ldy={-0} lsize={44} />
            <Circ v={v} k={BIG} prog={bigProg} />
          </>
        )}
      </Fig>
      <Text x={PANEL} y={110} w={900} size={56} weight={900} style={{ ...fadeUp(f, l(0, 0.1)), opacity: ease(f, l(0, 0.1), 12) * (1 - ease(f, l(2, 0), 6)) }}>
        center to the street = <span style={{ color: GREEN }}>r</span>
      </Text>
      <Text x={PANEL} y={250} w={900} size={56} weight={900} style={{ ...fadeUp(f, l(1, 0.3)), opacity: ease(f, l(1, 0.3), 12) * (1 - ease(f, l(2, 0), 6)) }}>
        <span style={{ color: ORANGE }}>left</span> of the street, or <span style={{ color: BLUE }}>right</span>?
      </Text>
      {f < l(3, 0) ? (
        <>
          <Chip x={PANEL} y={110} start={l(2, 0.05)} color={ORANGE}>left side</Chip>
          <Eq y={250} tex={'2r + r = 12'} start={l(2, 0.4)} />
          <Eq y={370} tex={'3r = 12'} start={l(2, 0.62)} />
          <Eq y={490} tex={'r = 4'} start={l(2, 0.82)} color={OK} />
        </>
      ) : (
        <>
          <Chip x={PANEL} y={110} start={l(3, 0.05)} color={BLUE}>right side</Chip>
          <Eq y={250} tex={'2r - r = 12'} start={l(3, 0.4)} />
          <Eq y={370} tex={'r = 12'} start={l(3, 0.78)} color={OK} />
        </>
      )}
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const v = W_;
  const P = mk(v);
  const pulse = (a: number) => 1 + 0.5 * win(f, a, a + 22);
  const ext = ease(f, l(0, 0.6), 20);
  const last = scene.lines[2];
  const lit = f >= l(2, 0.82);
  const chip = (c: string, i: number) => (
    <div key={c} style={{ background: lit && i === 4 ? '#dcfce7' : C.card, border: `4px solid ${lit && i === 4 ? OK : C.line}`, borderRadius: 18, padding: '10px 26px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
    </div>
  );
  const heads: [Pt, Pt][] = [[P(37, 0), [1, 0]], [P(18.75, 25), [0.6, -0.8]], [P(12, 25.5), [0, -1]]];
  return (
    <>
      <Fig v={v} id="solans" w={5}>
        <Mid v={v} m={0.5} to={60} />
        <Circ v={v} k={SMALL} />
        <Circ v={v} k={BIG} />
        {[P(24, 0), P(12, 12), P(14.4, 19.2)].map((p, i) => <Dot key={i} p={p} color={C.ink} r={10 * pulse(l(0, 0.1 + i * 0.22))} />)}
        {heads.map(([p, d], i) => (
          <path key={i} d={`M ${p[0]} ${p[1]} L ${p[0] - d[0] * 30 - d[1] * 16} ${p[1] - d[1] * 30 + d[0] * 16} L ${p[0] - d[0] * 30 + d[1] * 16} ${p[1] - d[1] * 30 - d[0] * 16} Z`} fill={ROAD} opacity={ext} />
        ))}
      </Fig>
      <Chip x={PANEL} y={110} start={l(1, 0.1)} color={OK}><Tex tex={'\\text{left: } r = 4\\ \\checkmark'} size={52} color={OK} /></Chip>
      <Chip x={PANEL} y={240} start={l(1, 0.4)} color={OK}><Tex tex={'\\text{right: } r = 12\\ \\checkmark'} size={52} color={OK} /></Chip>
      <Eq y={400} tex={'4 + 12 = 16'} start={l(2, 0.2)} size={82} color={OK} />
      <div style={{ position: 'absolute', left: PANEL, top: 510, display: 'flex', gap: 18, opacity: ease(f, l(2, 0.3), 10) }}>{CHOICES.map(chip)}</div>
      <Answer x={1740} y={770} value="16" start={last.from + last.frames - 20} chime={CHIME} />
    </>
  );
};

// ---------- solution 2 ----------
const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const v = N_;
  const P = mk(v);
  const tri = ease(f, l(0, 0.3), 20);
  const insetO = ease(f, l(3, 0.2), 14);
  return (
    <>
      <Fig v={v} id="setup" w={5} under={<path d={`M ${P(0, 0).join(' ')} L ${P(12, 0).join(' ')} L ${P(12, 16).join(' ')} Z`} fill={GREEN} opacity={0.16 * tri} />}>
        <Lab p={P(6, 0)} t="12" dy={-36} color={ORANGE} o={ease(f, l(1, 0.1), 10)} />
        <Lab p={P(12, 8)} t="16" dx={50} color={BLUE} o={ease(f, l(1, 0.65), 10)} />
        <Lab p={P(6, 8.6)} t="20" dx={-26} dy={-26} anchor="end" color={C.ink} o={ease(f, l(2, 0.55), 10)} size={56} />
      </Fig>
      <Eq y={110} tex={'\\text{street: } \\tfrac43 \\times 12 = 16'} start={l(1, 0.4)} size={54} />
      <Eq y={240} tex={'3,\\ 4,\\ 5 \\ \\times 4 \\ \\to\\ 12,\\ 16,\\ 20'} start={l(2, 0.2)} size={54} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: insetO }}>
        <circle cx={1350} cy={640} r={100} fill={GREEN} opacity={0.15} />
        <circle cx={1350} cy={640} r={100} fill="none" stroke={GREEN} strokeWidth={8} />
        {[-1, 1].map((k) => {
          const T: Pt = [1320.6, 640 + 95.6 * k]; // true touch point: verify.py checks it
          return (
            <g key={k}>
              <Ln a={[1350, 640]} b={T} w={6} color={GREEN} />
              <RA p={T} d1={[0.294, -0.956 * k]} d2={[-0.956, -0.294 * k]} />
              <Ln a={[1010, 640]} b={T} w={9} color={ORANGE} />
              <Tick p={[1165.3, 640 + 47.8 * k]} d={[0.956, 0.294 * k]} color={C.ink} len={18} />
              <Dot p={T} color={C.ink} r={12} />
            </g>
          );
        })}
        <Dot p={[1010, 640]} color={C.ink} r={12} />
        <Lab p={[1580, 640]} t="equal!" size={60} color={ORANGE} anchor="start" />
      </svg>
    </>
  );
};

const In: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const v = N_;
  const P = mk(v);
  const sq = ease(f, l(0, 0.3), 16);
  const piece = ease(f, l(1, 0.2), 18), piece2 = ease(f, l(1, 0.5), 18);
  const tw1 = ease(f, l(2, 0.1), 18), tw2 = ease(f, l(2, 0.3), 18);
  const slant = (a: number): Pt => P(a, a * SM);
  const d: Pt = [0.6, -0.8];
  return (
    <>
      <Fig v={v} id="in" w={5} under={<path d={`M ${P(8, 0).join(' ')} L ${P(12, 0).join(' ')} L ${P(12, 4).join(' ')} L ${P(8, 4).join(' ')} Z`} fill={GREEN} opacity={0.2 * sq} />}>
        <Circ v={v} k={SMALL} />
        <Lab p={P(10, 0)} t="r" dy={-30} color={GREEN} size={46} o={sq} />
        <Lab p={P(12, 2)} t="r" dx={-30} color={GREEN} size={46} o={sq} />
        <Lab p={P(10, 4)} t="r" dy={-28} color={GREEN} size={46} o={sq} />
        <Lab p={P(8, 2)} t="r" dx={-30} color={GREEN} size={46} o={sq} />
        <Ln a={P(0, 0)} b={P(8, 0)} w={14} color={ORANGE} prog={piece} />
        <Ln a={P(12, 4)} b={P(12, 16)} w={14} color={BLUE} prog={piece2} />
        <Lab p={P(3.3, 0)} t="12 − r" dy={-34} color={ORANGE} o={piece} size={44} />
        <Lab p={P(12, 10)} t="16 − r" dx={50} anchor="start" color={BLUE} o={piece2} />
        <Ln a={P(0, 0)} b={slant(4.8)} w={14} color={ORANGE} prog={tw1} />
        <Ln a={slant(4.8)} b={slant(12)} w={14} color={BLUE} prog={tw2} />
        <Dot p={P(4.8, 6.4)} color={C.ink} o={tw1} />
        <Tick p={P(2.4, 3.2)} d={[0.6, -0.8]} color={ORANGE} o={tw1} />
        <Tick p={P(8.4, 11.2)} d={[0.6, -0.8]} color={BLUE} o={tw2} n={2} />
        <Tick p={P(4, 0)} d={[1, 0]} color={ORANGE} o={tw1} />
        <Tick p={P(12, 10)} d={[0, -1]} color={BLUE} o={tw2} n={2} />
        <Lab p={P(3.9, 5.2)} t="12 − r" dx={-22} dy={0} anchor="end" color={ORANGE} o={tw1} size={44} />
        <Lab p={P(8.4, 11.2)} t="16 − r" dx={-26} dy={-10} anchor="end" color={BLUE} o={tw2} size={44} />
        <div style={{ display: 'none' }}>{d[0]}</div>
      </Fig>
      <Eq y={110} tex={'(12 - r) + (16 - r) = 20'} start={l(2, 0.55)} size={58} />
      <Eq y={260} tex={'28 - 2r = 20'} start={l(3, 0.2)} />
      <Eq y={380} tex={'2r = 8'} start={l(3, 0.5)} />
      <Eq y={500} tex={'r = 4'} start={l(3, 0.78)} color={OK} size={72} />
    </>
  );
};

const Out: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const v = W_;
  const P = mk(v);
  const sq = ease(f, l(0, 0.25), 16);
  const p0 = ease(f, l(0, 0.55), 20);
  const p1 = ease(f, l(1, 0.1), 16), p2 = ease(f, l(1, 0.45), 16);
  const s0 = ease(f, l(2, 0.1), 22), s1 = ease(f, l(2, 0.5), 18);
  const slant = (a: number): Pt => P(a * 0.6, a * 0.8);
  const compare = ease(f, l(5, 0.3), 14);
  const eo = 1 - ease(f, l(5, 0.2), 10);
  return (
    <>
      <Fig v={v} id="out" w={5} under={<path d={`M ${P(12, 0).join(' ')} L ${P(24, 0).join(' ')} L ${P(24, 12).join(' ')} L ${P(12, 12).join(' ')} Z`} fill={C.violet} opacity={0.14 * sq} />}>
        <Circ v={v} k={BIG} />
        <Lab p={P(18, 0)} t="r" dy={-30} color={C.violet} size={44} o={sq} />
        <Lab p={P(24, 6)} t="r" dx={-30} color={C.violet} size={44} o={sq} />
        <Ln a={[P(0, 0)[0], v.oy + 26]} b={[P(24, 0)[0], v.oy + 26]} w={13} color={ORANGE} prog={p0} />
        <Lab p={P(12, 0)} t="12 + r" dy={64} color={ORANGE} size={44} o={p0} />
        <Ln a={P(12, 0)} b={P(12, 12)} w={13} color={C.violet} prog={p1} />
        <Ln a={P(12, 12)} b={P(12, 16)} w={13} color={BLUE} prog={p2} />
        <Lab p={P(12, 6)} t="r" dx={-30} anchor="end" color={C.violet} o={p1} size={44} />
        <Ln a={P(0, 0)} b={P(12, 16)} w={13} color={ORANGE} prog={s0} />
        <Ln a={P(12, 16)} b={P(14.4, 19.2)} w={13} color={BLUE} prog={s1} />
        <Lab p={slant(10)} t="20" dx={-30} anchor="end" dy={-14} color={ORANGE} size={46} o={s0} />
        <Lab p={P(13.2, 17.6)} t="16 − r" dx={-60} anchor="end" color={BLUE} o={s1} size={44} />
        <Tick p={P(13.2, 17.6)} d={[0.6, -0.8]} color={BLUE} o={s1} n={2} />
        <Tick p={P(12, 14)} d={[0, -1]} color={BLUE} o={s1} n={2} />
        <Dot p={P(14.4, 19.2)} o={s1} />
        <Dot p={P(24, 0)} o={p0} />
        <Lab p={P(12, 14)} t="16 − r" dx={24} anchor="start" color={BLUE} o={p2} size={44} />
      </Fig>
      <Eq y={100} tex={'12 + r = 20 + (16 - r)'} start={l(3, 0.15)} size={54} o={eo} />
      <Eq y={210} tex={'12 + r = 36 - r'} start={l(3, 0.6)} o={eo} />
      <Eq y={330} tex={'2r = 24'} start={l(4, 0.15)} o={eo} />
      <Eq y={440} tex={'r = 12'} start={l(4, 0.4)} color={OK} size={72} o={eo} />
      <Eq y={560} tex={'4 + 12 = 16\\ \\checkmark'} start={l(4, 0.7)} color={OK} size={72} o={eo} />
      <Card y={150} start={l(5, 0.3)} w={880} size={52} color={MIDC}>Know the <b>angle</b> → middle line</Card>
      <Card y={340} start={l(5, 0.5)} w={880} size={52} color={GREEN}>Know all <b>three sides</b> → equal tangents</Card>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const v = W_;
  const P = mk(v);
  const gS = 1 - ease(f, l(0, 0.55), 12) * 0.6;
  const aOn = ease(f, l(0, 0.1), 12), dOn = ease(f, l(0, 0.55), 12);
  const cOn = ease(f, l(2, 0.3), 24);
  const cx = P(6, 8);
  const hits = ease(f, l(3, 0.2), 12);
  const cards = [l(0, 0.1), l(0, 0.55), l(1, 0.1), l(2, 0.1)];
  const show = f < l(1, 0) ? 0 : f < l(2, 0) ? 1 : 2;
  void show;
  const xs: [number, number][] = [[0, 0], [12, 0], [12, 16]];
  return (
    <>
      <Fig v={v} id="traps" w={5} labs={0}>
        <Circ v={v} k={SMALL} dashed o={0.3 + 0.7 * ease(f, l(0, 0.1), 10) * (1 - 0.5 * dOn)} color={aOn > 0 && dOn < 0.5 ? GREEN : '#9ca3af'} />
        <Circ v={v} k={BIG} dashed o={0.3 + 0.7 * dOn * gS} color={dOn > 0.5 ? C.violet : '#9ca3af'} />
        {cOn > 0 && (
          <circle cx={cx[0]} cy={cx[1]} r={220 * cOn} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="20 12" opacity={cOn} />
        )}
        {xs.map(([x, y], i) => <Dot key={i} p={P(x, y)} color={RED} r={14} o={hits} />)}
      </Fig>
      <Card y={100} start={cards[0]} color={RED} size={50}><Tex tex={'\\text{A: }4\\ \\text{only}'} size={54} />{' '}<span style={{ color: C.muted }}>(just the small pond)</span></Card>
      <Card y={240} start={cards[1]} color={RED} size={50}><Tex tex={'\\text{D: }12\\ \\text{only}'} size={54} />{' '}<span style={{ color: C.muted }}>(just the big pond)</span></Card>
      <Card y={380} start={cards[2]} color={RED} size={50}><Tex tex={'\\text{B: }(4+12)\\div 2 = 8'} size={54} /></Card>
      <Card y={520} start={cards[3]} color={RED} size={50}><Tex tex={'\\text{C: }20 \\div 2 = 10'} size={54} /></Card>
      <Text x={PANEL} y={680} w={900} size={48} weight={800} color={RED} style={fadeUp(f, l(3, 0.15))}>
        This circle crosses the roads at the corners: it touches none of them.
      </Text>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        <g opacity={ease(f, l(1, 0.5), 12)}>
          <Ln a={[1350, 440]} b={[1436, 428]} w={9} color={RED} prog={1} />
        </g>
      </svg>
    </>
  );
};

// ---------- variant ----------
const VS = 3 / 4;
const VFig: React.FC<{ id: string; s?: number; children?: React.ReactNode; labs?: number; hl?: [number, number, number] }> = ({ id, s = VS, children, labs = 1, hl }) => (
  <Fig v={V_} id={id} s={s} region={1} labs={0} hl={hl}>
    {labs > 0 && (
      <>
        <Lab p={[V_.ox + 130, V_.oy - 36]} t="y = 0" size={46} />
        <Lab p={mk(V_)(8, 8 * s)} t={s === VS ? 'y = 3/4 x' : 'y = 4/3 x'} size={46} anchor="end" dx={-26} dy={-26} />
        <Lab p={mk(V_)(12, 12 * s + 3.4)} t="x = 12" size={46} anchor="end" dx={-26} />
      </>
    )}
    {children}
  </Fig>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const sw = ease(f, l(0, 0.25), 36);
  const s = SM + (VS - SM) * sw;
  const [pc, pc1] = [ease(f, l(0, 0.08), 14), 1];
  void pc1;
  return (
    <>
      <VFig id="variant" s={s} labs={pc}>
        <Lab p={[0, 0]} t="" />
      </VFig>
      <Chip x={PANEL} y={130} start={l(0, 0.5)}><Tex tex={'y = \\tfrac34 x'} size={54} /></Chip>
      <Card y={310} w={900} start={l(1, 0.1)} color={C.violet} size={56}>
        <Mark on={l(1, 0.35)}>Sum of all possible radii</Mark> = ?
      </Card>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const t = ease(f, l(2, 0.0), 24);
  const inS = f < l(2, 0);
  const v = lerpV(S_, V_, t);
  const P = mk(v);
  const O = P(0, 0);
  const walk = ease(f, l(0, 0.25), 30);
  const s1 = P(5, 0), s2 = P(4, 3);
  const half = ease(f, l(1, 0.15), 14);
  const aside = ease(f, l(1, 0), 12); // (5, 0) steps off the segment
  const a1 = ease(f, l(2, 0.18), 20), a2 = ease(f, l(2, 0.45), 18);
  const smallP = ease(f, l(2, 0.75), 22);
  const b1 = ease(f, l(3, 0.1), 22), b2 = ease(f, l(3, 0.35), 20);
  const bigP = ease(f, l(3, 0.78), 22);
  const last = scene.lines[4];
  const tk = (dir: 'f' | 's') => [1, 2, 3, 4, 5].map((k) => <Tick key={dir + k} p={dir === 'f' ? P(k, 0) : P(0.8 * k, 0.6 * k)} d={dir === 'f' ? [1, 0] : [0.8, -0.6]} len={14} o={1 - t} />);
  const w1: Pt = [O[0] + (s1[0] - O[0]) * walk, O[1]], w2: Pt = [O[0] + (s2[0] - O[0]) * walk, O[1] + (s2[1] - O[1]) * walk];
  return (
    <>
      <Fig v={v} id="vsol" s={VS} w={5} region={t}>
        <Mid v={v} m={1 / 3} to={60} o={ease(f, l(1, 0.1), 14)} />
        {inS && (
          <>
            {tk('f')}{tk('s')}
            <Ln a={O} b={w1} w={8} color={C.amber} o={walk > 0 ? 1 : 0} />
            <Ln a={O} b={w2} w={8} color={C.amber} o={walk > 0 ? 1 : 0} />
            <Walker p={w1} /><Walker p={w2} />
            <Lab p={s1} t="(5, 0)" anchor="start" dx={-59 + 83 * aside} dy={-46 + 6 * aside} size={44} o={ease(f, l(0, 0.75), 10)} />
            <Lab p={s2} t="(4, 3)" dx={-20} dy={-48} size={44} anchor="end" o={ease(f, l(0, 0.75), 10)} />
            <Ln a={s1} b={s2} w={7} color={MIDC} prog={half} />
            <Dot p={P(4.5, 1.5)} color={MIDC} r={14} o={half} />
            <Lab p={P(4.5, 1.5)} t="(4½, 1½)" dx={44} dy={44} anchor="start" size={44} color={MIDC} o={half} />
          </>
        )}
        {f >= l(2, 0) && f < l(3, 0) && (
          <>
            <Arrow a={[P(0, 0)[0], v.oy + 26]} b={[P(9, 0)[0], v.oy + 26]} color={ORANGE} prog={a1} label="3r" ldy={0} lsize={42} />
            <Arrow a={[P(9, 0)[0], v.oy + 26]} b={[P(12, 0)[0], v.oy + 26]} color={BLUE} prog={a2} label="r" ldy={0} lsize={42} />
            <Circ v={v} k={VSMALL} prog={smallP} />
          </>
        )}
        {f >= l(3, 0) && (
          <>
            <Arrow a={[P(0, 0)[0], v.oy + 26]} b={[P(18, 0)[0], v.oy + 26]} color={ORANGE} prog={b1} label="3r" ldy={0} lsize={42} />
            <Arrow a={[P(18, 0)[0], v.oy + 54]} b={[P(12, 0)[0], v.oy + 54]} color={BLUE} prog={b2} label="r" ldy={0} lsize={42} />
            <Circ v={v} k={VSMALL} o={0.45} />
            <Circ v={v} k={VBIG} prog={bigP} />
          </>
        )}
      </Fig>
      <Eq y={110} tex={'4 \\text{ across},\\ 3 \\text{ up}'} start={l(0, 0.3)} size={54} />
      <Eq y={220} tex={'\\text{across} = 3 \\times \\text{up}'} start={l(1, 0.5)} size={54} color={MIDC} />
      {f >= l(2, 0) && f < l(3, 0) && (
        <>
          <Eq y={330} tex={'3r + r = 12'} start={l(2, 0.35)} />
          <Eq y={440} tex={'4r = 12'} start={l(2, 0.55)} />
          <Eq y={550} tex={'r = 3'} start={l(2, 0.78)} color={OK} />
        </>
      )}
      {f >= l(3, 0) && (
        <>
          <Eq y={330} tex={'3r - r = 12'} start={l(3, 0.35)} />
          <Eq y={440} tex={'2r = 12'} start={l(3, 0.6)} />
          <Chip x={1250} y={550} start={l(3, 0)} color={OK}>left: r = 3</Chip>
          <Eq y={550} tex={'r = 6'} start={l(3, 0.82)} color={OK} />
        </>
      )}
      {f >= l(4, 0) && <Eq y={680} tex={'3 + 6 = 9'} start={l(4, 0.1)} size={82} color={OK} />}
      <Answer x={1700} y={760} value="9" start={last.from + last.frames - 20} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, a = 0) => at(scene, i, a);
  const v = W_;
  const P = mk(v);
  const mid = ease(f, l(0, 0.1), 40);
  const left = win(f, l(1, 0.05), l(1, 0.45)), right = win(f, l(1, 0.5), l(1, 0.95));
  const tw = (poly: Pt[], color: string, o: number) => <path d={`M ${poly.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} opacity={o} />;
  return (
    <>
      <Fig v={v} id="recap" w={5} under={<>{tw([P(0, 0), P(12, 0), P(12, 16)], ORANGE, 0.25 * left)}{tw([P(12, 0), P(60, 0), P(60, 80), P(12, 16)], BLUE, 0.2 * right)}</>}>
        <Mid v={v} m={0.5} prog={mid} to={60} />
        <Circ v={v} k={SMALL} />
        <Circ v={v} k={BIG} />
        <Dot p={P(8, 4)} color={MIDC} r={12} />
        <Dot p={P(24, 12)} color={MIDC} r={12} />
      </Fig>
      <Card y={170} start={l(0, 0.1)} color={MIDC} size={54}>Two lines cross → center on the <b>angle’s middle line</b></Card>
      <Card y={430} start={l(1, 0.1)} color={ORANGE} size={54}>Check <b>both sides</b> of the third line</Card>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-middle': Middle,
  'sol1-slope': Slope,
  'sol1-center': Center,
  'sol1-cases': Cases,
  'sol1-answer': SolAnswer,
  'sol2-setup': Setup,
  'sol2-in': In,
  'sol2-out': Out,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the roads and the town, a loose "?" pond that touches nothing, the street's 12. No middle line, no second pond, no radii.
export const Thumb: React.FC = () => {
  const v: V = { ox: 70, oy: 520, u: 30 };
  const P = mk(v);
  const O = P(0, 0);
  const [cx, cy] = P(...LOOSE.c);
  const seg = (a: Pt, b: Pt, w: number, color: string) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Where does', <span key="j">it <span style={{ color: RED }}>fit?</span></span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <defs><clipPath id="tclip"><rect x={0} y={0} width={680} height={640} rx={20} /></clipPath></defs>
        <g clipPath="url(#tclip)">
          {seg(P(-1, 0), P(30, 0), 16, ROAD)}
          {seg(O, P(17, 17 * SM), 16, ROAD)}
          {seg(P(12, -4), P(12, 24), 16, STREET)}
          <circle cx={cx} cy={cy} r={LOOSE.r * v.u} fill={C.blue} opacity={0.35} />
          <circle cx={cx} cy={cy} r={LOOSE.r * v.u} fill="none" stroke={C.blue} strokeWidth={9} strokeDasharray="22 14" />
          <text x={cx} y={cy} fontFamily={NUNITO} fontWeight={900} fontSize={96} fill="#fff" textAnchor="middle" dominantBaseline="middle">?</text>
          <g transform={`translate(${O[0] - 20} ${O[1] - 90}) scale(1.6)`}>
            <path d="M 0 22 L 26 0 L 52 22 L 52 52 L 0 52 Z" fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
            <rect x={20} y={30} width={12} height={22} fill={C.ink} />
          </g>
          <text x={P(12, 0)[0]} y={O[1] + 70} fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={C.ink} textAnchor="middle" stroke="#fff" strokeWidth={10} paintOrder="stroke">12</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};

void fadeTo;
