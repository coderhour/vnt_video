import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Box, CB, CG, CHIME, CO, CP, Card, ChoiceGrid, CHOICES, ChoiceChip, Fig, FigG, G6, GREY, L, LogCol, Mark, Pillx, QText, Ring, SLATE, Strip, T, TICK, Tag, type ArrSpec, type Geo, pos, vis } from './parts';

// ============================================================ shared: the question shuffle
const Q: [number, number, string][] = [[1, 3, CG], [3, 1, CG], [2, 2, CO], [4, 5, CP], [5, 4, CP], [6, 6, CB]];

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const st = [0.12, 0.3, 0.5, 0.66, 0.78, 0.9];
  const tintAt = (i: number) => (i === 0 || i === 1 ? L(scene, 0, 0.3) + 16 : i === 3 || i === 4 ? L(scene, 0, 0.78) + 16 : L(scene, 0, st[i]) + 16);
  const arrows: ArrSpec[] = Q.map(([a, b, c], i) => ({ a, b, color: GREY, start: L(scene, 0, st[i]), dur: 16, tint: [tintAt(i), c] as [number, string] }));
  return (
    <>
      <Fig g={G6} arrows={arrows} nodeStart={(k) => k * 3} />
      <Card x={1010} y={150} w={860} start={L(scene, 0, 0.1)} size={58} color={CG}>
        1,000,000 numbers
        <div style={{ color: CG, fontSize: 64, fontWeight: 900 }}>→ fewer than 15 loops</div>
      </Card>
      <Box x={1010} y={500} start={L(scene, 1, 0.1)} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
        <span style={{ fontSize: 62, fontWeight: 900 }}>6 numbers →</span>
        <span style={{ fontSize: 190, fontWeight: 900, color: C.violet, lineHeight: 1 }}>?</span>
      </Box>
    </>
  );
};

// ============================================================ question
const Rings: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  if (o <= 0) return null;
  const a = pos(G6, 1), b = pos(G6, 3), n2 = pos(G6, 2);
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) + 170;
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <rect x={mid[0] - len / 2} y={mid[1] - 80} width={len} height={160} rx={80} fill="none" stroke={CG} strokeWidth={8} strokeDasharray="18 12" transform={`rotate(${ang} ${mid[0]} ${mid[1]})`} />
      <circle cx={n2[0] + 50} cy={n2[1] - 28} r={125} fill="none" stroke={CO} strokeWidth={8} strokeDasharray="18 12" />
    </svg>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tint = L(scene, 4, 0.25);
  const hl = L(scene, 5, 0.1);
  const arrows: ArrSpec[] = Q.map(([a, b, c], i) => {
    const keep = i < 3; // 1->3, 3->1, 2->2
    return { a, b, color: GREY, start: L(scene, 3, 0.1 + i * 0.13), dur: 16, tint: [tint, c] as [number, string], op: keep ? 1 : 1 - 0.78 * ease(f, hl, 12), w: keep && f >= hl ? 11 : undefined };
  });
  const dimNode = (k: number) => ({ op: f >= hl && [4, 5, 6].includes(k) ? 0.3 : 1 });
  return (
    <>
      <Fig g={G6} arrows={arrows} nodeStart={(k) => L(scene, 0, 0.5) + k * 4} node={dimNode} />
      <Rings start={L(scene, 6, 0.15)} />
      <QText x={1010} y={110} w={870} size={48} start={L(scene, 1, 0.15)} second={false} />
      <Box x={1010} y={300} start={L(scene, 2, 0.25)} style={{ fontSize: 46, fontWeight: 800, color: C.violet }}>
        720 shuffles, all equally likely
      </Box>
      <Box x={1010} y={400} w={860} start={L(scene, 3, 0.1)} end={L(scene, 4, 0.2)} style={{ fontSize: 48, fontWeight: 800 }}>
        each number gets an arrow to where it is sent
      </Box>
      <Box x={1010} y={400} w={860} start={L(scene, 4, 0.25)} end={L(scene, 5, 0.1)} style={{ fontSize: 56, fontWeight: 900, color: CG }}>
        loops of arrows = cycles
      </Box>
      <T x={1010} y={400} start={L(scene, 5, 0.3)} end={L(scene, 6, 0.1)} tex={'1\\to3,\\ \\ 3\\to1,\\ \\ 2\\to2'} size={62} />
      <Box x={1010} y={400} start={L(scene, 6, 0.3)} end={L(scene, 7, 0.0)} style={{ fontSize: 54, fontWeight: 900 }}>
        <div style={{ color: CG }}>{'{1, 3}'} is one cycle</div>
        <div style={{ color: CO }}>{'{2}'} is another</div>
      </Box>
      <Box x={1010} y={410} w={860} start={L(scene, 7, 0.1)} style={{ fontSize: 58, fontWeight: 900 }}>
        Expected number of cycles = <span style={{ color: C.violet }}>?</span>
      </Box>
      <Box x={1010} y={410} w={860} start={L(scene, 2, 0.6)} end={L(scene, 3, 0.05)} style={{ fontSize: 52, fontWeight: 800, color: C.violet }}>
        Expected number of cycles = ?
      </Box>
      <ChoiceGrid x={1010} y={550} dx={275} dy={150} start={(i) => (i < 3 ? L(scene, 8, 0.2 + i * 0.25) : L(scene, 9, 0.15 + (i - 3) * 0.3))} />
    </>
  );
};

