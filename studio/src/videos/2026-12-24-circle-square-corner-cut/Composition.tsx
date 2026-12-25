import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { AMBER, AMBER_D, G, SLUG } from './parts';
import { Asked, Intro, Perimeter, Question, Tangents, Try1 } from './scenes1';
import { Recap, Sol2, Square, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-tangents': Tangents,
  'sol1-perimeter': Perimeter,
  'sol1-square': Square,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the figure to scale, 20 and 9 labelled, a red "?" aimed at the triangle. No 10, no choices. */
export const Thumb: React.FC = () => {
  const s = 24, ox = 330, oy = 350;
  const p = (q: [number, number]) => `${ox + q[0] * s},${oy - q[1] * s}`;
  const n = G.P[0] * 0 + 0;
  void n;
  const nx = ox + (5.65 - 2.2 * (G.b / 9) * 1.0) * s - 0, ny = oy - (8.85 - 2.2 * (G.a / 9)) * s;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Corner</span>, <span key="b" style={{ color: C.red }}>area?</span>]}>
      <svg width={660} height={700} style={{ overflow: 'visible' }}>
        <rect x={ox - 10 * s} y={oy - 10 * s} width={20 * s} height={20 * s} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        <circle cx={ox} cy={oy} r={10 * s} fill="none" stroke="#3c83f6" strokeWidth={9} />
        <polygon points={`${p(G.P)} ${p(G.Q)} ${p(G.C)}`} fill={AMBER} stroke={AMBER_D} strokeWidth={9} strokeLinejoin="round" />
        <text x={ox} y={oy + 10 * s + 62} textAnchor="middle" fontSize={68} fontWeight={900} fill={C.ink}>20</text>
        <text x={nx} y={ny} textAnchor="middle" dominantBaseline="central" fontSize={84} fontWeight={900} fill={C.ink} stroke="#fff" strokeWidth={12} paintOrder="stroke">9</text>
        <g transform={`translate(${ox + 6.5 * s},${oy - 10 * s - 62})`}>
          <circle r={36} fill="#fff" stroke={C.red} strokeWidth={9} />
          <text y={14} textAnchor="middle" fontSize={56} fontWeight={900} fill={C.red}>?</text>
        </g>
        <path d={`M${ox + 6.5 * s + 6},${oy - 10 * s - 22} L${ox + 7.8 * s},${oy - 9.6 * s}`} stroke={C.red} strokeWidth={9} strokeLinecap="round" markerEnd="url(#ah)" />
        <defs>
          <marker id="ah" markerWidth="3" markerHeight="3" refX="1.5" refY="1.5" orient="auto"><path d="M0,0 L3,1.5 L0,3 z" fill={C.red} /></marker>
        </defs>
      </svg>
    </ThumbFrame>
  );
};
