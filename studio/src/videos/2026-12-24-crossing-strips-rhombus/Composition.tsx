import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import {
  AMC8, AnsChip, ChoiceRow, Chip, G, lean, Lbl, lerp, mk, OK, ORANGE, PANEL, PURP, pt, pulse, R as R0, RED, rh, RightMark, Seg, side, SLUG,
  slantSeg, flatSeg, Strips, Tag as Tag0, TICK, type V, Poly,
} from './parts';

export { SLUG };

const RX = 1060;
const R: React.FC<Omit<React.ComponentProps<typeof R0>, 'x'>> = (p) => <R0 x={RX} {...p} />;
const Tag: React.FC<Omit<React.ComponentProps<typeof Tag0>, 'x'>> = (p) => <Tag0 x={RX} w={800} {...p} />;
const RT = (s: string) => `\\textcolor{#ef4343}{${s}}`;
const useL = (scene: Scene) => (i: number, t = 0) => at(scene, i, t);
const TRUE = mk(6);
const OFFG = mk(8.2); // NOT to scale on purpose
const DASH = '16 11';

type FP = {
  g: G; id?: string; flat?: number; slant?: number; ov?: number; ovFill?: string; ovPts?: V[]; rot?: number; glow?: number;
  clip?: [number, number, number, number]; svg?: (g: G) => React.ReactNode; html?: (g: G) => React.ReactNode; r?: number;
};
const Fig: React.FC<FP> = ({ g, id = 'fig', svg, html, ...rest }) => (
  <>
    <Stage><Strips g={g} id={id} {...rest}>{svg?.(g)}</Strips></Stage>
    {html?.(g)}
  </>
);

/** The two dashed width segments with right-angle marks and "6" labels (progress a, b). */
const Widths: React.FC<{ g: G; a?: number; b?: number }> = ({ g, a = 1, b = 1 }) => {
  const [f0, f1] = flatSeg(g), [s0, s1] = slantSeg(g);
  const c = Math.cos(g.psi), sn = Math.sin(g.psi);
  return (
    <>
      <Seg a={f0} b={f1} color={C.ink} w={7} dash={DASH} p={a} />
      <RightMark at={f0} to1={f1} to2={pt(g, 0, 0)} size={24} op={a > 0.95 ? 1 : 0} />
      <Seg a={s0} b={s1} color={C.ink} w={7} dash={DASH} p={b} />
      <RightMark at={s0} to1={pt(g, -3 * c + c, -3 * sn + sn)} to2={s1} size={24} op={b > 0.95 ? 1 : 0} />
    </>
  );
};
const WLabels: React.FC<{ g: G; a?: number; b?: number; txt?: string; size?: number }> = ({ g, a = 1, b = 1, txt = '6', size = 56 }) => {
  const [f0, f1] = flatSeg(g), [s0, s1] = slantSeg(g);
  const m = lerp(s0, s1, 0.5), m2 = lerp(f0, f1, 0.5);
  return (
    <>
      <Lbl x={m2[0] - 44} y={m2[1]} tex={txt} op={a} size={size} />
      <Lbl x={m[0] - 46} y={m[1]} tex={txt} op={b} size={size} />
    </>
  );
};
/** "10" on each of the four sides (progress per side). */
const Sides10: React.FC<{ g: G; ops: number[]; size?: number; tex?: string }> = ({ g, ops, size = 52, tex = '10' }) => {
  const o = lean(g), b = side(g);
  const at4: V[] = [pt(g, b / 2, 0), pt(g, b + o / 2, g.h / 2), pt(g, o + b / 2, g.h), pt(g, o / 2, g.h / 2)];
  const off: V[] = [[0, 48], [54, 0], [0, -48], [-54, 0]];
  return <>{at4.map((p, i) => <Lbl key={i} x={p[0] + off[i][0]} y={p[1] + off[i][1]} tex={tex} op={ops[i]} size={size} />)}</>;
};
const Sides: React.FC<{ g: G; ops: number[]; color?: string; w?: number }> = ({ g, ops, color = ORANGE, w = 14 }) => {
  const P = rh(g);
  return <>{P.map((p, i) => <Seg key={i} a={p} b={P[(i + 1) % 4]} color={color} w={w} p={ops[i]} />)}</>;
};

