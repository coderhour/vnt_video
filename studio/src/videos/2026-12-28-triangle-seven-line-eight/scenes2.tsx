import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A, AV, Ang, B, BV, Cp, CV, CVq, Cq, Choices, D, DV, Fig, GOOD, H, Pulse, RV, TEAL, VB, VSp, VV, cen, dir, mid, smooth, Spin, unit } from './geo';
import { Chime, QCard, QMark, X, sq } from './scenes1';
import { AMBER, At, Badge, BLUE, Card, Chip, Circ, Dt, GREEN, Hatch, Ln, Parts, Pg, PURPLE, RED, RightMark, Svg, TICK, TexRow, lineEnd, win, wf, type Map2, type XY } from './parts';

const VIOLET = C.violet;
const AMB = '#b36f00';

// ============================================================ sol2-spin
export const SolSpin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = VSp;
  const s0 = wf(scene, 1, 'spin');
  const s1 = wf(scene, 2, 'exactly');
  const land = smooth(f, s0, s1);
  const done = f >= s1;
  const tCut = wf(scene, 0, 'cut');
  const tEq = wf(scene, 2, 'equal');
  const tD = wf(scene, 3, 'this angle');
  const tD2 = wf(scene, 3, 'this one');
  const tB = wf(scene, 3, 'from b');
  return (
    <>
      <Fig m={m} dl={[10, 54]} al={[-46, -14]} cl={[-50, 22]} bd={0.35} noAC={false} />
      <Svg>
        <Pg m={m} pts={[A, B, Cp]} fill="rgba(245,165,36,0.22)" start={tCut} end={s0} />
        <Pg m={m} pts={[A, Cp, D]} fill="rgba(20,184,166,0.22)" start={tCut} />
        <Ln m={m} a={A} b={Cp} color={C.ink} w={10} start={wf(scene, 0, 'a c')} draw={16} />
      </Svg>
      <Spin m={m} a={A} b={B} p={Cp} d={60} s0={s0} s1={s1} />
      <Ang m={m} v={A} a0={dir(A, B)} a1={dir(A, B) + 60 * land} rp={70} color={AMBER} start={s0} label={f >= wf(scene, 1, 'sixty') ? '60°' : undefined} lo={[128, -20]} />
      <At m={m} p={Cq} dx={14} dy={-52} start={s1 + 4} size={54}>C′</At>
      <Svg>
        <Hatch m={m} a={A} b={B} color={RED} start={tEq} end={wf(scene, 3, 'is')} />
        <Hatch m={m} a={A} b={D} color={RED} start={tEq} end={wf(scene, 3, 'is')} />
      </Svg>
      <Ang m={m} v={D} a0={dir(D, A)} a1={dir(D, Cp)} rp={58} color={TEAL} start={tD} label="" />
      <Ang m={m} v={D} a0={dir(D, Cq)} a1={dir(D, A)} rp={58} color={AMBER} start={tD2} />
      <Ang m={m} v={B} a0={dir(B, Cp)} a1={dir(B, A)} rp={58} color={AMBER} start={tB} />
      <Pulse m={m} p={D} color={VIOLET} start={wf(scene, 4, 'bend')} />
      <Svg>
        <Ln m={m} a={Cp} b={Cq} color={C.ink} w={9} start={wf(scene, 4, 'no bend')} draw={34} />
      </Svg>
      <Card x={X} y={90} w={900} size={48} start={tCut} end={s0} color={C.ink}>cut along <b>AC</b>: two triangles</Card>
      <Chip x={X} y={215} start={s0} color={AMBER} solid size={48}>spin triangle ABC</Chip>
      <Chip x={X} y={315} start={wf(scene, 1, 'left')} color={TEAL} solid size={48}>ACD stays</Chip>
      <Chip x={X} y={415} start={tEq} color={RED} size={48}>AB = AD</Chip>
      <Parts x={X} y={540} size={56} parts={[['\\angle ABC+\\angle ADC=', wf(scene, 4, 'add')], ['180^\\circ', wf(scene, 4, 'one hundred eighty')]]} box={VIOLET} />
      <Chip x={X} y={690} start={wf(scene, 4, 'no bend')} color={GOOD} solid size={52}>C, D, C′ in a line</Chip>
      {done && null}
    </>
  );
};

