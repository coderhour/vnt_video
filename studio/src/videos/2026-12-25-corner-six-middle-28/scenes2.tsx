import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Board, Card, Chime, ChoiceRow, G4, G5, G6, Lbl, Mk, NEVER, PROMPT4, QCard, TICK, TexAt, allCells, endOf, gx, gy, slideKeys, sqAt, val, win, type Fill, type Light, type Num, type SqKey } from './parts';

const L = at;
const PU = C.violet, GR = C.primary, AM = C.amber, RD = C.red, DG = '#079a64';
const num = (r: number, c: number, s: number, color: string = C.ink, e?: number): Num => ({ r, c, t: String(val(r, c)), s, color, e });
const Q = (r: number, c: number) => r <= 3 && c <= 3;
void PROMPT4;

// ============================================================ sol1-answer
export const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const base: Num[] = [[1, 1], [1, 2], [1, 3], [2, 2], [2, 3], [3, 3]].map(([r, c]) => num(r, c, 0));
  const nw: Num[] = [[2, 1, 0.72], [3, 1, 0.82], [3, 2, 0.92]].map(([r, c, t]) => num(r, c, L(scene, 0, t), PU));
  const mir: Num[] = allCells(6).filter(([r, c]) => !Q(r, c)).map(([r, c]) => num(r, c, r > 3 ? L(scene, 1, 0.65) : L(scene, 1, 0.3), PU));
  const fills: Fill[] = [...nw.map((n) => ({ r: n.r, c: n.c, color: PU, s: n.s, a: 0.2 })), ...mir.map((n) => ({ r: n.r, c: n.c, color: PU, s: n.s, a: 0.12 }))];
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const light: Light[] = [null, null, { s: endOf(scene, 4) - 8, color: C.green }, null, null];
  return (
    <>
      <Board g={G6} nums={[...base, ...nw, ...mir]} fills={fills}>
        <line x1={gx(G6, 1)} y1={gy(G6, 1)} x2={gx(G6, 4)} y2={gy(G6, 4)} stroke={AM} strokeWidth={6} strokeDasharray="14 12" opacity={win(f, L(scene, 0, 0.25), L(scene, 1, 0))} />
        <line x1={444} y1={160} x2={444} y2={808} stroke={AM} strokeWidth={7} strokeDasharray="16 12" opacity={win(f, L(scene, 1, 0.1), l2)} />
        <line x1={120} y1={484} x2={768} y2={484} stroke={AM} strokeWidth={7} strokeDasharray="16 12" opacity={win(f, L(scene, 1, 0.45), l2)} />
        <g opacity={ease(f, l2 + 10, 14) * 0.8}>
          <rect x={444} y={160} width={324} height={648} fill={C.bg} />
          <rect x={120} y={484} width={324} height={324} fill={C.bg} />
        </g>
        <rect x={120} y={160} width={324} height={324} fill="none" stroke={PU} strokeWidth={11} opacity={ease(f, l2 + 4, 12)} />
      </Board>
      <Lbl x={860} y={200} size={50} color={AM} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)}>rows and columns swap</Lbl>
      <Lbl x={860} y={200} size={50} color={AM} start={L(scene, 1, 0.1)} end={l2}>flip over the middle lines</Lbl>
      <Lbl x={860} y={200} size={48} color={PU} start={L(scene, 2, 0.2)} end={l3}>average of a quarter = average of the grid</Lbl>
      <TexAt x={860} y={170} size={56} start={L(scene, 3, 0.2)} tex={'6+10+12=28'} />
      <TexAt x={860} y={245} size={56} start={L(scene, 3, 0.4)} tex={'10+18+22=50'} />
      <TexAt x={860} y={320} size={56} start={L(scene, 3, 0.55)} tex={'12+22+28=62'} />
      <TexAt x={860} y={405} size={64} start={L(scene, 3, 0.72)} tex={'28+50+62=140'} />
      <TexAt x={860} y={510} size={64} start={L(scene, 4, 0.3)} tex={'\\dfrac{140}{9}\\approx15.6'} />
      <ChoiceRow x={830} y={700} w={1060} size={44} show={l4} lights={light} />
      <Chime s={endOf(scene, 4) - 8} />
    </>
  );
};

