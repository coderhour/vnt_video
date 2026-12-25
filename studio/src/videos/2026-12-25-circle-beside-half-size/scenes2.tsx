import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Base, DARK, Dt, Letters, LM, M, P, PDot, Pg2, RM, Shade, T } from './fig';
import { AMBER, At, Badge, Card, Chip, GREEN, L, Ln, O, P2, PURPLE, RED, RightMark, Svg, TICK, TexRow, type XY, win, tG, tP, tR } from './parts';
import { Choices, QCard } from './scenes1';

const X = 960;

// ============================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e5 = L(scene, 5, 0.0);
  const e4 = L(scene, 4, 0.0);
  const sz = 52;
  const thick = win(f, L(scene, 5, 0.3));
  return (
    <>
      <Base m={LM} />
      <Shade m={LM} />
      <Pg2 m={LM} pts={[O, M, P]} fill="rgba(123,97,255,0.22)" start={L(scene, 0, 0.1)} />
      <Svg>
        <Ln m={LM} a={O} b={P} color={GREEN} w={8} start={L(scene, 0, 0.1)} />
        <Ln m={LM} a={M} b={P} color={PURPLE} w={8} start={L(scene, 0, 0.1)} />
        <Ln m={LM} a={O} b={M} color={PURPLE} w={8 + 6 * thick} start={L(scene, 0, 0.1)} />
        <Ln m={LM} a={O} b={T} color={C.ink} w={7} dash="14 12" start={L(scene, 5, 0.45)} />
        <Ln m={LM} a={P} b={T} color={C.ink} w={8} dash="14 12" start={L(scene, 5, 0.45)} />
      </Svg>
      <RightMark m={LM} at={T} start={L(scene, 5, 0.7)} size={26} />
      <Letters m={LM} t start={-999} />
      <PDot m={LM} start={L(scene, 0, 0.1)} />
      <At m={LM} p={[1.5, 0]} dy={48} start={L(scene, 0, 0.3)} size={52} color={PURPLE}>3</At>
      <At m={LM} p={[-1, 1.33]} dx={-70} dy={-20} start={L(scene, 0, 0.5)} end={L(scene, 5, 0.3)} size={46} color="#0a9a66">6 − r</At>
      <At m={LM} p={[0.5, 1.33]} dx={80} dy={-4} start={L(scene, 0, 0.7)} end={L(scene, 5, 0.3)} size={46} color={PURPLE}>3 + r</At>
      <At m={LM} p={[-2, 1.33]} dx={-36} start={L(scene, 5, 0.6)} size={52} color={C.ink}>r</At>
      <TexRow x={X} y={90} tex="3+(6-r)+(3+r)=12" size={sz} start={L(scene, 1, 0.2)} end={L(scene, 1, 0.5)} />
      <TexRow x={X} y={90} tex="3+6-\cancel{r}+3+\cancel{r}=12" size={sz} start={L(scene, 1, 0.5)} end={e5} />
      <Chip x={1400} y={250} start={L(scene, 2, 0.1)} end={e5} color={C.violet} solid size={44}>Heron's formula</Chip>
      <TexRow x={X} y={230} tex="s=\dfrac{12}{2}=6" size={sz} start={L(scene, 2, 0.55)} end={e5} />
      <TexRow x={X} y={380} tex={`6-3=${tP('3')}`} size={sz} start={L(scene, 3, 0.2)} end={e5} />
      <TexRow x={X} y={460} tex={`6-(6-r)=${tG('r')}`} size={sz} start={L(scene, 3, 0.45)} end={e5} />
      <TexRow x={X} y={540} tex={`6-(3+r)=${tR('3-r')}`} size={sz} start={L(scene, 3, 0.7)} end={e5} />
      <TexRow x={X} y={650} tex="A^2=6\cdot 3\cdot r\cdot(3-r)" size={sz} start={L(scene, 4, 0.5)} end={e5} />
      <TexRow x={X} y={740} tex="=18r\,(3-r)" size={sz} start={L(scene, 4, 0.85)} end={e5} />
      {/* L5 on */}
      <TexRow x={X} y={90} tex="A^2=18r\,(3-r)" size={sz} start={e5 + 4} end={L(scene, 7, 0.0)} />
      <TexRow x={X} y={200} tex="A=\dfrac{1}{2}\cdot 3\cdot r=\dfrac{3r}{2}" size={sz} start={L(scene, 5, 0.6)} end={L(scene, 7, 0.0)} />
      <TexRow x={X} y={340} tex="A^2=\dfrac{9r^2}{4}" size={sz} start={L(scene, 6, 0.3)} end={L(scene, 7, 0.0)} />
      <TexRow x={X} y={490} tex="18r\,(3-r)=\dfrac{9r^2}{4}" size={sz} start={L(scene, 6, 0.65)} end={L(scene, 7, 0.0)} box={PURPLE} />
      <TexRow x={X} y={90} tex="2(3-r)=\dfrac{r}{4}" size={sz} start={L(scene, 7, 0.2)} end={L(scene, 9, 0.0)} />
      <Chip x={1450} y={105} start={L(scene, 7, 0.2)} end={L(scene, 9, 0.0)} color={C.muted} size={34}>r isn't 0</Chip>
      <TexRow x={X} y={210} tex="8(3-r)=r" size={sz} start={L(scene, 7, 0.65)} end={L(scene, 9, 0.0)} box={PURPLE} />
      <TexRow x={X} y={330} tex="24-8r=r" size={sz} start={L(scene, 8, 0.1)} end={L(scene, 9, 0.0)} />
      <TexRow x={X} y={420} tex="24=9r" size={sz} start={L(scene, 8, 0.4)} end={L(scene, 9, 0.0)} />
      <TexRow x={X} y={500} tex="r=\dfrac{24}{9}=\dfrac{8}{3}" size={sz + 4} start={L(scene, 8, 0.65)} />
      <Badge x={X} y={660} w={260} h={150} tex="\dfrac{8}{3}" start={L(scene, 8, 0.8)} chimeAt={scene.lines[8].from + scene.lines[8].frames} size={52} />
      <Chip x={X} y={190} start={L(scene, 9, 0.1)} color={GREEN} solid size={42}>perimeter has no r → Heron</Chip>
      <Chip x={X} y={310} start={L(scene, 9, 0.5)} color={PURPLE} solid size={42}>otherwise → two right triangles</Chip>
    </>
  );
};

