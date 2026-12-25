import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import {
  AMBERFILL, AnsChip, ArcAt, BLUEFILL, ChoiceRow, Chip, GREEN, Lbl, lerp, OK, ORANGE, PURP, PURPFILL, pulse, R as R0, RED, RightMark, Seg, SLUG, Tag as Tag0,
  TICK, type V, Poly,
} from './parts';

export { SLUG };

const RX = 1060; // right panel x
const R: React.FC<Omit<React.ComponentProps<typeof R0>, 'x'>> = (p) => <R0 x={RX} {...p} />;
const Tag: React.FC<Omit<React.ComponentProps<typeof Tag0>, 'x'>> = (p) => <Tag0 x={RX} w={800} {...p} />;
const GT = (s: string) => `\\textcolor{#0cc281}{\\text{${s}}}`;
const PT = (s: string) => `\\textcolor{#7b61ff}{\\text{${s}}}`;
const RT = (s: string) => `\\textcolor{#ef4343}{${s}}`;

type Pts = { A: V; B: V; C: V; H: V };
const A0: V = [160, 700];
const OFF: Pts = { A: A0, B: [940, 700], C: [316, 388], H: [316, 700] }; // NOT to scale on purpose
const TRUE: Pts = { A: A0, B: [940, 700], C: [400, 340], H: [400, 700] }; // 60 px per unit
const VAR: Pts = { A: A0, B: [910, 700], C: [310, 400], H: [310, 700] }; // 30 px per unit

const between = (c: V, p1: V, p2: V) => {
  const ang = (t: V) => (Math.atan2(t[1] - c[1], t[0] - c[0]) * 180) / Math.PI;
  const a0 = ang(p1);
  let a1 = ang(p2);
  if (a1 - a0 > 180) a1 -= 360;
  if (a1 - a0 < -180) a1 += 360;
  return { a0, a1 };
};
const mid = (a: V, b: V) => lerp(a, b, 0.5);

type TP = {
  P: Pts; op?: number; tri?: number; cM?: number; hM?: number; alt?: number; nums?: number; n1?: string; n2?: string;
  svg?: (P: Pts) => React.ReactNode; html?: (P: Pts) => React.ReactNode;
};
const Tri: React.FC<TP> = ({ P, op = 1, tri = 1, cM = 0, hM = 0, alt = 0, nums = 0, n1 = '4', n2 = '9', svg, html }) => {
  const { A, B, C: Cc, H } = P;
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      <Stage>
        <Poly pts={[A, Cc, B]} fill="rgba(51,51,51,0.04)" op={tri} />
        <Seg a={A} b={B} color={C.ink} w={8} p={tri} />
        <Seg a={A} b={Cc} color={C.ink} w={8} p={tri} />
        <Seg a={Cc} b={B} color={C.ink} w={8} p={tri} />
        <Seg a={Cc} b={H} color={C.ink} w={8} p={alt} />
        <RightMark at={Cc} to1={A} to2={B} op={cM} size={30} />
        <RightMark at={H} to1={Cc} to2={B} op={hM} size={28} />
        {svg?.(P)}
        {[A, B, Cc].map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={8} fill={C.ink} opacity={tri} />)}
        <circle cx={H[0]} cy={H[1]} r={8} fill={C.ink} opacity={alt} />
      </Stage>
      <Lbl x={A[0] - 42} y={A[1] + 38} tex="A" op={tri} />
      <Lbl x={B[0] + 50} y={B[1] + 34} tex="B" op={tri} />
      <Lbl x={Cc[0] - 46} y={Cc[1] - 12} tex="C" op={tri} />
      <Lbl x={H[0] + 4} y={H[1] + 50} tex="H" op={alt} halo={false} />
      <Lbl x={mid(A, H)[0]} y={A[1] + 46} tex={n1} op={nums} size={56} halo={false} />
      <Lbl x={mid(H, B)[0]} y={A[1] + 46} tex={n2} op={nums} size={56} halo={false} />
      {html?.(P)}
    </div>
  );
};

/** The main figure: off-scale (1 - tr) cross-fading into true scale (tr). */
const Main: React.FC<Omit<TP, 'P' | 'op'> & { tr?: number }> = ({ tr = 0, ...rest }) => (
  <>
    {tr < 1 && <Tri P={OFF} op={1 - tr} {...rest} />}
    {tr > 0 && <Tri P={TRUE} op={tr} {...rest} />}
  </>
);

