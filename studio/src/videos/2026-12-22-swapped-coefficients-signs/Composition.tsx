import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A, B, GA, GB, RED, SLUG } from './parts';
import { Asked, Intro, Question, Signs, Solve, Try1 } from './scenes1';
import { Count, Sol2 } from './scenes2';
import { Recap, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-solve': Solve,
  'sol1-signs': Signs,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the two equations stacked with a and b trading places. No grid, no counts, no choices. */
const CW = 84; // glyph cell width
const cells = (first: string, second: string, rhs: string) => [first, 'x', '+', second, 'y', '=', rhs];
export const Thumb: React.FC = () => {
  const row = (l1: string, l2: string, rhs: string, y: number) => (
    <div style={{ position: 'absolute', left: 20, top: y, display: 'flex' }}>
      {cells(l1, l2, rhs).map((c, i) => (
        <div key={i} style={{ width: CW, textAlign: 'center' }}>
          <Tex tex={c === 'a' ? A : c === 'b' ? B : c} size={104} />
        </div>
      ))}
    </div>
  );
  const arc = (x1: number, y1: number, x2: number, y2: number, bend: number, col: string) => (
    <path d={`M${x1} ${y1} C${x1 + bend} ${y1 + 40} ${x2 - bend} ${y2 - 40} ${x2} ${y2}`} stroke={col} strokeWidth={9} fill="none" strokeLinecap="round" markerEnd={`url(#ah${col.slice(1)})`} />
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Never', <span key="n"><span style={{ color: RED }}>Negative</span>?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 600 }}>
        {row('a', 'b', '1', 70)}
        {row('b', 'a', '2', 290)}
        <svg style={{ position: 'absolute', left: 20, top: 0 }} width={640} height={600}>
          <defs>
            {[GA, GB].map((c) => (
              <marker key={c} id={`ah${c.slice(1)}`} markerWidth={4} markerHeight={4} refX={2.5} refY={2} orient="auto">
                <path d="M0 0 L4 2 L0 4 Z" fill={c} />
              </marker>
            ))}
          </defs>
          {arc(CW * 0.5, 205, CW * 3.5, 272, 0, GA)}
          {arc(CW * 3.5, 205, CW * 0.5, 272, 0, GB)}
        </svg>
        <div style={{ position: 'absolute', left: 20, top: 440, display: 'flex', gap: 22, alignItems: 'center' }}>
          <div style={{ background: C.card, border: `4px solid ${C.line}`, borderRadius: 999, padding: '6px 24px', fontSize: 38, fontWeight: 800, whiteSpace: 'nowrap' }}>
            1 ≤ <span style={{ color: GA }}>a</span>, <span style={{ color: GB }}>b</span> ≤ 20
          </div>
          <div style={{ background: C.amber, color: '#fff', borderRadius: 999, padding: '6px 24px', fontSize: 40, fontWeight: 900, whiteSpace: 'nowrap' }}>x, y ≥ 0 ?</div>
        </div>
      </div>
    </ThumbFrame>
  );
};
