import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { Scene, SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { AMB, Badge, Bench, Box, CAPS, CHIME, Cap, Caps, Chips, Court, Crowd, Diagram, GRN, Hl, K, L, Lock, RED, RuleChip, Stage, StepOne, TE, TICK, Tag, TexBox, VI, X3, XY, capSlot, crowd, cs, route, win } from './parts';

const chime = (scene: Scene, i: number) => (
  <Sequence from={Math.max(0, L(scene, i, 1) - 8)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.28} /></Sequence>
);
const home = (i: number) => crowd(i);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = L(scene, 1, 0.1);
  const routes: Record<number, K[]> = {
    0: route(home(0), [[s, [home(0)[0] - 18, home(0)[1] - 28], 14]]),
    1: route(home(1), [[s, [home(1)[0] + 18, home(1)[1] + 28], 14]]),
    2: route(home(2), [[L(scene, 1, 0.5), [home(2)[0] - 18, home(2)[1] - 28], 14]]),
    3: route(home(3), [[L(scene, 1, 0.5), [home(3)[0] + 18, home(3)[1] + 28], 14]]),
  };
  void f;
  return (
    <>
      <Stage>
        <Crowd name routes={routes} />
        <Court cy={430} pulse={L(scene, 0, 0.3)} />
        <Court cy={680} pulse={L(scene, 0, 0.4)} />
      </Stage>
      <Box x={1000} y={330} w={880} start={L(scene, 0, 0.5)} align="center" style={{ fontSize: 84, fontWeight: 900, color: C.violet }}>Hundreds of ways!</Box>
      <RuleChip x={1060} y={560} t="Ann + Ben" start={L(scene, 1, 0.1)} fs={50} />
      <RuleChip x={1060} y={660} t="Cy + Dee" start={L(scene, 1, 0.5)} fs={50} />
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const m = (i: number, t = 0.1) => L(scene, i, t);
  const lit = (i: number) => win(useCurrentFrame(), m(2, i === 0 ? 0.05 : 0.55), 1e9);
  return (
    <>
      <Stage s={0.8}>
        <Crowd name />
        <Court cy={430} />
        <Court cy={680} />
      </Stage>
      <RuleChip x={60} y={745} t="Ann + Ben" start={m(2, 0.05)} fs={44} crossed={lit(0)} />
      <RuleChip x={400} y={745} t="Cy + Dee" start={m(2, 0.55)} fs={44} crossed={lit(1)} />
      <Box x={850} y={90} w={1030} start={2} style={{ fontSize: 40, lineHeight: 1.32 }}>
        Eight players are split into <Mark on={m(0, 0.3)}>two doubles matches</Mark>. Each match has <Mark on={m(0, 0.65)}>two teams of two players</Mark>.
        <div style={{ marginTop: 8 }}>The matches have <Mark on={m(1, 0.2)}>no names</Mark>, and the two teams in a match have <Mark on={m(1, 0.65)}>no names</Mark>.</div>
        <div style={{ marginTop: 8 }}><Mark on={m(2, 0.05)}>Ann and Ben refuse to be on the same team.</Mark> <Mark on={m(2, 0.55)}>So do Cy and Dee.</Mark></div>
        <div style={{ marginTop: 8 }}><Mark on={m(3, 0.1)}>In how many ways can the matches be set up?</Mark></div>
      </Box>
      <Chips x={850} y={700} fs={52} start={(i) => (i < 2 ? m(4, 0.15 + 0.4 * i) : m(5, 0.12 + 0.28 * (i - 2)))} />
    </>
  );
};

// ============================================================ asked
const P1: XY[] = [cs(0, 0), cs(0, 1), cs(0, 2), cs(1, 0), cs(0, 3), cs(1, 1), cs(1, 2), cs(1, 3)]; // A B C D E F G H : AB v CE / DF v GH
const flip = (p: XY): XY => [p[0], p[1] === 430 ? 680 : 430];
const P3: XY[] = [cs(0, 0), cs(0, 2), cs(1, 0), cs(1, 2), cs(0, 1), cs(0, 3), cs(1, 1), cs(1, 3)]; // AE v BF / CG v DH
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.25), t2 = L(scene, 2, 0.1);
  const routes: Record<number, K[]> = {};
  for (let i = 0; i < 8; i++) routes[i] = route(P1[i], [[t1, flip(P1[i]), 22], [t2, P3[i], 24]]);
  const pulseP = (k: number) => win(f, L(scene, 0, 0.1 + 0.12 * k), L(scene, 0, 0.1 + 0.12 * k) + 20);
  const halos: XY[] = [[350, 430], [690, 430], [350, 680], [690, 680]];
  return (
    <>
      <Stage>
        <Court cy={430} net={L(scene, 0, 0.62)} />
        <Court cy={680} net={L(scene, 0, 0.75)} />
        {halos.map((h, k) => (
          <div key={k} style={{ position: 'absolute', left: h[0] - 110, top: h[1] - 62, width: 220, height: 124, borderRadius: 40, border: `5px solid ${pulseP(k) ? AMB : 'rgba(0,0,0,0)'}`, boxShadow: pulseP(k) ? '0 0 0 8px rgba(245,159,10,0.35)' : undefined }} />
        ))}
        <Crowd routes={routes} />
      </Stage>
      <Box y={120} w={840} start={L(scene, 0, 0.1)} color={C.violet} style={{ fontSize: 48 }}>who is with <b>whom</b></Box>
      <Box y={230} w={840} start={L(scene, 0, 0.6)} color={C.blue} style={{ fontSize: 48 }}>which teams <b>play each other</b></Box>
      {f >= t1 && f < t2 && <Box y={400} w={840} start={t1 + 12} color={C.blue} style={{ fontSize: 48 }}>swap the matches: <b>same setup</b></Box>}
      <RuleChip x={1020} y={560} t="A + B partners" start={t2 + 8} fs={46} />
      <Box y={660} w={840} start={t2 + 18} color={GRN} style={{ fontSize: 46 }}><span style={{ color: GRN }}>✓ OK</span>: Ann and Ben play against each other</Box>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage s={0.8}>
      <Crowd name />
      <Court cy={430} />
      <Court cy={680} />
    </Stage>
    <Box x={850} y={90} w={570} start={2} style={{ fontSize: 34, lineHeight: 1.3 }}>
      8 players, 2 doubles matches (2 teams of 2 each). No names for matches or teams. Ann and Ben are not on the same team, and neither are Cy and Dee.
      <div style={{ fontWeight: 900, marginTop: 6 }}>How many ways can the matches be set up?</div>
    </Box>
    <Chips x={850} y={540} fs={48} gap={10} w={560} start={() => 6} />
    <Countdown scene={scene} seconds={5} x={1670} y={430} tick={TICK} />
  </>
);

