import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Countdown } from '../../lib/PauseCard';
import { type Scene } from '../../lib/Explainer';
import {
  A, C, Card, ChoiceChips, DChip, ease, Hid, PCOL, pc, QText, RED, RuleCard, ShapeCard, SHAPES24A, SHAPES24B, T, Tag, Tex, TICK, Tile, V, wf,
} from './parts';

type SC = React.FC<{ scene: Scene }>;

// ---------------------------------------------------------------- intro
/** 24 hour ticks of a day; they turn into 24 empty divisor chips. */
export const Intro: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tBox = wf(s, 0, 'which number');
  return (
    <>
      {Array.from({ length: 24 }, (_, k) => {
        const m = ease(f, tBox + k, 10);
        const w = 12 + 44 * m;
        return (
          <div key={k} style={{ position: 'absolute', left: 960 - w / 2, top: 470 - 28, width: w, height: 56, borderRadius: 6 + 22 * m, background: m > 0.5 ? C.card : V, border: `5px solid ${V}`, boxSizing: 'border-box', opacity: ease(f, k - 8, 8), transform: `rotate(${k * 15}deg) translateY(-300px)` }} />
        );
      })}
      <A at={wf(s, 0, 'twenty-four hours')} x={160} y={420}><Tag size={80}>24 hours</Tag></A>
      <A at={tBox} x={820} y={370}>
        <div style={{ width: 280, height: 200, borderRadius: 36, background: C.violetSoft, border: `8px solid ${V}`, color: V, fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>?</div>
      </A>
      <A at={wf(s, 0, 'twenty-four divisors')} x={1330} y={420}><Tag size={80}>24 divisors</Tag></A>
    </>
  );
};

// ---------------------------------------------------------------- question
export const Question: SC = ({ scene: s }) => {
  const pulses = [wf(s, 2, 'choice a'), wf(s, 2, 'b is'), wf(s, 2, 'c is'), wf(s, 3, 'choice d'), wf(s, 3, 'e is')];
  return (
    <>
      <Card x={140} y={150} w={1640}>
        <div style={{ marginBottom: 14 }}><Tag size={48}>AMC 8-style</Tag></div>
        <QText size={66} marks={[wf(s, 1, 'smallest'), wf(s, 1, 'exactly twenty-four')]} />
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
        <span style={{ color: V }}>Goal:</span> the smallest number with exactly 24 divisors
      </A>
    </>
  );
};

// ---------------------------------------------------------------- pause cards
export const Try1: SC = ({ scene: s }) => (
  <>
    <Card x={100} y={160} w={1100}>
      <QText size={56} />
    </Card>
    <ChoiceChips x={100} y={470} size={52} gap={14} />
    <Countdown scene={s} seconds={5} x={1530} y={580} tick={TICK} />
  </>
);
export const Try2: SC = ({ scene: s }) => (
  <>
    <Card x={100} y={200} w={1100}>
      <div style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.3 }}>
        What is the smallest positive integer with exactly <span style={{ color: V, fontWeight: 900 }}>28</span> positive divisors?
      </div>
    </Card>
    <Countdown scene={s} seconds={5} x={1530} y={580} tick={TICK} />
  </>
);

// ---------------------------------------------------------------- sol1-recipe
/** Centred column under a tile. */
const Col: React.FC<{ at: number; cx: number; y: number; children: React.ReactNode }> = ({ at, cx, y, children }) => (
  <A at={at} x={cx - 200} y={y} w={400} style={{ textAlign: 'center' }}>{children}</A>
);

