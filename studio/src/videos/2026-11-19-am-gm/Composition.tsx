import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, AMc, A, Bq, BLU, Brace, GMc, SLUG, Stage } from './kit';
import { Pinwheel, mapper } from './pin';
import { Check, Fence, Hello, Intro, Method, Proof, Says } from './s1';
import { Ex2, Ex2Solve, Ex2Wrong, Try2 } from './s2';
import { Ex3, Ex3Solve, Ex3Wrong, Summary, Traps, Try3 } from './s3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  hello: Hello,
  says: Says,
  check: Check,
  fence: Fence,
  proof: Proof,
  method: Method,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  'ex2-wrong': Ex2Wrong,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  'ex3-wrong': Ex3Wrong,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Core Formula" /> : null;

// Thumbnail: the pinwheel (four tinted rectangles around the hole) with braces a / b and the formula under it. No example answers.
export const Thumb: React.FC = () => {
  const k = 80;
  const ox = 130;
  const oy = 105;
  const P = mapper(ox, oy, k);
  return (
    <ThumbFrame chip="AMC 10 Formula" lines={['Why', 'AM ≥ GM?']}>
      <div style={{ position: 'relative', width: 640, height: 640 }}>
        <svg width={640} height={640} viewBox="0 0 640 640" style={{ position: 'absolute', left: 0, top: 0 }}>
          <Pinwheel ox={ox} oy={oy} k={k} s={{ a: 3, hole: 1, neutral: 0, frame: 1, hideLabels: true }} />
          <Brace x0={P(0, 0)[0] + 3} x1={P(3, 0)[0] - 3} y={oy - 20} color={BLU} label="a" size={52} />
          <Brace x0={P(3, 0)[0] + 3} x1={P(4.8, 0)[0] - 3} y={oy - 20} color={AMB} label="b" size={52} />
        </svg>
        <div style={{ position: 'absolute', left: 0, width: 640, top: 500, display: 'flex', justifyContent: 'center' }}>
          <Tex tex={`${AMc(`\\dfrac{${A()}+${Bq()}}{2}`)} \\ge ${GMc(`\\sqrt{${A()}${Bq()}}`)}`} size={52} />
        </div>
      </div>
    </ThumbFrame>
  );
};
void [C, Stage];
