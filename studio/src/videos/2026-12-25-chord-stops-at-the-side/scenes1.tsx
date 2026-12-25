import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Choices, Fig, QCard, QMark } from './figs';
import { Ang, ArcOn, BLUE, G1, G2, H, M, ORANGE, Pulse, TEAL, VB, VL, deg, dir, lerpP, mapLerp, mid, rot, smooth, unit, Spin } from './geo';
import { AMBER, At, Badge, Card, CHIME, Chip, GREEN, Hatch, L, Ln, NEVER, P2, Pg, PURPLE, RED, Svg, TICK, TexRow, win, type XY } from './parts';

void deg; void rot; void unit; void G1; void G2; void H; void Badge;
export const X = 970;
const { A, B, C: Cc, D, E, F } = M;

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x = L(scene, 1, 0.1);
  const c = ease(f, x, 10);
  return (
    <>
      <Fig m={VB} />
      <Svg><Ln m={VB} a={E} b={D} color={RED} w={18} start={x} end={x + 80} /></Svg>
      <div style={{ position: 'absolute', left: 1000, top: 250, display: 'flex', alignItems: 'center', ...fadeUp(f, L(scene, 0, 0.1)) }}>
        <Tex tex="3+6=" size={150} />
        <div style={{ position: 'relative', margin: '0 8px' }}>
          <Tex tex="9" size={150} />
          <svg style={{ position: 'absolute', left: -12, top: 0, width: 120, height: '100%', opacity: c }} viewBox="0 0 100 100" preserveAspectRatio="none">
            <line x1={0} y1={5} x2={100 * c} y2={5 + 90 * c} stroke={RED} strokeWidth={14} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <line x1={100} y1={5} x2={100 - 100 * c} y2={5 + 90 * c} stroke={RED} strokeWidth={14} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <Tex tex="?" size={150} />
      </div>
      <Chip x={1000} y={520} start={x} color={RED} solid size={60}>too far!</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [0.35, 0.45, 0.55, 0.65, 0.75].map((t) => L(scene, 0, t));
  return (
    <>
      <Fig m={VB} tTri={L(scene, 0, 0.25)} tD={L(scene, 1, 0.6)} t3={L(scene, 2, 0.45)} t6={L(scene, 2, 0.8)} tAD={L(scene, 3, 0.2)} tE={L(scene, 3, 0.5)} />
      <ArcOn m={VB} r={M.R} a0={210} a1={330} color={BLUE} w={18} start={L(scene, 1, 0.12)} end={L(scene, 2, 0.05)} />
      <Svg><Ln m={VB} a={A} b={E} color={PURPLE} w={15} start={L(scene, 3, 0.6)} /></Svg>
      <QMark p={mid(A, E)} m={VB} dx={62} start={L(scene, 3, 0.7)} pulse />
      <QCard x={940} y={125} w={940} size={40} start={4} hl={[L(scene, 0, 0.1), L(scene, 1, 0.1), L(scene, 2, 0.1), L(scene, 3, 0.1)]} />
      <Choices x={940} y={500} w={940} start={(i) => sh[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => (
  <>
    <Fig m={VB} />
    <Svg>
      <Ln m={VB} a={E} b={D} color="#cbd5e1" w={13} start={L(scene, 0, 0.2)} />
      <Ln m={VB} a={A} b={E} color={PURPLE} w={15} start={L(scene, 0, 0.1)} />
    </Svg>
    <Pulse m={VB} p={mid(B, D)} color={PURPLE} start={L(scene, 1, 0.55)} />
    <Pulse m={VB} p={mid(D, Cc)} color={PURPLE} start={L(scene, 1, 0.7)} />
    <QMark p={mid(A, B)} m={VB} dx={-62} dy={-14} start={L(scene, 1, 0.1)} pulse />
    <Chip x={X} y={150} start={L(scene, 0, 0.4)} color={PURPLE} solid size={80}>AE = ?</Chip>
    <Card x={X} y={330} w={900} size={50} start={L(scene, 1, 0.12)} color={C.violet}>side of the big triangle: <b>unknown</b></Card>
    <Card x={X} y={470} w={900} size={50} start={L(scene, 1, 0.5)} color={PURPLE}>known: <b>3</b> and <b>6</b></Card>
  </>
);

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig m={VB} />
    <QCard x={940} y={110} w={940} size={38} />
    <Choices x={940} y={430} w={940} size={48} gap={14} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.55)', transformOrigin: '1620px 560px' }}><Countdown scene={scene} seconds={5} x={1620} y={820} tick={TICK} /></div>
  </>
);

// ============================================================ sol1-angles
export const Angles: SceneComponent = ({ scene }) => {
  const k = (i: number, t: number) => L(scene, i, t);
  return (
    <>
      <Fig m={VB} />
      <Svg>
        <Ln m={VB} a={Cc} b={A} color={BLUE} w={13} start={k(0, 0.1)} end={k(1, 0.95)} />
        <Ln m={VB} a={Cc} b={B} color={BLUE} w={13} start={k(0, 0.15)} end={k(1, 0.95)} />
        <Ln m={VB} a={D} b={A} color={BLUE} w={13} start={k(1, 0.1)} end={k(2, 0.1)} />
        <Ln m={VB} a={D} b={B} color={BLUE} w={13} start={k(1, 0.15)} end={k(2, 0.1)} />
        <Ln m={VB} a={B} b={A} color={ORANGE} w={13} start={k(2, 0.1)} end={k(3, 0.95)} />
        <Ln m={VB} a={B} b={Cc} color={ORANGE} w={13} start={k(2, 0.15)} end={k(3, 0.95)} />
        <Ln m={VB} a={D} b={A} color={ORANGE} w={13} start={k(2, 0.5)} end={k(3, 0.95)} />
        <Ln m={VB} a={D} b={Cc} color={ORANGE} w={13} start={k(2, 0.55)} end={k(3, 0.95)} />
      </Svg>
      <ArcOn m={VB} r={M.R} a0={90} a1={210} color={BLUE} w={20} start={k(0, 0.3)} end={k(2, 0.1)} />
      <ArcOn m={VB} r={M.R} a0={-30} a1={90} color={ORANGE} w={20} start={k(2, 0.2)} end={k(3, 0.95)} />
      <Ang m={VB} v={Cc} a0={dir(Cc, A)} a1={dir(Cc, B)} rp={66} color={BLUE} start={k(0, 0.35)} label="60°" lsize={44} ld={120} />
      <Ang m={VB} v={D} a0={dir(D, A)} a1={dir(D, B)} rp={62} color={BLUE} start={k(1, 0.4)} label="60°" lsize={44} ld={120} />
      <Ang m={VB} v={B} a0={dir(B, Cc)} a1={dir(B, A)} rp={66} color={ORANGE} start={k(2, 0.25)} label="60°" lsize={44} ld={120} />
      <Ang m={VB} v={D} a0={dir(D, Cc)} a1={dir(D, A)} rp={62} color={ORANGE} start={k(2, 0.6)} label="60°" lsize={44} lo={[150, -95]} />
      <Pulse m={VB} p={D} color={BLUE} start={k(3, 0.2)} r={50} />
      <Pulse m={VB} p={D} color={ORANGE} start={k(3, 0.3)} r={50} />
      <TexRow x={X} y={150} tex="\angle ADB=\angle ACB=60^\circ" size={60} start={k(1, 0.3)} color={BLUE} />
      <TexRow x={X} y={290} tex="\angle ADC=\angle ABC=60^\circ" size={60} start={k(2, 0.5)} color={ORANGE} />
      <Chip x={X} y={450} start={k(1, 0.7)} color={GREEN} solid size={46}>same arc, equal angles</Chip>
    </>
  );
};

// ============================================================ sol1-small
export const Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.12), b = L(scene, 0, 0.8);
  const u = Math.min(3, Math.max(0, ((f - a) / (b - a)) * 3));
  const kk = Math.min(2, Math.floor(u));
  const q = (kk + smooth(u - kk, 0, 1)) / 3;
  const pos = lerpP(D, F, q);
  const walking = f >= a - 4 && f < L(scene, 0, 0.86);
  const [px, py] = P2(VB, pos);
  const ticks = [1, 2, 3].map((n) => ({ n, p: lerpP(D, F, n / 3), t: a + ((n - 0.2) * (b - a)) / 3 }));
  return (
    <>
      <Fig m={VB} tF={L(scene, 0, 0.86)} />
      {walking && <Svg><circle cx={px} cy={py} r={15} fill={AMBER} stroke={C.ink} strokeWidth={3} /></Svg>}
      {ticks.map((t) => (
        <Svg key={t.n}><Hatch m={VB} a={lerpP(D, F, (t.n - 0.001) / 3)} b={lerpP(D, F, (t.n + 0.001) / 3)} color={C.violet} start={t.t} end={L(scene, 1, 0.1)} len={30} /></Svg>
      ))}
      <Svg>
        <Hatch m={VB} a={D} b={F} color={RED} start={L(scene, 1, 0.3)} len={34} />
        <Hatch m={VB} a={B} b={D} color={RED} start={L(scene, 1, 0.35)} len={34} />
        <Pg m={VB} pts={[B, D, F]} fill="rgba(245,165,36,0.30)" start={L(scene, 2, 0.45)} />
        <Ln m={VB} a={B} b={F} color={C.ink} w={9} start={L(scene, 2, 0.1)} draw={16} />
      </Svg>
      <At m={VB} p={lerpP(D, F, 0.83)} dx={48} dy={4} start={L(scene, 1, 0.2)} size={58} color={PURPLE}>3</At>
      <At m={VB} p={mid(B, F)} dx={-8} dy={-40} start={L(scene, 2, 0.3)} size={58} color={PURPLE}>3</At>
      <Ang m={VB} v={D} a0={dir(D, F)} a1={dir(D, B)} rp={62} color={AMBER} start={L(scene, 1, 0.55)} label="60°" lsize={44} ld={130} />
      <Card x={X} y={150} w={900} size={50} start={L(scene, 1, 0.3)} color={AMBER}><b>DF = DB = 3</b>, with 60° between</Card>
      <Card x={X} y={300} w={900} size={50} start={L(scene, 2, 0.5)} color={AMBER}>triangle <b>BDF</b> is equilateral</Card>
    </>
  );
};

