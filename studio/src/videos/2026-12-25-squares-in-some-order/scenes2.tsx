import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ArcLbl, Bar, Card, Chip, ChoiceRow, COL, Cross, Item, Lbl, NDot, NumLine, NX, QCard, Row, Row3, Slots, Svg, TexAt, TICK, TileBox, win, CHIME } from './parts';

const L = at;
const BIG = [560, 960, 1360];
const KS = ['a', 'b', 'c'];
const NY = 620;
const AB = (k: number) => [COL.b, COL.a, COL.c][k]; // colours of 1, 4, 16

// ============================================================ s2-size
export const S2Size: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const o0 = 1 - ease(f, l1, 10);
  const o1 = ease(f, l1, 10) * (1 - ease(f, l2, 10));
  const xs = [NX(-2), NX(1), NX(4)];
  return (
    <>
      <Svg>
        <g opacity={o0}>
          <NumLine y={NY} />
          <Bar x1={NX(0)} x2={NX(-2)} y={430} start={L(scene, 0, 0.4)} color={COL.a} />
          <Bar x1={NX(0)} x2={NX(1)} y={490} start={L(scene, 0, 0.5)} color={COL.b} />
          <Bar x1={NX(0)} x2={NX(4)} y={550} start={L(scene, 0, 0.6)} color={COL.c} />
          <NDot v={-2} y={NY} color={COL.a} start={L(scene, 0, 0.3)} r={20} />
          <NDot v={1} y={NY} color={COL.b} start={L(scene, 0, 0.3)} r={20} />
          <NDot v={4} y={NY} color={COL.c} start={L(scene, 0, 0.3)} r={20} />
        </g>
        <g opacity={o1}>
          <ArcLbl x1={BIG[0]} x2={BIG[1]} y={190} start={l1 + 20} label={'\u00d7 4'} color={C.green} />
          <ArcLbl x1={BIG[1]} x2={BIG[2]} y={190} start={l1 + 24} label={'\u00d7 4'} color={C.green} />
          <ArcLbl x1={BIG[0]} x2={BIG[1]} y={730} h={-50} start={l1 + 40} label={'\u00d7 2'} color={C.violet} />
          <ArcLbl x1={BIG[1]} x2={BIG[2]} y={730} h={-50} start={l1 + 44} label={'\u00d7 2'} color={C.violet} />
          {BIG.map((x) => <path key={x} d={`M ${x} 400 L ${x} 490`} stroke={C.muted} strokeWidth={6} markerEnd="url(#ah)" />)}
          <defs><marker id="ah" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={C.muted} /></marker></defs>
        </g>
      </Svg>
      <Lbl x={960} y={130} w={1200} align="center" size={56} start={L(scene, 0, 0.1)} end={l1}>size = distance from 0</Lbl>
      <TexAt x={960} y={230} w={1200} size={60} start={L(scene, 0, 0.45)} end={l1} tex={'\\text{size of } a=|a|'} />
      {[-2, 1, 4].map((v, i) => <TexAt key={v} x={xs[i]} y={NY + 105} w={200} size={52} start={L(scene, 0, 0.3)} end={l1} tex={String(v)} color={[COL.a, COL.b, COL.c][i]} />)}
      {['1', '4', '16'].map((t, i) => <TileBox key={t} x={BIG[i]} y={300} w={150} h={130} tex={t} color={AB(i)} o={o1} size={60} />)}
      {['1', '2', '4'].map((t, i) => <TileBox key={t} x={BIG[i]} y={590} w={150} h={130} tex={t} color={AB(i)} o={o1} size={60} />)}
      <Lbl x={1520} y={525} w={380} size={44} color={C.muted} start={l1 + 30} end={l2}>{'square root \u221a'}</Lbl>
      <Lbl x={1520} y={270} w={380} size={44} color={C.muted} start={l1 + 6} end={l2}>squares</Lbl>
      <TexAt x={960} y={170} w={1400} size={60} start={l2 + 6} tex={'\\text{if } a\\ge0:\\quad 0\\le a<1<c'} />
      <TexAt x={960} y={270} w={1400} size={60} start={L(scene, 2, 0.5)} tex={'1\\times1=a\\times c'} />
      <TexAt x={960} y={390} w={1400} size={60} start={L(scene, 3, 0.2)} tex={'a\\times c=1-d^2<1'} />
      <Cross x={1400} y={420} start={L(scene, 3, 0.55)} size={90} />
      <Chip x={800} y={500} start={L(scene, 3, 0.75)} color={C.violet} size={60} solid>{'a < 0'}</Chip>
    </>
  );
};

