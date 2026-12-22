import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A_BEST, AMB, Axes, B_BEST, CS1, CS2, CHIME, Card, Chip, Chime, Drops, G, GREY, INK, L, Lbl, Ln, Mk, OK, PU, Poly, Pt, RED, Seg, TICK, TexRow, sx, sy, tc, win } from './parts';

const T = (s: string, size = 52, color?: string) => <Tex tex={s} size={size} color={color} />;
const cs = CS1;

// ============================================================ traps
/** Double tick marks across a line at math point (mx, my). */
const Ticks: React.FC<{ cs: typeof CS1; a: number; b: number; mx: number; my: number; start: number; end?: number }> = ({ cs: c, a, b, mx, my, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const x = sx(c, mx), y = sy(c, my);
  const n = Math.hypot(a, b);
  // direction of the line on screen = (-a, -b)/n ; the perpendicular = (b, -a)/n
  const dx = -a / n, dy = -b / n, px = b / n, py = -a / n;
  const d = [-7, 7].map((k) => `M${x + dx * k + px * 18} ${y + dy * k + py * 18} L${x + dx * k - px * 18} ${y + dy * k - py * 18}`).join(' ');
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <path d={d} stroke={RED} strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};

const Head: React.FC<{ start: number; end?: number; letter: string; tex: string }> = ({ start, end, letter, tex }) => (
  <Card x={1000} y={130} w={820} size={56} color={RED} start={start} end={end}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <span style={{ color: RED }}>Choice {letter}</span>
      {T(tex, 60)}
    </div>
  </Card>
);

export const Traps: SceneComponent = ({ scene }) => {
  const eD = L(scene, 4, 0), eA = L(scene, 6, 0), eB = L(scene, 9, 0);
  return (
    <>
      <Axes cs={cs} />
      <Ln cs={cs} a={7} b={7} color={RED} start={L(scene, 1, 0.1)} end={L(scene, 2, 0.1)} aText={T('7', 48)} bText={T('7', 48)} />
      <Ln cs={cs} a={7} b={7} color={RED} start={L(scene, 2, 0.1)} end={eD} op={0.45} dots={false} />
      <Ln cs={cs} a={6} b={8} color={RED} start={L(scene, 2, 0.1)} end={eD} aText={T('6', 48)} bText={T('8', 48)} />
      <Ticks cs={cs} a={6} b={8} mx={4.5} my={2} start={L(scene, 2, 0.5)} end={eD} />
      <Ticks cs={cs} a={6} b={8} mx={1.5} my={6} start={L(scene, 2, 0.5)} end={eD} />
      <Ln cs={cs} a={A_BEST} b={B_BEST} color={OK} w={9} start={L(scene, 3, 0.1)} />
      <Pt cs={cs} />
      {/* D */}
      <Head start={L(scene, 0, 0.2)} end={eD} letter="D" tex="14" />
      <TexRow x={1400} w={800} y={300} size={84} color={RED} start={L(scene, 1, 0.35)} end={eD} tex="7+7=14" />
      <TexRow x={1400} w={800} y={430} size={84} color={RED} start={L(scene, 2, 0.35)} end={eD} tex="6+8=14" />
      <Lbl x={1400} y={540} w={800} align="center" size={48} color={GREY} start={L(scene, 2, 0.6)} end={eD}>(3, 4) is the midpoint</Lbl>
      <TexRow x={1400} w={800} y={620} size={84} color={OK} start={L(scene, 3, 0.5)} end={eD} tex={'\\approx 13.93'} />
      <Lbl x={1400} y={730} w={800} align="center" size={44} color={GREY} start={L(scene, 3, 0.7)} end={eD}>between the two lines</Lbl>
      {/* A */}
      <Head start={L(scene, 4, 0.05)} end={eA} letter="A" tex="7+2\sqrt3" />
      <TexRow x={1400} w={800} y={270} size={72} color={RED} start={L(scene, 4, 0.4)} end={eA} tex={'\\approx 10.46'} />
      <Lbl x={1400} y={370} w={800} align="center" size={48} color={INK} start={L(scene, 4, 0.55)} end={eA}>dropped a 2: 2√3, not 4√3</Lbl>
      <TexRow x={1400} w={800} y={470} size={60} start={L(scene, 5, 0.1)} end={eA} tex={'p+q\\ge\\sqrt{12}'} />
      <Mk x={1700} y={474} ok={false} start={L(scene, 5, 0.2)} end={eA} />
      <TexRow x={1400} w={800} y={580} size={60} start={L(scene, 5, 0.35)} end={eA} tex={'p+q\\ge 2\\sqrt{12}=4\\sqrt3'} />
      <Mk x={1730} y={584} ok start={L(scene, 5, 0.45)} end={eA} />
      <Lbl x={1400} y={700} w={800} align="center" size={46} color={RED} start={L(scene, 5, 0.6)} end={eA}>10.46 is too small: no line reaches it</Lbl>
      {/* B */}
      <Head start={L(scene, 6, 0.05)} end={eB} letter="B" tex="12" />
      <TexRow x={1400} w={800} y={270} size={76} color={RED} start={L(scene, 6, 0.35)} end={eB} tex="12=p\times q" />
      <Lbl x={1400} y={375} w={800} align="center" size={46} color={INK} start={L(scene, 6, 0.55)} end={eB}>a product, not a sum</Lbl>
      <TexRow x={1400} w={800} y={470} size={60} start={L(scene, 7, 0.3)} end={eB} tex={'a+b=12\\ \\Rightarrow\\ p+q=5'} />
      <TexRow x={1400} w={800} y={590} size={60} start={L(scene, 8, 0.2)} end={eB} tex={'p+q\\ge 4\\sqrt3\\approx 6.93>6'} />
      <Mk x={1760} y={700} ok={false} start={L(scene, 8, 0.55)} end={eB} />
      {/* E */}
      <Head start={L(scene, 9, 0.05)} letter="E" tex="7+4\sqrt6" />
      <TexRow x={1400} w={800} y={290} size={72} color={RED} start={L(scene, 9, 0.35)} tex={'\\approx 16.80>14'} />
      <Mk x={1700} y={400} ok={false} start={L(scene, 9, 0.5)} />
      <Lbl x={1400} y={520} w={800} align="center" size={56} color={OK} start={L(scene, 9, 0.65)}>We already beat 14!</Lbl>
    </>
  );
};

// ============================================================ variant
const V = { a: 4, b: 16 }; // generic line through (2, 8): p = 2, q = 8
const VQ: React.FC<{ y: number; w: number; size: number; start: number; goal?: number }> = ({ y, w, size, start, goal }) => (
  <Card x={900} y={y} w={w} size={size} start={start} color={C.violet}>
    <div style={{ lineHeight: 1.35 }}>
      A line through <Tex tex="(2,\,8)" size={size * 1.1} /> crosses the positive <span style={{ whiteSpace: 'nowrap' }}>x-axis</span> at <Tex tex="a" size={size * 1.1} /> and the positive <span style={{ whiteSpace: 'nowrap' }}>y-axis</span> at <Tex tex="b" size={size * 1.1} />.
      {goal !== undefined && <div style={{ color: C.violet, marginTop: 6, opacity: ease(useCurrentFrame(), goal, 10) }}>Smallest <Tex tex="a+b" size={size * 1.1} /> ?</div>}
    </div>
  </Card>
);

export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Axes cs={CS2} />
    <Ln cs={CS2} a={V.a} b={V.b} color={INK} start={8} aText={T('a')} bText={T('b')} />
    <Pt cs={CS2} px={2} py={8} label="(2,\,8)" />
    <VQ y={160} w={950} size={52} start={L(scene, 0, 0.1)} goal={L(scene, 1, 0.25)} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Axes cs={CS2} />
    <Ln cs={CS2} a={V.a} b={V.b} color={INK} start={-999} aText={T('a')} bText={T('b')} />
    <Pt cs={CS2} px={2} py={8} label="(2,\,8)" />
    <VQ y={130} w={950} size={44} start={-999} goal={-999} />
    <Countdown scene={scene} seconds={5} x={1400} y={720} tick={TICK} />
  </>
);

