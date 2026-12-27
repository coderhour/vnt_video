import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Fig, PAR, SLUG } from './parts';
import { Asked, Intro, Question, Try1 } from './scenes1';
import { Big, Combine, Count, Mirror, Small, Table, Zoom } from './scenes2';
import { End, Recap, Setup, Tests, Traps, Try2, Variant, VariantSol } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-mirror': Mirror,
  'sol1-combine': Combine,
  'sol1-table': Table,
  'sol1-small': Small,
  'sol1-zoom': Zoom,
  'sol1-big': Big,
  'sol1-count': Count,
  'sol2-setup': Setup,
  'sol2-tests': Tests,
  'sol2-end': End,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: r = 3 circle + parabola, cropped to y -5..4, a red ring on the "touch" and a "?". No dots, no radius, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Just</span>, <span key="b" style={{ color: C.red, fontSize: 88, whiteSpace: 'nowrap' }}>Touching?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: -1260, top: -170 }}>
        <div style={{ position: 'absolute', width: 1920, height: 1080 }}>
          <Fig id="th" cx={1590} cy={366} s={44} ymin={-9.6} ymax={4} xl={4.6} axes={false} sw={14} circles={[{ r: 3 }]}>
            {(m) => (
              <>
                <circle cx={m.X(3)} cy={m.Y(-0.5)} r={50} fill="none" stroke={C.red} strokeWidth={11} />
                <circle cx={m.X(3) + 52} cy={m.Y(-0.5) - 100} r={42} fill={C.red} />
                <text x={m.X(3) + 52} y={m.Y(-0.5) - 100} fontSize={64} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">?</text>
              </>
            )}
          </Fig>
        </div>
      </div>
    </div>
  </ThumbFrame>
);
void PAR;
