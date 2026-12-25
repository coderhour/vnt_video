import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { Bolt, Camper, CH5, ChCard, StayRing, ChoiceChips, CircleMap, type Dashes, A_ONLY, B_ONLY, C_ONLY, COL, Icon, K, Mv, SHEET_C, SheetCard, slot, Tag, TXT } from './camp';
import { AMB, Badge, Chime, Chip, endOf, INK, L, Lbl, Mk, NEVER, OK, RED, Row, SVG, T, TICK, VIO, win } from './parts';

const KS: K[] = ['A', 'B', 'C'];
const RX = [660, 810, 960, 1110, 1260]; // camper row
const RY = 720;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = (i: number) => 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - L(scene, 0, 0.1 + i * 0.05)) / 18)) * Math.PI);
  const hop = L(scene, 1, 0.1);
  // example sheet: A {1,4}, B {2}, C {3,4,5}
  const ex: Record<number, [K, number, number][]> = { 1: [['A', 0, 2]], 2: [['B', 0, 1]], 3: [['C', 0, 3]], 4: [['A', 1, 2], ['C', 1, 3]], 5: [['C', 2, 3]] };
  return (
    <>
      <SVG>
        {KS.map((k) => <SheetCard key={k} k={k} cx={SHEET_C[k][0]} cy={SHEET_C[k][1]} pulse={L(scene, 0, 0.35)} />)}
        <Tag x={480} y={190} start={L(scene, 0, 0.62)} color={INK}>morning</Tag>
        <Tag x={960} y={190} start={L(scene, 0, 0.62)} color={INK}>morning</Tag>
        <Tag x={1440} y={190} start={L(scene, 0, 0.7)} color={INK}>afternoon</Tag>
        <Bolt x={720} y={400} s={1.5} start={L(scene, 0, 0.7)} />
        {[1, 2, 3, 4, 5].map((n, i) => (
          <g key={n} transform={`translate(${RX[i]} ${RY}) scale(${pulse(i)}) translate(${-RX[i]} ${-RY})`}>
            <Camper x={RX[i]} y={RY} n={n} o={n === 4 ? 1 : 1 - 0.55 * ease(f, hop + 6, 10)} />
          </g>
        ))}
        {[1, 2, 3, 4, 5].map((n) =>
          ex[n].map(([k, j, m], c) => {
            const [tx, ty] = slot(SHEET_C[k][0], SHEET_C[k][1], j, m);
            return <Mv key={n + k} n={n} s={0.72} from={hop + n * 4} keys={[[0, RX[n - 1], RY], [hop + n * 4 + c * 6, tx, ty]]} />;
          }),
        )}
      </SVG>
      <Chip x={1370} y={690} start={L(scene, 1, 0.4)} color={VIO} size={44} solid>How many sheets?</Chip>
    </>
  );
};

