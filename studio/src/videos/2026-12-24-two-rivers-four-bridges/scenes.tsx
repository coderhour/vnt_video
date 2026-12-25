import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Box, CG, CHIME, CO, CR, CV, ChoiceRow, Count, Fig, GM, GV, Hl, L, MAIN, NORIVER, TICK, TexBox, VAR, Words, bridgeLabels, type BSpec, type Cfg, type Geo, type NumSpec, type RectSpec, type Seg, type TagSpec } from './parts';

const X0 = 880;
const PINK = '#e0529c';
const GREY = '#b8bdc9';

const labels = (cfg: Cfg, t: number) => bridgeLabels(cfg, t);
const R1: RectSpec = { x0: 0, y0: 0, x1: 1, y1: 2, color: CG, start: 0 };
const R2: RectSpec = { x0: 1, y0: 3, x1: 3, y1: 4, color: CG, start: 0 };
const R3: RectSpec = { x0: 4, y0: 4, x1: 6, y1: 6, color: CG, start: 0 };
const V1: RectSpec = { x0: 0, y0: 0, x1: 3, y1: 1, color: CV, start: 0 };
const V2: RectSpec = { x0: 4, y0: 1, x1: 5, y1: 2, color: CV, start: 0 };
const V3: RectSpec = { x0: 5, y0: 3, x1: 6, y1: 6, color: CV, start: 0 };

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const b: Record<string, BSpec> = {
    u1: { pulse: L(scene, 0, 0.1) }, u5: { pulse: L(scene, 0, 0.3) }, r1: { pulse: L(scene, 0, 0.5) }, r4: { pulse: L(scene, 0, 0.7) },
  };
  return (
    <>
      <Fig cfg={MAIN} g={GM} bridges={b} walkers={[{ pts: [[0, 0], [1, 0], [1, 1]], start: L(scene, 1, 0.1), per: 22, color: C.primary }]} tags={[{ x: 6.55, y: 6.55, t: '?', start: L(scene, 1, 0.3), color: C.violet, size: 60 }]} />
      <Box x={X0 + 40} y={250} w={880} start={L(scene, 0, 0.1)} style={{ fontSize: 76, fontWeight: 900, textAlign: 'center' }}>
        <span style={{ color: C.blue }}>2 rivers</span>
        <div style={{ color: CO }}>4 bridges</div>
      </Box>
    </>
  );
};

// ============================================================ question
const QText: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; size?: number }> = ({ scene, size = 38 }) => (
  <div style={{ fontSize: size, lineHeight: 1.3 }}>
    A path goes from (0, 0) to (6, 6). Each step is 1 unit right or 1 unit up.
    <div style={{ marginTop: 8 }}>
      River 1 lies between <Hl on={L(scene, 2, 0.1)}>y = 2 and y = 3</Hl>: you may step up across it only at <Hl on={L(scene, 3, 0.1)}>x = 1 or x = 5</Hl>.
    </div>
    <div style={{ marginTop: 8 }}>
      River 2 lies between <Hl on={L(scene, 4, 0.1)}>x = 3 and x = 4</Hl>: you may step right across it only at <Hl on={L(scene, 5, 0.1)}>y = 1 or y = 4</Hl>.
    </div>
    <div style={{ marginTop: 8 }}><Hl on={L(scene, 6, 0.1)}>How many paths are there?</Hl></div>
  </div>
);

