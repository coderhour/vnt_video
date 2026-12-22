import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import {
  BLU, CORNERS, CardBox, Chip, DIAMOND, DOUBLE, Dot2, Dot3, Edges, FRONT_BACK, GEM, GREY, GRN, INF, LITTLE, LSQ, Line3, M, MIDS, M_IDX, ODot, OCTA, ORA,
  PYR_ORDER, Poly2, Poly3, Q, RED, Ring3, Rivals, Seg2, Sh, Solid, Stage, SvgText, T, TOP4, Tx, V3, VIO, View2, Vw, WireTube, box, gemFaceFor, lerpVw,
  mk2, pr, pyr, tubeFaces,
} from './kit';

export const SLUG = '2026-12-21-cube-center-twelve-rivals';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const BIG: Vw = { cx: 620, cy: 440, S: 220 };
const QV: Vw = { cx: 480, cy: 450, S: 190 };
const lineEnd = (s: Scene, i: number) => at(s, i, 0.86);

// ---------- question card ----------
const QCard: React.FC<{ s: Scene; x: number; y: number; w: number; size?: number; early?: boolean; second?: number }> = ({ s, x, y, w, size = 46, early = false, second = 0 }) => {
  const f = useCurrentFrame();
  const t2 = early ? -100 : second;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.32, ...(early ? {} : fadeUp(f, 0, 10)) }}>
      <span>A point is chosen at random inside a cube. </span>
      <span style={{ opacity: ease(f, t2, 10) }}>What is the probability that it is closer to the <b style={{ color: GRN }}>center</b> of the cube than to <b style={{ color: RED }}>every one</b> of the midpoints of the cube's 12 edges?</span>
    </div>
  );
};
const CHOICE_TEX = [T`\dfrac18`, T`\dfrac16`, T`\dfrac14`, T`\dfrac13`, T`\dfrac12`];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICE_TEX.map((t, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 40, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={t} size={56} />
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const IV: Vw = { cx: 760, cy: 450, S: 240 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, at(scene, 1, 0.05), 40);
  const p0 = at(scene, 0, 0.15);
  const flash = at(scene, 1, 0.62);
  return (
    <>
      <Stage>
        <Edges vw={IV} />
        <Solid vw={IV} faces={GEM} fill={GRN} fo={0.3} k={Math.max(0.001, g)} a={at(scene, 1, 0.03)} d={6} sw={3} />
        <Poly3 vw={IV} pts={gemFaceFor(MIDS[M_IDX])} stroke={VIO} sw={9} a={flash} b={flash + 55} d={8} />
        <Rivals vw={IV} pulse={(i, ff) => Math.sin(Math.PI * Math.min(1, Math.max(0, (ff - (p0 + i * 5)) / 22)))} />
        <ODot vw={IV} />
      </Stage>
      <Chip x={1330} y={270} a={at(scene, 0, 0.25)} color={RED} size={56}>12 rivals</Chip>
      <Chip x={1330} y={410} a={at(scene, 1, 0.55)} color={GRN} size={52} soft w={520}>12 diamond faces</Chip>
    </>
  );
};

// ---------- question / name ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <Stage><Edges vw={QV} /><Rivals vw={QV} /><ODot vw={QV} /></Stage>
    <QCard s={scene} x={880} y={120} w={980} second={-100} />
    <ChoiceRow x={880} y={600} start={(i) => 12 + i * 5} />
  </>
);
const NameScene: SceneComponent = ({ scene }) => (
  <>
    <Stage><Edges vw={QV} /><Rivals vw={QV} /><ODot vw={QV} /></Stage>
    <QCard s={scene} x={880} y={120} w={980} early />
    <ChoiceRow x={880} y={600} start={() => -100} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Edges vw={BIG} />
      {MIDS.map((p, i) => <Line3 key={i} vw={BIG} p={[0, 0, 0]} q={p} a={at(scene, 0, 0.1) + i * 6} color={GREY} sw={4} dash="10 10" dur={14} />)}
      <Rivals vw={BIG} /><ODot vw={BIG} />
    </Stage>
    <Chip x={1040} y={210} a={at(scene, 0, 0.3)} color={RED} soft size={52}>O vs 12 rivals</Chip>
    <Tx x={1040} y={360} w={800} a={at(scene, 1, 0.1)} size={54} color={VIO}>Goal: the share of the cube where <span style={{ color: GRN }}>O</span> is closest to everything.</Tx>
  </>
);

// ---------- pause 1 ----------
const PV: Vw = { cx: 400, cy: 480, S: 150 };
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Stage><Edges vw={PV} /><Rivals vw={PV} /><ODot vw={PV} /></Stage>
    <QCard s={scene} x={700} y={130} w={700} size={40} early />
    <Countdown scene={scene} seconds={5} x={1640} y={580} tick={TICK} />
  </>
);

