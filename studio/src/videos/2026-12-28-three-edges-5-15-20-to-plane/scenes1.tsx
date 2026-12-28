import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import {
  BASE, Card, Choices, Chip, DivChip, Dot, Eq, EqSplit, GREEN, L, ORANGE, PURPLE, Piece, Poly, Pulse, QuestionCard, RED, Rt, Seg, Svg, TICK, Tx, XY,
  bankFig, lerp2, lineEnd, m2, piecePos, win, wf, type BankPts, type PieceProps, Reveal,
} from './parts';

const INKC = C.ink;
const GREY = '#8d94a8';
const pulse = (f: number, a: number, len = 40) => Math.sin(Math.min(1, Math.max(0, (f - a) / len)) * Math.PI);
const mid = (a: XY, b: XY): XY => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

export const SP = { cx: 480, cy: 490, sc: 118 };
const DEF: Record<string, [number, number]> = { P: [40, -22], A: [-44, 30], B: [46, 30], C: [0, -50] };
/** the letters P A B C on the standing pyramid (floor PAB, PC up) */
export const letters = (o = 1, off: Record<string, [number, number]> = {}, only = 'PABC'): NonNullable<PieceProps['labels']> =>
  only.split('').map((n) => ({ p: n, text: n, o, size: 52, color: '#555', dx: (off[n] ?? DEF[n])[0], dy: (off[n] ?? DEF[n])[1] }));
export const REST_OFF: Record<string, [number, number]> = { P: [40, -10], A: [-36, 30], B: [46, 30], C: [0, 44] };
export const NOTE = 'figure not to scale';

