import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { BChips, Card, CHIME, Chip, ChoiceRow, CLine, Fig, GOLD, keys, Lbl, NEVER, QCard, Svg, T, TexAt, TICK, TRow, win } from './parts';

const L = at;
const PURPLE = '#7b61ff';
const AMBER = '#f59f0a';
/** table slot y for b (original: 7 slots; variant: 9 slots) */
const TY = (b: number) => 215 + (b - 3) * 68;
const TYV = (b: number) => 215 + (b - 3) * 60;
const B39 = [3, 4, 5, 6, 7, 8, 9];
const B311 = [3, 4, 5, 6, 7, 8, 9, 10, 11];
const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string }> = ({ x, y, w, h, start, end, border }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', borderRadius: 28, border: `5px solid ${border ?? C.line}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }} />;
};
const Sfx: React.FC<{ at: number; src: string; vol?: number }> = ({ at: a, src, vol = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none"><Audio src={src} volume={vol} /></Sequence>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = keys(f, [[0, 1.1], [45, 1.7], [95, 0.6], [135, 1.45], [188, 1.1]]);
  return (
    <>
      <Svg><Fig X0={450} d={d} m={3} /></Svg>
      <TexAt x={960} y={60} w={1000} align="center" size={88} start={0} tex={'x^2-bx+c=0'} />
      <Chip x={470} y={200} color={C.primary} solid size={52} start={L(scene, 0, 0.14)}>whole: 2, 3, 4</Chip>
      <Chip x={1060} y={200} color={C.violet} solid size={52} start={L(scene, 0, 0.4)}>messy: with √</Chip>
      <Lbl x={960} y={186} w={120} align="center" size={84} color={GOLD} start={L(scene, 0, 0.82)}>?</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <QCard y={220} marks={[L(scene, 1, 0.2), L(scene, 2, 0.35), L(scene, 2, 0.62)]} light={(i) => L(scene, 3, 0.12 + 0.17 * i)} />
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const AX = 480, px = (v: number) => 450 + 170 * v;
  const p = ease(f, L(scene, 0, 0.05), 40);
  const pts: string[] = [];
  for (let x = 0.9; x <= 5.1 + 1e-9; x += 0.05) pts.push(`${px(x).toFixed(1)},${(AX - 36 * ((x - 1.59) * (x - 4.41))).toFixed(1)}`);
  const gh = ease(f, L(scene, 1, 0.5), 8);
  const X = (cx: number) => (
    <g opacity={gh}>
      <circle cx={cx} cy={AX} r={24} fill="#fff" stroke={C.red} strokeWidth={8} />
      <line x1={cx - 16} y1={AX - 16} x2={cx + 16} y2={AX + 16} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
      <line x1={cx - 16} y1={AX + 16} x2={cx + 16} y2={AX - 16} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
  return (
    <>
      <Svg>
        <polyline points={pts.join(' ')} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} fill="none" stroke={C.violet} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        <Fig X0={450} m={3} d={1.41} nums={false} dotAt={L(scene, 0, 0.45)} postAt={L(scene, 1, 0.2)} postLabels />
        {X(px(5))}
        {X(px(5.75))}
      </Svg>
      <Lbl x={960} y={190} w={1200} align="center" size={52} start={L(scene, 0, 0.5)}>x² − bx + c = 0 is true at these dots</Lbl>
      <Chip x={780} y={640} color={C.violet} solid size={54} start={L(scene, 0, 0.82)}>whole or not</Chip>
      <Chip x={720} y={735} color={C.primary} solid size={54} start={L(scene, 1, 0.6)}>count pairs (b, c)</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={120} y={150} w={1130} size={46} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ============================================================ sol1-middle
export const SolMiddle: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig m={3} d={1.2} rs={{ at: 0 }} tickAt={L(scene, 2, 0.45)} /></Svg>
    <TexAt x={120} y={580} w={1100} start={L(scene, 0, 0.5)} tex={'x^2-bx+c=(x-r)(x-s)'} size={50} />
    <TexAt x={120} y={660} w={1100} start={L(scene, 1, 0.05)} tex={'(x-r)(x-s)=x^2\\,{\\color{#7b61ff}-(r+s)x}\\,{\\color{#f59f0a}+rs}'} size={50} />
    <TexAt y={230} w={300} start={L(scene, 1, 0.5)} tex={'r+s=b'} color={PURPLE} size={56} pop />
    <TexAt x={1560} y={230} w={300} start={L(scene, 1, 0.72)} tex={'rs=c'} color={AMBER} size={56} pop />
    <TexAt y={340} start={L(scene, 2, 0.4)} tex={'m=\\dfrac{r+s}{2}=\\dfrac{b}{2}'} size={52} />
    <TexAt y={500} w={400} start={L(scene, 3, 0.1)} tex={'1<\\dfrac{b}{2}<5'} size={52} />
    <TexAt x={1560} y={520} w={320} start={L(scene, 3, 0.4)} tex={'2<b<10'} size={52} color={C.green} />
    <BChips bs={B39} start={L(scene, 3, 0.62)} />
    <Lbl x={1240} y={680} size={40} weight={700} color={C.muted} w={640} start={L(scene, 3, 0.8)}>b ≤ 20 is no problem</Lbl>
  </>
);

// ============================================================ sol1-slide
export const SolSlide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const d = keys(f, [[0, 0], [100, 1.25], [l2, 1.25], [l2 + 60, 0], [l3, 0], [l3 + 120, 1.9], [l4, 1.9], [l4 + 45, 0.4], [l4 + 105, 1.7], [l4 + 165, 0.3], [l4 + 225, 1.5], [scene.frames, 1.0]]);
  const c = 9 - d * d;
  return (
    <>
      <Svg>
        <Fig m={3} d={d} arrowAt={L(scene, 0, 0.5)} glow={[L(scene, 3, 0.8), L(scene, 3, 0.8)]} />
        <CLine lo={4} hi={10} a={5} b={9} nums={false} start={L(scene, 2, 0.3)} openB={L(scene, 2, 0.55)} openA={L(scene, 3, 0.7)} endLabels={['at the fence', 'm²']} glow={l4 + 5} marker={f >= L(scene, 2, 0.3) ? c : undefined} />
      </Svg>
      <BChips bs={B39} start={-20} />
      <TexAt y={210} w={300} start={L(scene, 0, 0.7)} tex={'r=m-d'} color={C.green} size={54} />
      <TexAt x={1560} y={210} w={300} start={L(scene, 0, 0.8)} tex={'s=m+d'} color={C.green} size={54} />
      <TexAt y={330} start={L(scene, 1, 0.1)} tex={'c=rs=(m-d)(m+d)'} size={50} />
      <TexAt y={420} start={L(scene, 1, 0.45)} tex={'=m^2\\cancel{-md}\\,\\cancel{+md}-d^2'} size={50} />
      <TexAt y={520} start={L(scene, 1, 0.8)} tex={'c=m^2-d^2'} size={58} color={C.green} />
      <Chip x={380} y={205} color={C.red} size={46} start={L(scene, 2, 0.15)} end={l3}>equal roots ✗</Chip>
      <TexAt y={640} w={300} start={L(scene, 2, 0.6)} tex={'c<m^2'} color={C.violet} size={58} />
    </>
  );
};

// ============================================================ sol1-six
export const SolSix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = keys(f, [[0, 0], [L(scene, 1, 0.08), 0], [L(scene, 1, 0.7), 2]]);
  const l2 = L(scene, 2, 0);
  const open = f >= L(scene, 1, 0.7);
  return (
    <>
      <Svg>
        <Fig m={3} d={d} dots={open ? 'open' : 'fill'} dist={{ at: L(scene, 0, 0.4), end: L(scene, 1, 0.08), labels: ['2', '2'] }} />
        <CLine lo={4} hi={10} a={5} b={9} start={L(scene, 1, 0)} openB={L(scene, 1, 0.3)} openA={L(scene, 1, 0.72)} glow={L(scene, 2, 0.3)} marker={f < l2 ? 9 - d * d : undefined}
          ints={[[6, L(scene, 2, 0.45)], [7, L(scene, 2, 0.58)], [8, L(scene, 2, 0.7)]]} />
      </Svg>
      <BChips bs={B39} start={-20} act={[[6, 0, NEVER]]} done={[[6, L(scene, 2, 0.85), 3]]} />
      <TexAt x={120} y={575} w={1000} start={L(scene, 0, 0.15)} end={l2} tex={'m=6\\div2=3'} size={52} />
      <TexAt x={120} y={640} w={500} start={L(scene, 1, 0.28)} end={l2} tex={'d=0:\\ 3\\times3=9'} size={50} />
      <TexAt x={640} y={640} w={500} start={L(scene, 1, 0.72)} end={l2} tex={'d=2:\\ 1\\times5=5'} size={50} />
      <TexAt x={120} y={575} w={1000} start={L(scene, 2, 0.1)} tex={'5<c<9\\ \\to\\ 6,\\ 7,\\ 8'} size={56} color={C.green} />
      <TRow y={TY(6)} start={L(scene, 2, 0.75)} b={6} tex={'5<c<9'} n={3} />
    </>
  );
};

// ============================================================ sol1-rest
export const SolRest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const m = f < l(3) ? 2.5 : f < l(5) ? 3.5 : f < l(6) ? 2 : f < l(6, 0.4) ? 4 : f < l(6, 0.7) ? 1.5 : 4.5;
  const d = keys(f, f < l(3) ? [[0, 0], [l(1, 0.1), 0], [l(1, 0.6), 1.5], [l(3) - 1, 1.5]]
    : f < l(5) ? [[l(3), 0], [l(3, 0.15), 0], [l(3, 0.6), 1.5], [l(5) - 1, 1.5]]
    : f < l(6) ? [[l(5), 0], [l(5, 0.15), 0], [l(5, 0.6), 1], [l(6) - 1, 1]]
    : [[0, f < l(6, 0.4) ? 1 : 0.5]]);
  const open = (f >= l(1, 0.6) && f < l(3)) || (f >= l(3, 0.6) && f < l(5)) || f >= l(5, 0.6);
  const dist = f < l(2) ? { at: l(0, 0.55), end: l(1, 0.05), labels: ['1.5', '2.5'] as [string, string], glow: 0 as const }
    : { at: l(3, 0.2), end: l(3, 0.6), labels: ['2.5', '1.5'] as [string, string], glow: 1 as const };
  const fig = 1 - ease(f, l(8), 10);
  return (
    <>
      <Svg>
        <Fig m={m} d={d} o={fig} dots={open ? 'open' : 'fill'} dotEnd={l(7)} dist={dist} glow={[NEVER, f >= l(3) && f < l(5) ? l(3, 0.2) : NEVER]} />
        {/* b = 5 */}
        <CLine lo={3} hi={7} a={4} b={6.25} start={l(1, 0.3)} end={l(3)} openA={l(1, 0.5)} openB={l(1, 0.85)} endLabels={[null, '6.25']} glow={l(2, 0.3)} ints={[[5, l(2, 0.45)], [6, l(2, 0.6)]]} />
        {/* b = 7 */}
        <CLine lo={9} hi={13} a={10} b={12.25} start={l(3, 0.2)} end={l(5)} openA={l(3, 0.7)} openB={l(4, 0.2)} endLabels={[null, '12.25']} glow={l(4, 0.45)} ints={[[11, l(4, 0.55)], [12, l(4, 0.7)]]} />
        {/* b = 4 */}
        <CLine lo={2} hi={5} a={3} b={4} start={l(5, 0.2)} end={l(6)} openA={l(5, 0.3)} openB={l(5, 0.6)} glow={l(5, 0.75)} />
      </Svg>
      <BChips bs={B39} start={-20}
        act={[[5, 0, l(2, 0.7)], [7, l(3), l(4, 0.75)], [4, l(5), l(5, 0.8)], [8, l(6, 0.1), l(6, 0.4)], [3, l(6, 0.4), l(6, 0.7)], [9, l(6, 0.7), l(7)]]}
        done={[[6, 0, 3], [5, l(2, 0.7), 2], [7, l(4, 0.75), 2], [4, l(5, 0.8), 0], [8, l(6, 0.4), 0], [3, l(6, 0.7), 0], [9, l(6, 0.95), 0]]} />
      <TRow y={TY(6)} start={-20} b={6} tex={'5<c<9'} n={3} />
      <TRow y={TY(5)} start={l(2, 0.7)} b={5} tex={'4<c<6.25'} n={2} />
      <TRow y={TY(7)} start={l(4, 0.75)} b={7} tex={'10<c<12.25'} n={2} />
      <TRow y={TY(4)} start={l(5, 0.8)} b={4} tex={'3<c<4'} n={0} />
      <TRow y={TY(8)} start={l(6, 0.4)} b={8} tex={'15<c<16'} n={0} />
      <TRow y={TY(3)} start={l(6, 0.7)} b={3} tex={'2<c<2.25'} n={0} />
      <TRow y={TY(9)} start={l(6, 0.95)} b={9} tex={'20<c<20.25'} n={0} />
      {/* working rows */}
      <TexAt x={120} y={575} w={700} start={l(0, 0.1)} end={l(1)} tex={'m=5\\div2=2.5'} size={52} />
      <TexAt x={120} y={575} w={700} start={l(1, 0.35)} end={l(3)} tex={'1\\times4=4'} size={52} />
      <TexAt x={120} y={640} w={700} start={l(1, 0.8)} end={l(3)} tex={'2.5^2=6.25'} size={52} />
      <TexAt x={120} y={575} w={700} start={l(3, 0.65)} end={l(5)} tex={'2\\times5=10'} size={52} />
      <TexAt x={120} y={640} w={700} start={l(4, 0.1)} end={l(5)} tex={'3.5^2=12.25'} size={52} />
      <Lbl x={1240} y={735} w={640} size={40} weight={700} color={C.muted} start={l(4, 0.6)} end={l(5)}>c ≤ 20 is no problem</Lbl>
      <TexAt x={120} y={575} w={700} start={l(5, 0.2)} end={l(6)} tex={'1\\times3=3'} size={52} />
      <TexAt x={120} y={640} w={700} start={l(5, 0.45)} end={l(6)} tex={'2^2=4'} size={52} />
      <TexAt x={120} y={560} w={1100} start={l(6, 0.1)} end={l(7)} tex={'b=8:\\ 3\\times5=15,\\ 4^2=16'} size={48} />
      <TexAt x={120} y={630} w={1100} start={l(6, 0.4)} end={l(7)} tex={'b=3:\\ 1\\times2=2,\\ 1.5^2=2.25'} size={48} />
      <TexAt x={120} y={700} w={1100} start={l(6, 0.7)} end={l(7)} tex={'b=9:\\ 4\\times5=20,\\ 4.5^2=20.25'} size={48} />
      {/* the answer */}
      <TexAt x={120} y={560} w={400} start={l(7, 0.05)} end={l(8)} tex={'3+2+2'} size={84} color={C.green} />
      <TexAt x={570} y={560} w={200} start={l(7, 0.5)} end={l(8)} tex={'=7'} size={84} color={C.green} />
      <Chip x={760} y={575} color={C.green} solid size={76} start={l(7, 0.55)} end={l(8)}>7 · C</Chip>
      <div style={{ opacity: ease(f, l(7, 0.55), 6) * (1 - ease(f, l(8), 10)) }}><ChoiceRow x={120} y={720} w={1000} start={l(7, 0.55)} mark={l(7, 0.6)} /></div>
      <Svg><Confetti x={900} y={620} start={l(7, 0.98)} seed={7} /></Svg>
      <Sfx at={l(7, 0.98)} src={CHIME} />
      {/* messy wins */}
      <Panel x={120} y={150} w={540} h={560} start={l(8, 0.1)} border={C.green} />
      <Panel x={700} y={150} w={540} h={560} start={l(8, 0.1)} border={C.violet} />
      <Lbl x={390} y={170} w={500} align="center" size={50} color={C.green} start={l(8, 0.12)}>whole: 2, 3, 4</Lbl>
      <Lbl x={970} y={170} w={500} align="center" size={50} color={C.violet} start={l(8, 0.12)}>messy: with √</Lbl>
      <TexAt x={150} y={270} w={480} start={l(8, 0.25)} tex={'(5,6)\\to 2,\\ 3'} size={48} />
      <TexAt x={150} y={370} w={480} start={l(8, 0.32)} tex={'(6,8)\\to 2,\\ 4'} size={48} />
      <TexAt x={150} y={470} w={480} start={l(8, 0.39)} tex={'(7,12)\\to 3,\\ 4'} size={48} />
      <TexAt x={730} y={240} w={480} start={l(8, 0.5)} tex={'(5,5)\\to\\dfrac{5\\pm\\sqrt5}{2}'} size={46} />
      <TexAt x={730} y={385} w={480} start={l(8, 0.58)} tex={'(6,6)\\to 3\\pm\\sqrt3'} size={46} />
      <TexAt x={730} y={475} w={480} start={l(8, 0.66)} tex={'(6,7)\\to 3\\pm\\sqrt2'} size={46} />
      <TexAt x={730} y={560} w={480} start={l(8, 0.74)} tex={'(7,11)\\to\\dfrac{7\\pm\\sqrt5}{2}'} size={46} />
      <Chip x={470} y={740} color={C.violet} solid size={60} start={l(8, 0.86)}>3 vs 4</Chip>
    </>
  );
};

