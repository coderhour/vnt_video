import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Arrow, Axes, Card, CHIME, Chip, ChoiceRow, Curve, Dt, FA, FB, FULL, HS, Lbl, MAXF, NEVER, ORG, Pill, PUR, GRN, QCard, Ring, Seg, TexAt, TICK, TS, win, ZOOM } from './parts';
import { Stage as Svg } from '../../lib/grid';

const L = at;
const Zv = ZOOM, Fv = FULL;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = L(scene, 1, 0.05), s1 = L(scene, 1, 0.95);
  const sp = Math.min(1, Math.max(0, (f - s0) / (s1 - s0)));
  const t = Zv.t0 + (Zv.t1 - Zv.t0) * sp;
  const sweeping = f >= s0;
  const lead = FA(t) > FB(t) ? 'p' : 'g';
  const litP = sweeping ? (lead === 'p' ? 1 : 0) : 0.4, litG = sweeping ? (lead === 'g' ? 1 : 0) : 0.4;
  return (
    <>
      <Svg>
        <Axes v={Zv} nums={false} />
        <Curve v={Zv} fn={FB} color={GRN} w={12} />
        <Curve v={Zv} fn={FA} color={PUR} w={12} />
        {sweeping && <line x1={Zv.X(t)} y1={Zv.box[1]} x2={Zv.X(t)} y2={Zv.Y(0)} stroke={C.ink} strokeWidth={4} opacity={0.6} />}
      </Svg>
      <div style={{ opacity: ease(f, L(scene, 0, 0.1), 10) }}><Pill x={1180} y={230} color={PUR} lit={litP}>purple?</Pill></div>
      <div style={{ opacity: ease(f, L(scene, 0, 0.5), 10) }}><Pill x={1180} y={400} color={GRN} lit={litG}>green?</Pill></div>
    </>
  );
};

// ============================================================ question + try1 share a card
export const Question: SceneComponent = ({ scene }) => {
  const marks = [L(scene, 2, 0.35), L(scene, 3, 0.45), NEVER];
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={150} y={130} w={1620} size={56} marks={marks} colorAt={L(scene, 1, 0.5)} />
      <ChoiceRow x={150} y={460} w={1620} size={52} />
      <div style={{ position: 'absolute', left: 150, top: 640, fontSize: 40, fontWeight: 800, color: PUR, opacity: ease(f, L(scene, 1, 0.5), 10) }}>
        <Tex tex="|t-1|" size={48} color={PUR} /> purple · <Tex tex="|t^2-4|" size={48} color={GRN} /> <span style={{ color: GRN }}>green</span>
      </div>
    </>
  );
};

