import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { GREEN, PURPLE, SLATE, SLUG } from './parts';
import { Asked, Intro, Question, SetupAd, SetupRadius, Try1 } from './scenes1';
import { Sol1Diameter, Sol1Similar, Sol2Rule, Sol2Use, Sol2Why, Traps } from './scenes2';
import { Recap, Try2, Variant, VariantSol } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'setup-radius': SetupRadius,
  'setup-ad': SetupAd,
  'sol1-diameter': Sol1Diameter,
  'sol1-similar': Sol1Similar,
  'sol2-rule': Sol2Rule,
  'sol2-why': Sol2Why,
  'sol2-use': Sol2Use,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: triangle + circle to scale, AD very thick (purple top, green bottom), "?" beside each piece, dot at X. No lengths. */
export const Thumb: React.FC = () => {
  const s = 64, ox = 140, oy = 560;
  const p = (x: number, y: number): [number, number] => [ox + x * s, oy - y * s];
  const [ax, ay] = p(0, 6), [bx, by] = p(8, 0), [cx, cy] = p(0, 0), [dx, dy] = p(2, 0), [xx, xy] = p(0.8, 3.6), [qx, qy] = p(2, 2);
  const q = (x: number, y: number, col: string) => (
    <g transform={`translate(${x},${y})`}>
      <circle r={38} fill="#fff" stroke={col} strokeWidth={9} />
      <text y={16} textAnchor="middle" fontSize={60} fontWeight={900} fill={col}>?</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Which is</span>, <span key="b" style={{ color: C.violet }}>longer?</span>]}>
      <svg width={700} height={700} style={{ overflow: 'visible' }}>
        <polygon points={`${ax},${ay} ${bx},${by} ${cx},${cy}`} fill="#e8eeff" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        <circle cx={qx} cy={oy - 2 * s} r={2 * s} fill="rgba(60,131,246,0.1)" stroke={SLATE} strokeWidth={9} />
        <line x1={ax} y1={ay} x2={xx} y2={xy} stroke={PURPLE} strokeWidth={22} strokeLinecap="round" />
        <line x1={xx} y1={xy} x2={dx} y2={dy} stroke={GREEN} strokeWidth={22} strokeLinecap="round" />
        <circle cx={xx} cy={xy} r={14} fill="#fff" stroke={C.ink} strokeWidth={6} />
        {q(ox - 70, (ay + xy) / 2, PURPLE)}
        {q(qx + 110, (xy + dy) / 2 + 30, GREEN)}
      </svg>
    </ThumbFrame>
  );
};
