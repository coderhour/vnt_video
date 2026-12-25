import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at as Z, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { CHIME, COL, Eq, FiveRow, KEYS, Lab, NEVER, OK, PillB, ROOT, RootCard, Show, TICK, Tiles, rt } from './parts';

// ============================================================ intro: five cards, level
export const Intro: SceneComponent = () => (
  <>
    <FiveRow y={330} instant />
    <Lab x={90} y={110} start={0} size={80} w={1700} align="center">Which one is on top?</Lab>
  </>
);

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => Z(scene, i, k);
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 100, width: 1740, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: 54, fontWeight: 700, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', }}>
        Five numbers: a, b, c, d, e. Which is the <span style={{ color: C.violet, fontWeight: 900 }}>largest</span>?
      </div>
      <Lab x={90} y={270} start={t(1, 0.6)} size={60} color={C.violet} w={600}>5 numbers</Lab>
      <FiveRow y={390} instant glow={(i) => (i < 3 ? t(2, 0.15 + 0.3 * i) : t(3, 0.1 + 0.4 * (i - 3)))} pulse={t(4, 0.2)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => Z(scene, i, k);
  const num = [2, 3, 5, 6, 7], idx = [2, 3, 4, 5, 6];
  const f = useCurrentFrame();
  const q = (n: number) => `\\sqrt[5]{6}${' \\times \\sqrt[5]{6}'.repeat(n - 1)}`;
  return (
    <>
      {[1, 2, 3, 4, 5].map((n) => (
        <Show key={n} from={t(0, 0.3 + 0.06 * n)} to={n < 5 ? t(0, 0.3 + 0.06 * (n + 1)) : undefined}>
          <Eq x={90} y={110} start={t(0, 0.3 + 0.06 * n)} tex={n < 5 ? q(n) : `${q(5)} = 6`} size={84} />
        </Show>
      ))}
      <FiveRow y={330} start={(i) => t(1, 0.02 + 0.02 * i)} />
      {KEYS.map((k, i) => {
        const go = ease(f, t(1, 0.15 + 0.07 * i), 12), gi = ease(f, t(1, 0.55 + 0.07 * i), 12);
        return (
          <div key={k}>
            {go > 0 && <div style={{ position: 'absolute', left: 90 + i * 350, top: 560, width: 300, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.ink, background: go > 0.5 ? C.primarySoft : C.card, borderRadius: 18, padding: '6px 0', opacity: go }}>under: {num[i]}</div>}
            {gi > 0 && <div style={{ position: 'absolute', left: 90 + i * 350, top: 660, width: 300, textAlign: 'center', fontSize: 52, fontWeight: 900, color: COL[k], background: C.card, border: `4px solid ${COL[k]}`, borderRadius: 18, padding: '6px 0', opacity: gi * (i === 0 ? 0.55 : 1) }}>index: {idx[i]}</div>}
          </div>
        );
      })}
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <FiveRow y={120} instant />
    <Lab x={90} y={480} start={0} size={56} color={C.violet} w={560}>Which is the largest?</Lab>
    <Countdown scene={scene} seconds={5} x={960} y={580} tick={TICK} />
  </>
);

// ============================================================ sol1-ab
export const Sol1AB: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => Z(scene, i, k);
  const f = useCurrentFrame();
  const bs = ease(f, t(5, 0.1), 14);
  return (
    <>
      <Show to={t(1, 0)}>
        <Eq x={400} y={130} start={t(0, 0.35)} tex="x < y \;\Rightarrow\; x^{n} < y^{n}" size={100} />
        <Lab x={400} y={310} start={t(0, 0.6)} size={56} color={C.muted} w={1000}>(for positive numbers x and y)</Lab>
        <Eq x={400} y={420} start={t(0, 0.75)} tex="2 < 3 \;\Rightarrow\; 2^{2} < 3^{2}" size={80} color={C.violet} />
      </Show>
      <Show from={t(1, 0)}>
        <RootCard k="a" x={90} y={135} start={t(1, 0)} />
        <RootCard k="b" x={450} y={135} start={t(1, 0.15)} ring={bs > 0 ? C.violet : undefined} glow={t(5, 0.1)} />
        <Show to={t(2, 0.85)}>
          <Eq x={900} y={130} start={t(1, 0.3)} tex="a^{\square} \qquad b^{\square}" size={100} />
        </Show>
        <Eq x={900} y={130} start={t(2, 0.85)} tex="a^{6} \qquad b^{6}" size={100} />
      </Show>
      <Show from={t(2, 0)} to={t(3, 0)}>
        <Eq x={90} y={330} start={t(2, 0.15)} tex="6 = 2 \times 3" size={64} color={COL.a} />
        <Eq x={450} y={330} start={t(2, 0.3)} tex="6 = 3 \times 2" size={64} color={COL.b} />
      </Show>
      <Show from={t(3, 0)} to={t(4, 0)}>
        <Tiles y0={390} n={6} g={2} letter="a" start={t(3, 0.02)} groupAt={t(3, 0.3)} resAt={t(3, 0.45)} res="2" />
        <Eq x={90} y={640} start={t(3, 0.6)} tex="a^{6} = 2^{3} = 8" size={90} color={COL.a} />
      </Show>
      <Show from={t(4, 0)}>
        <Tiles y0={390} n={6} g={3} letter="b" start={t(4, 0.02)} groupAt={t(4, 0.3)} resAt={t(4, 0.45)} res="3" />
        <Eq x={90} y={640} start={t(4, 0.6)} tex="b^{6} = 3^{2} = 9" size={90} color={COL.b} />
        <Eq x={1150} y={640} start={t(5, 0)} tex="9 > 8" size={100} />
        <Eq x={1150} y={500} start={t(5, 0)} tex="a^{6} = 8" size={64} color={COL.a} />
      </Show>
      <PillB x={720} y={660} start={t(5, 0.3)} color={COL.b}>b stays</PillB>
    </>
  );
};

