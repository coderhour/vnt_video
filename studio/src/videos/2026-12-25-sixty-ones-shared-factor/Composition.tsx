import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  Bar, Box, Card, CH, Chime, Choices, Chip, Cross, Dig, Grid, GREY, GRN, Lbl, L, Ones, Ov, PURPLE, QCard, RED, Row, Sixty, SLUG, T, TICK, VIO, win, INK, OK, BLUE, ORANGE, type Pt, type Tint,
} from './parts';

export { SLUG };

const GL = ['#c9f2e0', '#9fe5c8']; // two light greens for alternating blocks
const mint = (i: number, w = 3) => GL[Math.floor(i / w) % 2];

/** Tags for the 60-ones number, placed at the left above row 1. */
const SixtyTag: React.FC<{ y: number; start: number; end?: number; size?: number }> = ({ y, start, end, size = 40 }) => (
  <Lbl x={120} y={y} start={start} end={end} color={PURPLE} size={size}>60 ones</Lbl>
);

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const a = L(scene, 1, 0.2), b = L(scene, 1, 0.55), q = L(scene, 1, 0.8);
  return (
    <>
      <SixtyTag y={175} start={-99} />
      <Sixty y={250} start={-99} />
      <Lbl x={308} y={535} start={-99} color={PURPLE} size={44}>9 ones</Lbl>
      <Ones n={9} x={308} y={600} start={-99} />
      <Lbl x={1164} y={535} start={-99} color={PURPLE} size={44}>7 ones</Lbl>
      <Ones n={7} x={1164} y={600} start={-99} />
      <Box x={296} y={588} w={528} h={80} start={a} end={b} />
      <Box x={1152} y={588} w={416} h={80} start={b} end={q} />
      <Lbl x={430} y={690} start={q} color={VIO} size={90} weight={900}>?</Lbl>
      <Lbl x={1330} y={690} start={q + 6} color={VIO} size={90} weight={900}>?</Lbl>
      <Chip x={620} y={440} start={L(scene, 1, 0.1)} color={VIO} size={44}>shares a factor &gt; 1?</Chip>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} y={135} />
    {[1, 2, 3].map((k, j) => {
      const x = 120 + j * 380;
      return (
        <div key={k}>
          <Ones n={k} x={x} y={450} start={L(scene, 0, 0.4 + 0.18 * j)} />
          <Lbl x={x} y={520} start={L(scene, 0, 0.45 + 0.18 * j)} color={PURPLE} size={48}><Tex tex={`R_${k} = ${'1'.repeat(k)}`} size={48} color={PURPLE} /></Lbl>
        </div>
      );
    })}
    <Lbl x={1280} y={460} start={L(scene, 0, 0.9)} size={60} color={C.muted}>…</Lbl>
    <Choices x={80} y={680} w={332} start={(i) => (i < 5 ? L(scene, 2, 0.1 + 0.15 * i) : 0)} cols={5} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0.05), t2 = L(scene, 2, 0.05);
  return (
    <>
      <Ones n={4} x={120} y={150} size={80} start={L(scene, 0, 0.1)} per={4} />
      <Row x={560} y={158} tex={T`R_4 = 1111`} size={64} start={L(scene, 0, 0.3)} />
      <Box x={116} y={238} w={328} h={2} start={L(scene, 0, 0.5)} color={PURPLE} sw={6} />
      <Lbl x={140} y={250} start={L(scene, 0, 0.5)} color={PURPLE} size={44}>4 ones</Lbl>
      <Ones n={1} x={120} y={350} size={80} start={t1} fill={() => '#e8eaf0'} />
      <Row x={240} y={355} tex={T`R_1 = 1`} size={60} start={t1} color={C.muted} />
      <Lbl x={640} y={362} start={t1 + 18} color={C.muted} size={46}>only factor: 1</Lbl>
      <Lbl x={120} y={500} start={t2} color={PURPLE} size={44}>60 ones</Lbl>
      <Chip x={1100} y={470} start={t2 + 18} color={RED} size={44}>60 digits!</Chip>
      <Sixty y={560} start={t2} per={1} />
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} hl={false} y={135} size={46} />
    <Choices x={80} y={400} w={332} start={() => -99} cols={5} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.65)', transformOrigin: '960px 660px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={662} tick={TICK} />
    </div>
  </>
);

