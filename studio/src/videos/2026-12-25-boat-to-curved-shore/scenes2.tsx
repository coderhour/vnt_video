import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { Card, Chime, Chip, Dot, Fig, Lbl, MAIN, Mk, PL, PURPLE, QCard, RightAngle, Svg, TexAt, TICK, Trip, VAR, win } from './parts';

const L = at;
const B: [number, number] = [6, 3];
const q = (x: number): [number, number] => [x, x * x];
const BOATTAG = (start: number, end?: number) => <PL at={B} dx={0} dy={44} w={200} align="center" start={start} end={end} tex="(6,\,3)" size={46} />;
const RX = 1330;

const Cross: React.FC<{ at: [number, number]; o: number }> = ({ at: p, o }) => {
  if (o <= 0) return null;
  const [x, y] = MAIN.P(p[0], p[1]);
  return <path d={`M${x - 13} ${y - 13} L${x + 13} ${y + 13} M${x + 13} ${y - 13} L${x - 13} ${y + 13}`} stroke={C.red} strokeWidth={6} strokeLinecap="round" opacity={o} />;
};
/** The wall y = 4x - 4 (purple) from (0.75, -1) to (3.5, 10). */
const Wall: React.FC<{ o: number; prog?: number }> = ({ o, prog = 1 }) => <Trip a={[0.75, -1]} b={[3.5, 10]} color={PURPLE} w={9} o={o} prog={prog} />;

// ============================================================ sol2-touch
export const Sol2Touch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const sh = ease(f, L(scene, 0, 0.5), 25); // slide along the shore (1,1) -> (1.4, 1.96)
  const dot: [number, number] = q(1 + 0.4 * sh);
  const t = (x: number) => 2 * x - 1; // a = 1
  // inset sketch (px): touching line, shore cup touching it at F, boat B below, perpendicular path with a right-angle mark
  const F = [1180, 320], u = [0.954, -0.3], n = [-0.3, -0.954];
  const cup = Array.from({ length: 41 }, (_, i) => { const s = -300 + 15 * i; const k = (s * s) / 900; return `${F[0] + s * u[0] + k * n[0]},${F[1] + s * u[1] + k * n[1]}`; }).join(' ');
  const Bp = [F[0] - 230 * n[0], F[1] - 230 * n[1]];
  const ra = (d: number[], e: number[]) => `${F[0] + 24 * d[0]},${F[1] + 24 * d[1]} ${F[0] + 24 * (d[0] + e[0])},${F[1] + 24 * (d[1] + e[1])} ${F[0] + 24 * e[0]},${F[1] + 24 * e[1]}`;
  const ins = win(f, l1 + 6, l2);
  return (
    <>
      <Fig>
        <Trip a={B} b={q(1)} color={C.violet} w={8} o={ease(f, L(scene, 0, 0.15), 10) * (1 - 0.7 * ease(f, L(scene, 0, 0.55), 10)) * (1 - ease(f, l1, 8))} />
        <Trip a={q(1)} b={q(1.4)} color={C.amber} w={11} prog={sh} o={win(f, L(scene, 0, 0.45), l1)} />
        <Dot x={1} y={1} color={C.violet} o={win(f, L(scene, 0, 0.15), l1)} />
        <Trip a={B} b={q(1.4)} color={C.green} w={9} o={win(f, L(scene, 0, 0.8), l1)} />
        <Dot x={dot[0]} y={dot[1]} color={C.amber} o={win(f, L(scene, 0, 0.45), l1)} />
        <Trip a={[0, -1]} b={[5.5, 10]} color={C.blue} w={8} o={ease(f, l2 + 10, 14)} />
        <Dot x={1} y={1} color={C.blue} o={ease(f, l2 + 10, 10)} />
      </Fig>
      {BOATTAG(0, l1)}
      <Chip x={900} y={230} color={C.green} solid size={60} start={L(scene, 0, 0.85)} end={l1}>closer!</Chip>
      <Svg>
        <g opacity={ins}>
          <rect x={800} y={110} width={800} height={540} rx={24} fill="#fff" stroke={C.line} strokeWidth={4} />
          <polyline points={cup} fill="none" stroke={C.primary} strokeWidth={8} strokeLinecap="round" />
          <line x1={F[0] - 380 * u[0]} y1={F[1] - 380 * u[1]} x2={F[0] + 380 * u[0]} y2={F[1] + 380 * u[1]} stroke={C.blue} strokeWidth={8} strokeLinecap="round" />
          <line x1={F[0]} y1={F[1]} x2={Bp[0]} y2={Bp[1]} stroke={C.green} strokeWidth={9} strokeLinecap="round" />
          <polyline points={ra(u, [-n[0], -n[1]])} fill="none" stroke={C.ink} strokeWidth={4} />
          <circle cx={Bp[0]} cy={Bp[1]} r={11} fill={C.ink} />
          <circle cx={F[0]} cy={F[1]} r={11} fill={C.green} stroke="#fff" strokeWidth={3} />
        </g>
      </Svg>
      <Lbl x={1250} y={410} w={300} size={46} color={C.green} start={l1 + 20} end={l2}>goal</Lbl>
      <Lbl x={830} y={470} w={300} size={44} color={C.blue} start={l1 + 20} end={l2}>touching line</Lbl>
      <PL at={[3, 5]} dx={22} dy={14} w={300} tex="\text{slope }2a" size={44} color={C.blue} start={l2 + 40} />
      <PL at={[1, 1]} dx={-52} dy={-66} w={80} align="center" tex="a" size={52} color={C.blue} start={l2 + 30} />
      <TexAt x={RX} y={150} w={1100} size={64} start={l2 + 20} tex="y=2ax-a^2,\ \ \text{slope }2a" />
      <TexAt x={RX} y={300} w={1100} size={52} start={L(scene, 3, 0.2)} tex="x^2-(2ax-a^2)" />
      <TexAt x={RX} y={380} w={1100} size={52} start={L(scene, 3, 0.35)} tex="=x^2-2ax+a^2=(x-a)^2" />
      <Chip x={1000} y={520} color={C.green} solid size={56} start={L(scene, 3, 0.65)}>0 only at x = a</Chip>
    </>
  );
};

