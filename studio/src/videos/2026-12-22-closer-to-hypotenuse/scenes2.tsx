import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import {
  A3, AMBER, At, B4, BLUE, Badge, Bar12, Card, Chip, Circ, Dt, Fig, G3, GREEN, Hatch, I1, L, Ln, M0, MV, Mk, O, P2, PURPLE, Pg, QuestionCard, RED, SLATE, Svg, TCA, TCB, TAB, TICK, TexRow, type XY, footAB, tG, win,
} from './parts';

const ABI: XY[] = [A3, B4, I1];
const BCI: XY[] = [B4, O, I1];
const CAI: XY[] = [O, A3, I1];
const SL = { ab: 'rgba(12,194,129,0.42)', cb: 'rgba(123,97,255,0.42)', ca: 'rgba(245,165,36,0.45)' };

// ============================================================ sol1-answer
export const Sol1Answer: SceneComponent = ({ scene }) => (
  <>
    <Fig m={M0} fill="rgba(12,194,129,0.05)" />
    <Svg>
      <Pg m={M0} pts={ABI} fill="rgba(12,194,129,0.45)" stroke={GREEN} start={-999} />
      <Circ m={M0} c={I1} r={1} color={BLUE} w={5} start={-999} />
      <Dt m={M0} p={I1} color={C.ink} start={-999} r={11} />
    </Svg>
    <At m={M0} p={I1} dx={-34} dy={-30} start={-999}>I</At>
    <TexRow x={980} y={100} tex={'\\dfrac{5\\cdot1}{2}=\\dfrac52'} size={80} start={L(scene, 0, 0.35)} />
    <TexRow x={980} y={330} tex={'\\dfrac{5/2}{6}=\\dfrac{5}{12}'} size={80} start={L(scene, 1, 0.3)} glow={L(scene, 1, 0.3)} />
    <Badge x={980} y={600} w={640} h={230} tex={'\\text{C}\\cdot\\dfrac{5}{12}'} size={72} start={L(scene, 2, 0.15)} chimeAt={L(scene, 2, 0.85)} />
    <Confetti x={1300} y={700} start={L(scene, 2, 0.85)} seed={7} />
  </>
);

// ============================================================ sol2-slices
const Creases: React.FC<{ s: number[]; end?: number }> = ({ s, end }) => (
  <>
    <Ln m={M0} a={A3} b={I1} color={SLATE} w={8} start={s[0]} end={end} />
    <Ln m={M0} a={B4} b={I1} color={SLATE} w={8} start={s[1]} end={end} />
    <Ln m={M0} a={O} b={I1} color={SLATE} w={8} start={s[2]} end={end} />
    <Dt m={M0} p={I1} color={C.ink} start={s[2] + 6} end={end} r={11} />
  </>
);
export const Slices: SceneComponent = ({ scene }) => (
  <>
    <Fig
      m={M0}
      fill="rgba(12,194,129,0.04)"
      sides={{
        AB: { color: GREEN, w: 14, start: L(scene, 2, 0.12) },
        CB: { color: PURPLE, w: 14, start: L(scene, 2, 0.4) },
        CA: { color: AMBER, w: 14, start: L(scene, 2, 0.65) },
      }}
      numColor={{}}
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
    <Bar12 x={1000} y={420} start={L(scene, 4, 0.25)} span={90} />
    <Chip x={1000} y={640} start={L(scene, 4, 0.2)} color={SLATE} size={44}>areas compare like the bases</Chip>
  </>
);

