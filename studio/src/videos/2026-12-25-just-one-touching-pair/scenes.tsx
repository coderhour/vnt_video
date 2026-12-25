import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import {
  AMB, Arc, B10, B12, BIG, Bracket, Card, caretX, Carets, CHAIRS, Chime, Chip, Choices, cx, endOf, GRN, INK, L, Lbl, Mark, Morph,
  NEVER, OK, Pill, QCard, RED, Row, SMALL, Strip, T, Table, Tile, TICK, VIO, win, type Geo, type Kind, type Piece,
} from './parts';

const Q = (set: number[], pair: number[] = []) => (k: number): Kind => (pair.includes(k) ? 'pair' : set.includes(k) ? 'loner' : 'plain');
const rng = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** pair on [p, p+1]: blocked neighbours, the rest free. */
const PS = (p: number) => (k: number): Kind => (k === p || k === p + 1 ? 'pair' : k === p - 1 || k === p + 2 ? 'blocked' : 'free');
const RX = 120;

// ============================================================ intro
const PICKS = [[1, 5, 6, 11], [2, 3, 4, 9], [3, 4, 8, 9], [2, 5, 8, 11]];
const PARCS = [[5], [2, 3], [3, 8], []];
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.04);
  const i = Math.floor((f - t0) / 30);
  const cur = f >= t0 && i >= 0 && i < 4 && (f - t0) % 30 < 24 ? i : -1;
  const m = ease(f, L(scene, 1, 0), 20), lp = (a: number, b: number) => a + (b - a) * m;
  const g: Geo = { x0: lp(BIG.x0, SMALL.x0), dx: lp(BIG.dx, SMALL.dx), size: lp(BIG.size, SMALL.size), y: lp(BIG.y, SMALL.y) };
  return (
    <>
      <div style={{ opacity: m }}><QCard /></div>
      <Strip g={g} kinds={(k) => (cur >= 0 && PICKS[cur].includes(k) ? 'loner' : 'plain')} />
      {PARCS.flatMap((a, j) => a.map((k) => <Arc key={`${j}-${k}`} k={k} start={t0 + 30 * j} end={t0 + 30 * j + 24} color={VIO} />))}
      <Pill x={960} y={600} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} color={VIO}>about 3 in 4 have neighbors</Pill>
      <Pill x={960} y={600} start={L(scene, 1, 0.08)} color={RED}>exactly ONE pair?</Pill>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 2, 0.3), b = L(scene, 3, 0), c = L(scene, 3, 0.5), d = L(scene, 4, 0);
  const e = f >= a && f < b ? 1 : f >= b && f < c ? 2 : f >= c && f < d ? 3 : 0;
  const sets = [[], [2, 3, 7, 10], [2, 3, 4, 9], [2, 3, 7, 8]];
  const pairs = [[], [2, 3], [], []];
  return (
    <>
      <QCard hl={L(scene, 1, 0.35)} />
      <Strip g={SMALL} kinds={Q(sets[e], pairs[e])} />
      <Arc g={SMALL} k={2} start={a} end={b} color={VIO} />
      <Arc g={SMALL} k={2} start={b} end={c} />
      <Arc g={SMALL} k={3} start={b + 12} end={c} />
      <Arc g={SMALL} k={2} start={c} end={d} />
      <Arc g={SMALL} k={7} start={c + 12} end={d} />
      <Mark x={1830} y={450} ok start={a + 10} end={b} />
      <Mark x={1830} y={450} ok={false} start={b + 24} end={c} />
      <Mark x={1830} y={450} ok={false} start={c + 24} end={d} />
      <Choices x={150} y={600} start={-99} hi={(ff, i) => { const s = L(scene, 4, 0.08 + 0.16 * i); return Math.sin(Math.min(1, Math.max(0, (ff - s) / 22)) * Math.PI); }} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Geo = { ...BIG, y: 480 };
  const from = [660, 820, 980, 1140], to = [980, 820, 1140, 660], num = [7, 3, 10, 2];
  const p = ease(f, L(scene, 1, 0.25), 30);
  const chipO = ease(f, L(scene, 0, 0.3), 12) * (1 - ease(f, L(scene, 2, 0), 8));
  const stripO = ease(f, L(scene, 2, 0), 8) * (1 - ease(f, L(scene, 3, 0), 8));
  const goal = ease(f, L(scene, 3, 0.05), 14);
  return (
    <>
      <div style={{ opacity: chipO }}>
        {num.map((n, i) => (
          <div key={n} style={{ position: 'absolute', left: from[i] + (to[i] - from[i]) * p - 55, top: 170, width: 110, height: 110, borderRadius: 20, background: AMB, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
        ))}
        <div style={{ position: 'absolute', left: 520, top: 150, fontSize: 130, fontWeight: 900, color: C.muted, opacity: ease(f, L(scene, 1, 0.2), 10) }}>{'{'}</div>
        <div style={{ position: 'absolute', left: 1210, top: 150, fontSize: 130, fontWeight: 900, color: C.muted, opacity: ease(f, L(scene, 1, 0.2), 10) }}>{'}'}</div>
        <Pill x={900} y={310} start={L(scene, 1, 0.7)} color={OK}>same pick</Pill>
      </div>
      <div style={{ opacity: stripO }}>
        <Strip g={g} kinds={Q([2, 3, 4, 9])} />
      </div>
      <Arc g={g} k={2} start={L(scene, 2, 0.15)} end={L(scene, 3, 0)} />
      <Arc g={g} k={3} start={L(scene, 2, 0.45)} end={L(scene, 3, 0)} />
      <Pill x={960} y={650} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} color={RED}>2 pairs ✗</Pill>
      <div style={{ opacity: goal }}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <Tile x={528} y={400} size={120} kind="pair" />
          <Tile x={652} y={400} size={120} kind="pair" />
          <path d="M528 334 Q590 270 652 334" fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" />
          <Tile x={920} y={400} size={120} kind="loner" />
          <Tile x={1180} y={400} size={120} kind="loner" />
          <text x={790} y={412} fontSize={90} fontWeight={900} fill={C.muted} textAnchor="middle" dominantBaseline="central">+</text>
          <text x={1050} y={412} fontSize={90} fontWeight={900} fill={C.muted} textAnchor="middle" dominantBaseline="central">+</text>
        </svg>
        <Lbl x={590} y={490} w={400} center size={48} color={VIO} start={L(scene, 3, 0.2)}>touching pair</Lbl>
        <Lbl x={920} y={490} w={300} center size={48} color={AMB} start={L(scene, 3, 0.45)}>loner</Lbl>
        <Lbl x={1180} y={490} w={300} center size={48} color={AMB} start={L(scene, 3, 0.65)}>loner</Lbl>
      </div>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={130} w={1100} size={38} />
    <Choices x={80} y={560} w={200} size={42} start={-99} />
    <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-end
const GoalCard: React.FC<{ start: number }> = ({ start }) => (
  <Card x={1380} y={130} w={480} start={start} size={40}>
    <span style={{ color: VIO }}>pair</span> + <span style={{ color: AMB }}>loner</span> + <span style={{ color: AMB }}>loner</span>
  </Card>
);
export const Sol1End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mir = L(scene, 5, 0.5);
  const kinds = (k: number): Kind => {
    if (f < L(scene, 1, 0.35)) return 'plain';
    if (f >= mir) return k === 11 || k === 12 ? 'pair' : k === 10 ? 'blocked' : 'free';
    if (k === 1 || k === 2) return 'pair';
    if (k === 3) return f >= L(scene, 1, 0.7) ? 'blocked' : 'plain';
    return f >= L(scene, 2, 0.2) ? 'free' : 'plain';
  };
  const n = [...Array(8)].filter((_, j) => f >= L(scene, 4, 0.3 + 0.07 * j)).length;
  return (
    <>
      <GoalCard start={L(scene, 0, 0.2)} />
      <Strip kinds={kinds} op={ease(f, L(scene, 0, 0.3), 12)} />
      <Arc k={1} start={L(scene, 1, 0.4)} end={mir} color={VIO} />
      <Arc k={11} start={mir} color={VIO} />
      <Bracket a={4} b={12} start={L(scene, 2, 0.5)} end={mir} label="9 numbers, choose 2" />
      <Row x={RX} y={590} start={L(scene, 3, 0.3)} tex={T`\dfrac{9 \times 8}{2} = 36`} size={56} />
      <Lbl x={560} y={640} size={44} color={C.muted} start={L(scene, 3, 0.65)}>4, 7 = 7, 4</Lbl>
      {[...Array(8)].map((_, j) => <Arc key={j} k={4 + j} start={L(scene, 4, 0.3 + 0.07 * j)} end={mir} />)}
      <Lbl x={1000} y={620} size={60} color={RED} start={L(scene, 4, 0.3)} end={mir}>{n} bad pairs</Lbl>
      <Row x={RX} y={765} start={L(scene, 5, 0.15)} tex={T`36 - 8 = 28`} size={56} />
      <Table x={920} y={620} w={940} rows={[{ t: '1–2 and 11–12: 28 each', start: L(scene, 5, 0.62) }]} />
    </>
  );
};

// ============================================================ sol1-next
export const Sol1Next: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv = L(scene, 0, 0.3), mir = L(scene, 3, 0.05);
  const kinds = (k: number): Kind => {
    if (f < mv) return k === 1 || k === 2 ? 'pair' : k === 3 ? 'blocked' : 'free';
    if (f >= mir) return k === 10 || k === 11 ? 'pair' : k === 9 || k === 12 ? 'blocked' : 'free';
    if (k === 2 || k === 3) return 'pair';
    if (k === 1 || k === 4) return f >= L(scene, 0, 0.55) ? 'blocked' : 'plain';
    return 'free';
  };
  const n = [...Array(7)].filter((_, j) => f >= L(scene, 2, 0.15 + 0.06 * j)).length;
  return (
    <>
      <GoalCard start={-99} />
      <Strip kinds={kinds} />
      <Arc k={1} start={-99} end={mv} color={VIO} />
      <Arc k={2} start={mv} end={mir} color={VIO} />
      <Arc k={10} start={mir} color={VIO} />
      <Bracket a={5} b={12} start={L(scene, 1, 0.1)} end={mir} label="8 numbers, choose 2" />
      <Row x={RX} y={590} start={L(scene, 1, 0.55)} tex={T`\dfrac{8 \times 7}{2} = 28`} size={56} />
      {[...Array(7)].map((_, j) => <Arc key={j} k={5 + j} start={L(scene, 2, 0.15 + 0.06 * j)} end={mir} />)}
      <Lbl x={1000} y={620} size={60} color={RED} start={L(scene, 2, 0.15)} end={mir}>{n} bad pairs</Lbl>
      <Row x={RX} y={765} start={L(scene, 2, 0.62)} tex={T`28 - 7 = 21`} size={56} />
      <Table x={920} y={620} w={940} rows={[{ t: '1–2 and 11–12: 28 each', start: -99 }, { t: '2–3 and 10–11: 21 each', start: L(scene, 3, 0.3) }]} />
    </>
  );
};

// ============================================================ sol1-middle
export const Sol1Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m1 = L(scene, 0, 0.08), m3 = L(scene, 3, 0), m5 = L(scene, 5, 0);
  const step = Math.min(6, Math.max(0, Math.floor((f - L(scene, 5, 0.25)) / (0.09 * scene.lines[5].frames))));
  const kinds = (k: number): Kind => {
    if (f < m1) return k === 10 || k === 11 ? 'pair' : k === 9 || k === 12 ? 'blocked' : 'free';
    if (f >= m5) return PS(3 + step)(k);
    if (f >= L(scene, 3, 0.05)) return PS(4)(k);
    return PS(3)(k);
  };
  const a = (j: number) => L(scene, 1, 0.4 + 0.07 * j);
  const nA = [...Array(6)].filter((_, j) => f >= a(j)).length;
  const nSpots = f >= L(scene, 5, 0.25) ? step + 1 : 0;
  return (
    <>
      <GoalCard start={-99} />
      <Strip kinds={kinds} />
      <Arc k={10} start={-99} end={m1} color={VIO} />
      <Arc k={3} start={m1} end={L(scene, 3, 0.05)} color={VIO} />
      <Arc k={4} start={L(scene, 3, 0.05)} end={m5} color={VIO} />
      <Arc k={3 + step} start={m5} color={VIO} />
      {/* line 0-2: pieces 1 and 6-12 */}
      <Bracket a={1} b={1} start={L(scene, 0, 0.75)} end={m3} label="piece 1" size={44} />
      <Bracket a={6} b={12} start={L(scene, 0, 0.8)} end={m3} label="piece 2" size={44} />
      <Lbl x={cx(BIG, 1)} y={538} w={300} center size={44} color={RED} start={L(scene, 1, 0.1)} end={m3}>0 pairs</Lbl>
      <Lbl x={(cx(BIG, 6) + cx(BIG, 12)) / 2} y={538} w={600} center size={44} color={RED} start={a(0)} end={m3}>{nA} pairs</Lbl>
      {[...Array(6)].map((_, j) => <Arc key={j} k={6 + j} start={a(j)} end={m3} />)}
      <Row x={RX} y={625} start={L(scene, 0, 0.82)} end={m3} tex={T`\dfrac{8 \times 7}{2} = 28`} size={50} />
      <Row x={RX} y={780} start={L(scene, 2, 0.3)} end={m3} tex={T`28 - 6 = 22`} size={56} />
      {/* line 3: pair on 4,5 */}
      <Bracket a={1} b={2} start={L(scene, 3, 0.2)} end={L(scene, 4, 0)} label="piece 1" size={44} />
      <Bracket a={7} b={12} start={L(scene, 3, 0.2)} end={L(scene, 4, 0)} label="piece 2" size={44} />
      <Arc k={1} start={L(scene, 3, 0.3)} end={L(scene, 4, 0)} />
      {[...Array(5)].map((_, j) => <Arc key={j} k={7 + j} start={L(scene, 3, 0.35 + 0.06 * j)} end={L(scene, 4, 0)} />)}
      <Lbl x={(cx(BIG, 1) + cx(BIG, 2)) / 2} y={538} w={300} center size={44} color={RED} start={L(scene, 3, 0.4)} end={L(scene, 4, 0)}>1 pair</Lbl>
      <Lbl x={(cx(BIG, 7) + cx(BIG, 12)) / 2} y={538} w={500} center size={44} color={RED} start={L(scene, 3, 0.55)} end={L(scene, 4, 0)}>5 pairs</Lbl>
      <Row x={RX} y={620} start={L(scene, 3, 0.65)} end={L(scene, 4, 0.5)} tex={T`1 + 5 = 6`} size={60} />
      {/* line 4: the rule */}
      <Card x={RX} y={620} w={760} start={L(scene, 4, 0.15)} end={m5} size={44}>piece of <b>n</b> numbers → <b>n − 1</b> pairs</Card>
      <Row x={RX} y={740} start={L(scene, 4, 0.6)} end={m5} tex={T`8 - 2 = 6`} size={60} />
      {/* line 5: sliding */}
      <Lbl x={RX} y={620} size={60} color={VIO} start={L(scene, 5, 0.25)}>× {nSpots} spots</Lbl>
      <Lbl x={RX} y={730} size={60} color={OK} start={L(scene, 5, 0.3)}>22 each</Lbl>
      <Table x={920} y={620} w={940} rows={[{ t: '1–2 and 11–12: 28 each', start: -99 }, { t: '2–3 and 10–11: 21 each', start: -99 }, { t: '3–4 up to 9–10: 22 each, 7 spots', start: L(scene, 5, 0.9) }]} />
    </>
  );
};

