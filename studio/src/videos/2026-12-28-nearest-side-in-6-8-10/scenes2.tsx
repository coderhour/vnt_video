import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import {
  A3, AMBER, At, B4, BLUE, Badge, Bar24, Card, Chip, Circ, Dt, EqSplit, Fig, G3, GREEN, Hatch, I1, L, Ln, M0, MV, Mk, O, P2, PURPLE, Pg, RED, SLATE, Svg, TCA, TCB, TAB, TICK, TexRow, type XY, footAB, lineEnd, sq, wf,
} from './parts';

const ABI: XY[] = [A3, B4, I1];
const BCI: XY[] = [B4, O, I1];
const CAI: XY[] = [O, A3, I1];
const SL = { ab: 'rgba(12,194,129,0.42)', cb: 'rgba(123,97,255,0.42)', ca: 'rgba(245,165,36,0.45)' };

// ============================================================ sol1-answer
export const Sol1Answer: SceneComponent = ({ scene }) => {
  const [tb, , ta] = sq(scene, 0, 'ten two ten');
  const t5 = wf(scene, 1, 'five');
  return (
    <>
      <Fig m={M0} letters fill="rgba(12,194,129,0.05)" />
      <Svg>
        <Pg m={M0} pts={ABI} fill="rgba(12,194,129,0.45)" stroke={GREEN} start={-999} />
        <Circ m={M0} c={I1} r={2} color={BLUE} w={5} start={-999} />
        <Dt m={M0} p={I1} color={C.ink} start={-999} r={11} />
      </Svg>
      <At m={M0} p={I1} dx={34} dy={44} start={-999}>I</At>
      <EqSplit x={980} y={100} size={80} parts={[['\\dfrac{10\\cdot 2}{2}', tb], ['=10', ta]]} />
      <EqSplit x={980} y={330} size={80} parts={[['\\dfrac{10}{24}', sq(scene, 1, 'ten')[0]], ['=\\dfrac{5}{12}', t5]]} />
      <Badge x={980} y={600} w={640} h={230} tex={'\\text{B}\\cdot\\dfrac{5}{12}'} size={72} start={wf(scene, 2, 'answer')} chimeAt={lineEnd(scene, 2)} />
      <Confetti x={1300} y={700} start={lineEnd(scene, 2)} seed={7} />
    </>
  );
};

// ============================================================ sol2-slices
const Creases: React.FC<{ s: number[]; end?: number }> = ({ s, end }) => (
  <>
    <Ln m={M0} a={A3} b={I1} color={SLATE} w={8} start={s[0]} end={end} />
    <Ln m={M0} a={B4} b={I1} color={SLATE} w={8} start={s[1]} end={end} />
    <Ln m={M0} a={O} b={I1} color={SLATE} w={8} start={s[2]} end={end} />
    <Dt m={M0} p={I1} color={C.ink} start={s[2] + 6} end={end} r={11} />
  </>
);
export const Slices: SceneComponent = ({ scene }) => {
  const bar = sq(scene, 4, 'ten eight six');
  return (
    <>
      <Fig
        m={M0}
        letters
        fill="rgba(12,194,129,0.04)"
        sides={{
          AB: { color: GREEN, w: 14, start: L(scene, 2, 0.12) },
          CB: { color: PURPLE, w: 14, start: L(scene, 2, 0.4) },
          CA: { color: AMBER, w: 14, start: L(scene, 2, 0.65) },
        }}
      />
      <Svg>
        <Pg m={M0} pts={ABI} fill={SL.ab} start={L(scene, 1, 0.1)} />
        <Pg m={M0} pts={BCI} fill={SL.cb} start={L(scene, 1, 0.4)} />
        <Pg m={M0} pts={CAI} fill={SL.ca} start={L(scene, 1, 0.7)} />
        <Creases s={[L(scene, 0, 0.35), L(scene, 0, 0.55), L(scene, 0, 0.75)]} />
        <Ln m={M0} a={I1} b={TAB} color={GREEN} w={9} start={L(scene, 3, 0.2)} />
        <Ln m={M0} a={I1} b={TCB} color={PURPLE} w={9} start={L(scene, 3, 0.35)} />
        <Ln m={M0} a={I1} b={TCA} color={AMBER} w={9} start={L(scene, 3, 0.5)} />
        <Hatch m={M0} a={I1} b={TAB} color={C.ink} start={L(scene, 3, 0.7)} />
        <Hatch m={M0} a={I1} b={TCB} color={C.ink} start={L(scene, 3, 0.7)} />
        <Hatch m={M0} a={I1} b={TCA} color={C.ink} start={L(scene, 3, 0.7)} />
      </Svg>
      <At m={M0} p={I1} dx={38} dy={44} start={L(scene, 0, 0.8)}>I</At>
      <Chip x={1000} y={200} start={L(scene, 1, 0.2)} end={L(scene, 2, 0)} color={C.violet} size={52}>one slice per side</Chip>
      <Chip x={1000} y={200} start={L(scene, 2, 0.3)} end={L(scene, 3, 0)} color={C.violet} size={52}>base = a side</Chip>
      <Chip x={1000} y={200} start={L(scene, 3, 0.3)} color={C.violet} size={52}>height = r, all three</Chip>
      <Bar24 x={1000} y={420} starts={bar} />
      <Chip x={1000} y={640} start={wf(scene, 4, 'compare')} color={SLATE} size={48}>areas compare like the bases</Chip>
    </>
  );
};

