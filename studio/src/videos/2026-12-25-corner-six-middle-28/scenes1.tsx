import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Board, Card, ChoiceRow, Chip, G6, Lbl, Mk, NEVER, NumRow, PROMPT6, QCard, TICK, TexAt, allCells, gx, gy, sqAt, val, type Fill, type Num, type SqKey } from './parts';

const L = at;
const PU = C.violet, GR = C.primary, AM = C.amber, DG = '#079a64';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const a = L(scene, 0, 0.5), b = L(scene, 1, 0.55);
  return (
    <>
      <Board g={G6} fills={[{ r: 1, c: 1, color: PU, s: 4, a: 0.4 }, { r: 3, c: 3, color: GR, s: L(scene, 1, 0), a: 0.4 }]}
        nums={[{ r: 1, c: 1, t: '6', s: a, color: PU }, { r: 3, c: 3, t: '28', s: b, color: '#079a64' }]} />
      <Lbl x={900} y={250} size={64} color={PU} start={L(scene, 0, 0.1)}>corner cell</Lbl>
      <Lbl x={900} y={520} size={64} color={GR} start={L(scene, 1, 0.1)}>middle cell</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const q = L(scene, 1, 0.55), s = L(scene, 2, 0);
  const d = (s2: number) => Math.round((L(scene, 2, 0.95) - s) / 3) + s2;
  const keys: SqKey[] = [{ f: s + 8, r: 2, c: 4, k: 1 }, { f: d(s), r: 2, c: 3, k: 2 }, { f: d(d(s)), r: 2, c: 2, k: 3 }, { f: L(scene, 3, 0), r: 1, c: 1, k: 0 }];
  const f = useCurrentFrame();
  return (
    <>
      <Board g={G6} fills={[{ r: 2, c: 4, color: PU, s: q, a: 0.3 }]} nums={[{ r: 2, c: 4, t: '?', s: q + 4, color: PU }]} sq={[sqAt(f, keys, 4)]} />
      <QCard x={880} y={114} w={960} size={42} marks={[L(scene, 3, 0.35), L(scene, 3, 0.7)]} />
      <ChoiceRow x={880} y={560} show={L(scene, 1, 0.2)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sweep = L(scene, 2, 0.15), sd = L(scene, 2, 0.8) - sweep;
  const fills: Fill[] = allCells(6).map(([r, c], i) => ({ r, c, color: GR, s: Math.round(sweep + (sd * i) / 36), a: 0.22 }));
  const o1 = L(scene, 0, 0.55);
  const sq = o1 < f ? { r: 2, c: 4, k: 1 } : null;
  return (
    <>
      <Board g={G6} fills={[{ r: 2, c: 4, color: PU, s: 0, a: 0.3 }, ...fills]} nums={[{ r: 2, c: 4, t: '?', s: 0, color: PU }]} sq={[sq && { ...sq, color: AM }]} />
      <Lbl x={gx(G6, 4) + 130} y={gy(G6, 2) - 62} size={46} color={PU} start={L(scene, 0, 0.12)}>cell</Lbl>
      <Mk x={gx(G6, 4) + 56} y={gy(G6, 2) + 52} ok start={L(scene, 0, 0.75)} size={48} />
      <Card x={880} y={190} w={940} start={L(scene, 1, 0.1)} border={PU} size={52}>expected number = <span style={{ color: PU }}>average</span></Card>
      <Card x={880} y={400} w={940} start={L(scene, 2, 0.4)} border={GR} size={52}>average over <span style={{ color: '#079a64' }}>36 cells</span></Card>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Board g={G6} />
    <QCard x={880} y={110} w={960} size={35} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.88)', transformOrigin: '1360px 750px' }}>
      <Countdown scene={scene} seconds={5} x={1360} y={605} tick={TICK} />
    </div>
  </>
);

// ---------------------------------------------------------------- shared by the two sol1 scenes
const n6 = (r: number, c: number, s: number): Num => ({ r, c, t: String(val(r, c)), s, color: C.ink });
const wide = ['1', '2', '3', '4', '5', '6'];
const xs = (s: number, d = 0) => wide.map((_, i) => s + d * i);

// ============================================================ sol1-top
export const SolTop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = L(scene, 1, 0.1), step = (200 * 0.75) / 6;
  const grow: SqKey[] = [1, 2, 3, 4, 5, 6].map((k, i) => ({ f: Math.round(g1 + step * i), r: 1, c: 1, k }));
  const t3 = L(scene, 3, 0.35);
  const slide3: SqKey[] = [{ f: t3, r: 1, c: 1, k: 3 }, { f: t3 + 50, r: 1, c: 2, k: 3 }];
  const l4 = L(scene, 4, 0);
  const t4 = L(scene, 4, 0.1), u = 36;
  const slide45: SqKey[] = [{ f: t4, r: 1, c: 1, k: 2 }, { f: t4 + u, r: 1, c: 2, k: 2 }, { f: t4 + 2 * u, r: 1, c: 1, k: 5 }, { f: t4 + 3 * u, r: 1, c: 2, k: 5 }, { f: t4 + 4 * u, r: 1, c: 1, k: 0 }];
  const ones = L(scene, 5, 0.05);
  const sq = f < g1 ? null : f < L(scene, 3, 0) ? sqAt(f, grow, 6) : f < l4 ? sqAt(f, slide3, 8) : f < ones ? sqAt(f, slide45, 8) : null;
  const nums: Num[] = [n6(1, 1, L(scene, 2, 0.75)), n6(1, 2, L(scene, 5, 0.75))];
  const row2 = [1, 2, 2, 2, 2, 1];
  const o = (i: number) => (i === 0 || i === 5 ? ones : l4 + 100);
  return (
    <>
      <Board g={G6} qs={L(scene, 0, 0.1)} nums={nums} fills={[{ r: 1, c: 1, color: PU, s: L(scene, 1, 0), e: L(scene, 3, 0), a: 0.4 }, { r: 1, c: 2, color: PU, s: L(scene, 3, 0), a: 0.4 }]} sq={[sq]}>
        <line x1={gx(G6, 1)} y1={gy(G6, 1)} x2={gx(G6, 7)} y2={gy(G6, 1)} stroke={C.red} strokeWidth={14} opacity={ease(f, L(scene, 3, 0.2), 10) * (1 - ease(f, L(scene, 4, 0), 10))} />
      </Board>
      <Card x={860} y={160} w={980} start={L(scene, 0, 0.45)} end={L(scene, 2, 0)} border={PU} size={52}>How many squares contain <span style={{ color: PU }}>this cell</span>?</Card>
      <Lbl x={860} y={300} size={54} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)}>sizes 1 to 6: 1 spot each</Lbl>
      <Lbl x={860} y={390} size={84} color={DG} start={L(scene, 2, 0.7)} end={L(scene, 3, 0)}>→ 6</Lbl>
      <Lbl x={860} y={300} size={48} color={C.red} start={L(scene, 3, 0.3)} end={l4}>can't go up: the top edge</Lbl>
      <Lbl x={860} y={380} size={48} color={C.muted} start={L(scene, 3, 0.55)} end={l4}>but sideways, it can slide</Lbl>
      <Lbl x={860} y={180} size={44} color={C.muted} start={l4 + 6}>width</Lbl>
      <NumRow x={1060} y={170} vals={wide} starts={xs(l4 + 10, 6)} size={56} />
      <NumRow x={860} y={270} label="column 2" labelW={200} vals={row2.map(String)} starts={xs(l4 + 30, 8)} lit={(i) => o(i)} litColor={C.primary} />
      <Lbl x={860} y={360} size={44} color={C.muted} start={l4 + 120} end={ones}>start in column 1 or 2</Lbl>
      <TexAt x={860} y={400} size={64} start={ones + 30} tex={'1+2+2+2+2+1=10'} />
    </>
  );
};

