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
  AMBER, AnsChip, ArcAt, Chip, CLIP_ALL, CLIP_L, CLIP_R, Dot, Fig, FULLL, FULLR, geom, GFL, GFR, GRAY, GREEN, GVZ, GZ, Lbl, lerp, mixView, MAIN,
  ORANGE, OK, Par, PL, Poly, PURP, PX, R, RED, Ring, RightMark, Seg, SLUG, Tag, Ticks, TICK, VAR, VFULL, VZOOM, ZOOM, pulse, type G, type Rect, type Spec, type V, type View,
} from './parts';

export { SLUG };

const NO = -100;
const CH = ['\\dfrac{32}{5}', '12', '\\dfrac{64}{5}', '16', '32'];

/** View that fits the two touching circles (any radii) into a screen rectangle. */
const fit = (sp: Spec, rg: Rect): View => {
  const d = 2 * Math.sqrt(sp.r * sp.s);
  const w = d + sp.r + sp.s, h = 2 * Math.max(sp.r, sp.s);
  const U = Math.min((rg.w - 40) / w, (rg.h - 40) / h);
  return { U, ox: rg.x + (rg.w - w * U) / 2 + sp.r * U, oy: rg.y + (rg.h + h * U) / 2 };
};

const SmallChoices: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 880, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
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
  const e1 = ease(f, 25, 25), e2 = ease(f, 70, 25), e3 = ease(f, 118, 40);
  const sp: Spec = { r: 2 + e1 + 2 * e2 - 3 * e3, s: 8 - 2 * e1 - e2 + 3 * e3 };
  const v = fit(sp, { x: 60, y: 130, w: 1800, h: 700 });
  const q = ease(f, l(1, 0.2), 14);
  return (
    <Fig s={sp} v={v} id="intro" clip={CLIP_ALL} L={{ tri: 1, triP: 1 }}
      svg={(g) => <RightMark at={g.pt.K} to1={g.pt.A} to2={g.pt.B} size={34} />}
      html={(g) => {
        const c = lerp(lerp(g.pt.A, g.pt.B, 0.5), g.pt.K, 0.5);
        return (
          <>
            <Lbl x={g.pt.K[0]} y={g.pt.K[1] - 78} tex="90^\circ" size={68} color={GREEN} />
            <Lbl x={c[0]} y={c[1] + 24} tex="?" size={86} color={RED} op={q} halo={false} />
          </>
        );
      }} />
  );
};

