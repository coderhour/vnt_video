import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, SolIdea, Try1 } from './scenes1';
import { SolCount, SolCount2, SolLoop, SolReset } from './scenes2';
import { Recap, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-idea': SolIdea,
  'sol1-loop': SolLoop,
  'sol1-count': SolCount,
  'sol2-reset': SolReset,
  'sol2-count': SolCount2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: a stack of tiles that grows fast (7 green with a check), the last one running off the edge. No remainders, no answer. */
const STACK: [string, number][] = [['7', 120], ['22', 170], ['155', 250], ['3411', 370], ['528706', 540], ['…', 900]];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: C.red }}>Too Big</span>, 'to Write?']}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
      {STACK.map(([v, w], i) => (
        <div key={v} style={{ position: 'relative', flexShrink: 0, width: w, height: 80, boxSizing: 'border-box', borderRadius: 22, background: i === 0 ? C.primary : '#fff', border: `6px solid ${i === 0 ? C.primary : C.line}`, color: i === 0 ? '#fff' : C.ink, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: i === 5 ? 'flex-start' : 'center', paddingLeft: i === 5 ? 60 : 0, boxShadow: '0 6px 18px rgba(30,40,80,0.10)' }}>
          {v}
          {i === 0 && (
            <svg style={{ position: 'absolute', right: -34, top: -34 }} overflow="visible" width={62} height={62} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill="#fff" stroke={C.primary} strokeWidth={4} /><path d="M15 28 L24 37 L40 19" stroke={C.primary} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          )}
        </div>
      ))}
    </div>
  </ThumbFrame>
);
