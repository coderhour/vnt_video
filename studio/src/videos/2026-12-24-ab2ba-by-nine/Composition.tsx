import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG, Tiles } from './parts';
import { Asked, Intro, Question, Sol1, Sol1List, Try1 } from './scenes1';
import { Recap, Sol2, Traps, Try2, Variant, VariantAnswer } from './scenes2';
import { TexRow } from '../2026-11-15-abcabc-div-88/parts';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-list': Sol1List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the tiles A B 2 B A with ÷ 9 under them. No digits for A or B, never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Mirror</span>, <span key="b" style={{ color: C.red }}>digits?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Tiles x={0} y={110} s={0.78} />
      <TexRow x={330} w={660} y={380} size={120} start={-30} tex="\div 9" />
    </div>
  </ThumbFrame>
);