// ============================================================ sol1-cut
const Cut: SceneComponent = ({ scene }) => {
  const x0 = 672, cw = 96, y = 190;
  const t1 = L(scene, 1, 0.0), t2 = L(scene, 2, 0.0);
  const pair = (i: number) => (i < 4 && t1 > 0 ? GL[Math.floor(i / 2) % 2] : i < 4 ? '#fff' : '#fff');
  void pair;
  const f = useCurrentFrame();
  const stage = f < t1 ? 0 : f < t2 ? 1 : 2;
  const fill = (i: number) => (stage === 1 ? ['#c9f2e0', '#c9f2e0', '#9fe5c8', '#9fe5c8', '#c9f2e0', '#c9f2e0'][i] : stage === 2 ? ['#c9f2e0', '#c9f2e0', '#c9f2e0', '#9fe5c8', '#9fe5c8', '#9fe5c8'][i] : '#fff');
  const cutLine = (cx: number, s: number, e?: number) => (
    <Box x={cx - 2} y={y - 24} w={4} h={cw + 48} start={s} end={e} color={RED} sw={5} r={2} />
  );
  return (
    <>
      <Ones n={6} x={x0} y={y} size={cw} start={-99} fill={fill} fs={74} />
      <Lbl x={x0} y={y - 70} start={-99} color={PURPLE} size={40}>6 ones</Lbl>
      {cutLine(x0 + 2 * cw, L(scene, 0, 0.55), t1 + 30)}
      {cutLine(x0 + 4 * cw, L(scene, 0, 0.75), t1 + 30)}
      <Lbl x={x0 + 2 * cw - 30} y={y - 62} start={L(scene, 0, 0.55)} end={t1 + 30} color={RED} size={46}>✂</Lbl>
      <Row x={430} y={350} tex={T`111111 = 110000 + 1100 + 11`} size={64} start={L(scene, 1, 0.15)} end={t2} />
      <Row x={560} y={470} tex={T`111111 = 11 \times 10101`} size={64} start={L(scene, 1, 0.65)} end={t2} box={GRN} />
      {cutLine(x0 + 3 * cw, L(scene, 2, 0.05))}
      <Row x={500} y={350} tex={T`111111 = 111000 + 111`} size={64} start={L(scene, 2, 0.35)} />
      <Row x={560} y={470} tex={T`111111 = 111 \times 1001`} size={64} start={L(scene, 2, 0.7)} box={GRN} />
    </>
  );
};

// ============================================================ sol1-nine
const Nine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.05), t2 = L(scene, 2, 0.05);
  const on = f >= t1;
  const rowFill = (i: number) => (on ? GL[Math.floor((i % 30) / 3) % 2 === 0 ? 0 : 1] : '#fff');
  return (
    <>
      <Lbl x={120} y={140} start={-99} color={PURPLE} size={40}>9 ones</Lbl>
      <Ones n={9} x={120} y={190} start={-99} fill={rowFill} />
      <Row x={680} y={180} tex={T`9 = 3 \times 3`} size={56} start={L(scene, 0, 0.5)} />
      <SixtyTag y={270} start={-99} />
      <Sixty y={330} start={-99} fill={rowFill} />
      <Row x={460} y={255} tex={T`60 = 3 \times 20`} size={56} start={L(scene, 0, 0.8)} />
      <Row x={120} y={490} tex={T`\text{both are multiples of } 111`} size={56} start={L(scene, 1, 0.6)} />
      <Lbl x={1060} y={170} start={L(scene, 1, 0.8)} color={OK} size={64}>✓</Lbl>
      <Card x={120} y={590} w={1480} start={t2} color={GRN} size={50}>lengths share a factor &gt; 1 &nbsp;→&nbsp; numbers share a factor &gt; 1</Card>
    </>
  );
};