export const Question: SceneComponent = ({ scene }) => {
  const b = labels(MAIN, 1e6);
  b.u1 = { ...b.u1, labelAt: L(scene, 3, 0.1), pulse: L(scene, 3, 0.1) };
  b.u5 = { ...b.u5, labelAt: L(scene, 3, 0.4), pulse: L(scene, 3, 0.4) };
  b.r1 = { ...b.r1, labelAt: L(scene, 5, 0.1), pulse: L(scene, 5, 0.1) };
  b.r4 = { ...b.r4, labelAt: L(scene, 5, 0.4), pulse: L(scene, 5, 0.4) };
  const tags: TagSpec[] = [
    { x: 0.8, y: 0.5, t: '(0, 0)', start: L(scene, 0, 0.1), end: L(scene, 1, 0.1), color: C.primary },
    { x: 5.2, y: 5.5, t: '(6, 6)', start: L(scene, 0, 0.1), end: L(scene, 1, 0.1), color: C.violet },
    { x: 1.9, y: 0.5, t: '→ 1 unit', start: L(scene, 1, 0.1), end: L(scene, 2, 0.1), color: PINK },
    { x: 1.3, y: 1.7, t: '↑ 1 unit', start: L(scene, 1, 0.4), end: L(scene, 2, 0.1), color: PINK },
    { x: 6.75, y: 2, t: 'y = 2', start: L(scene, 2, 0.1), end: L(scene, 3, 0.8), color: C.blue },
    { x: 6.75, y: 3, t: 'y = 3', start: L(scene, 2, 0.4), end: L(scene, 3, 0.8), color: C.blue },
    { x: 2.7, y: 6.6, t: 'x = 3', start: L(scene, 4, 0.1), end: L(scene, 5, 0.8), color: C.blue },
    { x: 4.3, y: 6.6, t: 'x = 4', start: L(scene, 4, 0.4), end: L(scene, 5, 0.8), color: C.blue },
  ];
  const segs: Seg[] = [
    { pts: [[0, 0], [1, 0]], color: PINK, start: L(scene, 1, 0.1), w: 14, head: true },
    { pts: [[0, 0], [0, 1]], color: PINK, start: L(scene, 1, 0.4), w: 14, head: true },
  ];
  return (
    <>
      <Fig cfg={MAIN} g={GM} bridges={b} tags={tags} segs={segs} pulses={[{ x: 0, y: 0, start: L(scene, 0, 0.1), color: C.primary }, { x: 6, y: 6, start: L(scene, 0, 0.1) }]} riverHL={{ r1: L(scene, 2, 0.1), r2: L(scene, 4, 0.1) }} />
      <Box x={X0} y={110} w={1000} start={2}>
        <QText scene={scene} />
      </Box>
      <ChoiceRow x={X0} y={640} w={1000} start={6} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const b = labels(MAIN, 0);
  b.u1.pulse = L(scene, 1, 0.1); b.u5.pulse = L(scene, 1, 0.1); b.r1.pulse = L(scene, 1, 0.1); b.r4.pulse = L(scene, 1, 0.1);
  const segs: Seg[] = [
    { pts: [[2, 2], [2, 3]], color: CR, start: L(scene, 1, 0.4), dash: true, w: 10 },
    { pts: [[3, 2], [4, 2]], color: CR, start: L(scene, 1, 0.6), dash: true, w: 10 },
  ];
  const xs = [{ x: 2, y: 2.5, start: L(scene, 1, 0.55) }, { x: 3.5, y: 2, start: L(scene, 1, 0.75) }];
  return (
    <>
      <Fig cfg={MAIN} g={GM} bridges={b} segs={segs} xs={xs} />
      <Box x={X0 + 60} y={140} w={600} start={L(scene, 0, 0.1)} style={{ fontSize: 56, fontWeight: 900, color: C.violet }}>Hi, I'm Vantee!</Box>
      <Box x={X0 + 60} y={290} w={900} start={L(scene, 1, 0.2)} color={CO} style={{ fontSize: 46 }}>
        4 bridges = the only crossings<div style={{ color: CR }}>everything else is water</div>
      </Box>
      <Box x={X0 + 60} y={510} w={900} start={L(scene, 2, 0.2)} color={C.blue} style={{ fontSize: 46 }}>
        <Tex tex="\cancel{\leftarrow}\;\;\cancel{\downarrow}" size={70} color={CR} />
        <div>each river is crossed exactly once</div>
      </Box>
    </>
  );
};

// ============================================================ pause cards
const Short: React.FC<{ v?: boolean }> = ({ v }) => (
  <div style={{ fontSize: 34, lineHeight: 1.3 }}>
    {v ? (
      <>Walk from (0, 0) to (5, 5), 1 right or 1 up each step. Up across the river only at x = 1 or 4. Right across the river only at y = 1 or 3.</>
    ) : (
      <>Walk from (0, 0) to (6, 6), 1 right or 1 up each step. Up across river 1 only at x = 1 or 5. Right across river 2 only at y = 1 or 4.</>
    )}
    <div style={{ fontWeight: 900, marginTop: 6 }}>How many paths?</div>
  </div>
);

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig cfg={MAIN} g={GM} bridges={labels(MAIN, 0)} />
    <Box x={X0} y={130} w={530} start={2}><Short /></Box>
    <ChoiceRow x={X0} y={540} w={560} start={6} />
    <Countdown scene={scene} seconds={5} x={1660} y={430} tick={TICK} />
  </>
);