// ============================================================ sol1-total
export const Sol1Total: SceneComponent = ({ scene }) => {
  const labels = ['1–2 and 11–12', '2–3 and 10–11', '3–4 up to 9–10'];
  const eqs = [T`2 \times 28 = 56`, T`2 \times 21 = 42`, T`7 \times 22 = 154`];
  return (
    <>
      {labels.map((l, i) => (
        <div key={i}>
          <Lbl x={RX} y={170 + 110 * i} size={48} color={C.muted} start={L(scene, 0, 0.05 + 0.33 * i)}>{l}</Lbl>
          <Row x={760} y={150 + 110 * i} start={L(scene, 0, 0.1 + 0.33 * i)} tex={eqs[i]} size={64} />
        </div>
      ))}
      <Row x={760} y={510} start={L(scene, 1, 0.3)} end={L(scene, 1, 0.71)} tex={T`56 + 42 + 154`} size={76} />
      <Row x={760} y={510} start={L(scene, 1, 0.71)} tex={T`56 + 42 + 154 = 252`} size={76} box={OK} />
      <Choices x={150} y={700} start={-99} green={2} greenT={endOf(scene, 1)} />
      <Chip x={1590} y={525} start={endOf(scene, 1)} color={OK} solid size={64}>C  252</Chip>
      <Chime start={endOf(scene, 1)} />
    </>
  );
};

