import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  Brace, Card, Chip, Circ, COL, Dt, FULL, FigSvg, GREEN, IC, INSET, K, L, Ln, M, ORANGE, P2, PURPLE, Poly, Pulse, RAD, RED, Rt, SLATE, TICK, TP, Ticks, TexRow, TRI, Tx, XY, ZOOM, mid, win,
} from './parts';

export const pl = (f: number, s: number, len = 40) => Math.sin(Math.min(1, Math.max(0, (f - s) / len)) * Math.PI);

/** the three circles; glow[i] in 0..1 thickens + tints circle i; w/o = stroke width and opacity */
export const Circles: React.FC<{ m: M; draw?: number[]; w?: number; o?: number; glow?: number[] }> = ({ m, draw = [1, 1, 1], w = 6, o = 1, glow = [0, 0, 0] }) => (
  <>
    {K.map((k, i) => <Circ key={i} m={m} c={k} r={RAD[i]} color={COL[i]} w={w + 8 * glow[i]} draw={draw[i]} o={o} fill={0.2 * glow[i]} />)}
  </>
);
const DIRS = [225, -45, 180];
/** radius segment + label outside the circle */
export const RadLab: React.FC<{ m: M; i: number; start: number; end?: number; k?: XY[]; rad?: number[]; col?: string[]; dirs?: number[]; text?: string }> = ({ m, i, start, end, k = K, rad = RAD, col = COL, dirs = DIRS, text }) => {
  const a = (dirs[i] * Math.PI) / 180;
  const e: XY = [k[i][0] + rad[i] * Math.cos(a), k[i][1] + rad[i] * Math.sin(a)];
  return (
    <>
      <Ln m={m} a={k[i]} b={e} color={col[i]} w={5} start={start} end={end} />
      <Tx m={m} p={e} dx={Math.cos(a) * 46} dy={-Math.sin(a) * 46} start={start} end={end} color={col[i]} size={56}>{text ?? String(rad[i])}</Tx>
    </>
  );
};
export const Labs: React.FC<{ m: M; start: number; only?: number[] }> = ({ m, start, only = [0, 1, 2] }) => <>{only.map((i) => <RadLab key={i} m={m} i={i} start={start} />)}</>;
export const Dots: React.FC<{ m: M; pts?: XY[]; start: number; end?: number; color?: string; r?: number }> = ({ m, pts = TP, start, end, color = PURPLE, r = 12 }) => (
  <>{pts.map((p, i) => <Dt key={i} m={m} p={p} color={color} start={start + i * 4} end={end} r={r} />)}</>
);
export const Pulses: React.FC<{ m: M; pts?: XY[]; start: number; gap?: number; color?: string }> = ({ m, pts = TP, start, gap = 8, color = PURPLE }) => (
  <>{pts.map((p, i) => <Pulse key={i} m={m} p={p} color={color} start={start + i * gap} />)}</>
);