// ============================================================ sol1-blocks
export const Blocks: SceneComponent = ({ scene }) => {
  const tags: TagSpec[] = [
    { x: 2.0, y: 0.4, t: 'START', start: L(scene, 1, 0.1), color: C.primary, size: 44 },
    { x: 5.0, y: 5.0, t: 'FINISH', start: L(scene, 1, 0.45), color: C.violet, size: 44 },
  ];
  const segs: Seg[] = [
    { pts: [[1, 1], [1, 4], [4, 4]], color: CG, start: L(scene, 3, 0.15), w: 26, op: 0.6, head: true, dur: 30 },
    { pts: [[2.4, 1], [5, 1], [5, 3.6]], color: CV, start: L(scene, 3, 0.4), w: 26, op: 0.6, head: true, dur: 30 },
  ];
  return (
    <>
      <Fig cfg={MAIN} g={GM} bridges={labels(MAIN, 0)} shade={{ start: L(scene, 0, 0.4), pulseTL: L(scene, 2, 0.1), pulseBR: L(scene, 2, 0.55) }} tags={tags} segs={segs} />
      <Box x={X0} y={130} w={700} start={L(scene, 0, 0.4)} style={{ fontSize: 50 }}>2 rivers cut 4 blocks</Box>
      <Box x={X0} y={250} w={980} start={L(scene, 1, 0.3)} style={{ fontSize: 46 }}>
        <span style={{ color: C.primary }}>start</span>: bottom-left · <span style={{ color: C.violet }}>finish</span>: top-right
      </Box>
      <Box x={X0} y={370} w={980} start={L(scene, 2, 0.1)} style={{ fontSize: 40 }}>
        so we pass through <span style={{ color: CG }}>top-left</span> or <span style={{ color: CV }}>bottom-right</span>
      </Box>
      <Box x={X0} y={520} w={700} start={L(scene, 3, 0.2)} color={CG}>Route 1: up first</Box>
      <Box x={X0} y={620} w={700} start={L(scene, 3, 0.45)} color={CV}>Route 2: right first</Box>
      <Box x={X0 + 700} y={540} w={280} start={L(scene, 3, 0.7)} align="center" style={{ fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>2 routes</Box>
    </>
  );
};

// ============================================================ sol1-forced
export const Forced: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 1, 0), t3 = L(scene, 2, 0), t4 = L(scene, 3, 0), t5 = L(scene, 4, 0);
  const b = labels(MAIN, 0);
  b.u1 = { ...b.u1, color: f < t4 ? CG : CO, op: f >= t5 + 12 ? 0.3 : 1 };
  b.u5 = { ...b.u5, color: f >= t5 + 25 ? CV : GREY, op: f < t5 + 25 && f < t4 ? 0.5 : 1 };
  b.r1 = { ...b.r1, color: f >= t4 ? CV : CO, op: f >= t2 + 10 && f < t4 ? 0.25 : 1 };
  b.r4 = { ...b.r4, color: f >= t4 ? GREY : f >= t3 ? CG : CO, op: f >= t4 ? 0.5 : 1 };
  const xs = [
    ...(f >= t2 + 10 && f < t4 ? [{ x: 3.5, y: 1, start: t2 + 10 }] : []),
    ...(f >= t5 + 12 ? [{ x: 1, y: 2.5, start: t5 + 12 }] : []),
  ];
  const walkers = f < t4
    ? [{ pts: [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3]] as [number, number][], start: L(scene, 0, 0.5), per: 18, color: CG }]
    : [{ pts: [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [4, 1]] as [number, number][], start: t4 + 20, per: 18, color: CV }];
  const segs: Seg[] = f < t4 ? [{ pts: [[-0.3, 3], [6.3, 3]], color: CG, start: t2 + 20, dash: true, w: 6 }] : [];
  return (
    <>
      <Fig cfg={MAIN} g={GM} bridges={b} shade={{ start: 0, op: 0.55 }} walkers={walkers} xs={xs} segs={segs} />
      <Box x={X0} y={130} w={980} start={L(scene, 0, 0.5)} color={CG} style={{ fontSize: 40 }}>x = 5 is past river 2: not on route 1</Box>
      <Box x={X0} y={225} w={980} start={t2 + 25} color={CG} style={{ fontSize: 40 }}>at height 3, the y = 1 bridge is behind us</Box>
      <Box x={X0} y={320} w={980} start={t4 + 10} color={CV} style={{ fontSize: 40 }}>y = 4 is past river 1: not on route 2</Box>
      <Box x={X0} y={415} w={980} start={t5 + 10} color={CV} style={{ fontSize: 40 }}>x is already 4, so x = 1 is behind us</Box>
      <Box x={X0} y={580} w={980} start={L(scene, 2, 0.6)} color={CG} style={{ fontSize: 48, fontWeight: 900 }}>Route 1: x = 1, then y = 4</Box>
      <Box x={X0} y={690} w={980} start={L(scene, 4, 0.7)} color={CV} style={{ fontSize: 48, fontWeight: 900 }}>Route 2: y = 1, then x = 5</Box>
    </>
  );
};

