import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A, Ang, ArcOn, B, Cc, Choices, Fig, Hh, mapLerp, mid, O, Pt, Pulse, R, RV, cen, dir, smooth, uBP, VB, VS, unit } from './geo';
import { AMBER, At, BLUE, Card, CHIME, Chip, Hl, L, Ln, NEVER, Pg, PURPLE, QBadge, RED, RightMark, Svg, TICK, TexRow, P2, GREEN, tG, tP, tR, win, type XY } from './parts';

void RV; void unit; void tG; void tP;
const X = 970;
const sq = (s: string) => `\\dfrac{${s}\\sqrt3}{4}`;

export const QCard: React.FC<{ x: number; y: number; w: number; size: number; start?: number; hl?: number[]; variant?: boolean }> = ({ x, y, w, size, start = -999, hl = [], variant }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.38, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {variant ? (
        <>
          <Hl on={hl[0] ?? NEVER}><b>AB = AC</b>, and the angle at <b>A</b> is a right angle.</Hl> Point <b>P</b> is on the arc <b>BC</b> away from <b>A</b>. <Hl on={hl[1] ?? NEVER}><b>PB = 4</b> and <b>PC = 6</b>.</Hl> <Hl on={hl[2] ?? NEVER}>What is the area of <b>ABPC</b>?</Hl>
        </>
      ) : (
        <>
          <Hl on={hl[0] ?? NEVER}>Equilateral triangle <b>ABC</b> has its corners on a circle.</Hl> <Hl on={hl[1] ?? NEVER}>Point <b>P</b> is on the arc <b>BC</b> away from <b>A</b>.</Hl> <Hl on={hl[2] ?? NEVER}><b>PB = 3</b> and <b>PC = 5</b>.</Hl> <Hl on={hl[3] ?? NEVER}>What is the area of <b>ABPC</b>?</Hl>
        </>
      )}
    </div>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const QMark: React.FC<{ p: XY; m: typeof VB; start: number; color?: string; size?: number; pulse?: boolean }> = ({ p, m, start, color = C.violet, size = 34, pulse }) => {
  const [x, y] = P2(m, p);
  return <Svg><QBadge x={x} y={y} color={color} start={start} size={size} pulse={pulse} /></Svg>;
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x = L(scene, 0, 0.64);
  const c = ease(f, x, 10);
  const pul = 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - x) / 50)) * Math.PI * 3);
  const bpc = cen(B, Pt, Cc);
  return (
    <>
      <Svg>
        <Pg m={VB} pts={[A, B, Cc]} fill="rgba(12,194,129,0.18)" start={L(scene, 0, 0.1)} />
        <Pg m={VB} pts={[B, Pt, Cc]} fill={`rgba(123,97,255,${0.18 * pul})`} start={x} />
      </Svg>
      <Fig m={VB} />
      <QMark p={bpc} m={VB} start={x + 4} pulse />
      <div style={{ position: 'absolute', left: 1020, top: 250, ...fadeUp(f, L(scene, 0, 0.14)) }}>
        <Tex tex={sq('49')} size={150} color={C.ink} />
        <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: c }} viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1={0} y1={0} x2={100 * c} y2={100 * c} stroke={RED} strokeWidth={12} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <line x1={100} y1={0} x2={100 - 100 * c} y2={100 * c} stroke={RED} strokeWidth={12} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <Chip x={1020} y={690} start={x} color={RED} solid size={60}>one piece short!</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [L(scene, 0, 0.35), L(scene, 0, 0.45), L(scene, 0, 0.55), L(scene, 0, 0.65), L(scene, 0, 0.75)];
  return (
    <>
      <Fig m={VB} tTri={L(scene, 0, 0.25)} tP={L(scene, 1, 0.6)} t3={L(scene, 2, 0.45)} t5={L(scene, 2, 0.8)} tOut={L(scene, 3, 0.2)} />
      <ArcOn m={VB} r={R} a0={210} a1={330} color={BLUE} w={18} start={L(scene, 1, 0.12)} end={L(scene, 2, 0.05)} />
      <QCard x={940} y={125} w={940} size={40} start={4} hl={[L(scene, 0, 0.1), L(scene, 1, 0.1), L(scene, 2, 0.1), L(scene, 3, 0.1)]} />
      <Choices x={940} y={480} w={940} start={(i) => sh[i]} size={52} gap={18} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => (
  <>
    <Fig m={VB} gAt={L(scene, 1, 0.1)} pAt={L(scene, 1, 0.55)} />
    <Pulse m={VB} p={mid(B, Pt)} color={PURPLE} start={L(scene, 0, 0.3)} />
    <Pulse m={VB} p={mid(Pt, Cc)} color={PURPLE} start={L(scene, 0, 0.55)} />
    <QMark p={mid(B, Cc)} m={VB} start={L(scene, 0, 0.75)} pulse />
    <Card x={X} y={110} w={900} size={50} start={L(scene, 0, 0.15)} color={PURPLE}>two sides known: <b>3</b> and <b>5</b></Card>
    <Card x={X} y={250} w={900} size={50} start={L(scene, 0, 0.7)} color={C.violet}>the triangle's side <b>BC</b> is unknown</Card>
    <Chip x={X} y={440} start={L(scene, 1, 0.2)} color={GREEN} solid size={52}>triangle ABC</Chip>
    <Chip x={X + 420} y={440} start={L(scene, 1, 0.5)} color={PURPLE} solid size={52}>+ piece BPC</Chip>
    <Chip x={X} y={580} start={L(scene, 1, 0.65)} color={C.ink} size={62}>Area of ABPC = ?</Chip>
  </>
);

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig m={VB} />
    <QCard x={940} y={110} w={940} size={38} />
    <Choices x={940} y={400} w={940} size={48} gap={12} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.55)', transformOrigin: '1620px 560px' }}><Countdown scene={scene} seconds={5} x={1620} y={820} tick={TICK} /></div>
  </>
);

