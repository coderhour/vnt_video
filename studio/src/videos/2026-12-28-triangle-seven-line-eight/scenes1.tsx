import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A, Ang, ArcOn, B, Choices, Cp, D, F, Fig, G, GOOD, Pulse, R, TEAL, VB, cen, dir, mid, O, smooth, unit } from './geo';
const lerp = (a: XY, b: XY, t: number): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
import { AMBER, At, BLUE, Card, CHIME, Chip, Hl, Hatch, Ln, NEVER, P2, Parts, Pg, PURPLE, QBadge, RED, RightMark, Svg, TICK, TexRow, lineEnd, tG, win, wf, type Map2, type XY } from './parts';

export const X = 970;
export const sq = (s: string) => `\\dfrac{${s}\\sqrt3}{4}`;

export const QCard: React.FC<{ x: number; y: number; w: number; size: number; start?: number; hl?: number[]; variant?: boolean }> = ({ x, y, w, size, start = -999, hl = [], variant }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.38, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {variant ? (
        <>
          <Hl on={hl[0] ?? NEVER}><b>A, B, C, D</b> on a circle,</Hl> <Hl on={hl[1] ?? NEVER}><b>AB = AD</b>,</Hl><br /><Hl on={hl[1] ?? NEVER}><b>∠A = 90°</b>,</Hl> <Hl on={hl[2] ?? NEVER}><b>AC = 6</b>.</Hl><br /><Hl on={hl[3] ?? NEVER}>Area of <b>ABCD</b> = ?</Hl>
        </>
      ) : (
        <>
          <Hl on={hl[0] ?? NEVER}>Equilateral triangle <b>ABD</b> with side <b>7</b> is inscribed in a circle.</Hl> <Hl on={hl[1] ?? NEVER}>Point <b>C</b> is on arc <b>BD</b>, which does not contain <b>A</b>,</Hl> <Hl on={hl[2] ?? NEVER}>and <b>AC = 8</b>.</Hl> <Hl on={hl[3] ?? NEVER}>What is the area of quadrilateral <b>ABCD</b>?</Hl>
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

export const QMark: React.FC<{ p: XY; m: Map2; start: number; color?: string; size?: number; pulse?: boolean }> = ({ p, m, start, color = C.violet, size = 34, pulse }) => {
  const [x, y] = P2(m, p);
  return <Svg><QBadge x={x} y={y} color={color} start={start} size={size} pulse={pulse} /></Svg>;
};

/** Small countdown ring tucked into the free corner next to the figure (the question card stays on screen). */
export const CornerRing: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.45)', transformOrigin: '0 0' }}>
    <Countdown scene={scene} seconds={5} x={1870} y={1741} tick={TICK} label="" />
  </div>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tShow = wf(scene, 0, 'forty nine');
  const x = wf(scene, 0, 'one piece');
  const c = ease(f, x, 10);
  const pul = 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - x) / 50)) * Math.PI * 3);
  return (
    <>
      <Svg>
        <Pg m={VB} pts={[A, B, D]} fill="rgba(12,194,129,0.18)" start={wf(scene, 0, 'tempting')} />
        <Pg m={VB} pts={[B, Cp, D]} fill={`rgba(123,97,255,${0.18 * pul})`} start={x} />
      </Svg>
      <Fig m={VB} />
      <QMark p={cen(B, Cp, D)} m={VB} start={x + 4} pulse />
      <div style={{ position: 'absolute', left: 1020, top: 250, ...fadeUp(f, tShow) }}>
        <Tex tex={sq('49')} size={150} color={C.ink} />
        <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: c }} viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1={0} y1={0} x2={100 * c} y2={100 * c} stroke={RED} strokeWidth={12} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <line x1={100} y1={0} x2={100 - 100 * c} y2={100 * c} stroke={RED} strokeWidth={12} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <Chip x={1020} y={690} start={wf(scene, 0, 'piece')} color={RED} solid size={60}>one piece short!</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [6, 10, 14, 18, 22];
  return (
    <>
      <Fig m={VB} tTri={wf(scene, 0, 'equilateral')} t7={wf(scene, 0, 'seven')} tC={wf(scene, 1, 'point')} tAC={wf(scene, 2, 'the length')} t8={wf(scene, 2, 'eight')} tOut={wf(scene, 3, 'four sided')} />
      <ArcOn m={VB} r={R} a0={210} a1={330} color={BLUE} w={18} start={wf(scene, 1, 'away')} end={wf(scene, 2, 'the length')} />
      <Ln m={VB} a={A} b={Cp} color={AMBER} w={12} start={wf(scene, 2, 'the length')} end={wf(scene, 3, 'what')} />
      <QCard x={940} y={100} w={940} size={48} start={4} hl={[wf(scene, 0, 'equilateral'), wf(scene, 1, 'point'), wf(scene, 2, 'the length'), wf(scene, 3, 'what')]} />
      <Choices x={940} y={500} w={940} start={(i) => sh[i]} size={48} gap={16} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const t7 = wf(scene, 0, 'seven');
  const t8 = wf(scene, 0, 'eight');
  const tCB = wf(scene, 0, 'c b', 0, 0, 0);
  const tCD = wf(scene, 0, 'c d');
  return (
    <>
      <Fig m={VB} gAt={wf(scene, 1, 'triangle')} pAt={wf(scene, 1, 'piece')} />
      <Pulse m={VB} p={mid(A, B)} color={C.violet} start={t7} />
      <Pulse m={VB} p={mid(A, D)} color={C.violet} start={t7 + 6} />
      <Pulse m={VB} p={mid(A, Cp)} color={C.violet} start={t8} />
      <QMark p={mid(B, Cp)} m={VB} start={tCB} pulse />
      <QMark p={mid(Cp, D)} m={VB} start={tCD} pulse />
      <QCard x={940} y={100} w={940} size={48} hl={[t7, NEVER, t8, wf(scene, 1, 'whole')]} />
      <Choices x={940} y={500} w={940} size={48} gap={16} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig m={VB} />
    <QCard x={940} y={100} w={940} size={48} />
    <Choices x={940} y={500} w={940} size={48} gap={16} />
    <CornerRing scene={scene} />
  </>
);

// ============================================================ sol1-plan
export const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'two triangles');
  const tAC = wf(scene, 0, 'a c');
  const hump = Math.sin(Math.PI * smooth(f, a, a + 70));
  const fadeBD = 1 - 0.8 * ease(f, tAC, 14);
  const t7 = wf(scene, 1, 'seven');
  const t8 = wf(scene, 1, 'eight');
  const tAng = wf(scene, 1, 'angles');
  return (
    <>
      <Fig m={VB} bd={fadeBD} noAC />
      <Svg>
        <g transform={`translate(${-10 * hump} ${-8 * hump})`}><Pg m={VB} pts={[A, B, Cp]} fill="rgba(245,165,36,0.30)" start={a} /></g>
        <g transform={`translate(${10 * hump} ${8 * hump})`}><Pg m={VB} pts={[A, Cp, D]} fill="rgba(20,184,166,0.30)" start={a} /></g>
        <Ln m={VB} a={A} b={Cp} color={C.ink} w={15} start={tAC} draw={16} />
      </Svg>
      <At m={VB} p={mid(A, Cp)} dx={46} dy={-10} start={-999} size={58} color={C.violet}>8</At>
      <At m={VB} p={mid(A, B)} dx={-44} dy={-26} start={-999} size={58} color={C.violet}>7</At>
      <At m={VB} p={mid(A, D)} dx={44} dy={-26} start={-999} size={58} color={C.violet}>7</At>
      <Pulse m={VB} p={mid(A, B)} color={AMBER} start={t7} />
      <Pulse m={VB} p={mid(A, D)} color={TEAL} start={t7 + 8} />
      <Pulse m={VB} p={mid(A, Cp)} color={C.violet} start={t8} />
      <Ang m={VB} v={Cp} a0={dir(Cp, A)} a1={dir(Cp, B)} rp={60} color={AMBER} start={tAng} label="?" ld={96} />
      <Ang m={VB} v={Cp} a0={dir(Cp, D)} a1={dir(Cp, A)} rp={60} color={TEAL} start={tAng + 8} label="?" ld={96} />
      <Card x={X} y={110} w={900} size={50} start={a} color={C.ink}>two triangles: <b style={{ color: '#d98a0b' }}>ABC</b> and <b style={{ color: TEAL }}>ACD</b></Card>
      <Card x={X} y={250} w={900} size={50} start={t7 - 12} color={C.violet}>each has sides <b>7</b> and <b>8</b></Card>
      <Card x={X} y={390} w={900} size={50} start={tAng - 12} color={AMBER}>find the two angles at <b>C</b></Card>
    </>
  );
};

