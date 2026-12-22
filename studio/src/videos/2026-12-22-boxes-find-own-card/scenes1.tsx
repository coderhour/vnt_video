import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { BoxRow, type BoxSt, Card, ChoicePills, EX, Fade, Jump, L, Lbl, NEVER, SwapArc, TICK, win } from './parts';

const GOODS = [1, 2, 5]; // example placement: box 2 (home), boxes 3 and 6 (swap), 0-based

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bob = Math.sin((f / 30) * Math.PI * 2) * 6;
  const boxes: BoxSt[] = range(8).map(() => ({}));
  return (
    <>
      <BoxRow boxes={boxes} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {range(10).map((i) => (
          <rect key={i} x={1054 + i * 50} y={385} width={40} height={40} rx={7} fill="#fff" stroke="#c9cfdd" strokeWidth={4} opacity={ease(f, 6 + i * 2, 10) * (0.8 - i * 0.07)} />
        ))}
      </svg>
      <Lbl x={1560} y={380} start={L(scene, 0, 0.3)} size={52} color={C.muted} w={340}>… 8,000,000</Lbl>
      <Lbl x={580} y={200 + bob} w={200} align="center" size={120} start={4} color={C.violet} weight={900}>?</Lbl>
      <Lbl x={960} y={590} w={1600} align="center" size={96} start={L(scene, 0, 0.25)}>8 boxes or 8 million</Lbl>
      <Lbl x={960} y={730} w={1600} align="center" size={78} start={L(scene, 0, 0.6)} color={C.violet}>same average?</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const boxes: BoxSt[] = range(8).map((i) => ({ dropT: L(scene, 1, 0.12 + i * 0.085), dropN: EX[i], cards: [], appT: 0 }));
  boxes[2].cards = [{ n: 6, openT: L(scene, 2, 0.5) }];
  boxes[5].cards = [{ n: 3, openT: L(scene, 3, 0.4) }];
  boxes[2].goodT = L(scene, 3, 0.78);
  boxes[1].cards = [{ n: 2, openT: L(scene, 4, 0.1) }];
  boxes[1].goodT = L(scene, 4, 0.42);
  const f = useCurrentFrame();
  const hl = (a: number, b: number) => `rgba(123,97,255,${(0.14 * win(f, a, b)).toFixed(3)})`;
  const t = [L(scene, 6, 0.2), L(scene, 6, 0.32), L(scene, 6, 0.44), L(scene, 6, 0.56), L(scene, 6, 0.68)];
  return (
    <>
      <BoxRow boxes={boxes} />
      <Jump a={2} b={5} start={L(scene, 3, 0.1)} toCard />
      <Card x={1050} y={100} w={830} size={40} start={L(scene, 0, 0.2)}>
        <div style={{ background: hl(L(scene, 0, 0.2), L(scene, 2, 0.05)) }}>8 boxes, numbered 1 to 8. Cards 1 to 8 go in at random, one per box.</div>
        <div style={{ marginTop: 14, background: hl(L(scene, 2, 0.05), L(scene, 4, 0.05)) }}>Box <i>k</i> is good if: open box <i>k</i>, read its card, then open the box with that number and find card <i>k</i> there.</div>
        <div style={{ marginTop: 14, background: hl(L(scene, 4, 0.05), L(scene, 6, 0)) }}>A box holding its own card is good. <b style={{ background: C.primarySoft, borderRadius: 8, padding: '0 6px' }}>Expected number of good boxes?</b></div>
      </Card>
      <Lbl x={150} y={500} start={L(scene, 3, 0.45)} size={44} color={C.muted} w={800}>box 3 holds card 6 → open box 6</Lbl>
      <ChoicePills x={150} y={700} start={(i) => t[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const boxes: BoxSt[] = range(8).map(() => ({}));
  boxes[2].cards = [{ n: 6, openT: L(scene, 0, 0.3) }];
  boxes[5].cards = [{ n: 3, openT: L(scene, 0, 0.72) }];
  boxes[2].goodT = boxes[5].goodT = L(scene, 1, 0.72);
  return (
    <>
      <BoxRow boxes={boxes} />
      <Jump a={2} b={5} start={L(scene, 0, 0.5)} toCard />
      <SwapArc a={2} b={5} start={L(scene, 1, 0.58)} />
      <Card x={1050} y={110} w={830} size={46} start={L(scene, 0, 0.1)}>① open box <i>k</i></Card>
      <Card x={1050} y={240} w={830} size={46} start={L(scene, 0, 0.5)}>② open the box its card names</Card>
      <Card x={1050} y={400} w={830} size={44} start={L(scene, 2, 0.05)} color={C.violet}>
        Expected = the average number of good boxes over every placement
      </Card>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={110} y={110} w={1180} size={42} start={0}>
      Cards 1 to 8 go into boxes 1 to 8 at random. Box <i>k</i> is good if opening box <i>k</i>, then the box its card names, shows card <i>k</i>.
      <div style={{ marginTop: 10 }}><b>Expected number of good boxes?</b></div>
    </Card>
    <ChoicePills x={110} y={520} start={() => 0} always size={44} gap={16} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);
void [win, GOODS];
