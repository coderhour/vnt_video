import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Choices, Confetti, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-12-01-remainder-one-cube-lines';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- the 4x4x4 block of points ----------
type P3 = [number, number, number];
const GRID: P3[] = range(4).flatMap((x) => range(4).flatMap((y) => range(4).map((z): P3 => [x, y, z])));
const sum = (p: P3) => p[0] + p[1] + p[2];
const marked = (r: number) => GRID.filter((p) => sum(p) % 3 === r);
const same = (a: P3, b: P3) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];

const FC: Record<number, string> = { 0: C.violet, 1: C.violet, 3: C.primary, 4: C.primary, 6: C.amber, 7: C.amber, 9: C.blue };
const GREY = '#c3c8d6';
const AMBER_SOFT = 'rgba(245, 159, 10, 0.16)';
const X_C = C.primary; // x-fixed rows
const Y_C = C.violet; // y-fixed rows
const Z_C = C.blue; // z-fixed rows

/** F1: oblique projection (x right, y into the depth up-right, z up). Not isometric: (1,1,1) must not collapse to a point. */
const proj = (X0: number, Y0 = 780, s = 1) => (p: P3): Pt => [X0 + s * (130 * p[0] + 115 * p[1]), Y0 - s * (130 * p[2] + 70 * p[1])];
/** F2: a floor laid flat as an equilateral dot triangle. */
const f2 = (Fx: number, Fy: number, d: number) => (p: P3): Pt => [Fx + d * (p[1] + p[2] / 2), Fy - d * 0.866 * p[2]];

const floorDots = (s: number, hi = 3) =>
  range(hi + 1).flatMap((x) => range(hi + 1).flatMap((y) => range(hi + 1).map((z): P3 => [x, y, z]))).filter((p) => sum(p) === s);

const hull = (pts: Pt[]): Pt[] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Pt[] = [];
  for (const q of p) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const up: Pt[] = [];
  for (const q of [...p].reverse()) {
    while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
    up.push(q);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};

/** The row of floor dots with coordinate k fixed at v: its two end dots. */
const rowEnds = (dots: P3[], k: number, v: number): [P3, P3] | null => {
  const r = dots.filter((p) => p[k] === v).sort((a, b) => a[1] - b[1] || a[2] - b[2]);
  return r.length < 2 ? null : [r[0], r[r.length - 1]];
};