// ============================================================ sol1-angle
export const Angle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = wf(scene, 1, 'arc a b');
  const t60a = wf(scene, 2, 'sixty');
  const a3 = wf(scene, 3, 'the other');
  const t60b = wf(scene, 3, 'sixty');
  const flash = win(f, wf(scene, 2, 'equilateral'), wf(scene, 2, 'equilateral') + 45);
  // inset: a little circle, an inscribed angle and its arc
  const ic: XY = [1640, 330];
  const ir = 105;
  const pt = (a: number): XY => [ic[0] + ir * Math.cos((a * Math.PI) / 180), ic[1] - ir * Math.sin((a * Math.PI) / 180)];
  const v = pt(250), p = pt(60), q = pt(130);
  const tIn = wf(scene, 0, 'half');
  return (
    <>
      <Svg>
        <Pg m={VB} pts={[A, B, D]} fill={`rgba(12,194,129,${0.3 * flash})`} start={-999} />
      </Svg>
      <Fig m={VB} />
      {/* L0: inset */}
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(scene, 0, 'corner') - 8, 10) }} width={1920} height={1080}>
        <circle cx={ic[0]} cy={ic[1]} r={ir} fill="none" stroke="#9aa3b2" strokeWidth={6} />
        <path d={`M${p[0]} ${p[1]} A${ir} ${ir} 0 0 0 ${q[0]} ${q[1]}`} fill="none" stroke={AMBER} strokeWidth={16} strokeLinecap="round" opacity={ease(f, tIn, 10)} />
        <polyline points={`${p.join(',')} ${v.join(',')} ${q.join(',')}`} fill="none" stroke={BLUE} strokeWidth={8} strokeLinejoin="round" opacity={ease(f, wf(scene, 0, 'corner'), 10)} />
        <circle cx={v[0]} cy={v[1]} r={9} fill={C.ink} />
      </svg>
      {/* L1: arc AB, angle at D and at C */}
      <ArcOn m={VB} r={R} a0={90} a1={210} color={BLUE} w={18} start={a1} end={a1 + 80} />
      <ArcOn m={VB} r={R} a0={90} a1={210} color={BLUE} w={8} start={a1 + 80} op={0.6} />
      <Ang m={VB} v={D} a0={dir(D, A)} a1={dir(D, B)} rp={60} color={BLUE} start={wf(scene, 1, 'd', 0, 0, 0)} label={f >= t60a ? '60°' : undefined} ld={104} />
      <Ang m={VB} v={Cp} a0={dir(Cp, A)} a1={dir(Cp, B)} rp={60} color={BLUE} start={wf(scene, 1, 'c')} label={f >= t60a ? '60°' : undefined} ld={104} />
      {/* L3: arc AD, angle at B and at C */}
      <ArcOn m={VB} r={R} a0={-30} a1={90} color={AMBER} w={18} start={a3} end={a3 + 80} />
      <ArcOn m={VB} r={R} a0={-30} a1={90} color={AMBER} w={8} start={a3 + 80} op={0.6} />
      <Ang m={VB} v={B} a0={dir(B, D)} a1={dir(B, A)} rp={60} color={AMBER} start={wf(scene, 3, 'b')} label={f >= t60b ? '60°' : undefined} ld={104} />
      <Ang m={VB} v={Cp} a0={dir(Cp, D)} a1={dir(Cp, A)} rp={88} color={AMBER} start={wf(scene, 3, 'c')} label={f >= t60b ? '60°' : undefined} ld={132} />
      <TexRow x={X} y={90} tex="\text{angle}=\dfrac12\cdot\text{arc}" size={60} start={tIn} />
      <TexRow x={X} y={470} tex="\angle ADB=\angle ACB" size={60} start={wf(scene, 1, 'equal')} end={t60a} box={BLUE} />
      <TexRow x={X} y={470} tex="\angle ADB=\angle ACB=60^\circ" size={60} start={t60a} box={BLUE} />
      <TexRow x={X} y={600} tex="\angle ABD=\angle ACD=60^\circ" size={60} start={t60b} box={AMBER} />
    </>
  );
};

