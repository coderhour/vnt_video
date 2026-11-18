import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { board, Dart, FAV, Rc, RED, TOT } from './common';
import { SLUG } from './parts';
import { Intro, Proof1, Proof2, Says } from './s1';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Solve, Summary, Tips, Traps, Try3 } from './s3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  proof1: Proof1,
  proof2: Proof2,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the dart board (blue board, green inner square, darts). No example answers.
export const Thumb: React.FC = () => {
  const m = board(50, 600, 135);
  const darts: [number, number][] = [[1.8, 2.3], [0.6, 3.2], [2.4, 1.7], [3.5, 0.5], [3.3, 3.4]];
  return (
    <ThumbFrame
      chip="AMC 10 核心公式"
      lines={[
        <span key="a" style={{ fontSize: 80, fontFamily: ZH_FONT }}>概率</span>,
        <span key="b" style={{ color: FAV, fontFamily: ZH_FONT }}>= 面积？</span>,
      ]}
    >
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <Rc m={m} x0={0} y0={0} x1={4} y1={4} fill={TOT} fo={0.1} stroke={TOT} w={8} />
        <Rc m={m} x0={1} y0={1} x1={3} y1={3} fill={FAV} fo={0.5} stroke={FAV} w={7} />
        {darts.map((p, i) => <Dart key={i} p={m(p)} t={-99} s={1.6} />)}
      </svg>
    </ThumbFrame>
  );
};
void RED;
