import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { G, O, SLUG, tc, V } from './parts';
import { Asked, Intro, Question, SolCheck, SolCount, SolDistance, SolName, SolWalk, Try1 } from './scenes1';
import { Recap, Sol2, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-name': SolName,
  'sol1-distance': SolDistance,
  'sol1-walk': SolWalk,
  'sol1-count': SolCount,
  'sol1-check': SolCheck,
  'sol2-zones': Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the equation over two lines, huge: green first root, orange second, purple small roots. No t, no line, no answer. */
export const Thumb: React.FC = () => {
  const r = (c: string, b: string, k: string) => tc(c, `\\sqrt{x+${k}-${b}${tc(V, '\\sqrt{x-1}')}}`);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Scary or', <span key="f" style={{ color: C.red }}>Friendly?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'flex-start', whiteSpace: 'nowrap', background: '#fff', borderRadius: 28, padding: '34px 30px', border: `4px solid ${C.line}` }}>
        <Tex tex={r(G, '4', '3')} size={48} />
        <Tex tex={`+\\ ${r(O, '6', '8')}=1`} size={48} />
      </div>
    </ThumbFrame>
  );
};