// ============================================================ question
export const QBox: React.FC<{ marks?: number[]; w?: number; x?: number; y?: number; size?: number; four?: boolean }> = ({ marks = [NEVER, NEVER, NEVER, NEVER], w = 1680, x = 120, y = 120, size = 46, four }) => {
  const set = four ? '\\{1,2,3,4\\}' : '\\{1,2,3,4,5\\}';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 38px', fontSize: size, fontWeight: 700, lineHeight: 1.65, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      How many <Mark on={marks[0]}>ordered triples <Tex tex="(A, B, C)" size={size} /></Mark> of <Mark on={marks[1]}>non-empty</Mark> subsets of <Tex tex={set} size={size} /> satisfy{' '}
      <Mark on={marks[2]}><Tex tex={`A \\cup B \\cup C = ${set}`} size={size} /></Mark> and <Mark on={marks[3]}><Tex tex="A \cap B = \varnothing" size={size} /></Mark>?
    </div>
  );
};
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QBox marks={[L(scene, 0, 0.35), L(scene, 0, 0.6), L(scene, 1, 0.3), L(scene, 2, 0.1)]} />
    <SVG><ChoiceChips x={120} y={500} start={() => 0} /></SVG>
    <Lbl x={160} y={680} start={L(scene, 1, 0.45)} size={52} color={C.muted}><Tex tex="\cup" size={56} /> = put together</Lbl>
    <Lbl x={160} y={780} start={L(scene, 2, 0.25)} size={52} color={C.muted}><Tex tex="\cap" size={56} /> = in both,  <Tex tex="\varnothing" size={56} /> = nothing</Lbl>
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.35), t2 = L(scene, 2, 0.15), t3 = L(scene, 3, 0.1), t4 = L(scene, 4, 0.1), t5 = L(scene, 5, 0.08);
  const sh = (i: number) => ease(f, t1 + 4 + i * 6, 12);
  const rowO = 1 - 0.55 * ease(f, t4, 10);
  const hide5 = 1 - ease(f, t5, 10);
  const ex: Record<number, [K, number, number][]> = { 1: [['A', 0, 2]], 2: [['B', 0, 1]], 3: [['C', 0, 3]], 4: [['A', 1, 2], ['C', 1, 3]], 5: [['C', 2, 3]] };
  return (
    <>
      <SVG>
        <g opacity={hide5}>
          {KS.map((k, i) => <SheetCard key={k} k={k} cx={SHEET_C[k][0]} cy={SHEET_C[k][1]} o={sh(i)} fill={k === 'C' ? t3 : t2} />)}
          <Tag x={480} y={190} start={t2} color={INK}>morning</Tag>
          <Tag x={960} y={190} start={t2} color={INK}>morning</Tag>
          <Tag x={1440} y={190} start={t3} color={INK}>afternoon</Tag>
          {[1, 2, 3, 4, 5].map((n, i) => <Camper key={n} x={RX[i]} y={RY} n={n} o={ease(f, t1 + i * 5, 10) * rowO} />)}
          {/* L2: one camper tries both A and B */}
          <Mv n={3} s={0.72} from={t2 + 14} to={t3 - 4} keys={[[0, RX[2], RY], [t2 + 14, 480, 455]]} />
          <Mv n={3} s={0.72} from={t2 + 24} to={t3 - 4} keys={[[0, RX[2], RY], [t2 + 24, 960, 455]]} />
          <Mk x={720} y={455} start={t2 + 40} end={t3 - 4} size={36} />
          {/* L3: camper 4 on A and on C: fine */}
          <Mv n={4} s={0.72} from={t3 + 18} to={t4 - 4} keys={[[0, 480, 455], [t3 + 18, 480, 455]]} />
          <Mv n={4} s={0.72} from={t3 + 18} to={t4 - 4} keys={[[0, 1440, 455], [t3 + 18, 1440, 455]]} />
          <Mk x={960} y={600} ok start={t3 + 40} end={t4 - 4} size={36} />
          {/* L4: example sheet */}
          {[1, 2, 3, 4, 5].map((n) => ex[n].map(([k, j, m], c) => {
            const [tx, ty] = slot(SHEET_C[k][0], SHEET_C[k][1], j, m);
            return <Mv key={n + k} n={n} s={0.72} from={t4 + 4 + n * 5} keys={[[0, RX[n - 1], RY], [t4 + 4 + n * 5 + c * 6, tx, ty]]} />;
          }))}
          {[0, 1, 2, 3, 4].map((i) => <Mk key={'c' + i} ok x={RX[i]} y={RY + 85} start={L(scene, 4, 0.5) + i * 7} size={22} />)}
          {KS.map((k, i) => <Mk key={'s' + k} ok x={SHEET_C[k][0] + 118} y={SHEET_C[k][1] - 130} start={L(scene, 4, 0.78) + i * 8} size={22} />)}
        </g>
      </SVG>
      <Lbl x={960} y={290} w={900} center start={t1} end={t1 + 20} size={72}><Tex tex="\{1,2,3,4,5\}" size={80} /></Lbl>
      <Lbl x={960} y={720} w={500} center start={L(scene, 0, 0.02)} end={t1 + 10} size={72}><Tex tex="\{1,2,3,4,5\}" size={80} /></Lbl>
      {/* L5: swap A and B */}
      <Lbl x={960} y={200} w={1500} center start={t5} size={56} color={VIO} weight={900}>1 sheet = 1 triple (A, B, C)</Lbl>
      <Row x={190} y={380} tex={T`A=\{1,4\},\ B=\{2\}`} start={t5 + 6} size={62} box={VIO} />
      <Row x={925} y={382} tex={T`\neq`} start={L(scene, 5, 0.4)} size={96} color={RED} />
      <Row x={1050} y={380} tex={T`A=\{2\},\ B=\{1,4\}`} start={L(scene, 5, 0.5)} size={62} box={VIO} />
      <Lbl x={960} y={560} w={1500} center start={L(scene, 5, 0.65)} size={52} color={INK}>swap A and B: a new sheet</Lbl>
    </>
  );
};