// ============================================================ sol1-bc
export const Sol1BC: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => Z(scene, i, k);
  return (
    <>
      <RootCard k="b" x={90} y={135} />
      <RootCard k="c" x={450} y={135} start={t(0, 0.1)} glow={t(2, 0.9)} />
      <Eq x={900} y={130} start={t(0, 0.3)} tex="12 = 3 \times 4" size={100} />
      <Show from={t(1, 0)} to={t(2, 0)}>
        <Tiles y0={390} n={12} g={3} letter="b" start={t(1, 0.02)} groupAt={t(1, 0.25)} resAt={t(1, 0.4)} res="3" />
        <Eq x={90} y={640} start={t(1, 0.6)} tex="b^{12} = 3^{4} = 81" size={90} color={COL.b} />
      </Show>
      <Show from={t(2, 0)}>
        <Tiles y0={390} n={12} g={4} letter="c" start={t(2, 0.02)} groupAt={t(2, 0.25)} resAt={t(2, 0.4)} res="5" />
        <Eq x={90} y={640} start={t(2, 0.6)} tex="c^{12} = 5^{3} = 125" size={90} color={COL.c} />
        <Eq x={1100} y={650} start={t(2, 0.6)} tex="b^{12} = 81" size={72} color={C.muted} />
      </Show>
      <PillB x={1450} y={655} start={t(2, 0.85)} color={COL.c}>c stays</PillB>
    </>
  );
};

// ============================================================ sol1-de
export const Sol1DE: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => Z(scene, i, k);
  return (
    <>
      <RootCard k="c" x={90} y={135} start={0} instant glow={t(2, 0.9)} to={t(5, 0)} />
      <RootCard k="d" x={450} y={135} start={t(0, 0.1)} to={t(3, 0)} />
      <RootCard k="e" x={450} y={135} start={t(3, 0.1)} to={t(5, 0)} />
      <Show to={t(3, 0)}>
        <Eq x={900} y={130} start={t(0, 0.3)} tex="20 = 4 \times 5" size={100} />
      </Show>
      <Show from={t(1, 0)} to={t(2, 0)}>
        <Tiles y0={340} n={20} g={4} letter="c" start={t(1, 0.02)} groupAt={t(1, 0.3)} resAt={t(1, 0.4)} res="5" />
        <Eq x={90} y={620} start={t(1, 0.5)} tex="c^{20} = 5^{5} = 3125" size={90} color={COL.c} />
      </Show>
      <Show from={t(2, 0)} to={t(3, 0)}>
        <Tiles y0={340} n={20} g={5} letter="d" start={t(2, 0.02)} groupAt={t(2, 0.3)} resAt={t(2, 0.4)} res="6" />
        <Eq x={90} y={620} start={t(2, 0.5)} tex="d^{20} = 6^{4} = 1296" size={90} color={COL.d} />
        <Eq x={860} y={640} start={t(2, 0.6)} tex="c^{20} = 3125" size={72} color={C.muted} />
        <PillB x={90} y={770} start={t(2, 0.85)} color={COL.c}>c wins!</PillB>
      </Show>
      <Show from={t(3, 0)} to={t(5, 0)}>
        <Eq x={900} y={130} start={t(3, 0.3)} tex="c^{12} = 125" size={100} color={COL.c} />
      </Show>
      <Show from={t(4, 0)} to={t(5, 0)}>
        <Tiles y0={390} n={12} g={6} letter="e" start={t(4, 0.02)} groupAt={t(4, 0.25)} resAt={t(4, 0.4)} res="7" />
        <Eq x={90} y={640} start={t(4, 0.6)} tex="e^{12} = 7^{2} = 49" size={90} color={COL.e} />
      </Show>
      <Show from={t(5, 0)}>
        <FiveRow y={330} start={(i) => t(5, 0.05 + 0.03 * i)} dim={(i) => (i === 2 ? NEVER : t(6, 0.1))} mark={(i) => (i === 2 ? 'ok' : undefined)} markAt={t(6, 0.1)} />
        <Show to={t(6, 0)}>
          <Lab x={90} y={600} start={t(5, 0.3)} size={140} color={C.violet} w={1700} align="center">?</Lab>
        </Show>
        <Eq x={560} y={600} start={t(6, 0.05)} tex={`${rt(4, 5)}`} size={170} color={OK} />
        <Answer x={1500} y={700} value="C" start={t(6, 0.95)} chime={CHIME} />
      </Show>
    </>
  );
};
