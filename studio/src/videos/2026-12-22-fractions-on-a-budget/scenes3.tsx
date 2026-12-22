import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { at } from '../../lib/Explainer';
import { A, Bar, CHIME, Card, Chip, FAIR, FR2, G, GREY, L, Lbl, OK, P, RED, SumRow, THIRDS, TICK, TexRow, UNIT, mix3, tcol, win } from './parts';

const gu = (s: string) => tcol(G, s);
const pv = (s: string) => tcol(P, s);
const aw = (s: string) => tcol(A, s);

// ============================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const gone = L(scene, 9, 0);
  const T: React.FC<{ x: number; y: number; tex: string; s: number; c?: string; box?: string; size?: number }> = ({ x, y, tex, s, c, box, size = 46 }) => (
    <TexRow x={x} y={y} tex={tex} start={s} end={gone} color={c} box={box} size={size} />
  );
  return (
    <>
      <T x={170} y={112} tex="2a=3" s={L(scene, 1, 0.25)} c={G} box={G} size={46} />
      <T x={540} y={112} tex="2b=8" s={L(scene, 1, 0.5)} c={P} box={P} size={46} />
      <T x={910} y={112} tex="2c=15" s={L(scene, 1, 0.75)} c={A} box={A} size={46} />
      <T x={110} y={222} tex="(2a-3)^2\ge0" s={L(scene, 2, 0.35)} c={G} />
      <T x={110} y={297} tex="4a^2-12a+9\ge0" s={L(scene, 3, 0.3)} c={G} />
      <T x={110} y={375} tex="4a-12+\dfrac{9}{a}\ge0" s={L(scene, 4, 0.3)} c={G} />
      <Lbl x={600} y={405} size={42} weight={700} color={GREY} start={L(scene, 4, 0.3)} end={gone}>(a &gt; 0)</Lbl>
      <T x={110} y={500} tex="\dfrac{9}{a}\ge12-4a" s={L(scene, 5, 0.3)} c={G} box={G} />
      <T x={1000} y={222} tex="(2b-8)^2\ge0" s={L(scene, 6, 0.1)} c={P} />
      <T x={1000} y={297} tex="\dfrac{64}{b}\ge32-4b" s={L(scene, 6, 0.55)} c={P} box={P} />
      <T x={1000} y={440} tex="(2c-15)^2\ge0" s={L(scene, 7, 0.1)} c={A} />
      <T x={1000} y={515} tex="\dfrac{225}{c}\ge60-4c" s={L(scene, 7, 0.55)} c={A} box={A} />
      <T x={110} y={662} tex={`${gu('\\dfrac{9}{a}')}+${pv('\\dfrac{64}{b}')}+${aw('\\dfrac{225}{c}')}\\ \\ge\\ 104-4(a+b+c)`} s={L(scene, 8, 0.25)} size={46} />
      <T x={110} y={770} tex="=104-4\times13=52" s={L(scene, 8, 0.7)} size={54} />
      <T x={1010} y={775} tex={`${gu('12')}+${pv('32')}+${aw('60')}=104`} s={L(scene, 8, 0.45)} size={46} />
      <Card x={300} y={230} w={1320} size={60} color={C.violet} start={L(scene, 9, 0.25)}>
        When would you pick this way?
        <div style={{ fontSize: 52, color: OK, marginTop: 10 }}>You forgot the rule, or you want to see WHY it works.</div>
      </Card>
      <Lbl x={960} y={560} w={1400} align="center" size={46} weight={700} color={GREY} start={L(scene, 9, 0.6)}>(then add the 6 back: 52 + 6 = 58)</Lbl>
    </>
  );
};

