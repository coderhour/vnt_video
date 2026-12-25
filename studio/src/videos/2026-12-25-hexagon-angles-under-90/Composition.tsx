import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { COR, RED, SLUG, Wedge, mk2 } from './parts';
import { Asked, Intro, P1, Question, Recap, Sol1Answer, Sol1Bites, Sol1Cap, Sol1Circle, Sol1Hex, Sol2, Traps, Try1, Try2, Variant, VariantSol } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-circle': Sol1Circle,
  'sol1-bites': Sol1Bites,
  'sol1-hex': Sol1Hex,
  'sol1-cap': Sol1Cap,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: hexagon, P near a side with a wide red angle to that side's ends, faint rays to the other corners. No half-circles, no good region, no answer. */
export const Thumb: React.FC = () => {
  const m = mk2(320, 280, 150);
  const px = (p: [number, number]) => m(p[0], p[1]);
  const [pa, pb] = [px(COR[0]), px(COR[1])];
  const pp = px(P1);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Under', <span key="a" style={{ color: RED }}>90°?</span>]}>
      <svg width={640} height={560} viewBox="0 0 640 560">
        <polygon points={COR.map((c) => px(c).join(',')).join(' ')} fill="#fff" stroke="#333" strokeWidth={9} strokeLinejoin="round" />
        {COR.slice(2).map((c, i) => <line key={i} x1={pp[0]} y1={pp[1]} x2={px(c)[0]} y2={px(c)[1]} stroke="#333" strokeOpacity={0.3} strokeWidth={5} />)}
        <Wedge m={m} v={P1} p={COR[0]} q={COR[1]} r={60} fill={RED} fo={0.5} />
        <line x1={pp[0]} y1={pp[1]} x2={pa[0]} y2={pa[1]} stroke="#333" strokeWidth={11} strokeLinecap="round" />
        <line x1={pp[0]} y1={pp[1]} x2={pb[0]} y2={pb[1]} stroke="#333" strokeWidth={11} strokeLinecap="round" />
        <circle cx={pp[0]} cy={pp[1]} r={18} fill="#7b61ff" stroke="#fff" strokeWidth={5} />
      </svg>
    </ThumbFrame>
  );
};
