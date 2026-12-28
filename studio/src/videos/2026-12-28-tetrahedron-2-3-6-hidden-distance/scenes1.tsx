import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import {
  BLUE, Card, Choices, Chip, Dot, Eq, EqSplit, GREEN, INK, Lead, ORANGE, PURPLE, Piece, QuestionCard, Reveal, Rt, Seg, Svg, TICK, Tx, XY,
  lineEnd, m2, piecePos, pulse, wf, type PieceProps,
} from './parts';

export const SP = { cx: 470, cy: 490, sc: 86 };
const OFF: Record<string, [number, number]> = { O: [44, -38], A: [-44, 26], B: [46, 26], C: [0, -52] };
const OFF_REST: Record<string, [number, number]> = { O: [0, -48], A: [-48, 8], B: [48, 8], C: [-40, 44] };
/** the four point letters; `o` = opacity (one number, or one per letter O A B C) */
export const letters = (o: number | number[] = 1, rest = false, extra: Record<string, [number, number]> = {}): NonNullable<PieceProps['labels']> =>
  ['O', 'A', 'B', 'C'].map((n, i) => {
    const d = extra[n] ?? (rest ? OFF_REST : OFF)[n];
    return { p: n, text: n, o: Array.isArray(o) ? o[i] : o, size: 52, color: '#555', dx: d[0], dy: d[1] };
  });
const NOFF: Record<string, [number, number]> = { OA: [-6, -38], OB: [14, -38], OC: [40, 50] };
/** the edge lengths 2, 3, 6 (each shows from its own frame) */
export const nums = (f: number, s: [number, number, number], size = 56, extra: Record<string, [number, number]> = {}): NonNullable<PieceProps['labels']> =>
  (['OA', 'OB', 'OC'] as const).map((e, i) => ({ p: e, text: ['2', '3', '6'][i], dx: (extra[e] ?? NOFF[e])[0], dy: (extra[e] ?? NOFF[e])[1], o: ease(f, s[i], 8), size, color: INK }));
/** the three right-angle marks at O */
const rtsO = (o: number | number[], size = 0.3): NonNullable<PieceProps['rts']> =>
  ([['A', 'B'], ['B', 'C'], ['C', 'A']] as const).map(([a, b], i) => ({ at: 'O', a, b, o: Array.isArray(o) ? o[i] : o, size }));