// ============================================================ traps
const Trap: React.FC<{ y: number; letter: string; start: number; tex: string; note: string; h?: number }> = ({ y, letter, start, tex, note, h }) => (
  <Card x={110} y={y} w={1000} color={RED} start={start} end={NEVER_TRAP}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 26, height: h }}>
      <span style={{ fontSize: 50, color: RED, fontWeight: 900 }}>{letter}</span>
      <Tex tex={tex} size={52} />
      <span style={{ fontSize: 38, color: RED, fontWeight: 800 }}>{note}</span>
    </div>
  </Card>
);
let NEVER_TRAP: number | undefined;

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gone = L(scene, 5, 0);
  NEVER_TRAP = gone;
  const p = ease(f, L(scene, 5, 0.12), 45);
  const w = mix3(FAIR, THIRDS, p);
  const NX = (v: number) => 260 + (v - 44) * 50;
  const dot = (v: number, c: string, s: number) => {
    const o = win(f, s, gone);
    return <circle key={v} cx={NX(v)} cy={700} r={24} fill={c} opacity={o} />;
  };
  const third = <Tex tex="\dfrac{13}{3}" size={50} />;
  return (
    <>
      <Trap y={130} letter="B" start={L(scene, 0, 0.25)} tex="\dfrac{676}{13}=52" note="no + 6!" h={110} />
      <TexRow x={1180} y={160} tex={`52+{\\color{${OK}}6}=58`} size={56} start={L(scene, 1, 0.45)} end={gone} />
      <Trap y={300} letter="A" start={L(scene, 2, 0.25)} tex="52-6=46" note="subtracted the 6" />
      <Trap y={430} letter="D" start={L(scene, 3, 0.25)} tex="52+6+6=64" note="added the 6 twice" />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={260} y1={700} x2={1660} y2={700} stroke={C.line} strokeWidth={8} strokeLinecap="round" opacity={win(f, L(scene, 4, 0.05), gone)} />
        {dot(58, OK, L(scene, 4, 0.2))}
        {dot(64, GREY, L(scene, 4, 0.45))}
        {dot(70, GREY, L(scene, 4, 0.6))}
      </svg>
      <Lbl x={NX(58)} y={610} w={400} align="center" size={46} color={OK} weight={900} start={L(scene, 4, 0.2)} end={gone}>reached</Lbl>
      <Lbl x={NX(58)} y={742} w={200} align="center" size={50} color={OK} weight={900} start={L(scene, 4, 0.2)} end={gone}>58</Lbl>
      <Lbl x={NX(64)} y={742} w={200} align="center" size={50} color={GREY} weight={900} start={L(scene, 4, 0.45)} end={gone}>64</Lbl>
      <Lbl x={NX(70)} y={742} w={200} align="center" size={50} color={GREY} weight={900} start={L(scene, 4, 0.6)} end={gone}>70</Lbl>
      <Lbl x={NX(70)} y={610} w={500} align="center" size={42} color={GREY} start={L(scene, 4, 0.6)} end={gone}>can't be the smallest</Lbl>
      <Bar w={w} start={L(scene, 5, 0.02)} labs={[[{ n: third, s: L(scene, 5, 0.5) }], [{ n: third, s: L(scene, 5, 0.5) }], [{ n: third, s: L(scene, 5, 0.5) }]]} />
      <TexRow x={960} y={230} w={1700} tex={'6+\\dfrac{9+64+225}{\\frac{13}{3}}=6+\\dfrac{3\\cdot298}{13}\\approx74.8'} size={56} start={L(scene, 5, 0.45)} />
      <Chip x={620} y={420} start={L(scene, 5, 0.8)} color={RED} solid size={50}>fair share ≠ equal share</Chip>
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[] }> = ({ x, y, w, size, hl = [] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 32px 14px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div style={{ fontSize: size * 0.8, fontWeight: 800 }}>
      <Tex tex={'x>1,\\ y>1,\\quad x+2y=19'} size={size * 0.9} />
    </div>
    <div style={{ fontSize: size * 0.8, fontWeight: 800, marginTop: 6 }}>Smallest value of</div>
    <div style={{ position: 'relative', height: size * 3 }}>
      <SumRow cx={w / 2} y={size * 0.25} size={size} fr={FR2} hl={hl} />
    </div>
  </div>
);

export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard x={110} y={150} w={1700} size={68} hl={[L(scene, 1, 0.15), L(scene, 1, 0.6)]} />
    <Lbl x={960} y={560} w={1400} align="center" size={46} weight={700} color={GREY} start={L(scene, 1, 0.8)}>no choices this time: find the number</Lbl>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={110} y={150} w={1200} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o2 = 1400 / 16;
  void ease;
  return (
    <>
      <TexRow x={140} y={130} tex={`${gu('a')}=x-1,\\quad ${pv('b')}=2(y-1)`} size={56} start={L(scene, 0, 0.2)} />
      <TexRow x={140} y={230} tex={`${gu('a')}+${pv('b')}=19-1-2=16`} size={56} start={L(scene, 0, 0.6)} />
      <TexRow x={140} y={355} tex={`3+\\dfrac{${gu('4')}}{${gu('a')}}+\\dfrac{${pv('36')}}{${pv('b')}}`} size={56} start={L(scene, 1, 0.1)} end={L(scene, 1, 0.55)} />
      <TexRow x={140} y={355} tex={`3+\\dfrac{${gu('2^2')}}{${gu('a')}}+\\dfrac{${pv('6^2')}}{${pv('b')}}`} size={56} start={L(scene, 1, 0.55)} />
      <TexRow x={1000} y={250} tex={'\\dfrac{8^2}{16}=4'} size={56} start={L(scene, 2, 0.1)} />
      <Bar w={[o2 * 4, o2 * 12]} total={16} colors={[G, P]} start={L(scene, 2, 0.4)} labs={[[{ n: <Tex tex="a=4" size={52} />, s: L(scene, 2, 0.7) }], [{ n: <Tex tex="b=12" size={52} />, s: L(scene, 2, 0.8) }]]} />
      <TexRow x={1000} y={405} tex="4+3=7" size={60} box={OK} start={L(scene, 3, 0.15)} />
      <Answer x={1700} y={300} value="7" start={L(scene, 3, 0.92)} chime={CHIME} />
      <TexRow x={260} y={775} tex={`${gu('x=5')},\\ \\ ${pv('y=7')}`} size={56} start={L(scene, 3, 0.55)} />
      <TexRow x={1000} y={775} tex="5+14=19" size={56} start={L(scene, 3, 0.7)} />
      <svg width={0} height={0}>{f < 0 && null}</svg>
    </>
  );
};

// ============================================================ recap
const Step: React.FC<{ n: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ n, y, start, color, children }) => (
  <Card x={260} y={y} w={1400} size={54} color={color} start={start}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
      <div style={{ width: 80, height: 80, borderRadius: '50%', background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{n}</div>
      <div>{children}</div>
    </div>
  </Card>
);

export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Step n={1} y={150} color={G} start={L(scene, 0, 0.1)}>Shift: clean the bottoms</Step>
    <Step n={2} y={320} color={P} start={L(scene, 0, 0.55)}>Split off the whole numbers <span style={{ color: OK }}>(keep them!)</span></Step>
    <Step n={3} y={490} color={A} start={L(scene, 1, 0.1)}>Share the budget in the ratio of √tops</Step>
    <Lbl x={960} y={680} w={1400} align="center" size={50} weight={800} color={OK} start={L(scene, 1, 0.6)}>then add the whole numbers back</Lbl>
    <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
  </>
);
