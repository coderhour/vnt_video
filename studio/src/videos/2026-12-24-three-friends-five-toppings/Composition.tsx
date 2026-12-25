import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  Arrow, Badge, Card, CH, Chime, Choices, Chip, Cross, Friend, FX, FY, GRN, Lbl, L, LETTERS, LetterList, Lineup, List, listPos, LX, NEVER, OK, Ov, PDot, Pulse, QCard, RED, Row, SLUG, slotC, T, TICK, Tok, VIO, win, INK, letterPos, type Pt,
} from './parts';

export { SLUG };

const MUT = '#b8bdca';
const INTRO = [[{ id: 'cheese' }, { id: 'corn' }], [{ id: 'corn' }, { id: 'olives' }], [{ id: 'cheese' }, { id: 'olives' }]];
const FINAL = [[{ id: 'corn' }, { id: 'peppers' }], [{ id: 'corn' }, { id: 'mushrooms' }], [{ id: 'cheese' }, { id: 'olives' }]];
const SWAP = [[{ id: 'corn' }, { id: 'mushrooms' }], [{ id: 'corn' }, { id: 'peppers' }], [{ id: 'cheese' }, { id: 'olives' }]];
const EMPTY = [[], [], []];
const PX = 1130;

/** A single friend card holding two toppings (for the "same choice" demo). */
const Pair: React.FC<{ x: number; y: number; name: string; a: string; b: string; start?: number; end?: number }> = ({ x, y, name, a, b, start = -99, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      <Friend fi={1} x={x} y={y} name={name} />
      <Tok id={a} x={slotC(0, 2, x, y)[0]} y={slotC(0, 2, x, y)[1]} size={97} start={start} end={end} label="under" />
      <Tok id={b} x={slotC(1, 2, x, y)[0]} y={slotC(1, 2, x, y)[1]} size={97} start={start} end={end} label="under" />
    </div>
  );
};

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0.1);
  return (
    <>
      <List grey={{ peppers: t1, mushrooms: t1 }} ring={{ peppers: t1, mushrooms: t1 }} />
      <Lineup fill={INTRO} />
      <Row x={PX} y={330} tex={T`10 \times 10 \times 10 = 1000`} size={64} start={L(scene, 0, 0.55)} end={t1} />
      <Lbl x={PX} y={230} start={L(scene, 0, 0.15)} end={t1} size={48} color={C.muted}>every friend: 10 pairs</Lbl>
      <Lbl x={760} y={318} start={t1 + 6} color={RED} size={48}>left out!</Lbl>
      <Card x={PX} y={330} w={730} start={t1 + 12} color={VIO} size={56}>How many ways leave none out?</Card>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <List />
    <Lineup fill={EMPTY} />
    <QCard scene={scene} />
    <Choices x={PX} y={600} w={225} start={(i) => (i < 3 ? L(scene, 3, 0.1 + 0.3 * i) : L(scene, 4, 0.05 + 0.4 * (i - 3)))} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0.05), t2 = L(scene, 2, 0.05);
  const A = [[{ id: 'corn' }, { id: 'peppers' }], [{ id: 'corn' }, { id: 'mushrooms' }], [{ id: 'cheese' }, { id: 'olives' }]];
  const B = [[{ id: 'corn' }, { id: 'mushrooms' }], [{ id: 'corn' }, { id: 'peppers' }], [{ id: 'cheese' }, { id: 'olives' }]];
  return (
    <>
      <List />
      <ShowIf from={0} to={t1}><Lineup fill={EMPTY} /></ShowIf>
      <Fade from={t1} to={t2}>
        <Lineup fill={A} x={60} y={340} k={0.8} gap={20} />
        <Lbl x={770} y={400} start={t1} color={RED} size={110} weight={900}>≠</Lbl>
        <Lineup fill={B} x={880} y={340} k={0.8} gap={20} />
        <Lbl x={560} y={620} start={t1 + 20} end={t2} size={56} color={RED} center w={700}>two different ways</Lbl>
      </Fade>
      <Pair x={250} y={400} name="Lily" a="corn" b="olives" start={t2} />
      <Lbl x={545} y={470} start={t2 + 10} size={110} weight={900} color={GRN}>=</Lbl>
      <Pair x={640} y={400} name="Lily" a="olives" b="corn" start={t2 + 8} />
      <Lbl x={540} y={740} start={t2 + 24} size={56} color={GRN} center w={700}>one choice</Lbl>
    </>
  );
};

