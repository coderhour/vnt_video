import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import {
  ArcAt, BLUE, Chip, CHIME, Dot, FLIP, FULL, Fig, GRAY, GREEN, Lbl, MAIN, ORANGE, OK, Poly, PTU, PURP, PX, R, R3, RED, RightMark, Seg, SLUG,
  Tag, Ticks, TICK, VAR, VV, ZOOM, geo, lerp, mid, pulse, type G, type V,
} from './parts';

export { SLUG };

const NO = 1e9;
const CH = ['49\\sqrt3/4', '49\\sqrt3/2', '147\\sqrt3/4', '49\\sqrt3', '147\\sqrt3/2'];
const TINT_S = 'rgba(245,158,11,0.38)';
const TINT_B = 'rgba(60,131,246,0.26)';
const EQ = 'rgba(60,131,246,0.30)';
const PIECE = 'rgba(12,194,129,0.38)';
const THIN = 'rgba(245,158,11,0.42)';
const REDF = 'rgba(239,67,67,0.30)';

const GF = geo(MAIN, FULL);
const GL = geo(MAIN, FLIP);
const GZ = geo(MAIN, ZOOM);
const GV = geo(VAR, VV);
const sc = (a: V, k: number, about: V): V => [about[0] + (a[0] - about[0]) * k, about[1] + (a[1] - about[1]) * k];
const polar = (c: V, deg: number, d: number): V => [c[0] + d * Math.cos((deg * Math.PI) / 180), c[1] + d * Math.sin((deg * Math.PI) / 180)];

// ---------- shared pieces ----------

/** Bank-style radii drawn straight up from the centres, plus the segment between the centres. */
const upSvg = (g: G, a: number, b: number, d: number, op = 1) => (
  <>
    <Seg a={g.C} b={[g.C[0], g.C[1] - g.r]} p={a} color={PURP} w={9} op={op} />
    <Seg a={g.O} b={[g.O[0], g.O[1] - g.R]} p={b} color={GREEN} w={9} op={op} />
    <Seg a={g.C} b={g.O} p={d} color={GRAY} w={6} dash="14 12" />
    <Dot at={g.C} color={PURP} op={d > 0 ? 1 : 0} />
    <Dot at={g.O} color={GREEN} op={d > 0 ? 1 : 0} />
  </>
);
const upHtml = (g: G, a: number, b: number, d: number, nr: [string, string, string], op = 1, glow: [number, number, number] = [0, 0, 0]) => (
  <>
    <Lbl x={g.C[0] + 36} y={g.C[1] - g.r / 2} tex={nr[0]} op={a * op} size={52 + 14 * glow[0]} color={glow[0] > 0.3 ? PURP : C.ink} />
    <Lbl x={g.O[0] + 36} y={g.O[1] - g.R / 2} tex={nr[1]} op={b * op} size={52 + 14 * glow[1]} color={glow[1] > 0.3 ? GREEN : C.ink} />
    <Lbl x={mid(g.C, g.O)[0]} y={g.C[1] + 50} tex={nr[2]} op={d} size={52 + 14 * glow[2]} color={glow[2] > 0.3 ? RED : C.ink} />
  </>
);
const MAIN_NR: [string, string, string] = ['2', '7', '10'];

