import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Stage as Svg } from '../../lib/grid';
import { Arrow, Axes, Card, CHIME, Chip, Curve, Dt, FA, FB, FULL, GRN, HS, Lbl, MAXF, NEVER, ORG, PUR, Ring, Seg, TexAt, TICK, TS, VA, VAR, VB, VKINK, VMAXF, win, ZOOM } from './parts';

const L = at;
const Zv = ZOOM, Fv = FULL;

// ---------------------------------------------------------------- number line for solution 2 (x = 160 + 350 t)
const NX = (t: number) => 160 + 350 * t;
const NumLine: React.FC<{ y: number; h: number; p?: number; gp?: number }> = ({ y, h, p = 1, gp = 1 }) => {
  const g0 = Math.sqrt(4 - h);
  return (
    <g>
      <line x1={140} y1={y} x2={NX(2.5) + 30} y2={y} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
      {[0, 1, 2].map((k) => (
        <g key={k}>
          <line x1={NX(k)} y1={y - 10} x2={NX(k)} y2={y + 10} stroke={C.muted} strokeWidth={4} />
          <text x={NX(k)} y={y + 56} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.muted}>{k}</text>
        </g>
      ))}
      <g>
        <line x1={NX(1 - h)} y1={y} x2={NX(1 - h) + (NX(1 + h) - NX(1 - h)) * p} y2={y} stroke={PUR} strokeWidth={26} strokeLinecap="butt" />
        <line x1={NX(2.5)} y1={y} x2={NX(2.5) - (NX(2.5) - NX(g0)) * gp} y2={y} stroke={GRN} strokeWidth={26} strokeLinecap="butt" />
      </g>
    </g>
  );
};

// ============================================================ sol2-limit
export const Sol2Limit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const X = 1130;
  return (
    <>
      <Svg><NumLine y={520} h={0.4} p={ease(f, l(2, 0.5), 30)} gp={ease(f, l(3, 0.3), 30)} /></Svg>
      <Lbl x={150} y={330} size={42} color={C.muted} start={l(0, 0.2)}>the number line of t</Lbl>
      <TexAt x={X} y={130} size={56} start={l(0, 0.45)} color={PUR} tex={'|t-1|\\le h'} />
      <TexAt x={X} y={230} size={56} start={l(0, 0.7)} color={GRN} tex={'|t^2-4|\\le h'} />
      <TexAt x={X} y={350} size={56} start={l(1, 0.35)} tex={'M(2)=1'} />
      <TexAt x={X} y={440} size={56} start={l(1, 0.65)} tex={'h\\le1'} color={C.red} />
      <TexAt x={NX(0.6)} y={420} w={200} align="center" size={48} start={l(2, 0.55)} color={PUR} tex={'1-h'} />
      <TexAt x={NX(1.4)} y={420} w={200} align="center" size={48} start={l(2, 0.7)} color={PUR} tex={'1+h'} />
      <TexAt x={X} y={540} size={56} start={l(3, 0.3)} color={GRN} tex={'t^2\\ge4-h'} />
      <Lbl x={150} y={700} size={42} color={C.muted} start={l(3, 0.7)}>a gap between the two bars</Lbl>
    </>
  );
};

