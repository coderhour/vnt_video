import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { ThumbFrame } from '../../lib/Thumb';
import { NUNITO } from '../../lib/fonts';
import { G, Greens, Level, LevelLine, SLUG as SLUG_, Stack, V, VBrace, px, type Cfg } from './parts';
import { Asked, Intro, Question, Sol1, Sol1Try, Try1 } from './scenes1';
import { Recap, Sol1Count, Sol2, Traps, Try2, VAnswer, Variant } from './scenes2';

export const SLUG = SLUG_;

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-try': Sol1Try,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): four 11-towers and the tall 29 tower with its extra 18. No answer, no choices.
const TC: Cfg = { x0: 40, baseY: 560, bw: 80, bh: 16, gap: 14 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Add <span style={{ color: V }}>29</span>.</span>, <span key="b">How Many</span>, <span key="c">Means?</span>]}>
    <svg viewBox="0 0 700 600" style={{ width: '100%', height: '100%' }}>
      <Greens c={TC} n={4} />
      <LevelLine c={TC} n={5} h={11} color={G} label="mean 11" labelX={TC.x0} size={46} />
      <Stack c={TC} t={4} n={11} color={G} />
      <Level c={TC} f={0} T={5} start={1e9} />
      <VBrace c={TC} t={4} r0={11} r1={28} color={V} label="+18" />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void Stage;
void NUNITO;
void px;