// ============================================================ sol2-glue
const OTH = [1, 4, 5, 6, 8, 9, 11, 12];
export const Sol2Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, L(scene, 1, 0.15), 16);
  const spread = ease(f, L(scene, 2, 0.2), 30);
  const lab = 1 - ease(f, L(scene, 2, 0.05), 8);
  const sz = 120 - 10 * lift;
  const c1 = caretX(B12, 1), c4 = caretX(B12, 4), c6 = caretX(B12, 6);
  const d = [ease(f, L(scene, 4, 0.12), 20), ease(f, L(scene, 4, 0.3), 20), ease(f, L(scene, 4, 0.48), 20)];
  const pos = (k: number, tx: number, i: number) => ({ x: cx(BIG, k) + (tx - cx(BIG, k)) * d[i], y: 380 - 170 * lift + 60 * d[i] });
  const bl = [pos(2, c1 - 70, 0), pos(3, c1 + 70, 0)];
  const l1 = pos(7, c4, 1), l2 = pos(10, c6, 2);
  const bar = ease(f, L(scene, 0, 0.45), 10);
  const bw = (bl[1].x - bl[0].x - sz + 30) * bar;
  const lit = (k: number): Kind => (k === 2 || k === 3 ? 'pair' : k === 7 || k === 10 ? 'loner' : 'plain');
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {bar > 0 && <rect x={(bl[0].x + bl[1].x) / 2 - bw / 2} y={bl[0].y - sz * 0.3} width={bw} height={sz * 0.6} rx={14} fill="#4b34c9" />}
        {OTH.map((k, i) => {
          const x = cx(BIG, k) + (B12.bx0 + B12.bdx * i - cx(BIG, k)) * spread;
          const y = 380 + (B12.by - 380) * spread;
          return <Tile key={k} x={x} y={y} size={120 - 10 * spread} kind={spread > 0 ? 'blank' : lit(k)} label={k} lab={lab} />;
        })}
        <Tile x={bl[0].x} y={bl[0].y} size={sz} kind="pair" label={2} lab={lab} />
        <Tile x={bl[1].x} y={bl[1].y} size={sz} kind="pair" label={3} lab={lab} />
        <Tile x={l1.x} y={l1.y} size={sz} kind="loner" label={7} lab={lab} />
        <Tile x={l2.x} y={l2.y} size={sz} kind="loner" label={10} lab={lab} />
      </svg>
      <Carets b={B12} gs={rng(1, 7)} start={(g) => L(scene, 3, 0.2 + 0.06 * (g - 1))} />
      <Carets b={B12} gs={[0, 8]} start={() => L(scene, 3, 0.72)} />
      <Pill x={960} y={560} start={L(scene, 3, 0.82)} end={L(scene, 4, 0)} color={GRN}>9 gaps</Pill>
      <div style={{ opacity: win(f, L(scene, 4, 0.72)) }}>
        <div style={{ position: 'absolute', left: 640, top: 610, width: 640, height: 215, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 26 }} />
        <Lbl x={960} y={612} w={600} center size={44} color={RED} start={L(scene, 4, 0.72)}>two in one gap</Lbl>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <Tile x={915} y={765} size={80} kind="loner" />
          <Tile x={1005} y={765} size={80} kind="loner" />
        </svg>
        <Arc g={{ x0: 915, dx: 90, size: 80, y: 765 }} k={1} start={L(scene, 4, 0.78)} />
        <Mark x={1140} y={765} ok={false} start={L(scene, 4, 0.82)} />
      </div>
    </>
  );
};

