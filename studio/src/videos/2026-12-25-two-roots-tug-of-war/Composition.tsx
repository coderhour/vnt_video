import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { FT, Slider, SLUG, Svg } from './parts';
import { Asked, Intro, Question, Sol1Glide, Sol1High, Sol1Low, Sol1Test, Try1 } from './scenes1';
import { Recap, Sol2Graze, Sol2Picture, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-test': Sol1Test,
  'sol1-glide': Sol1Glide,
  'sol1-low': Sol1Low,
  'sol1-high': Sol1High,
  'sol2-picture': Sol2Picture,
  'sol2-graze': Sol2Graze,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the formula in two colours above the slider, a red "?" at both ends and in the middle. No curve, values or choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['End or', <span key="a" style={{ color: C.red }}>Middle?</span>]}>
    <div style={{ width: 640, textAlign: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={FT} size={62} />
      <div style={{ position: 'relative', width: 640, height: 300, marginTop: 20 }}>
        <svg viewBox="260 520 1400 330" width={640} height={300} style={{ position: 'absolute', left: 0, top: 0 }}>
          <Slider left={360} width={1200} y={730} q={1} fs={74} />
        </svg>
      </div>
    </div>
  </ThumbFrame>
);
void Svg;
