import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Arc, Bar, Card, ChoicePills, Chip, Dot, Floor, G0, L, Lbl, Mk, Mountain, NEVER, PURPLE, ORANGE, QuestionCard, RED, GREEN, TICK, CHIME, TexRow, Tri, barTop, geo, sx, tG, win, track, type Mv, type Geo } from './parts';

export const VALID = [1, 3, 5, 7, 6, 4, 2];
const BAD = [1, 4, 6, 3, 7, 5, 2];

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = ease(f, L(scene, 0, 0.6), 14);
  return (
    <>
      <Floor g={G0} />
      {VALID.map((k, i) => <Bar key={k} k={k} g={G0} x={sx(G0, i)} />)}
      <div style={{ position: 'absolute', left: 760, top: 14, width: 400, height: 120, borderRadius: 999, border: `6px solid ${RED}`, background: '#fff', color: RED, fontSize: 96, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, 0, 10) }}>
        128?
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={400} height={120}><line x1={30} y1={100} x2={30 + 340 * s} y2={100 - 80 * s} stroke={RED} strokeWidth={10} strokeLinecap="round" /></svg>
      </div>
      <Lbl x={960} y={146} w={800} align="center" size={44} color={C.muted} start={L(scene, 1, 0.2)}>7 kids · 1 rule</Lbl>
    </>
  );
};

// ============================================================ question
const GQ = geo({ fy: 800, hs: 0.55, w: 100 });
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = [L(scene, 3, 0.14), L(scene, 3, 0.42), L(scene, 3, 0.7), L(scene, 4, 0.12), L(scene, 4, 0.55)];
  return (
    <>
      <QuestionCard x={110} y={100} w={1700} size={46} hl={[L(scene, 0, 0.3), L(scene, 1, 0.55)]} />
      <ChoicePills x={470} y={390} start={(i) => sh[i]} />
      <Floor g={GQ} />
      {VALID.map((k, i) => <Bar key={k} k={k} g={GQ} x={sx(GQ, i)} label={0} op={ease(f, 8 + i * 3, 10)} />)}
    </>
  );
};