// ============================================================ sol2-count
const A1: Piece[] = [{ g: 1, t: 'B' }, { g: 4, t: 'L' }, { g: 6, t: 'L' }];
const A2: Piece[] = [{ g: 1, t: 'L' }, { g: 4, t: 'B' }, { g: 6, t: 'L' }];
const A3: Piece[] = [{ g: 1, t: 'L' }, { g: 4, t: 'L' }, { g: 6, t: 'B' }];
const PERMS = [[1, 2, 3], [2, 3, 1], [3, 1, 2], [1, 3, 2], [3, 2, 1], [2, 1, 3]];
export const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s4a = L(scene, 4, 0.02), s4b = L(scene, 4, 0.5);
  const a = f < s4a ? 0 : f < s4b ? 1 : 2;
  const cs = [L(scene, 3, 0.35), L(scene, 4, 0.18), L(scene, 4, 0.66)][a];
  const p = ease(f, cs, 22);
  const lab = ease(f, cs + 22, 8);
  const ps = [A1, A2, A3][a];
  const keep = 1 - Math.min(1, p * 3);
  const gx = [1, 4, 6].map((g) => caretX(B12, g));
  const pi = Math.min(5, Math.max(0, Math.floor((f - L(scene, 1, 0.08)) / 12)));
  const perm = f > L(scene, 1, 0.75) ? PERMS[0] : PERMS[pi];
  const tagO = f >= L(scene, 1, 0.08) ? 1 : 0;
  const m = (i: number) => [L(scene, 2, 0.5), L(scene, 2, 0.65), L(scene, 2, 0.8)][i];
  return (
    <>
      <div style={{ opacity: keep }}>
        <Carets b={B12} gs={rng(0, 8)} start={() => -99} glow={[1, 4, 6]} glowT={L(scene, 0, 0.1)} />
        {gx.map((x, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: x - 36, top: 128, width: 72, height: 72, borderRadius: 36, background: VIO, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: tagO * (1 - ease(f, L(scene, 2, 0), 8)) }}>{perm[i]}</div>
            <Lbl x={x} y={135} w={200} center size={52} color={VIO} start={m(i)}>{['1st', '2nd', '3rd'][i]}</Lbl>
          </div>
        ))}
      </div>
      <Morph b={B12} ps={ps} s={BIG} p={p} lab={lab} />
      <Row x={RX} y={610} start={L(scene, 0, 0.55)} end={L(scene, 3, 0)} tex={T`\dfrac{9 \times 8 \times 7}{6} = 84`} size={60} />
      <Row x={820} y={640} start={L(scene, 1, 0.7)} end={L(scene, 3, 0)} tex={T`3 \times 2 \times 1 = 6`} size={60} />
      <Lbl x={1330} y={650} size={48} color={C.muted} start={L(scene, 1, 0.75)} end={L(scene, 3, 0)}>orders</Lbl>
      <Row x={RX} y={560} start={L(scene, 3, 0.8)} tex={T`\text{first: } \{2, 3, 7, 10\}`} size={52} />
      <Row x={RX} y={650} start={L(scene, 4, 0.55)} tex={T`\text{second: } \{2, 6, 7, 10\}`} size={52} />
      <Row x={RX} y={740} start={L(scene, 4, 0.85)} tex={T`\text{third: } \{2, 6, 9, 10\}`} size={52} />
      <Row x={1000} y={570} start={L(scene, 5, 0.1)} end={L(scene, 5, 0.65)} tex={T`84 \times 3`} size={72} />
      <Row x={1000} y={570} start={L(scene, 5, 0.65)} tex={T`84 \times 3 = 252`} size={72} box={OK} />
      <Chime start={endOf(scene, 5)} />
      <Card x={1000} y={720} w={820} start={L(scene, 6, 0.55)} color={GRN} size={48}>Must stay apart? Use gaps.</Card>
    </>
  );
};