// ============================================================ sol2-flip
export const Sol2Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fade: Num[] = allCells(6).map(([r, c]) => num(r, c, -30, C.ink, 14));
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), is28 = L(scene, 3, 0.75);
  const sq2 = f >= l2 + 6 && f < l3 ? { r: 2, c: 2, k: 2 } : null;
  const chips2 = [[2, 2], [2, 3], [3, 2], [3, 3]];
  const seq: SqKey[] = [{ f: l3 + 6, r: 3, c: 3, k: 1 }, { f: l3 + 36, r: 2, c: 2, k: 2 }, { f: l3 + 66, r: 1, c: 1, k: 3 }, { f: l3 + 96, r: 3, c: 1, k: 3 }, { f: is28, r: 1, c: 1, k: 0 }];
  const cnt = seq.filter((s, i) => i < 4 && f >= s.f + 12).length;
  const offs = [[-26, -22], [26, -22], [-26, 26], [26, 26], [0, 2]];
  const chip = (x: number, y: number, o: number, k: string) => <circle key={k} cx={x} cy={y} r={20} fill={AM} stroke="#fff" strokeWidth={4} opacity={o} />;
  return (
    <>
      <Board g={G6} nums={[...fade, num(3, 3, is28 + 6, DG)]} fills={[{ r: 3, c: 3, color: GR, s: l3, a: 0.35 }]} sq={[sq2 && { ...sq2 }, f >= l3 ? sqAt(f, seq, 6) : null]}>
        {chips2.map(([r, c], i) => chip(gx(G6, c) + 54, gy(G6, r) + 54, ease(f, l2 + 16 + i * 14, 6) * (1 - ease(f, l3, 8)), `a${i}`))}
        {offs.slice(0, cnt).map((o, i) => chip(gx(G6, 3) + 54 + o[0], gy(G6, 3) + 54 + o[1], 1 - ease(f, is28, 8), `b${i}`))}
      </Board>
      <Lbl x={860} y={180} size={72} color={PU} start={L(scene, 0, 0.35)} end={L(scene, 1, 0)}>Flip the question!</Lbl>
      <Card x={860} y={170} w={980} start={L(scene, 1, 0.15)} end={l2} border={RD} size={50} strike={L(scene, 1, 0.3)}>cell → squares that contain it?</Card>
      <Card x={860} y={300} w={980} start={L(scene, 1, 0.45)} end={l2} border={DG} size={50} glow>square → cells it covers?</Card>
      <Lbl x={860} y={180} size={44} color={AM} start={l2 + 6} end={l3}>each square drops 1 chip per cell it covers</Lbl>
      <Lbl x={860} y={180} size={54} color={AM} start={L(scene, 3, 0.45)}>one chip per square that contains it</Lbl>
      <Lbl x={860} y={280} size={54} color={DG} start={is28 + 6}>28 squares contain it → 28 chips</Lbl>
    </>
  );
};

// ============================================================ sol2-sizes
const ROWS6 = [['1×1', '36', '1', '36'], ['2×2', '25', '4', '100'], ['3×3', '16', '9', '144'], ['4×4', '9', '16', '144'], ['5×5', '4', '25', '100'], ['6×6', '1', '36', '36']];
const COLS = [870, 1050, 1290, 1560];
const SizeTable: React.FC<{ rows: string[][]; scene: Parameters<SceneComponent>[0]['scene']; y0: number; dy: number; lastT?: number[] }> = ({ rows, scene, y0, dy, lastT }) => (
  <>
    {['size', 'squares', 'chips each', 'chips'].map((h, i) => <Lbl key={h} x={COLS[i]} y={y0 - 70} size={36} color={C.muted} start={4}>{h}</Lbl>)}
    {rows.map((r, i) => r.map((v, j) => (
      <Lbl key={`${i}${j}`} x={COLS[j]} y={y0 + dy * i} size={56} weight={900} color={j === 3 ? DG : C.ink} start={L(scene, i, ((i === rows.length - 1 && lastT) || [0, 0.3, 0.55, 0.78])[j])}>{v}</Lbl>
    )))}
  </>
);
export const Sol2Sizes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = 6;
  const keys: SqKey[][] = [1, 2, 3, 4, 5, 6].map((k, i) => slideKeys(n, k, L(scene, i, 0.08), L(scene, i, 0.8)));
  const idx = [0, 1, 2, 3, 4, 5].findIndex((i) => f >= L(scene, i, 0) && f < (i < 5 ? L(scene, i + 1, 0) : scene.frames));
  const sq = idx >= 0 && f < L(scene, idx, 0.9) ? sqAt(f, keys[idx], 3) : null;
  return (
    <>
      <Board g={G6} sq={[sq]} />
      <SizeTable rows={ROWS6} scene={scene} y0={240} dy={74} />
      {[1, 2, 3, 4, 5, 6].map((k, i) => (
        <Lbl key={k} x={860} y={720} size={56} weight={900} color={AM} start={L(scene, i, 0.05)} end={i < 5 ? L(scene, i + 1, 0) : undefined}>
          {k === 6 ? '1 × 1 = 1 spot' : `${7 - k} × ${7 - k} = ${(7 - k) ** 2} spots`}
        </Lbl>
      ))}
    </>
  );
};