// ============================================================ asked
const EqRow: React.FC<{ y: number; lhs: string; val: string; color: string; start: number; valStart: number; ring?: number; grey?: number }> = ({ y, lhs, val, color, start, valStart, ring = NEVER, grey = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, grey, 10), r = ease(f, ring, 10);
  return (
    <div style={{ position: 'absolute', left: 150, top: y, display: 'flex', alignItems: 'center', gap: 14, opacity: win(f, start) * (1 - 0.7 * g), whiteSpace: 'nowrap' }}>
      <Tex tex={lhs} size={60} color={color} />
      <span style={{ opacity: ease(f, valStart, 8), border: `7px solid ${r > 0 ? C.red : 'transparent'}`, borderRadius: 40, padding: '0 16px' }}>
        <Tex tex={val} size={60} color={color} />
      </span>
    </div>
  );
};
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const kn = Math.min(1, Math.max(0, (f - l(3, 0.1)) / (l(3, 1) - l(3, 0.1))));
  const tk = 0.5 + 1.7 * kn; // slider t (no readout)
  const SX = 1000, SW = 760;
  const kx = SX + (SW * (tk - 0.5)) / 1.7;
  const bw = (h: number) => 120 * h + 8;
  const big = Math.max(bw(Math.abs(tk - 1)), bw(Math.abs(tk * tk - 4)));
  return (
    <>
      <TexAt x={150} y={130} size={60} start={l(0, 0.25)} tex="|-3|=3" />
      <TexAt x={150} y={225} size={60} start={l(0, 0.55)} tex="|3|=3" />
      <Lbl x={150} y={340} size={48} start={l(1, 0.1)}>t = 1</Lbl>
      <EqRow y={405} lhs="|1-1|=" val="0" color={PUR} start={l(1, 0.25)} valStart={l(1, 0.4)} grey={l(2, 0.1)} />
      <EqRow y={500} lhs="|1^2-4|=|-3|=" val="3" color={GRN} start={l(1, 0.6)} valStart={l(1, 0.85)} ring={l(2, 0.05)} />
      <Lbl x={150} y={620} size={60} color={C.red} start={l(2, 0.3)}>M(1) = 3</Lbl>
      <svg style={{ position: 'absolute', inset: 0, width: 1920, height: 1080 }}>
        <g opacity={ease(f, l(3, 0.05), 12)}>
          <rect x={SX} y={360} width={bw(Math.abs(tk - 1))} height={44} rx={14} fill={PUR} />
          <rect x={SX} y={430} width={bw(Math.abs(tk * tk - 4))} height={44} rx={14} fill={GRN} />
          <path d={`M ${SX + big} 350 l -22 -30 l 44 0 z`} fill={C.red} />
          <line x1={SX} y1={640} x2={SX + SW} y2={640} stroke={C.line} strokeWidth={12} strokeLinecap="round" />
          <circle cx={kx} cy={640} r={24} fill={C.ink} />
        </g>
      </svg>
      <Lbl x={SX + SW + 20} y={606} size={52} w={100} start={l(3, 0.05)}>t</Lbl>
      <Lbl x={SX} y={250} size={44} color={C.red} start={l(3, 0.45)}>the larger value counts</Lbl>
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={130} w={1130} size={46} colorAt={0} />
    <ChoiceRow x={80} y={450} w={1130} size={44} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-graph (full view)
export const SolGraph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const pp = ease(f, l(0, 0.2), 55), gp = ease(f, l(1, 0.05), 80), tp = ease(f, l(2, 0.1), 110);
  return (
    <>
      <Svg>
        <Axes v={Fv} />
        <Curve v={Fv} fn={FA} color={PUR} w={10} p={pp} />
        <Curve v={Fv} fn={FB} color={GRN} w={10} p={gp} />
        <Curve v={Fv} fn={MAXF} color={ORG} w={16} p={tp} />
        <Dt v={Fv} t={1} h={0} color={PUR} r={15} o={ease(f, l(0, 0.8), 8)} />
        <Dt v={Fv} t={-2} h={0} color={GRN} r={15} o={ease(f, l(1, 0.5), 8)} />
        <Dt v={Fv} t={2} h={0} color={GRN} r={15} o={ease(f, l(1, 0.75), 8)} />
      </Svg>
      <Card x={1130} y={160} w={730} start={l(0, 0.1)} border={PUR} size={48}><Tex tex="|t-1|" size={54} color={PUR} /> hits 0 at t = 1</Card>
      <Card x={1130} y={310} w={730} start={l(1, 0.1)} border={GRN} size={48}><Tex tex="|t^2-4|" size={54} color={GRN} /> hits 0 at t = 2, −2</Card>
      <Chip x={1130} y={500} color={ORG} solid size={54} start={l(2, 0.3)}>M = top edge</Chip>
    </>
  );
};