// ============================================================ sol2-answer
export const Sol2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig m={M0} fill="rgba(12,194,129,0.04)" numColor={{ AB: GREEN, CB: PURPLE, CA: '#d98a0b' }} />
      <Svg>
        <Pg m={M0} pts={ABI} fill={SL.ab} start={-999} />
        <Pg m={M0} pts={BCI} fill={SL.cb} start={-999} />
        <Pg m={M0} pts={CAI} fill={SL.ca} start={-999} />
        <Creases s={[-999, -999, -999]} />
        {ease(f, L(scene, 0, 0.7), 10) > 0 && (
          <g stroke={SLATE} strokeWidth={5} opacity={ease(f, L(scene, 0, 0.7), 10)} fill="none" strokeLinecap="round">
            <path d="M1000 382 V368 H1792 V382" />
          </g>
        )}
      </Svg>
      <TexRow x={1000} y={80} tex={'\\dfrac{5}{5+4+3}=\\dfrac{5}{12}'} size={68} start={L(scene, 0, 0.15)} />
      <TexRow x={1396} y={290} w={200} tex={'12'} size={64} start={L(scene, 0, 0.7)} color={SLATE} />
      <Bar12 x={1000} y={400} start={-999} span={0} hi={0} />
      <Chip x={1000} y={590} start={L(scene, 1, 0.3)} end={L(scene, 2, 0.1)} color={GREEN} solid size={56}>no r needed!</Chip>
      <Chip x={1000} y={590} start={L(scene, 2, 0.3)} end={L(scene, 3, 0.1)} color={C.violet} size={52}>nearest ONE side?</Chip>
      <TexRow x={1000} y={640} tex={'P=\\dfrac{\\text{that side}}{\\text{perimeter}}'} size={60} start={L(scene, 3, 0.35)} box={C.violet} />
    </>
  );
};

