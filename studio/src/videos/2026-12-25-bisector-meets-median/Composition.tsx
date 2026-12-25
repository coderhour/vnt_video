import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import {
  AMBERF, AnsChip, ArcAt, BLUEF, CHIME, Chip, Fig, GREEN, Lbl, MAIN, ORANGE, OK, P, PINKF, PURP, PX, Par, R, RED, RightMark, Seg, SLUG, Ticks, TICK, VAR, VV, W,
  geo, lerp, poly, pulse, type G, type V,
} from './parts';

export { SLUG };

const CH = ['4', '\\dfrac92', '5', '\\dfrac{16}3', '6'];
const f3 = (a: V, b: V, c: V) => poly(a, b, c);

// ---------- shared pieces ----------

const SmallChoices: React.FC<{ y: number; x?: number; size?: number }> = ({ y, x = PX, size = 48 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 960, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
    {CH.map((c, i) => (
      <div key={i} style={{ background: C.card, borderRadius: 18, padding: '14px 14px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ color: C.muted, fontSize: 30 }}>{'ABCDE'[i]}</span>
        <Tex tex={c} size={size} />
      </div>
    ))}
  </div>
);

/** Equal ticks AB = AM (after the fold). */
const FoldTicks: React.FC<{ g: G; op: number }> = ({ g, op }) => (
  <>
    <Ticks a={g.A} b={g.B} at={0.4} color={ORANGE} op={op} />
    <Ticks a={g.A} b={g.M} at={0.4} color={ORANGE} op={op} />
  </>
);

/** Copy of triangle A K B flipped over A K (p: 0 = on ABK, 1 = on AMK). */
const Flip: React.FC<{ g: G; p: number; op: number }> = ({ g, p, op }) => {
  if (op <= 0) return null;
  const s = 1 - 2 * p;
  const B2: V = [g.B[0], g.A[1] + s * (g.B[1] - g.A[1])];
  return <polygon points={f3(g.A, g.K, B2)} fill="rgba(249,115,22,0.38)" stroke={ORANGE} strokeWidth={6} strokeLinejoin="round" opacity={op} />;
};

const TitleChip: React.FC<{ y: number; start: number; end: number; tex: string; letter: string }> = ({ y, start, end, tex, letter }) => (
  <Chip x={PX} y={y} start={start} end={end} color={RED} bg="rgba(239,67,67,0.10)">
    <span style={{ color: C.muted, fontSize: 40 }}>Choice {letter}</span><Tex tex={tex} size={56} color={RED} />
  </Chip>
);

const Prompt: React.FC<{ x: number; y: number; w: number; size: number; children: React.ReactNode }> = ({ x, y, w, size, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.07)' }}>{children}</div>
);

// ---------- intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = geo(MAIN, W);
  const ac = pulse(f, l(0, 0.1), l(1, 0));
  const rp = ease(f, l(1, 0.1), 30);
  return (
    <Fig v={W} L={{ arcs: 1, rm: 1, mTicks: 1, five: 1, bm6: 1, adGlow: ac * 0 }}
      svg={() => (
        <>
          <Seg a={g.A} b={g.C} color={ORANGE} w={18} op={0.25 + 0.75 * ac} />
          {rp > 0 && rp < 1 && <circle cx={g.K[0]} cy={g.K[1]} r={26 + 40 * rp} fill="none" stroke={ORANGE} strokeWidth={6} opacity={1 - rp} />}
        </>
      )}
      html={() => <Lbl x={1050} y={768} tex="AC=\,?" color={ORANGE} op={ease(f, l(0, 0.1), 12)} size={64} />} />
  );
};

// ---------- question ----------

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const ad = ease(f, l(0, 0.45), 24);
  const m = ease(f, l(1, 0.3), 12);
  const bm = ease(f, l(1, 0.75), 18);
  const rm = ease(f, l(2, 0.05), 10);
  const five = ease(f, l(2, 0.5), 12);
  const six = ease(f, l(2, 0.75), 12);
  const g = geo(MAIN, P);
  return (
    <>
      <Fig v={P} L={{ ad, bm, mOn: m, mTicks: ease(f, l(1, 0.5), 14), rm, five, bm6: six, arcs: ease(f, l(0, 0.7), 10) * (1 + 0 * pulse(f, 0, 1)), adGlow: pulse(f, l(3, 0.05), l(4, 0)), dOn: ad > 0.95 ? 1 : 0 }}
        svg={() => <Seg a={g.A} b={g.D} p={0} />} />
      <Prompt x={PX} y={110} w={980} size={38}>
        In triangle ABC, the bisector of ∠BAC meets BC at D, and M is the midpoint of AC. AD ⟂ BM, AB = 5 and BM = 6. What is AD?
      </Prompt>
      <SmallChoices y={340} size={64} />
    </>
  );
};

// ---------- asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig v={P} L={{ arcs: 1, rm: 1, mTicks: 1, five: 1, bm6: 1, kOn: ease(f, l(1, 0.3), 10), adGlow: pulse(f, l(2, 0.1), l(2, 0.9)), bmGlow: pulse(f, l(0, 0.55), l(0, 0.95)) }} />
      <Chip x={PX} y={150} start={l(0, 0.1)} color={PURP}><Tex tex="\angle BAD=\angle DAC" size={52} /></Chip>
      <Chip x={PX} y={290} start={l(0, 0.55)} color={GREEN}><Tex tex="AM=MC" size={52} /></Chip>
      <Chip x={PX} y={430} start={l(1, 0.3)} color={C.ink}><Tex tex="AD\perp BM\text{ at }K" size={52} /></Chip>
      <Chip x={PX} y={590} start={l(2, 0.2)} color={ORANGE} bg="rgba(249,115,22,0.14)"><Tex tex="AD=\,?" size={60} /></Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig v={P} L={{ arcs: 1, rm: 1, mTicks: 1, five: 1, bm6: 1 }} />
    <Countdown scene={scene} seconds={5} x={1400} y={360} tick={TICK} />
    <SmallChoices y={610} />
  </>
);