// ---------- sol1-wall ----------
const WV: Vw = { cx: 560, cy: 440, S: 220 };
const WALL: V3[] = [[1, 0, 1], [0, -1, 1], [0, -1, -1], [1, 0, -1]];
const Wall: SceneComponent = ({ scene }) => {
  const mArr = MIDS[M_IDX];
  return (
    <>
      <Stage>
        <Edges vw={WV} />
        <Poly3 vw={WV} pts={WALL} fill={VIO} fo={0.25} stroke={VIO} sw={5} a={at(scene, 2, 0.5)} />
        <Poly3 vw={WV} pts={[[1, 1, 0], [-1, 1, 0], [-1, -1, 0], [1, -1, 0]]} stroke={GREY} sw={4} dash="12 10" a={at(scene, 3, 0.1)} />
        <Line3 vw={WV} p={[1, 0, -1]} q={[1, 0, 1]} color={VIO} sw={10} a={at(scene, 3, 0.45)} />
        <Line3 vw={WV} p={[0, -1, -1]} q={[0, -1, 1]} color={VIO} sw={10} a={at(scene, 3, 0.45)} />
        <Line3 vw={WV} p={[0, 0, 0]} q={mArr} color={VIO} sw={6} a={at(scene, 2, 0.1)} />
        <Rivals vw={WV} op={(i, f) => (i === M_IDX ? 1 : 1 - 0.78 * ease(f, at(scene, 1, 0.05), 12))} big={M_IDX} pulse={(i, f) => (i === M_IDX ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 1, 0.2)) / 30))) : 0)} />
        <ODot vw={WV} />
        <Dot3 vw={WV} p={[0.5, -0.5, 0]} r={9} fill={VIO} a={at(scene, 2, 0.3)} />
        <SvgText x={pr(mArr, WV)[0] + 38} y={pr(mArr, WV)[1] + 22} a={at(scene, 1, 0.1)} color={RED} italic size={56}>M</SvgText>
        <SvgText x={pr([0, -1, -1], WV)[0]} y={pr([0, -1, -1], WV)[1] + 44} a={at(scene, 0, 0.55)} size={52}>2</SvgText>
      </Stage>
      <Q x={1040} y={190} a={at(scene, 0, 0.6)} tex={T`2 \times 2 \times 2 = 8`} size={76} />
      <Chip x={1040} y={390} a={at(scene, 2, 0.45)} color={VIO} size={52}>halfway wall</Chip>
      <Tx x={1040} y={520} w={800} a={at(scene, 3, 0.25)} size={52} color={VIO}>O and M: same height, so the wall stands straight up.</Tx>
    </>
  );
};

// ---------- sol1-top ----------
const TV: Vw = { cx: 470, cy: 470, S: 190 };
const tubeFacesZ = tubeFaces(2);
const Top: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk2(1400, 450, 200);
  const k = ease(f, at(scene, 5, 0), 24);
  const vw = lerpVw(TV, BIG, k);
  const fadeEdges = 1 - ease(f, at(scene, 5, 0), 14);
  return (
    <>
      <Stage>
        <Edges vw={vw} />
        {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, y], i) => (
          <g key={i} opacity={fadeEdges}><line x1={pr([x, y, -1], vw)[0]} y1={pr([x, y, -1], vw)[1]} x2={pr([x, y, 1], vw)[0]} y2={pr([x, y, 1], vw)[1]} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={0.55} /></g>
        ))}
        <Solid vw={vw} faces={tubeFacesZ} fill={GRN} fo={0.22} a={at(scene, 5, 0.3)} />
        <Rivals vw={vw} idx={[0, 1, 2, 3]} />
        <Rivals vw={vw} idx={[4, 5, 6, 7, 8, 9, 10, 11]} op={() => 0.35} />
        <ODot vw={vw} />
        <g opacity={1 - ease(f, at(scene, 5, 0), 12)}>
          <View2 m={m} u={200} diamond={false} rivals={[]} a={at(scene, 0, 0.2)} />
          <Dot2 m={m} p={[0, 0]} r={16} fill={GRN} a={at(scene, 1, 0.1)} />
          {[[1, 1], [-1, 1], [-1, -1], [1, -1]].map((p, i) => <Dot2 key={i} m={m} p={p as [number, number]} r={17} a={at(scene, 1, 0.2) + i * 8} />)}
          <SvgText x={m(0, 1)[0]} y={m(0, 1)[1] - 40} a={at(scene, 1, 0.55)} size={52}>2</SvgText>
          <SvgText x={m(1, -1)[0] + 40} y={m(1, -1)[1] + 30} a={at(scene, 2, 0.1)} color={RED} italic size={52}>M</SvgText>
          <Seg2 m={m} p={[1, 0]} q={[0, -1]} color={VIO} sw={8} a={at(scene, 2, 0.35)} />
          <Dot2 m={m} p={[1, 0]} r={13} fill="#fff" stroke={VIO} sw={6} a={at(scene, 2, 0.55)} />
          <Dot2 m={m} p={[0, -1]} r={13} fill="#fff" stroke={VIO} sw={6} a={at(scene, 2, 0.6)} />
          <Seg2 m={m} p={[0, 0]} q={[1, 0]} color={GRN} sw={9} a={at(scene, 3, 0.25)} />
          <Seg2 m={m} p={[1, 0]} q={[1, -1]} color={ORA} sw={9} a={at(scene, 3, 0.55)} />
          <SvgText x={m(0.5, 0)[0]} y={m(0.5, 0)[1] - 34} a={at(scene, 3, 0.3)} size={52} color="#0a9a66">1</SvgText>
          <SvgText x={m(1, -0.5)[0] + 34} y={m(1, -0.5)[1]} a={at(scene, 3, 0.6)} size={52} color="#c07800">1</SvgText>
          <Seg2 m={m} p={[0, -1]} q={[-1, 0]} color={VIO} sw={8} a={at(scene, 4, 0.05)} />
          <Seg2 m={m} p={[-1, 0]} q={[0, 1]} color={VIO} sw={8} a={at(scene, 4, 0.2)} />
          <Seg2 m={m} p={[0, 1]} q={[1, 0]} color={VIO} sw={8} a={at(scene, 4, 0.35)} />
          <Poly2 m={m} pts={DIAMOND} fill={GRN} fo={0.25} a={at(scene, 4, 0.55)} />
          <SvgText x={m(0, 0)[0]} y={m(0, 0)[1] + 60} a={at(scene, 4, 0.6)} size={48} color="#0a9a66">O wins</SvgText>
          <SvgText x={m(0, 1)[0]} y={m(0, 1)[1] - 100} a={at(scene, 0, 0.2)} size={46} color={C.muted}>top view</SvgText>
        </g>
      </Stage>
      <Tx x={150} y={125} a={at(scene, 0, 0.3)} b={at(scene, 5, 0)} size={46} color={C.muted}>looking down</Tx>
      <Chip x={1050} y={330} a={at(scene, 5, 0.35)} color={GRN} soft size={50}>up-down tube</Chip>
    </>
  );
};

