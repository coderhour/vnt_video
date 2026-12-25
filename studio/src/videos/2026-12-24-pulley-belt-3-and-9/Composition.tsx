import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Belt, G0, ML, Pulleys, RED, SLUG, Seg, type V } from './parts';
import { Asked, Intro, Question, Sol1Flip, Sol1Slide, Try1 } from './scenes1';
import { Sol1Big, Sol1Small, Sol2Finish, Sol2Point } from './scenes2';
import { Recap, Traps, Try2, Variant, VariantSol } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-slide': Sol1Slide,
  'sol1-flip': Sol1Flip,
  'sol1-big': Sol1Big,
  'sol1-small': Sol1Small,
  'sol2-point': Sol2Point,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the belt figure big, red dashed diameters. No angles, no 6, no root, no pi, no answer. */
export const Thumb: React.FC = () => {
  const v: V = { s: 26, ox: 96, oy: 262 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a"><span style={{ color: C.red }}>Half</span> each?</span>]}>
      <svg width={660} height={524} viewBox="0 0 660 524" style={{ overflow: 'visible' }}>
        <Pulleys v={v} />
        <Belt v={v} w={20} />
        <Seg v={v} a={[0, -3]} b={[0, 3]} color={RED} w={8} dash="16 10" />
        <Seg v={v} a={[12, -9]} b={[12, 9]} color={RED} w={8} dash="16 10" />
        <ML v={v} x={1.3} y={-1.8} size={60}>3</ML>
        <ML v={v} x={13.3} y={5} size={60}>9</ML>
        <ML v={v} x={6} y={1.4} size={60}>12</ML>
      </svg>
    </ThumbFrame>
  );
};
void G0;