// ============================================================ sol1-middle
export const SolMiddle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.06), st = Math.round((272 * 0.88) / 12);
  const groups = [[1], [2, 3], [1, 2, 3], [1, 2, 3], [1, 2], [1]];
  const keys: SqKey[] = [];
  const landed: number[] = [];
  let j = 0;
  groups.forEach((g, i) => { landed.push(a + st * j); g.forEach((c) => { keys.push({ f: a + st * j, r: 1, c, k: i + 1 }); j++; }); });
  keys.push({ f: a + st * j + 6, r: 1, c: 1, k: 0 });
  const sp = [1, 2, 3, 3, 2, 1];
  const l2 = L(scene, 2, 0), l2s = 28;
  const mid: SqKey[] = [{ f: l2 + 8, r: 1, c: 1, k: 3 }, { f: l2 + 8 + l2s, r: 1, c: 2, k: 3 }, { f: l2 + 8 + 2 * l2s, r: 1, c: 3, k: 3 }, { f: l2 + 8 + 3 * l2s, r: 2, c: 3, k: 3 }, { f: l2 + 8 + 4 * l2s, r: 3, c: 3, k: 3 }];
  const l3 = L(scene, 3, 0);
  const d0 = L(scene, 3, 0.4), dst = 9;
  const dots = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => ({ r, c })));
  const perDot: SqKey[] = dots.map(({ r, c }, i) => ({ f: d0 + i * dst, r: r + 1, c: c + 1, k: 3 }));
  const base = [n6(1, 1, 0), n6(1, 2, 0), { ...n6(1, 3, L(scene, 1, 0.8)) }, { ...n6(3, 3, L(scene, 4, 0.9)) }, n6(2, 2, L(scene, 5, 0.4)), n6(2, 3, L(scene, 5, 0.85))];
  const l4 = L(scene, 4, 0), l5 = L(scene, 5, 0), c23 = L(scene, 5, 0.5);
  const sq = f < l2 ? sqAt(f, keys, 8) : f < d0 ? sqAt(f, mid, 8) : f < l4 ? sqAt(f, perDot, 4) : null;
  const fills: Fill[] = [{ r: 1, c: 3, s: 0, e: l2 }, { r: 3, c: 3, s: l2, e: l5 }, { r: 2, c: 2, s: l5, e: c23 }, { r: 2, c: 3, s: c23 }].map((q) => ({ ...q, color: GR, a: 0.4 }));
  const lit = (i: number) => (i === 0 ? NEVER : landed[i] ?? NEVER);
  void lit;
  return (
    <>
      <Board g={G6} nums={base} fills={fills} sq={[sq]}>
        {f >= l3 && f < L(scene, 4, 0) && dots.map(({ r, c }, i) => <circle key={i} cx={gx(G6, c + 1)} cy={gy(G6, r + 1)} r={14} fill={C.amber} opacity={ease(f, d0 + i * dst, 6)} />)}
      </Board>
      <Lbl x={860} y={170} size={44} color={C.muted} start={4} end={L(scene, 2, 0)}>width</Lbl>
      <NumRow x={1060} y={160} vals={wide} starts={xs(8, 4)} end={l2} size={56} />
      <NumRow x={860} y={260} label="column 3" labelW={200} vals={sp.map(String)} starts={landed.map((l) => l + 4)} end={l2} />
      <Lbl x={860} y={350} size={44} color={C.muted} start={landed[4]} end={landed[5]}>width 5: only 2 spots in the grid</Lbl>
      <TexAt x={860} y={400} size={64} start={L(scene, 1, 0.3)} end={l2} tex={'1+2+3+3+2+1=12'} />
      <Lbl x={860} y={180} size={50} color={C.ink} start={l2 + 10} end={l3}>3 × 3: slide sideways, then down</Lbl>
      <Card x={860} y={170} w={980} start={l3 + 6} end={L(scene, 4, 0)} border={AM} size={50}>sideways spots × up-and-down spots</Card>
      <TexAt x={860} y={330} size={72} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)} tex={'3\\times3=9'} />
      <Lbl x={860} y={450} size={48} color={AM} start={d0} end={l4}>each dot = the top-left corner<br />of a 3×3 square holding this cell</Lbl>
      <Lbl x={860} y={180} size={44} color={C.muted} start={L(scene, 4, 0)} end={l5}>width</Lbl>
      <NumRow x={1060} y={170} vals={wide} starts={xs(L(scene, 4, 0), 3)} end={l5} size={50} />
      <NumRow x={860} y={250} label="sideways" labelW={200} vals={sp.map(String)} starts={xs(L(scene, 4, 0.08), 4)} end={l5} size={50} />
      <NumRow x={860} y={330} label="up-down" labelW={200} vals={sp.map(String)} starts={xs(L(scene, 4, 0.12), 4)} end={l5} size={50} />
      <NumRow x={860} y={420} label="product" labelW={200} vals={['1', '4', '9', '9', '4', '1']} starts={xs(L(scene, 4, 0.42), 8)} end={l5} size={56} color={'#079a64'} />
      <TexAt x={860} y={510} size={64} start={L(scene, 4, 0.82)} end={l5} tex={'=28'} />
      <Card x={860} y={170} w={980} start={l5 + 6} border={PU} size={50}>(2,2): <b>1+4+4+4+4+1 = 18</b></Card>
      <NumRow x={860} y={285} label="sideways and up-down" labelW={410} step={95} vals={['1', '2', '2', '2', '2', '1']} starts={xs(l5 + 14, 3)} size={54} />
      <NumRow x={860} y={535} label="sideways, column 3" labelW={410} step={95} vals={sp.map(String)} starts={xs(c23 + 8, 3)} size={54} />
      <NumRow x={860} y={615} label="up-down, row 2" labelW={410} step={95} vals={['1', '2', '2', '2', '2', '1']} starts={xs(c23 + 14, 3)} size={54} />
      <Card x={860} y={420} w={980} start={c23} border={PU} size={50}>(2,3): <b>1+4+6+6+4+1 = 22</b></Card>
    </>
  );
};

void [Chip, Mk, PROMPT6];