// ---------- question ----------

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GFR;
  const { A, B, K, P, Q } = g.pt;
  const rad = ease(f, l(0, 0.2), 18);
  const kOn = ease(f, l(0, 0.6), 10);
  const kRing = pulse(f, l(0, 0.7), l(0, 0.98));
  const line = ease(f, l(1, 0.1), 16);
  const abOn = ease(f, l(1, 0.5), 10);
  const abRing = pulse(f, l(1, 0.55), l(1, 0.9));
  const tri = ease(f, l(2, 0.1), 20);
  const glow = pulse(f, l(2, 0.1), l(2, 0.75));
  const lit = [l(3, 0.1), l(3, 0.45), l(3, 0.75), l(4, 0.1), l(4, 0.5)];
  const cen = lerp(lerp(A, B, 0.5), K, 0.5);
  return (
    <>
      <Fig v={FULLR} id="q" clip={CLIP_R} L={{ line, dots: 0, tri: tri * (1 + 0.9 * glow), triP: tri }}
        svg={() => (
          <>
            <Seg a={P} b={g.px(-2, 2)} p={rad} color={PURP} w={8} />
            <Seg a={Q} b={g.px(0, 8)} p={rad} color={PURP} w={8} />
            <Dot p={K} color={ORANGE} op={kOn} />
            <Ring p={K} k={kRing} />
            <Dot p={A} color={GREEN} op={abOn} />
            <Dot p={B} color={GREEN} op={abOn} />
            <Ring p={A} k={abRing} color={GREEN} />
            <Ring p={B} k={abRing} color={GREEN} />
          </>
        )}
        html={() => (
          <>
            <Lbl x={g.px(-1, 2)[0]} y={g.px(-1, 2)[1] - 36} tex="2" op={rad} color={PURP} />
            <Lbl x={g.px(4, 8)[0]} y={g.px(4, 8)[1] - 38} tex="8" op={rad} color={PURP} />
            <PL g={g} p="K" op={kOn} />
            <PL g={g} p="A" op={abOn} />
            <PL g={g} p="B" op={abOn} />
            <Lbl x={cen[0]} y={cen[1] + 20} tex="?" size={64} color={RED} op={tri} halo={false} />
          </>
        )} />
      <div style={{ position: 'absolute', left: 40, top: 125, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: 38, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.07)' }}>
        Circles with radii 2 and 8 are externally tangent at K. A line tangent to both circles touches them at A and B, and both circles lie on the same side of it. What is the area of triangle AKB?
      </div>
      {CH.map((c, i) => {
        const t = ease(f, lit[i], 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 40 + i * 182, top: 470, width: 170, height: 140, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: C.card, borderRadius: 22, opacity: t, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 34, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={52} />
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
  const g = GZ;
  const { A, B, K } = g.pt;
  const pa = pulse(f, l(0, 0.3), l(0, 0.55)), pb = pulse(f, l(0, 0.55), l(0, 0.8));
  const ab = pulse(f, l(1, 0.15), l(1, 0.4));
  const kk = pulse(f, l(1, 0.5), l(1, 0.85));
  const tri = ease(f, l(1, 0.1), 20);
  return (
    <>
      <Fig v={ZOOM} id="asked" L={{ tri, triP: tri }}
        svg={() => (
          <>
            <Ring p={A} k={Math.max(pa, ab)} color={GREEN} />
            <Ring p={B} k={Math.max(pb, ab)} color={GREEN} />
            <Ring p={K} k={kk} />
          </>
        )}
        html={() => (
          <>
            <PL g={g} p="A" /><PL g={g} p="B" /><PL g={g} p="K" op={ease(f, l(1, 0.5), 10)} />
          </>
        )} />
      <Chip x={PX} y={200} start={l(0, 0.1)} color={GREEN} w={880} size={46}>tangent = touches at 1 point</Chip>
      <Chip x={PX} y={400} start={l(1, 0.15)} color={GREEN} w={880} size={46}>2 corners on the line: A, B</Chip>
      <Chip x={PX} y={540} start={l(1, 0.5)} color={ORANGE} w={880} size={46}>1 corner where the circles meet: K</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig v={ZOOM} id="try1" L={{ tri: 1, triP: 1 }} html={() => <><PL g={GZ} p="A" /><PL g={GZ} p="B" /><PL g={GZ} p="K" /></>} />
    <Countdown scene={scene} seconds={5} x={1420} y={370} tick={TICK} />
    <Tag x={PX} y={580} start={0} size={44} w={880}>Circles with radii 2 and 8. Area of triangle AKB?</Tag>
    <SmallChoices x={PX} y={720} />
  </>
);

// ---------- solution 1: base and height ----------

const Sol1Base: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GZ;
  const { A, B, K, P, Q, R: Rp } = g.pt;
  const abG = pulse(f, l(0, 0.2), l(0, 0.5));
  const kh = ease(f, l(0, 0.55), 20);
  const pq = ease(f, l(1, 0.1), 12);
  const rad = ease(f, l(1, 0.3), 24);
  const m = ease(f, l(2, 0.1), 10);
  const lab = ease(f, l(2, 0.45), 10);
  const grow = ease(f, l(3, 0.1), 40);
  const tan = ease(f, l(3, 0.55), 12) * (1 - ease(f, l(4, 0), 12));
  const l4 = ease(f, l(4, 0.1), 10);
  const pr = ease(f, l(5, 0.1), 24);
  const l5 = ease(f, l(5, 0.4), 10);
  const sh = ease(f, l(6, 0.1), 16) * (1 - 0.6 * ease(f, l(7, 0), 10));
  const slide = ease(f, l(7, 0.2), 40);
  const rect = ease(f, l(7, 0.05), 14);
  const dy = g.U * 2 * slide;
  const tD = (p: V, d: number): V => [p[0], p[1] + d];
  const t1: V = [K[0] + 0.6 * g.U * 1.1, K[1] + 0.8 * g.U * 1.1], t2: V = [K[0] - 0.6 * g.U * 1.1, K[1] - 0.8 * g.U * 1.1];
  void t2;
  return (
    <>
      <Fig v={ZOOM} id="s1b" L={{ tri: 1, triP: 1, abGlow: abG }}
        svg={() => (
          <>
            <Poly pts={[P, Rp, Q]} fill="rgba(123,97,255,0.22)" op={sh} />
            <Poly pts={[P, A, B, Rp]} fill="rgba(245,158,11,0.26)" op={rect} />
            <Seg a={K} b={g.pt.H} p={kh} color={C.ink} w={6} dash="12 10" />
            <Seg a={P} b={A} p={rad} color="#555" w={7} />
            <Seg a={Q} b={B} p={rad} color="#555" w={7} />
            <Seg a={P} b={Q} p={grow} color={PURP} w={9} />
            <Seg a={K} b={[K[0] + 0.6 * g.U * 1.6, K[1] + 0.8 * g.U * 1.6]} p={1} color={ORANGE} w={8} op={tan} />
            <Seg a={K} b={[K[0] - 0.6 * g.U * 1.6, K[1] - 0.8 * g.U * 1.6]} p={1} color={ORANGE} w={8} op={tan} />
            <RightMark at={K} to1={P} to2={t1} size={26} op={tan} />
            <RightMark at={K} to1={Q} to2={t1} size={26} op={tan} />
            <RightMark at={A} to1={P} to2={B} op={m} />
            <RightMark at={B} to1={Q} to2={A} op={m} />
            <Seg a={P} b={Rp} p={pr} color={GRAY} w={6} dash="12 10" op={1 - rect} />
            <Seg a={tD(P, dy)} b={tD(Rp, dy)} p={rect} color={AMBER} w={9} />
            <RightMark at={Rp} to1={P} to2={Q} op={l5} />
            <Dot p={P} color={PURP} op={pq} />
            <Dot p={Q} color={PURP} op={pq} />
          </>
        )}
        html={() => (
          <>
            <PL g={g} p="A" /><PL g={g} p="B" /><PL g={g} p="K" />
            <PL g={g} p="P" op={pq} /><PL g={g} p="Q" op={pq} /><PL g={g} p="R" op={l5} />
            <Lbl x={g.px(3.2, 1.6)[0]} y={g.px(3.2, 1.6)[1]} tex="\text{height }?" size={44} op={kh * (1 - ease(f, l(2, 0), 10))} />
            <Lbl x={g.px(-0.45, 1)[0]} y={g.px(-0.45, 1)[1]} tex="2" op={lab} />
            <Lbl x={g.px(8.45, 4)[0]} y={g.px(8.45, 4)[1]} tex="8" op={lab} />
            <Lbl x={g.px(0.6, 2.9)[0] - 30} y={g.px(0.6, 2.9)[1] - 10} tex="2" color={PURP} op={l4} />
            <Lbl x={g.px(4.5, 5.9)[0] - 30} y={g.px(4.5, 5.9)[1] - 10} tex="8" color={PURP} op={l4} />
            <Lbl x={g.px(7.5, 5)[0]} y={g.px(7.5, 5)[1]} tex="6" color={GRAY} op={l5} />
            <Lbl x={g.px(4, 0)[0]} y={g.px(4, 0)[1] + 46} tex="8" color={GREEN} op={slide > 0.95 ? 1 : 0} />
          </>
        )} />
      <R y={125} tex="\text{Area}=\tfrac12\cdot\text{base}\cdot\text{height}" size={50} start={l(0, 0.05)} />
      <R y={250} tex="PQ=2+8=10" size={54} start={l(4, 0.3)} color="#5b3fd9" />
      <R y={370} tex="QR=8-2=6" size={54} start={l(5, 0.45)} />
      <R y={490} tex="10^2-6^2=64" size={54} start={l(6, 0.1)} />
      <R y={600} tex="PR=8" size={54} start={l(6, 0.5)} />
      <R y={710} tex="AB=8" size={60} start={l(7, 0.6)} color="#0a6e4a" />
    </>
  );
};

const Sol1Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GZ;
  const { A, K, P, Q, R: Rp, S, H, B } = g.pt;
  const ticks = ease(f, l(0, 0.1), 16);
  const first2 = pulse(f, l(0, 0.5), l(0, 0.95));
  const sim = ease(f, l(1, 0.15), 16);
  const ks = ease(f, l(2, 0.1), 12);
  const stack = ease(f, l(3, 0.1), 14);
  const perp = (p: V, q: V, d = 12): [V, V] => {
    const n = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const u: V = [(q[1] - p[1]) / n, -(q[0] - p[0]) / n];
    return [[p[0] - u[0] * d, p[1] - u[1] * d], [p[0] + u[0] * d, p[1] + u[1] * d]];
  };
  return (
    <>
      <Fig v={ZOOM} id="s1h" L={{ tri: 0.5, triP: 1 }}
        svg={() => (
          <>
            <Poly pts={[P, Rp, Q]} fill="rgba(123,97,255,0.12)" stroke="rgba(123,97,255,0.5)" w={5} />
            <Poly pts={[P, S, K]} fill="rgba(245,158,11,0.45)" op={sim} />
            <Seg a={P} b={Q} p={1} color={PURP} w={9} />
            <Seg a={P} b={Rp} p={1} color={GRAY} w={5} dash="12 10" />
            <Seg a={P} b={A} p={1} color="#555" w={6} />
            <Seg a={Q} b={B} p={1} color="#555" w={6} />
            {Array.from({ length: 9 }, (_, i) => {
              const p = lerp(P, Q, (i + 1) / 10);
              const [a, b] = perp(p, Q, i < 2 ? 14 + 10 * first2 : 12);
              return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={i < 2 && first2 > 0.3 ? AMBER : C.ink} strokeWidth={i < 2 ? 7 : 5} strokeLinecap="round" opacity={ticks} />;
            })}
            <Seg a={P} b={K} p={first2} color={AMBER} w={14} op={1 - sim} />
            <RightMark at={S} to1={P} to2={K} op={sim} size={24} />
            <RightMark at={Rp} to1={P} to2={Q} op={sim} size={24} />
            <ArcAt c={P} r={70} a0={-36.87} a1={0} color={AMBER} w={9} op={sim} />
            <Seg a={K} b={S} p={ks} color={ORANGE} w={11} />
            <Seg a={S} b={H} p={stack} color={AMBER} w={11} />
            <Dot p={P} color={PURP} /><Dot p={Q} color={PURP} />
          </>
        )}
        html={() => (
          <>
            <PL g={g} p="A" /><PL g={g} p="B" /><PL g={g} p="K" />
            <PL g={g} p="P" /><PL g={g} p="Q" /><PL g={g} p="R" /><PL g={g} p="S" op={sim} />
            <Lbl x={g.px(2.45, 2.6)[0]} y={g.px(2.45, 2.6)[1]} tex="6/5" size={46} color={ORANGE} op={ks} />
            <Lbl x={g.px(1.15, 1)[0]} y={g.px(1.15, 1)[1]} tex="2" size={52} color={AMBER} op={stack} />
            <Lbl x={g.px(2.9, 0.9)[0]} y={g.px(2.9, 0.9)[1]} tex="16/5" size={46} color={GREEN} op={ease(f, l(3, 0.75), 10)} />
          </>
        )} />
      <R y={100} tex="\dfrac{PK}{PQ}=\dfrac{2}{10}=\dfrac15" size={48} start={l(0, 0.55)} end={l(2, 0.3)} />
      <Tag x={PX} y={225} start={l(1, 0.4)} end={l(2, 0.3)} size={42} color="#b45309" w={880}>two similar triangles</Tag>
      <R y={110} tex="KS=\dfrac15\cdot6=\dfrac65" size={48} start={l(2, 0.35)} color="#c2410c" />
      <R y={265} tex="2+\dfrac65=\dfrac{10}{5}+\dfrac65=\dfrac{16}{5}" size={48} start={l(3, 0.3)} />
      <R y={420} tex="\text{Area}=\tfrac12\cdot8\cdot\dfrac{16}{5}" size={48} start={l(4, 0.3)} />
      <R y={575} tex="=4\cdot\dfrac{16}{5}=\dfrac{64}{5}" size={52} start={l(5, 0.1)} color="#0a6e4a" />
      <AnsChip x={PX + 520} y={550} start={l(5, 0.5)} chime={l(5, 1)} tex="\dfrac{64}{5}" />
    </>
  );
};

// ---------- solution 2: the hidden right angle ----------

const Sol2Angle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GZ;
  const { A, B, K, M } = g.pt;
  const q = ease(f, l(0, 0.15), 12) * (1 - ease(f, l(4, 0), 8));
  const tan = ease(f, l(1, 0.25), 24);
  const t1 = ease(f, l(2, 0.15), 10), t2 = ease(f, l(2, 0.6), 10);
  const half = ease(f, l(3, 0.15), 50);
  const diam = pulse(f, l(4, 0.05), l(4, 0.45));
  const mk = ease(f, l(4, 0.3), 10);
  const l6 = ease(f, l(5, 0.1), 10);
  return (
    <>
      <Fig v={ZOOM} id="s2a" L={{ tri: 0.5, triP: 1, abGlow: diam }}
        svg={() => (
          <>
            <Seg a={K} b={M} p={tan} color={ORANGE} w={9} />
            <Ticks a={M} b={A} color={ORANGE} op={t1} />
            <Ticks a={M} b={K} color={ORANGE} op={t1} />
            <Ticks a={M} b={B} color={PURP} op={t2} />
            <Ticks a={M} b={K} color={PURP} op={t2} at={0.7} />
            <path d={`M ${A[0]} ${A[1]} A ${g.U * 4} ${g.U * 4} 0 0 1 ${B[0]} ${B[1]}`} fill="none" stroke={PURP} strokeWidth={7} strokeDasharray="16 12" opacity={half} />
            <Dot p={M} color={ORANGE} op={tan} />
            <RightMark at={K} to1={A} to2={B} size={34} color={AMBER} op={q} />
            <RightMark at={K} to1={A} to2={B} size={34} color={GREEN} op={mk} />
          </>
        )}
        html={() => (
          <>
            <PL g={g} p="A" /><PL g={g} p="B" /><PL g={g} p="K" />
            <PL g={g} p="M" op={tan} />
            <Lbl x={K[0] + 110} y={K[1] - 40} tex="90^\circ\,?" size={52} color="#b45309" op={q} />
            <Lbl x={K[0] + 110} y={K[1] - 40} tex="90^\circ" size={52} color={GREEN} op={mk} />
            <Lbl x={g.px(2, 0.45)[0]} y={g.px(2, 0.45)[1]} tex="4" size={48} color={PURP} op={l6} />
            <Lbl x={g.px(6, 0.45)[0]} y={g.px(6, 0.45)[1]} tex="4" size={48} color={PURP} op={l6} />
            <Lbl x={g.px(3.4, 1.8)[0]} y={g.px(3.4, 1.8)[1]} tex="4" size={48} color={PURP} op={l6} />
          </>
        )} />
      <Tag x={PX} y={150} start={l(0, 0.2)} size={46} color="#b45309" w={880}>angle at K = 90° ?</Tag>
      <Tag x={PX} y={290} start={l(2, 0.15)} size={44} color="#c2410c" w={880}>tangents to the small circle: MA = MK</Tag>
      <Tag x={PX} y={400} start={l(2, 0.6)} size={44} color="#5b3fd9" w={880}>tangents to the big circle: MB = MK</Tag>
      <Tag x={PX} y={530} start={l(4, 0.45)} size={44} color="#0a6e4a" w={880}>faces the diameter → 90°</Tag>
      <R y={650} tex="MA=MK=MB=8\div2=4" size={54} start={l(5, 0.2)} />
    </>
  );
};

/** Right-angle triangle copies for sol2-shape line 6: PAM stays flat, AKB rotates and flips (about its long leg) into the same pose. */
const Copies: React.FC<{ t: number; show: number; lab: number }> = ({ t, show, lab }) => {
  const g = GZ;
  const Lu = Math.hypot(6.4, 3.2), Lv = Math.hypot(1.6, 3.2);
  const th = Math.atan2(-3.2, 6.4) * (1 - t);
  const eu: V = [Math.cos(th), Math.sin(th)], ev: V = [-Math.sin(th), Math.cos(th)];
  const Kt: V = [g.kx * (1 - t), g.ky * (1 - t)];
  const Bp: V = [Kt[0] + Lu * eu[0], Kt[1] + Lu * eu[1]];
  const vA = -Lv + 2 * Lv * t;
  const Ap: V = [Kt[0] + vA * ev[0], Kt[1] + vA * ev[1]];
  const vp = mixView(ZOOM, { ox: 1010, oy: 640, U: 62 }, t);
  const vk = mixView(ZOOM, { ox: 1330, oy: 640, U: 62 }, t);
  const sp = (v: View, p: V): V => [v.ox + p[0] * v.U, v.oy - p[1] * v.U];
  const pam = [sp(vp, [0, 2]), sp(vp, [0, 0]), sp(vp, [4, 0])];
  const akb = [sp(vk, Ap), sp(vk, Kt), sp(vk, Bp)];
  return (
    <>
      <Stage>
        <Poly pts={pam} fill="rgba(245,158,11,0.35)" stroke={AMBER} w={8} op={show} />
        <Poly pts={akb} fill="rgba(12,194,129,0.30)" stroke={GREEN} w={8} op={show} />
        <RightMark at={pam[1]} to1={pam[0]} to2={pam[2]} size={26} op={show * t} />
        <RightMark at={akb[1]} to1={akb[0]} to2={akb[2]} size={26} op={show * t} />
      </Stage>
      <Lbl x={1000 - 30} y={640 - 62} tex="2" op={lab} />
      <Lbl x={1010 + 124} y={640 + 44} tex="4" op={lab} />
      <Lbl x={1330 - 56} y={640 - 111} tex="AK" size={50} op={lab} />
      <Lbl x={1330 + 222} y={640 + 44} tex="BK" size={50} op={lab} />
    </>
  );
};

const Sol2Shape: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GZ;
  const { A, B, K, M, P, N } = g.pt;
  const kite = ease(f, l(0, 0.1), 16) * (1 - 0.75 * ease(f, l(4, 0), 12));
  const ticks = ease(f, l(0, 0.3), 12);
  const mp = ease(f, l(0, 0.1), 18);
  const sw = ease(f, l(1, 0.45), 36);
  const swOp = ease(f, l(1, 0.4), 8) * (1 - ease(f, l(2, 0), 10));
  const nMark = ease(f, l(1, 0.85), 10);
  const pN = pulse(f, l(2, 0.05), l(2, 0.35));
  const par = ease(f, l(2, 0.45), 12);
  const arcs = ease(f, l(3, 0.1), 14);
  const angLab = ease(f, l(3, 0.55), 10) * (1 - ease(f, l(4, 0), 8));
  const pam = ease(f, l(4, 0.1), 14);
  const move = ease(f, l(5, 0.1), 50);
  const lab = ease(f, l(5, 0.1) + 55, 10);
  const afterMove = f >= l(5, 0.1) - 4;
  return (
    <>
      <Fig v={ZOOM} id="s2s" L={{ tri: 0.5, triP: 1 }}
        svg={() => (
          <>
            <Poly pts={[P, A, M, K]} fill="rgba(123,97,255,0.22)" op={kite} />
            <Poly pts={[P, A, M]} fill="rgba(245,158,11,0.35)" op={pam} />
            <Seg a={M} b={P} p={mp} color={PURP} w={8} />
            <Seg a={K} b={M} p={1} color={ORANGE} w={6} />
            <Seg a={P} b={A} p={ticks} color="#555" w={6} />
            <Seg a={P} b={K} p={ticks} color="#555" w={6} />
            <Ticks a={P} b={A} color={C.ink} op={ticks} />
            <Ticks a={P} b={K} color={C.ink} op={ticks} />
            <Ticks a={M} b={A} n={2} color={ORANGE} op={ticks} />
            <Ticks a={M} b={K} n={2} color={ORANGE} op={ticks} />
            <Dot p={lerp(A, K, sw)} color={GREEN} r={15} op={swOp} />
            <Dot p={lerp(K, A, sw)} color={ORANGE} r={15} op={swOp} />
            <RightMark at={N} to1={P} to2={K} size={22 + 10 * pN} op={nMark} color={pN > 0.3 ? RED : C.ink} />
            <RightMark at={K} to1={A} to2={B} size={22 + 10 * pN} op={ease(f, l(2, 0.05), 8)} color={pN > 0.3 ? RED : C.ink} />
            <Par a={M} b={P} op={par} at={0.35} />
            <Par a={B} b={K} op={par} at={0.5} />
            <ArcAt c={M} r={70} a0={180} a1={206.565} color={RED} w={9} op={arcs} />
            <ArcAt c={B} r={70} a0={180} a1={206.565} color={RED} w={9} op={arcs} />
            <RightMark at={A} to1={P} to2={M} size={26} op={pam} />
            <Dot p={M} color={ORANGE} op={mp} />
          </>
        )}
        html={() => (
          <>
            <PL g={g} p="A" /><PL g={g} p="B" /><PL g={g} p="K" /><PL g={g} p="P" /><PL g={g} p="M" op={mp} />
            <Lbl x={g.px(1.5, -0.6)[0]} y={g.px(1.5, -0.6)[1] - 0} tex="26.6^\circ" size={48} color={RED} op={angLab} />
            <Lbl x={g.px(5.9, -0.6)[0]} y={g.px(5.9, -0.6)[1]} tex="26.6^\circ" size={48} color={RED} op={angLab} />
            <Lbl x={g.px(0, 1)[0] - 36} y={g.px(0, 1)[1]} tex="2" op={pam * (afterMove && move > 0.01 ? 0 : 1)} />
            <Lbl x={g.px(2, 0)[0]} y={g.px(2, 0)[1] + 46} tex="4" op={pam * (afterMove && move > 0.01 ? 0 : 1)} />
          </>
        )} />
      <Copies t={move} show={ease(f, l(5, 0.05), 8)} lab={lab} />
      <Tag x={PX} y={140} start={l(0, 0.4)} end={l(5, 0)} size={44} w={880} color="#5b3fd9">kite P-A-M-K: matching sides</Tag>
      <Tag x={PX} y={230} start={l(1, 0.15)} end={l(5, 0)} size={44} w={880} color="#5b3fd9">M P is a mirror line</Tag>
      <Tag x={PX} y={320} start={l(2, 0.45)} end={l(5, 0)} size={44} w={880} color={ORANGE}>M P ∥ B K</Tag>
      <Tag x={PX} y={410} start={l(3, 0.1)} end={l(5, 0)} size={44} w={880} color={RED}>matching angles</Tag>
      <Tag x={PX} y={140} start={l(5, 0.1)} size={44} w={880} color="#b45309">same angles, same shape</Tag>
      <R x={PX + 20} y={730} tex="BK=2\cdot AK" size={58} start={l(5, 0.75)} color="#0a6e4a" />
    </>
  );
};

const Sol2Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GZ;
  const x1 = ease(f, l(0, 0.15), 10), x2 = ease(f, l(0, 0.55), 10);
  const e2 = l(2, 0);
  return (
    <>
      <Fig v={ZOOM} id="s2r" L={{ tri: 1, triP: 1 }}
        html={() => (
          <>
            <PL g={g} p="A" /><PL g={g} p="B" /><PL g={g} p="K" />
            <Lbl x={g.px(0.1, 1.7)[0]} y={g.px(0.1, 1.7)[1]} tex="x" op={x1} color="#0a6e4a" />
            <Lbl x={g.px(4.8, 2.5)[0]} y={g.px(4.8, 2.5)[1]} tex="2x" op={x2} color="#0a6e4a" />
            <Lbl x={g.px(4, 0)[0]} y={g.px(4, 0)[1] + 50} tex="8" op={x1} />
          </>
        )} />
      <R y={125} tex="x^2+(2x)^2=8^2" size={52} start={l(1, 0.05)} end={e2} />
      <R y={215} tex="x^2+4x^2=64" size={52} start={l(1, 0.3)} end={e2} />
      <R y={305} tex="5x^2=64" size={52} start={l(1, 0.5)} end={e2} />
      <R y={395} tex="x^2=\dfrac{64}{5}" size={52} start={l(1, 0.7)} end={e2} />
      <R y={125} tex="\text{Area}=\tfrac12\cdot x\cdot2x=x^2" size={54} start={l(2, 0.3)} />
      <R y={255} tex="\text{Area}=\dfrac{64}{5}" size={56} start={l(3, 0.2)} color="#0a6e4a" />
      <AnsChip x={1340} y={215} start={l(3, 0.55)} chime={l(3, 1)} tex="\dfrac{64}{5}" />
      <Chip x={PX} y={520} start={l(4, 0.2)} color={GREEN} w={880} size={42}>Solution 1: base and height</Chip>
      <Chip x={PX} y={650} start={l(4, 0.6)} color={PURP} w={880} size={42}>Solution 2: equal tangents from one point</Chip>
    </>
  );
};

// ---------- traps ----------

const TrapCard: React.FC<{ y: number; start: number; letter: string; tex: string; note: string }> = ({ y, start, letter, tex, note }) => (
  <Chip x={PX - 20} y={y} start={start} color={RED} bg="rgba(239,67,67,0.08)" w={900} size={42}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <span style={{ color: RED, fontSize: 56, fontWeight: 900 }}>{letter}</span>
        <Tex tex={tex} size={50} />
      </div>
      <div style={{ fontSize: 34, fontWeight: 800, color: C.muted, marginTop: 2 }}>{note}</div>
    </div>
  </Chip>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GZ;
  const { B, Q, K, M, H } = g.pt;
  const win = (i: number) => ease(f, l(i, 0.05), 10) * (1 - ease(f, i < 3 ? l(i + 1, 0) : 1e9, 8));
  const wE = win(0), wD = win(1), wB = win(2);
  return (
    <>
      <Fig v={ZOOM} id="trap" L={{ tri: 0.5, triP: 1 }}
        svg={() => (
          <>
            <Seg a={K} b={H} p={1} color={GREEN} w={9} dash="12 9" />
            <Seg a={B} b={Q} p={1} color={RED} w={11} op={wE} />
            <Seg a={M} b={K} p={1} color={RED} w={11} op={wD} />
            <Seg a={g.px(-1.5, 3)} b={g.px(5, 3)} p={1} color={RED} w={7} dash="14 10" op={wB} />
          </>
        )}
        html={() => (
          <>
            <PL g={g} p="A" /><PL g={g} p="B" /><PL g={g} p="K" />
            <Lbl x={g.px(2.4, 0.6)[0]} y={g.px(2.4, 0.6)[1]} tex="16/5" size={46} color={GREEN} />
            <Lbl x={g.px(8.5, 4)[0]} y={g.px(8.5, 4)[1]} tex="8" color={RED} op={wE} />
            <Lbl x={g.px(3.55, 1.8)[0]} y={g.px(3.55, 1.8)[1]} tex="4" color={RED} op={wD} />
            <Lbl x={g.px(5.6, 3)[0]} y={g.px(5.6, 3)[1]} tex="3" color={RED} op={wB} />
          </>
        )} />
      <TrapCard y={120} start={l(0, 0.1)} letter="E" tex="\tfrac12\cdot8\cdot8=32" note="8 is the big radius, far above K" />
      <TrapCard y={285} start={l(1, 0.1)} letter="D" tex="\tfrac12\cdot8\cdot4=16" note="4 is a slanted length" />
      <TrapCard y={450} start={l(2, 0.1)} letter="B" tex="\tfrac12\cdot8\cdot3=12" note="16/5 = 3 1/5, not 3" />
      <TrapCard y={615} start={l(3, 0.1)} letter="A" tex="\textcolor{#ef4343}{\tfrac12}\cdot\dfrac{64}{5}=\dfrac{32}{5}" note="the area already has its one half" />
    </>
  );
};

// ---------- variant ----------

const VIEW_IN: View = { ox: 1160, oy: 710, U: 100 };
const RECT_IN: Rect = { x: 1000, y: 450, w: 860, h: 320 };

const VariantFig: React.FC<{ inset: number; radii: number }> = ({ inset, radii }) => {
  const g = geom(VAR, VFULL);
  const gi = geom(VAR, VIEW_IN);
  return (
    <>
      <Fig s={VAR} v={VFULL} id="vf" L={{ tri: 1, triP: 1 }}
        svg={() => (
          <>
            <Seg a={g.pt.P} b={g.px(-1, 1)} p={radii} color={PURP} w={8} />
            <Seg a={g.pt.Q} b={g.px(-3, 9)} p={radii} color={PURP} w={8} />
          </>
        )}
        html={() => (
          <>
            <PL g={g} p="A" /><PL g={g} p="B" /><PL g={g} p="K" off={[36, -34]} />
            <Lbl x={g.px(-1, 1)[0] - 34} y={g.px(-1, 1)[1]} tex="1" color={PURP} op={radii} />
            <Lbl x={g.px(1.5, 9)[0]} y={g.px(1.5, 9)[1] - 36} tex="9" color={PURP} op={radii} />
          </>
        )} />
      {inset > 0 && (
        <div style={{ opacity: inset }}>
          <div style={{ position: 'absolute', left: RECT_IN.x - 6, top: RECT_IN.y - 6, width: RECT_IN.w + 12, height: RECT_IN.h + 12, border: `5px solid ${C.line}`, borderRadius: 20, background: '#fff' }} />
          <Fig s={VAR} v={VIEW_IN} id="vi" clip={RECT_IN} L={{ tri: 1, triP: 1 }}
            html={() => (
              <>
                <Lbl x={gi.pt.A[0] - 34} y={gi.pt.A[1] + 36} tex="A" size={48} />
                <Lbl x={gi.pt.B[0] + 34} y={gi.pt.B[1] + 36} tex="B" size={48} />
                <Lbl x={gi.pt.K[0] - 38} y={gi.pt.K[1] - 30} tex="K" size={48} />
              </>
            )} />
        </div>
      )}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VariantFig radii={ease(f, l(0, 0.3), 18)} inset={ease(f, l(1, 0.4), 16)} />
      <Chip x={PX} y={130} start={l(0, 0.1)} color={PURP} w={880} size={44}>Same set-up: radii 1 and 9</Chip>
      <Chip x={PX} y={260} start={l(1, 0.3)} color={AMBER} bg="rgba(245,158,11,0.16)"><Tex tex="\text{Area of }AKB=\;?" size={54} /></Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantFig radii={1} inset={1} />
    <Chip x={PX} y={150} start={0} color={AMBER} bg="rgba(245,158,11,0.16)" size={44} w={880}>Radii 1 and 9: area of triangle AKB?</Chip>
    <Countdown scene={scene} seconds={5} x={1420} y={348} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = GVZ;
  const { A, B, K, P, Q, R: Rp, S, H } = g.pt;
  const pq = ease(f, l(0, 0.1), 24);
  const pr = ease(f, l(0, 0.5), 20);
  const sh = ease(f, l(1, 0.1), 14);
  const ks = ease(f, l(2, 0.2), 14);
  const stack = ease(f, l(3, 0.15), 14);
  return (
    <>
      <Fig s={VAR} v={VZOOM} id="vs" L={{ tri: 1, triP: 1 }}
        svg={() => (
          <>
            <Poly pts={[P, Rp, Q]} fill="rgba(123,97,255,0.18)" op={sh} />
            <Seg a={P} b={Q} p={pq} color={PURP} w={9} />
            <Seg a={P} b={Rp} p={pr} color={GRAY} w={6} dash="12 10" />
            <RightMark at={Rp} to1={P} to2={Q} op={pr} />
            <Seg a={P} b={A} p={pq} color="#555" w={6} />
            <Seg a={Q} b={B} p={pq} color="#555" w={6} />
            <Seg a={K} b={S} p={ks} color={ORANGE} w={11} />
            <Seg a={S} b={H} p={stack} color={AMBER} w={11} />
            <Dot p={P} color={PURP} op={pq} /><Dot p={Q} color={PURP} op={pq} />
          </>
        )}
        html={() => (
          <>
            <PL g={g} p="A" /><PL g={g} p="B" /><PL g={g} p="K" />
            <PL g={g} p="P" op={pq} /><PL g={g} p="Q" op={pq} /><PL g={g} p="R" op={pr} />
            <Lbl x={g.px(1.15, 1.4)[0] + 50} y={g.px(1.15, 1.4)[1] - 30} tex="\dfrac45" size={48} color={ORANGE} op={ks} />
            <Lbl x={S[0] + 50} y={(S[1] + H[1]) / 2 + 12} tex="1" size={48} color={AMBER} op={stack} />
          </>
        )} />
      <R y={125} tex="PQ=1+9=10" size={52} start={l(0, 0.2)} end={l(1, 0)} />
      <R y={225} tex="QR=9-1=8" size={52} start={l(0, 0.6)} end={l(1, 0)} />
      <R y={125} tex="10^2-8^2=36" size={52} start={l(1, 0.15)} end={l(2, 0)} />
      <R y={225} tex="AB=6" size={54} start={l(1, 0.6)} end={l(2, 0)} color="#0a6e4a" />
      <R y={125} tex="\dfrac1{10}\cdot8=\dfrac{8}{10}=\dfrac45" size={52} start={l(2, 0.3)} />
      <R y={275} tex="1+\dfrac45=\dfrac95" size={52} start={l(3, 0.3)} />
      <R y={425} tex="\text{Area}=\tfrac12\cdot6\cdot\dfrac95" size={52} start={l(4, 0.1)} />
      <R y={575} tex="=\dfrac{27}{5}" size={56} start={l(4, 0.6)} color="#0a6e4a" />
      <AnsChip x={PX + 330} y={560} start={l(4, 0.65)} chime={l(4, 1)} tex="\dfrac{27}{5}" letter="" />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const sp: Spec = { r: 3, s: 7 };
  const v = fit(sp, CLIP_L);
  const g = geom(sp, v);
  const { A, B, K, P, Q, H } = g.pt;
  const pq = ease(f, l(0, 0.1), 30);
  const lb = ease(f, l(0, 0.6), 12);
  const h = ease(f, l(1, 0.1), 20);
  const mk = ease(f, l(1, 0.55), 10);
  const u: V = [(Q[0] - P[0]) / Math.hypot(Q[0] - P[0], Q[1] - P[1]), (Q[1] - P[1]) / Math.hypot(Q[0] - P[0], Q[1] - P[1])];
  const n: V = [u[1], -u[0]];
  const mid = (a: V, b: V, d: number): V => { const m = lerp(a, b, 0.5); return [m[0] + n[0] * d, m[1] + n[1] * d]; };
  const a = mid(P, K, 46), b = mid(K, Q, 46);
  return (
    <>
      <Fig s={sp} v={v} id="rc" L={{ tri: 0.7, triP: 1 }}
        svg={() => (
          <>
            <Seg a={P} b={Q} p={pq} color={PURP} w={9} />
            <Seg a={K} b={H} p={h} color={ORANGE} w={8} dash="12 10" />
            <RightMark at={K} to1={A} to2={B} size={30} color={GREEN} op={mk} />
            <Dot p={P} color={PURP} op={pq} /><Dot p={Q} color={PURP} op={pq} />
          </>
        )}
        html={() => (
          <>
            <Lbl x={a[0]} y={a[1]} tex="r" size={56} color={PURP} op={lb} />
            <Lbl x={b[0]} y={b[1]} tex="R" size={56} color={PURP} op={lb} />
          </>
        )} />
      <R y={330} tex="K\text{ splits the line }r:R" size={52} start={l(0, 0.6)} />
      <R y={470} tex="\text{height from the ratio}" size={50} start={l(1, 0.2)} color="#c2410c" />
      <R y={600} tex="\text{common tangent}\Rightarrow90^\circ" size={50} start={l(1, 0.6)} color="#0a6e4a" />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-base': Sol1Base,
  'sol1-height': Sol1Height,
  'sol2-angle': Sol2Angle,
  'sol2-shape': Sol2Shape,
  'sol2-area': Sol2Area,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): both circles and the triangle AKB (filled green) with a red "?" at K, radii 2 and 8. No area, no choices.
export const Thumb: React.FC = () => {
  const v = { ox: 90, oy: 625, U: 34 };
  const g = geom(MAIN, v);
  const { A, B, K, P, Q } = g.pt;
  const lab = (x: number, y: number, t: string, col: string, size = 54) => (
    <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={col} paintOrder="stroke" stroke="#fff" strokeWidth={10}>{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Always', <span key="w" style={{ color: C.red }}>90°?</span>]}>
      <svg viewBox="0 0 660 660" style={{ width: '100%', height: '100%' }}>
        <circle cx={P[0]} cy={P[1]} r={g.rr} fill="#fff" stroke={C.ink} strokeWidth={9} />
        <circle cx={Q[0]} cy={Q[1]} r={g.ss} fill="#fff" stroke={C.ink} strokeWidth={9} />
        <line x1={20} y1={A[1]} x2={650} y2={A[1]} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        <path d={`M ${A.join(' ')} L ${K.join(' ')} L ${B.join(' ')} Z`} fill="rgba(12,194,129,0.55)" stroke={GREEN} strokeWidth={13} strokeLinejoin="round" />
        <line x1={P[0]} y1={P[1]} x2={g.px(-2, 2)[0]} y2={P[1]} stroke={PURP} strokeWidth={8} strokeLinecap="round" />
        <line x1={Q[0]} y1={Q[1]} x2={g.px(0, 8)[0]} y2={Q[1]} stroke={PURP} strokeWidth={8} strokeLinecap="round" />
        {lab(g.px(-1, 2)[0], P[1] - 34, '2', PURP, 56)}
        {lab(g.px(4, 8)[0], Q[1] - 36, '8', PURP, 60)}
        {lab(K[0] - 44, K[1] - 54, '?', C.red, 90)}
      </svg>
    </ThumbFrame>
  );
};
