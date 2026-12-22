import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Choices, Mark } from '../../lib/ui';
import {
  AnswerChip, Axes, Card, CHIME, Chip, DCOL, Dot, FAINT, type Geo, GREEN, inDiamond, inRect, isReal, L, Lbl, Mk, NEUTRAL, P,
  PURPLE, RED, SLUG, SvgMk, TEAL, TexRow, TICK, diag, diamondDots, tG, tP, tR, tT, win,
} from './parts';

export { SLUG };
const r = String.raw;

const GX: Geo = { ox: 520, oy: 515, u: 50, m: 5 }; // x-y plane (teal)
const GU: Geo = { ox: 540, oy: 490, u: 48, m: 6 }; // u-v plane (purple)
const GU2: Geo = { ox: 520, oy: 515, u: 42, m: 6 };
const GS: Geo = { ox: 1560, oy: 665, u: 26, m: 5 };
const INEQ = r`|x-2y|+|2x-y|\le 6`;
const INEQ2 = r`|x-3y|+|3x-y|\le 8`;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>;
const poly = (g: Geo, pts: [number, number][]) => pts.map(([x, y]) => P(g, x, y).join(',')).join(' ');
const Ring: React.FC<{ g: Geo; x: number; y: number; start: number; color: string; rr?: number; end?: number }> = ({ g, x, y, start, color, rr = 24, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [cx, cy] = P(g, x, y);
  return <circle cx={cx} cy={cy} r={rr * (1 + (1 - o) * 0.6)} fill="none" stroke={color} strokeWidth={7} opacity={o} />;
};
const Seg: React.FC<{ a: [number, number]; b: [number, number]; start: number; dur?: number; color: string; w?: number; dash?: string; op?: number }> = ({ a, b, start, dur = 18, color, w = 6, dash, op = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  if (p <= 0) return null;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={op} />;
};
const Fade: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  return <g opacity={win(f, a, b)}>{children}</g>;
};
const Box: React.FC<{ g: Geo }> = ({ g }) => { const [x, y] = P(g, -g.m - 0.75, g.m + 0.75); return <rect x={x} y={y} width={g.u * (2 * g.m + 1.5)} height={g.u * (2 * g.m + 1.5)} fill="none" />; };
const Q = (s: string) => <span style={{ fontWeight: 800 }}>{s}</span>;

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = Math.sin((f / 30) * Math.PI * 2) * 5;
  const o = P(GX, 0, 0);
  const a = P(GX, 3, 3);
  const b = P(GX, 2, -2);
  return (
    <>
      <TexRow x={960} w={1700} y={112} tex={INEQ} start={-8} size={76} />
      <Svg>
        <Axes g={GX} color={TEAL} h="x" v="y" />
        <circle cx={o[0]} cy={o[1]} r={9} fill={C.ink} />
        <Seg a={o} b={a} start={L(scene, 0, 0.12)} dur={20} color={NEUTRAL} w={4} dash="10 9" />
        <Seg a={o} b={b} start={L(scene, 0, 0.4)} dur={20} color={NEUTRAL} w={4} dash="10 9" />
        <Dot g={GX} x={3} y={3} start={L(scene, 0, 0.15)} r={17} fill={GREEN} />
        <Dot g={GX} x={2} y={-2} start={L(scene, 0, 0.45)} r={17} fill={RED} />
      </Svg>
      <Lbl x={a[0] + 24} y={a[1] - 62} start={L(scene, 0, 0.15)} size={44}>(3, 3)</Lbl>
      <Lbl x={b[0] + 24} y={b[1] + 10} start={L(scene, 0, 0.45)} size={44}>(2, −2)</Lbl>
      <Mk x={925} y={330} ok start={L(scene, 0, 0.25)} />
      <TexRow x={1000} y={320} tex={r`|3-6|+|6-3|=3+3=6`} start={L(scene, 0, 0.22)} size={58} color={C.ink} />
      <Mk x={925} y={530} ok={false} start={L(scene, 0, 0.55)} />
      <TexRow x={1000} y={520} tex={r`|2+4|+|4+2|=6+6=12`} start={L(scene, 0, 0.52)} size={58} />
      {f >= L(scene, 0, 0.9) && <Lbl x={1380} y={700 + q} w={200} align="center" start={L(scene, 0, 0.9)} size={150} color={C.violet} weight={900}>?</Lbl>}
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={110} y={125} start={L(scene, 0, 0.1)} size={56} w={1700}>How many ordered pairs of integers (x, y) make this true?</Lbl>
    <TexRow x={960} w={1700} y={265} tex={INEQ} start={L(scene, 1, 0.45)} size={88} />
    <Choices x={130} y={600} start={(i) => L(scene, 2, 0.08 + i * 0.17)} items={['25', '29', '33', '37', '85']} />
    <Svg>
      <Axes g={GS} color={TEAL} h="x" v="y" size={34} />
      <Dot g={GS} x={3} y={3} start={4} r={9} fill={GREEN} />
      <Dot g={GS} x={2} y={-2} start={8} r={9} fill={RED} />
    </Svg>
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const [hx, hy] = P(GX, 1, 0);
  return (
    <>
      <Svg>
        <Axes g={GX} color={TEAL} h="x" v="y" />
        <Ring g={GX} x={1} y={0} start={L(scene, 1, 0.1)} color={C.amber} rr={22} />
        <Dot g={GX} x={1} y={0} start={L(scene, 1, 0.1)} r={14} fill={C.amber} />
      </Svg>
      <Lbl x={hx - 40} y={hy + 28} start={L(scene, 1, 0.1)} size={44} color={C.amber}>(1, 0)</Lbl>
      <Chip x={960} y={140} start={L(scene, 0, 0.15)} color={TEAL} size={52}><Tex tex={r`x,\ y=\dots,-2,-1,0,1,2,\dots`} size={52} /></Chip>
      <Mk x={925} y={380} ok start={L(scene, 1, 0.55)} />
      <TexRow x={1000} y={370} tex={r`|1-0|+|2-0|=1+2=3`} start={L(scene, 1, 0.4)} size={58} />
      <TexRow x={1000} y={510} tex={r`\text{score}\le 6`} start={L(scene, 2, 0.1)} size={64} />
      <div style={{ position: 'absolute', left: 1000, top: 630, fontSize: 56, ...(win(useCurrentFrame(), L(scene, 3, 0.1)) <= 0 ? { opacity: 0 } : {}) }}>
        <Mark on={L(scene, 3, 0.15)}>≤ 6 includes 6</Mark>
      </div>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={110} y={125} start={0} size={52} w={1400}>How many ordered pairs of integers (x, y) make this true?</Lbl>
    <TexRow x={110} y={250} tex={INEQ} start={0} size={80} />
    <Choices x={110} y={480} start={() => 0} items={['25', '29', '33', '37', '85']} />
    <Countdown scene={scene} seconds={5} x={1570} y={640} tick={TICK} />
  </>
);

// ============================================================ sol1-rename
const Rename: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={960} w={1700} y={200} tex={INEQ} start={0} end={L(scene, 2, 0.1)} size={84} />
    <TexRow x={960} w={1700} y={200} tex={r`|u|+|v|\le 6`} start={L(scene, 2, 0.12)} size={84} color={PURPLE} />
    <TexRow x={480} y={400} tex={r`u=x-2y`} start={L(scene, 1, 0.3)} size={80} color={PURPLE} />
    <TexRow x={1080} y={400} tex={r`v=2x-y`} start={L(scene, 1, 0.65)} size={80} color={PURPLE} />
    <Lbl x={960} y={560} w={1500} align="center" start={L(scene, 2, 0.3)} size={50} color={C.muted}>one score, two new letters</Lbl>
  </>
);

// ============================================================ sol1-diamond
const rowCount = (v: number) => 13 - 2 * Math.abs(v);
const Diamond: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = range(13).map((i) => 6 - i);
  const corners: [number, number][] = [[6, 0], [0, 6], [-6, 0], [0, -6]];
  const rowStart = (v: number) => L(scene, 1, 0.05 + (6 - v) * 0.065);
  const p = ease(f, L(scene, 0, 0.3), 40);
  return (
    <>
      <Svg>
        <Axes g={GU} color={PURPLE} h="u" v="v" />
        <polygon points={poly(GU, corners)} fill={`${PURPLE}18`} stroke={PURPLE} strokeWidth={7} strokeLinejoin="round" opacity={p} />
        {rows.map((v) => range(rowCount(v)).map((k) => <Dot key={`${v}-${k}`} g={GU} x={-(6 - Math.abs(v)) + k} y={v} start={rowStart(v) + k} r={11} fill={NEUTRAL} />))}
      </Svg>
      {rows.map((v) => <Lbl key={v} x={GU.ox + 8 * GU.u} y={GU.oy - v * GU.u - 26} start={rowStart(v) + 6} size={44} color={PURPLE} w={80}>{rowCount(v)}</Lbl>)}
      <Chip x={1180} y={420} start={L(scene, 2, 0.3)} color={PURPLE} solid size={110}>= 85</Chip>
      <Lbl x={1180} y={580} start={L(scene, 2, 0.5)} size={46} color={C.muted}>dots in the diamond</Lbl>
    </>
  );
};