// ============================================================ try1 / try2
export const QShort: React.FC<{ y?: number }> = () => <QBox x={80} y={110} w={1760} size={44} />;
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QBox x={60} y={120} w={1310} size={38} />
    <SVG><ChoiceChips x={60} y={470} start={() => -99} w={220} /></SVG>
    <Countdown scene={scene} seconds={5} x={1620} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-camper
const CX = (i: number) => 480 + i * 258; // choice card x
export const Sol1Camper: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [L(scene, 1, 0.04), L(scene, 1, 0.22), L(scene, 1, 0.4), L(scene, 1, 0.68), L(scene, 1, 0.86)];
  const clear = L(scene, 3, 0.0);
  const cardsO = 1 - ease(f, clear, 10);
  return (
    <>
      <SVG>
        <Mv n={1} s={2.1} from={4} to={clear + 6} keys={[[0, 250, 420]]} />
        <g opacity={cardsO}>
          {CH5.map((k, i) => <ChCard key={k} kind={k} x={CX(i)} y={300} start={t[i]} />)}
          {/* L2: two bad cards drop in below */}
          <ChCard kind="AB" x={CX(0) + 129} y={620} grey start={L(scene, 2, 0.05)} struck={L(scene, 2, 0.32)} end={L(scene, 2, 0.8)} />
          <ChCard kind="ABC" x={CX(2) + 129} y={620} grey start={L(scene, 2, 0.2)} struck={L(scene, 2, 0.5)} end={L(scene, 2, 0.8)} />
          <Bolt x={CX(1) + 245} y={705} s={1.2} start={L(scene, 2, 0.4)} end={L(scene, 2, 0.8)} />
        </g>
        {[0, 1, 2, 3, 4].map((i) => <Camper key={i} x={600 + i * 200} y={330} n={i + 1} o={ease(f, L(scene, 3, 0.05) + i * 4, 10)} />)}
      </SVG>
      <Lbl x={480} y={500} start={L(scene, 2, 0.7)} end={clear} size={64} color={VIO} weight={900}>5 choices</Lbl>
      {[0, 1, 2, 3, 4].map((i) => <Lbl key={i} x={600 + i * 200} y={420} w={100} center start={L(scene, 3, 0.15) + i * 4} size={64} weight={900} color={VIO}>5</Lbl>)}
      <Row x={430} y={520} tex={T`5 \cdot 5 \cdot 5 \cdot 5 \cdot 5 = 5^5 = 3125`} start={L(scene, 3, 0.5)} size={80} />
      <Lbl x={480} y={680} start={L(scene, 3, 0.78)} size={52} color={C.muted}>all sheets, empty lists allowed</Lbl>
    </>
  );
};