// ---------- sol1-tubes ----------
const UV: Vw = { cx: 500, cy: 450, S: 200 };
const Tubes: SceneComponent = ({ scene }) => {
  const mf = mk2(1250, 330, 120), ms = mk2(1650, 330, 120);
  const gemOn = at(scene, 1, 0.1);
  const fb = [[1, 1], [1, -1], [-1, 1], [-1, -1]] as [number, number][];
  return (
    <>
      <Stage>
        <Edges vw={UV} />
        <Solid vw={UV} faces={tubeFaces(2)} fill={GRN} fo={0.2} b={gemOn} />
        <WireTube vw={UV} axis={2} color={GRN} b={gemOn} />
        <WireTube vw={UV} axis={1} color={BLU} a={at(scene, 0, 0.1)} b={gemOn} />
        <WireTube vw={UV} axis={0} color={ORA} a={at(scene, 0, 0.45)} b={gemOn} />
        <Solid vw={UV} faces={GEM} fill={GRN} fo={0.4} a={gemOn} />
        <Rivals vw={UV} /><ODot vw={UV} />
        <View2 m={mf} u={120} label="front view" edge={BLU} rivals={fb} a={at(scene, 0, 0.15)} />
        <View2 m={ms} u={120} label="side view" edge={ORA} rivals={fb} a={at(scene, 0, 0.5)} />
      </Stage>
      <Chip x={1040} y={590} a={at(scene, 1, 0.3)} color={GRN} size={48} soft w={860}>the overlap of all three: the gem</Chip>
    </>
  );
};

// ---------- sol1-cube ----------
const CV: Vw = { cx: 520, cy: 450, S: 200 };
const Cube1: SceneComponent = ({ scene }) => {
  const ms = [mk2(1150, 330, 110), mk2(1450, 330, 110), mk2(1750, 330, 110)];
  const r = at(scene, 1, 0.45);
  return (
    <>
      <Stage>
        <Edges vw={CV} />
        <Solid vw={CV} faces={GEM} fill={GRN} fo={0.2} />
        <Solid vw={CV} faces={LITTLE} fill={VIO} fo={0.3} a={at(scene, 0, 0.2)} sw={5} />
        <Rivals vw={CV} /><ODot vw={CV} />
        <SvgText x={pr([0, -0.5, -0.5], CV)[0]} y={pr([0, -0.5, -0.5], CV)[1] + 40} a={at(scene, 2, 0.1)} size={52} color={VIO}>1</SvgText>
        {(['top', 'front', 'side'] as const).map((n, i) => (
          <View2 key={n} m={ms[i]} u={110} label={n} little rings={r + i * 10} a={at(scene, 1, 0.1) + i * 6} rivals={n === 'top' ? [[1, 1], [-1, 1], [-1, -1], [1, -1]] : [[1, 1], [-1, 1], [-1, -1], [1, -1]]} edge={n === 'top' ? GRN : n === 'front' ? BLU : ORA} />
        ))}
      </Stage>
      <Chip x={1040} y={540} a={at(scene, 0, 0.4)} b={at(scene, 2, 0)} color={VIO} size={52}>half as wide</Chip>
      <Q x={1040} y={640} a={at(scene, 2, 0.35)} tex={T`1 \times 1 \times 1 = 1`} size={72} />
    </>
  );
};