// ============================================================ traps
const MIDS: [XY, XY][] = [[A3, [2, 0]], [B4, [0, 1.5]], [O, [2, 1.5]]];
const TrapHead: React.FC<{ s: number; e?: number; letter: string; tex: string }> = ({ s, e, letter, tex }) => (
  <Chip x={980} y={120} start={s} end={e} color={RED} solid size={56}>
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>{letter}<Tex tex={tex} size={56} color="#fff" /></span>
  </Chip>
);
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = L(scene, 3, 0), t4 = L(scene, 4, 0), t5 = L(scene, 5, 0);
  const g = G3;
  const ghost = ease(f, L(scene, 4, 0.55), 10) * (1 - ease(f, t5, 8));
  return (
    <>
      <Fig m={M0} fill="rgba(12,194,129,0.04)" />
      <Svg>
        <Pg m={M0} pts={CAI} fill="rgba(239,67,67,0.30)" stroke={RED} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} />
        <Pg m={M0} pts={BCI} fill="rgba(239,67,67,0.30)" stroke={RED} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} />
        <Pg m={M0} pts={CAI} fill={SL.ca} stroke={AMBER} start={L(scene, 1, 0.25)} end={L(scene, 2, 0)} />
        <Pg m={M0} pts={BCI} fill={SL.cb} stroke={PURPLE} start={L(scene, 2, 0.25)} end={t3} />
        <Creases s={[-999, -999, -999]} end={t3} />
        {/* L3: corner-to-midpoint lines meet at G */}
        <Pg m={M0} pts={[A3, B4, g]} fill="rgba(239,67,67,0.28)" start={L(scene, 3, 0.6)} end={t5} />
        {MIDS.map(([a, b], i) => (
          <g key={i}>
            <Ln m={M0} a={a} b={b} color={RED} w={6} start={L(scene, 3, 0.1 + 0.15 * i)} end={t5} />
            <Dt m={M0} p={b} color={AMBER} r={9} start={L(scene, 3, 0.1 + 0.15 * i)} end={t5} />
          </g>
        ))}
        <Dt m={M0} p={g} color={RED} r={14} start={L(scene, 3, 0.55)} end={t5} />
        {/* L4: G's three unequal distances; I is the grey ghost */}
        <Ln m={M0} a={g} b={[0, g[1]]} color={RED} w={9} start={L(scene, 4, 0.15)} end={t5} />
        <Ln m={M0} a={g} b={[g[0], 0]} color={RED} w={9} start={L(scene, 4, 0.3)} end={t5} />
        <Ln m={M0} a={g} b={footAB(g)} color={RED} w={9} start={L(scene, 4, 0.45)} end={t5} />
        {ghost > 0 && <circle cx={P2(M0, I1)[0]} cy={P2(M0, I1)[1]} r={13} fill="#cbd5e1" stroke={SLATE} strokeWidth={3} opacity={ghost} />}
        {/* L5: the real slice for the answer */}
        <Pg m={M0} pts={ABI} fill={SL.ab} stroke={GREEN} start={L(scene, 5, 0.2)} />
        <Dt m={M0} p={I1} color={C.ink} start={L(scene, 5, 0.2)} r={11} />
      </Svg>
      <At m={M0} p={g} dx={40} dy={50} color={RED} start={L(scene, 3, 0.65)} end={t5}>G</At>
      <At m={M0} p={I1} dx={-34} dy={-40} color={SLATE} o={ghost}>I</At>
      <At m={M0} p={I1} dx={38} dy={44} start={L(scene, 5, 0.25)}>I</At>
      {/* L0 E */}
      <TrapHead s={L(scene, 0, 0.1)} e={L(scene, 1, 0)} letter="E" tex={'\\dfrac{7}{12}'} />
      <TexRow x={980} y={310} tex={'\\dfrac{4+3}{12}=\\dfrac{7}{12}'} size={76} start={L(scene, 0, 0.45)} end={L(scene, 1, 0)} />
      <Chip x={980} y={520} start={L(scene, 0, 0.6)} end={L(scene, 1, 0)} color={RED} size={46}>the part NOT nearest AB</Chip>
      {/* L1 A */}
      <TrapHead s={L(scene, 1, 0.1)} e={L(scene, 2, 0)} letter="A" tex={'\\dfrac{1}{4}'} />
      <TexRow x={980} y={310} tex={'\\dfrac{3}{12}=\\dfrac14'} size={76} start={L(scene, 1, 0.4)} end={L(scene, 2, 0)} />
      <Chip x={980} y={520} start={L(scene, 1, 0.6)} end={L(scene, 2, 0)} color={AMBER} size={46}>that is the slice nearest CA</Chip>
      {/* L2 B */}
      <TrapHead s={L(scene, 2, 0.1)} e={t3} letter="B" tex={'\\dfrac{1}{3}'} />
      <TexRow x={980} y={310} tex={'\\dfrac{4}{12}=\\dfrac13'} size={76} start={L(scene, 2, 0.4)} end={t3} />
      <Chip x={980} y={520} start={L(scene, 2, 0.6)} end={t3} color={PURPLE} size={46}>that is the slice nearest CB</Chip>
      {/* L3 B again, from the midpoints */}
      <TrapHead s={L(scene, 3, 0.05)} e={t4} letter="B" tex={'\\dfrac{1}{3}'} />
      <TexRow x={980} y={310} tex={'3\\text{ equal slices}\\to\\dfrac13'} size={68} start={L(scene, 3, 0.7)} end={t4} />
      <Chip x={980} y={520} start={L(scene, 3, 0.6)} end={t4} color={RED} size={44}>corner to middle of opposite side</Chip>
      {/* L4 */}
      <Card x={980} y={170} w={880} size={50} start={L(scene, 4, 0.1)} end={t5} color={RED}>G is NOT equally far from the three sides</Card>
      <Chip x={980} y={420} start={L(scene, 4, 0.6)} end={t5} color={SLATE} size={44}>grey dot = the incenter I</Chip>
      {/* L5 D */}
      <TrapHead s={L(scene, 5, 0.05)} letter="D" tex={'\\dfrac{1}{2}'} />
      <TexRow x={980} y={310} tex={'\\dfrac{5}{12}<\\dfrac{6}{12}=\\dfrac12'} size={72} start={L(scene, 5, 0.3)} />
      <Chip x={980} y={520} start={L(scene, 5, 0.5)} color={RED} size={46}>a bit less than half</Chip>
      <Mk x={980} y={650} ok start={L(scene, 5, 0.75)} size={90} />
      <Chip x={1100} y={654} start={L(scene, 5, 0.8)} color={C.green} solid size={60}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>C<Tex tex={'\\dfrac{5}{12}'} size={56} color="#fff" /></span>
      </Chip>
    </>
  );
};