// ---------- solution 1 ----------

const Fold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const tint = ease(f, l(0, 0.2), 16);
  const flip = ease(f, l(2, 0.2), 50);
  const gone = 1 - ease(f, l(3, 0.5), 14);
  const tk = ease(f, l(3, 0.15), 10);
  return (
    <>
      <Fig v={P} L={{ arcs: 1, rm: 1, mTicks: 1, five: 1, bm6: 1, kOn: 1, triOp: 1 - 0.55 * tint }}
        under={(g) => (
          <>
            <polygon points={f3(g.A, g.B, g.K)} fill={BLUEF} opacity={tint} />
            <polygon points={f3(g.A, g.M, g.K)} fill={PINKF} opacity={tint} />
          </>
        )}
        svg={(g) => (
          <>
            <Seg a={g.A} b={g.K} color={ORANGE} w={14} op={ease(f, l(1, 0.6), 10) * (1 - ease(f, l(2, 0), 10))} />
            <Flip g={g} p={flip} op={ease(f, l(2, 0.05), 6) * gone} />
            <RightMark at={g.K} to1={g.A} to2={g.B} op={ease(f, l(1, 0.35), 10)} />
            <FoldTicks g={g} op={tk} />
            <Seg a={g.A} b={g.M} color={ORANGE} w={0} />
          </>
        )}
        html={(g) => <Lbl x={g.A[0] + 85} y={g.A[1] + 135} tex="5" color={ORANGE} op={tk} />} />
      <Chip x={PX} y={150} start={l(1, 0.1)} end={l(3, 0)} color={PURP} size={46}><span>✓</span><span>equal angles at A</span></Chip>
      <Chip x={PX} y={270} start={l(1, 0.4)} end={l(3, 0)} color={C.ink} size={46}><span>✓</span><span>right angles at K</span></Chip>
      <Chip x={PX} y={390} start={l(1, 0.7)} end={l(3, 0)} color={ORANGE} size={46}><span>✓</span><span>shared side AK</span></Chip>
      <R y={160} tex="AM=AB=5" start={l(3, 0.1)} color={ORANGE} />
      <R y={290} tex="AC=2\cdot5=10" start={l(3, 0.55)} />
    </>
  );
};

const Ak: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const t0 = ease(f, l(0, 0.1), 10);
  const t3 = ease(f, l(0, 0.4), 10);
  const tri = ease(f, l(1, 0.05), 14);
  const four = ease(f, l(1, 0.65), 10);
  const kd = pulse(f, l(2, 0.35), 1e9);
  return (
    <>
      <Fig v={P} L={{ arcs: 1, rm: 1, mTicks: 1, five: 1, bm6: 1 - ease(f, l(0, 0.45), 8), kOn: 1 }}
        under={(g) => <polygon points={f3(g.A, g.B, g.K)} fill={BLUEF} opacity={tri} />}
        svg={(g) => (
          <>
            <FoldTicks g={g} op={1} />
            <Ticks a={g.B} b={g.K} n={3} color={RED} op={t0} />
            <Ticks a={g.K} b={g.M} n={3} color={RED} op={t0} />
            <Seg a={g.K} b={g.D} color={ORANGE} w={16} op={kd} />
          </>
        )}
        html={(g) => (
          <>
            <Lbl x={g.K[0] + 36} y={(g.B[1] + g.K[1]) / 2} tex="3" op={t3} />
            <Lbl x={g.K[0] + 36} y={(g.K[1] + g.M[1]) / 2} tex="3" op={t3} />
            <Lbl x={(g.A[0] + g.K[0]) / 2} y={g.K[1] + 48} tex="4" op={four} color={GREEN} />
          </>
        )} />
      <R y={160} tex="BK=KM=6\div2=3" start={l(0, 0.3)} end={l(2, 0)} />
      <R y={280} tex="AK^2=5^2-3^2=25-9=16" start={l(1, 0.35)} end={l(2, 0)} />
      <R y={400} tex="AK=4" start={l(1, 0.7)} end={l(2, 0)} color={GREEN} />
      <Chip x={PX} y={160} start={l(2, 0.05)} color={RED} bg="rgba(239,67,67,0.10)"><span style={{ color: C.muted, fontSize: 40 }}>Choice A</span><Tex tex="4" size={56} color={RED} /><span style={{ color: RED, fontSize: 44 }}>only to K!</span></Chip>
      <Chip x={PX} y={310} start={l(2, 0.45)} color={ORANGE} bg="rgba(249,115,22,0.14)"><Tex tex="KD=\,?" size={58} /></Chip>
    </>
  );
};