// ---------- small drawing helpers (pixels, inside <Stage>) ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; progress?: number }> = ({ a, b, color, w = 8, o = 1, dash, progress = 1 }) =>
  o <= 0 || progress <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * progress} y2={a[1] + (b[1] - a[1]) * progress} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />
  );

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number }> = ({ a, b, color, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = (s: number): string => [b[0] - 26 * Math.cos(ang + s), b[1] - 26 * Math.sin(ang + s)].join(' ');
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${h(0.45)} L ${b[0]} ${b[1]} L ${h(-0.45)}`} />
    </g>
  );
};

const Ring: React.FC<{ p: Pt; color: string; o?: number; r?: number }> = ({ p, color, o = 1, r = 26 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

const Badge: React.FC<{ p: Pt; text: string; color: string; o?: number; r?: number }> = ({ p, text, color, o = 1, r = 32 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={p[0]} cy={p[1]} r={r} fill={color} />
      <text x={p[0]} y={p[1] + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; out?: number; w?: number; style?: React.CSSProperties }> = ({ x, y, tex, size = 56, color, start, out, w, style }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 12);
  const fu = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, textAlign: w ? 'center' : undefined, whiteSpace: 'nowrap', ...fu, opacity: (fu.opacity as number) * o, ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TextAt: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start: number; out?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, w = 860, size = 48, color, start, out, align, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 12);
  const fu = fadeUp(f, start);
  return (
    <Text x={x} y={y} w={w} size={size} color={color} weight={weight} align={align} style={{ ...fu, opacity: (fu.opacity as number) * o }}>
      {children}
    </Text>
  );
};

// ---------- F1: the whole block ----------
const EDGES: [P3, P3, boolean][] = [
  [[0, 0, 0], [3, 0, 0], false], [[0, 0, 0], [0, 0, 3], false], [[3, 0, 0], [3, 0, 3], false], [[0, 0, 3], [3, 0, 3], false],
  [[0, 0, 3], [0, 3, 3], false], [[3, 0, 3], [3, 3, 3], false], [[0, 3, 3], [3, 3, 3], false], [[3, 0, 0], [3, 3, 0], false],
  [[3, 3, 0], [3, 3, 3], false], [[0, 0, 0], [0, 3, 0], true], [[0, 3, 0], [3, 3, 0], true], [[0, 3, 0], [0, 3, 3], true],
];

const F1: React.FC<{
  X0: number;
  Y0?: number;
  s?: number;
  rem?: number;
  color?: (p: P3) => string;
  dim?: (p: P3) => number;
  r?: number;
  greyR?: number;
  axes?: boolean;
  under?: React.ReactNode;
  over?: React.ReactNode;
}> = ({ X0, Y0 = 780, s = 1, rem = 1, color = () => C.primary, dim = () => 1, r = 14, greyR = 5, axes = true, under, over }) => {
  const m = proj(X0, Y0, s);
  const mk = marked(rem);
  const isM = (p: P3) => sum(p) % 3 === rem;
  return (
    <g>
      {EDGES.map(([a, b, back], i) => (
        <Seg key={i} a={m(a)} b={m(b)} color="#c9cedb" w={3} dash={back ? '10 10' : undefined} />
      ))}
      {GRID.filter((p) => !isM(p)).map((p, i) => (
        <circle key={i} cx={m(p)[0]} cy={m(p)[1]} r={greyR} fill={GREY} />
      ))}
      {under}
      {mk.map((p, i) => (
        <circle key={i} cx={m(p)[0]} cy={m(p)[1]} r={r * s} fill={color(p)} opacity={dim(p)} />
      ))}
      {axes && (
        <>
          <Lbl p={[m([3, 0, 0])[0] + 52 * s, m([3, 0, 0])[1] + 6]} text="x" color={C.muted} />
          <Lbl p={[m([0, 1.5, 0])[0] - 26, m([0, 1.5, 0])[1] - 42]} text="y" color={C.muted} />
          <Lbl p={[m([0, 0, 3])[0] - 44, m([0, 0, 3])[1]]} text="z" color={C.muted} />
        </>
      )}
      {over}
    </g>
  );
};

const byFloor = (p: P3) => FC[sum(p)];

/** Line through three dots of F1 with a purple-green-amber gradient (floor 1, 4, 7). */
const CrossLine: React.FC<{ id: string; m: (p: P3) => Pt; a: P3; c: P3; progress?: number; o?: number }> = ({ id, m, a, c, progress = 1, o = 1 }) => {
  if (progress <= 0) return null;
  const A = m(a);
  const Cc = m(c);
  return (
    <g opacity={o}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={A[0]} y1={A[1]} x2={Cc[0]} y2={Cc[1]}>
          <stop offset="0" stopColor={C.violet} />
          <stop offset="0.5" stopColor={C.primary} />
          <stop offset="1" stopColor={C.amber} />
        </linearGradient>
      </defs>
      <Seg a={A} b={Cc} color={`url(#${id})`} w={11} progress={progress} />
    </g>
  );
};

const CROSS: [P3, P3][] = [
  [[1, 0, 0], [3, 2, 2]],
  [[0, 1, 0], [2, 3, 2]],
  [[0, 0, 1], [2, 2, 3]],
];

// ---------- the question panel ----------
const PX = 1000; // right-hand panel
const CHOICES = ['9', '12', '15', '18', '21'];

const Panel: React.FC<{ children: React.ReactNode; out?: number }> = ({ children, out }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', inset: 0, opacity: out === undefined ? 1 : fadeTo(f, out, 0, 14) }}>{children}</div>;
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const card = ease(f, at(scene, 0, 0.22), 14);
  const strike = ease(f, at(scene, 0, 0.5), 10);
  return (
    <>
      <Stage>
        <F1 X0={590} />
      </Stage>
      <div style={{ position: 'absolute', left: 90, top: 340, width: 400, height: 250, borderRadius: 36, background: C.card, border: `6px solid ${C.red}`, boxShadow: '0 8px 30px rgba(239,67,67,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900, color: C.red, opacity: card, transform: `scale(${0.85 + 0.15 * card})`, zIndex: 0 }}>
        12?
      </div>
      <Stage>{strike > 0 && <Seg a={[100, 580]} b={[100 + 400 * strike, 580 - 240 * strike]} color={C.red} w={18} />}</Stage>
    </>
  );
};

const QuestionPanel: React.FC<{ s: number[] }> = ({ s }) => (
  <>
    <TextAt x={PX} y={118} start={s[0]} w={500}>
      <Pill x={0} y={0} color={C.violet} style={{ position: 'static', display: 'inline-block' }}>AMC 10-style</Pill>
    </TextAt>
    <TexAt x={PX} y={205} tex={'\\text{Points } (x,\\ y,\\ z)'} size={50} start={s[1]} />
    <TexAt x={PX} y={280} tex={'x,\\ y,\\ z \\in \\{0,\\ 1,\\ 2,\\ 3\\}'} size={50} start={s[1] + 8} />
    <TexAt x={PX} y={385} tex={'x + y + z \\text{ leaves remainder } 1'} size={50} start={s[2]} />
    <TexAt x={PX} y={460} tex={'\\text{when divided by } 3'} size={50} start={s[2] + 8} />
    <TextAt x={PX} y={565} w={860} size={48} start={s[3]} weight={800}>
      <span style={{ color: C.primary, fontWeight: 900 }}>21 marked points.</span> How many lines pass through at least 3 of them?
    </TextAt>
    <Choices x={PX} y={735} start={(i) => s[4 + i]} items={CHOICES} />
  </>
);

const Question: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <F1 X0={200} />
    </Stage>
    <QuestionPanel s={[2, 6, 10, 14, 18, 20, 22, 24, 26]} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = proj(200);
  const rowA: P3[] = [[0, 1, 3], [0, 2, 2], [0, 3, 1]];
  const slantA: P3[] = [[1, 0, 0], [2, 1, 1], [3, 2, 2]];
  const o1 = ease(f, at(scene, 1, 0.3), 14);
  return (
    <>
      <Stage>
        <F1
          X0={200}
          under={
            <>
              <Seg a={m(rowA[0])} b={m(rowA[2])} color={C.muted} w={7} dash="2 14" o={o1} />
              <Seg a={m(slantA[0])} b={m(slantA[2])} color={C.muted} w={7} dash="2 14" o={o1} />
            </>
          }
          over={
            <>
              <Lbl p={[m(rowA[1])[0] + 130, m(rowA[1])[1] - 36]} text="3+ dots" color={C.muted} o={o1} />
              <Lbl p={[m(slantA[1])[0] + 120, m(slantA[1])[1] + 54]} text="3+ dots" color={C.muted} o={o1} />
            </>
          }
        />
      </Stage>
      <TexAt x={PX} y={200} tex={'4 \\times 4 \\times 4 = 64 \\text{ grid points}'} size={54} start={at(scene, 0, 0.1)} />
      <TexAt x={PX} y={290} tex={'21 \\text{ of them are marked}'} size={54} start={at(scene, 0, 0.5)} color={C.primary} />
      <TextAt x={PX} y={440} size={48} start={at(scene, 1, 0.05)}>Count every straight line, in any direction, even slanted.</TextAt>
      <TextAt x={PX} y={600} size={48} start={at(scene, 1, 0.5)} color={C.violet}>It must hit 3 or more marked dots.</TextAt>
    </>
  );
};

const makePause = (text: React.ReactNode, items?: string[]): SceneComponent => ({ scene }) => {
  void scene;
  return (
    <>
      <Stage>
        <F1 X0={200} />
      </Stage>
      <TextAt x={PX} y={118} size={46} start={4}>{text}</TextAt>
      {items && <Choices x={PX} y={330} start={() => 4} items={items} />}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.8)', transformOrigin: '1430px 650px' }}>
        <Countdown scene={scene} seconds={5} x={1430} y={650} tick={TICK} />
      </div>
    </>
  );
};

const Try1 = makePause(<><span style={{ color: C.primary }}>21 marked points</span> (x + y + z leaves remainder 1). How many lines pass through at least 3?</>, CHOICES);
const Try2 = makePause(<>Mark the points where <span style={{ color: C.violet }}>x + y + z leaves remainder 0</span>. How many lines pass through at least 3 marked points?</>);

// ---------- Solution 1 ----------
const Floors: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = proj(200);
  const cIn = at(scene, 2, 0.1);
  const colored = ease(f, cIn, 14);
  const ex: P3 = [2, 1, 1];
  const nl = (i: number): Pt => [1050 + 88 * i, 380];
  const gIn = at(scene, 1, 0.38);
  const l4 = at(scene, 4, 0);
  const hulls = [1, 4, 7].map((s) => hull(marked(1).filter((p) => sum(p) === s).map(m)));
  const legend: [number, number, string][] = [[1, 3, 'floor 1'], [4, 12, 'floor 4'], [7, 6, 'floor 7']];
  return (
    <>
      <Stage>
        <F1
          X0={200}
          color={(p) => (colored > 0.5 ? byFloor(p) : C.primary)}
          under={
            <>
              {hulls.map((h, i) => (
                <polygon key={i} points={h.map((q) => q.join(',')).join(' ')} fill={FC[[1, 4, 7][i]]} fillOpacity={0.13 * colored} stroke={FC[[1, 4, 7][i]]} strokeOpacity={colored} strokeWidth={3} strokeLinejoin="round" />
              ))}
            </>
          }
          over={<Ring p={m(ex)} color={C.red} o={ease(f, at(scene, 0, 0.35), 8) * (1 - ease(f, at(scene, 0, 0.95), 8))} r={30} />}
        />
      </Stage>
      <Panel out={l4}>
        <TexAt x={PX} y={110} tex={'x + y + z'} size={80} start={at(scene, 0, 0.12)} />
        <TexAt x={PX} y={210} tex={'(2,1,1) \\to 2 + 1 + 1 = 4'} size={54} start={at(scene, 0, 0.4)} />
        <Stage>
          {range(10).map((i) => {
            const isR = i % 3 === 1;
            const g = ease(f, gIn, 12);
            const fill = isR ? FC[i] : C.line;
            return (
              <g key={i} opacity={ease(f, at(scene, 1, 0.04) + i * 2, 8)}>
                <circle cx={nl(i)[0]} cy={nl(i)[1]} r={isR ? 40 : 34} fill={isR && g > 0.5 ? fill : C.card} stroke={isR ? FC[i] : GREY} strokeWidth={6} />
                <text x={nl(i)[0]} y={nl(i)[1] + 2} fontFamily={NUNITO} fontWeight={900} fontSize={46} textAnchor="middle" dominantBaseline="central" fill={isR && g > 0.5 ? '#fff' : isR ? C.ink : GREY}>
                  {i}
                </text>
              </g>
            );
          })}
        </Stage>
        <TexAt x={PX} y={445} tex={'\\text{sum leaves remainder } 1'} size={50} start={gIn} />
        {legend.map(([s, n, label], i) => (
          <div key={s}>
            <TextAt x={PX} y={540 + 70 * i} w={400} start={cIn + i * 6}>
              <Pill x={0} y={0} color={FC[s]} style={{ position: 'static', display: 'inline-block' }}>{label}</Pill>
            </TextAt>
            <TextAt x={PX + 280} y={542 + 70 * i} w={300} size={48} start={at(scene, 3, 0.2) + i * 14} color={C.ink}>{n} dots</TextAt>
          </div>
        ))}
        <TexAt x={PX} y={765} tex={'3 + 12 + 6 = 21'} size={50} start={at(scene, 3, 0.8)} />
      </Panel>
      <FlatOrCross start={l4} scene={scene} />
    </>
  );
};