const BOLD = (k: number): [string, number] => [PURPLE, 6 + 9 * k];

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pe = pulse(f, wf(scene, 0, 'hiding'), 40);
  const pp = SP;
  const q0 = scene.lines[1].from + scene.lines[1].frames - 4; // the question card arrives before the scene ends
  const tint = ease(f, wf(scene, 1, 'slanted'), 16);
  const O = piecePos(pp, 'O'), H = piecePos(pp, 'H');
  return (
    <>
      <Svg>
        <Piece {...pp} fills={{ ABC: [PURPLE, 0.3 * tint] }} edge={{ OA: BOLD(pe), OB: BOLD(pe), OC: BOLD(pe), AB: BOLD(pe), BC: BOLD(pe), AC: BOLD(pe) }}
          labels={[...letters(1), ...nums(99, [0, 0, 0])]} />
        <Seg a={O} b={H} color={GREEN} w={9} dash="2 16" start={wf(scene, 1, 'corner')} />
        <Lead p={H} dx={0} dy={104} start={wf(scene, 1, 'corner', 0, 6)} size={68}>?</Lead>
        <Tx p={[1180, 380]} color={PURPLE} start={wf(scene, 0, 'length')} end={q0 - 8} size={170}>?</Tx>
      </Svg>
      <div style={{ opacity: ease(f, q0, 10) }}>
        <QuestionCard x={980} y={100} w={900} size={48} />
        <Choices x={980} y={640} size={50} gap={10} />
      </div>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pp = SP;
  const L0 = (w: string, k: number) => wf(scene, 0, w, k);
  const let0 = [L0('tetrahedron o a b c', 1), L0('tetrahedron o a b c', 2), L0('tetrahedron o a b c', 3), L0('tetrahedron o a b c', 4)];
  const n0 = wf(scene, 1, 'two'), n1 = wf(scene, 1, 'three'), n2 = wf(scene, 1, 'six');
  const rt = ease(f, wf(scene, 0, 'right angles'), 12);
  const fa = ease(f, wf(scene, 2, 'plane'), 16);
  const e = [pulse(f, n0, 36), pulse(f, n1, 36), pulse(f, n2, 36)];
  return (
    <>
      <QuestionCard x={980} y={100} w={900} size={48} />
      <Svg>
        <Piece {...pp} fills={{ ABC: [PURPLE, 0.3 * fa] }} edge={{ OA: BLUE_(e[0]), OB: BLUE_(e[1]), OC: BLUE_(e[2]) }}
          labels={[...letters(let0.map((s) => ease(f, s, 8))), ...nums(f, [n0, n1, n2], 56)]} rts={rtsO(rt)} />
      </Svg>
      <Chip x={980} y={520} start={wf(scene, 2, 'distance')} color={GREEN} solid size={54}>distance = ?</Chip>
      <Choices x={980} y={640} size={50} gap={10} />
    </>
  );
};
const BLUE_ = (k: number): [string, number] => [BLUE, 6 + 9 * k];

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pp = SP;
  const t0 = wf(scene, 0, 'four triangle'), t1 = wf(scene, 0, 'box corner');
  const slot = (wf(scene, 0, 'edges at o') - t0) / 4;
  const fl: PieceProps['fills'] = {};
  (['ABC', 'OAB', 'OAC', 'OBC'] as const).forEach((k, i) => { fl[k] = [i === 0 ? PURPLE : ORANGE, 0.1 + 0.4 * pulse(f, t0 + i * slot, slot * 1.3)]; });
  const calm = 1 - ease(f, scene.lines[1].from, 12); // clear the corner before the green line lands beside it
  const kb = ease(f, t1, 14) * 0.45 * calm;
  const g1 = wf(scene, 1, 'shortest');
  return (
    <>
      <Svg>
        <Piece {...pp} fills={fl} labels={letters(1)}
          polys={[{ pts: ['O', 'ka', 'kab', 'kb'], c: '#8d94a8', o: kb }, { pts: ['O', 'ka', 'kac', 'kc'], c: '#8d94a8', o: kb }, { pts: ['O', 'kb', 'kbc', 'kc'], c: '#8d94a8', o: kb }]}
          segs={[
            { a: 'O', b: 'P1', color: '#8d94a8', w: 7, p: ease(f, g1, 14) },
            { a: 'O', b: 'P2', color: '#8d94a8', w: 7, p: ease(f, g1 + 10, 14) },
            { a: 'O', b: 'H', color: GREEN, w: 11, p: ease(f, wf(scene, 1, 'lands'), 16) },
          ]}
          rts={[...rtsO(calm), { at: 'H', a: 'O', b: 'P1', o: ease(f, wf(scene, 1, 'right angle'), 10), color: GREEN, size: 0.2 }]}
          dots={[{ p: 'H', c: GREEN, o: ease(f, wf(scene, 1, 'lands', 0, 14), 8) }]} />
      </Svg>
      <QuestionCard x={980} y={100} w={900} size={48} />
      <Choices x={980} y={640} size={50} gap={10} />
      <Chip x={980} y={510} start={wf(scene, 1, 'right angle')} color={GREEN} solid size={56}>shortest = right angle</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => {
  const pp = { ...SP, cx: 330 };
  return (
    <>
      <QuestionCard x={600} y={130} w={820} size={48} />
      <Choices x={600} y={620} size={50} gap={10} />
      <Svg>
        <Piece {...pp} labels={[...letters(1), ...nums(99, [0, 0, 0])]} rts={rtsO(1)} />
        <Lead p={piecePos(pp, 'H')} dx={0} dy={104} start={0} size={68}>?</Lead>
      </Svg>
      <Countdown scene={scene} seconds={5} x={1655} y={590} tick={TICK} />
    </>
  );
};

// ============================================================ sol1-plan
export const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const roll = ease(f, wf(scene, 0, 'rest'), 45);
  const pp = { ...SP, cx: 520, t: roll };
  const O = piecePos(pp, 'O'), H = piecePos(pp, 'H');
  const g = wf(scene, 1, 'height');
  return (
    <>
      <Svg>
        <Piece {...pp} fills={{ ABC: [PURPLE, 0.12 + 0.3 * roll] }} labels={letters(1, roll > 0.5)} />
        <Seg a={O} b={H} color={GREEN} w={11} start={g} />
        <Dot p={H} color={GREEN} start={g + 10} r={10} />
        <Tx p={O} dx={110} dy={-14} anchor="start" color={GREEN} start={wf(scene, 1, 'exactly')} size={56}>h = distance</Tx>
      </Svg>
      <Card x={980} y={300} w={860} start={wf(scene, 2, 'easy')} size={50} color={ORANGE}>1. Easy base: get the volume</Card>
      <Card x={980} y={450} w={860} start={wf(scene, 2, 'work')} size={50} color={PURPLE}>2. Slanted base: get the height</Card>
    </>
  );
};