// ============================================================ sol2-area
export const SolArea: SceneComponent = ({ scene }) => {
  const m = VSp;
  const t8a = wf(scene, 0, 'eight');
  const tSpin = wf(scene, 0, 'spin');
  const tNew = wf(scene, 1, 'new triangle');
  const tEq = wf(scene, 1, 'equilateral');
  const tSide = wf(scene, 1, 'side eight');
  const tForm = wf(scene, 2, 'area');
  const tRoot = wf(scene, 3, 'root three');
  const tAns = wf(scene, 3, 'sixteen root three');
  const t64 = wf(scene, 3, 'sixty four');
  const tTip = wf(scene, 4, 'two equal sides');
  return (
    <>
      <Fig m={m} dl={[10, 54]} al={[-46, -14]} bd={0.3} />
      <Svg>
        <Pg m={m} pts={[A, Cp, Cq]} fill="rgba(123,97,255,0.16)" start={tNew} />
        <Ln m={m} a={A} b={Cq} color={C.ink} w={8} start={wf(scene, 0, 'both')} draw={14} />
        <Ln m={m} a={Cp} b={Cq} color={C.ink} w={8} start={wf(scene, 0, 'both')} draw={14} />
        <Ln m={m} a={A} b={Cp} color={VIOLET} w={14} start={tNew} />
        <Ln m={m} a={Cp} b={Cq} color={VIOLET} w={14} start={tNew + 8} />
        <Ln m={m} a={Cq} b={A} color={VIOLET} w={14} start={tNew + 16} />
      </Svg>
      <Dt m={m} p={Cq} color={C.ink} r={10} start={-999} ring={false} />
      <At m={m} p={Cq} dx={14} dy={-52} start={-999} size={54}>C′</At>
      <Svg>
        <Hatch m={m} a={A} b={Cp} n={2} color={RED} start={wf(scene, 0, 'both')} end={tNew} />
        <Hatch m={m} a={A} b={Cq} n={2} color={RED} start={wf(scene, 0, 'both')} end={tNew} />
      </Svg>
      <Ang m={m} v={A} a0={dir(A, Cp)} a1={dir(A, Cq)} rp={72} color={AMBER} start={tSpin} label="60°" lo={[120, 30]} />
      <Ang m={m} v={Cp} a0={dir(Cp, Cq)} a1={dir(Cp, A)} rp={50} color={VIOLET} start={tEq} label="60°" ld={118} />
      <Ang m={m} v={Cq} a0={dir(Cq, A)} a1={dir(Cq, Cp)} rp={50} color={VIOLET} start={tEq + 8} label="60°" ld={118} />
      <At m={m} p={mid(A, Cq)} dx={34} dy={-40} start={t8a + 4} size={54} color={VIOLET}>8</At>
      <At m={m} p={mid(Cp, Cq)} dx={10} dy={50} start={tSide} size={54} color={VIOLET}>8</At>
      <Card x={X} y={92} w={900} size={48} start={tSpin} end={tTip} color={C.ink}>equal sides, <b>60°</b> between</Card>
      <Chip x={X} y={204} start={tSide} end={tTip} color={VIOLET} solid size={52}>equilateral, side 8</Chip>
      <TexRow x={X} y={300} tex="\text{Area}=\dfrac{\sqrt3}{4}\cdot\text{side}^2" size={56} start={tForm} end={tRoot - 10} />
      <Parts x={X} y={300} size={56} parts={[['\\dfrac{\\sqrt3}{4}\\cdot', tRoot], ['8^2', t64 - 12], ['=\\dfrac{\\sqrt3}{4}\\cdot64', t64], ['=16\\sqrt3', tAns]]} end={tTip} color={GOOD} />
      <Choices x={X} y={480} w={910} size={48} gap={10} start={() => tRoot} green={3} greenT={tAns + 20} end={tTip} />
      <Chime at={lineEnd(scene, 3)} />
      <Card x={X} y={300} w={900} size={52} start={tTip} color={C.green}>two equal sides at one corner,<br />all corners on a circle: <b>spin!</b></Card>
    </>
  );
};

