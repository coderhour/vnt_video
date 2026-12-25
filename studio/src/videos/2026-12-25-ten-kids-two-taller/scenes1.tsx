import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Arc, ChoicePills, Chip, Dot, FY, Floor, GREEN, KH, KID, Kid, L, LX, Lbl, Level, Mk, NAVY, NEVER, PAD, PURPLE, PlanKids, QuestionCard, RED, Seat, Spot, TICK, TX, Tally, insertPlan, mergePlans, type Mv, Card } from './parts';

export const O1 = [7, 10, 8, 9, 2, 4, 6, 1, 5, 3]; // intro: kid 5 is blocked
export const O2 = [7, 10, 8, 9, 2, 4, 6, 5, 1, 3]; // a good line
const top = (k: number) => FY - KH(k);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const redT = L(scene, 1, 0.15);
  const i5 = O1.indexOf(5);
  const taller = [1, 4, 2].map((k) => O1.indexOf(k)); // indexes of kids 1, 4, 2
  return (
    <>
      <Floor />
      {O1.map((k, i) => {
        const bt = L(scene, 0, 0.05) + i * 5;
        const b = 40 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - bt) / 14)));
        return <Kid key={k} k={k} x={TX(i)} lift={b} num={0} color={k === 5 && f >= redT ? RED : KID} />;
      })}
      {taller.map((ti, j) => (
        <Arc key={ti} x1={TX(i5)} y1={top(5) - 10} x2={TX(ti)} y2={top(O1[ti]) - 10} start={L(scene, 1, 0.3 + 0.12 * j)} color={RED} bulge={60 + 35 * j} w={5} />
      ))}
      <Chip x={690} y={90} start={L(scene, 1, 0.78)} color={PURPLE} solid size={52}>How many lineups work?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = [18, 24, 30, 36, 42];
  return (
    <>
      <QuestionCard x={110} y={130} w={1700} size={46} hl={[L(scene, 0, 0.3), L(scene, 1, 0.55), L(scene, 2, 0.2)]} />
      <ChoicePills x={300} y={385} start={(i) => sh[i]} />
      <Floor fy={800} />
      {O2.map((k, i) => <Kid key={k} k={k} x={510 + 100 * i} fy={800} s={0.5} num={0} op={ease(f, 8 + i * 3, 10)} />)}
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ten = ease(f, L(scene, 0, 0.7), 12) * (1 - ease(f, L(scene, 3, 0), 8));
  const l4 = L(scene, 4, 0);
  const four = ease(f, L(scene, 3, 0.02), 10);
  const plan: Record<number, Mv[]> = {
    3: [{ t: L(scene, 4, 0.12), to: PAD, dur: 18 }, { t: L(scene, 4, 0.55), to: LX(4, 3), dur: 18 }],
    4: [{ t: L(scene, 4, 0.33), to: LX(4, 2), dur: 18 }],
  };
  const x0 = (k: number) => LX(4, k - 1);
  const taller3 = [1, 2, 3];
  return (
    <>
      <Floor />
      {Array.from({ length: 10 }, (_, i) => i + 1).map((k, i) => (
        <Kid key={k} k={k} x={TX(i)} op={ten} num={ease(f, L(scene, 1, 0.1) + i * 6, 8)} />
      ))}
      <Lbl x={TX(0)} y={190} w={380} align="center" size={50} color={PURPLE} start={L(scene, 1, 0.55)} end={L(scene, 3, 0)}>1 = tallest</Lbl>
      <Lbl x={TX(9)} y={480} w={420} align="center" size={50} color={PURPLE} start={L(scene, 1, 0.8)} end={L(scene, 3, 0)}>10 = shortest</Lbl>
      {['0 ✓', '1 ✓', '2 ✓', '3 ✗'].map((t, j) => (
        <Chip key={j} x={760 + 190 * j} y={100} start={L(scene, 2, 0.12 + 0.18 * j)} end={L(scene, 3, 0)} color={j === 3 ? RED : GREEN} solid size={52}>{t}</Chip>
      ))}
      <Lbl x={760} y={190} w={760} size={46} color={C.ink} start={L(scene, 2, 0.12)} end={L(scene, 3, 0)}>taller kids in front</Lbl>
      <PlanKids kids={[1, 2, 3, 4]} plan={plan} x0={x0} op={four} color={(k, ff) => (k === 4 && ff >= L(scene, 3, 0.25) && ff < L(scene, 4, 0.12) ? RED : undefined)} />
      {taller3.map((k, j) => (
        <Arc key={k} x1={LX(4, 3)} y1={top(4) - 10} x2={LX(4, k - 1)} y2={top(k) - 10} start={L(scene, 3, 0.35 + 0.1 * j)} end={l4} color={RED} bulge={50 + 35 * j} w={5} />
      ))}
      <Card x={1180} y={230} w={680} size={44} start={L(scene, 3, 0.75)} end={l4} color={RED}>blocked = 3 or more taller kids in front</Card>
      {[4, 3].map((k) => (
        <div key={k}>
          <Mk x={LX(4, k === 4 ? 2 : 3) - 25} y={FY + 14} ok start={L(scene, 4, 0.85)} size={50} />
          <Lbl x={LX(4, k === 4 ? 2 : 3)} y={FY + 70} w={200} align="center" size={44} color={GREEN} start={L(scene, 4, 0.85)}>2 taller</Lbl>
        </div>
      ))}
      <Chip x={640} y={100} start={L(scene, 5, 0.25)} color={PURPLE} solid size={50}>Count the lines of 10 with nobody blocked</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={130} w={1200} size={42} />
    <ChoicePills x={110} y={520} start={() => 0} always size={40} gap={14} />
    <Countdown scene={scene} seconds={5} x={1640} y={440} tick={TICK} />
  </>
);

// ============================================================ sol1-tallest
export const Tallest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const plan = mergePlans(
    insertPlan([], 1, [{ s: 0, open: L(scene, 3, 0.25), stay: true }]),
    insertPlan([1], 2, [{ s: 1, open: L(scene, 4, 0.12), leave: L(scene, 4, 0.38) }, { s: 0, open: L(scene, 4, 0.5), stay: true }]),
  );
  const nk = f >= L(scene, 5, 0) ? 3 : f >= L(scene, 4, 0) ? 2 : 1; // the new kid is purple until the next one arrives
  const sk = ease(f, L(scene, 1, 0.0), 10) * (1 - ease(f, L(scene, 3, 0), 8));
  return (
    <>
      <Floor />
      {Array.from({ length: 10 }, (_, i) => (
        <Dot key={i} x={TX(i)} y={190} d={84} size={48} start={L(scene, 0, 0.1 + 0.04 * i)} color={f >= L(scene, 0, 0.7) && i === nk - 1 ? PURPLE : NAVY}>{i + 1}</Dot>
      ))}
      <Seat x={PAD} o={ease(f, L(scene, 1, 0), 10)} />
      {/* the sketch: bars 1, 2, 3 stand, kid 4 waits on the pad */}
      {[1, 2, 3].map((k) => <Kid key={k} k={k} x={LX(3, k - 1)} op={sk} />)}
      <Kid k={4} x={PAD} color={PURPLE} op={sk} />
      <Level y={top(4)} x0={440} x1={1130} start={L(scene, 1, 0.45)} end={L(scene, 3, 0)} />
      <Lbl x={235} y={296} w={210} size={50} color={PURPLE} start={L(scene, 1, 0.6)} end={L(scene, 3, 0)}>all taller</Lbl>
      {['behind 0', 'behind 1', 'behind 2'].map((t, j) => (
        <Chip key={j} x={1330} y={320 + 90 * j} start={L(scene, 2, 0.15 + 0.2 * j)} end={L(scene, 3, 0)} color={GREEN} solid size={46}>{t}</Chip>
      ))}
      {/* kids 1 and 2 build the line; kid 3 waits for its three spots */}
      <PlanKids kids={[1, 2]} plan={plan} appear={{ 1: L(scene, 3, 0), 2: L(scene, 4, 0) }} color={(k) => (k === nk ? PURPLE : undefined)} />
      <Kid k={3} x={PAD} color={PURPLE} op={ease(f, L(scene, 5, 0), 10)} />
      {[0, 1, 2].map((s) => (
        <Spot key={s} x={LX(3, s)} start={L(scene, 5, 0.25)} tG={L(scene, 5, 0.4 + 0.12 * s)} label={s === 0 ? '0 in front' : String(s)} />
      ))}
      <Mk x={LX(2, 1) - 35} y={FY + 12} ok start={L(scene, 4, 0.22)} end={L(scene, 4, 0.38)} size={70} />
      <Mk x={LX(2, 0) - 35} y={FY + 12} ok start={L(scene, 4, 0.62)} end={L(scene, 5, 0)} size={70} />
      <Tally i={0} text="kid 1: 1 way" start={L(scene, 3, 0.7)} />
      <Tally i={1} text="kid 2: 2 ways" start={L(scene, 4, 0.8)} />
      <Tally i={2} text="kid 3: 3 ways" start={L(scene, 5, 0.75)} />
    </>
  );
};

