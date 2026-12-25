import { useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import {
  AMBER, AnsChip, ArcAt, Chip, Fig, FULL, GF, GREEN, GZ, Lbl, MAIN, MiniCut, ORANGE, OK, PURP, Pinned, PX, R, RED, RightMark, Seg, SLUG, Tag,
  Ticks, TICK, VAR, VVIEW, ZOOM, geo, lerp, mixView, pulse, type V,
} from './parts';

export { SLUG };

const BLUEFILL = 'rgba(60,131,246,0.26)';
const LENS = 'rgba(249,115,22,0.62)';
const NO = -100;

// ---------- shared pieces ----------

const AwayLabels: React.FC<{ a: number; b: number; d: number; glow?: [number, number, number] }> = ({ a, b, d, glow = [0, 0, 0] }) => (
  <>
    <Lbl x={261} y={419} tex="\sqrt3" size={56 + 14 * glow[0]} op={a} color={glow[0] > 0.3 ? GREEN : C.ink} />
    <Lbl x={793} y={480} tex="1" size={56 + 14 * glow[1]} op={b} color={glow[1] > 0.3 ? PURP : C.ink} />
    <Lbl x={540} y={572} tex="2" size={56 + 14 * glow[2]} op={d} color={glow[2] > 0.3 ? C.red : C.ink} />
  </>
);

const CH = ['2\\pi', '13\\pi/6', '11\\pi/6+\\sqrt3', '13\\pi/6+\\sqrt3/2', '13\\pi/6+\\sqrt3'];

const MoreLess: React.FC<{ start: number; y: number; tick?: number; end?: number }> = ({ start, y, tick, end }) => {
  const f = useCurrentFrame();
  const t = tick == null ? 0 : ease(f, tick, 12);
  return (
    <>
      <Chip x={PX} y={y} start={start} end={end} color={t > 0 ? OK : C.line} w={640} bg={t > 0 ? 'rgba(33,196,93,0.14)' : C.card}>
        <span>more than</span><Tex tex="2\pi" size={56} />{t > 0 && <span style={{ color: OK, marginLeft: 12, opacity: t }}>✓</span>}
      </Chip>
      <Chip x={PX} y={y + 135} start={start + 6} end={end} color={C.line} w={640}>
        <span>less than</span><Tex tex="2\pi" size={56} />
      </Chip>
    </>
  );
};

const SmallChoices: React.FC<{ y: number }> = ({ y }) => (
  <div style={{ position: 'absolute', left: PX - 20, top: y, width: 900, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
    {CH.map((c, i) => (
      <div key={i} style={{ background: C.card, borderRadius: 18, padding: '4px 14px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ color: C.muted, fontSize: 30 }}>{'ABCDE'[i]}</span>
        <Tex tex={c} size={48} />
      </div>
    ))}
  </div>
);

// ---------- intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const lift = ease(f, l(0, 0.4), 36);
  return (
    <>
      <Fig v={FULL} L={{ regionOp: 1, lensOp: 1 - lift, lensColor: 'rgba(245,158,11,0.30)', lensDy: -90 * lift, dots: 1 }} />
      <MoreLess start={l(1, 0.4)} y={300} />
      <Tag x={PX + 250} y={570} start={l(1, 0.7)} size={110} color={C.muted}>?</Tag>
    </>
  );
};

// ---------- question ----------

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const a = ease(f, l(0, 0.2), 20), b = ease(f, l(0, 0.5), 16), d = ease(f, l(0, 0.78), 14);
  const fill = ease(f, l(1, 0.45), 16);
  const beat = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - l(1, 0.75)) / 24)));
  const lit = [l(2, 0.05), l(2, 0.5), l(3, 0.1), l(4, 0.1), l(5, 0.1)];
  return (
    <>
      <Fig v={FULL} L={{ awayA: a, awayB: b, dashAB: d, dots: 1, regionOp: fill * (1 + 0.5 * beat), trace: ease(f, l(1, 0.5), 30) * (1 - ease(f, l(1, 0.95), 10)) }} html={() => <AwayLabels a={a} b={b} d={d} />} />
      <div style={{ position: 'absolute', left: PX - 20, top: 110, width: 890, background: C.card, borderRadius: 28, padding: '14px 30px', fontSize: 38, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.07)' }}>
        What is the area of the region inside the larger circle but outside the smaller circle?
      </div>
      {CH.map((c, i) => {
        const t = ease(f, lit[i], 10);
        return (
          <div key={i} style={{ position: 'absolute', left: PX - 20, top: 290 + i * 104, width: 890, height: 90, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', background: t > 0.5 ? 'rgba(12,194,129,0.12)' : C.card, border: `5px solid ${t > 0.5 ? GREEN : 'transparent'}`, borderRadius: 22, opacity: 0.45 + 0.55 * t, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 36, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={50} />
          </div>
        );
      })}
    </>
  );
};

// ---------- asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const p = (a: number, b: number) => pulse(f, a, b);
  const g: [number, number, number] = [p(l(0, 0.05), l(0, 0.3)), p(l(0, 0.33), l(0, 0.6)), p(l(0, 0.63), l(0, 0.95))];
  return (
    <>
      <Fig v={FULL} L={{ awayA: 1, awayB: 1, dashAB: 1, dots: 1, regionOp: 1, bigGlow: g[0], smGlow: g[1], trace: ease(f, l(1, 0.1), 50) }} html={() => <AwayLabels a={1} b={1} d={1} glow={g} />} />
      <Chip x={PX} y={200} start={l(0, 0.1)} color={GREEN}><Tex tex="\text{radii }\sqrt3\text{ and }1" size={50} /></Chip>
      <Chip x={PX} y={330} start={l(0, 0.4)} color={C.red}><Tex tex="\text{centers }2\text{ apart}" size={50} /></Chip>
      <Chip x={PX} y={500} start={l(1, 0.4)} color={AMBER} bg="rgba(245,158,11,0.16)"><Tex tex="\text{Area}=\;?" size={58} /></Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig v={FULL} L={{ awayA: 1, awayB: 1, dashAB: 1, dots: 1, regionOp: 1 }} html={() => <AwayLabels a={1} b={1} d={1} />} />
    <Countdown scene={scene} seconds={5} x={1420} y={330} tick={TICK} />
    <SmallChoices y={630} />
  </>
);

// ---------- solution 1 ----------

const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const out = ease(f, l(0, 0.1), 20) * (1 - ease(f, l(1, 0), 14));
  const lens = ease(f, l(1, 0.2), 16);
  const glow = pulse(f, l(2, 0.05), l(2, 0.5));
  const { A, B } = GF;
  void A; void B;
  return (
    <>
      <Fig v={FULL} L={{ regionOp: 0.6, outOp: out, lensOp: lens, bigGlow: glow, dots: 1 }}
        svg={() => (
          <>
            <Seg a={[598, 232]} b={[598, 470]} p={lens} color={ORANGE} w={6} />
            <Seg a={[770, 318]} b={[770, 420]} p={out} color={RED} w={7} />
          </>
        )}
        html={() => (
          <>
            <Lbl x={598} y={192} tex="\text{lens}" size={58} color={ORANGE} op={lens} />
            <Lbl x={770} y={282} tex="\text{outside}" size={50} color={RED} op={out} />
          </>
        )} />
      <R y={300} tex="\pi(\sqrt3)^2=3\pi" size={62} start={l(2, 0.45)} />
      <Pinned start={l(3, 0.1)} />
    </>
  );
};

const Triangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const { A, B, P, Q } = GF;
  const B2: V = [2 * P[0] - B[0], 2 * P[1] - B[1]];
  const away = 1 - ease(f, l(0, 0.05), 14);
  const toP = ease(f, l(0, 0.15), 30);
  const flip = ease(f, l(2, 0.25), 50);
  const s1 = 1 - 2 * flip;
  const Bm: V = [P[0] + s1 * (B[0] - P[0]), P[1] + s1 * (B[1] - P[1])];
  const gone = 1 - ease(f, l(4, 0), 14); // the flipped copy
  const fl = ease(f, l(2, 0.05), 6) * gone;
  const eq = ease(f, l(2, 0.65), 12) * gone;
  const mir = ease(f, l(4, 0.35), 40);
  const s2 = 1 - 2 * mir;
  const Pm: V = [P[0], A[1] + s2 * (P[1] - A[1])];
  const l3 = ease(f, l(3, 0.05), 12);
  const split = ease(f, l(3, 0.6), 12);
  const a60 = l3 * (1 - split) * gone;
  const l5 = ease(f, l(5, 0.05), 12);
  const hl = pulse(f, l(3, 0.35), l(3, 0.62));
  const circ = (1 - 0.75 * ease(f, l(2, 0), 14));
  const old = 1 - l5; // 30/60 labels give way to the joined arcs
  return (
    <>
      <Fig v={FULL} L={{ awayA: away, awayB: away, ab: ease(f, l(0, 0.2), 14), toP, triOp: ease(f, l(0, 0.5), 20), toQ: ease(f, l(4, 0.7), 14), circOp: circ }}
        svg={() => (
          <>
            {fl > 0 && <polygon points={`${A} ${P} ${Bm}`} fill={BLUEFILL} opacity={fl} />}
            {eq > 0 && <polygon points={`${A} ${B} ${B2}`} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" opacity={eq} />}
            {mir > 0 && <polygon points={`${A} ${Pm} ${B}`} fill={BLUEFILL} opacity={Math.min(1, mir * 4) * 0.8} />}
            <RightMark at={P} to1={A} to2={B} op={ease(f, l(1, 0.7), 10)} />
            <RightMark at={P} to1={A} to2={B2} op={ease(f, l(2, 0.7), 10) * gone} />
            <Ticks a={A} b={B} op={ease(f, l(2, 0.85), 10)} />
            <Ticks a={A} b={B2} op={ease(f, l(2, 0.85), 10) * gone} />
            <Ticks a={B} b={B2} op={ease(f, l(2, 0.85), 10) * gone} />
            <Seg a={A} b={P} p={1} color={ORANGE} w={13} op={hl * gone} />
            <ArcAt c={A} r={80} a0={-30} a1={30} color={GREEN} w={10} op={l5} />
            <ArcAt c={B} r={70} a0={120} a1={240} color={PURP} w={10} op={l5} />
          </>
        )}
        html={() => (
          <>
            <Lbl x={472} y={392} tex="\sqrt3" op={ease(f, l(0, 0.5), 10) * (1 - split)} />
            <Lbl x={735} y={445} tex="1" op={ease(f, l(0, 0.55), 10)} />
            <Lbl x={540} y={572} tex="2" op={ease(f, l(0, 0.6), 10) * (1 - ease(f, l(4, 0.3), 10))} />
            <Lbl x={440} y={320} tex="2" op={eq} />
            <Lbl x={775} y={320} tex="1+1=2" size={48} op={eq} />
            <Lbl x={458} y={465} tex="60^\circ" size={44} op={a60} />
            <Lbl x={640} y={466} tex="60^\circ" size={44} op={l3 * old * gone} />
            <Lbl x={540} y={308} tex="60^\circ" size={44} op={l3 * gone} />
            <Lbl x={518} y={476} tex="30^\circ" size={42} op={split * old} />
            <Lbl x={476} y={411} tex="30^\circ" size={42} op={split * old * gone} />
            <Lbl x={518} y={546} tex="30^\circ" size={42} op={ease(f, l(4, 0.8), 10) * old} />
            <Lbl x={640} y={554} tex="60^\circ" size={44} op={ease(f, l(4, 0.8), 10) * old} />
            <Lbl x={300} y={510} tex="60^\circ" size={46} color={GREEN} op={l5} />
            <Lbl x={782} y={510} tex="120^\circ" size={46} color={PURP} op={l5} />
          </>
        )} />
      <Pinned start={NO} />
      <R y={270} tex="1^2+(\sqrt3)^2=1+3=4=2^2" size={54} start={l(1, 0.2)} />
      <Tag x={PX} y={375} start={l(2, 0.1)} size={44}>flip over the √3 side</Tag>
      <Tag x={PX} y={445} start={l(3, 0.1)} size={44} color={C.primary}>equal sides, so 60° corners</Tag>
      <R y={560} tex="30^\circ+30^\circ=60^\circ" size={56} start={l(5, 0.2)} color="#0a6e4a" />
      <R y={650} tex="60^\circ+60^\circ=120^\circ" size={56} start={l(5, 0.55)} color="#5b3fd9" />
    </>
  );
};

const MiniShapes: React.FC<{ start: number[] }> = ({ start }) => {
  const f = useCurrentFrame();
  const U = 90, oy = 470;
  const gs = [geo(MAIN, { ox: 990, oy, U }), geo(MAIN, { ox: 1135, oy, U }), geo(MAIN, { ox: 1395, oy, U }), geo(MAIN, { ox: 1565, oy, U })];
  const sh: [string, string, string][] = [
    [gs[0].bigSl, 'rgba(12,194,129,0.55)', GREEN],
    [gs[1].smSl, 'rgba(123,97,255,0.55)', PURP],
    [gs[2].kite, 'rgba(51,51,51,0.10)', C.ink],
    [gs[3].lens, LENS, ORANGE],
  ];
  const sign = [['+', 1180], ['=', 1352], ['+', 1612]] as const;
  return (
    <>
      <Stage>
        {sh.map(([d, fill, st], i) => <path key={i} d={d} fill={fill} stroke={st} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, start[i], 12)} />)}
      </Stage>
      {sign.map(([t, x], i) => <Lbl key={i} x={x} y={oy} tex={t === '+' ? '+' : '='} size={64} op={ease(f, start[i + 1], 10)} halo={false} />)}
      <Tag x={975} y={580} start={start[0] + 4} size={36} color="#0a6e4a" w={170}>60° slice</Tag>
      <Tag x={1200} y={580} start={start[1] + 4} size={36} color="#5b3fd9" w={190}>120° slice</Tag>
      <Tag x={1448} y={580} start={start[2] + 4} size={40} w={170}>kite</Tag>
      <Tag x={1648} y={580} start={start[3] + 4} size={40} color={ORANGE} w={170}>lens</Tag>
    </>
  );
};

