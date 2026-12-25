import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at as Z, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Arrow, Chip, Label, Pieces } from '../2026-11-15-abcabc-div-88/parts';
import { AMB, AnsPill, BLU, Card, CHOICES, ChoiceRow, Dots, GRN, QuestionCard, RED, Seat, SUC, TICK, VIO } from './parts';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => (
  <>
    <Seat x={250} y={380} w={190} h={130} fs={70} n={1} v="5" t={Z(scene, 0, 0.1)} />
    <Seat x={500} y={380} w={190} h={130} fs={70} n={2} v="14" t={Z(scene, 0, 0.22)} />
    <Seat x={750} y={380} w={190} h={130} fs={70} n={3} v="23" t={Z(scene, 0, 0.36)} />
    <Dots x={1020} y={390} start={Z(scene, 0, 0.5)} size={90} />
    <Seat x={1300} y={380} w={230} h={130} fs={80} n={30} q qt={Z(scene, 0, 0.7)} ring={VIO} ringT={Z(scene, 0, 0.72)} />
  </>
);

// ============================================================ question
const SX = (i: number) => 100 + i * 165;
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals = ['5', '14', '23', '32', '41', '50', '104', '113'];
  const ts = [-30, -30, -30, 0.5, 0.58, 0.66, 0.78, 0.9];
  const pulse = (i: number) => ({ c: 'pulse' as const, a: Z(scene, 4, 0.12 + 0.17 * i), b: Z(scene, 4, 0.12 + 0.17 * i) + 20 });
  return (
    <>
      {vals.map((v, i) => (
        <Seat key={i} x={SX(i)} y={125} w={145} h={105} fs={50} n={i + 1} v={v} t={ts[i] < 0 ? ts[i] : Z(scene, 1, ts[i])} />
      ))}
      <Dots x={1440} y={130} />
      <Seat x={1560} y={125} w={145} h={105} fs={50} n={30} q qt={Z(scene, 3, 0.55)} ring={VIO} ringT={Z(scene, 3, 0.55)} ringEnd={Z(scene, 3, 1) + 20} />
      <Arrow x1={110} y1={325} x2={1100} y2={325} color={AMB} t={Z(scene, 2, 0.5)} end={Z(scene, 3, 0.9)} />
      <Label x={1130} y={297} size={46} color={AMB} start={Z(scene, 2, 0.55)} end={Z(scene, 3, 0.9)}>increasing</Label>
      <div style={{ opacity: ease(f, Z(scene, 0, 0), 14) }}>
        <QuestionCard x={150} y={385} w={1620} size={50} hlOrder={Z(scene, 2, 0.1)} hlSum={Z(scene, 2, 0.5)} hl30={Z(scene, 3, 0.25)} />
      </div>
      <ChoiceRow x={150} y={735} gap={24} show={(i) => Z(scene, 0, 0.1 + 0.1 * i)} marks={Object.fromEntries([0, 1, 2, 3, 4].map((i) => [i, pulse(i)]))} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const vals = ['5', '14', '23', '32', '41', '50'];
  return (
    <>
      {vals.map((v, i) => (
        <Seat key={i} x={150 + i * 215} y={130} w={170} h={105} fs={54} n={i + 1} v={v} t={-30}
          ring={i === 1 || i === 5 ? VIO : undefined} ringT={Z(scene, 1, i === 1 ? 0.12 : 0.38)} />
      ))}
      <Dots x={1440} y={135} />
      <Seat x={1560} y={130} w={170} h={105} fs={54} n={30} q qt={Z(scene, 1, 0.65)} ring={AMB} ringT={Z(scene, 1, 0.68)} />
      <Label x={1645} w={400} align="center" y={310} size={44} color={VIO} start={Z(scene, 1, 0.72)}>we want this one</Label>
      <Card x={230} y={480} w={230} h={130} fs={82} v="104" start={Z(scene, 0, 0.1)} />
      <Pieces x={520} y={490} size={84} pieces={[{ tex: '1 + 0 + 4 = 5', t: Z(scene, 0, 0.35) }]} />
      <Chip x={1180} y={500} start={Z(scene, 0, 0.82)} color={SUC} size={56}>on the list</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={150} y={135} w={1110} size={42} />
    <ChoiceRow x={150} y={535} size={40} gap={14} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-short
const ROWY = (i: number) => 240 + i * 150;
const LEN = ['1 digit', '2 digits', '3 digits', '4 digits'];
export const Sol1Short: SceneComponent = ({ scene }) => (
  <>
    <Label x={130} y={135} size={46} color={C.muted} start={Z(scene, 0, 0.3)}>length</Label>
    <Label x={520} y={135} size={46} color={C.muted} start={Z(scene, 0, 0.45)}>the numbers</Label>
    <Label x={1560} y={135} size={46} color={C.muted} start={Z(scene, 0, 0.6)}>how many</Label>
    {LEN.map((l, i) => (
      <Chip key={l} x={130} y={ROWY(i)} start={Z(scene, 0, 0.4 + 0.1 * i)} color={[GRN, VIO, AMB, BLU][i]} size={52}>{l}</Chip>
    ))}
    <Card x={520} y={ROWY(0) - 4} v="5" start={Z(scene, 1, 0.3)} />
    <Chip x={1620} y={ROWY(0)} start={Z(scene, 1, 0.8)} color={SUC} solid size={56}>1</Chip>
    {['14', '23', '32', '41', '50'].map((v, i) => (
      <Card key={v} x={520 + i * 190} y={ROWY(1) - 4} v={v} start={Z(scene, 2, 0.28 + 0.1 * i)} />
    ))}
    <Chip x={1620} y={ROWY(1)} start={Z(scene, 2, 0.85)} color={SUC} solid size={56}>5</Chip>
  </>
);

// ============================================================ sol1-three
const HY = (i: number) => 190 + i * 88;
export const Sol1Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cnt = (i: number, n: number, t: number) => <Chip x={1620} y={HY(i)} start={t} color={SUC} solid size={52}>{n}</Chip>;
  return (
    <>
      <Label x={130} y={128} size={38} color={C.muted} start={Z(scene, 0, 0.3)}>hundreds digit</Label>
      {[1, 2, 3, 4, 5].map((a, i) => (
        <Chip key={a} x={130} y={HY(i)} start={Z(scene, 0, 0.35 + 0.1 * i)} color={AMB} size={50}>{a} _ _</Chip>
      ))}
      <Label x={310} y={HY(0) + 10} size={46} color={VIO} start={Z(scene, 1, 0.1)}>4 to share</Label>
      {['104', '113', '122', '131', '140'].map((v, i) => (
        <Card key={v} x={560 + i * 190} y={HY(0) + 2} h={78} fs={46} v={v} start={Z(scene, 1, 0.3 + 0.1 * i)} />
      ))}
      {cnt(0, 5, Z(scene, 1, 0.92))}
      <Label x={310} y={HY(1) + 10} size={46} color={VIO} start={Z(scene, 2, 0.1)}>3 to share</Label>
      {['203', '212', '221', '230'].map((v, i) => (
        <Card key={v} x={560 + i * 190} y={HY(1) + 2} h={78} fs={46} v={v} start={Z(scene, 2, 0.14 + 0.07 * i)} />
      ))}
      {cnt(1, 4, Z(scene, 2, 0.4))}
      <Label x={310} y={HY(2) + 10} size={46} color={VIO} start={Z(scene, 2, 0.5)}>2 to share</Label>
      {['302', '311', '320'].map((v, i) => (
        <Card key={v} x={560 + i * 190} y={HY(2) + 2} h={78} fs={46} v={v} start={Z(scene, 2, 0.5 + 0.04 * i)} />
      ))}
      {cnt(2, 3, Z(scene, 2, 0.62))}
      <Label x={310} y={HY(3) + 10} size={46} color={VIO} start={Z(scene, 2, 0.68)}>1 to share</Label>
      {['401', '410'].map((v, i) => (
        <Card key={v} x={560 + i * 190} y={HY(3) + 2} h={78} fs={46} v={v} start={Z(scene, 2, 0.68 + 0.04 * i)} />
      ))}
      <Label x={310} y={HY(4) + 10} size={46} color={VIO} start={Z(scene, 2, 0.82)}>0 to share</Label>
      {cnt(3, 2, Z(scene, 2, 0.78))}
      <Card x={560} y={HY(4) + 2} h={78} fs={46} v="500" start={Z(scene, 2, 0.84)} />
      {cnt(4, 1, Z(scene, 2, 0.94))}
      <Pieces x={100} y={670} size={56} pieces={[{ tex: '5 + 4 + 3 + 2 + 1 = 15', t: Z(scene, 3, 0.35), box: SUC }]} />
      <Pieces x={860} y={670} size={56} pieces={[{ tex: '1 + 5 + 15 = 21', t: Z(scene, 4, 0.25), box: SUC }]} />
      <Label x={1580} w={440} align="center" y={635} size={42} color={BLU} start={Z(scene, 4, 0.6)}>four digits start here</Label>
      <Seat x={1510} y={695} w={150} h={80} n={22} q qt={Z(scene, 4, 0.65)} ring={BLU} ringT={Z(scene, 4, 0.65)} o={ease(f, Z(scene, 4, 0.6), 10)} />
    </>
  );
};

// ============================================================ sol1-list
const LX = (i: number) => 100 + i * 190; // seats 22..30 -> i = 0..8
export const Sol1List: SceneComponent = ({ scene }) => {
  const four = ['1004', '1013', '1022', '1031', '1040', '1103', '1112', '1121'];
  const tIn = (i: number) => (i < 5 ? Z(scene, 1, 0.3 + 0.1 * i) : Z(scene, 3, 0.15 + 0.2 * (i - 5)));
  const tDrop = (i: number) => (i < 5 ? Z(scene, 2, 0.1 + 0.12 * i) : Z(scene, 3, 0.2 + 0.2 * (i - 5)));
  return (
    <>
      <Pieces x={150} y={135} size={68} pieces={[{ tex: '30 - 21 = 9', t: Z(scene, 0, 0.35), box: SUC }]} />
      {four.map((v, i) => (
        <Seat key={v} x={LX(i)} y={430} w={165} h={105} fs={50} n={22 + i} v={v} t={tIn(i)} drop={i < 5 ? 150 : 0} dropT={tDrop(i)} />
      ))}
      <Seat x={LX(8)} y={430} w={165} h={105} fs={50} n={30} q qt={Z(scene, 4, 0.3)} ring={AMB} ringT={Z(scene, 4, 0.3)} v="1130" t={Z(scene, 5, 0.3)} />
      <Chip x={900} y={630} start={Z(scene, 2, 0.8)} color={BLU} size={56}><span>11 _ _</span><span style={{ color: C.muted, fontSize: 44, marginLeft: 16 }}>opens</span></Chip>
      <Chip x={1180} y={730} start={Z(scene, 5, 0.1)} color={SUC} size={56}>C</Chip>
      <AnsPill x={1500} w={420} y={700} value="1130" start={Z(scene, 5, 0.85)} />
    </>
  );
};
export { CHOICES, RED };
