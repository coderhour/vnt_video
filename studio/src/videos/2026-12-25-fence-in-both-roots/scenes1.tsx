import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Band, Card, Checklist, Chip, Circ, CHIME, Curve, CurveK, Dot, GL, GOLD, GX, GY, keys, Lbl, NEVER, NumLine, Pin, Plane, Post, QCard, rootsK, Svg, TexAt, TICK, VLine } from './parts';

const L = at;
const R11 = rootsK(11)!;
const CL: [string, string, string] = ['fence at 0', 'different roots', 'fence at 10'];
const TX: [string, string, string] = ['k>0', 'k>8', 'k<12.5'];

/** r and s: the two root dots (inside Svg); RSL = their letters (HTML, must sit outside Svg). */
const RS: React.FC<{ r: number; s: number; start: number }> = ({ r, s, start }) => (
  <>
    <Dot x={r} start={start} />
    <Dot x={s} start={start} />
  </>
);
const RSL: React.FC<{ r: number; s: number; start: number; end?: number }> = ({ r, s, start, end }) => (
  <>
    <GL x={r} h={0} dx={-52} dy={8} w={40} start={start} end={end} color={C.primary} size={50}>r</GL>
    <GL x={s} h={0} dx={16} dy={8} w={40} start={start} end={end} color={C.primary} size={50}>s</GL>
  </>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = keys(f, [[0, 11], [38, 5], [82, 13], [128, 11]]);
  const ring = L(scene, 0, 0.8);
  return (
    <>
      <Svg>
        <Plane />
        {[[5, 38], [8, 58], [13, 82], [9.5, 104]].map(([g, s]) => <CurveK key={g} k={g} o={0.22 * ease(f, s, 8)} w={6} />)}
        <CurveK k={k} />
        <Pin start={ring} pulse={L(scene, 1, 0)} />
      </Svg>
      <TexAt x={1370} y={250} w={1020} align="center" size={92} start={0} tex={'x^2-kx+2k=0'} />
      <Lbl x={1370} y={420} w={1020} align="center" size={50} color={C.muted} start={20}>change k, the curve moves</Lbl>
      <GL x={2} h={4} dx={46} dy={-90} w={80} size={84} color={GOLD} start={L(scene, 1, 0.15)}>?</GL>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <Svg><Plane /><CurveK k={11} o={0.5} /></Svg>
    <QCard marks={[L(scene, 1, 0.3), L(scene, 1, 0.62)]} light={(i) => L(scene, 2, 0.12 + 0.15 * i)} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const a = L(scene, 0, 0.45), p = L(scene, 1, 0.2);
  return (
    <>
      <Svg>
        <Plane />
        <Band x0={0} x1={10} start={p + 10} />
        <CurveK k={11} />
        <Dot x={R11[0]} start={a} />
        <Dot x={R11[1]} start={a + 4} />
        <Post x={0} start={p} />
        <Post x={10} start={p + 6} />
      </Svg>
      <Chip x={860} y={150} color={C.primary} solid size={58} start={a}>real roots</Chip>
      <Card x={860} y={290} w={1020} border={GOLD} size={46} start={L(scene, 1, 0.55)}>Both roots must be <b>between</b> the fences. 0 and 10 themselves don't count.</Card>
      <Chip x={860} y={560} color={C.violet} solid size={58} start={L(scene, 2, 0.15)}>count k, not x</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard y={140} size={44} />
    <Countdown scene={scene} seconds={5} x={420} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-zero
export const SolZero: SceneComponent = ({ scene }) => {
  const g = L(scene, 2, 0.45);
  return (
    <>
      <Svg>
        <Plane />
        <Post x={0} start={-20} glow={L(scene, 0, 0.3)} />
        <CurveK k={11} />
        <RS r={R11[0]} s={R11[1]} start={0} />
      </Svg>
      <RSL r={R11[0]} s={R11[1]} start={L(scene, 1, 0.1)} />
      <Checklist labels={CL} lit={[L(scene, 0, 0.1), NEVER, NEVER]} fill={[L(scene, 3, 0.75), NEVER, NEVER]} texts={TX} />
      <TexAt y={250} start={L(scene, 1, 0.3)} tex={'x^2-kx+2k=(x-r)(x-s)'} size={50} />
      <TexAt y={340} start={L(scene, 2, 0.05)} tex={'(x-r)(x-s)=x^2-(r+s)x+rs'} size={48} />
      <TexAt y={430} start={g} tex={'r+s=k'} color={C.violet} w={360} />
      <TexAt x={1330} y={430} start={g + 20} tex={'rs=2k'} color={C.violet} w={360} />
      <TexAt y={520} start={L(scene, 3, 0.1)} tex={'r>0,\\ s>0\\ \\Rightarrow\\ k=r+s>0'} size={52} />
      <TexAt y={620} start={L(scene, 4, 0.1)} tex={'rs=2k>0\\ \\to\\ \\text{same sign}'} size={52} />
      <TexAt y={700} start={L(scene, 4, 0.5)} tex={'r+s=k>0\\ \\to\\ \\text{both positive}'} size={52} />
      <Lbl x={860} y={785} size={40} color={C.muted} w={1020} start={L(scene, 4, 0.7)}>when the two roots exist</Lbl>
    </>
  );
};

// ============================================================ sol1-two
export const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = keys(f, [[L(scene, 3, 0), 11], [L(scene, 3, 0.3), 8]]);
  const rt = rootsK(k) ?? [4, 4];
  const touch = L(scene, 3, 0.3);
  return (
    <>
      <Svg>
        <Plane />
        <Post x={0} start={-20} />
        <CurveK k={k} />
        <RS r={rt[0]} s={rt[1]} start={-20} />
      </Svg>
      <RSL r={rt[0]} s={rt[1]} start={-20} end={L(scene, 3, 0)} />
      <GL x={4} h={0} dx={-20} dy={10} w={40} size={52} color={C.amber} start={touch}>4</GL>
      <Checklist labels={CL} lit={[-20, L(scene, 0, 0.0), NEVER]} fill={[-20, L(scene, 2, 0.85), NEVER]} texts={TX} />
      <TexAt y={235} start={L(scene, 0, 0.1)} end={L(scene, 1, 0.2)} tex={'x=\\dfrac{k\\pm\\sqrt{k^2-8k}}{2}'} size={58} />
      <TexAt y={235} start={L(scene, 1, 0.2)} tex={'x=\\dfrac{k\\pm\\sqrt{\\color{#f59f0a}k^2-8k}}{2}'} size={58} />
      <TexAt y={410} start={L(scene, 0, 0.55)} tex={'b^2-4ac=(-k)^2-4\\cdot1\\cdot2k'} size={50} color={C.muted} />
      <TexAt y={500} start={L(scene, 1, 0.3)} tex={'k^2-8k>0'} size={60} w={400} />
      <Chip x={1300} y={505} color={C.primary} size={40} start={L(scene, 1, 0.6)}>two different roots</Chip>
      <TexAt y={595} start={L(scene, 2, 0.1)} tex={'{\\color{#21c45d}k}\\,(k-8)>0'} size={60} />
      <TexAt y={685} start={L(scene, 2, 0.5)} tex={'k-8>0\\ \\Rightarrow\\ k>8'} size={60} />
      <TexAt y={770} start={L(scene, 3, 0.4)} tex={'8^2-8\\cdot8=0'} size={56} w={420} />
      <Chip x={1400} y={775} color={C.amber} size={40} start={L(scene, 3, 0.55)}>one root</Chip>
    </>
  );
};

// ============================================================ sol1-ten
export const SolTen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = ease(f, L(scene, 2, 0.1), 16);
  const pts: string[] = [`${GX(R11[0])},${GY(0)}`];
  for (let x = R11[0]; x <= R11[1] + 1e-9; x += 0.1) pts.push(`${GX(x)},${GY(x * x - 11 * x + 22)}`);
  pts.push(`${GX(R11[1])},${GY(0)}`);
  return (
    <>
      <Svg>
        <Plane />
        <polygon points={pts.join(' ')} fill={C.violet} opacity={0.18 * sh} />
        <Post x={0} start={-20} />
        <Post x={10} start={-20} glow={0} />
        <CurveK k={11} />
        <RS r={R11[0]} s={R11[1]} start={-20} />
        <VLine x={10} h0={0} h1={12} start={0} color={C.ink} w={6} />
        <Curve b={24} c={143} color={C.red} w={7} dash o={ease(f, L(scene, 5, 0.05), 10) * 0.8} />
        <VLine x={5.5} start={L(scene, 5, 0.45)} color={C.violet} />
      </Svg>
      <GL x={10} h={6} dx={22} dy={-30} w={60} size={64} color={C.ink} start={0} end={L(scene, 3, 0.1)}>?</GL>
      <GL x={0.9} h={25} w={140} size={40} color={C.violet} start={L(scene, 2, 0.35)} end={L(scene, 3, 0)}>above</GL>
      <GL x={5.5} h={-11} dx={-70} w={140} size={40} color={C.violet} start={L(scene, 2, 0.55)} end={L(scene, 3, 0)}>below</GL>
      <GL x={7.4} h={21} w={140} size={40} color={C.violet} start={L(scene, 2, 0.75)} end={L(scene, 3, 0)}>above</GL>
      <GL x={5.5} h={25} dx={-10} align="right" w={200} size={44} color={C.violet} start={L(scene, 5, 0.5)}>middle</GL>
      <GL x={9.6} h={-9} align="right" w={260} size={40} color={C.red} start={L(scene, 5, 0.1)} end={L(scene, 5, 0.9)}>past 10 ✗</GL>
      <Checklist labels={CL} lit={[-20, -20, L(scene, 0, 0.0)]} fill={[-20, -20, L(scene, 4, 0.8)]} texts={TX} />
      <TexAt y={245} start={L(scene, 1, 0.1)} tex={'10^2-k\\cdot10+2k'} size={54} />
      <TexAt y={325} start={L(scene, 1, 0.55)} tex={'=100-10k+2k=100-8k'} size={54} />
      <TexAt y={415} start={L(scene, 3, 0.3)} tex={'\\text{height at }10>0'} size={52} />
      <TexAt y={500} start={L(scene, 4, 0.1)} tex={'100-8k>0\\ \\Rightarrow\\ 8k<100'} size={54} />
      <TexAt y={580} start={L(scene, 4, 0.45)} tex={'\\Rightarrow\\ k<12.5'} size={60} />
      <TexAt y={690} start={L(scene, 5, 0.3)} tex={'k<12.5\\ \\Rightarrow\\ \\dfrac k2<6.25<7'} size={54} />
    </>
  );
};

// ============================================================ sol1-count
export const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = keys(f, [[L(scene, 2, 0), 11], [L(scene, 2, 0.3), 9]]);
  const rt = rootsK(k)!;
  const pops = range(4).map((i) => L(scene, 1, 0.04 + 0.075 * i));
  const n = pops.filter((p) => f >= p).length;
  const ans = L(scene, 1, 0.85);
  const two = f >= L(scene, 2, 0);
  return (
    <>
      <Svg>
        <Plane />
        <Post x={0} start={-20} />
        <Post x={10} start={-20} />
        <CurveK k={k} />
        <RS r={rt[0]} s={rt[1]} start={-20} />
        <NumLine x0={920} x1={1840} y={330} min={6} max={14} ticks={[6, 7, 8, 9, 10, 11, 12, 13, 14]}>
          {(px) => (
            <>
              <line x1={px(8)} y1={330} x2={px(12.5)} y2={330} stroke={C.green} strokeWidth={16} strokeLinecap="round" opacity={ease(f, L(scene, 0, 0.3), 14) * 0.7} />
              <Circ cx={px(8)} cy={330} open start={L(scene, 0, 0.2)} />
              <Circ cx={px(12.5)} cy={330} open start={L(scene, 0, 0.25)} />
              {[9, 10, 11, 12].map((v, i) => <Circ key={v} cx={px(v)} cy={330} start={pops[i]} color={C.green} r={20} />)}
            </>
          )}
        </NumLine>
      </Svg>
      <RSL r={rt[0]} s={rt[1]} start={-20} end={L(scene, 2, 0.3)} />
      <Checklist labels={CL} lit={[-20, -20, -20]} fill={[-20, -20, -20]} texts={TX} />
      <TexAt y={420} start={L(scene, 0, 0.4)} tex={'8<k<12.5'} size={68} />
      {n > 0 && <Lbl x={1500} y={425} w={300} size={64} color={C.green} start={pops[0]}>count: {n}</Lbl>}
      <Chip x={920} y={575} color={C.green} solid size={96} start={ans}>4 · B</Chip>
      <Confetti x={1200} y={600} start={ans} seed={7} />
      <Sequence from={ans} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <TexAt y={735} start={L(scene, 2, 0.3)} tex={'x^2-9x+18=(x-3)(x-6)'} size={52} />
      {two && <GL x={rt[0]} h={0} dx={-12} dy={10} w={40} size={50} color={C.primary} start={L(scene, 2, 0.35)}>3</GL>}
      {two && <GL x={rt[1]} h={0} dx={-4} dy={10} w={40} size={50} color={C.primary} start={L(scene, 2, 0.35)}>6</GL>}
    </>
  );
};