// ============================================================ asked
const GA = geo({ hs: 0.5, w: 80, sp: 104, cx0: 330 });
const FA = 330, FB = 690;
const ROW_B = [3, 1, 2, 7, 6, 5, 4];
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lab = ease(f, L(scene, 0, 0.3), 12);
  const bo = ease(f, L(scene, 2, 0.4), 12);
  const failT = L(scene, 2, 0.55);
  return (
    <>
      <Floor g={GA} fy={FA} x0={290} x1={1000} />
      {VALID.map((k, i) => <Bar key={k} k={k} g={GA} x={sx(GA, i)} fy={FA} label={lab} op={ease(f, 4 + i * 3, 10)} />)}
      <Floor g={GA} fy={FB} x0={290} x1={1000} o={bo} />
      {ROW_B.map((k, i) => (
        <Bar key={k} k={k} g={GA} x={sx(GA, i)} fy={FB} label={lab} op={bo} color={k === 3 && f >= failT ? RED : undefined} ring={k === 1 && f >= L(scene, 2, 0.65) ? PURPLE : undefined} />
      ))}
      <Lbl x={1100} y={100} start={L(scene, 0, 0.35)} size={46} color={C.ink}>1 = shortest, 7 = tallest</Lbl>
      <Card x={1100} y={190} w={780} size={42} start={L(scene, 1, 0.1)} color={GREEN}>kids 1–6: a taller kid right beside</Card>
      <Mk x={1020} y={FA - 150} ok start={L(scene, 2, 0.12)} size={70} />
      <Mk x={1020} y={FB - 150} ok={false} start={L(scene, 2, 0.8)} size={70} />
      <Lbl x={1110} y={FB - 140} start={L(scene, 2, 0.8)} size={42} color={RED} w={760}>kid 3: only kid 1 beside it</Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={110} w={1180} size={42} />
    <ChoicePills x={110} y={500} start={() => 0} always size={44} gap={16} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ morph planner
/** Lift-slide-drop plan to turn row `from` into row `to`: a kid moves only into a free seat; a cycle is broken by parking one kid at the left. */
export const planMoves = (g: Geo, from: number[], to: number[], t0: number, gap: number, park = -1.7): Record<number, Mv[]> => {
  const pos: Record<number, number> = {};
  from.forEach((k, i) => (pos[k] = i));
  const target: Record<number, number> = {};
  to.forEach((k, i) => (target[k] = i));
  const out: Record<number, Mv[]> = {};
  const lift = (a: number, b: number) => {
    const lo = Math.min(a, b), hi = Math.max(a, b);
    let m = 0;
    Object.entries(pos).forEach(([k, p]) => { if (p > lo && p < hi) m = Math.max(m, g.h(Number(k)) * g.hs); });
    return Math.max(50, m + 28);
  };
  let n = 0;
  const pending = () => Object.keys(pos).map(Number).filter((k) => pos[k] !== target[k]);
  for (let guard = 0; guard < 30 && pending().length; guard++) {
    const occ = new Set(Object.values(pos));
    const k = pending().find((q) => !occ.has(target[q]));
    const t = Math.round(t0 + n * gap);
    if (k !== undefined) {
      (out[k] ??= []).push({ t, to: target[k], dur: 16, lift: lift(pos[k], target[k]) });
      pos[k] = target[k];
    } else {
      const q = pending().find((z) => pos[z] >= 0)!;
      (out[q] ??= []).push({ t, to: park, dur: 16, lift: lift(pos[q], park) });
      pos[q] = park;
    }
    n++;
  }
  return out;
};

// ============================================================ sol1-hilltop
const GH = geo({ hs: 0.7, fy: 660, w: 100 });
export const Hilltop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = L(scene, 5, 0);
  const plan = planMoves(GH, BAD, VALID, L(scene, 5, 0.02), 17);
  const tp = (i: number) => barTop(GH, BAD[i]) - 16;
  const walkMid = (a: number, b: number) => ({ x: (sx(GH, a) + sx(GH, b)) / 2, y: (tp(a) + tp(b)) / 2 - 62 });
  const g1 = walkMid(4, 3), g2 = walkMid(3, 2), g3 = walkMid(2, 1);
  const bad = L(scene, 2, 0.1);
  const done = L(scene, 5, 0.7);
  return (
    <>
      <Floor g={GH} />
      {BAD.map((k, i) => {
        const tr = track(f, i, plan[k] ?? []);
        return <Bar key={k} k={k} g={GH} x={sx(GH, tr.s)} lift={tr.lift} op={ease(f, 4 + i * 3, 10)} />;
      })}
      <Chip x={660} y={80} start={L(scene, 1, 0.15)} end={l5} color={PURPLE} solid size={40}>hilltop = taller than everyone right beside</Chip>
      {/* markers over kid 6 (slot 2) and kid 7 (slot 4) */}
      <Tri x={sx(GH, 4)} y={barTop(GH, 7) - 20} color={GREEN} start={L(scene, 1, 0.55)} end={l5} />
      <Tri x={sx(GH, 2)} y={barTop(GH, 6) - 20} color={GREEN} start={L(scene, 1, 0.55)} end={bad} />
      <Tri x={sx(GH, 2)} y={barTop(GH, 6) - 20} color={RED} start={bad} end={l5} />
      <Lbl x={1480} y={270} w={420} size={44} color={RED} start={L(scene, 2, 0.35)} end={l5}>
        only 7 may be<br />a hilltop
      </Lbl>
      <Arc x1={sx(GH, 4)} y1={tp(4)} x2={sx(GH, 3)} y2={tp(3)} start={L(scene, 3, 0.3)} end={l5} color={GREEN} bulge={40} />
      <Lbl x={g1.x - 30} y={g1.y} w={60} align="center" size={56} color={GREEN} start={L(scene, 3, 0.4)} end={l5}>↓</Lbl>
      <Arc x1={sx(GH, 3)} y1={tp(3)} x2={sx(GH, 2)} y2={tp(2)} start={L(scene, 3, 0.7)} end={l5} color={ORANGE} bulge={40} />
      <Lbl x={g2.x - 30} y={g2.y} w={60} align="center" size={56} color={ORANGE} start={L(scene, 3, 0.8)} end={l5}>↑</Lbl>
      <Arc x1={sx(GH, 2)} y1={tp(2)} x2={sx(GH, 1)} y2={tp(1)} start={L(scene, 4, 0.3)} end={l5} color={GREEN} bulge={40} />
      <Lbl x={g3.x - 30} y={g3.y} w={60} align="center" size={56} color={GREEN} start={L(scene, 4, 0.4)} end={l5}>↓</Lbl>
      <Chip x={sx(GH, 2) - 120} y={barTop(GH, 6) - 140} start={L(scene, 4, 0.6)} end={l5} color={RED} solid size={44}>hilltop!</Chip>
      <Mk x={sx(GH, 2) + 130} y={barTop(GH, 6) - 120} ok={false} start={L(scene, 4, 0.7)} end={l5} size={64} />
      <Mountain g={GH} row={VALID} start={L(scene, 5, 0.78)} fillAt={L(scene, 6, 0.05)} />
      <Chip x={sx(GH, 3) - 80} y={barTop(GH, 7) - 110} start={L(scene, 6, 0.4)} color={GREEN} solid size={44}>top</Chip>
      <Lbl x={1480} y={270} w={420} size={44} color={GREEN} start={L(scene, 6, 0.55)}>a mountain!</Lbl>
      <Lbl x={80} y={270} w={400} size={44} color={C.muted} start={done} end={L(scene, 6, 0)}>rise, then fall</Lbl>
    </>
  );
};

