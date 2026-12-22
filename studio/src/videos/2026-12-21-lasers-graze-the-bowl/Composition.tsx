import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { interpolate } from 'remotion';

export const SLUG = '2026-12-21-lasers-graze-the-bowl';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const GRN = C.primary;
const AMB = C.amber;
const RED = C.red;
const OK = C.green;

// ---------- the main figure: maths plane, y up, 60 px per unit ----------
// px = 120 + (x + 5)·60, py = 80 + (9 − y)·60  (x ∈ [−5, 3], y ∈ [−3, 9])
type Mp = (x: number, y: number) => Pt;
const M: Mp = (x, y) => [120 + (x + 5) * 60, 80 + (9 - y) * 60];
const par = (x: number) => x * x + 2 * x + 3;
const PP: Pt = M(-1, -2);
const PA: Pt = M(-3, 6);
const PB: Pt = M(1, 6);
const PV: Pt = M(-1, 2);
const PX = 700; // right panel
const PB2 = 820; // right panel when brackets sit at x = 650
const BX = 650; // bracket x

/** Path of the parabola y = f(x) between xa and xb. */
const curvePath = (m: Mp, f: (x: number) => number, xa: number, xb: number) => {
  const n = 120;
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = xa + ((xb - xa) * i) / n;
    return `${i ? 'L' : 'M'} ${m(x, f(x)).join(' ')}`;
  }).join(' ');
};

/** Tangent/ghost line through P with slope s, cut to the plane (y ∈ [−2.8, 8.4], x ∈ [−5, 3]). */
const lineSeg = (s: number): [Pt, Pt] => {
  const xa = -1 + -0.8 / s;
  const xb = -1 + 10.4 / s;
  const [lo, hi] = s > 0 ? [Math.max(-5, xa), Math.min(3, xb)] : [Math.max(-5, xb), Math.min(3, xa)];
  return [M(lo, s * (lo + 1) - 2), M(hi, s * (hi + 1) - 2)];
};

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; p?: number; opacity?: number; dash?: string }> = ({ a, b, color, width = 7, p = 1, opacity = 1, dash }) =>
  p <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} strokeDasharray={dash} />
  );