// ============================================================ sol1-small
const Small: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0.0);
  const t3 = L(scene, 3, 0.0);
  const t4 = L(scene, 4, 0.0);
  const t5 = L(scene, 5, 0.0);
  return (
    <>
      <SixtyTag y={260} start={-99} end={t1} />
      <Lbl x={120} y={140} start={-99} end={t1} color={PURPLE} size={40}>7 ones</Lbl>
      <Ones n={7} x={120} y={190} start={-99} end={t1} />
      <Sixty y={320} start={-99} end={t1} />
      <Row x={760} y={180} tex={T`\gcd(7, 60) = 1`} size={64} start={L(scene, 0, 0.3)} end={t1} />
      <Lbl x={400} y={510} start={L(scene, 0, 0.7)} end={t1} color={PURPLE} size={56}>Do the numbers share more than 1?</Lbl>
      {/* the small pair, right-aligned columns */}
      <Lbl x={120} y={140} start={t1 + 6} color={PURPLE} size={40}>5 ones and 3 ones</Lbl>
      <Dig s="11111" x={120} y={190} start={t1 + 6} />
      <Dig s="111" x={280} y={280} start={t1 + 6} />
      <Dig s="11100" x={120} y={280} start={L(scene, 2, 0.1)} light={[3, 4]} />
      <Box x={110} y={370} w={420} h={2} start={L(scene, 2, 0.4)} color={INK} sw={5} />
      <Dig s="11" x={360} y={390} start={L(scene, 2, 0.55)} color={GRN} />
      <Lbl x={45} y={300} start={L(scene, 2, 0.25)} color={INK} size={64}>−</Lbl>
      {/* d divides */}
      <Lbl x={640} y={140} start={t3} color={PURPLE} size={40}>d = a shared factor</Lbl>
      <Row x={640} y={200} tex={T`d \text{ divides } 11111 \text{ and } 111`} size={48} start={t3} />
      <Row x={640} y={285} tex={T`d \text{ divides } 111 \times 100 = 11100`} size={48} start={t3 + 40} />
      <Row x={640} y={370} tex={T`\text{so } d \text{ divides } 11111 - 11100 = 11`} size={48} start={t3 + 80} />
      {/* second subtraction */}
      <Dig s="111" x={280} y={500} start={t4} />
      <Dig s="110" x={280} y={590} start={t4 + 20} light={[2]} />
      <Lbl x={200} y={610} start={t4 + 20} color={INK} size={64}>−</Lbl>
      <Box x={270} y={680} w={260} h={2} start={t4 + 50} color={INK} sw={5} />
      <Dig s="1" x={440} y={700} start={t4 + 50} color={GRN} />
      <Row x={620} y={600} tex={T`110 = 11 \times 10`} size={50} start={t4 + 30} />
      <Row x={700} y={690} tex={T`d \text{ divides } 1, \text{ so } d = 1`} size={56} start={t5 + 12} box={GRN} />
    </>
  );
};

