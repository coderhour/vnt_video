import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { RED, SLUG, Tile } from './parts';
import { Intro, Question, Asked, Try1, Sol1End, Sol1Next, Sol1Middle, Sol1Total, Sol2Glue, Sol2Count, Traps, Variant, Try2, VariantAnswer, Recap } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-end': Sol1End,
  'sol1-next': Sol1Next,
  'sol1-middle': Sol1Middle,
  'sol1-total': Sol1Total,
  'sol2-glue': Sol2Glue,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: tiles 1-12 in two rows, 2 and 3 glued, 7 and 10 amber. No answer, no gaps. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Touch', <span key="a" style={{ color: RED }}>Once?</span>]}>
    <svg width={680} height={320} viewBox="0 0 680 320">
      <rect x={55 + 114 - 6} y={80 - 31} width={126} height={62} rx={14} fill="#4b34c9" />
      {Array.from({ length: 12 }, (_, i) => i + 1).map((k) => {
        const r = Math.floor((k - 1) / 6), c = (k - 1) % 6;
        return <Tile key={k} x={55 + c * 114} y={80 + r * 150} size={104} kind={k === 2 || k === 3 ? 'pair' : k === 7 || k === 10 ? 'loner' : 'plain'} label={k} />;
      })}
    </svg>
  </ThumbFrame>
);