const Slices: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const zoom = ease(f, l(3, 0), 24);
  const v = mixView(FULL, ZOOM, zoom);
  const slide = ease(f, l(3, 0.15), 40);
  const g0 = ease(f, l(0, 0.15), 20), p0 = ease(f, l(0, 0.55), 20);
  const bigOp = f < l(3, 0) ? (f < l(1, 0) ? g0 * 0.55 : f < l(2, 0) ? 1 : 0.2 * 1) : 0.8;
  const smOp = f < l(3, 0) ? (f < l(1, 0) ? p0 * 0.55 : f < l(2, 0) ? 0.18 : 1) : 0.8;
  const kite = ease(f, l(3, 0.38), 36);
  const lensO = ease(f, l(3, 0.66), 16);
  const rowsEnd = l(3, 0);
  return (
    <>
      <Fig v={v} L={{ bigSlOp: bigOp, smSlOp: smOp, bigDx: -60 * (1 - slide) * zoom, smDx: 60 * (1 - slide) * zoom, kiteP: kite, kiteFill: kite * 0.7, circOp: 0.6, awayA: 0, dots: 0 }}
        svg={(g) => <path d={g.lens} fill={LENS} opacity={lensO} />}
        html={(g) => <Lbl x={g.px(1.366, 0)[0]} y={g.px(1.366, 0)[1]} tex="\times2" size={64} color={ORANGE} op={lensO} />} />
      <Pinned start={NO} />
      <MiniCut cx={1060} cy={345} r={68} n={6} color={GREEN} start={l(1, 0.1)} end={rowsEnd} />
      <R x={1170} y={300} tex="60^\circ/360^\circ=1/6" size={48} start={l(1, 0.3)} end={rowsEnd} />
      <R x={1170} y={380} tex="1/6\times3\pi=\pi/2" size={54} start={l(1, 0.6)} end={rowsEnd} color="#0a6e4a" />
      <MiniCut cx={1060} cy={585} r={68} n={3} color={PURP} start={l(2, 0.1)} end={rowsEnd} />
      <R x={1170} y={480} tex="120^\circ/360^\circ=1/3" size={48} start={l(2, 0.3)} end={rowsEnd} />
      <R x={1170} y={550} tex="\pi\times1^2=\pi" size={48} start={l(2, 0.5)} end={rowsEnd} />
      <R x={1170} y={620} tex="1/3\times\pi=\pi/3" size={54} start={l(2, 0.7)} end={rowsEnd} color="#5b3fd9" />
      {f >= l(4, 0) - 6 && <MiniShapes start={[l(4, 0.05), l(4, 0.25), l(4, 0.4), l(4, 0.6)]} />}
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const e6 = ease(f, l(6, 0), 20);
  const v = mixView(ZOOM, FULL, ease(f, l(6, 0), 26));
  const gap = 8 * ease(f, l(0, 0.15), 12) * (1 - ease(f, l(1, 0.2), 14));
  const lensO = ease(f, l(2, 0), 14);
  const jy = (g: ReturnType<typeof geo>) => g.px(0, 0)[1];
  void jy;
  const e4 = l(4, 0);
  return (
    <>
      <Fig v={v} L={{ kiteFill: 1 - e6, kiteP: 1 - e6, kiteGap: gap, circOp: 0.6 + 0.4 * e6, lensOp: lensO * (1 - e6) }}
        svg={(g) => (
          <>
            <path d={g.region} fill={AMBER} opacity={0.85 * e6} />
            <circle cx={g.A[0]} cy={g.A[1]} r={g.R} fill="none" stroke={GREEN} strokeWidth={7} opacity={e6} />
            <circle cx={g.B[0]} cy={g.B[1]} r={g.r} fill={C.bg} stroke={PURP} strokeWidth={7} opacity={e6 * ease(f, l(6, 0.2), 10)} />
            <RightMark at={[g.P[0], g.P[1] - gap]} to1={g.A} to2={g.B} size={30} op={ease(f, l(0, 0.5), 10) * (1 - e6)} />
          </>
        )}
        html={(g) => (
          <>
            <Lbl x={g.px(0.75, 0.52)[0] - 28} y={g.px(0.75, 0.52)[1] - 40} tex="\sqrt3" op={ease(f, l(0, 0.3), 10) * (1 - e6)} />
            <Lbl x={g.px(1.75, 0.43)[0] + 38} y={g.px(1.75, 0.43)[1] - 18} tex="1" op={ease(f, l(0, 0.35), 10) * (1 - e6)} />
          </>
        )} />
      <Pinned start={NO} />
      <R y={265} tex="\tfrac12\times1\times\sqrt3=\dfrac{\sqrt3}{2}" size={52} start={l(0, 0.4)} end={l(2, 0)} />
      <R y={400} tex="2\times\dfrac{\sqrt3}{2}=\sqrt3" size={52} start={l(1, 0.3)} end={l(2, 0)} />
      <R y={265} tex="\text{lens}=\dfrac{\pi}{2}+\dfrac{\pi}{3}-\sqrt3" size={50} start={l(2, 0.3)} end={e4} />
      <R y={400} tex="\dfrac{3\pi}{6}+\dfrac{2\pi}{6}=\dfrac{5\pi}{6}" size={50} start={l(3, 0.2)} end={e4} />
      <R y={535} tex="\text{lens}=\dfrac{5\pi}{6}-\sqrt3" size={52} start={l(3, 0.6)} end={e4} color={ORANGE} />
      <R y={268} tex="3\pi-\left(\dfrac{5\pi}{6}\textcolor{#ef4343}{-\sqrt3}\right)" size={54} start={l(4, 0.1) + 6} end={l(6, 0)} />
      <R y={430} tex="=3\pi-\dfrac{5\pi}{6}\textcolor{#21c45d}{+\sqrt3}" size={54} start={l(4, 0.62)} end={l(6, 0)} />
      <R x={1540} y={430} tex="3\pi=\dfrac{18\pi}{6}" size={50} start={l(5, 0.1)} end={l(6, 0)} />
      <R y={600} tex="\dfrac{18\pi}{6}-\dfrac{5\pi}{6}=\dfrac{13\pi}{6}" size={54} start={l(5, 0.45)} end={l(6, 0)} color="#0e8a45" />
      <AnsChip x={PX + 20} y={330} start={l(6, 0.45)} chime={l(6, 1)} tex="13\pi/6+\sqrt3" />
    </>
  );
};