// ============================================================ sol1-lengths
const Lengths: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0), t4 = L(scene, 4, 0), t5 = L(scene, 5, 0), t6 = L(scene, 5, 0.3);
  const U = 17;
  return (
    <>
      <Row x={60} y={150} tex={T`11111 - 11100 = 11`} size={48} start={-99} end={t5} />
      <Row x={60} y={230} tex={T`111 - 110 = 1`} size={48} start={-99} end={t5} />
      {/* L0 bars */}
      <Bar n={5} x={760} y={150} unit={36} start={L(scene, 0, 0.1)} end={t1} label="5" />
      <Bar n={3} x={760} y={210} unit={36} start={L(scene, 0, 0.2)} end={t1} label="3" alt />
      <Row x={1240} y={165} tex={T`5 - 3 = 2`} size={52} start={L(scene, 0, 0.45)} end={t1} />
      <Bar n={3} x={760} y={330} unit={36} start={L(scene, 0, 0.6)} end={t1} label="3" />
      <Bar n={2} x={760} y={390} unit={36} start={L(scene, 0, 0.7)} end={t1} label="2" alt />
      <Row x={1240} y={345} tex={T`3 - 2 = 1`} size={52} start={L(scene, 0, 0.85)} end={t1} />
      {/* L1-L2: 60 and 7 */}
      <Lbl x={760} y={110} start={t1 + 6} end={t4} color={PURPLE} size={40}>length 60: cut off sevens</Lbl>
      <div style={{ position: 'absolute', left: 760, top: 170 }}>
        {[...Array(9)].map((_, i) => <Bar key={i} n={i < 8 ? 7 : 4} x={i * 7 * U} y={0} unit={U} start={t1 + 10 + (i < 8 ? i * 7 : 0)} end={t4} alt={i % 2 === 1} h={50} />)}
      </div>
      <Lbl x={760 + 8 * 7 * U + 20} y={230} start={t1 + 10 + 60} end={t4} color={PURPLE} size={40}>4 left</Lbl>
      <Row x={760} y={310} tex={T`60 - 8 \times 7 = 4`} size={56} start={L(scene, 1, 0.55)} end={t4} />
      <Row x={760} y={410} tex={T`7 - 4 = 3`} size={56} start={L(scene, 2, 0.15)} end={t4} />
      <Row x={1130} y={410} tex={T`4 - 3 = 1`} size={56} start={L(scene, 2, 0.5)} end={t4} />
      <Ones n={1} x={1450} y={410} size={64} start={L(scene, 2, 0.8)} end={t4} />
      {/* L3: winner */}
      <Lbl x={160} y={670} start={L(scene, 3, 0.1)} color={PURPLE} size={40}>9 ones</Lbl>
      <Ones n={9} x={160} y={720} start={L(scene, 3, 0.1)} fill={() => '#c9f2e0'} />
      <Lbl x={680} y={720} start={L(scene, 3, 0.55)} color={OK} size={52}>✓ winner</Lbl>
      <Lbl x={1100} y={670} start={L(scene, 3, 0.1)} color={C.muted} size={40}>7 ones</Lbl>
      <Ones n={7} x={1100} y={720} start={L(scene, 3, 0.1)} fill={() => '#e8eaf0'} />
      <Lbl x={1520} y={720} start={L(scene, 3, 0.3)} color={C.muted} size={46}>shares only 1</Lbl>
      {/* L4 chains */}
      <Row x={760} y={150} tex={T`60, 7 \to 4 \to 3 \to 1`} size={52} start={t4} end={t6} />
      <Row x={760} y={225} tex={T`\gcd(60, 7) = 1`} size={56} start={t4 + 15} end={t6} box={GREY} />
      <Row x={760} y={340} tex={T`60, 9:\; 60 - 6 \times 9 = 6`} size={52} start={t4 + 35} end={t6} />
      <Row x={760} y={410} tex={T`9 - 6 = 3,\; 6 - 3 = 3`} size={52} start={t4 + 50} end={t6} />
      <Row x={760} y={480} tex={T`\gcd(60, 9) = 3`} size={56} start={t4 + 70} end={t6} box={GRN} />
      <Lbl x={1250} y={495} start={t4 + 85} end={t6} color={GRN} size={46}>3 ones = 111</Lbl>
      {/* L5 rule card */}
      <Card x={120} y={250} w={1640} start={t6} color={GRN} size={52}>lengths share a factor &gt; 1 &nbsp;→&nbsp; numbers share a factor &gt; 1</Card>
      <Card x={120} y={400} w={1640} start={L(scene, 5, 0.6)} color={PURPLE} size={52}>lengths share only 1 &nbsp;→&nbsp; numbers share only 1</Card>
      <Ov>{null}</Ov>
    </>
  );
};