// ============================================================ asked
const Mini: React.FC<{ g: Geo; arrows: ArrSpec[]; nodeStart?: (k: number) => number }> = ({ g, arrows, nodeStart }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    <FigG g={g} arrows={arrows} numbers={false} nodeStart={nodeStart} />
  </svg>
);

export const Asked: SceneComponent = ({ scene }) => {
  const gA: Geo = { cx: 520, cy: 520, R: 150, nr: 30, n: 6, a0: -90 };
  const gB: Geo = { cx: 1330, cy: 520, R: 150, nr: 30, n: 6, a0: -90 };
  const loop: ArrSpec[] = [1, 2, 3, 4, 5, 6].map((k) => ({ a: k, b: (k % 6) + 1, color: CP, start: L(scene, 1, 0.15 + k * 0.05), dur: 14 }));
  const selfs: ArrSpec[] = [1, 2, 3, 4, 5, 6].map((k, i) => ({ a: k, b: k, color: CYC6[i], start: L(scene, 1, 0.45 + k * 0.05), dur: 14 }));
  return (
    <>
      <Card x={110} y={130} w={1700} start={L(scene, 0, 0.1)} size={56} color={C.violet}>
        expected number of cycles = the <b style={{ color: C.violet }}>average</b> over all 720 shuffles
      </Card>
      <Mini g={gA} arrows={loop} />
      <Mini g={gB} arrows={selfs} />
      <Box x={520} y={745} w={700} align="center" start={L(scene, 1, 0.3)} style={{ fontSize: 52, fontWeight: 900, color: CP }}>
        1 cycle (fewest)
      </Box>
      <Box x={1330} y={745} w={700} align="center" start={L(scene, 1, 0.7)} style={{ fontSize: 52, fontWeight: 900, color: CG }}>
        6 cycles (most)
      </Box>
    </>
  );
};
const CYC6 = [CG, CP, CO, CB, '#e0529c', '#14b8c4'];

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QText x={110} y={150} w={1100} size={50} start={0} />
    <Box x={110} y={380} start={4} style={{ fontSize: 56, fontWeight: 900 }}>
      Expected number of cycles = <span style={{ color: C.violet }}>?</span>
    </Box>
    <ChoiceGrid x={110} y={490} start={() => 6} dx={290} dy={160} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);
void [CHOICES, ChoiceChip, SLATE];

// ============================================================ sol1: demo state
// demo shuffle 1->4, 4->2, 2->1, 3->3, 5->5, 6->6
const dArrow = (a: number, b: number, start: number, tintAt?: number, tintC?: string, dur = 14): ArrSpec => ({ a, b, color: SLATE, start, dur, ...(tintAt !== undefined ? { tint: [tintAt, tintC!] as [number, string] } : {}) });

export const Start: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cand0 = L(scene, 1, 0.3);
  const gStart = L(scene, 2, 0.2);
  const miss = L(scene, 3, 0.6);
  const cands: ArrSpec[] = [1, 2, 3, 4, 5, 6].map((k, i) => {
    const green = k === 1 && f >= gStart;
    return {
      a: 1, b: k, color: green ? C.green : GREY, start: cand0 + i * 4, dur: 10, dash: !green, w: green ? 11 : 6,
      op: green ? 1 : f >= gStart ? 0.25 : 0.6, end: miss,
    };
  });
  const arrows = [...cands.filter((c) => c.b !== 4 || true), dArrow(1, 4, miss, undefined, undefined, 16)];
  return (
    <>
      <Fig g={G6} arrows={arrows} nodeStart={(k) => k * 3} node={(k) => ({ ring: k === 1 && f >= L(scene, 1, 0) && f < miss ? CP : undefined })} />
      <Strip x={1010} y={110} start={L(scene, 0, 0.4)} glow={[[1, gStart, miss]]} />
      <Box x={1010} y={300} start={L(scene, 2, 0.35)} end={miss} style={{ fontSize: 48, fontWeight: 900, color: C.green }}>
        back to 1 → loop closes!
      </Box>
      <LogCol j={1} k={6} start={L(scene, 3, 0.15)} />
      <Box x={1010} y={620} w={860} start={miss + 8} style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>
        lands on 4: no loop yet
      </Box>
    </>
  );
};

