import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent, type Scene, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Badge, Card, ChoicePills, Chime, Chip, endOf, Fig, GRN, Hl, INK, L, Lbl, OK, RED, Row as BaseRow, SLUG, T, TICK, Tx, VIO, type Pt } from './parts';

export { SLUG };

/** Rows sit 40 px lower so the first row clears the chapter pill. */
const Row: React.FC<React.ComponentProps<typeof BaseRow>> = (p) => <BaseRow {...p} y={p.y + 40} />;

const RX = 940;
/** Generic rectangle (5 : 3.4), centered on the view origin. */
const W = 500, H = 340;
const Rect: React.FC<{ u: number; fill?: number; trace?: number; fo?: number; labels?: number; dim?: boolean }> = ({ u, fill = -99, trace = 0, fo = 0.3, labels = -99, dim }) => {
  const f = useCurrentFrame();
  const o = ease(f, fill, 12);
  const per = 2 * (W + H);
  return (
    <>
      <rect x={-W / 2} y={-H / 2} width={W} height={H} fill={GRN} fillOpacity={o * fo} stroke={INK} strokeWidth={8 * u} strokeOpacity={dim ? 0.5 : 1} />
      {trace > 0 && <rect x={-W / 2} y={-H / 2} width={W} height={H} fill="none" stroke={VIO} strokeWidth={16 * u} strokeDasharray={`${trace * per} ${per * 2}`} pathLength={per} />}
      <Tx u={u} p={[0, H / 2 + 50]} t="m" color={GRN} size={64} start={labels} />
      <Tx u={u} p={[W / 2 + 50, 0]} t="n" color={VIO} size={64} start={labels} />
    </>
  );
};
const V = { tx: 470, ty: 450, s: 1 };
const VS = { tx: 330, ty: 560, s: 0.55 };

const QText: React.FC<{ scene: Scene; hl?: boolean; w?: number; size?: number; x?: number; y?: number }> = ({ scene, hl = true, w = 940, size = 42, x = 930, y = 115 }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <Hl on={h(1, 0.2)}>How many ordered pairs of positive whole numbers (m, n) satisfy</Hl> <Hl on={h(2, 0.4)}>mn = 2m + 2n</Hl>?
    </div>
  );
};