// ============================================================ sol1-steps
const TEAMS4: [number, number][] = [[0, 2], [1, 3], [4, 5], [6, 7]]; // AC BD EF GH
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const routes: Record<number, K[]> = {};
  TEAMS4.forEach(([a, b], c) => {
    routes[a] = route(home(a), [[L(scene, 1, 0.15 + 0.1 * c), capSlot(c, 0), 24]]);
    routes[b] = route(home(b), [[L(scene, 1, 0.2 + 0.1 * c), capSlot(c, 1), 24]]);
  });
  const a0 = [L(scene, 2, 0.08), L(scene, 2, 0.38), L(scene, 2, 0.68), L(scene, 3, 0)];
  const cyc = a0.findIndex((a, j) => f >= a && f < a0[j + 1]);
  const lines: [number, number][][] = [
    [[1, 0], [2, 3]],
    [[2, 0], [1, 3]],
    [[3, 0], [1, 2]],
  ];
  const draw = (c: number) => CAPS[c];
  const rows = ['AC v BD, EF v GH', 'AC v EF, BD v GH', 'AC v GH, BD v EF'];
  return (
    <>
      <Stage>
        <Caps glow={(c, ff) => c === 0 && ff >= L(scene, 2, 0.02) && ff < L(scene, 3, 0)} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1000} height={900}>
          {cyc >= 0 && lines[cyc] && (() => {
            const [[ta], [ua, ub]] = lines[cyc];
            const p0 = draw(0), p1 = draw(ta), q0 = draw(ua), q1 = draw(ub);
            const e = ease(f, a0[cyc], 14);
            return (
              <>
                <line x1={p0[0]} y1={p0[1]} x2={p0[0] + (p1[0] - p0[0]) * e} y2={p0[1] + (p1[1] - p0[1]) * e} stroke={AMB} strokeWidth={12} strokeLinecap="round" />
                <line x1={q0[0]} y1={q0[1]} x2={q0[0] + (q1[0] - q0[0]) * ease(f, a0[cyc] + 14, 14)} y2={q0[1] + (q1[1] - q0[1]) * ease(f, a0[cyc] + 14, 14)} stroke={VI} strokeWidth={12} strokeLinecap="round" />
              </>
            );
          })()}
        </svg>
        <Crowd name routes={routes} />
      </Stage>
      <Box y={115} w={540} start={L(scene, 0, 0.15)} style={{ fontSize: 40, whiteSpace: 'nowrap' }}>Step 1: make 4 teams</Box>
      <Box y={205} w={600} start={L(scene, 0, 0.55)} style={{ fontSize: 40, whiteSpace: 'nowrap' }}>Step 2: who plays whom?</Box>
      {rows.map((r, i) => (
        <Box key={i} y={340 + 90 * i} w={620} start={L(scene, 3, 0.1 + 0.2 * i)} color={C.blue} style={{ fontSize: 42, whiteSpace: 'nowrap' }}>{r}</Box>
      ))}
      <X3 start={L(scene, 3, 0.75)} />
      <RuleChip x={1580} y={125} t="A + B" start={L(scene, 4, 0.1)} from={L(scene, 4, 0.1)} fs={30} />
      <RuleChip x={1745} y={125} t="C + D" start={L(scene, 4, 0.1)} from={L(scene, 4, 0.1)} fs={30} />
    </>
  );
};