// ============================================================ sol2-slope
export const Sol2Slope: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  return (
    <>
      <Fig>
        <Trip a={[1, 1]} b={[6, 1]} color={C.muted} w={6} o={win(f, 0, l2)} />
        <Trip a={[6, 1]} b={B} color={C.muted} w={6} o={win(f, 0, l2)} />
        <RightAngle at={[6, 1]} d1={[-1, 0]} d2={[0, 1]} size={22} o={win(f, 0, l2)} />
        <Trip a={[1, 1]} b={B} color={C.violet} w={9} o={win(f, 0, l3)} />
        <Trip a={[0, -1]} b={[5.5, 10]} color={C.blue} w={7} o={win(f, 0, l3)} />
        <Dot x={1} y={1} color={C.violet} o={win(f, 0, l3)} />
        <Trip a={q(2)} b={B} color={C.violet} w={9} o={ease(f, l3, 10)} />
        <Trip a={[0.75, -1]} b={[3.5, 10]} color={C.blue} w={7} o={ease(f, l3, 10)} />
        <RightAngle at={q(2)} d1={[1, 4]} d2={[4, -1]} size={24} o={ease(f, L(scene, 3, 0.8), 8)} />
        <Dot x={2} y={4} color={C.violet} o={ease(f, l3, 10)} />
      </Fig>
      <PL at={[3.5, 1]} dy={8} w={300} align="center" tex="\text{run}=a-6" size={44} color={C.ink} start={L(scene, 0, 0.5)} end={l2} />
      <PL at={[6, 2]} dx={26} dy={-26} w={420} tex="\text{rise: }a^2-3" size={44} color={C.ink} start={L(scene, 0, 0.55)} end={l2} />
      <TexAt x={RX} y={130} w={1100} size={60} start={L(scene, 0, 0.4)} tex="\text{path slope}=\dfrac{a^2-3}{a-6}" />
      <TexAt x={RX} y={310} w={1100} size={54} start={L(scene, 1, 0.4)} tex="\text{touching slope}\times\text{path slope}=-1" color={C.violet} />
      <TexAt x={1230} y={440} w={1000} size={50} start={L(scene, 2, 0.3)} tex="a=1:\ \dfrac{1-3}{1-6}=\dfrac25,\ \ 2\times\dfrac25=\dfrac45" />
      <Mk x={1820} y={460} ok={false} start={L(scene, 2, 0.8)} />
      <TexAt x={1230} y={600} w={1000} size={50} start={L(scene, 3, 0.3)} tex="a=2:\ \dfrac{4-3}{2-6}=-\dfrac14,\ \ 4\times\left(-\dfrac14\right)=-1" />
      <Mk x={1820} y={625} ok start={L(scene, 3, 0.85)} />
    </>
  );
};

