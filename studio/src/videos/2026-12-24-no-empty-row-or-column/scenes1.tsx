import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import {
  AMB, Box, Card, Badge, Chime, ChoicePills, Chip, endOf, Grid, GRN, INK, L, Lbl, Mk, NEVER, OK, QCard, RED, Row, Sheet, Strike, Strip, SVG, T, TICK, VIO, win, GREY, Hl,
} from './parts';
import { C } from '../../lib/theme';

export const GX = 280, GY = 210, CELL = 160;
export const NAMES = ['Mia', 'Leo', 'Zoe'];
export const CLUBS = ['Art', 'Chess', 'Robots'];
export const NUM = ['1', '2', '3'];
export const SIGNUP = ['110', '001', '100'];
const GW = 3 * CELL;
const dots = (c: string) => Array.from({ length: 3 }, () => c);
const gx = (c: number) => GX + c * CELL;
const gy = (r: number) => GY + r * CELL;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const rt = [L(scene, 0, 0.45), L(scene, 0, 0.65), L(scene, 0, 0.85)];
  const ct = [L(scene, 1, 0.08), L(scene, 1, 0.2), L(scene, 1, 0.32)];
  return (
    <>
      <SVG>
        <Sheet x={GX} y={GY} cell={CELL} rows={SIGNUP} names={NAMES} cols={CLUBS} lab={40} />
        {rt.map((t, r) => <Mk key={r} ok x={GX + GW + 60} y={gy(r) + CELL / 2} start={t} />)}
        {ct.map((t, c) => <Mk key={c} ok x={gx(c) + CELL / 2} y={GY + GW + 60} start={t} />)}
      </SVG>
      <Lbl x={900} y={250} start={2} size={64}>Club sign-up sheet</Lbl>
      <Lbl x={930} y={380} start={L(scene, 1, 0.45)} size={96} color={VIO} weight={900}>How many ways?</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const t0 = L(scene, 0, 0.3);
  const rowT = [L(scene, 2, 0.05), L(scene, 2, 0.18), L(scene, 2, 0.31)];
  const colT = [L(scene, 2, 0.55), L(scene, 2, 0.68), L(scene, 2, 0.81)];
  const ch = [L(scene, 3, 0.1), L(scene, 3, 0.35), L(scene, 3, 0.65), L(scene, 4, 0.1), L(scene, 4, 0.4)];
  return (
    <>
      <SVG>
        <Sheet x={GX} y={GY} cell={CELL} rows={SIGNUP} names={NAMES} cols={CLUBS} fade={t0} lab={40} />
        <Grid x={GX} y={GY} cell={CELL} rows={SIGNUP} cellT={() => t0} names={NAMES} cols={CLUBS} lab={40} />
        <Box x={GX - 8} y={GY - 8} w={GW + 16} h={GW + 16} color={INK} start={L(scene, 1, 0.3)} end={rowT[0]} />
        {rowT.map((t, r) => <Box key={'r' + r} x={GX - 6} y={gy(r) - 2} w={GW + 12} h={CELL + 4} start={t} end={colT[0]} />)}
        {colT.map((t, c) => <Box key={'c' + c} x={gx(c) - 2} y={GY - 6} w={CELL + 4} h={GW + 12} start={t} color={AMB} />)}
      </SVG>
      <QCard scene={scene} />
      <ChoicePills x={878} y={420} start={(i) => ch[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.3), t2 = L(scene, 1, 0.7), t3 = L(scene, 2, 0.1);
  const dim = 1 - 0.6 * ease(f, t3, 10);
  return (
    <>
      <SVG>
        <Grid x={GX} y={GY} cell={CELL} rows={SIGNUP} names={NAMES} cols={CLUBS} lab={40} />
        <g opacity={dim}>
          <Grid x={920} y={250} cell={100} rows={['000']} cellT={() => t1} />
          <Mk x={1270} y={300} start={t1 + 10} size={34} />
          <Grid x={1450} y={170} cell={100} rows={['0', '0', '0']} cellT={() => t2} />
          <Mk x={1650} y={320} start={t2 + 10} size={34} />
        </g>
        {[['100', 0], ['110', 1], ['111', 2]].map(([p, i]) => (
          <Strip key={p as string} x={920} y={560 + (i as number) * 96} p={p as string} start={t3 + (i as number) * 14} mark="ok" markT={t3 + (i as number) * 14 + 12} />
        ))}
      </SVG>
      <Lbl x={920} y={365} start={t1} size={46} color={RED}>a row of 0s</Lbl>
      <Lbl x={1420} y={480} start={t2} size={46} color={RED}>a column of 0s</Lbl>
      <Lbl x={1250} y={640} start={t3 + 10} size={50} color={OK}>extra 1s are fine</Lbl>
    </>
  );
};

// ============================================================ try1 / try2
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} hl={false} x={80} y={130} w={1100} size={42} />
    <ChoicePills x={80} y={375} start={() => -99} w={200} size={44} />
    <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
  </>
);

export const VARQ = 'Four kids (rows) sign up for the three clubs. Every kid joins at least one club, and no club stays empty. How many ways can they sign up?';
void [Card, Badge, Chime, Chip, endOf, GRN, NEVER, Row, Strike, T, win, GREY, Hl, Tex, C, dots];