// ============================================================ sol1-total
export const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, u: number) => L(scene, i, u);
  const back = t(2, 0);
  const dr = (j: number) => t(2, 0.04 + 0.24 * j + 0.14);
  const rp = (i: number, first: number, c: number, s0: 0 | 1, j: number): K[] =>
    route(home(i), [[first, capSlot(c, s0), 22], [back, home(i), 10], [dr(j) + (s0 ? 8 : 0), capSlot(c, s0), 18]]);
  const routes: Record<number, K[]> = {
    0: rp(0, t(0, 0.12), 0, 0, 0),
    2: rp(2, t(0, 0.8), 0, 1, 0),
    1: rp(1, t(1, 0.05), 1, 0, 1),
    5: rp(5, t(1, 0.28), 1, 1, 1),
    3: rp(3, t(1, 0.42), 2, 0, 2),
    6: rp(6, t(1, 0.58), 2, 1, 2),
    4: rp(4, t(1, 0.78), 3, 0, 3),
    7: rp(7, t(1, 0.82), 3, 1, 3),
  };
  const glow = (i: number, ff: number) =>
    (win(ff, t(0, 0.3), t(0, 0.78)) && i !== 0) ||
    (win(ff, t(1, 0.1), t(1, 0.3)) && [3, 4, 5, 6, 7].includes(i)) ||
    (win(ff, t(1, 0.45), t(1, 0.6)) && [4, 6, 7].includes(i));
  const arrow = [0, 1, 3, 4].findIndex((_, j) => win(f, t(2, 0.04 + 0.24 * j), t(2, 0.04 + 0.24 * (j + 1))));
  const who = [0, 1, 3, 4][arrow];
  return (
    <>
      <Stage>
        <Caps />
        <Crowd name routes={routes} glow={glow} />
        {arrow >= 0 && (
          <>
            <div style={{ position: 'absolute', left: crowd(who)[0] - 40, top: 118, width: 80, textAlign: 'center', fontSize: 64, color: RED, fontWeight: 900 }}>▼</div>
            <div style={{ position: 'absolute', left: 250, top: 100, fontSize: 0 }} />
          </>
        )}
      </Stage>
      <StepOne start={0} dim />
      <X3 start={0} />
      {arrow >= 0 && <Tag x={1020} y={585} start={t(2, 0.02)} size={46} color={RED}>▼ first still waiting</Tag>}
      <Box y={270} w={440} start={t(0, 0.4)} color={AMB} style={{ fontSize: 46, display: undefined }}>7 choices</Box>
      <Box y={350} w={440} start={t(1, 0.12)} color={AMB} style={{ fontSize: 46, display: undefined }}>5 choices</Box>
      <Box y={430} w={440} start={t(1, 0.47)} color={AMB} style={{ fontSize: 46, display: undefined }}>3 choices</Box>
      <Box y={510} w={440} start={t(1, 0.8)} color={AMB} style={{ fontSize: 46, display: undefined }}>1 choice</Box>
      <TexBox y={650} w={720} start={t(3, 0.55)} color={C.blue} tex="7\times5\times3\times1=105" size={62} />
      <Tag x={1020} y={760} start={t(3, 0.7)} size={44} color={C.blue}>all sets of teams</Tag>
    </>
  );
};