// ============================================================ s2-solve
const SZ: Record<string, Item> = {
  n: { tex: 'n', color: COL.a, w: 1, h: 1.3 },
  o: { tex: '1', color: COL.b, w: 1, h: 1 },
  c: { tex: 'n+2', color: COL.c, w: 1, h: 3.3 },
};
export const S2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  const xs = [1080, 1330, 1580];
  const tilesO = ease(f, l1, 12) * (1 - ease(f, l5, 10));
  return (
    <>
      <Row x={80} w={900} y={130} start={L(scene, 0, 0.1)} end={l2} tex={'a=-n\\quad(n>0)'} />
      <Row x={80} w={900} y={215} start={L(scene, 0, 0.45)} end={l2} tex={'a+c=3-1=2'} />
      <Row x={80} w={900} y={300} start={L(scene, 0, 0.75)} end={l2} tex={'c=n+2'} />
      <div style={{ opacity: tilesO }}>
        <Slots xs={xs} cy={330} w={225} h={280} />
      </div>
      <Row3 keys={['n', 'o', 'c']} items={SZ} xs={xs} cy={440} size={150} unit={70} bottom orders={[[0, ['n', 'c', 'o']], [l2 + 10, ['o', 'n', 'c']], [l3 + 10, ['n', 'o', 'c']]]} o={tilesO} />
      <Cross x={xs[1]} y={330} start={L(scene, 1, 0.6)} end={l2 + 10} size={130} />
      <Row x={80} w={900} y={130} start={L(scene, 2, 0.15)} end={l3} tex={'n^2=1\\times(n+2)'} />
      <Row x={80} w={900} y={215} start={L(scene, 2, 0.4)} end={l3} tex={'n^2-n-2=0'} />
      <Row x={80} w={900} y={300} start={L(scene, 2, 0.6)} end={l3} tex={'(n-2)(n+1)=0'} />
      <Row x={80} w={900} y={385} start={L(scene, 2, 0.85)} end={l3} tex={'n=2\\qquad\\cancel{n=-1}'} />
      <Row x={80} w={900} y={130} start={L(scene, 3, 0.2)} end={l5} tex={'n\\times(n+2)=1'} />
      <Row x={80} w={900} y={215} start={L(scene, 3, 0.55)} end={l5} tex={'n^2+2n=1'} />
      <Row x={80} w={900} y={300} start={L(scene, 4, 0.2)} end={l5} tex={'n^2+2n+1=2'} />
      <Row x={80} w={900} y={385} start={L(scene, 4, 0.4)} end={l5} tex={'(n+1)^2=2'} />
      <Row x={80} w={900} y={470} start={L(scene, 4, 0.6)} end={l5} tex={'n=\\sqrt2-1'} />
      <Lbl x={80} y={545} w={900} size={42} color={C.muted} start={L(scene, 4, 0.75)} end={l5}>{'n + 1 > 0, so only +\u221a2'}</Lbl>
      <Row x={200} w={900} y={140} start={L(scene, 5, 0.1)} tex={'n=2\\ \\to\\ a=-2'} size={60} />
      <Chip x={1080} y={150} start={L(scene, 5, 0.25)} color={COL.gold} size={44} solid>value</Chip>
      <Row x={200} w={1000} y={260} start={L(scene, 5, 0.4)} tex={'n=\\sqrt2-1\\ \\to\\ a=1-\\sqrt2'} size={60} />
      <Chip x={1280} y={270} start={L(scene, 5, 0.55)} color={COL.gold} size={44} solid>value</Chip>
      <Row x={200} w={1000} y={400} start={L(scene, 5, 0.8)} tex={'\\text{sum}=-1-\\sqrt2\\ \\checkmark'} size={52} color={C.green} />
    </>
  );
};