const QTXT = 'Circles with radii 2, 3 and 10 are each externally tangent to the other two. What is the radius of the circle that passes through the three points where they touch?';
export const QCard: React.FC<{ x: number; y: number; w: number; size: number; text?: string }> = ({ x, y, w, size, text = QTXT }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.38, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{text}</div>
);
const CHS = ['\\dfrac{3}{2}', '2', '\\dfrac{5}{2}', '3', '\\dfrac{13}{2}'];
export const Choices: React.FC<{ x: number; y: number; w: number; start: (i: number) => number; size?: number; red?: number[]; always?: boolean; hi?: number }> = ({ x, y, w, start, size = 48, red = [], always, hi = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CHS.map((c, i) => (
        <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), display: 'flex', alignItems: 'center', background: red.includes(i) ? RED : hi === i ? C.green : C.card, color: red.includes(i) || hi === i ? '#fff' : C.ink, borderRadius: 18, padding: '16px 22px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: red.includes(i) || hi === i ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g3 = pl(f, L(scene, 1, 0.2), 50);
  return (
    <>
      <FigSvg>
        <Circles m={FULL} glow={[0, g3, 0]} />
        <Labs m={FULL} start={0} />
        <Dots m={FULL} start={0} />
        <Pulses m={FULL} start={L(scene, 0, 0.3)} gap={14} />
        <Tx m={FULL} p={[5.8, 4.7]} color={RED} start={L(scene, 0, 0.8)} size={96}>?</Tx>
      </FigSvg>
      <Chip x={90} y={400} start={L(scene, 1, 0.25)} color={ORANGE} size={60}>bigger or smaller than 3?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = [pl(f, L(scene, 0, 0.45)), pl(f, L(scene, 0, 0.62)), pl(f, L(scene, 0, 0.8))];
  return (
    <>
      <QCard x={60} y={130} w={880} size={40} />
      <FigSvg>
        <Circles m={FULL} glow={g} />
        <Labs m={FULL} start={0} />
        <Dots m={FULL} start={0} />
        <Pulses m={FULL} start={L(scene, 1, 0.55)} gap={12} />
      </FigSvg>
      <Choices x={60} y={500} w={880} start={(i) => [L(scene, 2, 0.4), L(scene, 2, 0.62), L(scene, 2, 0.85), L(scene, 3, 0.2), L(scene, 3, 0.6)][i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c10 = ease(f, L(scene, 1, 0.05), 25);
  return (
    <>
      <FigSvg clip="zoomclip">
        <Circles m={ZOOM} draw={[1, 1, c10]} o={0.9} />
        <RadLab m={ZOOM} i={0} start={0} />
        <RadLab m={ZOOM} i={1} start={0} />
        <Dt m={ZOOM} p={TP[0]} color={PURPLE} start={L(scene, 0, 0.45)} r={14} />
        <Pulse m={ZOOM} p={TP[0]} color={PURPLE} start={L(scene, 0, 0.5)} />
        <Dt m={ZOOM} p={TP[1]} color={PURPLE} start={L(scene, 1, 0.3)} r={14} />
        <Dt m={ZOOM} p={TP[2]} color={PURPLE} start={L(scene, 1, 0.38)} r={14} />
        <Pulses m={ZOOM} start={L(scene, 1, 0.3)} gap={8} />
      </FigSvg>
      <Chip x={1080} y={230} start={L(scene, 0, 0.4)} end={L(scene, 1, 0)} color={PURPLE} size={56}>1 touch point</Chip>
      <Chip x={1080} y={230} start={L(scene, 1, 0.5)} color={PURPLE} solid size={50}>circle through all 3: r = ?</Chip>
    </>
  );
};

// ============================================================ try1
const T1: M = { ox: 1120, oy: 735, s: 26 };
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={130} w={800} size={34} />
    <Choices x={40} y={385} w={760} start={() => 0} always size={42} />
    <FigSvg>
      <Circles m={T1} />
      <Labs m={T1} start={0} />
      <Dots m={T1} start={0} r={11} />
    </FigSvg>
    <Countdown scene={scene} seconds={5} x={1660} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-centers
export const Centers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = TRI;
  const flash = (i: number, a: number) => pl(f, L(scene, i, a), 30);
  const inset = win(f, L(scene, 1, 0), L(scene, 3, 0));
  const z = (n: number) => 1 + 0 * n;
  void z;
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} o={0.85} />
        {K.map((k, i) => <Dt key={i} m={m} p={k} color={COL[i]} start={L(scene, 0, 0.1 + 0.12 * i)} r={13} />)}
        <Ln m={m} a={K[0]} b={K[1]} color={C.ink} w={7} start={L(scene, 0, 0.45)} dur={14} />
        <Ln m={m} a={K[0]} b={K[2]} color={C.ink} w={7} start={L(scene, 0, 0.6)} dur={14} />
        <Ln m={m} a={K[1]} b={K[2]} color={C.ink} w={7} start={L(scene, 0, 0.75)} dur={14} />
        <Dots m={m} start={L(scene, 1, 0.1)} r={12} />
        {/* flashes along the sides through Q and R */}
        <Ln m={m} a={K[0]} b={K[2]} color={PURPLE} w={7 + 7 * flash(2, 0.62)} start={L(scene, 2, 0.6)} op={flash(2, 0.62) > 0 ? 1 : 0} dur={1} />
        <Ln m={m} a={K[1]} b={K[2]} color={PURPLE} w={7 + 7 * flash(2, 0.8)} start={L(scene, 2, 0.8)} op={flash(2, 0.8) > 0 ? 1 : 0} dur={1} />
        <Tx m={m} p={mid(K[0], K[1])} dy={46} start={L(scene, 3, 0.4)} size={56}>5</Tx>
        <Tx m={m} p={mid(K[0], K[2])} dx={-48} start={L(scene, 3, 0.62)} size={56}>12</Tx>
        <Tx m={m} p={mid(K[1], K[2])} dx={64} dy={-6} start={L(scene, 3, 0.9)} size={56}>13</Tx>
        <Rt m={m} p={K[0]} d1={[1, 0]} d2={[0, 1]} size={30} start={L(scene, 4, 0.55)} />
      </FigSvg>
      {/* inset: circles 2 and 3 at their touch point */}
      <FigSvg clip="insetclip" o={inset}>
        <Circ m={INSET} c={K[0]} r={2} color={COL[0]} w={6} />
        <Circ m={INSET} c={K[1]} r={3} color={COL[1]} w={6} />
        <Ln m={INSET} a={[2, -2.1]} b={[2, 2.1]} color={C.muted} w={6} dash="14 10" start={L(scene, 1, 0.25)} />
        <Ln m={INSET} a={K[0]} b={TP[0]} color={COL[0]} w={9} start={L(scene, 1, 0.45)} />
        <Ln m={INSET} a={K[1]} b={TP[0]} color={COL[1]} w={9} start={L(scene, 1, 0.55)} />
        <Dt m={INSET} p={K[0]} color={COL[0]} start={L(scene, 1, 0.4)} r={11} />
        <Dt m={INSET} p={K[1]} color={COL[1]} start={L(scene, 1, 0.5)} r={11} />
        <Dt m={INSET} p={TP[0]} color={PURPLE} start={L(scene, 1, 0.3)} r={13} />
        <Rt m={INSET} p={TP[0]} d1={[-1, 0]} d2={[0, 1]} size={24} start={L(scene, 1, 0.7)} />
        <Rt m={INSET} p={TP[0]} d1={[1, 0]} d2={[0, 1]} size={24} start={L(scene, 1, 0.8)} />
        <Ln m={INSET} a={K[0]} b={K[1]} color={PURPLE} w={7 + 5 * flash(2, 0.15)} start={L(scene, 2, 0.15)} op={flash(2, 0.15) > 0 ? 1 : 0} dur={1} />
      </FigSvg>
      <TexRow x={1060} y={110} tex="90^\circ + 90^\circ = 180^\circ" start={L(scene, 2, 0.15)} end={L(scene, 3, 0)} size={64} />
      <TexRow x={1000} y={120} tex="2 + 3 = 5" start={L(scene, 3, 0.35)} />
      <TexRow x={1000} y={230} tex="2 + 10 = 12" start={L(scene, 3, 0.62)} />
      <TexRow x={1000} y={340} tex="3 + 10 = 13" start={L(scene, 3, 0.9)} />
      <TexRow x={960} y={520} tex="5^2 + 12^2 = 25 + 144 = 169 = 13^2" start={L(scene, 4, 0.3)} size={52} />
      <Chip x={1000} y={650} start={L(scene, 4, 0.6)} color={GREEN} solid size={56}>right triangle!</Chip>
    </>
  );
};

// ============================================================ sol1-incircle
const SCH: M = { ox: 1500, oy: 430, s: 55 };
const SA: XY = [0, 0], SB: XY = [7, 0], SC: XY = [2, 5];
const sd = (p: XY, q: XY) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const sa = sd(SB, SC), sb = sd(SA, SC), sc = sd(SA, SB);
const SI: XY = [(sa * SA[0] + sb * SB[0] + sc * SC[0]) / (sa + sb + sc), (sa * SA[1] + sb * SB[1] + sc * SC[1]) / (sa + sb + sc)];
const foot = (p: XY, q: XY, x: XY): XY => {
  const d = [q[0] - p[0], q[1] - p[1]];
  const t = ((x[0] - p[0]) * d[0] + (x[1] - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2);
  return [p[0] + d[0] * t, p[1] + d[1] * t];
};
const FAB = foot(SA, SB, SI), FAC = foot(SA, SC, SI), FBC = foot(SB, SC, SI);
const BLUE = '#3c83f6';

export const Incircle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = TRI;
  const thin = ease(f, 0, 20);
  const sch = win(f, L(scene, 2, 0.1), L(scene, 5, 0.05));
  const n = (i: number, a: number) => L(scene, i, a);
  // piece segments: [corner, touch point, colour index]
  const pcs: [XY, XY, number][] = [[K[0], TP[0], 0], [K[0], TP[1], 0], [K[1], TP[0], 1], [K[1], TP[2], 1], [K[2], TP[1], 2], [K[2], TP[2], 2]];
  const lab: [XY, number, number, string][] = [[mid(K[0], TP[0]), 0, 46, '2'], [mid(K[0], TP[1]), -44, 0, '2'], [mid(K[1], TP[0]), 0, 46, '3'], [mid(K[1], TP[2]), 46, 18, '3'], [mid(K[2], TP[1]), -52, 0, '10'], [mid(K[2], TP[2]), 60, 0, '10']];
  const out = (p: XY, q: XY): [number, number] => {
    const dx = q[0] - p[0], dy = -(q[1] - p[1]);
    const l = Math.hypot(dx, dy);
    return [(-dx / l) * 44, (-dy / l) * 44];
  };
  const piece = (a: XY, b: XY, ci: number, lab_: string, s: number, ticks: number) => {
    const o = out(SI, mid(a, b));
    return (
      <g key={lab_ + s}>
        <Ln m={SCH} a={a} b={b} color={COL[ci]} w={9} start={s} />
        <Ticks m={SCH} a={a} b={b} n={ticks} color={COL[ci]} start={s + 6} />
        <Tx m={SCH} p={mid(a, b)} dx={-o[0]} dy={-o[1]} start={n(3, 0.1)} color={COL[ci]} size={48}>{lab_}</Tx>
      </g>
    );
  };
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} w={6 - 3 * thin} o={1 - 0.55 * thin} />
        {K.map((k, i) => <Dt key={i} m={m} p={k} color={COL[i]} start={0} r={11} />)}
        <Ln m={m} a={K[0]} b={K[1]} color={C.ink} w={6} start={0} dur={1} />
        <Ln m={m} a={K[0]} b={K[2]} color={C.ink} w={6} start={0} dur={1} />
        <Ln m={m} a={K[1]} b={K[2]} color={C.ink} w={6} start={0} dur={1} />
        <Dots m={m} start={0} r={12} />
        {pcs.map(([a, b, ci], i) => <Ln key={i} m={m} a={a} b={b} color={COL[ci]} w={10} start={n(0, 0.1 + 0.15 * i)} dur={12} />)}
        {lab.map(([p, dx, dy, t], i) => <Tx key={i} m={m} p={p} dx={dx} dy={dy} start={n(1, 0.25 + 0.08 * i)} size={52} color={COL[Math.floor(i / 2)]}>{t}</Tx>)}
        <Ticks m={m} a={K[0]} b={TP[0]} n={1} color={COL[0]} start={n(1, 0.5)} />
        <Ticks m={m} a={K[0]} b={TP[1]} n={1} color={COL[0]} start={n(1, 0.5)} />
        <Ticks m={m} a={K[1]} b={TP[0]} n={2} color={COL[1]} start={n(1, 0.7)} />
        <Ticks m={m} a={K[1]} b={TP[2]} n={2} color={COL[1]} start={n(1, 0.7)} />
        <Ticks m={m} a={K[2]} b={TP[1]} n={3} color={COL[2]} start={n(1, 0.9)} />
        <Ticks m={m} a={K[2]} b={TP[2]} n={3} color={COL[2]} start={n(1, 0.9)} />
        <Circ m={m} c={IC} r={2} color={PURPLE} w={10} draw={ease(f, n(5, 0.12), 40)} />
        <Pulses m={m} start={n(5, 0.05)} gap={6} />
      </FigSvg>
      {/* schematic triangle (not to scale) */}
      <FigSvg clip="figclip" o={sch}>
        <polygon points={[SA, SB, SC].map((p) => P2(SCH, p).join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <Circ m={SCH} c={SI} r={SI[1]} color={BLUE} w={6} draw={ease(f, n(2, 0.05), 25)} />
        {[FAB, FAC, FBC].map((p, i) => <Dt key={i} m={SCH} p={p} color={PURPLE} start={n(2, 0.3 + 0.1 * i)} r={10} />)}
        {piece(SA, FAB, 0, 'x', n(2, 0.3), 1)}
        {piece(SA, FAC, 0, 'x', n(2, 0.34), 1)}
        {piece(SB, FAB, 1, 'y', n(2, 0.45), 2)}
        {piece(SB, FBC, 1, 'y', n(2, 0.49), 2)}
        {piece(SC, FAC, 2, 'z', n(2, 0.6), 3)}
        {piece(SC, FBC, 2, 'z', n(2, 0.64), 3)}
      </FigSvg>
      <Chip x={980} y={560} start={n(2, 0.3)} end={n(3, 0.55)} color={PURPLE} size={46}>tangents from one corner are equal</Chip>
      <Chip x={980} y={665} start={n(2, 0.6)} end={n(3, 0)} color={C.muted} size={38}>inscribed = inside, touching all 3 sides</Chip>
      <Chip x={1500} y={505} start={n(3, 0.6)} end={n(5, 0.05)} color={C.muted} size={32}>not to scale</Chip>
      <TexRow x={980} y={120} tex="x + y = 5" start={n(3, 0.45)} end={n(5, 0.05)} size={56} />
      <TexRow x={980} y={220} tex="x + z = 12" start={n(3, 0.65)} end={n(5, 0.05)} size={56} />
      <TexRow x={980} y={320} tex="y + z = 13" start={n(3, 0.88)} end={n(5, 0.05)} size={56} />
      <TexRow x={980} y={560} tex="(x + y) + (x + z) - (y + z)" start={n(4, 0.2)} end={n(5, 0.05)} size={50} />
      <TexRow x={980} y={650} tex="= 5 + 12 - 13" start={n(4, 0.35)} end={n(5, 0.05)} size={50} />
      <TexRow x={980} y={745} tex="2x = 4" start={n(4, 0.5)} end={n(5, 0.05)} size={56} />
      <TexRow x={1250} y={745} tex="x = 2,\ y = 3,\ z = 10" start={n(4, 0.78)} end={n(5, 0.05)} size={52} />
      <Chip x={980} y={420} start={n(5, 0.2)} color={PURPLE} solid size={52}>new circle = inscribed circle</Chip>
    </>
  );
};

void Brace; void Card; void Poly; void SLATE;
