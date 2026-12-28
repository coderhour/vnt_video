import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { COL, GK, GRAD, GTP, PURPLE, SLUG } from './parts';
import { Asked, Centers, Incircle, Intro, Question, Try1 } from './scenes1';
import { Area, Finish, Height, Heron, Recap, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-centers': Centers,
  'sol1-incircle': Incircle,
  'sol1-area': Area,
  'sol1-height': Height,
  'sol1-finish': Finish,
  sol2: Heron,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the three circles (off scale, like the question figure), labels 3 / 5 / 4, three glowing dots and a red "?". No 4th circle, no answer. */
export const Thumb: React.FC = () => {
  const s = 40, ox = 130, oy = 455;
  const X = (x: number) => ox + x * s, Y = (y: number) => oy - y * s;
  const lab = (x: number, y: number, t: string, c: string) => (
    <text x={X(x)} y={Y(y)} textAnchor="middle" dominantBaseline="central" fontSize={72} fontWeight={900} fill={c} stroke="#fff" strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Connect</span>, <span key="b">the <span style={{ color: C.red }}>dots!</span></span>]}>
      <svg width={660} height={700} style={{ overflow: 'visible' }}>
        {GK.map((k, i) => <circle key={i} cx={X(k[0])} cy={Y(k[1])} r={GRAD[i] * s} fill={COL[i]} fillOpacity={0.12} stroke={COL[i]} strokeWidth={9} />)}
        {GTP.map((p, i) => (
          <g key={i}>
            <circle cx={X(p[0])} cy={Y(p[1])} r={30} fill={PURPLE} opacity={0.3} />
            <circle cx={X(p[0])} cy={Y(p[1])} r={15} fill={PURPLE} stroke="#fff" strokeWidth={5} />
          </g>
        ))}
        {lab(-0.3, -0.6, '3', COL[0])}
        {lab(8.9, -1.2, '5', '#4a5c80')}
        {lab(1, 8.3, '4', '#c45f00')}
        {lab(2.65, 1.85, '?', C.red)}
      </svg>
    </ThumbFrame>
  );
};
