import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { ZH_FONT } from '../../lib/fonts';
import { ArcS, Circ, Dt, Ln, O, Tint, Wedge, pt, type G } from './geo';
import { AMB, BLU, GRN, Lbl, PNK, SLUG, VIO } from './parts';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s2';
import { Intro, Proof1, Proof2, Says } from './s1';
import { Ex3, Ex3Solve, Try3 } from './s3';
import { Summary, Traps } from './s4';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  proof1: Proof1,
  proof2: Proof2,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: Figure F big (green inscribed angle at C, violet central angle at O, amber arc AB) + the two tinted isosceles triangles.
export const Thumb: React.FC = () => {
  const h: G = { cx: 320, cy: 330, k: 52, R: 5 };
  const A = pt(h, 220);
  const B = pt(h, 330);
  const Cc = pt(h, 110);
  const Oh = O(h);
  return (
    <ThumbFrame
      chip="AMC 10 核心公式"
      lines={[
        <span key="a" style={{ fontSize: 84, whiteSpace: "nowrap", fontFamily: ZH_FONT }}>为什么正好是</span>,
        <span key="b" style={{ color: GRN, fontSize: 130, fontFamily: ZH_FONT }}>一半？</span>,
      ]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', height: '100%' }}>
        <svg viewBox="0 0 640 680" style={{ width: '100%', flex: 1 }}>
          <Circ g={h} />
          <Tint pts={[Oh, A, Cc]} color={BLU} fo={0.2} />
          <Tint pts={[Oh, B, Cc]} color={PNK} fo={0.2} />
          <ArcS g={h} a0={220} a1={330} w={14} color={AMB} />
          <Ln a={Cc} b={A} w={5} />
          <Ln a={Cc} b={B} w={5} />
          <Ln a={Oh} b={A} color={VIO} w={6} />
          <Ln a={Oh} b={B} color={VIO} w={6} />
          <Ln a={Oh} b={Cc} color={VIO} w={6} />
          <Wedge v={Cc} a={A} b={B} color={GRN} r={52} fo={0.55} w={4} />
          <Wedge v={Oh} a={A} b={B} color={VIO} r={56} fo={0.45} w={4} />
          <Dt p={Oh} color={VIO} r={9} />
          <Dt p={A} r={9} />
          <Dt p={B} r={9} />
          <Dt p={Cc} color={GRN} r={10} />
          <Lbl p={[A[0] - 36, A[1] + 22]} text="A" size={44} />
          <Lbl p={[B[0] + 38, B[1] + 20]} text="B" size={44} />
          <Lbl p={[Cc[0] + 20, Cc[1] - 40]} text="C" size={44} />
        </svg>
        <div style={{ whiteSpace: 'nowrap', marginTop: -6 }}>
          <Tex tex={`{\\color{#0cc281}\\angle ACB} = \\tfrac12\\,{\\color{#7b61ff}\\angle AOB}`} size={46} />
        </div>
      </div>
    </ThumbFrame>
  );
};

void Stage;
void C;
