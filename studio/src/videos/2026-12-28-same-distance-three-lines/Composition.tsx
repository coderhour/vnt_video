import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, fadeTo } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-same-distance-three-lines';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws if not spoken. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry: maths plane, y up; screen = (ox + u x, oy - u y) ----------
type Clip = { x: number; y: number; w: number; h: number };
type V = { ox: number; oy: number; u: number; clip: Clip };
const mk = (v: V) => (x: number, y: number): Pt => [v.ox + v.u * x, v.oy - v.u * y];
const FULL: V = { ox: 320, oy: 598, u: 40, clip: { x: 60, y: 114, w: 760, h: 736 } };
const CLOSE: V = { ox: 340, oy: 640, u: 130, clip: { x: 60, y: 114, w: 900, h: 736 } };
const VARV: V = { ox: 200, oy: 560, u: 26, clip: { x: 60, y: 114, w: 880, h: 736 } };
const VARS: V = { ox: 200, oy: 531, u: 7.3, clip: { x: 90, y: 114, w: 660, h: 736 } };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpV = (a: V, b: V, t: number): V => ({
  ox: lerp(a.ox, b.ox, t), oy: lerp(a.oy, b.oy, t), u: lerp(a.u, b.u, t),
  clip: { x: lerp(a.clip.x, b.clip.x, t), y: lerp(a.clip.y, b.clip.y, t), w: lerp(a.clip.w, b.clip.w, t), h: lerp(a.clip.h, b.clip.h, t) },
});
const PANEL = 900; // right panel beside the full view
const CP = 1000; // right panel beside the close view

const GREEN = C.primary; // inside point
const PURPLE = C.violet; // across the slanted side
const ORANGE = '#f59e0b'; // left
const BLUE = '#3b82f6'; // below
const MAG = '#d946ef'; // tangent pieces from B
const CYAN = '#0891b2'; // tangent pieces from A
const LINE = '#4b5563';
const HALO = 'rgba(60,131,246,0.38)';
const RED = C.red;
const T = String.raw;

type Circle = { c: [number, number]; r: number; color: string };
const INC: Circle = { c: [1, 1], r: 1, color: GREEN };
const BIG: Circle = { c: [6, 6], r: 6, color: PURPLE };
const LEFT: Circle = { c: [-2, 2], r: 2, color: ORANGE };
const LOW: Circle = { c: [3, -3], r: 3, color: BLUE };
const ALL = [INC, BIG, LEFT, LOW];

const win = (f: number, a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));

// ---------- drawing helpers ----------

/** The figure: card, shading (under), triangle, the three lines, right-angle mark, then children. */
const Fig: React.FC<{
  v: V; id: string; ab?: [number, number, number]; tri?: number; hl?: [number, number, number]; lab?: number; showAB?: boolean; aOff?: [number, number]; bOff?: [number, number];
  under?: React.ReactNode; children?: React.ReactNode;
}> = ({ v, id, ab = [3, 4, 12], tri = 1, hl = [0, 0, 0], lab = 0, showAB = true, aOff = [-27, -56], bOff = [6, 48], under, children }) => {
  const P = mk(v);
  const B: Pt = [ab[2] / ab[0], 0];
  const A: Pt = [0, ab[2] / ab[1]];
  const yAt = (x: number) => (ab[2] - ab[0] * x) / ab[1];
  const l1 = P(-300, yAt(-300));
  const l2 = P(300, yAt(300));
  const O = P(0, 0);
  const k = v.clip;
  const ln = (a: Pt, b: Pt, w: number, color: string, o = 1) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
  const axes: [Pt, Pt][] = [[P(-300, 0), P(300, 0)], [P(0, -300), P(0, 300)]];
  const rs = Math.max(14, Math.min(22, v.u * 0.4));
  return (
    <Stage>
      <defs>
        <clipPath id={`clip-${id}`}><rect x={k.x} y={k.y} width={k.w} height={k.h} rx={26} /></clipPath>
      </defs>
      <rect x={k.x} y={k.y} width={k.w} height={k.h} rx={26} fill="#fff" stroke={C.line} strokeWidth={3} />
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

/** A thick segment with optional equal-length tick marks at its middle (and an optional dash pattern). */
const Seg: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number; prog?: number; ticks?: number; dash?: string }> = ({ a, b, color, o = 1, w = 12, prog = 1, ticks = 0, dash }) => {
  if (o <= 0 || prog <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * prog, a[1] + (b[1] - a[1]) * prog];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [tx, ty] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const [nx, ny] = [-ty, tx];
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    <g opacity={o} stroke={color} strokeLinecap="round">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} strokeWidth={w} strokeDasharray={dash} />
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

/** The inside point (1, 1) with its three equal dashed perpendiculars (close view: each with a tick and a right-angle mark). */
const FEET: Pt[] = [[1, 0], [0, 1], [1.6, 1.8]];
const FEET_DIR: Pt[] = [[1, 0], [0, -1], [-0.8, -0.6]]; // screen direction along each line, for the right-angle mark
const Perps: React.FC<{ v: V; prog?: number[]; lab?: number; o?: number; dotR?: number }> = ({ v, prog = [1, 1, 1], lab = 0, o = 1, dotR = 14 }) => {
  const P = mk(v);
  const D = P(1, 1);
  const s = Math.max(12, Math.min(22, v.u * 0.18));
  const labs: [Pt, number, number][] = [[P(1, 0.5), 36, 0], [P(0.5, 1), 0, -32], [P(1.3, 1.4), 40, 28]];
  return (
    <g opacity={o}>
      {FEET.map((ft, i) => {
        const F = P(ft[0], ft[1]);
        const len = Math.hypot(D[0] - F[0], D[1] - F[1]);
        const d1: Pt = [(D[0] - F[0]) / len, (D[1] - F[1]) / len];
        const d2 = FEET_DIR[i];
        return (
          <g key={i}>
            <Seg a={D} b={F} color={GREEN} w={8} prog={prog[i]} ticks={v.u > 80 ? 1 : 0} dash="18 12" />
            {prog[i] >= 1 && v.u > 80 && (
              <path d={`M ${F[0] + d1[0] * s} ${F[1] + d1[1] * s} L ${F[0] + (d1[0] + d2[0]) * s} ${F[1] + (d1[1] + d2[1]) * s} L ${F[0] + d2[0] * s} ${F[1] + d2[1] * s}`} fill="none" stroke={GREEN} strokeWidth={4} />
            )}
            <Lab p={labs[i][0]} dx={labs[i][1]} dy={labs[i][2]} t="d" color={GREEN} o={lab} />
          </g>
        );
      })}
      <Dot p={D} color={GREEN} r={dotR} />
    </g>
  );
};

/** Side lengths 3, 4, 5 on the close view. */
const Sides: React.FC<{ v: V; o?: [number, number, number] }> = ({ v, o = [1, 1, 1] }) => {
  const P = mk(v);
  return (
    <>
      <Lab p={P(0, 1.5)} dx={-34} t="3" color={CYAN} o={o[0]} />
      <Lab p={P(2, 0)} dy={50} t="4" color={MAG} o={o[1]} />
      <Lab p={P(2, 1.5)} dx={38} dy={-30} t="5" size={60} o={o[2]} />
    </>
  );
};

type Part = [string, number];
/** Several maths parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ y: number; parts: Part[]; x?: number; size?: number; color?: string }> = ({ y, parts, x = PANEL, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 6, alignItems: 'center' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {/* {} keeps the operator spacing at the seam between two parts */}
          <Tex tex={`${/^(=|\+|\\Rightarrow)/.test(t) ? '{}' : ''}${t}${t.endsWith('=') ? '{}' : ''}`} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, x = PANEL, size = 56, color = C.ink }) => (
  <EqSplit y={y} parts={[[tex, start]]} x={x} size={size} color={color} />
);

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

