import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Countdown } from '../../lib/PauseCard';
import { type Scene } from '../../lib/Explainer';
import {
  A, C, Card, ChoiceChips, DChip, ease, ShapeCard, SHAPES18, cardX, Strike, Tag, Tex, Tile, QText, RuleCard, TICK, V, OK, RED, PCOL, pc, T, nextStart, segStart, spread, wf, lineAt,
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
  const tOne = wf(s, 0, 'one divisor');
  const tWhich = wf(s, 0, 'which');
  const t18 = wf(s, 0, 'eighteen');
  return (
    <>
      <A at={0} x={300} y={270}><div style={{ width: 220, height: 220, borderRadius: 44, background: C.blue, color: '#fff', fontSize: 140, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1</div></A>
      <A at={tOne} x={350} y={540}><DChip n="1" w={120} /></A>
      <A at={tOne} x={270} y={680}><Tag size={56}>1 divisor</Tag></A>
      <A at={tWhich} x={1180} y={340}><div style={{ width: 280, height: 220, borderRadius: 40, background: C.violetSoft, border: `8px solid ${V}`, color: V, fontSize: 150, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>?</div></A>
      <Ring n={18} cx={1320} cy={450} r={270} size={68} at={tWhich + 6} />
      <A at={t18} x={1155} y={760}><Tag size={56}>18 divisors</Tag></A>
    </>
  );
};

// ---------------------------------------------------------------- question
export const Question: SC = ({ scene: s }) => {
  const mark1 = wf(s, 1, 'smallest');
  const mark2 = wf(s, 1, 'exactly eighteen');
  const pulses = [wf(s, 2, 'choice a'), wf(s, 2, 'b is'), wf(s, 2, 'c is'), wf(s, 3, 'd is'), wf(s, 3, 'e is')];
  return (
    <>
      <Card x={140} y={150} w={1640}>
        <A at={wf(s, 1, "here's")} x={0} y={0} style={{ position: 'relative', marginBottom: 14 }}><Tag size={48}>AMC 8-style</Tag></A>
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
        <div style={{ height: 120 }} />
      </Card>
      <ChoiceChips x={164} y={272} size={48} gap={20} />
      <A at={wf(s, 0, 'six has')} x={180} y={400}><Tex tex="6" size={150} /></A>
      <A at={wf(s, 0, 'four of them')} x={1130} y={462}><Tag size={56}>4 divisors</Tag></A>
      {chips.map((c, k) => (
        <A key={k} at={starts[k]} x={400 + k * 150} y={460}><DChip n={c} w={120} /></A>
      ))}
      <A at={wf(s, 0, 'four of them')} x={160} y={650} style={{ fontSize: 58, fontWeight: 900 }}>
        <span style={{ color: V }}>Goal:</span> the smallest number with exactly 18 divisors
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
          What is the smallest positive integer with exactly <span style={{ color: V, fontWeight: 900 }}>12</span> positive divisors?
        </div>
      </Card>
    ) : (
      <>
        <Card x={100} y={160} w={1100}>
          <QText size={56} />
        </Card>
        <ChoiceChips x={100} y={470} size={52} gap={20} />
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
      <A at={wf(s, 3, 'four options')} x={420} y={662}><Tag size={48}>4 options</Tag></A>
      <A at={wf(s, 3, 'in or out')} x={830} y={584} style={{ fontSize: 50, fontWeight: 900, color: PCOL[3] }}>out / in</A>
      <A at={wf(s, 3, 'two options')} x={830} y={662}><Tag size={48}>2 options</Tag></A>
      <A at={wf(s, 4, 'four times two')} x={1150} y={470}><Tex tex={T`${T`\textcolor{#7b61ff}{4}`} \times ${T`\textcolor{#7b61ff}{2}`} \phantom{= 8}`} size={84} /></A>
      <A at={wf(s, 4, 'is eight')} x={1150} y={470}><Tex tex={T`\phantom{4 \times 2} = 8`} size={84} /></A>
      <RuleCard at={wf(s, 4, 'the recipe')} />
      <A at={wf(s, 4, 'add one')} x={420} y={742}><Tex tex={T`3 + 1 = 4`} size={56} /></A>
      <A at={wf(s, 4, 'add one')} x={830} y={742}><Tex tex={T`1 + 1 = 2`} size={56} /></A>
    </>
  );
};

// ---------------------------------------------------------------- sol1-shapes
export const Shapes: SC = ({ scene: s }) => {
  const cardAt = [wf(s, 1, 'eighteen alone'), wf(s, 1, 'nine times two'), wf(s, 1, 'six times three'), wf(s, 2, 'three times three')];
  return (
    <>
      <RuleCard at={-100} />
      <A at={wf(s, 0, 'multiply')} x={160} y={140}><Tex tex={T`\square \times \square \times \cdots = 18`} size={76} /></A>
      <A at={wf(s, 0, 'one of those')} x={160} y={238} style={{ fontSize: 48, fontWeight: 800, color: V }}>one plus-one number per prime</A>
      {cardAt.map((a, k) => <ShapeCard key={k} arr={SHAPES18} i={k} at={a} y={330} />)}
      <A at={wf(s, 1, 'two or bigger')} x={165} y={470} style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>each number is 2 or more</A>
      <A at={wf(s, 2, 'four shapes')} x={165} y={600}><Tag size={60}>4 shapes</Tag></A>
    </>
  );
};

// ---------------------------------------------------------------- sol1-build
const WORK_Y = 580;
const Val: React.FC<{ i: number; at: number; children: React.ReactNode }> = ({ i, at, children }) => (
  <A at={at} x={cardX(SHAPES18, i)} y={456} w={SHAPES18[i][1]} style={{ textAlign: 'center', display: 'flex', justifyContent: 'center' }}>{children}</A>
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
      {SHAPES18.map((_, k) => <ShapeCard key={k} arr={SHAPES18} i={k} at={-100} y={330} />)}

      {/* L0: eighteen alone */}
      <A at={wf(s, 0, 'one more than')} out={E(1)} x={165} y={240} style={{ fontSize: 48, fontWeight: 900, color: V }}>shape number = power + 1</A>
      {W(wf(s, 0, 'seventeenth'), 0, 160, WORK_Y, T`p^{17}`, 120)}

      {/* L1: 2^17 */}
      {W(wf(s, 1, 'two'), 1, 160, WORK_Y, T`${pc(2)}^{17}`, 120)}
      <A at={wf(s, 1, 'one hundred thousand')} out={E(1)} x={480} y={WORK_Y + 30} style={{ fontSize: 66, fontWeight: 900 }}>over 100,000</A>
      <A at={wf(s, 1, 'giant')} out={E(1)} x={960} y={WORK_Y + 30}><Tag color={RED} size={54}>giant</Tag></A>
      <Val i={0} at={wf(s, 1, 'giant')}><Tex tex={T`${pc(2)}^{17}`} size={66} /></Val>

      {/* L2: 768 */}
      {W(wf(s, 2, 'two to the eighth'), 2, 160, WORK_Y, T`${pc(2)}^8 \phantom{\times 3}`)}
      {W(wf(s, 2, 'times three'), 2, 160, WORK_Y, T`\phantom{2^8} \times ${pc(3)}`)}
      {W(wf(s, 2, 'two hundred fifty six'), 2, 160, WORK_Y + 120, T`= 256 \times 3 \phantom{= 768}`)}
      {W(segStart(s, 2, -1), 2, 160, WORK_Y + 120, T`\phantom{= 256 \times 3} = 768`)}
      <Val i={1} at={segStart(s, 2, -1) + 20}>{num('768')}</Val>

      {/* L3: big powers on small primes */}
      <A at={wf(s, 3, 'big powers')} out={E(3)} x={160} y={WORK_Y}><Tag size={52}>big powers on small primes</Tag></A>
      <A at={wf(s, 3, 'three to the eighth')} out={E(3)} x={175} y={WORK_Y + 130}><Strike><Tex tex={T`${pc(3)}^8 \times ${pc(2)}`} size={84} /></Strike></A>
      <A at={wf(s, 3, 'thirteen thousand')} out={E(3)} x={520} y={WORK_Y + 138} style={{ fontSize: 66, fontWeight: 900, color: RED }}>over 13,000</A>

      {/* L4: 288 */}
      {W(wf(s, 4, 'two to the fifth'), 4, 160, WORK_Y, T`${pc(2)}^5 \phantom{\times 3^2}`)}
      {W(wf(s, 4, 'times three squared'), 4, 160, WORK_Y, T`\phantom{2^5} \times ${pc(3)}^2`)}
      {W(wf(s, 4, 'thirty two times'), 4, 160, WORK_Y + 120, T`= 32 \times 9 \phantom{= 288}`)}
      {W(wf(s, 4, 'is two hundred') + 6, 4, 160, WORK_Y + 120, T`\phantom{= 32 \times 9} = 288`)}
      <Val i={2} at={wf(s, 4, 'is two hundred') + 26}>{num('288')}</Val>

      {/* L5: the fourth shape, value left open */}
      {W(wf(s, 5, 'two squared'), 5, 160, WORK_Y, T`${pc(2)}^2 \times ${pc(3)}^2 \times ${pc(5)}`)}
      {W(wf(s, 5, 'four times nine'), 5, 160, WORK_Y + 120, T`= 4 \times 9 \times 5`)}
      <Val i={3} at={wf(s, 5, 'two squared')}>{num('?', C.muted)}</Val>
    </>
  );
};
