import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import {
  BASE, BLUE, Card, Choices, Chip, Cube, CornerPiece, Dot, Eq, GREEN, L, ORANGE, PURPLE, Piece, QuestionCard, RED, Rt, Seg, Svg, TICK, Tx, V3, XY, Poly, Pulse, Reveal,
  cubePt, lerp2, m2, piecePos, win, type PieceProps,
} from './parts';

export const CB = { ox: 700, oy: 330, k: 4 };
const cp = (p: V3, shift?: XY) => cubePt(CB.ox, CB.oy, CB.k, p, shift);
const mid = (a: XY, b: XY): XY => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const pulse = (f: number, a: number, len = 40) => Math.sin(Math.min(1, Math.max(0, (f - a) / len)) * Math.PI);

export const SP = { cx: 520, cy: 450, sc: 175 };
export const SPL = { ...SP, cy: SP.cy + 20 };
const DEF: Record<string, [number, number]> = { O: [38, -34], P: [-42, 34], Q: [46, 30], R: [0, -52] };
export const letters = (o = 1, off: Record<string, [number, number]> = {}): NonNullable<PieceProps['labels']> =>
  ['O', 'P', 'Q', 'R'].map((n) => ({ p: n, text: n, o, size: 52, color: '#555', dx: (off[n] ?? DEF[n])[0], dy: (off[n] ?? DEF[n])[1] }));