const CHOICES = ['1', '6', '7', '11', '12'];
/** The answer choices, A to E, each one lights up (0..1) while it is read. */
const ChoiceRow: React.FC<{ x: number; y: number; start: number; hot?: number[] }> = ({ x, y, start, hot = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, start) }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ background: (hot[i] ?? 0) > 0.5 ? '#e0ecff' : C.card, border: `4px solid ${(hot[i] ?? 0) > 0.5 ? C.blue : C.line}`, borderRadius: 18, padding: '6px 22px', fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ color: C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={54} />
        </div>
      ))}
    </div>
  );
};

const Swatch: React.FC<{ color: string; o: number; children: React.ReactNode }> = ({ color, o, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 24, opacity: o }}>
    <div style={{ width: 60, height: 44, borderRadius: 12, background: color }} />
    {children}
  </div>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = wf(scene, 0, 'same distance');
  const pr = [0, 12, 24].map((k) => ease(f, g + k, 20));
  const pulse = Math.max(0, Math.sin(f / 7));
  return (
    <>
      <Fig v={CLOSE} id="intro">
        <Perps v={CLOSE} prog={pr} dotR={14 + 4 * pulse} />
      </Fig>
      <Text x={CP} y={190} w={880} size={84} weight={900} style={fadeUp(f, wf(scene, 0, 'how many points', 0, -6))}>
        How many <span style={{ color: C.violet }}>points</span> can do that?
      </Text>
      <Pill x={CP} y={640} color={C.violet} style={{ fontSize: 72, padding: '14px 50px', ...fadeUp(f, at(scene, 1, 0.05)) }}>
        Guess now!
      </Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w2 = (a: number, dur: number) => ease(f, a, 8) * (1 - ease(f, a + dur, 8));
  const hy = w2(wf(scene, 1, 'x equals zero'), 40); // x = 0: the vertical axis
  const hx = w2(wf(scene, 1, 'y equals zero'), 40); // y = 0: the horizontal axis
  const hab = w2(wf(scene, 1, 'three x plus four y equals twelve'), 85);
  const dOn = ease(f, wf(scene, 2, 'distance d', 1), 10);
  const hot = ['one', 'six', 'seven', 'eleven', 'twelve'].map((w) => {
    const a = wf(scene, 4, w);
    return ease(f, a, 6) * (1 - ease(f, a + 26, 6));
  });
  // the card and the choices are there from the first frame (the scene starts about 8 s in)
  return (
    <>
      <Fig v={CLOSE} id="question" hl={[hx, hy, hab]}>
        <Perps v={CLOSE} lab={dOn} />
      </Fig>
      <Chip x={CP} y={130} start={-14} on={hy}><Tex tex="x=0" size={48} /></Chip>
      <Chip x={CP + 220} y={130} start={-14} on={hx}><Tex tex="y=0" size={48} /></Chip>
      <Chip x={CP + 440} y={130} start={-14} on={hab}><Tex tex="3x+4y=12" size={48} /></Chip>
      <Card x={CP} y={270} w={880} start={-14} color={C.violet} size={50}>
        <Mark on={wf(scene, 2, 'same distance')}>Every point the same distance d from all 3 lines.</Mark>{' '}
        <Mark on={wf(scene, 3, 'what is the sum')}>Sum of d over all such points = ?</Mark>
      </Card>
      <ChoiceRow x={CP} y={640} start={-14} hot={hot} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(CLOSE);
  const tB = wf(scene, 0, 'at four', 1);
  const tA = wf(scene, 0, 'at three', 1);
  const s3 = wf(scene, 1, 'sides three', 1);
  const s4 = wf(scene, 1, 'four');
  const s5 = wf(scene, 1, 'five');
  return (
    <>
      <Fig v={CLOSE} id="asked" lab={ease(f, 0, 10)}>
        <Perps v={CLOSE} o={0.35} />
        <Dot p={P(4, 0)} o={ease(f, tB, 10)} color={MAG} r={14} />
        <Dot p={P(0, 3)} o={ease(f, tA, 10)} color={CYAN} r={14} />
        <Sides v={CLOSE} o={[ease(f, s3, 10), ease(f, s4, 10), ease(f, s5, 10)]} />
      </Fig>
      <Eq x={CP} y={190} tex={'B=(4,\\ 0)'} start={tB} color={MAG} size={64} />
      <Eq x={CP} y={310} tex={'A=(0,\\ 3)'} start={tA} color={CYAN} size={64} />
      <Card x={CP} y={470} w={880} start={wf(scene, 1, 'right triangle', 0, -4)} color={C.primary} size={54}>
        Right triangle: sides{' '}
        <span style={{ color: CYAN, opacity: ease(f, s3, 8) }}>3,</span> <span style={{ color: MAG, opacity: ease(f, s4, 8) }}>4,</span>{' '}
        <span style={{ opacity: ease(f, s5, 8) }}>5</span>
      </Card>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <Fig v={VARV} id="try2" ab={[7, 24, 168]} lab={1} />
      ) : (
        <Fig v={CLOSE} id="try1" lab={1}>
          <Perps v={CLOSE} lab={1} />
          <Sides v={CLOSE} />
        </Fig>
      )}
      <Countdown scene={scene} seconds={5} x={1440} y={360} tick={TICK} />
      <Card x={CP} y={612} w={880} start={4} color={C.violet} size={48}>
        {variant ? <>x = 0, y = 0, 7x + 24y = 168.<br />Sum of d = ?</> : 'Sum of d for all such points = ?'}
      </Card>
      {!variant && <ChoiceRow x={CP} y={730} start={6} />}
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- solution 1 ----------

const Circle1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = ease(f, wf(scene, 2, 'so d is', 0, -6), 26);
  const v = lerpV(CLOSE, FULL, t2);
  const P = mk(v);
  const sw = ease(f, wf(scene, 0, 'a circle of radius'), 40);
  const touch = ease(f, wf(scene, 0, 'just touches'), 10);
  const [cx, cy] = P(1, 1);
  const arrows = ease(f, wf(scene, 1, 'is one of our points'), 12);
  return (
    <>
      <Fig v={v} id="circle">
        {sw > 0 && (
          <g>
            <circle cx={cx} cy={cy} r={v.u * sw} fill={GREEN} opacity={0.13} />
            <circle cx={cx} cy={cy} r={v.u * sw} fill="none" stroke={GREEN} strokeWidth={7} />
          </g>
        )}
        <Perps v={v} lab={1 - t2} />
        {FEET.map((ft, i) => <Dot key={i} p={P(ft[0], ft[1])} color={GREEN} o={touch} r={11} />)}
      </Fig>
      <Card x={CP} y={150} w={880} start={wf(scene, 0, 'radius d', 0, -4)} color={GREEN} size={50}>
        A point at the same distance d<br />from all 3 lines
      </Card>
      <Card x={CP} y={500} w={880} start={wf(scene, 1, 'center of any circle', 0, -4)} color={C.violet} size={50}>
        The center of a circle<br />touching all 3 lines
      </Card>
      <Stage>
        <g opacity={arrows} stroke={C.violet} strokeWidth={10} strokeLinecap="round" fill="none">
          <path d="M 1360 470 L 1360 372 M 1330 400 L 1360 366 L 1390 400" />
          <path d="M 1520 372 L 1520 470 M 1490 440 L 1520 476 L 1550 440" />
        </g>
      </Stage>
      <Eq x={CP} y={690} tex="d=r" start={wf(scene, 2, 'radius r', 1)} size={96} color={C.green} />
    </>
  );
};

