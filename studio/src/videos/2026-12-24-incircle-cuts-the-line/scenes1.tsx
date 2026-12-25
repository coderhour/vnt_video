import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import {
  Base, Card, ChoicePills, Chip, Corners, Dt, FULL, FigSvg, G, GREEN, L, Ln, ORANGE, Pieces, Poly, Pulse, PURPLE, QuestionCard, RED, Rt, SLATE, SMALL, TICK, TexRow, Tx, XY, mid, pulse,
} from './parts';

const BLUE = '#3c83f6';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const top = pulse(f, L(scene, 1, 0.22), 36);
  const bot = pulse(f, L(scene, 1, 0.42), 36);
  return (
    <>
      <FigSvg>
        <Base m={FULL} rt={0} />
        <Pieces m={FULL} wa={10 + 8 * top} wd={10 + 8 * bot} />
        <Dt m={FULL} p={G.X} color={C.ink} start={0} r={13} />
        <Pulse m={FULL} p={G.X} color={C.ink} start={L(scene, 0, 0.55)} />
        <Tx m={FULL} p={mid(G.A, G.X)} dx={52} start={L(scene, 1, 0.62)} color={PURPLE}>?</Tx>
        <Tx m={FULL} p={mid(G.X, G.D)} dx={52} start={L(scene, 1, 0.78)} color={GREEN}>?</Tx>
      </FigSvg>
      <Chip x={1080} y={250} start={L(scene, 1, 0.22)} color={PURPLE} solid size={80}>top piece?</Chip>
      <Chip x={1080} y={420} start={L(scene, 1, 0.42)} color={GREEN} solid size={80}>bottom piece?</Chip>
    </>
  );
};

