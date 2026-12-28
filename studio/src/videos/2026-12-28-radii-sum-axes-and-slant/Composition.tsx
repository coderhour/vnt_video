import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, fadeTo } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Mark, Pill, Text } from '../../lib/ui';
import WORDS from './words.json';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-28-radii-sum-axes-and-slant';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry: maths plane, y up; screen = (ox + u x, oy - u y) ----------
type V = { ox: number; oy: number; u: number };
const mk = (v: V) => (x: number, y: number): Pt => [v.ox + v.u * x, v.oy - v.u * y];
const FULL: V = { ox: 328, oy: 598, u: 40 };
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
}> = ({ v, id, ab = [3, 4, 12], tri = 1, hl = [0, 0, 0], lab = 0, showAB = true, aOff = [-38, 8], bOff = [6, 48], under, children }) => {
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
    <text x={p[0] + dx} y={p[1] + dy} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(48, size)} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke="#fff" strokeWidth={9} strokeLinejoin="round">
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
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; size?: number; children: React.ReactNode; o?: number }> = ({ x, y, w, start, color = C.violet, size = 52, children, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '16px 30px', fontSize: Math.max(48, size), fontWeight: 800, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...s, opacity: (s.opacity as number) * o }}>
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

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (`skip` = word inside the phrase, `nth` = which occurrence). Throws when it is not spoken. */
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
const T = String.raw;
const tc = (color: string, s: string | number) => T`\textcolor{${color}}{${s}}`;

type Part = [string, number];
/** One equation whose parts (KaTeX) appear at their own frames. */
const EqP: React.FC<{ x?: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string }> = ({ x = PANEL, y, parts, size = 56, color = C.ink, lastColor }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 8, alignItems: 'center' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={Math.max(56, size)} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Fade: React.FC<{ at: number; children: React.ReactNode }> = ({ at: s, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, s, 8) }}>{children}</span>;
};

/** A chip or choice with a red bar across it (the wrong idea, struck). */
const Strike: React.FC<{ at: number; children: React.ReactNode }> = ({ at: s, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span style={{ position: 'absolute', left: -6, top: '50%', height: 8, width: `${(p * 100) + 2}%`, background: RED, borderRadius: 4, opacity: p > 0 ? 1 : 0 }} />
    </span>
  );
};

/** Countdown shrunk so the question card and the choices fit above it (text stays >= 48 px). */
const SmallCountdown: React.FC<{ scene: Scene; x: number; y: number; s: number }> = ({ scene, x, y, s }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: '0 0' }}>
    <Countdown scene={scene} seconds={5} x={230} y={260} tick={TICK} label={<span style={{ fontSize: Math.ceil(48 / s), whiteSpace: 'nowrap' }}>Pause<span style={{ color: C.primary }}>!</span></span>} />
  </div>
);

const CHOICES = ['1', '6', '7', '11', '12'];
const PROMPT_Y = 125;

/** Mark that is as bold as the card before it lights up, so the line does not reflow. */
const BoldMark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) =>
  useCurrentFrame() > on ? <Mark on={on}>{children}</Mark> : <span style={{ padding: '0 4px' }}>{children}</span>;