const AnsChip: React.FC<{ y: number; start: number; tex: string; w?: number }> = ({ y, start, tex, w = 640 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: PX, top: y, width: w, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, padding: '8px 30px', background: OK, color: '#fff', borderRadius: 999, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${0.8 + 0.2 * p})`, opacity: p, boxShadow: '0 14px 36px rgba(33,196,93,0.35)' }}>
          <span>Answer</span><Tex tex={tex} size={62} color="#fff" />
        </div>
      )}
    </>
  );
};

const SmallChoices: React.FC<{ y: number }> = ({ y }) => (
  <div style={{ position: 'absolute', left: PX, top: y, width: 900, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
    {CH.map((c, i) => (
      <div key={i} style={{ background: C.card, borderRadius: 18, padding: '4px 14px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ color: C.muted, fontSize: 30 }}>{'ABCDE'[i]}</span>
        <Tex tex={c} size={48} />
      </div>
    ))}
  </div>
);

const Blocks: React.FC<{ x: number; y: number; n: number; lit?: number[]; start: number; color: string; litColor?: string; litAt?: number; size?: number }> = ({ x, y, n, lit = [], start, color, litColor = GREEN, litAt = 0, size = 80 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 6 }}>
      {Array.from({ length: n }, (_, i) => {
        const p = ease(f, start + i * 4, 10);
        const on = lit.includes(i) ? ease(f, litAt + i * 4, 10) : 0;
        return <div key={i} style={{ width: size, height: 56, borderRadius: 10, background: on > 0.5 ? litColor : color, opacity: p, transform: `scaleX(${0.4 + 0.6 * p})`, transformOrigin: 'left' }} />;
      })}
    </div>
  );
};

// ---------- intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const sl = pulse(f, l(0, 0.1), l(0, 0.5));
  const up = pulse(f, l(0, 0.55), l(0, 0.95));
  const chip = (txt: string, y: number, st: number, col: string) => (
    <Chip y={y} start={st} color={col} w={560}><span style={{ margin: '0 auto' }}>{txt}</span></Chip>
  );
  return (
    <>
      <Fig v={FULL} fill={1} outline={1} pt={sl} tu={up} />
      {chip('slanted?', 250, l(1, 0.35), ORANGE)}
      {chip('upright?', 400, l(1, 0.5), PURP)}
      {chip('tie?', 550, l(1, 0.65), GRAY)}
    </>
  );
};

// ---------- question ----------

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const a = ease(f, l(0, 0.3), 20), b = ease(f, l(0, 0.55), 20), d = ease(f, l(0, 0.85), 14);
  const glow = pulse(f, l(1, 0.1), l(1, 0.4));
  const lab = [ease(f, l(1, 0.4), 10), ease(f, l(1, 0.62), 10), ease(f, l(1, 0.82), 10)];
  const beat = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - l(2, 0.5)) / 24)));
  const lit = [l(3, 0.05), l(3, 0.5), l(4, 0.1), l(4, 0.5), l(5, 0.1)];
  return (
    <>
      <Fig v={FULL} fill={0.5 + 0.5 * beat} fillColor="rgba(12,194,129,0.30)" outline={1} svg={(g) => upSvg(g, a, b, d)} html={(g) => <>{upHtml(g, a, b, d, MAIN_NR)}<PTU g={g} op={lab} /></>} pt={glow} pu={glow} />
      <div style={{ position: 'absolute', left: PX, top: 100, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', fontSize: 38, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.07)' }}>
        Two circles have radii 2 and 7, and their centers are 10 apart. Their two common outside tangent lines meet at P and touch the larger circle at T and U. What is the area of triangle PTU?
      </div>
      {CH.map((c, i) => {
        const t = ease(f, lit[i], 10);
        return (
          <div key={i} style={{ position: 'absolute', left: PX, top: 385 + i * 94, width: 900, height: 82, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', background: t > 0.5 ? 'rgba(12,194,129,0.12)' : C.card, border: `5px solid ${t > 0.5 ? GREEN : 'transparent'}`, borderRadius: 22, opacity: 0.55 + 0.45 * t, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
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
  const dots = [p(l(0, 0.15), l(0, 0.5)), p(l(0, 0.45), l(0, 0.85))];
  const gl: [number, number, number] = [p(l(1, 0.05), l(1, 0.25)), p(l(1, 0.22), l(1, 0.42)), p(l(1, 0.4), l(1, 0.6))];
  return (
    <>
      <Fig v={FULL} fill={0.5} fillColor="rgba(12,194,129,0.30)" outline={ease(f, l(1, 0.55), 40)}
        svg={(g) => <>{upSvg(g, 1, 1, 1)}<circle cx={g.T1[0]} cy={g.T1[1]} r={11 + 16 * dots[0]} fill={ORANGE} stroke="#fff" strokeWidth={3} opacity={dots[0]} /><circle cx={g.T[0]} cy={g.T[1]} r={11 + 16 * dots[1]} fill={ORANGE} stroke="#fff" strokeWidth={3} opacity={dots[1]} /></>}
        html={(g) => <>{upHtml(g, 1, 1, 1, MAIN_NR, 1, gl)}<PTU g={g} /></>} />
      <Chip y={250} start={l(1, 0.3)} color={ORANGE} bg="rgba(245,158,11,0.16)" w={520}><Tex tex="\text{Area}=\;?" size={60} /></Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig v={FULL} fill={0.5} fillColor="rgba(12,194,129,0.30)" outline={1} svg={(g) => upSvg(g, 1, 1, 1)} html={(g) => <>{upHtml(g, 1, 1, 1, MAIN_NR)}<PTU g={g} /></>} />
    <Countdown scene={scene} seconds={5} x={1360} y={350} tick={TICK} />
    <SmallChoices y={620} />
  </>
);

// ---------- solution 1: the tip ----------

const Tip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const tipP = pulse(f, l(0, 0.45), l(0, 0.9));
  const br = ease(f, l(0, 0.4), 18);
  const ext = ease(f, l(1, 0.05), 30);
  const ph = ease(f, l(1, 0.45), 60);
  const fold = Math.cos(2 * Math.PI * ph);
  const up = 1 - ease(f, l(2, 0), 12);
  const rad = ease(f, l(2, 0.25), 22);
  const fillS = ease(f, l(3, 0.1), 16), fillB = ease(f, l(3, 0.18), 16);
  const arcP = pulse(f, l(3, 0.3), l(3, 0.55));
  const k = 1 + 2.5 * ease(f, l(3, 0.55), 40);
  const to14 = ease(f, l(6, 0.55), 10);
  const g = GF;
  const [P, T, T1, Cc, O] = [g.P, g.T, g.T1, g.C, g.O];
  const by = 600;
  return (
    <>
      <Fig v={FULL} outline={0.0} svg={() => (
        <>
          <Seg a={Cc} b={[Cc[0], Cc[1] - g.r]} p={1} color={PURP} w={9} op={up} />
          <Seg a={O} b={[O[0], O[1] - g.R]} p={1} color={GREEN} w={9} op={up} />
          <Seg a={Cc} b={O} p={1} color={GRAY} w={6} dash="14 12" />
          <Seg a={P} b={O} p={ext} color={GRAY} w={6} dash="14 12" />
          <Dot at={Cc} color={PURP} /><Dot at={O} color={GREEN} />
          <circle cx={P[0]} cy={P[1]} r={12 + 26 * tipP} fill={RED} stroke="#fff" strokeWidth={3} opacity={Math.max(tipP, 0.0)} />
          {ph > 0 && ph < 1 && (
            <g transform={`translate(0 ${FULL.oy}) scale(1 ${fold}) translate(0 ${-FULL.oy})`}>
              <Seg a={P} b={lerp(P, g.U, g.ext)} color={ORANGE} w={10} op={0.85} />
            </g>
          )}
          <Poly pts={[P, T1, Cc]} fill={TINT_S} op={fillS} />
          <Poly pts={[P, T, O]} fill={TINT_B} op={fillB} />
          <Seg a={Cc} b={T1} p={rad} color={PURP} w={9} />
          <Seg a={O} b={T} p={rad} color={GREEN} w={9} />
          <RightMark at={T1} to1={P} to2={Cc} op={rad > 0.95 ? 1 : 0} />
          <RightMark at={T} to1={P} to2={O} op={rad > 0.95 ? 1 : 0} />
          <ArcAt c={P} r={90} a0={-30} a1={0} color={RED} w={8 + 8 * arcP} op={fillS > 0 ? 0.4 + 0.6 * arcP : 0} />
          {k > 1 && <Poly pts={[P, sc(T1, k, P), sc(Cc, k, P)]} stroke={ORANGE} w={8} op={1 - ease(f, l(3, 0.95), 8)} />}
          <Seg a={[P[0], by]} b={[O[0], by]} p={br} color={RED} w={7} />
          <Seg a={[P[0], by - 14]} b={[P[0], by + 14]} p={br} color={RED} w={7} />
          <Seg a={[O[0], by - 14]} b={[O[0], by + 14]} p={br} color={RED} w={7} />
        </>
      )} html={() => (
        <>
          <Lbl x={Cc[0] + 36} y={Cc[1] - g.r / 2} tex="2" op={up} />
          <Lbl x={O[0] + 36} y={O[1] - g.R / 2} tex="7" op={up} />
          <Lbl x={mid(Cc, O)[0]} y={Cc[1] - 44} tex="10" op={ease(f, l(0, 0), 1)} />
          <Lbl x={mid(Cc, T1)[0] + 34} y={mid(Cc, T1)[1] - 10} tex="2" op={rad} />
          <Lbl x={mid(O, T)[0] + 44} y={mid(O, T)[1]} tex="7" op={rad} />
          <Lbl x={mid(P, O)[0]} y={by - 44} tex={to14 > 0.5 ? '14' : '?'} op={br} color={to14 > 0.5 ? OK : RED} size={60} />
        </>
      )} />
      <Chip y={110} start={l(4, 0.05)} color={BLUE} w={560}><Tex tex="\text{radii }2:7" size={52} /></Chip>
      <div style={{ position: 'absolute', left: PX, top: 240, fontSize: 40, fontWeight: 800, color: PURP, opacity: ease(f, l(4, 0.2), 10) }}>small center: 2 parts</div>
      <Blocks x={PX} y={290} n={2} start={l(4, 0.25)} color={PURP} size={80} />
      <div style={{ position: 'absolute', left: PX, top: 370, fontSize: 40, fontWeight: 800, color: GREEN, opacity: ease(f, l(4, 0.5), 10) }}>big center: 7 parts</div>
      <Blocks x={PX} y={420} n={7} start={l(4, 0.55)} color={GREEN} lit={[2, 3, 4, 5, 6]} litColor={ORANGE} litAt={l(5, 0.15)} size={80} />
      <R y={510} tex="7-2=5\text{ parts}=10" start={l(5, 0.35)} />
      <R y={610} tex="1\text{ part}=2" start={l(5, 0.7)} />
      <R y={720} tex="7\text{ parts}=7\times2=14" start={l(6, 0.2)} color={OK} />
    </>
  );
};

// ---------- solution 1: the side ----------

const Side: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GL;
  const [P, T, O, U] = [g.P, g.T, g.O, g.U];
  const Op = g.px(7, 7 * R3);
  const circ = 1 - 0.7 * ease(f, l(2, 0.05), 16);
  const tri = ease(f, l(0, 0.25), 16);
  const hinge = ease(f, l(2, 0.45), 44);
  const Ot = lerp(T, O, Math.cos(Math.PI * hinge));
  const L3 = ease(f, l(3, 0.0), 12) * (1 - ease(f, l(4, 0), 8));
  const sp = ease(f, l(4, 0.1), 14); // 60 splits in two
  const cp = 1 - ease(f, l(4, 0.5), 14); // flipped copy fades
  const mir = ease(f, l(4, 0.55), 14);
  const side2 = ease(f, l(1, 0.5), 10);
  return (
    <>
      <Fig v={FLIP} s={MAIN} circ={circ} tl={1} svg={() => (
        <>
          <Poly pts={[P, T, O]} fill="rgba(12,194,129,0.32)" op={tri} />
          {hinge > 0 && <Poly pts={[P, T, Ot]} fill={TINT_S} op={cp} />}
          <Seg a={P} b={O} p={tri} color={C.ink} w={7} />
          <Seg a={T} b={O} p={tri} color={GREEN} w={8} />
          <Seg a={P} b={T} p={tri} color={ORANGE} w={9} />
          <RightMark at={T} to1={P} to2={O} op={tri > 0.95 ? 1 : 0} />
          {hinge > 0.98 && <RightMark at={T} to1={P} to2={Op} op={cp} color={ORANGE} />}
          {hinge > 0 && <Seg a={P} b={Ot} p={1} color={ORANGE} w={8} op={cp} />}
          {hinge > 0.98 && <Seg a={O} b={Op} p={ease(f, l(3, 0.0), 12)} color={C.ink} w={7} op={cp} />}
          <ArcAt c={P} r={70} a0={-60} a1={0} color={RED} op={L3 * (1 - sp)} />
          <ArcAt c={O} r={70} a0={180} a1={240} color={RED} op={L3} />
          <ArcAt c={Op} r={70} a0={60} a1={120} color={RED} op={L3} />
          <ArcAt c={P} r={100} a0={-30} a1={0} color={RED} op={sp} />
          <ArcAt c={P} r={100} a0={-60} a1={-30} color={RED} op={sp * cp} />
          <ArcAt c={P} r={100} a0={0} a1={30} color={RED} op={mir} />
          <Dot at={P} /><Dot at={O} color={GREEN} />
        </>
      )} html={() => (
        <>
          <Lbl x={mid(P, O)[0]} y={P[1] + 52} tex="14" op={tri * (1 - ease(f, l(4, 0), 8))} />
          <Lbl x={mid(T, O)[0] + 44} y={mid(T, O)[1]} tex="7" op={tri} />
          <Lbl x={mid(P, T)[0] - 70} y={mid(P, T)[1] - 66} tex="?" op={tri * (1 - side2)} color={RED} />
          <Lbl x={mid(P, T)[0] - 40} y={mid(P, T)[1] - 66} tex="\text{side}^2=147" op={side2 * (1 - ease(f, l(2, 0.2), 8))} color={ORANGE} size={50} />
          <Lbl x={T[0] + 120} y={T[1] - 70} tex="7+7=14" op={L3} />
          <Lbl x={mid(P, Op)[0] - 56} y={mid(P, Op)[1] - 30} tex="14" op={L3} />
          <Lbl x={P[0] + 150 * Math.cos(Math.PI / 6)} y={P[1] - 75} tex="60^\circ" op={L3 * (1 - sp)} />
          <Lbl x={O[0] - 130} y={O[1] - 75} tex="60^\circ" op={L3} />
          <Lbl x={Op[0]} y={Op[1] + 150} tex="60^\circ" op={L3} />
          <Lbl x={P[0] + 190 * Math.cos(Math.PI / 12)} y={P[1] - 190 * Math.sin(Math.PI / 12)} tex="30^\circ" op={sp} />
          <Lbl x={P[0] + 190 * Math.cos(Math.PI / 4)} y={P[1] - 190 * Math.sin(Math.PI / 4)} tex="30^\circ" op={sp * cp} />
          <Lbl x={P[0] + 190 * Math.cos(Math.PI / 12)} y={P[1] + 190 * Math.sin(Math.PI / 12)} tex="30^\circ" op={mir} />
          <Tag x={Op[0] + 100} y={Op[1] - 10} start={l(2, 0.5)} end={l(3, 0.3)} color={ORANGE} size={44}>flip</Tag>
        </>
      )} />
      <R y={150} tex="\text{side}^2=14^2-7^2" start={l(1, 0.15)} />
      <R y={250} tex="=196-49=147" start={l(1, 0.55)} />
      <R y={380} tex="7=\dfrac12\times14" start={l(2, 0.1)} />
      <div style={{ display: 'none' }}>{U[0]}</div>
    </>
  );
};

// ---------- solution 1: the area ----------

const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GF;
  const [P, T, U] = [g.P, g.T, g.U];
  const o0 = ease(f, l(0, 0.2), 12);
  const o1 = ease(f, l(1, 0.15), 12);
  const t3 = ease(f, l(2, 0.1), 12);
  const hgt = ease(f, l(3, 0.3), 24);
  const foot: V = [T[0], P[1]];
  const clearEnd = l(2, 0);
  return (
    <>
      <Fig v={FULL} circ={0.4} fill={0.6} outline={1} pt={t3} pu={t3} tu={t3}
        svg={() => (
          <>
            <ArcAt c={P} r={90} a0={-30} a1={30} color={RED} op={o0} />
            <ArcAt c={T} r={70} a0={90} a1={150} color={RED} op={o1} />
            <ArcAt c={U} r={70} a0={210} a1={270} color={RED} op={o1} />
            <Ticks a={P} b={T} op={o0} />
            <Ticks a={P} b={U} op={o0} />
            <Ticks a={T} b={U} op={t3} />
            <Seg a={P} b={foot} p={hgt} color={C.ink} w={7} dash="12 10" />
            <RightMark at={foot} to1={P} to2={T} op={hgt > 0.95 ? 1 : 0} />
          </>
        )}
        html={() => (
          <>
            <PTU g={g} />
            <Lbl x={P[0] + 175} y={P[1]} tex="60^\circ" op={o0 * (1 - ease(f, clearEnd, 8))} />
            <Lbl x={T[0] - 55} y={T[1] + 96} tex="60^\circ" op={o1} size={48} />
            <Lbl x={U[0] - 55} y={U[1] - 96} tex="60^\circ" op={o1} size={48} />
          </>
        )} />
      <R y={110} tex="30^\circ+30^\circ=60^\circ" start={l(0, 0.3)} end={clearEnd} />
      <R y={210} tex="180^\circ-60^\circ=120^\circ" start={l(1, 0.15)} end={clearEnd} />
      <R y={310} tex="120^\circ\div2=60^\circ" start={l(1, 0.5)} end={clearEnd} />
      <Chip x={PX} y={110} start={l(2, 0.1)} end={l(3, 0)} color={ORANGE} w={260}><span style={{ fontSize: 40 }}>slanted</span></Chip>
      <Chip x={PX + 280} y={110} start={l(2, 0.15)} end={l(3, 0)} color={PURP} w={260}><span style={{ fontSize: 40 }}>upright</span></Chip>
      <Chip x={PX + 560} y={110} start={l(2, 0.2)} end={l(3, 0)} color={OK} bg="rgba(33,196,93,0.16)" w={260}><span style={{ fontSize: 40 }}>tie ✓</span></Chip>
      <R y={110} tex="h^2=s^2-\left(\dfrac s2\right)^2=\dfrac34s^2" start={l(3, 0.3)} end={l(4, 0)} size={50} />
      <R y={250} tex="h=\dfrac{\sqrt3}{2}\,s" start={l(3, 0.7)} end={l(4, 0)} />
      <R y={110} tex="\dfrac12\times s\times\dfrac{\sqrt3}{2}s=\dfrac{\sqrt3}{4}s^2" start={l(4, 0.3)} size={50} />
      <R y={300} tex="s^2=147" start={l(5, 0.1)} />
      <R y={400} tex="\dfrac{\sqrt3}{4}\times147=\dfrac{147\sqrt3}{4}" start={l(5, 0.4)} size={50} />
      <AnsChip y={620} start={l(5, 0.9)} tex="\text{C}\cdot147\sqrt3/4" w={780} />
    </>
  );
};

// ---------- solution 2: the angle ----------

const Angle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GF;
  const [P, C0, O, T, T1] = [g.P, g.C, g.O, g.T, g.T1];
  const Z = g.px(11.5, 2.5 * R3);
  const Opp = g.px(9, 5 * R3);
  const slide = ease(f, l(1, 0.15), 50);
  const sh: V = [1 * g.u * slide, 1 * R3 * g.u * slide]; // moves (1, -sqrt3) in maths units: right 1, down sqrt3
  const up = 1 - ease(f, l(1, 0.05), 12);
  const r2 = ease(f, l(1, 0.78), 12);
  const split = ease(f, l(2, 0.2), 16);
  const hinge = ease(f, l(3, 0.15), 44);
  const Ot = lerp(Z, O, Math.cos(Math.PI * hinge));
  void Opp;
  const fade = 1 - ease(f, l(4, 0.3), 14);
  const a60 = ease(f, l(4, 0.15), 14);
  const o10 = ease(f, l(3, 0.55), 12);
  const lineE: V = [P[0] + (T[0] - P[0]) * g.ext, P[1] + (T[1] - P[1]) * g.ext];
  const sP: V = [P[0] + sh[0], P[1] + sh[1]];
  const sE: V = [lineE[0] + sh[0], lineE[1] + sh[1]];
  return (
    <>
      <Fig v={FULL} tl={1}
        svg={() => (
          <>
            {upSvg(g, 1, 1, 1, up)}
            {slide > 0 && <Seg a={sP} b={sE} color={ORANGE} w={9} />}
            <Seg a={C0} b={T1} p={r2} color={PURP} w={9} />
            <Poly pts={[C0, Z, O]} fill={TINT_B} op={split} />
            <Seg a={O} b={Z} p={split} color={GREEN} w={10} />
            <Seg a={Z} b={T} p={split} color={RED} w={10} op={1 - ease(f, l(3, 0), 8)} />
            <RightMark at={Z} to1={C0} to2={O} op={split > 0.95 ? 1 : 0} />
            {hinge > 0 && <Poly pts={[C0, Z, Ot]} fill={TINT_S} op={fade} />}
            {hinge > 0.98 && <Seg a={C0} b={Opp} color={C.ink} w={7} op={fade} />}
            {hinge > 0.98 && <Seg a={O} b={Opp} color={C.ink} w={7} op={fade} />}
            {hinge > 0.98 && <RightMark at={Z} to1={C0} to2={Opp} op={fade} color={ORANGE} />}
            <ArcAt c={O} r={90} a0={180} a1={240} color={RED} op={a60} />
            <Dot at={C0} color={PURP} /><Dot at={O} color={GREEN} />
          </>
        )}
        html={() => (
          <>
            <Lbl x={C0[0] + 36} y={C0[1] - g.r / 2} tex="2" op={up} />
            <Lbl x={O[0] + 36} y={O[1] - g.R / 2} tex="7" op={up} />
            <Lbl x={mid(C0, O)[0]} y={C0[1] + 50} tex="10" />
            <Lbl x={mid(C0, T1)[0] + 38} y={mid(C0, T1)[1] - 12} tex="2" op={r2} />
            <Lbl x={mid(O, Z)[0] + 44} y={mid(O, Z)[1] + 4} tex="5" op={split} color={GREEN} />
            <Lbl x={mid(Z, T)[0] - 46} y={mid(Z, T)[1] - 18} tex="2" op={split * (1 - ease(f, l(3, 0), 8))} color={RED} />
            <Lbl x={mid(C0, Opp)[0] - 48} y={mid(C0, Opp)[1] - 10} tex="10" op={o10 * fade} />
            <Lbl x={mid(O, Opp)[0] + 85} y={mid(O, Opp)[1]} tex="10" op={o10 * fade} />
            <Lbl x={mid(Z, Opp)[0] + 40} y={mid(Z, Opp)[1] - 30} tex="5" op={ease(f, l(3, 0.4), 10) * fade} color={GREEN} />
            <Lbl x={O[0] - 160} y={O[1] - 80} tex="60^\circ" op={a60} />
          </>
        )} />
      <Chip y={110} start={l(0, 0.25)} color={PURP} bg={'rgba(123,97,255,0.12)'} w={520}><span>Cut it in three</span></Chip>
      <R y={250} tex="7-2=5" start={l(2, 0.3)} />
      <R y={370} tex="5=\dfrac12\times10" start={l(3, 0.0)} />
      <R y={500} tex="5+5=10" start={l(3, 0.5)} />
    </>
  );
};

// ---------- solution 2: three pieces ----------

const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GZ;
  const [P, T, U, O] = [g.P, g.T, g.U, g.O];
  const M = g.px(7, 0);
  const foot: V = [T[0], P[1]];
  const m0 = ease(f, l(0, 0.35), 14);
  const seg0 = ease(f, l(0, 0.6), 22);
  const e1 = ease(f, l(1, 0.1), 16);
  const e2 = ease(f, l(2, 0.05), 16);
  const sweep = ease(f, l(2, 0.45), 30);
  const dia = ease(f, l(2, 0.3), 20);
  const half = ease(f, l(3, 0.15), 16);
  const rh = 1 - 0.8 * half * (1 - ease(f, l(6, 0), 10) * (1 - ease(f, l(7, 0), 10)));
  const thinT = ease(f, l(4, 0.05), 16);
  const thinU = ease(f, l(7, 0.0), 16);
  const rm = ease(f, l(6, 0.1), 12);
  const s7 = ease(f, l(7, 0.3), 70);
  const sepK = Math.sin(Math.PI * Math.min(1, s7)) * 11;
  const dir = (a: V, b: V, c: V): V => { const q: V = [(a[0] + b[0] + c[0]) / 3 - M[0], (a[1] + b[1] + c[1]) / 3 - M[1]]; const d = Math.hypot(q[0], q[1]) || 1; return [q[0] / d, q[1] / d]; };
  const dT = dir(P, M, T), dU = dir(P, M, U), dH = dir(M, T, U);
  const tagOp = (a: number) => ease(f, a, 10);
  return (
    <>
      <Fig v={ZOOM} sm={0.25} clip={[40, 105, 890, 750]} svg={() => (
        <>
          <Poly pts={[O, T, M]} fill={EQ} op={e1 * rh} />
          <Poly pts={[O, U, M]} fill={EQ} op={e2 * rh} />
          <Poly pts={[M, T, U]} fill={PIECE} op={half} dx={dH[0] * sepK} dy={dH[1] * sepK} />
          <Poly pts={[P, M, T]} fill={THIN} op={thinT} dx={dT[0] * sepK} dy={dT[1] * sepK} />
          <Poly pts={[P, M, U]} fill={THIN} op={thinU} dx={dU[0] * sepK} dy={dU[1] * sepK} />
          <Seg a={P} b={O} p={1} color={GRAY} w={5} dash="14 12" />
          <Seg a={M} b={T} p={seg0} color={C.ink} w={7} />
          <Seg a={M} b={U} p={seg0} color={C.ink} w={7} />
          <Seg a={O} b={T} p={seg0} color={GREEN} w={8} />
          <Seg a={O} b={U} p={seg0} color={GREEN} w={8} />
          <Poly pts={[O, T, M, U]} stroke={C.ink} w={7} op={dia * (1 - half)} />
          <Seg a={T} b={U} p={sweep} color={PURP} w={10} />
          <Seg a={M} b={foot} p={1} color={C.ink} w={1} op={0} />
          <Seg a={foot} b={T} p={rm} color={C.ink} w={5} dash="10 9" />
          <Seg a={M} b={foot} p={rm} color={GRAY} w={5} dash="10 9" />
          <RightMark at={foot} to1={P} to2={T} op={rm > 0.95 ? 1 : 0} size={24} />
          <ArcAt c={O} r={90} a0={180} a1={240} color={RED} op={e1} />
          <RightMark at={T} to1={P} to2={O} op={ease(f, l(4, 0.3), 10)} />
          <ArcAt c={T} r={72} a0={120} a1={150} color={RED} op={ease(f, l(4, 0.55), 10)} />
          <ArcAt c={T} r={110} a0={90} a1={120} color={RED} op={ease(f, l(4, 0.3), 10)} />
          <ArcAt c={P} r={100} a0={-30} a1={0} color={RED} op={ease(f, l(5, 0.1), 10)} />
          <Dot at={M} r={m0 > 0 ? 8 + 10 * m0 : 0} color={RED} op={m0} />
          <Dot at={O} color={GREEN} /><Dot at={P} />
        </>
      )} html={() => (
        <>
          <PTU g={g} op={[1, 1, 1]} />
          <Lbl x={mid(O, T)[0] + 46} y={mid(O, T)[1]} tex="7" op={e1} />
          <Lbl x={mid(O, M)[0]} y={M[1] + 56} tex="7" op={e1} />
          <Lbl x={mid(M, T)[0] - 46} y={mid(M, T)[1] + 6} tex="7" op={ease(f, l(1, 0.65), 10)} />
          <Lbl x={mid(O, U)[0] + 46} y={mid(O, U)[1]} tex="7" op={e2} />
          <Lbl x={mid(M, U)[0] - 46} y={mid(M, U)[1] - 6} tex="7" op={ease(f, l(2, 0.35), 10)} />
          <Lbl x={O[0] - 130} y={O[1] - 75} tex="60^\circ" op={e1 * Math.max(rh, ease(f, l(5, 0), 8))} />
          <Lbl x={T[0] + 48} y={T[1] + 128} tex="60^\circ" op={ease(f, l(4, 0.3), 10)} size={48} />
          <Lbl x={T[0] - 88} y={T[1] + 86} tex="30^\circ" op={ease(f, l(4, 0.55), 10)} size={48} />
          <Lbl x={P[0] + 165} y={P[1] - 48} tex="30^\circ" op={ease(f, l(5, 0.1), 10)} size={48} />
          <Lbl x={mid(P, M)[0]} y={M[1] + 56} tex="7" op={ease(f, l(5, 0.7), 10)} />
        </>
      )} />
      <Tag x={g.px(9.2, -1.6)[0]} y={g.px(9.2, -1.6)[1]} start={l(3, 0.45)} color={GREEN} size={36}>1 piece</Tag>
      <Tag x={g.px(4.3, 1.2)[0]} y={g.px(4.3, 1.2)[1]} start={l(6, 0.6)} color={ORANGE} size={36}>1 piece</Tag>
      <Tag x={g.px(4.3, -1.2)[0]} y={g.px(4.3, -1.2)[1]} start={l(7, 0.15)} color={ORANGE} size={36}>1 piece</Tag>
      <div style={{ position: 'absolute', left: PX, top: 110, width: 900, fontSize: 44, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, l(3, 0.5)), opacity: tagOp(l(3, 0.5)) * (1 - ease(f, l(8, 0), 8)) }}>
        half of 2 equilateral triangles<br />= 1 equilateral triangle
      </div>
      <R y={300} tex="90^\circ-60^\circ=30^\circ" start={l(4, 0.5)} end={l(8, 0)} />
      <R y={400} tex="180^\circ-90^\circ-60^\circ=30^\circ" start={l(5, 0.3)} end={l(8, 0)} size={50} />
      <R y={110} tex="\text{1 piece}=\dfrac{\sqrt3}{4}\times7^2=\dfrac{49\sqrt3}{4}" start={l(8, 0.2)} size={50} />
      <R y={260} tex="3\times\dfrac{49\sqrt3}{4}=\dfrac{147\sqrt3}{4}\;\checkmark" start={l(8, 0.65)} size={50} color={OK} />
      <Chip y={480} start={l(9, 0.2)} color={BLUE} w={900}><span style={{ fontSize: 42 }}>Solution 1 → tip, side, area</span></Chip>
      <Chip y={610} start={l(9, 0.45)} color={PURP} w={900}><span style={{ fontSize: 42 }}>Solution 2 → 60° between two radii</span></Chip>
      <Sequence from={l(8, 0.9)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ---------- traps ----------

const Trap: React.FC<{ start: number; end: number; letter: string; title: string; rows: [string, number][]; note?: string }> = ({ start, end, letter, title, rows, note }) => (
  <>
    <Chip y={110} start={start} end={end} color={RED} bg="rgba(239,67,67,0.08)" w={900}>
      <span style={{ color: RED, fontSize: 56 }}>{letter}</span><span style={{ fontSize: 48 }}>{title}</span>
    </Chip>
    {rows.map(([tex, dt], i) => <R key={i} y={250 + i * 150} tex={tex} start={start + dt} end={end} size={50} />)}
    {note && <R y={250 + rows.length * 150 + 20} tex={note} start={start + 70} end={end} size={46} color={GRAY} />}
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GZ;
  const [P, T, U, O] = [g.P, g.T, g.U, g.O];
  const M = g.px(7, 0);
  const lit = (i: number) => ease(f, l(i, 0.12), 14) * (1 - ease(f, l(i + 1, 0), 8));
  const kite = ease(f, l(2, 0.12), 14) * (1 - ease(f, l(3, 0), 8));
  const A = lit(0), B = lit(1);
  const E = ease(f, l(3, 0.12), 14);
  return (
    <>
      <Fig v={ZOOM} sm={0.25} clip={[40, 105, 890, 750]} outline={1} svg={() => (
        <>
          <Poly pts={[O, T, M]} fill={REDF} op={A} />
          <Poly pts={[P, M, T]} fill={REDF} op={B} />
          <Poly pts={[O, T, M]} fill={REDF} op={B} />
          <Poly pts={[P, T, O, U]} fill={REDF} op={kite} />
          <Poly pts={[P, T, U]} fill={PIECE} op={E} />
          <Poly pts={[P, M, T]} stroke={GRAY} w={3} op={0.7} />
          <Poly pts={[P, M, U]} stroke={GRAY} w={3} op={0.7} />
          <Poly pts={[M, T, U]} stroke={GRAY} w={3} op={0.7} />
          <Seg a={O} b={T} color={GREEN} w={6} op={A + B + kite} />
          <Seg a={O} b={U} color={GREEN} w={6} op={kite} />
          <Seg a={O} b={M} color={GRAY} w={5} dash="12 10" op={A + B + kite} />
          <Seg a={P} b={O} color={GRAY} w={5} dash="14 12" />
          <Dot at={M} r={9} color={RED} /><Dot at={O} color={GREEN} /><Dot at={P} />
        </>
      )} html={() => (
        <>
          <PTU g={g} />
          <Lbl x={mid(P, T)[0] - 95} y={mid(P, T)[1] - 56} tex="\sqrt{147}=7\sqrt3" op={B} size={48} color={RED} />
          <Tag x={mid(O, T)[0] - 70} y={M[1] - 70} start={l(0, 0.3)} end={l(1, 0)} color={RED}>1 piece</Tag>
          <Tag x={g.px(9, 1.2)[0]} y={g.px(9, 1.2)[1]} start={l(1, 0.35)} end={l(2, 0)} color={RED}>2 pieces</Tag>
          <Tag x={g.px(9.5, 0)[0]} y={g.px(9.5, 0)[1]} start={l(3, 0.5)} color={OK}>3 pieces</Tag>
        </>
      )} />
      <Trap start={l(0, 0.1)} end={l(1, 0)} letter="A" title="side = 7?" rows={[['\\dfrac{\\sqrt3}{4}\\times7^2=\\dfrac{49\\sqrt3}{4}', 30]]} />
      <Trap start={l(1, 0.1)} end={l(2, 0)} letter="B" title="right triangle alone" rows={[['\\dfrac12\\times7\\sqrt3\\times7=\\dfrac{49\\sqrt3}{2}', 30]]} />
      <Trap start={l(2, 0.1)} end={l(3, 0)} letter="D" title="side = 14?" rows={[['\\dfrac{\\sqrt3}{4}\\times14^2=49\\sqrt3', 30]]} />
      <Trap start={l(3, 0.1)} end={NO} letter="E" title="the ½ is missing" rows={[['7\\sqrt3\\times\\dfrac{21}{2}=\\dfrac{147\\sqrt3}{2}', 30], ['2\\times3=6\\text{ pieces}', 70]]} note="\text{height}=\dfrac{\sqrt3}{2}\times7\sqrt3=\dfrac{21}{2}" />
      <div style={{ display: 'none' }}>{U[0]}</div>
    </>
  );
};

// ---------- variant ----------

const VarFig: React.FC<{ fill?: number; perp?: number; ticks?: number; arcs?: number; ten?: number; labels?: boolean; eight?: number; outline?: number }> = ({ fill = 0, perp = 0, ticks = 0, arcs = 0, ten = 0, labels = true, eight = 1, outline }) => {
  const g = GV;
  const { P, T, U, O, C: Cc, T1 } = g;
  const up = 1 - perp;
  return (
    <Fig s={VAR} v={VV} fill={fill} fillColor="rgba(12,194,129,0.30)" outline={outline ?? fill} svg={() => (
      <>
        {upSvg(g, 1, 1, eight, up)}
        <Dot at={Cc} color={PURP} /><Dot at={O} color={GREEN} />
        <Seg a={Cc} b={T1} p={perp} color={PURP} w={9} />
        <Seg a={O} b={T} p={perp} color={GREEN} w={9} />
        <RightMark at={T1} to1={P} to2={Cc} op={perp > 0.95 ? 1 : 0} size={22} />
        <RightMark at={T} to1={P} to2={O} op={perp > 0.95 ? 1 : 0} />
        <Seg a={P} b={O} p={ten} color={GRAY} w={6} dash="14 12" />
        <ArcAt c={P} r={80} a0={-30} a1={30} color={RED} op={arcs} />
        <Ticks a={P} b={T} op={ticks} /><Ticks a={P} b={U} op={ticks} /><Ticks a={T} b={U} op={ticks} />
      </>
    )} html={() => (
      <>
        {labels && <>
          <Lbl x={Cc[0] + 34} y={Cc[1] - g.r / 2 - 6} tex="1" op={up} />
          <Lbl x={O[0] + 36} y={O[1] - g.R / 2} tex="5" op={up} />
          <Lbl x={mid(Cc, O)[0]} y={Cc[1] + 50} tex="8" op={eight} />
          <Lbl x={mid(Cc, T1)[0] + 30} y={mid(Cc, T1)[1] - 14} tex="1" op={perp} />
          <Lbl x={mid(O, T)[0] + 44} y={mid(O, T)[1]} tex="5" op={perp} />
          <Lbl x={g.px(6.2, 0)[0]} y={P[1] + 54} tex="10" op={ten} color={OK} />
          <Lbl x={P[0] + 215} y={P[1]} tex="60^\circ" op={arcs} />
        </>}
        <PTU g={g} />
      </>
    )} />
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VarFig fill={ease(f, l(1, 0.1), 16)} eight={ease(f, l(0, 0.7), 14)} />
      <Chip y={250} start={l(1, 0.3)} color={ORANGE} bg="rgba(245,158,11,0.16)" w={520}><Tex tex="\text{Area}=\;?" size={60} /></Chip>
      <Chip y={110} start={l(0, 0.2)} color={BLUE} w={620}><Tex tex="\text{radii }1\text{ and }5" size={52} /></Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarFig fill={1} />
    <Countdown scene={scene} seconds={5} x={1360} y={350} tick={TICK} />
    <div style={{ position: 'absolute', left: PX, top: 640, width: 900, fontSize: 46, fontWeight: 800, lineHeight: 1.3 }}>
      Radii 1 and 5, centers 8 apart. Area of triangle PTU?
    </div>
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const e3 = l(3, 0);
  return (
    <>
      <VarFig fill={0.7} outline={1} perp={ease(f, l(0, 0.1), 20)} ten={ease(f, l(1, 0.5), 20)} arcs={ease(f, l(2, 0.35), 12)} ticks={ease(f, l(2, 0.75), 12)} eight={1 - ease(f, l(1, 0), 10)} />
      <div style={{ opacity: 1 - ease(f, e3, 8) }}>
        <div style={{ position: 'absolute', left: PX, top: 120, fontSize: 40, fontWeight: 800, color: PURP, opacity: ease(f, l(0, 0.3), 10) }}>small: 1 part</div>
        <Blocks x={PX + 250} y={116} n={1} start={l(0, 0.3)} color={PURP} size={70} />
        <div style={{ position: 'absolute', left: PX, top: 210, fontSize: 40, fontWeight: 800, color: GREEN, opacity: ease(f, l(0, 0.45), 10) }}>big: 5 parts</div>
        <Blocks x={PX + 250} y={206} n={5} start={l(0, 0.45)} color={GREEN} size={70} />
      </div>
      <R y={300} tex="5-1=4\text{ parts}=8" start={l(0, 0.7)} end={e3} />
      <R y={385} tex="1\text{ part}=2" start={l(1, 0.15)} end={e3} />
      <R y={470} tex="5\times2=10" start={l(1, 0.5)} end={e3} />
      <R y={555} tex="5=\dfrac12\times10" start={l(2, 0.1)} end={e3} />
      <R y={700} tex="30^\circ+30^\circ=60^\circ" start={l(2, 0.45)} end={e3} />
      <R y={140} tex="s^2=10^2-5^2=75" start={l(3, 0.15)} />
      <R y={270} tex="\dfrac{\sqrt3}{4}\times75=\dfrac{75\sqrt3}{4}" start={l(3, 0.45)} />
      <AnsChip y={460} start={l(3, 0.88)} tex="75\sqrt3/4" w={560} />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GF;
  const [P, T, O] = [g.P, g.T, g.O];
  const r = ease(f, l(0, 0.3), 24);
  const t1 = ease(f, l(1, 0.15), 14);
  return (
    <>
      <Fig v={FULL} fill={0.3} outline={1} svg={() => (
        <>
          <Seg a={O} b={T} p={r} color={GREEN} w={10} />
          <RightMark at={T} to1={P} to2={O} op={r > 0.95 ? 1 : 0} />
          <Seg a={P} b={O} p={t1} color={GRAY} w={7} dash="14 12" />
          <ArcAt c={O} r={90} a0={180} a1={240} color={RED} op={ease(f, l(1, 0.7), 12)} />
          <Poly pts={[P, T, O]} fill={TINT_B} op={t1} />
          <Dot at={O} color={GREEN} />
        </>
      )} html={() => (
        <>
          <PTU g={g} />
          <Lbl x={mid(O, T)[0] + 70} y={mid(O, T)[1]} tex="\text{half}" op={ease(f, l(1, 0.4), 12)} color={GREEN} />
          <Lbl x={mid(P, O)[0]} y={P[1] + 56} tex="\text{whole}" op={ease(f, l(1, 0.55), 12)} color={C.ink} />
          <Lbl x={O[0] - 160} y={O[1] - 80} tex="60^\circ" op={ease(f, l(1, 0.7), 12)} />
        </>
      )} />
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-tip': Tip,
  'sol1-side': Side,
  'sol1-area': Area,
  'sol2-angle': Angle,
  'sol2-cut': Cut,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: both circles, both tangent lines, the triangle; slanted sides orange, upright side purple. No numbers, letters or answer. */
export const Thumb: React.FC = () => {
  const u = 30;
  const px = (x: number, y: number): V => [10 + x * u, 225 - y * u];
  const sa = 0.5, ca = Math.sqrt(3) / 2;
  const P = px(0, 0), T = px(14 * ca * ca, 14 * ca * sa), U = px(14 * ca * ca, -14 * ca * sa);
  const ext = (q: V): V => [P[0] + (q[0] - P[0]) * 1.2, P[1] + (q[1] - P[1]) * 1.2];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Which side</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>wins?</span>]}>
      <svg width={660} height={450} viewBox="0 0 660 450">
        <Poly pts={[P, T, U]} fill="rgba(12,194,129,0.28)" />
        <circle cx={px(4, 0)[0]} cy={225} r={2 * u} fill="none" stroke={PURP} strokeWidth={8} />
        <circle cx={px(14, 0)[0]} cy={225} r={7 * u} fill="none" stroke={GREEN} strokeWidth={8} />
        <Seg a={P} b={ext(T)} color={GRAY} w={5} />
        <Seg a={P} b={ext(U)} color={GRAY} w={5} />
        <Seg a={P} b={T} color={ORANGE} w={16} />
        <Seg a={P} b={U} color={ORANGE} w={16} />
        <Seg a={T} b={U} color={PURP} w={16} />
      </svg>
    </ThumbFrame>
  );
};

void ZOOM; void clamp;
