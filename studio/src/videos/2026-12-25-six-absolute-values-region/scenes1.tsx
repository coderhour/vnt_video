import { useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Check } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Badge, Chip, Cross, DARK, Dot, Eq, F, FILL, GRN, Lbl, Ln, NEVER, P1, P2, Plane, Poly, PUR, QAxes, QCard, Q, RED, Rect, SQ, Svg, TexAt, TICK, TRI, Txt, WC, WEDGE, WLAB, win } from './parts';

const L = at;
const pw = (f: number, a: number, d = 40) => ease(f, a, d);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const [ox, oy] = F(0, 0);
  const p = (f % 36) / 36;
  return (
    <>
      <Svg>
        <Plane />
        <circle cx={ox} cy={oy} r={20 + 34 * p} fill="none" stroke={GRN} strokeWidth={6} opacity={(1 - p) * win(f, 0, l1 + 20)} />
        <circle cx={ox} cy={oy} r={11} fill={C.ink} />
      </Svg>
      <Lbl x={ox + 24} y={oy + 8} w={200} start={4} end={l1}>(0, 0)</Lbl>
      <Cross x={ox} y={oy} start={l1 + 6} size={60} />
      <Chip x={ox + 50} y={oy - 100} color={RED} solid size={48} start={l1 + 12}>not in!</Chip>
      {[[3, 3], [-3, 3], [-3, -3], [3, -3]].map(([x, y], i) => (
        <Lbl key={i} x={F(x, y)[0]} y={F(x, y)[1] - 56} w={120} align="center" size={96} color={PUR} start={l1 + 24 + i * 5}>?</Lbl>
      ))}
      <Eq x={900} y={400} size={58} />
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <Svg><Plane /></Svg>
    <QCard x={900} y={90} w={960} marks={[L(scene, 0, 0.45), L(scene, 1, 0.55), L(scene, 2, 0.55), L(scene, 3, 0.1)]} />
    <Chip x={1060} y={640} color={PUR} solid size={64} start={L(scene, 4, 0.05)}>Hi, I&apos;m Vantee.</Chip>
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [ox, oy] = F(0, 0);
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  return (
    <>
      <Svg>
        <Plane />
        <circle cx={ox} cy={oy} r={13} fill={C.ink} />
      </Svg>
      <Lbl x={ox + 24} y={oy + 8} w={200} start={l1 + 60}>(0, 0)</Lbl>
      <Cross x={ox} y={oy} start={l2 + 20} size={60} />
      <Eq x={900} y={100} size={52} c1={PUR} c2={GRN} />
      <TexAt x={900} y={240} start={L(scene, 0, 0.05)} end={l1} size={60} tex={'|x|=\\text{size of }x'} />
      <TexAt x={900} y={350} start={L(scene, 0, 0.4)} end={l1} size={60} tex={'|-3|=3\\qquad|3|=3'} />
      <Chip x={1560} y={250} color={C.amber} solid size={48} start={L(scene, 0, 0.7)} end={l1}>size</Chip>
      <TexAt x={900} y={250} start={L(scene, 1, 0.2)} size={60} color={PUR} tex={'\\left|\\,0-0\\,\\right|=0'} />
      <TexAt x={900} y={370} start={L(scene, 1, 0.55)} size={60} color={GRN} tex={'\\left|\\,0+0-6\\,\\right|=|-6|=6'} />
      <TexAt x={900} y={510} start={l2 + 6} size={68} color={RED} tex={'0+6=6>2'} />
      <Chip x={900} y={650} color={C.ink} size={44} start={L(scene, 2, 0.5)}>total area of all points that are in</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg><Plane /></Svg>
    <QCard x={900} y={90} w={960} size={40} choices={false} />
    <Countdown scene={scene} seconds={5} x={1380} y={610} tick={TICK} />
  </>
);

// ============================================================ sol1-mirror
export const SolMirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const sw = ease(f, L(scene, 2, 0.55), 18); // plane -> quarter
  const qd = ease(f, l2 + 8, 14);
  const fold = (t: number) => win(f, t, t + 90);
  return (
    <>
      <Svg>
        <g opacity={1 - sw}>
          <Plane />
          <Ln m={F} a={[0, -6]} b={[0, 6]} color={C.amber} w={9} dash="16 12" o={fold(l1 + 20) * 0.9} />
          <Ln m={F} a={[-6, 0]} b={[6, 0]} color={C.amber} w={9} dash="16 12" o={fold(l1 + 50) * 0.9} />
          <Dot m={F} x={4.5} y={1} color={PUR} o={ease(f, 12, 8)} r={16} />
          <Dot m={F} x={-4.5} y={1} color={PUR} o={ease(f, L(scene, 0, 0.5), 8)} r={16} />
          <Dot m={F} x={4.5} y={-1} color={PUR} o={ease(f, l1 + 10, 8)} r={16} />
          <Dot m={F} x={-4.5} y={-1} color={PUR} o={ease(f, l1 + 25, 8)} r={16} />
          <Rect m={F} r={[-6, -6, 0, 6]} fill="#f6f7fb" o={0.75 * qd} />
          <Rect m={F} r={[0, -6, 6, 0]} fill="#f6f7fb" o={0.75 * qd} />
          <Rect m={F} r={[0, 0, 6, 6]} fill={'rgba(123,97,255,0.16)'} stroke={PUR} sw={6} o={qd} />
          <Txt m={F} x={4.5} y={1} dy={-26} o={ease(f, 12, 8)}>P</Txt>
        </g>
        <g opacity={sw}><QAxes /></g>
      </Svg>
      <Eq x={900} y={110} size={50} c1={PUR} c2={GRN} o={1 - ease(f, l3, 10)} />
      <TexAt x={900} y={100} start={l3 + 6} size={58} tex={'\\textcolor{#7b61ff}{|x-y|}+\\textcolor{#0cc281}{|x+y-6|}\\le2'} />
      <TexAt x={900} y={250} start={L(scene, 0, 0.3)} size={60} tex={'|x|=|-x|'} />
      <Lbl x={1340} y={262} w={400} size={48} color={C.muted} start={L(scene, 0, 0.6)}>same total</Lbl>
      <TexAt x={900} y={350} start={l1 + 8} size={60} tex={'|y|=|-y|'} />
      <TexAt x={900} y={470} start={l2 + 10} size={64} color={PUR} tex={'x\\ge0,\\ \\ y\\ge0'} />
      <TexAt x={900} y={600} start={L(scene, 3, 0.35)} size={60} tex={'|x|=x,\\ \\ |y|=y'} />
    </>
  );
};