// ============================================================ sol1-left
const HalfInset: React.FC<{ s2: number; s3: number; end?: number }> = ({ s2, s3, end }) => {
  const f = useCurrentFrame();
  const o = win(f, s2, end);
  if (o <= 0) return null;
  const o3 = win(f, s3, end);
  const tt = (x: number, y: number, t: string, c = C.ink, op = o) => <text x={x} y={y} fontSize={48} fontWeight={900} fill={c} opacity={op} textAnchor="middle">{t}</text>;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <polygon points="1540,590 1840,590 1690,330" fill="rgba(51,51,51,0.04)" stroke="#9aa3b2" strokeWidth={5} strokeDasharray="10 8" opacity={o} />
      <polygon points="1540,590 1690,590 1690,330" fill="rgba(245,165,36,0.25)" stroke={AMBER} strokeWidth={8} strokeLinejoin="round" opacity={o} />
      <polyline points="1668,590 1668,568 1690,568" fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />
      <line x1={1540} y1={590} x2={1840} y2={590} stroke={C.ink} strokeWidth={6} opacity={o} />
      <line x1={1840} y1={590} x2={1690} y2={330} stroke="#9aa3b2" strokeWidth={5} opacity={o} />
      <line x1={1540} y1={590} x2={1690} y2={330} stroke={C.ink} strokeWidth={6} opacity={o} />
      {tt(1500, 460, '8', C.violet)}
      {tt(1615, 652, '4', GOOD, o3)}
      {tt(1765, 652, '4', C.muted, o3)}
    </svg>
  );
};

