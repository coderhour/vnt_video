import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { G, P, SLUG, g, p } from './parts';
import { Asked, Intro, Question, SolCount, SolFive, SolSeven, Try1 } from './scenes1';
import { Recap, SolRows, SolSlide, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-seven': SolSeven,
  'sol1-five': SolFive,
  'sol1-count': SolCount,
  'sol2-slide': SolSlide,
  'sol2-rows': SolRows,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: two stacked sum cards with a fat "?" arrow between. No 150, no 36, no choices. */
const TCard: React.FC<{ tex: string; color: string }> = ({ tex, color }) => (
  <div style={{ width: 600, background: '#fff', border: `8px solid ${color}`, borderRadius: 34, padding: '10px 0', textAlign: 'center', boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }}>
    <Tex tex={tex} size={112} />
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Both', 'Make', <span key="l" style={{ color: P }}>35!</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
      <TCard tex={`${g('2^5')}+${p('3')}`} color={G} />
      <svg width={300} height={150} viewBox="0 0 300 150">
        <path d="M110,8 C60,40 60,100 105,128" fill="none" stroke={C.violet} strokeWidth={22} strokeLinecap="round" />
        <polygon points="128,140 84,138 106,104" fill={C.violet} />
        <circle cx={205} cy={75} r={58} fill={C.violet} />
        <text x={205} y={75} textAnchor="middle" dominantBaseline="central" fontSize={96} fontWeight={900} fill="#fff">?</text>
      </svg>
      <TCard tex={`${g('2^3')}+${p('3^3')}`} color={P} />
    </div>
  </ThumbFrame>
);
