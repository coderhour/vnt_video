import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Bx, BoxRow, Chip, Chs, Eqn, Floor, Lbl, Op, PUR, QCard, Stack, TexAt, TICK, Tok } from './parts';

const L = at;
const BLUE = '#3c83f6';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  return (
    <>
      <TexAt x={960} y={120} size={88} tex={'x^2 = \\textcolor{#7b61ff}{y!} + \\textcolor{#8fa0c0}{2024}'} />
      <Stack x={110} y={340} w={300} pulseAt={L(scene, 0, 0.1)} size={56} />
      <Lbl x={505} y={330} size={120} color={C.muted} w={120} align="center">+</Lbl>
      <Bx x={620} y={310} s={220} n="?" pulseAt={L(scene, 0, 0.6)} />
      <svg style={{ position: 'absolute', left: 840, top: 380, opacity: 0.9 }} width={260} height={120} viewBox="0 0 260 120">
        <path d="M10 60 H220 M180 20 L225 60 L180 100" stroke={C.muted} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Floor x={1200} y={230} s={500} pulseAt={l1 + 6} />
      <Lbl x={1450} y={440} size={52} color={C.muted} w={420} align="center" start={l1 + 10}>perfect square?</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={120} y={130} w={1680} size={56} marks={[L(scene, 0, 0.5), L(scene, 1, 0.4), L(scene, 2, 0.4)]} />
    <Chs x={420} y={500} size={72} lit={(i) => L(scene, 3, 0.18 + 0.15 * i)} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const a = L(scene, 0, 0.0), b = L(scene, 1, 0), c = L(scene, 2, 0);
  return (
    <>
      <TexAt x={960} y={120} size={96} tex={'x^2 = \\textcolor{#7b61ff}{y!} + \\textcolor{#8fa0c0}{2024}'} />
      <Stack x={1440} y={400} w={260} start={a + 20} end={b} />
      <Bx x={860} y={400} s={200} n="y" start={a + 50} end={b} pulseAt={a + 50} />
      <Lbl x={960} y={630} size={52} color={PUR} w={500} align="center" start={a + 60} end={b}>box y holds y! tiles</Lbl>
      <Floor x={240} y={420} s={240} start={a + 150} end={b} pulseAt={a + 150} />
      <Lbl x={360} y={350} size={56} w={100} align="center" start={a + 160} end={b}>x</Lbl>
      <Lbl x={160} y={510} size={56} w={70} align="center" start={a + 170} end={b}>x</Lbl>
      <Lbl x={360} y={690} size={52} color={C.muted} w={420} align="center" start={a + 160} end={b}>floor: x by x</Lbl>
      {/* box 3 opens: exactly 6 tiles */}
      <Bx x={260} y={340} s={170} n="3" start={b} end={c} pulseAt={b} />
      <TexAt x={1060} y={330} size={80} start={b + 20} end={c} tex={'3! = 1 \\times 2 \\times 3 = 6'} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Bx key={i} x={760 + (i % 3) * 110} y={500 + Math.floor(i / 3) * 110} s={96} n="" start={b + 50 + i * 6} end={c} />
      ))}
      <Lbl x={1130} y={560} size={56} color={C.muted} w={500} start={b + 90} end={c}>6 tiles: 2 rows of 3</Lbl>
      {/* the endless row */}
      <BoxRow x={190} y={380} s={150} gap={50} labels={[1, 2, 3, 4]} start={c} step={8} />
      <Lbl x={1190} y={410} size={110} color={C.muted} w={160} align="center" start={c + 36}>…</Lbl>
      {[0, 1, 2, 3].map((i) => <Lbl key={i} x={265 + i * 200} y={540} size={72} color={C.amber} w={150} align="center" start={c + 36 + i * 6}>?</Lbl>)}
      <Chip x={960} y={700} center color={C.green} solid size={56} start={c + 60}>1 box that works = 1 pair</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1060} size={42} />
    <Chs x={110} y={560} size={56} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-twos
export const Badge: React.FC<{ start: number; end?: number }> = ({ start, end }) => (
  <Chip x={640} y={40} color={PUR} size={40} start={start} end={end}>square → even number of 2s</Chip>
);
export const SolTwos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const paired = ease(f, l2 + 10, 14) > 0;
  const k = (i: number) => (paired ? [PUR, BLUE][i] : PUR);
  return (
    <>
      <BoxRow x={100} y={130} s={80} gap={16} labels={Array.from({ length: 20 }, (_, i) => i + 1)} step={2} />
      <Lbl x={960} y={250} size={60} color={PUR} w={700} align="center" end={l1}>Count the 2s</Lbl>
      <Eqn x={960} y={330} size={72} start={l1} end={l3}>
        <span>12 =</span><Tok /><Op>×</Op><Tok /><Op>×</Op><span>3</span>
      </Eqn>
      <Eqn x={960} y={470} size={64} start={l1 + 60} end={l3} gap={14}>
        <span>144 = 12 × 12 = (</span><Tok c={k(0)} s={64} /><Op>×</Op><Tok c={k(1)} s={64} /><Op>×</Op><span>3) × (</span><Tok c={k(0)} s={64} /><Op>×</Op><Tok c={k(1)} s={64} /><Op>×</Op><span>3)</span>
      </Eqn>
      <Lbl x={960} y={600} size={56} color={C.muted} w={1300} align="center" start={l1 + 90} end={l2 + 10}>four 2s</Lbl>
      <Lbl x={960} y={600} size={56} color={C.muted} w={1300} align="center" start={l2 + 20} end={l3}>the 2s pair up, one from each copy</Lbl>
      <Badge start={l2 + 40} />
      <Eqn x={960} y={330} size={80} start={l3}>
        <span>2024 =</span><span>8</span><Op>×</Op><span>253</span>
      </Eqn>
      <Chip x={1175} y={430} center color={C.amber} size={52} start={l3 + 40}>odd</Chip>
      <Eqn x={960} y={540} size={80} start={l4} gap={16}>
        <span>8 =</span><Tok s={84} /><Op>×</Op><Tok s={84} /><Op>×</Op><Tok s={84} />
      </Eqn>
      <Chip x={960} y={690} center color={PUR} solid size={60} start={l4 + 50}>exactly three 2s</Chip>
    </>
  );
};