const RL: Record<string, [number, number]> = { R: [54, 8] };
/** 1, 2, 3 on the three edges of the cube drawing */
const CubeNums: React.FC<{ s: [number, number, number]; shift?: XY }> = ({ s, shift }) => (
  <>
    <Tx p={cp([0.5, 0, 0], shift)} dy={46} start={s[0]}>1</Tx>
    <Tx p={cp([0, 1, 0], shift)} dx={44} dy={6} start={s[1]}>2</Tx>
    <Tx p={cp([0, 0, 1.5], shift)} dx={46} start={s[2]}>3</Tx>
  </>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grow = ease(f, L(scene, 0, 0.2), 45) * (1 - ease(f, L(scene, 1, 0.02), 16));
  return (
    <>
      <Svg>
        <Cube {...CB} E={6 + 14 * grow} />
        <CornerPiece {...CB} />
        <CubeNums s={[0, 0, 0]} />
        <Seg a={cp([0, 0, 0])} b={cp(BASE.N)} color={GREEN} w={9} dash="2 16" start={L(scene, 1, 0.25)} />
        <Tx p={cp(BASE.N)} dx={52} dy={34} color={GREEN} start={L(scene, 1, 0.4)}>?</Tx>
      </Svg>
      <Chip x={90} y={120} start={0} color={C.violet} solid size={60}>edge {grow > 0.5 ? 'bigger' : '6'}</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sl = pulse(f, L(scene, 2, 0.45), 50);
  const sh: XY = [-70 * sl, -56 * sl];
  const e6 = pulse(f, L(scene, 0, 0.5), 40);
  const dPop = L(scene, 1, 0.1);
  return (
    <>
      <QuestionCard x={1000} y={90} w={880} size={40} />
      <Svg>
        <Cube {...CB} />
        <Seg a={cp([0, 0, 0])} b={cp([6, 0, 0])} color={GREEN} w={6 + 10 * e6} start={0} dur={1} op={e6 > 0.02 ? 1 : 0} />
        <Tx p={cp([3, 0, 6])} dy={58} start={0} size={58 + 10 * e6}>6</Tx>
        <CornerPiece {...CB} shift={sl > 0 ? sh : [0, 0]} cut={ease(f, dPop, 14)} grey={0.55} />
        {[[1, 0, 0], [0, 2, 0], [0, 0, 3]].map((p, i) => <Dot key={i} p={cp(p as V3, sl > 0 ? sh : [0, 0])} color={PURPLE} start={dPop + i * 18} r={13} />)}
        <CubeNums s={[L(scene, 2, 0.5), L(scene, 2, 0.62), L(scene, 2, 0.74)]} shift={sl > 0 ? sh : [0, 0]} />
        <Seg a={cp([0, 0, 0])} b={cp(BASE.N)} color={GREEN} w={9} dash="2 16" start={L(scene, 3, 0.35)} />
        <Tx p={cp(BASE.N)} dx={52} dy={34} color={GREEN} start={L(scene, 3, 0.5)}>?</Tx>
      </Svg>
      <Chip x={1000} y={470} start={L(scene, 3, 0.5)} color={GREEN} solid size={54}>distance = ?</Chip>
      <Choices x={1000} y={590} start={() => 0} always size={48} gap={12} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O = cp([0, 0, 0]), N = cp(BASE.N);
  const ze = ease(f, L(scene, 0, 0.8), 28), z = 1 + 1.0 * ze;
  const c0 = cp([0.3, 0.6, 0.9]);
  const tc: XY = [c0[0] + (560 - c0[0]) * ze, c0[1] + (400 - c0[1]) * ze];
  const sz = 56 / z;
  const T1 = cp([0.5, 1, 0]), T2 = cp([0.5, 0, 1.5]);
  return (
    <>
      <Svg>
        <g transform={`translate(${tc[0]} ${tc[1]}) scale(${z}) translate(${-c0[0]} ${-c0[1]})`}>
        <Cube {...CB} />
        <CornerPiece {...CB} />
        <Seg a={O} b={T1} color="#8d94a8" w={7} start={L(scene, 1, 0.12)} />
        <Seg a={O} b={T2} color="#8d94a8" w={7} start={L(scene, 1, 0.25)} />
        <Seg a={O} b={N} color={GREEN} w={10} start={L(scene, 1, 0.42)} />
        <Tx p={O} dx={-46 / z} dy={-34 / z} size={sz} start={L(scene, 0, 0.18)}>O</Tx>
        <Tx p={cp([1, 0, 0])} dx={-10 / z} dy={54 / z} size={sz} start={L(scene, 0, 0.45)}>P</Tx>
        <Tx p={cp([0, 2, 0])} dx={50 / z} dy={-20 / z} size={sz} start={L(scene, 0, 0.62)}>Q</Tx>
        <Tx p={cp([0, 0, 3])} dx={52 / z} dy={20 / z} size={sz} start={L(scene, 0, 0.8)}>R</Tx>
        </g>
      </Svg>
      <Chip x={1000} y={300} start={L(scene, 1, 0.6)} color={GREEN} solid size={56}>shortest = right angle</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => {
  const k = 3;
  const c = (p: V3) => cubePt(400, 260, k, p);
  return (
    <>
      <QuestionCard x={720} y={80} w={1150} size={36} />
      <Choices x={720} y={330} start={() => 0} always size={48} gap={12} />
      <Svg>
        <Cube ox={400} oy={260} k={k} />
        <CornerPiece ox={400} oy={260} k={k} />
        <Tx p={c([0.5, 0, 0])} dy={44} start={0} size={48}>1</Tx>
        <Tx p={c([0, 1, 0])} dx={40} start={0} size={48}>2</Tx>
        <Tx p={c([0, 0, 1.5])} dx={40} start={0} size={48}>3</Tx>
        <Tx p={c([3, 0, 6])} dy={52} start={0} size={52}>6</Tx>
        <Tx p={c(BASE.N)} dx={44} dy={28} color={GREEN} start={0} size={52}>?</Tx>
      </Svg>
      <Countdown scene={scene} seconds={5} x={1660} y={610} tick={TICK} />
    </>
  );
};

// ============================================================ sol1-plan
export const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cubeO = (1 - ease(f, L(scene, 1, 0.55), 18)) ;
  const pieceIn = ease(f, L(scene, 0, 0.12), 20);
  const mv = ease(f, L(scene, 1, 0.45), 30);
  const cx = 1250 + (SP.cx - 1250) * mv;
  const roll = ease(f, L(scene, 2, 0.15), 45);
  const faces = ['PQR', 'OPQ', 'OPR', 'OQR'] as const;
  const t0 = L(scene, 0, 0.5), t1 = L(scene, 0, 0.97);
  const slot = (t1 - t0) / 4;
  const idx = Math.min(3, Math.max(0, Math.floor((f - t0) / slot)));
  const counting = f >= t0 && f < t1 + 6;
  const fills: PieceProps['fills'] = {};
  faces.forEach((k, i) => { fills[k] = [i === 0 ? PURPLE : ORANGE, 0.12 + 0.4 * pulse(f, t0 + i * slot, slot * 1.3)]; });
  if (f >= L(scene, 2, 0.15)) fills.PQR = [PURPLE, 0.12 + 0.3 * roll];
  const pp = { cx, cy: SP.cy, sc: SP.sc, t: roll };
  const N = piecePos(pp, 'N'), Op = piecePos(pp, 'O');
  return (
    <>
      <Svg>
        <g opacity={cubeO}>
          <Cube ox={400} oy={240} k={3} />
          <CornerPiece ox={400} oy={240} k={3} grey={0.6 * (1 - pieceIn)} />
          <Tx p={cubePt(400, 240, 3, [3, 0, 6])} dy={56} start={0} size={64} color="#8a91a0">6</Tx>
          <Seg a={[cubePt(400, 240, 3, [3, 0, 6])[0] - 36, cubePt(400, 240, 3, [3, 0, 6])[1] + 56]} b={[cubePt(400, 240, 3, [3, 0, 6])[0] + 36, cubePt(400, 240, 3, [3, 0, 6])[1] + 56]} color="#8a91a0" w={10} start={L(scene, 1, 0.2)} />
        </g>
        <Piece {...pp} o={pieceIn} fills={fills} labels={f > L(scene, 2, 0.1) ? letters(ease(f, L(scene, 2, 0.1), 10), roll > 0.5 ? { O: [40, -10], P: [-36, 30], Q: [46, 30], R: [0, 44] } : {}) : []} />
        <Seg a={Op} b={N} color={GREEN} w={11} start={L(scene, 2, 0.6)} />
        <Dot p={N} color={GREEN} start={L(scene, 2, 0.75)} r={10} />
        <Tx p={Op} dx={110} dy={-10} anchor="start" color={GREEN} start={L(scene, 2, 0.8)} size={52}>h = distance</Tx>
        {counting && <Tx p={[1650, 190]} start={t0 - 4} size={150} color={ORANGE}>{String(idx + 1)}</Tx>}
      </Svg>
      <Card x={1000} y={300} w={820} start={L(scene, 3, 0.1)} size={48} color={ORANGE}>1. Easy base: get the volume</Card>
      <Card x={1000} y={450} w={820} start={L(scene, 3, 0.55)} size={48} color={PURPLE}>2. Slanted base: get the height</Card>
    </>
  );
};

// ============================================================ sol1-volume
export const Volume: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = 1 - ease(f, L(scene, 0, 0.1), 50);
  const orO = ease(f, L(scene, 0, 0.7), 14) * 0.38;
  const or = pulse(f, L(scene, 2, 0.1), 45);
  const lab = (text: string, p: string, dx: number, dy: number, a: number) => ({ p, text, dx, dy, o: ease(f, a, 8), size: 58, color: INKC });
  return (
    <>
      <Svg>
        <Piece {...SPL} t={t} fills={{ OPQ: [ORANGE, orO], PQR: [PURPLE, 0.1] }}
          edge={{ OR: [GREEN, 6 + 10 * or] }}
          labels={[...letters(1, RL), lab('1', 'OP', 0, -32, L(scene, 1, 0.12)), lab('2', 'OQ', -28, 22, L(scene, 1, 0.3)), lab('3', 'OR', -36, 0, L(scene, 2, 0.35))]}
          rts={[{ at: 'O', a: 'P', b: 'Q', o: ease(f, L(scene, 1, 0.5), 10), size: 0.2 }]} />
      </Svg>
      <Eq x={1000} y={140} tex={'\\dfrac12 \\cdot 1 \\cdot 2 = 1'} start={L(scene, 1, 0.6)} color="#b87400" />
      <Chip x={1000} y={300} start={L(scene, 2, 0.4)} color={GREEN} size={54}>height = 3</Chip>
      <Eq x={1000} y={430} tex={'\\text{volume} = \\dfrac13 \\cdot \\text{base} \\cdot \\text{height}'} start={L(scene, 3, 0.15)} size={54} />
      <Eq x={1000} y={570} tex={'\\dfrac13 \\cdot 1 \\cdot 3 = 1'} start={L(scene, 3, 0.62)} />
    </>
  );
};
const INKC = C.ink;

// ============================================================ sol1-sides
export const Sides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slots: [string, string, 'OPQ' | 'OPR' | 'OQR', 'PQ' | 'RP' | 'QR', [number, number], string][] = [
    ['A', 'PQ', 'OPQ', 'PQ', [0.1, 0.4], ORANGE], ['B', 'PR', 'OPR', 'RP', [0.4, 0.7], BLUE], ['C', 'QR', 'OQR', 'QR', [0.7, 0.98], GREEN],
  ];
  const fills: PieceProps['fills'] = { PQR: [PURPLE, 0.22 * ease(f, 4, 12)] };
  const edge: PieceProps['edge'] = {};
  slots.forEach(([, , face, e, [a, b], col]) => {
    const on = win(f, L(scene, 0, a), L(scene, 0, b));
    fills[face] = [col, 0.38 * on];
    if (f >= L(scene, 0, a)) edge[e] = [col, 12];
  });
  const lbl = (a: string, b: string, dx: number, dy: number, text: string, s: number) => {
    const A = piecePos({ ...SPL, t: 0 }, a), B = piecePos({ ...SPL, t: 0 }, b), m = mid(A, B);
    return <Tx p={m} dx={dx} dy={dy} start={s} color={PURPLE} size={56}>{text}</Tx>;
  };
  const gs = 100, g0: XY = [1290, 700];
  const G = m2(g0[0], g0[1], gs);
  const gf = ease(f, L(scene, 3, 0.35), 20);
  return (
    <>
      <Svg>
        <Piece {...SPL} fills={fills} edge={edge} labels={letters(1, RL)} />
        {lbl('P', 'Q', 12, 52, '√5', L(scene, 3, 0.05))}
        {lbl('P', 'R', -78, 0, '√10', L(scene, 3, 0.12))}
        {lbl('Q', 'R', 84, 0, '√13', L(scene, 3, 0.2))}
        <g opacity={gf}>
          {[0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => <circle key={`${i}${j}`} cx={G([i, j])[0]} cy={G([i, j])[1]} r={9} fill={C.muted} />))}
        </g>
      </Svg>
      <Eq x={1000} y={150} tex={'PQ^2 = 1^2 + 2^2 = 5'} start={L(scene, 1, 0.5)} end={L(scene, 3, 0.3)} />
      <Eq x={1000} y={270} tex={'PR^2 = 1^2 + 3^2 = 10'} start={L(scene, 2, 0.1)} end={L(scene, 3, 0.3)} />
      <Eq x={1000} y={390} tex={'QR^2 = 2^2 + 3^2 = 13'} start={L(scene, 2, 0.55)} end={L(scene, 3, 0.3)} />
      <Chip x={1000} y={160} start={L(scene, 3, 0.45)} color={PURPLE} size={52}>dot paper</Chip>
    </>
  );
};