/** The question card (verbatim prompt) and the choice row, shown on the question, asked and pause cards. */
const QCard: React.FC<{ y: number; start: number; markAt?: number; choicesY: number; choices?: boolean }> = ({ y, start, markAt, choicesY, choices = true }) => (
  <>
    <Card x={PANEL} y={y} w={940} start={start} color={C.violet} size={50}>
      What is the {markAt === undefined ? 'sum of the radii' : <BoldMark on={markAt}>sum of the radii</BoldMark>} of all circles that are tangent to the <span style={{ whiteSpace: 'nowrap' }}>x-axis,</span> the <span style={{ whiteSpace: 'nowrap' }}>y-axis</span> and the line <span style={{ whiteSpace: 'nowrap' }}><Tex tex="3x+4y=12" size={54} />?</span>
    </Card>
    {choices && <Choices x={PANEL} y={choicesY} items={CHOICES.map((c) => <Tex key={c} tex={c} size={54} />)} start={() => start} />}
  </>
);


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
      <Pill x={PANEL} y={640} color={C.violet} style={{ fontSize: 72, padding: '14px 50px', ...fadeUp(f, wf(scene, 1, 'guess')) }}>
        Guess now!
      </Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x1 = wf(scene, 1, 'x axis'), y1 = wf(scene, 1, 'y axis'), s1 = wf(scene, 1, 'and'), e1 = wf(scene, 1, 'twelve', 0, 24);
  const hx = win(f, x1, y1 - 4); // y = 0: horizontal axis
  const hy = win(f, y1, s1 - 4); // x = 0: vertical axis
  const hab = win(f, s1, e1);
  const tg = wf(scene, 2, 'tangent', 0, 0, 1);
  return (
    <>
      <Fig v={FULL} id="question" hl={[hx, hy, hab]}>
        <Circ v={FULL} k={INC} />
      </Fig>
      <Chip x={PANEL} y={112} start={-10} on={hx}><span style={{ fontSize: 54 }}>x-axis</span></Chip>
      <Chip x={PANEL + 235} y={112} start={-10} on={hy}><span style={{ fontSize: 54 }}>y-axis</span></Chip>
      <Chip x={PANEL + 470} y={112} start={-10} on={hab}><Tex tex="3x+4y=12" size={56} /></Chip>
      <QCard y={234} start={-10} markAt={wf(scene, 2, 'sum')} choicesY={562} />
      <Stage>
        <g opacity={ease(f, tg, 12)}>
          <line x1={PANEL} y1={820} x2={PANEL + 330} y2={820} stroke={LINE} strokeWidth={6} strokeLinecap="round" />
          <circle cx={PANEL + 165} cy={760} r={60} fill={GREEN} opacity={0.14} />
          <circle cx={PANEL + 165} cy={760} r={60} fill="none" stroke={GREEN} strokeWidth={7} />
          <circle cx={PANEL + 165} cy={820} r={10} fill={C.ink} />
        </g>
      </Stage>
      <Text x={PANEL + 380} y={724} w={560} size={52} weight={900} color={GREEN} style={{ whiteSpace: 'nowrap', ...fadeUp(f, tg) }}>
        tangent = just touching
      </Text>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const [fourF, threeF] = [wf(scene, 0, 'four'), wf(scene, 0, 'three')];
  const side3 = wf(scene, 1, 'three', 0, 0, 1), side4 = wf(scene, 1, 'four'), side5 = wf(scene, 1, 'five');
  return (
    <>
      <Fig v={FULL} id="asked" lab={ease(f, 0, 10)} hl={[0, 0, 0]}>
        <Circ v={FULL} k={INC} o={0.9} />
        <Dot p={P(4, 0)} o={ease(f, fourF, 10)} color={MAG} r={13} />
        <Dot p={P(0, 3)} o={ease(f, threeF, 10)} color={CYAN} r={13} />
        <Lab p={P(0, 1.2)} dx={-30} t="3" color={CYAN} o={ease(f, side3, 10)} />
        <Lab p={P(2, 0)} dy={50} t="4" color={MAG} o={ease(f, side4, 10)} />
        <Lab p={P(2, 1.5)} dx={38} dy={-30} t="5" color={C.ink} o={ease(f, side5, 10)} size={60} />
      </Fig>
      <QCard y={PROMPT_Y} start={-10} choicesY={456} />
      <Eq y={582} x={PANEL} tex={'B=(4,\\ 0)'} start={fourF} color={MAG} size={64} />
      <Eq y={582} x={PANEL + 470} tex={'A=(0,\\ 3)'} start={threeF} color={CYAN} size={64} />
      <Card x={PANEL} y={700} w={760} start={wf(scene, 1, 'right')} color={C.primary} size={54}>
        Right triangle: sides{' '}
        <Fade at={side3}><span style={{ color: CYAN }}>3</span></Fade>
        <Fade at={side4}>, <span style={{ color: MAG }}>4</span></Fade>
        <Fade at={side5}>, 5</Fade>
      </Card>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  return (
    <>
      {variant ? <VariantFig id="try2" /> : (
        <Fig v={FULL} id="try1" lab={1}>
          <Circ v={FULL} k={INC} o={0.9} />
          <Lab p={P(2, 0)} dy={50} t="4" color={MAG} />
          <Lab p={P(0, 1.2)} dx={-30} t="3" color={CYAN} />
          <Lab p={P(2, 1.5)} dx={38} dy={-30} t="5" size={60} />
        </Fig>
      )}
      {variant ? (
        <>
          <VariantCard y={PROMPT_Y} start={-10} />
          <SmallCountdown scene={scene} x={900} y={430} s={0.75} />
          <Text x={1290} y={520} w={590} size={56} weight={800} style={fadeUp(f, 6)}>Comment your answer, then pause the video!</Text>
        </>
      ) : (
        <>
          <QCard y={PROMPT_Y} start={-10} choicesY={456} />
          <SmallCountdown scene={scene} x={1230} y={554} s={0.52} />
          <Text x={PANEL} y={650} w={330} size={50} weight={800} style={fadeUp(f, 6)}>Comment your answer!</Text>
        </>
      )}
    </>
  );
};

// ---------- solution 1 ----------

const Swatch: React.FC<{ color: string; o: number; children: React.ReactNode }> = ({ color, o, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 24, opacity: o }}>
    <div style={{ width: 60, height: 44, borderRadius: 12, background: color }} />
    {children}
  </div>
);