// ============================================================ sol1-count
const E: Tint = { ns: Array.from({ length: 30 }, (_, i) => 2 * i + 2), at: (n) => 0, color: PURPLE };
const odd3 = [3, 9, 15, 21, 27, 33, 39, 45, 51, 57];
const five = [5, 25, 35, 55];
const Count: SceneComponent = ({ scene }) => {
  const t3 = L(scene, 2, 0.1), t4 = L(scene, 3, 0.1), t5 = L(scene, 4, 0.1);
  const tints: Tint[] = [
    { ns: E.ns, at: (n) => t3 + 4 * ((n / 2 - 1) % 5 === 0 ? 0 : 0) + 7 * (((n - 1) % 10) >> 1), color: PURPLE },
    { ns: odd3, at: (n) => t4 + 9 * odd3.indexOf(n), color: ORANGE },
    { ns: five, at: (n) => t5 + 14 * five.indexOf(n), color: BLUE },
  ];
  return (
    <>
      <Grid total={60} cols={10} x={120} y={180} start={L(scene, 0, 0.1)} tints={tints} ring={{ 2: L(scene, 1, 0.5), 3: L(scene, 1, 0.65), 5: L(scene, 1, 0.8) }} />
      <Row x={1200} y={190} tex={T`60 = 2 \times 2 \times 3 \times 5`} size={52} start={L(scene, 1, 0.2)} />
      <Row x={1200} y={330} tex={T`\text{multiples of } 2:\; 30`} size={54} start={t3 + 40} color={PURPLE} />
      <Row x={1200} y={430} tex={T`\text{of } 3 \text{ left:}\; 10`} size={54} start={t4 + 60} color="#b87400" />
      <Row x={1200} y={530} tex={T`\text{of } 5 \text{ left:}\; 4`} size={54} start={t5 + 60} color={BLUE} />
      <Row x={1200} y={650} tex={T`30 + 10 + 4 = 44`} size={64} start={L(scene, 5, 0.1)} box={GRN} />
      <Chip x={1200} y={785} start={L(scene, 5, 0.6)} color={OK} solid size={50}>C &nbsp;44</Chip>
      <Chime start={L(scene, 5, 1.0) - 6} />
    </>
  );
};

// ============================================================ sol2
const LONE1 = [1, 7, 11, 13, 17, 19, 23, 29];
const LONE2 = [31, 37, 41, 43, 47, 49, 53, 59];
const Sol2: SceneComponent = ({ scene }) => {
  const t2 = L(scene, 1, 0.05), t4 = L(scene, 3, 0.05), t5 = L(scene, 4, 0.0), t6 = L(scene, 5, 0.0);

  const tints: Tint[] = [
    { ns: LONE1, at: (n) => t2 + 10 + 20 * LONE1.indexOf(n), color: GRN },
    { ns: LONE2, at: (n) => t4 + 10 + 8 * LONE2.indexOf(n), color: GRN },
  ];
  return (
    <>
      <Lbl x={120} y={145} start={L(scene, 0, 0.2)} color={INK} size={52}>lengths that share no prime with 60</Lbl>
      <Grid total={60} cols={15} x={120} y={225} cell={110} fs={48} start={-99} tints={tints} />
      <Lbl x={120} y={690} start={L(scene, 2, 0.1)} end={t4} color={GRN} size={48}>8 loners</Lbl>
      <Row x={420} y={680} tex={T`30 = 2 \times 3 \times 5`} size={52} start={L(scene, 2, 0.5)} end={t4} />
      <Lbl x={980} y={695} start={t4} end={t5} color={C.muted} size={44}>+30 each</Lbl>
      <Lbl x={120} y={690} start={L(scene, 3, 0.8)} end={t5} color={GRN} size={48}>8 more</Lbl>
      <Row x={420} y={680} tex={T`8 + 8 = 16`} size={60} start={t5 + 10} end={t6} />
      <Row x={900} y={680} tex={T`60 - 16 = 44`} size={60} start={t5 + 50} end={t6} box={GRN} />
      <Lbl x={1420} y={690} start={t5 + 90} end={t6} color={OK} size={48}>✓ same answer</Lbl>
      <Card x={120} y={680} w={1480} start={t6 + 6} color={VIO} size={50}>long list → use the repeating pattern of 30</Card>
    </>
  );
};