const FlatOrCross: React.FC<{ start: number; scene: Scene }> = ({ start, scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, at(scene, 4, 0.12), 14);
  const b = ease(f, at(scene, 4, 0.5), 14);
  const sheet = (y0: number): string => `M 30 ${y0 + 60} L 250 ${y0 + 60} L 370 ${y0} L 150 ${y0} Z`;
  const tick = (c: string) => (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ marginRight: 16, verticalAlign: 'middle' }}>
      <circle cx={27} cy={27} r={27} fill={c} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: 1010, top: 150, width: 400, opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>
        <svg viewBox="0 0 400 380" width={400} height={380}>
          <path d={sheet(150)} fill={C.violetSoft} stroke={C.violet} strokeWidth={5} />
          <line x1={70} y1={200} x2={330} y2={170} stroke={C.primary} strokeWidth={11} strokeLinecap="round" />
          <circle cx={120} cy={194} r={12} fill={C.primary} />
          <circle cx={200} cy={185} r={12} fill={C.primary} />
          <circle cx={280} cy={176} r={12} fill={C.primary} />
        </svg>
        <div style={{ fontSize: 48, fontWeight: 900, textAlign: 'center' }}>{tick(C.primary)}lies flat</div>
      </div>
      <div style={{ position: 'absolute', left: 1450, top: 150, width: 400, opacity: b, transform: `translateY(${(1 - b) * 24}px)` }}>
        <svg viewBox="0 0 400 380" width={400} height={380}>
          {[40, 140, 240].map((y0, i) => (
            <path key={i} d={sheet(y0)} fill={[AMBER_SOFT, C.primarySoft, C.violetSoft][2 - i]} stroke={[C.amber, C.primary, C.violet][i]} strokeWidth={5} />
          ))}
          <line x1={100} y1={340} x2={320} y2={20} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
          {[0, 1, 2].map((i) => {
            const y = 270 - 100 * i;
            const t = (340 - y) / 320;
            return <circle key={i} cx={100 + 220 * t} cy={y} r={13} fill={C.red} />;
          })}
        </svg>
        <div style={{ fontSize: 48, fontWeight: 900, textAlign: 'center' }}>{tick(C.primary)}once per floor</div>
      </div>
    </>
  );
};

