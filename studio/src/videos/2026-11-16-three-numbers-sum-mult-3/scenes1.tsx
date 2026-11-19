import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Board, ChoiceRow, Chip, L, Label, Mk, Pieces, QuestionCard, TICK, sorted, tA, tB, tV, win, type Fx } from './parts';

const Q = { x: 110, y: 110, w: 1700, size: 50 };
const CHX = 470;
const CHY = 330;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const trap = L(scene, 1, 0.74);
  return (
    <>
      <QuestionCard {...Q} />
      <ChoiceRow x={CHX} y={CHY} marks={{ 2: { c: 'red', a: trap } }} />
      <Label x={955} y={435} w={800} align="center" size={50} color={C.red} start={L(scene, 1, 0.08)}>
        1/3 of all ways ≈ 73?
      </Label>
      <Board />
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [L(scene, 4, 0.14), L(scene, 4, 0.4), L(scene, 4, 0.62), L(scene, 5, 0.14), L(scene, 5, 0.6)];
  const fx: Record<number, Fx> = {};
  for (let k = 1; k <= 12; k++) fx[k] = { pulse: L(scene, 2, 0.74 + (k - 1) * 0.022) };
  return (
    <>
      <QuestionCard {...Q} hl={[L(scene, 2, 0.4), L(scene, 2, 0.72), L(scene, 3, 0.3), L(scene, 3, 0.62)]} />
      <ChoiceRow x={CHX} y={CHY} marks={Object.fromEntries(sh.map((t, i) => [i, { c: 'ink' as const, a: t, b: t + 40 }]))} />
      <Board fx={fx} />
    </>
  );
};

// ============================================================ asked
const QA = { x: 110, y: 100, w: 1700, size: 48 };
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e1 = L(scene, 2, 0);
  const e2 = L(scene, 3, 0);
  const lf = (t: number) => ({ ring: { c: C.ink, t }, lift: { t, end: e2, dy: -140 } });
  const fx: Record<number, Fx> = { 1: lf(L(scene, 1, 0.34)), 5: lf(L(scene, 1, 0.46)), 9: lf(L(scene, 1, 0.58)) };
  return (
    <>
      <QuestionCard {...QA} />
      <Board fx={fx} />
      <Chip x={150} y={286} start={L(scene, 1, 0.45)} end={e1} color={C.ink} size={54}>
        <Tex tex="\{1, 5, 9\}" size={54} />
      </Chip>
      <Chip x={520} y={286} start={L(scene, 1, 0.8)} end={e1} color={C.ink} size={54}>
        <Tex tex="\{9, 5, 1\}" size={54} />
      </Chip>
      <Label x={900} y={296} start={L(scene, 1, 0.88)} end={e1} color={C.muted} size={50}>
        = same pick
      </Label>
      <Pieces x={150} y={284} size={66} pieces={[{ tex: '1 + 5 + 9 = 15', t: L(scene, 2, 0.15) }]} />
      <Mk x={690} y={296} ok start={L(scene, 2, 0.4)} size={62} />
      <Label x={775} y={298} start={L(scene, 2, 0.5)} size={50}>
        multiple of 3
      </Label>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 710, display: 'flex', justifyContent: 'center', ...fadeUp(f, e2 + 4) }}>
        <div style={{ background: C.card, borderRadius: 28, padding: '14px 44px', fontSize: 54, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          count every pick with sum a multiple of 3
        </div>
      </div>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={110} w={1180} size={48} />
    <ChoiceRow x={110} y={430} size={52} gap={16} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ groups (Solution 1, part 1)
export const Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowY = 560 + 160 * ease(f, L(scene, 2, 0), 18);
  const t0 = [0.28, 0.38, 0.5, 0.62].map((t) => L(scene, 3, t));
  const t1 = [0.12, 0.2, 0.3, 0.4].map((t) => L(scene, 4, t));
  const t2 = [0.58, 0.66, 0.76, 0.86].map((t) => L(scene, 4, t));
  const fx: Record<number, Fx> = {};
  [3, 6, 9, 12].forEach((k, i) => (fx[k] = { move: t0[i] }));
  [1, 4, 7, 10].forEach((k, i) => (fx[k] = { move: t1[i] }));
  [2, 5, 8, 11].forEach((k, i) => (fx[k] = { move: t2[i] }));
  const rg = (k: number, t: number) => ({ ...fx[k], ring: { c: C.ink, t } });
  fx[1] = rg(1, L(scene, 6, 0.3));
  fx[5] = rg(5, L(scene, 6, 0.42));
  fx[9] = rg(9, L(scene, 6, 0.52));
  return (
    <>
      <Label x={960} y={400} w={1300} align="center" size={56} color={C.muted} start={L(scene, 1, 0.55)} end={L(scene, 2, 0)}>
        list them all? too many
      </Label>
      <Board
        rowY={rowY}
        fx={fx}
        hdr={[L(scene, 2, 0.55), L(scene, 2, 0.7), L(scene, 2, 0.85)]}
        badge={[L(scene, 5, 0.45), L(scene, 5, 0.55), L(scene, 5, 0.65)]}
      />
      <Chip x={900} y={160} start={L(scene, 2, 0.1)} color={C.ink} size={52}>
        ÷ 3 → remainder
      </Chip>
      <Pieces
        x={900}
        y={290}
        size={60}
        pieces={[
          { tex: `${tV('1')},\\ ${tA('5')},\\ ${tB('9')}`, t: L(scene, 6, 0.3) },
          { tex: '\\to', t: L(scene, 6, 0.5) },
          { tex: `\\text{remainders } ${tV('1')},\\ ${tA('2')},\\ ${tB('0')}`, t: L(scene, 6, 0.66) },
        ]}
      />
      <Pieces x={900} y={400} size={64} pieces={[{ tex: `${tV('1')} + ${tA('2')} + ${tB('0')} = 3`, t: L(scene, 7, 0.2) }]} />
      <Mk x={1375} y={412} ok start={L(scene, 7, 0.45)} size={60} />
      <Pieces x={900} y={510} size={64} pieces={[{ tex: `${tV('1')} + ${tA('5')} + ${tB('9')} = 15`, t: L(scene, 7, 0.7) }]} />
      <Mk x={1450} y={522} ok start={L(scene, 7, 0.85)} size={60} />
    </>
  );
};
void [win, sorted];