// ============================================================ sol2-height
const HX = (v: number) => 120 + 125 * v;
const HAX = 520, HS = 36;
const HY = (h: number) => HAX - HS * h;
const hCurve = (b: number, c: number, from: number, to: number) => {
  const pts: string[] = [];
  for (let x = from; x <= to + 1e-9; x += 0.05) pts.push(`${HX(x).toFixed(1)},${HY(x * x - b * x + c).toFixed(1)}`);
  return pts.join(' ');
};
export const Sol2Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = ease(f, L(scene, 0, 0.3), 20);
  const r1 = 3 - Math.sqrt(2), r2 = 3 + Math.sqrt(2);
  const under = hCurve(6, 7, r1, r2);
  const bar = (x: number, s: number) => <line x1={HX(x)} y1={HAX} x2={HX(x)} y2={HY(2)} stroke={C.green} strokeWidth={10} strokeLinecap="round" opacity={ease(f, s, 10)} />;
  const ghost = ease(f, L(scene, 5, 0.3), 12);
  return (
    <>
      <Svg>
        <defs><clipPath id="hclip"><rect x={100} y={200} width={1040} height={440} /></clipPath></defs>
        <polygon points={`${under} ${HX(r2)},${HAX} ${HX(r1)},${HAX}`} fill={C.violetSoft} opacity={sh} />
        <Fig X0={120} U={125} max={8} AX={HAX} m={3} d={Math.SQRT2} nums={false} postLabels postAt={L(scene, 1, 0.1)} />
        <polyline points={hCurve(6, 7, 0, 8)} fill="none" stroke={C.violet} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" clipPath="url(#hclip)" />
        {bar(1, L(scene, 1, 0.45))}
        {bar(5, L(scene, 1, 0.55))}
        <polyline points={hCurve(13, 41, 0, 8)} fill="none" stroke={C.red} strokeWidth={8} strokeDasharray="14 12" strokeLinecap="round" clipPath="url(#hclip)" opacity={ghost} />
        <T x={HX(1) - 16} y={HAX - 28} anchor="end" start={L(scene, 2, 0.1)} size={46} color={C.green}>1 − b + c</T>
        <T x={HX(5) + 16} y={HAX - 28} anchor="start" start={L(scene, 3, 0.1)} size={46} color={C.green}>25 − 5b + c</T>
        <T x={HX(1)} y={HAX - 205} start={L(scene, 1, 0.6)} size={44} color={C.green}>above</T>
        <T x={HX(5)} y={HAX - 205} start={L(scene, 1, 0.6)} size={44} color={C.green}>above</T>
        <T x={HX(3)} y={HAX + 120} start={L(scene, 0, 0.5)} size={46} color={C.violet}>below the axis</T>
        <T x={HX(6.7)} y={HAX + 110} start={L(scene, 5, 0.4)} size={44} color={C.red}>both roots past 5</T>
      </Svg>
      <TexAt y={120} w={400} start={L(scene, 2, 0.15)} tex={'1-b+c>0'} size={48} />
      <TexAt y={186} w={400} start={L(scene, 2, 0.6)} tex={'c>b-1'} size={52} color={C.green} />
      <TexAt y={258} w={500} start={L(scene, 3, 0.15)} tex={'25-5b+c>0'} size={48} />
      <TexAt y={324} w={400} start={L(scene, 3, 0.6)} tex={'c>5b-25'} size={52} color={C.green} />
      <TexAt y={395} start={L(scene, 4, 0.1)} tex={'x=\\dfrac{b\\pm\\sqrt{\\color{#f59f0a}b^2-4c}}{2}'} size={52} />
      <TexAt y={590} w={320} start={L(scene, 4, 0.55)} tex={'b^2-4c>0'} size={50} />
      <TexAt x={1580} y={575} w={300} start={L(scene, 4, 0.78)} tex={'c<\\dfrac{b^2}{4}'} size={50} color={C.green} />
      <TexAt y={722} w={320} start={L(scene, 5, 0.1)} tex={'1<\\dfrac{b}{2}<5'} size={50} />
      <TexAt x={1580} y={747} w={300} start={L(scene, 5, 0.5)} tex={'b=3\\ \\text{to}\\ 9'} size={50} color={C.green} />
    </>
  );
};