// ============================================================ s2-when
export const S2When: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={280} w={700} start={2} border={C.line} size={56}>Test with <b>d</b></Card>
    <Card x={1000} y={280} w={760} start={10} border={C.green} bg="rgba(33,196,93,0.10)" size={56}>Sizes: smaller algebra</Card>
    <Lbl x={960} y={470} w={1200} align="center" size={46} color={C.muted} start={L(scene, 0, 0.5)}>when every term is a square</Lbl>
  </>
);

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const bad = (i: number): [number, string] => [L(scene, i, 0.05), C.red];
  return (
    <>
      <ChoiceRow x={90} y={125} size={50} lights={[undefined, bad(0), bad(1), bad(2), bad(3)]} />
      <Card x={80} y={240} w={880} start={L(scene, 0, 0.2)} border={C.red} size={44}>
        <Tex tex={'a^2\\ \\text{middle}\\ \\checkmark\\ \\to\\ -2'} size={50} /><br />
        <span style={{ color: C.muted }}>{'b\u00b2 in the middle: not tried'}</span>
      </Card>
      <Card x={980} y={240} w={880} start={L(scene, 1, 0.2)} border={C.red} size={44}>
        <Tex tex={'b^2\\ \\text{middle}\\ \\checkmark\\ \\to\\ 1-\\sqrt2'} size={50} /><br />
        <span style={{ color: C.muted }}>{'a\u00b2 in the middle: not tried'}</span>
      </Card>
      <Card x={80} y={430} w={1300} start={L(scene, 2, 0.2)} border={C.red} size={44}>
        <Tex tex={'(-2)+\\textcolor{#ef4343}{4}+(1-\\sqrt2)+\\textcolor{#ef4343}{(1+\\sqrt2)}=4'} size={50} /><br />
        <Tex tex={'4\\searrow1\\searrow-2'} size={50} /> <span style={{ color: C.red }}>{'d = \u22123 or \u2212\u221a2: breaks a < b < c'}</span>
      </Card>
      <Card x={80} y={640} w={1200} start={L(scene, 3, 0.2)} border={C.red} size={44}>
        <Tex tex={'4+(1+\\sqrt2)=5+\\sqrt2'} size={50} /> <span style={{ color: C.muted }}>{'values of c, not a'}</span>
      </Card>
    </>
  );
};