// ============================================================ sol1-bad
export const Bad: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, u: number) => L(scene, i, u);
  const r2 = t(2, 0.08);
  const routes: Record<number, K[]> = {
    0: route(home(0), [[t(0, 0.3), capSlot(0, 0)], [r2, home(0)], [t(2, 0.4), capSlot(2, 0)]]),
    1: route(home(1), [[t(0, 0.4), capSlot(0, 1)], [r2, home(1)], [t(2, 0.4), capSlot(3, 0)]]),
    2: route(home(2), [[t(1, 0.45), capSlot(1, 0)], [r2, capSlot(0, 0)]]),
    4: route(home(4), [[t(1, 0.5), capSlot(1, 1)], [r2, home(4)], [t(2, 0.5), capSlot(1, 0)]]),
    3: route(home(3), [[t(1, 0.6), capSlot(2, 0)], [r2, capSlot(0, 1)]]),
    6: route(home(6), [[t(1, 0.65), capSlot(2, 1)], [r2, home(6)], [t(2, 0.55), capSlot(1, 1)]]),
    5: route(home(5), [[t(1, 0.75), capSlot(3, 0)], [r2, home(5)], [t(2, 0.6), capSlot(2, 1)]]),
    7: route(home(7), [[t(1, 0.8), capSlot(3, 1)], [r2, home(7)], [t(2, 0.65), capSlot(3, 1)]]),
  };
  const glow = (i: number, ff: number) => (win(ff, t(1, 0.1), t(1, 0.4)) && i >= 2) || (win(ff, t(2, 0.35), t(2, 0.55)) && ![2, 3].includes(i));
  return (
    <>
      <Stage>
        <Caps />
        <Crowd name routes={routes} glow={glow} />
        {f < r2 && f >= t(0, 0.6) && <Lock c={0} start={t(0, 0.6)} />}
        {f >= r2 + 20 && <Lock c={0} start={r2 + 20} />}
      </Stage>
      <StepOne start={0} />
      <X3 start={0} />
      <TexBox y={330} w={620} start={t(1, 0.3)} color={VI} tex="5\times3\times1=15" size={62} />
      <Tag x={1670} y={350} start={t(1, 0.4)} size={42} color={VI}>A with B</Tag>
      <TexBox y={460} w={620} start={t(2, 0.5)} color={TE} tex="5\times3\times1=15" size={62} />
      <Tag x={1670} y={480} start={t(2, 0.6)} size={42} color={TE}>C with D</Tag>
    </>
  );
};

// ============================================================ sol1-overlap
export const Overlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, u: number) => L(scene, i, u);
  const l1 = t(1, 0), l2 = t(2, 0), l3 = t(3, 0), l4 = t(4, 0);
  const pairs: [number, number][][] = [[[4, 5], [6, 7]], [[4, 6], [5, 7]], [[4, 7], [5, 6]]];
  const routes: Record<number, K[]> = {
    0: route(home(0), [[l2 + 4, capSlot(0, 0)]]), 1: route(home(1), [[l2 + 4, capSlot(0, 1)]]),
    2: route(home(2), [[l2 + 4, capSlot(1, 0)]]), 3: route(home(3), [[l2 + 4, capSlot(1, 1)]]),
  };
  for (let i = 4; i < 8; i++) {
    const steps: [number, XY, number][] = pairs.map((p, j) => {
      const c = p.findIndex((q) => q.includes(i));
      return [t(2, 0.18 + 0.2 * j), capSlot(2 + c, p[c][0] === i ? 0 : 1), 20] as [number, XY, number];
    });
    routes[i] = route(home(i), steps);
  }
  const caps = f >= l2 && f < l3;
  const show = (i: number) => (caps ? 1 : 0);
  const gx = f >= l4 ? ease(f, t(4, 0.05), 18) : 0;
  const x3x = 1690 + (1250 - 1690) * gx, x3y = 205 + (655 - 205) * gx;
  return (
    <>
      {caps && (
        <Stage>
          <Caps />
          <Crowd name routes={routes} ops={(i) => show(i)} />
          {f >= l2 + 20 && <Lock c={0} start={l2 + 20} />}
          {f >= l2 + 20 && <Lock c={1} start={l2 + 28} />}
        </Stage>
      )}
      {f < l2 && (
        <Stage>
          <Diagram start={0} tokA={t(1, 0.4)} tokB={t(1, 0.62)} both={f >= t(1, 0.62) + 20} />
        </Stage>
      )}
      {f >= l3 && (
        <Stage s={0.82} ox={30} oy={40}>
          <Diagram start={l3} tokA={-100} tokB={-100} plus={t(3, 0.25)} both />
        </Stage>
      )}
      <StepOne start={0} />
      <div style={{ opacity: 1 - ease(f, t(4, 0.5), 8) }}><X3 start={0} x={x3x} y={x3y} /></div>
      <TexBox y={310} w={680} start={t(0, 0.35)} tex="105-15-15=75" size={54} />
      <Tag x={1720} y={325} start={t(0, 0.7)} size={52} color={AMB}>Done?</Tag>
      <TexBox y={420} w={620} start={t(2, 0.75)} tex="3\times1=3" size={60} color={RED} />
      <TexBox y={530} w={480} start={t(3, 0.5)} tex="75+3=78" size={60} color={GRN} />
      <Tag x={1530} y={548} start={t(3, 0.62)} size={42} color={GRN}>sets of teams</Tag>
      <TexBox y={640} w={620} start={t(4, 0.52)} tex="78\times3=234" size={60} color={GRN} />
      <Chips x={1020} y={770} fs={48} gap={8} hl={0} hlAt={t(4, 0.92)} start={() => 0} />
      {chime(scene, 4)}
    </>
  );
};

