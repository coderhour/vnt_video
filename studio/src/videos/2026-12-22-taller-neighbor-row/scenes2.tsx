import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Arc, Bar, Card, CHIME, Chip, Dot, Floor, G0, GREEN, GREY, L, Lbl, Mk, Mountain, NEVER, ORANGE, PURPLE, QuestionCard, RED, Seat, TICK, TexRow, barTop, geo, sx, tG, tR, track, win } from './parts';
import { VALID } from './scenes1';

// ============================================================ sol2
const GQ = geo({ h: () => 300 }); // "?" sketch bars
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tipY = 640 - 300 - 8;
  const sk = ease(f, L(scene, 1, 0.55), 12);
  const drop = 1 - ease(f, L(scene, 1, 0.2), 18);
  const k1op = ease(f, L(scene, 1, 0.2), 8);
  const slide = track(f, 2, [{ t: L(scene, 5, 0.66), to: 0, dur: 20, lift: 340 }]);
    const l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  const leftGone = ease(f, L(scene, 5, 0.66), 10);
  return (
    <>
      <Floor g={G0} />
      {range(7).map((s) => <Seat key={s} g={G0} s={s} o={ease(f, 2 + s * 2, 10) * (s === 2 && k1op > 0.3 ? 0 : sk > 0.3 ? 0 : 1)} />)}
      {range(7).filter((s) => s !== 2).map((s) => {
        const redEnd = s === 6 && f >= L(scene, 4, 0.55) && f < l5;
        const fade = s === 0 ? 1 - leftGone : 1;
        return <Bar key={s} k={1} g={GQ} x={sx(G0, s)} label={0} ghost color={redEnd ? RED : GREY} op={sk * fade} text="?" />;
      })}
      <Bar k={1} g={G0} x={sx(G0, slide.s)} lift={drop * 300 + slide.lift} color={PURPLE} op={k1op} />
      <Lbl x={960} y={775} w={1000} align="center" size={42} color={C.muted} start={L(scene, 1, 0.6)}>a sketch: ? is some unknown kid</Lbl>
      {/* right climb */}
      <Chip x={760} y={40} start={L(scene, 2, 0.35)} end={NEVER} color={PURPLE} size={44}>{f < L(scene, 3, 0) ? 'taller →' : 'taller → taller → … → 7'}</Chip>
      <Arc x1={sx(G0, 3)} y1={tipY} x2={sx(G0, 4)} y2={tipY} start={L(scene, 2, 0.55)} color={GREEN} bulge={44} />
      <Arc x1={sx(G0, 4)} y1={tipY} x2={sx(G0, 5)} y2={tipY} start={L(scene, 3, 0.2)} color={GREEN} bulge={44} />
      <Dot x={sx(G0, 5)} y={tipY - 70} start={L(scene, 3, 0.6)} end={l4} color={GREEN} d={80}>7</Dot>
      {/* the climb hits the wall */}
      <Arc x1={sx(G0, 5)} y1={tipY} x2={sx(G0, 6)} y2={tipY} start={L(scene, 4, 0.3)} color={RED} bulge={44} />
      <Lbl x={1130} y={150} w={760} size={42} color={RED} start={L(scene, 4, 0.55)} end={l5}>the end kid: no taller neighbor</Lbl>
      <Mk x={sx(G0, 6) - 30} y={tipY - 130} ok={false} start={L(scene, 4, 0.65)} end={l5} size={64} />
      {/* the left climb needs a 7 as well */}
      <Arc x1={sx(G0, 1)} y1={tipY} x2={sx(G0, 0)} y2={tipY} start={L(scene, 5, 0.1)} end={L(scene, 5, 0.82)} color={GREEN} bulge={44} />
      <Dot x={sx(G0, 0)} y={tipY - 70} start={L(scene, 5, 0.25)} end={L(scene, 5, 0.82)} color={GREEN} d={80}>7</Dot>
      <Dot x={sx(G0, 5)} y={tipY - 70} start={L(scene, 5, 0.2)} color={GREEN} d={80}>7</Dot>
      <Lbl x={500} y={140} w={700} size={42} color={RED} start={L(scene, 5, 0.4)} end={L(scene, 5, 0.82)}>two 7s, but only one kid 7!</Lbl>
      <Mk x={sx(G0, 2) - 35} y={440} ok={false} start={L(scene, 5, 0.45)} end={L(scene, 5, 0.82)} size={64} />
    </>
  );
};