// ============================================================ sol1-sides
const GS = geo({ fy: 740, hs: 0.45, w: 76 });
const HF = 270, LANE = 525;
const HX = (k: number) => 680 + 140 * (k - 1);
const SIDE: Record<number, [number, number]> = { 2: [0, 0], 5: [0, 1], 6: [0, 2], 4: [1, 4], 3: [1, 5], 1: [1, 6] };
const sideT = (scene: Parameters<SceneComponent>[0]['scene']): Record<number, number> => ({
  2: L(scene, 2, 0.2), 5: L(scene, 2, 0.45), 6: L(scene, 2, 0.7), 4: L(scene, 3, 0.2), 3: L(scene, 3, 0.45), 1: L(scene, 3, 0.7),
});
export const Sides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = sideT(scene);
  const final = [2, 5, 6, 7, 4, 3, 1];
  const l4 = L(scene, 4, 0);
  const l5 = L(scene, 5, 0);
  const tops = final.map((k, i) => [sx(GS, i), barTop(GS, k) - 14] as [number, number]);
  const chipX = (i: number) => 560 + i * 140;
  return (
    <>
      <Floor g={GS} />
      <Bar k={7} g={GS} x={sx(GS, 3)} op={ease(f, 4, 12)} />
      {range(6).map((i) => {
        const k = i + 1;
        const [side, slot] = SIDE[k];
        const t = T[k];
        const a = ease(f, t, 16), b = ease(f, t + 16, 22), c = ease(f, t + 38, 16);
        const x = HX(k) + (sx(GS, slot) - HX(k)) * b;
        const fy = HF + (LANE - HF) * a + (GS.fy - LANE) * c;
        void side;
        return <Bar key={k} k={k} g={GS} x={x} fy={fy} op={ease(f, 6 + i * 3, 10)} />;
      })}
      {range(6).map((i) => {
        const k = i + 1;
        const [side] = SIDE[k];
        const t = T[k];
        const o = ease(f, L(scene, 0, 0.35), 12) * (1 - ease(f, l4, 8));
        if (o <= 0) return null;
        const picked = f >= t - 6;
        const col = side === 0 ? PURPLE : ORANGE;
        return (
          <div key={k} style={{ position: 'absolute', left: HX(k) - 62, top: 14, width: 124, height: 54, borderRadius: 999, boxSizing: 'border-box', border: `4px solid ${picked ? col : '#c5cbd9'}`, background: picked ? col : '#fff', color: picked ? '#fff' : C.muted, opacity: o * (1 - 0.0), fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
            <span style={{ opacity: !picked || side === 0 ? 1 : 0.35 }}>L</span>
            <span style={{ opacity: !picked || side === 1 ? 1 : 0.35 }}>R</span>
          </div>
        );
      })}
      <Chip x={60} y={600} start={L(scene, 1, 0.15)} color={PURPLE} size={40}>left: going up</Chip>
      <Chip x={1450} y={600} start={L(scene, 1, 0.55)} color={ORANGE} size={40}>right: going down</Chip>
      {[0, 1, 2, 4, 5, 6].map((i, n) => {
        const nb = i < 3 ? i + 1 : i - 1; // neighbour toward the top
        return <Arc key={i} x1={tops[i][0]} y1={tops[i][1]} x2={tops[nb][0]} y2={tops[nb][1]} start={L(scene, 4, 0.15 + n * 0.1)} end={L(scene, 5, 0.4)} color={C.green} bulge={34} w={7} />;
      })}
      <Mk x={1560} y={470} ok start={L(scene, 4, 0.75)} end={L(scene, 5, 0.4)} size={70} />
      {range(6).map((i) => (
        <Dot key={i} x={chipX(i)} y={190} start={L(scene, 5, 0.1 + i * 0.12)} d={84}>2</Dot>
      ))}
      {range(5).map((i) => (
        <Lbl key={i} x={chipX(i) + 70} y={158} w={70} align="center" size={50} color={C.muted} start={L(scene, 5, 0.16 + i * 0.12)}>×</Lbl>
      ))}
      <TexRow x={960} y={290} w={900} tex={`=2^6=${tG('64')}`} size={96} start={L(scene, 6, 0.5)} />
      <ChoicePills x={700} y={34} start={() => L(scene, 6, 0.7)} green={3} greenT={L(scene, 6, 0.9)} />
      <Answer x={1650} y={360} value="D" start={L(scene, 6, 0.92)} chime={CHIME} />
    </>
  );
};
void [pop, win];
