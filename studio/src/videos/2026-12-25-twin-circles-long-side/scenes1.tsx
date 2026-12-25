import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Confetti } from '../../lib/ui';
import { type SceneComponent, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { A, AMB, B, Chime, Circ, ChoiceRow, Dot, Eq, FPill, GREEN, GREY, Lbl, M, O, off, onAB, P, PA, PURP, QB, QCard, R, RA, S, Seg, Stage, T1, T2, TB, TICK, Ticks, Tri, Twins, U, Wedge, lerp, mid, pulse, win, Poly, Z, C } from './parts';

export const useT = (scene: Parameters<SceneComponent>[0]['scene']) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  return { f, a, e: (i: number, dur = 14, t = 0) => ease(f, a(i, t), dur) };
};

const BIG = S(O);
const BR = 2 * U;
const AP = S(A);
const BP = S(B);
const TAC_A: P = [PA[0], 0];
const TBC_B: P = [0, QB[1]];
const DIR_AB: P = [-0.8, -0.6]; // A -> B in pixels
const IN_AB: P = [-0.6, 0.8]; // inward normal of AB in pixels

export const Intro: SceneComponent = ({ scene }) => {
  const { f, a } = useT(scene);
  const sw = ease(f, a(1, 0), 14);
  return (
    <AbsoluteFill>
      <Stage>
        <Tri />
        <Circ c={BIG} r={BR} color={GREY} fill={0.22 * (1 - sw)} op={1 - sw * 0.5} dash={sw > 0.5} />
        <Twins op={sw} />
      </Stage>
      <FPill x={980} y={400} start={a(1, 0.2)} color={C.violet} size={56}>2 twins: more area!</FPill>
    </AbsoluteFill>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const { f, a } = useT(scene);
  const gl = (i: number, s: number, e: number) => win(f, a(i, s), a(i, e));
  const p2 = pulse(f, a(2, 0.05), 24);
  const pm = pulse(f, a(2, 0.55), 24);
  const g3 = [gl(3, 0.05, 0.3), gl(3, 0.35, 0.6), gl(3, 0.65, 0.95)];
  const ab = [S(A), S(B)];
  const vo = ease(f, a(1, 0), 12);
  return (
    <AbsoluteFill>
      <Stage>
        <Tri verts={vo} op8={vo} op6={vo} op10={vo} raC={ease(f, a(1, 0.6), 10)} />
        <Twins w={7 + 7 * p2} />
        <Dot p={S(M)} color={C.red} r={10 + 12 * pm} op={Math.min(1, pm * 3)} />
        <Seg a={ab[0]} b={ab[1]} color={AMB} w={16} op={g3[0] * 0.8} />
        <Dot p={S(T1)} color={GREEN} op={g3[0]} />
        <Dot p={S(T2)} color={PURP} op={g3[0]} />
        <Seg a={S(Z)} b={S(A)} color={AMB} w={16} op={g3[1] * 0.8} />
        <Dot p={S(TAC_A)} color={GREEN} op={g3[1]} />
        <Seg a={S(Z)} b={S(B)} color={AMB} w={16} op={g3[2] * 0.8} />
        <Dot p={S(TBC_B)} color={PURP} op={g3[2]} />
        <Seg a={S(PA)} b={S(TAC_A)} color={C.red} w={6} dash op={ease(f, a(4, 0.1), 10)} />
        <Lbl p={[S(PA)[0] + 40, S(PA)[1] + 50]} t="?" color={C.red} size={64} op={ease(f, a(4, 0.1), 10)} />
      </Stage>
      <QCard x={960} y={120} start={0} emph={f >= a(4, 0)} />
      <ChoiceRow x={960} y={620} start={a(4, 0.3)} />
    </AbsoluteFill>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const { f, a, e } = useT(scene);
  const ra = ease(f, a(1, 0.15), 12);
  return (
    <AbsoluteFill>
      <Stage>
        <Tri verts={1} raC={1} />
        <Twins />
        <Wedge v={AP} d1={[-1, 0]} d2={DIR_AB} color={GREEN} sweep={1} op={e(0, 12, 0.1)} />
        <Wedge v={BP} d1={[0, 1]} d2={[0.8, 0.6]} color={PURP} sweep={0} op={e(0, 12, 0.5)} />
        <Seg a={S(PA)} b={S(TAC_A)} color={GREEN} w={7} op={ra} />
        <Seg a={S(QB)} b={S(TBC_B)} color={PURP} w={7} op={ra} />
        <Lbl p={[S(PA)[0] + 30, S(PA)[1] + 50]} t="r" color={GREEN} op={ra} />
        <Lbl p={[S(QB)[0] - 34, S(QB)[1] - 40]} t="r" color={PURP} op={ra} />
      </Stage>
      <FPill x={1060} y={380} start={a(1, 0.5)} color={C.violet} size={64}>r = ?</FPill>
    </AbsoluteFill>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Stage>
      <Tri verts={1} raC={1} />
      <Twins />
      <Seg a={S(PA)} b={S(TAC_A)} color={C.red} w={6} dash />
      <Lbl p={[S(PA)[0] + 40, S(PA)[1] + 50]} t="?" color={C.red} size={64} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1420} y={350} tick={TICK} />
    <QCard x={960} y={598} w={900} size={32} short />
    <ChoiceRow x={960} y={738} start={0} size={36} />
  </AbsoluteFill>
);

export const SolBig: SceneComponent = ({ scene }) => {
  const { f, a, e } = useT(scene);
  const grow = ease(f, a(0, 0.15), 22);
  const twinsOut = 1 - ease(f, a(0, 0), 14);
  const c2 = S([2, 0]);
  const c3 = S([0, 2]);
  const hide = f >= a(2, 0) ? 0 : 1;
  const sw = ease(f, a(4, 0.05), 40);
  const lab6 = e(6, 10);
  const pAB = (d: number): P => S(onAB(d));
  const outA = (d: number) => off(pAB(d), 70);
  const outW = (d: number) => off(pAB(d), 100);
  return (
    <AbsoluteFill>
      <Stage>
        <Tri verts={1} op8={hide} op6={hide} />
        <Twins op={twinsOut} />
        <Circ c={BIG} r={BR * grow} color={GREY} fill={0.2} />
        {/* L1: radii and the square at C */}
        <Poly pts={[S(Z), c2, BIG, c3]} color={AMB} fill={0.3} w={0} op={e(1, 12)} />
        <Seg a={BIG} b={c2} color={C.ink} w={6} op={e(1, 10, 0.1)} />
        <Seg a={BIG} b={c3} color={C.ink} w={6} op={e(1, 10, 0.1)} />
        <Lbl p={[c2[0] + 32, (BIG[1] + c2[1]) / 2]} t="x" color={C.ink} op={e(1, 10, 0.2)} />
        <Lbl p={[(BIG[0] + c3[0]) / 2, c3[1] - 36]} t="x" color={C.ink} op={e(1, 10, 0.2)} />
        {/* L2: leftover pieces */}
        <Seg a={[c2[0], c2[1] + 22]} b={[AP[0], AP[1] + 22]} color={GREEN} w={10} op={e(2, 10)} />
        <Seg a={[c3[0] - 22, c3[1]]} b={[BP[0] - 22, BP[1]]} color={PURP} w={10} op={e(2, 10, 0.4)} />
        <Lbl p={[mid(c2, AP)[0], c2[1] + 66]} t="8 − x" color={GREEN} op={e(2, 10)} />
        <Lbl p={[225, 396]} t="6 − x" color={PURP} size={44} op={e(2, 10, 0.4) * (1 - e(3, 10, 0.5))} />
        {/* L3: mirror pieces */}
        <Seg a={AP} b={BIG} color={GREEN} w={5} dash op={e(3, 10)} />
        <Dot p={S(TB)} color={AMB} op={e(3, 10)} />
        <Ticks a={c2} b={AP} n={1} color={GREEN} op={e(3, 10, 0.2)} />
        <Ticks a={AP} b={S(TB)} n={1} color={GREEN} op={e(3, 10, 0.2)} />
        <Seg a={BP} b={BIG} color={PURP} w={5} dash op={e(3, 10, 0.5)} />
        <Ticks a={c3} b={BP} n={2} color={PURP} op={e(3, 10, 0.7)} />
        <Ticks a={BP} b={S(TB)} n={2} color={PURP} op={e(3, 10, 0.7)} />
        {/* L4: both pieces swing onto AB */}
        <Seg a={off(AP, 20)} b={off(pAB(6), 20)} color={GREEN} w={12} p={sw} op={e(4, 6)} />
        <Seg a={off(BP, 20)} b={off(pAB(6), 20)} color={PURP} w={12} p={sw} op={e(4, 6)} />
        <Lbl p={outW(3)} t="8 − x" color={GREEN} op={e(4, 10, 0.5) * (1 - lab6)} />
        <Lbl p={outW(8)} t="6 − x" color={PURP} op={e(4, 10, 0.5) * (1 - lab6)} />
        {/* L6: the touch distances */}
        <Lbl p={outA(3)} t="6" color={GREEN} op={lab6} />
        <Lbl p={outA(8)} t="4" color={PURP} op={lab6} />
      </Stage>
      <FPill x={980} y={140} start={a(0, 0.2)} color={C.violet}>Solve a simpler problem first</FPill>
      <Eq x={980} y={250} start={a(4, 0.35)} tex="(8-x)+(6-x)=10" />
      <Eq x={980} y={360} start={a(5, 0.05)} tex="14-2x=10" />
      <Eq x={980} y={460} start={a(5, 0.45)} tex="2x=4" />
      <Eq x={980} y={560} start={a(5, 0.8)} tex="x=2" color={C.green} size={72} />
    </AbsoluteFill>
  );
};

export const SolShrink: SceneComponent = ({ scene }) => {
  const { f, a, e } = useT(scene);
  const kA = 1 - (1 - 5 / 7) * ease(f, a(0, 0.15), a(1, 0) - a(0, 0.15));
  const kB = 1 - (1 - 5 / 7) * ease(f, a(4, 0.05), 50);
  const shrinkA = f < a(4, 0) ? kA : 5 / 7;
  const cA = S([8 + shrinkA * (2 - 8), shrinkA * 2]);
  const tA = S([8 + shrinkA * (TB[0] - 8), shrinkA * TB[1]]);
  const twinAcolor = f >= a(1, 0.1) ? GREEN : GREY;
  const cB = S([2 * kB, 6 - 4 * kB]);
  const tBt = S([kB * TB[0], 6 + kB * (TB[1] - 6)]);
  const bOn = e(4, 8);
  const l3 = e(3, 10);
  const l4 = e(4, 10, 0.6);
  const lab6 = 1 - l3;
  const lab4 = 1 - e(4, 10, 0);
  return (
    <AbsoluteFill>
      <Stage>
        <Tri verts={1} />
        <Circ c={BIG} r={BR} color={GREY} op={(f >= a(2, 0) && f < a(3, 0) ? 0.6 : 0.3) * e(2, 14)} fill={0.05} dash />
        <Circ c={cA} r={2 * shrinkA * U} color={twinAcolor} fill={0.28} />
        <Dot p={tA} color={AMB} op={f < a(2, 0) ? 1 : 0} />
        {f >= a(4, 0) && <Circ c={cB} r={2 * kB * U} color={kB < 5 / 7 + 0.001 ? PURP : GREY} fill={0.28} op={bOn} />}
        <Dot p={tBt} color={AMB} op={f >= a(4, 0) && f < a(4, 0.9) ? 1 : 0} />
        <Lbl p={off(S(onAB(3)), 70)} t="6" color={GREEN} op={lab6} />
        <Lbl p={off(S(onAB(8)), 70)} t="4" color={PURP} op={lab4} />
        <Lbl p={off(mid(S(A), S(T1)), 70)} t="3r" color={GREEN} op={l3} />
        <Lbl p={off(mid(S(T2), S(B)), 70)} t="2r" color={PURP} op={l4} />
        <Seg a={off(S(A), 20)} b={off(S(TB), 20)} color={GREEN} w={12} op={lab6} />
        <Seg a={off(S(B), 20)} b={off(S(TB), 20)} color={PURP} w={12} op={lab4} />
        <Dot p={S(TB)} color={AMB} op={f >= a(2, 0) ? Math.min(lab6, lab4) : 0} />
        <Seg a={off(S(A), 20)} b={off(S(T1), 20)} color={GREEN} w={12} op={l3} />
        <Seg a={off(S(B), 20)} b={off(S(T2), 20)} color={PURP} w={12} op={l4} />
      </Stage>
      <Eq x={980} y={170} start={a(2, 0.1)} tex="\text{big circle: } 6 = 3 \times 2" size={52} />
      <Eq x={980} y={290} start={a(3, 0.1)} tex="\text{twin: } 3 \times r = 3r" size={52} color={GREEN} />
      <Eq x={980} y={420} start={a(4, 0.35)} tex="\text{big circle: } 4 = 2 \times 2" size={52} />
      <Eq x={980} y={540} start={a(4, 0.7)} tex="\text{twin: } 2 \times r = 2r" size={52} color={PURP} />
    </AbsoluteFill>
  );
};

export const SolGap: SceneComponent = ({ scene }) => {
  const { f, a, e } = useT(scene);
  const n = IN_AB;
  const q = (p: P, d: P, s: number): P => [p[0] + d[0] * s, p[1] + d[1] * s];
  const t1 = S(T1);
  const t2 = S(T2);
  const pp = S(PA);
  const qq = S(QB);
  return (
    <AbsoluteFill>
      <Stage>
        <Tri verts={1} op10={0} />
        <Poly pts={[pp, t1, t2, qq]} color={AMB} fill={0.35} w={0} op={e(0, 14, 0.5)} />
        <Twins />
        <Seg a={pp} b={t1} color={C.ink} w={6} op={e(0, 10)} />
        <Seg a={qq} b={t2} color={C.ink} w={6} op={e(0, 10)} />
        <RA c={t1} u={DIR_AB} v={n} op={e(0, 10, 0.2)} />
        <RA c={t2} u={[-DIR_AB[0], -DIR_AB[1]]} v={n} op={e(0, 10, 0.2)} />
        <Ticks a={pp} b={t1} n={1} op={e(0, 10, 0.35)} color={C.red} />
        <Ticks a={qq} b={t2} n={1} op={e(0, 10, 0.35)} color={C.red} />
        <Seg a={pp} b={qq} color={AMB} w={7} op={e(1, 10)} />
        <Dot p={S(M)} color={C.red} op={e(1, 10)} />
        <Lbl p={q(mid(pp, S(M)), n, 38)} t="r" color={GREEN} op={e(1, 10, 0.2)} />
        <Lbl p={q(mid(qq, S(M)), n, 38)} t="r" color={PURP} op={e(1, 10, 0.3)} />
        <Seg a={off(t1, 20)} b={off(t2, 20)} color={AMB} w={12} op={e(1, 12, 0.5)} />
        <Lbl p={off(mid(t1, t2), 70)} t="2r" color={AMB} op={e(1, 12, 0.55)} />
        <Lbl p={off(mid(S(A), t1), 70)} t="3r" color={GREEN} />
        <Lbl p={off(mid(t2, S(B)), 70)} t="2r" color={PURP} />
        <Dot p={t1} color={GREEN} op={1} />
        <Dot p={t2} color={PURP} op={1} />
      </Stage>
      <FPill x={980} y={300} start={a(0, 0.5)} color={C.violet} size={52}>A rectangle!</FPill>
      <Eq x={980} y={430} start={a(1, 0.5)} tex="\text{gap} = r + r = 2r" size={60} color={AMB} />
    </AbsoluteFill>
  );
};

export const SolAdd: SceneComponent = ({ scene }) => {
  const { f, a, e } = useT(scene);
  const t1 = S(T1);
  const t2 = S(T2);
  const l = [e(0, 10, 0.1), e(0, 10, 0.4), e(0, 10, 0.7)];
  const swap = e(1, 8);
  return (
    <AbsoluteFill>
      <Stage>
        <Tri verts={1} op10={0} />
        <Twins />
        <Seg a={off(S(A), 20)} b={off(t1, 20)} color={GREEN} w={14} op={l[0]} />
        <Seg a={off(t1, 20)} b={off(t2, 20)} color={AMB} w={14} op={l[1]} />
        <Seg a={off(t2, 20)} b={off(S(B), 20)} color={PURP} w={14} op={l[2]} />
        <Lbl p={off(mid(S(A), t1), 70)} t="3r" color={GREEN} op={l[0]} />
        <Lbl p={off(mid(t1, t2), 70)} t="2r" color={AMB} op={l[1]} />
        <Lbl p={off(mid(t2, S(B)), 70)} t="2r" color={PURP} op={l[2]} />
        <Dot p={t1} color={GREEN} />
        <Dot p={t2} color={PURP} />
      </Stage>
      <Eq x={980} y={150} start={a(0, 0.15)} tex="3r+2r+2r" op={1 - swap} />
      <Eq x={980} y={150} start={a(1, 0)} tex="3r+2r+2r=10" />
      <Eq x={980} y={270} start={a(1, 0.5)} tex="7r=10" />
      <Eq x={980} y={390} start={a(2, 0.15)} tex="r=\dfrac{10}{7}" size={76} color={C.green} />
      <ChoiceRow x={960} y={720} start={a(2, 0.3)} lit={2} litAt={a(2, 1)} />
      <Chime from={a(2, 1)} />
      <Confetti x={1700} y={560} start={a(2, 1)} seed={7} />
    </AbsoluteFill>
  );
};