// ============================================================ sol1-plan
export const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.35);
  const hump = Math.sin(Math.PI * smooth(f, a, a + 70));
  const [, pyy] = P2(VB, Pt);
  void pyy;
  return (
    <>
      <Fig m={VB} />
      <Svg>
        <g transform={`translate(0 ${-14 * hump})`}><Pg m={VB} pts={[A, B, Cc]} fill="rgba(12,194,129,0.28)" start={a - 10} /></g>
        <g transform={`translate(0 ${14 * hump})`}><Pg m={VB} pts={[B, Pt, Cc]} fill="rgba(123,97,255,0.28)" start={a - 10} /></g>
        <Ln m={VB} a={B} b={Cc} color={C.ink} w={15} start={L(scene, 0, 0.1)} />
      </Svg>
      <QMark p={mid(B, Cc)} m={VB} start={L(scene, 1, 0.35)} pulse />
      <Ang m={VB} v={Pt} a0={dir(Pt, Cc)} a1={dir(Pt, B)} rp={56} color={AMBER} start={L(scene, 1, 0.5)} />
      <QMark p={[Pt[0] + 0.05, Pt[1] + 1.2]} m={VB} start={L(scene, 1, 0.55)} color={AMBER} size={28} />
      <Card x={X} y={110} w={900} size={50} start={L(scene, 0, 0.2)} color={GREEN}>two triangles: <b>ABC</b> and <b>BPC</b></Card>
      <Card x={X} y={250} w={900} size={50} start={L(scene, 1, 0.1)} color={C.ink}>they share the side <b>BC</b></Card>
      <Card x={X} y={390} w={900} size={50} start={L(scene, 1, 0.55)} color={AMBER}>know the angle at <b>P</b> → find <b>BC</b></Card>
    </>
  );
};

