import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { at } from '../../lib/Explainer';
import {
  AMBER, AMBER_D, Bars, Card, cen, Choice, Chip, Fig, GREEN, L, MAIN, PURPLE, QCard, RED, Reveal, Svg, TICK, TexRow, Tx, VAR, XY, mid, pls, pts, rot, tris, win,
} from './parts';

const { A, B, C: Cc, D, E, F } = MAIN;
const T = tris(MAIN);
const CEN = { abe: cen(T.abe), ecf: cen(T.ecf), fda: cen(T.fda), aef: cen(T.aef) };
const DG = '#07845a', DP = '#4b35c9';
const Hatch = () => (
  <defs>
    <pattern id="hatch" width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1={0} y1={0} x2={0} y2={22} stroke={RED} strokeWidth={7} />
    </pattern>
  </defs>
);
const Rect: React.FC<{ x: number; y: number; w: number; h: number; color: string; o: number; fill?: string; sw?: number }> = ({ x, y, w, h, color, o, fill = 'none', sw = 8 }) =>
  o > 0 ? <rect x={x} y={y} width={w} height={h} fill={fill} stroke={color} strokeWidth={sw} strokeLinejoin="round" opacity={o} /> : null;
const Tri: React.FC<{ p: XY[]; color: string; o: number }> = ({ p, color, o }) => (o > 0 ? <polygon points={pts(p)} fill={color} fillOpacity={0.3 * o} stroke={color} strokeWidth={5} strokeOpacity={o} strokeDasharray="10 8" strokeLinejoin="round" /> : null);
const Ptag: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => <Chip x={x} y={y} center start={start} color={C.violet} solid size={50}>P</Chip>;

// ============================================================ sol2-double
export const Double: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = ease(f, L(scene, 0, 0.3), 45), t2 = ease(f, L(scene, 1, 0.45), 45), t3 = ease(f, L(scene, 2, 0.1), 45);
  const r1 = ease(f, L(scene, 1, 0.1), 12), r2 = ease(f, L(scene, 1, 0.95), 12), r3 = ease(f, L(scene, 2, 0.6), 12);
  return (
    <>
      <Svg>
        <Hatch />
        <Fig g={MAIN} cuts={0.6} fa={{ abe: 0.12, ecf: 0.12, fda: 0.12 }}>
          <Tri p={rot(T.abe, mid(A, E), Math.PI * t1)} color={GREEN} o={t1 > 0 ? 1 : 0} />
          <Tri p={rot(T.fda, mid(F, A), Math.PI * t2)} color={PURPLE} o={t2 > 0 ? 1 : 0} />
          <Tri p={rot(T.ecf, mid(E, F), Math.PI * t3)} color={AMBER} o={t3 > 0 ? 1 : 0} />
          <Rect x={120} y={551} w={780} h={199} color={GREEN} o={r1} />
          <Rect x={120} y={230} w={298} h={520} color={PURPLE} o={r2} />
          <Rect x={418} y={230} w={482} h={321} color={AMBER} o={r3} />
          <rect x={120} y={551} width={298} height={199} fill="url(#hatch)" opacity={0.55 * ease(f, L(scene, 3, 0.3), 14)} />
        </Fig>
      </Svg>
      <Chip x={1040} y={80} start={L(scene, 0, 0.3)} color={C.violet} size={44}>twin: half turn</Chip>
      <Ptag x={700} y={660} start={L(scene, 2, 0.7)} />
      <Ptag x={230} y={390} start={L(scene, 2, 0.78)} />
      <Ptag x={680} y={400} start={L(scene, 2, 0.86)} />
      <TexRow x={1040} y={150} tex="P=2\times\text{one corner}" size={56} start={L(scene, 2, 0.8)} />
      <Chip x={269} y={655} center start={L(scene, 3, 0.4)} color={RED} size={44}>overlap</Chip>
      <Chip x={1040} y={230} start={L(scene, 3, 0.1)} color={DG} size={44}>strips + box cover the whole card</Chip>
      <TexRow x={1040} y={340} tex="3P=24+\text{overlap}" size={60} start={L(scene, 4, 0.35)} />
      <TexRow x={1040} y={440} tex="\text{overlap}=3P-24" size={60} start={L(scene, 4, 0.7)} glow={L(scene, 4, 0.75)} />
    </>
  );
};