// ============================================================ traps
const TCard: React.FC<{ y: number; h: number; start: number; end?: number; letter: string; children: React.ReactNode }> = ({ y, h, start, end, letter, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 960, top: y, width: 920, height: h, boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: C.card, border: `5px solid ${RED}`, borderRadius: 24, padding: '2px 26px', display: 'flex', alignItems: 'center', gap: 22, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ width: 64, height: 64, borderRadius: 32, background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{letter}</div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}>{children}</div>
    </div>
  );
};

const TM: Map2 = { ox: 1400, oy: 139, s: 86 };

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = wf(scene, 0, 'choice a');
  const tMiss = wf(scene, 1, 'misses');
  const tBase = wf(scene, 1, 'base three');
  const tOut = wf(scene, 2, 'outside angle');
  const tSix = wf(scene, 2, 'sixty degrees');
  const tHt = wf(scene, 2, 'height');
  const tFive = wf(scene, 2, 'five root three over two');
  const tArea = wf(scene, 3, 'fifteen root three over four');
  const tE = wf(scene, 3, 'choice e');
  const tC = wf(scene, 4, 'choice c');
  const tBq = wf(scene, 5, 'choice b');
  const flash = win(f, tMiss, tMiss + 70);
  const rr = 'rgba(239,67,67,';
  const hd = unit(H, Cp);
  const hc = unit(H, D);
  const stub: XY = [Cp[0] + 1.6 * unit(Cp, A)[0], Cp[1] + 1.6 * unit(Cp, A)[1]];
  const insetEnd = tE;
  const io = (a: number) => win(f, a, insetEnd);
  return (
    <>
      <Svg>
        <Pg m={VB} pts={[B, Cp, D]} fill={`${rr}${0.45 * flash})`} start={-999} />
      </Svg>
      <Fig m={VB} gAt={tA} n3={tBase} n5={tHt} />
      <TCard y={92} h={175} start={tA} end={tE} letter="A">
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Tex tex={sq('49')} size={56} /><span style={{ fontSize: 48, fontWeight: 800 }}>= triangle ABD only</span></div>
      </TCard>
      {/* inset: triangle BCD alone */}
      <Svg>
        <g opacity={io(tOut - 20)}>
          <polygon points={[B, Cp, D].map((p) => `${TM.ox + TM.s * p[0]},${TM.oy - TM.s * p[1]}`).join(' ')} fill="rgba(123,97,255,0.18)" stroke="none" />
        </g>
        <Ln m={TM} a={B} b={Cp} color={C.ink} w={8} start={tOut - 20} end={insetEnd} />
        <Ln m={TM} a={Cp} b={D} color={C.ink} w={8} start={tOut - 20} end={insetEnd} />
        <Ln m={TM} a={B} b={D} color={C.ink} w={8} start={tOut - 20} end={insetEnd} />
        <Ln m={TM} a={Cp} b={stub} color={C.muted} w={5} dash="10 8" start={tOut - 10} end={insetEnd} />
        <Ln m={TM} a={Cp} b={H} color={C.ink} w={7} dash="14 10" start={tOut} end={insetEnd} />
        <Ln m={TM} a={D} b={H} color={AMBER} w={10} start={tHt} end={insetEnd} draw={16} />
      </Svg>
      {f < insetEnd && <Svg><RightMark m={TM} start={tHt + 10} at={H} d1={hd} d2={hc} size={26} /></Svg>}
      <Ang m={TM} v={Cp} a0={dir(Cp, D)} a1={dir(Cp, A)} rp={50} color={GREEN} start={tOut - 4} end={insetEnd} label="60°" ld={128} />
      <Ang m={TM} v={Cp} a0={dir(Cp, A)} a1={dir(Cp, B)} rp={50} color={GREEN} start={tOut} end={insetEnd} label="60°" ld={128} />
      <Ang m={TM} v={Cp} a0={dir(Cp, H)} a1={dir(Cp, D)} rp={50} color={AMBER} start={tSix - 6} end={insetEnd} label="60°" ld={118} />
      <At m={TM} p={B} dx={-44} dy={-6} start={tOut - 20} end={insetEnd} size={52}>B</At>
      <At m={TM} p={D} dx={46} dy={-6} start={tOut - 20} end={insetEnd} size={52}>D</At>
      <At m={TM} p={Cp} dx={-46} dy={30} start={tOut - 20} end={insetEnd} size={52}>C</At>
      <At m={TM} p={H} dx={48} dy={4} start={tOut} end={insetEnd} size={52}>H</At>
      <At m={TM} p={mid(Cp, D)} dx={34} dy={44} start={tHt} end={insetEnd} size={52} color={GOOD}>5</At>
      <At m={TM} p={mid(D, H)} dx={130} dy={10} start={tFive} end={insetEnd} size={52} color="#6a4de0"><Tex tex="\dfrac{5\sqrt3}{2}" size={52} color="#6a4de0" /></At>
      <Parts x={X} y={660} size={56} parts={[['180^\\circ-120^\\circ=', tOut + 20], ['60^\\circ', tSix]]} end={tArea - 48} />
      <Parts x={X} y={665} size={56} color="#6a4de0" parts={[['\\dfrac12\\cdot3\\cdot\\dfrac{5\\sqrt3}{2}=', tArea - 40], ['\\dfrac{15\\sqrt3}{4}', tArea]]} end={insetEnd} />
      <TCard y={92} h={268} start={tE} letter="E">
        <Tex tex={`${sq('49')}+3\\cdot\\dfrac{5\\sqrt3}{2}=${sq('79')}`} size={56} />
        <Chip x={0} y={0} start={wf(scene, 3, 'forgets')} color={RED} solid size={48} inline>forgot the ½</Chip>
      </TCard>
      <TCard y={370} h={188} start={tC} letter="C">
        <Tex tex="3\cdot5\cdot\sqrt3=15\sqrt3" size={56} />
        <Chip x={0} y={0} start={wf(scene, 4, 'four lower pieces')} color={RED} solid size={48} inline>that is 4 lower pieces</Chip>
      </TCard>
      <TCard y={568} h={268} start={tBq} letter="B">
        <Tex tex="\dfrac{\sqrt3}{4}\cdot7\cdot8=14\sqrt3" size={56} />
        <Chip x={0} y={0} start={wf(scene, 5, 'equal sides')} color={RED} solid size={48} inline>needs equal sides</Chip>
      </TCard>
    </>
  );
};