// ============================================================ sol1-grid
export const Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = m2(260, 780, 130);
  const Q: XY = [2, 0], P: XY = [3, 2], R: XY = [0, 3];
  const lab = (p: XY, text: string, dx: number, dy: number, s: number, color = INKC, e?: number, size = 54) => <Tx p={G(p)} dx={dx} dy={dy} start={s} end={e} color={color} size={size}>{text}</Tx>;
  const pc = { cx: 1620, cy: 330, sc: 100 };
  const pcO = win(f, L(scene, 3, 0.05), L(scene, 4, 0.0));
  const pairs = [[0.15, 0.36, 'PQ', ORANGE, [Q, P]], [0.4, 0.62, 'QR', GREEN, [Q, R]], [0.66, 0.9, 'RP', RED, [R, P]]] as const;
  const edge: PieceProps['edge'] = {};
  pairs.forEach(([a, b, e, col]) => { const on = win(f, L(scene, 3, a), L(scene, 3, b)); if (on > 0.02) edge[e as 'PQ'] = [col, 6 + 8 * on]; });
  const corners: XY[][] = [[[2, 0], [3, 0], [3, 2]], [[0, 0], [2, 0], [0, 3]], [[3, 2], [3, 3], [0, 3]]];
  const cs = [0.12, 0.4, 0.68];
  const flash = pulse(f, L(scene, 5, 0.7), 40);
  const step = (a: XY, b: XY, s: number, e: number, col = '#b87400') => <Seg a={G(a)} b={G(b)} color={col} w={10} start={s} end={e} dur={12} />;
  const grids = [0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => <circle key={`${i}${j}`} cx={G([i, j])[0]} cy={G([i, j])[1]} r={10} fill={C.muted} />));
  return (
    <>
      <Svg>
        {grids}
        {/* box and triangle */}
        <Poly pts={[G([0, 0]), G([3, 0]), G([3, 3]), G([0, 3])]} fill="none" op={1} start={L(scene, 3, 0.4)} stroke={C.muted} w={5} />
        {corners.map((c, i) => <Poly key={i} pts={c.map(G)} fill={RED} op={0.3} start={L(scene, 4, cs[i])} end={L(scene, 5, 0.6)} />)}
        <Poly pts={[G(Q), G(P), G(R)]} fill={PURPLE} op={0.18 + 0.4 * flash} start={L(scene, 2, 0.75)} stroke={PURPLE} w={7} />
        {/* L0: Q -> P */}
        <Pulse p={G(Q)} color={GREEN} start={L(scene, 0, 0.05)} />
        {step(Q, [3, 0], L(scene, 0, 0.3), L(scene, 0, 0.62))}
        {step([3, 0], P, L(scene, 0, 0.42), L(scene, 0, 0.62))}
        {lab([2.5, 0], '1', 0, 50, L(scene, 0, 0.3), '#b87400', L(scene, 0, 0.62))}
        {lab([3, 1], '2', 40, 0, L(scene, 0, 0.42), '#b87400', L(scene, 0, 0.62))}
        <Seg a={G(Q)} b={G(P)} color={PURPLE} w={9} start={L(scene, 0, 0.62)} dur={12} />
        {lab([2.5, 1], '√5', 64, 6, L(scene, 0, 0.72), PURPLE)}
        {/* L1: Q -> R */}
        {step(Q, [0, 0], L(scene, 1, 0.12), L(scene, 1, 0.5))}
        {step([0, 0], R, L(scene, 1, 0.28), L(scene, 1, 0.5))}
        {lab([1, 0], '2', 0, 50, L(scene, 1, 0.12), '#b87400', L(scene, 1, 0.5))}
        {lab([0, 1.5], '3', -40, 0, L(scene, 1, 0.28), '#b87400', L(scene, 1, 0.5))}
        <Seg a={G(Q)} b={G(R)} color={PURPLE} w={9} start={L(scene, 1, 0.5)} dur={12} />
        {lab([1, 1.5], '√13', -72, -6, L(scene, 1, 0.62), PURPLE)}
        {/* L2: R -> P */}
        {step(R, [3, 3], L(scene, 2, 0.08), L(scene, 2, 0.3))}
        {step([3, 3], P, L(scene, 2, 0.14), L(scene, 2, 0.3))}
        {lab([1.5, 3], '3', 0, -44, L(scene, 2, 0.08), '#b87400', L(scene, 2, 0.3))}
        {lab([3, 2.5], '1', 40, 0, L(scene, 2, 0.14), '#b87400', L(scene, 2, 0.3))}
        <Seg a={G(R)} b={G(P)} color={PURPLE} w={9} start={L(scene, 2, 0.3)} dur={12} />
        {lab([1.5, 2.5], '√10', -4, 50, L(scene, 2, 0.5), PURPLE)}
        {/* letters */}
        {lab(Q, 'Q', 12, 46, 0)}
        {lab(P, 'P', 44, 0, 0)}
        {lab(R, 'R', -40, -12, 0)}
        {/* extra overlay pulses on the matching grid sides */}
        {pairs.map(([a, b, , col, [s, e]], i) => <Seg key={i} a={G(s)} b={G(e)} color={col} w={14} start={L(scene, 3, a)} end={L(scene, 3, b)} dur={6} />)}
        <Piece {...pc} o={pcO} edge={edge} fills={{ PQR: [PURPLE, 0.25] }} />
      </Svg>
      <Eq x={900} y={150} tex={'3^2 + 1^2 = 9 + 1 = 10'} start={L(scene, 2, 0.35)} end={L(scene, 3, 0.1)} />
      <Eq x={900} y={150} tex={'3 \\times 3 = 9'} start={L(scene, 3, 0.7)} />
      <Eq x={900} y={250} tex={'\\tfrac12 \\cdot 1 \\cdot 2 = 1'} start={L(scene, 4, 0.14)} />
      <Eq x={900} y={340} tex={'\\tfrac12 \\cdot 2 \\cdot 3 = 3'} start={L(scene, 4, 0.42)} />
      <Eq x={900} y={430} tex={'\\tfrac12 \\cdot 3 \\cdot 1 = 1\\tfrac12'} start={L(scene, 4, 0.7)} />
      <Eq x={900} y={535} tex={'1 + 3 + 1\\tfrac12 = 5\\tfrac12'} start={L(scene, 4, 0.9)} />
      <Eq x={900} y={660} tex={'9 - 5\\tfrac12 = 3\\tfrac12 = \\dfrac72'} start={L(scene, 5, 0.3)} color={PURPLE} />
    </>
  );
};