// ============================================================ sol2-solve
export const Sol2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const hs = HS, h0 = 0.4;
  const g = ease(f, l(0, 0.3), 160);
  const h = h0 + (hs - h0) * g;
  const a3 = l(3, 0);
  return (
    <>
      <Svg><NumLine y={190} h={h} /></Svg>
      <TexAt x={200} y={330} w={700} size={52} start={l(0, 0.2)} end={a3} tex={'t^2\\le(1+h)^2'} color={PUR} />
      <TexAt x={1000} y={330} w={700} size={52} start={l(0, 0.35)} end={a3} tex={'t^2\\ge4-h'} color={GRN} />
      <TexAt x={200} y={430} w={900} size={52} start={l(0, 0.75)} end={a3} tex={'(1+h)^2\\ge4-h'} />
      <TexAt x={200} y={530} w={900} size={52} start={l(1, 0.2)} end={a3} tex={'1+2h+h^2\\ge4-h'} />
      <TexAt x={200} y={630} w={900} size={52} start={l(1, 0.65)} end={a3} tex={'h^2+3h-3\\ge0'} />
      <TexAt x={200} y={730} w={900} size={52} start={l(2, 0.1)} end={a3} tex={'h^2+3h-3=0'} />
      <Chip x={780} y={735} color={C.red} size={44} start={l(2, 0.45)} end={a3}>smallest h</Chip>
      <TexAt x={200} y={300} w={900} size={52} start={l(3, 0.05)} end={l(4, 0)} color={C.muted} tex={'3^2-4(1)(-3)=21'} />
      <TexAt x={200} y={400} w={900} size={56} start={l(3, 0.3)} tex={'h=\\dfrac{-3+\\sqrt{21}}{2}'} />
      <Chip x={800} y={432} color={C.green} solid size={46} start={l(3, 0.75)}>same as C ✓</Chip>
      <TexAt x={200} y={580} w={900} size={52} start={l(4, 0.15)} tex={'t=1+h'} />
      <TexAt x={200} y={655} w={600} size={52} start={l(4, 0.4)} color={PUR} tex={'t-1=h'} />
      <TexAt x={720} y={585} w={1150} size={48} start={l(4, 0.4)} color={GRN} tex={'4-t^2=4-(1+h)^2=3-2h-h^2'} />
      <TexAt x={720} y={660} w={1150} size={48} start={l(4, 0.65)} color={GRN} tex={'h^2+3h=3\\;\\Rightarrow\\;4-t^2=3h-2h=h'} />
      <Card x={160} y={745} w={720} start={l(5, 0.1)} border={PUR} size={46}>Graph: where to look</Card>
      <Card x={960} y={745} w={800} start={l(5, 0.5)} border={GRN} size={46}>Limit: straight to the height</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const X = 1120;
  // D: ring slides back from (2, 1) to the crossing
  const sl = ease(f, l(1, 0.1), 45);
  const rt = 2 - (2 - TS) * sl;
  const E = (1 + Math.sqrt(13)) / 2;
  return (
    <>
      <Svg>
        <Axes v={Zv} />
        <Curve v={Zv} fn={FB} color={GRN} w={10} />
        <Curve v={Zv} fn={FA} color={PUR} w={10} />
        <Dt v={Zv} t={2} h={0} color={GRN} o={win(f, l(0, 0.2), l(2, 0))} />
        <Ring v={Zv} t={rt} h={FA(rt)} o={win(f, l(0, 0.35), l(2, 0))} />
        <Seg v={Zv} a={[1.6, 1]} b={[2.4, 1]} dash color={C.red} w={4} o={win(f, l(2, 0.2), l(3, 0))} />
        <Ring v={Zv} t={E} h={E - 1} o={win(f, l(2, 0.15), l(3, 0))} />
      </Svg>
      <Lbl x={Zv.X(2)} y={Zv.Y(1) - 115} w={120} align="center" size={56} color={C.red} start={l(0, 0.35)} end={l(1, 0.1)}>1</Lbl>
      <Lbl x={Zv.X(TS) - 15} y={Zv.Y(HS) - 110} w={170} size={46} color={C.red} start={l(1, 0.7)} end={l(2, 0)}>lower!</Lbl>
      {([['D', '1', 0, 2], ['E', '\\dfrac{\\sqrt{13}-1}{2}', 2, 3], ['A', '\\dfrac{\\sqrt{13}-3}{2}', 3, 4], ['B', '\\dfrac{\\sqrt{17}-3}{2}', 4, NEVER]] as const).map(([k, tex, i, e]) => (
        <Card key={k} x={X} y={130} w={580} size={48} border={C.red} start={l(i, 0.05)} end={e === NEVER ? undefined : l(e, 0)}><span style={{ color: C.red }}>Choice {k}</span>&nbsp; <Tex tex={tex} size={48} /></Card>
      ))}
      <TexAt x={X} y={330} w={760} size={52} start={l(0, 0.3)} end={l(2, 0)} color={GRN} tex={'|2^2-4|=0'} />
      <TexAt x={X} y={430} w={760} size={52} start={l(0, 0.5)} end={l(2, 0)} color={PUR} tex={'|2-1|=1'} />
      <Lbl x={X} y={550} w={760} size={46} color={C.red} start={l(1, 0.6)} end={l(2, 0)}>purple is lower at the crossing</Lbl>
      <TexAt x={X} y={330} w={760} size={52} start={l(2, 0.35)} end={l(3, 0)} tex={'t^2-4=t-1'} />
      <TexAt x={X} y={425} w={760} size={52} start={l(2, 0.5)} end={l(3, 0)} tex={'t=\\dfrac{1+\\sqrt{13}}{2}'} />
      <TexAt x={X} y={600} w={760} size={48} start={l(2, 0.7)} end={l(3, 0)} color={C.red} tex={'t-1=\\dfrac{\\sqrt{13}-1}{2}\\approx1.30>1'} />
      <TexAt x={X} y={330} w={760} size={52} start={l(3, 0.3)} end={l(4, 0)} color={C.red} tex={'t^2+t=4-1=3'} />
      <TexAt x={X} y={425} w={760} size={52} start={l(3, 0.5)} end={l(4, 0)} color={C.green} tex={'t^2+t=4+1=5'} />
      <TexAt x={X} y={530} w={760} size={52} start={l(3, 0.75)} end={l(4, 0)} tex={'t-1=\\dfrac{\\sqrt{13}-3}{2}'} />
      <TexAt x={X} y={330} w={760} size={52} start={l(4, 0.3)} color={C.red} tex={'t^2+t=4'} />
      <Chip x={X} y={425} color={C.red} solid size={46} start={l(4, 0.5)}>+ 1 lost</Chip>
      <TexAt x={X} y={530} w={760} size={52} start={l(4, 0.75)} tex={'t-1=\\dfrac{\\sqrt{17}-3}{2}'} />
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ y: number; size: number; q?: number }> = ({ y, size, q = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 190, top: y, width: 1540, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div><Tex tex="M(t)" size={size} /> = the larger of <Tex tex="|t-2|" size={size} color={PUR} /> and <Tex tex="|t^2-10|" size={size} color={GRN} /></div>
      <div style={{ opacity: ease(f, q, 10) }}>Smallest possible <Tex tex="M(t)" size={size} />?</div>
    </div>
  );
};
export const Variant: SceneComponent = ({ scene }) => <VCard y={290} size={64} q={L(scene, 1, 0.1)} />;
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={135} size={56} />
    <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
  </>
);