export const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a42 = L(scene, 2, 0.55);
  const a21 = L(scene, 3, 0.05);
  const closeT = a21 + 16;
  const a33 = L(scene, 4, 0.15);
  const a55 = L(scene, 4, 0.5);
  const a66 = L(scene, 4, 0.75);
  const arrows: ArrSpec[] = [
    dArrow(1, 4, -999, closeT, CG),
    dArrow(4, 2, a42, closeT, CG),
    dArrow(2, 1, a21, closeT, CG, 14),
    { ...dArrow(3, 3, a33, undefined, undefined, 12), tint: [a33 + 12, CO] },
    { ...dArrow(5, 5, a55, undefined, undefined, 10), tint: [a55 + 10, CP] },
    { ...dArrow(6, 6, a66, undefined, undefined, 10), tint: [a66 + 10, CB] },
  ];
  const used = { 4: L(scene, 1, 0.25), 2: a42 + 8, 1: a21 + 8, 3: a33 + 8, 5: a55 + 8, 6: a66 + 8 };
  const glow: [number, number, number][] = [[1, L(scene, 2, 0.1), a21 + 8], [3, L(scene, 4, 0.0), a33 + 8], [5, a55 - 14, a55 + 8], [6, a66 - 14, a66 + 8]];
  const pulse = (k: number) => {
    if (k === 4) return f >= L(scene, 0, 0.2) && f < L(scene, 2, 0.5) ? CP : undefined;
    if (k === 3) return f >= L(scene, 3, 0.5) && f < a33 + 12 ? CP : undefined;
    return undefined;
  };
  const cyc: Record<number, [number, string]> = { 1: [closeT, CG], 4: [closeT, CG], 2: [closeT, CG], 3: [a33 + 12, CO], 5: [a55 + 10, CP], 6: [a66 + 10, CB] };
  const nodeFx = (k: number) => {
    const c = cyc[k];
    return { ring: pulse(k), fill: c && f >= c[0] ? `${c[1]}33` : '#fff', stroke: c && f >= c[0] ? c[1] : SLATE };
  };
  const rows: [number, number, boolean, number][] = [[1, 6, false, -999], [2, 5, false, L(scene, 1, 0.5)], [3, 4, true, a21 + 4], [4, 3, true, a33 + 2], [5, 2, true, a55 + 2], [6, 1, true, a66 + 2]];
  const big = L(scene, 5, 0.05);
  return (
    <>
      <Fig g={G6} arrows={arrows} node={nodeFx} />
      <Strip x={1010} y={110} start={-999} used={used} glow={glow} outline={[L(scene, 1, 0.4), L(scene, 2, 0.1)]} />
      {rows.map(([j, k, cl, s]) => <LogCol key={j} j={j} k={k} closed={cl} start={s} end={big} />)}
      <Card x={1010} y={310} w={860} start={big + 6} color={C.green} size={62}>
        every step:
        <div style={{ fontSize: 70, color: C.green, fontWeight: 900 }}>exactly ONE free target</div>
        closes a loop
      </Card>
    </>
  );
};