// ============================================================ sol1-remove
const RX2 = (i: number) => 220 + i * 250;
export const Sol1Remove: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  // card index mapping: 0 A, 1 B, 2 C, 3 A+C, 4 B+C. archery empty -> strike A (0) and A+C (3); boating -> B (1), B+C (4); climbing -> C, A+C, B+C
  const strikes: Record<number, { s: number; u?: number }[]> = {
    0: [{ s: l(1, 0.15), u: l(2, 0) }],
    3: [{ s: l(1, 0.4), u: l(2, 0) }, { s: l(3, 0.5), u: l(4, 0.5) }],
    1: [{ s: l(2, 0.15), u: l(3, 0) }],
    4: [{ s: l(2, 0.4), u: l(3, 0) }, { s: l(3, 0.75), u: l(4, 0.5) }],
    2: [{ s: l(3, 0.28), u: l(4, 0.5) }],
  };
  const fr = useCurrentFrame();
  // one card per choice: the latest strike that has started (a second opaque card would paint over the first one's strike)
  const pick = (i: number) => { const q = strikes[i] ?? []; return [...q].reverse().find((e) => fr >= e.s) ?? q[0] ?? { s: NEVER, u: undefined }; };
  return (
    <>
      <SVG>
        {CH5.map((k, i) => (
          <ChCard key={k} kind={k} x={RX2(i)} y={120} w={220} h={150} start={-99} struck={pick(i).s} unstrike={pick(i).u} />
        ))}
        {/* L3: cards A and B stay */}
        {[0, 1].map((i) => <StayRing key={'st' + i} x={RX2(i)} y={120} w={220} h={150} start={l(3, 0.85)} end={l(4, 0.5)} />)}
        {/* the sheet that goes empty (A, then B, then C) */}
        <SheetCard k="A" cx={1590} cy={520} o={win(useCurrentFrame(), -99, l(2, 0))} red={l(0, 0.3)} />
        <SheetCard k="B" cx={1590} cy={520} o={win(useCurrentFrame(), l(2, 0), l(3, 0))} red={l(2, 0.05)} />
        <SheetCard k="C" cx={1590} cy={520} o={win(useCurrentFrame(), l(3, 0))} red={l(3, 0.05)} />
      </SVG>
      <Lbl x={1590} y={282} w={340} center start={l(0, 0.4)} end={l(2, 0)} size={52} color={RED} weight={900}>A empty</Lbl>
      <Lbl x={1590} y={282} w={340} center start={l(2, 0.1)} end={l(3, 0)} size={52} color={RED} weight={900}>B empty</Lbl>
      <Lbl x={1590} y={282} w={340} center start={l(3, 0.1)} size={52} color={RED} weight={900}>C empty</Lbl>
      <Lbl x={220} y={290} start={l(1, 0.5)} end={l(2, 0)} size={48} color={C.muted}>3 left</Lbl>
      <Lbl x={220} y={290} start={l(2, 0.5)} end={l(3, 0)} size={48} color={C.muted}>3 left</Lbl>
      <Lbl x={220} y={290} start={l(3, 0.85)} end={l(4, 0.5)} size={48} color={C.muted}>2 left</Lbl>
      <Row x={220} y={340} tex={T`A\text{ empty: } 3^5 = 243`} start={l(1, 0.6)} size={64} />
      <Row x={220} y={430} tex={T`B\text{ empty: } 3^5 = 243`} start={l(2, 0.6)} size={64} />
      <Row x={220} y={520} tex={T`C\text{ empty: } 2^5 = 32`} start={l(4, 0.1)} size={64} />
      <Row x={220} y={630} tex={T`243 + 243 + 32 = 518`} start={l(4, 0.6)} size={68} box={RED} />
      <Row x={220} y={750} tex={T`3125 - 518 = 2607`} start={l(5, 0.08)} size={68} />
      <Chip x={900} y={758} start={l(5, 0.85)} color={AMB} size={52}>wait…</Chip>
    </>
  );
};

