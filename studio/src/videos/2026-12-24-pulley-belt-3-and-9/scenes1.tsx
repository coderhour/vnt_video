import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Arc, BASE, Badge, Belt, Card, ChoiceGrid, Chev, Chip, Dot, Eq, FLIP, G0, L, Lbl, ML, Pin, Poly, Pulleys, RED, S0, F0, Seg, Square, BLUE, GRN, ORG, PUR, TICK, YEL, GREY, Wedge, pulse, win } from './parts';

export const QUESTION = 'Two round pulleys have radii 3 and 9, and their centers are 12 apart. A tight belt goes around both. How long is the belt?';
const { T1, T2, T1b, T2b, O1, O2 } = G0;
const SQ3 = Math.sqrt(3);

/** Vertical radii with the labels 3 and 9, and the centre-line label 12 (the question's own figure). */
export const Vert: React.FC<{ op?: number; s3?: number; s9?: number; s12?: number; show12?: number }> = ({ op = 1, s3 = 1, s9 = 1, s12 = 1, show12 = 1 }) => (
  <>
    <Seg v={BASE} a={O1} b={[0, -3]} color={C.ink} w={5} op={op} />
    <Seg v={BASE} a={O2} b={[12, 9]} color={C.ink} w={5} op={op} />
    <ML v={BASE} x={1.0} y={-1.5} op={op} scale={s3} color={PUR}>3</ML>
    <ML v={BASE} x={12.9} y={4.5} op={op} scale={s9} color={GRN}>9</ML>
    <ML v={BASE} x={6} y={1.0} op={op * show12} scale={s12}>12</ML>
  </>
);

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.3), b = L(scene, 1, 0.05);
  const red = ease(f, a, 14), glow = red * (1 - 0.6 * ease(f, b, 12));
  const touch = (k: number) => ease(f, b + k * 6, 10);
  return (
    <>
      <Stage>
        <Pulleys v={BASE} />
        <Belt v={BASE} />
        <Vert />
        <Seg v={BASE} a={[0, -3]} b={[0, 3]} color={RED} w={7} dash="16 10" p={red} />
        <Seg v={BASE} a={[12, -9]} b={[12, 9]} color={RED} w={7} dash="16 10" p={red} />
        <Arc v={BASE} c={O1} r={3.35} a0={90} a1={270} color={RED} w={12} op={0.7 * glow} />
        <Arc v={BASE} c={O2} r={9.35} a0={-90} a1={90} color={RED} w={12} op={0.7 * glow} />
        <ML v={BASE} x={-2.3} y={-4.7} color={RED} op={glow} size={60}>½ ?</ML>
        <ML v={BASE} x={19.8} y={7.8} color={RED} op={glow} size={60}>½ ?</ML>
        {[T1, T1b, T2, T2b].map((p, i) => <Dot key={i} v={BASE} at={p} r={13} color={C.ink} op={touch(i)} scale={1 + 0.5 * (1 - touch(i))} />)}
      </Stage>
      <Lbl x={1000} y={380} size={120} weight={900} start={L(scene, 1, 0.45)}>Belt = ?</Lbl>
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r0 = L(scene, 1, 0.1), r1 = L(scene, 1, 0.96);
  const pr = Math.max(0, Math.min(1, (f - r0) / (r1 - r0))) * 4;
  const dim = 1 - 0.7 * ease(f, r0 - 4, 6) * (1 - ease(f, r1, 8));
  const q = (n: number) => Math.max(0, Math.min(1, pr - n));
  const run = f >= r0 - 4 && f <= r1 + 8;
  return (
    <>
      <Stage>
        <Pulleys v={BASE} />
        <Belt v={BASE} top={{ op: dim }} bot={{ op: dim }} big={{ op: dim }} small={{ op: dim }} />
        {run && <Belt v={BASE} top={{ p: q(0) }} big={{ p: q(1) }} bot={{ p: q(2) }} small={{ p: q(3) }} />}
        <Vert s3={1 + 0.35 * pulse(f, L(scene, 0, 0.55), 26)} s9={1 + 0.35 * pulse(f, L(scene, 0, 0.8), 26)} s12={1 + 0.3 * pulse(f, L(scene, 1, 0.0), 26)} />
      </Stage>
      <Card x={980} y={110} w={900} start={L(scene, 0, 0.05)}><span style={{ fontSize: 46 }}>{QUESTION}</span></Card>
      <ChoiceGrid x={980} y={480} start={(i) => [L(scene, 2, 0.03), L(scene, 2, 0.5), L(scene, 3, 0.03), L(scene, 3, 0.5), L(scene, 4, 0.05)][i]} />
    </>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [L(scene, 0, 0.12), L(scene, 0, 0.32), L(scene, 0, 0.52), L(scene, 0, 0.72)];
  const cols = [PUR, PUR, GRN, ORG];
  const pos: [number, number][] = [[2.6, 6.4], [2.6, -6.4], [21.4, 0], [-3.1, 0]];
  const ph = f < t[0] - 4 || f > t[3] + 26 ? -1 : [0, 1, 2, 3].filter((i) => f >= t[i]).length - 1;
  const dim = (i: number) => (ph < 0 || ph === i ? 1 : i < ph ? 0.6 : 0.3);
  const fold = pulse(f, L(scene, 1, 0.1), 26);
  const flash = L(scene, 1, 0.1);
  return (
    <>
      <Stage>
        <Pulleys v={BASE} />
        <Belt v={BASE} top={{ op: dim(0) }} bot={{ op: dim(1) }} big={{ op: dim(2) }} small={{ op: dim(3) }} w={14} />
        <Vert op={0} />
        {pos.map((p, i) => <Badge key={i} v={BASE} x={p[0]} y={p[1]} n={i + 1} color={cols[i]} op={ease(f, t[i], 8)} />)}
        <Seg v={BASE} a={[-3.5, 0]} b={[21.5, 0]} color="#fff" w={14} op={0.85 * fold} />
        <Seg v={BASE} a={[-3.5, 0]} b={[21.5, 0]} color={BLUE} w={6} op={fold} />
        <Belt v={BASE} bot={{ op: pulse(f, flash, 26) }} top={{ op: 0 }} big={{ op: 0 }} small={{ op: 0 }} w={22} />
      </Stage>
      <Lbl x={1000} y={170} size={60} color={PUR} start={L(scene, 1, 0.5)}>one straight length?</Lbl>
      <Lbl x={1000} y={270} size={60} color={GRN} start={L(scene, 1, 0.68)}>big angle?</Lbl>
      <Lbl x={1000} y={370} size={60} color={ORG} start={L(scene, 1, 0.86)}>small angle?</Lbl>
      <Lbl x={1000} y={560} size={52} color={C.muted} weight={700} start={L(scene, 0, 0.12)} end={L(scene, 1, 0.1)}>{'4 parts: 2 straight + 2 curved'}</Lbl>
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Pulleys v={BASE} />
      <Belt v={BASE} />
      <Vert />
    </Stage>
    <Lbl x={980} y={95} size={50} start={0}>How long is the tight belt?</Lbl>
    <ChoiceGrid x={960} y={170} start={() => 0} size={44} row={86} cols={1} />
    <Countdown scene={scene} seconds={5} x={1660} y={500} tick={TICK} />
  </>
);

// ================================================================== sol1-slide
export const Sol1Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = ease(f, L(scene, 3, 0.1), 40);
  const dx = 1.5 * e, dy = -3 * SQ3 / 2 * e; // translation (1.5, -2.598)
  const t5 = L(scene, 4, 0.08);
  const sp = ease(f, t5, 12);
  return (
    <>
      <Stage>
        <Pulleys v={BASE} />
        <Belt v={BASE} />
        <Poly v={BASE} pts={[O1, S0, O2]} fill={YEL} op={sp} />
        <Seg v={BASE} a={O1} b={T1} color={C.ink} w={6} p={ease(f, L(scene, 0, 0.35), 14)} />
        <Seg v={BASE} a={O2} b={T2} color={C.ink} w={6} p={ease(f, L(scene, 0, 0.55), 14)} />
        <ML v={BASE} x={0.55} y={1.3} color={PUR} op={win(f, L(scene, 0, 0.45))}>3</ML>
        <ML v={BASE} x={11.3} y={2.9} color={GRN} op={win(f, L(scene, 0, 0.65), t5)}>9</ML>
        <Square v={BASE} at={T1} u={[0.866, 0.5]} w={[0.5, -0.866]} op={ease(f, L(scene, 1, 0.35), 8)} />
        <Square v={BASE} at={T2} u={[-0.866, -0.5]} w={[0.5, -0.866]} op={ease(f, L(scene, 1, 0.55), 8)} />
        <Chev v={BASE} at={[-0.93, 1.61]} ang={120} color={BLUE} op={ease(f, L(scene, 2, 0.25), 8)} />
        <Chev v={BASE} at={[9.2, 4.83]} ang={120} color={BLUE} op={ease(f, L(scene, 2, 0.4), 8)} />
        {e > 0 && <Seg v={BASE} a={T1} b={T2} color="#fff" w={5} dash="10 12" op={0.9} />}
        {e > 0 && <Seg v={BASE} a={[T1[0] + dx, T1[1] + dy]} b={[T2[0] + dx, T2[1] + dy]} color={PUR} w={12} cap="round" />}
        <Seg v={BASE} a={O2} b={S0} color={BLUE} w={9} p={sp} />
        <Seg v={BASE} a={S0} b={T2} color={GREY} w={7} dash="10 8" p={sp} />
        <Square v={BASE} at={S0} u={[-0.866, -0.5]} w={[0.5, -0.866]} op={sp} />
        <Dot v={BASE} at={S0} r={9} color={C.ink} op={sp} />
        <ML v={BASE} x={11.3} y={2.6} color={BLUE} op={sp}>6</ML>
        <ML v={BASE} x={7.7} y={5.7} color={C.muted} op={sp}>3</ML>
      </Stage>
      <Eq x={1000} y={130} tex={'\\text{belt}\\perp\\text{radius}'} size={52} start={L(scene, 1, 0.3)} />
      <Lbl x={1000} y={225} size={52} color={BLUE} start={L(scene, 2, 0.3)}>the two radii are parallel</Lbl>
      <Lbl x={1000} y={320} size={52} color={PUR} start={L(scene, 3, 0.15)}>slide the piece by 3</Lbl>
      <Eq x={1000} y={450} tex={'9-3=6'} size={64} start={L(scene, 4, 0.35)} />
    </>
  );
};

// ================================================================== sol1-flip
export const Sol1Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = FLIP;
  const cp = ease(f, L(scene, 1, 0.1), 24) * (1 - ease(f, L(scene, 3, 0.0), 12)); // flipped copy
  const s5 = L(scene, 5, 0.0);
  const lit = ease(f, s5, 10);
  const dimv = (x: number) => 0.3 + 0.7 * x;
  return (
    <>
      <Stage>
        <Pulleys v={v} />
        <Belt v={v} top={{ op: dimv(lit) }} bot={{ op: dimv(lit) * (1 - 0.4 * pulse(f, s5 + 20, 20)) }} big={{ op: 0.3 }} small={{ op: 0.3 }} w={12} />
        <Poly v={v} pts={[O1, S0, O2]} fill={YEL} />
        <Poly v={v} pts={[O1, F0, S0]} fill="rgba(250,204,21,0.22)" op={cp} stroke={GREY} />
        <Seg v={v} a={O1} b={S0} color={PUR} w={10} />
        <Seg v={v} a={O2} b={S0} color={BLUE} w={8} />
        <Seg v={v} a={O1} b={O2} color={C.ink} w={5} />
        <Seg v={v} a={O1} b={F0} color={GREY} w={6} op={cp} />
        <Seg v={v} a={S0} b={F0} color={BLUE} w={8} op={cp} />
        <Seg v={v} a={O2} b={F0} color={GREY} w={6} op={cp * 0.01} />
        <Square v={v} at={S0} u={[-0.866, -0.5]} w={[0.5, -0.866]} />
        <ML v={v} x={6} y={-1.2} op={win(f, L(scene, 0, 0.1))}>12</ML>
        <ML v={v} x={11.4} y={2.6} color={BLUE} op={win(f, L(scene, 0, 0.5))}>6</ML>
        <ML v={v} x={1.5} y={7.0} op={cp}>12</ML>
        <ML v={v} x={10.0} y={7.7} op={cp}>12</ML>
        <ML v={v} x={6.7} y={7.3} color={BLUE} op={cp}>6</ML>
        <Arc v={v} c={O2} r={2.2} a0={120} a1={180} color={BLUE} w={8} p={ease(f, L(scene, 2, 0.25), 14)} />
        <ML v={v} x={8.2} y={1.5} color={BLUE} op={win(f, L(scene, 2, 0.4))}>60°</ML>
        <ML v={v} x={3.55} y={3.2} color={PUR} tex="6\sqrt3" op={win(f, L(scene, 4, 0.55))} />
        <ML v={v} x={2.2} y={6.35} color={PUR} tex="6\sqrt3" op={win(f, L(scene, 4, 0.7))} />
      </Stage>
      <Eq x={1000} y={130} tex={'6=\\tfrac12\\cdot12'} size={72} start={L(scene, 0, 0.5)} />
      <Eq x={1000} y={235} tex={'6+6=12'} start={L(scene, 1, 0.6)} />
      <Eq x={1000} y={320} tex={'12^2-6^2=144-36=108'} start={L(scene, 3, 0.35)} />
      <Eq x={1000} y={405} tex={'\\sqrt{108}=\\sqrt{36\\cdot3}=6\\sqrt3'} start={L(scene, 4, 0.45)} />
      <Eq x={1000} y={490} tex={'2\\times6\\sqrt3=12\\sqrt3'} start={L(scene, 5, 0.2)} />
      <Pin i={0} label="Straight:" tex={'12\\sqrt3'} color={PUR} start={L(scene, 5, 0.7)} />
    </>
  );
};