const Dot: React.FC<{ p: Pt; r?: number; color?: string; opacity?: number }> = ({ p, r = 13, color = C.ink, opacity = 1 }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={opacity} stroke={C.bg} strokeWidth={3} />;

const Ring: React.FC<{ p: Pt; r?: number; color: string; opacity: number }> = ({ p, r = 26, color, opacity }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={6} opacity={opacity} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 50, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

/** Vertical bracket at x from y1 to y2 (pixels), opening to the left; label to its right. */
const VB: React.FC<{ x?: number; y1: number; y2: number; color: string; label?: string; opacity: number; size?: number }> = ({ x = BX, y1, y2, color, label, opacity, size = 50 }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      <path d={`M ${x - 14} ${y1} L ${x} ${y1} L ${x} ${y2} L ${x - 14} ${y2}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {label && <Lbl p={[x + 24, (y1 + y2) / 2]} text={label} color={color} size={size} anchor="start" />}
    </g>
  );

const Guide: React.FC<{ a: Pt; x2: number; opacity: number }> = ({ a, x2, opacity }) =>
  opacity <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={x2} y2={a[1]} stroke={C.muted} strokeWidth={3} strokeDasharray="10 9" opacity={opacity * 0.8} />;

const TriPath = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;

/** The shared plane: axes, the bowl, P, and optionally both tangent lines / triangle PAB. Overlays go in `children`. */
const Main: React.FC<{
  curve?: number;
  tan?: number;
  tri?: number;
  triFill?: number;
  triColor?: string;
  pOp?: number;
  children?: React.ReactNode;
}> = ({ curve = 1, tan = 0, tri = 0, triFill = 0, triColor = VIO, pOp = 1, children }) => (
  <Stage>
    <g stroke={C.muted} strokeWidth={3} opacity={0.55}>
      <line x1={M(-5, 0)[0]} y1={M(0, 0)[1]} x2={M(3, 0)[0]} y2={M(0, 0)[1]} />
      <line x1={M(0, -3)[0]} y1={M(0, -3)[1]} x2={M(0, 8.4)[0]} y2={M(0, 8.4)[1]} />
    </g>
    <Lbl p={[M(3, 0)[0] + 18, M(0, 0)[1] - 22]} text="x" size={48} color={C.muted} />
    <Lbl p={[M(0, 8.4)[0] + 28, M(0, 8.4)[1] + 8]} text="y" size={48} color={C.muted} />
    {triFill > 0 && <path d={TriPath([PP, PA, PB])} fill={triColor} opacity={triFill} />}
    {tri > 0 && <path d={TriPath([PP, PA, PB])} fill="none" stroke={triColor} strokeWidth={5} strokeLinejoin="round" opacity={tri} />}
    {[4, -4].map((s) => {
      const [a, b] = lineSeg(s);
      return <Seg key={s} a={a} b={b} color={VIO} width={7} opacity={tan} />;
    })}
    <path d={curvePath(M, par, -3.3, 1.3)} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - curve} />
    <Dot p={PP} r={17} opacity={pOp} />
    {children}
  </Stage>
);

const PLabel: React.FC<{ opacity: number; coords?: boolean }> = ({ opacity, coords = true }) => (
  <Lbl p={[PP[0] - 26, PP[1] - 2]} text={coords ? 'P (−1, −2)' : 'P'} anchor="end" opacity={opacity} />
);
const ABLabels: React.FC<{ opacity: number }> = ({ opacity }) => (
  <>
    <Lbl p={[PA[0] - 34, PA[1] + 4]} text="A" opacity={opacity} />
    <Lbl p={[PB[0] + 34, PB[1] + 4]} text="B" opacity={opacity} />
  </>
);

// ---------- right-panel helpers ----------

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; opacity?: number }> = ({ y, tex, start, x = PX, size = 54, color = C.ink, out = INF, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, out, 10)) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ y: number; start: number; color: string; x?: number; size?: number; out?: number; children: React.ReactNode }> = ({ y, start, color, x = PX, size = 40, out = INF, children }) => {
  const f = useCurrentFrame();
  return (
    <Pill x={x} y={y} color={color} style={{ ...fadeUp(f, start), fontSize: size, opacity: ease(f, start, 12) * (1 - ease(f, out, 10)), whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};

const Cross: React.FC = () => (
  <svg width={50} height={50} viewBox="0 0 50 50">
    <circle cx={25} cy={25} r={25} fill={RED} />
    <path d="M15 15 L35 35 M35 15 L15 35" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </svg>
);
const TickIcon: React.FC = () => (
  <svg width={50} height={50} viewBox="0 0 50 50">
    <circle cx={25} cy={25} r={25} fill={OK} />
    <path d="M13 26 L22 35 L38 16" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Card: React.FC<{ y: number; start: number; label: string; tex: string; ok?: boolean; x?: number }> = ({ y, start, label, tex, ok = false, x = 900 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, background: C.card, border: `5px solid ${ok ? OK : RED}`, borderRadius: 24, padding: '6px 26px', whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <span style={{ fontSize: 38, fontWeight: 800, color: ok ? OK : RED, width: 170 }}>{label}</span>
      <Tex tex={tex} size={56} />
      {ok ? <TickIcon /> : <Cross />}
    </div>
  );
};

const CHOICE_VALUES = ['4', '6', '8', '12', '16'];
/** Row of the five choices. `pop(i)` = frame each chip lights up; `hl` = highlighted index (green). */
const ChoiceRow: React.FC<{ x: number; y: number; dimUntil?: number; lit?: (i: number) => number; hl?: number; hlAt?: number }> = ({ x, y, lit, hl = -1, hlAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICE_VALUES.map((v, i) => {
        const on = lit ? ease(f, lit(i), 8) : 1;
        const win = i === hl ? ease(f, hlAt, 10) : 0;
        const sc = 1 + 0.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - (lit ? lit(i) : INF)) / 14)));
        return (
          <div
            key={v}
            style={{
              background: win > 0.5 ? OK : C.card,
              color: win > 0.5 ? '#fff' : C.ink,
              borderRadius: 18,
              padding: '10px 26px',
              fontSize: 52,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.09)',
              opacity: 0.4 + 0.6 * on,
              transform: `scale(${sc})`,
            }}
          >
            <span style={{ color: win > 0.5 ? '#fff' : C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------

const TS = 4; // tangent slope magnitude (used only after it is spoken)

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grow = ease(f, 20, 60);
  const ext = ease(f, at(scene, 1, 0.45), 24);
  const l1 = at(scene, 1, 0.02);
  const ringO = ease(f, l1, 10) * (0.7 + 0.3 * Math.sin((f - l1) / 5));
  const [aTop, aBot] = [M(-3 - (8.2 - 6) / TS, 8.2), M(-1 - 0.8 / TS, -2.8)];
  const [bTop, bBot] = [M(1 + (8.2 - 6) / TS, 8.2), M(-1 + 0.8 / TS, -2.8)];
  return (
    <>
      <Main tan={0}>
        {/* beams grow from P and stop as they graze the bowl */}
        <Seg a={PP} b={PA} color={VIO} width={8} p={grow} />
        <Seg a={PP} b={PB} color={VIO} width={8} p={grow} />
        <Seg a={PA} b={aTop} color={VIO} width={8} p={ext} />
        <Seg a={PB} b={bTop} color={VIO} width={8} p={ext} />
        <Seg a={PP} b={aBot} color={VIO} width={8} p={ext} />
        <Seg a={PP} b={bBot} color={VIO} width={8} p={ext} />
        <Dot p={PA} r={13} opacity={ease(f, 80, 8)} />
        <Dot p={PB} r={13} opacity={ease(f, 80, 8)} />
        <Ring p={PA} color={AMB} opacity={ringO} />
        <Ring p={PB} color={AMB} opacity={ringO} />
        <Lbl p={M(-1, 0.9)} text="?" size={92} color={VIO} opacity={ease(f, l1 + 6, 14)} />
      </Main>
      <Text x={PX + 60} y={250} w={1100} size={88} weight={900} style={fadeUp(f, 6)}>
        Two beams.
      </Text>
      <Text x={PX + 60} y={360} w={1100} size={88} weight={900} color={GRN} style={fadeUp(f, 24)}>
        One bowl.
      </Text>
      <Text x={PX + 60} y={520} w={1100} size={60} weight={800} color={VIO} style={fadeUp(f, l1 + 8)}>
        How big is the triangle?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Main tan={1} tri={0}>
        <Dot p={PA} r={13} opacity={ease(f, at(scene, 1, 0.5), 8)} />
        <Dot p={PB} r={13} opacity={ease(f, at(scene, 1, 0.5), 8)} />
        <PLabel opacity={ease(f, at(scene, 0, 0.35), 10)} />
        <ABLabels opacity={ease(f, at(scene, 1, 0.55), 10)} />
      </Main>
      <div style={{ position: 'absolute', left: PX, top: 130, width: 1150, background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Two lines through <Mark on={at(scene, 0, 0.3)}><Tex tex="P(-1,-2)" size={48} /></Mark> are tangent to the parabola{' '}
        <Mark on={at(scene, 1, 0.2)}><Tex tex="y = x^2 + 2x + 3" size={48} /></Mark> at points A and B. What is the{' '}
        <Mark on={at(scene, 2, 0.2)}>area of triangle PAB</Mark>?
      </div>
      <ChoiceRow x={PX} y={560} lit={(i) => at(scene, 3, 0.1 + i * 0.16)} />
    </>
  );
};

/** Zoom lens on the touch point B: the line stays on one side of the curve. */
const Zoom: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const cx = 1130;
  const cy = 470;
  const R = 230;
  const U = 62;
  const Z = (x: number, y: number): Pt => [cx + (x - 1) * U, cy - (y - 6) * U];
  const o = ease(f, start, 14);
  const ln: Pt[] = [Z(-0.6, 4 * (-0.6 - 1) + 6), Z(2.6, 4 * (2.6 - 1) + 6)];
  return (
    <g opacity={o}>
      <defs>
        <clipPath id="laser-zoom">
          <circle cx={cx} cy={cy} r={R} />
        </clipPath>
      </defs>
      <line x1={PB[0]} y1={PB[1]} x2={cx - R + 24} y2={cy - 120} stroke={C.muted} strokeWidth={3} strokeDasharray="10 9" />
      <circle cx={cx} cy={cy} r={R} fill={C.card} stroke={C.ink} strokeWidth={8} />
      <g clipPath="url(#laser-zoom)">
        <path d={curvePath(Z, par, -0.6, 2.6)} fill="none" stroke={GRN} strokeWidth={12} />
        <line x1={ln[0][0]} y1={ln[0][1]} x2={ln[1][0]} y2={ln[1][1]} stroke={VIO} strokeWidth={4} />
        <circle cx={cx} cy={cy} r={14} fill={AMB} />
      </g>
    </g>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c2 = at(scene, 1, 0.5);
  return (
    <>
      <Main tan={1} tri={ease(f, c2, 14) * 0.9} triFill={0.1 * ease(f, c2, 14)}>
        <Dot p={PA} r={13} />
        <Dot p={PB} r={13} />
        <PLabel opacity={1} />
        <ABLabels opacity={1} />
        <Ring p={PB} color={OK} opacity={ease(f, 10, 10)} />
        <Zoom start={8} />
      </Main>
      <Tag y={740} x={900} start={at(scene, 0, 0.5)} color={OK}>touches once</Tag>
      <Tag y={115} start={at(scene, 1, 0.05)} color={VIO}>find A and B</Tag>
      <div style={{ position: 'absolute', left: 1030, top: 118, fontSize: 56, fontWeight: 900, color: C.muted, ...fadeUp(f, c2) }}>→</div>
      <Pill x={1120} y={115} color={GRN} style={{ ...fadeUp(f, c2), fontSize: 40, whiteSpace: 'nowrap' }}>
        <Tex tex={T`\text{area of } \triangle PAB`} size={44} color="#fff" />
      </Pill>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Main tan={1}>
        <Dot p={PA} r={13} />
        <Dot p={PB} r={13} />
        <PLabel opacity={1} />
        <ABLabels opacity={1} />
      </Main>
      <Text x={PX + 60} y={110} w={1100} size={46} weight={700} style={fadeUp(f, 6)}>
        Area of <Tex tex={T`\triangle PAB`} size={50} />: 4, 6, 8, 12 or 16?
      </Text>
      <Countdown scene={scene} seconds={5} x={1300} y={520} tick={TICK} />
    </>
  );
};

const Sol1Line: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // L0: a line pivots round P, slope ~2 → ~4.1 (it passes the grazing moment), then settles into two ghosts.
  const a0 = Math.atan(2);
  const a1 = Math.atan(4.1);
  const sweepA = at(scene, 0, 0.12);
  const sweepB = at(scene, 0, 0.72);
  const ang = interpolate(f, [sweepA, sweepB], [a0, a1], { ...clamp });
  const s = Math.tan(ang);
  const pv = ease(f, sweepA - 8, 8) * (1 - ease(f, sweepB + 4, 8));
  const ghost = ease(f, sweepB, 12);
  const [p1, p2] = lineSeg(s);
  const [g1a, g1b] = lineSeg(2);
  const [g2a, g2b] = lineSeg(4.1);
  const x1 = (4.1 - 2 - Math.sqrt(4.1 * 4.1 - 16)) / 2;
  const x2 = (4.1 - 2 + Math.sqrt(4.1 * 4.1 - 16)) / 2;
  return (
    <>
      <Main tan={0.14}>
        <Seg a={p1} b={p2} color={VIO} width={8} opacity={pv} />
        <Seg a={g1a} b={g1b} color={RED} width={6} opacity={ghost * 0.7} />
        <Seg a={g2a} b={g2b} color={AMB} width={6} opacity={ghost * 0.8} />
        <Dot p={M(x1, 4.1 * (x1 + 1) - 2)} r={11} color={AMB} opacity={ghost} />
        <Dot p={M(x2, 4.1 * (x2 + 1) - 2)} r={11} color={AMB} opacity={ghost} />
        <PLabel opacity={1} />
      </Main>
      <Tag y={130} start={at(scene, 0, 0.3)} color={VIO} size={38}>every line through P: slope m</Tag>
      <Eq y={235} start={at(scene, 1, 0.3)} tex={T`y = m(x+1) - 2`} />
      <Eq y={345} start={at(scene, 2, 0.3)} tex={T`x^2 + 2x + 3 = m(x+1) - 2`} />
      <div style={{ position: 'absolute', left: PX, top: 500, display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, sweepB + 14) }}>
        <svg width={70} height={20}><line x1={0} y1={10} x2={70} y2={10} stroke={AMB} strokeWidth={8} strokeLinecap="round" /></svg>
        <span style={{ fontSize: 44, fontWeight: 800, color: AMB }}>cuts the bowl twice</span>
      </div>
      <div style={{ position: 'absolute', left: PX, top: 580, display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, sweepB + 26) }}>
        <svg width={70} height={20}><line x1={0} y1={10} x2={70} y2={10} stroke={RED} strokeWidth={8} strokeLinecap="round" /></svg>
        <span style={{ fontSize: 44, fontWeight: 800, color: RED }}>misses it</span>
      </div>
    </>
  );
};

const Sol1Eq: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv = at(scene, 1, 0.05);
  const tp = at(scene, 2, 0.1);
  // the three right-hand terms travel to the left side
  const travel = (i: number) => {
    const p = ease(f, mv + i * 8, 30);
    return p;
  };
  const chips: [string, number, number][] = [
    [T`-mx`, 1040, 760],
    [T`-m`, 1170, 1050],
    [T`+2`, 1260, 1290],
  ];
  return (
    <>
      <Main tan={0.14 + 0.86 * ease(f, tp, 14)}>
        <PLabel opacity={1} />
      </Main>
      <Eq y={130} start={0} size={52} tex={T`x^2 + 2x + 3 = m(x+1) - 2`} out={at(scene, 0, 0.2)} />
      <Eq y={130} start={at(scene, 0, 0.2)} size={52} tex={T`x^2 + 2x + 3 = mx + m - 2`} />
      {chips.map(([tex, x0, x1], i) => {
        const p = travel(i);
        const o = ease(f, mv + i * 8, 6) * (1 - ease(f, mv + 38 + i * 8, 10));
        return (
          <div key={tex} style={{ position: 'absolute', left: x0 + (x1 - x0) * p, top: 130 + 130 * p, opacity: o, whiteSpace: 'nowrap' }}>
            <Tex tex={tex} size={54} color={AMB} />
          </div>
        );
      })}
      <Eq y={290} start={mv + 34} size={54} tex={T`x^2 + (2-m)x + (5-m) = 0`} />
      <div style={{ position: 'absolute', left: PX - 24, top: 268, width: 930, height: 112, border: `6px solid ${OK}`, borderRadius: 22, opacity: ease(f, tp, 12) }} />
      <Tag y={450} start={tp + 6} color={VIO} size={42}>one meeting point ⇒ double root</Tag>
    </>
  );
};

const Sol1Disc: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m4 = at(scene, 4, 0.2);
  return (
    <>
      <Main tan={0.3 + 0.7 * ease(f, m4 - 10, 14)}>
        <PLabel opacity={1} coords={false} />
        <Lbl p={[118, 205]} text="slope −4" color={VIO} size={48} opacity={ease(f, at(scene, 4, 0.55), 12)} />
        <Lbl p={[596, 205]} text="slope 4" color={VIO} size={48} opacity={ease(f, at(scene, 4, 0.4), 12)} />
      </Main>
      <Eq y={125} start={at(scene, 0, 0.1)} tex={T`b^2 - 4ac = 0`} />
      <Eq y={225} start={at(scene, 0, 0.5)} size={50} color={C.muted} tex={T`a = 1,\;\; b = 2-m,\;\; c = 5-m`} />
      <Eq y={330} start={at(scene, 1, 0.25)} tex={T`(2-m)^2 - 4(5-m) = 0`} />
      <Eq y={430} start={at(scene, 2, 0.3)} out={at(scene, 3, 0.0)} tex={T`m^2 - 4m + 4 - 20 + 4m = 0`} />
      <Eq y={430} start={at(scene, 3, 0.0)} tex={T`m^2 {\color{#ef4343}\cancel{-\,4m}} + 4 - 20 {\color{#ef4343}\cancel{+\,4m}} = 0`} />
      <Eq y={530} start={at(scene, 3, 0.6)} color={OK} tex={T`m^2 - 16 = 0`} />
      <Eq y={640} start={m4} size={60} color={VIO} tex={T`m = 4 \;\text{ or }\; m = -4`} />
    </>
  );
};

const Sol1Points: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bAt = at(scene, 2, 0.3);
  const aAt = at(scene, 4, 0.3);
  return (
    <>
      <Main tan={1}>
        <PLabel opacity={1} coords={false} />
        <Ring p={PB} color={AMB} opacity={ease(f, bAt, 10) * (1 - ease(f, bAt + 40, 10))} />
        <Ring p={PA} color={AMB} opacity={ease(f, aAt, 10) * (1 - ease(f, aAt + 40, 10))} />
        <Dot p={PB} r={14} opacity={ease(f, bAt, 8)} />
        <Dot p={PA} r={14} opacity={ease(f, aAt, 8)} />
        <Lbl p={[PB[0] + 112, PB[1] + 52]} text="B (1, 6)" size={48} opacity={ease(f, bAt, 10)} />
        <Lbl p={[PA[0] - 108, PA[1] + 52]} text="A (−3, 6)" size={48} opacity={ease(f, aAt, 10)} />
      </Main>
      <Eq y={125} start={at(scene, 0, 0.35)} tex={T`x = -\dfrac{b}{2a}`} />
      <Eq y={270} start={at(scene, 1, 0.2)} size={50} tex={T`m = 4:\;\; b = 2 - 4 = -2,\;\; x = \dfrac{2}{2} = 1`} />
      <Eq y={400} start={at(scene, 2, 0.15)} color={VIO} tex={T`y = 1 + 2 + 3 = 6`} />
      <Eq y={520} start={at(scene, 3, 0.2)} size={50} tex={T`m = -4:\;\; b = 2+4 = 6,\;\; x = \dfrac{-6}{2} = -3`} />
      <Eq y={650} start={at(scene, 4, 0.15)} color={VIO} tex={T`y = 9 - 6 + 3 = 6`} />
    </>
  );
};

const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chime = at(scene, 3, 0.85);
  const g1 = ease(f, at(scene, 0, 0.3), 12);
  const t3 = at(scene, 3, 0.0);
  const bracketAt = at(scene, 2, 0.05);
  const tri = ease(f, at(scene, 2, 0.6), 18);
  return (
    <>
      <Main tan={1} tri={0.9 * ease(f, at(scene, 1, 0.1), 14)} triFill={0.22 * tri}>
        <PLabel opacity={1} coords={false} />
        <Dot p={PA} r={14} />
        <Dot p={PB} r={14} />
        <ABLabels opacity={1} />
        {/* AB glows with a brace "4" under it */}
        <Seg a={PA} b={PB} color={AMB} width={15} opacity={g1 * (0.6 + 0.4 * Math.sin(f / 6) ** 2)} />
        <path d={`M ${PA[0]} ${PA[1] + 20} L ${PA[0]} ${PA[1] + 36} L ${PB[0]} ${PB[1] + 36} L ${PB[0]} ${PB[1] + 20}`} stroke={AMB} strokeWidth={6} fill="none" opacity={g1} strokeLinecap="round" />
        {/* dashed drop from (−1, 6) to P */}
        <Seg a={M(-1, 6)} b={PP} color={C.ink} width={5} dash="12 10" p={ease(f, at(scene, 1, 0.1), 18)} opacity={0.9} />
        <Lbl p={[(PA[0] + PB[0]) / 2, PA[1] + 70]} text="4" color={AMB} size={52} opacity={g1} />
        <Dot p={M(-1, 6)} r={8} opacity={ease(f, at(scene, 1, 0.1), 8)} />
        {/* height bracket split at the x-axis */}
        <Guide a={PB} x2={BX - 14} opacity={ease(f, bracketAt, 10)} />
        <Guide a={M(0, 0)} x2={BX - 14} opacity={ease(f, bracketAt, 10)} />
        <Guide a={PP} x2={BX - 14} opacity={ease(f, bracketAt, 10)} />
        <VB y1={PB[1]} y2={M(0, 0)[1]} color={AMB} label="6" opacity={ease(f, bracketAt, 12)} />
        <VB y1={M(0, 0)[1]} y2={PP[1]} color={AMB} label="2" opacity={ease(f, bracketAt + 6, 12)} />
      </Main>
      <Eq y={125} x={PB2} start={at(scene, 0, 0.35)} tex={T`AB = 1 - (-3) = 4`} />
      <Eq y={235} x={PB2} start={at(scene, 1, 0.5)} size={50} color={C.muted} out={at(scene, 2, 0.1)} tex={T`\text{height: } 6 \text{ down to } {-2}`} />
      <Eq y={235} x={PB2} start={at(scene, 2, 0.1)} tex={T`6 + 2 = 8`} color={AMB} opacity={1} />
      <Eq y={345} x={PB2} start={at(scene, 2, 0.55)} size={60} color={OK} tex={T`\dfrac{1}{2} \cdot 4 \cdot 8 = 16`} />
      <ChoiceRow x={PB2} y={600} hl={4} hlAt={t3 + 4} />
      <Pill x={PB2 + 800} y={365} color={OK} style={{ ...fadeUp(f, t3 + 2), fontSize: 60, whiteSpace: 'nowrap', padding: '12px 44px' }}>E · 16</Pill>
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Sol2Shift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vAt = at(scene, 2, 0.45);
  const uAt = at(scene, 3, 0.4);
  const cyTop = M(-1, 8.4);
  return (
    <>
      <Main tan={0.14}>
        <PLabel opacity={1} coords={false} />
        <Seg a={cyTop} b={M(-1, -2.8)} color={C.ink} width={4} dash="12 10" p={ease(f, at(scene, 2, 0.1), 20)} opacity={0.7} />
        <Dot p={PV} r={14} color={GRN} opacity={ease(f, vAt, 10)} />
        <Lbl p={[PV[0] + 90, PV[1] + 34]} text="V (−1, 2)" color={GRN} size={48} anchor="start" opacity={ease(f, vAt, 10)} />
        {/* u measured from the centre line */}
        <Seg a={M(-1, 5)} b={M(-1 + Math.sqrt(3), 5)} color={AMB} width={7} p={ease(f, uAt, 14)} />
        <Seg a={M(-1, 5)} b={M(-1 - Math.sqrt(3), 5)} color={AMB} width={7} p={ease(f, uAt + 6, 14)} />
        <Lbl p={[M(-1 + 0.85, 5)[0], M(0, 5)[1] - 30]} text="u" color={AMB} size={50} opacity={ease(f, uAt + 8, 10)} />
        <Lbl p={[M(-1 - 0.85, 5)[0], M(0, 5)[1] - 30]} text="u" color={AMB} size={50} opacity={ease(f, uAt + 14, 10)} />
      </Main>
      <Tag y={115} start={at(scene, 0, 0.4)} color={VIO}>complete the square</Tag>
      <Eq y={225} start={at(scene, 1, 0.25)} tex={T`x^2 + 2x + 3 = {\color{#0cc281}(x+1)^2 + 2}`} />
      <Eq y={335} start={at(scene, 2, 0.5)} color={GRN} tex={T`\text{vertex } V = (-1,\, 2)`} />
      <Eq y={445} start={at(scene, 3, 0.2)} color={AMB} tex={T`u = x + 1`} />
      <Eq y={555} start={at(scene, 4, 0.2)} color={GRN} tex={T`y = u^2 + 2`} />
      <Eq y={655} start={at(scene, 4, 0.55)} color={VIO} tex={T`y = mu - 2`} />
    </>
  );
};

const Sol2Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r3 = at(scene, 3, 0.1);
  const cy = M(-1, 8.4);
  const hy = M(0, 6)[1];
  return (
    <>
      <Main tan={0.5}>
        <PLabel opacity={1} coords={false} />
        <Seg a={cy} b={M(-1, -2.8)} color={C.ink} width={4} dash="12 10" opacity={0.6} />
        <Dot p={PV} r={13} color={GRN} />
        <Dot p={PA} r={13} opacity={ease(f, r3, 8)} />
        <Dot p={PB} r={13} opacity={ease(f, r3, 8)} />
        <Seg a={M(-1, 6)} b={PB} color={AMB} width={8} p={ease(f, r3 + 4, 16)} />
        <Seg a={M(-1, 6)} b={PA} color={AMB} width={8} p={ease(f, r3 + 4, 16)} />
        <Lbl p={[(PB[0] + 360) / 2, hy - 34]} text="2" color={AMB} size={50} opacity={ease(f, r3 + 12, 10)} />
        <Lbl p={[(PA[0] + 360) / 2, hy - 34]} text="2" color={AMB} size={50} opacity={ease(f, r3 + 12, 10)} />
        <ABLabels opacity={ease(f, r3 + 12, 10)} />
      </Main>
      <Eq y={120} start={at(scene, 0, 0.1)} size={50} color={C.muted} tex={T`u^2 + 2 = mu - 2`} />
      <Eq y={205} start={at(scene, 0, 0.5)} tex={T`u^2 - mu + {\color{#f59f0a}4} = 0`} />
      <Tag y={310} start={at(scene, 1, 0.3)} color={VIO} size={38}>one touch point ⇒ perfect square</Tag>
      <Eq y={400} start={at(scene, 2, 0.3)} size={50} tex={T`(u-2)^2 = u^2 - 4u + {\color{#f59f0a}4}`} />
      <Eq y={490} start={at(scene, 2, 0.6)} size={50} tex={T`(u+2)^2 = u^2 + 4u + {\color{#f59f0a}4}`} />
      <Eq y={595} start={r3 + 4} color={AMB} tex={T`u = 2 \;\text{ or }\; u = -2`} />
      <Eq y={700} start={at(scene, 4, 0.25)} color={OK} tex={T`y = 2^2 + 2 = 6`} />
    </>
  );
};

const Sol2Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b1 = at(scene, 0, 0.12);
  const b2 = at(scene, 0, 0.5);
  const ab = M(0, 6)[1];
  return (
    <>
      <Main tan={0.4} tri={0.0}>
        <Seg a={M(-1, 8.4)} b={M(-1, -2.8)} color={C.ink} width={4} dash="12 10" opacity={0.5} />
        <Dot p={PV} r={13} color={GRN} />
        <Dot p={PA} r={13} />
        <Dot p={PB} r={13} />
        <ABLabels opacity={1} />
        <PLabel opacity={1} coords={false} />
        <Guide a={PB} x2={BX - 14} opacity={ease(f, b2, 10)} />
        <Guide a={PV} x2={BX - 14} opacity={ease(f, b1, 10)} />
        <Guide a={PP} x2={BX - 14} opacity={ease(f, b1, 10)} />
        <VB y1={PP[1]} y2={PV[1]} color={GRN} label="4" opacity={ease(f, b1, 12)} />
        <VB y1={PV[1]} y2={ab} color={VIO} label="4" opacity={ease(f, b2, 12)} />
      </Main>
      <Eq y={130} x={PB2} start={at(scene, 0, 0.7)} color={OK} tex={T`4 + 4 = 8`} />
      <Tag y={270} x={PB2 - 80} start={at(scene, 1, 0.25)} color={VIO} size={36}>point k below the vertex ⇒ touch points k above</Tag>
      <div style={{ position: 'absolute', left: PB2 - 80, top: 410, display: 'flex', alignItems: 'center', gap: 20, fontSize: 46, fontWeight: 800, ...fadeUp(f, at(scene, 2, 0.35)) }}>
        <TickIcon /> use it when P is straight below V
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = M(0, 0)[1];
  const abY = PA[1];
  const l = (i: number, t = 0.15) => at(scene, i, t);
  const fo = (i: number, dur = 10) => 1 - ease(f, l(i, 0.0), dur);
  return (
    <>
      <Main tan={0.9} tri={0.7} triFill={0.08}>
        <PLabel opacity={1} coords={false} />
        <ABLabels opacity={1} />
        <Dot p={PA} r={13} />
        <Dot p={PB} r={13} />
        <Guide a={PB} x2={BX - 14} opacity={ease(f, l(0), 10)} />
        <Guide a={PP} x2={BX - 14} opacity={ease(f, l(0), 10)} />
        <Guide a={M(0, 0)} x2={BX - 14} opacity={ease(f, l(0), 10)} />
        {/* A: only the part below the x-axis */}
        <VB y1={x0} y2={PP[1]} color={RED} label="2" opacity={ease(f, l(0), 12) * fo(1)} />
        {/* D: only the part above */}
        <VB y1={abY} y2={x0} color={RED} label="6" opacity={ease(f, l(1), 12) * fo(2)} />
        {/* the true height */}
        <VB y1={abY} y2={PP[1]} color={OK} label="6 + 2 = 8" opacity={ease(f, l(2), 12) * fo(3)} />
        {/* C: from the vertex */}
        <path d={TriPath([PV, PA, PB])} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, l(3), 12) * fo(4)} />
        <Guide a={PV} x2={BX - 14} opacity={ease(f, l(3), 10) * fo(4)} />
        <VB y1={abY} y2={PV[1]} color={RED} label="4" opacity={ease(f, l(3), 12) * fo(4)} />
        {/* B: choice C's slip (height from the vertex) with the vertex misread at 3: 6 − 3 = 3 */}
        <Dot p={M(-1, 3)} r={14} color={RED} opacity={ease(f, l(4), 10) * fo(6)} />
        <Lbl p={[M(-1, 3)[0] + 26, M(-1, 3)[1] + 52]} text="vertex at 3?" color={RED} size={48} anchor="start" opacity={ease(f, l(4), 10) * fo(6)} />
        <Guide a={M(-1, 3)} x2={BX - 14} opacity={ease(f, l(5, 0.05), 10) * fo(6)} />
        <VB y1={abY} y2={M(-1, 3)[1]} color={RED} label="6 − 3 = 3" opacity={ease(f, l(5, 0.05), 12) * fo(6)} />
        {/* the real vertex */}
        <Dot p={PV} r={15} color={OK} opacity={ease(f, l(6), 10)} />
        <Ring p={PV} r={28} color={OK} opacity={ease(f, l(6), 10)} />
      </Main>
      <Card y={120} x={960} start={l(0)} label="Choice A" tex={T`\tfrac{1}{2}\cdot 4\cdot 2 = 4`} />
      <Card y={225} x={960} start={l(1)} label="Choice D" tex={T`\tfrac{1}{2}\cdot 4\cdot 6 = 12`} />
      <Card y={330} x={960} start={l(2)} label="True" ok tex={T`\tfrac{1}{2}\cdot 4\cdot 8 = 16`} />
      <Card y={435} x={960} start={l(3)} label="Choice C" tex={T`\tfrac{1}{2}\cdot 4\cdot 4 = 8`} />
      <Card y={540} x={960} start={l(4)} label="Choice B" tex={T`\tfrac{1}{2}\cdot 4\cdot 3 = 6`} />
      <Eq y={670} x={960} start={l(4, 0.0)} out={l(6, 0.1)} size={54} tex={T`y = x^2 + 2x {\color{#ef4343}+ 3}`} />
      <Eq y={670} x={960} start={l(6, 0.1)} size={54} color={OK} tex={T`y = (x+1)^2 + 2`} />
    </>
  );
};