const FM = f2(820, 710, 120);

const Floor4: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const full = floorDots(4, 4);
  const corners = full.filter((p) => Math.max(...p) > 3);
  const keep = full.filter((p) => Math.max(...p) <= 3);
  const redIn = at(scene, 1, 0.3);
  const gone = at(scene, 2, 0.05);
  const vis = (p: P3) => (corners.includes(p) ? 1 - ease(f, gone, 12) : 1);
  const rowT = (v: number) => at(scene, 3, 0.1 + 0.2 * v);
  const lit = (v: number) => ease(f, rowT(v), 8);
  const cur = (v: number) => (v < 3 ? 1 - ease(f, rowT(v + 1), 8) * 0.7 : 1);
  const l4 = at(scene, 4, 0);
  const x3out = ease(f, l4 + 8, 10);
  const yIn = at(scene, 4, 0.3);
  const zIn = at(scene, 4, 0.5);
  const cnt = [3, 4, 3, 2];
  const badgeAt: Pt[] = [[1280, 675], [1220, 779], [1100, 779], [980, 779]];
  const rows = (k: number, vals: number[], col: string, t0: number, step: number) =>
    vals.map((v, i) => {
      const e = rowEnds(keep, k, v);
      if (!e) return null;
      return <Seg key={`${k}${v}`} a={FM(e[0])} b={FM(e[1])} color={col} w={10} o={0.9} progress={ease(f, t0 + i * step, 12)} />;
    });
  return (
    <>
      <Stage>
        {[0, 1, 2, 3].map((v) => {
          const e = rowEnds(keep, 0, v);
          if (!e) return null;
          const base = f < l4 ? lit(v) * cur(v) : v === 3 ? 0.9 * (1 - x3out) : 0.9;
          return <Seg key={v} a={FM(e[0])} b={FM(e[1])} color={f >= l4 && v === 3 ? C.muted : X_C} w={10} o={base} />;
        })}
        {f >= l4 && v3(f, l4, FM, keep)}
        {rows(1, [0, 1, 2], Y_C, yIn, 14)}
        {rows(2, [0, 1, 2], Z_C, zIn, 14)}
        {full.map((p, i) => {
          const s = pop(f, at(scene, 0, 0.12) + i * 3);
          const isCorner = corners.includes(p);
          const red = isCorner ? ease(f, redIn, 10) : 0;
          return (
            <g key={i} opacity={vis(p)}>
              <circle cx={FM(p)[0]} cy={FM(p)[1]} r={16 * s} fill={red > 0.5 ? 'none' : C.primary} stroke={red > 0.5 ? C.red : 'none'} strokeWidth={6} strokeDasharray={red > 0.5 ? '8 6' : undefined} />
            </g>
          );
        })}
        {corners.map((p, i) => {
          const o = ease(f, redIn, 10) * vis(p);
          const q = FM(p);
          const pos: Pt = i === 0 ? [q[0], q[1] + 56] : i === 1 ? [q[0], q[1] + 56] : [q[0], q[1] - 56];
          return <Lbl key={i} p={pos} text={`(${p.join(', ')})`} color={C.red} o={o} />;
        })}
        {[0, 1, 2, 3].map((v) => (
          <Badge key={v} p={badgeAt[v]} text={String(cnt[v])} color={f >= l4 && v === 3 ? C.muted : X_C} o={lit(v)} />
        ))}
      </Stage>
      <TextAt x={70} y={250} w={600} size={50} start={redIn} out={at(scene, 3, 0)} color={C.red}>A coordinate of 4: outside the block</TextAt>
      <TextAt x={70} y={450} w={600} size={50} start={at(scene, 2, 0.3)} out={at(scene, 3, 0)} color={C.primary}>12 dots stay</TextAt>
      {[0, 1, 2, 3].map((v) => (
        <TexAt key={v} x={70} y={230 + 80 * v} tex={`x = ${v}:\\ ${cnt[v]} \\text{ dots}`} size={54} start={rowT(v)} color={f >= l4 && v === 3 ? C.muted : undefined} />
      ))}
      <TextAt x={70} y={585} w={700} size={48} start={at(scene, 4, 0.05)} color={C.primary}>3+ dots: x = 0, 1, 2</TextAt>
      <TextAt x={70} y={645} w={700} size={48} start={yIn} color={C.violet}>same for y and for z</TextAt>
      <TexAt x={70} y={715} tex={'3 \\times 3 = 9'} size={78} start={at(scene, 4, 0.72)} color={C.primary} />
    </>
  );
};
/** x = 3 row on floor 4 greyed out. */
const v3 = (f: number, l4: number, m: (p: P3) => Pt, keep: P3[]) => {
  const e = rowEnds(keep, 0, 3);
  return e ? <Seg key="x3" a={m(e[0])} b={m(e[1])} color={C.muted} w={10} o={0.6 * (1 - ease(f, l4 + 40, 10))} /> : null;
};