// ============================================================ sol1-twice
export const Sol1Twice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const d0 = l(0, 0.5);
  const a2 = l(2, 0.1), b2 = l(2, 0.55), e3 = l(3, 0.6);
  const outs: [number, number][] = [[560, 800], [660, 800], [760, 800], [860, 800], [960, 800]];
  const key = (i: number): [number, number, number][] => [
    [0, C_ONLY[i][0], 860], [l(0, 0.1), C_ONLY[i][0], C_ONLY[i][1]],
    [a2, A_ONLY[i][0], A_ONLY[i][1]], [b2, B_ONLY[i][0], B_ONLY[i][1]], [e3 + 0, outs[i][0], outs[i][1]],
  ];
  const mini = (x: number, dash: Dashes, ps: [number, number][], t: number) => (
    <g key={x} opacity={ease(f, t, 12)} transform={`translate(${x} 250) scale(0.23) translate(-330 -130)`}>
      <CircleMap labels={false} dash={dash} sw={14} />
      {ps.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={34} fill="#fff" stroke={INK} strokeWidth={8} />)}
    </g>
  );
  return (
    <>
      <SVG>
        <CircleMap start={2} dash={{ A: [[d0, a2], [b2]], B: [[d0, b2], [e3]], C: [[a2]] }} />
        {[0, 1, 2, 3, 4].map((i) => <Mv key={i} n={i + 1} small from={4} keys={key(i)} />)}
        {mini(1210, { A: [[0]], B: [[0]] }, C_ONLY, l(3, 0.05))}
        {mini(1430, { B: [[0]], C: [[0]] }, A_ONLY, l(3, 0.18))}
        {mini(1650, { A: [[0]], C: [[0]] }, B_ONLY, l(3, 0.3))}
        <Mk x={1100} y={805} start={e3 + 16} size={34} />
      </SVG>
      {/* L1 chips */}
      <Chip x={1250} y={150} start={l(1, 0.15)} end={l(2, 0)} color={RED} size={48}>A empty −1</Chip>
      <Chip x={1250} y={250} start={l(1, 0.35)} end={l(2, 0)} color={RED} size={48}>B empty −1</Chip>
      <Chip x={1250} y={350} start={l(1, 0.62)} end={l(2, 0)} color={OK} size={48} solid>+1</Chip>
      <Lbl x={1380} y={352} start={l(1, 0.7)} end={l(2, 0)} size={44} color={C.muted}>= removed once</Lbl>
      {/* L2 tally */}
      <Row x={1260} y={150} tex={T`-1\ \ -1\ \ +1`} start={a2 + 10} end={b2} size={72} />
      <Lbl x={1260} y={260} start={a2 + 16} end={b2} size={44} color={C.muted}>B and C empty</Lbl>
      <Lbl x={1260} y={260} start={b2 + 16} end={l(3, 0)} size={44} color={C.muted}>A and C empty</Lbl>
      <Row x={1260} y={150} tex={T`-1\ \ -1\ \ +1`} start={b2 + 10} end={l(3, 0)} size={72} />
      {/* L3 */}
      <Row x={1460} y={410} tex={T`+3`} start={l(3, 0.4)} size={110} color={OK} />
      <Lbl x={1250} y={680} start={e3 + 10} size={46} color={RED} weight={900}>everyone must join</Lbl>
    </>
  );
};

// ============================================================ sol1-answer
export const Sol1Answer: SceneComponent = ({ scene }) => {
  const t = endOf(scene, 0);
  return (
    <>
      <Row x={560} y={200} tex={T`3125 - 518 + 3`} start={L(scene, 0, 0.05)} size={96} />
      <Row x={560} y={350} tex={T`2607 + 3`} start={L(scene, 0, 0.3)} size={96} />
      <Row x={560} y={500} tex={T`= 2610`} start={L(scene, 0, 0.6)} size={110} color={OK} />
      <Badge x={1480} y={470} value="A  2610" start={t} size={64} />
      <Chime start={t} />
    </>
  );
};
void [Icon, COL, TXT, B_ONLY, Chip, Mk, slot];