// ============================================================ sol1-zoom
export const SolZoom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const z = ease(f, l(0, 0.1), 45);
  const pulse = (a: number) => Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - a) / 45)) * Math.PI));
  const top = ease(f, l(4, 0.15), 70);
  const arrows = ease(f, l(3, 0.3), 10);
  const g = (t: number) => ({ x: Zv.X(t), y: Zv.Y(FB(t)), dx: 550, dy: 200 * 2 * t });
  const p = (t: number) => ({ x: Zv.X(t), y: Zv.Y(FA(t)), dx: 550, dy: -200 });
  const ga = g(1.45), pa = p(1.55);
  return (
    <>
      <Svg>
        <g opacity={1 - z}>
          <Axes v={Fv} />
          <Curve v={Fv} fn={FA} color={PUR} w={10} />
          <Curve v={Fv} fn={FB} color={GRN} w={10} />
        </g>
        <g opacity={z}>
          <Axes v={Zv} />
          <Curve v={Zv} fn={FB} color={GRN} w={10} />
          <Curve v={Zv} fn={FA} color={PUR} w={10} />
          <Dt v={Zv} t={1} h={0} color={PUR} r={14 * (1 + 0.5 * pulse(l(0, 0.5)))} o={ease(f, l(0, 0.5), 6)} />
          <Dt v={Zv} t={2} h={0} color={GRN} r={14 * (1 + 0.5 * pulse(l(0, 0.6)))} o={ease(f, l(0, 0.6), 6)} />
          <Seg v={Zv} a={[1, 0]} b={[1, 3]} dash color={C.muted} o={win(f, l(1, 0.1), l(3, 0))} />
          <Dt v={Zv} t={1} h={3} color={GRN} o={win(f, l(1, 0.35), l(3, 0))} />
          <Seg v={Zv} a={[2, 0]} b={[2, 1]} dash color={C.muted} o={win(f, l(2, 0.1), l(3, 0))} />
          <Dt v={Zv} t={2} h={1} color={PUR} o={win(f, l(2, 0.35), l(3, 0))} />
          <Curve v={Zv} fn={MAXF} color={ORG} w={16} ta={0.8} tb={2} p={top} />
          <Arrow x={ga.x} y={ga.y} dx={ga.dx} dy={ga.dy} color={GRN} o={arrows} size={34} />
          <Arrow x={pa.x} y={pa.y} dx={pa.dx} dy={pa.dy} color={PUR} o={arrows} size={34} />
          <Ring v={Zv} t={TS} h={HS} o={ease(f, l(3, 0.75), 8)} pulse={pulse(l(5, 0.1))} />
        </g>
      </Svg>
      <Card x={1130} y={170} w={730} start={l(1, 0.15)} end={l(3, 0)} border={GRN} size={46}>t = 1: green on top, height 3</Card>
      <Card x={1130} y={320} w={730} start={l(2, 0.15)} end={l(3, 0)} border={PUR} size={46}>t = 2: purple on top, height 1</Card>
      <Lbl x={1130} y={180} w={730} size={50} color={GRN} start={l(3, 0.35)}>green comes DOWN</Lbl>
      <Lbl x={1130} y={270} w={730} size={50} color={PUR} start={l(3, 0.45)}>purple goes UP</Lbl>
      <Lbl x={1130} y={380} w={730} size={50} color={C.red} start={l(3, 0.7)}>so they cross</Lbl>
      <Lbl x={1130} y={500} w={730} size={46} color={ORG} start={l(4, 0.3)}>left: the top edge is green</Lbl>
      <Lbl x={1130} y={570} w={730} size={46} color={ORG} start={l(4, 0.6)}>right: the top edge is purple</Lbl>
      <Chip x={1130} y={690} color={C.red} solid size={50} start={l(5, 0.2)}>lowest nearby</Chip>
    </>
  );
};