/** Mount children only while from <= frame < to. */
const ShowIf: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  return f >= from && f < to ? <>{children}</> : null;
};
const Fade: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = win(f, from, to);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} hl={false} x={80} y={135} w={1250} size={42} />
    <Choices x={80} y={445} w={235} start={() => -99} />
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

// ============================================================ sol1-picks
const SLOTS: Pt[] = [0, 1, 2].flatMap((fi) => [0, 1].map((s) => slotC(s, 2, FX[fi], FY)));
const Picks: SceneComponent = ({ scene }) => {
  const lit = [0, 1, 2].map((fi) => [0, 1].map((s) => L(scene, 0, 0.1 + 0.13 * (fi * 2 + s))));
  const tD = (j: number) => L(scene, 2, 0.35 + 0.1 * j);
  const dest = (j: number): Pt => [LX[j], 360];
  const t4 = L(scene, 4, 0.05);
  const ticks: Record<string, number> = {};
  ['cheese', 'olives', 'corn', 'peppers', 'mushrooms'].forEach((id, j) => { ticks[id] = tD(j) + 18; });
  const hover: Pt = [1060, 360];
  return (
    <>
      <List tick={ticks} blank={t4} />
      <Lineup fill={EMPTY} lit={lit} />
      <Ov>
        {SLOTS.map((p, j) => (
          <PDot key={`s${j}`} from={p} start={L(scene, 1, 0.1 + 0.12 * j)} end={j < 5 ? tD(j) + 6 : L(scene, 3, 0.05) + 6} num={String(j + 1)} />
        ))}
        {[0, 1, 2, 3, 4].map((j) => <PDot key={`m${j}`} from={SLOTS[j]} to={dest(j)} start={tD(j)} end={t4 + 4} r={24} />)}
        <PDot from={SLOTS[5]} to={hover} start={L(scene, 3, 0.05)} end={t4 + 4} glow={L(scene, 3, 0.05)} />
      </Ov>
      <Row x={PX} y={130} tex={T`3 \times 2 = 6 \text{ picks}`} size={76} start={L(scene, 1, 0.35)} end={t4} />
      <Lbl x={PX} y={290} start={L(scene, 3, 0.3)} color={VIO} size={56}>1 extra pick</Lbl>
      <Badges t={t4} />
    </>
  );
};
const Badges: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const o = ease(f, t + 6, 10);
  if (o <= 0) return null;
  return (
    <>
      {LX.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x - 36, top: 232, width: 72, height: 72, borderRadius: 36, background: i === 0 ? VIO : '#fff', border: `5px solid ${VIO}`, color: i === 0 ? '#fff' : VIO, fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>{i === 0 ? 2 : 1}</div>
      ))}
      <Row x={PX} y={130} tex={T`2 + 1 + 1 + 1 + 1 = 6`} size={64} start={t + 16} />
    </>
  );
};

