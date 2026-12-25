import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A, AV, Ang, ArcOn, B, BV, Cc, CV, Choices, Fig, mid, MV, O, Pt, Pp, PV, PVp, Pulse, R, RV, TEAL, VB, VSp, VV, dir, unit, smooth, Spin, rot } from './geo';
import { Chime, QCard } from './scenes1';
import { AMBER, At, Badge, BLUE, Card, Chip, Circ, Dt, GREEN, Hatch, L, Ln, Pg, PURPLE, RED, RightMark, Svg, TICK, TexRow, win, type XY, type Map2 } from './parts';

const X = 970;
const sq = (s: string) => `\\dfrac{${s}\\sqrt3}{4}`;
const VIOLET = C.violet;

// ============================================================ sol2-spin
export const SolSpin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = VSp;
  const s0 = L(scene, 1, 0.22);
  const s1 = L(scene, 2, 0.5);
  const land = smooth(f, s0, s1);
  const done = f >= s1;
  return (
    <>
      <Fig m={m} noNums pd={[-54, 6]} ad={[-44, -14]} cd={[30, 44]} />
      <At m={m} p={mid(B, Pt)} dx={-46} dy={20} start={-999} size={58} color={PURPLE}>3</At>
      <At m={m} p={mid(Pt, Cc)} dx={0} dy={42} start={-999} size={58} color={PURPLE}>5</At>
      {/* L0: cut along AP */}
      <Svg>
        <Pg m={m} pts={[A, B, Pt]} fill="rgba(245,165,36,0.22)" start={L(scene, 0, 0.55)} end={s0} />
        <Pg m={m} pts={[A, Pt, Cc]} fill="rgba(20,184,166,0.22)" start={L(scene, 0, 0.55)} />
        <Ln m={m} a={A} b={Pt} color={C.ink} w={10} start={L(scene, 0, 0.35)} draw={16} />
      </Svg>
      {/* L1-L2: the spin */}
      <Spin m={m} a={A} b={B} p={Pt} d={60} s0={s0} s1={s1} />
      <Ang m={m} v={A} a0={dir(A, B)} a1={dir(A, B) + 60 * land} rp={70} color={AMBER} start={s0} label={done ? '60°' : undefined} lo={[130, -22]} />
      <At m={m} p={Pp} dx={50} dy={0} start={s1 + 4} size={54}>P′</At>
      {/* L2: equal sides */}
      <Svg>
        <Hatch m={m} a={A} b={B} color={RED} start={L(scene, 2, 0.05)} end={L(scene, 3, 0.1)} />
        <Hatch m={m} a={A} b={Cc} color={RED} start={L(scene, 2, 0.05)} end={L(scene, 3, 0.1)} />
      </Svg>
      <Svg>
        <Ln m={m} a={A} b={B} color={RED} w={12} start={L(scene, 2, 0.05)} end={L(scene, 2, 0.4)} draw={4} />
        <Ln m={m} a={A} b={Cc} color={RED} w={12} start={L(scene, 2, 0.05)} end={L(scene, 2, 0.4)} draw={4} />
      </Svg>
      {/* L3: two angles at C */}
      <Ang m={m} v={Cc} a0={dir(Cc, A)} a1={dir(Cc, Pt)} rp={58} color={TEAL} start={L(scene, 3, 0.3)} />
      <Ang m={m} v={Cc} a0={dir(Cc, Pp)} a1={dir(Cc, A)} rp={58} color={AMBER} start={L(scene, 3, 0.55)} />
      <Ang m={m} v={B} a0={dir(B, Pt)} a1={dir(B, A)} rp={58} color={AMBER} start={L(scene, 3, 0.75)} />
      {/* L4 */}
      <Pulse m={m} p={B} color={C.violet} start={L(scene, 4, 0.2)} />
      <Pulse m={m} p={Cc} color={C.violet} start={L(scene, 4, 0.35)} />
      {/* L5: straight line */}
      <Svg>
        <Ln m={m} a={Pt} b={Pp} color={C.ink} w={9} start={L(scene, 5, 0.12)} draw={34} />
      </Svg>
      <At m={m} p={mid(Cc, Pp)} dx={-10} dy={-44} start={L(scene, 5, 0.5)} size={58} color={PURPLE}>3</At>
      <Card x={X} y={90} w={900} size={46} start={L(scene, 0, 0.3)} color={C.ink}>cut along <b>AP</b>: two new triangles</Card>
      <Chip x={X} y={215} start={L(scene, 1, 0.3)} color={AMBER} solid size={46}>spin triangle ABP</Chip>
      <Chip x={X + 480} y={215} start={L(scene, 1, 0.4)} color={TEAL} solid size={46}>stays: APC</Chip>
      <Chip x={X} y={315} start={L(scene, 2, 0.15)} color={RED} size={46}>AB = AC</Chip>
      <Chip x={X + 300} y={315} start={L(scene, 2, 0.3)} color={C.ink} size={46}>AB lands on AC</Chip>
      <TexRow x={X} y={440} tex="\angle ABP+\angle ACP=180^\circ" size={54} start={L(scene, 4, 0.55)} box={C.violet} />
      <TexRow x={X} y={560} tex="5+3=8" size={80} start={L(scene, 5, 0.55)} box={GREEN} />
    </>
  );
};

