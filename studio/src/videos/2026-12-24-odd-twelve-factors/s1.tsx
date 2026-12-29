import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Countdown } from '../../lib/PauseCard';
import { type Scene } from '../../lib/Explainer';
import {
  A, C, Card, ChoiceChips, DChip, ease, ShapeCard, SHAPES12, cardX, Slot, Strike, Tag, Tex, Tile, QText, RuleCard, TICK, V, OK, RED, PCOL, pc, T, lend, nextStart, spread, wf,
} from './parts';

type SC = React.FC<{ scene: Scene }>;

// ---------------------------------------------------------------- intro
const RING = ['1', '2', '3', '4', '5', '6', '10', '12', '15', '20', '30', '60'];
const ringXY = (cx: number, cy: number, r: number, k: number) => {
  const a = (k / 12) * Math.PI * 2 - Math.PI / 2;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
};
const CY = 470;

export const Intro: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t0 = wf(s, 0, 'has');
  const t1 = wf(s, 0, 'factors') + 16;
  const tQ = wf(s, 0, 'can an');
  const tOdd = wf(s, 0, 'odd');
  const tHave = wf(s, 0, 'have');
  const tToo = wf(s, 0, 'too');
  return (
    <>
      <A at={0} x={500 - 90} y={CY - 55}>
        <div style={{ width: 180, height: 110, borderRadius: 30, background: C.violetSoft, border: `6px solid ${V}`, color: V, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>60</div>
      </A>
      <A at={wf(s, 0, 'factors')} x={500 - 138} y={CY + 78}><Tag size={48}>12 factors</Tag></A>
      {RING.map((n, k) => {
        const [x, y] = ringXY(500, CY, 250, k);
        const p = ease(f, spread(t0, t1, k, 12), 8);
        return (
          <div key={k} style={{ position: 'absolute', left: x - 60, top: y - 48, width: 120, height: 96, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
            <DChip n={n} w={120} />
          </div>
        );
      })}
      <A at={tQ} x={1380 - 90} y={CY - 55}>
        <div style={{ width: 180, height: 110, borderRadius: 30, background: C.card, border: `6px solid ${OK}`, color: OK, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      </A>
      <A at={tOdd} x={1380 - 81} y={CY + 80}><Tag color={OK} size={60}>odd</Tag></A>
      {RING.map((_, k) => {
        const [x, y] = ringXY(1380, CY, 250, k);
        const p = ease(f, spread(tHave, tToo + 14, k, 12), 8);
        return (
          <div key={k} style={{ position: 'absolute', left: x - 60, top: y - 48, width: 120, height: 96, opacity: p, borderRadius: 22, border: `5px dashed ${C.muted}`, boxSizing: 'border-box' }} />
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- question
export const Question: SC = ({ scene: s }) => {
  const mark1 = wf(s, 1, 'smallest');
  const mark2 = wf(s, 1, 'odd');
  const mark3 = wf(s, 1, 'exactly twelve');
  const pulses = [wf(s, 2, 'choice a'), wf(s, 2, 'b is'), wf(s, 2, 'c is'), wf(s, 3, 'd is'), wf(s, 3, 'e is')];
  return (
    <>
      <Card x={140} y={170} w={1640}>
        <A at={-100} x={0} y={0} style={{ position: 'relative', marginBottom: 14 }}><Tag size={48}>AMC 8-style</Tag></A>
        <div style={{ marginTop: -4 }}><QText size={66} marks={[mark1, mark2, mark3]} /></div>
      </Card>
      <ChoiceChips x={140} y={600} size={64} gap={28} pulses={pulses} />
    </>
  );
};

// ---------------------------------------------------------------- asked
export const Asked: SC = ({ scene: s }) => {
  const chips = ['1', '3', '5', '15'];
  const starts = [wf(s, 0, 'one'), wf(s, 0, 'three'), wf(s, 0, 'five'), wf(s, 0, 'and fifteen')];
  const tSixty = wf(s, 1, 'sixty');
  return (
    <>
      <Card x={140} y={150} w={1640} pad={24}>
        <QText size={50} />
        <div style={{ height: 96 }} />
      </Card>
      <ChoiceChips x={164} y={312} size={48} gap={20} />
      <A at={wf(s, 0, 'fifteen')} x={160} y={424}><Tex tex="15" size={150} /></A>
      {chips.map((c, k) => (
        <A key={k} at={starts[k]} x={400 + k * 150} y={480}><DChip n={c} w={120} /></A>
      ))}
      <A at={wf(s, 0, 'four of them')} x={1060} y={484}><Tag size={56}>4 factors</Tag></A>
      <A at={wf(s, 1, 'exactly twelve')} x={160} y={660}><Tag size={60}>12 factors</Tag></A>
      <A at={wf(s, 1, 'odd')} x={560} y={660}><Tag color={OK} size={60}>odd</Tag></A>
      <A at={tSixty} x={960} y={650}>
        <Strike at={wf(s, 1, 'is out')}><div style={{ width: 150, height: 96, borderRadius: 22, background: C.violetSoft, border: `5px solid ${V}`, color: V, fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>60</div></Strike>
      </A>
      <A at={wf(s, 1, 'is out')} x={1170} y={662}><Tag color={RED} size={60}>even</Tag></A>
    </>
  );
};

// ---------------------------------------------------------------- pause card (shared)
const Q8: React.FC<{ size: number; at8?: number }> = ({ size, at8 }) => {
  const f = useCurrentFrame();
  const p = at8 === undefined ? 1 : ease(f, at8, 10);
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.3, whiteSpace: 'normal' }}>
      What is the smallest odd whole number with exactly <span style={{ color: V, fontWeight: 900, fontSize: size * 1.25, opacity: p }}>8</span> positive factors?
    </div>
  );
};
export const PauseQ: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    {variant ? (
      <Card x={100} y={200} w={1100}>
        <Q8 size={66} />
      </Card>
    ) : (
      <>
        <Card x={100} y={160} w={1100}>
          <QText size={56} />
        </Card>
        <ChoiceChips x={100} y={500} size={48} gap={14} />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1530} y={580} tick={TICK} />
  </>
);
export const Try1: SC = ({ scene: s }) => <PauseQ scene={s} />;
export const Try2: SC = ({ scene: s }) => <PauseQ scene={s} variant />;
export { Q8 };

// ---------------------------------------------------------------- sol1-recipe
export const Recipe: SC = ({ scene: s }) => {
  const divs = ['1', '3', '5', '9', '15', '45'];
  const dAt = [wf(s, 1, 'one'), wf(s, 1, 'three'), wf(s, 1, 'five'), wf(s, 1, 'nine'), wf(s, 1, 'fifteen'), wf(s, 1, 'forty five')];
  const tileAt = [wf(s, 2, 'three'), wf(s, 2, 'three', false, 1), wf(s, 2, 'five', false, 1)];
  const ex = [wf(s, 3, 'zero'), wf(s, 3, 'one'), wf(s, 3, 'two')];
  return (
    <>
      {Array.from({ length: 14 }, (_, i) => i + 1).map((k) => (
        <A key={k} at={spread(0, wf(s, 0, 'first'), k - 1, 14)} out={wf(s, 0, 'using') - 12} x={50 + k * 110} y={400} style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>{k}</A>
      ))}
      <A at={wf(s, 0, 'forty five')} x={160} y={140}><Tex tex="45" size={130} /></A>
      {divs.map((d, k) => (
        <A key={k} at={dAt[k]} x={160 + k * 126} y={330}><DChip n={d} w={110} /></A>
      ))}
      <A at={wf(s, 1, 'six')} x={1000} y={332}><Tag color={OK} size={52}>6 factors</Tag></A>
      <A at={wf(s, 2, 'in primes') - 4} x={150} y={448}><Tex tex={T`45 =`} size={84} /></A>
      {tileAt.map((a, k) => (
        <A key={k} at={a} x={420 + k * 125} y={460}><Tile p={k < 2 ? 3 : 5} size={100} /></A>
      ))}
      {ex.map((a, k) => (
        <A key={k} at={a} x={430 + k * 90} y={582} style={{ fontSize: 56, fontWeight: 900, color: PCOL[3] }}>{k}</A>
      ))}
      <A at={wf(s, 3, 'three options')} x={420} y={662}><Tag size={48}>3 options</Tag></A>
      <A at={wf(s, 3, 'in or out')} x={700} y={584} style={{ fontSize: 52, fontWeight: 900, color: PCOL[5] }}>in / out</A>
      <A at={wf(s, 3, 'two options')} x={760} y={662}><Tag size={48}>2 options</Tag></A>
      <A at={wf(s, 4, 'three')} x={1150} y={450}><Tex tex={T`${T`\textcolor{#7b61ff}{3}`} \times ${T`\textcolor{#7b61ff}{2}`}`} size={84} /></A>
      <A at={wf(s, 4, 'six')} x={1398} y={450}><Tex tex={T`= 6`} size={84} /></A>
      <RuleCard at={wf(s, 4, 'the recipe')} />
      <A at={wf(s, 4, 'add one')} x={420} y={742}><Tex tex={T`2 + 1 = 3`} size={60} /></A>
      <A at={wf(s, 4, 'add one')} x={780} y={742}><Tex tex={T`1 + 1 = 2`} size={60} /></A>
    </>
  );
};

// ---------------------------------------------------------------- sol1-shapes
export const Shapes: SC = ({ scene: s }) => {
  const cardAt = [wf(s, 1, 'twelve', false, 1), wf(s, 1, 'six'), wf(s, 1, 'four'), wf(s, 1, 'or three')];
  return (
    <>
      <RuleCard at={-100} />
      <A at={0} x={160} y={140}><Tex tex={T`\square \times \square \times \cdots`} size={76} /></A>
      <A at={wf(s, 0, 'twelve')} x={700} y={140}><Tex tex={T`= 12`} size={76} /></A>
      <A at={wf(s, 0, 'one of those')} x={160} y={238} style={{ fontSize: 48, fontWeight: 800, color: V }}>one plus-one number per prime</A>
      <A at={wf(s, 1, 'twelve is')} x={160} y={480}><Tex tex={T`12 = 2 \times 2 \times 3`} size={76} /></A>
      {cardAt.map((a, k) => <ShapeCard key={k} arr={SHAPES12} i={k} at={a} y={330} />)}
      <A at={wf(s, 1, 'four shapes')} x={165} y={640}><Tag size={60}>4 shapes</Tag></A>
    </>
  );
};

// ---------------------------------------------------------------- sol1-build
const WORK_Y = 560;
const Val: React.FC<{ i: number; at: number; children: React.ReactNode }> = ({ i, at, children }) => (
  <A at={at} x={cardX(SHAPES12, i)} y={454} w={SHAPES12[i][1]} style={{ textAlign: 'center', display: 'flex', justifyContent: 'center' }}>{children}</A>
);
const num = (t: string, color: string = C.ink) => <span style={{ fontSize: 60, fontWeight: 900, color }}>{t}</span>;

export const Build: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const E = (i: number) => nextStart(s, i) - 4;
  // the shape being worked on stays bright, the others dim
  const active = [wf(s, 1, 'twelve alone'), s.lines[2].from, s.lines[3].from, s.lines[4].from].filter((a) => f >= a).length - 1;
  return (
    <>
      <RuleCard at={-100} />
      {SHAPES12.map((_, k) => <ShapeCard key={k} arr={SHAPES12} i={k} at={-100} y={330} dim={active >= 0 && k !== active} />)}

      {/* L0: odd means no twos */}
      <A at={-100} out={E(0)} x={160} y={WORK_Y}><Strike at={wf(s, 0, 'no twos')}><Tile p={2} size={110} /></Strike></A>
      {[3, 5, 7].map((p, k) => (
        <A key={p} at={wf(s, 0, ['three', 'five', 'seven'][k])} out={E(0)} x={400 + k * 130} y={WORK_Y}><Tile p={p} size={110} /></A>
      ))}
      <A at={wf(s, 0, 'bigger powers')} out={E(0)} x={160} y={WORK_Y + 140} style={{ fontSize: 52, fontWeight: 900, color: V }}>big powers on small primes</A>

      {/* L1: twelve alone */}
      <A at={wf(s, 1, 'each shape')} out={E(1)} x={160} y={WORK_Y - 10}><Tag size={52}>shape number = power + 1</Tag></A>
      <A at={wf(s, 1, 'three to the')} out={E(1)} x={160} y={WORK_Y + 90}><Tex tex={T`${pc(3)}^{11}`} size={110} /></A>
      <A at={wf(s, 1, 'over')} out={E(1)} x={520} y={WORK_Y + 112}><Tex tex={T`> 170{,}000`} size={78} color={RED} /></A>
      <A at={wf(s, 1, 'over') + 8} out={E(1)} x={1000} y={WORK_Y + 108}><Tag color={RED} size={54}>giant</Tag></A>
      <Val i={0} at={wf(s, 1, 'seventy') + 16}><Tex tex={T`${pc(3)}^{11}`} size={70} /></Val>

      {/* L2: 6 x 2 */}
      <A at={wf(s, 2, 'three to the')} out={E(2)} x={160} y={WORK_Y}><Tex tex={T`${pc(3)}^5 \times ${pc(5)}`} size={78} /></A>
      <A at={wf(s, 2, 'two hundred')} out={E(2)} x={160} y={WORK_Y + 110}><Tex tex={T`= 243 \times 5 \phantom{= 1{,}215}`} size={78} /></A>
      <A at={wf(s, 2, 'one thousand')} out={E(2)} x={160} y={WORK_Y + 110}><Tex tex={T`\phantom{= 243 \times 5} = 1{,}215`} size={78} /></A>
      <Val i={1} at={lend(s, 2) - 30}>{num('1,215')}</Val>

      {/* L3: 4 x 3 */}
      <A at={wf(s, 3, 'three cubed')} out={E(3)} x={160} y={WORK_Y}><Tex tex={T`${pc(3)}^3 \times ${pc(5)}^2`} size={78} /></A>
      <A at={wf(s, 3, 'twenty seven')} out={E(3)} x={160} y={WORK_Y + 110}><Tex tex={T`= 27 \times 25 \phantom{= 675}`} size={78} /></A>
      <A at={wf(s, 3, 'six hundred')} out={E(3)} x={160} y={WORK_Y + 110}><Tex tex={T`\phantom{= 27 \times 25} = 675`} size={78} /></A>
      <Val i={2} at={lend(s, 3) - 24}>{num('675')}</Val>

      {/* L4: 3 x 2 x 2 */}
      <A at={wf(s, 4, 'three squared')} x={160} y={WORK_Y}><Tex tex={T`${pc(3)}^2 \times ${pc(5)} \times ${pc(7)}`} size={78} /></A>
      <A at={wf(s, 4, 'nine times')} x={160} y={WORK_Y + 110}><Tex tex={T`= 9 \times 35`} size={78} /></A>
      <Val i={3} at={wf(s, 4, 'three squared')}>{num('?', C.muted)}</Val>
    </>
  );
};

export { Strike, DChip, Tag, Slot };