const Extend: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const line = ease(f, l(0, 0.15), 26);
  const ext = ease(f, l(0, 0.5), 22);
  const par = ease(f, l(0, 0.35), 12);
  const rr = ease(f, l(0, 0.85), 10);
  const tri = ease(f, l(1, 0.1), 16);
  return (
    <>
      <Fig v={P} L={{ arcs: 1, rm: 1, mTicks: 1, five: 1, kOn: 1 }}
        under={(g) => (
          <>
            <polygon points={f3(g.A, g.K, g.M)} fill={PINKF} opacity={tri} />
            <polygon points={f3(g.A, g.R, g.C)} fill={AMBERF} opacity={tri} />
          </>
        )}
        svg={(g) => (
          <>
            <FoldTicks g={g} op={1} />
            <Seg a={[g.C[0], g.C[1]]} b={[g.C[0], g.B[1] + 30]} p={line} color={ORANGE} w={7} dash="16 12" />
            <Seg a={g.D} b={g.R} p={ext} color={PURP} w={8} dash="16 12" />
            <Par at={lerp(g.B, g.K, 0.5)} op={par} />
            <Par at={lerp(g.C, g.R, 0.5)} op={par} />
            <RightMark at={g.R} to1={g.D} to2={g.C} op={rr} />
            {rr > 0 && <circle cx={g.R[0]} cy={g.R[1]} r={10} fill={ORANGE} opacity={rr} />}
          </>
        )}
        html={(g) => (
          <>
            <Lbl x={g.R[0] + 40} y={g.R[1] - 26} tex="R" color={ORANGE} op={rr} />
            <Lbl x={g.C[0] + 44} y={(g.C[1] + g.R[1]) / 2} tex="6" op={ease(f, l(2, 0.75), 10)} />
          </>
        )} />
      <R y={160} tex="CR\parallel BM" start={l(0, 0.4)} end={l(1, 0.1)} color={ORANGE} />
      <R y={160} tex="\triangle AKM\sim\triangle ARC" start={l(1, 0.15)} end={l(2, 0)} />
      <R y={290} tex="\text{same angles, same shape}" start={l(1, 0.5)} end={l(2, 0)} size={48} color={C.muted} />
      <R y={160} tex="AC=2\cdot AM" start={l(2, 0.1)} />
      <R y={280} tex="AR=2\cdot4=8" start={l(2, 0.4)} />
      <R y={400} tex="CR=2\cdot3=6" start={l(2, 0.7)} />
    </>
  );
};