// ============================================================ variant
const VFig: React.FC<{ m: Map2; tTri?: number; t6?: number; tOut?: number; noSix?: boolean; al?: XY; dl?: XY }> = ({ m, tTri = -999, t6 = -999, tOut = 1e9, noSix, al = [52, -8], dl = [48, -30] }) => (
  <>
    <Svg>
      <Circ m={m} c={[0, 0]} r={RV} color="#9aa3b2" w={6} start={-999} />
      <Ln m={m} a={AV} b={BV} color={C.ink} w={7} start={tTri} draw={14} />
      <Ln m={m} a={BV} b={DV} color={C.ink} w={7} start={tTri + 10} draw={14} />
      <Ln m={m} a={DV} b={AV} color={C.ink} w={7} start={tTri + 20} draw={14} />
      <Ln m={m} a={BV} b={CV} color={C.ink} w={7} start={tTri} draw={10} />
      <Ln m={m} a={CV} b={DV} color={C.ink} w={7} start={tTri + 4} draw={10} />
      <Ln m={m} a={AV} b={CV} color={C.ink} w={5} start={t6} draw={14} />
      <Ln m={m} a={AV} b={BV} color={C.ink} w={13} start={tOut} draw={10} />
      <Ln m={m} a={BV} b={CV} color={C.ink} w={13} start={tOut + 10} draw={10} />
      <Ln m={m} a={CV} b={DV} color={C.ink} w={13} start={tOut + 20} draw={10} />
      <Ln m={m} a={DV} b={AV} color={C.ink} w={13} start={tOut + 30} draw={10} />
    </Svg>
    <Dt m={m} p={AV} color={C.ink} r={10} start={tTri} ring={false} />
    <Dt m={m} p={BV} color={C.ink} r={10} start={tTri + 10} ring={false} />
    <Dt m={m} p={DV} color={C.ink} r={10} start={tTri + 20} ring={false} />
    <Dt m={m} p={CV} color={AMBER} r={13} start={tTri} />
    <At m={m} p={AV} dx={al[0]} dy={al[1]} start={tTri} size={54}>A</At>
    <At m={m} p={BV} dx={-40} dy={-34} start={tTri + 10} size={54}>B</At>
    <At m={m} p={DV} dx={dl[0]} dy={dl[1]} start={tTri + 20} size={54}>D</At>
    <At m={m} p={CV} dx={-52} dy={20} start={tTri} size={54}>C</At>
    {!noSix && <At m={m} p={[AV[0] * 0.7 + CV[0] * 0.3, AV[1] * 0.7 + CV[1] * 0.3]} dx={40} dy={0} start={t6} size={58} color={VIOLET}>6</At>}
  </>
);
const VMARK = (m: Map2, start: number) => (
  <Svg><RightMark m={m} start={start} at={AV} d1={unit(AV, BV)} d2={unit(AV, DV)} size={40} /></Svg>
);