const Slant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const keep = floorDots(4, 3);
  const M = f2(820, 700, 120);
  const top: P3 = [1, 0, 3];
  const mid: P3 = [2, 1, 1];
  const low: P3 = [3, 2, -1];
  const l0 = at(scene, 0, 0.25);
  const l2 = at(scene, 2, 0.15);
  const mt = M(mid);
  const ml = M(low);
  const mp = M(top);
  return (
    <>
      <Stage>
        {keep.map((p, i) => (
          <circle key={i} cx={M(p)[0]} cy={M(p)[1]} r={16} fill={C.primary} opacity={same(p, top) || same(p, mid) ? 1 : 0.3} />
        ))}
        <Seg a={mp} b={ml} color={C.red} w={8} dash="14 10" progress={ease(f, l0, 14)} />
        <circle cx={ml[0]} cy={ml[1]} r={16} fill="none" stroke={C.red} strokeWidth={6} strokeDasharray="8 6" opacity={ease(f, l0 + 8, 10)} />
        <Arrow a={[mt[0] - 130, mt[1]]} b={[ml[0] - 130, ml[1]]} color={C.red} o={ease(f, l0, 10)} />
        <Lbl p={[mt[0] - 145, (mt[1] + ml[1]) / 2 + 4]} text="(1, 1, −2)" color={C.red} anchor="end" o={ease(f, l0 + 6, 10)} />
        <Arrow a={[mp[0] - 130, mp[1]]} b={[mt[0] - 130, mt[1]]} color={C.red} o={ease(f, l2, 10)} />
        <Lbl p={[mp[0] - 145, (mp[1] + mt[1]) / 2]} text="−2" color={C.red} anchor="end" o={ease(f, l2, 10)} />
        <Lbl p={[mt[0] - 145, (mt[1] + ml[1]) / 2 + 4]} text="−2" color={C.red} anchor="end" o={ease(f, l2, 10) * 0} />
        <XMark at={[ml[0] + 80, ml[1]]} size={44} opacity={ease(f, at(scene, 2, 0.6), 8)} />
      </Stage>
      <TextAt x={70} y={170} w={620} size={48} start={at(scene, 0, 0.05)}>A slanted line: every hop changes x, y and z.</TextAt>
      <TexAt x={70} y={330} tex={'1 + 1 - 2 = 0'} size={66} start={at(scene, 1, 0.1)} />
      <TextAt x={70} y={440} w={620} size={48} start={at(scene, 1, 0.5)} color={C.red}>one change is at least 2</TextAt>
      <TexAt x={70} y={560} tex={'z:\\ 3 \\to 1 \\to -1'} size={60} start={l2} color={C.red} />
      <TexAt x={70} y={650} tex={'0 \\le z \\le 3'} size={60} start={at(scene, 2, 0.5)} />
      <TextAt x={440} y={670} w={300} size={60} start={at(scene, 2, 0.6)} color={C.red}>✗</TextAt>
    </>
  );
};

const F7 = f2(640, 710, 120);
const F1M = f2(1000, 710, 120);

const Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d7 = floorDots(7);
  const d1 = floorDots(1);
  const in7 = at(scene, 0, 0.1);
  const in1 = at(scene, 2, 0.05);
  const out7 = at(scene, 2, 0);
  const o7 = 1 - ease(f, out7, 12);
  const sides: [number, number, string, number][] = [[0, 3, X_C, 0.2], [1, 3, Y_C, 0.45], [2, 3, Z_C, 0.7]];
  return (
    <>
      <Stage>
        <g opacity={o7}>
          {sides.map(([k, v, col, t]) => {
            const e = rowEnds(d7, k, v);
            return e ? <Seg key={k} a={F7(e[0])} b={F7(e[1])} color={col} w={11} o={0.9} progress={ease(f, at(scene, 1, t), 12)} /> : null;
          })}
          {d7.map((p, i) => (
            <circle key={i} cx={F7(p)[0]} cy={F7(p)[1]} r={16 * pop(f, in7 + i * 4)} fill={C.amber} />
          ))}
        </g>
        {d1.map((p, i) => (
          <circle key={i} cx={F1M(p)[0]} cy={F1M(p)[1]} r={16 * pop(f, in1 + i * 4)} fill={C.violet} />
        ))}
        <Lbl p={[F1M([0, 0, 0])[0] + 60, F1M([0, 0, 0])[1] + 60]} text="no 3 in a row" color={C.violet} o={ease(f, at(scene, 2, 0.5), 10)} />
      </Stage>
      <TextAt x={70} y={150} w={600} size={50} start={in7} out={out7} color={C.amber}>floor 7: 6 dots</TextAt>
      {[1, 2, 3].map((v, i) => (
        <TexAt key={v} x={70} y={235 + 72 * i} tex={`x = ${v}:\\ ${v} \\text{ dot${v > 1 ? 's' : ''}}`} size={52} start={at(scene, 1, 0.05 + 0.12 * i)} out={out7} />
      ))}
      <TextAt x={70} y={475} w={600} size={50} start={at(scene, 1, 0.8)} out={out7} color={C.primary}>3 sides, 3 lines</TextAt>
      <TextAt x={70} y={150} w={600} size={50} start={in1} color={C.violet}>floor 1: 3 dots</TextAt>
      <div style={{ position: 'absolute', left: 70, top: 620, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {[['floor 4: 9', C.primary, at(scene, 0, 0)], ['floor 7: 3', C.amber, at(scene, 1, 0.85)], ['floor 1: 0', C.violet, at(scene, 2, 0.55)]].map(([t, c, s], i) => (
          <div key={i} style={{ fontSize: 48, fontWeight: 900, color: c as string, ...fadeUp(f, s as number) }}>{t as string} lines</div>
        ))}
      </div>
    </>
  );
};

const Cross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = proj(200);
  const [A, B, Cc]: P3[] = [[1, 0, 0], [2, 1, 1], [3, 2, 2]];
  const l1 = at(scene, 1, 0.1);
  const l4 = at(scene, 4, 0);
  const l5 = at(scene, 5, 0.05);
  const labels: [P3, 'start' | 'end'][] = [[A, 'end'], [B, 'end'], [Cc, 'end']];
  return (
    <>
      <Stage>
        <F1
          X0={200}
          color={byFloor}
          under={
            <>
              <CrossLine id="g0" m={m} a={A} c={Cc} progress={ease(f, at(scene, 4, 0.1), 40)} />
              <CrossLine id="g1" m={m} a={CROSS[1][0]} c={CROSS[1][1]} progress={ease(f, l5, 24)} />
              <CrossLine id="g2" m={m} a={CROSS[2][0]} c={CROSS[2][1]} progress={ease(f, l5 + 10, 24)} />
              <Arrow a={m(A)} b={m(B)} color={C.ink} o={ease(f, l1, 12) * (1 - ease(f, l4, 10))} w={6} />
              <Arrow a={m(B)} b={m(Cc)} color={C.ink} o={ease(f, l1 + 24, 12) * (1 - ease(f, l4, 10))} w={6} />
            </>
          }
          over={
            <>
              {[A, B, Cc].map((p, i) => (
                <Ring key={i} p={m(p)} color={FC[sum(p)]} o={ease(f, at(scene, 0, 0.3) + i * 12, 8)} r={30} />
              ))}
              {labels.map(([p, anchor], i) => (
                <Lbl key={i} p={[m(p)[0] - 40, m(p)[1] + (i === 0 ? 0 : 0)]} text={`(${p.join(', ')})`} anchor={anchor} o={ease(f, at(scene, 4, 0.1 + 0.3 * i), 8)} />
              ))}
            </>
          }
        />
      </Stage>
      <TextAt x={PX} y={130} size={50} start={at(scene, 0, 0.1)} color={C.ink}>A crossing line has one dot per floor.</TextAt>
      <div style={{ position: 'absolute', left: PX, top: 300, display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, l1) }}>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'static' }}>sum 1</Pill>
        <span style={{ fontSize: 48, fontWeight: 900 }}>+3 →</span>
        <Pill x={0} y={0} color={C.primary} style={{ position: 'static', opacity: ease(f, l1 + 24, 10) }}>sum 4</Pill>
        <span style={{ fontSize: 48, fontWeight: 900, opacity: ease(f, l1 + 24, 10) }}>+3 →</span>
        <Pill x={0} y={0} color={C.amber} style={{ position: 'static', opacity: ease(f, l1 + 28, 10) }}>sum 7</Pill>
      </div>
      <TexAt x={PX} y={440} tex={'\\text{both hops: each coordinate} \\le 3'} size={48} start={at(scene, 2, 0.05)} />
      <TexAt x={PX} y={515} tex={'\\Rightarrow \\text{ at most } 1 \\text{ per hop}'} size={52} start={at(scene, 2, 0.5)} color={C.violet} />
      <TexAt x={PX} y={620} tex={'+1\\ +1\\ +1 = 3'} size={64} start={at(scene, 3, 0.2)} />
      <div style={{ position: 'absolute', left: PX + 590, top: 612, border: `6px solid ${C.primary}`, borderRadius: 18, padding: '4px 22px', ...fadeUp(f, at(scene, 3, 0.55)) }}>
        <Tex tex={'(1, 1, 1)'} size={60} color={C.primary} />
      </div>
      <TextAt x={PX} y={730} size={50} start={l5 + 20} color={C.primary}>3 crossing lines</TextAt>
      <div style={{ position: 'absolute', left: PX, top: 730, width: 1, height: 1 }} />
      {f > l4 && f < l5 && null}
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const terms: [string, string, number, string][] = [
    ['9', 'floor 4', 0.0, C.primary],
    ['3', 'floor 7', 0.14, C.amber],
    ['0', 'floor 1', 0.27, C.violet],
    ['3', 'crossing', 0.4, C.red],
  ];
  const eq = at(scene, 0, 0.62);
  return (
    <>
      <div style={{ position: 'absolute', left: 190, top: 270, display: 'flex', alignItems: 'flex-start', gap: 30 }}>
        {terms.map(([n, lab, t, col], i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 30 }}>
            {i > 0 && <div style={{ fontSize: 96, fontWeight: 900, opacity: ease(f, at(scene, 0, t), 8) }}>+</div>}
            <div style={{ textAlign: 'center', ...fadeUp(f, at(scene, 0, t)) }}>
              <div style={{ fontSize: 120, fontWeight: 900, color: col, lineHeight: 1.1 }}>{n}</div>
              <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{lab}</div>
            </div>
          </div>
        ))}
        <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1.1, ...fadeUp(f, eq) }}>
          = <span style={{ color: C.green }}>15</span>
        </div>
      </div>
      <Answer x={1000} y={640} value="15" start={at(scene, 0, 0.97)} chime={CHIME} />
      <TextAt x={1160} y={600} w={500} size={80} start={at(scene, 0, 0.97)} color={C.green} weight={900}>choice C</TextAt>
      <Confetti x={1000} y={640} start={at(scene, 0, 0.97)} seed={7} />
    </>
  );
};

