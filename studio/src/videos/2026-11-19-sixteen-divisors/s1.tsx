import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Countdown } from '../../lib/PauseCard';
import { type Scene } from '../../lib/Explainer';
import {
  A, C, Card, ChoiceChips, DChip, ease, ShapeCard, SHAPES16, Slot, Strike, Tag, Tex, Tile, QText, RuleCard, TICK, V, OK, RED, PCOL, pc, T, lend, nextStart, spread, wf,
} from './parts';

type SC = React.FC<{ scene: Scene }>;

// ---------------------------------------------------------------- intro
export const Intro: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tSix = wf(s, 0, 'just sixteen');
  const tBig = wf(s, 0, 'giant');
  return (
    <>
      <A at={0} x={160} y={140}>
        <Tex tex={T`${T`\textcolor{#3c83f6}{2}`}^{15}`} size={190} />
      </A>
      <div style={{ position: 'absolute', left: 255, top: 430, display: 'flex', gap: 10 }}>
        {Array.from({ length: 15 }, (_, k) => {
          const p = ease(f, 8 + k * 3, 8);
          return <div key={k} style={{ opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}><Tile p={2} size={84} /></div>;
        })}
      </div>
      <A at={tBig} x={255} y={600}><Tag color={RED} size={90}>giant</Tag></A>
      <A at={tSix} x={720} y={600}><Tag size={90}>16 divisors</Tag></A>
    </>
  );
};

// ---------------------------------------------------------------- question
export const Question: SC = ({ scene: s }) => {
  const mark1 = wf(s, 1, 'smallest');
  const mark2 = wf(s, 1, 'exactly sixteen');
  const pulses = [wf(s, 2, 'choice a'), wf(s, 2, 'b is'), wf(s, 2, 'c is'), wf(s, 3, 'd is'), wf(s, 3, 'e is')];
  return (
    <>
      <Card x={140} y={150} w={1640}>
        <A at={wf(s, 1, 'here')} x={0} y={0} style={{ position: 'relative', marginBottom: 14 }}><Tag size={42}>AMC 8-style</Tag></A>
        <div style={{ marginTop: -4 }}><QText size={66} marks={[mark1, mark2]} /></div>
      </Card>
      <ChoiceChips x={140} y={560} size={64} gap={28} pulses={pulses} />
    </>
  );
};

// ---------------------------------------------------------------- asked
export const Asked: SC = ({ scene: s }) => {
  const chips = ['1', '2', '3', '6'];
  const starts = [wf(s, 0, 'one,'), wf(s, 0, 'two,'), wf(s, 0, 'three and'), wf(s, 0, 'six.')];
  return (
    <>
      <Card x={140} y={140} w={1640} pad={24}>
        <QText size={46} />
        <div style={{ height: 76 }} />
      </Card>
      <ChoiceChips x={164} y={262} size={38} gap={20} />
      <A at={wf(s, 0, 'six has')} x={180} y={450}><Tex tex="6" size={150} /></A>
      <A at={wf(s, 0, 'four of them')} x={1130} y={462}><Tag size={56}>4 divisors</Tag></A>
      {chips.map((c, k) => (
        <A key={k} at={starts[k]} x={400 + k * 150} y={460}><DChip n={c} w={120} /></A>
      ))}
      <A at={wf(s, 0, 'four of them')} x={160} y={650} style={{ fontSize: 58, fontWeight: 900 }}>
        <span style={{ color: V }}>Goal:</span> the smallest number with exactly 16 divisors
      </A>
    </>
  );
};

// ---------------------------------------------------------------- pause card (shared)
export const PauseQ: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    {variant ? (
      <Card x={100} y={200} w={1100}>
        <div style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.3, whiteSpace: 'normal' }}>
          What is the smallest positive integer with exactly <span style={{ color: V, fontWeight: 900 }}>18</span> positive divisors?
        </div>
      </Card>
    ) : (
      <>
        <Card x={100} y={160} w={1100}>
          <QText size={56} />
        </Card>
        <ChoiceChips x={100} y={470} size={44} gap={16} />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1530} y={580} tick={TICK} />
  </>
);
export const Try1: SC = ({ scene: s }) => <PauseQ scene={s} />;
export const Try2: SC = ({ scene: s }) => <PauseQ scene={s} variant />;