const Labels6_8: React.FC<{ m: typeof FULL; s6: number; s8: number; end?: number }> = ({ m, s6, s8, end }) => (
  <>
    <Tx m={m} p={[0, 4]} dx={-50} start={s6} end={end} size={60}>6</Tx>
    <Tx m={m} p={[5, 0]} dy={52} start={s8} end={end} size={60}>8</Tx>
  </>
);

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = pulse(f, L(scene, 2, 0.55), 50);
  const ci = pulse(f, L(scene, 1, 0.62), 36);
  return (
    <>
      <QuestionCard x={1000} y={100} w={880} size={40} />
      <FigSvg>
        <Base m={FULL} rt={L(scene, 0, 0.55)} />
        <Corners m={FULL} start={L(scene, 0, 0.3)} />
        <Labels6_8 m={FULL} s6={L(scene, 1, 0.2)} s8={L(scene, 1, 0.4)} />
        <Dt m={FULL} p={G.D} color={C.ink} start={L(scene, 1, 0.65)} />
        <Pulse m={FULL} p={G.D} color={BLUE} start={L(scene, 1, 0.65)} />
        <Tx m={FULL} p={G.D} dy={52} start={L(scene, 1, 0.7)}>D</Tx>
        <Ln m={FULL} a={G.A} b={G.D} color={C.ink} w={7} start={L(scene, 2, 0.1)} dur={16} />
        <Dt m={FULL} p={G.X} color={C.ink} start={L(scene, 2, 0.45)} />
        <Tx m={FULL} p={G.X} dx={-36} dy={-8} start={L(scene, 2, 0.45)}>X</Tx>
        <Ln m={FULL} a={G.X} b={G.D} color={GREEN} w={7 + 8 * glow} start={L(scene, 2, 0.6)} dur={14} />
        <Tx m={FULL} p={mid(G.X, G.D)} dx={54} start={L(scene, 2, 0.8)} color={GREEN}>?</Tx>
      </FigSvg>
      <ChoicePills x={1000} y={400} w={880} start={(i) => [L(scene, 3, 0.35), L(scene, 3, 0.62), L(scene, 3, 0.85), L(scene, 4, 0.25), L(scene, 4, 0.65)][i]} />
      <Chip x={1540} y={600} start={L(scene, 2, 0.85)} color={GREEN} solid size={64}>XD = ?</Chip>
      {void ci}
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const touch: XY[] = [G.P, G.D, G.Q];
  const fadeA = 1 - 0.6 * ease(f, L(scene, 1, 0.1), 12);
  return (
    <>
      <FigSvg>
        <Base m={FULL} rt={0} />
        <Corners m={FULL} />
        <Tx m={FULL} p={G.D} dy={52} start={0}>D</Tx>
        <Ln m={FULL} a={G.A} b={G.X} color={C.ink} w={7} start={0} op={fadeA} />
        <Ln m={FULL} a={G.X} b={G.D} color={C.ink} w={7} start={0} op={f > L(scene, 1, 0.1) ? 0 : 1} />
        <Ln m={FULL} a={G.X} b={G.D} color={GREEN} w={14} start={L(scene, 1, 0.1)} dur={14} />
        <Dt m={FULL} p={G.X} color={C.ink} start={0} />
        <Tx m={FULL} p={G.X} dx={-36} dy={-8} start={0}>X</Tx>
        {touch.map((p, i) => <Dt key={i} m={FULL} p={p} color={BLUE} start={L(scene, 0, 0.5) + i * 6} r={12} />)}
        {touch.map((p, i) => <Pulse key={`p${i}`} m={FULL} p={p} color={BLUE} start={L(scene, 0, 0.5) + i * 6} />)}
      </FigSvg>
      <Chip x={1000} y={230} start={L(scene, 0, 0.35)} color={BLUE} size={56}>circle touches all 3 sides</Chip>
      <Chip x={1000} y={440} start={L(scene, 1, 0.25)} color={GREEN} solid size={72}>XD = ?</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={760} y={100} w={1110} size={38} />
    <ChoicePills x={760} y={315} w={1110} start={() => 0} always size={44} />
    <FigSvg>
      <Base m={SMALL} rt={0} />
      <Corners m={SMALL} />
      <Labels6_8 m={SMALL} s6={0} s8={0} />
      <Ln m={SMALL} a={G.A} b={G.D} color={C.ink} w={6} start={0} />
      <Dt m={SMALL} p={G.X} color={C.ink} start={0} />
      <Dt m={SMALL} p={G.D} color={C.ink} start={0} />
      <Tx m={SMALL} p={G.D} dy={50} start={0}>D</Tx>
      <Tx m={SMALL} p={G.X} dx={-34} dy={-8} start={0}>X</Tx>
    </FigSvg>
    <Countdown scene={scene} seconds={5} x={1310} y={740} tick={TICK} />
  </>
);

// ============================================================ setup-radius
export const SetupRadius: SceneComponent = ({ scene }) => {
  const m = FULL;
  const { A, B, C: Cn, O, D, P, Q } = G;
  const end6 = L(scene, 2, 0.15);
  return (
    <>
      <FigSvg>
        <Base m={m} rt={0} />
        <Corners m={m} />
        <Tx m={m} p={D} dy={52} start={0}>D</Tx>
        <Labels6_8 m={m} s6={0} s8={0} end={end6} />
        {/* line 1: radius to D */}
        <Dt m={m} p={O} color={C.ink} start={L(scene, 0, 0.5)} r={9} />
        <Ln m={m} a={O} b={D} color={C.ink} w={8} start={L(scene, 0, 0.55)} />
        <Tx m={m} p={mid(O, D)} dx={34} start={L(scene, 0, 0.75)} size={52}>r</Tx>
        {/* line 2: radius to AC, square at C */}
        <Ln m={m} a={O} b={P} color={C.ink} w={8} start={L(scene, 1, 0.1)} />
        <Rt m={m} p={P} d1={[0, 1]} d2={[1, 0]} start={L(scene, 1, 0.3)} />
        <Rt m={m} p={D} d1={[1, 0]} d2={[0, 1]} start={L(scene, 1, 0.35)} />
        <Poly m={m} pts={[Cn, D, O, P]} fill={C.violet} op={0.22} start={L(scene, 1, 0.5)} />
        <Tx m={m} p={[1, 0]} dy={100} start={L(scene, 1, 0.7)} size={48}>CD = r</Tx>
        {/* line 3: brackets */}
        <Ln m={m} a={A} b={P} color={ORANGE} w={12} start={L(scene, 2, 0.15)} />
        <Ln m={m} a={D} b={B} color={BLUE} w={12} start={L(scene, 2, 0.45)} />
        <Tx m={m} p={[0, 4]} dx={-50} start={L(scene, 2, 0.25)} color={ORANGE} size={52} anchor="end">6 − r</Tx>
        <Tx m={m} p={[5, 0]} dy={52} start={L(scene, 2, 0.55)} color={BLUE} size={52}>8 − r</Tx>
        {/* line 4: copies onto AB */}
        <Ln m={m} a={A} b={Q} color={ORANGE} w={12} start={L(scene, 3, 0.15)} dur={24} />
        <Ln m={m} a={B} b={Q} color={BLUE} w={12} start={L(scene, 3, 0.4)} dur={24} />
        <Dt m={m} p={Q} color={C.ink} start={L(scene, 3, 0.2)} r={9} />
        <Tx m={m} p={mid(A, Q)} dx={64} dy={-40} start={L(scene, 3, 0.35)} color={ORANGE} size={52}>6 − r</Tx>
        <Tx m={m} p={mid(B, Q)} dx={80} dy={-16} start={L(scene, 3, 0.6)} color={BLUE} size={52}>8 − r</Tx>
      </FigSvg>
      <TexRow x={1000} y={120} tex="AB = \sqrt{6^2 + 8^2} = 10" start={L(scene, 3, 0.6)} />
      <TexRow x={1000} y={230} tex="(6 - r) + (8 - r) = 10" start={L(scene, 3, 0.85)} />
      <TexRow x={1000} y={340} tex="14 - 2r = 10" start={L(scene, 4, 0.45)} />
      <TexRow x={1000} y={450} tex="r = 2" color="#16a34a" size={72} start={L(scene, 4, 0.8)} />
    </>
  );
};

// ============================================================ setup-ad
export const SetupAd: SceneComponent = ({ scene }) => {
  const m = FULL;
  const { A, Cn: _c, D } = { A: G.A, Cn: G.C, D: G.D };
  void _c;
  return (
    <>
      <FigSvg>
        <Base m={m} rt={0} />
        <Corners m={m} />
        <Tx m={m} p={D} dy={52} start={0}>D</Tx>
        <Poly m={m} pts={[G.C, A, D]} fill={ORANGE} op={0.3} start={L(scene, 0, 0.4)} />
        <Tx m={m} p={[0, 4]} dx={-50} start={0} size={60}>6</Tx>
        <Tx m={m} p={[1, 0]} dy={52} start={L(scene, 0, 0.45)} size={60}>2</Tx>
        <Ln m={m} a={A} b={D} color={C.ink} w={9} start={L(scene, 1, 0.1)} dur={16} />
      </FigSvg>
      <TexRow x={1000} y={170} tex="6^2 + 2^2 = 40" start={L(scene, 1, 0.15)} size={64} />
      <TexRow x={1000} y={290} tex="AD = \sqrt{40} = \sqrt{4 \cdot 10}" start={L(scene, 1, 0.5)} size={60} />
      <TexRow x={1000} y={390} tex="AD = 2\sqrt{10}" start={L(scene, 1, 0.75)} size={64} />
    </>
  );
};
void RED; void SLATE; void Card;