// ============================================================ shared quarter bits
/** Wedge tints (lit one strong), landed walls and filled triangles. wall start frames: negative = already landed. */
const WALLS: Record<string, [number[], number[]]> = { right: [[4, 2], [4, 4]], top: [[2, 4], [4, 4]], left: [[2, 2], [2, 4]], bottom: [[2, 2], [4, 2]] };
const Walls: React.FC<{ t: Partial<Record<string, number>> }> = ({ t }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Object.entries(t).map(([k, s]) => (
        <g key={k}>
          <Poly m={Q} p={TRI[k]} fill={FILL} stroke={DARK} sw={5} o={ease(f, (s as number) + 16, 12)} />
          <Ln m={Q} a={WALLS[k][0]} b={WALLS[k][1]} color={DARK} w={12} prog={ease(f, s as number, 18)} />
        </g>
      ))}
    </>
  );
};
const Wedges: React.FC<{ o: Record<string, number> }> = ({ o }) => (
  <>{Object.keys(WEDGE).map((k) => <Poly key={k} m={Q} p={WEDGE[k]} fill={WC[k]} o={o[k]} />)}</>
);
const DASH_ = '16 12';
const Guides: React.FC<{ p1?: number; p2?: number; o?: number }> = ({ p1 = 1, p2 = 1, o = 1 }) => (
  <>
    <Ln m={Q} a={[0, 0]} b={[6, 6]} color={PUR} w={7} dash={DASH_} prog={p1} o={o} />
    <Ln m={Q} a={[0, 6]} b={[6, 0]} color={GRN} w={7} dash={DASH_} prog={p2} o={o} />
  </>
);