// ============================================================ sol2-case1
export const Case1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, u: number) => L(scene, i, u);
  const routes: Record<number, K[]> = {
    0: route(home(0), [[t(0, 0.55), capSlot(0, 0)]]),
    2: route(home(2), [[t(1, 0.7), capSlot(0, 1)]]),
  };
  const glow = (i: number, ff: number) => (win(ff, t(1, 0.2), t(1, 0.65)) && (i === 2 || i === 3)) || (win(ff, t(3, 0.05), t(3, 0.5)) && [1, 3, 4, 5, 6, 7].includes(i));
  return (
    <>
      <Stage>
        <Cap c={0} />
        <Crowd name routes={routes} glow={glow} cross={(i, ff) => i === 1 && ff >= t(0, 0.8) && ff < t(1, 0.7)} />
        {f >= t(0, 0.6) && f < t(1, 0.7) + 16 && <div style={{ position: 'absolute', left: 335, top: 435, fontSize: 80, fontWeight: 900, color: VI }}>?</div>}
      </Stage>
      <StepOne start={0} tick={f >= t(2, 0.2)} />
      <Box y={205} w={300} start={t(1, 0.1)} color={VI} style={{ fontSize: 46 }}>Case 1</Box>
      <Box y={300} w={440} start={t(1, 0.35)} color={AMB} style={{ fontSize: 46 }}>2 choices</Box>
      <TexBox y={430} w={620} start={t(3, 0.4)} color={C.blue} tex="5\times3\times1=15" size={60} />
      <TexBox y={545} w={620} start={t(3, 0.8)} color={GRN} tex="2\times15=30" size={60} />
    </>
  );
};

// ============================================================ sol2-case2
export const Case2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, u: number) => L(scene, i, u);
  const pairs: [number, number][][] = [[[1, 5], [6, 7]], [[1, 6], [5, 7]], [[1, 7], [5, 6]]];
  const routes: Record<number, K[]> = {
    0: [[0, ...capSlot(0, 0)]],
    4: route(home(4), [[t(0, 0.7), capSlot(0, 1)]]),
    2: route(home(2), [[t(2, 0.1), capSlot(1, 0)]]),
    3: route(home(3), [[t(2, 0.1), capSlot(1, 1)]]),
  };
  for (const i of [1, 5, 6, 7]) {
    routes[i] = route(home(i), pairs.map((p, j) => {
      const c = p.findIndex((q) => q.includes(i));
      return [t(2, 0.4 + 0.15 * j), capSlot(2 + c, p[c][0] === i ? 0 : 1), 20] as [number, XY, number];
    }));
  }
  const glow = (i: number, ff: number) => (win(ff, t(0, 0.2), t(0, 0.65)) && [4, 5, 6, 7].includes(i)) || (win(ff, t(1, 0.6), t(2, 0.1)) && (i === 2 || i === 3));
  const off = 1 - ease(f, t(5, 0), 10);
  const rows = [
    { y: 295, node: <Box y={0} w={440} start={t(0, 0.3)} color={AMB} style={{ fontSize: 44 }}>4 choices</Box> },
    { y: 383, node: <TexBox y={0} w={480} start={t(1, 0.3)} tex="15" size={52} color={C.blue} /> },
    { y: 471, node: <TexBox y={0} w={480} start={t(2, 0.8)} tex="15-3=12" size={52} color={RED} /> },
    { y: 559, node: <TexBox y={0} w={480} start={t(3, 0.1)} tex="4\times12=48" size={52} color={VI} /> },
    { y: 647, node: <TexBox y={0} w={480} start={t(3, 0.55)} tex="30+48=78" size={52} color={GRN} /> },
    { y: 735, node: <TexBox y={0} w={480} start={t(4, 0.35)} tex="78\times3=234" size={52} color={GRN} /> },
  ];
  return (
    <>
      <Stage>
        <Caps n={4} />
        <Crowd name routes={routes} glow={glow} />
        {f >= t(2, 0.2) && <Lock c={1} start={t(2, 0.2)} />}
      </Stage>
      <StepOne start={0} tick={[true, f >= t(2, 0.85)]} />
      <Box y={205} w={300} start={0} color={AMB} style={{ fontSize: 46 }}>Case 2</Box>
      <Box x={1350} y={205} w={310} start={0} style={{ fontSize: 40, opacity: 1 }}>Case 1: 30</Box>
      <div style={{ opacity: off }}>
        {rows.map((r, i) => <div key={i} style={{ position: 'absolute', left: 0, top: r.y, width: 1920 }}>{r.node}</div>)}
        <Tag x={1530} y={487} start={t(2, 0.7)} size={44} color={RED}>3 bad</Tag>
      </div>
      <Box y={300} w={840} start={t(5, 0.12)} color={VI} style={{ fontSize: 52 }}>Few cases? Follow one person.</Box>
      <Box y={450} w={840} start={t(5, 0.55)} color={RED} style={{ fontSize: 52 }}>Bad sets quick to count? Take them away.</Box>
      {chime(scene, 4)}
    </>
  );
};