const QUESTION = 'Two strips, each 6 wide, cross as shown. Their overlap, shaded, is a rhombus with side length 10. What is the area of the shaded rhombus?';
const QCard: React.FC<{ start?: number }> = ({ start = 0 }) => <Tag0 x={RX} y={110} w={820} start={start} size={36} color={C.ink}>{QUESTION}</Tag0>;

// ---------- intro: a gift lid, two ribbons ----------
const LID: [number, number, number, number] = [110, 130, 830, 520];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const p = ease(f, l(0, 0.6), 22);
  const clip = LID.map((v, i) => v + (PANEL[i] - v) * p) as [number, number, number, number];
  const glow = 0.5 + 0.5 * Math.sin(f / 5);
  return (
    <>
      <Stage>
        <rect x={LID[0] - 14} y={LID[1] - 14} width={LID[2] + 28} height={LID[3] + 28} rx={36} fill="#f3d9a4" stroke="#d8a655" strokeWidth={10} opacity={1 - p} />
      </Stage>
      <Fig g={OFFG} id="intro" clip={clip} r={28} glow={(1 - p) * glow} ovFill={p < 0.5 ? '#ffe9a8' : '#d9d9d9'} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const w1 = ease(f, l(1, 0.35), 12), w2 = ease(f, l(1, 0.7), 12);
  const flatP = pulse(f, l(1, 0.15), l(1, 0.5)), slP = pulse(f, l(1, 0.55), l(2, 0));
  const t10 = ease(f, l(2, 0.45), 12);
  const ovP = pulse(f, l(2, 0.1), l(2, 0.6)) + pulse(f, l(3, 0.2), l(3, 0.8));
  const k = Math.min(4, Math.max(0, Math.floor((f - l(4, 0.04)) / (scene.lines[4].frames * 0.19))));
  return (
    <>
      <Fig g={OFFG} id="q" glow={Math.min(1, ovP)}
        svg={(g) => (
          <>
            <rect x={0} y={g.Y0 - g.h * g.u} width={1020} height={g.h * g.u} fill="none" stroke="#0cc281" strokeWidth={10} opacity={flatP} />
            <Widths g={g} a={w1} b={w2} />
          </>
        )}
        html={(g) => (
          <>
            <WLabels g={g} a={w1} b={w2} />
            <Lbl x={pt(g, 5, 0)[0]} y={g.Y0 + 50} tex="10" op={t10} size={56} />
          </>
        )} />
      <QCard start={l(1, 0)} />
      <ChoiceRow x={RX} y={470} start={l(4, 0)} hi={f >= l(4, 0.04) ? k : -1} hiOp={1} hiColor={PURP} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const ops = [0, 1, 2, 3].map((i) => ease(f, l(0, 0.3 + 0.14 * i), 10));
  return (
    <>
      <Fig g={OFFG} id="asked" svg={(g) => (<><Sides g={g} ops={ops} /><Widths g={g} /></>)}
        html={(g) => (<><Sides10 g={g} ops={ops} /><WLabels g={g} /></>)} />
      <Chip x={RX} y={130} start={l(0, 0.1)} color={ORANGE} bg="rgba(249,115,22,0.12)"><Tex tex="\text{rhombus: 4 equal sides}" size={46} /></Chip>
      <Chip x={RX} y={270} start={l(0, 0.5)} color={ORANGE}><Tex tex="\text{each side}=10" size={56} /></Chip>
      <Chip x={RX} y={440} start={l(1, 0.2)} color={C.ink} w={780}><Tex tex={`\\text{strip width}=6`} size={56} /></Chip>
      <Tag y={590} start={l(1, 0.45)} size={42} color={C.muted}>the distance straight across</Tag>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig g={OFFG} id="try1" svg={(g) => <Widths g={g} />} html={(g) => <WLabels g={g} />} />
    <QCard />
    <Countdown scene={scene} seconds={5} x={1450} y={505} tick={TICK} />
    <ChoiceRow x={RX} y={752} start={0} />
  </>
);

// ---------- solution 1 ----------
const Sol1Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const edges = pulse(f, l(0, 0.3), l(1, 0));
  const e = ease(f, l(1, 0.1), 40);
  const rm = ease(f, l(2, 0.25), 12);
  const ghost = ease(f, l(2, 0.55), 12);
  return (
    <>
      <Fig g={OFFG} id="s1h"
        svg={(g) => {
          const o = lean(g), xs = -1.5 + ((o + 10) / 2 + 1.5) * e;
          const a = pt(g, xs, 0), b = pt(g, xs, g.h);
          return (
            <>
              <Seg a={pt(g, -40, 0)} b={pt(g, 60, 0)} color="#0cc281" w={12} op={edges} />
              <Seg a={pt(g, -40, g.h)} b={pt(g, 60, g.h)} color="#0cc281" w={12} op={edges} />
              <Seg a={a} b={b} color={C.ink} w={8} dash={DASH} />
              <RightMark at={a} to1={b} to2={pt(g, xs + 5, 0)} size={26} op={rm} />
              <Seg a={pt(g, 0, 0)} b={pt(g, o, g.h)} color={RED} w={16} op={ghost * 0.9} />
            </>
          );
        }}
        html={(g) => {
          const xs = -1.5 + (((lean(g) + 10) / 2) + 1.5) * e;
          return (
            <>
              <Lbl x={pt(g, xs, 0)[0] - 44} y={pt(g, 0, g.h / 2)[1]} tex="6" size={56} />
              <Lbl x={pt(g, lean(g) / 2, g.h / 2)[0] - 140} y={pt(g, 0, g.h / 2)[1] + 90} tex="\text{not this}" op={ghost} size={40} color={RED} />
            </>
          );
        }} />
      <Tag y={130} start={l(0, 0.45)} size={44}>The strip's two edges are 6 apart.</Tag>
      <R y={290} tex="\text{height}=6" size={96} start={l(1, 0.55)} color={OK} />
      <Tag y={440} start={l(2, 0.15)} size={44}>Straight up from the bottom, not along the slant.</Tag>
    </>
  );
};

const Sol1Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const m = ease(f, l(5, 0.05), 24);
  const g = mk(8.2 - 2.2 * m);
  const o = lean(g), b = side(g), h = g.h;
  const cut = ease(f, l(0, 0.35), 14), tri = ease(f, l(0, 0.7), 12);
  const sl = ease(f, l(1, 0.25), 40);
  const rec = ease(f, l(2, 0.2), 14);
  const topG = pulse(f, l(3, 0.15), l(4, 0));
  const rot = ease(f, l(6, 0.1), 50);
  const cl = 1 - ease(f, l(6, 0.02), 10);
  const lab = ease(f, l(6, 0.75), 12);
  const T: V[] = [pt(g, 0, 0), pt(g, o, 0), pt(g, o, h)];
  const dx = b * g.u * sl;
  const trap: V[] = [pt(g, o, 0), pt(g, b, 0), pt(g, b + o, h), pt(g, o, h)];
  const xs = (o + 10) / 2;
  return (
    <>
      <Fig g={g} id="s1s" rot={rot} ovPts={cut > 0.5 && f < l(6, 0) ? trap : undefined}
        svg={(gg) => (
          <g opacity={cl}>
            <polygon points={T.map((p) => `${p[0] + (sl > 0.02 ? 0 : 0)},${p[1]}`).join(' ')} fill="none" stroke={PURP} strokeWidth={6} strokeDasharray="12 9" opacity={sl > 0.02 ? 0.7 : 0} />
            <Seg a={pt(gg, o, h)} b={pt(gg, o, 0)} color={ORANGE} w={9} dash="14 9" p={cut} />
            <polygon points={T.map((p) => `${p[0] + dx},${p[1]}`).join(' ')} fill="rgba(123,97,255,0.55)" stroke={PURP} strokeWidth={6} strokeLinejoin="round" opacity={tri} />
            <polygon points={[pt(gg, o, 0), pt(gg, b + o, 0), pt(gg, b + o, h), pt(gg, o, h)].map((p) => p.join(',')).join(' ')} fill="none" stroke={OK} strokeWidth={9} strokeLinejoin="round" opacity={rec * (sl > 0.9 ? 1 : 0)} />
            <Seg a={pt(gg, o, h)} b={pt(gg, o + b, h)} color={ORANGE} w={16} op={topG} />
          </g>
        )}
        html={(gg) => (
          <>
            <Lbl x={pt(gg, b + o, h / 2)[0] + 44} y={pt(gg, 0, h / 2)[1]} tex="6" op={rec * cl} size={56} color={OK} />
            <Lbl x={pt(gg, o + b / 2, h)[0]} y={pt(gg, 0, h)[1] - 48} tex="10" op={topG * cl} size={56} />
            <Lbl x={g.X0 + 5 * g.u} y={g.Y0 - 46} tex="\text{base }10" op={lab} size={48} />
            <Lbl x={g.X0 + xs * g.u + 46} y={g.Y0 + h * g.u / 2} tex="6" op={lab} size={56} color={OK} />
          </>
        )} />
      {lab > 0 && <Stage><Seg a={[g.X0 + xs * g.u, g.Y0]} b={[g.X0 + xs * g.u, g.Y0 + h * g.u]} color={C.ink} w={7} dash={DASH} p={lab} /></Stage>}
      <R y={130} tex="10\times6" size={84} start={l(4, 0.3)} end={l(6, 0)} />
      <R y={260} tex="=60" size={96} start={l(5, 0.2)} color={OK} end={l(6, 0)} />
      <R y={130} tex="\text{base }10,\;\text{height }6" size={56} start={l(6, 0.5)} />
      <AnsChip x={RX} y={430} start={l(5, 0.5)} chime={l(5, 1)} tex="60" letter="D" />
      <ChoiceRow x={RX} y={640} start={l(5, 0.4)} hi={3} hiOp={ease(f, l(5, 0.6), 10)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const g = TRUE, o = 8, b = 10, h = 6, u = g.u;
  const box = ease(f, l(0, 0.3), 14);
  const pull = ease(f, l(1, 0.15), 30);
  const eight = ease(f, l(2, 0.55), 10);
  const copyOut = 1 - ease(f, l(3, 0.75), 10);
  const t18 = ease(f, l(3, 0.3), 12);
  const ghostP = pulse(f, l(1, 0.05), l(2, 0));
  const join = ease(f, l(4, 0.5), 40);
  const corn = ease(f, l(4, 0.1), 12);
  const gone = 1 - ease(f, l(6, 0), 10);
  const answerG = pulse(f, l(5, 0.4), l(6, 0));
  const D0: V = [1090, 380]; // base-left of the pulled-out copy
  const o0 = pt(g, 0, 0);
  const cp = (p: V): V => [p[0] + (D0[0] - o0[0]) * pull, p[1] + (D0[1] - o0[1]) * pull];
  const Tr: V[] = [pt(g, 0, 0), pt(g, o, 0), pt(g, o, h)];
  const UL: V[] = [pt(g, 0, 0), pt(g, o, h), pt(g, 0, h)];
  const LR: V[] = [pt(g, b, 0), pt(g, b + o, 0), pt(g, b + o, h)];
  const dUL: V = [(D0[0] - o0[0]) * join, (D0[1] - o0[1]) * join];
  const dLR: V = [(D0[0] - o0[0] - b * u) * join, (D0[1] - o0[1]) * join];
  const mv = (P: V[], d: V) => P.map((p) => `${p[0] + d[0]},${p[1] + d[1]}`).join(' ');
  const copy = Tr.map(cp);
  return (
    <>
      <Fig g={g} id="s2" glow={answerG}
        svg={(gg) => (
          <>
            <rect x={pt(gg, 0, h)[0]} y={pt(gg, 0, h)[1]} width={18 * u} height={h * u} fill="none" stroke={C.ink} strokeWidth={7} strokeDasharray="18 12" opacity={box} />
            <Poly pts={Tr} fill="rgba(123,97,255,0.45)" op={ghostP + (1 - pull) * 0 + (pull > 0.1 ? 0.25 : 0)} />
            <polygon points={mv(UL, [0, 0])} fill="rgba(239,67,67,0.32)" opacity={corn * (1 - join)} />
            <polygon points={mv(LR, [0, 0])} fill="rgba(239,67,67,0.32)" opacity={corn * (1 - join)} />
          </>
        )}
        html={(gg) => (
          <>
            <Lbl x={pt(gg, 9, h)[0]} y={pt(gg, 0, h)[1] - 46} tex="18" op={t18} size={56} />
            <Lbl x={pt(gg, 4, 0)[0]} y={gg.Y0 + 50} tex="8" op={t18} size={52} color={OK} />
          </>
        )} />
      <Stage>
        <g opacity={copyOut * (pull > 0.01 ? 1 : 0)}>
          <polygon points={copy.map((p) => p.join(',')).join(' ')} fill="rgba(123,97,255,0.30)" stroke={PURP} strokeWidth={7} strokeLinejoin="round" />
          <RightMark at={copy[1]} to1={copy[0]} to2={copy[2]} size={26} />
        </g>
        <polygon points={mv(UL, dUL)} fill="rgba(239,67,67,0.40)" opacity={corn * join * gone} />
        <polygon points={mv(LR, dLR)} fill="rgba(239,67,67,0.40)" opacity={corn * join * gone} />
      </Stage>
      <Lbl x={copy[0][0] + 100} y={(copy[0][1] + copy[2][1]) / 2 - 36} tex="10" op={pull * copyOut} size={52} />
      <Lbl x={copy[1][0] + 46} y={(copy[1][1] + copy[2][1]) / 2} tex="6" op={pull * copyOut} size={52} />
      <Lbl x={(copy[0][0] + copy[1][0]) / 2} y={copy[0][1] + 48} tex="?" op={pull * copyOut * (1 - eight)} size={56} color={RED} />
      <Lbl x={(copy[0][0] + copy[1][0]) / 2} y={copy[0][1] + 48} tex="8" op={pull * copyOut * eight} size={56} color={OK} />
      <Lbl x={D0[0] + 4 * u} y={D0[1] - 3 * u} tex="48" op={ease(f, l(4, 0.85), 12) * gone} size={72} color={RED} halo={false} />
      <R y={500} tex="10^2-6^2=100-36=64" size={50} start={l(2, 0.15)} end={l(3, 0)} />
      <R y={580} tex="\text{flat side}=8" size={50} start={l(2, 0.6)} end={l(3, 0)} color={OK} />
      <R y={500} tex="10+8=18" size={50} start={l(3, 0.15)} />
      <R y={580} tex="18\times6=108" size={50} start={l(3, 0.6)} />
      <R y={660} tex="8\times6=48" size={50} start={l(4, 0.6)} />
      <R y={740} tex="108-48=60" size={56} start={l(5, 0.2)} color={OK} />
      <Chip x={RX} y={130} start={l(6, 0.2)} color={PURP} w={730} size={44}>When to use it: you know how far the shape leans</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const a = ease(f, l(0, 0.3), 24) * (1 - ease(f, l(2, 0), 14));
  const g0 = TRUE;
  const g = mk(6, { psi: g0.psi + (Math.PI / 2 - g0.psi) * a });
  const sq = ease(f, l(2, 0.35), 14) * (1 - ease(f, l(3, 0), 10));
  const dg = ease(f, l(4, 0.15), 14);
  const gone = 1 - ease(f, l(5, 0), 8);
  const sd = [0, 1, 2, 3].map((i) => ease(f, l(3, 0.5 + 0.1 * i), 8) * gone);
  const b6 = ease(f, l(5, 0.2), 12);
  const o = lean(g);
  const h6 = ease(f, l(2, 0.6), 10) * (1 - ease(f, l(3, 0), 8));
  return (
    <>
      <Fig g={g} id="trap" ov={1}
        svg={(gg) => {
          const P = rh(gg);
          return (
            <>
              <rect x={pt(gg, 0, 10)[0]} y={pt(gg, 0, 10)[1]} width={10 * gg.u} height={10 * gg.u} fill="rgba(239,67,67,0.08)" stroke={RED} strokeWidth={8} strokeDasharray="18 12" opacity={sq} />
              <Seg a={P[0]} b={P[2]} color={PURP} w={11} p={dg} op={gone} />
              <Seg a={P[1]} b={P[3]} color={ORANGE} w={11} p={dg} op={gone} />
              <Poly pts={[pt(gg, 0, 0), pt(gg, o, 0), pt(gg, o, gg.h)]} fill="rgba(239,67,67,0.22)" op={b6} />
              <Seg a={pt(gg, 0, 0)} b={pt(gg, o, 0)} color={RED} w={14} p={b6} />
              <Seg a={[(P[0][0] + P[2][0]) / 2, gg.Y0]} b={[(P[0][0] + P[2][0]) / 2, gg.Y0 - gg.h * gg.u]} color={OK} w={9} dash={DASH} p={h6} op={1 - ease(f, l(3, 0), 8)} />
              <path d={`M ${pt(gg, 0, 0)[0]} ${gg.Y0 + 30} V ${gg.Y0 + 40} H ${pt(gg, 10, 0)[0]} V ${gg.Y0 + 30}`} fill="none" stroke={OK} strokeWidth={7} strokeLinecap="round" opacity={b6} />
            </>
          );
        }}
        html={(gg) => (
          <>
            <Sides10 g={gg} ops={sd.map((v) => v * (1 - 0 * a))} />
            <Lbl x={pt(gg, 5, 0)[0]} y={gg.Y0 + 88} tex="10" op={b6} size={52} color={OK} />
            <Lbl x={pt(gg, o / 2, 0)[0]} y={gg.Y0 - 34} tex="8" op={b6} size={52} color={RED} />
            <Lbl x={(rh(gg)[0][0] + rh(gg)[2][0]) / 2 + 44} y={gg.Y0 - gg.h * gg.u / 2} tex="6" op={h6} size={52} color={OK} />
            <Lbl x={pt(gg, -0.8, 5)[0] - 30} y={pt(gg, 0, 5)[1]} tex="10" op={sq} size={52} color={RED} />
          </>
        )} />
      {dg > 0 && <Tag0 x={560} y={680} start={l(4, 0.3)} end={l(5, 0)} size={46} color={PURP}>diagonals</Tag0>}
      <R y={110} tex={`${RT('36')}\\;\\;6\\times6`} size={56} start={l(0, 0.4)} />
      <Tag y={190} start={l(1, 0.15)} end={l(2, 0)} size={40}>Right only if the strips cross at a right angle: the overlap is a square.</Tag>
      <R y={300} tex={`${RT('100')}\\;\\;10\\times10`} size={56} start={l(2, 0.35)} />
      <R y={420} tex={`${RT('50')}\\;\\;10\\times10\\div2`} size={56} start={l(3, 0.3)} />
      <R y={540} tex={`${RT('48')}\\;\\;8\\times6`} size={56} start={l(5, 0.2)} />
    </>
  );
};

// ---------- variant ----------
const VG = (h: number) => mk(h, { s: 15, u: 28, X0: 230, Y0: 520 });
const VFig: React.FC<{ h?: number; ans?: number; id?: string }> = ({ h = 9.5, ans = 0, id = 'v' }) => {
  const g = VG(h);
  return (
    <Fig g={g} id={id}
      svg={(gg) => <Seg a={flatSeg(gg)[0]} b={flatSeg(gg)[1]} color={C.ink} w={7} dash={DASH} />}
      html={(gg) => (
        <>
          <Lbl x={pt(gg, 7.5, 0)[0]} y={gg.Y0 + 50} tex="15" size={52} />
          <Lbl x={pt(gg, (side(gg) + lean(gg)) / 2, gg.h / 2)[0]} y={pt(gg, 0, gg.h / 2)[1]} tex="\text{area }180" size={50} halo={false} />
          <Lbl x={flatSeg(gg)[1][0] + 60} y={(flatSeg(gg)[0][1] + flatSeg(gg)[1][1]) / 2} tex="?\text{ wide}" size={50} op={1 - ans} color={RED} />
          <Lbl x={flatSeg(gg)[1][0] + 60} y={(flatSeg(gg)[0][1] + flatSeg(gg)[1][1]) / 2} tex="12" size={56} op={ans} color={OK} />
        </>
      )} />
  );
};
const VariantQ: SceneComponent = ({ scene }) => {
  const l = useL(scene);
  return (
    <>
      <VFig />
      <Chip x={RX} y={150} start={l(1, 0.1)} color={ORANGE}><Tex tex="\text{side }15" size={56} /></Chip>
      <Chip x={RX} y={290} start={l(1, 0.3)} color={ORANGE}><Tex tex="\text{area }180" size={56} /></Chip>
      <Chip x={RX} y={430} start={l(1, 0.6)} color={RED} bg="rgba(239,67,67,0.10)"><Tex tex="\text{each strip: }?\text{ wide}" size={56} /></Chip>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VFig />
    <Chip x={RX} y={150} start={0} color={ORANGE} w={800} size={46}><Tex tex="\text{side }15,\;\text{area }180,\;?\text{ wide}" size={46} /></Chip>
    <Countdown scene={scene} seconds={5} x={1450} y={560} tick={TICK} />
  </>
);
const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const m = ease(f, l(3, 0.05), 24);
  return (
    <>
      <VFigMorph m={m} ans={ease(f, l(3, 0.6), 10)} />
      <R y={120} tex="\text{area}=\text{side}\times\text{height}" size={52} start={l(0, 0.2)} end={l(4, 0)} />
      <R y={200} tex="\text{height}=\text{strip width }w" size={52} start={l(0, 0.65)} end={l(4, 0)} />
      <R y={290} tex="15\times w=180" size={60} start={l(1, 0.3)} end={l(4, 0)} />
      <R y={380} tex="w=180\div15" size={60} start={l(2, 0.3)} end={l(4, 0)} />
      <AnsChip x={RX} y={490} start={l(3, 0.5)} chime={l(3, 1)} tex="12\text{ units}" letter="" />
      <R y={130} tex="10\times12=120" size={48} start={l(4, 0.15)} />
      <R y={220} tex="5\times12=60" size={48} start={l(4, 0.4)} />
      <R y={310} tex="120+60=180" size={52} start={l(4, 0.7)} color={OK} />
    </>
  );
};
const VFigMorph: React.FC<{ m: number; ans: number }> = ({ m, ans }) => <VFig h={9.5 + 2.5 * m} ans={ans} id="va" />;

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const p = pulse(f, l(0, 0.3), l(0, 0.9));
  return (
    <>
      <Fig g={TRUE} id="rc" glow={p} svg={(g) => <Widths g={g} />} html={(g) => <WLabels g={g} />} />
      <Chip x={RX} y={200} start={l(0, 0.35)} color={PURP} w={780} size={46}><Tex tex="\text{strip's width}=\text{overlap's height}" size={46} /></Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Try it with paper strips!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-height': Sol1Height,
  'sol1-slide': Sol1Slide,
  sol2: Sol2,
  traps: Traps,
  variant: VariantQ,
  try2: Try2,
  'variant-answer': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge={AMC8} /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale strips, overlap grey, 6, 6, 10 and a purple "?". No height inside, no 60.
export const Thumb: React.FC = () => {
  const g = mk(8.2, { u: 26, X0: 80, Y0: 290 });
  const t = (x: number, y: number, str: string, col: string, size = 60) => (
    <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={col} paintOrder="stroke" stroke="#fff" strokeWidth={10}>{str}</text>
  );
  const [f0, f1] = flatSeg(g), [s0, s1] = slantSeg(g);
  const c = rh(g);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Size of', <span key="w">the <span style={{ color: C.red }}>PATCH</span>?</span>]}>
      <svg viewBox="0 0 650 500" style={{ width: '100%', height: '100%' }}>
        <Strips g={g} id="thumb" clip={[10, 10, 630, 480]} r={30} ovFill="#c9c9c9" />
        <line x1={f0[0]} y1={f0[1]} x2={f1[0]} y2={f1[1]} stroke={C.ink} strokeWidth={6} strokeDasharray="12 8" />
        <line x1={s0[0]} y1={s0[1]} x2={s1[0]} y2={s1[1]} stroke={C.ink} strokeWidth={6} strokeDasharray="12 8" />
        {t(f0[0] + 36, (f0[1] + f1[1]) / 2, '6', C.ink)}
        {t((s0[0] + s1[0]) / 2 - 36, (s0[1] + s1[1]) / 2, '6', C.ink)}
        {t((c[0][0] + c[1][0]) / 2, c[0][1] + 40, '10', C.ink)}
        {t((c[0][0] + c[2][0]) / 2, (c[0][1] + c[2][1]) / 2, '?', C.violet, 110)}
      </svg>
    </ThumbFrame>
  );
};
