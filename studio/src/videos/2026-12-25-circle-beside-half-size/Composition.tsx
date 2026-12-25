import { type SceneComponent, Explainer } from '../../lib/Explainer';
import type { Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { AMB, AMB_FILL, Base, Shade } from './fig';
import { SLUG, type Map2, PURPLE } from './parts';
import { Asked, Intro, Question, Solve, Touch1, Tri, Try1 } from './scenes1';
import { Recap, Sol2, Traps, Try2, VarAns, Variant } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-touch': Touch1,
  'sol1-tri': Tri,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: half circles (dark + violet "3") and an amber circle with a red "?". */
export const Thumb: React.FC = () => {
  const s = 48;
  const ox = 340, oy = 470;
  const R = 6 * s;
  const px = ox - 2 * s, py = oy - (8 / 3) * s;
  const mx = ox + 3 * s;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Same', <span key="w" style={{ color: C.red }}>size?</span>]}>
      <div style={{ position: 'relative', width: 690, height: 560 }}>
        <svg width={690} height={560} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={ox - 6.8 * s} y1={oy} x2={ox + 6.8 * s} y2={oy} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <path d={`M${ox - R} ${oy} A${R} ${R} 0 0 1 ${ox + R} ${oy}`} fill="rgba(51,51,51,0.05)" stroke={C.ink} strokeWidth={12} />
          <path d={`M${ox} ${oy} A${3 * s} ${3 * s} 0 0 1 ${ox + 6 * s} ${oy} Z`} fill="rgba(123,97,255,0.16)" stroke={PURPLE} strokeWidth={12} />
          <circle cx={px} cy={py} r={(8 / 3) * s} fill={AMB_FILL} stroke={AMB} strokeWidth={12} />
        </svg>
        <div style={{ position: 'absolute', left: mx - 40, top: oy - 110, width: 80, textAlign: 'center', fontSize: 80, fontWeight: 900, color: PURPLE }}>3</div>
        <div style={{ position: 'absolute', left: px - 80, top: py - 56, width: 160, textAlign: 'center', fontSize: 108, fontWeight: 900, color: C.red }}>?</div>
      </div>
    </ThumbFrame>
  );
};
void Base; void Shade;