// ---------- the variant: its own figure ----------
const MV: Mp = (x, y) => [140 + (x + 2) * 34, 108 + (14 - y) * 34];
const parV = (x: number) => x * x - 4 * x + 7;
const VP = MV(2, -6);
const VVx = MV(2, 3);
const VA = MV(-1, 12);
const VB2 = MV(5, 12);
const VX = 470; // bracket x in the variant figure
const VPX = 640; // right panel

const lineV = (s: number): [Pt, Pt] => {
  // through (2, -6), y from -7 to 14
  const xa = 2 + (-7 + 6) / s;
  const xb = 2 + (14 + 6) / s;
  const [lo, hi] = s > 0 ? [xa, xb] : [xb, xa];
  return [MV(lo, s * (lo - 2) - 6), MV(hi, s * (hi - 2) - 6)];
};

const VarFig: React.FC<{ tri?: number; solved?: number; children?: React.ReactNode }> = ({ tri = 0, solved = 0, children }) => (
  <Stage>
    <g stroke={C.muted} strokeWidth={3} opacity={0.55}>
      <line x1={MV(-2, 0)[0]} y1={MV(0, 0)[1]} x2={MV(6, 0)[0]} y2={MV(0, 0)[1]} />
      <line x1={MV(0, -7)[0]} y1={MV(0, -7)[1]} x2={MV(0, 13.4)[0]} y2={MV(0, 13.4)[1]} />
    </g>
    {tri > 0 && <path d={TriPath([VP, VA, VB2])} fill={VIO} opacity={0.2 * tri} />}
    {[6, -6].map((s) => {
      const [a, b] = lineV(s);
      return <Seg key={s} a={a} b={b} color={VIO} width={6} />;
    })}
    <path d={curvePath(MV, parV, -1.3, 5.3)} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" />
    <Dot p={VP} r={14} />
    <Lbl p={[VP[0] - 22, VP[1] + 4]} text="P" anchor="end" size={48} />
    {solved > 0 && (
      <>
        <Dot p={VA} r={11} opacity={solved} />
        <Dot p={VB2} r={11} opacity={solved} />
      </>
    )}
    {children}
  </Stage>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VarFig />
      <div style={{ position: 'absolute', left: VPX, top: 150, width: 1180, background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        Two lines through <Mark on={at(scene, 0, 0.35)}><Tex tex="P(2,-6)" size={48} /></Mark> are tangent to a parabola.{' '}
        <Mark on={at(scene, 1, 0.1)}><Tex tex="y = x^2 - 4x + 7" size={48} /></Mark>
        . What is the <Mark on={at(scene, 1, 0.6)}>area of triangle PAB</Mark>?
      </div>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VarFig />
      <Text x={VPX + 60} y={120} w={1100} size={46} weight={700} style={fadeUp(f, 6)}>
        <Tex tex={T`P(2,-6),\;\; y = x^2 - 4x + 7`} size={50} />
      </Text>
      <Countdown scene={scene} seconds={5} x={1300} y={540} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  const hy = MV(0, 12)[1];
  const vy = VVx[1];
  const x0 = MV(0, 0)[1];
  return (
    <>
      <VarFig tri={ease(f, L(5, 0.6), 16)} solved={ease(f, L(4, 0.5), 10)}>
        <Seg a={MV(2, 14.6)} b={MV(2, -7)} color={C.ink} width={3} dash="10 9" opacity={0.5 * ease(f, L(0), 10)} />
        <Dot p={VVx} r={13} color={GRN} opacity={ease(f, L(0, 0.5), 10)} />
        <Lbl p={[VVx[0] + 22, VVx[1] + 40]} text="V" color={GRN} size={48} anchor="start" opacity={ease(f, L(0, 0.5), 10)} />
        {/* the height-12 line and 9 + 9 */}
        <Seg a={[MV(-2, 12)[0], hy]} b={[MV(6, 12)[0], hy]} color={C.muted} width={3} dash="10 9" p={ease(f, L(1, 0.4), 16)} opacity={0.8} />
        <Guide a={VP} x2={VX - 14} opacity={ease(f, L(1), 10)} />
        <Guide a={VVx} x2={VX - 14} opacity={ease(f, L(1), 10)} />
        <Guide a={[0, hy]} x2={VX - 14} opacity={ease(f, L(1), 10)} />
        <VB x={VX} y1={VP[1]} y2={vy} color={GRN} label="9" opacity={ease(f, L(1, 0.1), 12) * (1 - ease(f, L(6, 0.0), 10))} />
        <VB x={VX} y1={vy} y2={hy} color={VIO} label="9" opacity={ease(f, L(1, 0.3), 12) * (1 - ease(f, L(6, 0.0), 10))} />
        <Lbl p={[VA[0] - 30, VA[1] + 4]} text="A" opacity={ease(f, L(4, 0.5), 10)} anchor="end" size={48} />
        <Lbl p={[VB2[0] + 30, VB2[1] + 4]} text="B" opacity={ease(f, L(4, 0.5), 10)} anchor="start" size={48} />
        <path d={`M ${VA[0]} ${hy + 18} L ${VA[0]} ${hy + 32} L ${VB2[0]} ${hy + 32} L ${VB2[0]} ${hy + 18}`} stroke={AMB} strokeWidth={5} fill="none" opacity={ease(f, L(5, 0.5), 10)} />
        <Lbl p={[(VA[0] + VB2[0]) / 2, hy + 62]} text="6" color={AMB} size={50} opacity={ease(f, L(5, 0.5), 10)} />
        <Guide a={[0, x0]} x2={VX - 14} opacity={ease(f, L(6), 10)} />
        <VB x={VX} y1={hy} y2={x0} color={AMB} label="12" opacity={ease(f, L(6, 0.15), 12)} />
        <VB x={VX} y1={x0} y2={VP[1]} color={AMB} label="6" opacity={ease(f, L(6, 0.25), 12)} />
      </VarFig>
      <Eq y={125} x={VPX} start={L(0, 0.2)} out={L(2, 0)} size={50} tex={T`x^2 - 4x + 7 = (x-2)^2 + 3`} />
      <Eq y={225} x={VPX} start={L(0, 0.55)} out={L(2, 0)} size={50} color={GRN} tex={T`V = (2,\, 3)`} />
      <Eq y={325} x={VPX} start={L(1, 0.35)} out={L(2, 0)} size={50} color={VIO} tex={T`3 + 9 = 12`} />
      <Eq y={120} x={VPX} start={L(2, 0.15)} size={50} color={AMB} tex={T`u = x - 2`} />
      <Eq y={205} x={VPX} start={L(2, 0.5)} size={50} tex={T`u^2 - mu + {\color{#f59f0a}9} = 0`} />
      <Eq y={290} x={VPX} start={L(3, 0.3)} size={50} tex={T`(u-3)^2 \;\text{ or }\; (u+3)^2`} />
      <Eq y={375} x={VPX} start={L(4, 0.3)} size={50} tex={T`x = 2 - 3 = -1,\;\; x = 2 + 3 = 5`} />
      <Eq y={465} x={VPX} start={L(5, 0.6)} size={50} color={AMB} tex={T`AB = 5 - (-1) = 6`} />
      <Eq y={555} x={VPX} start={L(6, 0.2)} size={52} color={AMB} tex={T`12 + 6 = 18`} />
      <Eq y={650} x={VPX} start={L(6, 0.55)} size={60} color={OK} tex={T`\dfrac{1}{2} \cdot 6 \cdot 18 = 54`} />
      <Answer x={1640} y={560} value="54" chime={CHIME} start={L(6, 0.93)} />
      <Confetti x={1640} y={560} start={L(6, 0.93)} seed={7} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s2 = at(scene, 1, 0.0);
  const c1 = fadeTo(f, s2, 0);
  const SM = (x: number, y: number): Pt => [1190 + (x + 5) * 38, 215 + (9 - y) * 38];
  const sP = SM(-1, -2);
  const sA = SM(-3, 6);
  const sB = SM(1, 6);
  const sl = (s: number): [Pt, Pt] => {
    const ya = -2.4;
    const yb = 8.2;
    return [SM(-1 + (ya + 2) / s, ya), SM(-1 + (yb + 2) / s, yb)];
  };
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 160, width: 1640, height: 600, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) }}>
        <div style={{ position: 'absolute', left: 70, top: 55, fontSize: 44, fontWeight: 900, color: GRN, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 140, width: 900, fontSize: 56, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, at(scene, 0, 0.1)), opacity: ease(f, at(scene, 0, 0.1), 14) * c1 }}>
          tangent ⇒ one meeting point ⇒ double root
        </div>
        <div style={{ position: 'absolute', left: 70, top: 140, width: 900, fontSize: 54, fontWeight: 900, lineHeight: 1.25, color: VIO, ...fadeUp(f, s2 + 4) }}>
          Measure the height all the way down to the point.
        </div>
      </div>
      <Stage>
        <g opacity={ease(f, 8, 14)}>
          <path d={TriPath([sP, sA, sB])} fill={VIO} opacity={0.2 * ease(f, s2 + 8, 14)} />
          {[4, -4].map((s) => {
            const [a, b] = sl(s);
            return <line key={s} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={VIO} strokeWidth={5} />;
          })}
          <path d={curvePath(SM, par, -3.3, 1.3)} fill="none" stroke={GRN} strokeWidth={7} />
          <circle cx={sP[0]} cy={sP[1]} r={12} fill={C.ink} />
          <circle cx={sA[0]} cy={sA[1]} r={9} fill={C.ink} />
          <circle cx={sB[0]} cy={sB[1]} r={9} fill={C.ink} />
          <line x1={sA[0]} y1={sA[1]} x2={sB[0]} y2={sB[1]} stroke={AMB} strokeWidth={6} opacity={ease(f, s2 + 8, 14)} />
          <line x1={SM(-1, 6)[0]} y1={sA[1]} x2={sP[0]} y2={sP[1]} stroke={C.ink} strokeWidth={4} strokeDasharray="10 8" opacity={ease(f, s2 + 14, 14)} />
          <VB x={SM(1, 0)[0] + 40} y1={sA[1]} y2={sP[1]} color={OK} label="8" opacity={ease(f, s2 + 24, 14)} size={50} />
        </g>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-line': Sol1Line,
  'sol1-eq': Sol1Eq,
  'sol1-disc': Sol1Disc,
  'sol1-points': Sol1Points,
  'sol1-area': Sol1Area,
  'sol2-shift': Sol2Shift,
  'sol2-square': Sol2Square,
  'sol2-mirror': Sol2Mirror,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the bowl, P below it, two beams grazing it, triangle PAB with a "?". No numbers, no answer.