// ---------- Solution 2 ----------
const Hops: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = proj(200);
  const [A, B, Cc]: P3[] = [[1, 0, 0], [2, 1, 1], [3, 2, 2]];
  const l1 = at(scene, 1, 0.5);
  return (
    <>
      <Stage>
        <F1
          X0={200}
          under={<Seg a={m(A)} b={m(Cc)} color={C.muted} w={8} progress={ease(f, at(scene, 0, 0.4), 20)} />}
          over={
            <>
              <Arrow a={m(A)} b={m(B)} color={C.amber} w={10} o={ease(f, l1, 10)} />
              <Lbl p={[(m(A)[0] + m(B)[0]) / 2 + 60, (m(A)[1] + m(B)[1]) / 2 + 50]} text="hop" color={C.amber} anchor="start" o={ease(f, l1 + 6, 10)} />
            </>
          }
        />
      </Stage>
      <TextAt x={PX} y={120} size={48} start={at(scene, 1, 0.1)}>hop = smallest step from grid point to grid point</TextAt>
      <TexAt x={PX} y={250} tex={'3 \\text{ dots} \\Rightarrow \\ge 2 \\text{ hops}'} size={52} start={at(scene, 2, 0.1)} />
      <TexAt x={PX} y={320} tex={'\\text{block only } 3 \\text{ wide}'} size={50} start={at(scene, 2, 0.5)} />
      <TexAt x={PX} y={410} tex={'\\text{each hop: } -1,\\ 0,\\ +1'} size={48} start={at(scene, 3, 0.15)} />
      <TexAt x={PX} y={495} tex={'\\text{sum changes by } 1 \\text{ or } 2'} size={50} start={at(scene, 4, 0.08)} />
      <TexAt x={PX} y={560} tex={'\\Rightarrow 3 \\text{ hops between marked dots}'} size={48} start={at(scene, 4, 0.3)} />
      <TexAt x={PX} y={625} tex={'2 \\text{ gaps: } 6 \\text{ hops} > 3'} size={52} start={at(scene, 4, 0.55)} color={C.red} />
      <TextAt x={PX + 520} y={620} w={200} size={64} start={at(scene, 4, 0.65)} color={C.red}>✗</TextAt>
      <TexAt x={PX} y={705} tex={'\\text{sum changes by } 0 \\text{ or } 3'} size={50} start={at(scene, 5, 0.1)} color={C.green} />
      <TexAt x={PX} y={770} tex={'\\Rightarrow 4 \\text{ directions}'} size={50} start={at(scene, 5, 0.5)} color={C.primary} />
    </>
  );
};