// ============================================================ traps
const TC: XY[] = [cs(0, 0), cs(0, 1), cs(0, 2), cs(0, 3), cs(1, 0), cs(1, 1), cs(1, 2), cs(1, 3)];
const SA: XY[] = [TC[0], TC[2], TC[1], TC[3], TC[4], TC[5], TC[6], TC[7]]; // order A C B D | E F G H (AC v BD / EF v GH)
const swapRows = (p: XY): XY => [p[0], p[1] === 430 ? 680 : 430];
const flipHalf = (p: XY): XY => [1040 - p[0], p[1]];
const TrapCard: React.FC<{ y: number; start: number; letter: string; tex: string; children?: React.ReactNode }> = ({ y, start, letter, tex, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1020, top: y, width: 860, height: 108, background: '#fff', borderLeft: `10px solid ${RED}`, borderRadius: 22, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 18, padding: '0 20px', ...fadeUp(f, start) }}>
      <div style={{ width: 56, height: 56, borderRadius: 28, background: RED, color: '#fff', fontWeight: 900, fontSize: 38, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={tex} size={54} /></div>
      <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>{children}</div>
    </div>
  );
};
const NoRules: React.FC = () => <div style={{ fontSize: 40, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap' }}>no rules</div>;
const Pill: React.FC<{ x: number; y: number; t: string; c: string; op?: number; fs?: number }> = ({ x, y, t, c, op = 1, fs = 34 }) => (
  <div style={{ position: 'absolute', left: x - 85, top: y - 22, width: 170, whiteSpace: 'nowrap', textAlign: 'center', background: '#fff', border: `3px solid ${c}`, color: c, fontSize: fs, fontWeight: 900, borderRadius: 999, opacity: op }}>{t}</div>
);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, u: number) => L(scene, i, u);
  const l2 = t(2, 0), l4 = t(4, 0);
  const swapped = f >= t(2, 0.5);
  const d = (i: number): XY => SA[i];
  const r1: Record<number, K[]> = {}, r2: Record<number, K[]> = {};
  const f1 = t(5, 0.1), f2 = t(5, 0.5);
  for (let i = 0; i < 8; i++) {
    const top = SA[i][1] === 430;
    r1[i] = route(d(i), top ? [[f1, flipHalf(d(i)), 22]] : [[f2, flipHalf(d(i)), 22]]);
    r2[i] = route(swapRows(d(i)), []);
  }
  const lab = f >= t(2, 0.25);
  const z = ease(f, l4, 22);
  return (
    <>
      <Stage s={0.6 + 0.4 * z} ox={-42 - 78 * z} oy={62 - 262 * z}>
        <Court cy={430} label={lab && f < l4 ? 'Court 1' : undefined} labelAt={t(2, 0.25)} />
        <Court cy={680} label={lab && f < l4 ? 'Court 2' : undefined} labelAt={t(2, 0.25)} />
        <Crowd routes={r1} rings={false} />
        {f >= l4 && <><Pill x={350} y={340} t="Red" c={RED} fs={36} /><Pill x={690} y={340} t="Blue" c={C.blue} fs={36} /><Pill x={350} y={590} t="Red" c={RED} fs={36} /><Pill x={690} y={590} t="Blue" c={C.blue} fs={36} /></>}
        {f >= f1 + 22 && f < f2 && <Pill x={520} y={500} t="2 ways" c={GRN} fs={40} />}
        {f >= f2 + 22 && <><Pill x={520} y={500} t="2 ways" c={GRN} fs={40} /><Pill x={520} y={750} t="2 ways" c={GRN} fs={40} /></>}
      </Stage>
      {f >= l2 && f < l4 && (
        <Stage s={0.6} ox={388} oy={62}>
          <Court cy={430} label={lab ? 'Court 1' : undefined} labelAt={t(2, 0.3)} />
          <Court cy={680} label={lab ? 'Court 2' : undefined} labelAt={t(2, 0.3)} />
          <Crowd rings={false} routes={Object.fromEntries(Object.entries(r2).map(([k, v]) => [k, swapped ? v : route(d(+k), [[t(2, 0.5), swapRows(d(+k)), 22]])]))} />
        </Stage>
      )}
      {f >= l2 && f < l4 && <div style={{ position: 'absolute', left: 462, top: 330, fontSize: 90, fontWeight: 900, color: C.violet, ...fadeUp(f, t(2, 0.7), 10) }}>=</div>}
      <TrapCard y={110} start={t(0, 0.1)} letter="B" tex="105\times3=315">
        <NoRules />
      </TrapCard>
      <TrapCard y={235} start={t(1, 0.1)} letter="C" tex="234\times2=468" />
      <TrapCard y={360} start={t(3, 0.1)} letter="D" tex="315\times2=630">
        <NoRules />
      </TrapCard>
      <TrapCard y={485} start={t(4, 0.1)} letter="E" tex={f >= t(5, 0.1) ? '234\\times2\\times2=936' : '936'} />
      {f >= t(3, 0.1) && f < l4 && <Tag x={1030} y={605} start={t(3, 0.3)} size={40} color={C.violet}>names on the matches AND no rules</Tag>}
      {f >= l4 && <Tag x={1030} y={605} start={t(4, 0.15)} size={40} color={C.violet}>names on the teams: 2 × 2</Tag>}
    </>
  );
};

