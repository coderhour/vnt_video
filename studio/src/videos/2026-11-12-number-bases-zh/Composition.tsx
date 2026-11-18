import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { ZH_FONT } from '../../lib/fonts';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s2';
import { Check, Intro, Proof1, Proof2, Says } from './s1';
import { Summary, Traps } from './s3';
import { AMB, CarryArrow, Odo, SLUG, VIO, wheelsFrom, wx } from './parts';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  check: Check,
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

// Thumbnail: a big base-2 odometer reading 1 0 0 with the double carry arrows. No example answers.
export const Thumb: React.FC = () => {
  const ev: [number, number][] = [[0, 3], [-100, 4]];
  return (
    <ThumbFrame
      chip="AMC 10 核心公式"
      lines={[
        <span key="a" style={{ fontSize: 84 }}>10 + 10</span>,
        <span key="a2" style={{ fontSize: 84 }}>= 100?</span>,
        <span key="b" style={{ color: VIO, fontSize: 84, fontFamily: ZH_FONT }}>二进制！</span>,
      ]}
    >
      <div style={{ position: 'relative', width: 640, height: 700 }}>
        <Odo cx={320} cy={400} chs={wheelsFrom(2, 3, ev)} w={170} h={230} pitch={196} fs={150} />
        <CarryArrow x0={wx(320, 3, 196, 0)} x1={wx(320, 3, 196, 1)} y={400} t={-10} />
        <CarryArrow x0={wx(320, 3, 196, 1)} x1={wx(320, 3, 196, 2)} y={400} t={-10} />
        <div style={{ position: 'absolute', left: 0, width: 640, top: 600, textAlign: 'center', fontSize: 56, fontWeight: 900, color: AMB }}>进位，进位！</div>
      </div>
    </ThumbFrame>
  );
};
void C;