// ============================================================ sol2-answer
export const Sol2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const brace = wf(scene, 0, 'twenty');
  const [p10] = sq(scene, 0, 'ten', 'gets');
  const one = wf(scene, 3, 'nearest');
  const peri = wf(scene, 2, 'perimeter'), area = wf(scene, 2, 'area');
  return (
    <>
      <Fig m={M0} letters fill="rgba(12,194,129,0.04)" numColor={{ AB: GREEN, CB: PURPLE, CA: '#d98a0b' }} />
      <Svg>
        <Pg m={M0} pts={ABI} fill={SL.ab} start={-999} />
        <Pg m={M0} pts={BCI} fill={SL.cb} start={-999} />
        <Pg m={M0} pts={CAI} fill={SL.ca} start={-999} />
        <Creases s={[-999, -999, -999]} />
        {ease(f, brace, 10) > 0 && (
          <g stroke={SLATE} strokeWidth={5} opacity={ease(f, brace, 10)} fill="none" strokeLinecap="round">
            <path d="M1000 382 V368 H1864 V382" />
          </g>
        )}
      </Svg>
      <EqSplit x={1000} y={110} size={56} parts={[
        ['\\dfrac{10}{10+8+6}', p10 - 14],
        ['=\\dfrac{10}{24}', brace],
        ['=\\dfrac{5}{12}', wf(scene, 1, 'five')],
      ]} />
      <TexRow x={1432} y={280} w={200} tex={'24'} size={64} start={brace} color={SLATE} />
      <Bar24 x={1000} y={400} starts={[-999, -999, -999]} hi={0} />
      <Chip x={1000} y={590} start={wf(scene, 1, 'never')} end={wf(scene, 2, 'this')} color={GREEN} solid size={56}>no r needed!</Chip>
      <Chip x={1000} y={575} start={peri} end={one} color={C.violet} size={50}>perimeter 24</Chip>
      <Chip x={1450} y={575} start={area} end={one} color={AMBER} size={50}>area 24</Chip>
      <EqSplit x={1000} y={680} size={56} end={one} parts={[['\\text{area}=\\dfrac{r\\cdot 24}{2}', wf(scene, 2, 'because')], ['=\\dfrac{2\\cdot 24}{2}', wf(scene, 2, 'two')], ['=24', wf(scene, 2, 'two', 0, 8)]]} />
      <Chip x={1000} y={650} start={one} color={C.violet} size={50}>nearest a side?</Chip>
      <TexRow x={1500} y={600} tex={'\\dfrac{\\text{that side}}{\\text{perimeter}}'} size={60} start={wf(scene, 3, 'that side')} box={C.violet} />
    </>
  );
};

