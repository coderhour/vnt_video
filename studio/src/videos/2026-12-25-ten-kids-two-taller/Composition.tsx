import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { KH, KID, SLUG } from './parts';
import { Asked, Intro, Question, Rest, Tallest, Try1 } from './scenes1';
import { Back, Finish, Recap, Traps, Try2, Variant, VariantAnswer } from './scenes2';
import { SolAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-tallest': Tallest,
  'sol1-rest': Rest,
  'sol1-answer': SolAnswer,
  'sol2-back': Back,
  'sol2-finish': Finish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const THUMB = [7, 10, 8, 9, 2, 4, 6, 1, 5, 3];
/** Thumb: the FRONT sign and ten unnumbered bars; exactly one kid (the ninth) is blocked. Never marked, never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Who's</span>, <span key="b" style={{ color: C.red }}>Blocked?</span>]}>
    <svg width={660} height={600} viewBox="0 0 660 600">
      <rect x={0} y={540} width={660} height={8} rx={4} fill="#c5cbd9" />
      <text x={4} y={594} fontSize={40} fontWeight={900} fill={C.violet}>◀ FRONT</text>
      {THUMB.map((k, i) => {
        const h = KH(k) * 1.1;
        const x = 8 + i * 65;
        const cx = x + 27;
        return (
          <g key={k}>
            <rect x={x} y={540 - h} width={54} height={h} rx={14} fill={KID} stroke="#fff" strokeWidth={3} />
            <circle cx={cx - 11} cy={540 - h + 26} r={6} fill="#fff" />
            <circle cx={cx + 9} cy={540 - h + 26} r={6} fill="#fff" />
            <circle cx={cx - 13} cy={540 - h + 26} r={3} fill="#333" />
            <circle cx={cx + 7} cy={540 - h + 26} r={3} fill="#333" />
            <path d={`M${cx - 14} ${540 - h + 42} Q${cx - 2} ${540 - h + 54} ${cx + 12} ${540 - h + 42}`} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
    </svg>
  </ThumbFrame>
);