// ============================================================ sol1-first
const bGreen = (): Record<string, BSpec> => {
  const b = labels(MAIN, 0);
  b.u1 = { ...b.u1, color: CG }; b.r4 = { ...b.r4, color: CG };
  b.u5 = { ...b.u5, op: 0.3 }; b.r1 = { ...b.r1, op: 0.3 };
  return b;
};

export const First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const act = f < L(scene, 3, 0) ? 0 : f < L(scene, 4, 0) ? 1 : 2;
  const live = f >= L(scene, 1, 0) && f < L(scene, 5, 0);
  const rects = [R1, R2, R3].map((r, i) => ({ ...r, start: L(scene, 0, 0.2 + 0.25 * i), op: live ? (i === (f < L(scene, 2, 0.95) ? 0 : act) ? 1 : 0.4) : 1 }));
  const fin = f >= L(scene, 6, 0.65);
  return (
    <>
      <Fig cfg={MAIN} g={GM} bridges={bGreen()} rects={rects} />
      <Box x={X0} y={120} w={980} start={L(scene, 1, 0.3)} color={CG} style={{ fontSize: 42, padding: '6px 28px' }}>First piece: 1 right, 2 ups</Box>
      <Words x={X0 + 20} y={190} words={['→↑↑', '↑→↑', '↑↑→']} start={L(scene, 2, 0.1)} color={CG} fs={48} />
      <Count x={X0 + 880} y={150} n="3" start={L(scene, 2, 0.8)} color={CG} />
      <Box x={X0} y={300} w={980} start={L(scene, 3, 0.1)} color={CG} style={{ fontSize: 42, padding: '6px 28px' }}>Middle piece: 2 rights, 1 up</Box>
      <Words x={X0 + 20} y={370} words={['↑→→', '→↑→', '→→↑']} start={L(scene, 3, 0.5)} color={CG} fs={48} />
      <Count x={X0 + 880} y={330} n="3" start={L(scene, 3, 0.9)} color={CG} />
      <Box x={X0} y={480} w={980} start={L(scene, 4, 0.1)} color={CG} style={{ fontSize: 42, padding: '6px 28px' }}>Last piece: 2 rights, 2 ups</Box>
      <Words x={X0 + 20} y={536} words={['→→↑↑', '→↑→↑', '→↑↑→', '↑→→↑', '↑→↑→', '↑↑→→']} start={L(scene, 4, 0.25)} color={CG} cols={3} fs={42} />
      <Count x={X0 + 880} y={540} n="6" start={L(scene, 4, 0.9)} color={CG} />
      <Box x={X0} y={708} w={760} start={L(scene, 5, 0.2)} color={CG} style={{ whiteSpace: 'nowrap', padding: '8px 28px' }}>
        <Tex tex={fin ? '3 \\times 3 \\times 6 = 54' : '\\underset{\\text{first}}{3} \\times \\underset{\\text{middle}}{3} \\times \\underset{\\text{last}}{6}'} size={fin ? 66 : 50} color={CG} />
      </Box>
    </>
  );
};

