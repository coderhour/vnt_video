import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { DieFace, SLUG } from './parts';
import { Asked, Intro, Question, SolAdd, SolGaps, SolWays, Try1 } from './scenes1';
import { Recap, Sol2Back, Sol2Finish, Sol2Small, Sol2Why, Traps, Try2, VariantA, VariantQ } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-ways': SolWays,
  'sol1-gaps': SolGaps,
  'sol1-add': SolAdd,
  'sol2-back': Sol2Back,
  'sol2-small': Sol2Small,
  'sol2-why': Sol2Why,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const TK = (k: number) => 60 + 100 * (k - 3);
/** Thumb: tiles 3-8, a token on 4, neutral violet arcs to 6 and 7, a die. Nothing hints which is easier. */
export const Thumb: React.FC = () => {
  const B = 290;
  const arc = (a: number, b: number, h: number, col: string, roll: number) => (
    <g>
      <path d={`M ${TK(a)} ${B} Q ${(TK(a) + TK(b)) / 2} ${B - 2 * h} ${TK(b)} ${B}`} fill="none" stroke={col} strokeWidth={14} strokeLinecap="round" />
      <rect x={(TK(a) + TK(b)) / 2 - 30} y={B - h - 30} width={60} height={60} rx={14} fill="#fff" stroke={col} strokeWidth={6} />
      <text x={(TK(a) + TK(b)) / 2} y={B - h + 16} textAnchor="middle" fontSize={44} fontWeight={900} fill={col}>{roll}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Land or', <span key="s" style={{ color: C.red }}>Skip?</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620">
        {[3, 4, 5, 6, 7, 8].map((k) => {
          const hl = k === 6 || k === 7;
          const col = hl ? C.violet : C.line;
          return (
            <g key={k}>
              <rect x={TK(k) - 46} y={370} width={92} height={110} rx={20} fill={hl ? 'rgba(124,92,255,0.14)' : '#fff'} stroke={col} strokeWidth={hl ? 8 : 4} />
              <text x={TK(k)} y={445} textAnchor="middle" fontSize={64} fontWeight={900} fill={hl ? C.violet : C.muted}>{k}</text>
            </g>
          );
        })}
        {arc(4, 7, 115, C.violet, 3)}
        {arc(4, 6, 45, C.violet, 2)}
        <circle cx={TK(4)} cy={B + 30} r={30} fill={C.violet} stroke="#fff" strokeWidth={6} />
        <DieFace cx={90} cy={110} s={120} v={3} />
      </svg>
    </ThumbFrame>
  );
};