// ============================================================ sol2-area
export const SolArea: SceneComponent = ({ scene }) => {
  const m = VSp;
  const chimeAt = scene.lines[2].from + scene.lines[2].frames;
  const w = (a: number) => L(scene, 1, a);
  return (
    <>
      <Fig m={m} noNums pd={[-54, 6]} ad={[-44, -14]} cd={[30, 44]} />
      <At m={m} p={mid(B, Pt)} dx={-46} dy={20} start={-999} size={58} color={PURPLE}>3</At>
      <At m={m} p={mid(Pt, Cc)} dx={0} dy={42} start={-999} end={w(0.65)} size={58} color={PURPLE}>5</At>
      <Svg>
        <Pg m={m} pts={[A, Pt, Pp]} fill="rgba(123,97,255,0.16)" start={L(scene, 1, 0.1)} />
        <Ln m={m} a={A} b={Pt} color={C.ink} w={10} start={-999} />
        <Ln m={m} a={A} b={Pp} color={C.ink} w={10} start={-999} />
        <Ln m={m} a={Pt} b={Pp} color={C.ink} w={10} start={-999} />
        <Ln m={m} a={A} b={Pt} color={VIOLET} w={14} start={w(0.1)} />
        <Ln m={m} a={Pt} b={Pp} color={VIOLET} w={14} start={w(0.2)} />
        <Ln m={m} a={Pp} b={A} color={VIOLET} w={14} start={w(0.3)} />
      </Svg>
      <Dt m={m} p={Pp} color={C.ink} r={10} start={-999} ring={false} />
      <At m={m} p={Pp} dx={50} dy={0} start={-999} size={54}>P′</At>
      <Svg>
        <Hatch m={m} a={A} b={Pt} n={2} color={RED} start={L(scene, 0, 0.2)} end={L(scene, 1, 0.1)} />
        <Hatch m={m} a={A} b={Pp} n={2} color={RED} start={L(scene, 0, 0.35)} end={L(scene, 1, 0.1)} />
      </Svg>
      <Ang m={m} v={A} a0={dir(A, Pt)} a1={dir(A, Pp)} rp={72} color={AMBER} start={L(scene, 0, 0.6)} label="60°" lo={[130, -22]} />
      <Ang m={m} v={Pt} a0={dir(Pt, Pp)} a1={dir(Pt, A)} rp={48} color={VIOLET} start={w(0.45)} label="60°" lsize={34} ld={104} />
      <Ang m={m} v={Pp} a0={dir(Pp, A)} a1={dir(Pp, Pt)} rp={48} color={VIOLET} start={w(0.55)} label="60°" lsize={34} ld={104} />
      <At m={m} p={mid(A, Pt)} dx={-40} dy={0} start={w(0.6)} size={54} color={VIOLET}>8</At>
      <At m={m} p={mid(A, Pp)} dx={30} dy={-34} start={w(0.65)} size={54} color={VIOLET}>8</At>
      <At m={m} p={mid(Pt, Pp)} dx={10} dy={40} start={w(0.7)} size={54} color={VIOLET}>8</At>
      <Card x={X} y={110} w={900} size={46} start={L(scene, 0, 0.3)} end={L(scene, 3, 0.1)} color={C.ink}>equal sides, <b>60°</b> between</Card>
      <Chip x={X} y={240} start={L(scene, 1, 0.5)} end={L(scene, 3, 0.1)} color={VIOLET} solid size={50}>equilateral, side 8</Chip>
      <TexRow x={X} y={330} tex={`\\dfrac{\\sqrt3}{4}\\cdot8^2=\\dfrac{\\sqrt3}{4}\\cdot64`} size={52} start={L(scene, 2, 0.25)} end={L(scene, 3, 0.1)} />
      <TexRow x={X + 60} y={500} tex="=16\sqrt3" size={78} start={L(scene, 2, 0.6)} end={L(scene, 3, 0.1)} color="#0a9a66" />
      <Choices x={X} y={630} w={910} size={36} gap={12} green={2} greenT={L(scene, 2, 0.8)} end={L(scene, 3, 0.1)} />
      <Chime at={chimeAt} />
      <Card x={X} y={300} w={900} size={48} start={L(scene, 3, 0.35)} color={C.green}>two equal sides at one corner,<br />all corners on a circle: <b>spin!</b></Card>
    </>
  );
};