// ---------- solution 2 ----------

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const v = mixView(FULL, ZOOM, ease(f, l(2, 0.3), 30));
  const slideOut = ease(f, l(2, 0.78), 22) * (1 - ease(f, l(3, 0.1), 30));
  const smIn = ease(f, l(2, 0.62), 10);
  const kite = ease(f, l(2, 0.5), 22);
  const rm = pulse(f, l(3, 0.55), l(3, 0.85));
  const ext = ease(f, l(4, 0.1), 24);
  const touch = pulse(f, l(4, 0.4), l(4, 0.95));
  const end7 = l(7, 0);
  const dirAP: V = [GZ.P[0] - GZ.A[0], GZ.P[1] - GZ.A[1]];
  const dn = Math.hypot(dirAP[0], dirAP[1]);
  const ex = 70 * ext;
  return (
    <>
      <Fig v={v} L={{ regionOp: f < l(1, 0.3) ? 1 : 0.4 * (1 - ease(f, l(2, 0.3), 20)), big300Op: ease(f, l(1, 0.3), 20) * (1 - ease(f, l(2, 0.3), 20)), pointyOp: ease(f, l(2, 0.05), 16), kiteP: kite, smSlOp: smIn, smDx: 100 * slideOut, smGlow: touch, dots: 0 }}
        svg={(g) => (
          <>
            <RightMark at={g.P} to1={g.A} to2={g.B} size={28} op={rm * 0.9 + (f >= l(3, 0.5) ? 0.1 : 0)} color={C.red} />
            <RightMark at={g.Q} to1={g.A} to2={g.B} size={28} op={rm * 0.9 + (f >= l(3, 0.5) ? 0.1 : 0)} color={C.red} />
            {ext > 0 && (
              <>
                <line x1={g.P[0]} y1={g.P[1]} x2={g.P[0] + (dirAP[0] / dn) * ex} y2={g.P[1] + (dirAP[1] / dn) * ex} stroke={GREEN} strokeWidth={9} strokeLinecap="round" />
                <line x1={g.Q[0]} y1={g.Q[1]} x2={g.Q[0] + (dirAP[0] / dn) * ex} y2={g.Q[1] - (dirAP[1] / dn) * ex} stroke={GREEN} strokeWidth={9} strokeLinecap="round" />
                <circle cx={g.P[0]} cy={g.P[1]} r={12 + 16 * touch} fill="none" stroke={RED} strokeWidth={6} opacity={ext} />
                <circle cx={g.Q[0]} cy={g.Q[1]} r={12 + 16 * touch} fill="none" stroke={RED} strokeWidth={6} opacity={ext} />
              </>
            )}
          </>
        )} />
      <Chip x={PX} y={125} start={l(0, 0.1)} end={l(7, 0)} color={PURP}>Skip the lens</Chip>
      <R y={260} tex="\dfrac56\times3\pi=\dfrac{15\pi}{6}=\dfrac{5\pi}{2}" size={54} start={l(1, 0.5)} end={end7} />
      <R y={400} tex="\text{kite}-\text{small slice}" size={50} start={l(2, 0.5)} end={l(5, 0)} color={ORANGE} />
      <Tag x={PX} y={490} start={l(4, 0.3)} end={l(5, 0)} size={44} color={RED}>touches the small circle at one point</Tag>
      <R y={420} tex="\text{kite}=\sqrt3" size={52} start={l(5, 0.1)} end={l(6, 0)} />
      <R y={495} tex="\text{small slice}=\dfrac{\pi}{3}" size={52} start={l(5, 0.4)} end={l(6, 0)} color={PURP} />
      <R y={620} tex="\text{pointy piece}=\sqrt3-\dfrac{\pi}{3}" size={52} start={l(5, 0.7)} end={l(6, 0)} color={ORANGE} />
      <R y={420} tex="\dfrac{5\pi}{2}-\dfrac{\pi}{3}=\dfrac{15\pi}{6}-\dfrac{2\pi}{6}=\dfrac{13\pi}{6}" size={46} start={l(6, 0.15)} end={end7} />
      <R y={570} tex="\dfrac{13\pi}{6}+\sqrt3\;\checkmark" size={64} start={l(6, 0.65)} end={end7} color="#0e8a45" />
      <Chip x={PX} y={280} w={880} start={l(7, 0.1)} color={GREEN} size={44}>Any crossing circles: two slices − kite</Chip>
      <Chip x={PX} y={450} w={880} start={l(7, 0.5)} color={ORANGE} size={44}>Radii meet at 90°: skip the lens</Chip>
    </>
  );
};