const Where: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const BIGV = 100;
  const tf = wf(scene, 1, 'triangle'), cf = wf(scene, 1, 'corners'), af = wf(scene, 1, 'across');
  const tri = ease(f, tf, 12);
  const cA = ease(f, cf - 8, 10), cB = ease(f, cf + 4, 10), cC = ease(f, cf + 16, 10);
  const sA = ease(f, af, 10), sB = ease(f, af + 10, 10), sC = ease(f, af + 20, 10);
  const GREY = 'rgba(138,145,160,0.5)';
  const PURP = 'rgba(123,97,255,0.2)';
  const l3 = at(scene, 3, 0);
  const fadeCorner = fadeTo(f, l3, 0.45);
  const xo = ease(f, wf(scene, 2, "can't"), 12);
  const gA = wf(scene, 3, 'across');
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
        <Circ v={FULL} k={{ c: [-1, 5], r: 1, color: '#6b7280' }} o={ease(f, wf(scene, 2, 'circle'), 12)} fill={0.12} />
        <XMark at={P(-2.2, -2.2)} size={46} opacity={xo} />
        <XMark at={P(-3, 8.5)} size={46} opacity={xo} />
        <XMark at={P(8.5, -2)} size={46} opacity={xo} />
        <Circ v={FULL} k={INC} o={ease(f, wf(scene, 3, 'inside'), 12)} />
        <Glow p={P(6, 6)} o={ease(f, gA, 12)} />
        <Glow p={P(-2.7, 1.6)} o={ease(f, gA + 14, 12)} />
        <Glow p={P(3, -3)} o={ease(f, gA + 28, 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={70} weight={900} style={fadeUp(f, wf(scene, 0, 'where'))}>
        Where can a circle sit?
      </Text>
      <div style={{ position: 'absolute', left: PANEL, top: 300, display: 'flex', flexDirection: 'column', gap: 26, fontSize: 52, fontWeight: 800 }}>
        <Swatch o={ease(f, tf, 10)} color="rgba(12,194,129,0.5)">the triangle</Swatch>
        <Swatch o={ease(f, cf, 10)} color="rgba(138,145,160,0.7)">3 corners</Swatch>
        <Swatch o={ease(f, af, 10)} color="rgba(123,97,255,0.45)">3 across the sides</Swatch>
      </div>
      <Card x={PANEL} y={630} w={940} start={wf(scene, 2, 'corner')} color={RED} size={48} o={1 - ease(f, l3, 10)}>
        A corner piece touches only 2 lines
      </Card>
      <Card x={PANEL} y={630} w={940} start={wf(scene, 3, 'four')} color={C.primary} size={50}>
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
  const V1: V = { ox: 400, oy: 690, u: 90 };
  const P = mk(V1);
  const K: Circle = { c: [2, 2], r: 2, color: GREEN };
  const O = P(0, 0), X = P(2, 0), Y = P(0, 2), Cc = P(2, 2);
  const cc: Pt = [1260, 640], rr = 110, pp: Pt = [1730, 470];
  const [t1, t2] = tangentPts(pp, cc, rr);
  const touch = wf(scene, 0, 'touches'), dist = wf(scene, 0, 'distance');
  const o2 = ease(f, wf(scene, 1, 'two'), 12);
  return (
    <>
      <Fig v={V1} id="tools" showAB={false} tri={0}>
        <Circ v={V1} k={K} prog={ease(f, wf(scene, 0, 'circle'), 30)} />
        <rect x={O[0]} y={Cc[1]} width={Cc[0] - O[0]} height={O[1] - Cc[1]} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" opacity={ease(f, touch, 12)} />
        <Seg a={O} b={X} color={GREEN} o={ease(f, touch, 10)} />
        <Seg a={O} b={Y} color={GREEN} o={ease(f, wf(scene, 0, 'one'), 10)} />
        <Dot p={X} color={GREEN} o={ease(f, touch, 10)} />
        <Dot p={Y} color={GREEN} o={ease(f, wf(scene, 0, 'one'), 10)} />
        <Lab p={[(O[0] + X[0]) / 2 + 50, O[1]]} dy={56} t="r from O" o={ease(f, dist, 10)} color={GREEN} />
        <Lab p={[O[0], (O[1] + Y[1]) / 2]} dx={-12} t="r from O" anchor="end" o={ease(f, wf(scene, 0, 'r'), 10)} color={GREEN} />
        <Dot p={Cc} color={GREEN} o={ease(f, wf(scene, 0, 'corner'), 10)} />
        <Lab p={Cc} dy={-42} t="(r, r)" o={ease(f, wf(scene, 0, 'corner'), 10)} />
      </Fig>
      <Text x={PANEL} y={130} w={940} size={56} weight={900} style={fadeUp(f, 4)}>
        Tool 1: touch both axes
      </Text>
      <Eq y={215} tex={'\\text{touch points: } (r,\\ 0)\\text{ and }(0,\\ r)'} start={dist} size={56} />
      <Text x={PANEL} y={330} w={940} size={56} weight={900} style={fadeUp(f, wf(scene, 1, 'second'))}>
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
        <Lab p={[1480, 790]} t="equal lengths" o={ease(f, wf(scene, 1, 'equally'), 12)} color={MAG} size={54} />
      </Stage>
    </>
  );
};

const Inside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 360, oy: 730, u: 100 };
  const P = mk(v);
  const B = P(4, 0), A = P(0, 3), T = P(1.6, 1.8), X = P(1, 0), Y = P(0, 1);
  const s0 = ease(f, wf(scene, 0, 'distance'), 10);
  const fb = wf(scene, 1, 'four'), fa = wf(scene, 1, 'three');
  const s1 = ease(f, fb, 14), s2 = ease(f, fa, 14);
  return (
    <>
      <Fig v={v} id="inside" lab={1}>
        <Circ v={v} k={INC} prog={ease(f, wf(scene, 0, 'inside'), 30)} w={8} />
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
        <Lab p={P(1, 1)} t="r = 1" color={GREEN} size={50} o={ease(f, wf(scene, 2, 'one'), 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={50} weight={800} style={fadeUp(f, wf(scene, 0, 'legs'))}>
        Touching the legs: <span style={{ color: GREEN }}>r</span> from the corner
      </Text>
      <Eq y={270} tex={'\\text{from } B:\\ 4-r'} start={fb} color={MAG} />
      <Eq y={370} tex={'\\text{from } A:\\ 3-r'} start={fa} color={CYAN} />
      <EqP y={490} size={64} parts={[['(4-r)+(3-r)', wf(scene, 2, 'four')], ['=5', wf(scene, 2, 'five')]]} />
      <Eq y={590} tex={'7-2r=5'} start={wf(scene, 2, 'so')} size={64} />
      <Eq y={690} tex={'r=1'} start={wf(scene, 2, 'one')} size={72} color={C.green} />
    </>
  );
};

const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 236, oy: 745, u: 48 };
  const P = mk(v);
  const B = P(4, 0), A = P(0, 3), T = P(2.4, 1.2);
  const dA = ease(f, wf(scene, 0, 'beyond a', 0), 10), dB = ease(f, wf(scene, 0, 'beyond b', 0), 10);
  const fb = wf(scene, 1, 'four'), fa = wf(scene, 1, 'three');
  const s1 = ease(f, fb, 14), s2 = ease(f, fa, 14);
  return (
    <>
      <Fig v={v} id="big" lab={1}>
        <Circ v={v} k={BIG} prog={ease(f, wf(scene, 0, 'circle'), 40)} w={8} />
        <Dot p={P(6, 0)} color={PURPLE} o={dB} />
        <Dot p={P(0, 6)} color={PURPLE} o={dA} />
        <Seg a={B} b={P(6, 0)} color={MAG} o={s1} ticks={1} />
        <Seg a={A} b={P(0, 6)} color={CYAN} o={s2} ticks={2} />
        <Seg a={B} b={T} color={MAG} o={s1} ticks={1} />
        <Seg a={A} b={T} color={CYAN} o={s2} ticks={2} />
        <Dot p={T} o={s2} />
        <Lab p={P(5, 0)} dy={-40} t="r − 4" color={MAG} o={s1} />
        <Lab p={P(0, 4.5)} dx={58} anchor="start" t="r − 3" color={CYAN} o={s2} />
        <Lab p={P(6, 6)} t="r = 6" color={PURPLE} size={64} o={ease(f, wf(scene, 2, 'six'), 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={50} weight={800} style={fadeUp(f, wf(scene, 0, 'slanted'))}>
        Across the slanted side
      </Text>
      <Eq y={245} tex={'\\text{from } B:\\ r-4'} start={fb} color={MAG} />
      <Eq y={335} tex={'\\text{from } A:\\ r-3'} start={fa} color={CYAN} />
      <EqP y={450} size={64} parts={[['(r-4)+(r-3)', wf(scene, 2, 'together')], ['=5', wf(scene, 2, 'five')]]} />
      <Eq y={540} tex={'2r-7=5'} start={wf(scene, 2, 'so')} size={64} />
      <Eq y={630} tex={'2r=12'} start={wf(scene, 2, 'twelve')} size={64} />
      <Eq y={720} tex={'r=6'} start={wf(scene, 2, 'six')} size={72} color={C.green} />
    </>
  );
};

const Left: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 465, oy: 520, u: 75 };
  const P = mk(v);
  const B = P(4, 0), A = P(0, 3), T = P(-0.8, 3.6);
  const s1 = ease(f, wf(scene, 1, 'height'), 12), s1b = ease(f, wf(scene, 1, 'three'), 12);
  const s2 = ease(f, wf(scene, 2, 'negative'), 12), s2b = ease(f, wf(scene, 2, 'four'), 14);
  const sAB = ease(f, wf(scene, 3, 'along'), 14), s5 = ease(f, wf(scene, 3, 'five'), 12), s3 = ease(f, wf(scene, 3, 'three'), 14);
  return (
    <>
      <Fig v={v} id="left" lab={1} aOff={[34, -30]}>
        <Circ v={v} k={LEFT} prog={ease(f, wf(scene, 0, 'circle'), 36)} w={8} />
        <Dot p={P(0, 2)} color={ORANGE} o={s1} />
        <Dot p={P(-2, 0)} color={ORANGE} o={s2} />
        <Seg a={B} b={P(-2, 0)} color={MAG} o={s2} ticks={1} />
        <Seg a={B} b={A} color={MAG} o={sAB} ticks={0} />
        <Seg a={A} b={P(0, 2)} color={CYAN} o={s1b} ticks={2} />
        <Seg a={A} b={T} color={CYAN} o={s3} ticks={2} />
        <Dot p={T} o={s3} />
        <Lab p={P(0, 2.5)} dx={-44} anchor="end" t="3 − r" color={CYAN} o={s1b} />
        <Lab p={P(1, 0)} dy={56} t="4 + r" color={MAG} o={s2b} />
        <Lab p={P(2, 1.5)} dx={44} dy={-30} t="5" color={MAG} o={s5} />
        <Lab p={P(-1, 3.75)} dx={34} dy={-40} anchor="start" t="3 − r" color={CYAN} o={s3} />
        <Lab p={P(-2, 1.1)} t="r = 2" color={ORANGE} size={56} o={ease(f, wf(scene, 3, 'two'), 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={50} weight={800} style={fadeUp(f, wf(scene, 0, 'y axis'))}>
        Across the side on the y-axis
      </Text>
      <Eq y={250} tex={'\\text{from } A:\\ 3-r'} start={wf(scene, 1, 'three')} color={CYAN} />
      <Eq y={350} tex={'\\text{from } B:\\ 4+r'} start={wf(scene, 2, 'four')} color={MAG} />
      <EqP y={490} size={64} parts={[['4+r', wf(scene, 3, 'from')], ['=5', wf(scene, 3, 'five')], ['+(3-r)', wf(scene, 3, 'plus')]]} />
      <Eq y={595} tex={'4+r=8-r'} start={wf(scene, 3, 'equal')} size={64} />
      <Eq y={700} tex={'r=2'} start={wf(scene, 3, 'two')} size={72} color={C.green} />
    </>
  );
};

const Low: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 300, oy: 375, u: 70 };
  const P = mk(v);
  const B = P(4, 0), A = P(0, 3), T = P(4.8, -0.6);
  const s0 = ease(f, wf(scene, 0, 'same'), 12);
  const s1 = ease(f, wf(scene, 1, 'three'), 12);
  const s2 = ease(f, wf(scene, 2, 'five'), 14), s2b = ease(f, wf(scene, 2, 'four'), 14);
  return (
    <>
      <Fig v={v} id="low" lab={1} bOff={[44, -34]}>
        <Circ v={v} k={LOW} prog={ease(f, wf(scene, 0, 'circle'), 36)} w={8} />
        <Dot p={P(3, 0)} color={BLUE} o={s0} />
        <Dot p={P(0, -3)} color={BLUE} o={s0} />
        <Seg a={A} b={P(0, -3)} color={CYAN} o={s1} />
        <Seg a={A} b={B} color={CYAN} o={s2} />
        <Seg a={B} b={T} color={MAG} o={s2b} ticks={1} />
        <Seg a={B} b={P(3, 0)} color={MAG} o={s2b} ticks={1} />
        <Dot p={T} o={s2b} />
        <Lab p={P(0, -1.5)} dx={-18} anchor="end" t="3 + r" color={CYAN} o={s1} />
        <Lab p={P(2, 1.5)} dx={44} dy={-30} t="5" color={CYAN} o={s2} />
        <Lab p={P(3.5, 0)} dy={68} t="4 − r" color={MAG} o={s2b} />
        <Lab p={T} dx={34} dy={40} anchor="start" t="4 − r" color={MAG} o={s2b} />
        <Lab p={P(3, -3)} t="r = 3" color={BLUE} size={56} o={ease(f, wf(scene, 3, 'three', 0, 0, 1), 12)} />
      </Fig>
      <Text x={PANEL} y={150} w={940} size={50} weight={800} style={fadeUp(f, wf(scene, 0, 'x axis'))}>
        Across the side on the x-axis
      </Text>
      <Eq y={235} tex={'\\text{y-axis, from } A:\\ 3+r'} start={wf(scene, 1, 'three')} color={CYAN} size={56} />
      <Eq y={335} tex={'\\text{slant, from } A:\\ 5+(4-r)'} start={wf(scene, 2, 'four')} color={CYAN} size={56} />
      <Eq y={420} x={PANEL + 40} tex={'=9-r'} start={wf(scene, 2, 'more')} color={CYAN} size={56} />
      <Eq y={540} tex={'3+r=9-r'} start={wf(scene, 3, 'minus')} size={64} />
      <Eq y={650} tex={'r=3'} start={wf(scene, 3, 'three', 0, 0, 1)} size={72} color={C.green} />
    </>
  );
};