// ============================================================ sol1-volume
export const Volume: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = 1 - ease(f, wf(scene, 0, 'turn'), 50);
  const or = ease(f, wf(scene, 0, 'floor'), 14) * 0.38;
  const oc = pulse(f, wf(scene, 2, 'stands'), 45);
  const pp = { ...SP, t };
  return (
    <>
      <Svg>
        <Piece {...pp} fills={{ OAB: [ORANGE, or], ABC: [PURPLE, 0.1] }} edge={{ OC: [GREEN, 6 + 10 * oc] }}
          labels={[...letters(1, t > 0.5), ...nums(f, [wf(scene, 1, 'two'), wf(scene, 1, 'three'), wf(scene, 2, 'six')], 56)]}
          rts={[{ at: 'O', a: 'A', b: 'B', o: ease(f, wf(scene, 1, 'legs'), 10), size: 0.3 }]} />
      </Svg>
      <EqSplit x={960} y={120} parts={[['\\dfrac12 \\cdot 2 \\cdot 3', wf(scene, 1, 'half')], ['= 3', wf(scene, 1, "that's")]]} color="#b87400" />
      <Chip x={960} y={290} start={wf(scene, 2, 'six')} color={GREEN} size={54}>height = 6</Chip>
      <Eq x={960} y={420} tex={'\\text{volume} = \\dfrac13 \\cdot \\text{base} \\cdot \\text{height}'} start={wf(scene, 3, 'volume')} size={54} />
      <EqSplit x={960} y={590} parts={[['\\dfrac13 \\cdot 3 \\cdot 6', wf(scene, 3, 'here')], ['= 6', wf(scene, 3, 'so six', 1)]]} />
    </>
  );
};

// ============================================================ sol1-floor
export const Floor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pp = { ...SP, cx: 400 };
  const ab = ease(f, wf(scene, 0, 'side'), 12);
  const fO = wf(scene, 2, 'foot f', 1);
  const G = m2(1560, 770, 100);
  const O: XY = G([0, 0]), A: XY = G([2, 0]), B: XY = G([0, 3]), F: XY = G([18 / 13, 12 / 13]);
  const t2 = wf(scene, 2, 'on the floor');
  const o3 = ease(f, fO, 10);
  return (
    <>
      <Svg>
        <Piece {...pp} fills={{ OAB: [ORANGE, 0.38], ABC: [PURPLE, 0.3 * ease(f, wf(scene, 0, 'slanted'), 14)] }} edge={{ AB: BOLD(ab) }}
          labels={[...letters(1), ...nums(f, [0, 0, 0], 56), { p: 'F', text: 'F', dx: 8, dy: 46, o: o3, size: 52, color: '#555' }]}
          segs={[{ a: 'O', b: 'F', color: BLUE, w: 9, p: ease(f, wf(scene, 2, 'draw'), 14) }]}
          rts={[{ at: 'O', a: 'A', b: 'B', o: 1, size: 0.3 }, { at: 'F', a: 'O', b: 'A', o: o3, size: 0.18, color: BLUE }]} />
        <g>
          <polygon points={[O, A, B].map((p) => p.join(',')).join(' ')} fill={ORANGE} fillOpacity={0.2} opacity={ease(f, t2, 12)} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <Rt p={O} u={[1, 0]} v={[0, -1]} size={26} start={t2 + 6} />
          <Seg a={O} b={F} color={BLUE} w={10} start={wf(scene, 2, 'draw')} />
          <Rt p={F} u={[O[0] - F[0], O[1] - F[1]]} v={[A[0] - F[0], A[1] - F[1]]} size={22} color={BLUE} start={wf(scene, 2, 'draw', 0, 14)} />
          <Tx p={O} dx={-44} dy={6} start={t2 + 4} size={52}>O</Tx>
          <Tx p={A} dx={40} dy={10} start={t2 + 4} size={52}>A</Tx>
          <Tx p={B} dx={-6} dy={-48} start={t2 + 4} size={52}>B</Tx>
          <Tx p={F} dx={44} dy={-6} start={fO} size={52}>F</Tx>
          <Tx p={[(O[0] + A[0]) / 2, O[1] + 46]} start={t2 + 8} size={52}>2</Tx>
          <Tx p={[O[0] - 40, (O[1] + B[1]) / 2]} start={t2 + 8} size={52}>3</Tx>
        </g>
      </Svg>
      <EqSplit x={860} y={110} parts={[['AB^2 = 2^2 + 3^2', wf(scene, 1, 'squared')], ['= 13', wf(scene, 1, 'nine', 0, 6)]]} />
      <Eq x={860} y={215} tex={'AB = \\sqrt{13}'} start={wf(scene, 1, 'root')} color={PURPLE} />
      <Eq x={860} y={340} tex={'2 \\cdot 3 = 2 \\times \\text{area}'} start={wf(scene, 3, 'two times three')} />
      <Eq x={860} y={445} tex={'AB \\cdot OF = 2 \\times \\text{area}'} start={wf(scene, 3, 'times o f')} />
      <Eq x={860} y={580} tex={'\\sqrt{13} \\cdot OF = 6'} start={wf(scene, 4, 'root thirteen')} />
      <Eq x={860} y={690} tex={'OF = \\dfrac{6}{\\sqrt{13}}'} start={wf(scene, 4, 'that makes')} color={BLUE} />
    </>
  );
};

