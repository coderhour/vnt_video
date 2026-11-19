import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Asked, CaseBig, CaseMid, CaseSmall, Intro, Question, Setup, Try1 } from './scenes1';
import { Graph, Recap, Traps, Try2, VAnswer, Variant } from './scenes2';
import { BarGroup, MED, MEAN, SLUG as SLUG_ } from './parts';

export const SLUG = SLUG_;

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  setup: Setup,
  'case-small': CaseSmall,
  'case-mid': CaseMid,
  'case-big': CaseBig,
  answer: Answer,
  graph: Graph,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the bar graph with Saturday's dashed "?" bar. No numbers from the answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ color: MEAN }}>Mean</span>, <span key="b">=</span>, <span key="c" style={{ color: MED }}>Median?</span>]}>
    <svg viewBox="40 170 660 400" style={{ width: '100%', height: '100%' }}>
      <BarGroup ox={-30} oy={510} k={1.85} days={false} ticks={false} valSize={48} sat="dashed" satH={22} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