// ============================================================ traps
const MIDS: [XY, XY][] = [[A3, [4, 0]], [B4, [0, 3]], [O, [4, 3]]];
const TrapHead: React.FC<{ s: number; e?: number; letter: string; tex: string }> = ({ s, e, letter, tex }) => (
  <Chip x={980} y={90} start={s} end={e} color={RED} solid size={56}>
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, padding: '10px 0' }}>{letter}<Tex tex={tex} size={56} color="#fff" /></span>
  </Chip>
);
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0), t4 = L(scene, 4, 0), t5 = L(scene, 5, 0);
  const g = G3;
  const ghost = ease(f, wf(scene, 3, 'equally'), 10) * (1 - ease(f, t4, 8));
  return (
    <>
      <Fig m={M0} letters fill="rgba(12,194,129,0.04)" />
      <Svg>
        {/* L0 D: CB and CA slices outlined red */}
        <Pg m={M0} pts={CAI} fill="rgba(239,67,67,0.30)" stroke={RED} start={wf(scene, 0, 'rest')} end={t1} />
        <Pg m={M0} pts={BCI} fill="rgba(239,67,67,0.30)" stroke={RED} start={wf(scene, 0, 'rest')} end={t1} />
        {/* L1 A: the CB slice */}
        <Pg m={M0} pts={BCI} fill={SL.cb} stroke={PURPLE} start={wf(scene, 1, 'slice')} end={t2} />
        <Creases s={[-999, -999, -999]} end={t2} />
        {/* L2-3: corner-to-midpoint lines meet at G */}
        <Pg m={M0} pts={[A3, B4, g]} fill="rgba(239,67,67,0.28)" start={wf(scene, 3, 'three')} end={t4} />
        {MIDS.map(([a, b], i) => (
          <g key={i}>
            <Ln m={M0} a={a} b={b} color={RED} w={6} start={wf(scene, 2, 'corner', 0, 10 * i)} end={t4} />
            <Dt m={M0} p={b} color={AMBER} r={9} start={wf(scene, 2, 'corner', 0, 10 * i)} end={t4} />
          </g>
        ))}
        <Dt m={M0} p={g} color={RED} r={14} start={wf(scene, 2, 'middle')} end={t4} />
        {/* L3: G's three unequal distances; I is the grey ghost */}
        <Ln m={M0} a={g} b={[0, g[1]]} color={RED} w={9} start={wf(scene, 3, 'meeting')} end={t4} />
        <Ln m={M0} a={g} b={[g[0], 0]} color={RED} w={9} start={wf(scene, 3, 'meeting', 0, 10)} end={t4} />
        <Ln m={M0} a={g} b={footAB(g)} color={RED} w={9} start={wf(scene, 3, 'meeting', 0, 20)} end={t4} />
        {ghost > 0 && <circle cx={P2(M0, I1)[0]} cy={P2(M0, I1)[1]} r={13} fill="#cbd5e1" stroke={SLATE} strokeWidth={3} opacity={ghost} />}
        {/* L4 E: AB and CA slices together */}
        <Pg m={M0} pts={ABI} fill="rgba(239,67,67,0.30)" stroke={RED} start={wf(scene, 4, 'counted')} end={t5} />
        <Pg m={M0} pts={CAI} fill="rgba(239,67,67,0.30)" stroke={RED} start={wf(scene, 4, 'counted')} end={t5} />
        {/* L5: the real slice for the answer */}
        <Pg m={M0} pts={ABI} fill={SL.ab} stroke={GREEN} start={wf(scene, 5, 'five')} />
        <Dt m={M0} p={I1} color={C.ink} start={wf(scene, 5, 'five')} r={11} />
      </Svg>
      <At m={M0} p={g} dx={2} dy={-64} color={RED} start={wf(scene, 2, 'middle', 0, 6)} end={t4}>G</At>
      <At m={M0} p={I1} dx={-34} dy={-66} color={SLATE} o={ghost}>I</At>
      <At m={M0} p={I1} dx={38} dy={44} start={wf(scene, 5, 'five', 0, 6)}>I</At>
      {/* L0 D */}
      <TrapHead s={wf(scene, 0, 'seven')} e={t1} letter="D" tex={'\\dfrac{7}{12}'} />
      <TexRow x={980} y={310} tex={'\\dfrac{8+6}{24}=\\dfrac{7}{12}'} size={76} start={wf(scene, 0, 'rest')} end={t1} />
      <Chip x={980} y={520} start={wf(scene, 0, 'not')} end={t1} color={RED} size={48}>NOT nearest AB</Chip>
      {/* L1 A */}
      <TrapHead s={wf(scene, 1, 'one')} e={t2} letter="A" tex={'\\dfrac{1}{3}'} />
      <TexRow x={980} y={310} tex={'\\dfrac{8}{24}=\\dfrac13'} size={76} start={wf(scene, 1, 'eight')} end={t2} />
      <Chip x={980} y={520} start={wf(scene, 1, 'nearest')} end={t2} color={PURPLE} size={48}>nearest CB</Chip>
      {/* L2-3 A again, from the middles */}
      <TrapHead s={wf(scene, 2, 'one')} e={t4} letter="A" tex={'\\dfrac{1}{3}'} />
      <Chip x={980} y={520} start={wf(scene, 2, 'corner')} end={t3} color={RED} size={48}>corner to middle of opposite side</Chip>
      <TexRow x={980} y={310} tex={'3\\text{ equal slices}\\to\\dfrac13'} size={68} start={wf(scene, 3, 'equal')} end={t4} />
      <Card x={980} y={500} w={880} size={50} start={wf(scene, 3, "isn't")} end={t4} color={RED}>G is NOT equally far from the three sides</Card>
      <Chip x={980} y={700} start={wf(scene, 3, 'equally')} end={t4} color={SLATE} size={48}>grey dot = the incenter I</Chip>
      {/* L4 E */}
      <TrapHead s={wf(scene, 4, 'two')} e={t5} letter="E" tex={'\\dfrac{2}{3}'} />
      <TexRow x={980} y={310} tex={'\\dfrac{10+6}{24}=\\dfrac{16}{24}=\\dfrac23'} size={68} start={wf(scene, 4, 'counted')} end={t5} />
      <Chip x={980} y={520} start={wf(scene, 4, 'counted')} end={t5} color={AMBER} size={48}>added CA's slice</Chip>
      {/* L5 C */}
      <TrapHead s={wf(scene, 5, 'one')} letter="C" tex={'\\dfrac{1}{2}'} />
      <TexRow x={980} y={310} tex={'\\dfrac{5}{12}<\\dfrac{6}{12}=\\dfrac12'} size={72} start={wf(scene, 5, 'five')} />
      <Chip x={980} y={520} start={wf(scene, 5, 'bit')} color={RED} size={48}>a bit less than half</Chip>
      <Mk x={980} y={650} ok start={lineEnd(scene, 5)} size={90} />
      <Chip x={1100} y={654} start={lineEnd(scene, 5) + 6} color={C.green} solid size={60}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, padding: '10px 0' }}>B<Tex tex={'\\dfrac{5}{12}'} size={56} color="#fff" /></span>
      </Chip>
    </>
  );
};

