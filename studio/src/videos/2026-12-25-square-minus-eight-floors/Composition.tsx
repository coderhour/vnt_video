import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { FL, gn, SLUG } from './parts';
import { Asked, Intro, Question, SolHigh, SolLow, SolName, SolStop, SolWindow, Try1 } from './scenes1';
import { Recap, Sol2End, Sol2Start, SolSum, Traps, Try2, Variant, VariantSolve } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-name': SolName,
  'sol1-window': SolWindow,
  'sol1-low': SolLow,
  'sol1-high': SolHigh,
  'sol1-stop': SolStop,
  'sol1-sum': SolSum,
  'sol2-start': Sol2Start,
  'sol2-end': Sol2End,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the plain equation above the same one with a floor, "?" between. No counts, no graph, no answer. */
export const Thumb: React.FC = () => {
  const card: React.CSSProperties = { background: '#fff', border: `4px solid ${C.line}`, borderRadius: 24, padding: '20px 10px', textAlign: 'center', width: 640, boxSizing: 'border-box' };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Same', <span key="a" style={{ color: C.red }}>Answers?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        <div style={card}><Tex tex="x^2-8x+7=0" size={64} /></div>
        <div style={{ fontSize: 110, fontWeight: 900, color: C.violet, lineHeight: 1 }}>?</div>
        <div style={card}><Tex tex={`x^2-8${gn(FL)}+7=0`} size={64} /></div>
      </div>
    </ThumbFrame>
  );
};