const Where: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const BIGV = 100;
  const tri = ease(f, wf(scene, 0, 'the triangle', 1, -6), 12);
  const c0 = wf(scene, 0, 'three corners');
  const s0 = wf(scene, 0, 'three across the sides');
  const cA = ease(f, c0, 10), cB = ease(f, c0 + 12, 10), cC = ease(f, c0 + 24, 10);
  const sA = ease(f, s0, 10), sB = ease(f, s0 + 14, 10), sC = ease(f, s0 + 28, 10);
  const GREY = 'rgba(138,145,160,0.5)';
  const PURP = 'rgba(123,97,255,0.2)';
  const fadeCorner = fadeTo(f, wf(scene, 2, 'that leaves'), 0.45);
  const xo = ease(f, wf(scene, 1, "can't touch"), 12);
  const g0 = wf(scene, 2, 'across each');
  return (
    <>
      <Fig
        v={FULL}
        id="where"
        lab={1}
        tri={0}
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
        {/* L1: a small circle in the corner at A touches only two lines */}
        <Circ v={FULL} k={{ c: [-2, 7], r: 2, color: '#6b7280' }} o={ease(f, wf(scene, 1, 'a circle inside it'), 12)} fill={0.12} />
        <XMark at={P(-2.2, -2.2)} size={46} opacity={xo} />
        <XMark at={P(-4.7, 9)} size={46} opacity={xo} />
        <XMark at={P(8.5, -2)} size={46} opacity={xo} />
        <Glow p={P(1, 1)} o={ease(f, wf(scene, 2, 'inside the triangle'), 12)} />
        <Glow p={P(6, 6)} o={ease(f, g0, 12)} />
        <Glow p={P(-2, 2)} o={ease(f, g0 + 14, 12)} />
        <Glow p={P(3, -3)} o={ease(f, g0 + 28, 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={70} weight={900} style={fadeUp(f, wf(scene, 0, 'seven pieces', 0, -10))}>
        Where can the point sit?
      </Text>
      <div style={{ position: 'absolute', left: PANEL, top: 300, display: 'flex', flexDirection: 'column', gap: 26, fontSize: 52, fontWeight: 800 }}>
        <Swatch o={tri} color="rgba(12,194,129,0.5)">the triangle</Swatch>
        <Swatch o={cA} color="rgba(138,145,160,0.7)">3 corners</Swatch>
        <Swatch o={sA} color="rgba(123,97,255,0.45)">3 across the sides</Swatch>
      </div>
      <Card x={PANEL} y={630} w={940} start={wf(scene, 1, 'a corner piece')} color={RED} size={48} o={1 - ease(f, wf(scene, 2, 'that leaves'), 10)}>
        A corner meets only 2 of the 3 lines
      </Card>
      <Card x={PANEL} y={630} w={940} start={wf(scene, 2, 'four spots')} color={C.primary} size={50}>
        4 spots: 1 inside + 3 across the sides
      </Card>
    </>
  );
};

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
  const V1: V = { ox: 400, oy: 690, u: 90, clip: FULL.clip };
  const P = mk(V1);
  const K: Circle = { c: [2, 2], r: 2, color: GREEN };
  const O = P(0, 0), X = P(2, 0), Y = P(0, 2), Cc = P(2, 2);
  const cc: Pt = [1260, 640], rr = 110, pp: Pt = [1730, 470];
  const [t1, t2] = tangentPts(pp, cc, rr);
  const a0 = wf(scene, 0, 'a circle touching');
  const a1 = wf(scene, 0, 'touches each one');
  const a2 = wf(scene, 0, 'distance r', 1);
  const b0 = wf(scene, 1, 'second tool');
  const o2 = ease(f, wf(scene, 1, 'from any point'), 12);
  const eqL = wf(scene, 1, 'equally long');
  return (
    <>
      <Fig v={V1} id="tools" showAB={false} tri={0}>
        <Circ v={V1} k={K} prog={ease(f, a0, 24)} />
        <rect x={O[0]} y={Cc[1]} width={Cc[0] - O[0]} height={O[1] - Cc[1]} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" opacity={ease(f, a1, 12)} />
        <Seg a={O} b={X} color={GREEN} o={ease(f, a1, 10)} />
        <Seg a={O} b={Y} color={GREEN} o={ease(f, a1 + 10, 10)} />
        <Dot p={X} color={GREEN} o={ease(f, a1, 10)} />
        <Dot p={Y} color={GREEN} o={ease(f, a1 + 10, 10)} />
        <Lab p={[(O[0] + X[0]) / 2 + 50, O[1]]} dy={56} t="r from O" o={ease(f, a2, 10)} color={GREEN} />
        <Lab p={[O[0], (O[1] + Y[1]) / 2]} dx={-12} t="r from O" anchor="end" o={ease(f, a2 + 10, 10)} color={GREEN} />
        <Dot p={Cc} color={GREEN} o={ease(f, a2 + 20, 10)} />
        <Lab p={Cc} dy={-40} t="(r, r)" o={ease(f, a2 + 20, 10)} />
      </Fig>
      <Text x={PANEL} y={130} w={940} size={56} weight={900} style={fadeUp(f, wf(scene, 0, 'first tool', 0, -6))}>
        Tool 1: touch both axes
      </Text>
      <Eq y={215} tex={'\\text{touch points: } (r,\\ 0)\\text{ and }(0,\\ r)'} start={a1 + 6} size={48} />
      <Text x={PANEL} y={330} w={940} size={56} weight={900} style={fadeUp(f, b0 - 6)}>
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
        <Lab p={[1480, 790]} t="equal lengths" o={ease(f, eqL, 12)} color={MAG} size={54} />
      </Stage>
    </>
  );
};

