import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Bundle, Desk, SLUG } from './parts';
import { Asked, Count, Intro, Question, Row, Try1 } from './scenes1';
import { Add, Pair, Recap, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-row': Row,
  'sol1-count': Count,
  'sol2-pair': Pair,
  'sol2-add': Add,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: six pencils over four desks with "?" on each. No dividers, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Who Gets</span>, <span key="b" style={{ color: C.red }}>What?</span>]}>
    <svg width={620} height={620} viewBox="0 0 620 620">
      <Bundle cx={310} cy={110} w={170} start={-99} gap={80} />
      <path d="M310 215 L310 265" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
      <path d="M278 240 L310 277 L342 240" stroke={C.ink} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {[85, 235, 385, 535].map((x, i) => <Desk key={i} cx={x} ty={310} i={i} sc={0.6} t="?" tsize={56} />)}
    </svg>
  </ThumbFrame>
);