// ============================================================ traps
const RefChip = () => <Chip x={1450} y={110} start={-99} color={OK} size={44}>answer: 44</Chip>;
const Chips: React.FC<{ ns: number[]; x: number; y: number; start: number; end?: number; color: string; dx?: number; step?: number }> = ({ ns, x, y, start, end, color, dx = 92, step = 6 }) => (
  <>{ns.map((n, i) => <Chip key={n} x={x + i * dx} y={y} start={start + step * i} end={end} color={color} size={44}>{n}</Chip>)}</>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [0, 1, 2, 3, 4].map((i) => L(scene, i, 0));
  const blink = 0.5 + 0.5 * Math.sin(f / 4);
  return (
    <>
      <RefChip />
      <Card x={120} y={140} w={420} start={t[0]} end={t[1]} color={RED} size={56}>A &nbsp;16</Card>
      <Row x={120} y={280} tex={T`8 + 8 = 16`} size={64} start={t[0] + 20} end={t[1]} />
      <Chips ns={LONE1} x={120} y={410} start={t[0] + 30} end={t[1]} color={C.muted} dx={135} />
      <Chips ns={LONE2} x={120} y={490} start={t[0] + 60} end={t[1]} color={C.muted} dx={135} />
      <Lbl x={120} y={585} start={t[0] + 90} end={t[1]} color={RED} size={52}>the loners: we want the others!</Lbl>
      <Card x={120} y={140} w={420} start={t[1]} end={t[2]} color={RED} size={56}>B &nbsp;40</Card>
      <Row x={120} y={280} tex={T`30 + 10 = 40`} size={64} start={t[1] + 20} end={t[2]} />
      <Lbl x={120} y={410} start={t[1] + 40} end={t[2]} color={C.muted} size={46}>left out:</Lbl>
      {five.map((n, i) => (
        <div key={n} style={{ opacity: win(f, t[1] + 50 + 8 * i, t[2]) * (0.45 + 0.55 * blink) }}>
          <Chip x={400 + i * 135} y={402} start={t[1] + 50 + 8 * i} end={t[2]} color={BLUE} size={46} solid>{n}</Chip>
        </div>
      ))}
      <Card x={120} y={140} w={420} start={t[2]} end={t[4]} color={RED} size={56}>D &nbsp;48</Card>
      <Row x={120} y={280} tex={T`44 + 4 = 48`} size={64} start={t[2] + 20} end={t[4]} />
      {[10, 20, 40, 50].map((n, i) => (
        <div key={n}>
          <Chip x={120 + i * 130} y={420} start={t[2] + 40 + 8 * i} end={t[4]} color={C.muted} size={46}>{n}</Chip>
          <Chip x={120 + i * 130} y={420} start={t[3] + 4 * i} end={t[4]} color={PURPLE} size={46} solid>{n}</Chip>
        </div>
      ))}
      <Lbl x={120} y={530} start={t[3] + 10} end={t[4]} color={PURPLE} size={46}>even: already counted in the 30</Lbl>
      {[10, 20, 40, 50].map((n, i) => (
        <Ov key={n}><circle cx={120 + i * 130 + 112} cy={426} r={13} fill={BLUE} opacity={win(f, t[3] + 40 + 8 * i, t[4])} /><Cross p={[120 + i * 130 + 112, 426]} start={t[3] + 40 + 8 * i} end={t[4]} size={11} /></Ov>
      ))}
      <Lbl x={120} y={600} start={t[3] + 50} end={t[4]} color={BLUE} size={46}>multiples of 5, counted twice</Lbl>
      <Card x={120} y={140} w={420} start={t[4]} color={RED} size={56}>E &nbsp;59</Card>
      <Row x={120} y={280} tex={T`60 - 1 = 59`} size={64} start={t[4] + 20} />
      <Lbl x={120} y={420} start={L(scene, 4, 0.5)} color={PURPLE} size={40}>7 ones</Lbl>
      <Ones n={7} x={120} y={470} start={L(scene, 4, 0.5)} fill={() => '#e8eaf0'} />
      <Lbl x={620} y={475} start={L(scene, 4, 0.65)} color={RED} size={46}>shares only 1 with 60 ones</Lbl>
    </>
  );
};

// ============================================================ variant
const VQ: React.FC = () => (
  <>For how many <i>k</i> with <Tex tex="1 \le k \le 45" size={52} /> do <Tex tex="R_k" size={52} /> and <Tex tex="R_{45}" size={52} /> have a common factor greater than 1?</>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={120} y={480} w={1680} start={L(scene, 1, 0.05)} color={VIO} size={52}><VQ /></Card>
    <Lbl x={120} y={140} start={L(scene, 0, 0.3)} color={PURPLE} size={48}>45 ones</Lbl>
    <Ones n={15} x={120} y={200} start={L(scene, 0, 0.3)} per={2} />
    <Ones n={15} x={120} y={280} start={L(scene, 0, 0.3) + 30} per={2} />
    <Ones n={15} x={120} y={360} start={L(scene, 0, 0.3) + 60} per={2} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={120} y={140} w={1680} start={-99} color={VIO} size={52}><VQ /></Card>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.65)', transformOrigin: '960px 660px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={662} tick={TICK} />
    </div>
  </>
);