const DIRS = ['(1,\\ -1,\\ 0)', '(1,\\ 0,\\ -1)', '(0,\\ 1,\\ -1)', '(1,\\ 1,\\ 1)'];

const Layers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U = 80;
  const gx = (z: number) => 330 + z * 345;
  const gy = 620;
  const dotsAt = (z: number): [number, number][] =>
    range(4).flatMap((x) => range(4).map((y): [number, number] => [x, y])).filter(([x, y]) => (x + y + z) % 3 === 1);
  const l1 = at(scene, 1, 0.1);
  const l2 = at(scene, 2, 0.1);
  const pt = (z: number, x: number, y: number): Pt => [gx(z) + U * x, gy - U * y];
  const diag = (z: number): [Pt, Pt] => {
    const s = [4, 3, 2, 4][z];
    const xs = range(4).filter((x) => s - x >= 0 && s - x <= 3);
    return [pt(z, xs[0], s - xs[0]), pt(z, xs[xs.length - 1], s - xs[xs.length - 1])];
  };
  return (
    <>
      {DIRS.map((d, i) => {
        const t = i < 3 ? 0.05 + 0.15 * i : 0.62;
        return (
          <div key={i} style={{ position: 'absolute', left: 190 + 390 * i, top: 130, width: 360, textAlign: 'center', background: C.card, borderRadius: 20, padding: '6px 0', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${i === 3 ? C.primary : C.violet}`, ...fadeUp(f, at(scene, 0, t)) }}>
            <Tex tex={d} size={54} />
          </div>
        );
      })}
      <Stage>
        {range(4).map((z) => (
          <g key={z} opacity={ease(f, l1 + z * 8, 12)}>
            <rect x={gx(z) - 36} y={gy - 3 * U - 36} width={3 * U + 72} height={3 * U + 72} rx={18} fill={C.card} stroke={C.line} strokeWidth={4} />
            {range(4).flatMap((x) => range(4).map((y) => <circle key={`${x}${y}`} cx={pt(z, x, y)[0]} cy={pt(z, x, y)[1]} r={5} fill={GREY} />))}
            <Lbl p={[gx(z) + 1.5 * U, gy - 3 * U - 70]} text={`z = ${z}`} color={C.muted} />
            {dotsAt(z).map(([x, y], i) => (
              <circle key={i} cx={pt(z, x, y)[0]} cy={pt(z, x, y)[1]} r={14} fill={C.primary} />
            ))}
            <Seg a={diag(z)[0]} b={diag(z)[1]} color={C.violet} w={9} progress={ease(f, l2 + z * 14, 16)} o={0.9} />
          </g>
        ))}
      </Stage>
      <TextAt x={960} y={655} w={900} size={48} align="center" start={at(scene, 2, 0.55)} color={C.violet}>1 line per layer: 4 lines</TextAt>
      <TexAt x={250} y={745} tex={'4 \\times 3 = 12'} size={60} start={at(scene, 3, 0.1)} />
      <TexAt x={720} y={745} tex={'+\\ 3 \\text{ along } (1, 1, 1)'} size={56} start={at(scene, 3, 0.55)} color={C.primary} />
      <TexAt x={1320} y={745} tex={'= 15'} size={66} start={at(scene, 4, 0.1)} color={C.green} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: [string, string, string, string][] = [
    ['A · 9', '\\text{floor 4 only} = 9', 'forgot floor 7', C.red],
    ['B · 12', '9 + 3 = 12', 'forgot crossings', C.red],
    ['D · 18', '9 + 3 + 3 \\times 2 = 18', 'crossings counted twice', C.red],
    ['E · 21', '21 = \\text{number of dots}', 'just a guess', C.red],
  ];
  return (
    <>
      {cards.map(([t, tex, note, col], i) => {
        const s = at(scene, i, 0.06);
        const x = 140 + (i % 2) * 830;
        const y = 150 + Math.floor(i / 2) * 290;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: 790, height: 275, background: C.card, borderRadius: 28, border: `6px solid ${col}`, boxShadow: '0 6px 24px rgba(239,67,67,0.12)', padding: '16px 30px', ...fadeUp(f, s) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ background: col, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900 }}>{t}</div>
              <svg width={50} height={50} viewBox="0 0 50 50"><g stroke={C.red} strokeWidth={9} strokeLinecap="round"><line x1={8} y1={8} x2={42} y2={42} /><line x1={42} y1={8} x2={8} y2={42} /></g></svg>
            </div>
            <div style={{ marginTop: 14 }}><Tex tex={tex} size={52} /></div>
            <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginTop: 8 }}>{note}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- variant ----------
const V0 = (p: P3) => FC[sum(p)];

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <F1 X0={200} rem={0} color={V0} />
    </Stage>
    <TextAt x={PX} y={170} size={52} start={at(scene, 0, 0.1)}>Same block.</TextAt>
    <TextAt x={PX} y={260} size={50} start={at(scene, 0, 0.3)} color={C.violet}>Mark the points where x + y + z leaves remainder 0.</TextAt>
    <TextAt x={PX} y={440} size={52} start={at(scene, 1, 0.1)}>How many lines pass through at least 3 marked points?</TextAt>
  </>
);

const D3 = f2(300, 700, 100);
const D6 = f2(1000, 700, 100);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const o12 = 1 - ease(f, l3, 14);
  const d3 = floorDots(3);
  const d6 = floorDots(6);
  const nl = (i: number): Pt => [480 + 107 * i, 185];
  const sizes: Record<number, string> = { 0: '1', 3: '10', 6: '10', 9: '1' };
  const m4 = proj(700, 790);
  const diag = [[0, 0, 0], [3, 3, 3]] as [P3, P3];
  const fam = (dots: P3[], M: (p: P3) => Pt, t0: number, minLen: number) =>
    [0, 1, 2].flatMap((k, ki) =>
      range(4).map((v) => {
        const e = rowEnds(dots, k, v);
        const len = dots.filter((p) => p[k] === v).length;
        if (!e || len < minLen) return null;
        return <Seg key={`${k}${v}`} a={M(e[0])} b={M(e[1])} color={[X_C, Y_C, Z_C][k]} w={9} o={0.9} progress={ease(f, t0 + ki * 14, 14)} />;
      }),
    );
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: o12 }}>
        <Stage>
          {range(10).map((i) => {
            const isR = i % 3 === 0;
            return (
              <g key={i} opacity={ease(f, at(scene, 0, 0.04) + i * 2, 8)}>
                <circle cx={nl(i)[0]} cy={nl(i)[1]} r={isR ? 42 : 32} fill={isR ? FC[i] : C.card} stroke={isR ? FC[i] : GREY} strokeWidth={6} />
                <text x={nl(i)[0]} y={nl(i)[1] + 2} fontFamily={NUNITO} fontWeight={900} fontSize={46} textAnchor="middle" dominantBaseline="central" fill={isR ? '#fff' : GREY}>{i}</text>
              </g>
            );
          })}
          {[0, 3, 6, 9].map((i) => (
            <Lbl key={i} p={[nl(i)[0], nl(i)[1] + 82]} text={sizes[i]} color={FC[i]} o={ease(f, at(scene, 0, 0.6) + i * 3, 10)} />
          ))}
          {/* floor 3 */}
          {fam(d3, D3, at(scene, 1, 0.35), 3)}
          {d3.map((p, i) => (
            <circle key={i} cx={D3(p)[0]} cy={D3(p)[1]} r={15 * pop(f, at(scene, 1, 0.02) + i * 3)} fill={C.primary} />
          ))}
          {/* floor 6 */}
          {fam(d6, D6, at(scene, 2, 0.1), 3)}
          {d6.map((p, i) => (
            <circle key={i} cx={D6(p)[0]} cy={D6(p)[1]} r={15 * pop(f, at(scene, 2, 0.02) + i * 3)} fill={C.amber} />
          ))}
          <Lbl p={[D3([0, 1.5, 0])[0] + 150, 770]} text="floor 3" color={C.primary} o={ease(f, at(scene, 1, 0.02), 10)} />
          <Lbl p={[D6([0, 1.5, 0])[0] + 150 + 150, 770]} text="floor 6" color={C.amber} o={ease(f, at(scene, 2, 0.02), 10)} />
        </Stage>
        <TexAt x={300} y={335} tex={'2 \\times 3 = 6'} size={62} start={at(scene, 1, 0.6)} color={C.primary} />
        <TexAt x={1285} y={335} tex={'6'} size={62} start={at(scene, 2, 0.55)} color={C.amber} />
        <TextAt x={870} y={500} w={360} size={48} start={at(scene, 2, 0.7)} align="center" color={C.muted}>floors 0 and 9: one dot each</TextAt>
      </div>
      <Stage>
        <g opacity={ease(f, l3, 14)}>
          <F1
            X0={700}
            Y0={790}
            rem={0}
            color={V0}
            under={<Seg a={m4(diag[0])} b={m4(diag[1])} color={C.red} w={12} progress={ease(f, at(scene, 3, 0.25), 30)} />}
          />
        </g>
      </Stage>
      <TextAt x={90} y={250} w={560} size={48} start={at(scene, 3, 0.3)} color={C.red}>one line through 4 floors</TextAt>
      <TexAt x={90} y={430} tex={'6 + 6 + 1 = 13'} size={66} start={at(scene, 4, 0.1)} />
      <TextAt x={1560} y={560} w={300} size={60} start={at(scene, 4, 0.8)} color={C.green} weight={900}>13 lines</TextAt>
      <Answer x={1700} y={380} value="13" start={at(scene, 4, 0.93)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <TextAt x={960} y={230} w={1400} size={62} start={at(scene, 0, 0.1)} align="center" color={C.ink}>Sort the points by their sum into <span style={{ color: C.primary }}>floors</span>, then count the rows in each.</TextAt>
      <TextAt x={960} y={470} w={1400} size={62} start={at(scene, 1, 0.1)} align="center" color={C.ink}>Crossing lines: the hop is forced to be <span style={{ color: C.violet }}>(1, 1, 1)</span>.</TextAt>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-floors': Floors,
  'sol1-floor4': Floor4,
  'sol1-slant': Slant,
  'sol1-small': Small,
  'sol1-cross': Cross,
  'sol1-total': Total,
  'sol2-hops': Hops,
  'sol2-layers': Layers,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the trap + the block with one crossing line, no answer.
export const Thumb: React.FC = () => {
  const m = proj(20, 640, 1);
  const [a, c]: P3[] = [[1, 0, 0], [3, 2, 2]];
  const A = m(a);
  const Cc = m(c);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Think it's", <span style={{ color: C.red }}>12?</span>]}>
      <svg viewBox="0 0 790 680" style={{ width: '100%', height: '100%' }}>
        <F1 X0={20} Y0={640} color={byFloor} r={20} greyR={7} axes={false} />
        <line x1={A[0]} y1={A[1]} x2={Cc[0]} y2={Cc[1]} stroke={C.red} strokeWidth={22} strokeLinecap="round" opacity={0.25} />
        <line x1={A[0]} y1={A[1]} x2={Cc[0]} y2={Cc[1]} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
        {[a, [2, 1, 1] as P3, c].map((p, i) => (
          <circle key={i} cx={m(p)[0]} cy={m(p)[1]} r={20} fill={byFloor(p)} />
        ))}
        <text x={Cc[0] + 28} y={Cc[1] - 30} fontFamily={NUNITO} fontWeight={900} fontSize={90} fill={C.red} stroke={C.bg} strokeWidth={10} paintOrder="stroke">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void Audio;
void Sequence;