export const VariantAnswer: SceneComponent = ({ scene }) => {
  const e3 = L(scene, 3, 0);
  const c = L(scene, 3, 0.85);
  const f = useCurrentFrame();
  const gen = 1 - 0.65 * ease(f, L(scene, 3, 0.05), 10);
  return (
    <>
      <Axes cs={CS2} />
      <Ln cs={CS2} a={V.a} b={V.b} color={INK} start={-999} aText={T('a')} bText={T('b')} op={gen} end={undefined} />
      <Drops cs={CS2} px={2} py={8} start={L(scene, 0, 0.1)} />
      <Pt cs={CS2} px={2} py={8} label="(2,\,8)" />
      <Seg cs={CS2} axis="x" from={0} to={2} color={INK} start={L(scene, 0, 0.3)} end={e3} label={T('2', 52, INK)} />
      <Seg cs={CS2} axis="x" from={2} to={V.a} color={G} start={L(scene, 0, 0.5)} end={e3} label={T('p', 52, G)} />
      <Seg cs={CS2} axis="y" from={0} to={8} color={INK} start={L(scene, 0, 0.6)} end={e3} label={T('8', 52, INK)} />
      <Seg cs={CS2} axis="y" from={8} to={V.b} color={PU} start={L(scene, 0, 0.8)} end={e3} label={T('q', 52, PU)} />
      <Poly cs={CS2} pts={[[2, 8], [2, 0], [V.a, 0]]} color={G} start={L(scene, 1, 0.1)} end={e3} />
      <Poly cs={CS2} pts={[[0, V.b], [0, 8], [2, 8]]} color={PU} start={L(scene, 1, 0.3)} end={e3} />
      <Ln cs={CS2} a={6} b={12} color={OK} w={9} start={L(scene, 3, 0.1)} aText={T('a=6')} bText={T('b=12')} lblColor={INK} />
      <TexRow x={1380} w={800} y={110} size={72} start={L(scene, 0, 0.7)} end={e3} tex={`a=2+${tc(G, 'p')}`} />
      <TexRow x={1380} w={800} y={210} size={72} start={L(scene, 0, 0.85)} end={e3} tex={`b=8+${tc(PU, 'q')}`} />
      <TexRow x={1380} w={800} y={320} size={64} start={L(scene, 1, 0.4)} end={e3} tex={`\\dfrac{${tc(PU, 'q')}}{2}=\\dfrac{8}{${tc(G, 'p')}}`} />
      <TexRow x={1380} w={800} y={510} size={72} box={OK} start={L(scene, 1, 0.75)} end={e3} tex={`${tc(G, 'p')}\\times ${tc(PU, 'q')}=16`} />
      <TexRow x={1380} w={800} y={650} size={72} start={L(scene, 2, 0.4)} end={e3} tex={`${tc(G, 'p')}=${tc(PU, 'q')}=4`} />
      <TexRow x={1380} w={800} y={190} size={50} start={L(scene, 3, 0.25)} tex="a+b=(2+8)+(4+4)=18" box={OK} color={OK} />
      <TexRow x={1380} w={900} y={400} size={64} start={L(scene, 4, 0.3)} tex={'\\dfrac{2}{6}+\\dfrac{8}{12}=\\dfrac{1}{3}+\\dfrac{2}{3}=1'} />
      <Mk x={1780} y={420} ok start={L(scene, 4, 0.7)} />
      <Chime at={c} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={260} y={170} w={1400} size={58} color={G} start={L(scene, 0, 0.15)}>
      <div><span style={{ color: G }}>1</span>  Split at the point: the extra pieces have a <span style={{ color: G }}>fixed product</span>.</div>
    </Card>
    <Card x={260} y={400} w={1400} size={58} color={PU} start={L(scene, 1, 0.15)}>
      <div><span style={{ color: PU }}>2</span>  Fixed product: the sum is smallest when the pieces are <span style={{ color: PU }}>equal</span>.</div>
    </Card>
    <SignOff start={L(scene, 2, 0.1)} text="You have got this!" />
  </>
);

void [AMB, B_BEST, CHIME, Chip, Lbl];
