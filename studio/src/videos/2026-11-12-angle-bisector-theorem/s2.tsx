import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AngMark, Dot2, EqTick, Glow, Under, apexOf, lerpP, mid, mixc, pul, type V } from './figs';
import { AMB, Chime, Chips, Eq, GRN, GREY, Lbl, SLT, Say, Seg, Tag, TokRow, VIO, a2, v1, view, type ChipState, type Tok } from './parts';
import { PX } from './s1';
import type { Pt } from '../../lib/grid';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const BASE = '#6b7385';
const poly = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');

/** Label centre on the side of pq away from `cen`, d px out. */
const outOf = (p: Pt, q: Pt, cen: Pt, d: number): Pt => {
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / l;
  let ny = (q[0] - p[0]) / l;
  if ((mx - cen[0]) * nx + (my - cen[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

// =====================================================================================
// Figure E1: B=(0,0), C=(8,0), A=(0,6), D=(3,0). Not stated: right angle, BC = 8.
export const E1M = view(190, 740, 80);
export type E1Props = {
  m?: typeof E1M;
  o?: number;
  bis?: number;
  arcs?: number;
  c?: { ab?: number; bd?: number; ac?: number; dc?: number };
  n3?: number;
  n5?: number;
  n6?: number;
  q?: number; // AC label opacity
  acText?: string;
  acCol?: string;
  qCol?: string;
  pulse?: { ab?: number; bd?: number; ac?: number; dc?: number };
};
export const E1Fig: React.FC<E1Props> = ({ m = E1M, o = 1, bis = 1, arcs = 1, c = {}, n3 = 0, n5 = 0, n6 = 0, q = 0, acText = '?', acCol = AMB, qCol, pulse = {} }) => {
  const A = m([0, 6]);
  const B = m([0, 0]);
  const Cc = m([8, 0]);
  const D = m([3, 0]);
  const cen: Pt = [(A[0] + B[0] + Cc[0]) / 3, (A[1] + B[1] + Cc[1]) / 3];
  const bcY = B[1];
  const k = m([1, 0])[0] - m([0, 0])[0];
  const pAC = outOf(A, Cc, cen, 56);
  const pBD = mid(B, D);
  const pDC = mid(D, Cc);
  return (
    <g opacity={o}>
      <polygon points={poly([A, B, Cc])} fill="none" stroke={BASE} strokeWidth={7} strokeLinejoin="round" />
      <Seg a={A} b={B} color={VIO} w={11} o={c.ab ?? 0} />
      <Seg a={B} b={D} color={VIO} w={11} o={c.bd ?? 0} />
      <Seg a={A} b={Cc} color={AMB} w={11} o={c.ac ?? 0} />
      <Seg a={D} b={Cc} color={AMB} w={11} o={c.dc ?? 0} />
      <Seg a={A} b={B} color={VIO} w={22} o={0.35 * (pulse.ab ?? 0)} />
      <Seg a={B} b={D} color={VIO} w={22} o={0.35 * (pulse.bd ?? 0)} />
      <Seg a={A} b={Cc} color={AMB} w={22} o={0.35 * (pulse.ac ?? 0)} />
      <Seg a={D} b={Cc} color={AMB} w={22} o={0.35 * (pulse.dc ?? 0)} />
      {bis > 0 && <Seg a={A} b={lerpP(A, D, bis)} color={GRN} w={6} />}
      <AngMark m={m} v={[0, 6]} p={[0, 0]} q={[3, 0]} r={0.95 * k} color={GRN} o={arcs} />
      <AngMark m={m} v={[0, 6]} p={[3, 0]} q={[8, 0]} r={0.95 * k} color={GRN} o={arcs} />
      <Lbl p={[A[0] - 6, A[1] - 52]} text="A" size={54} />
      <Lbl p={[B[0] - 48, B[1] + 34]} text="B" size={54} />
      <Lbl p={[Cc[0] + 46, Cc[1] + 34]} text="C" size={54} />
      <Lbl p={[D[0] + 38, D[1] - 40]} text="D" size={54} />
      <Under x0={B[0]} x1={D[0]} y={bcY + 32} color={VIO} o={n3} />
      <Under x0={D[0]} x1={Cc[0]} y={bcY + 32} color={AMB} o={n5} />
      <Glow p={[pBD[0], bcY + 74]} color={VIO} o={(pulse.bd ?? 0) * n3} />
      <Glow p={[pDC[0], bcY + 74]} color={AMB} o={(pulse.dc ?? 0) * n5} />
      <Lbl p={[pBD[0], bcY + 74]} text="3" color={VIO} size={56} o={n3} />
      <Lbl p={[pDC[0], bcY + 74]} text="5" color={AMB} size={56} o={n5} />
      <Glow p={[A[0] - 62, mid(A, B)[1]]} color={VIO} o={(pulse.ab ?? 0) * n6} />
      <Lbl p={[A[0] - 62, mid(A, B)[1]]} text="6" color={VIO} size={56} o={n6} />
      <Glow p={pAC} color={AMB} o={(pulse.ac ?? 0) * q} />
      <Lbl p={pAC} text={acText} color={qCol ?? acCol} size={acText === '?' ? 62 : 60} o={q} />
    </g>
  );
};

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bis = F(f, at(scene, 0, 0.22), 30);
  const g = (i: number, t: number) => F(f, at(scene, i, t), 8);
  return (
    <>
      <Stage>
        <E1Fig bis={bis} arcs={F(f, at(scene, 0, 0.42), 10)} c={{ ab: 0, bd: 0, ac: 0, dc: 0 }} n3={g(0, 0.7)} n5={g(0, 0.9)} n6={g(1, 0.5)} q={g(1, 0.8)} />
      </Stage>
      <Eq x={PX + 120} y={250} start={at(scene, 0, 0.7)} size={76} tex={`${v1('BD')} = ${v1('3')}`} />
      <Eq x={PX + 120} y={360} start={at(scene, 0, 0.9)} size={76} tex={`${a2('DC')} = ${a2('5')}`} />
      <Eq x={PX + 120} y={470} start={at(scene, 1, 0.5)} size={76} tex={`${v1('AB')} = ${v1('6')}`} />
      <Eq x={PX + 120} y={580} start={at(scene, 1, 0.8)} size={76} tex={`${a2('AC')} = \\;${a2('?')}`} />
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const pr = pul(f, at(scene, 1, 0.04), at(scene, 1, 0.5));
  const pr2 = pul(f, at(scene, 1, 0.3), at(scene, 1, 0.75));
  const hit = at(scene, 2, 0.93);
  const ten = F(f, hit, 6);
  const c = { ab: g(1, 0.04), bd: g(1, 0.04), ac: g(1, 0.3), dc: g(1, 0.3) };
  return (
    <>
      <Chime at={at(scene, 2, 0.97)} />
      <Stage>
        <E1Fig c={c} n3={1} n5={1} n6={1} q={1} acText={ten > 0.5 ? '10' : '?'} acCol={ten > 0.5 ? C.green : AMB} pulse={{ ab: pr, bd: pr, ac: pr2, dc: pr2 }} />
      </Stage>
      <Tag x={PX} y={170} start={at(scene, 0, 0.5)} color={GRN} size={46}>bisector → theorem</Tag>
      <TokRow
        x={PX}
        y={280}
        size={72}
        toks={[
          { tex: `\\dfrac{${v1('3')}}{${a2('5')}}`, show: g(1, 0.35) },
          { tex: '=', show: g(1, 0.5) },
          { tex: `\\dfrac{${v1('6')}}{${a2('AC')}}`, show: g(1, 0.6) },
        ]}
      />
      <Eq x={PX} y={470} start={at(scene, 2, 0.1)} size={72} tex={`${v1('6')} = 2 \\times ${v1('3')}`} />
      <Eq x={PX + 400} y={478} start={at(scene, 2, 0.14)} size={60} tex={`${v1('3')} \\xrightarrow{\\;\\times 2\\;} ${v1('6')}`} />
      <TokRow
        x={PX}
        y={600}
        size={72}
        toks={[
          { tex: `${a2('AC')} = 2 \\times ${a2('5')} =`, show: g(2, 0.55) },
          { tex: `{\\color{#21c45d}10}`, show: ten },
        ]}
      />
      <Confetti x={PX + 500} y={640} start={hit + 4} seed={11} />
    </>
  );
};

// =====================================================================================
// Figure E2: B=(0,0), C=(4.8,0), A=(2.4,7.632), E=(3.9,2.862) on AC (AE = 5, EC = 3). AB = AC.
export const E2M = view(190, 735, 70);
const E2A: V = [2.4, 7.632];
const E2B: V = [0, 0];
const E2C: V = [4.8, 0];
const E2E: V = [3.9, 2.862];

type E2Props = {
  o?: number;
  bis?: number;
  arcs?: number;
  tick?: number;
  n5?: number;
  n3?: number;
  nq?: number; // BC "?" / value opacity
  bcText?: string;
  bcCol?: string;
  n8?: number;
  c?: { ba?: number; ae?: number; bc?: number; ec?: number };
  ring?: number;
  pulseBase?: number;
  numCol?: boolean; // pair-coloured 5 and 3
};
const E2Fig: React.FC<E2Props> = ({ o = 1, bis = 1, arcs = 1, tick = 1, n5 = 0, n3 = 0, nq = 0, bcText = '?', bcCol = AMB, n8 = 0, c = {}, ring = 0, pulseBase = 0, numCol = false }) => {
  const m = E2M;
  const A = m(E2A);
  const B = m(E2B);
  const Cc = m(E2C);
  const E = m(E2E);
  const cen: Pt = [(A[0] + B[0] + Cc[0]) / 3, (A[1] + B[1] + Cc[1]) / 3];
  const k = 70;
  const AE = mid(A, E);
  const EC = mid(E, Cc);
  return (
    <g opacity={o}>
      <polygon points={poly([A, B, Cc])} fill="none" stroke={BASE} strokeWidth={7} strokeLinejoin="round" />
      <Seg a={A} b={B} color={VIO} w={11} o={c.ba ?? 0} />
      <Seg a={A} b={E} color={VIO} w={11} o={c.ae ?? 0} />
      <Seg a={B} b={Cc} color={AMB} w={11} o={c.bc ?? 0} />
      <Seg a={E} b={Cc} color={AMB} w={11} o={c.ec ?? 0} />
      <Seg a={A} b={B} color={VIO} w={22} o={0.3 * pulseBase} />
      <Seg a={B} b={Cc} color={AMB} w={22} o={0.3 * pulseBase} />
      <EqTick p={A} q={lerpP(A, B, 0.6)} n={1} o={tick} />
      <EqTick p={A} q={lerpP(A, Cc, 0.3)} n={1} o={tick} />
      {bis > 0 && <Seg a={B} b={lerpP(B, E, bis)} color={GRN} w={6} />}
      <AngMark m={m} v={E2B} p={E2A} q={E2E} r={1.0 * k} color={GRN} o={arcs} />
      <AngMark m={m} v={E2B} p={E2E} q={E2C} r={1.0 * k} color={GRN} o={arcs} />
      {ring > 0 && <circle cx={B[0]} cy={B[1]} r={1.5 * k} fill="none" stroke={GRN} strokeWidth={7} opacity={ring} />}
      <Lbl p={[A[0], A[1] - 50]} text="A" size={54} />
      <Lbl p={[B[0] - 48, B[1] + 34]} text="B" size={54} />
      <Lbl p={[Cc[0] + 46, Cc[1] + 34]} text="C" size={54} />
      <Lbl p={[E[0] + 44, E[1] + 8]} text="E" size={54} />
      <Lbl p={outOf(A, E, cen, 52)} text="5" color={numCol ? VIO : C.ink} size={56} o={n5} />
      <Lbl p={outOf(E, Cc, cen, 52)} text="3" color={numCol ? AMB : C.ink} size={56} o={n3} />
      <Lbl p={outOf(A, B, cen, 52)} text="8" color={VIO} size={56} o={n8} />
      <Lbl p={[mid(B, Cc)[0], B[1] + 60]} text={bcText} color={bcCol} size={bcText === '?' ? 62 : 56} o={nq} />
    </g>
  );
};

const CH2 = ['3', '\\dfrac{24}{5}', '5', '8', '\\dfrac{40}{3}'];
const mkChips = (labels: string[], start: (i: number) => number, st: Partial<ChipState>[] = []): ChipState[] =>
  labels.map((l, i) => ({ label: <Tex tex={l} size={50} />, start: start(i), ...(st[i] ?? {}) }));

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 8);
  return (
    <>
      <Stage>
        <E2Fig bis={F(f, at(scene, 1, 0.12), 24)} arcs={F(f, at(scene, 1, 0.3), 10)} tick={g(0, 0.6)} n5={g(1, 0.5)} n3={g(1, 0.72)} nq={g(1, 0.9)} />
      </Stage>
      <Tag x={760} y={330} start={at(scene, 0, 0.55)} color={C.violet} size={54}>AB = AC</Tag>
      <Eq x={760} y={460} start={at(scene, 1, 0.9)} size={88} tex={`${a2('BC')} = \\;${a2('?')}`} />
      <Chips x={760} y={140} items={mkChips(CH2, (i) => at(scene, 2, 0.45 + i * 0.1))} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <E2Fig n5={1} n3={1} nq={1} />
    </Stage>
    <Tag x={760} y={330} start={0} color={C.violet} size={54}>AB = AC</Tag>
    <Eq x={760} y={460} start={0} size={88} tex={`${a2('BC')} = \\;${a2('?')}`} />
    <Chips x={760} y={140} items={mkChips(CH2, () => 0)} />
    <Countdown scene={scene} seconds={5} x={1500} y={640} />
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const ring = pul(f, at(scene, 1, 0.3), at(scene, 1, 0.85));
  const pb = pul(f, at(scene, 1, 0.45), at(scene, 1, 0.95));
  const pairs = g(2, 0.0);
  const hit = at(scene, 4, 0.75);
  const val = F(f, hit, 6);
  const dimOld = 1 - 0.65 * g(6, 0.0);
  const chips: Partial<ChipState>[] = [
    { dim: at(scene, 5, 0.1) },
    { right: hit },
    { dim: at(scene, 5, 0.1) },
    { dim: at(scene, 6, 0.55) },
    { dim: at(scene, 5, 0.55) },
  ];
  const ghost = g(6, 0.5);
  const gs = 120;
  const gx = 1640;
  const gy = 700;
  const tri: Pt[] = [
    [gx - gs, gy],
    [gx + gs, gy],
    [gx, gy - gs * 1.732],
  ];
  return (
    <>
      <Chime at={at(scene, 4, 0.97)} />
      <Stage>
        <E2Fig
          c={{ ba: pairs, ae: pairs, bc: pairs, ec: pairs }}
          numCol={pairs > 0.5}
          n5={1}
          n3={1}
          n8={g(0, 0.85)}
          nq={1}
          bcText={val > 0.5 ? '24/5' : '?'}
          bcCol={val > 0.5 ? C.green : AMB}
          ring={ring}
          pulseBase={pb}
        />
        {ghost > 0 && (
          <g opacity={ghost}>
            <polygon points={poly(tri)} fill="none" stroke={GREY} strokeWidth={7} strokeDasharray="14 10" strokeLinejoin="round" />
            <line x1={gx} y1={gy - gs * 1.732} x2={gx} y2={gy} stroke={GREY} strokeWidth={5} strokeDasharray="10 8" />
            <EqTick p={[gx, gy - gs * 1.732]} q={[gx + gs / 2, gy - gs * 0.866]} n={1} color={GREY} />
            <EqTick p={[gx + gs / 2, gy - gs * 0.866]} q={[gx + gs, gy]} n={1} color={GREY} />
            <Dot2 p={[gx + gs / 2, gy - gs * 0.866]} color={GREY} r={10} />
            <Lbl p={[gx + gs / 2 + 44, gy - gs * 0.866 - 10]} text="E" color={GREY} size={48} />
          </g>
        )}
      </Stage>
      <div style={{ opacity: dimOld }}>
        <Eq x={760} y={335} start={at(scene, 0, 0.15)} size={56} tex={`AC = 5 + 3 = 8`} />
        <Eq x={760} y={400} start={at(scene, 0, 0.6)} size={56} tex={`AB = AC = ${v1('8')}`} />
        <TokRow
          x={760}
          y={465}
          size={58}
          toks={[
            { tex: `\\dfrac{${v1('5')}}{${a2('3')}}`, show: g(2, 0.55) },
            { tex: '=', show: g(2, 0.68) },
            { tex: `\\dfrac{${v1('8')}}{${a2('BC')}}`, show: g(2, 0.75) },
          ]}
        />
        <Eq x={760} y={605} start={at(scene, 3, 0.15)} size={54} tex={`5 \\cdot ${a2('BC')} = 3 \\cdot 8 = 24`} />
      </div>
      <TokRow
        x={760}
        y={675}
        size={58}
        toks={[
          { tex: `${a2('BC')} =`, show: g(4, 0.3) },
          { tex: `\\dfrac{24}{5}`, show: val },
        ]}
      />
      <Chips
        x={760}
        y={140}
        items={mkChips(CH2, () => 0, chips)}
        tags={{
          0: { text: 'piece', start: at(scene, 5, 0.1), dy: 52 },
          2: { text: 'piece', start: at(scene, 5, 0.3), dy: 52 },
          4: { text: 'flipped', start: at(scene, 5, 0.6), dy: 52 },
        }}
      />
      <Say x={gx - 220} y={gy + 28} w={440} size={46} color={C.red} weight={900} align="center" start={at(scene, 6, 0.75)}>
        <Tex tex="5 \ne 3" size={64} color={C.red} />
      </Say>
    </>
  );
};

// =====================================================================================
// Figure E3: B=(0,0), C=(5,0), A=(-1.5,8.874) (angle B obtuse), I=(1.5,1.775), D=(2.25,0).
export const E3M = view(300, 655, 56);
const E3A: V = [-1.5, 8.874];
const E3B: V = [0, 0];
const E3C: V = [5, 0];
const E3I: V = [1.5, 1.775];
const E3D: V = [2.25, 0];

type E3Props = {
  m?: typeof E3M;
  o?: number;
  bisA?: number;
  bisBC?: number;
  arcs?: number;
  il?: number;
  n9?: number;
  n11?: number;
  n5?: number;
  tint?: [number, number];
  dim?: number;
  c?: { ab?: number; bd?: number; ac?: number; dc?: number };
  grey?: number;
  c2?: { ba?: number; ai?: number; bd?: number; id?: number };
  dl?: number;
  bdTxt?: number;
  dcTxt?: number;
  glow?: { a?: number; b?: number };
  arcB?: number;
};
const E3Fig: React.FC<E3Props> = ({ m = E3M, o = 1, bisA = 1, bisBC = 1, arcs = 1, il = 1, n9 = 1, n11 = 1, n5 = 1, tint = [0, 0], dim = 0, c = {}, c2 = {}, grey = 0, dl = 1, bdTxt = 0, dcTxt = 0, glow = {}, arcB = 0 }) => {
  const A = m(E3A);
  const B = m(E3B);
  const Cc = m(E3C);
  const I = m(E3I);
  const D = m(E3D);
  const cen: Pt = [(A[0] + B[0] + Cc[0]) / 3, (A[1] + B[1] + Cc[1]) / 3];
  const bcY = B[1];
  const oldA = (v: number | undefined) => (v ?? 0) * (1 - grey);
  return (
    <g opacity={o}>
      {tint[0] > 0 && <polygon points={poly([A, B, D])} fill={VIO} fillOpacity={0.2 * tint[0]} />}
      {tint[1] > 0 && <polygon points={poly([A, D, Cc])} fill={AMB} fillOpacity={0.22 * tint[1]} />}
      <g opacity={1 - 0.6 * dim}>
        <polygon points={poly([A, B, Cc])} fill="none" stroke={BASE} strokeWidth={7} strokeLinejoin="round" />
        <Seg a={A} b={B} color={VIO} w={11} o={oldA(c.ab)} />
        <Seg a={B} b={D} color={VIO} w={11} o={oldA(c.bd)} />
        <Seg a={A} b={Cc} color={AMB} w={11} o={oldA(c.ac)} />
        <Seg a={D} b={Cc} color={AMB} w={11} o={oldA(c.dc)} />
        <Seg a={A} b={B} color={VIO} w={11} o={c2.ba ?? 0} />
        <Seg a={A} b={I} color={VIO} w={11} o={c2.ai ?? 0} />
        <Seg a={B} b={D} color={AMB} w={11} o={c2.bd ?? 0} />
        <Seg a={I} b={D} color={AMB} w={11} o={c2.id ?? 0} />
        {bisA > 0 && <Seg a={A} b={lerpP(A, D, bisA)} color={GRN} w={6} />}
        {bisBC > 0 && <Seg a={B} b={lerpP(B, I, bisBC)} color={GRN} w={4} />}
        {bisBC > 0 && <Seg a={Cc} b={lerpP(Cc, I, bisBC)} color={GRN} w={4} />}
        <AngMark m={m} v={E3A} p={E3B} q={E3D} r={64} color={GRN} o={arcs * 0.9} w={5} tick={false} />
        <AngMark m={m} v={E3A} p={E3D} q={E3C} r={64} color={GRN} o={arcs * 0.9} w={5} tick={false} />
        <AngMark m={m} v={E3B} p={E3A} q={E3I} r={40} color={GRN} o={arcs * 0.9 + arcB} w={5 + 6 * arcB} tick={false} />
        <AngMark m={m} v={E3B} p={E3I} q={E3C} r={40} color={GRN} o={arcs * 0.9 + arcB} w={5 + 6 * arcB} tick={false} />
        <AngMark m={m} v={E3C} p={E3B} q={E3I} r={54} color={GRN} o={arcs * 0.9} w={5} tick={false} />
        <AngMark m={m} v={E3C} p={E3I} q={E3A} r={54} color={GRN} o={arcs * 0.9} w={5} tick={false} />
        <Dot2 p={I} color={GRN} r={10} o={il} />
        <Lbl p={[I[0] + 34, I[1] - 30]} text="I" size={50} o={il} />
        <Lbl p={[A[0] - 48, A[1] - 6]} text="A" size={54} />
        <Lbl p={[B[0] - 44, B[1] + 34]} text="B" size={54} />
        <Lbl p={[Cc[0] + 46, Cc[1] + 34]} text="C" size={54} />
        <Lbl p={[D[0] - 40, D[1] - 28]} text="D" size={46} o={dl} />
        <Glow p={outOf(A, B, cen, 54)} color={VIO} o={glow.a ?? 0} />
        <Lbl p={outOf(A, B, cen, 54)} text="9" color={(c2.ba ?? 0) > 0.5 ? VIO : mixc(VIO, '#9aa3b2', grey)} size={56} o={n9} />
        <Lbl p={outOf(A, Cc, cen, 54)} text="11" color={mixc(AMB, '#9aa3b2', grey)} size={56} o={n11 * (1 - 0.6 * grey)} />
        <Lbl p={[mid(B, Cc)[0], bcY + 66]} text="5" color={C.ink} size={56} o={n5} />
      </g>
      {bdTxt > 0 && <Under x0={B[0]} x1={D[0]} y={bcY + 36} color={VIO} o={bdTxt} />}
      {dcTxt > 0 && <Under x0={D[0]} x1={Cc[0]} y={bcY + 36} color={AMB} o={dcTxt} />}
    </g>
  );
};

/** Fraction label under BD / DC (HTML over the stage). */
const FracUnder: React.FC<{ which: 'bd' | 'dc'; tex: string; color: string; o?: number; glow?: boolean; m?: typeof E3M }> = ({ which, tex, color, o = 1, glow, m = E3M }) => {
  const B = m(E3B);
  const D = m(E3D);
  const Cc = m(E3C);
  const cx = which === 'bd' ? (B[0] + D[0]) / 2 : (D[0] + Cc[0]) / 2;
  return (
    <div style={{ position: 'absolute', left: cx - 70, width: 140, top: B[1] + 46, display: 'flex', justifyContent: 'center', color, opacity: o, filter: glow ? 'drop-shadow(0 0 10px rgba(123,97,255,0.85))' : undefined }}>
      <Tex tex={tex} size={48} />
    </div>
  );
};

const CH3 = ['\\dfrac{9}{11}', '\\dfrac{9}{5}', '\\dfrac{11}{5}', '\\dfrac{9}{4}', '4'];
const AIID = `\\dfrac{AI}{ID}`;

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 8);
  return (
    <>
      <Stage>
        <E3Fig bisA={F(f, at(scene, 1, 0.1), 26)} bisBC={F(f, at(scene, 1, 0.05), 26)} arcs={0} il={g(1, 0.3)} n9={g(0, 0.4)} n11={g(0, 0.62)} n5={g(0, 0.85)} dl={g(1, 0.5)} />
      </Stage>
      <Chips x={700} y={140} items={mkChips(CH3, (i) => at(scene, 2, 0.4 + i * 0.1))} />
      <Tag x={700} y={330} start={at(scene, 1, 0.2)} color={GRN} size={50}>I = where all 3 bisectors meet</Tag>
      <Eq x={700} y={450} start={at(scene, 1, 0.9)} size={88} tex={`${AIID} = \\;?`} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <E3Fig arcs={0} />
    </Stage>
    <Chips x={700} y={140} items={mkChips(CH3, () => 0)} />
    <Tag x={700} y={330} start={0} color={GRN} size={50}>I = where all 3 bisectors meet</Tag>
    <Eq x={700} y={450} start={0} size={88} tex={`${AIID} = \\;?`} />
    <Countdown scene={scene} seconds={5} x={1560} y={690} />
  </>
);

export const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const cl = g(0, 0.05);
  const bp = F(f, at(scene, 1, 0.1), 20);
  const cells = F(f, at(scene, 1, 0.4), 14);
  const bdO = g(2, 0.4);
  const dcO = g(2, 0.7);
  const bx0 = 1000;
  const bw = 640 * bp;
  const cell = 640 / 20;
  const by = 225;
  return (
    <>
      <Stage>
        <E3Fig c={{ ab: cl, bd: cl, ac: cl, dc: cl }} arcs={0} n5={1 - g(2, 0.3)} bdTxt={bdO} dcTxt={dcO} />
        {bp > 0.02 && (
          <g>
            <rect x={bx0} y={by} width={bw} height={64} rx={12} fill="#fff" stroke={BASE} strokeWidth={4} />
            {Array.from({ length: 20 }, (_, i) => (
              <rect key={i} x={bx0 + i * cell + 2} y={by + 2} width={Math.max(0, Math.min(cell - 4, bw - i * cell - 2))} height={60} rx={5} fill={i < 9 ? VIO : AMB} opacity={cells * 0.9} />
            ))}
            <Under x0={bx0} x1={bx0 + 9 * cell} y={by + 96} color={VIO} o={cells} />
            <Under x0={bx0 + 9 * cell} x1={bx0 + 640} y={by + 96} color={AMB} o={cells} />
            <Lbl p={[bx0 + 4.5 * cell, by + 135]} text="9 parts" color={VIO} size={42} o={cells} />
            <Lbl p={[bx0 + 14.5 * cell, by + 135]} text="11 parts" color={AMB} size={42} o={cells} />
            <Lbl p={[bx0 + 640 + 20, by + 33]} text="BC = 5" color={C.ink} size={52} anchor="start" o={bp} />
          </g>
        )}
      </Stage>
      <FracUnder which="bd" tex="\dfrac{9}{4}" color={VIO} o={bdO} />
      <FracUnder which="dc" tex="\dfrac{11}{4}" color={AMB} o={dcO} />
      <TokRow x={1000} y={140} size={58} toks={[{ tex: `${v1('BD')} : ${a2('DC')} = ${v1('9')} : ${a2('11')}`, show: g(0, 0.4) }]} />
      <Eq x={1000} y={405} start={at(scene, 1, 0.45)} size={52} tex={`${v1('9')} + ${a2('11')} = 20 \\text{ parts}`} />
      <Eq x={1000} y={470} start={at(scene, 2, 0.1)} size={44} tex={`\\text{1 part} = \\dfrac{5}{20} = \\dfrac14`} />
      <Eq x={1000} y={595} start={at(scene, 2, 0.4)} size={44} tex={`BD = ${v1('9')} \\times \\dfrac14 = \\dfrac94`} />
      <Eq x={1000} y={720} start={at(scene, 2, 0.72)} size={44} tex={`DC = ${a2('11')} \\times \\dfrac14 = \\dfrac{11}{4}`} />
    </>
  );
};

const E3M2 = view(300, 668, 58);

export const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const m = E3M2;
  const B = m(E3B);
  const D = m(E3D);
  const Cc = m(E3C);
  const t1 = g(0, 0.2) * (1 - g(5, 0.0));
  const t2 = g(5, 0.1);
  const grey = g(1, 0.0);
  const arcB = pul(f, at(scene, 1, 0.4), at(scene, 1, 0.75));
  const glow = pul(f, at(scene, 2, 0.45), at(scene, 2, 0.95));
  const nv = g(3, 0.15); // BA + AI violet
  const na = g(3, 0.58); // BD + ID + 9/4 amber
  const flashV = pul(f, at(scene, 3, 0.15), at(scene, 3, 0.4));
  const flashA = pul(f, at(scene, 3, 0.58), at(scene, 3, 0.85));
  const ans = F(f, at(scene, 4, 0.5), 6);
  const hit = at(scene, 4, 0.88);
  const chips: Partial<ChipState>[] = [
    { dim: at(scene, 6, 0.05) },
    { dim: at(scene, 6, 0.4) },
    { dim: at(scene, 6, 0.55) },
    { dim: at(scene, 7, 0.3) },
    { right: hit },
  ];
  const bdCol = mixc(mixc(VIO, '#9aa3b2', grey), AMB, na);
  const braceO = 1;
  return (
    <>
      <Chime at={at(scene, 4, 0.97)} />
      <Stage>
        <E3Fig m={m} arcs={0.9} arcB={arcB} il={1} c={{ ab: 1, bd: 1, ac: 1, dc: 1 }} grey={grey} c2={{ ba: nv, ai: nv, bd: na, id: na }} tint={[t1, t2]} dim={0.55 * t1} n5={0} n9={1} n11={1} glow={{ a: glow }} />
        <Seg a={m(E3A)} b={m(E3B)} color={VIO} w={22} o={0.35 * flashV} />
        <Seg a={m(E3A)} b={m(E3I)} color={VIO} w={22} o={0.35 * flashV} />
        <Seg a={m(E3B)} b={m(E3D)} color={AMB} w={22} o={0.35 * flashA} />
        <Seg a={m(E3I)} b={m(E3D)} color={AMB} w={22} o={0.35 * flashA} />
        <Under x0={B[0]} x1={D[0]} y={B[1] + 36} color={bdCol} o={braceO} />
        <Under x0={D[0]} x1={Cc[0]} y={B[1] + 36} color={mixc(AMB, '#9aa3b2', grey)} o={braceO * (1 - 0.6 * grey)} />
      </Stage>
      <FracUnder m={m} which="bd" tex="\dfrac{9}{4}" color={bdCol} glow={glow > 0.2 || flashA > 0.3} />
      <FracUnder m={m} which="dc" tex="\dfrac{11}{4}" color={mixc(AMB, '#9aa3b2', grey)} o={1 - 0.6 * grey} />
      <Chips
        x={700}
        y={140}
        items={mkChips(CH3, () => 0, chips)}
        tags={{ 0: { text: 'BD:DC', start: at(scene, 6, 0.05), dy: 52 }, 1: { text: 'all BC', start: at(scene, 6, 0.4), dy: 52 }, 2: { text: 'all BC', start: at(scene, 6, 0.55), dy: 52 }, 3: { text: "it's BD", start: at(scene, 7, 0.3), dy: 52 } }}
      />
      <div style={{ opacity: 1 - 0.6 * g(5, 0.0) }}>
        <Tag x={700} y={345} start={at(scene, 1, 0.3)} color={GRN} size={42}>BI cuts angle B in half</Tag>
        <Tag x={1290} y={345} start={at(scene, 1, 0.55)} color={VIO} size={42}>new triangle, new pairs</Tag>
      </div>
      <Eq x={700} y={470} start={at(scene, 3, 0.7)} size={56} tex={`${AIID} = \\dfrac{${v1('9')}}{\\,${a2('9/4')}\\,}`} />
      <TokRow x={700} y={625} size={56} toks={[{ tex: `9 \\div \\tfrac94 = 9 \\times \\tfrac49 =`, show: g(4, 0.25) }, { tex: `{\\color{#21c45d}4}`, show: ans }]} />
      <Eq x={700} y={740} start={at(scene, 5, 0.1)} size={56} tex={`11 \\div \\tfrac{11}{4} = 4`} />
      <div style={{ position: 'absolute', left: 700 + 470, top: 748, opacity: g(5, 0.65) }}>
        <svg width={56} height={56} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={C.green} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <Confetti x={1400} y={650} start={hit + 4} seed={5} />
    </>
  );
};