// ============================================================ sol1-spin
export const SpinS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = L(scene, 0, 0.3), s1 = L(scene, 1, 0.5);
  const t = smooth(f, s0, s1);
  const fl = (i: number, a: number, b: number) => [L(scene, i, a), L(scene, i, b)];
  return (
    <>
      <Fig m={VB} tF={-999} />
      <Svg>
        <Pg m={VB} pts={[B, D, F]} fill="rgba(245,165,36,0.22)" start={-999} />
        <Ln m={VB} a={B} b={F} color={C.ink} w={8} start={-999} />
      </Svg>
      <At m={VB} p={mid(B, F)} dx={-8} dy={-40} start={-999} size={58} color={PURPLE}>3</At>
      <Spin m={VB} a={B} b={D} p={Cc} d={60} s0={s0} s1={s1} color={PURPLE} />
      <Ang m={VB} v={B} a0={dir(B, D)} a1={dir(B, D) + 60 * t} rp={92} color={PURPLE} start={s0} label={f >= s1 ? '60°' : undefined} lsize={44} lo={[84, 16]} />
      <Svg>
        <Ln m={VB} a={B} b={D} color={AMBER} w={17} start={fl(1, 0.55, 0)[0]} end={L(scene, 2, 0.1)} />
        <Ln m={VB} a={B} b={F} color={AMBER} w={17} start={fl(1, 0.55, 0)[0]} end={L(scene, 2, 0.1)} />
        <Ln m={VB} a={B} b={Cc} color={GREEN} w={17} start={L(scene, 2, 0.45)} end={L(scene, 3, 0.1)} />
        <Ln m={VB} a={B} b={A} color={GREEN} w={17} start={L(scene, 2, 0.45)} end={L(scene, 3, 0.1)} />
        <Ln m={VB} a={D} b={Cc} color={PURPLE} w={17} start={L(scene, 3, 0.35)} />
        <Ln m={VB} a={F} b={A} color={PURPLE} w={17} start={L(scene, 3, 0.35)} />
      </Svg>
      <At m={VB} p={mid(A, F)} dx={52} dy={0} start={L(scene, 3, 0.5)} size={64} color={PURPLE}>6</At>
      <Card x={X} y={110} w={900} size={46} start={L(scene, 0, 0.2)} color={PURPLE}>spin triangle <b>BDC</b> about <b>B</b> by 60°</Card>
      <Card x={X} y={220} w={900} size={46} start={L(scene, 1, 0.55)} color={AMBER}><b>BD</b> lands on <b>BF</b></Card>
      <Card x={X} y={330} w={900} size={46} start={L(scene, 2, 0.45)} color={GREEN}><b>BC</b> lands on <b>BA</b></Card>
      <TexRow x={X} y={470} tex="AF=CD=6" size={84} start={L(scene, 3, 0.5)} box={PURPLE} />
    </>
  );
};

