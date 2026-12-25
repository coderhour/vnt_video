import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, SolCorner, SolFit, SolLimit, Try1 } from './scenes1';
import { SolFour, SolRest, SolThree } from './scenes2';
import { Recap, Sol2Finish, Sol2Product, Traps, Try2, Variant, VariantAnswer } from './scenes3';
import { polyPts } from './parts';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-corner': SolCorner,
  'sol1-fit': SolFit,
  'sol1-limit': SolLimit,
  'sol1-three': SolThree,
  'sol1-four': SolFour,
  'sol1-rest': SolRest,
  'sol2-product': Sol2Product,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: a green square and a purple hexagon share an edge at P; the open 150-degree wedge is a dashed red "?". No 12-gon, no numbers. */
export const Thumb: React.FC = () => {
  const s = 190, px = 400, py = 370;
  const T = (p: [number, number]) => `${px + p[0] * s},${py - p[1] * s}`;
  const sec = (r: number, a0: number, a1: number) => {
    const c = (d: number) => [px + r * Math.cos((d * Math.PI) / 180), py - r * Math.sin((d * Math.PI) / 180)];
    const [x0, y0] = c(a0), [x1, y1] = c(a1);
    return `M ${px} ${py} L ${x0} ${y0} A ${r} ${r} 0 0 0 ${x1} ${y1} Z`;
  };
  const q = 285 * Math.PI / 180, r = s * 0.75;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap', fontSize: 88 }}>What Goes</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap', fontSize: 88 }}>Here?</span>]}>
      <svg width={800} height={720} viewBox="0 0 800 720" style={{ marginLeft: -20 }}>
        <polygon points={polyPts(4, 0, 1).map(T).join(' ')} fill={`${C.primary}44`} stroke={C.primary} strokeWidth={9} strokeLinejoin="round" />
        <polygon points={polyPts(6, 90, 1).map(T).join(' ')} fill={`${C.violet}44`} stroke={C.violet} strokeWidth={9} strokeLinejoin="round" />
        <path d={sec(s * 1.25, 210, 360)} fill="#ef434318" stroke="#ef4343" strokeWidth={8} strokeDasharray="20 16" strokeLinejoin="round" />
        <text x={px + r * Math.cos(q)} y={py - r * Math.sin(q) + 8} fontSize={190} fontWeight={900} fill="#ef4343" textAnchor="middle" dominantBaseline="central">?</text>
        <circle cx={px} cy={py} r={13} fill={C.ink} />
      </svg>
    </ThumbFrame>
  );
};
