import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { EX, Ring, SLUG } from './parts';
import { Asked, Colors, Intro, Question, Rules, Try1 } from './s1';
import { Pinned, Runs } from './s2';
import { Fill, Patterns, Recap, Traps, Try2, Variant, VariantSol } from './s3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  colors: Colors,
  rules: Rules,
  runs: Runs,
  pin: Pinned,
  patterns: Patterns,
  fill: Fill,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail: "Dodge the 3s" over the neutral ring (no remainder colors: they are the key idea) ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Dodge', <span key="b">the <span style={{ color: C.red }}>3s</span></span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <svg viewBox="0 0 640 640" style={{ position: 'absolute', inset: 0 }}>
        <circle cx={320} cy={320} r={228} fill="none" stroke={C.line} strokeWidth={10} />
      </svg>
      <Ring cx={320} cy={320} R={228} r={62} line={false} items={EX.map((n) => ({ c: -1, d: n }))} />
    </div>
  </ThumbFrame>
);