// ============================================================ sol1-fake
const Fake: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Axes g={GU} color={PURPLE} h="u" v="v" />
      <polygon points={poly(GU, [[6, 0], [0, 6], [-6, 0], [0, -6]])} fill={`${PURPLE}18`} stroke={PURPLE} strokeWidth={7} strokeLinejoin="round" />
      {diamondDots().map(([u, v]) => <circle key={`${u},${v}`} cx={P(GU, u, v)[0]} cy={P(GU, u, v)[1]} r={11} fill={NEUTRAL} />)}
      <Ring g={GU} x={1} y={0} start={L(scene, 2, 0.35)} color={RED} rr={26} />
    </Svg>
    <Chip x={P(GU, 1, 0)[0] + 30} y={P(GU, 1, 0)[1] - 112} start={L(scene, 2, 0.55)} color={RED} solid size={44}>FAKE</Chip>
        <TexRow x={1010} y={170} tex={r`x=\dfrac{2v-u}{3}`} start={L(scene, 1, 0.35)} size={58} />
    <TexRow x={1010} y={325} tex={r`y=\dfrac{v-2u}{3}`} start={L(scene, 1, 0.65)} size={58} />
    <TexRow x={1010} y={480} tex={r`x=\dfrac{0-1}{3}=-\dfrac{1}{3}`} start={L(scene, 2, 0.5)} size={58} color={RED} />
    <TexRow x={1010} y={640} tex={r`y=\dfrac{0-2}{3}=-\dfrac{2}{3}`} start={L(scene, 2, 0.7)} size={58} color={RED} />
  </>
);