// ============================================================ traps
const Q = (c: XY, r: number, start: number, end: number | undefined, color: string, fill = 'none', dash?: string) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [x, y] = P2(LM, c);
  return <Svg><circle cx={x} cy={y} r={r * LM.s} fill={fill} stroke={color} strokeWidth={8} strokeDasharray={dash} opacity={o} /></Svg>;
};
const Head: React.FC<{ letter: string; val: string; start: number; end?: number }> = ({ letter, val, start, end }) => (
  <TexRow x={X} y={90} tex={tR(`\\text{${letter}}\\quad ${val}`)} size={56} start={start} end={end} box={RED} />
);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => L(scene, i, t);
  const c3: XY = [0, 3];
  const c24: XY = [-2.683, 2.4];
  const [ox, oy] = P2(LM, O);
  const [mx] = P2(LM, M);
  const [px, py] = P2(LM, c3);
  const [cx, cy] = P2(LM, c24);
  // gap between circle (r 2.4) and the smaller circle, along the line of centres
  const dx = 3 - c24[0], dy = -c24[1], dd = Math.hypot(dx, dy);
  const g0: XY = [c24[0] + (2.4 * dx) / dd, c24[1] + (2.4 * dy) / dd];
  const g1: XY = [3 - (3 * dx) / dd, (-3 * dy) / dd];
  const gp = win(f, s(6, 0.5));
  return (
    <>
      <Base m={LM} />
      {Q(c3, 3, s(0, 0.1), s(2, 0.0), RED, 'rgba(239,67,67,0.10)')}
      <Shade m={LM} start={s(2, 0.0)} end={s(6, 0.0)} />
      {Q(c24, 2.4, s(6, 0.0), undefined, RED, 'rgba(239,67,67,0.08)', '14 10')}
      {/* L1: overlap with the smaller circle */}
      {win(f, s(1, 0.1), s(2, 0.0)) > 0 && (
        <Svg o={win(f, s(1, 0.1), s(2, 0.0))}>
          <defs><clipPath id="sm"><circle cx={mx} cy={oy} r={3 * LM.s} /></clipPath></defs>
          <circle cx={px} cy={py} r={3 * LM.s} fill="rgba(239,67,67,0.45)" clipPath="url(#sm)" />
          <polygon points={`${ox},${oy} ${mx},${oy} ${ox},${py}`} fill="rgba(123,97,255,0.12)" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        </Svg>
      )}
      <Letters m={LM} start={-999} end={s(2, 0)} />
      <At m={LM} p={[0, 1.5]} dx={-34} start={s(1, 0.1)} end={s(2, 0)} size={50}>3</At>
      <At m={LM} p={[1.5, 0]} dy={-34} start={s(1, 0.1)} end={s(2, 0)} size={50}>3</At>
      <At m={LM} p={O} dy={48} start={s(0, 0.1)} end={s(2, 0)} size={50}>O</At>
      <Letters m={LM} start={s(2, 0)} />
      {/* L2: d bracket */}
      <Svg>
        <Ln m={LM} a={T} b={O} color="#0a9a66" w={12} start={s(2, 0.3)} end={s(3, 0)} />
      </Svg>
      <At m={LM} p={[-1, 0]} dy={104} start={s(2, 0.4)} end={s(3, 0)} size={54} color="#0a9a66">d = 2</At>
      {gp > 0 && (
        <Svg o={gp}>
          <Ln m={LM} a={g0} b={g1} color={RED} w={14} start={s(6, 0.5)} />
        </Svg>
      )}
      <At m={LM} p={[0.1, 2.6]} start={s(6, 0.7)} size={46} color={RED}>gap</At>
      {/* right panel */}
      <Head letter="E" val="3" start={s(0, 0.1)} end={s(2, 0)} />
      <PDot m={LM} c={c3} start={s(1, 0.1)} end={s(2, 0)} />
      <TexRow x={X} y={230} tex={tR('MP^2=3^2+3^2=18')} size={54} start={s(1, 0.4)} end={s(2, 0)} />
      <TexRow x={X} y={340} tex={tR('\\text{touching needs }(3+3)^2=36')} size={54} start={s(1, 0.7)} end={s(2, 0)} />
      <Head letter="A" val="2" start={s(2, 0.1)} end={s(3, 0)} />
      <TexRow x={X} y={230} tex={tR('d=2,\\ \\ r=\\dfrac{8}{3}')} size={60} start={s(2, 0.5)} end={s(3, 0)} />
      <Head letter="B" val="\dfrac{9}{4}" start={s(3, 0.05)} end={s(5, 0)} />
      <TexRow x={X} y={280} tex="d=3\ \Rightarrow\ 12r=36-9=27" size={50} start={s(3, 0.45)} end={s(5, 0)} />
      <TexRow x={X} y={370} tex={tR('r=\\dfrac{27}{12}=\\dfrac{9}{4}')} size={54} start={s(3, 0.8)} end={s(5, 0)} />
      <TexRow x={X} y={510} tex="d^2+6d=9+18=27" size={52} start={s(4, 0.35)} end={s(5, 0)} />
      <TexRow x={X} y={610} tex={tR('6r=6\\times\\dfrac{9}{4}=13.5\\ \\neq\\ 27')} size={52} start={s(4, 0.7)} end={s(5, 0)} />
      <Head letter="C" val="\dfrac{12}{5}" start={s(5, 0.05)} />
      <TexRow x={X} y={290} tex="8(3-r)=8\times\dfrac{3}{5}=\dfrac{24}{5}" size={52} start={s(5, 0.5)} />
      <TexRow x={X} y={430} tex={tR('\\dfrac{24}{5}=2\\times\\dfrac{12}{5}')} size={54} start={s(6, 0.15)} />
      <TexRow x={X} y={560} tex="\text{but it should equal } r" size={50} start={s(6, 0.4)} />
    </>
  );
};