// ============================================================ variant (legs 5 and 12)
const VCARD = (
  <>
    Your turn! A right triangle has legs <Tex tex="5" size={46} /> and <Tex tex="12" size={46} />, and hypotenuse <Tex tex="13" size={46} />. What is the probability that a random point is closest to the leg of length <Tex tex="12" size={46} />?
  </>
);
const VCardBox: React.FC<{ w: number; start: number }> = ({ w, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: 100, top: 130, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: 46, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      {VCARD}
    </div>
  );
};
export const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <Fig m={MV} v={5} h={12} hyp={13} start={0} sides={{ CB: { color: GREEN, w: 14, start: L(scene, 1, 0.25) } }} />
    <VCardBox w={1300} start={4} />
    <Chip x={1000} y={620} start={L(scene, 1, 0.45)} color={GREEN} solid size={54}>closest to this leg?</Chip>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig m={MV} v={5} h={12} hyp={13} start={-999} sides={{ CB: { color: GREEN, w: 14 } }} />
    <VCardBox w={1180} start={-999} />
    <Countdown scene={scene} seconds={5} x={1580} y={600} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const VI: XY = [2, 2];
export const VariantSol: SceneComponent = ({ scene }) => (
  <>
    <Fig m={MV} v={5} h={12} hyp={13} start={-999} tintStart={L(scene, 4, 0.2)} fill="rgba(60,131,246,0.10)" sides={{ CB: { color: GREEN, w: 12 } }} />
    <Svg>
      <Pg m={MV} pts={[O, [12, 0], VI]} fill="rgba(12,194,129,0.40)" stroke={GREEN} start={L(scene, 1, 0.3)} />
      <Dt m={MV} p={VI} color={C.ink} start={L(scene, 1, 0.3)} r={11} />
      <Circ m={MV} c={VI} r={2} color={BLUE} w={6} start={L(scene, 2, 0.55)} />
      <Ln m={MV} a={VI} b={[2, 0]} color={GREEN} w={8} start={L(scene, 3, 0.3)} />
    </Svg>
    <At m={MV} p={VI} dx={-26} dy={-34} start={L(scene, 1, 0.35)} size={48}>I</At>
    <At m={MV} p={[2, 1]} dx={26} dy={0} color={GREEN} start={L(scene, 3, 0.35)} size={48}>r</At>
    <TexRow x={980} y={100} tex={'5+12+13=30'} size={64} start={L(scene, 0, 0.35)} />
    <TexRow x={980} y={195} tex={'\\dfrac{12}{30}=\\dfrac25'} size={64} start={L(scene, 1, 0.3)} color={GREEN} />
    <TexRow x={980} y={365} tex={'(5-r)+(12-r)=13'} size={64} start={L(scene, 2, 0.2)} />
    <TexRow x={980} y={460} tex={'r=2'} size={64} start={L(scene, 2, 0.65)} box={BLUE} />
    <TexRow x={960} y={590} tex={'\\dfrac{12\\cdot2}{2}=12'} size={56} start={L(scene, 3, 0.3)} />
    <TexRow x={1430} y={590} tex={'\\dfrac{5\\cdot12}{2}=30'} size={56} start={L(scene, 4, 0.3)} />
    <Badge x={100} y={150} w={760} h={210} tex={'\\dfrac{12}{30}=\\dfrac25'} size={76} start={L(scene, 5, 0.15)} chimeAt={L(scene, 5, 0.85)} />
    <Confetti x={480} y={250} start={L(scene, 5, 0.85)} seed={5} />
  </>
);

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Fig m={M0} fill="rgba(12,194,129,0.04)" />
    <Svg>
      <Pg m={M0} pts={ABI} fill={SL.ab} start={L(scene, 0, 0.1)} />
      <Pg m={M0} pts={BCI} fill={SL.cb} start={L(scene, 0, 0.3)} />
      <Pg m={M0} pts={CAI} fill={SL.ca} start={L(scene, 0, 0.5)} />
      <Creases s={[L(scene, 0, 0.1), L(scene, 0, 0.3), L(scene, 0, 0.5)]} />
    </Svg>
    <At m={M0} p={I1} dx={38} dy={44} start={L(scene, 0, 0.6)}>I</At>
    <Card x={980} y={200} w={860} size={58} start={L(scene, 0, 0.25)} color={C.violet}>Split at the incenter</Card>
    <TexRow x={980} y={380} tex={'P=\\dfrac{\\text{side}}{\\text{perimeter}}'} size={76} start={L(scene, 1, 0.35)} box={GREEN} />
    <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
  </>
);

// keep type-only helpers referenced
void QuestionCard; void Tex; void tG; void win; void TCA; void TCB; void RED;