// ============================================================ sol1-real
const Real: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={960} w={1800} y={100} tex={r`u+v=(x-2y)+(2x-y)=3x-3y`} start={L(scene, 0, 0.25)} size={72} />
    <TexRow x={960} w={1800} y={215} tex={r`=3(x-y)`} start={L(scene, 1, 0.2)} size={72} />
    <Chip x={1180} y={227} start={L(scene, 1, 0.6)} color={C.primary} solid size={46}>a multiple of 3</Chip>
    <TexRow x={960} w={1800} y={340} tex={String.raw`2v-u=${tG('2(u+v)')}-${tG('3u')}`} start={L(scene, 2, 0.1)} size={68} />
    <TexRow x={960} w={1800} y={450} tex={String.raw`v-2u=${tG('(u+v)')}-${tG('3u')}`} start={L(scene, 2, 0.4)} size={68} />
    <Lbl x={960} y={555} start={L(scene, 2, 0.7)} w={1500} align="center" size={46} color={C.primary}>green parts are multiples of 3</Lbl>
    <TexRow x={960} w={1800} y={620} tex={r`(u,v)\ \rightleftarrows\ (x,y)`} start={L(scene, 3, 0.25)} size={84} color={PURPLE} />
    <Lbl x={960} y={735} start={L(scene, 3, 0.55)} w={1000} align="center" size={44} color={C.muted}>one-to-one</Lbl>
  </>
);

// ============================================================ sol1-count
const KS = [-6, -3, 0, 3, 6];
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kStart = (k: number) => L(scene, 0, 0.1 + ((k + 6) / 3) * 0.17);
  const greyAt = L(scene, 0, 0.82);
  const lbl = (k: number, n: number, line: number, t: number) => {
    const [ex, ey] = P(GU, (6 + k) / 2, (k - 6) / 2);
    return <Lbl key={k} x={ex + 22 + (k === 6 ? 10 : 0)} y={ey - 10 + (k === 6 ? 26 : 0)} start={L(scene, line, t)} size={48} color={DCOL[(k + 6) / 3]} w={60}>{n}</Lbl>;
  };
  return (
    <>
      <Svg>
        <Axes g={GU} color={PURPLE} h="u" v="v" dots={false} />
        <polygon points={poly(GU, [[6, 0], [0, 6], [-6, 0], [0, -6]])} fill={`${PURPLE}12`} stroke={PURPLE} strokeWidth={7} strokeLinejoin="round" />
        {diamondDots().map(([u, v]) => {
          const real = isReal(u, v);
          const k = u + v;
          const [cx, cy] = P(GU, u, v);
          const on = real ? f >= kStart(k) + 6 : f >= greyAt;
          return <circle key={`${u},${v}`} cx={cx} cy={cy} r={real && on ? 14 : 10} fill={real ? (on ? DCOL[(k + 6) / 3] : NEUTRAL) : on ? FAINT : NEUTRAL} />;
        })}
        {KS.map((k) => <Seg key={k} a={P(GU, (k - 6) / 2 - 0.35, k - (k - 6) / 2 + 0.35)} b={P(GU, (k + 6) / 2 + 0.35, k - (k + 6) / 2 - 0.35)} start={kStart(k)} dur={16} color={DCOL[(k + 6) / 3]} w={5} op={0.7} />)}
      </Svg>
      {lbl(0, 7, 1, 0.2)}{lbl(3, 6, 1, 0.55)}{lbl(-3, 6, 1, 0.8)}{lbl(6, 7, 2, 0.3)}{lbl(-6, 7, 2, 0.6)}
      <Lbl x={1010} y={150} start={L(scene, 0, 0.3)} size={50} color={C.muted}>real dots: u + v = −6, −3, 0, 3, 6</Lbl>
      <Lbl x={1010} y={225} start={greyAt} size={46} color={NEUTRAL}>grey dots are fakes</Lbl>
      <TexRow x={1000} y={350} tex={r`7+6+7+6+7=33`} start={L(scene, 3, 0.55)} size={66} />
      <AnswerChip x={1010} y={540} value="33 · C" start={L(scene, 4, 0.86)} size={120} />
    </>
  );
};