// ============================================================ sol1-angle
export const Angle: SceneComponent = ({ scene }) => {
  const ring = L(scene, 3, 0.15);
  return (
    <>
      <Fig m={VB} />
      {/* L0: 60 at A, bottom arc glows */}
      <Ang m={VB} v={A} a0={dir(A, B)} a1={dir(A, Cc)} rp={62} color={BLUE} start={L(scene, 0, 0.15)} label="60°" ld={110} />
      <ArcOn m={VB} r={R} a0={210} a1={330} color={BLUE} w={18} start={L(scene, 0, 0.45)} end={L(scene, 1, 0.1)} />
      <ArcOn m={VB} r={R} a0={210} a1={330} color={BLUE} w={8} start={L(scene, 1, 0.1)} op={0.6} />
      {/* L1: big arc + angle at P */}
      <ArcOn m={VB} r={R} a0={-30} a1={210} color={AMBER} w={18} start={L(scene, 1, 0.3)} end={ring + 40} />
      <ArcOn m={VB} r={R} a0={-30} a1={210} color={AMBER} w={8} start={ring + 40} op={0.6} />
      <Ang m={VB} v={Pt} a0={dir(Pt, Cc)} a1={dir(Pt, B)} rp={56} color={AMBER} start={L(scene, 1, 0.5)} />
      {/* L3: full ring */}
      <ArcOn m={VB} r={R} a0={210} a1={330} color={BLUE} w={20} start={ring} end={L(scene, 4, 0.05)} />
      <ArcOn m={VB} r={R} a0={-30} a1={210} color={AMBER} w={20} start={ring + 6} end={L(scene, 4, 0.05)} />
      <At m={VB} p={O} start={ring + 14} color={C.violet} size={84}>360°</At>
      <At m={VB} p={Pt} dx={20} dy={-122} start={L(scene, 4, 0.7)} color={AMBER} size={48}>120°</At>
      <TexRow x={X} y={90} tex="\angle A=60^\circ" size={62} start={L(scene, 0, 0.2)} box={BLUE} />
      <TexRow x={X + 470} y={90} tex="\angle P=\;?" size={62} start={L(scene, 1, 0.55)} box={AMBER} />
      <TexRow x={X} y={220} tex="\text{angle}=\dfrac12\cdot\text{arc}" size={56} start={L(scene, 2, 0.45)} />
      <TexRow x={X} y={360} tex="\angle A+\angle P=\dfrac12\cdot360^\circ" size={56} start={L(scene, 3, 0.55)} />
      <TexRow x={X} y={500} tex="=180^\circ" size={62} start={L(scene, 4, 0.1)} color="#6a4de0" />
      <TexRow x={X} y={610} tex="\angle P=180^\circ-60^\circ=120^\circ" size={62} start={L(scene, 4, 0.55)} box={AMBER} />
    </>
  );
};

// ============================================================ sol1-side
const Inset: React.FC<{ s2: number; s3: number; end?: number }> = ({ s2, s3, end }) => {
  const f = useCurrentFrame();
  const o = win(f, s2, end);
  const o3 = win(f, s3, end);
  if (o <= 0) return null;
  const tt = (x: number, y: number, t: string, c = C.ink, sz = 40, op = o) => <text x={x} y={y} fontSize={sz} fontWeight={900} fill={c} opacity={op} textAnchor="middle">{t}</text>;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <polygon points="1720,350 1858,350 1720,112" fill="rgba(51,51,51,0.04)" stroke="#9aa3b2" strokeWidth={4} strokeDasharray="10 8" opacity={o} />
        <polygon points="1583,350 1720,350 1720,112" fill="rgba(123,97,255,0.22)" stroke={PURPLE} strokeWidth={7} strokeLinejoin="round" opacity={o} />
        <polyline points="1698,350 1698,328 1720,328" fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />
        <line x1={1583} y1={350} x2={1858} y2={350} stroke={C.ink} strokeWidth={6} opacity={o} />
        <line x1={1583} y1={350} x2={1720} y2={112} stroke={C.ink} strokeWidth={6} opacity={o} />
        <line x1={1858} y1={350} x2={1720} y2={112} stroke="#9aa3b2" strokeWidth={4} opacity={o} />
        {tt(1625, 215, '5', PURPLE, 44)}
        {tt(1840, 215, '5', C.muted, 40)}
        {tt(1752, 405, '5', C.muted, 36)}
        {tt(1630, 335, '60°', AMBER, 30)}
        {tt(1651, 392, '5/2', PURPLE, 38, o3)}
      </svg>
      <div style={{ position: 'absolute', left: 1728, top: 205, opacity: o3 }}><Tex tex="\dfrac{5\sqrt3}{2}" size={34} color={PURPLE} /></div>
    </>
  );
};