// ============================================================ variant-sol
const VSol: SceneComponent = ({ scene }) => {
  const t2 = L(scene, 1, 0.1), t3 = L(scene, 2, 0.1);
  const m3 = Array.from({ length: 15 }, (_, i) => 3 * i + 3);
  const m5 = [5, 10, 20, 25, 35, 40];
  const tints: Tint[] = [
    { ns: m3, at: (n) => t2 + 5 * (n / 3 - 1), color: ORANGE },
    { ns: m5, at: (n) => t3 + 14 * m5.indexOf(n), color: BLUE },
  ];
  return (
    <>
      <Grid total={45} cols={10} x={120} y={180} start={-99} tints={tints} />
      <Row x={1240} y={190} tex={T`45 = 3 \times 3 \times 5`} size={56} start={L(scene, 0, 0.1)} />
      <Row x={1240} y={300} tex={T`\cancel{2}`} size={64} start={L(scene, 0, 0.5)} />
      <Lbl x={1340} y={305} start={L(scene, 0, 0.7)} color={C.muted} size={44}>evens stay white</Lbl>
      <Row x={1240} y={420} tex={T`\text{multiples of } 3:\; 15`} size={54} start={t2 + 60} color="#b87400" />
      <Row x={1240} y={520} tex={T`\text{of } 5 \text{ left:}\; 6`} size={54} start={t3 + 90} color={BLUE} />
      <Row x={1240} y={640} tex={T`15 + 6 = 21`} size={64} start={L(scene, 3, 0.1)} box={GRN} />
      <Chime start={L(scene, 3, 1.0) - 6} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.0), m = L(scene, 0, 0.55);
  const morph = ease(f, m, 24);
  return (
    <>
      <div style={{ opacity: 1 - morph }}>
        <Lbl x={120} y={140} start={-99} color={PURPLE} size={40}>9 ones</Lbl>
        <Ones n={9} x={120} y={190} start={-99} />
        <SixtyTag y={290} start={-99} />
        <Sixty y={340} start={-99} />
      </div>
      <Bar n={9} x={240} y={200} unit={24} start={m} label="9" />
      <Bar n={60} x={240} y={290} unit={24} start={m + 6} alt label="60" />
      <Card x={120} y={500} w={1680} start={t1 + 6} color={VIO} size={50}>numbers share a factor &gt; 1 &nbsp;↔&nbsp; lengths share a factor &gt; 1</Card>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-cut': Cut,
  'sol1-nine': Nine,
  'sol1-small': Small,
  'sol1-lengths': Lengths,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: a long strip of ones running off the edges, tagged "60 ones", over a 9-strip and a 7-strip with "?". */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>9 or</span>, <span key="b" style={{ color: PURPLE, whiteSpace: 'nowrap' }}>7?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 600 }}>
      <div style={{ position: 'absolute', left: -60, top: 60, width: 760, overflow: 'visible' }}>
        <Ones n={16} x={-20} y={0} size={72} start={-99} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, fontSize: 52, fontWeight: 900, color: PURPLE }}>60 ones</div>
      <div style={{ position: 'absolute', left: 20, top: 250, fontSize: 40, fontWeight: 900, color: PURPLE }}>9 ones</div>
      <Ones n={9} x={20} y={300} size={64} start={-99} />
      <div style={{ position: 'absolute', left: 620, top: 292, fontSize: 80, fontWeight: 900, color: C.muted }}>?</div>
      <div style={{ position: 'absolute', left: 20, top: 400, fontSize: 40, fontWeight: 900, color: PURPLE }}>7 ones</div>
      <Ones n={7} x={20} y={450} size={64} start={-99} />
      <div style={{ position: 'absolute', left: 500, top: 440, fontSize: 80, fontWeight: 900, color: C.muted }}>?</div>
    </div>
  </ThumbFrame>
);
void [CH, GRN, RED];
