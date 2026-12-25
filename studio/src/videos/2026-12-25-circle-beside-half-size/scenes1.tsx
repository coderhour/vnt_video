import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Base, DARK, Dt, J, K, Letters, LM, M, MiniTri, P, PDot, Pg2, Shade, T, WM } from './fig';
import { AMBER, At, Badge, Card, Chip, GREEN, Hl, L, Ln, NEVER, O, P2, PURPLE, RED, RightMark, Svg, TICK, TexRow, type XY, win, tG, tP, tA } from './parts';

const FR: React.FC<{ tex: string; s?: number }> = ({ tex, s = 54 }) => <Tex tex={tex} size={s} />;
export const CH: React.ReactNode[] = ['2', <FR key="b" tex="\dfrac{9}{4}" />, <FR key="c" tex="\dfrac{12}{5}" />, <FR key="d" tex="\dfrac{8}{3}" />, '3'];

/** Answer choices as pills; `green` highlights one from `greenT`. */
export const Choices: React.FC<{ x: number; y: number; w: number; start: (i: number) => number; size?: number; gap?: number; always?: boolean; plain?: boolean; green?: number; greenT?: number }> = ({ x, y, w, start, size = 54, gap = 18, always, plain, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {(plain ? ['2', '9/4', '12/5', '8/3', '3'] : CH).map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), display: 'flex', alignItems: 'center', background: isG ? C.green : C.card, color: isG ? '#fff' : C.ink, borderRadius: 18, padding: '12px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900 }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8, fontWeight: 800, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {typeof c === 'string' ? c : <span style={{ color: isG ? '#fff' : C.ink }}>{c}</span>}
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[]; start?: number; variant?: boolean }> = ({ x, y, w, size, hl = [], start = -999, variant }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={size} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {variant ? (
        <>
          Keep the big circle {t('x^2+y^2=36')}. <Hl on={hl[0] ?? NEVER}>Now the smaller circle is {t('(x-4)^2+y^2=4')}.</Hl> <Hl on={hl[1] ?? NEVER}>A circle above the x-axis touches the axis, the big circle from inside and the smaller one from outside.</Hl> What is its radius?
        </>
      ) : (
        <>
          A circle lies above the x-axis and <Hl on={hl[2] ?? NEVER}>is tangent to it</Hl>. <Hl on={hl[0] ?? NEVER}>It is also tangent to the inside of the circle {t('x^2+y^2=36')}</Hl> and <Hl on={hl[1] ?? NEVER}>to the outside of the circle {t('(x-3)^2+y^2=9')}</Hl>. <Hl on={hl[3] ?? NEVER}>What is its radius?</Hl>
        </>
      )}
    </div>
  );
};