export const Side: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mapLerp(VB, VS, smooth(f, L(scene, 0, 0.02), L(scene, 0, 0.02) + 30));
  const u = uBP;
  const dd: XY = [-u[0], -u[1]];
  const hc = unit(Hh, Cc);
  return (
    <>
      <Fig m={m} noNums pd={[-54, 6]} />
      <At m={m} p={mid(B, Pt)} dx={-46} dy={20} start={-999} size={58} color={PURPLE}>3</At>
      <At m={m} p={mid(Pt, Cc)} dx={20} dy={34} start={-999} size={58} color={PURPLE}>5</At>
      <Svg>
        <Pg m={m} pts={[B, Hh, Cc]} fill="rgba(245,165,36,0.2)" start={L(scene, 5, 0.1)} />
        <Ln m={m} a={Pt} b={Hh} color={C.ink} w={7} dash="14 10" start={L(scene, 0, 0.25)} />
        <Ln m={m} a={Cc} b={Hh} color={AMBER} w={10} start={L(scene, 0, 0.6)} />
        <Ln m={m} a={B} b={Hh} color={AMBER} w={14} start={L(scene, 4, 0.2)} end={L(scene, 5, 0.1)} op={0.8} />
        <Ln m={m} a={B} b={Cc} color={C.ink} w={14} start={L(scene, 5, 0.3)} />
      </Svg>
      <Svg><RightMark m={m} start={L(scene, 0, 0.75)} at={Hh} d1={dd} d2={hc} size={30} /></Svg>
      <At m={m} p={Hh} dx={44} dy={-4} start={L(scene, 0, 0.4)} size={54}>H</At>
      <Ang m={m} v={Pt} a0={dir(Pt, Cc)} a1={dir(Pt, B)} rp={46} color={AMBER} start={-999} />
      <Ang m={m} v={Pt} a0={dir(Pt, Hh)} a1={dir(Pt, Cc)} rp={40} color={GREEN} w={8} start={L(scene, 1, 0.35)} label="60°" lsize={42} ld={88} />
      <At m={m} p={mid(Pt, Hh)} dx={-50} dy={24} start={L(scene, 3, 0.2)} color={PURPLE} size={48}>5/2</At>
      <At m={m} p={mid(Cc, Hh)} dx={110} dy={-4} start={L(scene, 3, 0.55)} color={PURPLE} size={48}><Tex tex="\dfrac{5\sqrt3}{2}" size={48} color={PURPLE} /></At>
      <At m={m} p={mid(B, Hh)} dx={-6} dy={-80} start={L(scene, 4, 0.35)} end={L(scene, 5, 0.2)} color="#d98a0b" size={46}>11/2</At>
      {f < L(scene, 6, 0.45) && <QMark p={mid(B, Cc)} m={m} start={-999} />}
      <At m={m} p={mid(B, Cc)} dy={-34} start={L(scene, 6, 0.55)} color={C.violet} size={64}>7</At>
      <TexRow x={X} y={90} tex="180^\circ-120^\circ=60^\circ" size={52} start={L(scene, 1, 0.1)} end={L(scene, 5, 0)} />
      <Inset s2={L(scene, 2, 0.15)} s3={L(scene, 3, 0.25)} end={L(scene, 5, 0)} />
      <TexRow x={X} y={190} tex="5^2-\left(\dfrac52\right)^2=\dfrac{75}{4}" size={48} start={L(scene, 3, 0.45)} end={L(scene, 5, 0)} />
      <TexRow x={X} y={320} tex="CH=\dfrac{5\sqrt3}{2}" size={54} start={L(scene, 3, 0.7)} color="#6a4de0" end={L(scene, 5, 0)} />
      <TexRow x={X} y={495} tex="3+\dfrac52=\dfrac{11}{2}" size={54} start={L(scene, 4, 0.4)} color="#d98a0b" end={L(scene, 5, 0)} />
      <TexRow x={X} y={100} tex="BC^2=\left(\dfrac{11}{2}\right)^2+\left(\dfrac{5\sqrt3}{2}\right)^2" size={44} start={L(scene, 5, 0.1)} />
      <TexRow x={X} y={280} tex="BC^2=\dfrac{121}{4}+\dfrac{75}{4}" size={52} start={L(scene, 5, 0.55)} />
      <TexRow x={X} y={430} tex="=\dfrac{196}{4}=49" size={54} start={L(scene, 6, 0.1)} />
      <TexRow x={X} y={580} tex="BC=7" size={66} start={L(scene, 6, 0.5)} box={GREEN} />
    </>
  );
};