const Kd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const tint = ease(f, l(0, 0.2), 16);
  const rm = ease(f, l(1, 0.15), 10);
  const arc = ease(f, l(1, 0.6), 12);
  const end = ease(f, l(4, 0.05), 12);
  const BARX = 950, BARW = 800, BARY = 235;
  const bar = ease(f, l(3, 0.15), 14) * (1 - end);
  const cut = ease(f, l(3, 0.45), 14);
  return (
    <>
      <Fig v={P} L={{ arcs: 1, rm: 1, mTicks: 0, five: 0, kOn: 1, triOp: 1 - 0.5 * tint, adGlow: end }}
        under={(g) => (
          <>
            <polygon points={f3(g.B, g.K, g.D)} fill={BLUEF} opacity={tint} />
            <polygon points={f3(g.C, g.R, g.D)} fill={PINKF} opacity={tint} />
          </>
        )}
        svg={(g) => (
          <>
            <Seg a={g.C} b={[g.C[0], g.B[1] + 30]} color={ORANGE} w={7} dash="16 12" />
            <Seg a={g.D} b={g.R} color={PURP} w={8} dash="16 12" />
            <circle cx={g.R[0]} cy={g.R[1]} r={10} fill={ORANGE} />
            <RightMark at={g.R} to1={g.D} to2={g.C} op={rm} />
            <ArcAt c={g.D} r={46} a0={180} a1={246} color={RED} w={8} op={arc} />
            <ArcAt c={g.D} r={46} a0={0} a1={66} color={RED} w={8} op={arc} />
          </>
        )}
        html={(g) => (
          <>
            <Lbl x={g.R[0] + 40} y={g.R[1] - 26} tex="R" color={ORANGE} />
            <Lbl x={g.K[0] + 36} y={(g.B[1] + g.K[1]) / 2} tex="3" op={ease(f, l(2, 0.25), 10)} />
            <Lbl x={g.C[0] + 44} y={(g.C[1] + g.R[1]) / 2} tex="6" op={ease(f, l(2, 0.45), 10)} />
          </>
        )} />
      <R y={160} tex="BK=3,\;CR=6" start={l(2, 0.15)} end={l(3, 0)} />
      <R y={270} tex="6=2\cdot3\;\to\;\times2" start={l(2, 0.5)} end={l(3, 0)} color={ORANGE} />
      <R y={390} tex="DR=2\cdot KD" start={l(2, 0.75)} end={l(3, 0)} color={RED} />
      <R y={130} tex="KR=8-4=4" start={l(3, 0.05)} end={l(4, 0)} />
      {bar > 0 && (
        <>
          <Stage>
            <g opacity={bar}>
              <rect x={BARX} y={BARY} width={BARW / 3} height={80} fill={GREEN} opacity={0.8} />
              <rect x={BARX + BARW / 3} y={BARY} width={(2 * BARW) / 3} height={80} fill={PURP} opacity={0.7} />
              <rect x={BARX} y={BARY} width={BARW} height={80} fill="none" stroke={C.ink} strokeWidth={6} />
              <line x1={BARX + BARW / 3} y1={BARY} x2={BARX + BARW / 3} y2={BARY + 80} stroke={C.ink} strokeWidth={6} opacity={cut} />
              <line x1={BARX + (2 * BARW) / 3} y1={BARY} x2={BARX + (2 * BARW) / 3} y2={BARY + 80} stroke={C.ink} strokeWidth={6} opacity={cut} />
            </g>
          </Stage>
          <Lbl x={BARX + BARW / 6} y={BARY + 130} tex="KD" color={GREEN} op={bar * cut} />
          <Lbl x={BARX + (2 * BARW) / 3} y={BARY + 130} tex="DR" color={PURP} op={bar * cut} />
        </>
      )}
      <R y={440} tex="KD=\dfrac43" start={l(3, 0.7)} end={l(4, 0)} color={GREEN} />
      <R y={160} tex="AD=4+\dfrac43=\dfrac{12}3+\dfrac43" start={l(4, 0.1)} />
      <R y={290} tex="=\dfrac{16}3" start={l(4, 0.4)} color={OK} />
      <AnsChip x={PX + 40} y={500} start={l(4, 0.55)} chime={l(4, 1)} tex="\dfrac{16}3" letter="D" />
    </>
  );
};

// ---------- solution 2 ----------