// ============================================================ sol1-second
export const Second: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const both = f >= L(scene, 4, 0.1);
  const b = labels(MAIN, 0);
  b.r1 = { ...b.r1, color: CV }; b.u5 = { ...b.u5, color: CV };
  b.u1 = { ...b.u1, color: CG, op: both ? 1 : 0.3 }; b.r4 = { ...b.r4, color: CG, op: both ? 1 : 0.3 };
  const rects = [
    ...[V1, V2, V3].map((r, i) => ({ ...r, start: L(scene, i, 0.2) })),
    ...[R1, R2, R3].map((r) => ({ ...r, start: L(scene, 4, 0.1), op: 0.7 })),
  ];
  const sum = f >= L(scene, 5, 0.52);
  return (
    <>
      <Fig cfg={MAIN} g={GM} bridges={b} rects={rects} />
      <Box x={X0} y={120} w={420} start={0} color={CG} style={{ fontSize: 40, padding: '4px 28px' }}>Route 1: 54</Box>
      <Box x={X0} y={185} w={980} start={L(scene, 0, 0.1)} color={CV} style={{ fontSize: 40, padding: '4px 28px' }}>3 rights, 1 up</Box>
      <Words x={X0 + 20} y={251} words={['↑→→→', '→↑→→', '→→↑→', '→→→↑']} start={L(scene, 0, 0.45)} color={CV} cols={4} gap={4} fs={38} />
      <Count x={X0 + 880} y={185} n="4" start={L(scene, 0, 0.9)} color={CV} />
      <Box x={X0} y={340} w={980} start={L(scene, 1, 0.1)} color={CV} style={{ fontSize: 40, padding: '4px 28px' }}>1 right, 1 up</Box>
      <Words x={X0 + 20} y={406} words={['→↑', '↑→']} start={L(scene, 1, 0.4)} color={CV} />
      <Count x={X0 + 880} y={340} n="2" start={L(scene, 1, 0.8)} color={CV} />
      <Box x={X0} y={495} w={980} start={L(scene, 2, 0.1)} color={CV} style={{ fontSize: 40, padding: '4px 28px' }}>1 right, 3 ups</Box>
      <Words x={X0 + 20} y={561} words={['→↑↑↑', '↑→↑↑', '↑↑→↑', '↑↑↑→']} start={L(scene, 2, 0.4)} color={CV} cols={4} gap={4} fs={38} />
      <Count x={X0 + 880} y={495} n="4" start={L(scene, 2, 0.9)} color={CV} />
      <Box x={X0} y={642} w={600} start={L(scene, 3, 0.2)} color={CV} style={{ whiteSpace: 'nowrap', padding: '4px 28px' }}>
        <Tex tex="4 \times 2 \times 4 = 32" size={52} color={CV} />
      </Box>
      <Box x={X0} y={755} w={600} start={L(scene, 4, 0.3)} style={{ whiteSpace: 'nowrap', padding: '4px 28px' }}>
        <Tex tex={sum ? '54 + 32 = 86' : '54 + 32'} size={52} color={sum ? C.green : C.ink} />
      </Box>
      <Answer x={1780} y={715} value="C" start={L(scene, 5, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2
const TBL: number[][] = [
  [1, 1, 1, 1, 0, 0, 0],
  [1, 2, 3, 4, 4, 4, 4],
  [1, 3, 6, 10, 4, 8, 12],
  [0, 3, 3, 3, 0, 8, 8],
  [0, 3, 6, 9, 9, 17, 25],
  [0, 3, 9, 18, 9, 26, 51],
  [0, 3, 12, 30, 9, 35, 86],
]; // TBL[y][x]

export const Rule: SceneComponent = ({ scene }) => {
  const nums: NumSpec[] = [
    { x: 0, y: 0, t: '1', start: L(scene, 0, 0.5) },
    { x: 0, y: 1, t: '1', start: L(scene, 1, 0.1) },
    { x: 1, y: 0, t: '1', start: L(scene, 1, 0.2) },
    { x: 1, y: 1, t: '2', start: L(scene, 1, 0.6), color: C.green },
  ];
  const segs: Seg[] = [
    { pts: [[0, 1], [1, 1]], color: PINK, start: L(scene, 1, 0.3), w: 10, head: true },
    { pts: [[1, 0], [1, 1]], color: PINK, start: L(scene, 1, 0.4), w: 10, head: true },
    { pts: [[2, 2], [2, 3]], color: CR, start: L(scene, 2, 0.1), dash: true, w: 10 },
    { pts: [[1, 2], [1, 3]], color: CO, start: L(scene, 2, 0.5), w: 12, head: true },
  ];
  return (
    <>
      <Fig cfg={MAIN} g={GM} bridges={{}} nums={nums} segs={segs} xs={[{ x: 2, y: 2.5, start: L(scene, 2, 0.3) }]} tags={[{ x: 2.75, y: 2.5, t: '+0', start: L(scene, 2, 0.3), color: CR, size: 44 }]} />
      <Box x={X0} y={140} w={980} start={L(scene, 0, 0.3)}>number on a dot = how many paths reach it</Box>
      <Box x={X0} y={270} w={980} start={L(scene, 1, 0.2)} style={{ whiteSpace: 'nowrap' }}>
        <Tex tex="\text{left} + \text{below}:\; 1 + 1 = 2" size={58} />
      </Box>
      <Box x={X0} y={420} w={980} start={L(scene, 2, 0.1)} color={CR} style={{ fontSize: 44 }}>river blocks the step: adds <b>0</b></Box>
      <Box x={X0} y={540} w={980} start={L(scene, 2, 0.5)} color={CO} style={{ fontSize: 44 }}>a bridge carries the number across</Box>
    </>
  );
};

export const Fill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nums: NumSpec[] = [];
  const grp = (xs: number[], ys: number[], line: number, t0: number, t1: number, skip?: (x: number, y: number) => boolean) => {
    const cells = ys.flatMap((y) => xs.map((x) => ({ x, y }))).filter((c) => !skip?.(c.x, c.y)).sort((p, q) => p.x + p.y - (q.x + q.y));
    cells.forEach((c, i) => {
      const v = TBL[c.y][c.x];
      nums.push({ x: c.x, y: c.y, t: String(v), start: L(scene, line, t0 + ((t1 - t0) * i) / cells.length), faint: v === 0 || (c.x <= 3 && c.y >= 5), ring: (c.x === 1 && c.y === 2) || (c.x === 3 && c.y === 1) || (c.x === 3 && c.y === 4) || (c.x === 5 && c.y === 2) });
    });
  };
  grp([0, 1, 2, 3], [0, 1, 2], 0, 0.05, 0.8);
  grp([0, 1, 2, 3], [3, 4, 5, 6], 1, 0.1, 0.85);
  grp([4, 5, 6], [0, 1, 2], 2, 0.1, 0.85);
  grp([4, 5, 6], [3, 4, 5, 6], 3, 0.25, 0.9, (x, y) => x === 6 && y === 6);
  const done = f >= L(scene, 4, 0.75);
  nums.push({ x: 6, y: 6, t: done ? '86' : '?', start: done ? L(scene, 4, 0.75) - 1 : L(scene, 3, 0.9), color: done ? C.green : C.violet });
  const segs: Seg[] = [
    { pts: [[5, 6], [6, 6]], color: PINK, start: L(scene, 4, 0.1), w: 10, head: true },
    { pts: [[6, 5], [6, 6]], color: PINK, start: L(scene, 4, 0.25), w: 10, head: true },
  ];
  return (
    <>
      <Fig cfg={MAIN} g={GM} bridges={{}} nums={nums} segs={segs} />
      <Box x={X0} y={120} w={980} start={L(scene, 0, 0.1)} style={{ fontSize: 40, padding: '8px 28px' }}>first block: <b>3</b> at (1, 2), <b>4</b> at (3, 1)</Box>
      <Box x={X0} y={215} w={980} start={L(scene, 1, 0.1)} style={{ fontSize: 40, padding: '8px 28px' }}>bridge x = 1 carries 3 → <b>9</b> at (3, 4)</Box>
      <Box x={X0} y={310} w={980} start={L(scene, 2, 0.1)} style={{ fontSize: 40, padding: '8px 28px' }}>bridge y = 1 carries 4 → <b>8</b> at (5, 2)</Box>
      <Box x={X0} y={405} w={980} start={L(scene, 3, 0.1)} style={{ fontSize: 40, padding: '8px 28px' }}>9 and 8 cross into the last block</Box>
      <Box x={X0} y={520} w={760} start={L(scene, 4, 0.3)} style={{ whiteSpace: 'nowrap' }}>
        <Tex tex={done ? '35 + 51 = 86' : '35 + 51 = \\;?'} size={66} color={done ? C.green : C.ink} />
      </Box>
      <Answer x={1760} y={590} value="86" start={L(scene, 4, 1)} chime={CHIME} />
      <Box x={X0} y={735} w={400} start={L(scene, 5, 0.1)} color={CG} style={{ fontSize: 38, padding: '8px 22px' }}>blocks: few bridges</Box>
      <Box x={X0 + 430} y={735} w={540} start={L(scene, 5, 0.5)} color={CV} style={{ fontSize: 38, padding: '8px 22px' }}>dot by dot: many bridges</Box>
    </>
  );
};

// ============================================================ traps
const routeG: [number, number][] = [[0, 0], [1, 0], [1, 4], [3, 4], [4, 4], [6, 4], [6, 6]];
const routeV: [number, number][] = [[0, 0], [3, 0], [3, 1], [4, 1], [5, 1], [5, 3], [6, 3], [6, 6]];

const TrapCard: React.FC<{ x: number; y: number; start: number; cfg?: Cfg; segs: Seg[]; tags?: TagSpec[]; letter: string; sub: string; children: React.ReactNode }> = ({ x, y, start, cfg = MAIN, segs, tags, letter, sub, children }) => {
  const f = useCurrentFrame();
  const g: Geo = { u: 44, ox: x + 70, oy: y + 292 };
  const p = Math.min(1, Math.max(0, (f - start) / 12));
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 840, height: 320, borderRadius: 26, background: '#fff1f1', border: `6px solid ${CR}`, opacity: p, transform: `translateY(${(1 - p) * 24}px)` }} />
      <Fig cfg={cfg} g={g} axis={false} show={start} segs={segs} tags={tags} bridges={{}} />
      <div style={{ position: 'absolute', left: x + 380, top: y + 22, width: 440, opacity: p }}>
        <div style={{ display: 'inline-block', background: CR, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 44, fontWeight: 900 }}>Choice {letter}</div>
        <div style={{ marginTop: 24, whiteSpace: 'nowrap' }}>{children}</div>
        <div style={{ marginTop: 16, fontSize: 38, fontWeight: 700, color: C.ink }}>{sub}</div>
      </div>
    </>
  );
};