// ============================================================ sol1-center
export const SolCenter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const names = ['right', 'top', 'left', 'bottom'];
  const wo = Object.fromEntries(names.map((k, i) => [k, 0.2 * ease(f, L(scene, 2, 0.18 + i * 0.17), 12)]));
  return (
    <>
      <Svg>
        <QAxes xl={[[3, l1 + 10]]} yl={[[3, l1 + 10]]} />
        <Wedges o={wo} />
        <Guides p1={ease(f, 0, 40)} p2={ease(f, L(scene, 0, 0.5), 40)} />
        <Dot m={Q} x={3} y={3} color={C.ink} r={16} o={ease(f, l1, 8)} />
        {names.map((k, i) => <Txt key={k} m={Q} x={WLAB[k][0]} y={WLAB[k][1]} dy={16} color={WC[k]} o={ease(f, L(scene, 2, 0.18 + i * 0.17), 10)}>{k}</Txt>)}
      </Svg>
      <Lbl x={Q(3.3, 5.5)[0]} y={Q(3.3, 5.5)[1]} w={300} size={48} color={PUR} start={L(scene, 0, 0.3)} end={l2}>x = y</Lbl>
      <Lbl x={Q(0.9, 5.6)[0]} y={Q(0.9, 5.6)[1] - 40} w={400} size={48} color={GRN} start={L(scene, 0, 0.75)} end={l2}>x + y = 6</Lbl>
      <Lbl x={Q(3, 3)[0] + 24} y={Q(3, 3)[1] - 66} w={200} size={48} start={l1 + 6} end={l2 + 20}>(3, 3)</Lbl>
      <TexAt x={900} y={160} start={L(scene, 0, 0.15)} size={56} color={PUR} tex={'|x-y|=0\\ \\Rightarrow\\ x=y'} />
      <TexAt x={900} y={270} start={L(scene, 0, 0.6)} size={56} color={GRN} tex={'|x+y-6|=0\\ \\Rightarrow\\ x+y=6'} />
      <Check x={900} y={420} start={l1 + 12}><Tex tex={'0+0=0\\le2'} size={56} /></Check>
    </>
  );
};

// ============================================================ sol1-right
export const SolRight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = L(scene, 3, 0), w = L(scene, 3, 0.45);
  const wo = { right: 0.24, top: 0.05, left: 0.05, bottom: 0.05 };
  return (
    <>
      <Svg>
        <QAxes xl={[[4, w + 8]]} />
        <Wedges o={wo} />
        <Guides />
        <Dot m={Q} x={3} y={3} color={C.ink} r={14} />
        <Walls t={{ right: w }} />
      </Svg>
      <TexAt x={900} y={110} start={L(scene, 0, 0.2)} end={l3} size={50} tex={'x\\ge y\\ \\Rightarrow\\ |x-y|=x-y'} />
      <TexAt x={900} y={215} start={L(scene, 1, 0.2)} end={l3} size={46} tex={'x+y\\ge6\\ \\Rightarrow\\ |x+y-6|=x+y-6'} />
      <TexAt x={900} y={340} start={L(scene, 2, 0.1)} size={56} tex={'(x\\,\\cancel{-\\,y})+(x\\,\\cancel{+\\,y}-6)'} />
      <TexAt x={900} y={450} start={L(scene, 2, 0.55)} size={64} tex={'=2x-6'} />
      <TexAt x={900} y={570} start={l3 + 6} size={56} tex={'2x-6\\le2'} />
      <TexAt x={900} y={660} start={L(scene, 3, 0.2)} size={56} tex={'2x\\le8'} />
      <TexAt x={900} y={750} start={L(scene, 3, 0.35)} size={64} color={DARK} tex={'x\\le4'} />
    </>
  );
};

