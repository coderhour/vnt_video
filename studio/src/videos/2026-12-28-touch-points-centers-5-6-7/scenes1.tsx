import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  Card, Chip, Circ, COL, Dt, EqSplit, FigSvg, FULL, GREEN, Hl, IC, INSET, IR, K, Ln, M, NAMES, P2, PIECES, PURPLE, Pulse, RAD, RED, Rt, Strike, T1, TICK, TP, Ticks, TexRow, TRI, Tx, XY, mid, pl, wf, win,
} from './parts';

// ---------------------------------------------------------------- shared figure pieces
/** the three circles; glow[i] in 0..1 thickens + tints circle i */
export const Circles: React.FC<{ m: M; w?: number; o?: number; glow?: number[] }> = ({ m, w = 6, o = 1, glow = [0, 0, 0] }) => (
  <>{K.map((k, i) => <Circ key={i} m={m} c={k} r={RAD[i]} color={COL[i]} w={w + 8 * glow[i]} o={o} fill={0.2 * glow[i]} />)}</>
);
const LOFF: XY[] = [[-50, -36], [-50, 46], [50, 46]];
/** center dot + letter A, B, C; each shows at its own frame */
export const Letters: React.FC<{ m: M; start?: number[]; size?: number; only?: number[]; k?: number }> = ({ m, start = [0, 0, 0], size = 60, only = [0, 1, 2], k = 1 }) => (
  <>{only.map((i) => (
    <g key={i}>
      <Dt m={m} p={K[i]} color={COL[i]} start={start[i]} r={9} />
      <Tx m={m} p={K[i]} dx={LOFF[i][0] * k} dy={LOFF[i][1] * k} start={start[i]} color={COL[i]} size={size}>{NAMES[i]}</Tx>
    </g>
  ))}</>
);
/** touch dots with a soft pulsing halo */
export const GlowDots: React.FC<{ m: M; pts?: XY[]; start?: number; r?: number }> = ({ m, pts = TP, start = 0, r = 12 }) => {
  const f = useCurrentFrame();
  return (
    <>{pts.map((p, i) => {
      const [x, y] = P2(m, p);
      const o = ease(f, start + i * 4, 10);
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={r * 2.3} fill={PURPLE} opacity={o * (0.16 + 0.12 * Math.sin((f + i * 9) / 6))} />
          <Dt m={m} p={p} color={PURPLE} start={start + i * 4} r={r} />
        </g>
      );
    })}</>
  );
};
export const Pulses: React.FC<{ m: M; pts?: XY[]; start: number; gap?: number }> = ({ m, pts = TP, start, gap = 10 }) => (
  <>{pts.map((p, i) => <Pulse key={i} m={m} p={p} color={PURPLE} start={start + i * gap} />)}</>
);
/** the corner pieces: each from its corner to a touch point, in the corner circle's color */
export const Pieces: React.FC<{ m: M; start: number | ((j: number) => number); w?: number; dur?: number; end?: number }> = ({ m, start, w = 10, dur = 12, end }) => (
  <>{PIECES.map(([c, t], j) => <Ln key={j} m={m} a={K[c]} b={TP[t]} color={COL[c]} w={w} start={typeof start === 'number' ? start + 5 * j : start(j)} dur={dur} end={end} />)}</>
);
export const Sides: React.FC<{ m: M; start?: number; w?: number; color?: string }> = ({ m, start = 0, w = 6, color = C.ink }) => (
  <>
    <Ln m={m} a={K[0]} b={K[1]} color={color} w={w} start={start} dur={start ? 14 : 1} />
    <Ln m={m} a={K[1]} b={K[2]} color={color} w={w} start={start + (start ? 6 : 0)} dur={start ? 14 : 1} />
    <Ln m={m} a={K[2]} b={K[0]} color={color} w={w} start={start + (start ? 12 : 0)} dur={start ? 14 : 1} />
  </>
);
/** side lengths 5, 6, 7 beside the sides of the triangle view */
export const SideNums: React.FC<{ m: M; start: number | number[]; end?: number; only?: number[] }> = ({ m, start, end, only = [0, 1, 2] }) => {
  const st = (i: number) => (typeof start === 'number' ? start + 6 * i : start[i]);
  const spec: [XY, number, number, string][] = [[mid(K[0], K[1]), -52, 0, '5'], [mid(K[1], K[2]), 0, 52, '6'], [mid(K[2], K[0]), 54, -4, '7']];
  return <>{only.map((i) => <Tx key={i} m={m} p={spec[i][0]} dx={spec[i][1]} dy={spec[i][2]} start={st(i)} end={end} size={56}>{spec[i][3]}</Tx>)}</>;
};