export const Recipe: SC = ({ scene: s }) => {
  const t12 = wf(s, 0, 'using twelve');
  const t2 = wf(s, 1, 'two times two');
  const t3 = wf(s, 1, 'times three');
  const opt = [wf(s, 1, 'zero'), wf(s, 1, 'one or'), wf(s, 1, 'or two')];
  const divs = ['one two', 'two three four', 'three four', 'four six', 'six and', 'and twelve'];
  const TWOS = 555;
  const THREE = 925;
  return (
    <>
      {[1, 2, 3, 4, 5].map((k) => (
        <A key={k} at={wf(s, 0, 'checking') + k * 7} out={t12 - 14} x={50 + k * 110} y={205} style={{ fontSize: 60, fontWeight: 800, color: C.muted }}>{k}</A>
      ))}
      <A at={t12} x={160} y={170}><Tex tex="12" size={110} /></A>
      <A at={t2 - 6} x={305} y={184}><Tex tex="=" size={90} /></A>
      <A at={t2} x={410} y={190}><Tile p={2} size={110} /></A>
      <A at={t2 + 8} x={590} y={190}><Tile p={2} size={110} /></A>
      <Col at={t2 + 8} cx={TWOS} y={200}><Tex tex={T`\times`} size={70} /></Col>
      <Col at={t3} cx={785} y={200}><Tex tex={T`\times`} size={70} /></Col>
      <A at={t3 + 6} x={THREE - 55} y={190}><Tile p={3} size={110} /></A>

      {opt.map((a, k) => (
        <Col key={k} at={a} cx={TWOS + (k - 1) * 90} y={318}><span style={{ fontSize: 60, fontWeight: 900, color: PCOL[2] }}>{k}</span></Col>
      ))}
      <Col at={wf(s, 1, 'three options')} cx={TWOS} y={404}><Tag size={48}>3 options</Tag></Col>
      <Col at={wf(s, 2, 'in or out')} cx={THREE} y={318}><span style={{ fontSize: 60, fontWeight: 900, color: PCOL[3] }}>in / out</span></Col>
      <Col at={wf(s, 2, 'two options')} cx={THREE} y={404}><Tag size={48}>2 options</Tag></Col>

      <A at={wf(s, 2, 'three times two')} x={1240} y={396}><Tex tex={T`\textcolor{${V}}{3} \times \textcolor{${V}}{2}`} size={84} /></A>
      <A at={wf(s, 2, 'six divisors')} x={1482} y={396}><Tex tex={T`= 6`} size={84} /></A>
      {divs.map((d, k) => (
        <A key={d} at={wf(s, 2, d)} x={410 + k * 130} y={650}><DChip n={['1', '2', '3', '4', '6', '12'][k]} w={114} /></A>
      ))}
      <A at={wf(s, 2, 'six divisors')} x={1220} y={660}><Tag color={C.green} size={56}>6 divisors</Tag></A>

      <RuleCard at={wf(s, 3, 'the recipe')} />
      <Col at={wf(s, 3, 'add one')} cx={TWOS} y={510}><Tex tex={T`2 + 1 = 3`} size={64} /></Col>
      <Col at={wf(s, 3, 'add one')} cx={THREE} y={510}><Tex tex={T`1 + 1 = 2`} size={64} /></Col>
    </>
  );
};

// ---------------------------------------------------------------- sol1-shapes
/** Groupings of the tiles 2 2 2 3 (tiles per box, left to right), one per shape card: the tiles only slide apart. */
const TILES = [2, 2, 2, 3];
const GROUPS = [[4], [1, 3], [3, 1], [2, 2], [1, 1, 2], [2, 1, 1], [1, 1, 1, 1]];
const TW = 90;
const layout = (g: number[]) => {
  const pos: number[] = [];
  const boxes: { x: number; w: number; n: number }[] = [];
  let x = 640;
  g.forEach((k) => {
    boxes.push({ x: x - 14, w: k * (TW + 12) + 16, n: TILES.slice(pos.length, pos.length + k).reduce((u, v) => u * v, 1) });
    for (let j = 0; j < k; j++) pos.push(x + j * (TW + 12));
    x += k * (TW + 12) + 44;
  });
  return { pos, boxes };
};

export const Shapes: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const cardAt = [
    wf(s, 1, 'twenty-four alone'), wf(s, 1, 'twelve times two'), wf(s, 1, 'eight times three'), wf(s, 1, 'six times four'),
    wf(s, 2, 'six times two'), wf(s, 2, 'four times three'), wf(s, 2, 'and three') + 4,
  ];
  const cur = cardAt.filter((t) => f >= t).length - 1;
  const p = cur < 1 ? 1 : ease(f, cardAt[cur], 14);
  const to = layout(GROUPS[Math.max(0, cur)]);
  const from = layout(GROUPS[Math.max(0, cur - 1)]);
  const tileAt = [wf(s, 1, 'is two') + 19, wf(s, 1, 'two times two times three'), wf(s, 1, 'two times three'), wf(s, 1, 'three group')];
  return (
    <>
      <RuleCard at={-100} />
      <A at={0} x={160} y={130}><Tex tex={T`\square \times \square \times \cdots = 24`} size={76} /></A>
      <A at={wf(s, 0, 'gives one')} x={160} y={234} style={{ fontSize: 48, fontWeight: 800, color: V }}>one plus-one number per prime</A>
      <A at={wf(s, 1, 'twenty-four is')} x={165} y={342} style={{ fontSize: 60, fontWeight: 900 }}>24 is made of</A>
      {cur >= 0 && to.boxes.map(({ x, w, n }, k) => (
        <div key={`${cur}-${k}`} style={{ position: 'absolute', left: x, top: 324, width: w, height: TW + 28, borderRadius: 24, background: C.violetSoft, border: `5px solid ${V}`, boxSizing: 'border-box', opacity: cur ? 1 : ease(f, cardAt[0] + 8, 8) }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: TW + 24, textAlign: 'center', fontSize: 56, fontWeight: 900, lineHeight: '64px', color: C.ink }}>{n}</div>
        </div>
      ))}
      {tileAt.map((a, t) => (
        <A key={t} at={a} x={from.pos[t] + (to.pos[t] - from.pos[t]) * p} y={338}>
          <div style={{ width: TW, height: TW, borderRadius: 18, background: V, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{TILES[t]}</div>
        </A>
      ))}
      {SHAPES24A.map((_, k) => <ShapeCard key={k} arr={SHAPES24A} i={k} at={cardAt[k]} y={540} />)}
      {SHAPES24B.map((_, k) => <ShapeCard key={k} arr={SHAPES24B} i={k} at={cardAt[4 + k]} y={676} />)}
      <A at={wf(s, 2, 'seven shapes')} x={1490} y={682}><Tag size={60}>7 shapes</Tag></A>
    </>
  );
};