// ============================================================ sol1-solve
export const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, L(scene, 0, 0.1), 45);
  const pp = { ...SP, t };
  const Op = piecePos(pp, 'O'), N = piecePos(pp, 'N');
  const done = f >= L(scene, 3, 0.88);
  return (
    <>
      <Svg>
        <Piece {...pp} fills={{ PQR: [PURPLE, 0.4] }} labels={letters(1, { O: [40, -10], P: [-36, 30], Q: [46, 30], R: [0, 44] })} />
        <Seg a={Op} b={N} color={GREEN} w={11} start={0} dur={1} />
        <Dot p={N} color={GREEN} start={0} r={10} />
        {!done && <Tx p={N} dx={34} dy={34} anchor="start" color={GREEN} start={0} size={56}>h</Tx>}
        {done && <Tx p={N} dx={34} dy={34} anchor="start" color={GREEN} start={L(scene, 3, 0.88)} size={64}>6/7</Tx>}
      </Svg>
      <Card x={90} y={130} start={L(scene, 0, 0.1)} size={50} color={ORANGE}>volume = 1</Card>
      <Eq x={960} y={110} tex={'\\dfrac13 \\cdot \\dfrac72 \\cdot h = 1'} start={L(scene, 1, 0.4)} />
      <Eq x={960} y={270} tex={'\\dfrac72 \\cdot h = 3'} start={L(scene, 2, 0.35)} />
      <Eq x={960} y={430} tex={'h = 3 \\div \\dfrac72'} start={L(scene, 3, 0.2)} color={GREEN} />
      <Eq x={1280} y={430} tex={'= 3 \\cdot \\dfrac27 = \\dfrac67'} start={L(scene, 3, 0.86)} color={GREEN} />
      <Choices x={900} y={670} start={() => 0} always size={48} gap={12} green={done ? 0 : undefined} />
      <Reveal x={1700} y={540} w={0} text="" start={1e9} chimeAt={L(scene, 3, 1) - 12} />
    </>
  );
};