// ---------- sol1-pyramid ----------
const PYV: Vw = { cx: 520, cy: 450, S: 200 };
const Pyramid1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = at(scene, 1, 0.4), tB = at(scene, 2, 0.75);
  const kk = Math.min(1, Math.max(0, (f - tA) / (tB - tA)));
  const t = 0.5 * (kk * kk * (3 - 2 * kk));
  const h = Math.max(0, 0.5 - t);
  const mt = mk2(1250, 300, 120), mfr = mk2(1650, 300, 120);
  const slice: V3[] = [[0.5 + t, h, h], [0.5 + t, -h, h], [0.5 + t, -h, -h], [0.5 + t, h, -h]];
  const showSlice = f >= at(scene, 1, 0.3) && f < at(scene, 3, 0.1);
  const pyrAt = [at(scene, 3, 0.1), ...[0, 1, 2, 3, 4].map((k) => at(scene, 3, 0.45) + k * 15)];
  const flash = at(scene, 4, 0.1);
  const sl = (m: ReturnType<typeof mk2>) => (
    <>
      <Sh a={at(scene, 1, 0.3)} b={at(scene, 3, 0.1)} d={6}>
        {h > 0.004 && <line x1={m(0.5 + t, h)[0]} y1={m(0.5 + t, h)[1]} x2={m(0.5 + t, -h)[0]} y2={m(0.5 + t, -h)[1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" />}
        {h <= 0.004 && <circle cx={m(1, 0)[0]} cy={m(1, 0)[1]} r={11} fill={VIO} />}
      </Sh>
    </>
  );
  return (
    <>
      <Stage>
        <Edges vw={PYV} />
        <Solid vw={PYV} faces={LITTLE} fill={VIO} fo={0} stroke={VIO} sw={4} a={at(scene, 0, 0.1)} />
        <Poly3 vw={PYV} pts={[[0.5, 0.5, 0.5], [0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5]]} fill={VIO} fo={0.3} stroke={VIO} sw={6} a={at(scene, 0, 0.3)} b={at(scene, 1, 0.3)} />
        {showSlice && h > 0.004 && <Poly3 vw={PYV} pts={slice} fill={VIO} fo={0.35} stroke={VIO} sw={6} d={4} />}
        {PYR_ORDER.map(([a, s], k) => <Solid key={k} vw={PYV} faces={pyr(a, s, 1)} fill={VIO} fo={0.22} sw={3} a={pyrAt[k]} d={12} />)}
        <Rivals vw={PYV} op={() => 0.5} /><ODot vw={PYV} />
        <Dot3 vw={PYV} p={[1, 0, 0]} r={13} fill={VIO} a={tB} b={at(scene, 3, 0.1)} />
        <Dot3 vw={PYV} p={[0.8, 0.8, 0]} r={14} fill={RED} a={flash} b={flash + 80} />
        <View2 m={mt} u={120} label="top view" little a={at(scene, 1, 0.1)} rivals={[[1, 1], [-1, 1], [-1, -1], [1, -1]]} />
        <View2 m={mfr} u={120} label="front view" little a={at(scene, 1, 0.1)} rivals={[[1, 1], [-1, 1], [-1, -1], [1, -1]]} edge={BLU} />
        {sl(mt)}{sl(mfr)}
        <Dot2 m={mt} p={[0.8, 0.8]} r={13} a={flash} b={flash + 80} />
        <SvgText x={mt(0, 0)[0]} y={mt(0, -1)[1] + 100} a={flash} b={flash + 80} color={RED} size={50}>x + y &gt; 1</SvgText>
      </Stage>
      <Tx x={mt(0, 0)[0] - 120} y={560} w={900} a={at(scene, 2, 0.6)} b={at(scene, 3, 0.1)} size={50} color={VIO}>face center</Tx>
      <Tx x={1040} y={590} w={820} a={at(scene, 3, 0.1)} b={flash} size={52} color={VIO}>a square shrinking to a point = pyramid</Tx>
    </>
  );
};

// ---------- standalone pyramid (base 1x1, height 1/2) ----------
const StandPyr: React.FC<{ vw: Vw; flip?: boolean; a?: number; b?: number; fill?: string }> = ({ vw, flip = false, a = 0, b = INF, fill = VIO }) => {
  const bx = flip ? 0.25 : -0.25, ax = flip ? -0.25 : 0.25;
  const base: V3[] = [[bx, 0.5, 0.5], [bx, -0.5, 0.5], [bx, -0.5, -0.5], [bx, 0.5, -0.5]];
  const ap: V3 = [ax, 0, 0];
  const faces: V3[][] = [...base.map((q, i) => [ap, q, base[(i + 1) % 4]] as V3[]), base];
  return (
    <>
      <Solid vw={vw} faces={faces} fill={fill} fo={0.28} sw={5} a={a} b={b} />
      <Line3 vw={vw} p={[bx, 0, 0]} q={ap} dash="10 8" color={C.ink} sw={4} a={a + 10} b={b} />
    </>
  );
};

// ---------- sol1-volume ----------
const LV: Vw = { cx: 330, cy: 470, S: 140 };
const SPV: Vw = { cx: 820, cy: 470, S: 380 };
const Volume: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  const p6 = at(scene, 2, 0.3);
  return (
    <>
      <Stage>
        <Edges vw={LV} />
        <Solid vw={LV} faces={LITTLE} fill={VIO} fo={0} stroke={VIO} sw={3} />
        <Solid vw={LV} faces={LITTLE} fill={VIO} fo={0.25} a={at(scene, 3, 0.05)} sw={3} />
        {PYR_ORDER.map(([a, s], k) => (
          <Solid key={k} vw={LV} faces={pyr(a, s, 1)} fill={VIO} fo={k === 0 ? 0.45 : 0.22} sw={3} a={k === 0 ? 0 : p6 + k * 7} />
        ))}
        <Rivals vw={LV} op={() => 0.35} /><ODot vw={LV} label={false} />
        <StandPyr vw={SPV} a={at(scene, 0, 0.1)} />
        <SvgText x={pr([0, -0.5, -0.5], SPV)[0]} y={pr([0, -0.5, -0.5], SPV)[1] + 44} a={at(scene, 0, 0.3)} size={50} color={VIO}>1 × 1</SvgText>
      </Stage>
      <Q x={pr([0, 0, 0], SPV)[0] - 20} y={pr([0, 0, 0], SPV)[1] - 190} a={at(scene, 0, 0.55)} tex={T`\dfrac12`} size={56} color={C.ink} center />
      <Q x={1130} y={150} a={at(scene, 1, 0.25)} tex={T`\dfrac13 \times 1 \times \dfrac12 = \dfrac16`} size={66} />
      <Q x={1130} y={310} a={at(scene, 2, 0.5)} tex={T`6 \times \dfrac16 = 1`} size={66} />
      <Q x={1130} y={470} a={at(scene, 3, 0.4)} tex={T`1 + 1 = 2`} size={66} />
      <Q x={1130} y={600} a={at(scene, 4, 0.3)} tex={T`\dfrac{2}{8} = \dfrac14`} size={72} color={GRN} />
      <Answer x={1770} y={660} value="C" start={end} chime={CHIME} />
      <Confetti x={1770} y={660} start={end} seed={21} />
    </>
  );
};

// ---------- sol2 ----------
const AV: Vw = { cx: 520, cy: 450, S: 190 };
const BV: Vw = { cx: 1370, cy: 450, S: 190 };
const GV2: Vw = { cx: 1350, cy: 450, S: 200 };
const SMALLV: Vw = { cx: 330, cy: 470, S: 140 };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kk = ease(f, at(scene, 2, 0), 18);
  const vw = lerpVw(BIG, SMALLV, kk);
  const expl = 0.28 * ease(f, at(scene, 1, 0.25), 24) * (1 - 0.0);
  const col = [VIO, VIO, BLU, BLU, ORA, ORA];
  const tk = (k: number) => at(scene, 3, 0.18) + k * 17;
  const cells = [box([-1, -1, -1], [0, 0, 0]), box([0, -1, -1], [1, 0, 0])];
  const gridLines: [V3, V3][] = [
    [[0, -1, -1], [0, -1, 1]], [[-1, -1, 0], [1, -1, 0]], [[0, -1, 1], [0, 1, 1]], [[1, -1, 0], [1, 1, 0]], [[0, 1, -1], [0, 1, 1]], [[-1, 1, 0], [1, 1, 0]],
    [[0, 1, 1], [0, -1, 1]], [[-1, 0, 1], [1, 0, 1]], [[1, 0, -1], [1, 0, 1]], [[-1, 0, 0], [1, 0, 0]], [[0, 0, -1], [0, 0, 1]], [[0, -1, 0], [0, 1, 0]],
  ];
  const mp1 = mk2(0, 0, 1);
  void mp1;
  const stand = (cx: number, flip: boolean, a: number) => <StandPyr vw={{ cx, cy: 430, S: 280 }} flip={flip} a={a} b={at(scene, 3, 0)} />;
  return (
    <>
      <Stage>
        {/* L0-L2: gem, then the little cube cut into six pyramids */}
        <Sh b={at(scene, 3, 0)} d={12}>
          <Edges vw={vw} />
          <Solid vw={vw} faces={GEM} fill={GRN} fo={0.22} b={at(scene, 1, 0.1)} />
          <Rivals vw={vw} op={() => 0.4} /><ODot vw={vw} label={false} />
          {PYR_ORDER.map(([a, s], k) => <Solid key={k} vw={vw} faces={pyr(a, s, 0, true, expl)} fill={col[k]} fo={0.25} sw={4} a={at(scene, 1, 0.12) + k * 4} b={at(scene, 3, 0)} />)}
        </Sh>
        {/* L2: inner and outer pyramid */}
        {stand(1130, true, at(scene, 2, 0.15))}
        {stand(1560, false, at(scene, 2, 0.35))}
        {/* L3: fold the outer pyramids into a second little cube */}
        <Sh a={at(scene, 3, 0)} b={at(scene, 4, 0)} d={10}>
          <Edges vw={AV} />
          <Solid vw={AV} faces={LITTLE} fill={VIO} fo={0} stroke={VIO} sw={4} />
          {PYR_ORDER.map(([a, s], k) => <Solid key={k} vw={AV} faces={pyr(a, s, 1)} fill={VIO} fo={0.22} sw={3} b={tk(k)} d={10} />)}
          <Solid vw={BV} faces={LITTLE} fill={VIO} fo={0} stroke={VIO} sw={4} a={at(scene, 3, 0.1)} />
          {PYR_ORDER.map(([a, s], k) => <Solid key={k} vw={BV} faces={pyr(a, s, 0, true)} fill={col[k]} fo={0.3} sw={4} a={tk(k) + 4} d={10} />)}
        </Sh>
        {/* L4: 2 of 8 little cubes */}
        <Sh a={at(scene, 4, 0.05)} d={12}>
          <Edges vw={GV2} />
          {gridLines.map(([p, q], i) => { const [x1, y1] = pr(p, GV2), [x2, y2] = pr(q, GV2); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREY} strokeWidth={3} />; })}
          {cells.map((c, i) => <Solid key={i} vw={GV2} faces={c} fill={GRN} fo={0.35} sw={4} a={at(scene, 4, 0.2) + i * 14} />)}
        </Sh>
      </Stage>
      <Chip x={1040} y={190} a={at(scene, 0, 0.35)} b={at(scene, 1, 0)} color={VIO} soft size={52}>no pyramid formula</Chip>
      <Chip x={1040} y={190} a={at(scene, 1, 0.45)} b={at(scene, 2, 0)} color={VIO} size={52}>6 pyramids</Chip>
      <Tx x={1130} y={170} a={at(scene, 2, 0.2)} b={at(scene, 3, 0)} size={48} center color={C.muted}>inside</Tx>
      <Tx x={1560} y={170} a={at(scene, 2, 0.4)} b={at(scene, 3, 0)} size={48} center color={C.muted}>outside</Tx>
      <Chip x={1345} y={80} a={at(scene, 2, 0.55)} b={at(scene, 3, 0)} color={GRN} size={54} center>same!</Chip>
      <Tx x={1130} y={650} a={at(scene, 2, 0.3)} b={at(scene, 3, 0)} size={48} center>base 1 × 1</Tx>
      <Tx x={1560} y={650} a={at(scene, 2, 0.5)} b={at(scene, 3, 0)} size={48} center>base 1 × 1</Tx>
      <Q x={1130} y={705} a={at(scene, 2, 0.35)} b={at(scene, 3, 0)} tex={T`\text{height } \dfrac12`} size={52} center />
      <Q x={1560} y={705} a={at(scene, 2, 0.55)} b={at(scene, 3, 0)} tex={T`\text{height } \dfrac12`} size={52} center />
      <Chip x={850} y={160} a={at(scene, 3, 0.05)} b={at(scene, 4, 0)} color={VIO} size={50}>fold in</Chip>
      <Tx x={870} y={720} a={at(scene, 3, 0.3)} b={at(scene, 4, 0)} size={50} color={VIO}>+ 6 pyramids = another little cube</Tx>
      <Chip x={130} y={220} a={at(scene, 4, 0.15)} color={GRN} soft size={54}>gem = 2 little cubes</Chip>
      <Chip x={130} y={330} a={at(scene, 4, 0.4)} color={C.muted} soft size={54}>big cube = 8</Chip>
      <Q x={130} y={440} a={at(scene, 4, 0.65)} tex={T`\dfrac28 = \dfrac14`} size={80} color={GRN} />
      <Tx x={130} y={700} w={850} a={at(scene, 5, 0.15)} size={48} color={VIO}>Pyramid tips meet at a cube's center? Fold them in.</Tx>
    </>
  );
};