export const Left: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = VB;
  const tExt = wf(scene, 0, 'extend');
  const tHt = wf(scene, 0, 'drop');
  const tF = wf(scene, 0, 'f');
  const tTri = wf(scene, 1, 'triangle');
  const tHalf = wf(scene, 1, 'half');
  const t4 = wf(scene, 2, 'four');
  const tPy = wf(scene, 2, 'pythagoras');
  const tH = wf(scene, 2, 'four root three');
  const tThin = wf(scene, 3, 'thin');
  const tSeven = wf(scene, 3, 'seven squared');
  const t49 = wf(scene, 3, 'forty nine');
  const tHsq = wf(scene, 3, 'height squared');
  const t48 = wf(scene, 3, 'forty eight');
  const tOne = wf(scene, 4, 'one');
  const tBF = wf(scene, 4, 'one away');
  const tMinus = wf(scene, 4, 'four minus one');
  const t3 = wf(scene, 4, 'three');
  const fd = unit(F, Cp);
  const fa = unit(F, A);
  const bf = P2(m, mid(B, F));
  return (
    <>
      <Svg>
        <Pg m={m} pts={[A, Cp, D]} fill="rgba(20,184,166,0.10)" start={-999} />
        <Pg m={m} pts={[A, F, Cp]} fill="rgba(245,165,36,0.20)" start={tTri} />
        <Pg m={m} pts={[A, F, B]} fill="rgba(123,97,255,0.30)" start={tThin} end={tOne - 4} />
      </Svg>
      <Fig m={m} bd={0.25} n3={t3} bl={[-24, 52]} ab7={[50, 12]} />
      <Svg>
        <Ln m={m} a={A} b={Cp} color={C.ink} w={9} start={-999} />
        <Ln m={m} a={B} b={F} color={C.ink} w={7} dash="14 10" start={tExt} draw={14} />
        <Ln m={m} a={A} b={F} color={AMBER} w={11} start={tHt} draw={16} />
        <Ln m={m} a={F} b={Cp} color={AMBER} w={11} start={tTri} draw={14} end={t3} op={0.85} />
        <Ln m={m} a={B} b={F} color={C.violet} w={14} start={tBF} />
      </Svg>
      <Svg><RightMark m={m} start={tF} at={F} d1={fd} d2={fa} size={30} /></Svg>
      <At m={m} p={F} dx={-26} dy={-44} start={tF} size={54}>F</At>
      <At m={m} p={mid(A, F)} dx={-98} dy={-34} start={tH} size={50} color="#6a4de0"><Tex tex="4\sqrt3" size={50} color="#6a4de0" /></At>
      <At m={m} p={mid(Cp, F)} dx={-27} dy={35} start={t4} end={t3 - 6} size={58} color={GOOD}>4</At>
      {/* 1 on BF: outside with a leader */}
      <Svg>
        <line x1={bf[0]} y1={bf[1]} x2={bf[0] - 36} y2={bf[1] + 22} stroke={C.violet} strokeWidth={4} opacity={ease(f, tBF, 8)} />
      </Svg>
      <div style={{ position: 'absolute', left: bf[0] - 66, top: bf[1] + 36, transform: 'translate(-50%,-50%)', fontSize: 58, fontWeight: 900, color: C.violet, opacity: ease(f, tBF, 8), textShadow: `0 0 6px ${C.bg}, 0 0 6px ${C.bg}` }}>1</div>
      <HalfInset s2={tHalf - 6} s3={t4} end={tThin} />
      <TexRow x={X} y={90} tex="\text{height}^2=8^2-4^2" size={56} start={tPy} end={tThin} />
      <Parts x={X} y={190} size={60} parts={[['=48', tPy + 30], ['\\;\\Rightarrow\\;\\text{height}=4\\sqrt3', tH]]} end={tThin} color="#6a4de0" />
      <Parts x={X} y={90} size={60} parts={[['7^2', tSeven], ['=49', t49]]} />
      <Parts x={X} y={190} size={60} parts={[['(4\\sqrt3)^2', tHsq], ['=48', t48]]} />
      <Parts x={X} y={300} size={62} parts={[['49-48=', tOne - 6], ['1', tOne]]} box={C.violet} />
      <Parts x={X} y={440} size={62} parts={[['4-1=', tMinus], ['3', t3]]} box={GOOD} />
    </>
  );
};