// ============================================================ sol1-rest
const REST_ADDS: [number, number][] = [[5, 2], [6, 2], [7, 0], [8, 1], [9, 2], [10, 1]];
export const Rest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = L(scene, 5, 0);
  // build-layout steps (kid 3 in at the back, kid 4 blocked at the back, then squeezed in behind kid 2)
  const p3 = insertPlan([2, 1], 3, [{ s: 2, open: L(scene, 0, 0.08), stay: true }]);
  const p4 = insertPlan([2, 1, 3], 4, [{ s: 3, open: L(scene, 1, 0.5), leave: L(scene, 1, 0.82) }, { s: 1, open: L(scene, 2, 0.1), stay: true }]);
  // ten-line layout: everyone moves onto the ten slots, then kids 5..10 join
  const mv: Record<number, Mv[]> = {};
  const ord = [2, 4, 1, 3];
  const first = L(scene, 5, 0.02);
  ord.forEach((k, i) => (mv[k] ??= []).push({ t: first, to: TX(i), dur: 20 }));
  const appear: Record<number, number> = {};
  REST_ADDS.forEach(([k, s], j) => {
    const t = L(scene, 5, 0.14 + 0.11 * j);
    ord.forEach((q, idx) => { if (idx >= s) mv[q].push({ t, to: TX(idx + 1), dur: 14 }); });
    ord.splice(s, 0, k);
    (mv[k] ??= []).push({ t: t + 4, to: TX(s), dur: 16, lift: k === 5 ? 60 : 0 });
    appear[k] = k === 5 ? 0 : t;
  });
  const plan = mergePlans(p3, p4, mv);
  const dropLift = (k: number) => (appear[k] > 0 ? 220 * (1 - ease(f, appear[k], 16)) : 0);
  const leaveL = L(scene, 1, 0.82);
  // the new kid is purple until the next one arrives
  const arrive: [number, number][] = [[3, 0], [4, L(scene, 0, 0.35)], [5, L(scene, 4, 0)], ...[6, 7, 8, 9, 10].map((k): [number, number] => [k, appear[k]]), [0, L(scene, 5, 0.85)]];
  const nk = arrive.filter(([, t]) => f >= t).pop()?.[0];
  const taller4 = [2, 1, 3];
  const x0 = (k: number) => (k === 1 ? LX(2, 1) : k === 2 ? LX(2, 0) : PAD);
  return (
    <>
      <Floor />
      <Seat x={PAD} o={(1 - ease(f, l5, 8))} />
      <PlanKids
        kids={[2, 1, 3, 4, 5]}
        plan={plan}
        x0={x0}
        appear={{ 4: L(scene, 0, 0.35), 5: L(scene, 4, 0) }}
        color={(k, ff) => (k === 4 && ff >= L(scene, 1, 0.5) + 14 && ff < leaveL ? RED : k === nk ? PURPLE : undefined)}
      />
      <DropKids plan={plan} appear={appear} dropLift={dropLift} nk={nk} />
      {/* step 4: four grey spots, three green, the last red */}
      {[0, 1, 2, 3].map((s) => (
        <Spot key={`a${s}`} x={LX(4, s)} start={L(scene, 0, 0.55)} end={L(scene, 2, 0.05)} tG={s < 3 ? L(scene, 1, 0.1 + 0.1 * s) : NEVER} tR={s === 3 ? L(scene, 1, 0.42) : NEVER} label={s === 0 ? '0 in front' : String(s)} />
      ))}
      {taller4.map((k, j) => (
        <Arc key={k} x1={LX(4, 3)} y1={top(4) - 10} x2={LX(4, [2, 1, 3].indexOf(k))} y2={top(k) - 10} start={L(scene, 1, 0.62 + 0.06 * j)} end={leaveL} color={RED} bulge={50 + 35 * j} w={5} />
      ))}
      {/* kid 5: five spots */}
      {[0, 1, 2, 3, 4].map((s) => (
        <Spot key={`b${s}`} x={LX(5, s)} start={L(scene, 4, 0.1)} end={l5} tG={s < 3 ? L(scene, 4, 0.3 + 0.05 * s) : NEVER} tR={s >= 3 ? L(scene, 4, 0.5 + 0.06 * s) : NEVER} label={s === 0 ? '0 in front' : String(s)} />
      ))}
      <Lbl x={LX(4, 2)} y={170} w={100} align="center" size={80} color={PURPLE} start={L(scene, 2, 0.6)} end={L(scene, 3, 0.6)}>?</Lbl>
      <Lbl x={LX(4, 3)} y={236} w={100} align="center" size={80} color={PURPLE} start={L(scene, 2, 0.6)} end={L(scene, 3, 0.6)}>?</Lbl>
      <Level y={top(4)} x0={680} x1={1120} start={L(scene, 3, 0.1)} end={L(scene, 4, 0)} />
      <Lbl x={960} y={100} w={900} align="center" size={52} color={PURPLE} start={L(scene, 3, 0.35)} end={L(scene, 4, 0)}>shorter: doesn't count</Lbl>
      <Mk x={LX(4, 2) - 30} y={175} ok start={L(scene, 3, 0.6)} end={L(scene, 4, 0)} size={60} />
      <Mk x={LX(4, 3) - 30} y={241} ok start={L(scene, 3, 0.6)} end={L(scene, 4, 0)} size={60} />
      {[
        ['kid 1: 1 way', 0], ['kid 2: 2 ways', 1], ['kid 3: 3 ways', 2],
      ].map(([t, i]) => <Tally key={String(t)} i={i as number} text={t as string} start={0} end={l5} />)}
      <Tally i={3} text="kid 4: 3 ways" start={L(scene, 1, 0.9)} end={l5} />
      <Tally i={4} text="kid 5: 3 ways" start={L(scene, 4, 0.8)} end={l5} />
      <Lbl x={960} y={100} w={1200} align="center" size={56} color={PURPLE} start={L(scene, 5, 0.8)}>kids 6–10: 3 ways each</Lbl>
    </>
  );
};

/** Kids 6..10 drop into the ten-line layout. */
const DropKids: React.FC<{ plan: Record<number, Mv[]>; appear: Record<number, number>; dropLift: (k: number) => number; nk?: number }> = ({ plan, appear, dropLift, nk }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[6, 7, 8, 9, 10].map((k) => {
        const m = plan[k] ?? [];
        let x = m[0] ? m[0].to : TX(0);
        for (const mv of m.slice(1)) x = x + (mv.to - x) * ease(f, mv.t, mv.dur ?? 18);
        return <Kid key={k} k={k} x={x} lift={dropLift(k)} color={k === nk ? PURPLE : undefined} op={ease(f, appear[k], 8)} />;
      })}
    </>
  );
};