// ============================================================ sol2-fill
const GF = geo({ hs: 0.6, fy: 700, w: 100 });
const STAGE = -2;
type Fill = { k: number; to: number; t: (s: Parameters<SceneComponent>[0]['scene']) => number; lift: number };
const FILL: Fill[] = [
  { k: 1, to: 6, t: (s) => L(s, 0, 0.35), lift: 60 },
  { k: 2, to: 0, t: (s) => L(s, 2, 0.2), lift: 60 },
  { k: 3, to: 5, t: (s) => L(s, 3, 0.05), lift: 140 },
  { k: 4, to: 4, t: (s) => L(s, 3, 0.3), lift: 140 },
  { k: 5, to: 1, t: (s) => L(s, 3, 0.55), lift: 140 },
  { k: 6, to: 2, t: (s) => L(s, 3, 0.8), lift: 230 },
  { k: 7, to: 3, t: (s) => L(s, 4, 0.2), lift: 260 },
];
export const SolFill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Floor g={GF} x1={1470} />
      {range(7).map((s) => <Seat key={s} g={GF} s={s} />)}
      {FILL.map(({ k, to, t, lift }) => {
        const t0 = t(scene);
        const tr = track(f, STAGE, [{ t: t0, to, dur: 22, lift }]);
        const dim = k === 1 ? 1 - 0.65 * ease(f, L(scene, 1, 0.2), 14) * (1 - ease(f, L(scene, 4, 0.2), 10)) : 1;
        return <Bar key={k} k={k} g={GF} x={sx(GF, tr.s)} lift={tr.lift} op={ease(f, t0 - 16, 10) * dim} />;
      })}
      {FILL.map(({ k, t }, i) => (
        <div key={k} style={{ position: 'absolute', left: 1500, top: 110 + i * 70, width: 340, height: 60, boxSizing: 'border-box', borderRadius: 16, border: `4px solid ${i === 6 ? GREY : PURPLE}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', fontSize: 40, fontWeight: 800, opacity: ease(f, t(scene) + 14, 10), whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted }}>kid {k}</span>
          <span style={{ fontSize: 48, fontWeight: 900, color: i === 6 ? GREY : PURPLE }}>{i === 0 ? '2' : i === 6 ? '× 1' : '× 2'}</span>
        </div>
      ))}
      <TexRow x={1500} y={620} tex={`=2^6=${tG('64')}`} size={64} start={L(scene, 4, 0.6)} />
      <Lbl x={500} y={130} w={940} align="center" size={42} start={L(scene, 1, 0.2)} end={L(scene, 2, 0)} color={C.muted}>the other six still follow the rule</Lbl>
      <Chip x={700} y={130} start={L(scene, 5, 0.25)} color={PURPLE} solid size={44}>build one kid at a time</Chip>
    </>
  );
};

// ============================================================ traps
const GT = geo({ hs: 0.8, fy: 680, w: 100 });
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const REV = [7, 6, 5, 4, 3, 2, 1];
  const SORT = [1, 2, 3, 4, 5, 6, 7];
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const sortOp = ease(f, 6, 10) * (1 - ease(f, l3, 8));
  const revOp = ease(f, l3, 10) * (1 - ease(f, l4, 8));
  const l4op = ease(f, l4 + 4, 10);
  return (
    <>
      <Floor g={GT} />
      {SORT.map((k, i) => <Bar key={k} k={k} g={GT} x={sx(GT, i)} op={sortOp} ring={k === 7 && f >= L(scene, 2, 0.45) && f < l3 ? RED : undefined} />)}
      {REV.map((k, i) => <Bar key={k} k={k} g={GT} x={sx(GT, i)} op={revOp} ring={k === 7 && f >= L(scene, 3, 0.1) ? C.green : undefined} />)}
      <Bar k={7} g={GT} x={sx(GT, 3)} op={l4op} />
      <Bar k={6} g={GT} x={sx(GT, 2)} op={l4op} color={PURPLE} />
      <Bar k={6} g={GT} x={sx(GT, 4)} ghost color={PURPLE} op={ease(f, L(scene, 5, 0.15), 12)} />
      <TrapCard a={L(scene, 0, 0)} b={l2} tex="128=2^7" />
      <TrapCard a={l2} b={l4} tex="62=64-2" />
      <TrapCard a={l4} b={L(scene, 6, 0)} tex="32=2^5" />
      <TrapCard a={L(scene, 6, 0)} tex="30=2^5-2" />
      {/* 128: seven 2-chips, kid 7's crossed out */}
      {SORT.map((k, i) => (
        <Dot key={k} x={sx(GT, i)} y={barTop(GT, k) - 58} start={L(scene, 0, 0.3 + i * 0.09)} end={l2} cross={k === 7 ? L(scene, 1, 0.65) : undefined}>2</Dot>
      ))}
      <Lbl x={1480} y={330} w={420} size={40} color={RED} start={L(scene, 1, 0.55)} end={l2}>the top has no<br />side to pick</Lbl>
      <Lbl x={1480} y={330} w={420} size={40} color={RED} start={L(scene, 2, 0.45)} end={l3}>7 at an end:<br />thrown out?</Lbl>
      {/* row 7..1: each kid leans on the taller kid on its left */}
      {range(6).map((i) => (
        <Arc key={i} x1={sx(GT, i + 1)} y1={barTop(GT, REV[i + 1]) - 14} x2={sx(GT, i)} y2={barTop(GT, REV[i]) - 14} start={L(scene, 3, 0.45 + i * 0.07)} end={l4} color={C.green} bulge={36} w={7} />
      ))}
      <Mk x={1500} y={430} ok start={L(scene, 3, 0.85)} end={l4} size={70} />
      <Lbl x={1250} y={440} w={620} size={40} color={RED} start={L(scene, 4, 0.5)} end={L(scene, 5, 0.25)}>frozen on one side</Lbl>
      <Mk x={sx(GT, 2)} y={barTop(GT, 6) - 80} ok start={L(scene, 4, 0.7)} end={L(scene, 6, 0)} size={60} />
      <Mk x={sx(GT, 4)} y={barTop(GT, 6) - 80} ok start={L(scene, 5, 0.4)} end={L(scene, 6, 0)} size={60} />
      <Lbl x={1250} y={440} w={620} size={40} color={C.green} start={L(scene, 5, 0.3)} end={L(scene, 6, 0)}>either side works</Lbl>
    </>
  );
};
const TrapCard: React.FC<{ a: number; b?: number; tex: string }> = ({ a, b, tex }) => (
  <Card x={560} y={28} w={800} start={a} end={b} color={RED}>
    <div style={{ display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}><Tex tex={tex} size={64} color={RED} /></div>
  </Card>
);

// ============================================================ variant
const GV = geo({ cx0: 522.5, sp: 125, w: 95, top: 8, h: (k) => 80 + 45 * k });
const V8 = [2, 4, 6, 8, 7, 5, 3, 1];
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Floor g={GV} />
      {V8.map((k, i) => <Bar key={k} k={k} g={GV} x={sx(GV, i)} op={ease(f, 4 + i * 3, 10)} />)}
      <Lbl x={960} y={50} w={1000} align="center" size={50} start={L(scene, 0, 0.4)} end={L(scene, 1, 0)}>8 kids · same rule</Lbl>
      <Chip x={600} y={40} start={L(scene, 1, 0.4)} color={RED} solid size={50}>tallest NOT at an end</Chip>
      {[-1, 8].map((s, j) => (
        <React.Fragment key={s}>
          <Bar k={8} g={GV} x={sx(GV, s)} ghost color={RED} label={0} op={ease(f, L(scene, 1, 0.3 + j * 0.08), 10)} />
          <Mk x={sx(GV, s)} y={barTop(GV, 8) + 60} ok={false} start={L(scene, 1, 0.4 + j * 0.08)} size={64} />
        </React.Fragment>
      ))}
      <Lbl x={sx(GV, -1)} y={720} w={200} align="center" size={34} color={RED} start={L(scene, 1, 0.5)}>no 8 here</Lbl>
      <Lbl x={sx(GV, 8)} y={720} w={200} align="center" size={34} color={RED} start={L(scene, 1, 0.55)}>no 8 here</Lbl>
    </>
  );
};

// ============================================================ try2
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={160} w={1180} size={44} text="variant" />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const GR = geo({ cx0: 330, sp: 100, w: 60, hs: 0.3, top: 8, h: (k) => 80 + 45 * k });
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const FA = 410, FB = 630;
  const f0 = ease(useCurrentFrame(), 0, 1);
  void f0;
  return (
    <>
      {range(7).map((i) => <Dot key={i} x={300 + i * 120} y={160} d={80} start={L(scene, 0, 0.1 + i * 0.1)}>2</Dot>)}
      {range(6).map((i) => <Lbl key={i} x={300 + i * 120 + 60} y={130} w={60} align="center" size={46} color={C.muted} start={L(scene, 0, 0.14 + i * 0.1)}>×</Lbl>)}
      <TexRow x={1180} y={118} tex={`=2^7=${tG('128')}`} size={72} start={L(scene, 0, 0.7)} />
      <Floor g={GR} fy={FA} x0={290} x1={1070} o={ease(useCurrentFrame(), L(scene, 1, 0.1), 10)} />
      <Floor g={GR} fy={FB} x0={290} x1={1070} o={ease(useCurrentFrame(), L(scene, 1, 0.1), 10)} />
      <Row8 fy={FA} row={[1, 2, 3, 4, 5, 6, 7, 8]} start={L(scene, 1, 0.1)} />
      <Row8 fy={FB} row={[8, 7, 6, 5, 4, 3, 2, 1]} start={L(scene, 1, 0.3)} />
      <Mk x={1090} y={FA - 90} ok={false} start={L(scene, 1, 0.5)} size={64} />
      <Mk x={1090} y={FB - 90} ok={false} start={L(scene, 1, 0.65)} size={64} />
      <Lbl x={1180} y={285} w={500} size={42} color={RED} start={L(scene, 1, 0.5)}>kid 8 at an end</Lbl>
      <Lbl x={1180} y={345} w={400} size={48} color={RED} start={L(scene, 1, 0.8)}>2 rows</Lbl>
      <TexRow x={1090} y={730} tex={`128-2=${tG('126')}`} size={80} start={L(scene, 2, 0.35)} />
      <Answer x={1700} y={520} value="126" start={L(scene, 2, 0.92)} chime={CHIME} />
    </>
  );
};
const Row8: React.FC<{ fy: number; row: number[]; start: number }> = ({ fy, row, start }) => {
  const f = useCurrentFrame();
  return <>{row.map((k, i) => <Bar key={k} k={k} g={GR} x={sx(GR, i)} fy={fy} op={ease(f, start + i * 2, 10)} labelSize={56} />)}</>;
};

// ============================================================ recap
const GRC = geo({ fy: 720 });
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  return (
    <>
      <Floor g={GRC} />
      {VALID.map((k, i) => <Bar key={k} k={k} g={GRC} x={sx(GRC, i)} op={ease(f, 3 + i * 3, 10)} />)}
      <Mountain g={GRC} row={VALID} start={L(scene, 0, 0.3)} fillAt={L(scene, 0, 0.6)} />
      <Chip x={sx(GRC, 3) - 70} y={barTop(GRC, 7) - 100} start={L(scene, 0, 0.7)} color={GREEN} solid size={44}>top</Chip>
      <Lbl x={960} y={100} w={1500} align="center" size={56} start={L(scene, 0, 0.2)} end={l1}>only the tallest is a hilltop</Lbl>
      <Lbl x={960} y={100} w={1500} align="center" size={56} start={l1 + 6} color={PURPLE}>each kid picks a side: × 2</Lbl>
      {VALID.map((k, i) => k !== 7 && <Dot key={k} x={sx(GRC, i)} y={barTop(GRC, k) - 60} d={76} size={46} start={l1 + 20 + i * 8} color={i < 3 ? PURPLE : ORANGE}>2</Dot>)}
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};
void [GREEN, GREY, ORANGE, RED, tR, win, NEVER];