// ============================================================ sol2-rule
const RuleScene: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={960} y={130} w={1700} align="center" start={L(scene, 0, 0.4)} size={60} color={C.violet}>A handy fact about absolute values</Lbl>
    <TexRow x={960} w={1800} y={240} tex={r`\text{same sign:}\quad |A|+|B|=|A+B|`} start={L(scene, 1, 0.45)} size={62} />
    <TexRow x={960} w={1800} y={390} tex={String.raw`A=5,\ B=1:\quad |5|+|1|=6,\quad |A+B|=${tG('6')},\quad |A-B|=4`} start={L(scene, 2, 0.35)} size={50} />
    <TexRow x={960} w={1800} y={510} tex={String.raw`A=5,\ B=-1:\quad |5|+|{-1}|=6,\quad |A+B|=4,\quad |A-B|=${tG('6')}`} start={L(scene, 3, 0.45)} size={50} />
    <TexRow x={960} w={1500} y={680} tex={r`|A|+|B|=\text{the bigger of } |A+B| \text{ and } |A-B|`} start={L(scene, 4, 0.5)} size={58} box={C.primary} />
  </>
);

// ============================================================ sol2-strips
const BAND1: [number, number][] = [[-8, -10], [8, 6], [8, 10], [-8, -6]]; // -2 <= x - y <= 2
const BAND2: [number, number][] = [[-8, 14], [8, -2], [8, -14], [-8, 2]]; // -6 <= x + y <= 6
const RECT: [number, number][] = [[4, 2], [2, 4], [-4, -2], [-2, -4]];
const Strips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t5 = (t: number) => L(scene, 5, t);
  const [bx, by] = P(GX, -5.75, 5.75);
  const G2: Geo = { ox: 1555, oy: 500, u: 46, m: 5 };
  const [cx0, cy0] = P(G2, -5.75, 5.75);
  void bx; void by;
  return (
    <>
      <TexRow x={80} y={120} tex={r`A=x-2y,\quad B=2x-y`} start={L(scene, 0, 0.1)} size={56} />
      <TexRow x={80} y={210} tex={r`A+B=3x-3y`} start={L(scene, 0, 0.6)} size={56} />
      <TexRow x={80} y={300} tex={r`A-B=-x-y`} start={L(scene, 1, 0.3)} size={56} />
      <TexRow x={80} y={400} tex={r`\text{bigger}\le 6 \iff |A+B|\le 6 \text{ and } |A-B|\le 6`} start={L(scene, 2, 0.45)} size={48} />
      <TexRow x={80} y={520} tex={String.raw`${tT(r`3|x-y|\le 6`)}\ \Rightarrow\ ${tT(r`-2\le x-y\le 2`)}`} start={L(scene, 3, 0.45)} size={54} />
      <TexRow x={80} y={640} tex={tP(r`-6\le x+y\le 6`)} start={L(scene, 4, 0.3)} size={54} />
      <Svg>
        <defs><clipPath id="gclip"><rect x={cx0} y={cy0} width={G2.u * 11.5} height={G2.u * 11.5} /></clipPath></defs>
        <Axes g={G2} color={TEAL} h="x" v="y" start={L(scene, 3, 0.2)} />
        <g clipPath="url(#gclip)">
          <polygon points={poly(G2, BAND1)} fill={TEAL} opacity={0.2 * win(f, t5(0.15))} />
          <polygon points={poly(G2, BAND2)} fill={PURPLE} opacity={0.2 * win(f, t5(0.4))} />
          <Seg a={P(G2, -8, -10)} b={P(G2, 8, 6)} start={t5(0.15)} dur={20} color={TEAL} w={5} />
          <Seg a={P(G2, -8, -6)} b={P(G2, 8, 10)} start={t5(0.15)} dur={20} color={TEAL} w={5} />
          <Seg a={P(G2, -8, 14)} b={P(G2, 8, -2)} start={t5(0.4)} dur={20} color={PURPLE} w={5} />
          <Seg a={P(G2, -8, 2)} b={P(G2, 8, -14)} start={t5(0.4)} dur={20} color={PURPLE} w={5} />
        </g>
        <Fade a={t5(0.7)}><polygon points={poly(G2, RECT)} fill={`${C.primary}55`} stroke={C.primary} strokeWidth={8} strokeLinejoin="round" /></Fade>
      </Svg>
      <Lbl x={P(G2, 4, 2)[0] + 14} y={P(G2, 4, 2)[1] - 24} start={t5(0.8)} size={40} color={C.primary} w={140}>(4, 2)</Lbl>
      <Lbl x={P(G2, 2, 4)[0] - 120} y={P(G2, 2, 4)[1] - 54} start={t5(0.8)} size={40} color={C.primary} w={140}>(2, 4)</Lbl>
      <Lbl x={P(G2, -4, -2)[0] - 14} y={P(G2, -4, -2)[1] - 22} start={t5(0.8)} size={40} color={C.primary} w={140} align="right">(−4, −2)</Lbl>
      <Lbl x={P(G2, -2, -4)[0] + 8} y={P(G2, -2, -4)[1] + 22} start={t5(0.8)} size={40} color={C.primary} w={150}>(−2, −4)</Lbl>
    </>
  );
};