// ============================================================ traps
const Trap: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; i: number; letter: string; children: React.ReactNode }> = ({ scene, i, letter, children }) => {
  const f = useCurrentFrame();
  const o = win(f, L(scene, i, 0.0), i < 5 ? L(scene, i + 1, 0) : undefined);
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      <Chip x={RX} y={170} start={L(scene, i, 0.0)} color={RED} solid size={64}>{letter}</Chip>
      {children}
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W: [number, number][] = [[L(scene, 0, 0), L(scene, 1, 0)], [L(scene, 1, 0), L(scene, 2, 0)], [L(scene, 2, 0), L(scene, 3, 0)], [L(scene, 3, 0), NEVER], [NEVER, NEVER]];
  const idx = [0, 1, 4, 3];
  const d = ease(f, L(scene, 3, 0.15), 10) * (1 - ease(f, L(scene, 4, 0), 8));
  const Slot: React.FC<{ x: number; t: string; off?: boolean; s: number }> = ({ x, t, off, s }) => (
    <Card x={x} y={430} w={400} start={s} color={off ? C.line : OK} size={48}>
      <span style={{ color: off ? C.muted : INK, opacity: off ? 0.55 : 1 }}>{t}</span>
    </Card>
  );
  return (
    <>
      <Trap scene={scene} i={0} letter="A">
        <Row x={300} y={165} start={L(scene, 0, 0.2)} tex={T`\dfrac{9 \times 8 \times 7}{6} = 84`} size={72} />
        <Lbl x={300} y={370} size={56} color={RED} start={L(scene, 0, 0.55)}>which piece is the block?</Lbl>
      </Trap>
      <Trap scene={scene} i={1} letter="B">
        <Row x={300} y={165} start={L(scene, 1, 0.2)} tex={T`84 \times 2 = 168`} size={72} />
        <Slot x={300} t="block first" s={L(scene, 1, 0.45)} />
        <Slot x={760} t="block second" off s={L(scene, 1, 0.6)} />
        <Slot x={1220} t="block third" s={L(scene, 1, 0.75)} />
        <Lbl x={960} y={540} w={400} center size={52} color={RED} start={L(scene, 1, 0.8)}>forgotten</Lbl>
      </Trap>
      <Trap scene={scene} i={2} letter="E">
        <Row x={300} y={165} start={L(scene, 2, 0.2)} tex={T`\dfrac{12 \times 11 \times 10 \times 9}{24} = 495`} size={72} />
        <Lbl x={300} y={370} size={56} color={RED} start={L(scene, 2, 0.6)}>no rule at all</Lbl>
      </Trap>
      <Trap scene={scene} i={3} letter="D">
        <Row x={300} y={165} start={L(scene, 3, 0.55)} tex={T`\dfrac{9 \times 8 \times 7 \times 6}{24} = 126`} size={72} />
        <Lbl x={1280} y={200} size={52} color={RED} start={L(scene, 3, 0.8)}>no neighbors</Lbl>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'translateY(215px) scale(0.8)', transformOrigin: '960px 0', opacity: ease(f, L(scene, 3, 0.15), 10) }}>
          <Carets b={B12} gs={rng(0, 8)} start={() => -99} s={62} />
          <Morph b={B12} ps={[1, 3, 5, 7].map((g) => ({ g, t: 'L' as const }))} s={BIG} p={0} />
        </div>
      </Trap>
      <Trap scene={scene} i={4} letter="D">
        <Row x={300} y={165} start={L(scene, 4, 0.1)} tex={T`495 - 126 = 369`} size={72} />
        <Row x={300} y={310} start={L(scene, 4, 0.45)} tex={T`369 \div 495 \approx 74.5\%`} size={72} />
        <Pill x={1450} y={330} start={L(scene, 4, 0.75)} color={VIO}>about 3 in 4</Pill>
      </Trap>
      <Trap scene={scene} i={5} letter="D">
        <Lbl x={300} y={175} size={60} color={RED} start={L(scene, 5, 0.1)}>at least one pair ✗</Lbl>
        <Lbl x={300} y={270} size={60} color={OK} start={L(scene, 5, 0.55)}>exactly one pair ✓</Lbl>
        <Strip g={{ ...SMALL, y: 560 }} kinds={Q([2, 3, 4, 9])} op={ease(f, L(scene, 5, 0.3), 10)} />
        <Arc g={{ ...SMALL, y: 560 }} k={2} start={L(scene, 5, 0.35)} />
        <Arc g={{ ...SMALL, y: 560 }} k={3} start={L(scene, 5, 0.42)} />
      </Trap>
      <Choices x={150} y={730} start={-99} red={(i) => { const j = idx.indexOf(i); return j < 0 ? null : j === 3 ? [W[3][0], NEVER] : W[j]; }} />
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ x?: number; y?: number; w?: number; size?: number }> = ({ x = 100, y = 130, w = 1720, size = 44 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Ten chairs stand in a row. Choose three so that exactly one pair of your chairs is side by side. How many ways?
  </div>
);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 1, 0.1), b = L(scene, 1, 0.5), c = L(scene, 2, 0);
  const e = f >= a && f < b ? 1 : f >= b && f < c ? 2 : 0;
  return (
    <>
      <VCard />
      <Strip g={CHAIRS} n={10} kinds={e === 1 ? Q([2, 3, 8], [2, 3]) : e === 2 ? Q([4, 5, 6]) : Q([])} />
      <Arc g={CHAIRS} k={2} start={a} end={b} color={VIO} />
      <Arc g={CHAIRS} k={4} start={b} end={c} />
      <Arc g={CHAIRS} k={5} start={b + 12} end={c} />
      <Mark x={1830} y={450} ok start={a + 10} end={b} />
      <Mark x={1830} y={450} ok={false} start={b + 24} end={c} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={80} y={130} w={1100} size={40} />
    <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const V1: Piece[] = [{ g: 1, t: 'B' }, { g: 5, t: 'L' }];
const V2: Piece[] = [{ g: 1, t: 'L' }, { g: 5, t: 'B' }];
const VOTH = [1, 4, 5, 6, 7, 9, 10];
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, L(scene, 0, 0.75), 16);
  const bar = ease(f, L(scene, 0, 0.35), 10);
  const spread = ease(f, L(scene, 1, 0.1), 30);
  const lab = 1 - ease(f, L(scene, 1, 0.0), 8);
  const drop = ease(f, L(scene, 2, 0.5), 20);
  const c1 = caretX(B10, 1), c5 = caretX(B10, 5);
  const sw = L(scene, 3, 0.3);
  const useM = f >= L(scene, 3, 0.02);
  const ps = f < sw ? V1 : V2;
  const cs = f < sw ? L(scene, 3, 0.05) : L(scene, 3, 0.35);
  const p = ease(f, cs, 22);
  const y0 = CHAIRS.y - 170 * lift;
  const px = (k: number, t: number) => cx(CHAIRS, k) + (t - cx(CHAIRS, k)) * drop;
  const py = y0 + (B10.hy - y0) * drop;
  const bw = (px(3, c1 + 70) - px(2, c1 - 70) - 110 + 30) * bar;
  return (
    <>
      {!useM && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {bar > 0 && <rect x={(px(2, c1 - 70) + px(3, c1 + 70)) / 2 - bw / 2} y={py - 33} width={bw} height={66} rx={14} fill="#4b34c9" />}
          {VOTH.map((k, i) => (
            <Tile key={k} x={cx(CHAIRS, k) + (B10.bx0 + B10.bdx * i - cx(CHAIRS, k)) * spread} y={CHAIRS.y + (B10.by - CHAIRS.y) * spread} size={110} kind={spread > 0 ? 'blank' : 'plain'} label={k} lab={lab} />
          ))}
          <Tile x={px(2, c1 - 70)} y={py} size={110} kind="pair" label={2} lab={lab} />
          <Tile x={px(3, c1 + 70)} y={py} size={110} kind="pair" label={3} lab={lab} />
          <Tile x={px(8, c5)} y={py} size={110} kind="loner" label={8} lab={lab} />
        </svg>
      )}
      {useM && <Morph b={B10} ps={ps} s={CHAIRS} p={p} lab={ease(f, cs + 22, 8)} />}
      <div style={{ opacity: useM ? 1 - Math.min(1, p * 3) : 1 }}>
        <Carets b={B10} gs={rng(0, 7)} start={(g) => L(scene, 1, 0.55 + 0.04 * g)} glow={[1, 5]} glowT={L(scene, 2, 0.5)} />
      </div>
      <Pill x={960} y={560} start={L(scene, 1, 0.85)} end={L(scene, 2, 0)} color={GRN}>8 gaps</Pill>
      <Row x={RX} y={600} start={L(scene, 2, 0.35)} tex={T`\dfrac{8 \times 7}{2} = 28`} size={60} />
      <Row x={1000} y={535} start={L(scene, 3, 0.1)} tex={T`\text{left: } \{2, 3, 8\}`} size={52} />
      <Row x={1000} y={615} start={L(scene, 3, 0.45)} tex={T`\text{right: } \{2, 7, 8\}`} size={52} />
      <Row x={1000} y={700} start={L(scene, 3, 0.6)} end={L(scene, 3, 0.9)} tex={T`2 \times 28`} size={60} />
      <Row x={1000} y={700} start={L(scene, 3, 0.9)} tex={T`2 \times 28 = 56`} size={60} box={OK} />
      <Chip x={1560} y={705} start={endOf(scene, 3)} color={OK} solid size={64}>56</Chip>
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = f < L(scene, 1, 0.3) ? 0 : f < L(scene, 1, 0.6) ? 1 : 2;
  const ps = [A1, A2, A3][a];
  const drop = (1 - ease(f, L(scene, 0, 0.35), 24)) * -140;
  return (
    <>
      <Carets b={B12} gs={rng(0, 8)} start={() => L(scene, 0, 0.15)} />
      <Morph b={B12} ps={ps} s={BIG} p={0} dropY={drop} />
      <Pill x={960} y={640} start={L(scene, 1, 0.75)} color={VIO} solid>× 3 places for the block</Pill>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};
