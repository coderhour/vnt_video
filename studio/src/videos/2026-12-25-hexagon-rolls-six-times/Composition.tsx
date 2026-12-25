import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-hexagon-rolls-six-times';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const R3 = Math.sqrt(3);
const RED = '#ef4343';

// ---------- rollers: a regular polygon rolling clockwise along y = 0 (maths coordinates, y up). Checked by verify.py ----------
type M = (p: Pt) => Pt;
type Roller = { N: number; ang: number; states: Pt[][]; piv: Pt[] };
const rotCW = (p: Pt, c: Pt, deg: number): Pt => {
  const t = (deg * Math.PI) / 180;
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(t) + dy * Math.sin(t), c[1] - dx * Math.sin(t) + dy * Math.cos(t)];
};
const mkRoller = (v0: Pt[], side: number, ang: number): Roller => {
  const N = v0.length;
  const states = [v0];
  const piv: Pt[] = [];
  for (let k = 0; k < N; k++) {
    piv.push([side * (k + 1), 0]);
    states.push(states[k].map((p) => rotCW(p, piv[k], ang)));
  }
  return { N, ang, states, piv };
};
const HEX = mkRoller([[0, 0], [2, 0], [3, R3], [2, 2 * R3], [0, 2 * R3], [-1, R3]], 2, 60); // A B C D E F
const SQ = mkRoller([[0, 0], [4, 0], [4, 4], [0, 4]], 4, 90); // P at the bottom left
const sm = (u: number) => u * u * (3 - 2 * u);
const pose = (R: Roller, T: number): Pt[] => {
  const k = Math.max(0, Math.min(R.N - 1, Math.floor(T)));
  const u = sm(Math.max(0, Math.min(1, T - k)));
  return R.states[k].map((p) => rotCW(p, R.piv[k], R.ang * u));
};
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** corner 0 (A / P) along roll j, angle fraction s0..s1 */
const arcPts = (R: Roller, j: number, s1: number, n = 40): Pt[] => range(n + 1).map((i) => rotCW(R.states[j][0], R.piv[j], R.ang * ((s1 * i) / n)));
const arcMid = (R: Roller, j: number): Pt => rotCW(R.states[j][0], R.piv[j], R.ang * 0.5);

const mW: M = (p) => [190 + 110 * p[0], 760 - 110 * p[1]]; // all six rolls
const mC: M = (p) => [250 + 130 * p[0], 740 - 130 * p[1]]; // close-up
const mF: M = (p) => [760 + 130 * p[0], 740 - 130 * p[1]]; // close-up, centred (fan)
const mV: M = (p) => [160 + 80 * p[0], 760 - 80 * p[1]]; // variant square
const mQ: M = (p) => [170 + 62 * p[0], 790 - 62 * p[1]];
const mT: M = (p) => [300 + 165 * p[0], 775 - 165 * p[1]]; // triangle close-up // question card figure

const lin = (f: number, a: number, b: number, v0: number, v1: number) => interpolate(f, [a, b], [v0, v1], clamp);
const pulse = (f: number, period = 14) => 0.5 + 0.5 * Math.sin((f / period) * Math.PI);
const path = (m: M, pts: Pt[]) => `M ${pts.map((p) => m(p).join(' ')).join(' L ')}`;

// ---------- drawing pieces ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Tx: React.FC<{ p: Pt; tex: string; size?: number; color?: string; opacity?: number }> = ({ p, tex, size = 52, color = C.ink, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', opacity, whiteSpace: 'nowrap', textShadow: `0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 10px ${C.bg}` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