// ============================================================ sol2-answer
export const Sol2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const mini = [[6, 10, 12], [10, 18, 22], [12, 22, 28]];
  return (
    <>
      <Board g={G6}>
        <g opacity={ease(f, L(scene, 2, 0.15), 12)}>
          {mini.map((row, r) => row.map((v, c) => (
            <g key={`${r}${c}`}>
              <rect x={880 + c * 100} y={400 + r * 100} width={100} height={100} fill="#fff" stroke={C.line} strokeWidth={4} />
              <text x={930 + c * 100} y={470 + r * 100} fontSize={48} fontWeight={900} textAnchor="middle" fill={C.ink}>{v}</text>
            </g>
          )))}
          {[0, 1].map((i) => (
            <g key={`sq${i}`}>
              {[0, 1, 2, 3].map((j) => <rect key={j} x={1410 + i * 230 + (j % 2) * 90} y={410 + Math.floor(j / 2) * 90} width={90} height={90} fill="#fff" stroke={C.line} strokeWidth={4} />)}
              <rect x={1410 + i * 230} y={410} width={180} height={180} fill="none" stroke={i ? GR : PU} strokeWidth={9} />
              <text x={1500 + i * 230} y={650} fontSize={44} fontWeight={900} textAnchor="middle" fill={i ? DG : PU}>4 cells</text>
            </g>
          ))}
        </g>
      </Board>
      <TexAt x={860} y={170} size={46} start={L(scene, 0, 0.15)} end={l1} tex={'36+100+144+144+100+36=560'} />
      <TexAt x={860} y={290} size={72} start={L(scene, 0, 0.6)} end={l1} tex={'\\dfrac{560}{36}'} />
      <TexAt x={860} y={200} size={64} start={l1 + 8} end={l2} tex={'\\dfrac{560\\div4}{36\\div4}=\\dfrac{140}{9}'} />
      {f < l2 && <Mk x={1400} y={235} ok start={endOf(scene, 1) - 10} size={64} />}
      <Lbl x={880} y={720} size={44} color={C.muted} start={L(scene, 2, 0.3)} w={420}>cells: different numbers</Lbl>
      <Lbl x={1410} y={720} size={44} color={C.muted} start={L(scene, 2, 0.5)} w={430}>same size: equal</Lbl>
      <Lbl x={880} y={170} size={50} color={DG} start={l2 + 6}>pick this way when…</Lbl>
      <Chime s={endOf(scene, 1) - 8} />
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const lights: Light[] = [{ s: l(0, 0.7), color: RD }, { s: l(0, 0.7), color: RD }, null, { s: l(5, 0.5), color: RD }, { s: l(0, 0.7), color: RD }];
  const tx = (t: string) => <Tex tex={t} size={52} />;
  const quarterNums: Num[] = allCells(6).filter(([r, c]) => Q(r, c)).map(([r, c]) => ({ r, c, t: String((r - 1) * 3 + c), s: l(5, 0.5), color: PU }));
  return (
    <>
      <Board g={G6} nums={quarterNums}
        fills={allCells(6).filter(([r, c]) => r >= 2 && r <= 4 && c >= 2 && c <= 4).map(([r, c]) => ({ r, c, color: AM, s: l(4, 0.5), e: l(5, 0), a: 0.3 }))}
        sq={[f >= l(1) && f < l(2) ? { r: 1, c: 1, k: 3, color: RD } : null, f >= l(4) && f < l(5) ? { r: 2, c: 2, k: 3, color: AM } : null, f >= l(5, 0.2) ? { r: 1, c: 1, k: 3, color: PU } : null]}>
        <g opacity={win(f, l(3, 0.1), l(4, 0))}>
          <line x1={444} y1={160} x2={444} y2={808} stroke={RD} strokeWidth={10} />
          <line x1={120} y1={484} x2={768} y2={484} stroke={RD} strokeWidth={10} />
        </g>
      </Board>
      <TexAt x={860} y={170} size={54} start={l(0, 0.25)} tex={'36+25+16+9+4+1=91'} />
      <Lbl x={860} y={250} size={40} color={C.muted} start={l(0, 0.45)}>squares in the whole grid</Lbl>
      <Card x={860} y={310} w={980} start={l(1, 0.1)} end={l(2, 0)} border={RD} size={50}>A: {tx('91\\div9')} (a quarter has 9 cells)</Card>
      <Card x={860} y={310} w={980} start={l(2, 0.1)} end={l(3, 0)} border={RD} size={50}>B: {tx('91\\div6')} (6 sizes)</Card>
      <Lbl x={860} y={420} size={50} color={RD} start={l(2, 0.4)} end={l(3, 0)}>1×1 · 2×2 · 3×3 · 4×4 · 5×5 · 6×6</Lbl>
      <Card x={860} y={310} w={980} start={l(3, 0.1)} end={l(4, 0)} border={RD} size={50}>E: {tx('91\\div4')} (4 quarters)</Card>
      <Card x={860} y={310} w={980} start={l(4, 0.05)} end={l(5, 0)} border={RD} size={50}>91 counts a 3×3 square once ✗</Card>
      <Card x={860} y={440} w={980} start={l(4, 0.55)} end={l(5, 0)} border={C.green} size={50}>it counts 9 times, once per cell ✓</Card>
      <Card x={860} y={310} w={980} start={l(5, 0.2)} border={RD} size={50}>D: {tx('140\\div8=35/2')}</Card>
      <Mk x={1760} y={330} ok={false} start={l(5, 0.45)} size={56} />
      <Lbl x={860} y={440} size={46} color={PU} start={l(5, 0.6)}>a quarter has 9 cells, not 8</Lbl>
      <ChoiceRow x={830} y={700} w={1060} size={44} show={l(0, 0.5)} lights={lights} />
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Board g={G4} />
    <QCard x={860} y={150} w={980} size={46} four marks={[NEVER, NEVER]} />
    <Lbl x={860} y={590} size={50} color={PU} start={L(scene, 0, 0.6)}>16 cells · squares of any size</Lbl>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Board g={G4} />
    <QCard x={860} y={110} w={980} size={37} four />
    <Countdown scene={scene} seconds={5} x={1350} y={640} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const ROWS4 = [['1×1', '16', '1', '16'], ['2×2', '9', '4', '36'], ['3×3', '4', '9', '36'], ['4×4', '1', '16', '16']];
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const keys: SqKey[][] = [1, 2, 3, 4].map((k, i) => slideKeys(4, k, L(scene, i, 0.08), L(scene, i, 0.8)));
  const idx = [0, 1, 2, 3].findIndex((i) => f >= L(scene, i, 0) && f < L(scene, i + 1, 0));
  const sq = idx >= 0 && f < L(scene, idx, 0.9) ? sqAt(f, keys[idx], 3) : null;
  return (
    <>
      <Board g={G4} sq={[sq]} />
      <SizeTable rows={ROWS4} scene={scene} y0={240} dy={74} lastT={[0, 0.1, 0.2, 0.32]} />
      {[1, 2, 3, 4].map((k, i) => (
        <Lbl key={k} x={860} y={570} size={54} weight={900} color={AM} start={L(scene, i, 0.05)} end={i < 3 ? L(scene, i + 1, 0) : L(scene, 3, 0.55)}>
          {k === 4 ? '1 × 1 = 1 spot' : `${5 - k} × ${5 - k} = ${(5 - k) ** 2} spots`}
        </Lbl>
      ))}
      <TexAt x={860} y={650} size={60} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)} tex={'16+36+36+16=104'} />
      <TexAt x={860} y={620} size={64} start={L(scene, 4, 0.3)} tex={'\\dfrac{104}{16}=\\dfrac{13}{2}=6.5'} />
      <Chime s={endOf(scene, 4) - 8} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const l2 = L(scene, 2, 0);
  const f = useCurrentFrame();
  return (
    <>
      {f < l2 ? <Board g={G6} /> : <Board g={G5} />}
      <Card x={860} y={170} w={980} start={4} end={L(scene, 1, 0)} border={RD} size={50} strike={L(scene, 0, 0.5)}>cell → how many squares?</Card>
      <Card x={860} y={310} w={980} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} border={DG} size={50} glow>square → how many cells?</Card>
      <TexAt x={860} y={230} size={56} start={L(scene, 1, 0.25)} end={l2} tex={'\\text{average}=\\dfrac{\\text{total cells covered}}{\\text{number of cells}}'} />
      <SignOff start={L(scene, 2, 0.3)} text="Keep that pencil moving!" />
    </>
  );
};
