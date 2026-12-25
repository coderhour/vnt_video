import { interpolate, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import {
  Arr, Card, CHIME, Choices, D, Disc, Dot, GLine, GraphAxes, GREY, gx, gy, Lbl, Lock, Mk, NEVER, ORANGE, Pair, Pill, QCard, Ring, ringPos, Svg, TexAt, TICK, two, zero, win,
} from './parts';

const L = at;
const FILL = [2, 0, 2, 0, 2, 0, 2, 0, 0];
const val = (v: number): D => (v === 2 ? two : zero);
const lab = (i: number, n = 9, name = 'a'): D => ({ k: 'lab', t: name, sub: String(i + 1) });
const clampI = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const pulse = f >= l1 ? 1 + 0.14 * Math.abs(Math.sin((f - l1) / 7)) * ease(f, l1, 6) : 1;
  const hot = ease(f, l1, 8);
  const discs: D[] = [...range(8).map((i) => val(i % 2 === 0 ? 2 : 0)), { k: 'q', t: '?', sc: pulse }];
  const arrows = range(9).map((i) => (i >= 7 && hot > 0 ? { i, col: C.red, w: 10 } : { i }));
  return (
    <>
      <Svg>
        <Ring discs={discs} arrows={arrows} />
      </Svg>
      <Lbl x={1380} y={200} w={700} align="center" size={300} weight={900} start={L(scene, 0, 0.35)} color={C.ink}>18</Lbl>
      <Lbl x={1380} y={560} w={800} align="center" size={52} color={C.muted} start={L(scene, 0, 0.5)}>the tempting answer</Lbl>
      <Mk x={1590} y={170} size={110} start={L(scene, 0, 0.8)} />
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const discs = range(9).map((i) => lab(i));
  const hi = (i: number, a: number, b: number) => ({ i, col: C.violet, w: 11, op: win(f, a, b) });
  const arrows = range(9).map((i) => ({ i }));
  return (
    <>
      <Svg>
        <Ring discs={discs} arrows={arrows} />
        {[hi(0, L(scene, 1, 0.1), L(scene, 1, 0.55)), hi(1, L(scene, 1, 0.55), L(scene, 2, 0)), hi(8, L(scene, 2, 0.35), L(scene, 3, 0))].map((a, k) => <Arr key={k} {...a} />)}
      </Svg>
      <QCard x={900} y={100} w={960} goalT={L(scene, 3, 0.1)} />
      <Pill x={900} y={600} color={C.violet} start={L(scene, 0, 0.5)} end={L(scene, 1, 0.1)}>0 ≤ each ≤ 2</Pill>
      <TexAt x={900} y={585} start={L(scene, 1, 0.1)} end={L(scene, 1, 0.55)} tex={'a_1(2-a_2)'} size={64} color={C.violet} />
      <TexAt x={900} y={585} start={L(scene, 1, 0.55)} end={L(scene, 2, 0)} tex={'a_2(2-a_3)'} size={64} color={C.violet} />
      <TexAt x={900} y={585} start={L(scene, 2, 0.35)} end={L(scene, 3, 0)} tex={'a_9(2-a_1)'} size={64} color={C.violet} />
      <Choices x={900} y={700} show={L(scene, 3, 0.5)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const discs = range(9).map((i) => ({ ...lab(i), op: 0.35 }));
  return (
    <>
      <Svg>
        <Ring discs={discs} arrows={range(9).map((i) => ({ i, op: 0.35 }))} />
        <Pair x={1050} y={340} a={{ k: 'oth', t: '1½', op: ease(f, L(scene, 0, 0.1), 10) }} b={{ k: 'oth', t: '1', op: ease(f, L(scene, 1, 0.1), 10) }} sp={260} r={60} col={C.violet} w={10} op={ease(f, L(scene, 0, 0.1), 10)} />
      </Svg>
      <Pill x={900} y={110} color={C.amber} start={0}>goal: largest total</Pill>
      <TexAt x={900} y={470} start={L(scene, 1, 0.35)} tex={'1\\tfrac12\\times(2-1)=1\\tfrac12\\times1=1\\tfrac12'} size={64} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={100} w={1250} size={42} />
    <Choices x={100} y={600} show={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-slide
const SX = 825;
export const sliderV = (f: number, l3: number) => interpolate(f, [l3 + 40, l3 + 60, l3 + 110], [1, 0, 2], clampI);
const Slider: React.FC<{ y: number; v: number; op: number }> = ({ y, v, op }) => (
  <g opacity={op}>
    <line x1={SX} y1={y} x2={SX + 60} y2={y} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
    <circle cx={SX + 30 * v} cy={y} r={14} fill={C.violet} />
    <text x={SX} y={y + 40} fontSize={40} fontWeight={800} fill={C.muted} textAnchor="middle">0</text>
    <text x={SX + 60} y={y + 40} fontSize={40} fontWeight={800} fill={C.muted} textAnchor="middle">2</text>
  </g>
);
export const SolSlide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lock = f >= L(scene, 0, 0.55);
  const l3 = L(scene, 3, 0);
  const v = sliderV(f, l3);
  const discs: D[] = range(9).map((i) => {
    if (i === 2) return { k: 'oth', t: 'x', sc: 1.1 };
    if (i === 1 && f >= L(scene, 2, 0.1)) return { k: 'oth', t: '1' };
    if (i === 3 && f >= L(scene, 2, 0.45)) return { k: 'oth', t: '½' };
    return lock ? { k: 'lock' } : lab(i);
  });
  const arrows = range(9).map((i) => ((i === 1 || i === 2) && f >= L(scene, 1, 0.05) ? { i, col: C.violet, w: 11 } : { i }));
  const lineOn = ease(f, l3 + 20, 24);
  const gv = f >= l3 + 40 ? v : 0;
  return (
    <>
      <Svg>
        <Ring discs={discs} arrows={arrows} />
        <Slider y={413} v={v} op={ease(f, L(scene, 0, 0.6), 10)} />
        <GraphAxes start={l3} yLabel="these two products" />
        <GLine y0={2} y1={3} col={C.violet} start={l3 + 20} />
        <Dot x={gx(gv)} y={gy(2 + gv / 2)} col={C.violet} r={20} op={lineOn > 0.9 ? 1 : 0} />
      </Svg>
      <Lbl x={900} y={125} size={40} color={C.violet} start={L(scene, 1, 0.3)} w={300}>one before it</Lbl>
      <Lbl x={900} y={220} size={40} color={C.violet} start={L(scene, 1, 0.5)} w={300}>its own</Lbl>
      <TexAt x={1230} y={105} start={L(scene, 1, 0.3)} end={L(scene, 2, 0.1)} tex={'\\text{before}\\times(2-x)'} size={52} />
      <TexAt x={1230} y={200} start={L(scene, 1, 0.5)} end={L(scene, 2, 0.1)} tex={'x\\times(2-\\text{next})'} size={52} />
      <TexAt x={1230} y={105} start={L(scene, 2, 0.1)} tex={'1\\cdot(2-x)'} size={56} />
      <TexAt x={1230} y={200} start={L(scene, 2, 0.45)} tex={'x\\cdot\\left(2-\\tfrac12\\right)=1\\tfrac12\\,x'} size={56} />
      <TexAt x={900} y={310} start={L(scene, 3, 0.1)} tex={'(2-x)+1\\tfrac12x=2+\\tfrac12x'} size={60} color={C.violet} />
    </>
  );
};

// ============================================================ sol1-ends
export const SolEnds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0);
  const l3 = L(scene, 3, 0);
  const slide = ease(f, L(scene, 2, 0.3), 30);
  const dv = 1 + slide; // 1 -> 2 on the first line
  const tagAt = (k: number) => L(scene, 3, 0.05 + 0.09 * k);
  const discs: D[] = range(9).map((i) => {
    if (f >= tagAt(i)) return { k: 'tag', sc: 1 + 0.15 * (1 - ease(f, tagAt(i), 10)) };
    if (i === 2) return { k: 'oth', t: 'x', sc: 1.1 };
    return { k: 'lock' };
  });
  const ends = ease(f, L(scene, 1, 0.3), 10);
  return (
    <>
      <Svg>
        <Ring discs={discs} />
        <GraphAxes start={0} yLabel="these two products" />
        <GLine y0={2} y1={3} col={C.violet} start={0} dur={1} />
        <GLine y0={4} y1={2} col={C.blue} start={L(scene, 0, 0.4)} />
        <GLine y0={2} y1={2} col={C.primary} start={L(scene, 0, 0.7)} />
        {[[0, 2], [2, 3], [0, 4], [2, 2], [0, 2], [2, 2]].map(([x, y], k) => <Dot key={k} x={gx(x)} y={gy(y)} col={k < 2 ? C.violet : k < 4 ? C.blue : C.primary} r={22} ring op={ends} />)}
        <Dot x={gx(dv)} y={gy(2 + dv / 2)} col={C.violet} r={20} op={ease(f, l2, 8) * (1 - ease(f, l3, 10))} />
      </Svg>
      <TexAt x={900} y={90} start={0} tex={'\\text{before }1,\\text{ after }\\tfrac12:\\ 2+\\tfrac12x'} size={50} color={C.violet} />
      <TexAt x={900} y={170} start={L(scene, 0, 0.25)} tex={'\\text{before }2,\\text{ after }1:\\ 4-x\\ \\text{(tilts down)}'} size={50} color={C.blue} />
      <TexAt x={900} y={250} start={L(scene, 0, 0.6)} tex={'\\text{before }1,\\text{ after }1:\\ 2\\ \\text{(flat)}'} size={50} color={C.primary} />
      <TexAt x={900} y={335} start={L(scene, 0, 0.85)} end={L(scene, 2, 0)} tex={'2\\cdot\\text{before}+(2-\\text{before}-\\text{after})\\,x'} size={48} color={C.muted} />
      <Lbl x={1500} y={420} size={44} color={C.primary} start={L(scene, 1, 0.5)} end={l2} w={400}>ends</Lbl>
      <Lbl x={1560} y={490} size={46} color={C.primary} start={L(scene, 2, 0.65)} end={l3} w={300}>x = 2</Lbl>
    </>
  );
};

// ============================================================ sol1-cases
const CASES: [number, number][] = [[2, 2], [2, 0], [0, 2], [0, 0]];
export const SolCases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const discs: D[] = range(9).map(() => ({ k: 'tag' }));
  const yy = (k: number) => 150 + k * 150;
  return (
    <>
      <Svg>
        <Ring discs={discs} />
        {CASES.map(([a, b], k) => (
          <Pair key={k} x={960} y={yy(k)} a={val(a)} b={val(b)} col={k === 1 && f >= L(scene, 1, 0.4) ? ORANGE : '#c3c8d4'} w={k === 1 && f >= L(scene, 1, 0.4) ? 12 : 7} op={ease(f, L(scene, 0, 0.1 + 0.2 * k), 10)} r={46} />
        ))}
      </Svg>
      {CASES.map(([a, b], k) => (
        <TexAt key={`e${k}`} x={1260} y={yy(k) - 38} start={L(scene, 0, 0.1 + 0.2 * k)} tex={`${a}(2-${b})`} size={60} />
      ))}
      {CASES.map(([a, b], k) => {
        const hot = k === 1;
        const t = hot ? L(scene, 1, 0.5) : L(scene, 2, 0.2 + 0.2 * (k > 1 ? k - 2 : 0));
        return <TexAt key={`r${k}`} x={1560} y={yy(k) - 38} start={t} tex={`=${a * (2 - b)}`} size={64} color={hot ? ORANGE : C.muted} />;
      })}
      <Pill x={1710} y={yy(1) - 30} color={ORANGE} size={36} start={L(scene, 3, 0.55)} solid>drop</Pill>
    </>
  );
};

// ============================================================ sol1-count
export const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = (k: number) => L(scene, 3, 0.04 + 0.12 * k);
  const filled = (i: number) => f >= l3(i);
  const tagD: D = { k: 'tag' };
  const discs: D[] = range(9).map((i) => (filled(i) ? val(FILL[i]) : i === 8 && f >= L(scene, 2, 0.5) && f < l3(0) ? { ...tagD, ring: C.red } : tagD));
  const drops = [0, 2, 4, 6];
  const dropT = (j: number) => L(scene, 3, 0.55 + 0.1 * j);
  const arrows = range(9).map((i) => {
    const j = drops.indexOf(i);
    return j >= 0 && f >= dropT(j) ? { i, col: ORANGE, w: 13 } : { i };
  });
  const chips = range(9).map((i) => {
    const j = drops.indexOf(i);
    const t = j >= 0 ? dropT(j) : L(scene, 3, 0.8 + 0.02 * i);
    return { i, t: j >= 0 ? '4' : '0', col: j >= 0 ? ORANGE : GREY, op: ease(f, t, 8) };
  });
  const brackets = [0, 2, 4, 6].map((i, j) => ({ i, op: ease(f, L(scene, 2, 0.2 + 0.1 * j), 10) * (1 - ease(f, L(scene, 3, 0), 10)) }));
  const box = (x: number, y: number, w: number, t: number) => (
    <rect x={x} y={y} width={w} height={116} rx={22} fill="none" stroke={ORANGE} strokeWidth={7} opacity={ease(f, t, 10)} />
  );
  const l1 = L(scene, 1, 0);
  return (
    <>
      <Svg>
        <Ring discs={discs} arrows={arrows} chips={chips} brackets={brackets} />
        {/* L0: one drop = a boxed pair */}
        <Pair x={1000} y={180} a={two} b={zero} col={ORANGE} w={11} op={ease(f, L(scene, 0, 0.1), 10)} r={46} />
        {box(940, 122, 290, L(scene, 0, 0.35))}
        {/* L1: two boxes sharing one disc */}
        <g opacity={ease(f, l1 + 6, 10)}>
          <Disc x={1000} y={400} d={two} r={46} />
          <Disc x={1180} y={400} d={{ k: 'tag', ring: C.red }} r={46} />
          <Disc x={1360} y={400} d={zero} r={46} />
          <rect x={940} y={342} width={310} height={116} rx={22} fill="none" stroke={ORANGE} strokeWidth={6} />
          <rect x={1118} y={336} width={310} height={128} rx={22} fill="none" stroke={C.violet} strokeWidth={6} strokeDasharray="14 9" />
        </g>
      </Svg>
      <Lbl x={1180} y={470} w={500} align="center" size={44} color={C.red} start={L(scene, 1, 0.5)}>2 and 0 at once?</Lbl>
      <Mk x={1230} y={340} size={60} start={L(scene, 1, 0.55)} />
      <Pill x={20} y={150} color={C.red} size={36} start={L(scene, 2, 0.5)} end={L(scene, 3, 0)}>left over</Pill>
      <Pill x={900} y={540} color={C.violet} start={L(scene, 2, 0.7)}>at most 4 drops</Pill>
      <TexAt x={900} y={610} start={L(scene, 4, 0.1)} tex={'4\\times4\\phantom{=16}'} size={84} />
      <TexAt x={900} y={610} start={L(scene, 4, 0.8)} tex={'4\\times4=16'} size={84} />
      <Choices x={900} y={760} size={48} show={0} markC={L(scene, 4, 0.8)} light={() => NEVER} />
      <Answer x={1680} y={625} value="16" start={L(scene, 4, 1)} chime={CHIME} />
    </>
  );
};