/** Left-anchored maths row. */
const Rw: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; opacity?: number; shift?: number }> = ({ x, y, tex, size = 56, color = C.ink, opacity = 1, shift = 0 }) =>
  opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, opacity, transform: `translateY(${(1 - opacity) * 20 + shift}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const Ground: React.FC<{ y: number; x0?: number; x1?: number }> = ({ y, x0 = 40, x1 = 1880 }) => <line x1={x0} y1={y} x2={x1} y2={y} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />;

const Dot: React.FC<{ p: Pt; color?: string; scale?: number; opacity?: number }> = ({ p, color = C.ink, scale = 1, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      <circle cx={p[0]} cy={p[1]} r={20 * scale} fill="#fff" />
      <circle cx={p[0]} cy={p[1]} r={13 * scale} fill={color} />
    </g>
  );

const Ring: React.FC<{ p: Pt; f: number; color?: string; opacity?: number; r?: number }> = ({ p, f, color = C.amber, opacity = 1, r = 26 }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r + 8 * pulse(f)} fill="none" stroke={color} strokeWidth={7} opacity={opacity} />;

/** The rolling polygon at progress T, with optional vertex letters. */
const Shape: React.FC<{ R: Roller; m: M; T: number; opacity?: number; ghost?: boolean; labels?: number; letters?: string; lab?: number }> = ({ R, m, T, opacity = 1, ghost, labels = 0, letters = 'ABCDEF', lab = 44 }) => {
  if (opacity <= 0) return null;
  const s = pose(R, T);
  const cx = s.reduce((a, p) => a + p[0], 0) / s.length;
  const cy = s.reduce((a, p) => a + p[1], 0) / s.length;
  const c = m([cx, cy]);
  return (
    <g opacity={opacity}>
      <path d={`${path(m, s)} Z`} fill={ghost ? 'none' : C.primarySoft} stroke={C.primary} strokeWidth={ghost ? 6 : 9} strokeDasharray={ghost ? '16 11' : undefined} strokeLinejoin="round" />
      {labels > 0 &&
        s.map((p, i) => {
          const q = m(p);
          const d = Math.hypot(q[0] - c[0], q[1] - c[1]) || 1;
          const L = lab === 44 && p[1] < 0.3 ? 70 : lab;
          return <Lbl key={i} p={[q[0] + ((q[0] - c[0]) / d) * L, q[1] + ((q[1] - c[1]) / d) * L]} text={letters[i]} color={i === 0 ? C.violet : C.ink} size={52} opacity={labels} />;
        })}
    </g>
  );
};

/** Corner A / P's path over rolls [from, to) (to may be fractional). */
const Trail: React.FC<{ R: Roller; m: M; to: number; from?: number; opacity?: number; width?: number; color?: string; only?: number[] }> = ({ R, m, to, from = 0, opacity = 1, width = 11, color = C.violet, only }) => (
  <g>
    {range(R.N).map((j) => {
      if (j < Math.floor(from) || to <= j || dist(R.states[j][0], R.piv[j]) < 1e-6) return null;
      if (only && !only.includes(j)) return null;
      const u = j + 1 <= to ? 1 : sm(to - j);
      if (u <= 0) return null;
      return <path key={j} d={path(m, arcPts(R, j, u))} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} />;
    })}
  </g>
);

const Seg: React.FC<{ m: M; a: Pt; b: Pt; color?: string; opacity?: number; width?: number; dash?: boolean }> = ({ m, a, b, color = C.ink, opacity = 1, width = 7, dash = false }) => {
  if (opacity <= 0) return null;
  const [x1, y1] = m(a);
  const [x2, y2] = m(b);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeDasharray={dash ? '12 9' : undefined} strokeLinecap="round" opacity={opacity} />;
};

/** Angle mark at c from direction a0 to a1 (maths degrees). */
const Ang: React.FC<{ m: M; c: Pt; a0: number; a1: number; text: string; opacity?: number; r?: number; lab?: Pt; color?: string }> = ({ m, c, a0, a1, text, opacity = 1, r = 0.3, lab, color = C.ink }) => {
  if (opacity <= 0) return null;
  const pts = range(25).map((i) => {
    const a = ((a0 + ((a1 - a0) * i) / 24) * Math.PI) / 180;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)] as Pt;
  });
  const am = (((a0 + a1) / 2) * Math.PI) / 180;
  const lp = lab ?? ([c[0] + (r + 0.45) * Math.cos(am), c[1] + (r + 0.45) * Math.sin(am)] as Pt);
  return (
    <g opacity={opacity}>
      <path d={path(m, pts)} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />
      <Lbl p={m(lp)} text={text} size={48} color={color} />
    </g>
  );
};

const RightAngle: React.FC<{ m: M; c: Pt; d1: Pt; d2: Pt; s?: number; opacity?: number }> = ({ m, c, d1, d2, s = 0.22, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const a: Pt = [c[0] + d1[0] * s, c[1] + d1[1] * s];
  const b: Pt = [c[0] + d2[0] * s, c[1] + d2[1] * s];
  const q: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  return <path d={path(m, [a, q, b])} fill="none" stroke={C.ink} strokeWidth={5} opacity={opacity} />;
};

const Tick: React.FC<{ p: Pt; opacity?: number; r?: number }> = ({ p, opacity = 1, r = 28 }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      <circle cx={p[0]} cy={p[1]} r={r} fill={C.green} />
      <path d={`M ${p[0] - r * 0.5} ${p[1] + r * 0.02} L ${p[0] - r * 0.12} ${p[1] + r * 0.4} L ${p[0] + r * 0.52} ${p[1] - r * 0.36}`} stroke="#fff" strokeWidth={r * 0.22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

const Tag: React.FC<{ x: number; y: number; color: string; start: number; children: React.ReactNode; size?: number; opacity?: number }> = ({ x, y, color, start, children, size = 40, opacity = 1 }) => {
  const f = useCurrentFrame();
  return (
    <Pill x={x} y={y} color={color} style={{ ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * opacity, fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; opacity?: number }> = ({ x, y, w, h, opacity = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity }} />
);

// ---------- choices ----------
const CH = ['8+2\\sqrt3', '6+4\\sqrt3', '8+4\\sqrt3', '10+4\\sqrt3', '12+4\\sqrt3'];
const Chips: React.FC<{ x: number; y: number; w: number; start: (i: number) => number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexDirection: 'column', gap: 14 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '4px 22px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 36, fontWeight: 900 }}>{'ABCDE'[i]}</span>
          <Tex tex={`(${c})\\times\\pi/3`} size={48} />
        </div>
      ))}
    </div>
  );
};

// ---------- the table of pivots and distances ----------
const TROWS: [string, string][] = [['B', '2'], ['C', '2\\sqrt3'], ['D', '4'], ['E', '2\\sqrt3'], ['F', '2'], ['A', '0']];
const Tbl: React.FC<{ layout: 'col' | 'row'; starts: number[]; hi?: (i: number) => number; opacity?: number }> = ({ layout, starts, hi = () => 0, opacity = 1 }) => {
  const f = useCurrentFrame();
  if (opacity <= 0) return null;
  return (
    <div style={{ opacity }}>
      {layout === 'col' && (
        <div style={{ position: 'absolute', left: 1000, top: 120, width: 760, display: 'flex', fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, Math.min(...starts) - 10, 10) }}>
          <div style={{ width: 200, textAlign: 'center' }}>roll</div>
          <div style={{ width: 240, textAlign: 'center' }}>pivot</div>
          <div style={{ width: 320, textAlign: 'center' }}>A to pivot</div>
        </div>
      )}
      {TROWS.map(([pv, d], i) => {
        const p = ease(f, starts[i], 12);
        if (p <= 0) return null;
        const h = hi(i);
        const zero = i === 5;
        if (layout === 'col') {
          return (
            <div key={i} style={{ position: 'absolute', left: 1000, top: 175 + i * 78, width: 760, height: 70, display: 'flex', alignItems: 'center', opacity: p, transform: `translateX(${(1 - p) * 40}px)`, background: zero ? 'rgba(138,145,160,0.14)' : C.violetSoft, borderRadius: 16, border: `4px solid ${h > 0 ? C.violet : 'transparent'}` }}>
              <div style={{ width: 200, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.muted }}>{i + 1}</div>
              <div style={{ width: 240, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.amber }}>{pv}</div>
              <div style={{ width: 320, display: 'flex', justifyContent: 'center' }}>
                <Tex tex={d} size={54} color={C.ink} />
              </div>
            </div>
          );
        }
        return (
          <div key={i} style={{ position: 'absolute', left: 95 + i * 290, top: 135, width: 270, height: 78, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: p, transform: `translateY(${(1 - p) * -20}px)`, background: zero ? 'rgba(138,145,160,0.14)' : C.violetSoft, borderRadius: 18, border: `4px solid ${h > 0 ? C.violet : 'transparent'}` }}>
            <span style={{ fontSize: 50, fontWeight: 900, color: C.amber }}>{pv}</span>
            <span style={{ fontSize: 44, color: C.muted, fontWeight: 800 }}>:</span>
            <Tex tex={d} size={54} />
          </div>
        );
      })}
    </div>
  );
};
const NEVER = 1e9;
const starts = (list: Record<number, number>) => range(6).map((i) => (list[i] !== undefined ? list[i] : NEVER));

// ================= scenes =================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = lin(f, at(scene, 0, 0.04), at(scene, 0, 0.97), 0, 6);
  const rolls = Math.min(6, Math.ceil(T - 1e-6));
  const moves = Math.min(5, Math.ceil(T - 1e-6));
  const cOut = 1 - ease(f, at(scene, 1, 0), 8);
  const q = ease(f, at(scene, 1, 0.05), 12);
  const A = mW(pose(HEX, T)[0]);
  return (
    <>
      <Stage>
        <Ground y={760} />
        <Trail R={HEX} m={mW} to={T} opacity={0.0} />
        <Shape R={HEX} m={mW} T={T} />
        <Dot p={A} color={C.violet} scale={1.15} />
        <Ring p={A} f={f} color={C.violet} opacity={T > 5.05 ? 1 : 0} r={30} />
      </Stage>
      <div style={{ opacity: cOut * ease(f, 4, 10) }}>
        <Pill x={330} y={150} color={C.primary} style={{ fontSize: 56, whiteSpace: 'nowrap' }}>rolls: {rolls}</Pill>
        <Pill x={1000} y={150} color={C.violet} style={{ fontSize: 56, whiteSpace: 'nowrap' }}>A moves: {moves}</Pill>
      </div>
      <Text x={960} y={140} w={1200} size={110} weight={900} align="center" color={C.violet} style={{ opacity: q, transform: `translateY(${(1 - q) * 24}px)` }}>
        How far?
      </Text>
    </>
  );
};

const PROMPT = [
  'Regular hexagon ABCDEF has side length 2 and stands on a line, with side AB on the line.',
  'It rolls right without slipping, each time turning about the right end of its bottom side.',
  'After 6 rolls it stands on the line the same way again. How long is the path of point A?',
];
const QFig: React.FC<{ T: number; ghost: number; pivot: number; labels: number }> = ({ T, ghost, pivot, labels }) => (
  <Stage>
    <Ground y={790} x0={50} x1={1300} />
    <Shape R={HEX} m={mQ} T={6} ghost opacity={ghost} />
    <Shape R={HEX} m={mQ} T={T} labels={labels} lab={36} />
    <Dot p={mQ(HEX.piv[0])} color={C.amber} opacity={pivot} />
  </Stage>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = f < at(scene, 1, 0.82) ? lin(f, at(scene, 1, 0.1), at(scene, 1, 0.78), 0, 1) : lin(f, at(scene, 1, 0.84), at(scene, 1, 0.98), 1, 0);
  const ghost = ease(f, at(scene, 2, 0.1), 14);
  const pOn = ease(f, at(scene, 1, 0.05), 8) * (1 - ease(f, at(scene, 2, 0), 8));
  const nameIn = ease(f, at(scene, 6, 0.1), 10);
  return (
    <>
      <div style={{ opacity: 1 - nameIn }}>
        {PROMPT.map((t, i) => (
          <Text key={i} x={80} y={130 + i * 122} w={1180} size={43} weight={700} style={fadeUp(f, at(scene, i, 0.05), 12)}>
            {t}
          </Text>
        ))}
      </div>
      <QFig T={T} ghost={ghost} pivot={pOn} labels={ease(f, 20, 10)} />
      <div style={{ position: 'absolute', left: 976 - 120, top: 640, width: 240, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted, opacity: ghost, lineHeight: 1.1 }}>
        after
        <br />6 rolls
      </div>
      <Chips x={1330} y={140} w={540} start={(i) => at(scene, 3 + (i < 1 ? 0 : i < 3 ? 1 : 2), i === 0 ? 0.62 : i === 1 || i === 3 ? 0.58 : 0.62) + (i === 2 || i === 4 ? 40 : 0)} />
      <div style={{ position: 'absolute', left: 0, width: 1260, top: 300, textAlign: 'center', fontFamily: PACIFICO, fontSize: 150, color: C.violet, opacity: nameIn, transform: `translateY(${(1 - nameIn) * 20}px)` }}>Vantee</div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = f < at(scene, 2, 0) ? lin(f, at(scene, 1, 0.5), at(scene, 1, 0.9), 0, 0.2) : lin(f, at(scene, 2, 0.1), at(scene, 2, 0.8), 0.2, 0.38);
  const A = mW(pose(HEX, T)[0]);
  const aOn = ease(f, at(scene, 0, 0.35), 10);
  const pv = ease(f, at(scene, 1, 0.3), 10);
  const B = mW(HEX.piv[0]);
  return (
    <>
      <Stage>
        <Ground y={760} />
        <Shape R={HEX} m={mW} T={T} labels={1} lab={44} />
        <Ring p={A} f={f} color={C.violet} opacity={aOn * (1 - pv * 0.7)} r={30} />
        <Dot p={A} color={C.violet} scale={1.15} />
        <Dot p={B} color={C.amber} scale={1.2} opacity={pv} />
        <Ring p={B} f={f} opacity={pv} r={30} />
      </Stage>
      <Tag x={480} y={772} color={C.amber} start={at(scene, 1, 0.3)}>pivot</Tag>
      <Text x={960} y={150} w={1500} size={64} weight={900} align="center" color={C.violet} style={fadeUp(f, at(scene, 2, 0.45), 14)}>
        total distance of A = ?
      </Text>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {!variant && (
        <>
          <Text x={80} y={130} w={760} size={46} style={fadeUp(f, 4)}>
            Hexagon ABCDEF, side 2, rolls 6 times. How far does corner A travel?
          </Text>
          <Stage>
            <Ground y={790} x0={50} x1={460} />
            <Shape R={HEX} m={mQ} T={0} labels={1} lab={36} />
          </Stage>
          <Chips x={1330} y={140} w={540} start={() => 0} />
          <Countdown scene={scene} seconds={5} x={900} y={560} tick={TICK} />
        </>
      )}
      {variant && (
        <>
          <Text x={80} y={130} w={1100} size={50} style={fadeUp(f, 4)}>
            Square, side 4, rolls 4 times. How far does corner P travel?
          </Text>
          <Stage>
            <Ground y={760} x0={50} x1={760} />
            <Shape R={SQ} m={mV} T={0} />
            <Dot p={mV([0, 0])} color={C.violet} scale={1.2} />
            <Lbl p={mV([-0.5, -0.45])} text="P" color={C.violet} size={56} />
            <Lbl p={mV([2, -0.45])} text="4" size={52} />
          </Stage>
          <Countdown scene={scene} seconds={5} x={1400} y={560} tick={TICK} />
        </>
      )}
    </>
  );
};

const Turn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mC;
  const T = f < at(scene, 1, 0) ? lin(f, at(scene, 0, 0.22), at(scene, 0, 0.9), 0, 1) : lin(f, at(scene, 1, 0), at(scene, 1, 0.14), 1, 0);
  const B = HEX.piv[0];
  const a120 = ease(f, at(scene, 1, 0.45), 12);
  const a60 = ease(f, at(scene, 2, 0.4), 12);
  const drop = lin(f, at(scene, 3, 0.2), at(scene, 3, 0.7), 60, 0);
  const dropOn = ease(f, at(scene, 3, 0.05), 6);
  const bc: Pt = [B[0] + 2 * Math.cos((drop * Math.PI) / 180), B[1] + 2 * Math.sin((drop * Math.PI) / 180)];
  return (
    <>
      <Stage>
        <Ground y={740} x1={940} />
        <Trail R={HEX} m={m} to={T} width={12} />
        <Shape R={HEX} m={m} T={T} labels={ease(f, 0, 10)} lab={46} />
        <Dot p={m(B)} color={C.amber} scale={1.2} />
        <Ang m={m} c={B} a0={180} a1={60} text="120°" r={0.45} lab={[1.55, 0.72]} opacity={a120} />
        <Ang m={m} c={B} a0={60} a1={0} text="60°" r={0.6} lab={[3.05, 0.34]} color={C.red} opacity={a60} />
        <Seg m={m} a={B} b={bc} color={C.amber} width={12} opacity={dropOn} />
      </Stage>
      <Rw x={1000} y={200} tex="\angle ABC=120^\circ" opacity={a120} />
      <Rw x={1000} y={330} tex="180^\circ-120^\circ=60^\circ" opacity={a60} />
      <Tag x={1000} y={490} color={C.violet} start={at(scene, 3, 0.55)} size={48}>every roll: 60°</Tag>
    </>
  );
};

const Arc: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mC;
  const B = HEX.piv[0];
  const A = pose(HEX, 1)[0];
  const l01 = ease(f, at(scene, 1, 0.3), 12);
  const g = ease(f, at(scene, 2, 0.2), 10);
  const rowsOut = 1 - ease(f, at(scene, 2, 0), 10);
  const mid: Pt = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  return (
    <>
      <Stage>
        <Ground y={740} x1={940} />
        <Trail R={HEX} m={m} to={1} width={12} />
        <Shape R={HEX} m={m} T={1} labels={1} lab={46} />
        <Dot p={m(B)} color={C.amber} scale={1.2} />
        <Seg m={m} a={B} b={A} color={C.amber} width={8 + 8 * g} opacity={ease(f, at(scene, 1, 0.3), 10)} />
        <Dot p={m(A)} color={C.violet} scale={1.2} />
        <Lbl p={m([mid[0] - 0.42, mid[1] + 0.05])} text="r" color={C.amber} size={60} opacity={l01 * (1 - g)} />
        <Lbl p={m([mid[0] - 0.42, mid[1] + 0.05])} text="2" color={C.amber} size={60} opacity={g} />
      </Stage>
      <div style={{ opacity: rowsOut }}>
        <Rw x={1000} y={150} tex="60^\circ=\dfrac16\text{ of a circle}" opacity={ease(f, at(scene, 0, 0.1), 12)} />
        <Rw x={1000} y={320} tex="\text{circle}=2\pi r" opacity={ease(f, at(scene, 0, 0.62), 12)} />
        <Rw x={1000} y={470} tex="\text{arc}=\dfrac{2\pi r}{6}=r\times\dfrac{\pi}{3}" opacity={ease(f, at(scene, 1, 0.45), 12)} />
      </div>
      <Tbl layout="col" starts={starts({ 0: at(scene, 2, 0.35) })} />
      <Rw x={1000} y={700} tex="\text{roll 1: }2\times\pi/3" color={C.violet} opacity={ease(f, at(scene, 2, 0.55), 12)} />
    </>
  );
};

/** reflect point p across the line through a and b */
const reflect = (p: Pt, a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  const fx = a[0] + t * dx;
  const fy = a[1] + t * dy;
  return [2 * fx - p[0], 2 * fy - p[1]];
};

const Roll2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wide = f < at(scene, 1, 0);
  const T = lin(f, at(scene, 0, 0.12), at(scene, 0, 0.8), 1, 2);
  const [A, B, Cc, , ,] = HEX.states[0];
  const M0: Pt = [(A[0] + Cc[0]) / 2, (A[1] + Cc[1]) / 2];
  const mm = mT;
  const q = (i: number, t: number) => ease(f, at(scene, i, t), 10);
  const a2 = q(2, 0.1);
  const aRow = ease(f, at(scene, 4, 0.55), 12);
  const L4 = q(4, 0.05);
  const tr = starts({ 0: -100 });
  if (wide) {
    const a = mW(pose(HEX, T)[0]);
    const pv = mW(HEX.piv[1]);
    return (
      <>
        <Stage>
          <Ground y={760} />
          <Trail R={HEX} m={mW} to={T} />
          <Shape R={HEX} m={mW} T={T} labels={1} />
          <Seg m={mW} a={pose(HEX, T)[0]} b={HEX.piv[1]} color={C.amber} width={9} />
          <Dot p={pv} color={C.amber} scale={1.2} />
          <Dot p={a} color={C.violet} scale={1.2} />
          <Lbl p={[(a[0] + pv[0]) / 2 - 38, (a[1] + pv[1]) / 2 - 10]} text="?" color={C.amber} size={64} />
        </Stage>
        <Tbl layout="row" starts={tr} />
      </>
    );
  }
  const a60 = q(2, 0.1) * (1 - q(2, 0.55));
  const a30 = q(2, 0.55) * (1 - q(3, 0.0));
  const sq = (x: number, y: number) => [x, y] as Pt;
  return (
    <>
      <Stage>
        <Ground y={775} x1={940} />
        <Shape R={HEX} m={mm} T={0} labels={1} lab={46} />
        <path d={`${path(mm, [A, B, Cc])} Z`} fill="rgba(245,159,10,0.2)" stroke={C.amber} strokeWidth={6} opacity={q(1, 0.35)} />
        <Seg m={mm} a={A} b={Cc} color={C.amber} width={9} opacity={q(1, 0.3)} />
        <Seg m={mm} a={B} b={M0} color={C.ink} width={6} dash opacity={a2} />
        <RightAngle m={mm} c={M0} d1={[B[0] - M0[0], B[1] - M0[1]]} d2={[(Cc[0] - M0[0]) / 1.732, (Cc[1] - M0[1]) / 1.732]} opacity={q(2, 0.55)} />
        <Ang m={mm} c={B} a0={180} a1={60} text="120°" r={0.45} lab={sq(1.6, 0.62)} opacity={q(1, 0.6) * (1 - a2)} />
        <Ang m={mm} c={B} a0={180} a1={120} text="60°" r={0.55} lab={sq(1.38, 0.36)} opacity={a60} color={C.red} />
        <Ang m={mm} c={B} a0={120} a1={60} text="60°" r={0.55} lab={sq(2.0, 0.72)} opacity={a60} color={C.red} />
        <Ang m={mm} c={A} a0={0} a1={30} text="30°" r={0.6} lab={sq(0.95, 0.2)} opacity={a30} color={C.blue} />
        <Ang m={mm} c={Cc} a0={240} a1={210} text="30°" r={0.6} lab={sq(2.35, 1.15)} opacity={a30} color={C.blue} />
        <Lbl p={mm(sq(1.0, -0.28))} text="2" size={52} opacity={q(1, 0.7)} />
        <Lbl p={mm(sq(2.88, 0.87))} text="2" size={52} opacity={q(1, 0.7)} />
        <Lbl p={mm(sq(2.02, 0.43))} text="1" color={C.ink} size={52} opacity={q(3, 0.15)} />
        <Lbl p={mm(sq(0.5, 0.62))} text="√3" color={C.ink} size={52} opacity={q(3, 0.45)} />
        <Lbl p={mm(sq(1.2, 1.39))} text="2√3" color={C.amber} size={60} opacity={L4} />
        <Dot p={mm(B)} color={C.amber} scale={1.0} />
      </Stage>
      <Tag x={1000} y={620} color={C.muted} start={at(scene, 1, 0.1)} size={40}>same hexagon, standing still</Tag>
      <Tbl layout="col" starts={starts({ 0: -100, 1: at(scene, 4, 0.8) })} />
      <Rw x={1000} y={700} tex="\text{roll 2: }2\sqrt3\times\pi/3" color={C.violet} opacity={aRow} />
    </>
  );
};

const Roll3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wide = f < at(scene, 1, 0);
  const T = lin(f, at(scene, 0, 0.14), at(scene, 0, 0.82), 2, 3);
  const q = (i: number, t: number) => ease(f, at(scene, i, t), 10);
  const [A, , , D] = HEX.states[0];
  const O: Pt = [1, R3];
  const mm = mC;
  const tr = starts({ 0: -100, 1: -100 });
  if (wide) {
    const a = mW(pose(HEX, T)[0]);
    const pv = mW(HEX.piv[2]);
    return (
      <>
        <Stage>
          <Ground y={760} />
          <Trail R={HEX} m={mW} to={T} />
          <Shape R={HEX} m={mW} T={T} labels={1} />
          <Seg m={mW} a={pose(HEX, T)[0]} b={HEX.piv[2]} color={C.amber} width={9} />
          <Dot p={pv} color={C.amber} scale={1.2} />
          <Dot p={a} color={C.violet} scale={1.2} />
          <Lbl p={[(a[0] + pv[0]) / 2 + 42, (a[1] + pv[1]) / 2 - 10]} text="?" color={C.amber} size={64} />
        </Stage>
        <Tbl layout="row" starts={tr} />
      </>
    );
  }
  return (
    <>
      <Stage>
        <Ground y={740} x1={940} />
        <Shape R={HEX} m={mm} T={0} labels={1} lab={46} />
        {HEX.states[0].map((p, i) => (
          <Seg key={i} m={mm} a={O} b={p} color={C.muted} width={4} opacity={q(1, 0.1 + i * 0.03) * 0.8} />
        ))}
        <Seg m={mm} a={A} b={D} color={C.amber} width={10} opacity={q(1, 0.85)} />
        <Lbl p={mm([0.18, 0.95])} text="2" size={52} opacity={q(1, 0.4)} />
        <Lbl p={mm([1.0, 2.6])} text="2" size={52} opacity={q(1, 0.55)} />
        <Lbl p={mm([1.62, 1.35])} text="4" color={C.amber} size={64} opacity={q(1, 0.85)} />
      </Stage>
      <Tbl layout="col" starts={starts({ 0: -100, 1: -100, 2: at(scene, 1, 0.88) })} />
      <Rw x={1000} y={700} tex="\text{roll 3: }4\times\pi/3" color={C.violet} opacity={q(1, 0.92)} />
    </>
  );
};

const Rest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = (i: number, t: number) => ease(f, at(scene, i, t), 10);
  const mm = mC;
  const [A, B, Cc, D, E, F] = HEX.states[0];
  const wide = f >= at(scene, 1, 0);
  // fold: the left half (A F E D) flips across A-D onto the right half
  const fold = lin(f, at(scene, 0, 0.35), at(scene, 0, 0.85), 0, Math.PI);
  const ux = (D[0] - A[0]) / 4;
  const uy = (D[1] - A[1]) / 4;
  const flip = (p: Pt): Pt => {
    const dx = p[0] - A[0];
    const dy = p[1] - A[1];
    const al = dx * ux + dy * uy;
    const pe = -dx * uy + dy * ux;
    const c = Math.cos(fold);
    return [A[0] + al * ux - pe * c * uy, A[1] + al * uy + pe * c * ux];
  };
  const half = [A, F, E, D].map(flip);
  const T1 = lin(f, at(scene, 1, 0.1), at(scene, 1, 0.8), 3, 5);
  const T2 = lin(f, at(scene, 2, 0.1), at(scene, 2, 0.75), 5, 6);
  const T = f < at(scene, 2, 0) ? T1 : T2;
  const Tn = Math.max(T, 3);
  const arcCount = ease(f, at(scene, 3, 0.05), 6);
  const tr = starts({ 0: -100, 1: -100, 2: -100, 3: at(scene, 1, 0.45), 4: at(scene, 1, 0.8), 5: at(scene, 2, 0.8) });
  if (!wide) {
    return (
      <>
        <Stage>
          <Ground y={740} x1={940} />
          <Shape R={HEX} m={mm} T={0} labels={1} lab={46} />
          <Seg m={mm} a={A} b={D} color={C.ink} width={6} dash opacity={q(0, 0.12)} />
          {fold > 0 && <path d={`${path(mm, half)} Z`} fill="rgba(123,97,255,0.28)" stroke={C.violet} strokeWidth={7} strokeLinejoin="round" />}
        </Stage>
        <Tag x={1000} y={540} color={C.violet} start={at(scene, 0, 0.8)} size={46}>F lands on B, E on C</Tag>
        <Tbl layout="col" starts={starts({ 0: -100, 1: -100, 2: -100 })} />
      </>
    );
  }
  const a = mW(pose(HEX, Tn)[0]);
  const pvIdx = Math.min(5, Math.floor(Tn - 1e-6));
  return (
    <>
      <Stage>
        <Ground y={760} />
        <Trail R={HEX} m={mW} to={Tn} />
        <Shape R={HEX} m={mW} T={Tn} labels={1} />
        <Dot p={mW(HEX.piv[pvIdx])} color={C.amber} scale={1.2} />
        <Ring p={a} f={f} color={C.violet} opacity={f >= at(scene, 2, 0.6) ? 1 : 0} r={32} />
        <Dot p={a} color={C.violet} scale={1.2} />
        {range(5).map((j) => {
          const mp = mW(arcMid(HEX, j));
          const pv = mW(HEX.piv[j]);
          const dx = mp[0] - pv[0];
          const dy = mp[1] - pv[1];
          const d = Math.hypot(dx, dy) || 1;
          const o = q(3, 0.0 + j * 0.0) * ease(f, at(scene, 3, 0.1 + j * 0.15), 8);
          return (
            <g key={j} opacity={o}>
              <circle cx={mp[0] + (dx / d) * 52} cy={mp[1] + (dy / d) * 52} r={34} fill={C.violet} />
              <text x={mp[0] + (dx / d) * 52} y={mp[1] + (dy / d) * 52} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">
                {j + 1}
              </text>
            </g>
          );
        })}
      </Stage>
      <Tbl layout="row" starts={tr} hi={(i) => (i === 5 && f > at(scene, 2, 0.8) && f < at(scene, 2, 0.8) + 45 ? 1 : 0)} />
    </>
  );
};

const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const glow = 0.6 + 0.4 * pulse(f, 30);
  return (
    <>
      <Stage>
        <Ground y={760} />
        <Trail R={HEX} m={mW} to={6} width={22} opacity={0.22 * glow} color={C.violet} />
        <Trail R={HEX} m={mW} to={6} width={11} />
        <Shape R={HEX} m={mW} T={6} />
        <Dot p={mW([0, 0])} color={C.violet} scale={1.1} />
      </Stage>
      <Tbl layout="row" starts={starts({ 0: -100, 1: -100, 2: -100, 3: -100, 4: -100, 5: -100 })} opacity={1 - q(0, 0.03)} />
      <Rw x={100} y={135} tex="2+4+2=8" opacity={q(0, 0.18)} color={C.ink} />
      <Rw x={780} y={135} tex="2\sqrt3+2\sqrt3=4\sqrt3" opacity={q(0, 0.5)} color={C.ink} />
      <Rw x={100} y={225} tex="(8+4\sqrt3)\times\pi/3" size={72} color={C.violet} opacity={q(1, 0.1)} />
      <Answer x={1640} y={232} value="C" start={at(scene, 1, 0.95)} chime={CHIME} />
      <Confetti x={1640} y={232} start={at(scene, 1, 0.95)} seed={5} />
    </>
  );
};

const Fan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = (i: number, t: number) => ease(f, at(scene, i, t), 10);
  const mm = mF;
  const V = HEX.states[0];
  const cols = [C.violet, C.violet, C.violet, C.violet, C.violet];
  const LAB: { p: Pt; t: string }[] = [
    { p: [1.5, -0.4], t: '2' },
    { p: [1.75, 1.45], t: '2√3' },
    { p: [1.62, 2.4], t: '4' },
    { p: [0.55, 2.75], t: '2√3' },
    { p: [-0.8, 0.85], t: '2' },
  ];
  const arrow = q(0, 0.3);
  return (
    <>
      <Stage>
        <Ground y={740} x0={400} x1={1400} />
        <Shape R={HEX} m={mm} T={0} labels={1} lab={46} />
        <g opacity={arrow * (1 - q(1, 0.0))}>
          {(() => {
            const pts = range(21).map((i) => {
              const a = ((50 - 70 * (i / 20)) * Math.PI) / 180;
              return [1 + 3.0 * Math.cos(a), 1.5 + 3.0 * Math.sin(a)] as Pt;
            });
            const e = mm(pts[20]);
            const e0 = mm(pts[18]);
            const an = Math.atan2(e[1] - e0[1], e[0] - e0[0]);
            const h = (da: number, r: number) => `${e[0] + r * Math.cos(an + da)},${e[1] + r * Math.sin(an + da)}`;
            const x = mm(pts[8]);
            return (
              <>
                <path d={path(mm, pts)} fill="none" stroke={C.muted} strokeWidth={14} strokeLinecap="round" />
                <polygon points={`${h(0, 40)} ${h(2.5, 34)} ${h(-2.5, 34)}`} fill={C.muted} />
                <g stroke={RED} strokeWidth={13} strokeLinecap="round">
                  <line x1={x[0] - 40} y1={x[1] - 40} x2={x[0] + 40} y2={x[1] + 40} />
                  <line x1={x[0] + 40} y1={x[1] - 40} x2={x[0] - 40} y2={x[1] + 40} />
                </g>
              </>
            );
          })()}
        </g>
        {range(5).map((i) => {
          const g = lin(f, at(scene, 1, 0.1 + i * 0.16), at(scene, 1, 0.26 + i * 0.16), 0, 1);
          const lit = q(2, 0.05 + i * 0.19);
          const b = V[i + 1];
          const tip: Pt = [V[0][0] + (b[0] - V[0][0]) * g, V[0][1] + (b[1] - V[0][1]) * g];
          return <Seg key={i} m={mm} a={V[0]} b={tip} color={lit > 0.5 ? C.amber : cols[i]} width={lit > 0.5 ? 11 : 8} opacity={g > 0 ? 1 : 0} />;
        })}
        <Dot p={mm(V[0])} color={C.violet} scale={1.2} />
        {LAB.map((l, i) => (
          <Lbl key={i} p={mm(l.p)} text={l.t} color={C.amber} size={56} opacity={q(2, 0.05 + i * 0.19)} />
        ))}
      </Stage>
    </>
  );
};

// the stick
const U2 = 48;
const LENS = [2, 2 * R3, 4, 2 * R3, 2];
const LTEX = ['2', '2\\sqrt3', '4', '2\\sqrt3', '2'];
const FAN_DEG = [0, 30, 60, 90, 120];
const Stick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const pivot: Pt = [1100, 780];
  const total = LENS.reduce((a, b) => a + b, 0) * U2;
  const slide = lin(f, at(scene, 0, 0.35), at(scene, 0, 0.9), 0, 1);
  const s = sm(slide);
  const swing = lin(f, at(scene, 1, 0.55), at(scene, 1, 0.97), 0, 60);
  const sw = sm(swing / 60) * 60;
  let x = pivot[0] - total;
  const tipAt = (deg: number): Pt => [pivot[0] - total * Math.cos((deg * Math.PI) / 180), pivot[1] - total * Math.sin((deg * Math.PI) / 180)];
  const traced = lin(f, at(scene, 2, 0.1), at(scene, 2, 0.6), 0, 60);
  const arcP = range(31).map((i) => tipAt((traced * i) / 30));
  const segs = LENS.map((L, i) => {
    const x0 = x;
    x += L * U2;
    // fan start: origin (300, 560), direction FAN_DEG[i] (screen y up) length L*U2
    const th = (FAN_DEG[i] * Math.PI) / 180;
    const fs: Pt = [300, 560];
    const stickStart: Pt = [x0, 780];
    const a0 = th;
    const start: Pt = [fs[0] + (stickStart[0] - fs[0]) * s, fs[1] + (stickStart[1] - fs[1]) * s];
    const ang = a0 * (1 - s);
    const ex: Pt = [start[0] + L * U2 * Math.cos(ang), start[1] - L * U2 * Math.sin(ang)];
    // swing about the pivot (clockwise on screen) once the stick lies flat
    const rot = (p: Pt): Pt => {
      const t = (sw * Math.PI) / 180;
      const dx = p[0] - pivot[0];
      const dy = p[1] - pivot[1];
      return [pivot[0] + dx * Math.cos(t) - dy * Math.sin(t), pivot[1] + dx * Math.sin(t) + dy * Math.cos(t)];
    };
    return { a: rot(start), b: rot(ex), i };
  });
  const flat = s > 0.99;
  const cols = [C.violet, C.amber, C.violet, C.amber, C.violet];
  const labY = (sg: { a: Pt; b: Pt }) => [(sg.a[0] + sg.b[0]) / 2, (sg.a[1] + sg.b[1]) / 2 - 46] as Pt;
  return (
    <>
      <Stage>
        <Ground y={780} x0={100} x1={1160} />
        <path d={path((p) => p, arcP)} fill="none" stroke={C.green} strokeWidth={9} strokeDasharray="4 14" strokeLinecap="round" opacity={traced > 0 ? 1 : 0} />
        {segs.map((sg) => (
          <g key={sg.i}>
            <line x1={sg.a[0]} y1={sg.a[1]} x2={sg.b[0]} y2={sg.b[1]} stroke={cols[sg.i]} strokeWidth={14} strokeLinecap="round" />
            <Lbl p={labY(sg)} text={['2', '2√3', '4', '2√3', '2'][sg.i]} color={cols[sg.i]} size={48} opacity={Math.max(0, (s - 0.6) / 0.4) * (1 - ease(f, at(scene, 1, 0.55), 8))} />
          </g>
        ))}
        {flat && segs.map((sg, i) => <circle key={i} cx={sg.a[0]} cy={sg.a[1]} r={11} fill="#fff" stroke={C.ink} strokeWidth={5} />)}
        <Dot p={pivot} color={C.amber} scale={1.3} />
        <Dot p={segs[0].a} color={C.violet} scale={1.0} opacity={flat ? 1 : 0} />
        <Ang m={(p) => [p[0], 1560 - p[1]]} c={pivot} a0={180} a1={120} text="60°" r={150} lab={[900, 825]} opacity={ease(f, at(scene, 1, 0.55), 10)} color={C.red} />
      </Stage>
      <Rw x={1200} y={150} tex="\text{stick}=8+4\sqrt3" opacity={q(1, 0.1)} />
      <Rw x={1200} y={290} tex="(8+4\sqrt3)\times\pi/3" color={C.violet} opacity={q(2, 0.55)} />
      <div style={{ position: 'absolute', left: 1700, top: 280, opacity: q(2, 0.75) }}>
        <svg width={90} height={90}><Tick p={[45, 45]} r={42} /></svg>
      </div>
      <div style={{ position: 'absolute', left: 1200, top: 430, width: 640, background: C.card, borderRadius: 28, padding: '22px 30px', fontSize: 46, fontWeight: 800, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 3, 0.15), 14) }}>
        Same angle every time? <span style={{ color: C.violet }}>Add the distances first.</span>
      </div>
    </>
  );
};

// ---------- traps ----------
const DISTS = ['2', '2\\sqrt3', '4', '2\\sqrt3', '2', '0'];
const PIVL = 'BCDEFA';
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = (i: number, t: number) => ease(f, at(scene, i, t), 10);
  const line = (i: number) => f >= at(scene, i, 0) && (i === 6 || f < at(scene, i + 1, 0));
  const li = [0, 1, 2, 3, 4, 5, 6].find(line) ?? 6;
  const names = ['A', 'B', '', 'D', 'D', 'E', 'E'];
  const eqs = [
    '2+2\\sqrt3+4+2=8+2\\sqrt3',
    '2\\sqrt3+4+2\\sqrt3+2=6+4\\sqrt3',
    '',
    `2+2\\sqrt3+4+2\\sqrt3+2+{\\color{${RED}}2}=10+4\\sqrt3`,
    `2+2\\sqrt3+4+2\\sqrt3+2+{\\color{${RED}}\\cancel{2}}\\;0=8+4\\sqrt3`,
    `2+2\\sqrt3+4+{\\color{${RED}}4}+2\\sqrt3+2=12+4\\sqrt3`,
    '',
  ];
  const notes = ['\\text{missing }2\\sqrt3', '\\text{missing }2', '', '\\text{extra }2', '\\text{zero distance, zero arc}', '\\text{extra }4', '\\text{just once}'];
  const chipsOn = li !== 2;
  const dashed = (i: number) => (li === 0 && i === 3) || (li === 1 && i === 0);
  const redChip = (i: number) => (li === 3 && i === 5) || (li === 5 && i === 2);
  const checkOn = li === 2;
  const pFor = (k: number) => ease(f, at(scene, 2, 0.12 + k * 0.13), 8);
  const hexIn = li === 4 ? 1 : 0;
  return (
    <>
      {li !== 6 && (
        <>
          <Tag x={100} y={125} color={RED} start={at(scene, li, 0.02)} size={44}>{li === 2 ? 'pivots' : `Choice ${names[li]}`}</Tag>
          {range(6).map((i) => (
            <div key={i} style={{ position: 'absolute', left: 100 + i * 275, top: 215, width: 245, height: 92, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: chipsOn ? 1 : 0, background: dashed(i) ? 'rgba(239,67,67,0.06)' : redChip(i) ? 'rgba(239,67,67,0.14)' : C.violetSoft, border: `5px ${dashed(i) ? 'dashed' : 'solid'} ${dashed(i) || redChip(i) ? RED : 'transparent'}` }}>
              <span style={{ fontSize: 50, fontWeight: 900, color: C.amber }}>{PIVL[i]}</span>
              <Tex tex={li >= 3 && li <= 4 && i === 5 ? (li === 3 ? `{\\color{${RED}}2}` : '0') : DISTS[i]} size={54} color={dashed(i) ? RED : C.ink} />
              {redChip(i) && li === 5 && (
                <span style={{ position: 'absolute', right: -14, top: -30, background: RED, color: '#fff', borderRadius: 999, fontSize: 40, fontWeight: 900, padding: '0 14px' }}>×2</span>
              )}
            </div>
          ))}
          {checkOn && (
            <div style={{ position: 'absolute', left: 0, top: 205, width: 1920, display: 'flex', justifyContent: 'center', gap: 36 }}>
              {range(6).map((k) => (
                <div key={k} style={{ opacity: pFor(k), width: 190, height: 112, borderRadius: 24, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                  <span style={{ fontSize: 60, fontWeight: 900, color: C.amber }}>{PIVL[k]}</span>
                  <svg width={60} height={60}><Tick p={[30, 30]} r={26} /></svg>
                </div>
              ))}
            </div>
          )}
          {eqs[li] && <Rw key={li} x={100} y={370} tex={eqs[li]} size={60} opacity={q(li, 0.25)} />}
          {notes[li] && <Rw key={`n${li}`} x={100} y={500} tex={notes[li]} size={52} color={RED} opacity={q(li, 0.5)} />}
          {hexIn > 0 && (
            <>
              <Stage>
                <Ground y={790} x0={1280} x1={1880} />
                {(() => {
                  const mq: M = (p) => [1580 + 55 * (p[0] - 12), 790 - 55 * p[1]];
                  const T = li === 4 ? lin(f, at(scene, 4, 0.25), at(scene, 4, 0.85), 5, 6) : 5;
                  return (
                    <>
                      <Shape R={HEX} m={mq} T={T} />
                      <Dot p={mq(HEX.piv[5])} color={C.violet} scale={1.2} />
                      <Ring p={mq(HEX.piv[5])} f={f} color={C.violet} opacity={li === 4 ? 1 : 0} r={26} />
                    </>
                  );
                })()}
              </Stage>
              {li === 4 && (
                <div style={{ position: 'absolute', left: 1430, top: 480, fontSize: 44, fontWeight: 800, color: C.violet }}>pivot is A</div>
              )}
            </>
          )}
        </>
      )}
      {li === 6 && (
        <>
          <Tag x={100} y={125} color={RED} start={at(scene, 6, 0.02)} size={44}>Choice E</Tag>
                    <Stage>
            <Ground y={760} x0={1180} x1={1880} />
            <Shape R={HEX} m={(p) => [1450 + 100 * p[0], 760 - 100 * p[1]]} T={0} labels={1} lab={42} />
            <Seg m={(p) => [1450 + 100 * p[0], 760 - 100 * p[1]]} a={[0, 0]} b={[2, 2 * R3]} color={C.amber} width={11} opacity={q(6, 0.15)} />
            <Lbl p={[1450 + 100 * 1.65, 760 - 100 * 1.55]} text="4" color={C.amber} size={64} opacity={q(6, 0.3)} />
          </Stage>
          <Rw x={100} y={500} tex="\text{only corner D: the 4 counts once}" size={52} color={RED} opacity={q(6, 0.4)} />
        </>
      )}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = (i: number, t: number) => ease(f, at(scene, i, t), 10);
  const T = f < at(scene, 1, 0.9) ? lin(f, at(scene, 1, 0.1), at(scene, 1, 0.8), 0, 1) : 1;
  const T2 = f < at(scene, 2, 0) ? T : 0;
  return (
    <>
      <Stage>
        <Ground y={760} />
        <Shape R={SQ} m={mV} T={T2} ghost opacity={0} />
        <Shape R={SQ} m={mV} T={T2} />
        <Dot p={mV(pose(SQ, T2)[0])} color={C.violet} scale={1.2} />
        <Lbl p={[mV(pose(SQ, T2)[0])[0] - 40, mV(pose(SQ, T2)[0])[1] - 40]} text="P" color={C.violet} size={56} opacity={T2 > 0 ? 0 : 1} />
        <Lbl p={mV([2, -0.45])} text="4" size={52} opacity={q(0, 0.5) * (T2 > 0 ? 0 : 1)} />
        <Lbl p={mV([-0.45, 2])} text="4" size={52} opacity={q(0, 0.5) * (T2 > 0 ? 0 : 1)} />
      </Stage>
      <Tag x={1100} y={150} color={C.primary} start={at(scene, 1, 0.1)} size={52}>4 rolls</Tag>
      <Text x={960} y={300} w={1700} size={72} weight={900} align="center" color={C.violet} style={fadeUp(f, at(scene, 2, 0.1), 14)}>
        path of P = ?
      </Text>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const m = mV;
  let T = 0;
  if (f < at(scene, 1, 0)) T = lin(f, at(scene, 0, 0.55), at(scene, 0, 0.95), 0, 1);
  else if (f < at(scene, 2, 0)) T = 1;
  else if (f < at(scene, 3, 0)) T = lin(f, at(scene, 2, 0.05), at(scene, 2, 0.93), 0, 3);
  else if (f < at(scene, 4, 0)) T = lin(f, at(scene, 3, 0.1), at(scene, 3, 0.8), 3, 4);
  else T = 4;
  const terms = ['4', '4\\sqrt2', '4', '0'];
  const nT = f < at(scene, 2, 0) ? 0 : f < at(scene, 3, 0) ? 1 + Math.min(2, Math.floor(((T) / 3) * 3 - 1e-6)) : f < at(scene, 3, 0) + 20 ? 3 : 4;
  const sumTex = terms.slice(0, f < at(scene, 3, 0) ? Math.max(1, nT) : 4).join('+');
  const k = Math.min(3, Math.floor(T - 1e-6));
  const P = pose(SQ, T)[0];
  const pvIdx = Math.max(0, Math.min(3, Math.floor(T - 1e-6)));
  const rollingNow = f >= at(scene, 2, 0) && f < at(scene, 4, 0);
  const a90 = q(0, 0.25);
  return (
    <>
      <Stage>
        <Ground y={760} />
        <Trail R={SQ} m={m} to={f < at(scene, 2, 0) && f >= at(scene, 0, 0) ? T : T} width={11} />
        <Shape R={SQ} m={m} T={T} />
        {rollingNow && <Seg m={m} a={P} b={SQ.piv[pvIdx]} color={C.amber} width={8} />}
        <Dot p={m(SQ.piv[0])} color={C.amber} scale={1.1} opacity={f < at(scene, 2, 0) ? 1 : 0} />
        <Dot p={m(SQ.piv[pvIdx])} color={C.amber} scale={1.1} opacity={rollingNow ? 1 : 0} />
        <Ang m={m} c={SQ.piv[0]} a0={90} a1={0} text="90°" r={1.2} lab={[5.45, 0.95]} color={C.red} opacity={a90 * (f < at(scene, 0, 0.55) ? 1 : 0)} />
        <Ring p={m(P)} f={f} color={C.violet} opacity={f >= at(scene, 3, 0.5) && f < at(scene, 4, 0) ? 1 : 0} r={30} />
        <Dot p={m(P)} color={C.violet} scale={1.2} />
      </Stage>
      <Rw x={100} y={140} tex="180^\circ-90^\circ=90^\circ" opacity={q(0, 0.2) * (1 - q(1, 0))} />
      <Rw x={100} y={140} tex="\dfrac{2\pi r}{4}=r\times\dfrac{\pi}{2}" opacity={q(1, 0.1) * (1 - q(2, 0))} />
      <Rw x={100} y={135} tex={sumTex} size={60} opacity={q(2, 0.1) * (1 - q(4, 0.0))} />
      <Rw x={100} y={135} tex="4+4\sqrt2+4+0=8+4\sqrt2" size={60} opacity={q(4, 0.05) * (1 - q(4, 0.5))} />
      <Rw x={100} y={135} tex="(8+4\sqrt2)\times\pi/2" size={64} color={C.violet} opacity={q(4, 0.5)} />
      <Rw x={100} y={215} tex="4^2+4^2=32,\;\sqrt{32}=4\sqrt2" size={48} color={C.muted} opacity={ease(f, at(scene, 2, 0.45), 12) * (1 - q(3, 0.0))} />
      <div style={{ position: 'absolute', left: 1020, top: 130, opacity: ease(f, at(scene, 4, 0.93), 8), transform: `scale(${0.8 + 0.2 * ease(f, at(scene, 4, 0.93), 8)})` }}>
        <div style={{ background: C.green, borderRadius: 28, padding: '10px 36px', color: '#fff' }}>
          <Tex tex="(4+2\sqrt2)\pi" size={80} color="#fff" />
        </div>
      </div>
      <Sequence from={at(scene, 4, 0.97)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1300} y={170} start={at(scene, 4, 0.97)} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = lin(f, at(scene, 0, 0.05), at(scene, 0, 0.95), 0, 6);
  const out = 1 - ease(f, at(scene, 2, 0.05), 12) * 0.9;
  const chips = ['turn', 'distance to each pivot', 'add the arcs'];
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Ground y={760} />
          <Trail R={HEX} m={mW} to={6} opacity={0.5} width={9} />
          <Trail R={HEX} m={mW} to={T} width={12} />
          <Shape R={HEX} m={mW} T={T} />
          <Dot p={mW(pose(HEX, T)[0])} color={C.violet} scale={1.15} />
        </Stage>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 130, display: 'flex', justifyContent: 'center', gap: 24 }}>
          {chips.map((c, i) => (
            <div key={i} style={{ ...fadeUp(f, at(scene, 1, 0.08 + i * 0.28), 12), background: [C.primary, C.amber, C.violet][i], color: '#fff', borderRadius: 999, padding: '12px 34px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>
              {c}
            </div>
          ))}
        </div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      <Confetti x={960} y={400} start={at(scene, 2, 0.2)} seed={7} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-turn': Turn,
  'sol1-arc': Arc,
  'sol1-roll2': Roll2,
  'sol1-roll3': Roll3,
  'sol1-rest': Rest,
  'sol1-sum': Sum,
  'sol2-fan': Fan,
  'sol2-stick': Stick,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hexagon on its line, one rolled ghost, ONE dashed arc of A about B ending in "?". No distances, no path, no answer.
export const Thumb: React.FC = () => {
  const u = 98;
  const m: M = (p) => [72 + u * (p[0] + 1), 590 - u * p[1]];
  const B = HEX.piv[0];
  const arrow = range(25).map((i) => {
    const a = ((140 - 90 * (i / 24)) * Math.PI) / 180;
    return [B[0] + 4.2 * Math.cos(a), B[1] + 4.2 * Math.sin(a)] as Pt;
  });
  const e = arrow[24];
  const e0 = arrow[22];
  const ang = Math.atan2(-(m(e)[1] - m(e0)[1]), m(e)[0] - m(e0)[0]);
  const tip = m(e);
  const hx = (a: number, r: number) => `${tip[0] + r * Math.cos(ang + a)},${tip[1] - r * Math.sin(ang + a)}`;
  const arc = arcPts(HEX, 0, 1);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Count the', <span style={{ color: C.violet }}>Arcs!</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <line x1={20} y1={590} x2={660} y2={590} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
        <Shape R={HEX} m={m} T={1} ghost opacity={0.55} />
        <Shape R={HEX} m={m} T={0} />
        <path d={path(m, arrow)} fill="none" stroke={C.ink} strokeWidth={16} strokeLinecap="round" />
        <polygon points={`${hx(0, 34)} ${hx(2.5, 30)} ${hx(-2.5, 30)}`} fill={C.ink} />
        <path d={path(m, arc)} fill="none" stroke={C.violet} strokeWidth={16} strokeDasharray="6 24" strokeLinecap="round" />
        <circle cx={m([0, 0])[0]} cy={m([0, 0])[1]} r={34} fill="#fff" />
        <circle cx={m([0, 0])[0]} cy={m([0, 0])[1]} r={24} fill={C.violet} />
        <text x={m([0, 0])[0] - 75} y={m([0, 0])[1] - 30} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={80} textAnchor="middle">A</text>
        <text x={m([1, R3])[0] + 16} y={m([1, R3])[1] - 40} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle">?</text>
      </svg>
    </ThumbFrame>
  );
};