export const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCard x={60} y={120} start={L(scene, 0, 0.05)} letter="B" sub="only route 1: up first"
      segs={[{ pts: routeG, color: CG, start: L(scene, 0, 0.1), w: 12 }, { pts: routeV, color: CV, start: L(scene, 0, 0.2), w: 14, op: 0.6, dash: true }]}
      tags={[{ x: 4.4, y: 2.6, t: 'missing', start: L(scene, 0, 0.5), color: CV, size: 30 }]}>
      <Tex tex="3 \times 3 \times 6 = 54" size={52} color={CR} />
    </TrapCard>
    <TrapCard x={980} y={120} start={L(scene, 1, 0.05)} letter="A" sub="only route 2: right first"
      segs={[{ pts: routeV, color: CV, start: L(scene, 1, 0.1), w: 12 }, { pts: routeG, color: CG, start: L(scene, 1, 0.2), w: 14, op: 0.6, dash: true }]}
      tags={[{ x: 1.7, y: 5.4, t: 'missing', start: L(scene, 1, 0.5), color: CG, size: 30 }]}>
      <Tex tex="4 \times 2 \times 4 = 32" size={52} color={CR} />
    </TrapCard>
    <TrapCard x={60} y={470} start={L(scene, 2, 0.05)} letter="E" sub="no rivers: 12 steps, pick which 6 go up" cfg={NORIVER} segs={[]}>
      <Tex tex="\binom{12}{6} = 924" size={52} color={CR} />
    </TrapCard>
    <TrapCard x={980} y={470} start={L(scene, 3, 0.05)} letter="D" sub="no third route to add" segs={[{ pts: routeG, color: CG, start: L(scene, 3, 0.1), w: 10 }, { pts: routeV, color: CV, start: L(scene, 3, 0.2), w: 10 }]}>
      <span style={{ fontSize: 60, fontWeight: 900, color: CR, textDecoration: 'line-through', textDecorationThickness: 8, marginRight: 20 }}>120</span>
      <Tex tex="54 + 32 = 86" size={46} />
    </TrapCard>
  </>
);