// ---------- traps ----------
const XV: Vw = { cx: 470, cy: 450, S: 190 };
const Head: React.FC<{ letter: string; tex: string; a: number; b: number }> = ({ letter, tex, a, b }) => (
  <>
    <Chip x={920} y={160} a={a} b={b} color={RED} size={56}>Choice {letter}</Chip>
    <Q x={1240} y={132} a={a + 6} b={b} tex={tex} size={64} color={RED} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const A0 = at(scene, 0, 0), A1 = at(scene, 1, 0), B1 = at(scene, 4, 0), D1 = at(scene, 7, 0);
  const tipsAll = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as V3[];
  return (
    <>
      <CardBox x={880} y={120} w={980} h={700} a={A0} b={A1} />
      <CardBox x={880} y={120} w={980} h={700} a={A1} b={B1} />
      <CardBox x={880} y={120} w={980} h={700} a={B1} b={D1} />
      <CardBox x={880} y={120} w={980} h={700} a={D1} />
      <Stage>
        <Edges vw={XV} />
        {/* A */}
        <Solid vw={XV} faces={LITTLE} fill={VIO} fo={0.3} sw={5} a={A0} b={A1} />
        {PYR_ORDER.map(([a, s], k) => <Solid key={k} vw={XV} faces={pyr(a, s, 1)} fill="none" fo={0} stroke={RED} dash="8 8" sw={3} a={at(scene, 0, 0.5) + k * 5} b={A1} />)}
        {/* B */}
        <Solid vw={XV} faces={OCTA} fill={RED} fo={0.2} sw={4} a={A1 + 10} b={B1} />
        <Poly3 vw={XV} pts={[[1, 0, 0], [0, 1, 0], [-1, 0, 0], [0, -1, 0]]} stroke={RED} sw={7} a={at(scene, 2, 0.1)} b={B1} />
        <Solid vw={XV} faces={LITTLE} fill={VIO} fo={0} stroke={VIO} sw={3} a={at(scene, 3, 0.4)} b={B1} />
        <Ring3 vw={XV} p={[0.5, 0.5, 0.5]} r={24} a={at(scene, 3, 0.55)} b={B1} />
        {/* D */}
        <Solid vw={XV} faces={DOUBLE} fill={RED} fo={0.2} sw={4} a={B1 + 10} b={D1} />
        <Solid vw={XV} faces={GEM} fill={GRN} fo={0.3} sw={3} a={at(scene, 6, 0.5)} b={D1} />
        {/* E */}
        {CORNERS.map((p, i) => <Dot3 key={i} vw={XV} p={p} r={13} a={D1 + 8 + i * 3} />)}
        {tipsAll.map((p, i) => <Dot3 key={i} vw={XV} p={p} r={7} fill={GREY} a={A1 + 6} b={B1} />)}
        <Rivals vw={XV} op={(i, f) => (f >= D1 ? 0 : f >= B1 && i < 4 ? 0.2 : 1)} />
        <ODot vw={XV} />
      </Stage>
      {/* A */}
      <Head letter="A" tex={T`\dfrac18`} a={A0} b={A1} />
      <Tx x={920} y={300} w={880} a={at(scene, 0, 0.35)} b={A1} size={52}>the little cube only <span style={{ color: RED }}>(the pyramids are forgotten)</span></Tx>
      <Q x={920} y={450} a={at(scene, 0, 0.55)} b={A1} tex={T`\dfrac{1}{8}`} size={80} />
      {/* B */}
      <Head letter="B" tex={T`\dfrac16`} a={A1} b={B1} />
      <Tx x={920} y={300} w={880} a={at(scene, 1, 0.3)} b={at(scene, 2, 0)} size={52}>the double pyramid joining the 6 tips</Tx>
      <Q x={920} y={365} a={at(scene, 2, 0.3)} b={B1} tex={T`2 \times \dfrac13 \times 2 \times 1 = \dfrac43`} size={60} />
      <Tx x={920} y={300} w={880} a={at(scene, 2, 0.15)} b={B1} size={48} color={RED}>middle square: area 2, height 1</Tx>
      <Q x={920} y={530} a={at(scene, 3, 0.25)} b={B1} tex={T`\dfrac43 \text{ out of } 8 = \dfrac16`} size={60} />
      {/* D */}
      <Head letter="D" tex={T`\dfrac13`} a={B1} b={D1} />
      <Tx x={920} y={300} w={880} a={at(scene, 4, 0.35)} b={at(scene, 5, 0)} size={52}>only the 8 front-back and side-side midpoints</Tx>
      <Tx x={920} y={300} w={880} a={at(scene, 5, 0.1)} b={D1} size={48} color={RED}>2 × 2 base, height 1</Tx>
      <Q x={920} y={365} a={at(scene, 5, 0.45)} b={D1} tex={T`2 \times \dfrac13 \times 4 \times 1 = \dfrac83`} size={60} />
      <Q x={920} y={530} a={at(scene, 6, 0.25)} b={D1} tex={T`\dfrac83 \text{ out of } 8 = \dfrac13`} size={60} />
      <Tx x={920} y={710} w={880} a={at(scene, 6, 0.55)} b={D1} size={46} color="#0a9a66">the third tube cuts it down to the gem</Tx>
      {/* E */}
      <Head letter="E" tex={T`\dfrac12`} a={D1} b={INF} />
      <Tx x={920} y={300} w={880} a={at(scene, 7, 0.2)} size={52}>the 8 <span style={{ color: RED }}>corners</span> as rivals, not the 12 edge midpoints</Tx>
    </>
  );
};