// ---------------------------------------------------------------- the bank's figure
const BankSticks: React.FC<{ b: BankPts; start?: number; w?: number; s?: number }> = ({ b, start = 0, w = 9, s = 3 }) => (
  <>
    {(['A', 'B', 'C'] as const).map((k, i) => <Seg key={k} a={b.P} b={b[k]} color={INKC} w={w} start={start + i * 8} dur={14} />)}
    {(['A', 'B', 'C'] as const).map((k, i) => <Dot key={k} p={b[k]} color={INKC} start={start + 10 + i * 8} r={5 * s} />)}
  </>
);
/** letters P A B C and the numbers 5, 15, 20 of the bank figure, each from its own frame */
const BankLabels: React.FC<{ b: BankPts; ls?: number[]; ns?: number[]; size?: number }> = ({ b, ls, ns, size = 56 }) => (
  <>
    {ls && <Tx p={b.P} dx={-46} dy={-30} start={ls[0]} size={size}>P</Tx>}
    {ls && <Tx p={b.A} dx={50} dy={4} start={ls[1]} size={size}>A</Tx>}
    {ls && <Tx p={b.B} dx={0} dy={-50} start={ls[2]} size={size}>B</Tx>}
    {ls && <Tx p={b.C} dx={-6} dy={52} start={ls[3]} size={size}>C</Tx>}
    {ns && <Tx p={mid(b.P, b.A)} dy={52} start={ns[0]} size={size} color="#b87400">5</Tx>}
    {ns && <Tx p={mid(b.P, b.B)} dx={-52} start={ns[1]} size={size} color="#b87400">15</Tx>}
    {ns && <Tx p={mid(b.P, b.C)} dx={-64} dy={-8} start={ns[2]} size={size} color="#b87400">20</Tx>}
  </>
);
const Sheet: React.FC<{ b: BankPts; start: number; op?: number; end?: number }> = ({ b, start, op = 0.3, end }) => (
  <Poly pts={[b.A, b.B, b.C]} fill={PURPLE} op={op} start={start} end={end} stroke={PURPLE} w={6} dash="16 12" />
);
const Note: React.FC<{ x: number; y: number }> = ({ x, y }) => <Tx p={[x, y]} anchor="start" color={C.muted} size={48} start={0}>{NOTE}</Tx>;
const rtMarks = (b: BankPts, a: number, size = 26) => (
  <>
    <Rt p={b.P} u={[1, 0]} v={[0, -1]} size={size} start={a} color={RED} />
    <Rt p={b.P} u={[1, 0]} v={[b.C[0] - b.P[0], b.C[1] - b.P[1]]} size={size} start={a} color={RED} />
    <Rt p={b.P} u={[0, -1]} v={[b.C[0] - b.P[0], b.C[1] - b.P[1]]} size={size} start={a} color={RED} />
  </>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // from line 1 the figure slides to its place in the question scene and the card + choices come in
  const m = ease(f, L(scene, 1), 24), card = ease(f, L(scene, 1, 0.12), 10);
  const go = (a: number, z: number) => a + (z - a) * m;
  const b = bankFig(go(3.4, 2.7), go(640, 260), go(170, 210));
  return (
    <>
    <div style={{ opacity: card }}>
      <QuestionCard x={940} y={100} w={920} size={48} />
      <Choices x={940} y={575} start={() => 0} always size={56} gap={8} w={920} />
    </div>
    <Svg>
      <BankSticks b={b} s={3.4} />
      <Sheet b={b} start={wf(scene, 0, 'stretch')} />
      <Seg a={b.P} b={b.N} color={GREEN} w={10} dash="2 16" start={wf(scene, 1, 'how')} />
      <Tx p={b.N} dx={50} dy={-34} color={GREEN} start={wf(scene, 1, 'guess')} size={72}>?</Tx>
    </Svg>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = bankFig(2.7, 260, 210);
  const e0 = pulse(f, wf(scene, 0, 'perpendicular'), 50);
  return (
    <>
      <QuestionCard x={940} y={100} w={920} size={48} />
      <Choices x={940} y={575} start={() => 0} always size={56} gap={8} w={920} />
      <Svg>
        <Sheet b={b} start={wf(scene, 2, 'plane')} />
        <BankSticks b={b} s={2.8} />
        <BankLabels b={b} ls={[wf(scene, 0, 'p a'), wf(scene, 0, 'p a', 1), wf(scene, 0, 'p b', 1), wf(scene, 0, 'p c', 1)]} ns={[wf(scene, 1, 'five'), wf(scene, 1, 'fifteen'), wf(scene, 1, 'twenty')]} />
        {rtMarks(b, wf(scene, 0, 'perpendicular'), 26 + 14 * e0)}
        <Seg a={b.P} b={b.N} color={GREEN} w={10} dash="2 16" start={wf(scene, 2, 'distance')} />
        <Note x={300} y={805} />
      </Svg>
      <Chip x={560} y={330} start={wf(scene, 2, 'distance')} color={GREEN} solid size={52}>distance = ?</Chip>
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = bankFig(2.9, 240, 200);
  const a = b.A, c = b.C, p = b.P, bb = b.B;
  const va: XY = [a[0] - p[0], a[1] - p[1]], vb: XY = [bb[0] - p[0], bb[1] - p[1]], vc: XY = [c[0] - p[0], c[1] - p[1]];
  const add = (q: XY, ...vs: XY[]): XY => [q[0] + vs.reduce((s, v) => s + v[0], 0), q[1] + vs.reduce((s, v) => s + v[1], 0)];
  const faint = (pts: XY[]) => <Poly pts={pts} fill="#c9d1e6" op={0.35} start={wf(scene, 0, 'box')} stroke="#b4bdd6" w={3} />;
  const e0 = pulse(f, wf(scene, 0, 'corner'), 50);
  const G1: XY = lerp2(b.A, b.B, 0.5), G2: XY = lerp2(b.B, b.C, 0.5);
  return (
    <>
      <Svg>
        {faint([p, add(p, va), add(p, va, vb), add(p, vb)])}
        {faint([p, add(p, va), add(p, va, vc), add(p, vc)])}
        {faint([p, add(p, vb), add(p, vb, vc), add(p, vc)])}
        <Sheet b={b} start={0} op={0.18} />
        <BankSticks b={b} s={3} />
        <BankLabels b={b} ls={[0, 0, 0, 0]} ns={[0, 0, 0]} />
        {rtMarks(b, wf(scene, 0, 'perpendicular'), 26 + 14 * e0)}
        <Seg a={b.P} b={G1} color={GREY} w={8} start={wf(scene, 1, 'shortest')} />
        <Seg a={b.P} b={G2} color={GREY} w={8} start={wf(scene, 1, 'way')} />
        <Seg a={b.P} b={b.N} color={GREEN} w={11} start={wf(scene, 1, 'meets')} />
        <Dot p={b.N} color={GREEN} start={wf(scene, 1, 'meets')} r={11} />
        <Rt p={b.N} u={[b.P[0] - b.N[0], b.P[1] - b.N[1]]} v={[b.A[0] - b.B[0], b.A[1] - b.B[1]]} size={26} start={wf(scene, 1, 'right')} color={GREEN} />
        <Note x={300} y={796} />
      </Svg>
      <Chip x={1000} y={300} start={wf(scene, 1, 'right')} color={GREEN} solid size={56}>shortest = right angle</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => {
  const b = bankFig(1.85, 90, 250);
  return (
    <>
      <QuestionCard x={520} y={90} w={880} size={48} />
      <Choices x={520} y={570} start={() => 0} always size={56} gap={8} w={900} />
      <Svg>
        <Sheet b={b} start={0} />
        <BankSticks b={b} s={2} w={8} />
        <BankLabels b={b} ls={[0, 0, 0, 0]} ns={[0, 0, 0]} size={50} />
        <Seg a={b.P} b={b.N} color={GREEN} w={9} dash="2 14" start={0} />
        <Tx p={b.N} dx={44} dy={-30} color={GREEN} start={0} size={60}>?</Tx>
        <Note x={70} y={740} />
      </Svg>
      <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
    </>
  );
};

// ============================================================ sol1-plan
export const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pieceIn = ease(f, wf(scene, 0, 'join'), 20);
  const roll = ease(f, wf(scene, 1, 'rest'), 45);
  const faces = ['ABC', 'PAB', 'PAC', 'PBC'] as const;
  const t0 = wf(scene, 0, 'four'), t1 = lineEnd(scene, 0);
  const slot = (t1 - t0) / 4;
  const idx = Math.min(3, Math.max(0, Math.floor((f - t0) / slot)));
  const counting = f >= t0 && f < t1 + 6;
  const fills: PieceProps['fills'] = {};
  faces.forEach((k, i) => { fills[k] = [i === 0 ? PURPLE : ORANGE, 0.12 + 0.4 * pulse(f, t0 + i * slot, slot * 1.3)]; });
  if (f >= wf(scene, 1, 'slanted')) fills.ABC = [PURPLE, 0.12 + 0.3 * ease(f, wf(scene, 1, 'slanted'), 20)];
  const pp = { ...SP, t: roll };
  const N = piecePos(pp, 'N'), Pp = piecePos(pp, 'P');
  const lt = (k: number) => [wf(scene, 0, 'a b', 0), wf(scene, 0, 'a b', 1), wf(scene, 0, 'and c', 1)][k];
  const labs: PieceProps['labels'] = [
    { p: 'P', text: 'P', o: pieceIn, size: 52, color: '#555', dx: roll > 0.5 ? REST_OFF.P[0] : DEF.P[0], dy: roll > 0.5 ? REST_OFF.P[1] : DEF.P[1] },
    ...(['A', 'B', 'C'] as const).map((n, k) => ({ p: n, text: n, o: ease(f, lt(k), 8), size: 52, color: '#555', dx: (roll > 0.5 ? REST_OFF : DEF)[n][0], dy: (roll > 0.5 ? REST_OFF : DEF)[n][1] })),
  ];
  return (
    <>
      <Svg>
        <Piece {...pp} o={pieceIn} fills={fills} labels={labs} />
        <Seg a={Pp} b={N} color={GREEN} w={11} start={wf(scene, 1, 'height')} />
        <Dot p={N} color={GREEN} start={wf(scene, 1, 'height')} r={10} />
        <Tx p={Pp} dx={110} dy={-10} anchor="start" color={GREEN} start={wf(scene, 1, 'distance')} size={52}>h = distance</Tx>
        {counting && <Tx p={[1650, 220]} start={t0 - 4} size={150} color={ORANGE}>{String(idx + 1)}</Tx>}
      </Svg>
      <Card x={1000} y={150} w={820} start={wf(scene, 2, 'volume')} size={48} color={ORANGE}>1. Easy base: get the volume</Card>
      <Card x={1000} y={280} w={820} start={wf(scene, 2, 'work')} size={48} color={PURPLE}>2. Slanted base: get the height</Card>
      <DivChip start={wf(scene, 3, 'divide')} />
      <Eq x={1000} y={450} tex={'5 \\to 1'} start={wf(scene, 3, 'one')} size={64} />
      <Eq x={1000} y={560} tex={'15 \\to 3'} start={wf(scene, 3, 'three')} size={64} />
      <Eq x={1000} y={670} tex={'20 \\to 4'} start={wf(scene, 3, 'four')} size={64} />
    </>
  );
};

// ============================================================ sol1-volume
export const Volume: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = 1 - ease(f, wf(scene, 0, 'for'), 50);
  const orO = ease(f, wf(scene, 0, 'triangle'), 14) * 0.38;
  const pcOn = win(f, wf(scene, 1, 'stands'));
  const lab = (text: string, p: string, dx: number, dy: number, a: number, color = INKC) => ({ p, text, dx, dy, o: ease(f, a, 8), size: 58, color });
  return (
    <>
      <Svg>
        <Piece {...SP} t={t} fills={{ PAB: [ORANGE, orO], ABC: [PURPLE, 0.1] }}
          edge={{ PC: [GREEN, 6 + 10 * pcOn] }}
          labels={[...letters(1), lab('1', 'PA', -8, -40, wf(scene, 0, 'one')), lab('3', 'PB', 24, -16, wf(scene, 0, 'three')), lab('4', 'PC', 38, 70, wf(scene, 1, 'four'), GREEN)]}
          rts={[{ at: 'P', a: 'A', b: 'B', o: ease(f, wf(scene, 0, 'floor'), 10), size: 0.25 }]} />
      </Svg>
      <DivChip start={0} />
      <EqSplit x={1000} y={150} parts={[['\\dfrac12 \\cdot 1 \\cdot 3', wf(scene, 0, 'half')], ['= 1\\dfrac12', wf(scene, 0, 'so')]]} color="#b87400" />
      <Chip x={1000} y={300} start={wf(scene, 1, 'four')} color={GREEN} size={54}>height = 4</Chip>
      <Eq x={1000} y={430} tex={'\\text{volume} = \\dfrac13 \\cdot \\text{base} \\cdot \\text{height}'} start={wf(scene, 2, 'volume')} size={52} />
      <EqSplit x={1000} y={580} parts={[['\\dfrac13 \\cdot 1\\dfrac12 \\cdot 4', wf(scene, 2, 'here')], ['= \\dfrac13 \\cdot 6', wf(scene, 2, 'six')], ['= 2', wf(scene, 2, 'two')]]} size={56} />
    </>
  );
};

// ============================================================ sol1-sides
export const Sides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slots: [string, 'PAB' | 'PAC' | 'PBC', 'AB' | 'CA' | 'BC', [number, number], string][] = [
    ['A', 'PAB', 'AB', [0.3, 0.55], ORANGE], ['B', 'PAC', 'CA', [0.55, 0.78], C.blue], ['C', 'PBC', 'BC', [0.78, 0.98], GREEN],
  ];
  const fills: PieceProps['fills'] = { ABC: [PURPLE, 0.22 * ease(f, 4, 12)] };
  const edge: PieceProps['edge'] = {};
  slots.forEach(([, face, e, [a, b], col]) => {
    const on = win(f, L(scene, 0, a), L(scene, 0, b));
    fills[face] = [col, 0.38 * on];
    if (f >= L(scene, 0, a)) edge[e] = [col, 12];
  });
  const gl = wf(scene, 3, 'messy');
  const lbl = (a: string, b: string, dx: number, dy: number, text: string, s: number) => {
    const A = piecePos({ ...SP, t: 0 }, a), B = piecePos({ ...SP, t: 0 }, b);
    return <Tx p={mid(A, B)} dx={dx} dy={dy} start={s} color={PURPLE} size={56}>{text}</Tx>;
  };
  const G = m2(1290, 760, 90);
  const gf = ease(f, wf(scene, 3, 'draw'), 20);
  return (
    <>
      <Svg>
        <Piece {...SP} fills={fills} edge={edge} labels={letters(1)} />
        {lbl('A', 'B', -34, 58, '√10', gl)}
        {lbl('A', 'C', -76, 0, '√17', gl + 10)}
        {lbl('B', 'C', 70, -30, '5', gl + 20)}
        <g opacity={gf}>
          {[0, 1, 2, 3, 4].flatMap((i) => [0, 1, 2, 3, 4].map((j) => <circle key={`${i}${j}`} cx={G([i, j])[0]} cy={G([i, j])[1]} r={9} fill={C.muted} />))}
        </g>
      </Svg>
      <DivChip start={0} />
      <EqSplit x={1000} y={150} parts={[['AB^2 = 1^2 + 3^2', wf(scene, 1, 'squared')], ['= 10', wf(scene, 1, 'ten')]]} end={gl} />
      <EqSplit x={1000} y={270} parts={[['AC^2 = 1^2 + 4^2', wf(scene, 2, 'squared')], ['= 17', wf(scene, 2, 'seventeen')]]} end={gl} />
      <EqSplit x={1000} y={390} parts={[['BC^2 = 3^2 + 4^2', wf(scene, 2, 'squared', 0, 0, 1)], ['= 25', wf(scene, 2, 'twenty five')]]} end={gl} />
      <Chip x={1000} y={160} start={wf(scene, 3, 'draw')} color={PURPLE} size={52}>dot paper</Chip>
    </>
  );
};

// ============================================================ sol1-grid
export const Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = m2(220, 770, 125);
  const A: XY = [3, 0], B: XY = [0, 1], Cc: XY = [4, 4];
  const lab = (p: XY, text: string, dx: number, dy: number, s: number, color = INKC, e?: number, size = 54) => <Tx p={G(p)} dx={dx} dy={dy} start={s} end={e} color={color} size={size}>{text}</Tx>;
  const pc = { cx: 1720, cy: 330, sc: 80 };
  const pcO = win(f, wf(scene, 3, 'all'), L(scene, 4, 0.0));
  const pairs = [[0.15, 0.36, 'AB', ORANGE, [A, B]], [0.4, 0.62, 'BC', GREEN, [B, Cc]], [0.66, 0.9, 'CA', RED, [Cc, A]]] as const;
  const edge: PieceProps['edge'] = {};
  pairs.forEach(([a, b, e, col]) => { const on = win(f, L(scene, 3, a), L(scene, 3, b)); if (on > 0.02) edge[e as 'AB'] = [col, 6 + 8 * on]; });
  const corners: XY[][] = [[[0, 0], [3, 0], [0, 1]], [[3, 0], [4, 0], [4, 4]], [[0, 1], [0, 4], [4, 4]]];
  const cs = [wf(scene, 4, 'one and a half'), wf(scene, 4, 'two'), wf(scene, 4, 'six')];
  const flash = pulse(f, wf(scene, 5, 'thirteen'), 40);
  const step = (a: XY, b: XY, s: number, e: number) => <Seg a={G(a)} b={G(b)} color="#b87400" w={10} start={s} end={e} dur={12} />;
  const grids = [0, 1, 2, 3, 4].flatMap((i) => [0, 1, 2, 3, 4].map((j) => <circle key={`${i}${j}`} cx={G([i, j])[0]} cy={G([i, j])[1]} r={10} fill={C.muted} />));
  const e0 = L(scene, 0, 0.66), e1 = L(scene, 1, 0.66), e2 = wf(scene, 2, 'sixteen');
  return (
    <>
      <Svg>
        {grids}
        <Poly pts={[G([0, 0]), G([4, 0]), G([4, 4]), G([0, 4])]} fill="none" op={1} start={wf(scene, 3, 'box')} stroke={C.muted} w={5} />
        {corners.map((c, i) => <Poly key={i} pts={c.map(G)} fill={RED} op={0.3} start={cs[i]} end={wf(scene, 5, 'sixteen')} />)}
        <Poly pts={[G(A), G(B), G(Cc)]} fill={PURPLE} op={0.18 + 0.4 * flash} start={wf(scene, 2, "that's five", 1)} stroke={PURPLE} w={7} />
        {/* L0: A to B */}
        <Pulse p={G(A)} color={GREEN} start={wf(scene, 0, 'start')} />
        {step(A, [0, 0], wf(scene, 0, 'three'), e0)}
        {step([0, 0], B, wf(scene, 0, 'one', 0, 0, 1), e0)}
        {lab([1.5, 0], '3', 0, 52, wf(scene, 0, 'three'), '#b87400', e0)}
        {lab([0, 0.5], '1', -40, 0, wf(scene, 0, 'one', 0, 0, 1), '#b87400', e0)}
        <Seg a={G(A)} b={G(B)} color={PURPLE} w={9} start={e0} dur={12} />
        {lab([1.5, 0.5], '√10', 0, -60, wf(scene, 0, 'root ten'), PURPLE, wf(scene, 2, 'four'))}
        {lab([1.5, 0.5], '√10', 0, -60, e2, PURPLE)}
        {/* L1: A to C */}
        {step(A, [4, 0], wf(scene, 1, 'one'), e1)}
        {step([4, 0], Cc, wf(scene, 1, 'four'), e1)}
        {lab([3.5, 0], '1', 0, 52, wf(scene, 1, 'one'), '#b87400', e1)}
        {lab([4, 2], '4', 40, 0, wf(scene, 1, 'four'), '#b87400', e1)}
        <Seg a={G(A)} b={G(Cc)} color={PURPLE} w={9} start={e1} dur={12} />
        {lab([3.5, 2], '√17', -82, 62, wf(scene, 1, 'root seventeen'), PURPLE)}
        {/* L2: B to C */}
        {step(B, [4, 1], wf(scene, 2, 'four'), e2)}
        {step([4, 1], Cc, wf(scene, 2, 'three'), e2)}
        {lab([2, 1], '4', 0, -48, wf(scene, 2, 'four'), '#b87400', e2)}
        {lab([4, 2.5], '3', 40, 0, wf(scene, 2, 'three'), '#b87400', e2)}
        <Seg a={G(B)} b={G(Cc)} color={PURPLE} w={9} start={e2} dur={12} />
        {lab([1.8, 3], '5', -20, 0, wf(scene, 2, "that's five", 1), PURPLE)}
        {lab(A, 'A', -4, 48, 0)}
        {lab(B, 'B', -40, 8, e0)}
        {lab(Cc, 'C', 44, -22, e1)}
        {pairs.map(([a, b, , col, [s, e]], i) => <Seg key={i} a={G(s)} b={G(e)} color={col} w={14} start={L(scene, 3, a)} end={L(scene, 3, b)} dur={6} />)}
        <Piece {...pc} o={pcO} edge={edge} fills={{ ABC: [PURPLE, 0.25] }} />
      </Svg>
      <DivChip start={0} />
      <EqSplit x={880} y={150} parts={[['4^2 + 3^2 = 16 + 9', wf(scene, 2, 'sixteen')], ['= 25', wf(scene, 2, 'twenty five')]]} end={wf(scene, 3, 'all')} />
      <Eq x={880} y={132} tex={'4 \\times 4 = 16'} start={wf(scene, 3, 'sixteen')} />
      <Eq x={880} y={225} tex={'\\dfrac12 \\cdot 3 \\cdot 1 = 1\\dfrac12'} start={cs[0]} />
      <Eq x={1360} y={225} tex={'\\dfrac12 \\cdot 1 \\cdot 4 = 2'} start={cs[1]} />
      <Eq x={880} y={372} tex={'\\dfrac12 \\cdot 3 \\cdot 4 = 6'} start={cs[2]} />
      <EqSplit x={880} y={519} parts={[['1\\dfrac12 + 2 + 6', wf(scene, 4, 'that\'s')], ['= 9\\dfrac12', wf(scene, 4, 'nine and a half')]]} />
      <EqSplit x={880} y={666} color={PURPLE} parts={[['16 - 9\\dfrac12', wf(scene, 5, 'sixteen')], ['= 6\\dfrac12', wf(scene, 5, 'six and a half')], ['= \\dfrac{13}{2}', wf(scene, 5, 'thirteen')]]} />
    </>
  );
};