// ------------------------------------------------------------ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fig v={V}>{(u) => <Rect u={u} fill={L(scene, 0, 0.5)} trace={ease(useCurrentFrame(), L(scene, 0, 0.7), 40)} labels={L(scene, 0, 0.3)} />}</Fig>
    <Chip x={RX + 40} y={250} start={L(scene, 0, 0.5)} color={GRN} size={80}>area = ?</Chip>
    <Chip x={RX + 40} y={430} start={L(scene, 0, 0.75)} color={VIO} size={80}>perimeter = ?</Chip>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const pill = [0.12, 0.3, 0.48, 0.66, 0.86].map((t) => L(scene, 3, t));
  return (
    <>
      <QText scene={scene} />
      <Fig v={VS}>{(u) => <Rect u={u} fill={-99} labels={L(scene, 1, 0.5)} />}</Fig>
      <Row x={RX + 20} y={290} start={L(scene, 2, 0.3)} tex={T`mn = 2m + 2n`} size={110} />
      <ChoicePills x={RX} y={560} start={(i) => pill[i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, L(scene, 0, 0.5), 60);
  return (
    <>
      <Fig v={V}>{(u) => <Rect u={u} fill={L(scene, 0, 0.3)} trace={k} labels={-99} />}</Fig>
      <Lbl x={V.tx} y={V.ty - 50} start={L(scene, 0, 0.35)} size={72} color={INK} w={120} center>mn</Lbl>
      <Chip x={RX + 40} y={160} start={L(scene, 0, 0.35)} color={GRN} size={64}>area = mn</Chip>
      <Chip x={RX + 40} y={300} start={L(scene, 0, 0.6)} color={VIO} size={64}>perimeter = 2m + 2n</Chip>
      <Row x={RX + 40} y={460} start={L(scene, 1, 0.3)} tex={T`mn = 2m + 2n`} size={80} box={OK} />
      <Row x={RX + 40} y={640} start={L(scene, 2, 0.4)} tex={T`(m, n) \Leftrightarrow (n, m)`} size={72} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QText scene={scene} hl={false} x={80} y={130} w={1100} size={40} />
    <Row x={110} y={330} start={-99 + 100} tex={T`mn = 2m + 2n`} size={96} />
    <ChoicePills x={560} y={520} start={() => -99} w={270} size={46} cols={2} />
    <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
  </>
);

// ------------------------------------------------------------ solution 1
const Factor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = T`{\color{#21c45d}+4}`;
  return (
    <>
      <Fig v={{ tx: 1600, ty: 330, s: 0.5 }}>{(u) => <Rect u={u} fill={-99} labels={L(scene, 0, 0.2)} dim />}</Fig>
      <Row x={80} y={110} start={L(scene, 0, 0.4)} tex={T`mn - 2m - 2n = 0`} size={64} />
      <Row x={80} y={250} start={L(scene, 1, 0.5)} end={L(scene, 2, 0.1)} tex={T`(m - 2)(n - 2)`} size={64} />
      <Row x={80} y={250} start={L(scene, 2, 0.15)} tex={T`(m - 2)(n - 2) = mn - 2m - 2n + 4`} size={64} />
      <Row x={80} y={400} start={L(scene, 3, 0.2)} tex={T`mn - 2m - 2n ${g} = 0 ${g}`} size={64} />
      <Row x={80} y={560} start={L(scene, 4, 0.3)} tex={T`(m - 2)(n - 2) = 4`} size={80} box={OK} glow={L(scene, 4, 0.3)} />
      <Lbl x={80} y={700} start={L(scene, 3, 0.6)} end={L(scene, 4, 0.1)} size={44} color={C.muted}>same left side, plus 4 on each side</Lbl>
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};

const Pairs: SceneComponent = ({ scene }) => (
  <>
    <Row x={740} y={100} start={-99} tex={T`(m - 2)(n - 2) = 4`} size={52} />
    <Lbl x={760} y={600} start={L(scene, 3, 0.45)} end={L(scene, 6, 0)} size={48} color={GRN}>+2 to each</Lbl>
    <Row x={80} y={100} start={L(scene, 0, 0.3)} tex={T`(+)(+) \;\text{ or }\; (-)(-)`} size={60} />
    <Row x={80} y={215} start={L(scene, 1, 0.1)} tex={T`m - 2 \ge -1,\; n - 2 \ge -1`} size={58} />
    <Row x={80} y={320} start={L(scene, 1, 0.55)} tex={T`(-1)(-1) = 1 \ne 4`} size={58} color={RED} />
    <Row x={80} y={440} start={L(scene, 2, 0.5)} tex={T`1 \times 4,\; 2 \times 2,\; 4 \times 1`} size={60} />
    <Row x={80} y={560} start={L(scene, 3, 0.45)} tex={T`(3, 6),\; (4, 4),\; (6, 3)`} size={64} color={GRN} />
    <Lbl x={80} y={700} start={L(scene, 4, 0.2)} end={L(scene, 5, 0)} size={110} w={200}>…</Lbl>
    <Badge x={1500} y={240} value="3" start={L(scene, 5, 0.3)} size={130} />
    <Chip x={1350} y={380} start={L(scene, 5, 0.6)} color={OK} solid size={60}>choice C</Chip>
    <Fig v={{ tx: 900, ty: 520, s: 1 }}>
      {(u) => <Grid u={u} start={L(scene, 6, 0.1)} />}
    </Fig>
    <Row x={1200} y={470} start={L(scene, 6, 0.4)} tex={T`\text{area} = 3 \times 6 = 18`} size={50} />
    <Row x={1200} y={590} start={L(scene, 6, 0.75)} tex={T`\text{perimeter} = 6 + 12 = 18`} size={50} />
    <Chime start={endOf(scene, 5)} />
  </>
);
/** 3 wide, 6 tall unit grid, 42 px cells. */
const Grid: React.FC<{ u: number; start: number }> = ({ u, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const c = 42;
  const cells: Pt[] = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) cells.push([i * c, j * c]);
  return (
    <g opacity={o}>
      <rect x={0} y={0} width={3 * c} height={6 * c} fill={GRN} fillOpacity={0.25} />
      {cells.map(([x, y], i) => <rect key={i} x={x} y={y} width={c} height={c} fill="none" stroke={INK} strokeOpacity={0.45} strokeWidth={2 * u} />)}
      <rect x={0} y={0} width={3 * c} height={6 * c} fill="none" stroke={VIO} strokeWidth={8 * u} />
      <Tx u={u} p={[1.5 * c, 6 * c + 36]} t="3" color={GRN} size={52} start={start} />
      <Tx u={u} p={[3 * c + 36, 3 * c]} t="6" color={VIO} size={52} start={start} />
    </g>
  );
};

// ------------------------------------------------------------ solution 2
const Squeeze: SceneComponent = ({ scene }) => (
  <>
    <Row x={80} y={120} start={L(scene, 0, 0.5)} tex={T`m \le n`} size={72} />
    <Row x={80} y={250} start={L(scene, 1, 0.2)} tex={T`2m \le 2n`} size={64} />
    <Row x={80} y={370} start={L(scene, 1, 0.65)} tex={T`2m + 2n \le 4n`} size={64} />
    <Row x={80} y={500} start={L(scene, 2, 0.2)} tex={T`mn = 2m + 2n \le 4n \;\Rightarrow\; m \le 4`} size={64} box={VIO} />
    {[1, 2, 3, 4].map((m, i) => (
      <Chip key={m} x={80 + i * 300} y={680} start={L(scene, 2, 0.6 + 0.1 * i)} color={GRN} size={50}>m = {m}</Chip>
    ))}
  </>
);

const Test: SceneComponent = ({ scene }) => (
  <>
    <Row x={1290} y={100} start={-99} tex={T`mn = 2m + 2n`} size={64} />
    <Row x={80} y={100} start={L(scene, 0, 0.4)} tex={T`m = 1:\; n = 2 + 2n \;\text{ no}`} size={56} />
    <Row x={80} y={225} start={L(scene, 1, 0.4)} tex={T`m = 2:\; 2n = 4 + 2n \;\text{ no}`} size={56} />
    <Row x={80} y={350} start={L(scene, 2, 0.4)} tex={T`m = 3:\; 3n = 6 + 2n \to n = 6`} size={56} color={GRN} />
    <Row x={80} y={475} start={L(scene, 3, 0.4)} tex={T`m = 4:\; 4n = 8 + 2n \to 2n = 8 \to n = 4`} size={56} color={GRN} />
    <Row x={1350} y={350} start={L(scene, 4, 0.2)} tex={T`(3, 6) \to (6, 3)`} size={56} />
    <Row x={1350} y={475} start={L(scene, 4, 0.55)} tex={T`(4, 4) \to (4, 4)`} size={56} />
    <Card x={80} y={650} w={1100} start={L(scene, 5, 0.3)} size={40} color={VIO}>Use this one when you don't see how to factor.</Card>
  </>
);

// ------------------------------------------------------------ traps
const Traps: SceneComponent = ({ scene }) => (
  <>
    <Row x={80} y={110} start={L(scene, 0, 0.3)} tex={T`\text{A: } 1 \quad\text{only } (4, 4)`} size={52} box={RED} />
    <Row x={80} y={250} start={L(scene, 1, 0.3)} tex={T`\text{B: } 2 \quad (3, 6), (4, 4) \;\text{ no } (6, 3)`} size={52} box={RED} />
    <Row x={80} y={390} start={L(scene, 2, 0.3)} tex={T`\text{D: } 4 \quad (4, 4) \text{ counted twice}`} size={52} box={RED} />
    <Row x={80} y={530} start={L(scene, 3, 0.3)} tex={T`\text{E: } 6 \quad (-1)\times(-4) = 4`} size={52} box={RED} />
    <Row x={80} y={680} start={L(scene, 4, 0.4)} tex={T`(-1, -4) \to (1, -2) \;\text{ not positive}`} size={52} color={RED} />
  </>
);

// ------------------------------------------------------------ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig v={{ tx: 360, ty: 480, s: 0.8 }}>{(u) => <Rect u={u} fill={-99} labels={L(scene, 0, 0.2)} />}</Fig>
    <Row x={RX} y={230} start={L(scene, 0, 0.5)} tex={T`mn = 4m + 4n`} size={100} />
    <Card x={RX} y={440} w={900} start={L(scene, 1, 0.1)} size={44} color={VIO}>How many ordered pairs of positive whole numbers work?</Card>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Row x={110} y={200} start={-99 + 100} tex={T`mn = 4m + 4n`} size={110} />
    <Card x={110} y={420} w={1000} start={-99 + 100} size={44} color={VIO}>How many ordered pairs of positive whole numbers work?</Card>
    <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
  </>
);
const VariantAnswer: SceneComponent = ({ scene }) => (
  <>
    <Row x={860} y={100} start={-99} end={L(scene, 3, 0)} tex={T`mn - 4m - 4n {\color{#21c45d}+16} = {\color{#21c45d}16}`} size={50} />
    <Row x={80} y={100} start={L(scene, 0, 0.4)} tex={T`(m - 4)(n - 4) = 16`} size={64} />
    <Row x={80} y={225} start={L(scene, 1, 0.5)} tex={T`(-3)(-3) = 9 < 16`} size={60} color={RED} />
    <Row x={80} y={350} start={L(scene, 2, 0.5)} tex={T`1\!\times\!16,\; 2\!\times\!8,\; 4\!\times\!4,\; 8\!\times\!2,\; 16\!\times\!1`} size={56} />
    <Badge x={1500} y={260} value="5" start={L(scene, 3, 0.3)} size={130} />
    <Row x={80} y={500} start={L(scene, 4, 0.3)} tex={T`(5, 20),\; (6, 12),\; (8, 8),\; (12, 6),\; (20, 5)`} size={56} color={GRN} />
    <Chime start={endOf(scene, 3)} />
  </>
);

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Row x={80} y={170} start={L(scene, 0, 0.3)} tex={T`(m - 2)(n - 2) = mn - 2m - 2n {\color{#21c45d}+4}`} size={60} />
    <Row x={80} y={340} start={L(scene, 1, 0.3)} tex={T`(1, 4) \;\text{and}\; (4, 1)`} size={64} color={GRN} />
    <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-factor': Factor,
  'sol1-pairs': Pairs,
  'sol2-squeeze': Squeeze,
  'sol2-test': Test,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: the generic rectangle, sides m and n. No numbers, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Area =', <span key="a" style={{ color: RED, whiteSpace: 'nowrap' }}>Perimeter?</span>]}>
    <svg width={620} height={520} viewBox="-270 -260 640 520">
      <Rect u={1} fill={-99} trace={1} labels={-99} />
    </svg>
  </ThumbFrame>
);