// ============================================================ sol2-map
const MX = (b: number) => 140 + (b - 2) * 110;
const MY = (c: number) => 780 - 25 * c;
const inside = (b: number, c: number) => c > b - 1 && c > 5 * b - 25 && c < (b * b) / 4;
const onEdge = (b: number, c: number) =>
  !inside(b, c) && c >= b - 1 && c >= 5 * b - 25 && c <= (b * b) / 4 && (c === b - 1 || c === 5 * b - 25 || 4 * c === b * b);
export const Sol2Map: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colAt = (b: number) => {
    const o = [5, 6, 7].indexOf(b);
    if (o >= 0) return L(scene, 1, 0.1 + 0.28 * o);
    const o2 = [3, 4, 8, 9, 2, 10].indexOf(b);
    return L(scene, 2, 0.05 + 0.13 * o2);
  };
  const region: string[] = [], back: string[] = [];
  for (let b = 2; b <= 10 + 1e-9; b += 0.1) {
    region.push(`${MX(b).toFixed(1)},${MY((b * b) / 4).toFixed(1)}`);
    back.unshift(`${MX(b).toFixed(1)},${MY(Math.max(b - 1, 5 * b - 25)).toFixed(1)}`);
  }
  const curve: string[] = [];
  for (let b = 2; b <= 10 + 1e-9; b += 0.1) curve.push(`${MX(b).toFixed(1)},${MY((b * b) / 4).toFixed(1)}`);
  const line = (x1: number, y1: number, x2: number, y2: number, col: string, s: number) => {
    const p = ease(f, s, 28);
    return <line x1={MX(x1)} y1={MY(y1)} x2={MX(x1) + (MX(x2) - MX(x1)) * p} y2={MY(y1) + (MY(y2) - MY(y1)) * p} stroke={col} strokeWidth={6} strokeLinecap="round" />;
  };
  const pts: [number, number][] = [];
  for (let b = 2; b <= 10; b++) for (let c = 0; c <= 25; c++) pts.push([b, c]);
  return (
    <>
      <Svg>
        <polygon points={[...region, ...back].join(' ')} fill={C.primary} opacity={0.16 * ease(f, L(scene, 0, 0.8), 16)} />
        <line x1={MX(2)} y1={MY(0)} x2={MX(10) + 30} y2={MY(0)} stroke={C.muted} strokeWidth={5} />
        <line x1={MX(2)} y1={MY(0)} x2={MX(2)} y2={MY(26)} stroke={C.muted} strokeWidth={5} />
        {range(9).map((i) => <text key={i} x={MX(2 + i)} y={MY(0) + 46} textAnchor="middle" fontSize={38} fontWeight={800} fill={C.muted}>{2 + i}</text>)}
        {[0, 5, 10, 15, 20, 25].map((c) => <text key={c} x={MX(2) - 14} y={MY(c) + 12} textAnchor="end" fontSize={36} fontWeight={800} fill={C.muted}>{c}</text>)}
        <text x={MX(10) + 45} y={MY(0) + 46} fontSize={46} fontWeight={900} fontStyle="italic" fill={C.violet}>b</text>
        <text x={MX(2) + 16} y={MY(26) + 18} fontSize={46} fontWeight={900} fontStyle="italic" fill={C.violet}>c</text>
        {line(2, 1, 10, 9, C.blue, L(scene, 0, 0.3))}
        {line(5, 0, 10, 25, AMBER, L(scene, 0, 0.45))}
        <polyline points={curve.join(' ')} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ease(f, L(scene, 0, 0.6), 30)} fill="none" stroke={C.violet} strokeWidth={6} strokeLinecap="round" />
        {pts.map(([b, c]) => {
          if (inside(b, c)) {
            const g = ease(f, colAt(b), 10);
            return <circle key={`${b}-${c}`} cx={MX(b)} cy={MY(c)} r={4 + 5 * g} fill={g > 0 ? C.green : '#b9c0cf'} />;
          }
          if (onEdge(b, c) && ease(f, colAt(b), 10) > 0) return <circle key={`${b}-${c}`} cx={MX(b)} cy={MY(c)} r={8} fill="#fff" stroke={C.muted} strokeWidth={4} />;
          return <circle key={`${b}-${c}`} cx={MX(b)} cy={MY(c)} r={4} fill="#b9c0cf" />;
        })}
      </Svg>
      <TexAt x={1120} y={130} w={700} start={L(scene, 0, 0.3)} end={L(scene, 3)} tex={'c>b-1'} color={C.blue} size={54} />
      <TexAt x={1120} y={215} w={700} start={L(scene, 0, 0.45)} end={L(scene, 3)} tex={'c>5b-25'} color={AMBER} size={54} />
      <TexAt x={1120} y={300} w={700} start={L(scene, 0, 0.6)} end={L(scene, 3)} tex={'c<\\dfrac{b^2}{4}'} color={PURPLE} size={54} />
      <TexAt x={1120} y={470} w={700} start={L(scene, 1, 0.2)} end={L(scene, 3)} tex={'b=5:\\ 2\\ \\text{dots}'} size={50} />
      <TexAt x={1120} y={540} w={700} start={L(scene, 1, 0.48)} end={L(scene, 3)} tex={'b=6:\\ 3\\ \\text{dots}'} size={50} />
      <TexAt x={1120} y={610} w={700} start={L(scene, 1, 0.76)} end={L(scene, 3)} tex={'b=7:\\ 2\\ \\text{dots}'} size={50} />
      <Chip x={1120} y={700} color={C.green} solid size={70} start={L(scene, 2, 0.55)}>7 · C</Chip>
      <Sfx at={L(scene, 2, 0.98)} src={CHIME} />
      <Card x={1100} y={130} w={780} size={44} border={C.green} start={L(scene, 3, 0.1)}>x² alone → slide from the middle</Card>
      <Card x={1100} y={310} w={780} size={44} border={C.violet} start={L(scene, 3, 0.45)}>a number in front, like 2x² → check the fence heights</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const lit = f < l(1) ? 4 : f < l(3) ? 3 : f < l(4) ? 0 : f < l(5) ? 1 : -1;
  const stk = keys(f, [[l(0, 0.4), 1], [l(0, 0.58), 0], [l(1), 0]]);
  const dA = f < l(1) ? stk : keys(f, [[l(2), 2], [l(2, 0.45), 2], [l(2, 0.6), 0], [l(3), 0]]);
  const ring = f >= l(2) && f < l(2, 0.5);
  return (
    <>
      <ChoiceRow x={120} y={132} w={1000} start={-20} lit={lit < 0 ? undefined : lit} mark={-20} />
      <Svg>
        <Fig X0={1230} U={100} max={6} AX={500} m={3} d={dA} dotAt={l(0, 0.3)} dotEnd={l(3)} dotColor={C.red} dots={ring ? 'open' : 'fill'} o={f < l(3) ? 1 : 0.35} />
        <Fig X0={1230} U={100} max={6} AX={500} m={2.5} d={1.12} dotAt={l(4, 0.6)} rootLabels={{ at: l(5, 0.35), texts: ['1.38', '3.62'] }} o={f >= l(4) ? 1 : 0} />
      </Svg>
      {/* E */}
      <Card x={120} y={250} w={1000} size={54} border={C.red} start={l(0, 0.05)} end={l(1)}>E: 7 + 3 = 10 ✗</Card>
      <TexAt x={160} y={380} w={700} start={l(0, 0.3)} end={l(1)} tex={'(4,4)\\to 2,\\ 2'} size={52} />
      <TexAt x={160} y={460} w={700} start={l(0, 0.45)} end={l(1)} tex={'(6,9)\\to 3,\\ 3'} size={52} />
      <TexAt x={160} y={540} w={700} start={l(0, 0.62)} end={l(1)} tex={'(8,16)\\to 4,\\ 4'} size={52} />
      <Chip x={1230} y={640} color={C.red} size={46} start={l(0, 0.8)} end={l(1)}>two DIFFERENT roots</Chip>
      {/* D */}
      <Card x={120} y={250} w={1000} size={54} border={C.red} start={l(1, 0.05)} end={l(3)}>D: 7 + 2 = 9 ✗</Card>
      <TexAt x={160} y={390} w={1000} start={l(1, 0.3)} end={l(3)} tex={'b=6:\\ {\\color{#ef4343}5},\\ 6,\\ 7,\\ 8,\\ {\\color{#ef4343}9}'} size={56} />
      <TexAt x={160} y={500} w={1000} start={l(2, 0.1)} end={l(3)} tex={'c=5:\\ \\text{roots}\\ 1,\\ 5'} size={52} color={C.red} />
      <TexAt x={160} y={580} w={1000} start={l(2, 0.55)} end={l(3)} tex={'c=9:\\ \\text{roots}\\ 3,\\ 3'} size={52} color={C.red} />
      {/* A */}
      <Card x={120} y={250} w={1000} size={54} border={C.red} start={l(3, 0.05)} end={l(4)}>A: 2 + 3 = 5 ✗</Card>
      <TexAt x={160} y={390} w={500} start={l(3, 0.25)} end={l(4)} tex={'b=5:\\ 2\\ \\text{pairs}'} size={50} />
      <TexAt x={160} y={470} w={500} start={l(3, 0.4)} end={l(4)} tex={'b=6:\\ 3\\ \\text{pairs}'} size={50} />
      <TexAt x={160} y={550} w={500} start={l(3, 0.6)} end={l(4)} tex={'\\cancel{b=7:\\ 2\\ \\text{pairs}}'} size={50} color={C.muted} />
      {/* B */}
      <Card x={120} y={250} w={1000} size={54} border={C.red} start={l(4, 0.05)}>B: 7 − 1 = 6 ✗</Card>
      <TexAt x={160} y={390} w={900} start={l(4, 0.45)} tex={'\\text{missing}\\ (b,c)=(5,5)'} size={52} />
      <Card x={120} y={510} w={1000} size={46} border={C.green} start={l(5, 0.3)}>(5, 5): roots ≈ 1.38 and ≈ 3.62, both between the fences ✓</Card>
    </>
  );
};