// ---------------------------------------------------------------- sol1-recipe
export const Recipe: SC = ({ scene: s }) => {
  const divs = ['1', '2', '3', '4', '6', '8', '12', '24'];
  const d0 = wf(s, 1, 'one, two');
  const d1 = wf(s, 1, 'twenty-four.');
  const t0 = wf(s, 2, 'two times two');
  const t1 = wf(s, 2, 'three');
  const tileAt = [t0, spread(t0, t1, 1, 3), spread(t0, t1, 2, 3), t1];
  const ex = [wf(s, 3, 'zero'), wf(s, 3, 'one,'), wf(s, 3, 'two or'), wf(s, 3, 'three of')];
  return (
    <>
      {[1, 2, 3, 4, 5].map((k) => (
        <A key={k} at={wf(s, 0, 'checking') + k * 7} out={wf(s, 0, 'twenty-four', true) - 12} x={160 + k * 110} y={400} style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>{k}</A>
      ))}
      <A at={wf(s, 0, 'twenty-four', true) - 8} x={160} y={140}><Tex tex="24" size={130} /></A>
      {divs.map((d, k) => (
        <A key={k} at={spread(d0, d1, k, divs.length)} x={160 + k * 126} y={330}><DChip n={d} w={110} /></A>
      ))}
      <A at={wf(s, 1, 'eight in all')} x={1200} y={332}><Tag color={OK} size={52}>8 divisors</Tag></A>
      <A at={t0 - 10} x={150} y={472}><Tex tex={T`24 =`} size={84} /></A>
      {tileAt.map((a, k) => (
        <A key={k} at={a} x={420 + k * 125} y={460}><Tile p={k < 3 ? 2 : 3} size={100} /></A>
      ))}
      {ex.map((a, k) => (
        <A key={k} at={a} x={430 + k * 95} y={580} style={{ fontSize: 54, fontWeight: 900, color: PCOL[2] }}>{k}</A>
      ))}
      <A at={wf(s, 3, 'four options')} x={420} y={662}><Tag size={46}>4 options</Tag></A>
      <A at={wf(s, 3, 'in or out')} x={830} y={584} style={{ fontSize: 50, fontWeight: 900, color: PCOL[3] }}>out / in</A>
      <A at={wf(s, 3, 'two options')} x={830} y={662}><Tag size={46}>2 options</Tag></A>
      <A at={wf(s, 4, 'four times two')} x={1150} y={470}><Tex tex={T`${T`\textcolor{#7b61ff}{4}`} \times ${T`\textcolor{#7b61ff}{2}`} = 8`} size={84} /></A>
      <RuleCard at={wf(s, 4, 'the recipe')} />
      <A at={wf(s, 4, 'add one')} x={420} y={742}><Tex tex={T`3 + 1 = 4`} size={52} /></A>
      <A at={wf(s, 4, 'add one')} x={830} y={742}><Tex tex={T`1 + 1 = 2`} size={52} /></A>
    </>
  );
};

// ---------------------------------------------------------------- sol1-shapes
export const Shapes: SC = ({ scene: s }) => {
  const c = [0, wf(s, 1, 'sixteen alone'), wf(s, 1, 'eight times two'), wf(s, 1, 'four times four'), wf(s, 2, 'four times two'), wf(s, 2, 'two times two times two')];
  const cardAt = [c[1], c[2], c[3], c[4], c[5]];
  return (
    <>
      <RuleCard at={-100} />
      <A at={0} x={160} y={140}><Tex tex={T`\square \times \square \times \cdots = 16`} size={76} /></A>
      <A at={wf(s, 0, 'one of those')} x={160} y={238} style={{ fontSize: 42, fontWeight: 800, color: V }}>one plus-one number per prime</A>
      {cardAt.map((a, k) => <ShapeCard key={k} arr={SHAPES16} i={k} at={a} y={330} />)}
      <A at={wf(s, 1, 'two or bigger')} x={165} y={470} style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>each number is 2 or more</A>
      <A at={wf(s, 2, 'five shapes')} x={165} y={600}><Tag size={60}>5 shapes</Tag></A>
    </>
  );
};

// ---------------------------------------------------------------- sol1-build
const WORK_Y = 560;
const Val: React.FC<{ i: number; at: number; children: React.ReactNode }> = ({ i, at, children }) => {
  const x = [165, 385, 675, 965, 1355][i];
  const w = SHAPES16[i][1];
  return <A at={at} x={x} y={454} w={w} style={{ textAlign: 'center', display: 'flex', justifyContent: 'center' }}>{children}</A>;
};
const num = (t: string, color: string = C.ink) => <span style={{ fontSize: 60, fontWeight: 900, color }}>{t}</span>;

export const Build: SC = ({ scene: s }) => {
  const E = (i: number) => nextStart(s, i) - 4;
  return (
    <>
      <RuleCard at={-100} />
      {SHAPES16.map((_, k) => <ShapeCard key={k} arr={SHAPES16} i={k} at={-100} y={330} />)}

      {/* L0: sixteen alone */}
      <A at={wf(s, 0, 'sixteen alone')} out={E(0)} x={160} y={WORK_Y}><Tex tex={T`${T`\textcolor{#3c83f6}{2}`}^{15}`} size={120} /></A>
      <A at={wf(s, 0, 'giant')} out={E(0)} x={560} y={WORK_Y + 30}><Tag color={RED} size={54}>giant</Tag></A>
      <Val i={0} at={wf(s, 0, 'giant')}><Tex tex={T`${T`\textcolor{#3c83f6}{2}`}^{15}`} size={60} /></Val>

      {/* L1: eight times two */}
      <A at={wf(s, 1, 'eight times two')} out={E(1)} x={160} y={WORK_Y}><Slot size={110} /></A>
      <A at={wf(s, 1, 'eight times two')} out={E(1)} x={340} y={WORK_Y}><Slot size={110} /></A>
      <A at={wf(s, 1, 'one prime seven')} out={E(1)} x={140} y={WORK_Y + 126} style={{ fontSize: 48, fontWeight: 900, color: V }}>7 times</A>
      <A at={wf(s, 1, 'another prime once')} out={E(1)} x={360} y={WORK_Y + 126} style={{ fontSize: 48, fontWeight: 900, color: V }}>once</A>
      <A at={wf(s, 1, 'two and three')} out={E(1)} x={160} y={WORK_Y}><Tile p={2} size={110} /></A>
      <A at={wf(s, 1, 'two and three')} out={E(1)} x={340} y={WORK_Y}><Tile p={3} size={110} /></A>
      <A at={wf(s, 1, 'smallest primes')} out={E(1)} x={560} y={WORK_Y + 30} style={{ fontSize: 50, fontWeight: 800 }}>smallest primes: 2, 3</A>

      {/* L2: 2^7 x 3 */}
      <A at={wf(s, 2, 'two to the seventh')} x={160} y={WORK_Y} out={nextStart(s, 2) - 4}><Tex tex={T`${pc(2)}^7 = 128`} size={78} /></A>
      <A at={wf(s, 2, 'times three')} x={160} y={WORK_Y + 110} out={nextStart(s, 2) - 4}><Tex tex={T`128 \times ${pc(3)} \phantom{= 384}`} size={78} /></A>
      <A at={wf(s, 2, 'three hundred') - 4} x={160} y={WORK_Y + 110} out={nextStart(s, 2) - 4}><Tex tex={T`\phantom{128 \times 3} = 384`} size={78} /></A>
      <Val i={1} at={lend(s, 2) - 30}>{num('384')}</Val>

      {/* L3: 4 x 4 */}
      <A at={wf(s, 3, 'two cubed')} out={E(3)} x={160} y={WORK_Y}><Tex tex={T`${pc(2)}^3 \times ${pc(3)}^3`} size={78} /></A>
      <A at={wf(s, 3, 'eight times')} out={E(3)} x={160} y={WORK_Y + 110}><Tex tex={T`= 8 \times 27 \phantom{= 216}`} size={78} /></A>
      <A at={wf(s, 3, 'two hundred') - 4} out={E(3)} x={160} y={WORK_Y + 110}><Tex tex={T`\phantom{= 8 \times 27} = 216`} size={78} /></A>
      <Val i={2} at={lend(s, 3) - 24}>{num('216')}</Val>

      {/* L4: 4 x 2 x 2 */}
      {[0, 1, 2].map((k) => (
        <A key={k} at={wf(s, 4, 'one prime three') + k * 6} out={E(4)} x={160 + k * 120} y={WORK_Y}><Tile p={2} size={100} /></A>
      ))}
      <A at={wf(s, 4, 'two more primes')} out={E(4)} x={520} y={WORK_Y}><Tile p={3} size={100} /></A>
      <A at={wf(s, 4, 'once each')} out={E(4)} x={640} y={WORK_Y}><Tile p={5} size={100} /></A>
      <A at={wf(s, 4, 'one prime three')} out={E(4)} x={160} y={WORK_Y + 118} style={{ fontSize: 46, fontWeight: 900, color: V }}>3 times</A>
      <A at={wf(s, 4, 'two more primes')} out={E(4)} x={520} y={WORK_Y + 118} style={{ fontSize: 46, fontWeight: 900, color: V }}>once, once</A>

      {/* L5: 120 */}
      <A at={wf(s, 5, 'two cubed')} out={E(5)} x={160} y={WORK_Y}><Tex tex={T`${pc(2)}^3 \times ${pc(3)} \times ${pc(5)}`} size={78} /></A>
      <A at={wf(s, 5, 'eight times')} out={E(5)} x={160} y={WORK_Y + 110}><Tex tex={T`= 8 \times 15 \phantom{= 120}`} size={78} /></A>
      <A at={wf(s, 5, 'one hundred') - 4} out={E(5)} x={160} y={WORK_Y + 110}><Tex tex={T`\phantom{= 8 \times 15} = 120`} size={78} /></A>
      <Val i={3} at={lend(s, 5) - 24}>{num('120')}</Val>

      {/* L6: 210 */}
      {[2, 3, 5, 7].map((p, k) => (
        <A key={p} at={wf(s, 6, 'four different primes') + k * 6} x={160 + k * 120} y={WORK_Y}><Tile p={p} size={100} /></A>
      ))}
      <A at={wf(s, 6, 'the four smallest')} x={160} y={WORK_Y + 118}><Tex tex={T`${pc(2)} \times ${pc(3)} \times ${pc(5)} \times ${pc(7)} = 210`} size={78} /></A>
      <Val i={4} at={lend(s, 6) - 24}>{num('210')}</Val>
    </>
  );
};

export { Strike, DChip, Tag };