const Inside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 360, oy: 730, u: 100, clip: FULL.clip };
  const P = mk(v);
  const B = P(4, 0), A = P(0, 3), Tp = P(1.6, 1.8), X = P(1, 0), Y = P(0, 1);
  const s0 = ease(f, wf(scene, 0, 'inside'), 10);
  const tb = wf(scene, 0, 'four minus r'), ta = wf(scene, 0, 'three minus r');
  const s1 = ease(f, wf(scene, 0, 'from b') + 6, 14), s2 = ease(f, wf(scene, 0, 'from point a') + 6, 14);
  const eqA = wf(scene, 1, 'four minus r'), eqB = wf(scene, 1, 'three minus r');
  const rV = wf(scene, 1, 'so r is one', 3);
  return (
    <>
      <Fig v={v} id="inside" lab={1}>
        <Circ v={v} k={INC} prog={ease(f, wf(scene, 0, 'start inside'), 30)} w={8} />
        <Dot p={X} color={GREEN} o={s0} />
        <Dot p={Y} color={GREEN} o={s0} />
        <Seg a={P(0, 0)} b={X} color={GREEN} o={s0} w={10} />
        <Seg a={P(0, 0)} b={Y} color={GREEN} o={s0} w={10} />
        <Lab p={[(P(0, 0)[0] + X[0]) / 2, P(0, 0)[1]]} dy={56} t="r" color={GREEN} o={s0} />
        <Lab p={[P(0, 0)[0], (P(0, 0)[1] + Y[1]) / 2]} dx={-30} t="r" color={GREEN} o={s0} />
        <Seg a={B} b={X} color={MAG} o={s1} ticks={1} />
        <Seg a={B} b={Tp} color={MAG} o={s1} ticks={1} />
        <Seg a={A} b={Y} color={CYAN} o={s2} ticks={2} />
        <Seg a={A} b={Tp} color={CYAN} o={s2} ticks={2} />
        <Dot p={Tp} o={s1} />
        <Lab p={[(B[0] + X[0]) / 2, B[1]]} dy={56} t="4 − r" color={MAG} o={ease(f, tb, 10)} />
        <Lab p={[A[0], (A[1] + Y[1]) / 2]} dx={-62} anchor="end" t="3 − r" color={CYAN} o={ease(f, ta, 10)} />
        <Lab p={P(1, 1)} t="r = 1" color={GREEN} size={50} o={ease(f, rV, 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={50} weight={800} style={fadeUp(f, wf(scene, 0, 'start inside'))}>
        Touching the legs: <span style={{ color: GREEN }}>r</span> from the corner
      </Text>
      <Eq y={270} tex={'\\text{from } B:\\ 4-r'} start={tb} color={MAG} />
      <Eq y={370} tex={'\\text{from } A:\\ 3-r'} start={ta} color={CYAN} />
      <EqSplit y={530} size={64} parts={[['(4-r)', eqA], ['+(3-r)', eqB], ['=5', wf(scene, 1, 'equals five', 1)]]} />
      <Eq y={640} tex={'7-2r=5'} start={wf(scene, 1, 'equals five', 1, 26)} size={64} />
      <EqSplit y={750} size={72} color={C.green} parts={[['r=', wf(scene, 1, 'so r is one')], ['1', rV]]} />
    </>
  );
};

const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 230, oy: 745, u: 48, clip: FULL.clip };
  const P = mk(v);
  const B = P(4, 0), A = P(0, 3), Tp = P(2.4, 1.2);
  const s0 = ease(f, wf(scene, 0, 'beyond a'), 12);
  const tB = wf(scene, 1, 'r minus four'), tA = wf(scene, 1, 'r minus three');
  const s1 = ease(f, tB - 8, 14), s2 = ease(f, tA - 8, 14);
  const rV = wf(scene, 2, 'r equals six', 2);
  return (
    <>
      <Fig v={v} id="big" lab={1} aOff={[-32, 30]}>
        <Circ v={v} k={BIG} prog={ease(f, wf(scene, 0, 'the circle across'), 40)} w={8} />
        <Dot p={P(6, 0)} color={PURPLE} o={s0} />
        <Dot p={P(0, 6)} color={PURPLE} o={s0} />
        <Seg a={B} b={P(6, 0)} color={MAG} o={s1} ticks={1} />
        <Seg a={A} b={P(0, 6)} color={CYAN} o={s2} ticks={2} />
        <Seg a={B} b={Tp} color={MAG} o={s1} ticks={1} />
        <Seg a={A} b={Tp} color={CYAN} o={s2} ticks={2} />
        <Dot p={Tp} o={s2} />
        <Lab p={P(5, 0)} dx={24} dy={-56} t="r − 4" color={MAG} o={s1} />
        <Lab p={P(0, 4.5)} dx={58} anchor="start" t="r − 3" color={CYAN} o={s2} />
        <Lab p={P(6, 6)} t="r = 6" color={PURPLE} size={64} o={ease(f, rV, 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={50} weight={800} style={fadeUp(f, wf(scene, 0, 'the circle across'))}>
        Across the slanted side
      </Text>
      <Eq y={270} tex={'\\text{from } B:\\ r-4'} start={tB} color={MAG} />
      <Eq y={370} tex={'\\text{from } A:\\ r-3'} start={tA} color={CYAN} />
      <EqSplit y={520} size={64} parts={[['(r-4)+(r-3)', wf(scene, 2, 'they make')], ['=5', wf(scene, 2, 'five')]]} />
      <EqSplit y={625} size={64} parts={[['2r', wf(scene, 2, 'two r')], ['=12', wf(scene, 2, 'twelve')]]} />
      <EqSplit y={730} size={72} color={C.green} parts={[['r=', wf(scene, 2, 'r equals six')], ['6', rV]]} />
    </>
  );
};

const Left: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 465, oy: 520, u: 75, clip: FULL.clip };
  const P = mk(v);
  const B = P(4, 0), A = P(0, 3), Tp = P(-0.8, 3.6);
  const t1 = wf(scene, 1, 'at height r');
  const tA = wf(scene, 1, 'three minus r');
  const t2 = wf(scene, 2, 'negative r');
  const tB = wf(scene, 2, 'four plus r');
  const t3 = wf(scene, 3, 'along the slanted');
  const tA2 = wf(scene, 3, 'three minus r');
  const eq0 = wf(scene, 3, 'set them equal');
  const rV = wf(scene, 3, 'r equals two', 2);
  return (
    <>
      <Fig v={v} id="left" lab={1} aOff={[34, -30]}>
        <Circ v={v} k={LEFT} prog={ease(f, wf(scene, 0, 'the circle across'), 36)} w={8} />
        <Dot p={P(0, 2)} color={ORANGE} o={ease(f, t1, 10)} />
        <Dot p={P(-2, 0)} color={ORANGE} o={ease(f, t2, 10)} />
        <Seg a={A} b={P(0, 2)} color={CYAN} o={ease(f, tA - 10, 12)} ticks={2} />
        <Seg a={B} b={P(-2, 0)} color={MAG} o={ease(f, tB - 10, 12)} ticks={1} />
        <Seg a={B} b={A} color={MAG} o={ease(f, t3, 12)} />
        <Seg a={A} b={Tp} color={CYAN} o={ease(f, tA2 - 8, 12)} ticks={2} />
        <Dot p={Tp} o={ease(f, tA2 - 8, 12)} />
        <Lab p={P(0, 2.5)} dx={-44} anchor="end" t="3 − r" color={CYAN} o={ease(f, tA, 10)} />
        <Lab p={P(1, 0)} dy={56} t="4 + r" color={MAG} o={ease(f, tB, 10)} />
        <Lab p={P(2, 1.5)} dx={44} dy={-30} t="5" color={MAG} o={ease(f, wf(scene, 3, 'five'), 10)} />
        <Lab p={P(-1, 3.75)} dx={62} dy={-76} anchor="end" t="3 − r" color={CYAN} o={ease(f, tA2, 10)} />
        <Lab p={P(-2, 1.1)} t="r = 2" color={ORANGE} size={56} o={ease(f, rV, 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={50} weight={800} style={fadeUp(f, wf(scene, 0, 'the circle across'))}>
        Across the side on the y-axis
      </Text>
      <Eq y={250} tex={'\\text{from } A:\\ 3-r'} start={tA} color={CYAN} />
      <Eq y={350} tex={'\\text{from } B:\\ 4+r'} start={tB} color={MAG} />
      <Eq y={490} tex={'4+r=5+(3-r)'} start={eq0} size={64} />
      <Eq y={595} tex={'4+r=8-r'} start={eq0 + 28} size={64} />
      <EqSplit y={700} size={72} color={C.green} parts={[['r=', wf(scene, 3, 'r equals two')], ['2', rV]]} />
    </>
  );
};

const Low: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 300, oy: 375, u: 70, clip: FULL.clip };
  const P = mk(v);
  const B = P(4, 0), A = P(0, 3), Tp = P(4.8, -0.6);
  const t1 = wf(scene, 1, 'down the y'), tA = wf(scene, 1, 'three plus r');
  const t2 = wf(scene, 2, 'five'), tB = wf(scene, 2, 'four minus r');
  const rV = wf(scene, 3, 'r equals three', 2);
  return (
    <>
      <Fig v={v} id="low" lab={1} aOff={[-32, 30]} bOff={[44, -34]}>
        <Circ v={v} k={LOW} prog={ease(f, wf(scene, 0, 'the circle across'), 36)} w={8} />
        <Dot p={P(3, 0)} color={BLUE} o={ease(f, tB, 10)} />
        <Dot p={P(0, -3)} color={BLUE} o={ease(f, t1 + 10, 10)} />
        <Seg a={A} b={P(0, -3)} color={CYAN} o={ease(f, tA - 10, 12)} />
        <Seg a={A} b={B} color={CYAN} o={ease(f, t2, 12)} />
        <Seg a={B} b={Tp} color={MAG} o={ease(f, tB - 6, 12)} ticks={1} />
        <Seg a={B} b={P(3, 0)} color={MAG} o={ease(f, tB - 6, 12)} ticks={1} />
        <Dot p={Tp} o={ease(f, tB - 6, 12)} />
        <Lab p={P(0, -1.5)} dx={-18} anchor="end" t="3 + r" color={CYAN} o={ease(f, tA, 10)} />
        <Lab p={P(2, 1.5)} dx={44} dy={-30} t="5" color={CYAN} o={ease(f, t2, 10)} />
        <Lab p={P(3.5, 0)} dy={68} t="4 − r" color={MAG} o={ease(f, tB, 10)} />
        <Lab p={Tp} dx={26} dy={-14} anchor="start" t="4 − r" color={MAG} o={ease(f, tB, 10)} />
        <Lab p={P(3, -3)} t="r = 3" color={BLUE} size={56} o={ease(f, rV, 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={50} weight={800} style={fadeUp(f, wf(scene, 0, 'the circle across'))}>
        Across the side on the x-axis
      </Text>
      <Eq y={250} tex={'\\text{y-axis, from } A:\\ 3+r'} start={tA} color={CYAN} size={52} />
      <EqSplit y={350} size={52} color={CYAN} parts={[['\\text{slant, from } A:\\ 5', t2], ['+(4-r)', tB]]} />
      <EqSplit y={500} size={64} parts={[['3+r', wf(scene, 3, 'three plus r')], ['=9-r', wf(scene, 3, 'equals nine')]]} />
      <EqSplit y={620} size={72} color={C.green} parts={[['r=', wf(scene, 3, 'r equals three')], ['3', rV]]} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const times = [wf(scene, 0, 'one'), wf(scene, 0, 'six'), wf(scene, 0, 'two'), wf(scene, 0, 'three')];
  const labels = ['1', '6', '2', '3'];
  return (
    <>
      <Fig v={FULL} id="answer" lab={1}>
        {ALL.map((k, i) => (
          <Circ key={i} v={FULL} k={k} prog={ease(f, times[i], 20)} o={0.45} />
        ))}
        {ALL.map((k, i) => (
          <Dot key={i} p={P(k.c[0], k.c[1])} color={k.color} r={13} o={ease(f, times[i], 8)} />
        ))}
        {ALL.map((k, i) => (
          <Lab key={i} p={P(k.c[0], k.c[1])} dx={[60, 0, -20, 0][i]} dy={[-62, -34, 46, -34][i]} t={labels[i]} color={k.color} size={60} o={ease(f, times[i], 8)} />
        ))}
      </Fig>
      <EqSplit y={300} size={84} parts={[[`\\textcolor{${GREEN}}{1}+\\textcolor{${PURPLE}}{6}+\\textcolor{${ORANGE}}{2}+\\textcolor{${BLUE}}{3}`, wf(scene, 0, 'their sum')], ['=12', wf(scene, 0, 'twelve')]]} />
      <Answer x={1500} y={640} value="E" chime={CHIME} start={lineEnd(scene, 0)} />
    </>
  );
};

// ---------- solution 2 ----------

const Diagonals: React.FC<{ o: number }> = ({ o }) => {
  const P = mk(FULL);
  return (
    <g opacity={o}>
      <line x1={P(-9, -9)[0]} y1={P(-9, -9)[1]} x2={P(14, 14)[0]} y2={P(14, 14)[1]} stroke={C.muted} strokeWidth={4} strokeDasharray="14 10" />
      <line x1={P(-9, 9)[0]} y1={P(-9, 9)[1]} x2={P(9, -9)[0]} y2={P(9, -9)[1]} stroke={C.muted} strokeWidth={4} strokeDasharray="14 10" />
    </g>
  );
};

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const d1 = ease(f, wf(scene, 0, 'equally far'), 12);
  const perp = ease(f, wf(scene, 1, 'its distance'), 14);
  const foot: Pt = [2.24, 1.32]; // foot of the perpendicular from (5, 5) to 3x + 4y = 12
  const quad: [number, number, string, number, number][] = [[5, 5, '(r, r)', 28, 8], [-2.6, 2.6, '(−r, r)', -146, 54], [-3.6, -3.6, '(−r, −r)', -30, 54], [3, -3, '(r, −r)', -104, 60]];
  const tSl = wf(scene, 2, 'three x plus four y minus twelve');
  return (
    <>
      <Fig v={FULL} id="setup" lab={1}>
        <Diagonals o={d1} />
        <Lab p={P(9, 9)} dx={14} dy={40} t="y = x" color={C.muted} size={48} o={d1} anchor="start" />
        <Lab p={P(5.6, -5.6)} dx={30} t="y = −x" color={C.muted} size={48} o={d1} anchor="start" />
        {quad.map(([x, y, t, qx, qy], i) => (
          <g key={i}>
            <Dot p={P(x, y)} color={PURPLE} o={ease(f, wf(scene, 0, 'r comma r') + i * 8, 10)} r={13} />
            <Lab p={P(x, y)} dx={qx} dy={qy} t={t} color={PURPLE} size={48} o={ease(f, wf(scene, 0, 'r comma r') + i * 8, 10)} anchor="start" />
          </g>
        ))}
        <Seg a={P(5, 5)} b={P(foot[0], foot[1])} color={MAG} prog={perp} w={8} dash="16 10" />
        <Lab p={P(3.6, 3.2)} dx={50} dy={0} t="= r" color={MAG} size={52} o={ease(f, wf(scene, 1, 'must also be r'), 12)} anchor="start" />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={60} weight={900} style={fadeUp(f, wf(scene, 0, 'faster way', 0, -8))}>
        A faster way: algebra
      </Text>
      <Eq y={240} tex={'\\text{center }(\\pm r,\\ \\pm r)'} start={wf(scene, 0, 'r comma r')} size={60} color={PURPLE} />
      <Eq y={320} tex={'\\text{distance to the line}=r'} start={wf(scene, 1, 'its distance')} size={56} color={MAG} />
      <Eq y={420} tex={'3x+4y-12'} start={tSl} size={60} />
      <Eq y={510} tex={'\\left|3x+4y-12\\right|'} start={wf(scene, 2, 'drop the sign')} size={60} />
      <Eq y={622} tex={'\\text{distance}=\\dfrac{\\left|3x+4y-12\\right|}{5}'} start={wf(scene, 2, 'divide by five')} size={60} color={C.green} />
      <Eq y={764} tex={'5=\\sqrt{3^2+4^2}'} start={wf(scene, 2, 'by five', 1)} size={52} color={C.muted} />
    </>
  );
};

const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const y0 = 120;
  const rowH = 78;
  const row = (i: number) => y0 + i * rowH + Math.floor(i / 2) * 10;
  const lit = (a: number) => ease(f, a, 14);
  const dot = (x: number, y: number, c: string, a: number) => {
    const o = lit(a);
    const pulse = win(f, a, a + 30);
    return (
      <g key={`${x},${y}`}>
        <circle cx={P(x, y)[0]} cy={P(x, y)[1]} r={14 + 22 * pulse} fill={c} opacity={0.25 * pulse} />
        <Dot p={P(x, y)} color={c} r={14} o={o} />
      </g>
    );
  };
  const g = wf(scene, 3, 'no positive');
  return (
    <>
      <Fig v={FULL} id="cases" lab={1}>
        <Diagonals o={1} />
        {dot(6, 6, PURPLE, wf(scene, 0, 'six'))}
        {dot(1, 1, GREEN, wf(scene, 0, 'one'))}
        {dot(-2, 2, ORANGE, wf(scene, 1, 'two'))}
        {dot(3, -3, BLUE, wf(scene, 2, 'three'))}
        <XMark at={P(-3, -3)} size={44} opacity={lit(g)} />
      </Fig>
      <EqSplit y={row(0)} size={52} parts={[['(r,\\ r):\\ |7r-12|', wf(scene, 0, 'seven r')], ['=5r', wf(scene, 0, 'five r')]]} />
      <EqSplit y={row(1)} x={PANEL + 60} size={52} parts={[['r=', wf(scene, 0, 'so r is')], [`\\textcolor{${PURPLE}}{6}`, wf(scene, 0, 'six')], ['\\text{ or }r=', wf(scene, 0, 'or')], [`\\textcolor{${GREEN}}{1}`, wf(scene, 0, 'one')]]} />
      <EqSplit y={row(2)} size={52} parts={[['(-r,\\ r):\\ |r-12|', wf(scene, 1, 'center negative')], ['=5r', wf(scene, 1, 'five r')]]} />
      <EqSplit y={row(3)} x={PANEL + 60} size={52} parts={[['12-r=5r', wf(scene, 1, 'twelve minus r')], ['\\Rightarrow\\ r=', wf(scene, 1, 'so r equals')], [`\\textcolor{${ORANGE}}{2}`, wf(scene, 1, 'two')]]} />
      <EqSplit y={row(4)} size={52} parts={[['(r,\\ -r):\\ |-r-12|', wf(scene, 2, 'center r comma negative')], ['=5r', wf(scene, 2, 'equals five')]]} />
      <EqSplit y={row(5)} x={PANEL + 60} size={52} parts={[['r+12=5r', wf(scene, 2, 'r plus twelve')], ['\\Rightarrow\\ r=', wf(scene, 2, 'so r equals')], [`\\textcolor{${BLUE}}{3}`, wf(scene, 2, 'three')]]} />
      <EqSplit y={row(6)} size={52} parts={[['(-r,\\ -r):\\ |-7r-12|', wf(scene, 3, 'center negative')], ['=5r', wf(scene, 3, 'equals five')]]} />
      <EqSplit y={row(7)} x={PANEL + 60} size={52} parts={[['7r+12=5r', wf(scene, 3, 'seven r plus')], [`\\Rightarrow\\ \\textcolor{${RED}}{\\text{no } r>0}`, g]]} />
    </>
  );
};

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const pul = (a: number) => 1 + 0.25 * win(f, a, a + 30);
  const sT = wf(scene, 0, 'three plus four plus five');
  const s3 = sT, s4 = wf(scene, 0, 'plus four'), s5 = wf(scene, 0, 'plus five');
  const on = ease(f, sT - 6, 10);
  return (
    <>
      <Fig v={FULL} id="bonus" lab={1}>
        {ALL.map((k, i) => <Circ key={i} v={FULL} k={k} o={0.5} />)}
        {ALL.map((k, i) => <Dot key={i} p={P(k.c[0], k.c[1])} color={k.color} r={12} />)}
        <g opacity={on} transform={`translate(${P(0, 1.5)[0] - 34} ${P(0, 1.5)[1]}) scale(${pul(s3)})`}><Lab p={[0, 0]} t="3" color={CYAN} size={60} /></g>
        <g opacity={on} transform={`translate(${P(2, 0)[0]} ${P(2, 0)[1] + 50}) scale(${pul(s4)})`}><Lab p={[0, 0]} t="4" color={MAG} size={60} /></g>
        <g opacity={on} transform={`translate(${P(2, 1.5)[0] + 38} ${P(2, 1.5)[1] - 30}) scale(${pul(s5)})`}><Lab p={[0, 0]} t="5" size={60} /></g>
      </Fig>
      <EqSplit y={130} size={60} parts={[['1+6+2+3', wf(scene, 0, 'four radii')], ['=12', wf(scene, 0, 'twelve')]]} />
      <EqSplit y={240} size={60} parts={[['3+4+5', sT], ['=12', wf(scene, 0, 'twelve', 0, 0, 1)]]} />
      <Text x={PANEL} y={345} w={940} size={56} weight={900} color={C.primary} style={fadeUp(f, wf(scene, 0, 'the perimeter'))}>
        = the perimeter!
      </Text>
      <Card x={PANEL} y={450} w={940} start={wf(scene, 1, 'in every right triangle', 0, -4)} color={C.violet} size={52}>
        Every right triangle: the 4 radii add up to the perimeter
      </Card>
      <Pill x={PANEL} y={730} color={C.primary} style={{ fontSize: 52, padding: '12px 36px', ...fadeUp(f, wf(scene, 2, 'pick this way')) }}>
        Hard to draw? Use the formula
      </Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  // opacity of [inside, big, left, low] after each line's trap starts
  const S = [[1, 1, 1, 1], [1, 0.15, 0.15, 0.15], [1, 0.15, 1, 1], [1, 1, 0.15, 0.15], [0.15, 1, 1, 1]];
  const tm = [wf(scene, 0, 'only the circle'), wf(scene, 1, 'one plus two plus three'), wf(scene, 2, 'one plus six'), wf(scene, 3, 'two plus three plus six')];
  const cur = (k: number) => {
    let o = S[0][k];
    for (let i = 1; i < S.length; i++) o += (S[i][k] - S[i - 1][k]) * ease(f, tm[i - 1], 14);
    return o;
  };
  const ys = [130, 290, 450, 610];
  const rows: [string, string, string][] = [['A', '1', 'only the inside point'], ['B', '6', '1 + 2 + 3: the big one missed'], ['C', '7', '1 + 6: the 2 and the 3 missed'], ['D', '11', '2 + 3 + 6: inside one left out']];
  return (
    <>
      <Fig v={FULL} id="traps" lab={1}>
        {ALL.map((k, i) => <Circ key={i} v={FULL} k={k} o={cur(i) * 0.8} />)}
        {ALL.map((k, i) => <Dot key={i} p={P(k.c[0], k.c[1])} color={k.color} r={12} o={cur(i)} />)}
      </Fig>
      {rows.map(([l, val, why], i) => (
        <Card key={l} x={PANEL} y={ys[i]} w={940} start={wf(scene, i, 'choice') + 4} color={RED} size={48}>
          <span style={{ textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 7, marginRight: 22 }}>
            {l}  {val}
          </span>
          <span style={{ color: RED, opacity: ease(f, tm[i], 10) }}>→ {why}</span>
        </Card>
      ))}
    </>
  );
};