export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const V = VAR, s10 = Math.sqrt(10);
  const X = 1130, w = 760;
  const a4 = l(4, 0), a5 = l(5, 0);
  return (
    <>
      <Svg>
        <Axes v={V} nums={false} />
        <Curve v={V} fn={VB} color={GRN} w={10} kinks={VKINK} />
        <Curve v={V} fn={VA} color={PUR} w={10} kinks={VKINK} />
        <Dt v={V} t={2} h={0} color={PUR} r={15} o={ease(f, l(0, 0.25), 8)} />
        <Dt v={V} t={s10} h={0} color={GRN} r={15} o={ease(f, l(0, 0.6), 8)} />
        <Ring v={V} t={3} h={1} o={ease(f, l(3, 0.3), 8)} color={C.green} />
        <Curve v={V} fn={VMAXF} color={ORG} w={14} kinks={VKINK} o={ease(f, l(5, 0.1), 12)} />
      </Svg>
      <Lbl x={V.X(2)} y={V.Y(0) + 9} w={120} align="center" size={38} color={PUR} start={l(0, 0.25)}>2</Lbl>
      <Lbl x={V.X(s10)} y={V.Y(0) + 9} w={320} align="center" size={38} color={GRN} start={l(0, 0.6)}>√10 ≈ 3.16</Lbl>
      <TexAt x={X} y={120} w={w} size={52} start={l(1, 0.3)} end={a4} color={PUR} tex={'|t-2|=t-2'} />
      <TexAt x={X} y={210} w={w} size={52} start={l(1, 0.6)} end={a4} color={GRN} tex={'|t^2-10|=10-t^2'} />
      <TexAt x={X} y={320} w={w} size={52} start={l(2, 0.15)} end={a4} tex={'t-2=10-t^2'} />
      <TexAt x={X} y={410} w={w} size={52} start={l(2, 0.55)} end={a4} tex={'t^2+t=12'} />
      <TexAt x={X} y={510} w={w} size={52} start={l(3, 0.15)} end={a5} tex={'9+3=12\\ \\checkmark'} color={C.green} />
      <TexAt x={X} y={590} w={w} size={52} start={l(3, 0.55)} end={a4} tex={'16-4=12'} color={C.muted} />
      <Lbl x={X} y={665} w={w} size={38} color={C.muted} start={l(3, 0.7)} end={a4}>−4 is not between 2 and √10</Lbl>
      <TexAt x={X} y={640} w={w} size={56} start={l(4, 0.25)} tex={'3-2=1'} color={C.green} />
      <TexAt x={X} y={735} w={w} size={44} start={l(4, 0.45)} tex={'|3^2-10|=1'} color={C.muted} />
      <Answer x={1700} y={530} value="1" start={l(4, 0.95)} chime={CHIME} />
      <Chip x={X} y={120} color={PUR} size={42} start={l(5, 0.1)}>t &gt; 3: purple above 1</Chip>
      <Chip x={X} y={210} color={GRN} size={42} start={l(5, 0.4)}>0 to 3: green above 1</Chip>
      <Chip x={X} y={300} color={PUR} size={42} start={l(5, 0.65)}>t ≤ 0: purple at least 2</Chip>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const z = ease(f, l(1, 0.05), 20) * (1 - ease(f, l(2, 0.05), 20));
  const fo = 1 - ease(f, l(1, 0.05), 20) + ease(f, l(2, 0.05), 20);
  const [bx, by, bw] = Fv.box;
  const yb = Fv.Y(0), xC = Fv.X(TS), x0 = Fv.X(0);
  const sh = (xa: number, xb: number, col: string, a: number) => <rect x={xa} y={by} width={xb - xa} height={yb - by} fill={col} opacity={0.16 * ease(f, a, 12)} />;
  const ga = { x: Zv.X(1.45), y: Zv.Y(FB(1.45)) }, pa = { x: Zv.X(1.55), y: Zv.Y(FA(1.55)) };
  return (
    <>
      <Svg>
        <g opacity={fo}>
          <Axes v={Fv} />
          {sh(xC, bx + bw, PUR, l(2, 0.2))}
          {sh(x0, xC, GRN, l(2, 0.4))}
          {sh(bx, x0, PUR, l(2, 0.6))}
          <Curve v={Fv} fn={FA} color={PUR} w={7} />
          <Curve v={Fv} fn={FB} color={GRN} w={7} />
          <Curve v={Fv} fn={MAXF} color={ORG} w={14} p={ease(f, l(0, 0.1), 60)} />
          <line x1={xC} y1={yb} x2={xC} y2={Fv.Y(HS) + 16} stroke={C.green} strokeWidth={9} strokeLinecap="round" opacity={ease(f, l(2, 0.85), 10)} />
          <Arrow x={xC} y={Fv.Y(HS) + 8} dx={0} dy={-1} color={C.green} size={26} o={ease(f, l(2, 0.85), 10)} />
        </g>
        <g opacity={z}>
          <Axes v={Zv} />
          <Curve v={Zv} fn={FB} color={GRN} w={10} />
          <Curve v={Zv} fn={FA} color={PUR} w={10} />
          <Curve v={Zv} fn={MAXF} color={ORG} w={14} ta={0.8} tb={2} />
          <Arrow x={ga.x} y={ga.y} dx={550} dy={400 * 1.45} color={GRN} size={34} />
          <Arrow x={pa.x} y={pa.y} dx={550} dy={-200} color={PUR} size={34} />
          <Ring v={Zv} t={TS} h={HS} />
        </g>
      </Svg>
      <Lbl x={1130} y={200} w={740} size={50} color={ORG} start={l(0, 0.3)} end={l(1, 0.1)}>the larger = the top edge</Lbl>
      <Lbl x={1130} y={190} w={740} size={50} color={GRN} start={l(1, 0.3)} end={l(2, 0.1)}>one falls, one rises</Lbl>
      <Lbl x={1130} y={270} w={740} size={50} color={C.red} start={l(1, 0.55)} end={l(2, 0.1)}>check the crossing</Lbl>
      <Lbl x={1130} y={300} w={740} size={50} color={C.ink} start={l(2, 0.3)}>nothing else is lower</Lbl>
      <Lbl x={1130} y={400} w={740} size={50} color={C.green} start={l(2, 0.85)}>↑ the answer is the height</Lbl>
      <SignOff start={l(3, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};
void [Card, ORG];
