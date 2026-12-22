import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Axis, Bracket, Houses, Pin } from './geo';
import { Badge, Card, Chip, FFormula, GOLD_D, GREEN, L, Lbl, PURPLE, RED, Svg, TICK, TexRow, win } from './parts';
import { TwoRows } from './rows';

// ============================================================ sol2-corners
const CX = (a: number) => 130 + 33 * a;
const CY = (b: number) => 810 - 33 * b;
const diag = (c: number): [number, number, number, number] => (c <= 20 ? [CX(c), CY(0), CX(0), CY(c)] : [CX(20), CY(c - 20), CX(c - 20), CY(20)]);
const N2 = (v: number) => 900 + v * 46;

export const Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const left = 1 - ease(f, L(scene, 3, 0.0), 10);
  const a = ease(f, L(scene, 0, 0.12), 14), b = ease(f, L(scene, 0, 0.36), 14), c = ease(f, L(scene, 0, 0.6), 14), d = ease(f, L(scene, 0, 0.82), 14);
  const tri = ease(f, L(scene, 2, 0.1), 16);
  const s = 9;
  const SY = 330;
  const sp = ease(f, L(scene, 3, 0.2), 10);
  return (
    <>
      <Svg>
        <g opacity={0.9}>
          <rect x={CX(0)} y={CY(20)} width={33 * 20} height={33 * 20} fill="#fff" stroke={C.line} strokeWidth={3} />
          <polygon points={`${CX(0)},${CY(0)} ${CX(20)},${CY(0)} ${CX(0)},${CY(20)}`} fill={GREEN} opacity={0.3 * tri} />
          {range(21).map((i) => <line key={`v${i}`} x1={CX(i)} x2={CX(i)} y1={CY(0)} y2={CY(20)} stroke={GREEN} strokeWidth={1.5} opacity={0.4 * a} />)}
          {range(21).map((i) => <line key={`h${i}`} x1={CX(0)} x2={CX(20)} y1={CY(i)} y2={CY(i)} stroke="#0891b2" strokeWidth={1.5} opacity={0.4 * b} />)}
          {range(39).map((i) => { const [x1, y1, x2, y2] = diag(i + 1); return <line key={`d${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={PURPLE} strokeWidth={1.5} opacity={0.35 * c} />; })}
          {range(21).flatMap((i) => range(21).map((j) => <circle key={`${i}-${j}`} cx={CX(i)} cy={CY(j)} r={3} fill={C.ink} opacity={0.8 * d} />))}
          <line x1={CX(20)} y1={CY(0)} x2={CX(0)} y2={CY(20)} stroke={PURPLE} strokeWidth={8} opacity={tri} />
          <line x1={CX(0)} y1={CY(0)} x2={CX(20)} y2={CY(0)} stroke={C.ink} strokeWidth={5} />
          <line x1={CX(0)} y1={CY(0)} x2={CX(0)} y2={CY(20)} stroke={C.ink} strokeWidth={5} />
          <text x={CX(20) + 14} y={CY(0) + 16} fontSize={48} fontWeight={900} fill={C.ink}>x</text>
          <text x={CX(0) - 14} y={CY(20) - 14} fontSize={48} fontWeight={900} fill={C.ink} textAnchor="middle">y</text>
        </g>
        <g opacity={sp}>
          <Axis y={SY} ox={900} u={46} fs={36} />
          <Houses y={SY} ox={900} u={46} r={11} start={L(scene, 3, 0.1)} gap={1} />
          <line x1={N2(s)} x2={N2(s)} y1={SY - 6} y2={SY - 78} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          <circle cx={N2(s)} cy={SY - 78} r={30} fill={C.ink} />
          <text x={N2(s)} y={SY - 62} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">s</text>
        </g>
        <Bracket x1={N2(1)} x2={N2(s)} y={SY + 100} color={GREEN} start={L(scene, 4, 0.1)} />
        <Bracket x1={N2(s)} x2={N2(20)} y={SY + 100} color={PURPLE} start={L(scene, 4, 0.4)} />
      </Svg>
      {/* right panel, lines 0..2 */}
      <Lbl x={900} y={150} w={950} size={48} color={GREEN} start={L(scene, 0, 0.14)} end={L(scene, 3, 0.0)}>x = whole number</Lbl>
      <Lbl x={900} y={215} w={950} size={48} color="#0891b2" start={L(scene, 0, 0.38)} end={L(scene, 3, 0.0)}>y = whole number</Lbl>
      <Lbl x={900} y={280} w={950} size={48} color={PURPLE} start={L(scene, 0, 0.62)} end={L(scene, 3, 0.0)}>x + y = whole number</Lbl>
      <Chip x={900} y={400} start={L(scene, 1, 0.2)} end={L(scene, 3, 0.0)} color={C.ink} size={46}>lowest point: whole-number x, y</Chip>
      <TexRow x={900} y={520} tex={String.raw`x\ge0,\ y\ge0,\ x+y\le20`} size={56} start={L(scene, 2, 0.15)} end={L(scene, 3, 0.0)} />
      <Lbl x={900} y={620} w={950} size={48} color={GOLD_D} start={L(scene, 2, 0.45)} end={L(scene, 3, 0.0)}>past the edge never helps</Lbl>
      {/* right panel, lines 3..5 */}
      <Lbl x={900} y={440} w={950} size={44} color={C.muted} start={L(scene, 3, 0.4)} end={L(scene, 4, 0.0)}>s: a whole number from 0 to 20</Lbl>
      <TexRow x={900} y={450} tex={String.raw`1+2+\cdots+(s-1)`} size={52} start={L(scene, 4, 0.2)} color="#0a8f60" />
      <TexRow x={900} y={515} tex={String.raw`1+2+\cdots+(20-s)`} size={52} start={L(scene, 4, 0.5)} color={PURPLE} />
      <TexRow x={900} y={598} tex={String.raw`\dfrac{(s-1)s}{2}+\dfrac{(20-s)(21-s)}{2}`} size={50} start={L(scene, 5, 0.1)} />
      <TexRow x={900} y={750} tex={String.raw`=s^2-21s+210`} size={68} start={L(scene, 5, 0.5)} box={C.green} />
    </>
  );
};

// ============================================================ sol2-square
export const Square: SceneComponent = ({ scene }) => {
  return (
    <>
      <TexRow x={110} y={108} tex={String.raw`F=x^2+y^2+(x+y)^2-42(x+y)+630`} size={56} start={L(scene, 0, 0.25)} />
      <TexRow x={110} y={195} tex={String.raw`-21x-21y-21(x+y)`} size={48} color={C.muted} start={L(scene, 0, 0.55)} />
      <TexRow x={900} y={195} tex={String.raw`3\times210`} size={48} color={C.muted} start={L(scene, 0, 0.75)} />
      <TexRow x={110} y={285} tex={String.raw`7^2+7^2=98\ <\ 6^2+8^2=100`} size={56} start={L(scene, 1, 0.45)} />
      <TexRow x={110} y={372} tex={String.raw`x=y=t:\quad F=6t^2-84t+630`} size={56} start={L(scene, 2, 0.15)} />
      <TexRow x={110} y={452} tex={String.raw`t^2+t^2+4t^2=6t^2`} size={48} color={C.muted} start={L(scene, 2, 0.45)} />
      <TexRow x={800} y={452} tex={String.raw`-42\cdot2t=-84t`} size={48} color={C.muted} start={L(scene, 2, 0.7)} />
      <TexRow x={110} y={538} tex={String.raw`F=6(t-7)^2+336`} size={60} start={L(scene, 3, 0.2)} />
      <TexRow x={830} y={548} tex={String.raw`6\cdot49=294,\ 630-294=336`} size={48} color={C.muted} start={L(scene, 3, 0.55)} />
      <TexRow x={110} y={630} tex={String.raw`(t-7)^2\ge0\ \Rightarrow\ F\ge336`} size={60} start={L(scene, 4, 0.2)} />
      <Chip x={1130} y={642} start={L(scene, 4, 0.7)} color={C.green} solid size={48}>t = 7 reaches it</Chip>
      <Chip x={110} y={752} start={L(scene, 5, 0.15)} color={PURPLE} size={46}>like formulas → Solution 2</Chip>
      <Chip x={980} y={752} start={L(scene, 5, 0.5)} color={GREEN} size={46}>see the middle → Solution 1</Chip>
    </>
  );
};

// ============================================================ traps
const TCARD = (r = RED) => ({ color: r });
const TitleChip: React.FC<{ x: number; y: number; start: number; letter: string; value: string }> = ({ x, y, start, letter, value }) => (
  <Chip x={x} y={y} start={start} color={RED} solid size={52}>{letter} · {value}</Chip>
);
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const OX = 100, UU = 30, Y = 520;
  const mx = (v: number) => OX + v * UU;
  const e = ease(f, L(scene, 0, 0.3), 10);
  return (
    <>
      <Card x={60} y={120} w={730} h={730} start={L(scene, 0, 0.05)} color={RED}>
        <div />
      </Card>
      <TitleChip x={100} y={140} start={L(scene, 0, 0.1)} letter="E" value="390" />
      <Svg>
        <g opacity={e}>
          <Axis y={Y} ox={OX} u={UU} fs={34} />
          <Houses y={Y} ox={OX} u={UU} r={9} start={L(scene, 0, 0.3)} gap={1} />
          <Pin cx={mx(10)} ty={Y - 10} kind="y" h={178} tint={RED} />
          <Pin cx={mx(10)} ty={Y - 10} kind="x" h={84} tint={RED} />
          <Pin cx={mx(20)} ty={Y - 10} kind="xy" h={84} tint={RED} />
        </g>
      </Svg>
      <Lbl x={100} y={635} w={680} size={46} color={C.ink} start={L(scene, 0, 0.6)}>x = y = 10, so x + y = 20</Lbl>
      <TexRow x={425} y={730} w={640} tex={String.raw`100+100+190=390`} size={50} color={RED} start={L(scene, 1, 0.3)} box={RED} />

      <Card x={830} y={120} w={1030} h={300} start={L(scene, 2, 0.05)} color={RED}>
        <div />
      </Card>
      <TitleChip x={870} y={140} start={L(scene, 2, 0.1)} letter="D" value="342" />
      <TexRow x={870} y={235} tex={String.raw`x=y=6:\ 120+120+102=342`} size={50} start={L(scene, 2, 0.35)} color={RED} />
      <TexRow x={870} y={320} tex={String.raw`x=y=8:\ 106+106+130=342`} size={50} start={L(scene, 2, 0.6)} color={RED} />

      <Card x={830} y={440} w={1030} h={190} start={L(scene, 3, 0.05)} color={RED}>
        <div />
      </Card>
      <TitleChip x={870} y={455} start={L(scene, 3, 0.1)} letter="C" value="338" />
      <TexRow x={870} y={545} tex={String.raw`(7,6):\ 112+120+106=338`} size={50} start={L(scene, 3, 0.4)} color={RED} />

      <Card x={830} y={650} w={1030} h={200} start={L(scene, 4, 0.05)} color={RED}>
        <div />
      </Card>
      <TitleChip x={870} y={665} start={L(scene, 4, 0.1)} letter="A" value="330" />
      <Lbl x={1200} y={672} w={500} size={44} color={C.muted} start={L(scene, 4, 0.3)}>below the floor</Lbl>
      <TexRow x={870} y={755} tex={String.raw`6(t-7)^2+336\ \ge\ 336`} size={54} start={L(scene, 4, 0.45)} color={RED} />
    </>
  );
};
void TCARD;

// ============================================================ variant / try2
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={90} y={150} w={1740} start={L(scene, 0, 0.05)} pad="18px 34px">
      <div style={{ position: 'relative', height: 135 }}>
        <FFormula x={0} y={4} size={64} K={14} kHl={L(scene, 0, 0.55)} />
      </div>
      <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, marginTop: 6 }}>Same F, k = 1 to 14</div>
    </Card>
    <Svg>
      <Axis y={520} max={15} labels={[0, 5, 10, 15]} />
      <Houses y={520} K={14} start={L(scene, 0, 0.6)} gap={2} />
    </Svg>
    <Lbl x={960} y={640} w={1400} align="center" size={72} color={C.ink} weight={900} start={L(scene, 1, 0.1)}>Smallest F?</Lbl>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={90} y={120} w={1250} start={0} pad="18px 34px">
      <div style={{ position: 'relative', height: 100 }}>
        <FFormula x={0} y={4} size={48} K={14} />
      </div>
      <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginTop: 6 }}>Same F, k = 1 to 14 · smallest F?</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw: [number, number] = [L(scene, 1, 0.05), L(scene, 1, 0.5)];
  const n = Math.floor(ease(f, sw[0], sw[1] - sw[0]) * 13 + 0.0001);
  const rowsOp = 1 - ease(f, L(scene, 3, 0.0), 10);
  const OX = 150, UU = 105;
  const X = (v: number) => OX + UU * v;
  const Y = 330;
  const ph2 = ease(f, L(scene, 3, 0.5), 10);
  const l3 = ease(f, L(scene, 3, 0.0), 10);
  return (
    <>
      <Svg>
        <TwoRows K={14} ox={OX} u={UU} gy={330} py={430} ay={545} T={5} start={L(scene, 0, 0.35)} sweep={sw} gold={L(scene, 1, 0.65)} tMark={L(scene, 2, 0.2)} hideCount={L(scene, 1, 0.6)} op={rowsOp} labels={[0, 5, 10, 15]} />
        <g opacity={l3}>
          <Axis y={Y} ox={OX} u={UU} max={15} labels={[0, 5, 10, 15]} />
          <Houses y={Y} ox={OX} u={UU} K={14} start={L(scene, 3, 0.02)} gap={1} />
          <Pin cx={X(5)} ty={Y - 14} kind="x" h={84} op={1 - ph2} />
          <Pin cx={X(10)} ty={Y - 14} kind="xy" h={84} op={ph2} />
          <Bracket x1={X(1)} x2={X(5)} y={470} color={GREEN} start={L(scene, 3, 0.12)} end={L(scene, 3, 0.5)} />
          <Bracket x1={X(5)} x2={X(14)} y={470} color={PURPLE} start={L(scene, 3, 0.25)} end={L(scene, 3, 0.5)} />
          <Bracket x1={X(1)} x2={X(10)} y={470} color={PURPLE} start={L(scene, 3, 0.6)} />
          <Bracket x1={X(10)} x2={X(14)} y={470} color={GREEN} start={L(scene, 3, 0.7)} />
        </g>
      </Svg>
      <Chip x={150} y={130} start={L(scene, 0, 0.2)} color={C.ink} size={46}>x = y = t</Chip>
      <Chip x={470} y={130} start={L(scene, 0, 0.5)} color={PURPLE} size={46}>28 points</Chip>
      <Lbl x={150} y={650} w={460} size={60} start={sw[0]} end={L(scene, 1, 0.6)}>counted: {n}</Lbl>
      <TexRow x={620} y={640} tex={String.raw`4+9=13`} size={68} start={L(scene, 1, 0.5)} end={L(scene, 1, 0.6)} box={C.green} />
      <TexRow x={150} y={645} tex={String.raw`\text{point }14=5,\quad \text{point }15=\dfrac{10}{2}`} size={56} start={L(scene, 1, 0.65)} end={L(scene, 2, 0.25)} color={GOLD_D} />
      <TexRow x={150} y={650} tex={String.raw`t=5:\ x=y=5,\ x+y=10`} size={68} start={L(scene, 2, 0.3)} end={L(scene, 3, 0.0)} box={C.green} />
      {/* line 3 */}
      <TexRow x={465} y={495} w={560} tex={String.raw`4+3+2+1=10`} size={52} start={L(scene, 3, 0.2)} end={L(scene, 3, 0.5)} />
      <TexRow x={1147} y={495} w={700} tex={String.raw`1+2+\cdots+9=45`} size={52} start={L(scene, 3, 0.3)} end={L(scene, 3, 0.5)} />
      <TexRow x={960} y={600} w={900} tex={String.raw`10+45=55`} size={72} start={L(scene, 3, 0.4)} end={L(scene, 3, 0.52)} box={C.green} />
      <TexRow x={727} y={495} w={640} tex={String.raw`9+8+\cdots+1=45`} size={52} start={L(scene, 3, 0.62)} />
      <TexRow x={1410} y={495} w={500} tex={String.raw`1+2+3+4=10`} size={52} start={L(scene, 3, 0.72)} />
      <TexRow x={960} y={600} w={900} tex={String.raw`45+10=55`} size={72} start={L(scene, 3, 0.85)} box={C.green} />
      {/* line 4 */}
      <TexRow x={150} y={730} tex={String.raw`55+55+55=3\times55`} size={68} start={L(scene, 4, 0.05)} end={L(scene, 4, 0.6)} />
      <TexRow x={150} y={730} tex={String.raw`55+55+55=3\times55=165`} size={68} start={L(scene, 4, 0.6)} />
      <Badge x={1330} y={690} start={L(scene, 4, 0.93)} letter="" value="165" />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
  <>
    <Card x={460} y={140} w={1000} start={L(scene, 0, 0.1)} color={PURPLE} pad="14px 36px">
      <div style={{ fontSize: 72, fontWeight: 900, textAlign: 'center' }}>symmetry → <span style={{ color: GREEN }}>x = y</span></div>
    </Card>
    <Lbl x={960} y={290} w={1600} align="center" size={56} color={C.ink} start={L(scene, 1, 0.1)}>stand at the middle of the combined list</Lbl>
    <Svg>
      <TwoRows K={20} ox={100} u={82} gy={470} py={570} ay={650} T={7} start={L(scene, 1, 0.0)} tMark={L(scene, 1, 0.5)} nums={false} op={ease(f, L(scene, 1, 0.0), 10)} />
    </Svg>
    <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
  </>
  );
};