const Bracket: React.FC<{ P: Pts; text: string; op: number; color?: string }> = ({ P, text, op, color = C.ink }) => {
  if (op <= 0) return null;
  const y = 782, a = P.A[0], b = P.B[0];
  return (
    <>
      <Stage><path d={`M ${a} ${y - 10} V ${y} H ${b} V ${y - 10}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" opacity={op} /></Stage>
      <Lbl x={(a + b) / 2} y={y + 36} tex={text} op={op} size={52} color={color} halo={false} />
    </>
  );
};

const useL = (scene: Scene) => (i: number, t = 0) => at(scene, i, t);
const QUESTION = 'In right triangle ABC, the right angle is at C. The altitude from C meets AB at H, with AH = 4 and HB = 9. What is the area of triangle ABC?';
const QCard: React.FC<{ start?: number }> = () => (
  <div style={{ position: 'absolute', left: 40, top: 126, width: 900, background: C.card, borderRadius: 28, padding: '12px 28px', fontSize: 34, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.07)' }}>{QUESTION}</div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const q = ease(f, l(0, 0.5), 14);
  return (
    <>
      <Main cM={1} hM={1} alt={1} nums={1} />
      <Tag0 x={330} y={470} start={l(0, 0.5)} size={110} color={RED}>{q > 0.5 ? '?' : ''}</Tag0>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const pil = ease(f, l(4, 0.2), 10);
  return (
    <>
      <Main tri={1} cM={1} alt={1} hM={1} nums={1} />
      <QCard />
      <Chip x={RX} y={110} start={l(3, 0.75)} color={ORANGE} bg="rgba(249,115,22,0.12)"><Tex tex="\text{area}=\;?" size={60} /></Chip>
      <ChoiceRow x={1060} y={290} start={l(4, 0.1)} hiOp={pil} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const br = ease(f, l(0, 0.45), 14);
  const ch = ease(f, l(1, 0.1), 14);
  const gl = pulse(f, l(1, 0.1), l(1, 0.6));
  return (
    <>
      <Main cM={1} hM={1} alt={1} nums={1}
        svg={(P) => <Seg a={P.C} b={P.H} color={GREEN} w={9 + 8 * gl} op={ch} />}
        html={(P) => <Lbl x={P.C[0] + 44} y={mid(P.C, P.H)[1]} tex="?" color={GREEN} op={ch} size={64} />} />
      <Bracket P={OFF} text="13" op={br} />
      <R y={120} tex="AB=4+9=13" size={64} start={l(0, 0.4)} />
      <Chip x={RX} y={330} start={l(1, 0.6)} color={C.muted}><span style={{ color: C.muted, fontSize: 46 }}>not to scale</span></Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Main cM={1} hM={1} alt={1} nums={1} />
    <QCard />
    <Countdown scene={scene} seconds={5} x={1450} y={450} tick={TICK} />
    <ChoiceRow x={1060} y={700} start={0} />
  </>
);

// ---------- solution 1 ----------
const arcs = (P: Pts) => {
  const A = between(P.A, P.B, P.C), Cc = between(P.C, P.A, P.H), B = between(P.B, P.A, P.C), Cr = between(P.C, P.H, P.B);
  return { A, Cc, B, Cr };
};

const Sol1Angles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const tr = ease(f, l(0, 0), 20);
  const sl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - l(0, 0.25)) / (0.5 * scene.lines[0].frames))));
  const fillOp = pulse(f, l(0, 0.2), l(0, 0.95));
  const aG = ease(f, l(1, 0.5), 12), aP = ease(f, l(2, 0.55), 12), aB = ease(f, l(3, 0.5), 12);
  const same = ease(f, l(4, 0.3), 12);
  const fig = (P: Pts) => {
    const a = arcs(P);
    return (
      <>
        <Poly pts={[P.A, P.C, P.H].map((q): V => [q[0] - 36 * sl, q[1]])} fill={BLUEFILL} op={fillOp} />
        <Poly pts={[P.H, P.C, P.B].map((q): V => [q[0] + 36 * sl, q[1]])} fill={AMBERFILL} op={fillOp} />
        <Poly pts={[P.A, P.C, P.H]} fill={BLUEFILL} op={same * 0.7} />
        <Poly pts={[P.H, P.C, P.B]} fill={AMBERFILL} op={same * 0.7} />
        <ArcAt c={P.A} r={80} {...a.A} color={GREEN} w={10} op={aG} />
        <ArcAt c={P.C} r={64} {...a.Cc} color={PURP} w={10} op={aP} />
        <ArcAt c={P.B} r={80} {...a.B} color={PURP} w={10} op={aB} />
      </>
    );
  };
  return (
    <>
      <Main tr={tr} cM={1} hM={1} alt={1} nums={1} svg={fig} />
      <Tag y={110} start={l(0, 0.1)} size={44} color={C.muted}>now to scale</Tag>
      <R y={210} tex={`\\text{two smaller angles: }90^\\circ\\text{ in all}`} size={52} start={l(1, 0.35)} />
      <R y={330} tex={`\\angle ACH=90^\\circ-${GT('green')}=${PT('purple')}`} size={48} start={l(2, 0.3)} />
      <R y={440} tex={`\\angle B=90^\\circ-${GT('green')}=${PT('purple')}`} size={48} start={l(3, 0.3)} />
      <Chip x={RX} y={590} start={l(4, 0.3)} color={PURP}><Tex tex={`\\text{same shape}`} size={60} /></Chip>
    </>
  );
};

const Sol1Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const hiP = pulse(f, l(0, 0.5), l(1, 0));
  const cG = ease(f, l(1, 0.1), 12);
  const chG = ease(f, l(1, 0.45), 12), hbG = ease(f, l(1, 0.7), 12);
  const six = ease(f, l(4, 0.6), 12);
  const fig = (P: Pts) => {
    const a = arcs(P);
    return (
      <>
        <Poly pts={[P.A, P.C, P.H]} fill={BLUEFILL} op={0.7} />
        <Poly pts={[P.H, P.C, P.B]} fill={AMBERFILL} op={0.7} />
        <ArcAt c={P.A} r={80} {...a.A} color={GREEN} w={10} />
        <ArcAt c={P.C} r={64} {...a.Cc} color={PURP} w={10} />
        <ArcAt c={P.B} r={80} {...a.B} color={PURP} w={10} />
        <ArcAt c={P.C} r={64} {...a.Cr} color={GREEN} w={10} op={cG} />
        <Seg a={P.A} b={P.H} color={PURP} w={16} op={hiP} />
        <Seg a={P.C} b={P.H} color={PURP} w={16} op={hiP} />
        <Seg a={P.C} b={P.H} color={GREEN} w={16} op={chG} />
        <Seg a={P.H} b={P.B} color={GREEN} w={16} op={hbG} />
        <Seg a={P.A} b={P.H} color={PURP} w={16} op={ease(f, l(2, 0), 10)} />
      </>
    );
  };
  return (
    <>
      <Main tr={1} cM={1} hM={1} alt={1} nums={1} svg={fig}
        html={(P) => <Lbl x={P.C[0] + 40} y={mid(P.C, P.H)[1]} tex="6" op={six} color={OK} size={64} />} />
      <R y={130} tex={`\\text{in }AHC\\text{: }${PT('purple')}\\to AH=4`} size={52} start={l(0, 0.45)} end={l(2, 0)} />
      <R y={230} tex={`\\text{in }CHB\\text{: }${PT('purple')}\\to CH`} size={52} start={l(0, 0.75)} end={l(2, 0)} />
      <R y={360} tex={`\\text{in }AHC\\text{: }${GT('green')}\\to CH`} size={52} start={l(1, 0.45)} end={l(2, 0)} />
      <R y={460} tex={`\\text{in }CHB\\text{: }${GT('green')}\\to HB=9`} size={52} start={l(1, 0.7)} end={l(2, 0)} />
      <R y={140} tex={`\\dfrac{\\textcolor{#7b61ff}{4}}{\\textcolor{#0cc281}{CH}}=\\dfrac{\\textcolor{#7b61ff}{CH}}{\\textcolor{#0cc281}{9}}`} size={72} start={l(2, 0.4)} />
      <R y={680} tex={`${PT('across from purple')}\\;/\\;${GT('across from green')}`} size={36} start={l(2, 0.1)} />
      <R y={370} tex="CH\times CH=4\times9=36" size={60} start={l(3, 0.5)} />
      <R y={490} tex="6\times6=36" size={60} start={l(4, 0.25)} />
      <R y={590} tex="CH=6" size={84} start={l(4, 0.6)} color={OK} />
    </>
  );
};

const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  return (
    <>
      <Main tr={1} cM={1} hM={1} alt={1}
        svg={(P) => <Poly pts={[P.A, P.C, P.B]} fill="rgba(12,194,129,0.16)" />}
        html={(P) => <Lbl x={P.C[0] + 40} y={mid(P.C, P.H)[1]} tex="6" color={OK} size={64} />} />
      <Bracket P={TRUE} text="13" op={ease(f, l(0, 0.1), 12)} />
      <R y={120} tex="\dfrac12\times13\times6" size={72} start={l(0, 0.1)} />
      <R y={310} tex="=3\times13" size={72} start={l(0, 0.6)} />
      <AnsChip x={RX} y={450} start={l(1, 0.4)} chime={l(1, 1)} tex="39" letter="C" />
      <ChoiceRow x={1060} y={700} start={l(0, 0.1)} hi={2} hiOp={ease(f, l(1, 0.6), 10)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const t1 = pulse(f, l(1, 0.05), l(2, 0)), t2 = pulse(f, l(2, 0.05), l(3, 0)), t3 = pulse(f, l(3, 0.05), l(4, 0));
  const fig = (P: Pts) => (
    <>
      <Poly pts={[P.A, P.C, P.H]} fill={BLUEFILL} op={t1} />
      <Poly pts={[P.H, P.C, P.B]} fill={AMBERFILL} op={t2} />
      <Poly pts={[P.A, P.C, P.B]} fill="rgba(12,194,129,0.18)" op={t3} />
      <Seg a={P.C} b={P.H} color={ORANGE} w={14} op={pulse(f, l(0, 0.5), l(1, 0))} />
    </>
  );
  return (
    <>
      <Main tr={1} cM={1} hM={1} alt={1} nums={1} svg={fig}
        html={(P) => <Lbl x={P.C[0] + 40} y={mid(P.C, P.H)[1]} tex="h" color={ORANGE} op={ease(f, l(0, 0.5), 10)} size={60} />} />
      <R y={110} tex="AC^2=4^2+h^2=16+h^2" size={52} start={l(1, 0.35)} />
      <R y={210} tex="BC^2=9^2+h^2=81+h^2" size={52} start={l(2, 0.35)} />
      <R y={310} tex="AC^2+BC^2=13^2=169" size={52} start={l(3, 0.35)} />
      <R y={410} tex="16+81+2h^2=169" size={52} start={l(4, 0.2)} />
      <R y={510} tex="97+2h^2=169" size={52} start={l(4, 0.6)} />
      <R y={610} tex="2h^2=72,\;h^2=36,\;h=6" size={52} start={l(5, 0.2)} />
      <Tag y={740} start={l(6, 0.3)} size={44} color="#0a6e4a">No matching triangles? Use this.</Tag>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const up = ease(f, l(0, 0.3), 22) * (1 - ease(f, l(1, 0.15), 22));
  const x0 = ease(f, l(0, 0.8), 8) * (1 - ease(f, l(1, 0.15), 8));
  const chG = ease(f, l(1, 0.3), 12) * (1 - ease(f, l(2, 0), 8));
  const base = ease(f, l(2, 0.1), 12) * (1 - ease(f, l(3, 0), 8));
  const hb = ease(f, l(4, 0.2), 12);
  const fig = (P: Pts) => {
    const th = (-Math.PI / 2) * up, tip: V = [P.A[0] + 240 * Math.cos(th), P.A[1] + 240 * Math.sin(th)];
    return (
      <>
        <Seg a={P.A} b={tip} color={RED} w={16} op={up > 0 ? 1 : 0} />
        <g opacity={x0} stroke={RED} strokeWidth={9} strokeLinecap="round">
          <line x1={tip[0] - 24} y1={tip[1] - 24} x2={tip[0] + 24} y2={tip[1] + 24} />
          <line x1={tip[0] + 24} y1={tip[1] - 24} x2={tip[0] - 24} y2={tip[1] + 24} />
        </g>
        <Seg a={P.C} b={P.H} color={OK} w={16} op={chG} />
        <Seg a={P.H} b={P.B} color={RED} w={16} op={hb} />
      </>
    );
  };
  return (
    <>
      <Main tr={1} cM={1} hM={1} alt={1} nums={1} svg={fig}
        html={(P) => (
          <>
            <Lbl x={P.C[0] + 40} y={mid(P.C, P.H)[1]} tex="6" color={OK} size={60} op={ease(f, l(1, 0.3), 10)} />
            <Lbl x={P.A[0] + 4 - 50} y={560} tex="4" color={RED} size={60} op={up} />
          </>
        )} />
      <Bracket P={TRUE} text="13" op={base} color={RED} />
      <R y={110} tex={`${RT('26')}\\;\\;\\dfrac12\\times13\\times4`} size={56} start={l(0, 0.5)} />
      <Tag y={270} start={l(1, 0.15)} end={l(2, 0)} size={44}>The 4 lies along the base. The height CH stands straight up.</Tag>
      <R y={410} tex={`${RT('78')}\\;\\;13\\times6`} size={56} start={l(2, 0.35)} />
      <R y={520} tex={`${RT('36')}\\;\\;4\\times9=CH\\times CH`} size={56} start={l(3, 0.3)} />
      <R y={630} tex={`${RT('54')}\\;\\;9\\times6`} size={56} start={l(4, 0.3)} />
    </>
  );
};

// ---------- variant ----------
const VFig: React.FC<{ nums?: number; ab?: number; ch?: number }> = ({ nums = 1, ab = 0, ch = 0 }) => (
  <>
    <Tri P={VAR} cM={1} hM={1} alt={1} nums={nums} n1="5" n2="20"
      svg={(P) => <Poly pts={[P.A, P.C, P.B]} fill="rgba(12,194,129,0.14)" op={ab} />}
      html={(P) => <Lbl x={P.C[0] + 44} y={mid(P.C, P.H)[1]} tex="10" color={OK} size={60} op={ch} />} />
    <Bracket P={VAR} text="25" op={ab} />
  </>
);

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  return (
    <>
      <VFig nums={ease(f, l(1, 0.15), 10)} />
      <Chip x={RX} y={200} start={l(1, 0.15)} color={GREEN}><Tex tex="AH=5" size={60} /></Chip>
      <Chip x={RX} y={330} start={l(1, 0.35)} color={GREEN}><Tex tex="HB=20" size={60} /></Chip>
      <Chip x={RX} y={470} start={l(1, 0.6)} color={ORANGE} bg="rgba(249,115,22,0.12)"><Tex tex="\text{area}=\;?" size={60} /></Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VFig />
    <Chip x={RX} y={110} start={0} color={GREEN}><Tex tex="AH=5,\;HB=20,\;\text{area}=?" size={48} /></Chip>
    <Countdown scene={scene} seconds={5} x={1450} y={560} tick={TICK} />
  </>
);

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  return (
    <>
      <VFig ab={ease(f, l(1, 0.15), 12)} ch={ease(f, l(0, 0.8), 12)} />
      <R y={120} tex="CH\times CH=5\times20=100" size={56} start={l(0, 0.3)} />
      <R y={240} tex="CH=10" size={64} start={l(0, 0.75)} color={OK} />
      <R y={380} tex="\dfrac12\times25\times10=" size={64} start={l(1, 0.35)} />
      <AnsChip x={RX} y={560} start={l(2, 0.4)} chime={l(2, 1)} tex="125\text{ square units}" letter="" />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const a = ease(f, l(0, 0.35), 14);
  const sl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - l(0, 0.35)) / (0.4 * scene.lines[0].frames))));
  return (
    <>
      <Main tr={1} cM={1} hM={1} alt={1} nums={1}
        svg={(P) => (
          <>
            <Poly pts={[P.A, P.C, P.H].map((q): V => [q[0] - 30 * sl, q[1]])} fill={BLUEFILL} op={a} />
            <Poly pts={[P.H, P.C, P.B].map((q): V => [q[0] + 30 * sl, q[1]])} fill={AMBERFILL} op={a} />
          </>
        )} />
      <R y={150} tex="CH\times CH=AH\times HB" size={60} start={l(1, 0.3)} />
      <SignOff start={at(scene, 2, 0.1)} text="Draw one yourself and test it!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-angles': Sol1Angles,
  'sol1-height': Sol1Height,
  'sol1-area': Sol1Area,
  sol2: Sol2,
  traps: Traps,
  variant: VariantQ,
  try2: Try2,
  'variant-answer': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale triangle with 4, 9, the altitude and a big "?" inside. No 13, no 6, no coloured arcs.
export const Thumb: React.FC = () => {
  const s = 0.744, p = (q: V): V => [40 + (q[0] - 160) * s, 400 - (700 - q[1]) * s];
  const A = p(OFF.A), B = p(OFF.B), Cc = p(OFF.C), H = p(OFF.H);
  const t = (x: number, y: number, str: string, col: string, size = 64) => (
    <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={col} paintOrder="stroke" stroke="#fff" strokeWidth={10}>{str}</text>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Just Two', <span key="w" style={{ color: C.red }}>Numbers?</span>]}>
      <svg viewBox="0 0 650 500" style={{ width: '100%', height: '100%' }}>
        <polygon points={`${A} ${B} ${Cc}`} fill="rgba(51,51,51,0.05)" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
        <line x1={Cc[0]} y1={Cc[1]} x2={H[0]} y2={H[1]} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        <RightMark at={Cc} to1={A} to2={B} size={32} />
        <RightMark at={H} to1={Cc} to2={B} size={28} />
        {t((A[0] + H[0]) / 2, A[1] + 52, '4', C.ink)}
        {t((H[0] + B[0]) / 2, A[1] + 52, '9', C.ink)}
        {t(Cc[0] + 110, 320, '?', RED, 150)}
      </svg>
    </ThumbFrame>
  );
};
