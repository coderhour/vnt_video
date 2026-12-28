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
import WORDS from './words.json';

export const SLUG = '2026-12-28-circles-three-one-shaded-pocket';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const R3 = Math.sqrt(3);
const D2R = Math.PI / 180;
const TEAL = '#14a3a3';
const AMB = '#f59f0a';
const AMBD = '#d98200';
const PUR = '#7b61ff';
const PX = 990; // left edge of the right-hand panel

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing). Throws when the phrase is not spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const prog = (f: number, a: number, d = 30) => Math.min(1, Math.max(0, (f - a) / d));

// ---------- geometry (brief.md): maths units, y up, floor y = 0, big circle LEFT ----------
type V = { s: number; ox: number; oy: number };
const FULL: V = { s: 108, ox: 386, oy: 830 };
const INTRO: V = { ...FULL, ox: 881 };
const ZOOM: V = { s: 190, ox: 77, oy: 825 };
const FLIP: V = { s: 150, ox: 215, oy: 670 };
const TIP: V = { s: 156, ox: 80, oy: 800 };
const mixV = (a: V, b: V, t: number): V => ({ s: a.s + (b.s - a.s) * t, ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t });
const S = (v: V) => (p: Pt): Pt => [v.ox + p[0] * v.s, v.oy - p[1] * v.s];
const O1: Pt = [2 * R3, 1]; // small centre
const O2: Pt = [0, 3]; // big centre
const T1: Pt = [2 * R3, 0];
const T2: Pt = [0, 0];
const K: Pt = [1.5 * R3, 1.5];
const PP: Pt = [0, 1];
const FF: Pt = [0, -1];
const VV: Pt = [3 * R3, 0];
const J = (p: Pt) => `${p[0]} ${p[1]}`;
const dirS = (deg: number): Pt => [Math.cos(deg * D2R), -Math.sin(deg * D2R)]; // screen direction of a maths angle
const offs = (p: Pt, deg: number, r: number): Pt => [p[0] + r * Math.cos(deg * D2R), p[1] - r * Math.sin(deg * D2R)];
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