// ---------------------------------------------------------------- sol1-build
const TAGS = ['24', '12 × 2', '8 × 3', '6 × 4', '6 × 2 × 2', '4 × 3 × 2', '3 × 2 × 2 × 2'];
const rowY = (i: number) => 127 + i * 102;

export const Build: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const line = Math.max(0, s.lines.filter((l) => f >= l.from).length - 1);
  const big = (t: string) => <span style={{ fontSize: 52, fontWeight: 900 }}>{t}</span>;
  const two = (i: number) => wf(s, i, 'two to the');
  const p2 = (e: number) => T`${pc(2)}^{${e}}`;
  const rows: [number, React.ReactNode][] = [
    [two(0), <>
      <Tex tex={p2(23)} size={60} />
      <span style={{ opacity: ease(f, wf(s, 0, 'over eight'), 8), display: 'flex', alignItems: 'center', gap: 18 }}>{big('over 8 million')}<Tag color={RED} size={48}>giant</Tag></span>
    </>],
    [two(1), <>
      <Tex tex={T`${p2(11)} \times ${pc(3)}`} size={60} />
      <span style={{ opacity: ease(f, wf(s, 1, 'over six'), 8) }}>{big('over 6,000')}</span>
    </>],
    [two(2), <>
      <Tex tex={T`${p2(7)} \times ${pc(3)}^2`} size={60} />
      <Hid at={wf(s, 2, 'one thousand')} tex="= 1152" />
    </>],
    [two(3), <>
      <Tex tex={T`${p2(5)} \times ${pc(3)}^3`} size={60} />
      <Hid at={wf(s, 3, 'thirty-two')} tex={T`= 32 \times 27`} />
      <Hid at={wf(s, 3, 'eight hundred')} tex="= 864" />
    </>],
    [two(4), <>
      <Tex tex={T`${p2(5)} \times ${pc(3)} \times ${pc(5)}`} size={60} />
      <Hid at={wf(s, 4, 'thirty-two')} tex={T`= 32 \times 15`} />
      <Hid at={wf(s, 4, 'four hundred')} tex="= 480" />
    </>],
    [wf(s, 5, 'two cubed'), <>
      <Tex tex={T`${p2(3)} \times ${pc(3)}^2 \times ${pc(5)}`} size={60} />
      <Hid at={wf(s, 5, 'eight times')} tex={T`= 8 \times 9 \times 5`} />
      <Hid at={wf(s, 5, 'eight times')} tex={T`= \;\textcolor{${C.muted}}{?}`} />
    </>],
    [wf(s, 6, 'two squared'), <>
      <Tex tex={T`${p2(2)} \times ${pc(3)} \times ${pc(5)} \times ${pc(7)}`} size={60} />
      <Hid at={wf(s, 6, 'four hundred')} tex="= 420" />
    </>],
  ];
  return (
    <>
      <RuleCard at={-100} />
      <div style={{ position: 'absolute', left: 130, top: rowY(line) - 6, width: line < 3 ? 1050 : 1290, height: 94, borderRadius: 24, background: C.violetSoft }} />
      {rows.map(([at, row], i) => (
        <React.Fragment key={i}>
          <div style={{ position: 'absolute', left: 145, top: rowY(i) + 2, width: 350, height: 80, display: 'flex', alignItems: 'center' }}><Tag size={48}>{TAGS[i]}</Tag></div>
          <A at={at} x={500} y={rowY(i)} style={{ height: 84, display: 'flex', alignItems: 'center', gap: 20 }}>{row}</A>
        </React.Fragment>
      ))}
      <A at={wf(s, 0, 'shape numbers')} x={1220} y={342} w={640} style={{ fontSize: 50, fontWeight: 900, color: V }}>shape number = power + 1</A>
      <A at={wf(s, 1, 'big powers')} x={1470} y={470} w={400} style={{ fontSize: 52, fontWeight: 900, color: V, lineHeight: 1.3 }}>big powers<br />on small<br />primes</A>
    </>
  );
};
