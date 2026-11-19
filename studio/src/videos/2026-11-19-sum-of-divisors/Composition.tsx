import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { ALL9, GRN, GridG, SLUG, tA, tB, tV } from './parts';
import { Stage } from '../../lib/grid';
import { Check, Intro, Says } from './s1';
import { Proof } from './s2';
import { Ex1, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s3';
import { Summary, Tips, Traps } from './s4';
import { Row } from './parts';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  check: Check,
  proof: Proof,
  ex1: Ex1,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Core Formula" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Formula" lines={['Add All', 'Divisors', <span key="t" style={{ color: GRN }}>Fast!</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      <div style={{ position: 'relative', width: 680, height: 350, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: 'translate(-58px, -92px) scale(0.6)' }}>
          <Stage>
            <GridG vals={ALL9(-100)} />
          </Stage>
          <Row x={900} y={330} tex={`= ${tV('13')}`} start={-100} size={56} />
          <Row x={900} y={450} tex={`= ${tB('2')} \\times ${tV('13')}`} start={-100} size={56} />
          <Row x={900} y={570} tex={`= ${tB('4')} \\times ${tV('13')}`} start={-100} size={56} />
        </div>
      </div>
      <div style={{ whiteSpace: 'nowrap', marginTop: 10 }}><Tex tex={`(${tA('1')} + ${tB('2 + 4')})(${tA('1')} + ${tV('3 + 9')})`} size={48} /></div>
    </div>
  </ThumbFrame>
);