// ============================================================ sol1-area
export const Area: SceneComponent = ({ scene }) => {
  const m = VS;
  const u = uBP;
  const dd: XY = [-u[0], -u[1]];
  const hc = unit(Hh, Cc);
  const chimeAt = scene.lines[5].from + scene.lines[5].frames;
  return (
    <>
      <Fig m={m} noNums pd={[-54, 6]} gAt={L(scene, 0, 0.1)} pAt={L(scene, 2, 0.1)} />
      <At m={m} p={mid(B, Pt)} dx={-46} dy={20} start={-999} size={58} color={PURPLE}>3</At>
      <At m={m} p={mid(Pt, Cc)} dx={20} dy={34} start={-999} size={58} color={PURPLE}>5</At>
      <Svg>
        <Ln m={m} a={Pt} b={Hh} color={C.ink} w={7} dash="14 10" start={-999} />
        <Ln m={m} a={Cc} b={Hh} color={AMBER} w={10} start={-999} />
        <Ln m={m} a={A} b={B} color={GREEN} w={13} start={L(scene, 0, 0.3)} end={L(scene, 2, 0.1)} />
        <Ln m={m} a={B} b={Cc} color={GREEN} w={13} start={L(scene, 0, 0.4)} end={L(scene, 2, 0.1)} />
        <Ln m={m} a={Cc} b={A} color={GREEN} w={13} start={L(scene, 0, 0.5)} end={L(scene, 2, 0.1)} />
        <Ln m={m} a={B} b={Pt} color={PURPLE} w={14} start={L(scene, 2, 0.2)} />
        <Ln m={m} a={Cc} b={Hh} color={C.ink} w={13} start={L(scene, 2, 0.5)} />
      </Svg>
      <Svg><RightMark m={m} start={-999} at={Hh} d1={dd} d2={hc} size={30} /></Svg>
      <At m={m} p={Hh} dx={44} dy={-4} start={-999} size={54}>H</At>
      <At m={m} p={mid(B, Cc)} dy={-34} start={L(scene, 1, 0.1)} color={C.violet} size={60}>7</At>
      <At m={m} p={mid(Cc, Hh)} dx={110} dy={-4} start={L(scene, 2, 0.6)} color={PURPLE} size={48}><Tex tex="\dfrac{5\sqrt3}{2}" size={48} color={PURPLE} /></At>
      <TexRow x={X} y={85} tex={`\\text{Area}=\\dfrac{\\sqrt3}{4}\\cdot\\text{side}^2`} size={54} start={L(scene, 0, 0.35)} end={L(scene, 2, 0)} />
      <TexRow x={X} y={255} tex={`\\dfrac{\\sqrt3}{4}\\cdot49=${sq('49')}`} size={54} start={L(scene, 1, 0.4)} end={L(scene, 2, 0)} box={GREEN} />
      <Chip x={1590} y={290} start={L(scene, 1, 0.75)} end={L(scene, 2, 0)} color={RED} solid size={42}>not done!</Chip>
      <TexRow x={X} y={90} tex={`\\dfrac12\\cdot3\\cdot\\dfrac{5\\sqrt3}{2}=${sq('15')}`} size={52} start={L(scene, 3, 0.45)} box={PURPLE} />
      <TexRow x={X} y={290} tex={`${sq('49')}+${sq('15')}=${sq('64')}`} size={48} start={L(scene, 4, 0.5)} />
      <TexRow x={X} y={430} tex="=16\sqrt3" size={78} start={L(scene, 5, 0.25)} color="#0a9a66" />
      <Choices x={X} y={560} w={910} size={44} gap={14} green={2} greenT={L(scene, 5, 0.6)} />
      <Chime at={chimeAt} />
    </>
  );
};

void tR; void Hl;