const Cross: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const p = win(f, start, end);
  if (p <= 0) return null;
  const [x, y] = P2(WM, P);
  return (
    <Svg o={p}>
      <line x1={x - 110} y1={y - 90} x2={x + 110} y2={y + 90} stroke={RED} strokeWidth={16} strokeLinecap="round" />
      <line x1={x + 110} y1={y - 90} x2={x - 110} y2={y + 90} stroke={RED} strokeWidth={16} strokeLinecap="round" />
    </Svg>
  );
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => (
  <>
    <Base m={WM} />
    <Shade m={WM} />
    <At m={WM} p={M} dy={-72} start={6} size={54} color={PURPLE}>radius 3</At>
    <At m={WM} p={P} start={14} end={L(scene, 1, 0.1)} size={120} color={RED}>3?</At>
    <Cross start={L(scene, 0, 0.8)} end={L(scene, 1, 0.1)} />
    <At m={WM} p={P} start={L(scene, 1, 0.15)} size={90} color={DARK}>r = ?</At>
  </>
);

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [L(scene, 5, 0.1), L(scene, 5, 0.42), L(scene, 5, 0.75), L(scene, 6, 0.1), L(scene, 6, 0.5)];
  const top: XY = [1.55, 5.8];
  return (
    <>
      <Base m={LM} bigFlash={L(scene, 0, 0.35)} smallFlash={L(scene, 1, 0.35)} axisFlash={L(scene, 2, 0.3)} />
      <Shade m={LM} />
      <Dt m={LM} p={O} color={C.ink} r={11} start={L(scene, 0, 0.45)} />
      <Svg><Ln m={LM} a={O} b={top} color={C.ink} w={6} start={L(scene, 0, 0.5)} /></Svg>
      <At m={LM} p={[0.78, 2.9]} dx={30} start={L(scene, 0, 0.7)} size={50}>6</At>
      <Letters m={LM} start={L(scene, 0, 0.5)} />
      <Dt m={LM} p={M} color={PURPLE} r={11} start={L(scene, 1, 0.45)} />
      <Svg><Ln m={LM} a={M} b={[3, 3]} color={PURPLE} w={6} start={L(scene, 1, 0.6)} /></Svg>
      <At m={LM} p={[3, 1.5]} dx={26} start={L(scene, 1, 0.75)} size={50} color={PURPLE}>3</At>
      <QCard x={940} y={90} w={940} size={42} start={4} hl={[L(scene, 0, 0.1), L(scene, 1, 0.1), L(scene, 2, 0.1), L(scene, 3, 0.55)]} />
      <Choices x={940} y={640} w={940} start={(i) => sh[i]} size={54} gap={18} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const dots: [XY, string, string][] = [[T, 'axis', GREEN], [K, 'big circle', C.ink], [J, 'smaller circle', PURPLE]];
  const top: XY = [-2, 16 / 3];
  return (
    <>
      <Base m={LM} />
      <Shade m={LM} />
      <Letters m={LM} />
      {dots.map(([p, , col], i) => <Dt key={i} m={LM} p={p} color={col === C.ink ? AMBER : AMBER} r={14} start={L(scene, 0, 0.15 + i * 0.28)} />)}
      {dots.map(([, s, col], i) => <Chip key={s} x={1000} y={170 + i * 130} start={L(scene, 0, 0.15 + i * 0.28)} color={col} solid size={56}>{s}</Chip>)}
      <PDot m={LM} start={L(scene, 1, 0.05)} />
      <Svg><Ln m={LM} a={P} b={top} color={GREEN} w={11} start={L(scene, 1, 0.3)} /></Svg>
      <At m={LM} p={[-2, 4]} dx={34} start={L(scene, 1, 0.5)} size={56} color="#0a9a66">r</At>
      <Card x={1000} y={600} w={820} size={50} start={L(scene, 1, 0.3)} color={GREEN}>find the radius <b>r</b></Card>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Base m={LM} />
    <Shade m={LM} />
    <At m={LM} p={P} start={-999} size={64} color={DARK}>r = ?</At>
    <QCard x={940} y={100} w={940} size={34} hl={[0, 0, 0, 0]} />
    <Choices x={940} y={350} w={940} start={() => 0} always plain size={40} gap={14} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '1400px 430px' }}>
      <Countdown scene={scene} seconds={5} x={1400} y={690} tick={TICK} />
    </div>
  </>
);

// ============================================================ sol1-touch
export const Touch1: SceneComponent = ({ scene }) => {
  const X = 960;
  return (
    <>
      <Base m={LM} />
      <Shade m={LM} />
      <Letters m={LM} />
      <PDot m={LM} start={L(scene, 0, 0.4)} />
      <Svg>
        <Ln m={LM} a={P} b={T} color={GREEN} w={10} start={L(scene, 1, 0.3)} />
        <Ln m={LM} a={O} b={P} color={C.ink} w={9} start={L(scene, 2, 0.35)} />
        <Ln m={LM} a={O} b={P} color={GREEN} w={11} start={L(scene, 3, 0.1)} />
        <Ln m={LM} a={P} b={K} color={AMBER} w={11} start={L(scene, 3, 0.1)} />
        <Ln m={LM} a={M} b={P} color={PURPLE} w={9} start={L(scene, 4, 0.3)} />
      </Svg>
      <Dt m={LM} p={T} color={AMBER} r={11} start={L(scene, 1, 0.3)} />
      <RightMark m={LM} at={T} start={L(scene, 1, 0.6)} size={26} />
      <At m={LM} p={[-2, 1.33]} dx={-34} start={L(scene, 1, 0.5)} size={54} color="#0a9a66">r</At>
      <Dt m={LM} p={K} color={AMBER} r={14} start={L(scene, 2, 0.5)} />
      <At m={LM} p={[-0.5, 0.67]} dx={-56} dy={0} start={L(scene, 3, 0.2)} size={50} color="#0a9a66">OP</At>
      <At m={LM} p={[-2.8, 3.73]} dx={-30} start={L(scene, 3, 0.35)} size={54} color={DARK}>r</At>
      <Dt m={LM} p={M} color={PURPLE} r={11} start={L(scene, 4, 0.15)} />
      <Dt m={LM} p={J} color={AMBER} r={11} start={L(scene, 4, 0.55)} />
      <At m={LM} p={[1.68, 0.7]} dx={32} dy={-8} start={L(scene, 4, 0.7)} size={50} color={PURPLE}>3</At>
      <At m={LM} p={[-0.8, 2.04]} dx={30} dy={-26} start={L(scene, 4, 0.8)} size={50} color={DARK}>r</At>
      <TexRow x={X} y={110} tex={tG('P\\text{ is }r\\text{ above the axis}')} size={54} start={L(scene, 1, 0.5)} box={GREEN} />
      <TexRow x={X} y={260} tex={tG('OP+r=6')} size={60} start={L(scene, 3, 0.5)} box={GREEN} />
      <TexRow x={X} y={380} tex={tG('OP=6-r')} size={60} start={L(scene, 3, 0.8)} box={GREEN} />
      <TexRow x={X} y={540} tex={tP('MP=3+r')} size={60} start={L(scene, 4, 0.8)} box={PURPLE} />
    </>
  );
};

