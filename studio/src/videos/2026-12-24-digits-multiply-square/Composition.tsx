import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Dots, GR, PU, RED, SLUG, Tile } from './parts';
import { Asked, Families, Intro, Patterns, Question, Short, Total, Trio, Try1 } from './s1';
import { Cases, Idea, Recap, Rest, Spin, Total2, Traps, Try2, Variant, VariantSol } from './s2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-families': Families,
  'sol1-short': Short,
  'sol1-patterns': Patterns,
  'sol1-trio': Trio,
  'sol1-total': Total,
  'sol2-idea': Idea,
  'sol2-cases': Cases,
  'sol2-rest': Rest,
  'sol2-total': Total2,
  traps: Traps,
  spin: Spin,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: house plaque 28, 2 x 8 = 16 and a 4x4 dot square. Never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', "it's", <span key="l" style={{ color: RED }}>111?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 650 }}>
      <div style={{ position: 'absolute', left: 40, top: 40, width: 580, height: 230, borderRadius: 40, background: '#fff', border: `8px solid ${C.ink}`, boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }} />
      <Tile cx={200} cy={155} d="2" size={170} />
      <Tile cx={460} cy={155} d="8" size={170} />
      <div style={{ position: 'absolute', left: 0, top: 290, width: 660, textAlign: 'center', fontSize: 84, fontWeight: 900 }}>2 × 8 = <span style={{ color: GR }}>16</span></div>
      <Dots x={210} y={400} n={4} gap={60} r={22} color={GR} a={-999} />
    </div>
  </ThumbFrame>
);