const Whole: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const a = ease(f, l(1, 0.15), 16);
  const b = ease(f, l(2, 0.25), 16);
  const hgt = ease(f, l(2, 0.5), 20);
  const FOOT = geo(MAIN, P).px(1.12, -0.84);
  return (
    <>
      <Fig v={P} L={{ arcs: 1, rm: 1, mTicks: 1, five: 1, kOn: 1 }}
        under={(g) => (
          <>
            <polygon points={f3(g.A, g.B, g.M)} fill={BLUEF} opacity={a} />
            <polygon points={f3(g.C, g.B, g.M)} fill={PINKF} opacity={b} />
          </>
        )}
        svg={(g) => (
          <>
            <FoldTicks g={g} op={1} />
            <Seg a={g.A} b={g.K} color={ORANGE} w={14} op={a * (1 - b)} />
            <Seg a={g.B} b={FOOT} p={hgt} color={ORANGE} w={6} dash="12 10" />
            <RightMark at={FOOT} to1={g.B} to2={g.A} op={hgt} size={22} />
          </>
        )}
        html={(g) => (
          <>
            <Lbl x={(g.A[0] + g.K[0]) / 2} y={g.K[1] + 48} tex="4" color={GREEN} op={ease(f, l(0, 0.3), 10)} />
            <Lbl x={g.px(1.75, 0.95)[0]} y={g.px(1.75, 0.95)[1]} tex="h" color={ORANGE} op={hgt} />
          </>
        )} />
      <Chip x={PX} y={150} start={l(0, 0.3)} end={l(1, 0.2)} color={GREEN}><Tex tex="AK=4" size={52} /></Chip>
      <Chip x={PX} y={290} start={l(0, 0.6)} end={l(1, 0.2)} color={ORANGE}><Tex tex="AC=10" size={52} /></Chip>
      <R y={160} tex="ABM=\dfrac12\cdot6\cdot4=12" start={l(1, 0.3)} />
      <R y={290} tex="CBM=12" start={l(2, 0.35)} color={PURP} />
      <R y={420} tex="12+12=24" start={l(3, 0.15)} color={ORANGE} size={64} />
    </>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const perp = ease(f, l(0, 0.15), 22);
  const tint = ease(f, l(1, 0.1), 16);
  const g0 = geo(MAIN, P);
  const F1 = g0.px(256 / 75, 64 / 25), F2 = g0.px(256 / 75, -64 / 25);
  const BARX = 950, BARW = 800, BARY = 215;
  const bar = ease(f, l(2, 0.05), 14);
  return (
    <>
      <Fig v={P} L={{ arcs: 1, rm: 0, mTicks: 1, five: 1, bmOp: 1 - ease(f, l(0, 0), 14), kOn: 0 }}
        under={(g) => (
          <>
            <polygon points={f3(g.A, g.B, g.D)} fill={BLUEF} opacity={tint} />
            <polygon points={f3(g.A, g.C, g.D)} fill={PINKF} opacity={tint} />
          </>
        )}
        svg={(g) => (
          <>
            <Seg a={g.D} b={F1} p={perp} color={ORANGE} w={6} dash="12 10" />
            <Seg a={g.D} b={F2} p={perp} color={ORANGE} w={6} dash="12 10" />
            <RightMark at={F1} to1={g.D} to2={g.A} op={perp} size={22} />
            <RightMark at={F2} to1={g.D} to2={g.A} op={perp} size={22} />
            <Ticks a={g.D} b={F1} color={ORANGE} op={ease(f, l(0, 0.7), 10)} />
            <Ticks a={g.D} b={F2} color={ORANGE} op={ease(f, l(0, 0.7), 10)} />
          </>
        )}
        html={() => (
          <>
            <Lbl x={(g0.D[0] + F1[0]) / 2 - 64} y={(g0.D[1] + F1[1]) / 2} tex="h" color={ORANGE} op={ease(f, l(0, 0.75), 10)} />
            <Lbl x={(g0.D[0] + F2[0]) / 2 - 64} y={(g0.D[1] + F2[1]) / 2} tex="h" color={ORANGE} op={ease(f, l(0, 0.75), 10)} />
          </>
        )} />
      <R y={140} tex="ABD=\dfrac12\cdot5\cdot h" start={l(1, 0.2)} end={l(2, 0)} color={BLUEF.replace('0.28', '1').replace('60,131,246', '40,100,220')} />
      <R y={300} tex="ACD=\dfrac12\cdot10\cdot h" start={l(1, 0.45)} end={l(2, 0)} color="#c21e7a" />
      <R y={460} tex="ABD:ACD=1:2" start={l(1, 0.75)} end={l(2, 0)} />
      <R y={130} tex="\text{whole}=24" start={l(2, 0.05)} />
      <Stage>
        <g opacity={bar}>
          <rect x={BARX} y={BARY} width={BARW / 3} height={80} fill="rgba(60,131,246,0.55)" />
          <rect x={BARX + BARW / 3} y={BARY} width={(2 * BARW) / 3} height={80} fill="rgba(236,72,153,0.45)" />
          <rect x={BARX} y={BARY} width={BARW} height={80} fill="none" stroke={C.ink} strokeWidth={6} />
          <line x1={BARX + BARW / 3} y1={BARY} x2={BARX + BARW / 3} y2={BARY + 80} stroke={C.ink} strokeWidth={6} />
          <line x1={BARX + (2 * BARW) / 3} y1={BARY} x2={BARX + (2 * BARW) / 3} y2={BARY + 80} stroke={C.ink} strokeWidth={6} />
        </g>
      </Stage>
      <Lbl x={BARX + BARW / 6} y={BARY + 130} tex="ABD" op={bar} />
      <Lbl x={BARX + (2 * BARW) / 3} y={BARY + 130} tex="ACD" op={bar} />
      <R y={440} tex="ABD=24\div3=8" start={l(2, 0.55)} color={ORANGE} />
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const a = ease(f, l(0, 0.1), 16);
  const bk = ease(f, l(0, 0.5), 16);
  return (
    <>
      <Fig v={P} L={{ arcs: 0, rm: 0, mTicks: 0, five: 0, bm: 0, triOp: 1 - 0.7 * a, kOn: 0 }}
        under={(g) => <polygon points={f3(g.A, g.B, g.D)} fill={BLUEF} opacity={a} />}
        svg={(g) => (
          <>
            <polygon points={f3(g.A, g.B, g.D)} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" opacity={a} />
            <Seg a={g.A} b={g.D} color={ORANGE} w={16} op={a} />
            <Seg a={g.B} b={g.K} p={bk} color={GREEN} w={9} dash="14 10" />
            <RightMark at={g.K} to1={g.A} to2={g.B} op={bk} />
          </>
        )}
        html={(g) => <Lbl x={g.K[0] + 36} y={(g.B[1] + g.K[1]) / 2} tex="3" color={GREEN} op={bk} />} />
      <R y={150} tex="\text{height }BK=3" start={l(0, 0.4)} color={GREEN} />
      <R y={250} tex="\dfrac12\cdot AD\cdot3=8" start={l(1, 0.1)} />
      <R y={400} tex="AD\cdot3=16" start={l(1, 0.4)} />
      <R y={520} tex="AD=\dfrac{16}3\;\checkmark" start={l(1, 0.65)} color={OK} />
      <Sequence from={l(1, 1)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Chip x={PX} y={680} start={l(2, 0.3)} color={PURP} size={42}><span>Know the area? Use the length as a base.</span></Chip>
    </>
  );
};

// ---------- traps ----------

const Median: React.FC<{ op: number }> = ({ op }) => {
  if (op <= 0) return null;
  const P1: V = [1080, 600], P2: V = [1640, 600], P3: V = [1360, 250];
  const mid = (a: V, b: V): V => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const G: V = [(P1[0] + P2[0] + P3[0]) / 3, (P1[1] + P2[1] + P3[1]) / 3];
  const m1 = mid(P1, P2), m2 = mid(P2, P3);
  return (
    <>
      <Stage>
        <g opacity={op}>
          <polygon points={poly(P1, P2, P3)} fill="rgba(51,51,51,0.04)" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <Seg a={P3} b={m1} color={GREEN} w={8} />
          <Seg a={P1} b={m2} color={PURP} w={8} />
          <circle cx={G[0]} cy={G[1]} r={10} fill={RED} />
        </g>
      </Stage>
      <Lbl x={G[0] - 38} y={(P3[1] + G[1]) / 2} tex="2" color={RED} op={op} size={48} />
      <Lbl x={G[0] - 38} y={(G[1] + m1[1]) / 2} tex="1" color={OK} op={op} size={48} />
      <Lbl x={(P1[0] + G[0]) / 2 - 14} y={(P1[1] + G[1]) / 2 - 40} tex="2" color={RED} op={op} size={48} />
      <Lbl x={(G[0] + m2[0]) / 2 + 10} y={(G[1] + m2[1]) / 2 + 40} tex="1" color={OK} op={op} size={48} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const fl = Math.sin(((f - l(0, 0.55)) / 8) * Math.PI) ** 2 * ease(f, l(0, 0.5), 4) * (1 - ease(f, l(1, 0), 4));
  const aA = ease(f, l(0, 0.1), 10) * (1 - ease(f, l(1, 0), 8));
  const bow = ease(f, l(2, 0.1), 16) * (1 - ease(f, l(3, 0), 10));
  const parts = ease(f, l(2, 0.5), 12) * (1 - ease(f, l(3, 0), 10));
  return (
    <>
      <Fig v={P} L={{ arcs: 1, rm: 1, five: 1, kOn: 1 }}
        under={(g) => (
          <>
            <polygon points={f3(g.B, g.K, g.D)} fill={BLUEF} opacity={bow} />
            <polygon points={f3(g.C, g.R, g.D)} fill={PINKF} opacity={bow} />
          </>
        )}
        svg={(g) => (
          <>
            <Seg a={g.A} b={g.K} color={RED} w={16} op={aA} />
            <Seg a={g.K} b={g.D} color={ORANGE} w={16} op={fl} />
            <Seg a={g.D} b={g.C} color={RED} w={9} op={parts} />
            <Seg a={g.B} b={g.D} color={OK} w={9} op={parts} />
            <Seg a={g.C} b={g.R} color={ORANGE} w={5} dash="14 10" op={bow * 0.6} />
            <Seg a={g.D} b={g.R} color={PURP} w={5} dash="14 10" op={bow * 0.6} />
          </>
        )}
        html={(g) => (
          <>
            <Lbl x={g.D[0] + 118} y={(g.B[1] + g.D[1]) / 2 - 10} tex="\text{1 part}" color={OK} op={parts} size={48} />
            <Lbl x={g.D[0] + 168} y={(g.D[1] + g.C[1]) / 2 + 20} tex="\text{2 parts}" color={RED} op={parts} size={48} />
          </>
        )} />
      <TitleChip y={110} start={l(0, 0.05)} end={l(1, 0)} tex="4" letter="A" />
      <R y={300} tex="AK=4" start={l(0, 0.3)} end={l(1, 0)} color={RED} />
      <R y={420} tex="\text{only part of }AD" start={l(0, 0.6)} end={l(1, 0)} size={52} color={RED} />
      <TitleChip y={110} start={l(1, 0.05)} end={l(3, 0)} tex="6" letter="E" />
      <Median op={ease(f, l(1, 0.15), 14) * (1 - ease(f, l(2, 0), 8))} />
      <Chip x={PX + 100} y={700} start={l(1, 0.5)} end={l(2, 0)} color={PURP} size={44}><span>true for two medians</span></Chip>
      <R y={300} tex="4+2=6\;\color{red}{\text{✗}}" start={l(2, 0.05)} end={l(3, 0)} color={RED} />
      <R y={420} tex="AD\text{ is not a median}" start={l(2, 0.45)} end={l(3, 0)} size={50} />
      <R y={540} tex="CD=2\cdot BD" start={l(2, 0.7)} end={l(3, 0)} color={ORANGE} />
      <TitleChip y={110} start={l(3, 0.05)} end={l(5, 0)} tex="\dfrac92" letter="B" />
      <R y={300} tex="BK=4,\;KM=2\;\color{red}{\text{✗}}" start={l(3, 0.35)} end={l(4, 0)} color={RED} />
      <R y={300} tex="AK=\sqrt{25-16}=3" start={l(4, 0.1)} end={l(5, 0)} />
      <R y={420} tex="AD=3\cdot\dfrac32=\dfrac92\;\color{red}{\text{✗}}" start={l(4, 0.35)} end={l(5, 0)} color={RED} />
      <R y={560} tex="\text{fold: }BK=KM=3\;\checkmark" start={l(4, 0.7)} end={l(5, 0)} color={OK} />
      <TitleChip y={110} start={l(5, 0.05)} end={1e9} tex="5" letter="C" />
      <R y={300} tex="KD=5-4=1\;\color{red}{\text{✗}}" start={l(5, 0.3)} color={RED} />
      <R y={420} tex="1\neq\dfrac43" start={l(5, 0.6)} color={RED} />
    </>
  );
};

// ---------- variant ----------

const VFig: React.FC<{ L?: Parameters<typeof Fig>[0]['L']; under?: Parameters<typeof Fig>[0]['under']; svg?: Parameters<typeof Fig>[0]['svg']; html?: Parameters<typeof Fig>[0]['html'] }> = ({ L, under, svg, html }) => (
  <Fig s={VAR} v={VV} L={{ arcs: 1, rm: 1, mTicks: 1, five: 1, fiveTex: '13', bm6: 1, num: '10', ...L }} under={under} svg={svg} html={html} />
);

const VCard: React.FC<{ start?: number }> = () => (
  <Prompt x={960} y={110} w={920} size={44}>
    AD bisects ∠A, M is the midpoint of AC, AD ⟂ BM, AB = 13, BM = 10. AD = ?
  </Prompt>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VFig L={{ adGlow: pulse(f, l(0, 0.3), l(0, 0.7)), bmGlow: pulse(f, l(1, 0.1), l(1, 0.4)) }} />
      <VCard />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VFig />
    <VCard />
    <Countdown scene={scene} seconds={5} x={1420} y={620} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const tint = ease(f, l(0, 0.1), 14) * (1 - ease(f, l(1, 0), 10));
  const flip = ease(f, l(0, 0.35), 40);
  const ab = ease(f, l(1, 0.1), 14);
  const e3 = ease(f, l(3, 0), 12);
  return (
    <>
      <VFig L={{ bm6: 1 - ease(f, l(0, 0.5), 8), kOn: ease(f, l(0, 0.2), 8) }}
        under={(g) => (
          <>
            <polygon points={f3(g.A, g.B, g.K)} fill={BLUEF} opacity={tint} />
            <polygon points={f3(g.A, g.M, g.K)} fill={PINKF} opacity={tint} />
            <polygon points={f3(g.A, g.B, g.M)} fill={BLUEF} opacity={ab * (1 - ease(f, l(2, 0), 10))} />
            <polygon points={f3(g.A, g.B, g.D)} fill={BLUEF} opacity={ease(f, l(2, 0.5), 14)} />
          </>
        )}
        svg={(g) => (
          <>
            <Flip g={g} p={flip} op={ease(f, l(0, 0.3), 6) * (1 - ease(f, l(1, 0), 10))} />
            <Seg a={g.A} b={g.D} color={ORANGE} w={e3 > 0 ? 14 : 0} op={e3} />
          </>
        )}
        html={(g) => (
          <>
            <Lbl x={g.K[0] + 50} y={(g.B[1] + g.K[1]) / 2} tex="5" color={GREEN} op={ease(f, l(0, 0.35), 10)} />
            <Lbl x={g.K[0] + 50} y={(g.K[1] + g.M[1]) / 2} tex="5" color={GREEN} op={ease(f, l(0, 0.35), 10) * (1 - ease(f, l(1, 0), 10))} />
            <Lbl x={(g.A[0] + g.K[0]) / 2} y={g.K[1] + 48} tex="12" color={GREEN} op={ease(f, l(0, 0.8), 10)} />
          </>
        )} />
      <R x={960} y={150} tex="BK=KM=5" start={l(0, 0.3)} end={l(1, 0)} />
      <R x={960} y={260} tex="AK^2=169-25=144" start={l(0, 0.55)} end={l(1, 0)} />
      <R x={960} y={370} tex="AK=12" start={l(0, 0.8)} end={l(1, 0)} color={GREEN} />
      <R x={960} y={150} tex="\dfrac12\cdot10\cdot12=60" start={l(1, 0.1)} end={l(2, 0)} />
      <R x={960} y={290} tex="2\cdot60=120" start={l(1, 0.6)} end={l(2, 0)} color={ORANGE} />
      <R x={960} y={150} tex="AC=26=2\cdot13" start={l(2, 0.1)} end={l(3, 0)} />
      <R x={960} y={290} tex="ABD=120\div3=40" start={l(2, 0.55)} end={l(3, 0)} color={ORANGE} />
      <R x={960} y={150} tex="\dfrac12\cdot AD\cdot5=40" start={l(3, 0.1)} />
      <R x={960} y={310} tex="AD\cdot5=80" start={l(3, 0.4)} />
      <R x={960} y={440} tex="AD=16" start={l(3, 0.65)} color={OK} size={64} />
      <AnsChip x={1100} y={580} start={l(3, 0.7)} chime={l(3, 1)} tex="16" letter="" />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const tint = ease(f, l(0, 0.1), 14) * (1 - ease(f, l(1, 0), 10));
  const flip = ease(f, l(0, 0.3), 40);
  const abd = ease(f, l(1, 0.1), 16);
  return (
    <>
      <Fig v={P} L={{ arcs: 1, rm: 1, mTicks: 0, five: 1, kOn: 1, triOp: 1 - 0.5 * abd }}
        under={(g) => (
          <>
            <polygon points={f3(g.A, g.B, g.K)} fill={BLUEF} opacity={tint} />
            <polygon points={f3(g.A, g.M, g.K)} fill={PINKF} opacity={tint} />
            <polygon points={f3(g.A, g.B, g.D)} fill={BLUEF} opacity={abd} />
          </>
        )}
        svg={(g) => (
          <>
            <Flip g={g} p={flip} op={ease(f, l(0, 0.25), 6) * (1 - ease(f, l(1, 0), 10))} />
            <FoldTicks g={g} op={ease(f, l(0, 0.7), 10)} />
          </>
        )} />
      <R y={170} tex="AB=AM" start={l(0, 0.7)} color={ORANGE} size={64} />
      <R y={330} tex="24\div3=\dfrac12\cdot AD\cdot3" start={l(1, 0.3)} size={56} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-fold': Fold,
  'sol1-ak': Ak,
  'sol1-extend': Extend,
  'sol1-kd': Kd,
  'sol2-whole': Whole,
  'sol2-split': Split,
  'sol2-finish': Finish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): triangle with bisector "?" and median, right angle, equal arcs, 5 and 6. No answer.
export const Thumb: React.FC = () => {
  const g = geo(MAIN, { ox: 60, oy: 250, U: 60 });
  const lab = (x: number, y: number, t: string, col: string, size = 72) => (
    <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={col} paintOrder="stroke" stroke="#fff" strokeWidth={12}>{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How', <span key="w" style={{ color: C.red }}>far?</span>]}>
      <svg viewBox="0 0 650 650" style={{ width: '100%', height: '100%' }}>
        <polygon points={poly(g.A, g.B, g.C)} fill="rgba(60,131,246,0.14)" stroke={C.ink} strokeWidth={11} strokeLinejoin="round" />
        <line x1={g.A[0]} y1={g.A[1]} x2={g.D[0]} y2={g.D[1]} stroke={C.red} strokeWidth={16} strokeLinecap="round" />
        <line x1={g.B[0]} y1={g.B[1]} x2={g.M[0]} y2={g.M[1]} stroke={GREEN} strokeWidth={14} strokeLinecap="round" />
        <RightMark at={g.K} to1={g.A} to2={g.M} size={30} />
        <ArcAt c={g.A} r={64} a0={-33} a1={-3} color={PURP} w={10} />
        <ArcAt c={g.A} r={64} a0={3} a1={33} color={PURP} w={10} />
        {lab(125, 115, '5', C.ink)}
        {lab(g.K[0] + 56, (g.K[1] + g.M[1]) / 2 + 30, '6', GREEN)}
        {lab((g.A[0] + g.D[0]) / 2, (g.A[1] + g.D[1]) / 2 - 8, '?', C.red, 110)}
      </svg>
    </ThumbFrame>
  );
};