// ============================================================ sol1-tri
export const Tri: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.25 * Math.sin(Math.min(1, Math.max(0, (f - L(scene, 0, 0.3)) / 40)) * Math.PI);
  const pts = (a: XY[]) => a;
  const [bx0] = P2(LM, T);
  const [bx1] = P2(LM, O);
  const [bx2] = P2(LM, M);
  const [, by] = P2(LM, O);
  const br = (x0: number, x1: number, dy: number, color: string, start: number) => {
    const p = ease(f, start, 14);
    if (p <= 0) return null;
    const y = by + dy;
    return <path d={`M${x0} ${y - 10} V${y} H${x0 + (x1 - x0) * p} ${p > 0.95 ? `V${y - 10}` : ''}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />;
  };
  return (
    <>
      <Base m={LM} />
      <Shade m={LM} />
      <Pg2 m={LM} pts={pts([T, O, P])} fill="rgba(12,194,129,0.28)" start={L(scene, 1, 0.1)} />
      <Pg2 m={LM} pts={pts([T, M, P])} fill="rgba(123,97,255,0.16)" start={L(scene, 2, 0.5)} />
      <Svg>
        <Ln m={LM} a={P} b={T} color={C.ink} w={9 * pulse} dash="14 12" start={L(scene, 0, 0.3)} />
        <Ln m={LM} a={O} b={P} color={GREEN} w={8} start={L(scene, 1, 0.1)} />
        <Ln m={LM} a={M} b={P} color={PURPLE} w={8} start={L(scene, 2, 0.5)} />
        {br(bx0, bx1, 84, GREEN, L(scene, 0, 0.55))}
        {br(bx1, bx2, 84, PURPLE, L(scene, 2, 0.1))}
        {br(bx0, bx2, 180, C.ink, L(scene, 2, 0.35))}
      </Svg>
      <Letters m={LM} t start={L(scene, 0, 0.3)} />
      <PDot m={LM} start={-999} />
      <At m={LM} p={[-1, 0]} dy={138} start={L(scene, 0, 0.6)} color="#0a9a66" size={54}>d</At>
      <At m={LM} p={[1.5, 0]} dy={138} start={L(scene, 2, 0.2)} color={PURPLE} size={54}>3</At>
      <At m={LM} p={[0.5, 0]} dy={234} start={L(scene, 2, 0.45)} size={54}>d + 3</At>
      {/* right panel: the two triangles as separate copies */}
      <MiniTri x={1000} y={560} w={180} h={240} fill="rgba(12,194,129,0.22)" stroke="#0a9a66" start={L(scene, 1, 0.45)} base="d" side="r" hyp="6 − r" hypDx={80} hypDy={-20} />
      <MiniTri x={1360} y={560} w={450} h={240} fill="rgba(123,97,255,0.18)" stroke={PURPLE} start={L(scene, 3, 0.1)} base="d + 3" side="r" hyp="3 + r" hypDx={60} hypDy={-40} />
    </>
  );
};

// ============================================================ sol1-solve
export const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 960;
  const sz = 54;
  const e4 = L(scene, 4, 0.05);
  const e5 = L(scene, 5, 0.05);
  const e6 = L(scene, 6, 0.0);
  return (
    <>
      <MiniTri x={90} y={470} w={180} h={240} fill="rgba(12,194,129,0.22)" stroke="#0a9a66" start={-999} base="d" side="r" hyp="6 − r" hypDx={80} hypDy={-20} />
      <MiniTri x={400} y={470} w={450} h={240} fill="rgba(123,97,255,0.18)" stroke={PURPLE} start={-999} base="d + 3" side="r" hyp="3 + r" hypDx={60} hypDy={-40} />
      <TexRow x={X} y={90} tex="d^2+r^2=(6-r)^2" size={sz} start={L(scene, 0, 0.45)} end={e4} />
      <TexRow x={X} y={180} tex="d^2+r^2=36-12r+r^2" size={sz} start={L(scene, 1, 0.2)} end={L(scene, 1, 0.5)} />
      <TexRow x={X} y={180} tex="d^2+\cancel{r^2}=36-12r+\cancel{r^2}" size={sz} start={L(scene, 1, 0.5)} end={e4} />
      <TexRow x={X} y={270} tex="12r=36-d^2" size={sz} start={L(scene, 1, 0.8)} end={e5} box={GREEN} glow={e4 + 20} />
      <TexRow x={X} y={380} tex="(d+3)^2+r^2=(3+r)^2" size={sz} start={L(scene, 2, 0.5)} end={e4} />
      <TexRow x={X} y={470} tex="d^2+6d+9+r^2=9+6r+r^2" size={44} start={L(scene, 3, 0.2)} end={L(scene, 3, 0.5)} />
      <TexRow x={X} y={470} tex="d^2+6d+\cancel{9}+\cancel{r^2}=\cancel{9}+6r+\cancel{r^2}" size={44} start={L(scene, 3, 0.5)} end={e4} />
      <TexRow x={X} y={560} tex="d^2+6d=6r" size={sz} start={L(scene, 3, 0.8)} end={e4} box={PURPLE} />
      <TexRow x={X} y={380} tex="d^2+6d=6r" size={sz} start={e4} end={e5} box={PURPLE} />
      <TexRow x={X} y={490} tex="2d^2+12d=12r" size={sz} start={L(scene, 4, 0.2)} end={e5} box={PURPLE} glow={L(scene, 4, 0.35)} />
      <Chip x={1450} y={500} start={L(scene, 4, 0.1)} end={e5} color={PURPLE} size={40}>× 2</Chip>
      <TexRow x={X} y={620} tex="2d^2+12d=36-d^2" size={sz} start={L(scene, 4, 0.65)} end={e5} />
      <TexRow x={X} y={380} tex="2d^2+12d=36-d^2" size={sz} start={e5} end={e6} />
      <TexRow x={X} y={490} tex="3d^2+12d=36" size={sz} start={L(scene, 5, 0.25)} end={e6} />
      <Chip x={1400} y={498} start={L(scene, 5, 0.1)} end={e6} color={C.muted} size={34}>+ d² on both sides</Chip>
      <TexRow x={X} y={610} tex="d^2+4d=12" size={sz} start={L(scene, 5, 0.65)} end={e6} box={GREEN} />
      <Chip x={1420} y={625} start={L(scene, 5, 0.6)} end={e6} color={C.muted} size={34}>÷ 3</Chip>
      <TexRow x={X} y={70} tex="d^2+4d=12" size={sz} start={e6 + 4} />
      <TexRow x={X} y={155} tex="d\,(d+4)=12" size={sz} start={L(scene, 6, 0.2)} />
      <TexRow x={X} y={240} tex="2\times 6=12" size={sz} start={L(scene, 6, 0.5)} />
      <TexRow x={X} y={325} tex="d=2" size={sz + 6} start={L(scene, 6, 0.8)} box={GREEN} />
      <Chip x={1230} y={335} start={L(scene, 6, 0.85)} end={L(scene, 7, 0.0)} color={C.muted} size={36}>d is a length, so d &gt; 0</Chip>
      <Chip x={1230} y={335} start={L(scene, 7, 0.1)} color={RED} size={40}>not the answer yet</Chip>
      <TexRow x={X} y={450} tex="12r=36-d^2" size={sz} start={L(scene, 7, 0.05)} box={GREEN} />
      <TexRow x={X} y={560} tex="12r=36-2^2=32" size={sz} start={L(scene, 7, 0.55)} />
      <TexRow x={X} y={660} tex="r=\dfrac{32}{12}=\dfrac{8}{3}" size={sz + 6} start={L(scene, 8, 0.3)} />
      <Badge x={1500} y={625} w={340} h={150} tex="\text{D}\cdot\dfrac{8}{3}" start={L(scene, 8, 0.6)} chimeAt={scene.lines[8].from + scene.lines[8].frames} size={52} />
      {f > L(scene, 8, 0.6) && <Confetti x={1670} y={700} start={L(scene, 8, 0.6)} seed={9} />}
    </>
  );
};