// ---------- traps ----------

const Badge: React.FC<{ letter: string; start: number; end: number }> = ({ letter, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: PX, top: 130, width: 100, height: 100, borderRadius: '50%', background: RED, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>{letter}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number) => [l(i, 0), i + 1 < scene.lines.length ? l(i + 1, 0) : scene.frames] as const;
  const on = (i: number) => { const [a, b] = w(i); return ease(f, a, 10) * (1 - ease(f, b - 6, 8)); };
  return (
    <>
      <Fig v={FULL} L={{ regionOp: 0.5, outOp: on(0), bigSlOp: on(2) + on(4), smSlOp: on(2) + on(4), triOp: on(3), dots: 0 }}
        svg={(g) => <path d={`M ${g.A.join(' ')} L ${g.P.join(' ')} L ${g.B.join(' ')} Z`} fill="rgba(245,158,11,0.75)" opacity={on(3)} />}
        html={() => (
          <>
            <Lbl x={300} y={510} tex="60^\circ" size={46} color={GREEN} op={on(4)} />
            <Lbl x={782} y={510} tex="120^\circ" size={46} color={PURP} op={on(4)} />
          </>
        )} />
      <Badge letter="A" start={l(0, 0)} end={l(1, 0)} />
      <R y={260} tex="3\pi-\pi=2\pi" size={62} start={l(0, 0.25)} end={l(1, 0)} />
      <Tag x={PX} y={380} start={l(0, 0.55)} end={l(1, 0)} size={44} color={RED} w={880}>never inside the big circle</Tag>
      <MoreLess start={l(1, 0.15)} y={200} tick={l(1, 0.6)} end={l(2, 0)} />
      <Tag x={PX} y={500} start={l(1, 0.7)} end={l(2, 0)} size={42} color="#0e8a45" w={880}>the bite is less than the whole small circle</Tag>
      <Badge letter="B" start={l(2, 0)} end={l(3, 0)} />
      <R y={260} tex="3\pi-\dfrac{\pi}{2}-\dfrac{\pi}{3}=\dfrac{13\pi}{6}" size={54} start={l(2, 0.25)} end={l(3, 0)} />
      <R y={390} tex="\text{missing: }+\sqrt3" size={56} start={l(2, 0.6)} end={l(3, 0)} color={RED} />
      <Badge letter="D" start={l(3, 0)} end={l(4, 0)} />
      <R y={260} tex="3\pi-\dfrac{5\pi}{6}+\dfrac{\sqrt3}{2}=\dfrac{13\pi}{6}+\dfrac{\sqrt3}{2}" size={52} start={l(3, 0.2)} end={l(4, 0)} />
      <Tag x={PX} y={430} start={l(3, 0.5)} end={l(4, 0)} size={44} color={RED} w={880}>only half the kite</Tag>
      <Badge letter="C" start={l(4, 0)} end={scene.frames} />
      <R y={240} tex="\dfrac13\times3\pi=\pi,\;\dfrac16\times\pi=\dfrac{\pi}{6}" size={44} start={l(4, 0.1)} />
      <R y={375} tex="3\pi-\left(\pi+\dfrac{\pi}{6}-\sqrt3\right)" size={48} start={l(4, 0.4)} />
      <R y={505} tex="=3\pi-\dfrac{7\pi}{6}+\sqrt3=\dfrac{11\pi}{6}+\sqrt3" size={44} start={l(4, 0.65)} />
      <Tag x={PX} y={650} start={l(4, 0.82)} size={42} color={RED} w={880}>swapped: but the big circle has the narrow 60° slice</Tag>
    </>
  );
};

