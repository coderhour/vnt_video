import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { GREEN, Levels, P1, PathPic, SLUG } from './parts';
import { Asked, Intro, Question, SolAnswer, SolRemove, SolTally, Try1 } from './scenes1';
import { Recap, SolMoment, SolTotal, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-tally': SolTally,
  'sol1-remove': SolRemove,
  'sol1-answer': SolAnswer,
  'sol2-moment': SolMoment,
  'sol2-total': SolTotal,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: a three-level path with green rings on a level-1 and a level-3 dot. No answer, no choices, no flat path. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Touch', 'Both', <span key="e" style={{ color: C.red }}>Ends?</span>]}>
    <svg width={680} height={420} viewBox="250 170 1250 660">
      <rect x={250} y={170} width={1250} height={660} rx={40} fill="#fff" stroke={C.line} strokeWidth={6} />
      <Levels fs={64} nospots />
      <PathPic vals={P1} fs={72} thick={1.5} rings={[{ spot: 2, color: GREEN }, { spot: 5, color: GREEN }]} />
    </svg>
  </ThumbFrame>
);
