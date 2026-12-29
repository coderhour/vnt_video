import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Countdown } from '../../lib/PauseCard';
import { type Scene } from '../../lib/Explainer';
import {
  A, C, Card, ChoiceChips, DChip, ease, ShapeCard, SHAPES12, cardX, Strike, Tag, Tex, Tile, QText, RuleCard, TICK, V, OK, RED, PCOL, pc, T, nextStart, segStart, spread, wf, lineAt,
} from './parts';

type SC = React.FC<{ scene: Scene }>;

// ---------------------------------------------------------------- intro
export const Ring: React.FC<{ n: number; cx: number; cy: number; r: number; size: number; at: number; step?: number }> = ({ n, cx, cy, r, size, at, step = 2 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const a = (k / n) * Math.PI * 2 - Math.PI / 2;
        const p = ease(f, at + k * step, 8);
        return <div key={k} style={{ position: 'absolute', left: cx + Math.cos(a) * r - size / 2, top: cy + Math.sin(a) * r - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', background: C.card, border: `5px solid ${V}`, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }} />;
      })}
    </>
  );
};

export const Intro: SC = ({ scene: s }) => {
  const tTwo = wf(s, 0, 'two divisors');
  const tWhich = wf(s, 0, 'which');
  const t12 = wf(s, 0, 'twelve');
  return (
    <>
      <A at={0} x={200} y={250}><div style={{ width: 220, height: 220, borderRadius: 44, background: V, color: '#fff', fontSize: 140, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>7</div></A>
      <A at={tTwo} x={150} y={520}><DChip n="1" w={120} /></A>
      <A at={tTwo + 8} x={300} y={520}><DChip n="7" w={120} /></A>
      <A at={tTwo} x={150} y={660}><Tag size={56}>2 divisors</Tag></A>
      {[0, 1, 2, 3].map((k) => (
        <A key={k} at={tWhich + k * 6} x={620 + k * 260} y={270}><div style={{ width: 220, height: 220, borderRadius: 44, background: C.violetSoft, border: `6px dashed ${V}`, color: V, fontSize: 120, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>?</div></A>
      ))}
      <A at={t12} x={620} y={620}><Tag size={60}>12 divisors: which one first?</Tag></A>
    </>
  );
};

// ---------------------------------------------------------------- question
export const Question: SC = ({ scene: s }) => {
  const mark1 = wf(s, 1, 'multiple of seven');
  const mark2 = wf(s, 1, 'exactly twelve');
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
  const starts = [wf(s, 0, 'one two'), wf(s, 0, 'two three'), wf(s, 0, 'three and'), wf(s, 0, 'and six')];
  return (
    <>
      <Card x={140} y={140} w={1640} pad={24}>
        <QText size={48} />
        <div style={{ height: 110 }} />
      </Card>
      <ChoiceChips x={164} y={306} size={48} gap={20} />
      <A at={wf(s, 0, 'six has')} x={180} y={430}><Tex tex="6" size={150} /></A>
      <A at={wf(s, 0, 'four of them')} x={1130} y={490}><Tag size={56}>4 divisors</Tag></A>
      {chips.map((c, k) => (
        <A key={k} at={starts[k]} x={400 + k * 150} y={490}><DChip n={c} w={120} /></A>
      ))}
      <A at={wf(s, 1, 'exactly twelve')} x={160} y={690}><Tag size={56}>12 divisors</Tag></A>
      <A at={wf(s, 1, 'seven must')} x={620} y={690}><Tag size={56}>7 is one of them</Tag></A>
    </>
  );
};

// ---------------------------------------------------------------- pause card (shared)
export const PauseQ: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    {variant ? (
      <Card x={100} y={200} w={1100}>
        <div style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.3, whiteSpace: 'normal' }}>
          What is the smallest multiple of <span style={{ color: V, fontWeight: 900 }}>11</span> that has exactly <span style={{ color: V, fontWeight: 900 }}>8</span> positive divisors?
        </div>
      </Card>
    ) : (
      <>
        <Card x={100} y={160} w={1100}>
          <QText size={56} />
        </Card>
        <ChoiceChips x={100} y={530} size={52} gap={20} />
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
  const d1 = wf(s, 1, 'twenty four');
  const t0 = wf(s, 2, 'two times two');
  const t1 = wf(s, 2, 'three');
  const tileAt = [t0, spread(t0, t1, 1, 3), spread(t0, t1, 2, 3), t1];
  const ex = [wf(s, 3, 'zero'), wf(s, 3, 'one two'), wf(s, 3, 'two or'), wf(s, 3, 'three of')];
  return (
    <>
      {[1, 2, 3, 4, 5].map((k) => (
        <A key={k} at={wf(s, 0, 'checking') + k * 7} out={wf(s, 0, 'twenty-four') - 10} x={160 + k * 110} y={400} style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>{k}</A>
      ))}
      <A at={wf(s, 0, 'twenty-four')} x={160} y={140}><Tex tex="24" size={130} /></A>
      {divs.map((d, k) => (
        <A key={k} at={spread(d0, d1, k, divs.length)} x={160 + k * 126} y={330}><DChip n={d} w={110} /></A>
      ))}
      <A at={wf(s, 1, 'eight in all')} x={1200} y={332}><Tag color={OK} size={52}>8 divisors</Tag></A>
      <A at={t0 - 10} x={150} y={447}><Tex tex={T`24 =`} size={84} /></A>
      {tileAt.map((a, k) => (
        <A key={k} at={a} x={420 + k * 125} y={460}><Tile p={k < 3 ? 2 : 3} size={100} /></A>
      ))}
      {ex.map((a, k) => (
        <A key={k} at={a} x={430 + k * 95} y={580} style={{ fontSize: 54, fontWeight: 900, color: PCOL[2] }}>{k}</A>
      ))}
      <A at={wf(s, 3, 'four options')} x={420} y={662}><Tag size={48}>4 options</Tag></A>
      <A at={wf(s, 3, 'in or out')} x={830} y={584} style={{ fontSize: 50, fontWeight: 900, color: PCOL[3] }}>out / in</A>
      <A at={wf(s, 3, 'two options')} x={830} y={662}><Tag size={48}>2 options</Tag></A>
      <A at={wf(s, 4, 'four times two')} x={1150} y={445}><Tex tex={T`${T`\textcolor{#7b61ff}{4}`} \times ${T`\textcolor{#7b61ff}{2}`} \phantom{= 8}`} size={84} /></A>
      <A at={wf(s, 4, 'is eight')} x={1150} y={445}><Tex tex={T`\phantom{4 \times 2} = 8`} size={84} /></A>
      <RuleCard at={wf(s, 4, 'the recipe')} />
      <A at={wf(s, 4, 'add one')} x={420} y={742}><Tex tex={T`3 + 1 = 4`} size={56} /></A>
      <A at={wf(s, 4, 'add one')} x={830} y={742}><Tex tex={T`1 + 1 = 2`} size={56} /></A>
    </>
  );
};

// ---------------------------------------------------------------- sol1-shapes
export const Shapes: SC = ({ scene: s }) => {
  const cardAt = [wf(s, 1, 'twelve alone'), wf(s, 1, 'six times two'), wf(s, 1, 'four times three'), wf(s, 2, 'three times two')];
  return (
    <>
      <RuleCard at={-100} />
      <A at={wf(s, 0, 'to twelve')} x={160} y={140}><Tex tex={T`\square \times \square \times \cdots = 12`} size={76} /></A>
      <A at={wf(s, 0, 'one of those')} x={160} y={238} style={{ fontSize: 48, fontWeight: 800, color: V }}>one plus-one number per prime</A>
      {cardAt.map((a, k) => <ShapeCard key={k} arr={SHAPES12} i={k} at={a} y={330} />)}
      <A at={wf(s, 1, 'two or bigger')} x={165} y={470} style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>each number is 2 or more</A>
      <A at={wf(s, 2, 'four shapes')} x={165} y={600}><Tag size={60}>4 shapes</Tag></A>
    </>
  );
};

// ---------------------------------------------------------------- sol1-build
const WORK_Y = 580;
const Val: React.FC<{ i: number; at: number; children: React.ReactNode }> = ({ i, at, children }) => (
  <A at={at} x={cardX(SHAPES12, i)} y={456} w={SHAPES12[i][1]} style={{ textAlign: 'center', display: 'flex', justifyContent: 'center' }}>{children}</A>
);
const num = (t: string, color: string = C.ink) => <span style={{ fontSize: 66, fontWeight: 900, color }}>{t}</span>;

export const Build: SC = ({ scene: s }) => {
  const E = (i: number) => nextStart(s, i) - 4;
  const W = (at: number, i: number, x: number, y: number, tex: string, size = 84) => (
    <A at={at} out={E(i)} x={x} y={y}><Tex tex={tex} size={size} /></A>
  );
  return (
    <>
      <RuleCard at={-100} />
      {SHAPES12.map((_, k) => <ShapeCard key={k} arr={SHAPES12} i={k} at={-100} y={330} />)}

      {/* L0: the required prime */}
      <A at={wf(s, 0, 'a seven')} out={E(0)} x={160} y={WORK_Y}><Tile p={7} size={110} /></A>
      <A at={wf(s, 0, 'a seven')} out={E(0)} x={300} y={WORK_Y + 20}><Tag size={52}>must be used</Tag></A>
      <A at={wf(s, 0, 'bigger powers')} out={E(1)} x={165} y={240} style={{ fontSize: 48, fontWeight: 900, color: V }}>bigger powers on smaller primes</A>

      {/* L1: 7^11 */}
      {W(wf(s, 1, 'seven to the'), 1, 160, WORK_Y, T`${pc(7)}^{11}`, 120)}
      <A at={wf(s, 1, 'giant')} out={E(1)} x={560} y={WORK_Y + 30}><Tag color={RED} size={54}>giant</Tag></A>
      <Val i={0} at={wf(s, 1, 'giant')}><Tex tex={T`${pc(7)}^{11}`} size={66} /></Val>

      {/* L2: 224 */}
      {W(wf(s, 2, 'two to the fifth'), 2, 160, WORK_Y, T`${pc(2)}^5 \times ${pc(7)}`)}
      {W(wf(s, 2, 'thirty two times'), 2, 160, WORK_Y + 120, T`= 32 \times 7 \phantom{= 224}`)}
      {W(wf(s, 2, 'is two hundred') + 6, 2, 160, WORK_Y + 120, T`\phantom{= 32 \times 7} = 224`)}
      <Val i={1} at={wf(s, 2, 'is two hundred') + 26}>{num('224')}</Val>

      {/* L3: 392 */}
      {W(wf(s, 3, 'two cubed'), 3, 160, WORK_Y, T`${pc(2)}^3 \phantom{\times 7^2}`)}
      {W(wf(s, 3, 'times seven squared'), 3, 160, WORK_Y, T`\phantom{2^3} \times ${pc(7)}^2`)}
      {W(wf(s, 3, 'eight times forty'), 3, 160, WORK_Y + 120, T`= 8 \times 49 \phantom{= 392}`)}
      {W(wf(s, 3, 'is three hundred') + 6, 3, 160, WORK_Y + 120, T`\phantom{= 8 \times 49} = 392`)}
      <Val i={2} at={wf(s, 3, 'is three hundred') + 26}>{num('392')}</Val>

      {/* L4: three primes */}
      <A at={wf(s, 4, 'primes seven')} out={wf(s, 5, 'two squared') - 10} x={160} y={WORK_Y}><Tile p={7} size={100} /></A>
      <A at={wf(s, 4, 'two and three')} out={wf(s, 5, 'two squared') - 10} x={280} y={WORK_Y}><Tile p={2} size={100} /></A>
      <A at={wf(s, 4, 'and three') + 6} out={wf(s, 5, 'two squared') - 10} x={400} y={WORK_Y}><Tile p={3} size={100} /></A>

      {/* L5: the fourth shape, value left open */}
      {W(wf(s, 5, 'two squared'), 5, 160, WORK_Y, T`${pc(2)}^2 \times ${pc(3)} \times ${pc(7)}`)}
      <Val i={3} at={wf(s, 5, 'two squared')}>{num('?', C.muted)}</Val>
    </>
  );
};
