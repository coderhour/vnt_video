import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Countdown } from '../../lib/PauseCard';
import { type Scene } from '../../lib/Explainer';
import {
  A, C, Card, ChoiceChips, DChip, ease, ShapeCard, SHAPES14, cardX, Slot, Tag, Tex, Tile, QText, RuleCard, TICK, V, OK, RED, PCOL, pc, T, nextStart, spread, wf,
} from './parts';

type SC = React.FC<{ scene: Scene }>;

// ---------------------------------------------------------------- intro
const CX = 640, CY = 480, R = 275, SIZE = 72;
const Dot: React.FC<{ x: number; y: number; color: string; o?: number; k?: number }> = ({ x, y, color, o = 1, k = 1 }) => (
  <div style={{ position: 'absolute', left: x - SIZE / 2, top: y - SIZE / 2, width: SIZE, height: SIZE, boxSizing: 'border-box', borderRadius: '50%', background: C.card, border: `6px solid ${color}`, opacity: o, transform: `scale(${k})` }} />
);
export const Intro: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tMore = wf(s, 0, 'no more');
  const tFewer = wf(s, 0, 'no fewer');
  // a 15th chip flies in from the right, touches the two chips beside the gap (R + 34) and bounces off
  const hit = tMore + 10;
  const extra = f < hit ? 1180 - (1180 - (CX + R + 34)) * ease(f, tMore - 6, 16) : CX + R + 34 + 225 * ease(f, hit, 20);
  // one ring chip starts to leave and is pulled back
  const away = 110 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - tFewer) / 34)));
  return (
    <>
      <div style={{ position: 'absolute', left: CX - 140, top: CY - 110, width: 280, height: 220, borderRadius: 40, background: C.violetSoft, border: `8px solid ${V}`, color: V, fontSize: 150, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>?</div>
      {Array.from({ length: 14 }, (_, k) => {
        const a = (k / 14) * Math.PI * 2 - Math.PI / 2;
        const p = ease(f, k * 2, 8);
        const r = R + (k === 10 ? away : 0);
        return <Dot key={k} x={CX + Math.cos(a) * r} y={CY + Math.sin(a) * r} color={k === 10 && away > 1 ? RED : V} o={p} k={0.6 + 0.4 * p} />;
      })}
      <Dot x={extra} y={CY} color={RED} o={ease(f, tMore - 6, 5) * (1 - ease(f, hit + 14, 10))} />
      <A at={6} x={1240} y={420}><Tag size={80}>exactly 14</Tag></A>
    </>
  );
};

// ---------------------------------------------------------------- question
export const Question: SC = ({ scene: s }) => {
  const mark1 = wf(s, 1, 'smallest');
  const mark2 = wf(s, 1, 'exactly fourteen');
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
        <div style={{ height: 120 }} />
      </Card>
      <ChoiceChips x={164} y={272} size={48} gap={20} />
      <A at={wf(s, 0, 'six has')} x={180} y={400}><Tex tex="6" size={150} /></A>
      <A at={wf(s, 0, 'four of them')} x={1130} y={462}><Tag size={56}>4 divisors</Tag></A>
      {chips.map((c, k) => (
        <A key={k} at={starts[k]} x={400 + k * 150} y={460}><DChip n={c} w={120} /></A>
      ))}
      <A at={wf(s, 0, 'four of them')} x={160} y={650} style={{ fontSize: 58, fontWeight: 900 }}>
        <span style={{ color: V }}>Goal:</span> the smallest number with exactly 14 divisors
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
          What is the smallest positive integer with exactly <span style={{ color: V, fontWeight: 900 }}>15</span> positive divisors?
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
      <A at={wf(s, 4, 'four times two')} x={1150} y={450}><Tex tex={T`${T`\textcolor{#7b61ff}{4}`} \times ${T`\textcolor{#7b61ff}{2}`} \phantom{= 8}`} size={84} /></A>
      <A at={wf(s, 4, 'is eight')} x={1150} y={450}><Tex tex={T`\phantom{4 \times 2} = 8`} size={84} /></A>
      <RuleCard at={wf(s, 4, 'the recipe')} />
      <A at={wf(s, 4, 'add one')} x={420} y={742}><Tex tex={T`3 + 1 = 4`} size={56} /></A>
      <A at={wf(s, 4, 'add one')} x={830} y={742}><Tex tex={T`1 + 1 = 2`} size={56} /></A>
    </>
  );
};

// ---------------------------------------------------------------- sol1-shapes
const Lock: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => (
  <A at={at} x={x - 32} y={y}>
    <svg width={64} height={76} viewBox="0 0 64 76">
      <path d="M16 36 V22 a16 16 0 0 1 32 0 V36" fill="none" stroke={V} strokeWidth={8} />
      <rect x={6} y={34} width={52} height={38} rx={10} fill={V} />
    </svg>
  </A>
);

export const Shapes: SC = ({ scene: s }) => {
  const cardAt = [wf(s, 1, 'fourteen alone'), wf(s, 1, 'seven times two')];
  const mid = cardX(SHAPES14, 1) + SHAPES14[1][1] / 2;
  return (
    <>
      <RuleCard at={-100} />
      <A at={wf(s, 0, 'multiply')} x={160} y={140}><Tex tex={T`\square \times \square \times \cdots = 14`} size={76} /></A>
      <A at={wf(s, 0, 'one of those')} x={160} y={238} style={{ fontSize: 48, fontWeight: 800, color: V }}>one plus-one number per prime</A>
      {cardAt.map((a, k) => <ShapeCard key={k} arr={SHAPES14} i={k} at={a} y={360} />)}
      <A at={wf(s, 1, 'two or bigger')} x={165} y={620} style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>each number is 2 or more</A>
      <Lock x={mid - 52} y={484} at={wf(s, 2, 'seven and')} />
      <Lock x={mid + 52} y={484} at={wf(s, 2, 'two are')} />
      <A at={wf(s, 2, 'both prime')} x={mid + 130} y={492} style={{ fontSize: 48, fontWeight: 800, color: V }}>prime: can't split</A>
      <A at={wf(s, 2, 'just two shapes')} x={165} y={710}><Tag size={60}>2 shapes</Tag></A>
    </>
  );
};

// ---------------------------------------------------------------- sol1-build
const WORK_Y = 580;
const Val: React.FC<{ i: number; at: number; out?: number; children: React.ReactNode }> = ({ i, at, out, children }) => (
  <A at={at} out={out} x={cardX(SHAPES14, i)} y={450} w={SHAPES14[i][1]} style={{ textAlign: 'center' }}>{children}</A>
);
const num = (t: string, color: string = C.ink) => <span style={{ fontSize: 66, fontWeight: 900, color }}>{t}</span>;

export const Build: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const E = (i: number) => nextStart(s, i) - 4;
  const out1 = wf(s, 2, 'one prime') - 10; // 8192 and "giant" stay until the slots of line 2
  // the 2 and 3 tiles: waiting -> 3 takes the "6 times" slot -> they trade places
  const SX = [180, 400], WX = [640, 770], SY = WORK_Y;
  const tWait = wf(s, 2, 'two and three');
  const p1 = ease(f, wf(s, 3, 'three to the sixth') - 4, 18);
  const p2 = ease(f, wf(s, 4, 'give the big'), 24);
  const pass = Math.sin(Math.PI * (p2 > 0 ? p2 : p1)); // they shrink and pass above / below each other, inside the slot row
  const side = 32 * pass * (p2 > 0 ? -1 : 1);
  const x2 = WX[0] + (SX[1] - WX[0]) * p1 + (SX[0] - SX[1]) * p2;
  const x3 = WX[1] + (SX[0] - WX[1]) * p1 + (SX[1] - SX[0]) * p2;
  return (
    <>
      <RuleCard at={-100} />
      {SHAPES14.map((_, k) => <ShapeCard key={k} arr={SHAPES14} i={k} at={-100} y={330} />)}

      {/* L0: fourteen alone */}
      <A at={wf(s, 0, 'one more than')} out={E(1)} x={165} y={225} style={{ fontSize: 48, fontWeight: 900, color: V }}>shape number = power + 1</A>
      <A at={wf(s, 0, 'thirteenth')} out={E(0)} x={165} y={WORK_Y}><Tex tex={T`p^{13}`} size={120} /></A>

      {/* L1: 2^13 */}
      <A at={wf(s, 1, 'two')} out={out1} x={165} y={WORK_Y}><Tex tex={T`${pc(2)}^{13} \phantom{= 8192}`} size={120} /></A>
      <A at={wf(s, 1, 'eight thousand')} out={out1} x={165} y={WORK_Y}><Tex tex={T`\phantom{2^{13}} = 8192`} size={120} /></A>
      <Val i={0} at={wf(s, 1, 'eight thousand') + 12}>{num('8192')}</Val>
      <A at={wf(s, 1, 'giant')} out={out1} x={960} y={WORK_Y + 45}><Tag color={RED} size={60}>giant</Tag></A>

      {/* L2: 7 x 2 = six times and once */}
      <A at={wf(s, 2, 'one prime')} x={SX[0]} y={SY}><Slot size={120} /></A>
      <A at={wf(s, 2, 'six times')} x={SX[0] - 60} y={SY + 132} w={240} style={{ textAlign: 'center', fontSize: 50, fontWeight: 900, color: V }}>6 times</A>
      <A at={wf(s, 2, 'another prime')} x={SX[1]} y={SY}><Slot size={120} /></A>
      <A at={wf(s, 2, 'once')} x={SX[1] - 60} y={SY + 132} w={240} style={{ textAlign: 'center', fontSize: 50, fontWeight: 900, color: V }}>once</A>
      <A at={tWait} x={x2} y={SY + side}><div style={{ transform: `scale(${1 - 0.5 * pass})` }}><Tile p={2} size={120} /></div></A>
      <A at={tWait + 10} x={x3} y={SY - side}><div style={{ transform: `scale(${1 - 0.5 * pass})` }}><Tile p={3} size={120} /></div></A>

      {/* L3: the big power on 3 */}
      <A at={wf(s, 3, 'three to the sixth')} out={E(3)} x={720} y={SY + 4}><Tex tex={T`${pc(3)}^6 \times ${pc(2)}`} size={96} /></A>
      <A at={wf(s, 3, 'is one thousand')} out={E(3)} x={1060} y={SY + 4}><Tex tex={T`= 1458`} size={96} color={RED} /></A>

      {/* L4: the big power on 2, product left open */}
      <A at={wf(s, 4, 'give the big')} x={1110} y={380}><Tag size={52}>big powers on small primes</Tag></A>
      <A at={wf(s, 4, 'two to the sixth')} x={1110} y={490}><Tex tex={T`${pc(2)}^6 \phantom{= 64}`} size={84} /></A>
      <A at={wf(s, 4, 'sixty four')} x={1110} y={490}><Tex tex={T`\phantom{2^6} = 64`} size={84} /></A>
      <A at={wf(s, 4, 'multiply by three')} x={1110} y={610}><Tex tex={T`64 \times ${pc(3)}`} size={84} /></A>
      <Val i={1} at={wf(s, 4, 'multiply by three')}>{num('?', C.muted)}</Val>
    </>
  );
};