// ============================================================ sol1-solve
export const SolSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const pulse = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - l(4, 0)) / 50)) * Math.PI));
  const X = 1120, w = 770;
  const a3 = l(3, 0), a5 = l(5, 0);
  const up = -180 * ease(f, a3 + 6, 18); // line 3: the |…| rows go, the equations move up
  return (
    <>
      <Svg>
        <Axes v={Zv} />
        <Curve v={Zv} fn={FB} color={GRN} w={10} />
        <Curve v={Zv} fn={FA} color={PUR} w={10} />
        <Curve v={Zv} fn={MAXF} color={ORG} w={14} ta={0.8} tb={2} />
        <Ring v={Zv} t={TS} h={HS} o={1} pulse={pulse * 0} />
        <g opacity={ease(f, l(5, 0.1), 10)}>
          <Seg v={Zv} a={[TS, 0]} b={[TS, HS]} dash color={C.muted} w={5} />
          <line x1={Zv.X(TS) - 70} y1={Zv.Y(0) - 4} x2={Zv.X(TS) - 70} y2={Zv.Y(HS) + 14} stroke={C.green} strokeWidth={9} strokeLinecap="round" />
          <Arrow x={Zv.X(TS) - 70} y={Zv.Y(HS) + 6} dx={0} dy={-1} color={C.green} size={26} />
          <Seg v={Zv} a={[TS - 0.13, HS]} b={[TS, HS]} dash color={C.muted} w={4} />
        </g>
      </Svg>
      <Lbl x={Zv.X(TS) - 6} y={Zv.Y(0) + 8} w={80} size={44} color={C.ink} start={l(5, 0.45)}>t</Lbl>
      <Lbl x={Zv.X(TS) - 130} y={Zv.Y(HS) - 105} w={330} align="right" size={44} color={C.green} start={l(5, 0.25)}>height = t − 1</Lbl>
      <TexAt x={X} y={120} w={w} size={52} start={l(0, 0.3)} end={a3} tex={'t>1\\Rightarrow|t-1|=t-1'} color={PUR} />
      <TexAt x={X} y={210} w={w} size={52} start={l(1, 0.3)} end={a3} tex={'t^2<4\\Rightarrow|t^2-4|=4-t^2'} color={GRN} />
      <Lbl x={X} y={290} w={w} size={38} color={C.muted} start={l(1, 0.7)} end={a3}>both true at the crossing (1 &lt; t &lt; 2)</Lbl>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${up}px)` }}>
      <TexAt x={X} y={350} w={w} size={52} start={l(2, 0.1)} end={a5} tex={'t-1=4-t^2'} />
      <TexAt x={X} y={430} w={w} size={52} start={l(2, 0.4)} end={a5} tex={'t^2+t=4+1'} />
      <TexAt x={X} y={510} w={w} size={52} start={l(2, 0.7)} end={a5} tex={'t^2+t-5=0'} />
      </div>
      <TexAt x={X} y={420} w={w} size={48} start={l(3, 0.15)} end={a5} color={C.muted} tex={'1^2-4(1)(-5)=21'} />
      <TexAt x={X} y={520} w={w} size={52} start={l(3, 0.35)} end={l(4, 0.3)} tex={'t=\\dfrac{-1\\pm\\sqrt{21}}{2}'} />
      <TexAt x={X} y={520} w={w} size={52} start={l(4, 0.3)} end={a5 + 5} tex={'t=\\dfrac{-1+\\sqrt{21}}{2}'} color={C.green} />
      <TexAt x={X} y={685} w={w} size={52} start={l(4, 0.3)} end={a5} color={C.red} tex={'t=\\dfrac{-1-\\sqrt{21}}{2}'} />
      <Lbl x={1560} y={725} w={300} size={44} color={C.red} start={l(4, 0.4)} end={a5}>negative: no</Lbl>
      <TexAt x={X} y={130} w={w} size={56} start={l(5, 0.35)} tex={'\\text{height}=t-1'} color={C.green} />
      <TexAt x={X} y={240} w={w} size={50} start={l(6, 0.05)} tex={'t-1=\\dfrac{-1+\\sqrt{21}}{2}-\\dfrac22'} />
      <TexAt x={X} y={410} w={w} size={60} start={l(6, 0.5)} tex={'=\\dfrac{\\sqrt{21}-3}{2}'} color={C.green} />
      <Answer x={1500} y={690} value="C" start={l(6, 0.95)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol1-check (full view)
export const SolCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const [bx, by, bw, bh] = Fv.box;
  const yL = Fv.Y(HS), xC = Fv.X(TS), x0 = Fv.X(0);
  const rect = (xa: number, xb: number, col: string, a: number) => <rect x={xa} y={by} width={xb - xa} height={Fv.Y(0) - by} fill={col} opacity={0.14 * ease(f, a, 12)} />;
  return (
    <>
      <Svg>
        <Axes v={Fv} />
        {rect(xC, bx + bw, PUR, l(1, 0.35))}
        {rect(x0, xC, GRN, l(2, 0.45))}
        {rect(bx, x0, PUR, l(3, 0.5))}
        <Curve v={Fv} fn={FA} color={PUR} w={7} />
        <Curve v={Fv} fn={FB} color={GRN} w={7} />
        <Curve v={Fv} fn={MAXF} color={ORG} w={14} />
        <line x1={bx} y1={yL} x2={bx + bw} y2={yL} stroke={C.ink} strokeWidth={4} strokeDasharray="12 10" />
        <line x1={bx} y1={Fv.Y(1)} x2={x0} y2={Fv.Y(1)} stroke={C.red} strokeWidth={4} strokeDasharray="6 8" opacity={ease(f, l(3, 0.5), 10)} />
      </Svg>
      <TexAt x={1130} y={125} w={750} size={52} start={l(0, 0.35)} tex={'\\dfrac{\\sqrt{21}-3}{2}\\approx0.79<1'} />
      <Lbl x={1130} y={310} w={750} size={46} color={PUR} start={l(1, 0.3)}>right of the crossing:</Lbl>
      <Lbl x={1130} y={365} w={750} size={46} color={PUR} start={l(1, 0.3)}>purple is above the line</Lbl>
      <Lbl x={1130} y={445} w={750} size={46} color={GRN} start={l(2, 0.45)}>from 0 to the crossing:</Lbl>
      <Lbl x={1130} y={500} w={750} size={46} color={GRN} start={l(2, 0.45)}>green is above the line</Lbl>
      <Lbl x={1130} y={580} w={750} size={46} color={PUR} start={l(3, 0.5)}>t ≤ 0: at least 1 away from 1,</Lbl>
      <Lbl x={1130} y={635} w={750} size={46} color={PUR} start={l(3, 0.5)}>so purple is at least 1</Lbl>
      <Chip x={1130} y={730} color={C.green} solid size={50} start={l(3, 0.8)}>lowest everywhere ✓</Chip>
    </>
  );
};
void [NEVER];