// ============================================================ variant-q
export const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p2 = keys(f, [[L(scene, 0, 0.45), 5], [L(scene, 0, 0.7), 6]]);
  return (
    <>
      <QCard variant y={130} marks={[L(scene, 1, 0.2), L(scene, 1, 0.5), L(scene, 1, 0.75)]} />
      <Svg><Fig X0={435} U={150} max={7} AX={712} posts={[1, p2]} postLabels nums={false} /></Svg>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard variant x={120} y={150} w={1130} size={46} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ============================================================ variant-a
export const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const m = f < l(3) ? 3.5 : f < l(3, 0.5) ? 3 : f < l(4) ? 4 : 3.5;
  const d = f < l(2, 0.1) ? 0 : f < l(3) ? keys(f, [[l(2, 0.1), 0], [l(2, 0.4), 2.5], [l(3) - 1, 2.5]])
    : f < l(3, 0.5) ? keys(f, [[l(3), 0], [l(3, 0.3), 2]])
    : f < l(4) ? keys(f, [[l(3, 0.5), 0], [l(3, 0.78), 2]])
    : 0;
  const open = (f >= l(2, 0.4) && f < l(3)) || (f >= l(3, 0.3) && f < l(3, 0.5)) || (f >= l(3, 0.78) && f < l(4));
  const bars = [[5, 2], [6, 3], [7, 6], [8, 3], [9, 2]];
  return (
    <>
      <Svg>
        <Fig U={150} max={7} m={m} d={d} posts={[1, 6]} dots={open ? 'open' : 'fill'} o={1}
          tickAt={l(1, 0.1)} tickEnd={l(3)} dist={{ at: l(1, 0.25), end: l(2, 0.1), labels: ['2.5', '2.5'] }} dotAt={l(1, 0.15)} dotEnd={l(4)} />
        <CLine lo={5} hi={13} a={6} b={12.25} start={l(2, 0.2)} end={l(3)} openA={l(2, 0.3)} openB={l(2, 0.5)} endLabels={[null, '12.25']} glow={l(2, 0.6)}
          ints={[7, 8, 9, 10, 11, 12].map((v, i): [number, number] => [v, l(2, 0.66 + 0.05 * i)])} />
        {bars.map(([b, n], i) => {
          const s = l(5, 0.1 + 0.1 * i), p = ease(f, s, 12);
          const x = 200 + i * 140;
          return (
            <g key={b}>
              <rect x={x} y={790 - 12 * n * p} width={100} height={12 * n * p} rx={10} fill={C.green} opacity={0.85} />
              <text x={x + 50} y={790 - 12 * n * p - 12} textAnchor="middle" fontSize={52} fontWeight={900} fill={C.green} opacity={p}>{n}</text>
              <text x={x + 50} y={830} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.muted} opacity={p}>{b}</text>
            </g>
          );
        })}
      </Svg>
      <BChips bs={B311} start={-20} act={[[7, l(1), l(3)], [6, l(3, 0.05), l(3, 0.5)], [8, l(3, 0.5), l(4)], [5, l(4, 0.05), l(4, 0.5)], [9, l(4, 0.5), l(5)]]}
        done={[[7, l(2, 0.9), 6], [6, l(3, 0.45), 3], [8, l(3, 0.85), 3], [5, l(4, 0.45), 2], [9, l(4, 0.75), 2], [3, l(4, 0.9), 0], [4, l(4, 0.9), 0], [10, l(4, 0.9), 0], [11, l(4, 0.9), 0]]} />
      <TexAt x={120} y={565} w={1100} start={l(0, 0.3)} end={l(1)} tex={'1<\\dfrac{b}{2}<6\\ \\Rightarrow\\ 2<b<12'} size={52} />
      <TexAt x={120} y={575} w={700} start={l(1, 0.3)} end={l(2)} tex={'m=7\\div2=3.5'} size={52} />
      <TexAt x={120} y={575} w={700} start={l(2, 0.15)} end={l(3)} tex={'1\\times6=6'} size={52} />
      <TexAt x={120} y={640} w={700} start={l(2, 0.45)} end={l(3)} tex={'3.5^2=12.25'} size={52} />
      <TexAt x={120} y={560} w={1100} start={l(3, 0.1)} end={l(4)} tex={'b=6:\\ 1\\times5=5,\\ 3^2=9'} size={50} />
      <TexAt x={120} y={640} w={1100} start={l(3, 0.55)} end={l(4)} tex={'b=8:\\ 2\\times6=12,\\ 4^2=16'} size={50} />
      <TexAt x={120} y={560} w={1100} start={l(4, 0.1)} end={l(5)} tex={'b=5:\\ 1\\times4=4,\\ 2.5^2=6.25'} size={50} />
      <TexAt x={120} y={640} w={1100} start={l(4, 0.55)} end={l(5)} tex={'b=9:\\ 3\\times6=18,\\ 4.5^2=20.25'} size={50} />
      <TRow y={TYV(7)} start={l(2, 0.9)} b={7} tex={'6<c<12.25'} n={6} h={56} />
      <TRow y={TYV(6)} start={l(3, 0.45)} b={6} tex={'5<c<9'} n={3} h={56} />
      <TRow y={TYV(8)} start={l(3, 0.85)} b={8} tex={'12<c<16'} n={3} h={56} />
      <TRow y={TYV(5)} start={l(4, 0.45)} b={5} tex={'4<c<6.25'} n={2} h={56} />
      <TRow y={TYV(9)} start={l(4, 0.75)} b={9} tex={'18<c<20.25'} n={2} h={56} />
      <TRow y={TYV(3)} start={l(4, 0.9)} b={3} tex={'2<c<2.25'} n={0} h={56} />
      <TRow y={TYV(4)} start={l(4, 0.92)} b={4} tex={'3<c<4'} n={0} h={56} />
      <TRow y={TYV(10)} start={l(4, 0.94)} b={10} tex={'24<c<25'} n={0} h={56} />
      <TRow y={TYV(11)} start={l(4, 0.96)} b={11} tex={'30<c<30.25'} n={0} h={56} />
      <TexAt x={120} y={552} w={800} start={l(5, 0.8)} tex={'2+3+6+3+2=16'} size={64} color={C.green} />
      <Chip x={900} y={575} color={C.green} solid size={60} start={l(5, 0.84)}>16 pairs</Chip>
      <Sfx at={l(5, 0.98)} src={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const d = keys(f, [[0, 0], [l(0, 0.7), 1.9], [l(1), 1.9]]);
  const out = 1 - ease(f, l(2, 0.05), 10);
  return (
    <>
      <div style={{ opacity: out }}>
        <Svg>
          <Fig m={3} d={d} arrowAt={l(0, 0.15)} glow={[l(0, 0.78), l(0, 0.78)]} />
          <CLine lo={4} hi={10} a={5} b={9} start={l(1)} openA={l(1, 0.1)} openB={l(1, 0.2)} glow={l(1, 0.3)} ints={[[6, l(1, 0.45)], [7, l(1, 0.6)], [8, l(1, 0.75)]]} />
        </Svg>
        <Chip x={1240} y={260} color={C.violet} solid size={50} start={l(0, 0.2)}>slide the roots apart</Chip>
        <Chip x={1240} y={360} color={C.amber} size={50} start={l(0, 0.7)}>stop before a fence</Chip>
        <Chip x={1240} y={560} color={C.green} solid size={50} start={l(1, 0.4)}>count inside</Chip>
        <Chip x={1240} y={660} color={C.red} size={50} start={l(1, 0.15)}>skip the two ends</Chip>
      </div>
      <SignOff start={l(2, 0.1)} text="You have got this!" />
    </>
  );
};