export const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fade = 1 - 0.85 * ease(f, L(scene, 7, 0), 14);
  const arrows: ArrSpec[] = [
    dArrow(1, 4, -999, -999, CG), dArrow(4, 2, -999, -999, CG), dArrow(2, 1, -999, -999, CG),
    dArrow(3, 3, -999, -999, CO), dArrow(5, 5, -999, -999, CP), dArrow(6, 6, -999, -999, CB),
  ];
  const col = (k: number) => (k === 1 || k === 4 || k === 2 ? CG : k === 3 ? CO : k === 5 ? CP : CB);
  const counts = [6, 5, 4, 3, 2, 1];
  const ans = L(scene, 7, 0.9) - 4;
  return (
    <>
      <Fig g={G6} arrows={arrows} op={fade} node={(k) => ({ fill: `${col(k)}33`, stroke: col(k) })} />
      <Box x={1010} y={100} start={L(scene, 0, 0.1)} end={L(scene, 4, 0.1)} style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>free targets at each step</Box>
      {counts.map((c, i) => (
        <Box key={c} x={1010 + i * 140} y={150} end={L(scene, 4, 0.1)} start={L(scene, 0, 0.2 + i * 0.12)} style={{ width: 120, textAlign: 'center', fontSize: 60, fontWeight: 900 }}>{c}</Box>
      ))}
      {counts.map((c, i) => (
        <Box key={c} x={1010 + i * 140} y={235} end={L(scene, 4, 0.1)} start={L(scene, 1, 0.1 + i * 0.13)} style={{ width: 120, textAlign: 'center' }}>
          <Tex tex={`\\dfrac{1}{${c}}`} size={52} color={C.violet} />
        </Box>
      ))}
      <Card x={1010} y={430} w={860} start={L(scene, 2, 0.2)} end={L(scene, 4, 0.1)} color={C.green} size={54}>cycles = closings</Card>
      <Box x={110} y={800} start={L(scene, 2, 0.5)} end={L(scene, 7, 0)} style={{ fontSize: 42, fontWeight: 800, color: C.muted }}>demo: 4 closings = 4 loops</Box>
      <Card x={1010} y={545} w={860} start={L(scene, 3, 0.3)} end={L(scene, 4, 0.1)} color={C.violet} size={54}>average = sum of the chances</Card>
      <T x={1010} y={140} start={L(scene, 4, 0.2)} tex={'1+\\dfrac12+\\dfrac13+\\dfrac14+\\dfrac15+\\dfrac16'} size={54} />
      <T x={1010} y={320} start={L(scene, 5, 0.25)} tex={'=\\dfrac{60+30+20+15+12+10}{60}'} size={54} />
      <T x={1010} y={520} start={L(scene, 6, 0.1)} tex={'=\\dfrac{147}{60}'} size={56} />
      <T x={1340} y={520} start={L(scene, 6, 0.55)} tex={'=\\dfrac{49}{20}'} size={60} color={C.green} />
      <Answer x={560} y={330} value="B" start={ans} chime={CHIME} />
      <T x={560 - 70} y={470} start={ans} tex={'\\dfrac{49}{20}'} size={84} color={C.green} />
    </>
  );
};

// ============================================================ sol1-check (three numbers)
export const Check: SceneComponent = ({ scene }) => {
  const g: Geo = { cx: 0, cy: 0, R: 85, nr: 26, n: 3, a0: -90 };
  const cells: { cx: number; cy: number; arrs: [number, number, string][]; count: number }[] = [
    { cx: 210, cy: 255, count: 3, arrs: [[1, 1, CG], [2, 2, CP], [3, 3, CO]] },
    { cx: 550, cy: 255, count: 2, arrs: [[1, 2, CG], [2, 1, CG], [3, 3, CO]] },
    { cx: 890, cy: 255, count: 2, arrs: [[1, 3, CG], [3, 1, CG], [2, 2, CO]] },
    { cx: 210, cy: 640, count: 2, arrs: [[2, 3, CG], [3, 2, CG], [1, 1, CO]] },
    { cx: 550, cy: 640, count: 1, arrs: [[1, 2, CP], [2, 3, CP], [3, 1, CP]] },
    { cx: 890, cy: 640, count: 1, arrs: [[1, 3, CP], [3, 2, CP], [2, 1, CP]] },
  ];
  return (
    <>
      {cells.map((c, i) => {
        const gg = { ...g, cx: c.cx, cy: c.cy };
        const st = L(scene, 0, 0.15 + i * 0.13);
        return (
          <svg key={i} style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <FigG g={gg} numbers={false} nodeStart={() => st} arrows={c.arrs.map(([a, b, col], j) => ({ a, b, color: col, start: st + 6 + j * 3, dur: 10 }))} />
          </svg>
        );
      })}
      {cells.map((c, i) => (
        <Tag key={i} x={c.cx} y={c.cy + 150} start={L(scene, 1, 0.1 + i * 0.1)} color={[CG, CP, CO][c.count - 1]}>{c.count}</Tag>
      ))}
      <T x={1090} y={300} start={L(scene, 1, 0.75)} tex={'3+2+2+2+1+1=11'} size={54} />
      <T x={1090} y={470} start={L(scene, 2, 0.1)} tex={'\\dfrac{11}{6}'} size={68} />
      <T x={1290} y={470} start={L(scene, 2, 0.45)} tex={'=1+\\dfrac12+\\dfrac13'} size={56} color={C.green} />
      <Mark x={1790} y={520} start={L(scene, 2, 0.75)} size={80} />
    </>
  );
};
void [CO, Pillx, Ring];