// ---------- variant ----------

const VLabels: React.FC<{ a: number; b: number; d: number }> = ({ a, b, d }) => (
  <>
    <Lbl x={222} y={440} tex="2" size={56} op={a} />
    <Lbl x={742} y={457} tex="2" size={56} op={b} />
    <Lbl x={476} y={575} tex="2\sqrt2" size={56} op={d} />
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const a = ease(f, l(0, 0.3), 16), b = ease(f, l(0, 0.5), 16), d = ease(f, l(0, 0.75), 14);
  return (
    <>
      <Fig s={VAR} v={VVIEW} L={{ awayA: a, awayB: b, dashAB: d, dots: 1, regionOp: ease(f, l(1, 0.4), 16), trace: ease(f, l(1, 0.5), 40) }} html={() => <VLabels a={a} b={b} d={d} />} />
      <div style={{ position: 'absolute', left: PX - 20, top: 130, width: 890, background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: 44, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', opacity: ease(f, 0, 10) }}>
        Both circles have radius 2, and the centers are 2√2 apart. What is the area inside the left circle but outside the right circle?
      </div>
      <Chip x={PX} y={470} start={l(1, 0.4)} color={AMBER} bg="rgba(245,158,11,0.16)"><Tex tex="\text{Area}=\;?" size={58} /></Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig s={VAR} v={VVIEW} L={{ awayA: 1, awayB: 1, dashAB: 1, dots: 1, regionOp: 1 }} html={() => <VLabels a={1} b={1} d={1} />} />
    <Chip x={PX} y={130} start={0} color={AMBER} bg="rgba(245,158,11,0.16)" size={44}>Left circle but outside the right:</Chip>
    <Chip x={PX + 330} y={225} start={4} color={AMBER} bg="rgba(245,158,11,0.16)"><Tex tex="\text{Area}=\;?" size={54} /></Chip>
    <Countdown scene={scene} seconds={5} x={1420} y={620} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = geo(VAR, VVIEW);
  const { A, B, P, Q } = g;
  const away = 1 - ease(f, l(0, 0.05), 14);
  const l2 = l(2, 0);
  const sq = ease(f, l(2, 0.5), 24);
  const lensO = ease(f, l(3, 0.15), 16);
  const arcs = ease(f, l(1, 0.7), 12);
  const e4 = ease(f, l(4, 0), 12);
  return (
    <>
      <Fig s={VAR} v={VVIEW} L={{ awayA: away, awayB: away, ab: ease(f, l(0, 0.1), 14) * (1 - e4), toP: ease(f, l(0, 0.15), 30) * (1 - e4), toQ: ease(f, l(1, 0.35), 20) * (1 - e4), triOp: ease(f, l(0, 0.5), 20) * (1 - e4), bigSlOp: 0.75 * ease(f, l(2, 0.05), 14) * (1 - e4), smSlOp: 0.75 * ease(f, l(2, 0.2), 14) * (1 - e4), kiteP: sq * (1 - e4), regionOp: ease(f, l(4, 0.1), 16), circOp: 1 }}
        svg={() => (
          <>
            <path d={g.lens} fill={LENS} opacity={lensO * (1 - ease(f, l(4, 0), 10))} />
            <RightMark at={P} to1={A} to2={B} op={ease(f, l(0, 0.75), 10) * (1 - e4)} />
            <ArcAt c={A} r={72} a0={-45} a1={45} color={GREEN} w={9} op={arcs * (1 - e4)} />
            <ArcAt c={B} r={72} a0={135} a1={225} color={PURP} w={9} op={arcs * (1 - e4)} />
            <Ticks a={A} b={P} op={sq * (1 - e4)} /><Ticks a={P} b={B} op={sq * (1 - e4)} /><Ticks a={B} b={Q} op={sq * (1 - e4)} /><Ticks a={Q} b={A} op={sq * (1 - e4)} />
          </>
        )}
        html={() => (
          <>
            <Lbl x={330} y={430} tex="2" size={48} op={ease(f, l(0, 0.35), 10) * (1 - ease(f, l(1, 0), 10))} />
            <Lbl x={620} y={430} tex="2" size={48} op={ease(f, l(0, 0.35), 10) * (1 - ease(f, l(1, 0), 10))} />
            <Lbl x={475} y={565} tex="2\sqrt2" size={48} op={ease(f, l(0, 0.55), 10) * (1 - ease(f, l(1, 0), 10))} />
            <Lbl x={403} y={474} tex="45^\circ" size={40} op={ease(f, l(1, 0.1), 10) * (1 - arcs)} />
            <Lbl x={548} y={474} tex="45^\circ" size={40} op={ease(f, l(1, 0.1), 10) * (1 - arcs)} />
            <Lbl x={403} y={548} tex="45^\circ" size={40} op={ease(f, l(1, 0.4), 10) * (1 - arcs)} />
            <Lbl x={548} y={548} tex="45^\circ" size={40} op={ease(f, l(1, 0.4), 10) * (1 - arcs)} />
            <Lbl x={252} y={510} tex="90^\circ" size={40} color={GREEN} op={arcs * (1 - e4)} />
            <Lbl x={700} y={510} tex="90^\circ" size={40} color={PURP} op={arcs * (1 - e4)} />
          </>
        )} />
      <R y={150} tex="2^2+2^2=8" size={52} start={l(0, 0.3)} end={l2} />
      <R y={240} tex="(2\sqrt2)^2=8" size={52} start={l(0, 0.55)} end={l2} />
      <R y={340} tex="45^\circ+45^\circ=90^\circ" size={52} start={l(1, 0.6)} end={l2} />
      <R y={150} tex="\pi\times2^2=4\pi" size={52} start={l(2, 0.05)} end={l(4, 0)} />
      <R y={255} tex="\dfrac14\times4\pi=\pi" size={52} start={l(2, 0.3)} end={l(4, 0)} />
      <R y={395} tex="2\times2=4" size={52} start={l(2, 0.72)} end={l(4, 0)} />
      <R y={500} tex="\pi+\pi-4=2\pi-4" size={54} start={l(3, 0.3)} end={l(4, 0)} color={ORANGE} />
      <R y={190} tex="4\pi-(2\pi-4)=2\pi+4" size={58} start={l(4, 0.1)} />
      <AnsChip x={PX + 120} y={380} start={l(4, 0.35)} chime={l(4, 1)} tex="2\pi+4" letter="" />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const slide = ease(f, l(0, 0.1), 40);
  const kite = ease(f, l(0, 0.45), 30);
  const lensO = ease(f, l(0, 0.6), 16);
  return (
    <>
      <Fig v={ZOOM} L={{ bigSlOp: 0.8, smSlOp: 0.8, bigDx: -60 * (1 - slide), smDx: 60 * (1 - slide), kiteP: kite, kiteFill: kite * 0.7, circOp: 0.6 }}
        svg={(g) => <path d={g.lens} fill={LENS} opacity={lensO} />} />
      <R y={330} tex="\text{overlap}=\text{two slices}-\text{kite}" size={60} start={l(0, 0.6)} />
      <SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-plan': Plan,
  'sol1-triangle': Triangle,
  'sol1-slices': Slices,
  'sol1-finish': Finish,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): amber region with dark outline, white small circle with purple outline, √3 and 1, a big red "?" left of the center. No answer.
export const Thumb: React.FC = () => {
  const g = geo(MAIN, { ox: 250, oy: 250, U: 125 });
  const lab = (x: number, y: number, t: string, col: string) => (
    <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={64} textAnchor="middle" dominantBaseline="central" fill={col} paintOrder="stroke" stroke="#fff" strokeWidth={12}>{t}</text>
  );
  const ea: V = [g.A[0] - 0.5 * g.R, g.A[1] - 0.866 * g.R];
  const eb: V = [g.B[0] + 0.6 * g.r, g.B[1] - 0.8 * g.r];
  void clamp; void lerp;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['What’s', <span key="w" style={{ color: C.red }}>left?</span>]}>
      <svg viewBox="0 0 650 500" style={{ width: '100%', height: '100%' }}>
        <circle cx={g.A[0]} cy={g.A[1]} r={g.R} fill="rgba(245,158,11,0.75)" stroke={C.ink} strokeWidth={11} />
        <circle cx={g.B[0]} cy={g.B[1]} r={g.r} fill="#fff" stroke={PURP} strokeWidth={13} />
        <line x1={g.A[0]} y1={g.A[1]} x2={ea[0]} y2={ea[1]} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        <line x1={g.B[0]} y1={g.B[1]} x2={eb[0]} y2={eb[1]} stroke={PURP} strokeWidth={7} strokeLinecap="round" />
        {lab((g.A[0] + ea[0]) / 2 + 52, (g.A[1] + ea[1]) / 2 - 4, '√3', C.ink)}
        {lab((g.B[0] + eb[0]) / 2 + 36, (g.B[1] + eb[1]) / 2 + 18, '1', PURP)}
        <text x={120} y={322} fontFamily={NUNITO} fontWeight={900} fontSize={190} textAnchor="middle" dominantBaseline="central" fill={C.red} paintOrder="stroke" stroke="#fff" strokeWidth={10}>?</text>
      </svg>
    </ThumbFrame>
  );
};