// ============================================================ traps
const TCard: React.FC<{ y: number; h: number; start: number; end?: number; letter: string; children: React.ReactNode }> = ({ y, h, start, end, letter, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 960, top: y, width: 920, height: h, boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: C.card, border: `5px solid ${RED}`, borderRadius: 24, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 22, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ width: 64, height: 64, borderRadius: 32, background: RED, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{letter}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{children}</div>
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flash = (a: number) => win(f, a, a + 60);
  const r = 'rgba(239,67,67,';
  const e1 = L(scene, 2, 0.1); // B and A leave as D arrives
  const e2 = L(scene, 3, 0.1); // D leaves as E arrives
  const tri = ease(f, L(scene, 3, 0.4), 12);
  return (
    <>
      <Svg>
        <Pg m={VB} pts={[B, Pt, Cc]} fill={`${r}${0.45 * flash(L(scene, 0, 0.35))})`} start={-999} />
        <Pg m={VB} pts={[B, Pt, Cc]} fill={`${r}${0.4 * flash(L(scene, 1, 0.3))})`} start={-999} />
      </Svg>
      <Fig m={VB} />
      <TCard y={90} h={190} start={L(scene, 0, 0.15)} end={e1} letter="B">
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Tex tex={sq('49')} size={56} /><span style={{ fontSize: 48, fontWeight: 800 }}>= triangle ABC only</span></div>
      </TCard>
      <TCard y={300} h={340} start={L(scene, 1, 0.2)} end={e1} letter="A">
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Tex tex={`${sq('49')}{\\color{#ef4343}-}${sq('15')}`} size={52} />
          <Chip x={0} y={0} start={L(scene, 1, 0.55)} color={RED} solid size={36} inline>should be +</Chip>
        </div>
        <Tex tex={`=${sq('34')}=\\dfrac{17\\sqrt3}{2}`} size={52} />
      </TCard>
      <TCard y={90} h={330} start={L(scene, 2, 0.2)} end={e2} letter="D">
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Tex tex={`${sq('49')}+3\\cdot\\dfrac{5\\sqrt3}{2}`} size={50} />
          <Chip x={0} y={0} start={L(scene, 2, 0.6)} color={RED} solid size={36} inline>no ½!</Chip>
        </div>
        <Tex tex={`=${sq('49')}+${sq('30')}=${sq('79')}`} size={50} />
      </TCard>
      <TCard y={90} h={170} start={L(scene, 3, 0.2)} letter="E">
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Tex tex="8\cdot4\sqrt3=32\sqrt3" size={52} />
          <Chip x={0} y={0} start={L(scene, 3, 0.6)} color={RED} solid size={36} inline>no ½!</Chip>
        </div>
      </TCard>
      <svg style={{ position: 'absolute', left: 1100, top: 290, opacity: tri }} width={700} height={470}>
        <polygon points="100,360 500,360 300,14" fill="rgba(239,67,67,0.12)" stroke={RED} strokeWidth={6} strokeLinejoin="round" />
        <line x1={300} y1={360} x2={300} y2={14} stroke={C.ink} strokeWidth={5} strokeDasharray="10 8" />
        <text x={300} y={430} fontSize={56} fontWeight={900} textAnchor="middle" fill={C.ink}>8</text>
        <text x={322} y={290} fontSize={52} fontWeight={900} fill={RED}>4√3</text>
      </svg>
    </>
  );
};

// ============================================================ variant
const VFig: React.FC<{ m: Map2; tTri?: number; tP?: number; t4?: number; t6?: number; tOut?: number; noNums?: boolean; ad?: XY }> = ({ m, tTri = -999, tP = -999, t4 = -999, t6 = -999, tOut = 1e9, noNums, ad = [50, 4] }) => (
  <>
    <Svg>
      <Circ m={m} c={O} r={RV} color="#9aa3b2" w={6} start={-999} />
      <Ln m={m} a={AV} b={BV} color={C.ink} w={7} start={tTri} draw={14} />
      <Ln m={m} a={BV} b={CV} color={C.ink} w={7} start={tTri + 10} draw={14} />
      <Ln m={m} a={CV} b={AV} color={C.ink} w={7} start={tTri + 20} draw={14} />
      <Ln m={m} a={BV} b={PV} color={C.ink} w={7} start={tP + 4} draw={10} />
      <Ln m={m} a={PV} b={CV} color={C.ink} w={7} start={tP + 8} draw={10} />
      <Ln m={m} a={AV} b={BV} color={C.ink} w={13} start={tOut} draw={10} />
      <Ln m={m} a={BV} b={PV} color={C.ink} w={13} start={tOut + 10} draw={10} />
      <Ln m={m} a={PV} b={CV} color={C.ink} w={13} start={tOut + 20} draw={10} />
      <Ln m={m} a={CV} b={AV} color={C.ink} w={13} start={tOut + 30} draw={10} />
    </Svg>
    <Dt m={m} p={AV} color={C.ink} r={10} start={tTri} ring={false} />
    <Dt m={m} p={BV} color={C.ink} r={10} start={tTri + 10} ring={false} />
    <Dt m={m} p={CV} color={C.ink} r={10} start={tTri + 20} ring={false} />
    <Dt m={m} p={PV} color={AMBER} r={13} start={tP} />
    <At m={m} p={AV} dx={ad[0]} dy={ad[1]} start={tTri} size={54}>A</At>
    <At m={m} p={BV} dx={-40} dy={-34} start={tTri + 10} size={54}>B</At>
    <At m={m} p={CV} dx={44} dy={-34} start={tTri + 20} size={54}>C</At>
    <At m={m} p={PV} dx={-52} dy={8} start={tP} size={54}>P</At>
    {!noNums && <At m={m} p={mid(BV, PV)} dx={-44} dy={22} start={t4} size={58} color={PURPLE}>4</At>}
    {!noNums && <At m={m} p={mid(PV, CV)} dx={26} dy={44} start={t6} size={58} color={PURPLE}>6</At>}
  </>
);
const VMARK = (m: Map2, start: number) => (
  <Svg><RightMark m={m} start={start} at={AV} d1={unit(AV, BV)} d2={unit(AV, CV)} size={40} /></Svg>
);

export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VFig m={VV} tTri={0} tP={L(scene, 1, 0.2)} t4={L(scene, 1, 0.25)} t6={L(scene, 1, 0.5)} tOut={L(scene, 1, 0.75)} />
    {VMARK(VV, L(scene, 0, 0.5))}
    <Svg>
      <Hatch m={VV} a={AV} b={BV} color={RED} start={L(scene, 0, 0.6)} />
      <Hatch m={VV} a={AV} b={CV} color={RED} start={L(scene, 0, 0.65)} />
    </Svg>
    <QCard x={940} y={110} w={940} size={44} start={4} variant hl={[L(scene, 0, 0.1), L(scene, 1, 0.1), L(scene, 1, 0.6)]} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VFig m={VV} />
    {VMARK(VV, -999)}
    <Svg>
      <Hatch m={VV} a={AV} b={BV} color={RED} start={-999} />
      <Hatch m={VV} a={AV} b={CV} color={RED} start={-999} />
    </Svg>
    <QCard x={940} y={110} w={940} size={44} variant hl={[0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1400} y={640} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = VV;
  const s0 = L(scene, 0, 0.4);
  const s1 = L(scene, 0, 0.95);
  const land = smooth(f, s0, s1);
  const hd = L(scene, 3, 0.2);
  const chimeAt = scene.lines[5].from + scene.lines[5].frames;
  return (
    <>
      <VFig m={m} noNums ad={[-44, -14]} />
      <At m={m} p={mid(BV, PV)} dx={-44} dy={22} start={-999} size={58} color={PURPLE}>4</At>
      <At m={m} p={mid(PV, CV)} dx={26} dy={44} start={-999} end={L(scene, 4, 0.1)} size={58} color={PURPLE}>6</At>
      {VMARK(m, -999)}
      <Svg>
        <Ln m={m} a={AV} b={PV} color={C.ink} w={10} start={L(scene, 0, 0.15)} draw={14} />
        <Pg m={m} pts={[AV, PV, PVp]} fill="rgba(123,97,255,0.16)" start={L(scene, 2, 0.1)} />
        <Ln m={m} a={PV} b={PVp} color={C.ink} w={9} start={L(scene, 1, 0.45)} draw={32} />
        <Ln m={m} a={AV} b={PV} color={VIOLET} w={14} start={L(scene, 2, 0.2)} />
        <Ln m={m} a={PV} b={PVp} color={VIOLET} w={14} start={L(scene, 2, 0.3)} />
        <Ln m={m} a={PVp} b={AV} color={VIOLET} w={14} start={L(scene, 2, 0.4)} />
        <Ln m={m} a={AV} b={MV} color={C.ink} w={8} dash="14 10" start={hd} draw={16} />
      </Svg>
      <Spin m={m} a={AV} b={BV} p={PV} d={90} s0={s0} s1={s1} />
      <Ang m={m} v={AV} a0={dir(AV, BV)} a1={dir(AV, BV) + 90 * land} rp={78} color={AMBER} start={s0} label={f >= s1 ? '90°' : undefined} lo={[120, -24]} end={L(scene, 3, 0.2)} />
      <At m={m} p={PVp} dx={34} dy={-36} start={s1 + 4} size={54}>P′</At>
      <At m={m} p={mid(CV, PVp)} dx={26} dy={36} start={L(scene, 1, 0.75)} end={L(scene, 4, 0.1)} size={58} color={PURPLE}>4</At>
      <Pulse m={m} p={BV} color={VIOLET} start={L(scene, 1, 0.2)} />
      <Pulse m={m} p={CV} color={VIOLET} start={L(scene, 1, 0.3)} />
      <Svg>
        <Hatch m={m} a={AV} b={PV} n={2} color={RED} start={L(scene, 2, 0.5)} end={hd} />
        <Hatch m={m} a={AV} b={PVp} n={2} color={RED} start={L(scene, 2, 0.5)} end={hd} />
        <RightMark m={m} start={L(scene, 2, 0.6)} at={AV} d1={unit(AV, PV)} d2={unit(AV, PVp)} size={34} />
        <RightMark m={m} start={hd + 8} at={MV} d1={unit(MV, PVp)} d2={unit(MV, AV)} size={24} />
      </Svg>
      <Dt m={m} p={MV} color={C.ink} r={9} start={hd + 6} ring={false} />
      <At m={m} p={MV} dx={0} dy={34} start={hd + 8} size={46}>M</At>
      <Ang m={m} v={PV} a0={dir(PV, PVp)} a1={dir(PV, AV)} rp={50} color={GREEN} start={L(scene, 3, 0.45)} label="45°" lsize={32} ld={96} />
      <Ang m={m} v={PVp} a0={dir(PVp, AV)} a1={dir(PVp, PV)} rp={50} color={GREEN} start={L(scene, 3, 0.55)} label="45°" lsize={32} ld={96} />
      <Ang m={m} v={AV} a0={dir(AV, PV)} a1={dir(AV, MV)} rp={46} color={GREEN} w={6} start={L(scene, 3, 0.65)} label="45°" lsize={30} ld={118} />
      <Ang m={m} v={AV} a0={dir(AV, MV)} a1={dir(AV, PVp)} rp={46} color={GREEN} w={6} start={L(scene, 3, 0.75)} label="45°" lsize={30} ld={118} />
      <At m={m} p={mid(PV, MV)} dx={0} dy={40} start={L(scene, 4, 0.3)} size={48} color={PURPLE}>5</At>
      <At m={m} p={mid(MV, PVp)} dx={0} dy={40} start={L(scene, 4, 0.4)} size={48} color={PURPLE}>5</At>
      <At m={m} p={mid(AV, MV)} dx={-34} dy={0} start={L(scene, 4, 0.55)} size={48} color={AMBER}>5</At>
      <TexRow x={X} y={85} tex="\angle ABP+\angle ACP=180^\circ" size={50} start={L(scene, 1, 0.2)} />
      <TexRow x={X} y={170} tex="6+4=10" size={64} start={L(scene, 1, 0.6)} box={PURPLE} />
      <Card x={X} y={275} w={900} size={40} start={L(scene, 2, 0.45)} color={VIOLET}>right angle at A, two equal short sides</Card>
      <Card x={X} y={360} w={900} size={40} start={L(scene, 3, 0.35)} color={GREEN}>two matching triangles, 45° corners</Card>
      <TexRow x={X} y={450} tex="\text{height}=\dfrac12\cdot10=5" size={50} start={L(scene, 4, 0.6)} />
      <TexRow x={X} y={560} tex="\dfrac12\cdot10\cdot5=25" size={56} start={L(scene, 5, 0.25)} />
      <Badge x={X} y={730} w={300} h={100} tex="25" start={L(scene, 5, 0.7)} chimeAt={chimeAt} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = L(scene, 1, 0.05);
  const o0 = 1 - ease(f, sw, 12);
  const o1 = ease(f, sw, 12);
  const s0 = L(scene, 1, 0.15);
  const s1 = L(scene, 1, 0.6);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: o0, isolation: 'isolate' }}>
        <Fig m={VB} noNums />
        <Ang m={VB} v={A} a0={dir(A, B)} a1={dir(A, Cc)} rp={62} color={BLUE} start={L(scene, 0, 0.35)} />
        <Ang m={VB} v={Pt} a0={dir(Pt, Cc)} a1={dir(Pt, B)} rp={56} color={AMBER} start={L(scene, 0, 0.45)} />
        <Ang m={VB} v={B} a0={dir(B, Pt)} a1={dir(B, A)} rp={58} color={GREEN} start={L(scene, 0, 0.6)} />
        <Ang m={VB} v={Cc} a0={dir(Cc, A)} a1={dir(Cc, Pt)} rp={58} color={PURPLE} start={L(scene, 0, 0.7)} />
        <Card x={X} y={110} w={900} size={52} start={L(scene, 0, 0.15)} color={C.violet}>opposite angles: <b>180°</b></Card>
        <TexRow x={X} y={260} tex="\angle A+\angle P=180^\circ" size={58} start={L(scene, 0, 0.5)} box={BLUE} />
        <TexRow x={X} y={370} tex="\angle B+\angle C=180^\circ" size={58} start={L(scene, 0, 0.75)} box={GREEN} />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: o1, isolation: 'isolate' }}>
        <Fig m={VSp} noNums pd={[-54, 6]} ad={[-44, -14]} cd={[30, 44]} />
        <Svg>
          <Pg m={VSp} pts={[A, Pt, Pp]} fill="rgba(123,97,255,0.16)" start={s1} />
          <Ln m={VSp} a={A} b={Pt} color={C.ink} w={10} start={sw} />
          <Ln m={VSp} a={Pt} b={Pp} color={C.ink} w={9} start={s1} draw={20} />
          <Ln m={VSp} a={Pp} b={A} color={VIOLET} w={13} start={s1 + 6} />
          <Ln m={VSp} a={A} b={Pt} color={VIOLET} w={13} start={s1 + 12} />
          <Ln m={VSp} a={Pt} b={Pp} color={VIOLET} w={13} start={s1 + 18} />
        </Svg>
        <Spin m={VSp} a={A} b={B} p={Pt} d={60} s0={s0} s1={s1} />
        <Card x={X} y={110} w={900} size={52} start={L(scene, 1, 0.3)} color={C.violet}>equal sides at a corner: <b>spin</b></Card>
        <Chip x={X} y={260} start={s1 + 10} color={VIOLET} solid size={54}>4 sides → 1 triangle</Chip>
      </div>
      <SignOff start={L(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

void R; void rot; void Pulse; void TEAL; void Pp; void Dt;