const gapD = (v: V) => {
  const s = S(v);
  return `M ${J(s(T1))} L ${J(s(T2))} A ${3 * v.s} ${3 * v.s} 0 0 0 ${J(s(K))} A ${v.s} ${v.s} 0 0 0 ${J(s(T1))} Z`;
};
const bigD = (v: V) => {
  const s = S(v);
  return `M ${J(s(O2))} L ${J(s(T2))} A ${3 * v.s} ${3 * v.s} 0 0 0 ${J(s(K))} Z`;
};
const smallD = (v: V) => {
  const s = S(v);
  return `M ${J(s(O1))} L ${J(s(K))} A ${v.s} ${v.s} 0 0 0 ${J(s(T1))} Z`;
};
const halfD = (v: V) => {
  const s = S(v);
  return `M ${J(s([2 * R3, 2]))} A ${v.s} ${v.s} 0 0 1 ${J(s([2 * R3, 0]))} Z`;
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
/** An expanding ring at p; t runs 0 to 1. */
const Pulse: React.FC<{ p: Pt; t: number; color?: string }> = ({ p, t, color = C.red }) =>
  t <= 0 || t >= 1 ? null : (
    <>
      <circle cx={p[0]} cy={p[1]} r={16 + 46 * t} fill="none" stroke={color} strokeWidth={9} opacity={1 - t} />
      <Dot p={p} color={color} r={13} />
    </>
  );
/** A short bar across a line at its middle (equal-length mark). */
const TickMark: React.FC<{ a: Pt; b: Pt; op?: number }> = ({ a, b, op = 1 }) => {
  if (op <= 0) return null;
  const m: Pt = [a[0] + (b[0] - a[0]) * 0.2, a[1] + (b[1] - a[1]) * 0.2];
  const d: Pt = [b[0] - a[0], b[1] - a[1]];
  const L = Math.hypot(d[0], d[1]);
  const n: Pt = [(-d[1] / L) * 20, (d[0] / L) * 20];
  return <line x1={m[0] - n[0]} y1={m[1] - n[1]} x2={m[0] + n[0]} y2={m[1] + n[1]} stroke={C.red} strokeWidth={8} strokeLinecap="round" opacity={op} />;
};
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

/** The two circles, the floor and the pieces. Everything optional is an opacity 0–1. */
const Fig: React.FC<{
  v: V;
  clip?: boolean;
  gap?: number; // amber fill
  trace?: number; // outline drawing progress
  big?: number;
  small?: number;
  half?: number; // right half of the small circle, purple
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
        <circle cx={o1[0]} cy={o1[1]} r={v.s} fill="#fff" fillOpacity={0.55 * circ} />
        <circle cx={o2[0]} cy={o2[1]} r={3 * v.s} fill="#fff" fillOpacity={0.55 * circ} />
        <path d={gapD(v)} fill={AMB} fillOpacity={0.85 * gap} />
        <path d={halfD(v)} fill={PUR} fillOpacity={0.85 * half} />
        <path d={bigD(v)} fill={TEAL} fillOpacity={0.35 * big} />
        <path d={smallD(v)} fill={PUR} fillOpacity={0.35 * small} />
        <circle cx={o1[0]} cy={o1[1]} r={v.s} fill="none" stroke={PUR} strokeWidth={8} opacity={circ} />
        <circle cx={o2[0]} cy={o2[1]} r={3 * v.s} fill="none" stroke={TEAL} strokeWidth={8} opacity={circ} />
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

/** A radius drawn as an arrow from centre c at maths angle `ang`, `len` units long; its label sits beside the line. */
const Rad: React.FC<{ v: V; c: Pt; ang: number; len: number; label: string; p?: number; color?: string; glow?: number; op?: number; labOp?: number }> = ({ v, c, ang, len, label, p = 1, color = C.ink, glow = 0, op = 1, labOp }) => {
  if (p <= 0 || op <= 0) return null;
  const a = S(v)(c);
  const d = dirS(ang);
  const L = len * v.s * p;
  const e: Pt = [a[0] + d[0] * L, a[1] + d[1] * L];
  const h = (deg: number): Pt => [e[0] - 26 * Math.cos((ang + deg) * D2R), e[1] + 26 * Math.sin((ang + deg) * D2R)];
  const m = (len / 2) * v.s;
  const lp: Pt = [a[0] + d[0] * m + 40 * Math.abs(d[1]), Math.max(215, a[1] + d[1] * m - 44 * Math.abs(d[0]))];
  return (
    <g opacity={op}>
      {glow > 0 && <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={AMB} strokeWidth={26} strokeLinecap="round" opacity={0.6 * glow} />}
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={8} strokeLinecap="round" />
      {p > 0.3 && <path d={`M ${J(h(25))} L ${J(e)} L ${J(h(-25))}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
      {p > 0.7 && <Lab p={lp} text={label} size={58} color={color} op={labOp ?? ease(p, 0.7, 0.3)} />}
    </g>
  );
};

// ---------- text pieces ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; op?: number; still?: boolean }> = ({ y, tex, start, x = PX, size = 56, color = C.ink, op = 1, still }) => {
  const f = useCurrentFrame();
  const s: React.CSSProperties = still ? { opacity: f >= start ? 1 : 0 } : fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
/** One row that grows: each part replaces the one before it at its frame (a result shows only when it is spoken). */
const EqSeq: React.FC<{ y: number; parts: [string, number][]; x?: number; size?: number; color?: string; op?: number }> = ({ y, parts, x = PX, size = 56, color = C.ink, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {parts.map(([tex, st], i) => {
        const next = parts[i + 1];
        const o = next && f >= next[1] ? 0 : 1;
        return o > 0 ? <Eq key={i} y={y} x={x} tex={tex} start={st} size={size} color={color} op={op} still={i > 0} /> : null;
      })}
    </>
  );
};
const Tag: React.FC<{ x?: number; y: number; color: string; start: number; op?: number; size?: number; children: React.ReactNode }> = ({ x = PX, y, color, start, op = 1, size = 48, children }) => {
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

const CHOICES = ['4√3 − 11π/6', '4√3 − 5π/3', '4√3 − 3π/2', '4√3 − π', '8√3 − 11π/6'];
const QTEXT = 'Circles with radii 3 and 1 are tangent to each other, and both are tangent to a line on the same side of it. What is the area of the shaded region bounded by the two circles and the line?';
const VTEXT = 'Now the radii are 3 and 9, and the circles still touch. A line touches both, just like before. What is the area of the gap?';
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
  const m: V = { s: 28, ox: 6, oy: 104 };
  const ms: V = { ...m, ox: 6 - (2 * R3 - 1) * 28 }; // the small slice sits to the right: shift it into the icon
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
      {icon(<path d={smallD(ms)} fill={PUR} fillOpacity={0.5} stroke={PUR} strokeWidth={3} />)}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tGap = wf(scene, 0, 'gap');
  const tHalf = wf(scene, 0, 'half');
  const bump = (a: number) => Math.sin(prog(f, a, 24) * Math.PI) ** 2;
  const gap = ease(f, tGap, 14);
  const half = ease(f, tHalf, 14);
  const cu = ease(f, wf(scene, 0, 'circle'), 10);
  return (
    <>
      <Stage>
        <Fig v={INTRO} gap={gap * (1 - 0.4 * bump(tGap + 8))} half={half * (1 - 0.4 * bump(tHalf + 8))} />
      </Stage>
      <Pill x={1440} y={330} color={AMB} style={{ opacity: ease(f, tGap, 10), fontSize: 52 }}>gap</Pill>
      <Text x={1440} y={430} w={400} size={110} weight={900} color={C.ink} style={{ opacity: cu }}>?</Text>
      <Pill x={1440} y={580} color={PUR} style={{ opacity: ease(f, tHalf, 10), fontSize: 52 }}>half circle</Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = mixV(INTRO, FULL, ease(f, 0, 22));
  const s = S(v);
  const tShaded = wf(scene, 2, 'shaded');
  const gap = Math.max(ease(f, tShaded, 14), 1 - ease(f, 0, 14));
  const half = 1 - ease(f, 4, 16);
  const tr = ease(f, wf(scene, 2, 'bounded'), 40);
  const tFloor = wf(scene, 1, 'line');
  const lit = (i: number) => (f >= [wf(scene, 3, 'a'), wf(scene, 4, 'b'), wf(scene, 4, 'c'), wf(scene, 5, 'd'), wf(scene, 5, 'e')][i] ? 1 : 0);
  return (
    <>
      <Stage>
        <Fig v={v} gap={gap} half={half} trace={gap > 0.99 ? tr : 0} glow={win(f, tFloor - 4, at(scene, 2, 0))} dots={ease(f, tFloor, 8)}>
          <Rad v={FULL} c={O2} ang={180} len={3} label="3" p={ease(f, wf(scene, 0, 'three', 0, -14), 18)} />
          <Rad v={FULL} c={O1} ang={0} len={1} label="1" p={ease(f, wf(scene, 0, 'one', 0, -10), 14)} />
          <Pulse p={s(K)} t={prog(f, wf(scene, 0, 'tangent'), 34)} />
        </Fig>
      </Stage>
      <Card y={105} size={44} text={QTEXT} />
      <ChipGrid y={495} size={46} lit={lit} start={0} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = S(FULL);
  const tFloor = wf(scene, 0, 'floor', 0, -6);
  const sh = ease(f, tFloor, 50);
  const x0 = -300 + sh * 2300;
  const tRadii = wf(scene, 1, 'radii');
  const gl = ease(f, tRadii, 14) * (1 - ease(f, wf(scene, 1, 'we', 0, 0, 1), 14));
  return (
    <>
      <Stage>
        <Fig v={FULL} gap={0.85} trace={ease(f, wf(scene, 1, 'gap'), 40)}>
          {sh > 0 && sh < 1 && <rect x={x0} y={FULL.oy - 16} width={260} height={32} rx={16} fill={AMB} opacity={0.55} />}
          <Rad v={FULL} c={O2} ang={180} len={3} label="3" glow={gl} />
          <Rad v={FULL} c={O1} ang={0} len={1} label="1" glow={gl} />
          <Pulse p={s(K)} t={prog(f, wf(scene, 0, 'spot', 0, -14), 34)} />
          <Pulse p={s(T1)} t={prog(f, tFloor, 34)} />
          <Pulse p={s(T2)} t={prog(f, tFloor, 34)} />
        </Fig>
      </Stage>
      <Card y={95} size={30} text={QTEXT} />
      <ChipGrid y={330} size={30} cols={3} gap={10} start={0} />
      <Tag x={PX + 30} y={520} color={PUR} start={tRadii} size={52}>radii 3 and 1</Tag>
      <Tag x={PX + 30} y={650} color={AMBD} start={wf(scene, 1, 'gap')} size={56}>Area of gap = ?</Tag>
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
              <Rad v={FULL} c={O2} ang={180} len={3} label="9" />
              <Rad v={FULL} c={O1} ang={0} len={1} label="3" />
            </>
          ) : (
            <>
              <Rad v={FULL} c={O2} ang={180} len={3} label="3" />
              <Rad v={FULL} c={O1} ang={0} len={1} label="1" />
            </>
          )}
        </Fig>
      </Stage>
      <Card y={95} size={variant ? 36 : 30} text={variant ? VTEXT : QTEXT} />
      {!variant && <ChipGrid y={330} size={30} cols={3} gap={10} />}
      {variant && <div style={{ opacity: ease(f, 0, 10) }} />}
      {variant ? (
        <Countdown scene={scene} seconds={5} x={1440} y={580} tick={TICK} />
      ) : (
        <div style={{ position: 'absolute', left: 1440, top: 490, transform: 'scale(0.66)', transformOrigin: '0 0' }}>
          <Countdown scene={scene} seconds={5} x={0} y={260} tick={TICK} />
        </div>
      )}
    </>
  );
};

const SolPlan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const zt = ease(f, at(scene, 1, 0), 30);
  const v = mixV(FULL, ZOOM, zt);
  const s = S(v);
  const flash = win(f, w(0, 'curved', -4), w(0, 'so')) * (0.6 + 0.4 * Math.sin(f / 3));
  const swing = ease(f, w(1, 'radius'), 24);
  const ra = ease(f, w(1, 'right'), 8);
  const tFour = w(2, 'four');
  const pO1 = ease(f, w(2, 'radii', -4), 16);
  const pO2 = ease(f, w(2, 'radii', 4), 20);
  const joined = ease(f, w(2, 'touch'), 10);
  const trap = ease(f, w(3, 'trapezoid'), 40);
  const par = win(f, w(3, 'parallel', -8), w(3, 'parallel', 60));
  const l4 = w(4, 'slice', -4);
  const chev = (p: Pt) => <path d={`M ${p[0] - 16} ${p[1] + 12} L ${p[0]} ${p[1] - 12} L ${p[0] + 16} ${p[1] + 12}`} fill="none" stroke={C.primary} strokeWidth={8} strokeLinecap="round" opacity={par} />;
  const m4 = mid(s(O1), s(O2));
  return (
    <>
      <Stage>
        <Fig v={v} clip={zt > 0.02} gap={0.85} big={ease(f, l4, 14)} small={ease(f, w(4, 'each'), 14)}>
          {flash > 0.02 && (
            <path d={`M ${J(s(T2))} A ${3 * v.s} ${3 * v.s} 0 0 0 ${J(s(K))} A ${v.s} ${v.s} 0 0 0 ${J(s(T1))}`} fill="none" stroke={C.red} strokeWidth={20} strokeLinecap="round" opacity={flash * 0.8} />
          )}
          <Rad v={v} c={O2} ang={180 + 90 * swing} len={3} label="3" />
          <Rad v={v} c={O1} ang={-90 * swing} len={1} label="1" />
          <RA p={s(T1)} a1={90} a2={180} op={ra} />
          <RA p={s(T2)} a1={90} a2={0} op={ra} />
          <Ln a={s(O1)} b={s(K)} color={C.ink} w={7} p={pO1} dash="14 12" op={1 - joined} />
          <Ln a={s(O2)} b={s(K)} color={C.ink} w={7} p={pO2} dash="14 12" op={1 - joined} />
          <Ln a={s(O1)} b={s(O2)} color={C.ink} w={8} op={joined} />
          <Lab p={[m4[0] + 50, m4[1] - 36]} text="4" size={62} op={ease(f, tFour, 10)} />
          {trap > 0 && <path d={trapD(v)} fill="none" stroke={C.primary} strokeWidth={11} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - trap} />}
          {chev([s(O1)[0], s(O1)[1] + 34])}
          {chev([s(O1)[0], s(O1)[1] + 64])}
          {chev([s(O2)[0], s(O2)[1] + 34])}
          {chev([s(O2)[0], s(O2)[1] + 64])}
        </Fig>
      </Stage>
      <EqSeq y={240} parts={[['3 + 1', w(2, 'three', -4)], ['3 + 1 = 4', tFour - 4]]} />
      <PinEq start={w(4, 'so')} />
      <Tag y={420} color={C.primary} start={w(3, 'parallel')} size={48}>two parallel sides</Tag>
      <Note y={520} color={C.muted} start={w(4, 'our')} size={48}>three pieces: gap and two slices</Note>
    </>
  );
};

const SolTrapezoid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const v = ZOOM;
  const s = S(v);
  const br = ease(f, w(0, 'wide'), 14);
  const flat = ease(f, w(1, 'flat'), 18);
  const split = ease(f, w(1, 'leaves'), 10);
  const lab1 = ease(f, w(1, 'one'), 10);
  const lab2 = ease(f, w(1, 'two'), 10);
  const tri = ease(f, w(2, 'triangle'), 16);
  const done = f >= w(4, 'root');
  const hyp = mid(s(O1), s(O2));
  const flatMid = mid(s(O1), s(PP));
  const floorMid = mid(s(T1), s(T2));
  return (
    <>
      <Stage>
        <Fig v={v} clip gap={0.85} big={0.18} small={0.18}>
          <path d={trapD(v)} fill="none" stroke={C.primary} strokeWidth={11} strokeLinejoin="round" />
          <path d={polyD(v, [O1, PP, O2])} fill={C.primary} fillOpacity={0.2 * tri} />
          <Ln a={s(O1)} b={s(PP)} color={C.ink} w={8} p={flat} />
          <Ln a={s(O1)} b={s(O2)} color={C.ink} w={8} op={tri} />
          <Ln a={s(T1)} b={s(T2)} color={C.red} w={14} op={br} />
          <Lab p={[floorMid[0], floorMid[1] - 54]} text={done ? '2√3' : '?'} color={AMBD} size={56} op={br} />
          <Lab p={[s(O1)[0] + 40, mid(s(O1), s(T1))[1]]} text="1" size={56} />
          <Lab p={[s(O2)[0] + 34, mid(s(O2), s(T2))[1] + 24]} text="3" size={56} op={1 - split} />
          <Lab p={[s(PP)[0] + 34, mid(s(PP), s(T2))[1]]} text="1" size={56} op={lab1} />
          <Lab p={[s(PP)[0] + 34, mid(s(O2), s(PP))[1]]} text="2" size={56} op={lab2} />
          <Dot p={s(PP)} color={C.red} r={12} op={split} />
          <RA p={s(PP)} a1={90} a2={0} op={ease(f, w(2, 'right'), 8)} />
          <Lab p={[hyp[0] + 52, hyp[1] - 36]} text="4" size={58} op={ease(f, w(2, 'four'), 10)} />
          <Lab p={[flatMid[0], flatMid[1] + 48]} text={done ? '2√3' : '?'} color={done ? C.ink : C.red} size={54} op={ease(f, w(2, 'triangle', 8), 10)} />
          <TickMark a={s(T1)} b={s(T2)} op={tri} />
          <TickMark a={s(O1)} b={s(PP)} op={tri} />
        </Fig>
      </Stage>
      <PinEq start={0} />
      <EqSeq y={240} parts={[['3 - 1', w(1, 'three', -6)], ['3 - 1 = 2', w(1, 'two')]]} />
      <EqSeq y={335} parts={[['4^2 - 2^2 = 16 - 4', w(3, 'sixteen')], ['4^2 - 2^2 = 16 - 4 = 12', w(3, 'twelve')]]} />
      <Eq y={430} start={w(4, 'three', -8)} tex="12 = 4 \times 3" />
      <Eq y={525} start={w(4, 'root')} tex="\sqrt{12} = 2\sqrt{3}" color={C.primary} />
      <EqSeq y={620} parts={[['(1 + 3)/2', w(5, 'one', -4)], ['(1 + 3)/2 = 2', w(5, 'two')]]} />
      <EqSeq y={715} parts={[['2 \\times 2\\sqrt{3}', w(5, 'times', -6, 0)], ['2 \\times 2\\sqrt{3} = 4\\sqrt{3}', w(5, 'four')]]} color={C.primary} />
      <Tag y={222} x={PX + 400} color={C.primary} start={w(5, 'root', 0, 1)} size={46}>trapezoid = 4√3</Tag>
    </>
  );
};

const SolSlices: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const v = mixV(ZOOM, FLIP, ease(f, 0, 24));
  const s = S(v);
  const tFlip = w(1, 'flip');
  const hinge = ease(f, tFlip, 30);
  const th = Math.PI * hinge;
  const cp: Pt = [O2[0], 1 + 2 * Math.cos(th)];
  const tFade = w(3, 'thirty', 20);
  const fadeK = 1 - ease(f, tFade, 14);
  const copy = f >= tFlip && fadeK > 0;
  const copyOp = f < tFade ? 1 : fadeK;
  const dimNow = f >= tFlip ? 1 - 0.7 * ease(f, tFlip, 10) * (f < tFade ? 1 : fadeK) : 1;
  const pulse = win(f, w(0, 'right', 0), w(0, 'again', 4)) * 0.5;
  const equ = ease(f, w(1, 'all'), 12);
  const a60 = ease(f, w(2, 'sixty'), 10);
  const a60big = f >= w(2, 'sixty', 0, 1);
  const a30 = ease(f, w(3, 'thirty'), 10);
  const cut = 1 - ease(f, w(3, 'half'), 10); // the 60 leaves before the 30s come
  const a120 = f >= w(4, 'for');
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
          <Arc p={o2} a1={-90} a2={-30} r={0.75 * v.s} color={TEAL} op={1} />
          <Arc p={o1} a1={150} a2={270} r={0.55 * v.s} color={PUR} op={1} />
          <Lab p={offs(o2, -60, 1.5 * v.s)} text={a60big ? '60°' : '?'} color={TEAL} size={a60big ? 50 : 62} />
          <Lab p={offs(o1, a120 ? 231 : 228, (a120 ? 0.64 : 0.8) * v.s)} text={a120 ? '120°' : '?'} color={PUR} size={a120 ? 48 : 62} />
          <Lab p={[pS[0] + 36, mid(pS, o2)[1]]} text="2" size={56} />
          <Lab p={[mid(o1, o2)[0] + 50, mid(o1, o2)[1] - 38]} text="4" size={58} />
          {/* flip: the copy's sides */}
          <Lab p={[pS[0] + 36, mid(pS, fS)[1]]} text="2" size={56} op={ease(f, w(1, 'two', 0, 1), 8) * copyOp} />
          <Lab p={[pS[0] - 40, mid(o2, fS)[1]]} text="4" size={58} op={ease(f, w(1, 'four'), 8) * copyOp} />
          <Lab p={[mid(o1, fS)[0] + 50, mid(o1, fS)[1] + 40]} text="4" size={58} op={equ * copyOp} />
          {copy && <Ln a={o1} b={fS} w={8} op={copyOp * (hinge > 0.99 ? 1 : 0)} />}
          {copy && <Ln a={o2} b={fS} w={8} op={copyOp * (hinge > 0.99 ? 1 : 0)} dash="2 0" />}
          {/* 60° at three corners */}
          <Arc p={o1} a1={150} a2={210} r={0.65 * v.s} color={C.red} op={a60 * cut * copyOp} />
          <Lab p={offs(o1, 197, 1.55 * v.s)} text="60°" size={48} color={C.red} op={a60 * cut * copyOp} />
          <Arc p={fS} a1={30} a2={90} r={0.65 * v.s} color={C.red} op={a60 * copyOp} />
          <Lab p={offs(fS, 50, 1.5 * v.s)} text="60°" size={48} color={C.red} op={a60 * copyOp} />
          {/* 30 + 30 */}
          <Arc p={o1} a1={150} a2={180} r={0.85 * v.s} color={C.red} op={a30} />
          <Lab p={offs(o1, 165, 1.75 * v.s)} text="30°" size={48} color={C.red} op={a30} />
          <Arc p={o1} a1={180} a2={210} r={0.85 * v.s} color={C.red} op={a30 * copyOp} />
          <Lab p={offs(o1, 195, 1.75 * v.s)} text="30°" size={48} color={C.red} op={a30 * copyOp} />
          <RA p={o1} a1={180} a2={270} size={42} op={ease(f, w(4, 'right'), 8)} />
        </Fig>
      </Stage>
      <PinEq start={0} />
      <Eq y={235} start={w(0, 'half', 6)} tex="2 = \text{half of } 4" />
      <EqSeq y={330} parts={[['2 + 2', w(1, 'two', 0, 1)], ['2 + 2 = 4', w(1, 'four')]]} />
      <Note y={425} color={C.muted} start={w(2, 'sixty')} size={48}>three equal sides: 60° corners</Note>
      <EqSeq y={500} parts={[['30^\\circ + 90^\\circ', w(4, 'thirty')], ['30^\\circ + 90^\\circ = 120^\\circ', w(4, 'twenty')]]} color={PUR} />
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
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const v = ZOOM;
  const lift = ease(f, w(3, 'the'), 24);
  const rows = 1 - ease(f, w(3, 'the'), 10);
  const tHalf = w(4, 'half', 0, 1);
  const sliceOp = 0.4 * (1 - lift);
  const sh = (px: number) => `translate(${px * lift} ${-60 * lift})`;
  const bar = (y: number, wd: number, color: string, start: number, label: string) => (
    <>
      <Eq y={y - 70} start={start} tex={label} size={50} />
      <div style={{ position: 'absolute', left: PX, top: y, height: 44, width: wd * ease(f, start + 6, 22), background: color, borderRadius: 12 }} />
    </>
  );
  const t1 = w(4, 'less');
  const t2 = w(4, 'pi');
  return (
    <>
      <Stage>
        <Fig v={v} clip gap={0.85} half={ease(f, tHalf, 12)}>
          <path d={trapD(v)} fill="none" stroke={C.primary} strokeWidth={11} strokeLinejoin="round" opacity={1 - lift} />
          <path d={bigD(v)} fill={TEAL} fillOpacity={sliceOp} transform={sh(0)} opacity={1 - lift * 0.8} />
          <path d={smallD(v)} fill={PUR} fillOpacity={sliceOp} transform={sh(60)} opacity={1 - lift * 0.8} />
        </Fig>
        <g opacity={rows * ease(f, w(0, 'sixth'), 10) * (1 - ease(f, w(1, 'third'), 8))}>
          <PieIcon parts={6} cx={1700} cy={330} />
        </g>
        <g opacity={rows * ease(f, w(1, 'third'), 10) * (1 - ease(f, w(2, 'three'), 8))}>
          <PieIcon parts={3} cx={1700} cy={330} />
        </g>
        {/* the 1½ mark between the two bars */}
        <g opacity={ease(f, w(4, 'half'), 10)}>
          <line x1={PX + 600} x2={PX + 600} y1={606} y2={820} stroke={C.ink} strokeWidth={6} strokeDasharray="12 10" />
        </g>
      </Stage>
      <PinEq start={0} op={1} />
      <Eq y={200} start={w(0, 'sixth')} op={rows} tex="60^\circ / 360^\circ = 1/6" color={TEAL} />
      <Eq y={268} start={w(0, 'nine')} op={rows} tex="\pi \times 3^2 = 9\pi" />
      <Eq y={336} start={w(0, 'over')} op={rows} tex="9\pi \div 6 = 3\pi/2" color={TEAL} />
      <Eq y={424} start={w(1, 'third')} op={rows} tex="120^\circ / 360^\circ = 1/3" color={PUR} />
      <Eq y={492} start={w(1, 'pi')} op={rows} tex="\pi \times 1^2 = \pi" />
      <Eq y={560} start={w(1, 'three')} op={rows} tex="\pi \div 3 = \pi/3" color={PUR} />
      <Eq y={648} start={w(2, 'nine')} op={rows} tex="3\pi/2 = 9\pi/6" color={TEAL} />
      <Eq y={716} start={w(2, 'two', 0, 1)} op={rows} tex="\pi/3 = 2\pi/6" color={PUR} />
      <EqSeq y={784} op={rows} parts={[['9\\pi/6 + 2\\pi/6', w(2, 'together')], ['9\\pi/6 + 2\\pi/6 = 11\\pi/6', w(2, 'eleven')]]} color={C.primary} />
      <EqSeq y={215} parts={[['4\\sqrt{3}', w(3, 'four')], ['4\\sqrt{3} - \\dfrac{11\\pi}{6}', w(3, 'eleven')]]} size={64} color={C.primary} />
      <Answer x={1740} y={345} value="A" start={w(3, 'a', 6)} chime={CHIME} />
      {bar(590, 468, AMB, t1, '\\text{gap} \\approx 6.93 - 5.76 = 1.17')}
      {bar(760, 628, PUR, t2, '\\text{half} = \\pi \\div 2 \\approx 1.57')}
      <div style={{ position: 'absolute', left: PX + 660, top: 750, opacity: ease(f, w(4, 'wins', -10), 10), fontSize: 64, color: C.green, fontWeight: 900 }}>✓</div>
      <div style={{ position: 'absolute', left: PX + 620, top: 640, opacity: ease(f, w(4, 'half'), 10), fontSize: 52, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>1½</div>
    </>
  );
};

// solution 2: the tip view, the nine tiles
type Tile = [Pt, Pt, Pt];
const g = (i: number, j: number): Pt => [VV[0] - R3 * i, j];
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
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const v = TIP;
  const s = S(v);
  const tipDot = ease(f, w(0, 'tip'), 10);
  const o1 = s(O1);
  const o2 = s(O2);
  const t1 = s(T1);
  const t2 = s(T2);
  const vv = s(VV);
  const ext = ease(f, w(0, 'stretch'), 40);
  const small = ease(f, w(1, 'small'), 14);
  const bigO = ease(f, w(1, 'big'), 16);
  const ra = 0.6 + 0.4 * win(f, w(1, 'share'), w(1, 'similar'));
  const l7 = w(7, 'nine', 0, 1);
  const tiles = f >= l7;
  const e7 = ease(f, at(scene, 7, 0), 8);
  const e9 = ease(f, at(scene, 9, 0), 8);
  const cleared = ease(f, l7 - 8, 10); // solution-1 marks and angle marks go when the tiles start
  const early = 1 - ease(f, at(scene, 6, 0), 10); // panel rows of lines 0-5 go when line 6 starts
  const vis = Math.min(1, 1 - e7 + e9);
  const rowAt = (c: number) => l7 + 22 * c;
  const n = [0, 1, 2].filter((i) => f >= rowAt(i)).length;
  const cnt = f >= w(8, 'eight') ? 8 : [0, 1, 4, 9][n];
  const slide = ease(f, w(8, 'remove'), 24);
  const outl = win(f, w(8, 'left', -6), w(8, 'left', 50));
  const a60 = ease(f, w(4, 'sixty'), 10);
  const l5 = ease(f, w(5, 'big'), 14);
  const sm5 = ease(f, w(5, 'hundred'), 14);
  const gl = win(f, w(5, 'straight'), w(5, 'straight', 50));
  const flipT = win(f, w(4, 'flip'), at(scene, 5, 0.1));
  const tileColor = (i: number) => (TILES[i][0][1] === TILES[i][1][1] ? PUR : TEAL);
  const tileOp = (i: number): number => ease(f, rowAt(i === 0 ? 0 : i < 4 ? 1 : 2), 8);
  const dxy = (i: number): [number, number] => (i === 0 ? [30 * slide, -110 * slide] : [0, 0]);
  const slF = ease(f, w(9, 'slices'), 24);
  const sh = (px: number) => `translate(${px * slF} ${-90 * slF})`;
  const mkt = (tile: Tile) => tile.map((p) => J(s(p))).join(' L ');
  // the small flipped-triangle drawing in the panel (line 4): the small triangle and its copy under the floor side
  const fb: V = { s: 90, ox: 1540, oy: 690 };
  const fs = S(fb);
  return (
    <>
      <Stage>
        <Fig v={v} clip gap={0.85 * (1 - 0.7 * (e7 - e9))} circ={1 - 0.6 * (e7 - e9)}>
          <path d={bigD(v)} fill={TEAL} fillOpacity={0.35 * l5 * vis * (1 - slF)} transform={sh(0)} />
          <path d={smallD(v)} fill={PUR} fillOpacity={0.35 * sm5 * vis * (1 - slF)} transform={sh(40)} />
          {/* the tip: centre line down-right to the floor, small and big triangles */}
          <Ln a={o1} b={vv} color={C.ink} w={8} p={ext} op={1 - 0.8 * cleared * (tiles ? 1 : 0)} dash="2 0" />
          <path d={polyD(v, [VV, T1, O1])} fill={PUR} fillOpacity={0.3 * small * (1 - cleared)} />
          <path d={polyD(v, [VV, T2, O2])} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" opacity={bigO * (1 - cleared)} />
          <Ln a={o1} b={o2} w={8} op={1 - cleared} />
          <Ln a={o1} b={t1} w={8} op={1 - cleared} color={PUR} />
          <Ln a={o2} b={t2} w={8} op={1 - cleared} color={TEAL} />
          {/* line 3: the slanted side in parts */}
          <Ln a={vv} b={o1} w={18} color={PUR} op={ease(f, w(3, 'small'), 8) * early * 0.6} />
          <Ln a={o1} b={o2} w={18} color={AMB} op={ease(f, w(3, 'four'), 8) * early * 0.6} />
          <RA p={t1} a1={90} a2={180} op={ra * (1 - cleared)} />
          <RA p={t2} a1={90} a2={0} op={ra * (1 - cleared)} />
          <Dot p={vv} color={C.red} op={tipDot} r={14} />
          <Lab p={[vv[0] - 24, vv[1] - 72]} text="tip" size={54} color={C.red} op={tipDot} />
          <Arc p={vv} a1={150} a2={180} r={90} color={C.red} op={small * early * (1 - a60)} />
          <Lab p={[t1[0] - 38, mid(t1, o1)[1] + 6]} text="1" size={56} op={ease(f, w(2, 'one'), 8) * (1 - cleared)} color={PUR} />
          <Lab p={[t2[0] + 42, mid(t2, o2)[1]]} text="3" size={56} op={ease(f, w(2, 'three'), 8) * (1 - cleared)} color={TEAL} />
          <Lab p={[mid(o1, o2)[0] + 40, mid(o1, o2)[1] - 40]} text="4" size={58} op={1 - cleared} />
          <Lab p={[mid(vv, o1)[0] + 36, mid(vv, o1)[1] - 40]} text="2" size={58} op={ease(f, w(3, 'two', 0, 1), 8) * (1 - cleared)} />
          {/* 60 degrees at both centres */}
          <Arc p={o1} a1={-90} a2={-30} r={86} color={C.red} op={a60 * early} />
          <Arc p={o2} a1={-90} a2={-30} r={120} color={C.red} op={a60 * early} />
          <Lab p={offs(o1, -60, 140)} text="60°" size={48} color={C.red} op={a60 * early} />
          <Lab p={offs(o1, 195, 88)} text="120°" size={48} color={PUR} op={ease(f, w(5, 'twenty'), 10) * early} />
          <Lab p={offs(o2, -60, 235)} text="60°" size={48} color={C.red} op={a60 * early} />
          {gl > 0 && <line x1={vv[0]} y1={vv[1]} x2={o2[0]} y2={o2[1]} stroke={AMB} strokeWidth={22} opacity={0.5 * gl} strokeLinecap="round" />}
          <Lab p={[mid(t1, vv)[0], t1[1] - 32]} text="√3" size={50} op={ease(f, w(6, 'root'), 10) * (1 - cleared)} color={C.red} />
          {/* nine tiles */}
          {tiles &&
            TILES.map((t, i) => {
              const [dx, dy] = dxy(i);
              return (
                <path key={i} d={`M ${mkt(t)} Z`} transform={`translate(${dx} ${dy})`} fill={tileColor(i)} fillOpacity={0.3} stroke="#fff" strokeWidth={4} strokeLinejoin="round" opacity={tileOp(i) * (1 - e9) * (i === 0 ? 1 - ease(f, w(8, 'remove', 10), 24) : 1)} />
              );
            })}
          {tiles && <path d={trapD(v)} fill="none" stroke={C.primary} strokeWidth={12} strokeLinejoin="round" opacity={outl} />}
        </Fig>
        {/* the flip, drawn small in the panel */}
        <g opacity={flipT}>
          <path d={polyD(fb, [[0, 0], [R3, 0], [0, 1]])} fill={PUR} fillOpacity={0.3} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <path d={polyD(fb, [[0, 0], [R3, 0], [0, -1]])} fill={AMB} fillOpacity={0.25} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" strokeDasharray="12 10" />
          <Lab p={[fs([0, 0.5])[0] - 40, fs([0, 0.5])[1]]} text="1" size={48} />
          <Lab p={[fs([0, -0.5])[0] - 40, fs([0, -0.5])[1]]} text="1" size={48} />
          <Lab p={[fs([R3 / 2, 0.5])[0] + 40, fs([R3 / 2, 0.5])[1] - 30]} text="2" size={48} />
          <Lab p={[fs([R3 / 2, -0.5])[0] + 40, fs([R3 / 2, -0.5])[1] + 30]} text="2" size={48} />
        </g>
      </Stage>
      <Note y={115} color={C.red} start={w(0, 'tip', -6)} size={48} op={early}>center line hits the floor</Note>
      <Tag y={190} color={C.violet} start={w(1, 'similar')} size={48} op={early}>small triangle ~ big triangle</Tag>
      <Eq y={290} start={w(2, 'three', 0, 1)} tex="3 = 3 \times 1" op={early} />
      <Tag x={PX + 460} y={290} color={C.primary} start={w(2, 'times')} size={52} op={early}>×3</Tag>
      <EqSeq y={390} parts={[['1\\text{ part} + 4', w(3, 'plus')], ['1\\text{ part} + 4 = 3\\text{ parts}', w(3, 'three')]]} op={early} />
      <Eq y={470} start={w(3, 'two')} tex="4 = 2\text{ parts}" op={early} />
      <Eq y={550} start={w(3, 'two', 0, 1)} tex="1\text{ part} = 2" op={early} color={C.primary} />
      <Eq y={640} start={w(4, 'two')} tex="1 = \text{half of } 2" op={early} />
      <EqSeq y={730} parts={[['180^\\circ - 60^\\circ', w(5, 'rest')], ['180^\\circ - 60^\\circ = 120^\\circ', w(5, 'twenty')]]} op={early} color={PUR} />
      <EqSeq y={130} parts={[['2^2 - 1^2 = 4 - 1', w(6, 'four')], ['2^2 - 1^2 = 4 - 1 = 3', w(6, 'three')]]} op={1 - cleared} />
      <EqSeq y={230} parts={[['\\dfrac12 \\times 1 \\times \\sqrt{3}', w(6, 'root')], ['\\dfrac12 \\times 1 \\times \\sqrt{3} = \\dfrac{\\sqrt{3}}{2}', w(6, 'two')]]} op={1 - cleared} color={PUR} />
      <Eq y={110} start={l7} tex="3 \times 3 = 9" size={62} op={1 - ease(f, w(8, 'remove', 10), 8)} />
      <Eq y={110} start={w(8, 'eight')} tex="9 - 1 = 8" size={62} op={1 - e9} still />
      <div style={{ position: 'absolute', left: PX, top: 240, fontSize: 150, fontWeight: 900, color: PUR, opacity: ease(f, rowAt(0), 6) * (1 - e9) }}>{cnt}</div>
      <EqSeq y={440} parts={[['8 \\times \\dfrac{\\sqrt{3}}{2}', w(8, "that's")], ['8 \\times \\dfrac{\\sqrt{3}}{2} = 4\\sqrt{3}', w(8, 'root')]]} size={62} color={C.primary} op={1 - e9} />
      <Eq y={300} start={w(9, 'answer')} tex="4\sqrt{3} - \dfrac{11\pi}{6} \;\checkmark" size={62} color={C.primary} />
      <Badge x={1740} y={375} value="A" start={w(9, 'a', 4)} />
      <Chime start={w(9, 'a', 4)} />
      <Tag y={560} color={C.primary} start={w(9, 'neat')} size={48}>3 = 3 × 1, so 9 equal tiles</Tag>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = ZOOM;
  const s = S(v);
  const on = (i: number) => win(f, l(i, 0), i < 3 ? l(i + 1, 0) : 99999);
  const qB = { a: 150, b: 210 }; // slice drawn with only 60°
  const o1 = s(O1);
  const Q = offs(o1, qB.b, v.s);
  const slicePart = (c: Pt, r: number, a1: number, a2: number) => {
    const A = offs(c, a1, r);
    const B = offs(c, a2, r);
    return `M ${J(c)} L ${J(A)} A ${r} ${r} 0 0 ${a1 > a2 ? 1 : 0} ${J(B)} Z`;
  };
  return (
    <>
      <Stage>
        <Fig v={v} clip gap={0.85}>
          <path d={trapD(v)} fill="none" stroke={C.primary} strokeWidth={11} strokeLinejoin="round" />
          {/* B: small slice only 60 degrees, the other half hatched */}
          <g opacity={on(0)}>
            <path d={bigD(v)} fill={TEAL} fillOpacity={0.35} />
            <path d={slicePart(o1, v.s, qB.a, qB.b)} fill={PUR} fillOpacity={0.35} />
            <path d={slicePart(o1, v.s, qB.b, 270)} fill="url(#hatchred)" stroke={C.red} strokeWidth={4} />
            <Lab p={offs(o1, 180, 0.6 * v.s)} text="60°" size={48} color={PUR} />
            <Lab p={offs(o1, 240, 0.7 * v.s)} text="?" size={56} color={C.red} />
            <Dot p={Q} color={C.red} r={9} />
          </g>
          {/* C: only the big slice taken away, the small one stays hatched */}
          <g opacity={on(1)}>
            <path d={bigD(v)} fill={TEAL} fillOpacity={0.35} />
            <path d={smallD(v)} fill="url(#hatchred)" stroke={C.red} strokeWidth={4} />
          </g>
          {/* D: the whole small circle taken away (even outside the trapezoid), none of the big one */}
          <g opacity={on(2)}>
            <path d={bigD(v)} fill={TEAL} fillOpacity={0.35} />
            <circle cx={o1[0]} cy={o1[1]} r={v.s} fill="url(#hatchred)" stroke={C.red} strokeWidth={5} />
          </g>
          <g opacity={on(3)}>
            <path d={bigD(v)} fill={TEAL} fillOpacity={0.35} />
            <path d={smallD(v)} fill={PUR} fillOpacity={0.35} />
            <path d={trapD(v)} fill={C.primary} fillOpacity={0.12} />
          </g>
        </Fig>
      </Stage>
      {/* B */}
      <Tag y={100} color={C.red} start={l(0, 0.05)} op={on(0)} size={50}>B</Tag>
      <Eq y={205} start={w(0, 'sixty', 10)} op={on(0)} tex="\dfrac16 \times \pi = \dfrac{\pi}{6}" />
      <Eq y={375} start={w(0, 'both')} op={on(0)} tex="\dfrac{3\pi}{2} + \dfrac{\pi}{6} = \dfrac{5\pi}{3}" />
      <Eq y={545} start={w(0, 'slices', 6)} op={on(0)} tex="4\sqrt{3} - \dfrac{5\pi}{3}" color={C.red} />
      <Note y={725} color={PUR} start={w(0, 'one')} op={on(0)} size={48}>the small slice is 120°</Note>
      {/* C */}
      <Tag y={100} color={C.red} start={l(1, 0.05)} op={on(1)} size={50}>C</Tag>
      <Note y={220} color={C.red} start={w(1, 'only')} op={on(1)} size={48}>only the big slice is removed</Note>
      <Eq y={330} start={w(1, 'slice')} op={on(1)} tex="4\sqrt{3} - \dfrac{3\pi}{2}" color={C.red} />
      {/* D */}
      <Tag y={100} color={C.red} start={l(2, 0.05)} op={on(2)} size={50}>D</Tag>
      <Note y={220} color={C.red} start={w(2, 'whole')} op={on(2)} size={48}>whole small circle removed</Note>
      <Eq y={330} start={w(2, 'circle')} op={on(2)} tex="\pi \times 1^2 = \pi" />
      <Eq y={430} start={w(2, 'none')} op={on(2)} tex="4\sqrt{3} - \pi" color={C.red} />
      {/* E */}
      <Tag y={100} color={C.red} start={l(3, 0.05)} op={on(3)} size={50}>E</Tag>
      <Eq y={220} start={w(3, 'forgets')} op={on(3)} tex="(1 + 3) \times 2\sqrt{3} = 8\sqrt{3}" />
      <Note y={320} color={C.red} start={w(3, 'halve')} op={on(3)} size={48}>÷ 2 missing</Note>
      <Eq y={410} start={w(3, 'bigger')} op={on(3)} tex="8\sqrt{3} - \dfrac{11\pi}{6} \approx 8.1" color={C.red} />
      <Eq y={560} start={w(3, 'whole')} op={on(3)} tex="4\sqrt{3} \approx 6.9" />
      <Note y={650} color={C.primary} start={w(3, 'trapezoid')} op={on(3)} size={48}>↑ the trapezoid</Note>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig v={FULL} gap={ease(f, wf(scene, 1, 'gap', 0, -10), 14)}>
          <Rad v={FULL} c={O2} ang={180} len={3} label="9" p={ease(f, wf(scene, 0, 'nine', 0, -14), 18)} />
          <Rad v={FULL} c={O1} ang={0} len={1} label="3" p={ease(f, wf(scene, 0, 'three', 0, -10), 14)} />
        </Fig>
      </Stage>
      <Card y={105} size={44} text={VTEXT} />
      <Tag x={PX + 30} y={520} color={AMBD} start={wf(scene, 1, 'area')} size={56}>Area = ?</Tag>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = ZOOM;
  const s = S(v);
  const hyp = mid(s(O1), s(O2));
  const flatMid = mid(s(O1), s(PP));
  const a = (i: number, p: string, off = 0, nth = 0) => ease(f, w(i, p, off, nth), 10);
  const l6 = ease(f, l(6, 0), 10);
  const one: V = { s: 24, ox: 152, oy: 780 };
  const two: V = { s: 72, ox: 546, oy: 780 };
  const sOne = S(one);
  const sTwo = S(two);
  const rowsOp = 1 - l6;
  const sl = ease(f, w(0, 'angles'), 12);
  const fadeA = 1 - ease(f, l(2, 0), 8);
  const fadeB = 1 - ease(f, l(3, 0), 8);
  const split = a(0, 'six');
  return (
    <>
      <Stage>
        <g opacity={1 - l6}>
          <Fig v={v} clip gap={0.85} big={sl * 0.3} small={sl * 0.3}>
            <path d={trapD(v)} fill="none" stroke={C.primary} strokeWidth={11} strokeLinejoin="round" />
            <path d={polyD(v, [O1, PP, O2])} fill={C.primary} fillOpacity={0.2} />
            <Ln a={s(O1)} b={s(PP)} w={8} />
            <Ln a={s(O1)} b={s(O2)} w={8} />
            <RA p={s(PP)} a1={90} a2={0} />
            <Lab p={[s(O1)[0] + 40, mid(s(O1), s(T1))[1]]} text="3" size={56} />
            <Lab p={[s(O2)[0] + 34, mid(s(O2), s(T2))[1] + 24]} text="9" size={56} op={1 - split} />
            <Lab p={[s(PP)[0] + 34, mid(s(PP), s(T2))[1]]} text="3" size={56} op={split} />
            <Lab p={[hyp[0] + 56, hyp[1] - 36]} text="12" size={58} op={a(0, 'twelve')} />
            <Lab p={[s(PP)[0] + 34, mid(s(O2), s(PP))[1]]} text="6" size={56} op={split} />
            <Lab p={offs(s(O2), -60, 1.5 * v.s)} text="60°" size={48} color={TEAL} op={a(0, 'match', -6)} />
            <Lab p={offs(s(O1), 220, 0.725 * v.s)} text="120°" size={44} color={PUR} op={a(0, 'match', 6)} />
            <Lab p={[flatMid[0], flatMid[1] + 48]} text="6√3" size={54} op={a(1, 'six root')} />
            <Lab p={[mid(s(T1), s(T2))[0], s(T1)[1] - 50]} text="6√3" size={54} color={AMBD} op={a(1, 'six root', 8)} />
          </Fig>
        </g>
        <g opacity={l6}>
          <Fig v={one} clip={false} gap={0.85} circ={0.9} floor={0} />
          <Fig v={two} gap={0.85} circ={0.9} floor={0} />
          <line x1={40} x2={920} y1={780} y2={780} stroke={C.ink} strokeWidth={6} />
          <Lab p={[sOne(T1)[0] - 50, 590]} text="radii 1, 3" size={48} color={C.muted} />
          <Lab p={[sTwo(T1)[0] - 40, 290]} text="radii 3, 9" size={48} color={C.muted} />
        </g>
      </Stage>
      <Eq y={105} start={w(0, 'twelve')} op={rowsOp * fadeA} tex="3 + 9 = 12" />
      <Eq y={185} start={w(0, 'six')} op={rowsOp * fadeA} tex="9 - 3 = 6" />
      <Eq y={265} start={w(0, 'half')} op={rowsOp * fadeA} tex="6 = \text{half of } 12" color={C.primary} />
      <EqSeq y={345} op={rowsOp * fadeB} parts={[['12^2 - 6^2 = 144 - 36', w(1, 'one')], ['12^2 - 6^2 = 144 - 36 = 108', w(1, 'eight')]]} />
      <Eq y={425} start={w(1, 'so')} op={rowsOp * fadeB} tex="108 = 36 \times 3" />
      <Eq y={505} start={w(1, 'six root')} op={rowsOp * fadeB} tex="\sqrt{108} = 6\sqrt{3}" color={C.primary} />
      <EqSeq y={585} op={rowsOp} parts={[['(3 + 9)/2', w(2, 'average')], ['(3 + 9)/2 = 6', w(2, 'six')]]} />
      <EqSeq y={665} op={rowsOp} parts={[['6 \\times 6\\sqrt{3}', w(2, 'area')], ['6 \\times 6\\sqrt{3} = 36\\sqrt{3}', w(2, 'thirty')]]} color={C.primary} />
      <Eq y={105} start={w(3, 'eighty')} op={rowsOp} tex="\pi \times 9^2 = 81\pi" color={TEAL} />
      <EqSeq y={185} op={rowsOp} parts={[['81\\pi \\div 6', w(3, 'six')], ['81\\pi \\div 6 = 27\\pi/2', w(3, 'twenty')]]} color={TEAL} />
      <Eq y={265} start={w(4, 'nine')} op={rowsOp} tex="\pi \times 3^2 = 9\pi" color={PUR} />
      <EqSeq y={345} op={rowsOp} parts={[['9\\pi \\div 3', w(4, 'pi')], ['9\\pi \\div 3 = 3\\pi', w(4, 'three')], ['9\\pi \\div 3 = 3\\pi = 6\\pi/2', w(4, 'six')]]} color={PUR} />
      <EqSeq y={425} op={rowsOp} parts={[['27\\pi/2 + 6\\pi/2', w(5, 'so')], ['27\\pi/2 + 6\\pi/2 = 33\\pi/2', w(5, 'thirty', 0, 1)]]} />
      <EqSeq y={755} op={rowsOp} parts={[['36\\sqrt{3}', w(5, 'thirty')], ['36\\sqrt{3} - 33\\pi/2', w(5, 'thirty', 0, 1)]]} size={60} color={C.primary} />
      <Answer x={1740} y={720} value="✓" start={w(5, 'two', 6)} chime={CHIME} />
      <EqSeq y={150} x={PX - 20} parts={[['3 \\times \\text{the length}', w(6, 'three')], ['3 \\times \\text{the length} \\to 9 \\times \\text{the area}', w(6, 'nine')]]} />
      <Eq y={290} x={PX} start={w(6, 'first')} tex="9 \times \left(4\sqrt{3} - \dfrac{11\pi}{6}\right)" />
      <Eq y={450} start={w(6, 'checks')} tex="= 36\sqrt{3} - \dfrac{33\pi}{2} \;\checkmark" color={C.primary} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const v = ZOOM;
  const s = S(v);
  const out = 1 - ease(f, w(2, 'keep'), 10);
  const draw = ease(f, w(0, 'draw'), 24);
  const lift = ease(f, w(0, 'minus'), 22);
  const t1 = ease(f, w(1, 'right'), 14);
  const fade1 = 1 - t1;
  const sh = (px: number) => `translate(${px * lift} ${-60 * lift})`;
  const hyp = mid(s(O1), s(O2));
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
            <path d={bigD(v)} fill={TEAL} fillOpacity={0.35 * (1 - lift) * fade1} transform={sh(0)} />
            <path d={smallD(v)} fill={PUR} fillOpacity={0.35 * (1 - lift) * fade1} transform={sh(60)} />
            <path d={polyD(v, [O1, PP, O2])} fill={C.primary} fillOpacity={0.22 * t1} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" opacity={t1} />
            <Ln a={s(O1)} b={s(PP)} w={8} op={t1} />
            <RA p={s(PP)} a1={90} a2={0} op={t1} />
            <Arc p={o2} a1={-90} a2={-30} r={130} color={C.red} op={ease(f, w(1, 'sixty'), 10)} />
            <Lab p={offs(o2, -60, 215)} text="60°" size={50} color={C.red} op={ease(f, w(1, 'sixty', 4), 10)} />
            <Lab p={[s(PP)[0] + 85, mid(s(O2), s(PP))[1] + 70]} text="half" size={52} color={PUR} op={ease(f, w(1, 'half'), 10)} />
            <Lab p={[hyp[0] + 80, hyp[1] - 36]} text="whole" size={52} color={TEAL} op={ease(f, w(1, 'longest'), 10)} />
          </Fig>
        </g>
      </Stage>
      <Tag y={150} color={C.primary} start={w(0, 'trapezoid')} op={out * fade1} size={48}>trapezoid − both slices = gap</Tag>
      <Note y={280} color={C.ink} start={w(1, 'leg')} op={out} size={48}>leg = half of the longest side</Note>
      <Note y={370} color={C.red} start={w(1, 'sixty')} op={out} size={48}>→ 60° between them</Note>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={25} />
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

// YouTube thumbnail (`<slug>-thumb`): both circles on the floor, gap amber, right half of the small circle purple. No trapezoid, angles or areas.
export const Thumb: React.FC = () => {
  const v: V = { s: 84, ox: 265, oy: 512 };
  const s = S(v);
  const o1 = s(O1);
  const o2 = s(O2);
  return (
    <ThumbFrame
      chip="AMC 10 Practice"
      lines={[<span key="a" style={{ color: AMBD }}>Gap</span>, <span key="b" style={{ fontSize: 80 }}>or</span>, <span key="c" style={{ color: PUR }}>Half?</span>]}
    >
      <svg viewBox="0 0 650 530" style={{ width: '100%', height: '100%' }}>
        <circle cx={o1[0]} cy={o1[1]} r={v.s} fill="#fff" />
        <circle cx={o2[0]} cy={o2[1]} r={3 * v.s} fill="#fff" />
        <path d={gapD(v)} fill={AMB} />
        <path d={halfD(v)} fill={PUR} />
        <circle cx={o1[0]} cy={o1[1]} r={v.s} fill="none" stroke={C.ink} strokeWidth={11} />
        <circle cx={o2[0]} cy={o2[1]} r={3 * v.s} fill="none" stroke={C.ink} strokeWidth={11} />
        <path d={gapD(v)} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <line x1={0} x2={650} y1={v.oy} y2={v.oy} stroke={C.ink} strokeWidth={12} />
        <line x1={o1[0]} y1={o1[1]} x2={o1[0] - v.s} y2={o1[1]} stroke={C.ink} strokeWidth={8} strokeDasharray="14 10" />
        <line x1={o2[0]} y1={o2[1]} x2={o2[0] - 3 * v.s} y2={o2[1]} stroke={C.ink} strokeWidth={8} strokeDasharray="14 10" />
        <Lab p={[o1[0] - 33, o1[1] - 32]} text="1" size={56} />
        <Lab p={[o2[0] - 1.5 * v.s, o2[1] - 40]} text="3" size={72} />
      </svg>
    </ThumbFrame>
  );
};