// ============================================================ sol2-count
const DORD = [0, 1, 2, -1, -2];
const GC: Geo = { ox: 520, oy: 515, u: 50, m: 5 };
const Count2: SceneComponent = ({ scene }) => {
  const dStart = (d: number, i: number): number => {
    if (d === 0) return L(scene, 0, 0.1 + i * 0.1);
    if (d === 1) return L(scene, 1, 0.1 + i * 0.11);
    return L(scene, 2, 0.04 + (DORD.indexOf(d) - 2) * 0.22 + i * 0.025);
  };
  const doneAt = (d: number) => dStart(d, 6) + 8;
  const f = useCurrentFrame();
  const cnt = (d: number) => diag(d, 6).filter((_, i) => f >= dStart(d, i)).length;
  return (
    <>
      <Svg>
        <Axes g={GC} color={TEAL} h="x" v="y" />
        <polygon points={poly(GC, RECT)} fill="none" stroke={C.primary} strokeWidth={5} opacity={0.5} strokeLinejoin="round" />
        {DORD.map((d) => diag(d, 6).map(([x, y], i) => <Dot key={`${d}-${i}`} g={GC} x={x} y={y} start={dStart(d, i)} r={14} fill={DCOL[DORD.indexOf(d)]} />))}
        <Dot g={GC} x={3} y={3} start={L(scene, 3, 0.2)} r={20} fill={GREEN} stroke="#fff" />
        <Dot g={GC} x={2} y={-2} start={L(scene, 3, 0.55)} r={20} fill={RED} stroke="#fff" />
        <SvgMk g={GC} x={3} y={3} ok start={L(scene, 3, 0.3)} r={20} />
      </Svg>
      {DORD.map((d, i) => (
        <TexRow key={d} x={1010} y={140 + i * 82} start={dStart(d, 0)} size={54} color={DCOL[i]} tex={String.raw`x-y=${d}:\ ${cnt(d)}\text{ dots}`} />
      ))}
      <TexRow x={1010} y={570} tex={r`7+6+7+6+7=33`} start={L(scene, 2, 0.8)} size={70} />
      <Lbl x={P(GC, 3, 3)[0] + 24} y={P(GC, 3, 3)[1] - 66} start={L(scene, 3, 0.2)} size={40} color={GREEN} w={300}>(3, 3)</Lbl>
      <Lbl x={P(GC, 2, -2)[0] + 24} y={P(GC, 2, -2)[1] + 14} start={L(scene, 3, 0.55)} size={40} color={RED} w={300}>(2, −2)</Lbl>
      <TexRow x={P(GC, 2, -2)[0] + 24} y={P(GC, 2, -2)[1] + 60} start={L(scene, 3, 0.65)} size={48} color={RED} tex={r`x-y=4`} />
      <Card x={1010} y={690} w={820} start={L(scene, 4, 0.55)} color={C.violet} size={46}>Two absolute values added → two simple strips</Card>
      {void doneAt}
    </>
  );
};

