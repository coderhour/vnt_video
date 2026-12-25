import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { LONG, SHORT, SLUG } from './parts';
import { Asked, Intro, Question, SolRange, SolTrade, Try1 } from './scenes1';
import { Sol2Count, Sol2Digit, SolCount, SolKey, SolTest } from './scenes2';
import { Recap, Traps, Try2, Variant, VariantSol } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-trade': SolTrade,
  'sol1-range': SolRange,
  'sol1-key': SolKey,
  'sol1-test': SolTest,
  'sol1-count': SolCount,
  'sol2-digit': Sol2Digit,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const Tl: React.FC<{ v: number; w: number; col: string }> = ({ v, w, col }) => (
  <div style={{ width: w, height: 110, boxSizing: 'border-box', border: '5px solid #fff', borderRadius: 18, background: col, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
);

/** Thumb: the equation over a bar of tiles 2, 2, 2, 3, 3. No answer, no t, no primes. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Share', <span key="n" style={{ color: C.red }}>Nothing?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
      <Tex tex={'2x+3y=1000'} size={76} />
      <div style={{ display: 'flex' }}>{[0, 1, 2].map((i) => <Tl key={i} v={2} w={96} col={SHORT} />)}{[0, 1].map((i) => <Tl key={i} v={3} w={144} col={LONG} />)}</div>
      <div style={{ display: 'flex', width: 576, fontSize: 44, fontWeight: 900 }}>
        <div style={{ width: 288, textAlign: 'center', color: SHORT }}>x tiles</div>
        <div style={{ width: 288, textAlign: 'center', color: LONG }}>y tiles</div>
      </div>
    </div>
  </ThumbFrame>
);