// ---------- variant ----------

const VAB: [number, number, number] = [7, 24, 168];

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tL = wf(scene, 0, 'seven x');
  const tBoth = wf(scene, 1, 'both axes');
  return (
    <>
      <Fig v={VARV} id="variant" ab={VAB} lab={1} />
      <Chip x={CP} y={140} start={tBoth}><Tex tex="x=0" size={54} /></Chip>
      <Chip x={CP + 250} y={140} start={tBoth + 6}><Tex tex="y=0" size={54} /></Chip>
      <Chip x={CP} y={260} start={tL}><Tex tex="7x+24y=168" size={54} /></Chip>
      <Card x={CP} y={440} w={880} start={wf(scene, 1, 'add up d', 0, -4)} color={C.violet} size={56}>
        <Mark on={wf(scene, 1, 'add up d')}>Sum of d = ?</Mark>
      </Card>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = ease(f, wf(scene, 1, 'inside', 0, -10), 30);
  const v = lerpV(VARV, VARS, t1);
  const P = mk(v);
  const sideO = ease(f, wf(scene, 0, 'sides seven', 1), 10) * (1 - t1);
  const K: Circle[] = [
    { c: [3, 3], r: 3, color: GREEN },
    { c: [28, 28], r: 28, color: PURPLE },
    { c: [-4, 4], r: 4, color: ORANGE },
    { c: [21, -21], r: 21, color: BLUE },
  ];
  const rT = [wf(scene, 1, 'r is three', 2), wf(scene, 2, 'r is twenty eight', 2), wf(scene, 3, 'r is four', 2), wf(scene, 4, 'r is twenty one', 2)];
  const y0 = 112, rh = 67;
  const ry = (k: number) => y0 + k * rh;
  const X0 = 790;
  const cen = ['(3,\\ 3)', '(28,\\ 28)', '(-4,\\ 4)', '(21,\\ -21)'];
  const rv = ['3', '28', '4', '21'];
  const lastEnd = lineEnd(scene, 5);
  return (
    <>
      <Fig v={v} id="vans" ab={VAB} lab={1 - t1}>
        <Lab p={P(12, 0)} dy={50} t="24" color={MAG} o={ease(f, wf(scene, 0, 'twenty four'), 10) * (1 - t1)} />
        <Lab p={P(0, 3.5)} dx={-34} t="7" color={CYAN} o={sideO} />
        <Lab p={P(12, 3.5)} dx={40} dy={-30} t="25" o={ease(f, wf(scene, 0, 'twenty five'), 10) * (1 - t1)} />
        {K.map((k, i) => <Circ key={i} v={v} k={k} prog={ease(f, rT[i] - 14, 24)} w={5} />)}
        {K.map((k, i) => <Dot key={i} p={P(k.c[0], k.c[1])} color={k.color} r={9} o={ease(f, rT[i] - 14, 10)} />)}
      </Fig>
      <EqSplit x={X0} y={ry(0)} size={52} parts={[['(24-r)', wf(scene, 1, 'twenty four minus r')], ['+(7-r)', wf(scene, 1, 'seven minus r')], ['=25', wf(scene, 1, 'is twenty five')], ['\\Rightarrow\\ r=', wf(scene, 1, 'so r is')], [`\\textcolor{${GREEN}}{3}`, rT[0]]]} />
      <Eq x={X0 + 60} y={ry(1)} size={52} start={rT[0]} color={GREEN} tex={`\\text{center }${cen[0]}`} />
      <EqSplit x={X0} y={ry(2)} size={52} parts={[['(r-24)', wf(scene, 2, 'r minus twenty four')], ['+(r-7)', wf(scene, 2, 'r minus seven')], ['=25', wf(scene, 2, 'is twenty five')], ['\\Rightarrow\\ r=', wf(scene, 2, 'so r is')], [`\\textcolor{${PURPLE}}{28}`, rT[1]]]} />
      <Eq x={X0 + 60} y={ry(3)} size={52} start={rT[1]} color={PURPLE} tex={`\\text{center }${cen[1]}`} />
      <EqSplit x={X0} y={ry(4)} size={52} parts={[['24+r', wf(scene, 3, 'twenty four plus r')], ['=25', wf(scene, 3, 'is twenty five')], ['+(7-r)', wf(scene, 3, 'seven minus r')], ['\\Rightarrow\\ r=', wf(scene, 3, 'so r is')], [`\\textcolor{${ORANGE}}{4}`, rT[2]]]} />
      <Eq x={X0 + 60} y={ry(5)} size={52} start={rT[2]} color={ORANGE} tex={`\\text{center }${cen[2]}`} />
      <EqSplit x={X0} y={ry(6)} size={52} parts={[['7+r', wf(scene, 4, 'seven plus r')], ['=25', wf(scene, 4, 'is twenty five')], ['+(24-r)', wf(scene, 4, 'twenty four minus r')], ['\\Rightarrow\\ r=', wf(scene, 4, 'so r is')], [`\\textcolor{${BLUE}}{21}`, rT[3]]]} />
      <Eq x={X0 + 60} y={ry(7)} size={52} start={rT[3]} color={BLUE} tex={`\\text{center }${cen[3]}`} />
      <EqSplit x={X0} y={ry(8) + 8} size={60} parts={[['3', wf(scene, 5, 'three')], ['+28', wf(scene, 5, 'twenty eight')], ['+4', wf(scene, 5, 'plus four')], ['+21', wf(scene, 5, 'twenty one')], ['=56', wf(scene, 5, 'fifty six')]]} />
      <Eq x={X0 + 40} y={ry(9) + 12} size={60} start={wf(scene, 5, 'the perimeter')} color={C.green} tex={'=7+24+25'} />
      <Answer x={1700} y={725} value="56" chime={CHIME} start={lastEnd} />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = ease(f, at(scene, 1, 0), 24);
  const v = lerpV(CLOSE, FULL, t1);
  const P = mk(v);
  const [cx, cy] = P(1, 1);
  const d0 = ease(f, wf(scene, 0, 'center of a circle'), 16);
  const ins = wf(scene, 1, 'one inside');
  const acr = wf(scene, 1, 'one across', 0, -6);
  return (
    <>
      <Fig v={v} id="recap" lab={1}>
        <g opacity={1 - t1}>
          <circle cx={cx} cy={cy} r={v.u * d0} fill={GREEN} opacity={0.13} />
          <circle cx={cx} cy={cy} r={v.u * d0} fill="none" stroke={GREEN} strokeWidth={7} />
        </g>
        <Perps v={v} lab={1 - t1} o={1 - t1} dotR={14} />
        {ALL.map((k, i) => (
          <g key={i}>
            <Circ v={v} k={k} prog={ease(f, i === 0 ? ins : acr + (i - 1) * 6, 14)} o={0.4 * t1} />
            <Dot p={P(k.c[0], k.c[1])} color={k.color} r={13} o={i === 0 ? t1 : ease(f, acr + (i - 1) * 6, 10)} />
          </g>
        ))}
      </Fig>
      <Card x={CP} y={190} w={880} start={wf(scene, 0, 'equally far', 0, -4)} color={C.primary} size={52}>
        Equally far from 3 lines = the center of a circle touching all 3
      </Card>
      <Card x={CP} y={500} w={880} start={wf(scene, 1, 'the lines make a triangle', 0, -4)} color={C.violet} size={52}>
        Triangle: 1 point inside + 1 across each side
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-circle': Circle1,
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
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the three lines, one green point with its three equal dashed perpendiculars. No circles, no other points, no numbers.
export const Thumb: React.FC = () => {
  const v: V = { ox: 200, oy: 440, u: 70, clip: FULL.clip };
  const P = mk(v);
  const D = P(1, 1);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span key="j">Spots<span style={{ color: RED }}>?</span></span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <defs><clipPath id="tclip"><rect x={0} y={0} width={680} height={640} rx={20} /></clipPath></defs>
        <g clipPath="url(#tclip)">
          <path d={`M ${P(0, 0).join(' ')} L ${P(4, 0).join(' ')} L ${P(0, 3).join(' ')} Z`} fill={C.primary} opacity={0.2} />
          <line x1={P(-9, 0)[0]} y1={P(-9, 0)[1]} x2={P(20, 0)[0]} y2={P(20, 0)[1]} stroke={LINE} strokeWidth={8} />
          <line x1={P(0, -9)[0]} y1={P(0, -9)[1]} x2={P(0, 20)[0]} y2={P(0, 20)[1]} stroke={LINE} strokeWidth={8} />
          <line x1={P(-4, 6)[0]} y1={P(-4, 6)[1]} x2={P(13, -6.75)[0]} y2={P(13, -6.75)[1]} stroke={LINE} strokeWidth={8} />
          {FEET.map((ft, i) => {
            const F = P(ft[0], ft[1]);
            return <line key={i} x1={D[0]} y1={D[1]} x2={F[0]} y2={F[1]} stroke={GREEN} strokeWidth={9} strokeDasharray="18 12" strokeLinecap="round" />;
          })}
          <circle cx={D[0]} cy={D[1]} r={20} fill={GREEN} stroke="#fff" strokeWidth={5} />
        </g>
      </svg>
    </ThumbFrame>
  );
};
