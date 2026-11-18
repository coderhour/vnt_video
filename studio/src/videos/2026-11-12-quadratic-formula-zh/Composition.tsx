import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Stage } from '../../lib/grid';
import { Card, STRIP, TILE, formTex, rect } from './common';
import { SLUG, Pg, view } from './parts';
import { Check, Intro, Proof1, Proof2, Says } from './s1';
import { Disc, Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve1, Ex3Solve2, Try2, Try3 } from './s2';
import { Summary, Traps } from './s3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  check: Check,
  proof1: Proof1,
  proof2: Proof2,
  disc: Disc,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve1': Ex3Solve1,
  'ex3-solve2': Ex3Solve2,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the tiles one step before the corner is filled (S, R1, R2 in the top slot, the corner "?") + the formula.
const TH = view(110, 400, 48);
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 核心公式"
    lines={[
      <span key="s" style={{ fontSize: 80, fontFamily: ZH_FONT }}>公式里的</span>,
      <span key="t" style={{ color: C.amber }}>±√</span>,
      <span key="u" style={{ fontSize: 80, fontFamily: ZH_FONT }}>从哪来？</span>,
    ]}
  >
    <div style={{ position: 'relative', width: 640, height: 640, marginTop: -10 }}>
      <svg viewBox="0 0 640 640" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <Pg p={rect(0, 0, 5, 5)} m={TH} fill={TILE} stroke={C.ink} w={6} />
        <Pg p={rect(5, 0, 8, 5)} m={TH} fill={STRIP} stroke={C.amber} w={6} />
        <Pg p={rect(0, 5, 5, 8)} m={TH} fill={STRIP} stroke={C.amber} w={6} />
        <Pg p={rect(5, 5, 8, 8)} m={TH} fill="none" stroke={C.primary} w={7} dash="14 9" />
        <text x={TH([6.5, 6.5])[0]} y={TH([6.5, 6.5])[1]} fontSize={120} fontWeight={900} fill={C.primary} textAnchor="middle" dominantBaseline="central">?</text>
        <text x={TH([2.5, 2.5])[0]} y={TH([2.5, 2.5])[1]} fontSize={64} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">x²</text>
        <text x={TH([6.5, 2.5])[0]} y={TH([6.5, 2.5])[1]} fontSize={56} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">3x</text>
        <text x={TH([2.5, 6.5])[0]} y={TH([2.5, 6.5])[1]} fontSize={56} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">3x</text>
      </svg>
      <div style={{ position: 'absolute', left: 30, top: 470 }}>
        <Card x={0} y={0} tex={formTex('plain')} size={50} pad={22} />
      </div>
    </div>
  </ThumbFrame>
);

void [Stage, Tex];