const ALL = [INC, BIG, LEFT, LOW];

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const times = [wf(scene, 0, 'one'), wf(scene, 0, 'six'), wf(scene, 0, 'two'), wf(scene, 0, 'three')];
  const labels = ['1', '6', '2', '3'];
  const tw = wf(scene, 0, 'twelve');
  return (
    <>
      <Fig v={FULL} id="answer" lab={1}>
        {ALL.map((k, i) => (
          <Circ key={i} v={FULL} k={k} prog={ease(f, times[i] - 6, 20)} />
        ))}
        {ALL.map((k, i) => (
          <Lab key={i} p={k === LEFT ? P(-2.4, 1.6) : P(k.c[0], k.c[1])} t={labels[i]} color={k.color} size={i === 0 ? 52 : 72} o={ease(f, times[i], 8)} />
        ))}
      </Fig>
      <EqP y={300} size={84} parts={[['1', times[0]], ['+6', times[1]], ['+2', times[2]], ['+3', times[3]], ['=12', tw]]} />
      <Answer x={1500} y={640} value="E" chime={CHIME} start={lineEnd(scene, 0) - 6} />
    </>
  );
};

// ---------- solution 2 ----------

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const d1 = ease(f, wf(scene, 1, 'center'), 12);
  const dots = ease(f, wf(scene, 1, 'maybe'), 12) * (1 - ease(f, at(scene, 2, 0), 8));
  const foot: Pt = [1 + 0.6, 1 + 0.8];
  const perp = ease(f, wf(scene, 2, 'slanted'), 14);
  const c3 = tc(CYAN, 3), c4 = tc(MAG, 4);
  return (
    <>
      <Fig v={FULL} id="setup" lab={1}>
        <line x1={P(-9, -9)[0]} y1={P(-9, -9)[1]} x2={P(14, 14)[0]} y2={P(14, 14)[1]} stroke={C.muted} strokeWidth={4} strokeDasharray="14 10" opacity={d1} />
        <line x1={P(-9, 9)[0]} y1={P(-9, 9)[1]} x2={P(9, -9)[0]} y2={P(9, -9)[1]} stroke={C.muted} strokeWidth={4} strokeDasharray="14 10" opacity={d1} />
        <Lab p={P(8, 8)} dx={88} dy={22} t="y = x" color={C.muted} size={48} o={d1} />
        <Lab p={P(4, -4)} dx={91} dy={-13} t="y = −x" color={C.muted} size={48} o={d1} />
        {[[2.5, 2.5], [-2.5, 2.5], [2.5, -2.5], [-2.5, -2.5]].map(([x, y], i) => (
          <Dot key={i} p={P(x, y)} color={PURPLE} o={dots} r={13} />
        ))}
        <Circ v={FULL} k={INC} o={0.9 * ease(f, wf(scene, 2, 'distance'), 10)} />
        <Seg a={P(1, 1)} b={P(foot[0], foot[1])} color={MAG} prog={perp} w={8} />
        <Dot p={P(1, 1)} color={GREEN} o={perp} />
        <Lab p={P(1.6, 1.8)} dx={56} dy={-34} t="= r" color={MAG} size={52} o={ease(f, wf(scene, 2, 'be'), 12)} />
      </Fig>
      <Text x={PANEL} y={140} w={940} size={60} weight={900} style={fadeUp(f, wf(scene, 0, 'faster'))}>
        A faster way: algebra
      </Text>
      <Eq y={225} tex={'\\text{center }(\\pm r,\\ \\pm r)'} start={wf(scene, 1, 'maybe')} size={60} color={PURPLE} />
      <Eq y={305} tex={'\\text{distance to the line}=r'} start={wf(scene, 2, 'be')} size={56} color={MAG} />
      <Eq y={395} tex={T`${c3}x+${c4}y-12`} start={wf(scene, 3, 'three')} size={60} />
      <Eq y={480} tex={T`\left|${c3}x+${c4}y-12\right|`} start={wf(scene, 3, 'drop')} size={60} />
      <Eq y={565} tex={T`\text{distance}=\dfrac{\left|${c3}x+${c4}y-12\right|}{5}`} start={wf(scene, 3, 'five', 0, -8)} size={60} color={C.green} />
      <Eq y={725} tex={T`5=\sqrt{${c3}^2+${c4}^2}`} start={wf(scene, 4, 'square')} size={60} />
    </>
  );
};

