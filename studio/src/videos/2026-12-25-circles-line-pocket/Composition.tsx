import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-circles-line-pocket';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const R3 = Math.sqrt(3);
const D2R = Math.PI / 180;
const TEAL = '#14a3a3';
const AMB = '#f59f0a';
const AMBD = '#d98200';
const PUR = '#7b61ff';
const PX = 990; // left edge of the right-hand panel

// ---------- geometry (brief.md): maths units, y up, floor y = 0 ----------
type V = { s: number; ox: number; oy: number };
const FULL: V = { s: 54, ox: 170, oy: 830 };
const INTRO: V = { ...FULL, ox: 665 };
const ZOOM: V = { s: 95, ox: 215, oy: 825 };
const FLIP: V = { s: 75, ox: 215, oy: 670 };
const TIP: V = { s: 78, ox: 330, oy: 800 };
const mixV = (a: V, b: V, t: number): V => ({ s: a.s + (b.s - a.s) * t, ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t });
const S = (v: V) => (p: Pt): Pt => [v.ox + p[0] * v.s, v.oy - p[1] * v.s];
const O1: Pt = [0, 2];
const O2: Pt = [4 * R3, 6];
const T1: Pt = [0, 0];
const T2: Pt = [4 * R3, 0];
const K: Pt = [R3, 3];
const PP: Pt = [4 * R3, 2];
const FF: Pt = [4 * R3, -2];
const VV: Pt = [-2 * R3, 0];
const J = (p: Pt) => `${p[0]} ${p[1]}`;
const dirS = (deg: number): Pt => [Math.cos(deg * D2R), -Math.sin(deg * D2R)]; // screen direction of a maths angle
const offs = (p: Pt, deg: number, r: number): Pt => [p[0] + r * Math.cos(deg * D2R), p[1] - r * Math.sin(deg * D2R)];

const gapD = (v: V) => {
  const s = S(v);
  return `M ${J(s(T1))} L ${J(s(T2))} A ${6 * v.s} ${6 * v.s} 0 0 1 ${J(s(K))} A ${2 * v.s} ${2 * v.s} 0 0 1 ${J(s(T1))} Z`;
};
const bigD = (v: V) => {
  const s = S(v);
  return `M ${J(s(O2))} L ${J(s(T2))} A ${6 * v.s} ${6 * v.s} 0 0 1 ${J(s(K))} Z`;
};
const smallD = (v: V) => {
  const s = S(v);
  return `M ${J(s(O1))} L ${J(s(K))} A ${2 * v.s} ${2 * v.s} 0 0 1 ${J(s(T1))} Z`;
};
const halfD = (v: V) => {
  const s = S(v);
  return `M ${J(s([0, 4]))} A ${2 * v.s} ${2 * v.s} 0 0 0 ${J(s([0, 0]))} Z`;
};
const trapD = (v: V) => {
  const s = S(v);
  return `M ${[T1, T2, O2, O1].map((p) => J(s(p))).join(' L ')} Z`;
};
const polyD = (v: V, ps: Pt[]) => `M ${ps.map((p) => J(S(v)(p))).join(' L ')} Z`;

// ---------- drawing pieces ----------
const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; op?: number }> = ({ p, text, color = C.ink, size = 52, op = 1 }) =>
  op <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke="#fff" strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );
const Ln: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; p?: number; op?: number; dash?: string }> = ({ a, b, color = C.ink, w = 8, p = 1, op = 1, dash }) => {
  if (op <= 0 || p <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};
const Dot: React.FC<{ p: Pt; color?: string; r?: number; op?: number }> = ({ p, color = C.ink, r = 11, op = 1 }) => (op <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={op} />);
/** Right-angle square at p between maths directions a1 and a2. */
const RA: React.FC<{ p: Pt; a1: number; a2: number; size?: number; op?: number; color?: string }> = ({ p, a1, a2, size = 38, op = 1, color = C.ink }) => {
  if (op <= 0) return null;
  const d1 = dirS(a1);
  const d2 = dirS(a2);
  const q = (x: number, y: number): Pt => [p[0] + x * size, p[1] + y * size];
  return <path d={`M ${J(q(d1[0], d1[1]))} L ${J(q(d1[0] + d2[0], d1[1] + d2[1]))} L ${J(q(d2[0], d2[1]))}`} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" opacity={op} />;
};
/** Angle arc around p from maths angle a1 to a2 (counter-clockwise, a2 > a1), radius r px. */
const Arc: React.FC<{ p: Pt; a1: number; a2: number; r: number; color?: string; w?: number; op?: number }> = ({ p, a1, a2, r, color = C.ink, w = 7, op = 1 }) => {
  if (op <= 0) return null;
  const A = offs(p, a1, r);
  const B = offs(p, a2, r);
  return <path d={`M ${J(A)} A ${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 0 ${J(B)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} />;
};
const Cross: React.FC<{ p: Pt; op?: number; size?: number }> = ({ p, op = 1, size = 50 }) =>
  op <= 0 ? null : (
    <g stroke={C.red} strokeWidth={12} strokeLinecap="round" opacity={op}>
      <line x1={p[0] - size / 2} y1={p[1] - size / 2} x2={p[0] + size / 2} y2={p[1] + size / 2} />
      <line x1={p[0] + size / 2} y1={p[1] - size / 2} x2={p[0] - size / 2} y2={p[1] + size / 2} />
    </g>
  );

/** The two circles, the floor and the pieces. Everything optional is an opacity 0–1. */
const Fig: React.FC<{
  v: V;
  clip?: boolean;
  gap?: number; // amber fill
  trace?: number; // outline drawing progress
  big?: number;
  small?: number;
  half?: number; // left half of the small circle, purple
  floor?: number;
  glow?: number; // floor glow
  dots?: number;
  circ?: number;
  children?: React.ReactNode;
}> = ({ v, clip, gap = 0, trace = 0, big = 0, small = 0, half = 0, floor = 1, glow = 0, dots = 0, circ = 1, children }) => {
  const s = S(v);
  const o1 = s(O1);
  const o2 = s(O2);
  return (
    <>
      <defs>
        <clipPath id="figclip">
          <rect x={20} y={190} width={910} height={660} />
        </clipPath>
        <pattern id="hatchred" width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={18} height={18} fill="rgba(239,67,67,0.14)" />
          <line x1={0} y1={0} x2={0} y2={18} stroke={C.red} strokeWidth={7} />
        </pattern>
      </defs>
      <g clipPath={clip ? 'url(#figclip)' : undefined}>
        <circle cx={o1[0]} cy={o1[1]} r={2 * v.s} fill="#fff" fillOpacity={0.55 * circ} />
        <circle cx={o2[0]} cy={o2[1]} r={6 * v.s} fill="#fff" fillOpacity={0.55 * circ} />
        <path d={gapD(v)} fill={AMB} fillOpacity={0.85 * gap} />
        <path d={halfD(v)} fill={PUR} fillOpacity={0.85 * half} />
        <path d={bigD(v)} fill={TEAL} fillOpacity={0.35 * big} />
        <path d={smallD(v)} fill={PUR} fillOpacity={0.35 * small} />
        <circle cx={o1[0]} cy={o1[1]} r={2 * v.s} fill="none" stroke={PUR} strokeWidth={8} opacity={circ} />
        <circle cx={o2[0]} cy={o2[1]} r={6 * v.s} fill="none" stroke={TEAL} strokeWidth={8} opacity={circ} />
        {glow > 0 && <line x1={0} x2={1920} y1={v.oy} y2={v.oy} stroke={AMB} strokeWidth={26} opacity={0.5 * glow} />}
        <line x1={0} x2={1920} y1={v.oy} y2={v.oy} stroke={C.ink} strokeWidth={9} opacity={floor} />
        {gap > 0 && <path d={gapD(v)} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={0.9 * gap} />}
        {trace > 0 && <path d={gapD(v)} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - trace} opacity={gap > 0.5 ? 1 : 0.9} />}
        <Dot p={s(T1)} op={dots} color={C.red} />
        <Dot p={s(T2)} op={dots} color={C.red} />
        {children}
      </g>
    </>
  );
};

/** A radius drawn as an arrow from centre c at maths angle `ang`, `len` units long. */
const Rad: React.FC<{ v: V; c: Pt; ang: number; len: number; label: string; p?: number; color?: string; glow?: number; op?: number; labAt?: number }> = ({ v, c, ang, len, label, p = 1, color = C.ink, glow = 0, op = 1, labAt }) => {
  if (p <= 0 || op <= 0) return null;
  const a = S(v)(c);
  const d = dirS(ang);
  const L = len * v.s * p;
  const e: Pt = [a[0] + d[0] * L, a[1] + d[1] * L];
  const h = (deg: number): Pt => [e[0] - 26 * Math.cos((ang + deg) * D2R), e[1] + 26 * Math.sin((ang + deg) * D2R)];
  const m = (labAt ?? Math.min(len / 2, 2.4)) * v.s;
  const lp: Pt = [a[0] + d[0] * m + 40, Math.max(215, a[1] + d[1] * m)];
  return (
    <g opacity={op}>
      {glow > 0 && <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={AMB} strokeWidth={26} strokeLinecap="round" opacity={0.6 * glow} />}
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <path d={`M ${J(h(25))} L ${J(e)} L ${J(h(-25))}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      {p > 0.7 && <Lab p={lp} text={label} size={58} color={color} op={ease(p, 0.7, 0.3)} />}
    </g>
  );
};

// ---------- text pieces ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; op?: number }> = ({ y, tex, start, x = PX, size = 56, color = C.ink, op = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Tag: React.FC<{ x?: number; y: number; color: string; start: number; op?: number; size?: number; children: React.ReactNode }> = ({ x = PX, y, color, start, op = 1, size = 44, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Pill x={x} y={y} color={color} style={{ ...s, opacity: (s.opacity as number) * op, fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};
const Note: React.FC<{ x?: number; y: number; color?: string; start: number; op?: number; size?: number; children: React.ReactNode }> = ({ x = PX, y, color = C.ink, start, op = 1, size = 48, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Text x={x} y={y} w={890} size={size} weight={800} color={color} style={{ ...s, opacity: (s.opacity as number) * op, whiteSpace: 'nowrap' }}>
      {children}
    </Text>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** `Answer`'s badge without its chime, for a badge that lands mid-line. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const s = pop(useCurrentFrame(), start);
  return s > 0 ? (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  ) : null;
};
const win = (f: number, a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));

const CHOICES = ['16√3 − 22π/3', '16√3 − 20π/3', '16√3 − 6π', '16√3 − 4π/3', '32√3 − 22π/3'];
const QTEXT = 'Circles with radii 2 and 6 touch each other from outside. A line touches both circles at different points. What is the area of the region bounded by the two circles and this line?';
const Card: React.FC<{ y: number; size: number; text: string; start?: number }> = ({ y, size, text, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX - 20, top: y, width: 910, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {text}
    </div>
  );
};
const ChipGrid: React.FC<{ y: number; size: number; lit?: (i: number) => number; cols?: number; gap?: number; start?: number }> = ({ y, size, lit, cols = 2, gap = 16, start = 4 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX - 20, top: y, width: 910, display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap, ...fadeUp(f, start) }}>
      {CHOICES.map((c, i) => {
        const l = lit ? lit(i) : 0;
        return (
          <div key={i} style={{ background: l > 0.5 ? C.primarySoft : C.card, border: `4px solid ${l > 0.5 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.75, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** The pinned picture-equation: gap = trapezoid − slice − slice. */
const PinEq: React.FC<{ start: number; op?: number }> = ({ start, op = 1 }) => {
  const f = useCurrentFrame();
  const m: V = { s: 14, ox: 6, oy: 104 };
  const icon = (kids: React.ReactNode) => (
    <svg width={100} height={100} viewBox="0 0 110 110">
      {kids}
    </svg>
  );
  const sym = (t: string) => <span style={{ fontSize: 60, fontWeight: 900, color: C.muted }}>{t}</span>;
  return (
    <div style={{ position: 'absolute', left: PX, top: 92, display: 'flex', alignItems: 'center', gap: 16, ...fadeUp(f, start), opacity: ease(f, start, 14) * op }}>
      {icon(<path d={gapD(m)} fill={AMB} stroke={C.ink} strokeWidth={3} />)}
      {sym('=')}
      {icon(<path d={trapD(m)} fill="none" stroke={C.primary} strokeWidth={5} strokeLinejoin="round" />)}
      {sym('−')}
      {icon(<path d={bigD(m)} fill={TEAL} fillOpacity={0.5} stroke={TEAL} strokeWidth={3} />)}
      {sym('−')}
      {icon(<path d={smallD(m)} fill={PUR} fillOpacity={0.5} stroke={PUR} strokeWidth={3} />)}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const pg = f > l1 ? Math.sin((f - l1) / 6) ** 2 : 0;
  const gap = ease(f, at(scene, 0, 0.22), 14);
  const half = ease(f, at(scene, 0, 0.62), 14);
  const cu = ease(f, l1 + 6, 10);
  return (
    <>
      <Stage>
        <Fig v={INTRO} gap={gap * (1 - 0.4 * pg * (f < l1 + 40 ? 1 : 0))} half={half * (1 - 0.4 * (f >= l1 + 40 ? pg : 0))} />
      </Stage>
      <Pill x={1440} y={330} color={AMB} style={{ opacity: cu, fontSize: 52 }}>gap</Pill>
      <Text x={1440} y={430} w={400} size={110} weight={900} color={C.ink} style={{ opacity: cu }}>?</Text>
      <Pill x={1440} y={580} color={PUR} style={{ opacity: cu, fontSize: 52 }}>half circle</Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = mixV(INTRO, FULL, ease(f, 0, 22));
  const gap = Math.max(ease(f, at(scene, 2, 0.15), 14), 1 - ease(f, 0, 14));
  const half = 1 - ease(f, 4, 16);
  const tr = ease(f, at(scene, 2, 0.1), 40);
  const lit = (i: number) => (f >= [at(scene, 3, 0.2), at(scene, 4, 0.1), at(scene, 4, 0.6), at(scene, 5, 0.1), at(scene, 5, 0.6)][i] ? 1 : 0);
  return (
    <>
      <Stage>
        <Fig v={v} gap={gap} half={half} trace={gap > 0.99 ? tr : 0} glow={win(f, at(scene, 1, 0.1), at(scene, 2, 0))} dots={ease(f, at(scene, 1, 0.3), 8)}>
          <Rad v={FULL} c={O1} ang={90} len={2} label="2" p={ease(f, at(scene, 0, 0.4), 16)} />
          <Rad v={FULL} c={O2} ang={90} len={6} label="6" p={ease(f, at(scene, 0, 0.75), 20)} labAt={3} />
        </Fig>
      </Stage>
      <Card y={110} size={40} text={QTEXT} />
      <ChipGrid y={510} size={44} lit={lit} start={0} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = ease(f, at(scene, 0, 0.1), 50);
  const x0 = -300 + sh * 2300;
  const gl = ease(f, at(scene, 1, 0.1), 14) * (1 - ease(f, at(scene, 1, 0.45), 14));
  return (
    <>
      <Stage>
        <Fig v={FULL} gap={0.85} trace={ease(f, at(scene, 1, 0.5), 40)}>
          {sh > 0 && sh < 1 && <rect x={x0} y={FULL.oy - 16} width={260} height={32} rx={16} fill={AMB} opacity={0.55} />}
          <Rad v={FULL} c={O1} ang={90} len={2} label="2" glow={gl} />
          <Rad v={FULL} c={O2} ang={90} len={6} label="6" glow={gl} labAt={3} />
        </Fig>
      </Stage>
      <Tag x={PX + 30} y={150} color={PUR} start={at(scene, 1, 0.05)} size={50}>radii 2 and 6</Tag>
      <Tag x={PX + 30} y={290} color={AMBD} start={at(scene, 1, 0.55)} size={56}>Area of gap = ?</Tag>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig v={FULL} gap={0.85}>
          {variant ? (
            <>
              <Rad v={FULL} c={O1} ang={90} len={2} label="1" />
              <Rad v={FULL} c={O2} ang={90} len={6} label="3" labAt={3} />
            </>
          ) : (
            <>
              <Rad v={FULL} c={O1} ang={90} len={2} label="2" />
              <Rad v={FULL} c={O2} ang={90} len={6} label="6" labAt={3} />
            </>
          )}
        </Fig>
      </Stage>
      <Card y={95} size={28} text={variant ? VTEXT : QTEXT} />
      {!variant && <ChipGrid y={272} size={28} cols={3} gap={10} />}
      {variant && <div style={{ opacity: ease(f, 0, 10) }} />}
      {variant ? (
        <Countdown scene={scene} seconds={5} x={1440} y={540} tick={TICK} />
      ) : (
        // smaller, to fit between the chips and the two-line caption
        <div style={{ position: 'absolute', left: 1440, top: 418, transform: 'scale(0.85)', transformOrigin: '0 0' }}>
          <Countdown scene={scene} seconds={5} x={0} y={260} tick={TICK} />
        </div>
      )}
    </>
  );
};
const VTEXT = 'Now the radii are 1 and 3, and the circles still touch from outside. A line touches both, just like before. What is the area of the gap?';

const SolPlan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zt = ease(f, at(scene, 1, 0), 30);
  const v = mixV(FULL, ZOOM, zt);
  const s = S(v);
  const flash = win(f, at(scene, 0, 0.3), at(scene, 0, 0.85)) * (0.6 + 0.4 * Math.sin(f / 3));
  const swing = ease(f, at(scene, 1, 0.05), 24);
  const ang = 90 - 180 * swing;
  const ra = ease(f, at(scene, 1, 0.6), 8);
  const pO1 = ease(f, at(scene, 2, 0.1), 16);
  const pO2 = ease(f, at(scene, 2, 0.3), 20);
  const joined = ease(f, at(scene, 2, 0.7), 10);
  const trap = ease(f, at(scene, 3, 0.1), 40);
  const par = win(f, at(scene, 3, 0.55), at(scene, 3, 0.95));
  const l4 = at(scene, 4, 0);
  const chev = (p: Pt) => <path d={`M ${p[0] - 16} ${p[1] + 12} L ${p[0]} ${p[1] - 12} L ${p[0] + 16} ${p[1] + 12}`} fill="none" stroke={C.primary} strokeWidth={8} strokeLinecap="round" opacity={par} />;
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m8 = mid(s(O1), s(O2));
  return (
    <>
      <Stage>
        <Fig v={v} clip={zt > 0.02} gap={0.85} big={ease(f, l4 + 6, 14)} small={ease(f, l4 + 14, 14)}>
          {flash > 0.02 && (
            <path d={`M ${J(s(T2))} A ${6 * v.s} ${6 * v.s} 0 0 1 ${J(s(K))} A ${2 * v.s} ${2 * v.s} 0 0 1 ${J(s(T1))}`} fill="none" stroke={C.red} strokeWidth={20} strokeLinecap="round" opacity={flash * 0.8} />
          )}
          <Rad v={v} c={O1} ang={ang} len={2} label="2" />
          <Rad v={v} c={O2} ang={ang} len={6} label="6" labAt={swing > 0.5 ? 3 : 1.4} />
          <RA p={s(T1)} a1={90} a2={0} op={ra} />
          <RA p={s(T2)} a1={90} a2={180} op={ra} />
          <Ln a={s(O1)} b={s(K)} color={C.ink} w={7} p={pO1} dash="14 12" op={1 - joined} />
          <Ln a={s(O2)} b={s(K)} color={C.ink} w={7} p={pO2} dash="14 12" op={1 - joined} />
          <Ln a={s(O1)} b={s(O2)} color={C.ink} w={8} op={joined} />
          <Lab p={[m8[0] - 48, m8[1] - 36]} text="8" size={62} op={ease(f, at(scene, 2, 0.85), 10)} />
          {trap > 0 && <path d={trapD(v)} fill="none" stroke={C.primary} strokeWidth={11} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - trap} />}
          {chev([s(O1)[0], s(O1)[1] + 34])}
          {chev([s(O1)[0], s(O1)[1] + 64])}
          {chev([s(O2)[0], s(O2)[1] + 34])}
          {chev([s(O2)[0], s(O2)[1] + 64])}
        </Fig>
      </Stage>
      <Eq y={210} start={at(scene, 2, 0.4)} tex="2 + 6 = 8" />
      <PinEq start={l4 + 10} />
      <Tag y={420} color={C.primary} start={at(scene, 3, 0.6)} size={46}>two parallel sides</Tag>
      <Note y={520} color={C.muted} start={at(scene, 4, 0.5)} size={46}>three pieces: gap, big slice, small slice</Note>
    </>
  );
};

const SolTrapezoid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = ZOOM;
  const s = S(v);
  const l = (i: number, t = 0) => at(scene, i, t);
  const br = ease(f, l(0, 0.35), 14);
  const flat = ease(f, l(1, 0.25), 18);
  const split = ease(f, l(1, 0.45), 10);
  const tri = ease(f, l(2, 0.1), 16);
  const w = f >= l(4, 0.5);
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const hyp = mid(s(O1), s(O2));
  const flatMid = mid(s(O1), s(PP));
  return (
    <>
      <Stage>
        <Fig v={v} clip gap={0.85} big={0.18} small={0.18}>
          <path d={trapD(v)} fill="none" stroke={C.primary} strokeWidth={11} strokeLinejoin="round" />
          <path d={polyD(v, [O1, PP, O2])} fill={C.primary} fillOpacity={0.2 * tri} />
          <Ln a={s(O1)} b={s(PP)} color={C.ink} w={8} p={flat} />
          <Ln a={s(O1)} b={s(O2)} color={C.ink} w={8} op={tri} />
          <Ln a={s(T1)} b={s(T2)} color={C.red} w={14} op={br} />
          <Lab p={[s(T1)[0] + 330, s(T1)[1] - 48]} text={w ? '4√3' : '?'} color={AMBD} size={56} op={br} />
          <Lab p={[s(O1)[0] + 40, mid(s(O1), s(T1))[1]]} text="2" size={56} op={1} />
          <Lab p={[s(O2)[0] + 34, mid(s(O2), s(T2))[1] + 24]} text="6" size={56} op={1 - split} />
          <Lab p={[s(PP)[0] + 30, mid(s(PP), s(T2))[1]]} text="2" size={56} op={split} />
          <Lab p={[s(PP)[0] + 30, mid(s(O2), s(PP))[1]]} text="4" size={56} op={split} />
          <RA p={s(PP)} a1={90} a2={180} op={ease(f, l(2, 0.3), 8)} />
          <Lab p={[hyp[0] - 46, hyp[1] - 36]} text="8" size={58} op={ease(f, l(2, 0.55), 10)} />
          <Lab p={[flatMid[0], flatMid[1] + 48]} text={w ? '4√3' : '?'} color={w ? C.ink : C.red} size={54} op={ease(f, l(2, 0.5), 10)} />
        </Fig>
      </Stage>
      <PinEq start={0} />
      <Eq y={240} start={l(1, 0.7)} tex="6 - 2 = 4" />
      <Eq y={335} start={l(3, 0.45)} tex="8^2 - 4^2 = 64 - 16 = 48" />
      <Eq y={430} start={l(4, 0.3)} tex="48 = 16 \times 3" />
      <Eq y={525} start={l(4, 0.6)} tex="\sqrt{48} = 4\sqrt{3}" color={C.primary} />
      <Eq y={620} start={l(5, 0.2)} tex="(2 + 6)/2 = 4" />
      <Eq y={715} start={l(5, 0.5)} tex="4 \times 4\sqrt{3} = 16\sqrt{3}" color={C.primary} />
      <Tag y={245} x={PX + 360} color={C.primary} start={l(5, 0.78)} size={42}>trapezoid = 16√3</Tag>
    </>
  );
};

const SolSlices: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = mixV(ZOOM, FLIP, ease(f, 0, 24));
  const s = S(v);
  const hinge = ease(f, l(1, 0.05), 30);
  const th = Math.PI * hinge;
  const cp: Pt = [O2[0], 2 + 4 * Math.cos(th)];
  const copy = f >= l(1, 0.02) && f < l(3, 0.75);
  const copyOp = f < l(3, 0.45) ? 1 : 1 - ease(f, l(3, 0.45), 14);
  const dimNow = f >= l(1, 0) ? 1 - 0.7 * ease(f, l(1, 0), 10) * (f < l(3, 0.45) ? 1 : 1 - ease(f, l(3, 0.45), 14)) : 1;
  const pulse = win(f, l(0, 0.5), l(0, 0.9)) * 0.5;
  const equ = ease(f, l(1, 0.75), 12);
  const a60 = ease(f, l(2, 0.25), 10);
  const a30 = ease(f, l(3, 0.25), 10);
  const a120 = ease(f, l(4, 0.55), 10);
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const o1 = s(O1);
  const o2 = s(O2);
  const fS = s(FF);
  const pS = s(PP);
  return (
    <>
      <Stage>
        <Fig v={v} clip gap={0.85 * dimNow} floor={dimNow} big={0.3} small={0.3}>
          <path d={trapD(v)} fill="none" stroke={C.primary} strokeWidth={9} opacity={0.5} strokeLinejoin="round" />
          <path d={polyD(v, [O1, PP, O2])} fill={C.primary} fillOpacity={0.18 + pulse} />
          <Ln a={o1} b={pS} w={8} />
          <Ln a={o1} b={o2} w={8} />
          <Ln a={pS} b={o2} w={8} />
          {copy && (
            <g opacity={copyOp}>
              <path d={polyD(v, [O1, PP, cp])} fill={AMB} fillOpacity={0.25} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" strokeDasharray={hinge < 0.99 ? '12 10' : undefined} />
            </g>
          )}
          {/* "?" arcs in the two slices, then the angles */}
          <Arc p={o2} a1={210} a2={270} r={1.5 * v.s} color={TEAL} op={1} />
          <Arc p={o1} a1={-90} a2={30} r={1.1 * v.s} color={PUR} op={1} />
          <Lab p={offs(o2, 240, 2.3 * v.s)} text={a60 > 0.5 ? '60°' : '?'} color={TEAL} size={a60 > 0.5 ? 50 : 62} />
          <Lab p={offs(o1, -48, 1.45 * v.s)} text={a120 > 0.5 ? '120°' : '?'} color={PUR} size={a120 > 0.5 ? 42 : 62} />
          <Lab p={[pS[0] + 36, mid(pS, o2)[1]]} text="4" size={56} />
          <Lab p={[mid(o1, o2)[0] - 46, mid(o1, o2)[1] - 38]} text="8" size={58} />
          {/* flip: the copy's sides */}
          <Lab p={[pS[0] + 36, mid(pS, fS)[1]]} text="4" size={56} op={ease(f, l(1, 0.55), 8) * copyOp} />
          <Lab p={[pS[0] + 36, mid(o2, fS)[1]]} text="8" size={58} op={equ * (copyOp > 0 ? 1 : 0)} />
          <Lab p={[mid(o1, fS)[0] - 46, mid(o1, fS)[1] + 40]} text="8" size={58} op={equ * copyOp} />
          {copy && <Ln a={o1} b={fS} w={8} op={copyOp * (hinge > 0.99 ? 1 : 0)} />}
          {copy && <Ln a={o2} b={fS} w={8} op={copyOp * (hinge > 0.99 ? 1 : 0)} dash="2 0" />}
          {/* 60° at three corners */}
          <Arc p={o1} a1={-30} a2={30} r={1.3 * v.s} color={C.red} op={a60 * (1 - a30) * copyOp} />
          <Lab p={offs(o1, -17, 3.1 * v.s)} text="60°" size={48} color={C.red} op={a60 * (1 - a30) * copyOp} />
          <Arc p={fS} a1={90} a2={150} r={1.3 * v.s} color={C.red} op={a60 * copyOp} />
          <Lab p={offs(fS, 120, 1.7 * v.s)} text="60°" size={48} color={C.red} op={a60 * copyOp} />
          {/* 30 + 30 */}
          <Arc p={o1} a1={0} a2={30} r={1.7 * v.s} color={C.red} op={a30} />
          <Lab p={offs(o1, 15, 3.5 * v.s)} text="30°" size={48} color={C.red} op={a30} />
          <Arc p={o1} a1={-30} a2={0} r={1.7 * v.s} color={C.red} op={a30 * copyOp} />
          <Lab p={offs(o1, -15, 3.5 * v.s)} text="30°" size={48} color={C.red} op={a30 * copyOp} />
          <RA p={o1} a1={0} a2={-90} size={42} op={ease(f, l(4, 0.3), 8)} />
        </Fig>
      </Stage>
      <PinEq start={0} />
      <Eq y={235} start={l(0, 0.55)} tex="4 = \text{half of } 8" />
      <Eq y={330} start={l(1, 0.7)} tex="4 + 4 = 8" />
      <Note y={425} color={C.muted} start={l(2, 0.1)} size={46}>three equal sides: 60° corners</Note>
      <Eq y={500} start={l(4, 0.4)} tex="30^\circ + 90^\circ = 120^\circ" color={PUR} />
    </>
  );
};

const PieIcon: React.FC<{ parts: number; cx: number; cy: number; r?: number; op?: number }> = ({ parts, cx, cy, r = 78, op = 1 }) => {
  const a = (k: number): Pt => [cx + r * Math.sin((k * 2 * Math.PI) / parts), cy - r * Math.cos((k * 2 * Math.PI) / parts)];
  return (
    <g opacity={op}>
      <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={C.ink} strokeWidth={6} />
      <path d={`M ${cx} ${cy} L ${J(a(0))} A ${r} ${r} 0 0 1 ${J(a(1))} Z`} fill={parts === 6 ? TEAL : PUR} fillOpacity={0.7} />
      {Array.from({ length: parts }, (_, k) => (
        <line key={k} x1={cx} y1={cy} x2={a(k)[0]} y2={a(k)[1]} stroke={C.ink} strokeWidth={4} />
      ))}
    </g>
  );
};

const SolArea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = ZOOM;
  const lift = ease(f, l(3, 0), 24);
  const rows = 1 - ease(f, l(3, 0), 10);
  const l4 = l(4, 0);
  const sliceOp = 0.4 * (1 - lift);
  const sh = (px: number) => `translate(${px * lift} ${-70 * lift})`;
  const bar = (y: number, w: number, color: string, start: number, label: string) => (
    <>
      <Eq y={y - 70} start={start} tex={label} size={46} />
      <div style={{ position: 'absolute', left: PX, top: y, height: 44, width: w * ease(f, start + 6, 22), background: color, borderRadius: 12 }} />
    </>
  );
  return (
    <>
      <Stage>
        <Fig v={v} clip gap={0.85} half={ease(f, l4 + 20, 12)}>
          <path d={trapD(v)} fill="none" stroke={C.primary} strokeWidth={11} strokeLinejoin="round" opacity={1 - lift} />
          <path d={bigD(v)} fill={TEAL} fillOpacity={sliceOp} transform={sh(180)} opacity={1 - lift * 0.8} />
          <path d={smallD(v)} fill={PUR} fillOpacity={sliceOp} transform={sh(-60)} opacity={1 - lift * 0.8} />
        </Fig>
        <g opacity={rows * ease(f, l(0, 0.1), 10) * (1 - ease(f, l(1, 0), 8))}>
          <PieIcon parts={6} cx={1700} cy={330} />
        </g>
        <g opacity={rows * ease(f, l(1, 0.1), 10) * (1 - ease(f, l(2, 0), 8))}>
          <PieIcon parts={3} cx={1700} cy={330} />
        </g>
      </Stage>
      <PinEq start={0} op={1} />
      <Eq y={215} start={l(0, 0.2)} op={rows} tex="60^\circ / 360^\circ = 1/6" size={52} color={TEAL} />
      <Eq y={287} start={l(0, 0.5)} op={rows} tex="\pi \times 6^2 = 36\pi" size={52} />
      <Eq y={359} start={l(0, 0.78)} op={rows} tex="36\pi \div 6 = 6\pi" size={52} color={TEAL} />
      <Eq y={440} start={l(1, 0.15)} op={rows} tex="120^\circ / 360^\circ = 1/3" size={52} color={PUR} />
      <Eq y={512} start={l(1, 0.45)} op={rows} tex="\pi \times 2^2 = 4\pi" size={52} />
      <Eq y={584} start={l(1, 0.75)} op={rows} tex="4\pi \div 3 = 4\pi/3" size={52} color={PUR} />
      <Eq y={665} start={l(2, 0.15)} op={rows} tex="6\pi = 18\pi/3" size={52} />
      <Eq y={737} start={l(2, 0.6)} op={rows} tex="18\pi/3 + 4\pi/3 = 22\pi/3" size={52} color={C.primary} />
      <Eq y={225} start={l(3, 0.45)} tex="16\sqrt{3} - 22\pi/3" size={64} color={C.primary} />
      <Answer x={1740} y={345} value="A" start={l(3, 0.93)} chime={CHIME} />
      {bar(590, 467, AMB, l4 + 10, '\\text{gap} \\approx 27.71 - 23.04 = 4.67')}
      {bar(760, 628, PUR, l4 + 40, '\\text{half circle} = 4\\pi \\div 2 = 2\\pi \\approx 6.28')}
      <div style={{ position: 'absolute', left: PX + 660, top: 750, opacity: ease(f, l4 + 70, 10), fontSize: 64, color: C.green, fontWeight: 900 }}>✓</div>
    </>
  );
};

// solution 2: the tip view, the nine tiles
type Tile = [Pt, Pt, Pt];
const g = (i: number, j: number): Pt => [VV[0] + 2 * R3 * i, 2 * j];
const TILES: Tile[] = (() => {
  const t: Tile[] = [];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j <= i; j++) t.push([g(i, j), g(i + 1, j), g(i + 1, j + 1)]);
    for (let j = 0; j < i; j++) t.push([g(i, j), g(i, j + 1), g(i + 1, j + 1)]);
  }
  return t;
})();

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = TIP;
  const s = S(v);
  const tipDot = ease(f, l(0, 0.5), 10);
  const o1 = s(O1);
  const o2 = s(O2);
  const t1 = s(T1);
  const t2 = s(T2);
  const vv = s(VV);
  const ext = ease(f, l(0, 0.1), 30);
  const small = ease(f, l(1, 0.1), 14);
  const bigO = ease(f, l(1, 0.3), 16);
  const ra = 0.6 + 0.4 * win(f, l(1, 0.5), l(1, 0.85));
  const tiles = f >= l(7, 0.3);
  const cleared = ease(f, l(7, 0), 10); // solution-1 marks and angle marks go when the tiles start
  const early = 1 - ease(f, l(6, 0), 10); // panel rows of lines 0-5 go when line 6 starts
  const e7 = ease(f, l(7, 0), 8);
  const e9 = ease(f, l(9, 0), 8);
  const vis = Math.min(1, 1 - e7 + e9);
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const n = f >= l(7, 0.3) ? [0, 1, 2].filter((i) => f >= l(7, 0.35 + 0.15 * i)).length : 0;
  const cnt = f >= l(8, 0.3) ? 8 : [0, 1, 4, 9][n];
  const slide = ease(f, l(8, 0.05), 24);
  const outl = win(f, l(8, 0.45), l(8, 0.95));
  const a60 = ease(f, l(4, 0.5), 10);
  const l5 = ease(f, l(5, 0.1), 14);
  const sm5 = ease(f, l(5, 0.6), 14);
  const ghost = win(f, l(4, 0.18), l(4, 0.4));
  const gl = win(f, l(5, 0.35), l(5, 0.7));
  const tileColor = (i: number) => (i % 2 ? TEAL : PUR);
  const tileOp = (i: number): number => {
    const c = i === 0 ? 0 : i < 4 ? 1 : 2;
    return ease(f, l(7, 0.35 + 0.15 * c), 8);
  };
  const dxy = (i: number): [number, number] => (i === 0 ? [-130 * slide, 60 * slide] : [0, 0]);
  const slF = ease(f, l(9, 0.2), 24);
  const sh = (px: number) => `translate(${px * slF} ${-90 * slF})`;
  const mkt = (tile: Tile) => tile.map((p) => J(s(p))).join(' L ');
  return (
    <>
      <Stage>
        <Fig v={v} clip gap={0.85 * (1 - 0.7 * (e7 - e9))} circ={1 - 0.6 * (e7 - e9)}>
          <path d={bigD(v)} fill={TEAL} fillOpacity={0.35 * l5 * vis * (1 - slF)} transform={sh(170)} />
          <path d={smallD(v)} fill={PUR} fillOpacity={0.35 * sm5 * vis * (1 - slF)} transform={sh(-60)} />
          {/* the tip: centre line down-left to the floor, small and big triangles */}
          <Ln a={o1} b={vv} color={C.ink} w={8} p={ext} op={1 - 0.8 * cleared * (tiles ? 1 : 0)} dash="2 0" />
          <path d={polyD(v, [VV, T1, O1])} fill={PUR} fillOpacity={0.3 * small * (1 - cleared)} />
          <path d={polyD(v, [VV, T2, O2])} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" opacity={bigO * (1 - cleared)} />
          <Ln a={o1} b={o2} w={8} op={1 - cleared} />
          <Ln a={o1} b={t1} w={8} op={1 - cleared} color={PUR} />
          <Ln a={o2} b={t2} w={8} op={1 - cleared} color={TEAL} />
          <RA p={t1} a1={90} a2={0} op={ra * (1 - cleared)} />
          <RA p={t2} a1={90} a2={180} op={ra * (1 - cleared)} />
          <Dot p={vv} color={C.red} op={tipDot} r={14} />
          <Lab p={[vv[0] + 34, vv[1] - 72]} text="tip" size={54} color={C.red} op={tipDot} />
          <Arc p={vv} a1={0} a2={30} r={90} color={C.red} op={small * early} />
          <Lab p={[t1[0] + 38, mid(t1, o1)[1] + 6]} text="2" size={56} op={1 - cleared} color={PUR} />
          <Lab p={[t2[0] + 42, mid(t2, o2)[1]]} text="6" size={56} op={1 - cleared} color={TEAL} />
          <Lab p={[mid(o1, o2)[0] + 40, mid(o1, o2)[1] - 40]} text="8" size={58} op={ease(f, l(3, 0.2), 8) * (1 - cleared)} />
          <Lab p={[mid(vv, o1)[0] - 36, mid(vv, o1)[1] - 40]} text="4" size={58} op={ease(f, l(3, 0.85), 8) * (1 - cleared)} />
          {/* 60 degrees at both centres */}
          <Arc p={o1} a1={210} a2={270} r={86} color={C.red} op={a60 * early} />
          <Arc p={o2} a1={210} a2={270} r={120} color={C.red} op={a60 * early} />
          <Lab p={offs(o1, 240, 140)} text="60°" size={48} color={C.red} op={a60 * early} />
          <Lab p={offs(o2, 240, 180)} text="60°" size={48} color={C.red} op={a60 * early} />
          {gl > 0 && <line x1={vv[0]} y1={vv[1]} x2={o2[0]} y2={o2[1]} stroke={AMB} strokeWidth={22} opacity={0.5 * gl} strokeLinecap="round" />}
          <Lab p={[t1[0] - 105, t1[1] - 32]} text="2√3" size={50} op={ease(f, l(6, 0.5), 10) * (1 - cleared)} color={C.red} />
          {/* nine tiles */}
          {tiles &&
            TILES.map((t, i) => {
              const [dx, dy] = dxy(i);
              return (
                <path key={i} d={`M ${mkt(t)} Z`} transform={`translate(${dx} ${dy})`} fill={tileColor(i)} fillOpacity={0.3} stroke="#fff" strokeWidth={4} strokeLinejoin="round" opacity={tileOp(i) * (1 - e9) * (i === 0 ? 1 - ease(f, l(8, 0.2), 24) : 1)} />
              );
            })}
          {tiles && <path d={trapD(v)} fill="none" stroke={C.primary} strokeWidth={12} strokeLinejoin="round" opacity={outl} />}
        </Fig>
      </Stage>
      <Note y={115} color={C.red} start={l(0, 0.5)} size={42} op={early}>the line of centers hits the floor at the tip</Note>
      <Tag y={190} color={C.violet} start={l(1, 0.6)} size={44} op={early}>small triangle ~ big triangle</Tag>
      <Eq y={290} start={l(2, 0.4)} tex="6 = 3 \times 2" op={early} />
      <Tag x={PX + 460} y={300} color={C.primary} start={l(2, 0.7)} size={52} op={early}>×3</Tag>
      <Eq y={390} start={l(3, 0.35)} tex="1\text{ part} + 8 = 3\text{ parts}" op={early} size={50} />
      <Eq y={470} start={l(3, 0.55)} tex="8 = 2\text{ parts}" op={early} size={50} />
      <Eq y={550} start={l(3, 0.78)} tex="1\text{ part} = 4" op={early} size={50} color={C.primary} />
      <Eq y={640} start={l(4, 0.1)} tex="2 = \text{half of } 4" op={early} size={50} />
      <Eq y={730} start={l(5, 0.45)} tex="180^\circ - 60^\circ = 120^\circ" op={early} size={50} color={PUR} />
      <Eq y={130} start={l(6, 0.2)} tex="4^2 - 2^2 = 16 - 4 = 12" op={1 - cleared} size={52} />
      <Eq y={230} start={l(6, 0.45)} tex="\sqrt{12} = 2\sqrt{3}" op={1 - cleared} size={52} />
      <Eq y={330} start={l(6, 0.7)} tex="\tfrac12 \times 2 \times 2\sqrt{3} = 2\sqrt{3}" op={1 - cleared} size={52} color={PUR} />
      <Eq y={110} start={l(7, 0.1)} tex="3 \times 3 = 9" size={62} op={1 - ease(f, l(8, 0.2), 8)} />
      <Eq y={110} start={l(8, 0.3)} tex="9 - 1 = 8" size={62} op={1 - e9} />
      <div style={{ position: 'absolute', left: PX, top: 230, fontSize: 150, fontWeight: 900, color: PUR, opacity: ease(f, l(7, 0.35), 6) * (1 - e9) }}>{cnt}</div>
      <Eq y={420} start={l(8, 0.55)} tex="8 \times 2\sqrt{3} = 16\sqrt{3}" size={62} color={C.primary} op={1 - e9} />
      <Eq y={560} start={l(9, 0.2)} tex="16\sqrt{3} - 22\pi/3 \;\checkmark" size={62} color={C.primary} />
      <Badge x={1740} y={700} value="A" start={l(9, 0.5)} />
      <Chime start={l(9, 1)} />
      <Tag y={750} color={C.primary} start={l(9, 0.75)} size={42}>6 = 3 × 2, so 9 equal tiles</Tag>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = ZOOM;
  const s = S(v);
  const on = (i: number) => win(f, l(i, 0), i < 3 ? l(i + 1, 0) : 99999);
  const qB = { a: 30, b: -30 }; // slice drawn with only 60°
  const Q = offs(s(O1), qB.b, 2 * v.s);
  const slicePart = (c: Pt, r: number, a1: number, a2: number) => {
    const A = offs(c, a1, r);
    const B = offs(c, a2, r);
    return `M ${J(c)} L ${J(A)} A ${r} ${r} 0 0 ${a1 > a2 ? 1 : 0} ${J(B)} Z`;
  };
  const o1 = s(O1);
  const o2 = s(O2);
  return (
    <>
      <Stage>
        <Fig v={v} clip gap={0.85}>
          <path d={trapD(v)} fill="none" stroke={C.primary} strokeWidth={11} strokeLinejoin="round" />
          {/* B: small slice only 60 degrees, the other half hatched */}
          <g opacity={on(0)}>
            <path d={bigD(v)} fill={TEAL} fillOpacity={0.35} />
            <path d={slicePart(o1, 2 * v.s, qB.a, qB.b)} fill={PUR} fillOpacity={0.35} />
            <path d={slicePart(o1, 2 * v.s, qB.b, -90)} fill="url(#hatchred)" stroke={C.red} strokeWidth={4} />
            <Lab p={offs(o1, 0, 1.2 * v.s)} text="60°" size={48} color={PUR} />
            <Lab p={offs(o1, -60, 1.4 * v.s)} text="?" size={56} color={C.red} />
            <Dot p={Q} color={C.red} r={9} />
          </g>
          {/* C: only the big slice taken away, the small one stays hatched */}
          <g opacity={on(1)}>
            <path d={bigD(v)} fill={TEAL} fillOpacity={0.35} />
            <path d={smallD(v)} fill="url(#hatchred)" stroke={C.red} strokeWidth={4} />
          </g>
          {/* D: only the small slice taken away */}
          <g opacity={on(2)}>
            <path d={smallD(v)} fill={PUR} fillOpacity={0.35} />
            <path d={bigD(v)} fill="url(#hatchred)" stroke={C.red} strokeWidth={4} />
          </g>
          <g opacity={on(3)}>
            <path d={bigD(v)} fill={TEAL} fillOpacity={0.35} />
            <path d={smallD(v)} fill={PUR} fillOpacity={0.35} />
            <path d={trapD(v)} fill={C.primary} fillOpacity={0.12} />
          </g>
        </Fig>
      </Stage>
      {/* B */}
      <Tag y={100} color={C.red} start={l(0, 0.1)} op={on(0)} size={50}>B</Tag>
      <Eq y={220} start={l(0, 0.35)} op={on(0)} tex="\tfrac16 \times 4\pi = 2\pi/3" />
      <Eq y={330} start={l(0, 0.6)} op={on(0)} tex="6\pi + 2\pi/3 = 20\pi/3" />
      <Eq y={440} start={l(0, 0.8)} op={on(0)} tex="16\sqrt{3} - 20\pi/3" color={C.red} />
      {/* C */}
      <Tag y={100} color={C.red} start={l(1, 0.1)} op={on(1)} size={50}>C</Tag>
      <Note y={220} color={C.red} start={l(1, 0.3)} op={on(1)} size={46}>only the big slice is removed</Note>
      <Eq y={330} start={l(1, 0.55)} op={on(1)} tex="16\sqrt{3} - 6\pi" color={C.red} />
      {/* D */}
      <Tag y={100} color={C.red} start={l(2, 0.1)} op={on(2)} size={50}>D</Tag>
      <Note y={220} color={C.red} start={l(2, 0.3)} op={on(2)} size={46}>only the small slice is removed</Note>
      <Eq y={330} start={l(2, 0.55)} op={on(2)} tex="16\sqrt{3} - 4\pi/3" color={C.red} />
      {/* E */}
      <Tag y={100} color={C.red} start={l(3, 0.1)} op={on(3)} size={50}>E</Tag>
      <Eq y={220} start={l(3, 0.3)} op={on(3)} tex="(2 + 6) \times 4\sqrt{3} = 32\sqrt{3}" />
      <Note y={320} color={C.red} start={l(3, 0.45)} op={on(3)} size={48}>÷ 2 missing</Note>
      <Eq y={430} start={l(3, 0.6)} op={on(3)} tex="32\sqrt{3} - 22\pi/3 \approx 32.4" color={C.red} size={52} />
      <Eq y={540} start={l(3, 0.7)} op={on(3)} tex="16\sqrt{3} \approx 27.7" size={52} />
      <Note y={625} color={C.primary} start={l(3, 0.78)} op={on(3)} size={46}>= the trapezoid, and 32.4 is bigger</Note>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig v={FULL} gap={ease(f, at(scene, 1, 0.2), 14)}>
          <Rad v={FULL} c={O1} ang={90} len={2} label="1" p={ease(f, at(scene, 0, 0.5), 16)} />
          <Rad v={FULL} c={O2} ang={90} len={6} label="3" p={ease(f, at(scene, 0, 0.8), 20)} labAt={3} />
        </Fig>
      </Stage>
      <Card y={110} size={42} text={VTEXT} />
      <Tag x={PX + 30} y={430} color={AMBD} start={at(scene, 1, 0.5)} size={56}>Area = ?</Tag>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = ZOOM;
  const s = S(v);
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const hyp = mid(s(O1), s(O2));
  const flatMid = mid(s(O1), s(PP));
  const sl = ease(f, l(0, 0.75), 12);
  const a = (i: number, t: number) => ease(f, l(i, t), 10);
  const l6 = ease(f, l(6, 0), 10);
  const one: V = { s: 36, ox: 100, oy: 780 };
  const two: V = { s: 18, ox: 640, oy: 780 };
  const sOne = S(one);
  const sTwo = S(two);
  const rowsOp = 1 - l6;
  return (
    <>
      <Stage>
        <g opacity={1 - l6}>
          <Fig v={v} clip gap={0.85} big={sl * 0.3} small={sl * 0.3}>
            <path d={trapD(v)} fill="none" stroke={C.primary} strokeWidth={11} strokeLinejoin="round" />
            <path d={polyD(v, [O1, PP, O2])} fill={C.primary} fillOpacity={0.2} />
            <Ln a={s(O1)} b={s(PP)} w={8} />
            <Ln a={s(O1)} b={s(O2)} w={8} />
            <RA p={s(PP)} a1={90} a2={180} />
            <Lab p={[s(O1)[0] - 40, mid(s(O1), s(T1))[1]]} text="1" size={56} />
            <Lab p={[s(O2)[0] + 34, mid(s(O2), s(T2))[1] + 24]} text="3" size={56} op={1 - a(0, 0.4)} />
            <Lab p={[s(PP)[0] + 32, mid(s(PP), s(T2))[1]]} text="1" size={56} op={a(0, 0.4)} />
            <Lab p={[hyp[0] - 46, hyp[1] - 36]} text="4" size={58} op={a(0, 0.15)} />
            <Lab p={[s(PP)[0] + 32, mid(s(O2), s(PP))[1]]} text="2" size={56} op={a(0, 0.4)} />
            <Lab p={offs(s(O2), 240, 2.3 * v.s)} text="60°" size={48} color={TEAL} op={a(0, 0.88)} />
            <Lab p={offs(s(O1), -40, 1.45 * v.s)} text="120°" size={44} color={PUR} op={a(0, 0.95)} />
            <Lab p={[flatMid[0], flatMid[1] + 48]} text="2√3" size={54} op={a(1, 0.55)} />
            <Lab p={[mid(s(T1), s(T2))[0], s(T1)[1] - 50]} text="2√3" size={54} color={AMBD} op={a(1, 0.65)} />
          </Fig>
        </g>
        <g opacity={l6}>
          <Fig v={one} clip={false} gap={0.85} circ={0.9} floor={0}>
            <line x1={40} x2={920} y1={780} y2={780} stroke={C.ink} strokeWidth={6} />
          </Fig>
          <Fig v={two} gap={0.85} circ={0.9} floor={0}>
            <line x1={600} x2={920} y1={780} y2={780} stroke={C.ink} strokeWidth={6} />
          </Fig>
          <Lab p={[sOne(T1)[0] + 220, 300]} text="radii 2, 6" size={48} color={C.muted} />
          <Lab p={[sTwo(T1)[0] + 130, 520]} text="radii 1, 3" size={48} color={C.muted} />
        </g>
      </Stage>
      <Eq y={110} start={l(0, 0.1)} op={rowsOp} tex="1 + 3 = 4" size={50} />
      <Eq y={180} start={l(0, 0.35)} op={rowsOp} tex="3 - 1 = 2" size={50} />
      <Eq y={250} start={l(0, 0.55)} op={rowsOp} tex="2 = \text{half of } 4" size={50} color={C.primary} />
      <Eq y={340} start={l(1, 0.2)} op={rowsOp} tex="4^2 - 2^2 = 12" size={50} />
      <Eq y={410} start={l(1, 0.5)} op={rowsOp} tex="\sqrt{12} = 2\sqrt{3}" size={50} color={C.primary} />
      <Eq y={500} start={l(2, 0.15)} op={rowsOp} tex="(1 + 3)/2 = 2" size={50} />
      <Eq y={570} start={l(2, 0.6)} op={rowsOp} tex="2 \times 2\sqrt{3} = 4\sqrt{3}" size={50} color={C.primary} />
      <Eq y={130} x={PX + 500} start={l(3, 0.2)} op={rowsOp} tex="\pi \times 3^2 = 9\pi" size={48} color={TEAL} />
      <Eq y={200} x={PX + 500} start={l(3, 0.6)} op={rowsOp} tex="9\pi \div 6 = 9\pi/6" size={48} color={TEAL} />
      <Eq y={290} x={PX + 500} start={l(4, 0.15)} op={rowsOp} tex="\pi \times 1^2 = \pi" size={48} color={PUR} />
      <Eq y={360} x={PX + 500} start={l(4, 0.6)} op={rowsOp} tex="\pi/3 = 2\pi/6" size={48} color={PUR} />
      <Eq y={660} start={l(5, 0.2)} op={rowsOp} tex="9\pi/6 + 2\pi/6 = 11\pi/6" size={50} />
      <Eq y={745} start={l(5, 0.55)} op={rowsOp} tex="4\sqrt{3} - 11\pi/6" size={60} color={C.primary} />
      <Answer x={1740} y={700} value="✓" start={l(5, 0.93)} chime={CHIME} />
      <Eq y={150} start={l(6, 0.3)} tex="\tfrac12 \text{ the length} \to \tfrac14 \text{ the area}" size={52} />
      <Eq y={290} x={PX} start={l(6, 0.6)} tex="\left(16\sqrt{3} - \dfrac{22\pi}{3}\right) \div 4" size={46} />
      <Eq y={470} start={l(6, 0.75)} tex="= 4\sqrt{3} - \dfrac{11\pi}{6} \;\checkmark" size={52} color={C.primary} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = ZOOM;
  const s = S(v);
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const out = 1 - ease(f, l(2, 0), 10);
  const draw = ease(f, l(0, 0.1), 24);
  const lift = ease(f, l(0, 0.55), 22);
  const t1 = ease(f, l(1, 0), 14);
  const fade1 = 1 - t1;
  const sh = (px: number) => `translate(${px * lift} ${-60 * lift})`;
  const hyp = mid(s(O1), s(O2));
  const o1 = s(O1);
  const o2 = s(O2);
  return (
    <>
      <Stage>
        <g opacity={out}>
          <Fig v={v} clip gap={0.85 * fade1} circ={fade1} floor={fade1}>
            <Ln a={s(O1)} b={s(T1)} w={8} p={draw} op={fade1} />
            <Ln a={s(O2)} b={s(T2)} w={8} p={draw} op={fade1} />
            <path d={trapD(v)} fill="none" stroke={C.primary} strokeWidth={10} strokeLinejoin="round" opacity={draw * fade1} />
            <Ln a={s(O1)} b={s(O2)} w={8} p={draw} />
            <path d={bigD(v)} fill={TEAL} fillOpacity={0.35 * (1 - lift) * fade1} transform={sh(170)} />
            <path d={smallD(v)} fill={PUR} fillOpacity={0.35 * (1 - lift) * fade1} transform={sh(-60)} />
            <path d={polyD(v, [O1, PP, O2])} fill={C.primary} fillOpacity={0.22 * t1} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" opacity={t1} />
            <Ln a={s(O1)} b={s(PP)} w={8} op={t1} />
            <RA p={s(PP)} a1={90} a2={180} op={t1} />
            <Arc p={o2} a1={210} a2={270} r={130} color={C.red} op={ease(f, l(1, 0.7), 10)} />
            <Lab p={offs(o2, 240, 215)} text="60°" size={50} color={C.red} op={ease(f, l(1, 0.75), 10)} />
            <Lab p={[s(PP)[0] - 70, mid(s(O2), s(PP))[1] + 110]} text="half" size={52} color={PUR} op={ease(f, l(1, 0.4), 10)} />
            <Lab p={[hyp[0] - 66, hyp[1] - 36]} text="whole" size={52} color={TEAL} op={ease(f, l(1, 0.55), 10)} />
          </Fig>
        </g>
      </Stage>
      <Tag y={150} color={C.primary} start={l(0, 0.7)} op={out * fade1} size={46}>trapezoid − both slices = gap</Tag>
      <Note y={280} color={C.ink} start={l(1, 0.3)} op={out} size={46}>leg = half of the longest side</Note>
      <Note y={370} color={C.red} start={l(1, 0.75)} op={out} size={46}>→ 60° between them</Note>
      <SignOff start={l(2, 0.1)} text="You have got this!" />
      <Confetti x={960} y={380} start={l(2, 0.2)} seed={25} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-plan': SolPlan,
  'sol1-trapezoid': SolTrapezoid,
  'sol1-slices': SolSlices,
  'sol1-area': SolArea,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): both circles on the floor, gap amber, left half of the small circle purple. No trapezoid, angles or areas.
export const Thumb: React.FC = () => {
  const v: V = { s: 42, ox: 94, oy: 512 };
  const s = S(v);
  const o1 = s(O1);
  const o2 = s(O2);
  return (
    <ThumbFrame
      chip="AMC 10 Practice"
      lines={[<span key="a" style={{ color: AMBD }}>Amber</span>, <span key="b" style={{ fontSize: 80 }}>or</span>, <span key="c" style={{ color: PUR }}>Purple?</span>]}
    >
      <svg viewBox="0 0 650 530" style={{ width: '100%', height: '100%' }}>
        <circle cx={o1[0]} cy={o1[1]} r={2 * v.s} fill="#fff" />
        <circle cx={o2[0]} cy={o2[1]} r={6 * v.s} fill="#fff" />
        <path d={gapD(v)} fill={AMB} />
        <path d={halfD(v)} fill={PUR} />
        <Lab p={[o1[0] + v.s - 6, o1[1] - 28]} text="2" size={54} />
        <circle cx={o1[0]} cy={o1[1]} r={2 * v.s} fill="none" stroke={C.ink} strokeWidth={11} />
        <circle cx={o2[0]} cy={o2[1]} r={6 * v.s} fill="none" stroke={C.ink} strokeWidth={11} />
        <path d={gapD(v)} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <line x1={0} x2={650} y1={v.oy} y2={v.oy} stroke={C.ink} strokeWidth={12} />
        <line x1={o1[0]} y1={o1[1]} x2={o1[0] + 2 * v.s} y2={o1[1]} stroke={C.ink} strokeWidth={8} strokeDasharray="14 10" />
        <line x1={o2[0]} y1={o2[1]} x2={o2[0] + 6 * v.s} y2={o2[1]} stroke={C.ink} strokeWidth={8} strokeDasharray="14 10" />
        <Lab p={[o2[0] + 3 * v.s, o2[1] - 36]} text="6" size={72} />
      </svg>
    </ThumbFrame>
  );
};
