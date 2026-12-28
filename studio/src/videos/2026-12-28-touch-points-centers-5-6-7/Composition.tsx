import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { COL, K, NAMES, PURPLE, RAD, SLUG, TP } from './parts';
import { Asked, Centers, Incircle, Intro, Question, Radii, Try1 } from './scenes1';
import { Area, Heron, Height, Recap, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-centers': Centers,
  'sol1-radii': Radii,
  'sol1-incircle': Incircle,
  'sol1-area': Area,
  'sol1-height': Height,
  'sol2-heron': Heron,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the three circles to scale with letters A, B, C, three glowing dots and one red "?". No sides, no radii, no new circle. */
export const Thumb: React.FC = () => {
  const s = 50, ox = 100, oy = 450;
  const X = (x: number) => ox + x * s, Y = (y: number) => oy - y * s;
  const lab = (x: number, y: number, t: string, c: string, size = 84) => (
    <text x={X(x)} y={Y(y)} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill={c} stroke="#fff" strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">No Radius</span>, <span key="b"><span style={{ color: C.red }}>Given!</span></span>]}>
      <svg width={660} height={700} style={{ overflow: 'visible' }}>
        {K.map((k, i) => <circle key={i} cx={X(k[0])} cy={Y(k[1])} r={RAD[i] * s} fill={COL[i]} fillOpacity={0.12} stroke={COL[i]} strokeWidth={9} />)}
        {TP.map((p, i) => (
          <g key={i}>
            <circle cx={X(p[0])} cy={Y(p[1])} r={30} fill={PURPLE} opacity={0.3} />
            <circle cx={X(p[0])} cy={Y(p[1])} r={15} fill={PURPLE} stroke="#fff" strokeWidth={5} />
          </g>
        ))}
        {K.map((k, i) => <g key={i}>{lab(k[0] + (i === 0 ? 0 : i === 1 ? -0.35 : 0.35), k[1] + (i === 0 ? 0.8 : -0.7), NAMES[i], COL[i] === '#ff8a1f' ? '#c45f00' : COL[i] === '#6b7fa3' ? '#4a5c80' : COL[i])}</g>)}
        {lab(2.1, 1.8, '?', C.red, 104)}
      </svg>
    </ThumbFrame>
  );
};