// ============================================================ variant
const VP = 6;
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Crowd n={VP} name />
      <Court cy={430} />
      <Bench />
    </Stage>
    <Box y={110} w={840} start={L(scene, 0, 0.1)} color={C.violet} style={{ fontSize: 44 }}>6 players, 3 teams of 2</Box>
    <Box y={215} w={840} start={L(scene, 0, 0.55)} color={C.blue} style={{ fontSize: 44 }}>1 team rests, 2 teams play</Box>
    <RuleChip x={1040} y={340} t="Ann + Ben" start={L(scene, 1, 0.2)} fs={44} />
    <RuleChip x={1360} y={340} t="Cy + Dee" start={L(scene, 1, 0.6)} fs={44} />
    <Box y={450} w={840} start={L(scene, 2, 0.1)} color={AMB} style={{ fontSize: 44 }}>no names for the teams</Box>
    <Box y={560} w={840} start={L(scene, 2, 0.5)} color={GRN} style={{ fontSize: 50 }}><b>How many ways?</b></Box>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage s={0.8}>
      <Crowd n={VP} name />
      <Court cy={430} />
      <Bench />
    </Stage>
    <Box x={850} y={90} w={1030} start={2} style={{ fontSize: 38, lineHeight: 1.3 }}>
      6 players make 3 teams of 2. One team rests while the other two play. Ann and Ben are not on the same team, and neither are Cy and Dee. The teams have no names.
      <div style={{ fontWeight: 900, marginTop: 6 }}>How many ways can this be set up?</div>
    </Box>
    <Countdown scene={scene} seconds={5} x={1250} y={620} tick={TICK} />
  </>
);

