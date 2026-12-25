import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { COL, SLUG } from './parts';
import { Asked, Intro, Question, S1A, S1Answer, S1B, S1C, S1Rule, S1Setup, Try1 } from './scenes1';
import { Recap, S2Size, S2Solve, S2When, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  's1-setup': S1Setup,
  's1-rule': S1Rule,
  's1-b': S1B,
  's1-a': S1A,
  's1-c': S1C,
  's1-answer': S1Answer,
  's2-size': S2Size,
  's2-solve': S2Solve,
  's2-when': S2When,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const Tile: React.FC<{ x: number; y: number; tex: string; color: string; r?: number }> = ({ x, y, tex, color, r = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 170, height: 170, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `9px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${r}deg)`, boxShadow: '0 6px 20px rgba(30,40,80,0.12)' }}>
    <Tex tex={tex} size={84} color={color} />
  </div>
);
/** Thumb: the three tiles above three slots, a "?" in the middle slot, swap arrows. No answer, no ticks. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Just', <span key="o" style={{ color: C.red }}>One</span>, 'Order?']}>
    <div style={{ position: 'relative', width: 620, height: 620 }}>
      <Tile x={10} y={60} tex="a^2" color={COL.a} r={-5} />
      <Tile x={225} y={40} tex="b^2" color={COL.b} />
      <Tile x={440} y={60} tex="c^2" color={COL.c} r={5} />
      <svg width={620} height={620} style={{ position: 'absolute', left: 0, top: 0 }} viewBox="0 0 620 620">
        <path d="M 95 300 Q 200 360 310 300" fill="none" stroke={C.muted} strokeWidth={9} strokeLinecap="round" />
        <path d="M 525 300 Q 420 360 310 300" fill="none" stroke={C.muted} strokeWidth={9} strokeLinecap="round" />
        {[10, 225, 440].map((x, i) => (
          <rect key={x} x={x + 4} y={420} width={162} height={162} rx={26} fill={i === 1 ? 'rgba(33,196,93,0.14)' : 'none'} stroke={i === 1 ? C.green : C.muted} strokeWidth={i === 1 ? 10 : 5} strokeDasharray={i === 1 ? undefined : '14 12'} />
        ))}
        <text x={310} y={535} textAnchor="middle" fontSize={130} fontWeight={900} fill={C.green}>?</text>
      </svg>
    </div>
  </ThumbFrame>
);