// ============================================================ variant (legs 8 and 15)
const VCARD = (
  <>
    Your turn! A right triangle has legs <Tex tex="8" size={48} /> and <Tex tex="15" size={48} />, and hypotenuse <Tex tex="17" size={48} />. What is the probability that a random point is closest to the leg of length <Tex tex="8" size={48} />?
  </>
);
const VCardBox: React.FC<{ w: number; start: number }> = ({ w, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: 100, top: 134, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: 48, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      {VCARD}
    </div>
  );
};
export const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <Fig m={MV} v={8} h={15} hyp={17} start={0} sides={{ CA: { color: AMBER, w: 14, start: wf(scene, 1, 'eight') } }} />
    <VCardBox w={1300} start={4} />
    <Chip x={1000} y={620} start={wf(scene, 1, 'eight')} color={AMBER} solid size={54}>closest to this leg?</Chip>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig m={MV} v={8} h={15} hyp={17} start={-999} sides={{ CA: { color: AMBER, w: 14 } }} />
    <VCardBox w={1180} start={-999} />
    <Countdown scene={scene} seconds={5} x={1580} y={600} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const VI: XY = [3, 3];
export const VariantSol: SceneComponent = ({ scene }) => {
  const [v40] = sq(scene, 0, 'forty');
  const [, rr] = sq(scene, 2, 'eight three');
  return (
    <>
      <Fig m={MV} v={8} h={15} hyp={17} start={-999} letters tintStart={wf(scene, 4, 'sixty')} fill="rgba(60,131,246,0.10)" sides={{ CA: { color: AMBER, w: 12 } }} />
      <Svg>
        <Pg m={MV} pts={[O, [0, 8], VI]} fill="rgba(245,165,36,0.40)" stroke={AMBER} start={wf(scene, 1, 'one')} />
        <Dt m={MV} p={VI} color={C.ink} start={wf(scene, 1, 'one')} r={11} />
        <Circ m={MV} c={VI} r={3} color={BLUE} w={6} start={rr} />
        <Ln m={MV} a={VI} b={[0, 3]} color={AMBER} w={8} start={rr} />
      </Svg>
      <At m={MV} p={VI} dx={26} dy={-34} start={wf(scene, 1, 'one', 0, 6)} size={48}>I</At>
      <At m={MV} p={[1.5, 3]} dx={0} dy={-34} color={AMBER} start={rr} size={48}>r</At>
      <EqSplit x={1040} y={110} size={60} parts={[['8+15+17', wf(scene, 0, 'perimeter')], ['=40', v40]]} />
      <EqSplit x={1040} y={200} size={60} color={GREEN} parts={[['\\dfrac{8}{40}', wf(scene, 1, 'eight')], ['=\\dfrac{1}{5}', wf(scene, 1, 'five')]]} />
      <EqSplit x={1040} y={360} size={60} parts={[['(8-r)', wf(scene, 2, 'eight')], ['{}+(15-r)', wf(scene, 2, 'fifteen')], ['=17', wf(scene, 2, 'seventeen')]]} />
      <EqSplit x={1040} y={470} size={60} parts={[['23-2r=17', wf(scene, 2, 'so')]]} />
      <TexRow x={1480} y={455} tex={'r=3'} size={60} start={wf(scene, 2, 'three')} box={BLUE} />
      <EqSplit x={1040} y={650} size={56} parts={[['\\dfrac{8\\cdot 3}{2}', wf(scene, 3, 'eight')], ['=12', wf(scene, 3, 'twelve')]]} />
      <EqSplit x={1460} y={650} size={56} parts={[['\\dfrac{8\\cdot 15}{2}', wf(scene, 4, 'eight')], ['=60', wf(scene, 4, 'sixty')]]} />
      <Badge x={100} y={130} w={760} h={200} tex={'\\dfrac{12}{60}=\\dfrac{1}{5}'} size={60} start={wf(scene, 5, 'twelve')} chimeAt={lineEnd(scene, 5)} />
      <Confetti x={480} y={220} start={lineEnd(scene, 5)} seed={5} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Fig m={M0} letters fill="rgba(12,194,129,0.04)" />
    <Svg>
      <Pg m={M0} pts={ABI} fill={SL.ab} start={L(scene, 0, 0.1)} />
      <Pg m={M0} pts={BCI} fill={SL.cb} start={L(scene, 0, 0.3)} />
      <Pg m={M0} pts={CAI} fill={SL.ca} start={L(scene, 0, 0.5)} />
      <Creases s={[L(scene, 0, 0.1), L(scene, 0, 0.3), L(scene, 0, 0.5)]} />
    </Svg>
    <At m={M0} p={I1} dx={38} dy={44} start={L(scene, 0, 0.6)}>I</At>
    <Card x={980} y={200} w={860} size={58} start={wf(scene, 0, 'incenter')} color={C.violet}>Split at the incenter</Card>
    <TexRow x={980} y={380} tex={'\\dfrac{\\text{side}}{\\text{perimeter}}'} size={76} start={wf(scene, 1, 'perimeter')} box={GREEN} />
    <SignOff start={wf(scene, 2, 'happy')} text="Happy solving!" />
  </>
);
void TCA; void TCB; void TAB; void footAB; void Hatch;
