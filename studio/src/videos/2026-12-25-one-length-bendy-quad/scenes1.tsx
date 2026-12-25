import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A, Ang, B, CH, Cc, Choices, D, GREEN, Lock, MQ, MS, Pulse, Quad, R3, dir, mapLerp, mid, morphP, smooth, MAINP, VARP, VA, VB_, VC, VD, MV, unit } from './geo';
import { AMBER, At, Card, CHIME, Chip, Hl, L, Ln, NEVER, Pg, PURPLE, QBadge, RED, RightMark, Svg, TICK, TexRow, P2, tG, tP, type XY, type Map2 } from './parts';

export const XQ = 830;
export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export const QCard: React.FC<{ x: number; y: number; w: number; size: number; start?: number; hl?: number[]; variant?: boolean }> = ({ x, y, w, size, start = -999, hl = [], variant }) => {
  const f = useCurrentFrame();
  const T = (s: string) => <Tex tex={s} size={size} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {variant ? (
        <>
          <Hl on={hl[0] ?? NEVER}><b>AB = BC</b>, and the angles at <b>B</b> and <b>D</b> are right angles.</Hl> <Hl on={hl[1] ?? NEVER}><b>BD = 10</b>.</Hl> <Hl on={hl[2] ?? NEVER}>What is the area of <b>ABCD</b>?</Hl>
        </>
      ) : (
        <>
          Convex quadrilateral <b>ABCD</b> has <Hl on={hl[0] ?? NEVER}><b>AB = BC</b>,</Hl> <Hl on={hl[1] ?? NEVER}>{T('\\angle ABC=120^\\circ')}, {T('\\angle ADC=60^\\circ')}</Hl> and <Hl on={hl[2] ?? NEVER}><b>BD = 8</b>.</Hl> <Hl on={hl[3] ?? NEVER}>What is the area of <b>ABCD</b>?</Hl>
        </>
      )}
    </div>
  );
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MQ;
  const p0 = L(scene, 0, 0.08), p1 = L(scene, 1, 0.3);
  const k = Math.min(1, Math.max(0, (f - p0) / (p1 - p0)));
  const a = k >= 1 ? 3 * R3 : 3 * R3 + 2 * R3 * Math.sin(Math.PI * k);
  const P = morphP(a);
  const pl = L(scene, 1, 0.35);
  return (
    <>
      <Quad m={m} P={P} tTick={-999} />
      <div style={{ position: 'absolute', left: XQ + 20, top: 200, ...fadeUp(f, L(scene, 0, 0.2)) }}>
        <Chip x={0} y={0} start={-999} end={L(scene, 1, 0)} color={GREEN} solid size={68} inline>same area</Chip>
      </div>
      <QCard x={XQ} y={110} w={1050} size={44} start={L(scene, 1, 0.1)} />
      <Lock m={m} p={B} dx={-100} dy={-60} start={pl} />
      <Lock m={m} p={D} dx={120} dy={-110} start={pl + 8} />
      <Lock m={m} p={mid(B, D)} dx={70} dy={90} start={pl + 16} />
      <Pulse m={m} p={mid(A, B)} color={RED} start={pl + 20} r={20} />
      <Pulse m={m} p={mid(B, Cc)} color={RED} start={pl + 26} r={20} />
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <Quad m={MQ} tTick={L(scene, 0, 0.35)} angs={[L(scene, 1, 0.1), L(scene, 1, 0.6)]} eightAt={L(scene, 2, 0.1)} />
    <Pulse m={MQ} p={mid(A, B)} color={RED} start={L(scene, 0, 0.35)} r={20} />
    <Pulse m={MQ} p={mid(B, Cc)} color={RED} start={L(scene, 0, 0.45)} r={20} />
    <Pulse m={MQ} p={mid(B, D)} color={C.ink} start={L(scene, 2, 0.1)} r={24} />
    <QCard x={XQ} y={110} w={1050} size={44} hl={[L(scene, 0, 0.1), L(scene, 1, 0.1), L(scene, 2, 0.1), L(scene, 2, 0.6)]} />
    <Choices x={XQ} y={450} w={1050} size={52} gap={18} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  return (
    <>
      <Quad m={MQ} trace={L(scene, 0, 0.05)} tTick={-999} />
      <Svg>
        <Ln m={MQ} a={A} b={B} color={RED} w={13} start={L(scene, 0, 0.5)} end={L(scene, 0, 0.5) + 50} draw={10} />
        <Ln m={MQ} a={B} b={Cc} color={RED} w={13} start={L(scene, 0, 0.55)} end={L(scene, 0, 0.55) + 50} draw={10} />
        <Ln m={MQ} a={B} b={D} color={PURPLE} w={14} start={L(scene, 1, 0.1)} end={L(scene, 1, 0.1) + 50} draw={10} />
        <Pg m={MQ} pts={[D, A, B, Cc]} fill="rgba(12,194,129,0.20)" start={L(scene, 1, 0.45)} />
      </Svg>
      <Svg><QBadge x={P2(MQ, [3.1, 3.4])[0]} y={P2(MQ, [3.1, 3.4])[1]} color={C.violet} start={L(scene, 1, 0.55)} size={44} pulse /></Svg>
      <Card x={XQ} y={130} w={900} size={50} start={L(scene, 0, 0.3)} color={RED}>two equal sides meet at <b>B</b></Card>
      <Card x={XQ} y={270} w={900} size={50} start={L(scene, 1, 0.05)} color={C.ink}>the only length: <b>BD = 8</b></Card>
      <Chip x={XQ} y={450} start={L(scene, 1, 0.5)} color={GREEN} solid size={62}>area of ABCD = ?</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Quad m={MQ} />
    <QCard x={XQ} y={110} w={1050} size={44} />
    <Choices x={XQ} y={400} w={1050} size={48} gap={14} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: '1360px 500px' }}><Countdown scene={scene} seconds={5} x={1360} y={840} tick={TICK} /></div>
  </>
);

// ============================================================ sol1-angles
export const Angles: SceneComponent = ({ scene }) => {
  const m = MQ;
  return (
    <>
      <Quad m={m} cd={[48, 0]} />
      <Ang m={m} v={A} a0={dir(A, B)} a1={dir(A, D)} rp={64} color={GREEN} start={L(scene, 0, 0.45)} label="?" ld={110} lsize={60} />
      <Ang m={m} v={Cc} a0={dir(Cc, D)} a1={dir(Cc, B)} rp={64} color={PURPLE} start={L(scene, 0, 0.7)} label="?" ld={110} lsize={60} />
      <TexRow x={XQ} y={110} tex="\angle A+\angle B+\angle C+\angle D=360^\circ" size={56} start={L(scene, 1, 0.3)} />
      <TexRow x={XQ} y={240} tex="120^\circ+60^\circ=180^\circ" size={64} start={L(scene, 2, 0.35)} />
      <TexRow x={XQ} y={380} tex={`${tG('\\angle A')}+${tP('\\angle C')}=360^\\circ-180^\\circ=180^\\circ`} size={56} start={L(scene, 3, 0.2)} box={C.violet} />
    </>
  );
};

/** Small reminder chip kept on screen after sol1-angles. */
export const AC: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => (
  <TexRow x={x} y={y} tex={`${tG('\\angle A')}+${tP('\\angle C')}=180^\\circ`} size={50} start={start} end={end} box={C.violet} />
);
void unit; void VA; void VB_; void VC; void VD; void MV; void MS; void CH; void mapLerp; void smooth; void MAINP; void VARP; void RightMark; void At; void Pg; void Ln; void ease; void AMBER; void NEVER; void Pulse; void RED;
type _U = XY | Map2;