const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const ghostK: Circle = { c: [-1.5, -1.5], r: 1.5, color: '#9ca3af' };
  const lit = (a: number, dur = 22) => ease(f, a, dur);
  const ghost = ease(f, wf(scene, 3, 'no'), 14);
  const y0 = 112, rh = 82;
  const row = (n: number) => y0 + n * rh;
  const X = PANEL + 20;
  return (
    <>
      <Fig v={FULL} id="cases" lab={0}>
        <Circ v={FULL} k={INC} prog={lit(wf(scene, 0, 'one'))} w={8} />
        <Circ v={FULL} k={BIG} prog={lit(wf(scene, 0, 'six'))} w={8} />
        <Circ v={FULL} k={LEFT} prog={lit(wf(scene, 1, 'two'))} w={8} />
        <Circ v={FULL} k={LOW} prog={lit(wf(scene, 2, 'three'))} w={8} />
        <Circ v={FULL} k={ghostK} dashed fill={0.05} o={ghost} />
        <XMark at={P(-1.5, -1.5)} size={44} opacity={ghost} />
      </Fig>
      <Eq y={row(0)} tex={'(r,\\ r):\\ \\left|7r-12\\right|=5r'} start={wf(scene, 0, 'seven', 0, -4)} />
      <EqP y={row(1)} x={X} parts={[['7r-12=5r', wf(scene, 0, 'five')], [T`\Rightarrow r=${tc(PURPLE, 6)}`, wf(scene, 0, 'six')]]} />
      <EqP y={row(2)} x={X} parts={[['12-7r=5r', wf(scene, 0, 'or')], [T`\Rightarrow r=${tc(GREEN, 1)}`, wf(scene, 0, 'one')]]} />
      <Eq y={row(3)} tex={'(-r,\\ r):\\ \\left|r-12\\right|=5r'} start={wf(scene, 1, 'twelve', 0, -4)} />
      <EqP y={row(4)} x={X} parts={[['12-r=5r', wf(scene, 1, 'five')], [T`\Rightarrow r=${tc(ORANGE, 2)}`, wf(scene, 1, 'two')]]} />
      <EqP y={row(5)} x={X} color="#9ca3af" parts={[[T`r-12=5r\Rightarrow r=-3`, wf(scene, 1, 'two', 0, 20)]]} />
      <Eq y={row(6)} tex={'(r,\\ -r):\\ \\left|-r-12\\right|=5r'} start={wf(scene, 2, 'plus', 0, -8)} />
      <EqP y={row(7)} x={X} parts={[['r+12=5r', wf(scene, 2, 'five')], [T`\Rightarrow r=${tc(BLUE, 3)}`, wf(scene, 2, 'three')]]} />
      <EqP y={row(8)} parts={[['(-r,-r):\\ 7r+12', wf(scene, 3, 'seven')], ['=5r', wf(scene, 3, 'five')], [tc(RED, T`\ \text{no } r>0`), wf(scene, 3, 'no')]]} />
    </>
  );
};

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const pul = (a: number) => 1 + 0.25 * win(f, a, a + 30);
  const t3 = wf(scene, 0, 'three'), t4 = wf(scene, 0, 'four', 0, 0, 1), t5 = wf(scene, 0, 'five');
  const tw1 = wf(scene, 0, 'twelve'), tw2 = wf(scene, 0, 'twelve', 0, 0, 1);
  return (
    <>
      <Fig v={FULL} id="bonus" lab={1}>
        {ALL.map((k, i) => <Circ key={i} v={FULL} k={k} />)}
        <g opacity={ease(f, t3, 10)} transform={`translate(${P(0, 1.2)[0] - 34} ${P(0, 1.2)[1]}) scale(${pul(t3)})`}><Lab p={[0, 0]} t="3" color={CYAN} size={60} /></g>
        <g opacity={ease(f, t4, 10)} transform={`translate(${P(2, 0)[0]} ${P(2, 0)[1] + 50}) scale(${pul(t4)})`}><Lab p={[0, 0]} t="4" color={MAG} size={60} /></g>
        <g opacity={ease(f, t5, 10)} transform={`translate(${P(2, 1.5)[0] + 38} ${P(2, 1.5)[1] - 30}) scale(${pul(t5)})`}><Lab p={[0, 0]} t="5" size={60} /></g>
      </Fig>
      <EqP y={140} size={64} parts={[['1+6+2+3', wf(scene, 0, 'radii')], ['=12', tw1]]} />
      <EqP y={250} size={64} parts={[[T`${tc(CYAN, 3)}+${tc(MAG, 4)}+5`, t3], ['=12', tw2]]} />
      <Text x={PANEL} y={360} w={940} size={56} weight={900} color={C.primary} style={fadeUp(f, wf(scene, 0, 'perimeter'))}>
        = the perimeter!
      </Text>
      <Card x={PANEL} y={480} w={940} start={wf(scene, 1, 'every')} color={C.violet} size={52}>
        Every right triangle: the 4 radii add up to the perimeter
      </Card>
      <Pill x={PANEL} y={740} color={C.violet} style={{ fontSize: 50, padding: '12px 36px', whiteSpace: 'nowrap', ...fadeUp(f, wf(scene, 2, 'pick')) }}>
        Hard to draw? Use the formula
      </Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // opacity of [inside, big, left, low] while each card is up
  const st = [[1, 0.15, 0.15, 0.15], [1, 0.15, 1, 1], [1, 1, 0.15, 0.15], [0.15, 1, 1, 1]];
  const at4 = [wf(scene, 0, 'only'), wf(scene, 1, 'is'), wf(scene, 2, 'is'), wf(scene, 3, 'is')];
  const cur = (k: number) => {
    let o = 1;
    for (let i = 0; i < 4; i++) o += (st[i][k] - (i === 0 ? 1 : st[i - 1][k])) * ease(f, at4[i], 14);
    return o;
  };
  const ys = [130, 270, 410, 550];
  const lead = (i: number) => wf(scene, i, ['one', 'six', 'seven', 'eleven'][i], 0, -6);
  return (
    <>
      <Fig v={FULL} id="traps" lab={1}>
        {ALL.map((k, i) => <Circ key={i} v={FULL} k={k} o={cur(i)} />)}
      </Fig>
      <Card x={PANEL} y={ys[0]} w={940} start={lead(0)} color={RED} size={50}>
        <Strike at={wf(scene, 0, 'count')}><Tex tex={'\\text{A}:\\ 1'} size={56} /></Strike>
        <Fade at={wf(scene, 0, 'only')}>{'  '}inside circle only</Fade>
      </Card>
      <Card x={PANEL} y={ys[1]} w={940} start={lead(1)} color={RED} size={50}>
        <Strike at={wf(scene, 1, 'missing')}><Tex tex={'\\text{B}:\\ 6'} size={56} /></Strike>
        <Fade at={wf(scene, 1, 'three')}><Tex tex={'\\ \\ =1+2+3'} size={56} /></Fade>
      </Card>
      <Card x={PANEL} y={ys[2]} w={940} start={lead(2)} color={RED} size={50}>
        <Strike at={wf(scene, 2, 'misses')}><Tex tex={'\\text{C}:\\ 7'} size={56} /></Strike>
        <Fade at={wf(scene, 2, 'six')}><Tex tex={'\\ \\ =1+6'} size={56} /></Fade>
      </Card>
      <Card x={PANEL} y={ys[3]} w={940} start={lead(3)} color={RED} size={50}>
        <Strike at={wf(scene, 3, 'forgotten')}><Tex tex={'\\text{D}:\\ 11'} size={56} /></Strike>
        <Fade at={wf(scene, 3, 'six')}><Tex tex={'\\ \\ =2+3+6'} size={56} /></Fade>
      </Card>
    </>
  );
};

