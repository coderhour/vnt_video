import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { A, B, Base, BLU, Cc, DKG, Fig, GRN, H as _H, MAIN, Poly, RED, SIDE, SLUG, VIO, Seg, pts } from './parts';
import { Asked, Intro, Question, Tool, Try1 } from './scenes1';
import { Bowtie, Finish, Lines, Numbers, Solve, Split } from './scenes2';
import { Recap, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-tool': Tool,
  'sol1-split': Split,
  'sol1-solve': Solve,
  'sol1-finish': Finish,
  'sol2-lines': Lines,
  'sol2-bowtie': Bowtie,
  'sol2-numbers': Numbers,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

/** Thumb: the main triangle, AD green, EF purple, P, PDCE green with a white "?", ratio chips. No answer, no choices. */
export const Thumb: React.FC = () => {
  const { D, E, P } = MAIN;
  const u = 1.6;
  const chip = (x: number, y: number, t: string, c: string) => (
    <g key={t + x}>
      <rect x={x - 62 * u} y={y - 34 * u} width={124 * u} height={68 * u} rx={34 * u} fill="#fff" stroke={c} strokeWidth={5 * u} />
      <text x={x} y={y + 2 * u} textAnchor="middle" dominantBaseline="central" fontSize={44 * u} fontWeight={900} fill={c}>{t}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Think It’s</span>, <span key="b" style={{ color: RED }}>5/12?</span>]}>
      <svg width={660} height={640} viewBox="90 90 1050 1010">
        <polygon points={pts([A, B, Cc])} fill="#fff" stroke={C.ink} strokeWidth={9 * u} strokeLinejoin="round" />
        <polygon points={pts([P, D, Cc, E])} fill={GRN} fillOpacity={0.9} />
        <line x1={A[0]} y1={A[1]} x2={D[0]} y2={D[1]} stroke={DKG} strokeWidth={13 * u} strokeLinecap="round" />
        <line x1={MAIN.F[0]} y1={MAIN.F[1]} x2={E[0]} y2={E[1]} stroke={VIO} strokeWidth={13 * u} strokeLinecap="round" />
        <polygon points={pts([A, B, Cc])} fill="none" stroke={C.ink} strokeWidth={9 * u} strokeLinejoin="round" />
        <circle cx={P[0]} cy={P[1]} r={16 * u} fill={C.ink} stroke="#fff" strokeWidth={5 * u} />
        <text x={745} y={640} textAnchor="middle" dominantBaseline="central" fontSize={150} fontWeight={900} fill="#fff">?</text>
        {chip(D[0] + 150, 940 - 30, '1 : 2', SIDE.BC)}
        {chip(215, 470, '1 : 2', SIDE.AB)}
        {chip(1000, 405, '3 : 1', SIDE.AC)}
      </svg>
    </ThumbFrame>
  );
};
void [BLU, Fig, Base, Poly, Seg, _H];