// ============================================================ variant / try2
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={200} w={1760} size={50} sum="-3" marks={[]} />
    <Chip x={760} y={600} start={L(scene, 0, 0.55)} color={C.violet} size={64} solid>{'sum = \u22123 now'}</Chip>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={110} w={1040} size={40} sum="-3" />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const o4 = ease(f, l4, 12);
  const g = 1 - o4;
  const xs = [1250, 1470, 1690];
  return (
    <>
      <Svg>
        <NumLine y={NY} />
        <g opacity={g}>
          <NDot v={-2.7} y={NY} color={COL.a} start={L(scene, 0, 0.55)} r={20} />
          <NDot v={-1} y={NY} color={COL.b} start={L(scene, 0, 0.35)} r={20} />
          <NDot v={0.7} y={NY} color={COL.c} start={L(scene, 0, 0.75)} r={20} />
          <ArcLbl x1={NX(-1)} x2={NX(-2.7)} y={NY - 40} h={60} start={L(scene, 0, 0.6)} end={l2} label="d" />
          <ArcLbl x1={NX(-1)} x2={NX(0.7)} y={NY - 40} h={60} start={L(scene, 0, 0.8)} end={l2} label="d" />
          <Bar x1={NX(0)} x2={NX(-2.7)} y={330} start={l1 + 6} end={l2} color={COL.a} />
          <Bar x1={NX(0)} x2={NX(-1)} y={385} start={l1 + 14} end={l2} color={COL.b} />
          <Bar x1={NX(0)} x2={NX(0.7)} y={440} start={l1 + 22} end={l2} color={COL.c} />
        </g>
        <g opacity={o4}>
          {[-2, 1, 4].map((v) => <NDot key={v} v={v} y={NY} color="#bbb" start={l4 + 4} r={14} />)}
          {[[-4, COL.a], [-1, COL.b], [2, COL.c]].map(([v, c]) => <NDot key={v as number} v={v as number} y={NY} color={c as string} start={l4 + 14} r={20} />)}
        </g>
      </Svg>
      <TexAt x={NX(-2.7)} y={NY + 105} w={300} size={52} start={L(scene, 0, 0.55)} end={l4} tex={'-1-d'} color={COL.a} />
      <TexAt x={NX(-1)} y={NY + 105} w={300} size={52} start={L(scene, 0, 0.35)} end={l4} tex={'-1'} color={COL.b} />
      <TexAt x={NX(0.7)} y={NY + 105} w={300} size={52} start={L(scene, 0, 0.75)} end={l4} tex={'-1+d'} color={COL.c} />
      {[-2, 1, 4].map((v) => <TexAt key={v} x={NX(v)} y={NY - 110} w={200} size={48} start={l4 + 4} tex={String(v)} color="#999" />)}
      {[-4, -1, 2].map((v, i) => <TexAt key={v} x={NX(v)} y={NY + 105} w={200} size={52} start={l4 + 14} tex={String(v)} color={[COL.a, COL.b, COL.c][i]} />)}
      <Row x={60} w={900} y={130} start={L(scene, 0, 0.1)} end={l4} tex={'b=-3\\div3=-1'} />
      <Row x={60} w={900} y={210} start={L(scene, 0, 0.45)} end={l4} tex={'a=-1-d,\\ \\ c=-1+d'} />
      <Slots xs={xs} cy={190} w={190} h={120} o={ease(f, l1, 10) * g} />
      <Row3 keys={KS} xs={xs} cy={190} size={110} orders={[[0, ['b', 'a', 'c']], [l2, ['a', 'b', 'c']], [l3, ['a', 'c', 'b']]]} o={ease(f, l1, 10) * g} />
      <Cross x={xs[1]} y={190} start={l1 + 10} end={l2} size={100} />
      <Lbl x={980} y={400} w={800} size={42} color={C.red} start={l1 + 14} end={l2}>{'a\u2019s bar is the longest'}</Lbl>
      <Row x={60} w={1000} y={300} start={L(scene, 2, 0.1)} end={l3} tex={'1\\times1=a^2\\times c^2'} />
      <Row x={60} w={1000} y={365} start={L(scene, 2, 0.3)} end={l3} tex={'a\\times c=(-1-d)(-1+d)=1-d^2=-1'} size={48} />
      <Row x={60} w={1000} y={430} start={L(scene, 2, 0.6)} end={l3} tex={'d=\\sqrt2'} />
      <Row x={60} w={1000} y={495} start={L(scene, 2, 0.8)} end={l3} tex={'a=-1-\\sqrt2'} />
      <Row x={60} w={700} y={300} start={L(scene, 3, 0.1)} end={l4} tex={'c^2\\times c^2=1\\times a^2'} />
      <Row x={60} w={700} y={365} start={L(scene, 3, 0.25)} end={l4} tex={'c^2=-a\\quad(a<0)'} />
      <Row x={60} w={700} y={430} start={L(scene, 3, 0.4)} end={l4} tex={'(d-1)^2=1+d'} />
      <Row x={900} w={900} y={300} start={L(scene, 3, 0.55)} end={l4} tex={'d^2=3d,\\ \\ d=3'} />
      <Row x={900} w={900} y={365} start={L(scene, 3, 0.75)} end={l4} tex={'a=-4'} />
      <Row x={900} w={900} y={430} start={L(scene, 3, 0.88)} end={l4} tex={'-4,-1,2\\to1,4,16'} size={48} />
      <Row x={160} w={700} y={170} start={l4 + 2} tex={'(-1-\\sqrt2)+(-4)'} size={68} color={C.green} />
      <Row x={830} w={900} y={170} start={L(scene, 4, 0.35)} tex={'=-5-\\sqrt2'} size={68} color={C.green} />
      <Lbl x={960} y={300} w={1200} align="center" size={48} color={C.muted} start={l4 + 14}>the first puzzle, flipped across 0</Lbl>
      <Sequence from={L(scene, 4, 0.55)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 0, 0.4), t2 = L(scene, 0, 0.7);
  const glow = [0, 1, 2].map((i) => i);
  void glow; void win;
  return (
    <>
      <Slots xs={BIG} cy={400} w={210} h={210} />
      <Row3 keys={KS} xs={BIG} cy={400} size={180} orders={[[0, ['a', 'b', 'c']], [t1, ['b', 'a', 'c']], [t2, ['a', 'c', 'b']]]} />
      <Cross x={BIG[1]} y={400} start={L(scene, 1, 0.1)} size={160} />
      <Chip x={560} y={600} start={L(scene, 1, 0.3)} color={C.green} size={58}>{'d > 0  \u2713'}</Chip>
      <Chip x={1000} y={600} start={L(scene, 1, 0.6)} color={C.green} size={58}>{'a < b < c  \u2713'}</Chip>
      <SignOff start={L(scene, 2, 0.1)} text="You have got this!" />
      {f < 0 && null}
    </>
  );
};