// ============================================================ variant
const VQ: React.FC = () => (
  <div style={{ fontSize: 40, lineHeight: 1.3 }}>
    A path goes from (0, 0) to (5, 5), 1 unit right or 1 unit up each step. You may step up across the river between y = 1 and y = 2 only at x = 1 or x = 4. You may step right across the river between x = 2 and x = 3 only at y = 1 or y = 3.
    <div style={{ fontWeight: 900, marginTop: 8 }}>How many paths are there?</div>
  </div>
);

export const Variant: SceneComponent = ({ scene }) => {
  const b = labels(VAR, 1e6);
  b.u1 = { ...b.u1, labelAt: L(scene, 1, 0.3), pulse: L(scene, 1, 0.3) };
  b.u4 = { ...b.u4, labelAt: L(scene, 1, 0.5), pulse: L(scene, 1, 0.5) };
  b.r1 = { ...b.r1, labelAt: L(scene, 2, 0.3), pulse: L(scene, 2, 0.3) };
  b.r3 = { ...b.r3, labelAt: L(scene, 2, 0.5), pulse: L(scene, 2, 0.5) };
  return (
    <>
      <Fig cfg={VAR} g={GV} bridges={b} riverHL={{ r1: L(scene, 1, 0.1), r2: L(scene, 2, 0.1) }} tags={[{ x: 0.8, y: 0.5, t: '(0, 0)', start: L(scene, 0, 0.1), end: L(scene, 1, 0.1), color: C.primary }, { x: 4.2, y: 4.5, t: '(5, 5)', start: L(scene, 0, 0.1), end: L(scene, 1, 0.1), color: C.violet }]} pulses={[{ x: 0, y: 0, start: L(scene, 0, 0.1), color: C.primary }, { x: 5, y: 5, start: L(scene, 0, 0.1) }]} />
      <Box x={X0} y={160} w={1000} start={2}><VQ /></Box>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig cfg={VAR} g={GV} bridges={labels(VAR, 0)} />
    <Box x={X0} y={130} w={530} start={2}><Short v /></Box>
    <Countdown scene={scene} seconds={5} x={1660} y={430} tick={TICK} />
  </>
);

export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = f >= L(scene, 1, 0);
  const fadeG = v ? 0.25 : 1;
  const rects: RectSpec[] = [
    { x0: 0, y0: 0, x1: 1, y1: 1, color: CG, start: L(scene, 0, 0.2), op: fadeG },
    { x0: 1, y0: 2, x1: 2, y1: 3, color: CG, start: L(scene, 0, 0.4), op: fadeG },
    { x0: 3, y0: 3, x1: 5, y1: 5, color: CG, start: L(scene, 0, 0.6), op: fadeG },
    { x0: 0, y0: 0, x1: 2, y1: 1, color: CV, start: L(scene, 1, 0.2) },
    { x0: 3, y0: 1, x1: 4, y1: 1, color: CV, start: L(scene, 1, 0.4) },
    { x0: 4, y0: 2, x1: 5, y1: 5, color: CV, start: L(scene, 1, 0.6) },
  ];
  return (
    <>
      <Fig cfg={VAR} g={GV} bridges={labels(VAR, 0)} rects={rects} />
      <Box x={X0} y={560} w={760} start={L(scene, 1, 0.5)} color={CV} style={{ fontSize: 40 }}>middle piece: a single street, 1 way</Box>
      <TexBox x={X0} y={150} w={760} start={L(scene, 0, 0.5)} color={CG} tex="2 \times 2 \times 6 = 24" />
      <TexBox x={X0} y={290} w={760} start={L(scene, 1, 0.5)} color={CV} tex="3 \times 1 \times 4 = 12" />
      <TexBox x={X0} y={430} w={760} start={L(scene, 2, 0.05)} tex={f >= L(scene, 2, 0.35) ? '24 + 12 = 36' : '24 + 12'} />
      <Answer x={1770} y={560} value="36" start={L(scene, 2, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const b = labels(MAIN, 0);
  for (const k of ['u1', 'u5', 'r1', 'r4']) b[k] = { ...b[k], pulse: L(scene, 0, 0.2) };
  const tags: TagSpec[] = [[1, 2.5], [5, 2.5], [3.5, 1], [3.5, 4]].map(([x, y], i) => ({ x: x + (i < 2 ? 0.75 : 0), y: y + (i < 2 ? 0 : -0.55), t: 'split', start: L(scene, 0, 0.3 + i * 0.12), color: CR, size: 32 }));
  return (
    <>
      <Fig cfg={MAIN} g={GM} bridges={b} shade={{ start: 0 }} tags={tags} />
      <Box x={X0} y={140} w={980} start={L(scene, 0, 0.3)} style={{ fontSize: 46 }}>split at the forced crossings</Box>
      <Box x={X0} y={270} w={980} start={L(scene, 1, 0.1)} color={CG} style={{ fontSize: 50 }}>along a route: <b>×</b></Box>
      <Box x={X0} y={390} w={980} start={L(scene, 1, 0.4)} color={CV} style={{ fontSize: 50 }}>separate routes: <b>+</b></Box>
      <TexBox x={X0} y={520} w={980} start={L(scene, 1, 0.65)} tex="3 \times 3 \times 6 + 4 \times 2 \times 4 = 86" size={56} />
      <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};
void [Count, Words];