// ============================================================ variant
const VC = 4, VA = 2;
const SK: XY = [-1.6, 2.7];
const SKR = 2.4;
const Sketch: React.FC<{ start: number; end?: number; qEnd?: number }> = ({ start, end, qEnd }) => (
  <>
    <Shade m={LM} c={SK} r={SKR} start={start} end={end} dash />
    <At m={LM} p={SK} start={start} end={qEnd ?? end} size={90} color={DARK}>?</At>
    <At m={LM} p={[0, 6]} dy={-46} start={start} end={end} size={42} color={C.muted}>not to scale</At>
  </>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Base m={LM} c={VC} a={VA} />
    <Sketch start={L(scene, 1, 0.2)} />
    <Letters m={LM} mx={VC} start={L(scene, 0, 0.5)} six />
    <QCard x={940} y={110} w={940} size={44} variant start={4} hl={[L(scene, 0, 0.1), L(scene, 1, 0.1)]} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Base m={LM} c={VC} a={VA} />
    <Sketch start={-999} />
    <QCard x={940} y={70} w={940} size={36} variant hl={[0, 0]} />
    <Countdown scene={scene} seconds={5} x={1400} y={700} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VarAns: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => L(scene, i, t);
  const sz = 52;
  const PV: XY = [0, 3];
  const PS: XY = SK;
  const e2 = s(2, 0.0), e4 = s(4, 0.0);
  return (
    <>
      <Base m={LM} c={VC} a={VA} />
      <Sketch start={-999} end={s(5, 0.9)} qEnd={s(0, 0)} />
      <PDot m={LM} c={PS} start={s(0, 0.1)} end={s(5, 0.9)} />
      <PDot m={LM} c={PV} start={s(6, 0.1)} />
      <Shade m={LM} c={PV} r={3} start={s(6, 0.1)} />
      <Pg2 m={LM} pts={[O, [VC, 0], PS]} fill="rgba(123,97,255,0.2)" start={s(0, 0.1)} end={s(5, 0.9)} />
      <Pg2 m={LM} pts={[O, [VC, 0], PV]} fill="rgba(123,97,255,0.22)" start={s(6, 0.1)} />
      <Svg>
        <Ln m={LM} a={O} b={PS} color={GREEN} w={7} start={s(0, 0.1)} end={s(5, 0.9)} />
        <Ln m={LM} a={[VC, 0]} b={PS} color={PURPLE} w={7} start={s(0, 0.1)} end={s(5, 0.9)} />
        <Ln m={LM} a={O} b={PV} color={GREEN} w={8} start={s(6, 0.1)} />
        <Ln m={LM} a={[VC, 0]} b={PV} color={PURPLE} w={8} start={s(6, 0.1)} />
        <Ln m={LM} a={O} b={[VC, 0]} color={PURPLE} w={12} start={s(3, 0.4)} />
      </Svg>
      <Letters m={LM} mx={VC} start={-999} />
      <At m={LM} p={[2, 0]} dy={48} start={s(0, 0.3)} size={50} color={PURPLE}>4</At>
      <At m={LM} p={[-0.8, 1.35]} dx={-66} start={s(0, 0.5)} end={s(5, 0.9)} size={44} color="#0a9a66">6 − r</At>
      <At m={LM} p={[1.2, 1.35]} dx={60} dy={-50} start={s(0, 0.7)} end={s(5, 0.9)} size={44} color={PURPLE}>2 + r</At>
      <At m={LM} p={[0, 1.5]} dx={-36} start={s(6, 0.3)} size={50} color="#0a9a66">3</At>
      <At m={LM} p={[2.2, 1.7]} dx={50} dy={-40} start={s(6, 0.3)} size={50} color={PURPLE}>5</At>
      <Dt m={LM} p={[2.4, 1.2]} color={AMBER} r={11} start={s(6, 0.4)} />
      <Dt m={LM} p={[0, 6]} color={AMBER} r={11} start={s(6, 0.4)} />
      <TexRow x={X} y={90} tex="OM=6-2=4" size={sz} start={s(0, 0.3)} end={s(1, 0.0)} />
      <TexRow x={X} y={190} tex="4,\ \ 6-r,\ \ 2+r" size={sz} start={s(0, 0.7)} end={s(1, 0.0)} />
      <TexRow x={X} y={90} tex="4+(6-r)+(2+r)=12" size={sz} start={s(1, 0.1)} end={e2} />
      <TexRow x={X} y={190} tex="s=6" size={sz} start={s(1, 0.3)} end={e2} />
      <TexRow x={X} y={290} tex="6-4=2,\ \ 6-(6-r)=r" size={sz} start={s(1, 0.55)} end={e2} />
      <TexRow x={X} y={390} tex="6-(2+r)=4-r" size={sz} start={s(1, 0.8)} end={e2} />
      <TexRow x={X} y={90} tex="A^2=6\cdot 2\cdot r\,(4-r)" size={sz} start={s(2, 0.3)} end={e4} />
      <TexRow x={X} y={190} tex="=12r\,(4-r)" size={sz} start={s(2, 0.65)} end={e4} />
      <TexRow x={X} y={320} tex="A=\dfrac{1}{2}\cdot 4\cdot r=2r" size={sz} start={s(3, 0.3)} end={e4} />
      <TexRow x={X} y={450} tex="A^2=4r^2" size={sz} start={s(3, 0.65)} end={e4} />
      <TexRow x={X} y={90} tex="12r\,(4-r)=4r^2" size={sz} start={s(4, 0.2)} />
      <TexRow x={X} y={190} tex="3(4-r)=r" size={sz} start={s(4, 0.6)} box={PURPLE} />
      <TexRow x={X} y={300} tex="12-3r=r" size={sz} start={s(5, 0.1)} />
      <TexRow x={X} y={400} tex="12=4r" size={sz} start={s(5, 0.35)} />
      <Badge x={X} y={490} w={240} h={100} tex="3" start={s(5, 0.6)} chimeAt={scene.lines[5].from + scene.lines[5].frames} size={72} />
      <Card x={X} y={605} w={700} size={48} start={s(6, 0.35)} color={GREEN}>OP = 6 − 3 = 3</Card>
      <Card x={X} y={710} w={700} size={48} start={s(6, 0.7)} color={PURPLE}>MP = 5 = 2 + 3 ✓</Card>
    </>
  );
};