// ---------- variant ----------

const VAR: [number, number, number] = [8, 15, 120];
const VV: V = { ox: 200, oy: 620, u: 40 };

const VariantFig: React.FC<{ id: string; children?: React.ReactNode; nums?: [number, number, number] }> = ({ id, children, nums = [0, 0, 0] }) => {
  const P = mk(VV);
  return (
    <Fig v={VV} id={id} ab={VAR} lab={0}>
      <Lab p={P(15, 0)} dx={-30} dy={52} t="15" color={MAG} o={nums[1]} />
      <Lab p={P(0, 4)} dx={34} t="8" color={CYAN} o={nums[0]} />
      <Lab p={P(7.5, 4)} dx={44} dy={-30} t="17" color={C.ink} o={nums[2]} />
      {children}
    </Fig>
  );
};

const VariantCard: React.FC<{ y: number; start: number; markAt?: number }> = ({ y, start, markAt }) => (
  <Card x={PANEL} y={y} w={940} start={start} color={C.violet} size={50}>
    The two axes and <span style={{ whiteSpace: 'nowrap' }}><Tex tex="8x+15y=120" size={54} />.</span>{' '}
    {markAt === undefined ? 'Sum of the radii' : <BoldMark on={markAt}>Sum of the radii</BoldMark>} of every circle touching all three?
  </Card>
);