// ============================================================ variant-ans
export const VariantAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, u: number) => L(scene, i, u);
  const vc: XY[] = [CAPS[0], CAPS[1], [520, 680]];
  const slot = (c: number, s: 0 | 1): XY => [vc[c][0] + (s ? 65 : -65), vc[c][1]];
  const r2 = t(2, 0.05), r2b = t(2, 0.4), r2c = t(2, 0.68);
  const routes: Record<number, K[]> = {
    // L0: AC BE DF. L1: back home. L2: AB locked, then CD locked, then both
    0: route(home(0), [[t(0, 0.1), slot(0, 0)], [t(1, 0.05), home(0)], [r2, slot(0, 0)], [r2b, home(0)], [r2c, slot(0, 0)]]),
    2: route(home(2), [[t(0, 0.1), slot(0, 1)], [t(1, 0.05), home(2)], [r2b, slot(0, 0)], [r2c, slot(1, 0)]]),
    1: route(home(1), [[t(0, 0.2), slot(1, 0)], [t(1, 0.05), home(1)], [r2, slot(0, 1)], [r2b, home(1)], [r2c, slot(0, 1)]]),
    4: route(home(4), [[t(0, 0.2), slot(1, 1)], [t(1, 0.05), home(4)], [r2c, slot(2, 0)]]),
    3: route(home(3), [[t(0, 0.3), slot(2, 0)], [t(1, 0.05), home(3)], [r2b, slot(0, 1)], [r2c, slot(1, 1)]]),
    5: route(home(5), [[t(0, 0.3), slot(2, 1)], [t(1, 0.05), home(5)], [r2c, slot(2, 1)]]),
  };
  const restC = [0, 1, 2].findIndex((_, j) => win(f, t(0, 0.4 + 0.15 * j), t(0, 0.4 + 0.15 * (j + 1))));
  const lock = (c: number, a: number, b: number) => win(f, a, b) && <Lock c={0} start={a + 18} />;
  void lock;
  const l3 = t(3, 0), l4 = t(4, 0);
  const tex = f >= t(4, 0.5) ? '10\\times3=30' : f >= l4 ? '10\\times3' : '15-3-3+1=10';
  return (
    <>
      <Stage>
        {[0, 1, 2].map((c) => (
          <div key={c} style={{ position: 'absolute', left: vc[c][0] - 150, top: vc[c][1] - 65, width: 300, height: 130, borderRadius: 44, background: '#fff', border: `5px ${restC === c ? 'solid' : 'dashed'} ${restC === c ? AMB : C.violet}`, boxSizing: 'border-box', boxShadow: restC === c ? '0 0 0 8px rgba(245,159,10,0.4)' : undefined }} />
        ))}
        <Crowd n={VP} name routes={routes} />
        {restC >= 0 && <div style={{ position: 'absolute', left: vc[restC][0] - 100, top: vc[restC][1] + 70, width: 200, textAlign: 'center', fontSize: 42, fontWeight: 900, color: AMB }}>rests</div>}
        {win(f, r2 + 20, r2b) && <Lock c={0} start={r2 + 20} />}
        {win(f, r2b + 20, r2c) && <Lock c={0} start={r2b + 20} />}
        {f >= r2c + 20 && <><Lock c={0} start={r2c + 20} /><Lock c={1} start={r2c + 26} /></>}
      </Stage>
      <X3 start={t(0, 0.8)} />
      <TexBox y={330} w={620} start={t(1, 0.35)} tex="5\times3\times1=15" size={56} color={C.blue} />
      <Box y={430} w={620} start={t(2, 0.12)} color={VI} style={{ fontSize: 44 }}>A + B locked: <b>3</b></Box>
      <Box y={520} w={620} start={t(2, 0.45)} color={TE} style={{ fontSize: 44 }}>C + D locked: <b>3</b></Box>
      <Box y={610} w={620} start={t(2, 0.72)} color={RED} style={{ fontSize: 44 }}>both locked: <b>1</b></Box>
      {f >= l3 && <TexBox y={710} w={720} start={t(3, 0.45)} tex={tex} size={58} color={GRN} />}
      {chime(scene, 4)}
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Box x={90} y={120} w={850} start={L(scene, 0, 0.1)} color={VI} style={{ fontSize: 46, background: f >= L(scene, 0, 0.1) ? '#fff' : undefined }}>Step 1: teams</Box>
      <RuleChip x={640} y={133} t="A + B" start={L(scene, 0, 0.25)} fs={30} />
      <RuleChip x={780} y={133} t="C + D" start={L(scene, 0, 0.35)} fs={30} />
      <Box x={90} y={225} w={850} start={L(scene, 0, 0.6)} color={C.blue} style={{ fontSize: 46, whiteSpace: 'nowrap' }}>Step 2: matches <Tex tex="\times 3" size={50} color={C.blue} /></Box>
      <Stage s={0.58} ox={160} oy={250}>
        <Diagram start={L(scene, 1, 0.1)} tokA={L(scene, 1, 0.25)} tokB={L(scene, 1, 0.25)} both />
      </Stage>
      <Tag x={250} y={700} start={L(scene, 1, 0.3)} size={60} color={RED}>−1 −1 <span style={{ color: GRN }}>+1</span></Tag>
      <TexBox x={1000} y={380} w={860} start={L(scene, 1, 0.5)} tex="105-15-15+3=78" size={66} color={GRN} />
      <SignOff start={at2(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};
const at2 = L;
void Hl; void Badge; void Bench; void Chips; void VI;