// ============================================================ recap
const Mini: React.FC<{ x: number; y: number; start: number; inside: boolean }> = ({ x, y, start, inside }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o }} width={400} height={290}>
      {inside ? (
        <>
          <circle cx={170} cy={140} r={130} fill="rgba(51,51,51,0.05)" stroke={C.ink} strokeWidth={8} />
          <circle cx={245} cy={140} r={55} fill="rgba(12,194,129,0.2)" stroke={GREEN} strokeWidth={8} />
          <circle cx={300} cy={140} r={12} fill={AMBER} stroke={C.ink} strokeWidth={4} />
          <text x={100} y={150} fontSize={56} fontWeight={900} fill={C.ink}>R</text>
          <text x={232} y={152} fontSize={50} fontWeight={900} fill="#0a9a66">r</text>
        </>
      ) : (
        <>
          <circle cx={110} cy={140} r={100} fill="rgba(51,51,51,0.05)" stroke={C.ink} strokeWidth={8} />
          <circle cx={270} cy={140} r={60} fill="rgba(12,194,129,0.2)" stroke={GREEN} strokeWidth={8} />
          <circle cx={210} cy={140} r={12} fill={AMBER} stroke={C.ink} strokeWidth={4} />
          <text x={90} y={150} fontSize={56} fontWeight={900} fill={C.ink}>R</text>
          <text x={258} y={152} fontSize={50} fontWeight={900} fill="#0a9a66">r</text>
        </>
      )}
    </svg>
  );
};
export const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => L(scene, i, t);
  const [rx] = P2(RM, [0, 0]);
  void rx;
  return (
    <>
      <Card x={110} y={110} w={1700} size={54} start={s(0, 0.1)} color={C.violet}>A touch → a distance between the centers</Card>
      <Mini x={90} y={260} start={s(0, 0.45)} inside />
      <TexRow x={200} y={560} tex={tG('R-r')} size={84} start={s(0, 0.5)} />
      <Chip x={90} y={690} start={s(0, 0.55)} color={GREEN} size={38}>inside touch: subtract</Chip>
      <Mini x={540} y={260} start={s(0, 0.7)} inside={false} />
      <TexRow x={680} y={560} tex={tP('R+r')} size={84} start={s(0, 0.75)} />
      <Chip x={560} y={690} start={s(0, 0.8)} color={PURPLE} size={38}>outside touch: add</Chip>
      <Base m={RM} start={s(1, 0.05)} />
      <Shade m={RM} start={s(1, 0.05)} />
      <Pg2 m={RM} pts={[O, M, P]} fill="rgba(123,97,255,0.22)" start={s(1, 0.1)} />
      <Svg>
        <Ln m={RM} a={O} b={P} color={GREEN} w={7} start={s(1, 0.1)} />
        <Ln m={RM} a={M} b={P} color={PURPLE} w={7} start={s(1, 0.1)} />
        <Ln m={RM} a={O} b={M} color={PURPLE} w={7} start={s(1, 0.1)} />
      </Svg>
      <At m={RM} p={[-1, 1.33]} dx={-60} start={s(1, 0.3)} size={40} color="#0a9a66">6 − r</At>
      <At m={RM} p={[0.5, 1.33]} dx={70} start={s(1, 0.3)} size={40} color={PURPLE}>3 + r</At>
      <TexRow x={1000} y={660} tex="3+(6-r)+(3+r)=12" size={54} start={s(1, 0.3)} end={s(1, 0.6)} />
      <TexRow x={1000} y={660} tex="3+6-\cancel{r}+3+\cancel{r}=12" size={54} start={s(1, 0.6)} />
      <SignOff start={s(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};
