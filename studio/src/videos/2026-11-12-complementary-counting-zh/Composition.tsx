import { Sequence } from 'remotion';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { EMPTY } from './figP';
import { BLU, GRN, SLUG, VIO } from './parts';
import { Formula, Intro, Proof1, Proof2, Says } from './s1';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Solve, Summary, Tips, Traps, Try3 } from './s3';

export { SLUG };

const BASE: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  formula: Formula,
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

// A scene split in two after a big reveal (the pause after it comes from the scene tail). The second scene re-renders the
// first one's component on the joined scene, shifted back in time, so the figure carries on exactly where it left off.
const CONT: Record<string, string> = { 'proof1-b': 'proof1', 'ex2-check': 'ex2-solve', 'ex3-check': 'ex3-solve' };
const join = (a: Scene, b: Scene): Scene => ({ ...a, frames: b.from + b.frames - a.from, lines: [...a.lines, ...b.lines.map((l) => ({ ...l, from: l.from + b.from - a.from }))] });

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => {
  if (!timeline) return null;
  const scenes: Record<string, SceneComponent> = { ...BASE };
  for (const [bId, aId] of Object.entries(CONT)) {
    const Comp = BASE[aId];
    scenes[bId] = ({ scene }) => {
      const a = timeline.scenes.find((s) => s.id === aId);
      if (!a) return null;
      return (
        <Sequence from={-(scene.from - a.from)} layout="none">
          <Comp scene={join(a, scene)} />
        </Sequence>
      );
    };
  }
  return <Explainer timeline={timeline} scenes={scenes} badge="AMC 10 核心公式" font={ZH_FONT} />;
};

// Thumbnail: the 5 x 5 grid (21 green, 4 empty violet cells), each empty cell with a violet arrow pulling it out.
const isBadC = (r: number, c: number) => EMPTY.some(([a, b]) => a === r && b === c);
const ARROWS: { r: number; c: number; dx: number; dy: number }[] = [
  { r: 0, c: 3, dx: 0, dy: -1 },
  { r: 1, c: 1, dx: -1, dy: 0 },
  { r: 3, c: 4, dx: 1, dy: 0 },
  { r: 4, c: 0, dx: -1, dy: 0 },
];
export const Thumb: React.FC = () => {
  const X0 = 80;
  const Y0 = 90;
  const U = 100;
  const arrow = (r: number, c: number, dx: number, dy: number) => {
    const cx = X0 + c * U + U / 2;
    const cy = Y0 + r * U + U / 2;
    const ex = cx + dx * 150;
    const ey = cy + dy * 110;
    const sx = cx + dx * 30;
    const sy = cy + dy * 30;
    const ang = Math.atan2(ey - sy, ex - sx);
    const h = (q: number) => `${ex - 30 * Math.cos(ang + q)} ${ey - 30 * Math.sin(ang + q)}`;
    return (
      <g key={`${r}${c}`} stroke={VIO} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={sx} y1={sy} x2={ex} y2={ey} />
        <path d={`M ${h(0.55)} L ${ex} ${ey} L ${h(-0.55)}`} />
      </g>
    );
  };
  return (
    <ThumbFrame chip="AMC 10 核心公式" lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>去数</span>, <span key="b" style={{ color: VIO, fontFamily: ZH_FONT }}>坏的！</span>]}>
      <svg viewBox="0 0 660 720" style={{ width: '100%', height: '100%' }}>
        {[0, 1, 2, 3, 4].flatMap((r) =>
          [0, 1, 2, 3, 4].map((c) =>
            isBadC(r, c) ? (
              <rect key={`${r}${c}`} x={X0 + c * U + 4} y={Y0 + r * U + 4} width={U - 8} height={U - 8} rx={10} fill="#fff" stroke={VIO} strokeWidth={7} />
            ) : (
              <rect key={`${r}${c}`} x={X0 + c * U + 4} y={Y0 + r * U + 4} width={U - 8} height={U - 8} rx={10} fill={GRN} opacity={0.88} />
            ),
          ),
        )}
        <rect x={X0} y={Y0} width={5 * U} height={5 * U} fill="none" stroke={BLU} strokeWidth={7} strokeLinejoin="round" />
        {ARROWS.map((a) => arrow(a.r, a.c, a.dx, a.dy))}
        <text x={330} y={680} fontFamily={ZH_FONT} fontSize={46} fontWeight={900} textAnchor="middle" fill={C.ink}>
          <tspan fill={GRN}>好的</tspan> = <tspan fill={BLU}>全部</tspan> − <tspan fill={VIO}>坏的</tspan>
        </text>
      </svg>
    </ThumbFrame>
  );
};