// ============================================================ sol1-ratio
export const Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => L(scene, i, t);
  const q1 = smooth(f, 0, 26);
  const q2 = smooth(f, k(6), k(6) + 26);
  const m = mapLerp(mapLerp(VB, VL, q1), VB, q2);
  const hide = 1 - ease(f, k(6), 10);
  // bracket F -> D, offset to the right of the line
  const nrm: XY = (() => { const u = unit(F, D); return [-u[1], u[0]]; })(); // maths-right of the downward line
  const off = 1.45;
  const bF: XY = [F[0] + nrm[0] * off, F[1] + nrm[1] * off], bD: XY = [D[0] + nrm[0] * off, D[1] + nrm[1] * off];
  const bE = lerpP(bF, bD, 1 / 3);
  const tk = (p: XY, w = 0.18): [XY, XY] => [[p[0] - nrm[0] * w, p[1] - nrm[1] * w], [p[0] + nrm[0] * w, p[1] + nrm[1] * w]];
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, clipPath: q2 >= 1 ? 'none' : `inset(${110 * (1 - q2)}px 0 0 0)` }}>
        <Fig m={m} tF={-999} />
        <Svg><Ln m={m} a={B} b={F} color={C.ink} w={7} start={-999} /></Svg>
        <div style={{ position: 'absolute', inset: 0, opacity: hide }}>
          <Svg>
            <Pg m={m} pts={[B, F, E]} fill="rgba(20,184,166,0.32)" start={k(0, 0.15)} />
            <Pg m={m} pts={[Cc, D, E]} fill="rgba(59,130,246,0.28)" start={k(0, 0.35)} />
            <Ln m={m} a={B} b={F} color={PURPLE} w={15} start={k(3, 0.1)} />
            <Ln m={m} a={Cc} b={D} color={PURPLE} w={15} start={k(3, 0.2)} />
            <Ln m={m} a={bF} b={bD} color={C.violet} w={7} start={k(4, 0.45)} draw={20} />
            <Ln m={m} a={tk(bF)[0]} b={tk(bF)[1]} color={C.violet} w={7} start={k(4, 0.45)} />
            <Ln m={m} a={tk(bD)[0]} b={tk(bD)[1]} color={C.violet} w={7} start={k(4, 0.55)} />
            <Ln m={m} a={tk(bE)[0]} b={tk(bE)[1]} color={C.violet} w={7} start={k(5, 0.2)} />
            <Ln m={m} a={tk(lerpP(bF, bD, 2 / 3))[0]} b={tk(lerpP(bF, bD, 2 / 3))[1]} color={C.violet} w={7} start={k(5, 0.35)} />
          </Svg>
          <Ang m={m} v={E} a0={dir(E, F)} a1={dir(E, B)} rp={46} color={RED} start={k(1, 0.4)} w={7} />
          <Ang m={m} v={E} a0={dir(E, D)} a1={dir(E, Cc)} rp={46} color={RED} start={k(1, 0.6)} w={7} />
          <Ang m={m} v={F} a0={dir(F, B)} a1={dir(F, E)} rp={58} color={GREEN} start={k(2, 0.4)} label="60°" lsize={44} ld={96} />
          <Ang m={m} v={D} a0={dir(D, Cc)} a1={dir(D, E)} rp={58} color={GREEN} start={k(2, 0.6)} label="60°" lsize={44} ld={110} />
          <At m={m} p={mid(B, F)} dx={-6} dy={-40} start={k(3, 0.15)} size={58} color={PURPLE}>3</At>
          <At m={m} p={mid(bF, bD)} dx={50} dy={0} start={k(4, 0.55)} end={k(5, 0.2)} size={58} color={C.violet}>3</At>
          <At m={m} p={mid(F, E)} dx={92} dy={0} start={k(5, 0.4)} size={58} color={TEAL}>1</At>
          <At m={m} p={mid(E, D)} dx={-52} dy={0} start={k(5, 0.55)} size={58} color={BLUE}>2</At>
          <div style={{ opacity: 1 - ease(f, k(5, 0.2), 8) }}><QMark p={mid(F, E)} m={m} dx={70} dy={18} start={k(0, 0.5)} /></div>
          <TexRow x={X} y={140} tex="\text{same angles}\Rightarrow\text{same shape}" size={52} start={k(2, 0.75)} />
          <TexRow x={X} y={260} tex="3:6=1:2" size={70} start={k(3, 0.5)} box={PURPLE} />
          <Chip x={X} y={370} start={k(3, 0.75)} color={PURPLE} size={46}>every side × 2</Chip>
          <TexRow x={X} y={460} tex="FE:ED=1:2" size={70} start={k(4, 0.1)} box={TEAL} />
          <TexRow x={X} y={590} tex="FE+ED=3" size={70} start={k(4, 0.5)} box={C.violet} />
        </div>
      </div>
      <At m={m} p={mid(A, F)} dx={52} dy={0} start={k(6, 0.15)} size={58} color={PURPLE}>6</At>
      <At m={m} p={mid(F, E)} dx={70} dy={0} start={k(6, 0.2)} size={58} color={TEAL}>1</At>
      <TexRow x={X} y={140} tex="AE=AF+FE=6+1" size={58} start={k(6, 0.2)} end={k(6, 0.6)} />
      <TexRow x={X} y={140} tex="AE=AF+FE=6+1=7" size={58} start={k(6, 0.6)} />
      <Svg><Ln m={m} a={A} b={E} color={PURPLE} w={15} start={k(6, 0.12)} /></Svg>
      <Choices x={X} y={300} w={900} green={3} greenT={k(6, 0.75)} start={(i) => k(6, 0.3 + i * 0.03)} />
      <Chime at={k(6, 0.93)} />
    </>
  );
};
void Ratio; void win; void CHIME;