export const Variant: SceneComponent = ({ scene }) => {
  const tEq = wf(scene, 0, 'still equals');
  const tRt = wf(scene, 0, 'right angle');
  const tCirc = wf(scene, 1, 'circle');
  const tSix = wf(scene, 1, 'six');
  const tArea = wf(scene, 1, 'area');
  return (
    <>
      <VFig m={VV} tTri={0} t6={tSix} tOut={tArea} />
      {VMARK(VV, tRt)}
      <Svg>
        <Hatch m={VV} a={AV} b={BV} color={RED} start={tEq} />
        <Hatch m={VV} a={AV} b={DV} color={RED} start={tEq + 6} />
      </Svg>
      <QCard x={940} y={110} w={940} size={52} start={4} variant hl={[tCirc, tEq, tSix, tArea]} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VFig m={VV} />
    {VMARK(VV, -999)}
    <Svg>
      <Hatch m={VV} a={AV} b={BV} color={RED} start={-999} />
      <Hatch m={VV} a={AV} b={DV} color={RED} start={-999} />
    </Svg>
    <QCard x={940} y={110} w={940} size={52} variant hl={[0, 0, 0, 0]} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1400px 640px' }}><Countdown scene={scene} seconds={5} x={1400} y={640} tick={TICK} /></div>
  </>
);

// ============================================================ variant-sol
export const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = VV;
  const s0 = wf(scene, 0, 'spin');
  const s1 = wf(scene, 0, 'land');
  const land = smooth(f, s0, s1);
  const t90 = wf(scene, 0, 'ninety');
  const tAdd = wf(scene, 1, 'one hundred eighty');
  const tStr = wf(scene, 1, 'straight');
  const tRt = wf(scene, 2, 'right triangle');
  const t6a = wf(scene, 2, 'six and six');
  const t6b = wf(scene, 2, 'six and six', 2);
  const tHalf = wf(scene, 3, 'half');
  const tEq = wf(scene, 3, 'is eighteen');
  const tAns = wf(scene, 3, 'is eighteen', 0, 0, 1);
  return (
    <>
      <VFig m={m} al={[-46, -14]} dl={[22, 52]} noSix />
      <At m={m} p={[AV[0] * 0.7 + CV[0] * 0.3, AV[1] * 0.7 + CV[1] * 0.3]} dx={40} dy={0} start={t6a} size={58} color={VIOLET}>6</At>
      <Spin m={m} a={AV} b={BV} p={CV} d={90} s0={s0} s1={s1} />
      <Svg>
        <Pg m={m} pts={[AV, CV, CVq]} fill="rgba(123,97,255,0.16)" start={tRt} />
        <Ln m={m} a={CV} b={CVq} color={C.ink} w={9} start={tStr} draw={32} />
        <Ln m={m} a={AV} b={CV} color={VIOLET} w={14} start={tRt} />
        <Ln m={m} a={CV} b={CVq} color={VIOLET} w={14} start={tRt + 8} />
        <Ln m={m} a={CVq} b={AV} color={VIOLET} w={14} start={tRt + 16} />
      </Svg>
      <Ang m={m} v={AV} a0={dir(AV, BV)} a1={dir(AV, BV) + 90 * land} rp={78} color={AMBER} start={s0} label={f >= t90 ? '90°' : undefined} end={tRt} />
      <At m={m} p={CVq} dx={34} dy={-40} start={s1 + 4} size={54}>C′</At>
      <Pulse m={m} p={BV} color={VIOLET} start={wf(scene, 1, 'b')} />
      <Pulse m={m} p={DV} color={VIOLET} start={wf(scene, 1, 'd')} />
      <Svg><RightMark m={m} start={tRt} at={AV} d1={unit(AV, CV)} d2={unit(AV, CVq)} size={34} /></Svg>
      <At m={m} p={mid(AV, CVq)} dx={20} dy={-44} start={t6b} size={58} color={VIOLET}>6</At>
      <TexRow x={X} y={110} tex="\angle ABC+\angle ADC=180^\circ" size={56} start={tAdd} />
      <Chip x={X} y={250} start={tStr} color={GOOD} solid size={52}>C, D, C′ in a line</Chip>
      <Card x={X} y={380} w={900} size={48} start={t6a} color={VIOLET}>right triangle: sides <b>6</b> and <b>6</b></Card>
      <Parts x={X} y={520} size={60} parts={[['\\dfrac12\\cdot6\\cdot6', tHalf + 10], ['=18', tEq]]} />
      <Badge x={X} y={700} w={300} h={110} tex="18" start={tAns} chimeAt={lineEnd(scene, 3)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = wf(scene, 1, 'so');
  const o0 = 1 - ease(f, sw - 6, 12);
  const o1 = ease(f, sw - 6, 12);
  const s0 = wf(scene, 1, 'corner');
  const s1 = wf(scene, 1, 'becomes');
  const tOpp = wf(scene, 0, 'opposite');
  const t180 = wf(scene, 0, 'one hundred eighty');
  const tOne = wf(scene, 1, 'one triangle');
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: o0, isolation: 'isolate' }}>
        <Fig m={VB} bd={0} noAC />
        <Svg><Ln m={VB} a={B} b={D} color={C.ink} w={0} start={-999} /></Svg>
        <Ang m={VB} v={A} a0={dir(A, B)} a1={dir(A, D)} rp={62} color={BLUE} start={tOpp} />
        <Ang m={VB} v={Cp} a0={dir(Cp, D)} a1={dir(Cp, B)} rp={58} color={AMBER} start={tOpp + 6} />
        <Ang m={VB} v={B} a0={dir(B, Cp)} a1={dir(B, A)} rp={58} color={GREEN} start={tOpp + 24} />
        <Ang m={VB} v={D} a0={dir(D, A)} a1={dir(D, Cp)} rp={58} color={PURPLE} start={tOpp + 30} />
        <Card x={X} y={110} w={900} size={52} start={t180} color={VIOLET}>opposite angles: <b>180°</b></Card>
        <Parts x={X} y={260} size={58} parts={[['\\angle A+\\angle C=', tOpp + 20], ['180^\\circ', t180]]} box={BLUE} />
        <Parts x={X} y={380} size={58} parts={[['\\angle B+\\angle D=', tOpp + 40], ['180^\\circ', t180 + 10]]} box={GREEN} />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: o1, isolation: 'isolate' }}>
        <Fig m={VSp} dl={[10, 54]} al={[-46, -14]} bd={0.3} />
        <Spin m={VSp} a={A} b={B} p={Cp} d={60} s0={s0} s1={s1} />
        <Svg>
          <Pg m={VSp} pts={[A, Cp, Cq]} fill="rgba(123,97,255,0.16)" start={s1} />
          <Ln m={VSp} a={A} b={Cp} color={C.ink} w={10} start={sw} />
          <Ln m={VSp} a={Cp} b={Cq} color={C.ink} w={9} start={s1} draw={20} />
          <Ln m={VSp} a={Cq} b={A} color={VIOLET} w={13} start={s1 + 6} />
          <Ln m={VSp} a={A} b={Cp} color={VIOLET} w={13} start={s1 + 12} />
          <Ln m={VSp} a={Cp} b={Cq} color={VIOLET} w={13} start={s1 + 18} />
        </Svg>
        <Card x={X} y={110} w={900} size={52} start={wf(scene, 1, 'two equal')} color={VIOLET}>equal sides at a corner: <b>spin</b></Card>
        <Chip x={X} y={260} start={tOne} color={VIOLET} solid size={54}>4 sides → 1 triangle</Chip>
      </div>
      <SignOff start={wf(scene, 2, 'now') + 6} text="Now go try the variant again without me!" />
    </>
  );
};

void cen; void QMark; void Hatch; void PURPLE; void AMB; void Pulse;