// ============================================================ sol2-wall
export const Sol2Wall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const [px, py] = MAIN.P(6, 10);
  const tr = (x: number, y: number, k: number, ix: number, iy: number) => (
    <g key={k}><Trip a={B} b={[x, y]} dash color={C.violet} w={5} o={0.55 * win(f, l(3, 0.1 + 0.2 * k), l(4, 0))} /><Cross at={[ix, iy]} o={ease(f, l(3, 0.25 + 0.2 * k), 8) * (1 - ease(f, l(4, 0), 8))} /></g>
  );
  const fin = ease(f, l(4, 0.05), 14);
  return (
    <>
      <Fig landGlow={0}>
        <path d={`M ${MAIN.P(-1.5, -1).join(',')} L ${MAIN.P(0.75, -1).join(',')} L ${MAIN.P(3.5, 10).join(',')} L ${MAIN.P(-1.5, 10).join(',')} Z`} fill={C.amber} opacity={0.2 * win(f, l(1, 0.3), l(2, 0))} />
        <Wall o={1} prog={ease(f, l(0, 0.05), 25) * (f > -1 ? 1 : 1)} />
        <Dot x={2} y={4} color={C.amber} o={ease(f, l(0, 0.5), 10)} />
        <Trip a={B} b={[6, 10]} dash color={PURPLE} w={5} o={ease(f, l(2, 0.15), 14)} />
        {tr(1, 1, 0, 23 / 18, 10 / 9)}{tr(0, 0, 1, 8 / 7, 4 / 7)}{tr(3, 9, 2, 19 / 6, 26 / 3)}
        <Trip a={B} b={q(2)} color={C.green} w={10} o={fin} />
        <Trip a={B} b={[2, 3]} color={C.muted} w={5} dash o={ease(f, l(4, 0.35), 10)} />
        <Trip a={[2, 3]} b={q(2)} color={C.muted} w={5} dash o={ease(f, l(4, 0.35), 10)} />
        <RightAngle at={q(2)} d1={[1, 4]} d2={[4, -1]} size={24} o={ease(f, l(4, 0.55), 8)} />
      </Fig>
      <PL at={q(2)} dx={-150} dy={-84} w={200} align="center" tex="(2,\,4)" size={46} color={C.amber} start={l(0, 0.5)} />
      <Lbl x={px - 12} y={py + 36} w={300} align="right" size={42} color={PURPLE} start={l(2, 0.25)}>wall:</Lbl>
      <Lbl x={px - 12} y={py + 80} w={300} align="right" size={42} color={PURPLE} start={l(2, 0.25)}>y = 20 ↑</Lbl>
      <PL at={B} dx={0} dy={44} w={200} align="center" tex="\text{boat: }3" size={42} start={l(2, 0.45)} />
      <PL at={[4, 3]} dy={8} w={80} align="center" tex="4" size={52} color={C.ink} start={l(4, 0.4)} />
      <PL at={[2, 3.5]} dx={-60} dy={-20} w={80} align="center" tex="1" size={52} color={C.ink} start={l(4, 0.45)} />
      <TexAt x={RX} y={120} w={1100} size={58} start={l(0, 0.3)} tex="2(2)x-2^2=4x-4" color={PURPLE} />
      <TexAt x={RX} y={250} w={1100} size={58} start={l(1, 0.3)} tex="x^2-(4x-4)=(x-2)^2\ge0" />
      <TexAt x={RX} y={390} w={1100} size={56} start={l(2, 0.3)} tex="\text{at }x=6:\ \ 4(6)-4=20" color={PURPLE} />
      <TexAt x={RX} y={480} w={1100} size={50} start={l(2, 0.5)} tex="\text{boat: }3\ <\ 20" />
      <TexAt x={RX} y={620} w={1100} size={64} start={l(4, 0.45)} tex="\sqrt{4^2+1^2}=\sqrt{17}" color={C.green} />
      <Chip x={800} y={740} color={PURPLE} solid size={46} start={l(5, 0.3)}>wall = picture</Chip>
      <Chip x={1230} y={740} color={C.green} solid size={46} start={l(5, 0.5)}>squares = algebra</Chip>
      <Chime start={l(4, 0.95)} />
    </>
  );
};