// ============================================================ sol1-right
export const Right: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = VB;
  const tTri = wf(scene, 0, 'other side');
  const tE = wf(scene, 0, 'eight');
  const tS = wf(scene, 0, 'seven');
  const tSix = wf(scene, 0, 'sixty');
  const tH = wf(scene, 0, 'height');
  const tSame = wf(scene, 0, 'the same');
  const tG = wf(scene, 1, 'g');
  const tOne = wf(scene, 1, 'one away');
  const tEither = wf(scene, 1, 'either');
  const t3 = wf(scene, 1, 'three');
  const t5 = wf(scene, 1, 'five');
  const g2 = wf(scene, 2, 'two triangles');
  const t90 = wf(scene, 4, 'ninety');
  const g4 = wf(scene, 4, 'equal');
  const tBut = wf(scene, 4, 'but');
  const tRight = wf(scene, 4, 'right angle');
  const tFour = wf(scene, 5, 'four');
  const tPlus = wf(scene, 5, 'plus one');
  const tFive = wf(scene, 5, 'five');
  const tOpen = wf(scene, 3, 'open');
  const tWhole = wf(scene, 3, 'whole circle');
  const tAdd = wf(scene, 3, 'add');
  const t180 = wf(scene, 3, 'one hundred eighty');
  const gd = unit(G, Cp);
  const ga = unit(G, A);
  const fd = unit(F, Cp);
  const fa = unit(F, A);
  const tC = dir(O, Cp) < 0 ? dir(O, Cp) + 360 : dir(O, Cp);
  const pul = Math.sin(Math.PI * smooth(f, tRight, tRight + 30));
  // mirror-image ghost inset (a kite, symmetric about AC)
  const kA: XY = [1670, 300], kC: XY = [1670, 570], kB: XY = [1550, 460], kD: XY = [1790, 460];
  const corner = (v: XY, p1: XY, p2: XY, r = 58) => { const u1 = unit(v, p1), u2 = unit(v, p2); return `M${v[0] + r * u1[0]} ${v[1] + r * u1[1]} A${r} ${r} 0 0 ${u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0} ${v[0] + r * u2[0]} ${v[1] + r * u2[1]}`; };
  return (
    <>
      <Svg>
        <Pg m={m} pts={[A, Cp, D]} fill="rgba(20,184,166,0.22)" start={tTri} />
        <Pg m={m} pts={[A, Cp, G]} fill="rgba(20,184,166,0.15)" start={-999} />
      </Svg>
      <Fig m={m} bd={0.25} n3={-999} n5={tFive} bl={[-24, 52]} ab7={[50, 12]} />
      <Svg>
        <Ln m={m} a={A} b={Cp} color={TEAL} w={11} start={tTri} />
        <Ln m={m} a={Cp} b={D} color={TEAL} w={11} start={tTri} />
        <Ln m={m} a={D} b={A} color={TEAL} w={11} start={tTri} />
        <Ln m={m} a={A} b={G} color={AMBER} w={11} start={tH} draw={16} />
        {/* F construction comes back for the right-angle pulse */}
        <Ln m={m} a={B} b={F} color={C.ink} w={5} dash="14 10" start={tBut} op={0.6} />
        <Ln m={m} a={A} b={F} color={AMBER} w={7} start={tBut} op={0.5} />
        <Ln m={m} a={G} b={D} color={C.violet} w={14} start={tPlus} />
      </Svg>
      <Svg><RightMark m={m} start={wf(scene, 1, 'lands')} at={G} d1={gd} d2={ga} size={30} /></Svg>
      <At m={m} p={G} dx={-12} dy={40} start={tG} size={54}>G</At>
      <Ang m={m} v={Cp} a0={dir(Cp, D)} a1={dir(Cp, A)} rp={58} color={TEAL} start={tSix} label="60°" ld={102} />
      <At m={m} p={lerp(A, G, 0.7)} dx={-82} dy={10} start={tSame} end={g2} size={50} color="#6a4de0"><Tex tex="4\sqrt3" size={50} color="#6a4de0" /></At>
      <Pulse m={m} p={mid(A, Cp)} color={C.violet} start={tE} />
      <Pulse m={m} p={mid(A, D)} color={C.violet} start={tS} />
      <Svg><RightMark m={m} start={tBut} at={F} d1={fd} d2={fa} size={30 + 8 * pul} color={RED} /></Svg>
      <At m={m} p={F} dx={-26} dy={-44} start={tBut} size={54}>F</At>
      <At m={m} p={mid(G, D)} dx={16} dy={39} start={tPlus} size={58} color={C.violet}>1</At>
      {/* ghost: what if CD = 3? */}
      <Svg>
        <polygon points={[kA, kB, kC].map((q) => q.join(',')).join(' ')} fill="rgba(245,165,36,0.22)" stroke={AMBER} strokeWidth={6} strokeLinejoin="round" opacity={win(f, g2, tFour - 6)} />
        <polygon points={[kA, kD, kC].map((q) => q.join(',')).join(' ')} fill="rgba(20,184,166,0.22)" stroke={TEAL} strokeWidth={6} strokeLinejoin="round" opacity={win(f, g2 + 8, tFour - 6)} />
        <g opacity={win(f, wf(scene, 2, 'equal'), tFour - 6)}>
          <path d={corner(kB, kA, kC)} fill="none" stroke={C.red} strokeWidth={8} />
          <path d={corner(kD, kA, kC)} fill="none" stroke={C.red} strokeWidth={8} />
        </g>
      </Svg>
      <At m={{ ox: 0, oy: 0, s: 1 }} p={[1505, -460]} start={g2} end={tFour - 6} size={48} color={C.ink}>B</At>
      <At m={{ ox: 0, oy: 0, s: 1 }} p={[1835, -460]} start={g2} end={tFour - 6} size={48} color={C.ink}>D</At>
      <Chip x={X} y={440} start={tEither} end={g2} color={C.violet} size={52}>CD = <b>3</b> or <b>5</b>?</Chip>
      <Chip x={X} y={450} start={g2} end={tFour - 6} color={RED} size={52}>what if CD = 3?</Chip>
      <Parts x={X} y={110} size={60} parts={[['GD=', tOne - 6], ['1', tOne]]} end={tEither} />
      <Parts x={X} y={110} size={56} parts={[['\\angle B+\\angle D=\\dfrac12\\cdot360^\\circ', tAdd]]} end={g4} />
      <Parts x={X} y={250} size={64} parts={[['=180^\\circ', t180]]} color="#6a4de0" end={g4} />
      <At m={{ ox: 0, oy: 0, s: 1 }} p={[1550, -560]} start={t90} end={tFour - 6} size={48} color={RED}>90°</At>
      <At m={{ ox: 0, oy: 0, s: 1 }} p={[1790, -560]} start={t90} end={tFour - 6} size={48} color={RED}>90°</At>
      <Parts x={X} y={110} size={64} parts={[['4+1=', tFour], ['5', tPlus + 12]]} box={GOOD} />
      <Chip x={X + 500} y={100} start={wf(scene, 5, 'not')} color={RED} solid size={50}>not 3</Chip>
      {/* arcs for the angles at B and D */}
      <ArcOn m={m} r={R} a0={tC} a1={450} color={BLUE} w={18} start={tOpen} end={t180 + 60} />
      <ArcOn m={m} r={R} a0={90} a1={tC} color={AMBER} w={18} start={tOpen + 6} end={t180 + 60} />
      <Ang m={m} v={B} a0={dir(B, Cp)} a1={dir(B, A)} rp={56} color={BLUE} start={tOpen} end={t180 + 60} />
      <Ang m={m} v={D} a0={dir(D, A)} a1={dir(D, Cp)} rp={56} color={AMBER} start={tOpen + 6} end={t180 + 60} />
      <At m={m} p={O} dy={120} start={tWhole} end={t180 + 60} color={C.violet} size={84}>360°</At>
    </>
  );
};