// ============================================================ sol1-walls
export const SolWalls: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0), l4 = L(scene, 4, 0);
  const wt = L(scene, 1, 0.55), wl = L(scene, 3, 0.5), wb = L(scene, 4, 0.5);
  const lit = (a: number, b?: number) => 0.05 + 0.19 * win(f, a, b);
  const wo = { right: 0.05, top: lit(0, l2), left: lit(l2, l4), bottom: lit(l4) };
  const hd = (k: string, a: number, b?: number) => <Chip x={900} y={104} color={WC[k]} solid size={44} start={a} end={b}>{k} wedge</Chip>;
  return (
    <>
      <Svg>
        <QAxes xl={[[4, -100], [2, wl + 8]]} yl={[[4, wt + 8], [2, wb + 8]]} />
        <Wedges o={wo} />
        <Guides />
        <Dot m={Q} x={3} y={3} color={C.ink} r={14} />
        <Walls t={{ right: -100, top: wt, left: wl, bottom: wb }} />
      </Svg>
      {hd('top', 0, l2)}
      <TexAt x={900} y={215} start={L(scene, 0, 0.2)} end={l2} size={52} tex={'y\\ge x\\ \\Rightarrow\\ |x-y|=y-x'} />
      <TexAt x={900} y={325} start={L(scene, 1, 0.1)} end={l2} size={56} tex={'(y-x)+(x+y-6)=2y-6'} />
      <TexAt x={900} y={435} start={L(scene, 1, 0.5)} end={l2} size={56} tex={'2y-6\\le2\\ \\Rightarrow\\ y\\le4'} />
      {hd('left', l2, l4)}
      <TexAt x={900} y={200} start={l2 + 6} end={l4} size={52} tex={'|x-y|=y-x'} />
      <TexAt x={900} y={285} start={l2 + 20} end={l4} size={52} tex={'|x+y-6|=6-x-y'} />
      <TexAt x={900} y={380} start={L(scene, 2, 0.5)} end={l4} size={56} tex={'(y-x)+(6-x-y)'} />
      <TexAt x={900} y={475} start={L(scene, 3, 0.05)} end={l4} size={56} tex={'=6-2x\\le2'} />
      <TexAt x={900} y={570} start={L(scene, 3, 0.4)} end={l4} size={56} tex={'4\\le2x'} />
      <TexAt x={900} y={665} start={L(scene, 3, 0.62)} end={l4} size={64} tex={'x\\ge2'} />
      {hd('bottom', l4)}
      <TexAt x={900} y={200} start={l4 + 6} size={52} tex={'|x-y|=x-y'} />
      <TexAt x={900} y={285} start={l4 + 20} size={52} tex={'|x+y-6|=6-x-y'} />
      <TexAt x={900} y={380} start={L(scene, 4, 0.3)} size={56} tex={'(x-y)+(6-x-y)'} />
      <TexAt x={900} y={475} start={L(scene, 4, 0.5)} size={56} tex={'=6-2y\\le2'} />
      <TexAt x={900} y={570} start={L(scene, 4, 0.75)} size={64} tex={'y\\ge2'} />
    </>
  );
};

// ============================================================ sol1-total
export const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0), l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const merge = ease(f, l0 + 30, 14);
  const sw = ease(f, l1, 16);
  const tt = [l1 + 8, L(scene, 1, 0.3), L(scene, 1, 0.8), L(scene, 1, 0.55)]; // TR, TL, BL, BR
  return (
    <>
      <Svg>
        <g opacity={1 - sw}>
          <QAxes xl={[[4, -100], [2, -100]]} yl={[[4, -100], [2, -100]]} />
          <Guides o={0.35} />
          {Object.keys(TRI).map((k) => <Poly key={k} m={Q} p={TRI[k]} fill={FILL} stroke={DARK} sw={5} o={1 - merge} />)}
          <Rect m={Q} r={[2, 2, 4, 4]} fill={FILL} stroke={DARK} sw={7} o={merge} />
          <Txt m={Q} x={3} y={2} dy={58} color={C.ink} o={ease(f, L(scene, 0, 0.5), 8)}>2</Txt>
          <Txt m={Q} x={2} y={3} dx={-26} dy={16} anchor="end" color={C.ink} o={ease(f, L(scene, 0, 0.6), 8)}>2</Txt>
        </g>
        <g opacity={sw}>
          <Plane labels={[2, 4]} />
          <Ln m={F} a={[0, -6]} b={[0, 6]} color={C.amber} w={9} dash="16 12" o={win(f, tt[1] - 12, tt[1] + 50) * 0.9} />
          <Ln m={F} a={[-6, 0]} b={[6, 0]} color={C.amber} w={9} dash="16 12" o={win(f, tt[3] - 12, tt[3] + 80) * 0.9} />
          {SQ.map((r, i) => <Rect key={i} m={F} r={r} fill={FILL} stroke={DARK} sw={6} o={ease(f, tt[i], 14)} />)}
        </g>
      </Svg>
      <TexAt x={900} y={300} start={L(scene, 0, 0.55)} size={90} tex={'2\\times2=4'} />
      <TexAt x={900} y={450} start={L(scene, 2, 0.5)} size={90} tex={'4\\times4=16'} />
      <Badge x={1380} y={680} start={L(scene, 2, 1)} letter="E" value="16" />
    </>
  );
};

void [clamp, Tex, P1, P2, NEVER, pw, Check, Cross];