// ============================================================ traps
const CARDS = [
  'D:\\ \\ x=1:\\ 25+4=29>17',
  'E:\\ \\ (0,0):\\ 36+9=45,\\ \\sqrt{45}=3\\sqrt5',
  'B:\\ \\ 4^2-1^2=15\\ \\times,\\ \\ 4^2+1^2=17\\ \\checkmark',
  'A:\\ \\ \\sqrt{13}\\approx3.61,\\ \\ 13<17',
  '\\text{left:}\\ \\ 6-\\sqrt3\\approx4.27>\\sqrt{17}\\approx4.12',
];
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const cur = (i: number) => win(f, l(i, 0.1), i < 4 ? l(i + 1, 0) : undefined);
  const ghost = (i: number) => (i < 4 ? 1 - 0.7 * ease(f, l(i + 1, 0), 8) : 1);
  const r = Math.sqrt(13) * MAIN.u;
  const [bx, by] = MAIN.P(6, 3);
  return (
    <>
      <Fig>
        <Trip a={B} b={q(1)} color={C.red} w={8} o={ease(f, l(0, 0.1), 10) * ghost(0)} /><Dot x={1} y={1} color={C.red} o={cur(0) > 0 ? 1 : ease(f, l(0, 0.1), 10) * ghost(0)} />
        <Trip a={B} b={q(0)} color={C.red} w={6} dash o={ease(f, l(1, 0.1), 10) * ghost(1)} /><Dot x={0} y={0} color={C.red} o={ease(f, l(1, 0.1), 10) * ghost(1)} />
        <Trip a={B} b={[2, 3]} color={C.muted} w={5} dash o={ease(f, l(2, 0.2), 10) * ghost(2)} /><Trip a={[2, 3]} b={q(2)} color={C.muted} w={5} dash o={ease(f, l(2, 0.2), 10) * ghost(2)} />
        <Trip a={B} b={q(2)} color={C.green} w={8} o={ease(f, l(2, 0.1), 10) * ghost(2)} />
        <circle cx={bx} cy={by} r={r} fill={C.amber} fillOpacity={0.14} stroke={C.amber} strokeWidth={7} opacity={ease(f, l(3, 0.1), 12) * ghost(3)} />
        <Trip a={B} b={[Math.sqrt(3), 3]} color={C.red} w={9} o={ease(f, l(4, 0.1), 10)} /><Dot x={Math.sqrt(3)} y={3} color={C.red} o={ease(f, l(4, 0.1), 10)} />
      </Fig>
      {CARDS.map((c, i) => <Card key={i} x={780} y={110 + 145 * i} w={1100} start={l(i, 0.15)} border={C.red} size={46}><Tex tex={c} size={46} /></Card>)}
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig v={VAR} />
    <PL v={VAR} at={VAR.boat} dx={0} dy={32} w={200} align="center" tex="(3,\,0)" size={46} start={L(scene, 0, 0.35)} />
    <QCard x={780} y={110} w={1100} variant marks={[L(scene, 0, 0.7), L(scene, 1, 0.3)]} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig v={VAR} />
    <PL v={VAR} at={VAR.boat} dx={0} dy={32} w={200} align="center" tex="(3,\,0)" size={46} start={0} />
    <QCard x={780} y={110} w={1100} size={42} variant />
    <Countdown scene={scene} seconds={5} x={1330} y={660} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const vq = (x: number): [number, number] => [x, x * x];
  const T = (x: number, i: number, ghostAt: number) => (
    <g key={x}><Trip v={VAR} a={VAR.boat} b={vq(x)} dash={x === 0} color={C.violet} w={x === 0 ? 4 : 8} o={ease(f, l(1, 0.1 + 0.2 * i), 10) * (1 - 0.7 * ease(f, ghostAt, 8))} />
      <Dot v={VAR} x={x} y={x * x} color={C.violet} o={ease(f, l(1, 0.1 + 0.2 * i), 10) * (1 - 0.7 * ease(f, ghostAt, 8))} /></g>
  );
  const fin = ease(f, l(4, 0.1), 14);
  return (
    <>
      <Fig v={VAR}>
        {T(0, 0, l(1, 0.3))}{T(1, 1, l(1, 0.5))}{T(2, 2, l(4, 0))}
        <Trip v={VAR} a={VAR.boat} b={vq(1)} color={C.green} w={10} o={fin} />
        <Dot v={VAR} x={1} y={1} color={C.green} o={fin} />
        <RightAngle v={VAR} at={vq(1)} d1={[1, 2]} d2={[2, -1]} size={0} o={0} />
      </Fig>
      <PL v={VAR} at={VAR.boat} dx={0} dy={32} w={200} align="center" tex="(3,\,0)" size={46} start={0} />
      <TexAt x={RX} y={120} w={1100} size={54} start={l(0, 0.2)} tex="(x-3)^2+(x^2)^2=(x-3)^2+x^4" />
      {[['0', '9+0', '9'], ['1', '4+1', '5'], ['2', '1+16', '17']].map(([x, m, d], i) => (
        <TexAt key={x} x={RX} y={250 + 95 * i} w={900} size={56} start={l(1, 0.12 + 0.2 * i)} end={l(2, 0)} tex={`x=${x}:\\ \\ ${m}=${d}`} color={i === 1 ? C.amber : C.ink} />
      ))}
      <TexAt x={RX} y={240} w={1100} size={56} start={l(2, 0.2)} tex="(x^2-1)^2+3(x-1)^2" color={C.violet} />
      <TexAt x={RX} y={320} w={1100} size={48} start={l(2, 0.6)} end={l(3, 0)} tex="3\text{ copies: }-2x^2+3x^2=x^2" color={C.muted} />
      <TexAt x={RX} y={330} w={1100} size={50} start={l(3, 0.1)} tex="(x^4-2x^2+1)+(3x^2-6x+3)" />
      <TexAt x={RX} y={410} w={1100} size={54} start={l(3, 0.3)} tex="=x^4+x^2-6x+4" />
      <TexAt x={RX} y={500} w={1100} size={50} start={l(3, 0.6)} tex="\text{target }x^4+x^2-6x+9:\ \ 9-4=5" color={C.amber} />
      <TexAt x={RX} y={620} w={1100} size={50} start={l(4, 0.15)} tex="\text{distance}^2=(x^2-1)^2+3(x-1)^2+5" />
      <TexAt x={RX} y={730} w={1100} size={72} start={l(4, 0.6)} tex="\text{distance}=\sqrt5" color={C.green} />
      <Chime start={l(4, 0.95)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const sq = 1 - 0.65 * ease(f, l1 + 6, 14);
  return (
    <>
      <Fig><Trip a={B} b={q(2)} color={C.green} w={9} /><Dot x={2} y={4} color={C.green} /></Fig>
      <TexAt x={RX} y={130} w={1100} size={56} start={L(scene, 0, 0.1)} tex="\text{clue}\ \to\ \text{squares}+\text{leftover}" color={C.violet} />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: sq }}>
        <TexAt x={950} y={290} w={400} size={64} start={L(scene, 0, 0.5)} tex="(x^2-4)^2" />
        <TexAt x={1370} y={290} w={420} size={64} start={L(scene, 0, 0.5)} tex="+\,3(x-2)^2" />
      </div>
      <TexAt x={1700} y={290} w={200} size={64} start={L(scene, 0, 0.5)} tex="+\,17" color={ease(f, l1 + 20, 10) > 0 ? C.amber : C.ink} />
      <Chip x={900} y={400} color={C.green} size={52} start={l1 + 10}>0</Chip>
      <Chip x={1320} y={400} color={C.green} size={52} start={l1 + 14}>0</Chip>
      <Chip x={1450} y={400} color={C.amber} solid size={52} start={l1 + 22}>smallest = 17</Chip>
      <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};