// ---------- variant ----------
const VV: Vw = { cx: 480, cy: 450, S: 200 };
const VCard: React.FC<{ x: number; y: number; w: number; q?: number; size?: number }> = ({ x, y, w, q = INF, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 10) }}>
      Same cube, but only <b style={{ color: RED }}>4 rivals</b>: the midpoints of the top face's edges.
      {q < INF ? <div style={{ marginTop: 12, color: VIO, fontWeight: 900, opacity: ease(f, q, 10) }}>Chance a random point is closer to <span style={{ color: GRN }}>O</span> than to all 4?</div> : null}
    </div>
  );
};
const topOp = (rm: number) => (i: number, f: number) => (TOP4.includes(i) ? 1 : 1 - ease(f, rm, 14));
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage><Edges vw={VV} /><Rivals vw={VV} op={topOp(at(scene, 0, 0.45))} /><ODot vw={VV} /></Stage>
    <VCard x={880} y={170} w={980} q={at(scene, 1, 0.05)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Stage><Edges vw={PV} /><Rivals vw={PV} op={topOp(-100)} /><ODot vw={PV} /></Stage>
    <VCard x={700} y={150} w={700} q={0} size={44} />
    <Countdown scene={scene} seconds={5} x={1650} y={580} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const VSV: Vw = { cx: 380, cy: 470, S: 150 };
const ROOF: [number, number][] = [[-1, -1], [1, -1], [1, 0], [0, 1], [-1, 0]];
const Badge: React.FC<{ x: number; y: number; tex: string; start: number }> = ({ x, y, tex, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && <div style={{ position: 'absolute', left: x - 115, top: y - 115, width: 230, height: 230, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}><Tex tex={tex} size={84} color="#fff" /></div>}
    </>
  );
};
const VarSol: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  const mf = mk2(1150, 330, 130), ms = mk2(1540, 330, 130);
  const panel = (m: ReturnType<typeof mk2>, label: string, a: number, roof: number) => (
    <>
      <View2 m={m} u={130} label={label} labelAbove diamond={false} rivals={[[1, 1], [-1, 1]]} faded={[[0, 1]]} a={a} />
      <Seg2 m={m} p={[1, 0]} q={[0, 1]} color={VIO} sw={8} a={roof} />
      <Seg2 m={m} p={[-1, 0]} q={[0, 1]} color={VIO} sw={8} a={roof + 8} />
      <Poly2 m={m} pts={ROOF} fill={GRN} fo={0.25} a={roof + 22} />
    </>
  );
  const low = box([-1, -1, -1], [1, 1, 0]);
  const pyTop: V3[][] = (() => {
    const base: V3[] = [[1, 1, 0], [-1, 1, 0], [-1, -1, 0], [1, -1, 0]];
    return base.map((q, i) => [[0, 0, 1] as V3, q, base[(i + 1) % 4]]);
  })();
  return (
    <>
      <Stage>
        <Edges vw={VSV} />
        <Solid vw={VSV} faces={low} fill={GRN} fo={0.25} a={at(scene, 2, 0.45)} sw={4} />
        <Solid vw={VSV} faces={pyTop} fill={ORA} fo={0.3} a={at(scene, 3, 0.1)} sw={4} />
        <Rivals vw={VSV} idx={TOP4} /><ODot vw={VSV} label={false} />
        {panel(mf, 'front view', at(scene, 0, 0.05), at(scene, 1, 0.25))}
        {panel(ms, 'side view', at(scene, 2, 0.05), at(scene, 2, 0.1))}
      </Stage>
      <Q x={110} y={730} a={at(scene, 2, 0.6)} tex={T`2 \times 2 \times 1 = 4`} size={62} color="#0a9a66" />
      <Q x={900} y={500} a={at(scene, 3, 0.45)} b={at(scene, 4, 0)} tex={T`\dfrac13 \times 4 \times 1 = \dfrac43`} size={68} color="#c07800" />
      <Q x={900} y={490} a={at(scene, 4, 0.1)} tex={T`4 + \dfrac43 = \dfrac{16}{3}`} size={60} />
      <Q x={900} y={650} a={at(scene, 4, 0.5)} tex={T`\dfrac{16}{3} \text{ out of } 8 = \dfrac23`} size={60} color={GRN} />
      <Badge x={1780} y={680} tex={T`\dfrac23`} start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const m = mk2(1560, 410, 130);
  void m;
  const p = (x: number, y: number): [number, number] => [1560 + 150 * x, 420 - 150 * y];
  return (
    <>
      <Stage>
        <Sh a={at(scene, 0, 0.3)}>
          <line x1={p(0, -1.25)[0]} y1={p(0, -1.25)[1]} x2={p(0, 1.25)[0]} y2={p(0, 1.25)[1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
          <line x1={p(-1, 0)[0]} y1={p(-1, 0)[1]} x2={p(1, 0)[0]} y2={p(1, 0)[1]} stroke={GREY} strokeWidth={4} strokeDasharray="10 10" />
          <circle cx={p(-1, 0)[0]} cy={p(-1, 0)[1]} r={17} fill={GRN} stroke="#fff" strokeWidth={3} />
          <circle cx={p(1, 0)[0]} cy={p(1, 0)[1]} r={17} fill={RED} stroke="#fff" strokeWidth={3} />
          <SvgText x={p(-1, 0)[0]} y={p(-1, 0)[1] - 46} size={50} color="#0a9a66" italic>A</SvgText>
          <SvgText x={p(1, 0)[0]} y={p(1, 0)[1] - 46} size={50} color={RED} italic>B</SvgText>
          <SvgText x={p(0, 1.25)[0]} y={p(0, 1.25)[1] - 40} size={44} color={VIO}>halfway wall</SvgText>
        </Sh>
      </Stage>
      <Tx x={120} y={170} w={1050} a={at(scene, 0, 0.1)} size={58}>Closer to <b style={{ color: GRN }}>A</b> than to <b style={{ color: RED }}>B</b> = your side of the halfway wall</Tx>
      <Chip x={150} y={640} a={at(scene, 1, 0.1)} color={VIO} size={50}>halfway walls</Chip>
      <Tx x={565} y={640} a={at(scene, 1, 0.3)} size={64} color={C.ink}>→</Tx>
      <Chip x={650} y={640} a={at(scene, 1, 0.35)} color={GRN} size={50}>cubes + pyramids</Chip>
      <Tx x={1145} y={640} a={at(scene, 1, 0.55)} size={64} color={C.ink}>→</Tx>
      <Chip x={1235} y={640} a={at(scene, 1, 0.6)} color={BLU} size={50}>compare volumes</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  name: NameScene,
  asked: Asked,
  try1: Pause1,
  'sol1-wall': Wall,
  'sol1-top': Top,
  'sol1-tubes': Tubes,
  'sol1-cube': Cube1,
  'sol1-pyramid': Pyramid1,
  'sol1-volume': Volume,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// ---------- thumbnail: the big cube, O, 12 rivals, a few dashed lines. No gem, no numbers. ----------
const THV: Vw = { cx: 330, cy: 350, S: 190 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Winning', <span key="z">Zone = <span style={{ color: RED }}>?</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <svg width={660} height={640} style={{ position: 'absolute', left: 0, top: 0 }}>
        <Edges vw={THV} a={-40} />
        {[1, 4, 9, 10].map((i) => <Line3 key={i} vw={THV} p={[0, 0, 0]} q={MIDS[i]} color={GREY} sw={5} dash="12 10" a={-40} dur={1} />)}
        <Rivals vw={THV} />
        <ODot vw={THV} label={false} />
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
void pop; void FRONT_BACK; void LSQ; void M; void Seg2; void Dot2; void ORA;