// ============================================================ sol1-area
export const Area: SceneComponent = ({ scene }) => {
  const m = VB;
  const tBoth = wf(scene, 0, 'both');
  const tHt = wf(scene, 0, 'height');
  const tB3 = wf(scene, 0, 'three');
  const tB5 = wf(scene, 0, 'five');
  const hf = wf(scene, 1, 'half');
  const tx = wf(scene, 1, 'times');
  const s6 = wf(scene, 1, 'six root three');
  const h2 = wf(scene, 2, 'half');
  const tx2 = wf(scene, 2, 'times');
  const s10 = wf(scene, 2, 'ten root three');
  const a6 = wf(scene, 3, 'six');
  const a10 = wf(scene, 3, 'plus');
  const a16 = wf(scene, 3, 'is sixteen', 1);
  const dd = wf(scene, 3, 'd');
  const fd = unit(F, Cp);
  const fa = unit(F, A);
  const gd = unit(G, Cp);
  const ga = unit(G, A);
  return (
    <>
      <Svg>
        <Pg m={m} pts={[A, B, Cp]} fill="rgba(245,165,36,0.22)" start={tBoth} />
        <Pg m={m} pts={[A, Cp, D]} fill="rgba(20,184,166,0.22)" start={tBoth} />
      </Svg>
      <Fig m={m} bd={0.25} n3={tB3} n5={tB5} bl={[-24, 52]} ab7={[50, 12]} />
      <Svg>
        <Ln m={m} a={B} b={F} color={C.ink} w={5} dash="14 10" start={tBoth} />
        <Ln m={m} a={A} b={F} color={AMBER} w={11} start={tBoth} draw={16} />
        <Ln m={m} a={A} b={G} color={TEAL} w={11} start={tBoth + 6} draw={16} />
        <Ln m={m} a={B} b={Cp} color={C.ink} w={15} start={tB3} />
        <Ln m={m} a={Cp} b={D} color={C.ink} w={15} start={tB5} />
      </Svg>
      <Svg>
        <RightMark m={m} start={tBoth} at={F} d1={fd} d2={fa} size={26} />
        <RightMark m={m} start={tBoth + 6} at={G} d1={gd} d2={ga} size={26} />
      </Svg>
      <At m={m} p={F} dx={-26} dy={-44} start={tBoth} size={54}>F</At>
      <At m={m} p={G} dx={-12} dy={40} start={tBoth + 6} size={54}>G</At>
      <At m={m} p={mid(A, F)} dx={-98} dy={-34} start={tHt} size={50} color="#6a4de0"><Tex tex="4\sqrt3" size={50} color="#6a4de0" /></At>
      <At m={m} p={lerp(A, G, 0.7)} dx={-82} dy={10} start={tHt + 8} size={50} color="#6a4de0"><Tex tex="4\sqrt3" size={50} color="#6a4de0" /></At>
      <Parts x={X} y={92} size={60} color="#b36f00" parts={[['\\dfrac12\\cdot', hf], ['3', hf + 8], ['\\cdot4\\sqrt3', tx], ['=6\\sqrt3', s6]]} box={AMBER} />
      <Parts x={X} y={268} size={60} color="#0d8f84" parts={[['\\dfrac12\\cdot', h2], ['5', h2 + 8], ['\\cdot4\\sqrt3', tx2], ['=10\\sqrt3', s10]]} box={TEAL} />
      <Parts x={X} y={440} size={62} parts={[['6\\sqrt3', a6], ['+10\\sqrt3', a10], ['=16\\sqrt3', a16]]} />
      <Choices x={X} y={546} w={910} size={48} gap={12} green={3} greenT={dd} />
      <Chime at={lineEnd(scene, 3)} />
    </>
  );
};

void tG; void Hatch; void TexRow; void Chip; void Card; void AMBER;