// ============================================================ sol1-face
export const Face: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sl = ease(f, wf(scene, 0, 'slice'), 16);
  const lift = ease(f, wf(scene, 3, 'c f'), 18);
  const l5 = scene.lines[5].from;
  const gone = ease(f, l5, 10);
  const pp = { ...SP, cx: 380 };
  const cf = ease(f, wf(scene, 2, 'c f'), 14);
  const S = m2(1670, 740, 80);
  const O: XY = S([0, 0]), Fp: XY = S([6 / Math.sqrt(13), 0]), Cp: XY = S([0, 6]);
  const c5 = wf(scene, 5, 'cancels');
  return (
    <>
      <Svg>
        <Piece {...pp} o={1 - 0.55 * lift * (1 - gone)} fills={{ OAB: [ORANGE, 0.25], ABC: [PURPLE, 0.2] }} edge={{ AB: BOLD(ease(f, wf(scene, 1, 'a b'), 12)) }}
          labels={[...letters(1), ...nums(f, [0, 0, 0], 56), { p: 'F', text: 'F', dx: 8, dy: 46, size: 52, color: '#555' }]}
          polys={[{ pts: ['O', 'F', 'C'], c: BLUE, o: 0.35 * sl }]}
          segs={[{ a: 'O', b: 'F', color: BLUE, w: 8 }, { a: 'C', b: 'F', color: C.red, w: 11, p: cf }]}
          rts={[{ at: 'O', a: 'F', b: 'C', o: ease(f, wf(scene, 0, 'right angle'), 10), color: BLUE, size: 0.3 }, { at: 'F', a: 'C', b: 'B', o: ease(f, wf(scene, 2, 'c f', 0, 12), 10), color: C.red, size: 0.2 }]} />
        <g opacity={lift * (1 - gone)}>
          <polygon points={[O, Fp, Cp].map((p) => p.join(',')).join(' ')} fill={BLUE} fillOpacity={0.25} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <Rt p={O} u={[1, 0]} v={[0, -1]} size={26} start={0} />
          <Seg a={Cp} b={Fp} color={C.red} w={11} start={0} dur={1} />
          <Tx p={O} dx={-40} dy={10} start={0} size={52}>O</Tx>
          <Tx p={Fp} dx={40} dy={0} start={0} size={52}>F</Tx>
          <Tx p={Cp} dx={0} dy={-48} start={0} size={52}>C</Tx>
          <Tx p={[O[0] - 36, (O[1] + Cp[1]) / 2]} start={0} size={52}>6</Tx>
        </g>
      </Svg>
      <Card x={860} y={130} w={960} start={wf(scene, 0, 'right angle')} end={wf(scene, 1, 'edge')} size={48} color={BLUE}>OC stands straight up from the floor</Card>
      <Eq x={860} y={110} tex={'AB \\perp OF'} start={wf(scene, 1, 'o f')} end={wf(scene, 3, 'c f')} />
      <Eq x={860} y={210} tex={'AB \\perp OC'} start={wf(scene, 1, 'o c')} end={wf(scene, 3, 'c f')} />
      <Eq x={860} y={310} tex={'AB \\perp \\text{the slice}'} start={wf(scene, 1, 'whole slice')} end={wf(scene, 3, 'c f')} color={PURPLE} />
      <Card x={860} y={440} w={860} start={wf(scene, 2, 'height')} end={wf(scene, 3, 'c f')} size={48} color={C.red}>CF = height of the slanted face</Card>
      <div style={{ position: 'absolute', left: O[0] + 24, top: O[1] + 12, opacity: lift * (1 - gone) }}><Tex tex={'\\dfrac{6}{\\sqrt{13}}'} size={48} color={BLUE} /></div>
      <Eq x={860} y={85} tex={'CF^2 = \\left(\\dfrac{6}{\\sqrt{13}}\\right)^2 + 6^2'} start={wf(scene, 3, 'squared')} end={l5} />
      <EqSplit x={860} y={295} end={l5} parts={[['= \\dfrac{36}{13} + 36', wf(scene, 3, 'thirty')], ['= \\dfrac{36}{13} + \\dfrac{36 \\cdot 13}{13}', wf(scene, 3, "that's")]]} />
      <Eq x={860} y={460} tex={'= \\dfrac{36 \\cdot 14}{13}'} start={wf(scene, 3, 'fourteen')} end={l5} />
      <Eq x={860} y={630} tex={'CF = \\dfrac{6\\sqrt{14}}{\\sqrt{13}}'} start={wf(scene, 4, 'six root')} end={l5} color={C.red} />
      <Eq x={860} y={100} tex={'CF = \\dfrac{6\\sqrt{14}}{\\sqrt{13}}'} start={l5 + 4} color={C.red} />
      <Eq x={860} y={300} tex={'\\text{area} = \\dfrac12 \\cdot AB \\cdot CF'} start={wf(scene, 5, 'half')} />
      <Eq x={860} y={465} tex={'\\text{area} = \\dfrac12 \\cdot \\sqrt{13} \\cdot \\dfrac{6\\sqrt{14}}{\\sqrt{13}}'} start={wf(scene, 5, 'times')} end={c5} />
      <Eq x={860} y={465} tex={'\\text{area} = \\dfrac12 \\cdot \\cancel{\\sqrt{13}} \\cdot \\dfrac{6\\sqrt{14}}{\\cancel{\\sqrt{13}}}'} start={c5} />
      <Eq x={860} y={680} tex={'\\text{area} = 3\\sqrt{14}'} start={wf(scene, 5, 'three root fourteen')} color={PURPLE} />
    </>
  );
};