export const Thumb: React.FC = () => {
  const m: Mp = (x, y) => [250 + (x + 1) * 62, 12 + (8.6 - y) * 54];
  const p = m(-1, -2);
  const a = m(-3, 6);
  const b = m(1, 6);
  const seg = (s: number): [Pt, Pt] => [m(-1 + (-2.8 + 2) / s, -2.8), m(-1 + (8.2 + 2) / s, 8.2)];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Only One', <span style={{ color: GRN }}>Touch?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <path d={TriPath([p, a, b])} fill={VIO} opacity={0.25} />
        {[4, -4].map((s) => {
          const [u, v] = seg(s);
          return <line key={s} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={VIO} strokeWidth={12} strokeLinecap="round" />;
        })}
        <path d={curvePath(m, par, -3.4, 1.4)} fill="none" stroke={GRN} strokeWidth={17} strokeLinecap="round" />
        <circle cx={p[0]} cy={p[1]} r={24} fill={C.ink} />
        <circle cx={a[0]} cy={a[1]} r={13} fill={C.ink} />
        <circle cx={b[0]} cy={b[1]} r={13} fill={C.ink} />
        <text x={m(-1, 0.6)[0]} y={m(-1, 0.6)[1] + 4} fill={VIO} fontFamily={NUNITO} fontWeight={900} fontSize={96} textAnchor="middle" dominantBaseline="middle">
          ?
        </text>
      </svg>
    </ThumbFrame>
  );
};