const CHS = ['\\dfrac{\\sqrt6}{3}', '\\dfrac{2\\sqrt6}{3}', '\\dfrac{4\\sqrt6}{3}', '\\dfrac{35\\sqrt6}{24}', '2\\sqrt6'];
const cardBase: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontWeight: 700, lineHeight: 1.36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' };
/** the question card; hl = [start, end] frames for AB = 5, BC = 6, CA = 7 */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; hl?: [number, number][]; text?: string }> = ({ x, y, w, size = 48, hl, text }) => (
  <div style={{ ...cardBase, left: x, top: y, width: w, fontSize: size }}>
    {text ?? (
      <>
        Three circles have centers A, B and C, and each pair of circles touches from the outside.{' '}
        <Hl a={hl?.[0][0] ?? 1e9} b={hl?.[0][1] ?? 1e9}>{'AB\u00A0=\u00A05'}</Hl>, <Hl a={hl?.[1][0] ?? 1e9} b={hl?.[1][1] ?? 1e9}>{'BC\u00A0=\u00A06'}</Hl> and <Hl a={hl?.[2][0] ?? 1e9} b={hl?.[2][1] ?? 1e9}>{'CA\u00A0=\u00A07'}</Hl>.
        {' '}What is the radius of the circle that passes through the three points where the circles touch?
      </>
    )}
  </div>
);
export const Choices: React.FC<{ x: number; y: number; w: number; lit?: (i: number) => number; size?: number }> = ({ x, y, w, lit, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CHS.map((c, i) => {
        const g = lit ? pl(f, lit(i), 60) : 0;
        return (
        <div key={i} style={{ ...fadeUp(f, 0, 10), display: 'flex', alignItems: 'center', background: `linear-gradient(rgba(123,97,255,${0.2 * g}), rgba(123,97,255,${0.2 * g})), ${C.card}`, outline: g > 0.02 ? `${4 * g}px solid ${PURPLE}` : 'none', borderRadius: 18, padding: '12px 22px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.8, marginRight: 10 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
        );
      })}
    </div>
  );
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const q = [w(1, 'big'), w(1, 'first'), w(1, 'three')];
  return (
    <>
      <FigSvg>
        <Circles m={FULL} />
        <GlowDots m={FULL} />
        <Pulses m={FULL} start={w(0, 'touch')} gap={12} />
        {K.map((k, i) => <Tx key={i} m={FULL} p={k} start={q[i]} color={RED} size={110}>?</Tx>)}
      </FigSvg>
      <Chip x={60} y={430} start={w(1, 'are')} color={PURPLE} solid size={56}>radius of the new circle = ?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const nm = [w(0, 'a'), w(0, 'b'), w(0, 'c')];
  const g = nm.map((s) => pl(f, s, 40));
  const hl: [number, number][] = [[w(1, 'a'), w(1, 'five', 0, 24)], [w(1, 'b', 1), w(1, 'six', 0, 24)], [w(1, 'c', 1), w(1, 'seven', 0, 30)]];
  const cs = [w(3, 'a'), w(3, 'b'), w(4, 'c'), w(4, 'd'), w(5, 'e')];
  return (
    <>
      <QCard x={40} y={120} w={960} hl={hl} />
      <FigSvg>
        <Circles m={FULL} glow={g} />
        <Letters m={FULL} start={nm} />
        <GlowDots m={FULL} />
        <Pulses m={FULL} start={w(0, 'touches')} gap={10} />
        <Pulses m={FULL} start={w(2, 'points', 0, 0)} gap={10} />
      </FigSvg>
      <Choices x={40} y={570} w={960} lit={(i) => cs[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  return (
    <>
      <FigSvg>
        <Circles m={FULL} o={0.9} />
        <Letters m={FULL} />
        <GlowDots m={FULL} />
        <Pulses m={FULL} start={w(1, 'touch')} gap={10} />
      </FigSvg>
      <TexRow x={60} y={130} tex="AB = 5,\ BC = 6,\ CA = 7" start={w(0, 'five')} size={64} />
      <Chip x={60} y={250} start={w(0, 'centers')} color={PURPLE} size={52}>center to center</Chip>
      <Strike x={60} y={400} start={w(0, 'not')} bar={w(0, 'radii')}>
        <Tex tex="\text{radius} = 5, 6, 7" size={64} color={RED} />
      </Strike>
      <Card x={60} y={560} w={960} size={48} start={w(1, 'we')} color={PURPLE}>radius of the circle through all 3 = ?</Card>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={120} w={940} />
    <Choices x={40} y={570} w={940} />
    <FigSvg>
      <Circles m={T1} />
      <Letters m={T1} size={48} k={0.62} />
      <GlowDots m={T1} r={9} />
    </FigSvg>
    <Countdown scene={scene} seconds={5} x={1650} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-centers
export const Centers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const m = TRI;
  const inset = win(f, 0, w(3, 'that'));
  const flash = pl(f, w(2, 'line'), 36);
  const sideAt = w(2, 'line', 1);
  const pcs = [w(3, 'two'), w(3, 'two', 0, 6), w(3, 'two', 0, 12), w(3, 'radii'), w(3, 'radii', 0, 6), w(3, 'radii', 0, 12)];
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} o={0.85} />
        <Letters m={m} />
        <GlowDots m={m} r={13} />
        {K.map((k, i) => <Pulse key={i} m={m} p={k} color={COL[i]} start={w(0, 'centers') + 6 * i} />)}
        <Ln m={m} a={K[0]} b={K[1]} color={C.ink} w={6} start={sideAt} />
        <Ln m={m} a={K[2]} b={K[0]} color={C.ink} w={6} start={sideAt + 8} />
        <Ln m={m} a={K[1]} b={K[2]} color={C.ink} w={6} start={sideAt + 16} />
        <Pieces m={m} start={(j) => pcs[j]} w={11} />
        <SideNums m={m} start={[w(3, 'added'), w(3, 'added', 0, 7), w(3, 'together')]} />
      </FigSvg>
      <FigSvg clip="insetclip" o={inset}>
        <Circ m={INSET} c={K[1]} r={RAD[1]} color={COL[1]} w={6} />
        <Circ m={INSET} c={K[2]} r={RAD[2]} color={COL[2]} w={6} />
        <Ln m={INSET} a={[2, -2.1]} b={[2, 2.1]} color={C.muted} w={6} dash="14 10" start={w(1, 'tangent')} />
        <Ln m={INSET} a={K[1]} b={TP[1]} color={COL[1]} w={9} start={w(1, 'radii')} />
        <Ln m={INSET} a={K[2]} b={TP[1]} color={COL[2]} w={9} start={w(1, 'radii', 0, 8)} />
        <Dt m={INSET} p={K[1]} color={COL[1]} start={0} r={11} />
        <Dt m={INSET} p={K[2]} color={COL[2]} start={0} r={11} />
        <Tx m={INSET} p={K[1]} dx={-50} dy={46} start={0} color={COL[1]} size={56}>B</Tx>
        <Tx m={INSET} p={K[2]} dx={50} dy={46} start={0} color={COL[2]} size={56}>C</Tx>
        <Dt m={INSET} p={TP[1]} color={PURPLE} start={w(1, 'touch')} r={13} />
        <Rt m={INSET} p={TP[1]} d1={[-1, 0]} d2={[0, 1]} size={26} start={w(1, 'right')} />
        <Rt m={INSET} p={TP[1]} d1={[1, 0]} d2={[0, 1]} size={26} start={w(1, 'angle')} />
        <Ln m={INSET} a={K[1]} b={K[2]} color={PURPLE} w={7 + 6 * flash} start={w(2, 'line')} op={flash > 0 ? 1 : 0} dur={1} />
      </FigSvg>
      <Chip x={980} y={400} start={w(3, 'two')} color={PURPLE} size={56}>side = radius + radius</Chip>
      <TexRow x={1020} y={100} tex="90^\circ + 90^\circ = 180^\circ" start={w(2, 'line')} end={w(3, 'that')} size={64} />
    </>
  );
};

// ============================================================ sol1-radii
/** label at a piece: [corner index, touch index, dx, dy] */
const XYZ: [number, number, number, number][] = [[0, 0, -48, 0], [1, 1, 0, 50], [2, 2, 50, 0]];
export const Radii: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const m = TRI;
  const names = ['x', 'y', 'z'];
  const nameAt = [w(0, 'x'), w(0, 'y'), w(0, 'z')];
  const valAt = [w(1, 'three', 0, 0), w(2, 'two'), w(2, 'four')];
  const vals = ['3', '2', '4'];
  const sums = [w(0, 'five'), w(0, 'six'), w(0, 'seven')];
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} o={0.75} />
        <Sides m={m} />
        <Letters m={m} />
        <GlowDots m={m} r={13} />
        <Pieces m={m} start={-99} />
        {XYZ.map(([c, t, dx, dy], i) => {
          const p = mid(K[c], TP[t]);
          return (
            <g key={i}>
              <Tx m={m} p={p} dx={dx} dy={dy} start={nameAt[i]} end={valAt[i]} color={COL[c]} size={64}>{names[i]}</Tx>
              <Tx m={m} p={p} dx={dx} dy={dy} start={valAt[i]} color={COL[c]} size={64}>{vals[i]}</Tx>
            </g>
          );
        })}
      </FigSvg>
      <EqSplit x={980} y={95} parts={[['x + y', w(0, 'x', 1)], ['= 5', sums[0]]]} />
      <EqSplit x={980} y={180} parts={[['y + z', w(0, 'y', 1)], ['= 6', sums[1]]]} />
      <EqSplit x={980} y={265} parts={[['x + z', w(0, 'x', 2)], ['= 7', sums[2]]]} />
      <EqSplit x={980} y={385} parts={[['(x + y)', w(1, 'first')], ['+ (x + z)', w(1, 'last')], ['- (y + z)', w(1, 'take')]]} />
      <EqSplit x={980} y={470} parts={[['= 5 + 7 - 6', w(1, 'middle')]]} />
      <EqSplit x={980} y={555} parts={[['2x', w(1, 'two')], ['= 6', w(1, 'six')]]} />
      <EqSplit x={1330} y={555} parts={[['x =', w(1, 'so')], ['3', w(1, 'three')]]} lastColor={COL[0]} />
      <EqSplit x={980} y={650} parts={[['y = 5 - 3', w(2, 'y')], ['= 2', w(2, 'two')]]} />
      <EqSplit x={1450} y={650} parts={[['z = 7 - 3', w(2, 'z')], ['= 4', w(2, 'four')]]} />
      <EqSplit x={980} y={740} parts={[['2 + 4 = 6', w(2, 'four', 0, 20)]]} lastColor={GREEN} />
      <Chip x={1330} y={745} start={w(2, 'four', 0, 30)} color={GREEN} solid size={48}>✓ check</Chip>
    </>
  );
};

// ============================================================ sol1-incircle
const SCH: M = { ox: 1435, oy: 450, s: 60 };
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
/** unit pixel vector pointing away from `c` through `p` (y flipped to the screen) times len */
const away = (c: XY, p: XY, len: number): [number, number] => {
  const dx = p[0] - c[0], dy = -(p[1] - c[1]);
  const l = Math.hypot(dx, dy);
  return [(dx / l) * len, (dy / l) * len];
};
const BLUE = '#3c83f6';
export const Incircle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const m = TRI;
  const thin = ease(f, 0, 20);
  const sch = win(f, w(2, 'inscribed'), w(5, 'same'));
  const pcStart = [w(0, 'one'), w(0, 'one', 0, 6), w(0, 'one', 0, 12), w(0, 'radius'), w(0, 'radius', 0, 6), w(0, 'radius', 0, 12)];
  const valAt = [w(1, 'three'), w(1, 'three', 0, 6), w(1, 'two'), w(1, 'two', 0, 6), w(1, 'four'), w(1, 'four', 0, 6)];
  const vals = ['3', '3', '2', '2', '4', '4'];
  const ticks = [1, 1, 2, 2, 3, 3];
  const piece = (a: XY, b: XY, ci: number, name: string, s: number, nt: number, key: string) => {
    const o = away(SI, mid(a, b), 50);
    return (
      <g key={key}>
        <Ln m={SCH} a={a} b={b} color={COL[ci]} w={10} start={s} />
        <Ticks m={SCH} a={a} b={b} n={nt} color={COL[ci]} start={s + 6} />
        <Tx m={SCH} p={mid(a, b)} dx={o[0]} dy={o[1]} start={s + 4} color={COL[ci]} size={52}>{name}</Tx>
      </g>
    );
  };
  const t2 = w(2, 'inscribed'), t3 = w(3, 'tangents'), t4 = w(4, 'pieces');
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} w={6 - 3 * thin} o={1 - 0.55 * thin} />
        <Sides m={m} w={5} />
        <Letters m={m} />
        <GlowDots m={m} r={13} />
        <Pieces m={m} start={(j) => pcStart[j]} w={11} />
        {PIECES.map(([c, t], j) => {
          const o = away(IC, mid(K[c], TP[t]), 50);
          return (
            <g key={j}>
              <Tx m={m} p={mid(K[c], TP[t])} dx={o[0]} dy={o[1]} start={valAt[j]} color={COL[c]} size={56}>{vals[j]}</Tx>
              <Ticks m={m} a={K[c]} b={TP[t]} n={ticks[j]} color={COL[c]} start={valAt[j] + 8} />
            </g>
          );
        })}
        <Circ m={m} c={IC} r={IR} color={PURPLE} w={11} draw={ease(f, w(5, 'new', 0, 0), 40)} />
        <Pulses m={m} start={w(5, 'our')} gap={6} />
      </FigSvg>
      <FigSvg clip="figclip" o={sch}>
        <polygon points={[SA, SB, SC].map((p) => P2(SCH, p).join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <Circ m={SCH} c={SI} r={SI[1]} color={BLUE} w={6} draw={ease(f, t2 + 10, 25)} />
        {[FAB, FAC, FBC].map((p, i) => <Dt key={i} m={SCH} p={p} color={PURPLE} start={t2 + 30 + 6 * i} r={10} />)}
        {piece(SA, FAB, 0, 'x', w(3, 'two'), 1, 'a1')}
        {piece(SA, FAC, 0, 'x', w(3, 'two', 0, 5), 1, 'a2')}
        {piece(SB, FAB, 1, 'y', w(3, 'pieces'), 2, 'b1')}
        {piece(SB, FBC, 1, 'y', w(3, 'pieces', 0, 5), 2, 'b2')}
        {piece(SC, FAC, 2, 'z', w(3, 'every'), 3, 'c1')}
        {piece(SC, FBC, 2, 'z', w(3, 'every', 0, 5), 3, 'c2')}
      </FigSvg>
      <Chip x={980} y={400} start={w(1, 'equal')} end={w(2, 'now')} color={PURPLE} size={56}>2 equal pieces at each corner</Chip>
      <Chip x={980} y={560} start={t2} end={t3} color={PURPLE} size={56}>inscribed circle</Chip>
      <Chip x={980} y={560} start={t3} end={t4} color={PURPLE} size={56}>equal tangents</Chip>
      <Chip x={1040} y={390} start={t2} end={w(5, 'same')} color={C.muted} size={48}>not to scale</Chip>
      <TexRow x={980} y={110} tex="x + y = 5" start={w(4, 'five')} end={w(5, 'same')} size={56} />
      <TexRow x={980} y={195} tex="y + z = 6" start={w(4, 'six')} end={w(5, 'same')} size={56} />
      <TexRow x={980} y={280} tex="x + z = 7" start={w(4, 'seven')} end={w(5, 'same')} size={56} />
      <Chip x={980} y={560} start={w(4, 'so')} end={w(5, 'same')} color={PURPLE} solid size={56}>same equations → 3, 2, 4</Chip>
      <Chip x={960} y={560} start={w(5, 'our')} color={PURPLE} solid size={56}>new circle = inscribed circle</Chip>
    </>
  );
};