// ============================================================ traps
const rectDots = (): [number, number][] => range(11).flatMap((i) => range(11).map((j): [number, number] => [i - 5, j - 5])).filter(([x, y]) => inRect(x, y));
const D_EXTRA: [number, number][] = [[4, 3], [3, 4], [-4, -3], [-3, -4]];
const B_HOLE: [number, number][] = [[4, 2], [2, 4], [-2, -4], [-4, -2]];
const plainDiamond = (): [number, number][] => range(11).flatMap((i) => range(11).map((j): [number, number] => [i - 5, j - 5])).filter(([x, y]) => Math.abs(x) + Math.abs(y) <= 3);
const Traps: SceneComponent = ({ scene }) => {
  const sE = L(scene, 0, 0), sD = L(scene, 1, 0), sB = L(scene, 3, 0), sA = L(scene, 6, 0);
  const tag = (txt: string, a: number, b?: number) => <Chip x={1020} y={150} start={a + 4} end={b} color={RED} solid size={64}>{txt}</Chip>;
  const isHole = (x: number, y: number) => B_HOLE.some(([a, b]) => a === x && b === y);
  const [dx, dy] = P(GU2, 0, 0);
  void dx; void dy;
  return (
    <>
      {/* E */}
      <Svg>
        <Fade a={sE} b={sD}>
          <Axes g={GU2} color={PURPLE} h="u" v="v" start={sE} />
          {diamondDots().map(([u, v], i) => <Dot key={i} g={GU2} x={u} y={v} start={L(scene, 0, 0.05) + Math.round(i * 0.45)} r={9} fill={NEUTRAL} />)}
          <Ring g={GU2} x={1} y={0} start={L(scene, 0, 0.7)} color={RED} rr={22} />
        </Fade>
      </Svg>
      {tag('E · 85', sE, sD)}
      <Lbl x={1020} y={290} start={L(scene, 0, 0.35)} end={sD} size={50} w={850}>85 = every dot,</Lbl>
      <Lbl x={1020} y={360} start={L(scene, 0, 0.45)} end={sD} size={50} color={RED} w={850}>fakes too (like u = 1, v = 0)</Lbl>
      {/* D */}
      <Svg>
        <Fade a={sD} b={sB}>
          <Axes g={GX} color={TEAL} h="x" v="y" start={sD} />
          {rectDots().map(([x, y], i) => <Dot key={i} g={GX} x={x} y={y} start={sD + 4} r={11} fill={C.primary} />)}
          {D_EXTRA.map(([x, y], i) => <Dot key={`e${i}`} g={GX} x={x} y={y} start={L(scene, 1, 0.6) + i * 4} r={14} fill={RED} />)}
          <Ring g={GX} x={4} y={3} start={L(scene, 2, 0.4)} color={RED} rr={24} />
        </Fade>
      </Svg>
      {tag('D · 37', sD, sB)}
      <Lbl x={1020} y={290} start={L(scene, 1, 0.5)} end={sB} size={48} color={RED} w={850}>4 extra dots with x + y = ±7</Lbl>
      <TexRow x={1020} y={370} tex={r`7+8+7+8+7=37`} start={L(scene, 2, 0.08)} end={sB} size={66} />
      <TexRow x={1020} y={520} tex={r`|4-6|+|8-3|=2+5=7`} start={L(scene, 2, 0.45)} end={sB} size={56} />
      <Lbl x={1020} y={470} start={L(scene, 2, 0.42)} end={sB} size={44} color={C.muted} w={600}>(4, 3) scores</Lbl>
      <Mk x={1020} y={660} ok={false} start={L(scene, 2, 0.6)} end={sB} />
      <Lbl x={1100} y={660} start={L(scene, 2, 0.62)} end={sB} size={48} color={RED} w={700}>7 is too big</Lbl>
      {/* B */}
      <Svg>
        <Fade a={sB} b={sA}>
          <Axes g={GX} color={TEAL} h="x" v="y" start={sB} />
          {rectDots().filter(([x, y]) => !isHole(x, y)).map(([x, y], i) => <Dot key={i} g={GX} x={x} y={y} start={sB + 4} r={11} fill={C.primary} />)}
          {B_HOLE.map(([x, y], i) => <Dot key={`h${i}`} g={GX} x={x} y={y} start={L(scene, 3, 0.45) + i * 4} r={14} fill={RED} hollow />)}
          <Ring g={GX} x={4} y={2} start={L(scene, 5, 0.3)} color={GREEN} rr={26} />
        </Fade>
      </Svg>
      {tag('B · 29', sB, sA)}
      <Lbl x={1020} y={290} start={L(scene, 3, 0.45)} end={sA} size={48} color={RED} w={850}>4 corner dots left out</Lbl>
      <TexRow x={1020} y={370} tex={r`5+6+7+6+5=29`} start={L(scene, 4, 0.1)} end={sA} size={66} />
      <TexRow x={1020} y={520} tex={r`|4-4|+|8-2|=0+6=6`} start={L(scene, 5, 0.3)} end={sA} size={56} />
      <Lbl x={1020} y={470} start={L(scene, 5, 0.27)} end={sA} size={44} color={C.muted} w={600}>(4, 2) scores</Lbl>
      <Mk x={1020} y={660} ok start={L(scene, 5, 0.55)} end={sA} />
      <Lbl x={1100} y={660} start={L(scene, 5, 0.6)} end={sA} size={48} color={GREEN} w={700}>≤ 6 includes 6</Lbl>
      {/* A */}
      <Svg>
        <Fade a={sA}>
          <Axes g={GX} color={TEAL} h="x" v="y" start={sA} />
          <polygon points={poly(GX, [[3, 0], [0, 3], [-3, 0], [0, -3]])} fill={`${C.amber}22`} stroke={C.amber} strokeWidth={6} strokeDasharray="14 10" strokeLinejoin="round" />
          {plainDiamond().map(([x, y], i) => <Dot key={i} g={GX} x={x} y={y} start={sA + 4 + i} r={11} fill={C.amber} />)}
          <Dot g={GX} x={3} y={3} start={L(scene, 7, 0.1)} r={19} fill={GREEN} stroke="#fff" />
          <SvgMk g={GX} x={3} y={3} ok start={L(scene, 7, 0.4)} r={20} />
        </Fade>
      </Svg>
      {tag('A · 25', sA)}
      <Lbl x={1020} y={290} start={L(scene, 6, 0.5)} size={48} color={C.amber} w={850}>plain diamond |x| + |y| ≤ 3</Lbl>
      <Lbl x={P(GX, 3, 3)[0] + 26} y={P(GX, 3, 3)[1] - 62} start={L(scene, 7, 0.1)} size={40} color={GREEN} w={300}>(3, 3)</Lbl>
      <Lbl x={1020} y={385} start={L(scene, 7, 0.32)} size={44} color={C.muted} w={600}>(3, 3) scores</Lbl>
      <TexRow x={1020} y={440} tex={r`|3-6|+|6-3|=3+3=6`} start={L(scene, 7, 0.35)} size={56} />
      <Lbl x={1020} y={560} start={L(scene, 7, 0.6)} size={48} color={GREEN} w={850}>passes, but outside the diamond</Lbl>
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={960} w={1800} y={260} tex={INEQ2} start={L(scene, 0, 0.3)} size={92} />
    <Lbl x={960} y={470} w={1700} align="center" start={L(scene, 1, 0.1)} size={62}>How many integer pairs (x, y) work?</Lbl>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={110} y={260} tex={INEQ2} start={0} size={84} />
    <Lbl x={110} y={450} start={0} size={56} w={1300}>How many integer pairs (x, y) work?</Lbl>
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const GV: Geo = { ox: 1530, oy: 510, u: 50, m: 5 };
const VRECT: [number, number][] = [[3, 1], [1, 3], [-3, -1], [-1, -3]];
const VANS = [0, 1, 2, -1, -2];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const vStart = (d: number, i: number) => L(scene, 2, 0.04 + VANS.indexOf(d) * 0.17 + i * 0.03);
  return (
    <>
      <TexRow x={80} y={130} tex={r`A+B=4x-4y`} start={L(scene, 0, 0.15)} size={64} />
      <TexRow x={80} y={240} tex={r`A-B=-2x-2y`} start={L(scene, 0, 0.45)} size={64} />
      <TexRow x={80} y={390} tex={tT(r`-2\le x-y\le 2`)} start={L(scene, 1, 0.3)} size={64} />
      <TexRow x={80} y={500} tex={tP(r`-4\le x+y\le 4`)} start={L(scene, 1, 0.65)} size={64} />
      <TexRow x={80} y={660} tex={r`5+4+5+4+5=23`} start={L(scene, 2, 0.75)} size={60} />
      <AnswerChip x={900} y={655} value="23" start={L(scene, 2, 0.88)} size={84} />
      <Svg>
        <Axes g={GV} color={TEAL} h="x" v="y" start={L(scene, 0, 0.1)} />
        <Fade a={L(scene, 1, 0.6)}><polygon points={poly(GV, VRECT)} fill={`${C.primary}33`} stroke={C.primary} strokeWidth={7} strokeLinejoin="round" /></Fade>
        {VANS.map((d, k) => diag(d, 4).filter(([x, y]) => Math.abs(x - y) <= 2).map(([x, y], i) => <Dot key={`${d}-${i}`} g={GV} x={x} y={y} start={vStart(d, i)} r={13} fill={DCOL[k]} />))}
      </Svg>
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const GA: Geo = { ox: 470, oy: 450, u: 30, m: 6 };
  const GB: Geo = { ox: 1440, oy: 450, u: 34, m: 5 };
  return (
    <>
      <Svg>
        <Axes g={GA} color={PURPLE} h="u" v="v" start={4} dots={false} size={40} />
        <polygon points={poly(GA, [[6, 0], [0, 6], [-6, 0], [0, -6]])} fill={`${PURPLE}18`} stroke={PURPLE} strokeWidth={6} strokeLinejoin="round" />
        {diamondDots().map(([u, v], i) => <Dot key={i} g={GA} x={u} y={v} start={L(scene, 0, 0.05) + Math.round(i * 0.3)} r={isReal(u, v) ? 8 : 6} fill={isReal(u, v) ? GREEN : FAINT} />)}
        <Axes g={GB} color={TEAL} h="x" v="y" start={4} dots={false} size={40} />
        <Fade a={L(scene, 0, 0.4)}><polygon points={poly(GB, RECT)} fill={`${C.primary}33`} stroke={C.primary} strokeWidth={6} strokeLinejoin="round" /></Fade>
        {range(11).flatMap((i) => range(11).map((j): [number, number] => [i - 5, j - 5])).filter(([x, y]) => inRect(x, y)).map(([x, y], i) => <Dot key={i} g={GB} x={x} y={y} start={L(scene, 0, 0.4) + Math.round(i * 0.5)} r={8} fill={GREEN} />)}
      </Svg>
      <TexRow x={955} y={350} tex={r`\rightleftarrows`} start={L(scene, 0, 0.3)} size={130} color={C.violet} />
      <TexRow x={960} w={1800} y={700} tex={r`\text{real dots: } u+v \text{ is a multiple of } 3`} start={L(scene, 1, 0.3)} size={64} />
      <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rename': Rename,
  'sol1-diamond': Diamond,
  'sol1-fake': Fake,
  'sol1-real': Real,
  'sol1-count': Count,
  'sol2-rule': RuleScene,
  'sol2-strips': Strips,
  'sol2-count': Count2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the u-v diamond, all 85 dots neutral, three fakes crossed, two reals ticked. Never the answer. */
export const Thumb: React.FC = () => {
  const g: Geo = { ox: 300, oy: 250, u: 32, m: 6 };
  const marks: [number, number, boolean][] = [[1, 1, false], [-2, 0, false], [0, 4, false], [0, 0, true], [3, 0, true]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Some Are</span>, <span key="b" style={{ color: C.red }}>Fake!</span>]}>
      <div style={{ position: 'relative', width: 600, height: 650 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap', lineHeight: 1.15 }}><Tex tex={r`|x-2y|+`} size={64} /><Tex tex={r`|2x-y|\le 6`} size={64} /></div>
        <svg style={{ position: 'absolute', left: 0, top: 150 }} width={600} height={500} viewBox="0 0 600 500">
          <g transform="translate(0 -20)">
            <polygon points={poly(g, [[6, 0], [0, 6], [-6, 0], [0, -6]])} fill={`${PURPLE}14`} stroke={PURPLE} strokeWidth={5} strokeLinejoin="round" />
            {diamondDots().map(([u, v]) => <circle key={`${u},${v}`} cx={P(g, u, v)[0]} cy={P(g, u, v)[1]} r={9} fill={NEUTRAL} />)}
            {marks.map(([u, v, ok]) => <SvgMkStatic key={`${u},${v}`} cx={P(g, u, v)[0]} cy={P(g, u, v)[1]} ok={ok} />)}
          </g>
        </svg>
      </div>
    </ThumbFrame>
  );
};

const SvgMkStatic: React.FC<{ cx: number; cy: number; ok: boolean }> = ({ cx, cy, ok }) => {
  const rr = 19;
  const k = rr * 0.42;
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r={rr} fill={ok ? C.green : C.red} stroke="#fff" strokeWidth={3} />
      {ok ? <path d={`M ${-k} 0 L ${-k * 0.25} ${k * 0.8} L ${k} ${-k * 0.7}`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d={`M ${-k} ${-k} L ${k} ${k} M ${k} ${-k} L ${-k} ${k}`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />}
    </g>
  );
};