// ============================================================ sol2-product
export const Product: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ov = ease(f, L(scene, 1, 0.5), 14);
  const fade6 = 1 - ease(f, L(scene, 6, 0.3), 14);
  const end = L(scene, 5, 0.02);
  return (
    <>
      <Svg>
        <Hatch />
        <Fig g={MAIN} sides={fade6} fa={{}}>
          <Rect x={120} y={551} w={780} h={199} color={GREEN} o={0.7} sw={7} />
          <Rect x={120} y={230} w={298} h={520} color={PURPLE} o={0.7} sw={7} />
          <Rect x={418} y={230} w={482} h={321} color={AMBER} o={0.7} sw={7} />
          <rect x={120} y={551} width={298} height={199} fill="url(#hatch)" opacity={0.55 * ov} />
          <Tx x={269} y={530} size={44} color={RED} start={L(scene, 1, 0.55)}>DF</Tx>
          <Tx x={92} y={650} size={44} color={RED} anchor="end" start={L(scene, 1, 0.6)}>BE</Tx>
          <Tx x={659} y={390} size={56} start={L(scene, 6, 0.4)}>area = 24</Tx>
        </Fig>
      </Svg>
      <TexRow x={1040} y={100} tex="P\cdot P=(AB\cdot BE)(AD\cdot DF)" size={46} start={L(scene, 0, 0.3)} end={L(scene, 2, 0.1)} />
      <TexRow x={1040} y={185} tex="=(AB\cdot AD)(BE\cdot DF)" size={46} start={L(scene, 1, 0.2)} end={L(scene, 2, 0.1)} />
      <Chip x={1040} y={280} start={L(scene, 1, 0.45)} end={L(scene, 2, 0.1)} color={DG} size={42}>whole card = 24</Chip>
      <Chip x={1440} y={280} start={L(scene, 1, 0.55)} end={L(scene, 2, 0.1)} color={RED} size={42}>overlap</Chip>
      <TexRow x={1040} y={80} tex="P^2=24\times\text{overlap}" size={52} start={L(scene, 2, 0.1)} end={L(scene, 2, 0.4)} />
      <TexRow x={1040} y={80} tex="P^2=24(3P-24)" size={52} start={L(scene, 2, 0.4)} end={end} />
      <Chip x={1040} y={250} start={L(scene, 2, 0.45)} end={L(scene, 3, 0.15)} color={RED} size={42}>overlap = 3P − 24</Chip>
      <TexRow x={1040} y={170} tex="=72P-576" size={52} start={L(scene, 2, 0.75)} end={end} />
      <TexRow x={1040} y={270} tex="P^2-72P+576=0" size={52} start={L(scene, 3, 0.15)} end={end} />
      <TexRow x={1040} y={360} tex="P^2-72P+1296=720" size={52} start={L(scene, 3, 0.45)} end={end} />
      <TexRow x={1040} y={450} tex="(P-36)^2=720" size={52} start={L(scene, 3, 0.78)} end={end} />
      <TexRow x={1040} y={545} tex="\sqrt{720}=\sqrt{144\cdot5}=12\sqrt5" size={50} start={L(scene, 4, 0.1)} end={end} />
      <TexRow x={1040} y={630} tex="P=36\pm12\sqrt5" size={52} start={L(scene, 4, 0.4)} end={end} />
      <Chip x={1500} y={635} start={L(scene, 4, 0.55)} end={end} color={RED} size={42}>36 + 12√5 &gt; 24</Chip>
      <TexRow x={1040} y={720} tex="\boxed{P=36-12\sqrt5}" size={54} start={L(scene, 4, 0.75)} color={DG} />
      <TexRow x={1040} y={80} tex="P\div2=18-6\sqrt5" size={54} start={L(scene, 5, 0.12)} color={DG} />
      <TexRow x={1040} y={170} tex="24-3(18-6\sqrt5)" size={54} start={L(scene, 5, 0.55)} />
      <TexRow x={1040} y={250} tex="=18\sqrt5-30\ \checkmark" size={56} start={L(scene, 5, 0.8)} color={DG} />
      <Card x={1040} y={380} w={820} size={46} start={L(scene, 6, 0.1)} color={C.violet}>
        <div>sides known → fractions</div>
        <div>only areas known → double</div>
      </Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = (i: number) => 50 + i * 105;
  const redAt = [L(scene, 1, 0.5), L(scene, 1, 0.62), L(scene, 1, 0.74)]; // C, D, E
  const border = (i: number) => {
    if (i >= 2 && f >= redAt[i - 2]) return RED;
    if (i === 0 && f >= L(scene, 4, 0.3)) return AMBER;
    if (i === 1 && f >= L(scene, 4, 0.8)) return GREEN;
    return undefined;
  };
  const cOn = ease(f, L(scene, 2, 0.1), 10) * (1 - ease(f, L(scene, 2, 0.75), 10)), eOn = ease(f, L(scene, 2, 0.75), 10) * (1 - ease(f, L(scene, 3, 0), 10));
  const rects = ease(f, L(scene, 0, 0.1), 12) * (1 - ease(f, L(scene, 2, 0.05), 10));
  const aLit = ease(f, L(scene, 4, 0.3), 10);
  const tf = 'translate(10,155) scale(0.42)';
  const stamp = (i: number, at: number) => <Chip x={1700} y={y(i) + 10} start={at} color={RED} solid size={36}>too big</Chip>;
  return (
    <>
      <Svg>
        <Hatch />
        <Fig g={MAIN} tf={tf} letters={0} dots={0} sides={0} fa={{ abe: 0.3 * Math.max(cOn, eOn), fda: 0.3 * cOn, aef: 0.35 * aLit }}>
          <Rect x={120} y={551} w={780} h={199} color={GREEN} o={rects} sw={14} />
          <Rect x={120} y={230} w={298} h={520} color={PURPLE} o={rects} sw={14} />
          <Rect x={418} y={230} w={482} h={321} color={AMBER} o={rects} sw={14} />
        </Fig>
      </Svg>
      {[0, 1, 2, 3, 4].map((i) => <Choice key={i} i={i} x={500} y={y(i)} w={400} border={border(i)} />)}
      <TexRow x={500} y={640} tex="\text{corners}>24\div2=12,\ \text{so } AEF<12" size={50} start={L(scene, 0, 0.35)} end={L(scene, 1, 0.05)} />
      <TexRow x={500} y={650} tex="2<\sqrt5<3" size={54} start={L(scene, 1, 0.1)} />
      <TexRow x={940} y={y(2) + 8} tex="12\sqrt5-12>12" size={46} start={L(scene, 1, 0.5)} end={L(scene, 2, 0.1)} />
      <TexRow x={940} y={y(3) + 8} tex="30-6\sqrt5>30-18=12" size={46} start={L(scene, 1, 0.62)} end={L(scene, 3, 0.1)} />
      <TexRow x={940} y={y(4) + 8} tex="6\sqrt5+6>18" size={46} start={L(scene, 1, 0.74)} end={L(scene, 2, 0.6)} />
      {stamp(2, L(scene, 1, 0.55))}{stamp(3, L(scene, 1, 0.67))}{stamp(4, L(scene, 1, 0.8))}
      <TexRow x={940} y={y(2) + 8} tex="24-2(18-6\sqrt5)=12\sqrt5-12" size={44} start={L(scene, 2, 0.12)} />
      <TexRow x={940} y={y(4) + 8} tex="24-(18-6\sqrt5)=6\sqrt5+6" size={44} start={L(scene, 2, 0.62)} />
      <TexRow x={940} y={y(3) + 8} tex="12+(18-6\sqrt5)=30-6\sqrt5" size={44} start={L(scene, 3, 0.25)} />
      <TexRow x={940} y={y(0) + 8} tex="18-6\sqrt5=\text{one corner}" size={46} start={L(scene, 4, 0.35)} color={AMBER_D} />
      <Chip x={940} y={y(1) + 8} start={L(scene, 4, 0.8)} color={GREEN} solid size={46}>✓ the middle triangle</Chip>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V = tris(VAR);
  const c = { abe: cen(V.abe), ecf: cen(V.ecf), fda: cen(V.fda), aef: cen(V.aef) };
  const g = pls(f, L(scene, 2, 0.15), 50);
  const t2 = ease(f, L(scene, 1, 0.5), 12);
  return (
    <>
      <QCard x={1000} y={100} w={880} size={36} variant />
      <Svg>
        <Fig g={VAR} sv={['5', '4']} sides={ease(f, L(scene, 0, 0.55), 12)} fa={{ abe: 0.28 * t2, ecf: 0.28 * t2, fda: 0.28 * t2, aef: ease(f, L(scene, 2, 0.1), 10) * (0.2 + 0.35 * g) }}>
          <Tx x={c.aef[0]} y={c.aef[1]} color={RED} size={110} start={L(scene, 2, 0.3)}>?</Tx>
        </Fig>
      </Svg>
      <Chip x={c.abe[0]} y={c.abe[1] + 14} center start={L(scene, 1, 0.5)} color={DG} size={46}>k</Chip>
      <Chip x={c.fda[0]} y={c.fda[1] + 40} center start={L(scene, 1, 0.58)} color={DP} size={46}>k</Chip>
      <Chip x={c.ecf[0]} y={c.ecf[1] - 10} center start={L(scene, 1, 0.66)} color={AMBER_D} size={46}>2k</Chip>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={1000} y={95} w={880} size={34} variant />
    <Svg><Fig g={VAR} sv={['5', '4']} /></Svg>
    <Countdown scene={scene} seconds={5} x={1440} y={600} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = L(scene, 3, 0);
  void f;
  return (
    <>
      <Svg><Fig g={VAR} sv={['5', '4']} fa={{ abe: 0.25, ecf: 0.25, fda: 0.25 }} /></Svg>
      <TexRow x={1040} y={80} tex="BE=4x,\ DF=5x" size={46} start={L(scene, 0, 0.1)} end={e} />
      <TexRow x={1040} y={150} tex="\dfrac12\cdot5\cdot4x=10x=\dfrac12\cdot4\cdot5x" size={44} start={L(scene, 0, 0.6)} end={e} />
      <TexRow x={1040} y={275} tex="\dfrac12\cdot4(1-x)\cdot5(1-x)" size={42} start={L(scene, 1, 0.25)} end={e} />
      <TexRow x={1040} y={395} tex="=10(1-x)^2=20x" size={46} start={L(scene, 1, 0.65)} end={e} />
      <TexRow x={1040} y={480} tex="(1-x)^2=2x" size={46} start={L(scene, 2, 0.12)} end={e} />
      <TexRow x={1040} y={545} tex="x^2-4x+1=0" size={46} start={L(scene, 2, 0.35)} end={e} />
      <TexRow x={1040} y={610} tex="(x-2)^2=3" size={46} start={L(scene, 2, 0.55)} end={e} />
      <TexRow x={1040} y={675} tex="x=2\pm\sqrt3" size={46} start={L(scene, 2, 0.7)} end={e} />
      <Chip x={1400} y={680} start={L(scene, 2, 0.8)} end={e} color={RED} size={40}>2 + √3 &gt; 1</Chip>
      <TexRow x={1040} y={745} tex="x=2-\sqrt3" size={48} start={L(scene, 2, 0.88)} color={DG} />
      <TexRow x={1040} y={90} tex="10x+10x+20x=40x" size={50} start={L(scene, 3, 0.15)} end={L(scene, 4, 0.1)} />
      <TexRow x={1040} y={180} tex="=80-40\sqrt3" size={54} start={L(scene, 3, 0.55)} color={DG} />
      <TexRow x={1040} y={290} tex="5\times4=20" size={50} start={L(scene, 4, 0.12)} />
      <TexRow x={1040} y={370} tex="20-(80-40\sqrt3)" size={50} start={L(scene, 4, 0.35)} />
      <Reveal x={1040} y={470} w={720} start={L(scene, 4, 0.78)} chimeAt={L(scene, 4, 1) - 6}>
        <Tex tex="=40\sqrt3-60" size={64} />
      </Reveal>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig g={MAIN} sides={0} fa={{ abe: 0.2, ecf: 0.2, fda: 0.2 }}>
        <Bars start={L(scene, 0, 0.1)} pill={L(scene, 0, 0.5)} />
      </Fig>
    </Svg>
    <TexRow x={1040} y={150} tex="\boxed{(1-x)^2=x}" size={76} start={L(scene, 1, 0.25)} color={DG} />
    <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
  </>
);
void win; void mid; void PURPLE; void GREEN; void AMBER; void B; void Cc; void D; void CEN;