// ============================================================ sol1-solve
export const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, wf(scene, 0, 'rest'), 45);
  const pp = { ...SP, cx: 600, t };
  const O = piecePos(pp, 'O'), H = piecePos(pp, 'H');
  const done = wf(scene, 3, 'choice b', 1);
  return (
    <>
      <Svg>
        <Piece {...pp} fills={{ ABC: [PURPLE, 0.1 + 0.3 * t] }} labels={letters(1, t > 0.5)} />
        <Seg a={O} b={H} color={GREEN} w={11} start={0} dur={1} />
        <Dot p={H} color={GREEN} start={0} r={10} />
        <Tx p={O} dx={22} dy={72} anchor="start" color={GREEN} start={0} size={56}>h</Tx>
      </Svg>
      <Card x={60} y={130} start={wf(scene, 0, 'volume')} size={50} color={ORANGE}>volume = 6</Card>
      <Card x={60} y={250} start={0} size={50} color={PURPLE}><Tex tex={'\\text{area} = 3\\sqrt{14}'} size={52} /></Card>
      <Eq x={960} y={85} tex={'\\dfrac13 \\cdot 3\\sqrt{14} \\cdot h = 6'} start={wf(scene, 1, 'one third')} />
      <Eq x={960} y={290} tex={'\\sqrt{14} \\cdot h = 6'} start={wf(scene, 2, 'root fourteen')} />
      <Eq x={1400} y={250} tex={'h = \\dfrac{6}{\\sqrt{14}}'} start={wf(scene, 2, 'that makes')} color={GREEN} />
      <EqSplit x={960} y={450} color={GREEN} parts={[['\\dfrac{6}{\\sqrt{14}} \\cdot \\dfrac{\\sqrt{14}}{\\sqrt{14}}', wf(scene, 3, 'multiply')], ['= \\dfrac{6\\sqrt{14}}{14}', wf(scene, 3, 'six root fourteen over')], ['= \\dfrac{3\\sqrt{14}}{7}', wf(scene, 3, 'three root fourteen')]]} />
      <Choices x={900} y={670} size={50} gap={10} green={f >= done ? 1 : undefined} />
      <Reveal x={0} y={0} w={0} text="" start={1e9} chimeAt={lineEnd(scene, 3) - 12} />
    </>
  );
};
