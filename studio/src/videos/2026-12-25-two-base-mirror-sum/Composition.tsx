import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { BASE, SLUG, Tiles } from './parts';
import { Asked, Ends, Five, Four, Fours, Intro, Last, Plan, Question, Recap, Rule, Three, Traps, Try1, Try2, Use, Variant, VariantSol } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-plan': Plan,
  'sol1-three': Three,
  'sol1-four': Four,
  'sol1-five': Five,
  'sol1-fours': Fours,
  'sol1-ends': Ends,
  'sol1-last': Last,
  'sol2-five': Rule,
  'sol2-use': Use,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: 121 in base 3 and base 4 (a near miss). Hook "Same Both Ways?". No ticks, no winners, no sum, no choices. */
const Card: React.FC<{ base: 3 | 4; d: string[] }> = ({ base, d }) => (
  <div style={{ background: '#fff', borderRadius: 28, padding: '12px 20px 18px', width: 5 * 94 + 40, boxSizing: 'border-box', boxShadow: '0 8px 24px rgba(30,40,80,0.1)', border: `6px solid ${BASE[base]}` }}>
    <div style={{ fontSize: 40, fontWeight: 900, color: BASE[base], marginBottom: 8 }}>base {base}</div>
    <div style={{ position: 'relative', height: 90 }}>
      <Tiles x={0} y={0} d={d} base={base} start={-100} size={84} label={false} step={0} />
    </div>
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Same</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}>Both</span>, <span key="c" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Ways?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center' }}>
      <div style={{ fontSize: 160, fontWeight: 900, color: C.ink, lineHeight: 1 }}>121</div>
      <Card base={3} d={['1', '1', '1', '1', '1']} />
      <Card base={4} d={['1', '3', '2', '1']} />
    </div>
  </ThumbFrame>
);
