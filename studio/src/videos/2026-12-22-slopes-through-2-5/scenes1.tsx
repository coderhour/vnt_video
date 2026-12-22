import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { AMB, Axes, BROWN, Chip, Dot, G, GREY, INK, L, Lbl, Leg, Ln, Mk, OK, OY, OX, PU, Pt, QCard, TICK, TexRow, Tree, T, Tri, X, Y, mix, tc } from './parts';

const LAND = '#8fcf5f';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => (
  <>
    <Axes r={1} />
    <Tri m={-2} color={LAND} fill={0.5} start={L(scene, 1, 0.1)} />
    <Ln m={-2} color={BROWN} w={10} start={-999} />
    <Ln m={-2} color="#d9b98a" w={4} dash="3 22" start={-999} id="d" />
    <Tree o={1} />
    <Lbl x={X(2) + 40} y={Y(5) - 70} start={-999} size={48} color={INK}>tree</Lbl>
    <Lbl x={X(6.2)} y={OY - 84} start={-999} size={48} color={GREY}>road</Lbl>
    <Lbl x={OX + 34} y={Y(10.6)} start={-999} size={48} color={GREY}>road</Lbl>
    <Lbl x={X(5.4) + 40} y={OY + 70} start={-999} size={48} color={BROWN}>fence</Lbl>
    <Lbl x={930} y={300} start={L(scene, 1, 0.25)} size={72} color={INK}>A triangle of land!</Lbl>
  </>
);

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = ease(f, L(scene, 0, 0.2), 40);
  const sh = [0.5, 0.62, 0.74, 0.86, 0.96].map((t) => L(scene, 2, t));
  return (
    <>
      <Axes r={1 - e} />
      <Tri m={-2} color={LAND} fill={0.5} start={-999} end={L(scene, 0, 0.2)} />
      <Ln m={-2} color={mix(BROWN, PU, e)} w={8 + 2 * (1 - e)} start={-999} />
      <Tree o={1 - ease(f, L(scene, 0, 0.35), 20)} />
      <Pt start={L(scene, 0, 0.35)} labelStart={L(scene, 1, 0.3)} />
      <QCard x={960} y={110} w={920} size={42} cols={5} start={L(scene, 0, 0.45)} cstart={(i) => sh[i]} hl={[L(scene, 1, 0.3), L(scene, 1, 0.75), L(scene, 2, 0.35)]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.3), t2 = L(scene, 1, 0.65);
  const sweep = ease(f, L(scene, 2, 0.35), 24);
  return (
    <>
      <Axes />
      <Ln m={1} color={PU} start={t1} end={t2} id="a1" />
      <Ln m={-2} color={PU} start={-999} end={t1} id="a0" />
      <Ln m={-2} color={PU} start={t2} id="a2" />
      <Pt start={-999} labelStart={-999} pulse={L(scene, 0, 0.02)} />
      <Pt start={-999} labelStart={0} />
      <Chip x={990} y={170} start={L(scene, 1, 0.3)} color={G} solid size={64}>slopes 1, 2, 3, …</Chip>
      <Chip x={990} y={290} start={L(scene, 1, 0.55)} color={PU} solid size={64}>slopes −1, −2, …</Chip>
      <div style={{ position: 'absolute', left: 990, top: 440, opacity: ease(f, L(scene, 2, 0.3), 8), fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={{ background: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${sweep * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 12, padding: '4px 16px' }}>
          triangle area {T('\\le 20', 80)}
        </span>
      </div>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={110} w={1300} size={40} cols={5} start={-999} />
    <Countdown scene={scene} seconds={5} x={1660} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-intercepts
export const Intercepts: SceneComponent = ({ scene }) => (
  <>
    <Axes />
    <Ln m={-2} color={PU} start={-999} />
    <Pt start={-999} labelStart={-999} />
    <Pt start={-999} labelStart={0} />
    <Lbl x={990} y={140} start={L(scene, 0, 0.3)} size={56} color={GREY}>slope m: any slope</Lbl>
    <TexRow x={1420} w={900} y={230} size={72} start={L(scene, 1, 0.5)} tex="y-5=m(x-2)" box={PU} />
    <Dot px={0} py={9} color={G} start={L(scene, 2, 0.6)} r={14} />
    <Lbl x={OX + 44} y={Y(9) - 50} start={L(scene, 2, 0.6)} size={48} color={G} w={300}>{T('5-2m', 52, G)}</Lbl>
    <TexRow x={1420} w={900} y={420} size={72} start={L(scene, 2, 0.5)} tex={`x=0:\\ \\ y=${tc(G, '5-2m')}`} />
    <Dot px={4.5} py={0} color={AMB} start={L(scene, 3, 0.6)} r={14} />
    <Lbl x={X(4.5) - 24} y={OY + 16} start={L(scene, 3, 0.6)} size={48} color={AMB} w={300} align="right">{T('2-\\dfrac{5}{m}', 52, AMB)}</Lbl>
    <TexRow x={1420} w={900} y={590} size={72} start={L(scene, 3, 0.5)} tex={`y=0:\\ \\ x=${tc(AMB, '2-\\dfrac{5}{m}')}`} />
  </>
);

// ============================================================ sol1-area
export const AreaScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = f >= L(scene, 1, 0);
  const rt = ease(f, L(scene, 0, 0.25), 10);
  return (
    <>
      <Axes />
      <Ln m={-2} color={PU} start={-999} end={L(scene, 1, 0)} id="p2" />
      <Ln m={1} color={PU} start={L(scene, 1, 0)} id="p1" />
      <Pt start={-999} labelStart={-999} />
      <Tri m={-2} color={AMB} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} />
      <Leg axis="x" from={0} to={4.5} color={AMB} start={L(scene, 0, 0.4)} end={L(scene, 1, 0)} />
      <Leg axis="y" from={0} to={9} color={G} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} />
      <Tri m={1} color={AMB} start={L(scene, 1, 0.1)} />
      <Leg axis="x" from={0} to={-3} color={AMB} start={L(scene, 1, 0.3)} />
      <Leg axis="y" from={0} to={3} color={G} start={L(scene, 1, 0.3)} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: rt }} width={1920} height={1080}>
        <path d={`M${OX + 30} ${OY} L${OX + 30} ${OY - 30} L${OX} ${OY - 30}`} stroke={RED_} strokeWidth={5} fill="none" />
      </svg>
      <Lbl x={X(-1.5)} y={OY + 14} w={440} align="center" start={L(scene, 1, 0.5)} size={52} color={AMB}>−3 → length 3</Lbl>
      <TexRow x={1380} w={800} y={170} size={64} start={L(scene, 0, 0.5)} tex={`\\text{area}=\\dfrac12\\times ${tc(AMB, '\\text{leg}')}\\times ${tc(G, '\\text{leg}')}`} />
      <TexRow x={1380} w={900} y={340} size={60} start={L(scene, 1, 0.55)} tex={`\\dfrac12\\left|\\left(2-\\dfrac{5}{m}\\right)(5-2m)\\right|`} />
      <TexRow x={1380} w={900} y={560} size={80} start={L(scene, 2, 0.5)} tex={`\\text{Area}=\\dfrac{(2m-5)^2}{2m}`} box={OK} />
      <Chip x={990} y={70} start={L(scene, 2, 0.6)} color={PU} solid size={48}>uphill: m &gt; 0</Chip>
      <span style={{ display: 'none' }}>{String(l1)}</span>
    </>
  );
};
const RED_ = '#ef4343';

void [Mk, pop, INK];