// ============================================================ sol1-double
const Double: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 1, 0.02), b = L(scene, 1, 0.5), c = L(scene, 1, 0.62);
  const sweep = [0, 1, 2, 3, 4].map((i) => LX[i]);
  let rx = LX[0];
  if (f >= a) {
    const k = ease(f, a, b - a);
    const pos = k * 4;
    const i = Math.min(3, Math.floor(pos));
    rx = sweep[i] + (sweep[i + 1] - sweep[i]) * (pos - i);
    if (f >= b) rx = LX[4] + (LX[2] - LX[4]) * ease(f, b, c - b);
  }
  const t3 = L(scene, 3, 0.55);
  return (
    <>
      <List />
      <Lineup fill={[[{ id: 'corn', at: t3 }], [{ id: 'corn', at: t3 + 8 }], []]} hl={[[L(scene, 3, 0.5)], [L(scene, 3, 0.5)]]} />
      <Ov>{f >= a && <circle cx={rx} cy={190} r={58} fill="none" stroke={VIO} strokeWidth={6} opacity={ease(f, a, 6)} />}</Ov>
      <div style={{ position: 'absolute', left: PX - 20, top: 100, width: 790, height: 440, background: '#fff', borderRadius: 26, border: `4px solid ${C.line}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Lbl x={PX + 10} y={116} start={-99} size={36} color={C.muted}>step</Lbl>
      <Lbl x={1690} y={116} start={-99} size={36} color={C.muted}>ways</Lbl>
      <Lbl x={PX + 10} y={190} start={L(scene, 0, 0.5)} size={46}>topping picked twice</Lbl>
      <Row x={1700} y={170} tex="5" size={80} color={VIO} start={b} />
      <Lbl x={PX + 10} y={330} start={L(scene, 2, 0.05)} size={46}>who shares it</Lbl>
      <Pairs scene={scene} />
      <Row x={1700} y={310} tex="3" size={80} color={VIO} start={L(scene, 3, 0.1)} />
      <Badge2 t={t3 + 14} />
    </>
  );
};
const Pairs: SceneComponent = ({ scene }) => {
  const names = ['Max – Lily', 'Max – Sam', 'Lily – Sam'];
  const ts = [L(scene, 2, 0.4), L(scene, 2, 0.62), L(scene, 2, 0.84)];
  const pick = L(scene, 3, 0.5);
  return (
    <>
      {names.map((n, i) => (
        <Chip key={n} x={PX + 10 + i * 255} y={430} start={ts[i]} color={i === 0 ? VIO : C.muted} size={34}>{n}</Chip>
      ))}
      <Chip x={PX + 10} y={430} start={pick} color={VIO} solid size={34}>Max – Lily</Chip>
    </>
  );
};
const Badge2: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 10);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: LX[2] - 34, top: 322, width: 68, height: 68, borderRadius: 34, background: VIO, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>2</div>;
};

// ============================================================ sol1-rest
const Rest: SceneComponent = ({ scene }) => {
  const pairs = ['Cheese + Olives', 'Cheese + Peppers', 'Cheese + Mushrooms', 'Olives + Peppers', 'Olives + Mushrooms', 'Peppers + Mushrooms'];
  const t0 = L(scene, 0, 0.1), t1 = L(scene, 1, 0.1), t2 = L(scene, 2, 0.3), t3 = L(scene, 3, 0.2), t4 = L(scene, 4, 0.2);
  const fill = [
    [{ id: 'corn' }, { id: 'peppers', at: t4, from: listPos('peppers') }],
    [{ id: 'corn' }, { id: 'mushrooms', at: t4 + 14, from: listPos('mushrooms') }],
    [{ id: 'cheese', at: t2 }, { id: 'olives', at: t2 + 10 }],
  ];
  const sw = L(scene, 4, 0.62);
  return (
    <>
      <List ring={{ cheese: t0 + 8, olives: t0 + 8, peppers: t0 + 8, mushrooms: t0 + 8 }} ringColor={GRN} dim={{ corn: t0 }} />
      <Lineup fill={fill} hl={[[NEVER], [NEVER], [t0]]} />
      <Ov>
        <Cross p={listPos('corn')} start={t0} size={44} />
        <Pulse p={listPos('peppers')} start={t2 + 18} />
        <Pulse p={listPos('mushrooms')} start={t2 + 18} />
        <Pulse p={slotC(1, 2, FX[0], FY)} start={t3} color={VIO} />
        <Pulse p={slotC(1, 2, FX[1], FY)} start={t3} color={VIO} />
      </Ov>
      {pairs.map((p, i) => (
        <Lbl key={p} x={PX + (i % 2) * 370} y={100 + Math.floor(i / 2) * 56} start={L(scene, 1, 0.12 + 0.12 * i)} end={i === 0 ? t2 : undefined} size={34} color={INK}>{p}</Lbl>
      ))}
      <Lbl x={PX} y={100} start={t2} size={34} color={VIO}>{pairs[0]}</Lbl>
      <Lbl x={PX} y={290} start={t1 + 30} size={46}>Sam’s two</Lbl>
      <Row x={1700} y={270} tex="6" size={80} color={VIO} start={t1 + 30} />
      <Lbl x={PX} y={400} start={sw} size={46}>last two</Lbl>
      <Row x={1700} y={380} tex="2" size={80} color={VIO} start={sw} />
      <Lbl x={PX} y={480} start={sw} size={38} color={C.muted}>or swapped:</Lbl>
      <Lineup fill={SWAP} x={PX} y={530} k={0.6} gap={20} start={sw} />
    </>
  );
};

// ============================================================ sol1-total
const Total: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0.05), t2 = L(scene, 2, 0.15);
  return (
    <>
      <List />
      <Lineup fill={FINAL} hl={[[t2, undefined, VIO], [t2, undefined, VIO]]} />
      <Ov>{[0, 1].map((fi) => <Pulse key={fi} p={slotC(0, 2, FX[fi], FY)} start={t2 + 6} color={VIO} />)}</Ov>
      <Row x={PX} y={130} tex={T`5 \times 3 \times 6 \times 2`} size={80} start={L(scene, 0, 0.2)} />
      <Row x={PX} y={250} tex={T`= 15 \times 12`} size={80} start={t1} />
      <Row x={PX} y={370} tex={T`= 180`} size={88} start={L(scene, 1, 0.6)} box={GRN} />
      <Badge x={1500} y={640} value="C" start={L(scene, 1, 0.85)} />
      <Chime start={L(scene, 1, 1.0)} />
      <Chip x={180} y={715} start={t2} color={VIO} size={42}>shared: Corn</Chip>
      <Chip x={540} y={715} start={t2 + 12} color={VIO} size={42}>by: Max + Lily</Chip>
      <Lbl x={180} y={788} start={t2 + 28} size={40} color={OK}>✓ only one way to read it</Lbl>
    </>
  );
};

// ============================================================ sol2-start
const Start: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0.05), t2 = L(scene, 2, 0.05), t12 = L(scene, 1, 0.5);
  const tray = ['corn', 'peppers', 'mushrooms'];
  const tx = [1250, 1490, 1720];
  return (
    <>
      <List dim={{ cheese: t2 + 14, olives: t2 + 14 }} />
      <Lineup fill={[[{ id: 'cheese', at: t2 + 8 }, { id: 'olives', at: t2 + 18 }], [], []]} hl={[[t2]]} />
      <Ov>
        <Arrow a={[300, 740]} b={[500, 740]} start={L(scene, 0, 0.3)} color={VIO} />
        <Arrow a={[600, 740]} b={[800, 740]} start={L(scene, 0, 0.6)} color={VIO} />
      </Ov>
      <Lbl x={190} y={770} start={L(scene, 0, 0.3)} size={42} color={VIO}>Max, then Lily, then Sam</Lbl>
      <Row x={PX} y={130} tex={T`5 \times 4 = 20`} size={76} start={t1} end={t2} />
      <Row x={PX} y={250} tex={T`20 \div 2 = 10 \text{ pairs}`} size={76} start={t12} end={t2} />
      <Lbl x={PX + 24} y={122} start={t2 + 20} size={44} color={VIO}>still missing</Lbl>
      {tray.map((id, i) => <Tok key={id} id={id} x={tx[i]} y={250} size={100} start={t2 + 30 + 10 * i} label="below" />)}
      <div style={{ position: 'absolute', left: PX, top: 110, width: 730, height: 290, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 26, opacity: ease(useCurrentFrame(), t2 + 20, 10), pointerEvents: 'none' }} />
      <Lbl x={PX} y={440} start={t2 + 50} size={46} color={C.muted}>Case 1: no match</Lbl>
      <Lbl x={PX} y={510} start={t2 + 62} size={46} color={C.muted}>Case 2: one match</Lbl>
      <Lbl x={PX} y={580} start={t2 + 74} size={46} color={C.muted}>Case 3: full match</Lbl>
    </>
  );
};

// ============================================================ sol2-cases
const Cases: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const lily1 = [{ id: 'corn', at: l(0, 0.35), end: l(3, 0.05) }, { id: 'peppers', at: l(0, 0.5), end: l(3, 0.05) }];
  const lily2 = [{ id: 'olives', at: l(3, 0.45), end: l(5, 0.05) }, { id: 'corn', at: l(3, 0.6), end: l(5, 0.05) }];
  const lily3 = [{ id: 'cheese', at: l(5, 0.2) }, { id: 'olives', at: l(5, 0.3) }];
  const sam2 = [{ id: 'peppers', at: l(4, 0.5), end: l(5, 0.05) }, { id: 'mushrooms', at: l(4, 0.62), end: l(5, 0.05) }];
  const lilyTok = (a: { id: string; at: number; end?: number }[], base: number) => a.map((t, i) => <Tok key={`${base}-${i}`} id={t.id} x={slotC(i, 2, FX[1], FY)[0]} y={slotC(i, 2, FX[1], FY)[1]} size={97} start={t.at} end={t.end} from={listPos(t.id)} label="under" />);
  const samTok = (a: { id: string; at: number; end?: number }[], base: number) => a.map((t, i) => <Tok key={`${base}-${i}`} id={t.id} x={slotC(i, 2, FX[2], FY)[0]} y={slotC(i, 2, FX[2], FY)[1]} size={97} start={t.at} end={t.end} from={listPos(t.id)} label="under" />);
  const pairs = ['Corn + Peppers', 'Corn + Mushrooms', 'Peppers + Mushrooms'];
  const q = slotC(1, 2, FX[2], FY);
  return (
    <>
      <List />
      <Lineup fill={[[{ id: 'cheese' }, { id: 'olives' }], [], [{ id: 'mushrooms', at: l(1, 0.3), end: l(3, 0.05) }]]} />
      {lilyTok(lily1, 1)}
      {lilyTok(lily2, 2)}
      {lilyTok(lily3, 3)}
      {samTok(sam2, 4)}
      <Lbl x={q[0] - 24} y={q[1] - 38} start={l(1, 0.5)} end={l(3, 0.05)} size={72} color={VIO}>?</Lbl>
      <Ov><Cross p={[FX[2] + 135, FY + 150]} start={l(5, 0.5)} size={70} /></Ov>
      {/* left notes */}
      <LilyPairs scene={scene} pairs={pairs} />
      <Lbl x={180} y={730} start={l(1, 0.1)} end={l(3, 0.05)} size={38}>still missing: Mushrooms</Lbl>
      <Lbl x={180} y={785} start={l(1, 0.4)} end={l(3, 0.05)} size={38} color={VIO}>Sam: Mushrooms + any of the other four</Lbl>
      <Lbl x={180} y={730} start={l(3, 0.1)} end={l(4, 0.05)} size={38}>match: Cheese or Olives</Lbl>
      <Lbl x={180} y={785} start={l(3, 0.35)} end={l(4, 0.05)} size={38} color={VIO}>new: Corn, Peppers or Mushrooms</Lbl>
      <Lbl x={180} y={730} start={l(4, 0.1)} end={l(5, 0.05)} size={38}>still missing: Peppers + Mushrooms</Lbl>
      <Lbl x={180} y={785} start={l(4, 0.4)} end={l(5, 0.05)} size={38} color={VIO}>Sam takes both</Lbl>
      <Lbl x={180} y={730} start={l(5, 0.3)} size={38}>missing: Corn, Peppers, Mushrooms</Lbl>
      <Lbl x={180} y={785} start={l(5, 0.5)} size={38} color={RED}>3 missing, but Sam has only 2 picks</Lbl>
      {/* right table */}
      <Lbl x={PX} y={100} start={l(0, 0.05)} size={46} color={C.muted}>Case 1: no match</Lbl>
      <Row x={PX} y={160} tex="3" size={72} start={l(0, 0.6)} end={l(1, 0.6)} />
      <Row x={PX} y={160} tex={T`3 \times 4`} size={72} start={l(1, 0.6)} end={l(2, 0.1)} />
      <Row x={PX} y={160} tex={T`3 \times 4 = 12`} size={72} start={l(2, 0.1)} />
      <Lbl x={PX} y={290} start={l(3, 0.05)} size={46} color={C.muted}>Case 2: one match</Lbl>
      <Row x={PX} y={350} tex={T`2 \times 3`} size={72} start={l(3, 0.7)} end={l(4, 0.05)} />
      <Row x={PX} y={350} tex={T`2 \times 3 = 6`} size={72} start={l(4, 0.05)} />
      <Row x={PX} y={450} tex={T`6 \times 1 = 6`} size={72} start={l(4, 0.75)} />
      <Lbl x={PX} y={570} start={l(5, 0.05)} size={46} color={C.muted}>Case 3: full match</Lbl>
      <Row x={PX} y={630} tex="0" size={80} color={RED} start={l(5, 0.6)} />
    </>
  );
};
const LilyPairs: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; pairs: string[] }> = ({ scene, pairs }) => (
  <>
    {pairs.map((p, i) => <Chip key={p} x={100 + [0, 335, 725][i]} y={730} start={L(scene, 0, 0.2 + 0.2 * i)} end={L(scene, 1, 0.05)} color={VIO} size={34}>{p}</Chip>)}
  </>
);

// ============================================================ sol2-total
const Total2: SceneComponent = ({ scene }) => (
  <>
    <Row x={PX} y={130} tex={T`12 + 6 = 18`} size={80} start={L(scene, 0, 0.1)} />
    <Lbl x={PX} y={240} start={L(scene, 0, 0.5)} size={40} color={C.muted}>ways for each of Max’s pairs</Lbl>
    <Row x={PX} y={330} tex={T`10 \times 18 = 180`} size={80} start={L(scene, 1, 0.1)} box={GRN} />
    <Lbl x={PX} y={470} start={L(scene, 1, 0.6)} size={44} color={OK}>✓ same as Solution 1: 180</Lbl>
    <Chime start={L(scene, 1, 1.0)} />
    <Card x={150} y={200} w={920} start={L(scene, 2, 0.2)} color={GRN} size={52}>few people → go friend by friend</Card>
    <Card x={150} y={400} w={920} start={L(scene, 3, 0.2)} color={VIO} size={52}>one extra pick → Solution 1</Card>
  </>
);

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const a = l(0), b = l(1), c = l(2), d = l(3), e = l(4);
  const BIG = (id: string, val: string, s: number, en?: number) => <Chip x={PX} y={130} start={s} end={en} color={RED} solid size={60}>{id}  {val}</Chip>;
  return (
    <>
      <Fade from={a} to={b}><List grey={{ peppers: l(0, 0.4), mushrooms: l(0, 0.4) }} ring={{ peppers: l(0, 0.4), mushrooms: l(0, 0.4) }} /></Fade>
      <Fade from={b} to={NEVER}><List /></Fade>
      {/* E */}
      <Fade from={a} to={b}>
        <Lineup fill={INTRO} />
        <Lbl x={560} y={318} start={l(0, 0.45)} color={RED} size={42}>left out, still counted</Lbl>
      </Fade>
      {BIG('E', '1000', a, b)}
      <Row x={PX} y={250} tex={T`10 \times 10 \times 10 = 1000`} size={62} start={l(0, 0.2)} end={b} />
      {/* B */}
      <Fade from={b} to={c}>
        <Lineup fill={FINAL} x={180} y={330} k={0.6} gap={20} />
        <Lbl x={433} y={518} start={b + 10} color={RED} size={44} center w={400}>swap!</Lbl>
        <Lineup fill={SWAP} x={180} y={575} k={0.6} gap={20} />
      </Fade>
      {BIG('B', '90', b, c)}
      <Row x={PX} y={250} tex={T`5 \times 3 \times 6`} size={68} start={l(1, 0.3)} end={c} />
      <Row x={PX + 350} y={250} tex={T`\times 2`} size={68} color={MUT} start={l(1, 0.6)} end={c} />
      <Lbl x={PX} y={350} start={l(1, 0.6)} end={c} size={44} color={RED}>the swap is missing</Lbl>
      {/* D */}
      <Fade from={c} to={e}>
        <Chip x={180} y={330} start={c + 20} color={RED} size={46}>Max, Lily</Chip>
        <Chip x={180} y={440} start={c + 40} color={RED} size={46}>Lily, Max</Chip>
        <Ov>
          <Arrow a={[470, 360]} b={[690, 430]} start={d} color={RED} />
          <Arrow a={[470, 470]} b={[690, 450]} start={d + 6} color={RED} />
        </Ov>
        <Tok id="corn" x={780} y={440} size={150} start={d} />
        <Lbl x={780} y={540} start={d + 12} size={44} center w={400} color={INK}>same corn!</Lbl>
      </Fade>
      {BIG('D', '360', c, e)}
      <Row x={PX} y={250} tex={T`5 \times 6 \times 6 \times 2`} size={68} start={l(2, 0.3)} end={e} />
      <Lbl x={PX} y={350} start={l(2, 0.55)} end={e} size={48} color={RED}>first 6 = 3 × 2</Lbl>
      <Lbl x={PX} y={412} start={l(2, 0.55)} end={e} size={40} color={RED}>(sharing pair, in order)</Lbl>
      <Row x={PX} y={500} tex={T`360 \div 2 = 180`} size={68} start={l(3, 0.4)} end={e} />
      {/* A */}
      <Fade from={e} to={NEVER}>
        <Chip x={180} y={330} start={e + 10} color={RED} size={46}>Max – Lily</Chip>
        <Chip x={180} y={430} start={e + 24} color={RED} size={46}>Max – Sam</Chip>
        <Chip x={180} y={530} start={e + 38} color={RED} size={46}>Lily – Sam</Chip>
      </Fade>
      {BIG('A', '60', e)}
      <Row x={PX} y={250} tex={T`5 \times 6 \times 2`} size={68} start={l(4, 0.3)} />
      <Row x={PX + 345} y={250} tex={T`\times 3`} size={68} color={MUT} start={l(4, 0.55)} />
      <Lbl x={PX} y={350} start={l(4, 0.55)} size={44} color={RED}>who shares is missing</Lbl>
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => {
  const from = [0, 1, 2, 3, 4].map((i) => L(scene, 0, 0.05 + 0.04 * i)).concat([L(scene, 0, 0.5), L(scene, 0, 0.6), L(scene, 0, 0.7)]);
  return (
    <>
      <LetterList from={from} />
      <Lineup fill={EMPTY} n={3} />
      <Chip x={PX + 20} y={400} start={L(scene, 0, 0.5)} color={VIO} size={48}>8 toppings</Chip>
      <Chip x={PX + 20} y={500} start={L(scene, 1, 0.2)} color={GRN} size={48}>3 friends, 3 each</Chip>
      <Chip x={PX + 20} y={600} start={L(scene, 1, 0.6)} color={RED} size={48}>none left out</Chip>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <LetterList from={[-99, -99, -99, -99, -99, -99, -99, -99]} />
    <Lineup fill={EMPTY} n={3} />
    <Card x={150} y={735} w={1000} start={-99} size={42}>8 toppings · 3 friends · 3 each · none left out</Card>
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VA: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const src = letterPos;
  const fill = [
    [{ id: 'A', at: l(1, 0.5) }, { id: 'B', at: l(3, 0.3) }, { id: 'C', at: l(3, 0.4) }],
    [{ id: 'A', at: l(1, 0.58) }, { id: 'D', at: l(3, 0.7) }, { id: 'E', at: l(3, 0.8) }],
    [{ id: 'F', at: l(2, 0.55) }, { id: 'G', at: l(2, 0.6) }, { id: 'H', at: l(2, 0.65) }],
  ];
  const fillSlots = [
    [undefined, fill[0][1], fill[0][2]],
    [undefined, fill[1][1], fill[1][2]],
    fill[2],
  ];
  void fillSlots;
  return (
    <>
      <LetterList from={[-99, -99, -99, -99, -99, -99, -99, -99]} />
      <Lineup fill={fill} n={3} src={src} />
      <Row x={PX} y={110} tex={T`3 \times 3 = 9 \text{ picks}`} size={60} start={l(0, 0.1)} />
      <Row x={PX} y={195} tex={T`9 - 8 = 1 \text{ extra}`} size={60} start={l(0, 0.55)} />
      <Row x={PX} y={285} tex={T`8 \times 3`} size={60} start={l(1, 0.5)} end={l(2, 0.55)} />
      <Row x={PX} y={285} tex={T`8 \times 3 \times 35`} size={60} start={l(2, 0.55)} end={l(3, 0.8)} />
      <Row x={PX} y={285} tex={T`8 \times 3 \times 35 \times 6`} size={60} start={l(3, 0.8)} end={l(4, 0.74)} />
      <Row x={PX} y={285} tex={T`8 \times 3 \times 35 \times 6 = 5040`} size={56} start={l(4, 0.74)} box={GRN} />
      <Lbl x={PX} y={398} start={l(1, 0.5)} size={38} color={C.muted}>8 shared toppings, 3 pairs of friends</Lbl>
      <Row x={PX} y={455} tex={T`(7 \times 6 \times 5) \div 6 = 35`} size={56} start={l(2, 0.3)} />
      <Lbl x={PX} y={530} start={l(2, 0.6)} size={38} color={C.muted}>÷ 6: 3 toppings, 3 × 2 × 1 orders</Lbl>
      <Row x={PX} y={595} tex={T`(4 \times 3) \div 2 = 6`} size={56} start={l(3, 0.3)} />
      <Lbl x={PX} y={670} start={l(3, 0.6)} size={38} color={C.muted}>Lily gets the rest</Lbl>
      <Chime start={l(4, 1.0)} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const t0 = L(scene, 0, 0.2), t1 = L(scene, 1, 0.1);
  const dots = [0, 1, 2, 3, 4, 5];
  const dx = (j: number) => (j < 5 ? LX[j] : 1070);
  return (
    <>
      <List />
      <Ov>
        {dots.map((j) => <PDot key={j} from={[dx(j), 380]} start={t0 + 6 * j} r={34} glow={j === 5 ? t1 : undefined} />)}
      </Ov>
      <Chip x={PX + 100} y={300} start={t0} color={VIO} size={56}>6 picks</Chip>
      <Chip x={PX + 100} y={400} start={t0 + 14} color={GRN} size={56}>5 toppings</Chip>
      <Card x={150} y={560} w={900} start={L(scene, 1, 0.2)} color={VIO} size={56}>1 extra pick → 1 repeat</Card>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-picks': Picks,
  'sol1-double': Double,
  'sol1-rest': Rest,
  'sol1-total': Total,
  'sol2-start': Start,
  'sol2-cases': Cases,
  'sol2-total': Total2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: five topping tokens above three friend cards with empty slots. No answer, no choices. */
export const Thumb: React.FC = () => {
  const xs = [90, 270, 450, 630, 810];
  const ids = ['cheese', 'olives', 'corn', 'peppers', 'mushrooms'];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Pick</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>2 Each</span>]}>
      <div style={{ position: 'relative', width: 900, height: 720, transform: 'scale(0.72)', transformOrigin: 'center' }}>
        {ids.map((id, i) => <Tok key={id} id={id} x={xs[i]} y={100} size={140} label="none" />)}
        {[0, 1, 2].map((fi) => <Friend key={fi} fi={fi} x={25 + fi * 290} y={340} />)}
        <Ov>
          {[0, 1, 2].map((fi) => <Arrow key={fi} a={[160 + fi * 290, 250]} b={[160 + fi * 290, 325]} start={-99} color={VIO} w={10} />)}
        </Ov>
      </div>
    </ThumbFrame>
  );
};
void [Tex, Lineup, FY, FX, CH, LETTERS, Pair];