const Variant: SceneComponent = ({ scene }) => {
  const ax = wf(scene, 0, 'axes');
  return (
    <>
      <VariantFig id="variant" />
      <Chip x={PANEL} y={130} start={ax}><span style={{ fontSize: 54 }}>x-axis</span></Chip>
      <Chip x={PANEL + 290} y={130} start={ax + 10}><span style={{ fontSize: 54 }}>y-axis</span></Chip>
      <Chip x={PANEL} y={250} start={wf(scene, 0, 'equals')}><Tex tex="8x+15y=120" size={56} /></Chip>
      <Card x={PANEL} y={430} w={940} start={at(scene, 1, 0)} color={C.violet} size={56}>
        <BoldMark on={wf(scene, 1, 'sum')}>Sum of the radii</BoldMark> of every circle touching all three?
      </Card>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: V = { ox: 290, oy: 560, u: 11 };
  const l = (i: number) => at(scene, i, 0);
  const K: Circle[] = [
    { c: [3, 3], r: 3, color: GREEN },
    { c: [20, 20], r: 20, color: PURPLE },
    { c: [-5, 5], r: 5, color: ORANGE },
    { c: [12, -12], r: 12, color: BLUE },
  ];
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const first = [w(1, 'three'), w(2, 'twenty'), w(3, 'five'), w(4, 'twelve')]; // a circle is drawn when its radius is spoken
  const ys = [215, 305, 395, 485];
  const rows: Part[][] = [
    [['(15-r)+(8-r)', w(1, 'fifteen')], ['=17', w(1, 'seventeen')], [T`\Rightarrow r=${tc(GREEN, 3)}`, w(1, 'three')]],
    [['(r-15)+(r-8)', w(2, 'minus')], ['=17', w(2, 'seventeen')], [T`\Rightarrow r=${tc(PURPLE, 20)}`, w(2, 'twenty')]],
    [['15+r', w(3, 'fifteen')], ['=17', w(3, 'seventeen')], ['+(8-r)', w(3, 'plus', 1)], [T`\Rightarrow r=${tc(ORANGE, 5)}`, w(3, 'five')]],
    [['8+r', w(4, 'eight')], ['=17', w(4, 'seventeen')], ['+(15-r)', w(4, 'plus', 1)], [T`\Rightarrow r=${tc(BLUE, 12)}`, w(4, 'twelve')]],
  ];
  const l0 = ease(f, w(0, 'eight'), 10), l15 = ease(f, w(0, 'fifteen'), 10), l17 = ease(f, w(0, 'seventeen'), 10);
  const sums = [w(5, 'three'), w(5, 'twenty'), w(5, 'five'), w(5, 'twelve'), w(5, 'forty')];
  return (
    <>
      {f < l(1) ? (
        <>
          <VariantFig id="vans0" nums={[l0, l15, l17]} />
          <Eq y={250} tex={T`15y=120\Rightarrow y=${tc(CYAN, 8)}`} start={w(0, 'eight')} />
          <Eq y={350} tex={T`8x=120\Rightarrow x=${tc(MAG, 15)}`} start={w(0, 'fifteen')} />
          <Eq y={450} tex={T`\sqrt{8^2+15^2}=17`} start={w(0, 'seventeen')} />
        </>
      ) : (
        <Fig v={v} id="vans" ab={VAR} lab={0}>
          {K.map((k, i) => <Circ key={i} v={v} k={k} prog={ease(f, first[i], 24)} w={5} />)}
        </Fig>
      )}
      <EqP y={105} parts={[[T`\text{sides } ${tc(CYAN, 8)},\ ${tc(MAG, 15)},\ 17`, w(0, 'eight')]]} />
      {rows.map((parts, i) => <EqP key={i} y={ys[i]} parts={parts} />)}
      <EqP y={590} size={68} parts={[['3', sums[0]], ['+20', sums[1]], ['+5', sums[2]], ['+12', sums[3]], ['=40', sums[4]]]} />
      <Eq y={690} x={PANEL + 40} tex={'=8+15+17'} start={w(5, 'perimeter')} size={68} color={C.green} />
      <Answer x={1735} y={702} value="40" chime={CHIME} start={lineEnd(scene, 5) - 6} />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mk(FULL);
  const B = P(4, 0), A = P(0, 3), T2 = P(1.6, 1.8), X = P(1, 0), Y = P(0, 1), O = P(0, 0);
  const sq = ease(f, wf(scene, 1, 'corner'), 12), eq = ease(f, wf(scene, 1, 'equal'), 12);
  return (
    <>
      <Fig v={FULL} id="recap" lab={1}>
        {ALL.map((k, i) => <Circ key={i} v={FULL} k={k} prog={ease(f, wf(scene, 0, 'one') - 40 + i * 14, 24)} />)}
        <rect x={O[0]} y={Y[1]} width={X[0] - O[0]} height={O[1] - Y[1]} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="10 8" opacity={sq} />
        <Seg a={B} b={X} color={MAG} o={eq} w={9} />
        <Seg a={B} b={T2} color={MAG} o={eq} w={9} />
        <Seg a={A} b={Y} color={CYAN} o={eq} w={9} />
        <Seg a={A} b={T2} color={CYAN} o={eq} w={9} />
      </Fig>
      <Card x={PANEL} y={190} w={940} start={wf(scene, 0, 'three')} color={C.primary} size={56}>
        3 lines → 4 touching circles:<br />1 inside + 1 across each side
      </Card>
      <Card x={PANEL} y={500} w={940} start={wf(scene, 1, 'find')} color={C.violet} size={56}>
        r from the corner<br />+ equal tangents
      </Card>
      <SignOff start={wf(scene, 2, 'you')} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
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

// YouTube thumbnail (`<slug>-thumb`): the three lines, the triangle and the solid inside circle, big. No radii, no other circles, no answer.
export const Thumb: React.FC = () => {
  const v: V = { ox: 190, oy: 470, u: 60 };
  const P = mk(v);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['What Touches', <span key="j">All <span style={{ color: RED }}>Three</span>?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <defs><clipPath id="tclip"><rect x={0} y={0} width={680} height={640} rx={20} /></clipPath></defs>
        <g clipPath="url(#tclip)">
          <path d={`M ${P(0, 0).join(' ')} L ${P(4, 0).join(' ')} L ${P(0, 3).join(' ')} Z`} fill={C.primary} opacity={0.2} />
          <line x1={P(-9, 0)[0]} y1={P(-9, 0)[1]} x2={P(20, 0)[0]} y2={P(20, 0)[1]} stroke={LINE} strokeWidth={8} />
          <line x1={P(0, -9)[0]} y1={P(0, -9)[1]} x2={P(0, 20)[0]} y2={P(0, 20)[1]} stroke={LINE} strokeWidth={8} />
          <line x1={P(-4, 6)[0]} y1={P(-4, 6)[1]} x2={P(8, -3)[0]} y2={P(8, -3)[1]} stroke={LINE} strokeWidth={8} />
          <circle cx={P(1, 1)[0]} cy={P(1, 1)[1]} r={v.u} fill={GREEN} opacity={0.2} />
          <circle cx={P(1, 1)[0]} cy={P(1, 1)[1]} r={v.u} fill="none" stroke={GREEN} strokeWidth={10} />
        </g>
      </svg>
    </ThumbFrame>
  );
};
