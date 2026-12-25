import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Countdown } from '../../lib/PauseCard';
import { type Scene } from '../../lib/Explainer';
import {
  A, C, Card, ChoiceChips, DChip, ease, ShapeCard, SHAPES30, Slot, Strike, Tag, Tex, Tile, QText, RuleCard, TICK, V, OK, RED, PCOL, pc, T, nextStart, spread, wf, lend, PINK, cardX,
} from './parts';

type SC = React.FC<{ scene: Scene }>;

// ---------------------------------------------------------------- intro
export const Intro: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tSix = wf(s, 0, 'six');
  const tDiv = wf(s, 0, 'four divisors');
  const tBox = wf(s, 0, 'which number');
  return (
    <>
      <A at={tSix - 4} x={180} y={200} w={520} style={{ textAlign: 'center' }}><Tex tex="6" size={220} /></A>
      {['1', '2', '3', '6'].map((d, k) => (
        <A key={d} at={tDiv + k * 5} x={180 + k * 134} y={540}><DChip n={d} w={118} /></A>
      ))}
      {Array.from({ length: 30 }, (_, k) => {
        const a = (k / 30) * Math.PI * 2 - Math.PI / 2;
        const p = ease(f, tBox + k, 8);
        return <div key={k} style={{ position: 'absolute', left: 1330 + Math.cos(a) * 310 - 25, top: 470 + Math.sin(a) * 310 - 25, width: 50, height: 50, borderRadius: '50%', background: C.card, border: `5px solid ${V}`, boxSizing: 'border-box', opacity: p }} />;
      })}
      <A at={tBox} x={1180} y={360}>
        <div style={{ width: 300, height: 220, borderRadius: 36, background: C.violetSoft, border: `8px solid ${V}`, color: V, fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>?</div>
      </A>
    </>
  );
};

// ---------------------------------------------------------------- question
export const Question: SC = ({ scene: s }) => {
  const mark1 = wf(s, 1, 'smallest');
  const mark2 = wf(s, 1, 'exactly thirty');
  const pulses = [wf(s, 2, 'choice a'), wf(s, 2, 'b is'), wf(s, 2, 'c is'), wf(s, 3, 'd is'), wf(s, 3, 'e is')];
  return (
    <>
      <Card x={140} y={150} w={1640}>
        <A at={-100} x={0} y={0} style={{ position: 'relative', marginBottom: 14 }}><Tag size={48}>AMC 8-style</Tag></A>
        <div style={{ marginTop: -4 }}><QText size={66} marks={[mark1, mark2]} /></div>
      </Card>
      <ChoiceChips x={140} y={560} size={64} gap={28} pulses={pulses} />
    </>
  );
};

// ---------------------------------------------------------------- asked
export const Asked: SC = ({ scene: s }) => {
  const chips = ['1', '2', '3', '6'];
  const starts = [wf(s, 0, 'one two'), wf(s, 0, 'two three'), wf(s, 0, 'three and'), wf(s, 0, 'and six') + 6];
  return (
    <>
      <Card x={140} y={125} w={1640} pad={24}>
        <QText size={52} />
      </Card>
      <ChoiceChips x={140} y={326} size={52} gap={24} />
      <A at={wf(s, 0, 'six has')} x={180} y={470}><Tex tex="6" size={150} /></A>
      <A at={wf(s, 0, 'four of them')} x={1130} y={532}><Tag size={56}>4 divisors</Tag></A>
      {chips.map((c, k) => (
        <A key={k} at={starts[k]} x={400 + k * 150} y={525}><DChip n={c} w={120} /></A>
      ))}
      <A at={wf(s, 0, 'four of them')} x={160} y={690} style={{ fontSize: 58, fontWeight: 900 }}>
        <span style={{ color: V }}>Goal:</span> the smallest number with exactly 30 divisors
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
        <ChoiceChips x={100} y={470} size={52} gap={14} />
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
  const d1 = wf(s, 1, 'and twenty-four');
  const t0 = wf(s, 2, 'two times two');
  const t1 = wf(s, 2, 'three');
  const tileAt = [t0, spread(t0, t1, 1, 3), spread(t0, t1, 2, 3), t1];
  const ex = [wf(s, 3, 'zero'), wf(s, 3, 'zero one') + 8, wf(s, 3, 'two or'), wf(s, 3, 'three of')];
  return (
    <>
      {[1, 2, 3, 4, 5].map((k) => (
        <A key={k} at={wf(s, 0, 'checking') + k * 7} out={wf(s, 0, 'twenty-four') + 6} x={160 + k * 110} y={400} style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>{k}</A>
      ))}
      <A at={wf(s, 0, 'twenty-four') + 10} x={160} y={140}><Tex tex="24" size={130} /></A>
      {divs.map((d, k) => (
        <A key={k} at={spread(d0, d1, k, divs.length)} x={160 + k * 126} y={330}><DChip n={d} w={110} /></A>
      ))}
      <A at={wf(s, 1, 'eight in all')} x={1200} y={340}><Tag color={OK} size={52}>8 divisors</Tag></A>
      <A at={t0 - 10} x={150} y={450}><Tex tex={T`24 =`} size={84} /></A>
      {tileAt.map((a, k) => (
        <A key={k} at={a} x={420 + k * 125} y={460}><Tile p={k < 3 ? 2 : 3} size={100} /></A>
      ))}
      {ex.map((a, k) => (
        <A key={k} at={a} x={430 + k * 95} y={580} style={{ fontSize: 54, fontWeight: 900, color: PCOL[2] }}>{k}</A>
      ))}
      <A at={wf(s, 3, 'four options')} x={420} y={662}><Tag size={48}>4 options</Tag></A>
      <A at={wf(s, 3, 'in or out')} x={830} y={584} style={{ fontSize: 50, fontWeight: 900, color: PCOL[3] }}>out / in</A>
      <A at={wf(s, 3, 'two options')} x={830} y={662}><Tag size={48}>2 options</Tag></A>
      <A at={wf(s, 4, 'four times two')} x={1150} y={470}><Tex tex={T`${T`\textcolor{#7b61ff}{4}`} \times ${T`\textcolor{#7b61ff}{2}`} = 8`} size={84} /></A>
      <RuleCard at={wf(s, 4, 'the recipe')} />
      <A at={wf(s, 4, 'add one')} x={420} y={742}><Tex tex={T`3 + 1 = 4`} size={56} /></A>
      <A at={wf(s, 4, 'add one')} x={830} y={742}><Tex tex={T`1 + 1 = 2`} size={56} /></A>
    </>
  );
};

// ---------------------------------------------------------------- sol1-shapes
export const Shapes: SC = ({ scene: s }) => {
  const cardAt = [wf(s, 1, 'thirty alone'), wf(s, 1, 'fifteen times two'), wf(s, 1, 'ten times three'), wf(s, 2, 'six times five'), wf(s, 2, 'five times three')];
  return (
    <>
      <RuleCard at={-100} />
      <A at={0} x={160} y={150}><Tex tex={T`\square \times \square \times \cdots = 30`} size={76} /></A>
      <A at={wf(s, 0, 'one of those')} x={160} y={260} style={{ fontSize: 48, fontWeight: 800, color: V }}>one plus-one number per prime</A>
      {cardAt.map((a, k) => <ShapeCard key={k} arr={SHAPES30} i={k} at={a} y={360} />)}
      <A at={wf(s, 1, 'two or bigger')} x={165} y={500} style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>each number is 2 or more</A>
      <A at={wf(s, 2, 'five shapes')} x={165} y={620}><Tag size={60}>5 shapes</Tag></A>
    </>
  );
};

// ---------------------------------------------------------------- sol1-build
const CARD_Y = 340;
const WORK_Y = 600;
const Val: React.FC<{ i: number; at: number; children: React.ReactNode }> = ({ i, at, children }) => (
  <A at={at} x={cardX(SHAPES30, i)} y={466} w={SHAPES30[i][1]} style={{ display: 'flex', justifyContent: 'center' }}>{children}</A>
);
const num = (t: string, color: string = C.ink) => <span style={{ fontSize: 60, fontWeight: 900, color }}>{t}</span>;
const Big: React.FC<{ at: number; out: number; x?: number; y?: number; size?: number; tex: string }> = ({ at, out, x = 160, y = WORK_Y, size = 96, tex }) => (
  <A at={at} out={out} x={x} y={y}><Tex tex={tex} size={size} /></A>
);

export const Build: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const E = (i: number) => (i === 6 ? s.frames + 20 : nextStart(s, i) - 4);
  const starts = [0, 1, 2, 3, 4, 5, 6].map((i) => s.lines[i].from);
  const line = starts.filter((t) => f >= t).length - 1;
  const active = [0, 0, 1, 1, 2, 3, 4][Math.max(0, line)];
  return (
    <>
      <RuleCard at={-100} />
      {SHAPES30.map((_, k) => <ShapeCard key={k} arr={SHAPES30} i={k} at={-100} y={CARD_Y} dim={k !== active} />)}

      {/* L0: thirty alone */}
      <A at={wf(s, 0, 'one more')} out={E(0)} x={160} y={WORK_Y} style={{ fontSize: 60, fontWeight: 900, color: V }}>shape number = power + 1</A>
      <Big at={wf(s, 0, 'a prime to')} out={E(0)} y={WORK_Y + 100} tex={T`p^{29}`} />

      {/* L1: 2^29 */}
      <Big at={wf(s, 1, 'two')} out={E(1)} size={120} tex={T`${pc(2)}^{29}`} />
      <A at={wf(s, 1, 'five hundred')} out={E(1)} x={470} y={WORK_Y + 40} style={{ fontSize: 60, fontWeight: 900 }}>over 500 million</A>
      <A at={wf(s, 1, 'giant')} out={E(1)} x={1030} y={WORK_Y + 34}><Tag color={RED} size={56}>giant</Tag></A>
      <Val i={0} at={wf(s, 1, 'giant')}><Tex tex={T`${pc(2)}^{29}`} size={60} /></Val>

      {/* L2: 15 x 2 */}
      <Big at={wf(s, 2, 'two to the')} out={E(2)} tex={T`${pc(2)}^{14} \times ${pc(3)}`} />
      <A at={wf(s, 2, 'forty-nine')} out={E(2)} x={620} y={WORK_Y + 30} style={{ fontSize: 60, fontWeight: 900 }}>over 49,000</A>
      <Val i={1} at={lend(s, 2) - 20}><Tex tex={T`${pc(2)}^{14} \times ${pc(3)}`} size={58} /></Val>

      {/* L3: big powers on small primes */}
      <A at={wf(s, 3, 'give big')} out={E(3)} x={160} y={WORK_Y}><Tag size={56}>big powers on small primes</Tag></A>
      <A at={wf(s, 3, 'three to')} out={E(3)} x={160} y={WORK_Y + 120}><Strike><Tex tex={T`${pc(3)}^{14} \times ${pc(2)}`} size={88} /></Strike></A>
      <A at={wf(s, 3, 'nine million')} out={E(3)} x={620} y={WORK_Y + 140} style={{ fontSize: 60, fontWeight: 900, color: RED }}>over 9 million</A>

      {/* L4: 10 x 3 */}
      <Big at={wf(s, 4, 'two to the')} out={E(4)} tex={T`${pc(2)}^9 \times ${pc(3)}^2`} />
      <Big at={wf(s, 4, 'four thousand')} out={E(4)} x={640} tex={T`= 4608`} />
      <Val i={2} at={lend(s, 4) - 20}>{num('4608')}</Val>

      {/* L5: 6 x 5 */}
      <Big at={wf(s, 5, 'two to the')} out={E(5)} tex={T`${pc(2)}^5 \times ${pc(3)}^4`} />
      <Big at={wf(s, 5, 'two thousand')} out={E(5)} x={640} tex={T`= 2592`} />
      <Val i={3} at={lend(s, 5) - 20}>{num('2592')}</Val>

      {/* L6: 5 x 3 x 2 */}
      <Big at={wf(s, 6, 'two to the')} out={E(6)} tex={T`${pc(2)}^4 \times ${pc(3)}^2 \times ${pc(5)}`} />
      <Big at={wf(s, 6, 'sixteen times')} out={E(6)} x={760} tex={T`= 16 \times 9 \times 5`} />
      <Val i={4} at={wf(s, 6, 'five times three')}>{num('?', C.muted)}</Val>
    </>
  );
};

export { DChip, Tag, PINK };