// ============================================================ sol1-solve
export const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, wf(scene, 0, 'rest'), 45);
  const pp = { ...SP, cy: 380, t };
  const Pp = piecePos(pp, 'P'), N = piecePos(pp, 'N');
  const back = wf(scene, 4, 'back');
  const done = f >= wf(scene, 3, 'twelve');
  const sixty = wf(scene, 4, 'sixty');
  return (
    <>
      <Svg>
        <Piece {...pp} fills={{ ABC: [PURPLE, 0.4] }} labels={letters(1, REST_OFF)} />
        <Seg a={Pp} b={N} color={GREEN} w={11} start={0} dur={1} />
        <Dot p={N} color={GREEN} start={0} r={10} />
        {f < wf(scene, 3, 'twelve') && <Tx p={Pp} dx={90} dy={-30} anchor="start" color={GREEN} start={0} size={56}>h</Tx>}
        {done && f < sixty && <Tx p={Pp} dx={90} dy={-30} anchor="start" color={GREEN} start={wf(scene, 3, 'twelve')} size={60}>12/13</Tx>}
        {f >= sixty && <Tx p={Pp} dx={90} dy={-30} anchor="start" color={GREEN} start={sixty} size={64}>60/13</Tx>}
      </Svg>
      <Card x={90} y={130} start={wf(scene, 0, 'volume')} size={50} color={ORANGE}>volume = 2</Card>
      <Card x={90} y={570} start={back} size={48}><span style={{ color: '#b87400' }}>PA = 5, PB = 15, PC = 20</span></Card>
      <DivChip start={0} times={f >= wf(scene, 4, 'multiply')} />
      <EqSplit x={980} y={140} size={52} parts={[['\\dfrac13 \\cdot \\dfrac{13}{2} \\cdot h', wf(scene, 1, 'one third')], ['= 2', wf(scene, 1, 'equals')]]} />
      <EqSplit x={980} y={305} size={52} parts={[['\\dfrac{13}{2} \\cdot h', wf(scene, 2, 'thirteen')], ['= 6', wf(scene, 2, 'equals')]]} />
      <EqSplit x={980} y={470} size={52} color={GREEN} parts={[['h = 6 \\div \\dfrac{13}{2}', wf(scene, 3, 'six')], ['= 6 \\cdot \\dfrac{2}{13}', wf(scene, 3, 'that\'s')], ['= \\dfrac{12}{13}', wf(scene, 3, 'twelve')]]} />
      <EqSplit x={980} y={635} size={52} parts={[['5 \\cdot \\dfrac{12}{13}', back], ['= \\dfrac{60}{13}', sixty]]} color={C.green} />
      <Choices x={50} y={672} start={() => 0} always size={56} gap={14} green={f >= wf(scene, 4, 'choice') ? 2 : undefined} />
      <Reveal x={1700} y={540} w={0} text="" start={1e9} chimeAt={lineEnd(scene, 4)} />
    </>
  );
};
void BASE;
