import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG, Tile, k23 } from './parts';
import { Asked, Blocks, Intro, Peek, Question, Try1 } from './scenes1';
import { Overlap, Recap, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  blocks: Blocks,
  peek: Peek,
  overlap: Overlap,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: rows 1-2, the last block ending at 150 (ringed), and the next row as "?" placeholders. Never the answer. */
export const Thumb: React.FC = () => {
  const w = 94, h = 78, p = 104;
  const x0 = 24;
  const row = (n0: number, y: number) => [0, 1, 2, 3, 4, 5].map((c) => <Tile key={n0 + c} n={n0 + c} x={x0 + c * p} y={y} w={w} h={h} fs={46} kind={k23(n0 + c)} ring={n0 + c === 150 ? C.red : undefined} />);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Think it's</span>, <span key="b" style={{ color: C.red }}>150?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        {row(1, 40)}
        {row(7, 140)}
        <div style={{ position: 'absolute', left: x0 + 2 * p, top: 228, width: 2 * p, textAlign: 'center', fontSize: 60, fontWeight: 900, color: C.muted, lineHeight: 1 }}>⋮</div>
        {row(145, 300)}
        {[0, 1, 2, 3, 4, 5].map((c) => (
          <div key={c} style={{ position: 'absolute', left: x0 + c * p, top: 430, width: w, height: h, boxSizing: 'border-box', borderRadius: 14, border: `4px dashed ${C.muted}`, opacity: 0.6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, color: C.muted }}>?</div>
        ))}
      </div>
    </ThumbFrame>
  );
};
