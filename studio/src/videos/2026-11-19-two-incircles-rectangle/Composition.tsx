import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { ThumbFrame } from '../../lib/Thumb';
import { GRN, VIO } from './kit';
import { Fig, GapMark, SideNums, geom } from './geo';
import { Asked, Intro, Question, Setup, Try1 } from './s1';
import { Tangents } from './s2';
import { Sol2, Sol3 } from './s3';
import { Recap, Traps, Try2, Variant, VariantAnswer } from './s4';

export { SLUG } from './kit';

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-setup': Setup,
  'sol1-tangents': Tangents,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the OFF-SCALE 16 x 14 drawing, so it can't be measured for the answer.
const GT = geom(16, 14);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">How Far</span>, <span key="b" style={{ color: VIO }}>Apart?</span>]}>
    <svg viewBox="80 165 800 660" style={{ width: '100%', height: '100%' }}>
      <Fig g={GT} />
      <SideNums g={GT} w="16" h="12" start={-30} />
      <GapMark g={GT} start={-30} size={104} off={150} />
    </svg>
  </ThumbFrame>
);
void GRN;
void Stage;
