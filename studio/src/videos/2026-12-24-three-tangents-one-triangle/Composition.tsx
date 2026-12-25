import { Sequence, Audio, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-three-tangents-one-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
void Sequence;
void Audio;

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const GRN = C.primary;
const RED = C.red;
const OK = C.green;
const PINK = '#e0509a';
const LC = [C.blue, C.amber, PINK]; // one fixed colour per tangent line
const PX = 960; // right panel

// ---------- the figure: maths plane, y up; the axes have different scales, so ticks/grid are always drawn ----------
type Mp = (x: number, y: number) => Pt;
type View = { x0: number; x1: number; y0: number; y1: number };
const BOX = { l: 100, r: 880, t: 110, b: 838 };
const mk = (v: View): Mp => (x, y) => [BOX.l + ((x - v.x0) / (v.x1 - v.x0)) * (BOX.r - BOX.l), BOX.t + ((v.y1 - y) / (v.y1 - v.y0)) * (BOX.b - BOX.t)];
const lv = (a: View, b: View, t: number): View => ({ x0: a.x0 + (b.x0 - a.x0) * t, x1: a.x1 + (b.x1 - a.x1) * t, y0: a.y0 + (b.y0 - a.y0) * t, y1: a.y1 + (b.y1 - a.y1) * t });
const WIDE: View = { x0: -1.8, x1: 3.4, y0: -4, y1: 10 };
const GAPV: View = { x0: -1.8, x1: 3.4, y0: -5.6, y1: 10 };
const ZOOM: View = { x0: -1.12, x1: 2.9, y0: -3.8, y1: 3.8 };
const VVIEW: View = { x0: -2.6, x1: 4.4, y0: -9, y1: 17 };

type D = { pts: number[]; ln: [number, number][]; cr: Pt[] };
const MAIN: D = { pts: [-1, 1, 3], ln: [[-2, -1], [2, -1], [6, -9]], cr: [[0, -1], [1, -3], [2, 3]] };
const VAR: D = { pts: [-2, 0, 4], ln: [[-4, -4], [0, 0], [8, -16]], cr: [[-1, 0], [2, 0], [1, -8]] };

const TriPath = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;
const curveD = (m: Mp, xa: number, xb: number) =>
  range(161).map((i) => {
    const x = xa + ((xb - xa) * i) / 160;
    return `${i ? 'L' : 'M'} ${m(x, x * x).join(' ')}`;
  }).join(' ');

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; p?: number; opacity?: number; dash?: string }> = ({ a, b, color, width = 7, p = 1, opacity = 1, dash }) =>
  p <= 0 || opacity <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} strokeDasharray={dash} />;

const Dot: React.FC<{ p: Pt; r?: number; color?: string; opacity?: number }> = ({ p, r = 14, color = C.ink, opacity = 1 }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={opacity} stroke={C.bg} strokeWidth={3} />;

/** Corner marker: a ring with a white centre (different from the round touch dots). */
const Corner: React.FC<{ p: Pt; opacity?: number; color?: string; r?: number }> = ({ p, opacity = 1, color = VIO, r = 22 }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="#fff" stroke={color} strokeWidth={7} opacity={opacity} />;

const Ring: React.FC<{ p: Pt; r?: number; color: string; opacity: number }> = ({ p, r = 28, color, opacity }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={6} opacity={opacity} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; p?: number; opacity?: number }> = ({ a, b, color, p = 1, opacity = 1 }) => {
  if (p <= 0 || opacity <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = 22;
  const hd: Pt[] = [e, [e[0] - h * Math.cos(ang - 0.45), e[1] - h * Math.sin(ang - 0.45)], [e[0] - h * Math.cos(ang + 0.45), e[1] - h * Math.sin(ang + 0.45)]];
  return (
    <g opacity={opacity}>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <path d={TriPath(hd)} fill={color} />
    </g>
  );
};

/** Vertical bracket at pixel x from y1 to y2, opening to the left; label to its right. */
const VB: React.FC<{ x: number; y1: number; y2: number; color: string; label?: string; opacity: number; size?: number }> = ({ x, y1, y2, color, label, opacity, size = 48 }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      <path d={`M ${x - 14} ${y1} L ${x} ${y1} L ${x} ${y2} L ${x - 14} ${y2}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {label && <Lbl p={[x + 22, (y1 + y2) / 2]} text={label} color={color} size={size} anchor="start" />}
    </g>
  );

const Fig: React.FC<{
  view: View;
  d?: D;
  curve?: number;
  lp?: number[];
  lw?: number[];
  lo?: number[];
  fill?: number;
  fillColor?: string;
  dots?: number[];
  nums?: boolean;
  ys?: number;
  under?: (m: Mp) => React.ReactNode;
  children?: (m: Mp) => React.ReactNode;
}> = ({ view, d = MAIN, curve = 1, lp = [1, 1, 1], lw = [8, 8, 8], lo = [1, 1, 1], fill = 0, fillColor = VIO, dots = [1, 1, 1], nums = true, ys = 2, under, children }) => {
  const m = mk(view);
  const xa = Math.ceil(view.x0);
  const xb = Math.floor(view.x1);
  const yTicks = range(Math.floor((view.y1 - view.y0) / ys) + 2).map((i) => Math.ceil(view.y0 / ys) * ys + i * ys).filter((y) => y < view.y1 - 0.04 * (view.y1 - view.y0) && y > view.y0 + 0.04 * (view.y1 - view.y0) && y !== 0);
  const ax = m(0, 0);
  return (
    <Stage>
      <defs>
        <clipPath id="ttclip">
          <rect x={BOX.l - 6} y={BOX.t - 6} width={BOX.r - BOX.l + 12} height={BOX.b - BOX.t + 12} />
        </clipPath>
      </defs>
      <rect x={BOX.l - 6} y={BOX.t - 6} width={BOX.r - BOX.l + 12} height={BOX.b - BOX.t + 12} rx={18} fill="#fff" stroke={C.line} strokeWidth={3} />
      <g clipPath="url(#ttclip)">
        <g stroke={C.line} strokeWidth={2}>
          {range(xb - xa + 1).map((i) => <line key={`gx${i}`} x1={m(xa + i, 0)[0]} y1={BOX.t} x2={m(xa + i, 0)[0]} y2={BOX.b} />)}
          {yTicks.map((y) => <line key={`gy${y}`} x1={BOX.l} y1={m(0, y)[1]} x2={BOX.r} y2={m(0, y)[1]} />)}
        </g>
        <g stroke={C.muted} strokeWidth={3} opacity={0.7}>
          <line x1={BOX.l} y1={ax[1]} x2={BOX.r} y2={ax[1]} />
          <line x1={ax[0]} y1={BOX.t} x2={ax[0]} y2={BOX.b} />
        </g>
        {under && under(m)}
        {fill > 0 && <path d={TriPath(d.cr.map((c) => m(c[0], c[1])))} fill={fillColor} opacity={fill} />}
        {d.ln.map(([s, b], i) => {
          const xs = view.x0 - 0.6;
          const xe = view.x1 + 0.6;
          return <Seg key={i} a={m(xs, s * xs + b)} b={m(xe, s * xe + b)} color={LC[i]} width={lw[i]} p={lp[i]} opacity={lo[i]} />;
        })}
        <path d={curveD(m, view.x0 - 0.2, view.x1 + 0.2)} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - curve} />
        {d.pts.map((t, i) => <Dot key={i} p={m(t, t * t)} color={LC[i]} opacity={dots[i]} />)}
      </g>
      {nums &&
        range(xb - xa + 1).map((i) => (xa + i === 0 ? null : <Lbl key={`tx${i}`} p={[m(xa + i, 0)[0], Math.min(ax[1] + 30, BOX.b - 20)]} text={`${xa + i}`.replace('-', '−')} size={30} color={C.muted} />))}
      {nums && yTicks.map((y) => <Lbl key={`ty${y}`} p={[Math.max(ax[0] - 14, BOX.l + 24), m(0, y)[1]]} text={`${y}`.replace('-', '−')} size={30} color={C.muted} anchor="end" />)}
      {children && children(m)}
    </Stage>
  );
};

// ---------- right-panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PX, size = 50, color = C.ink, out = INF }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, out, 10)) }}>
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

const Card: React.FC<{ y: number; start: number; label: string; tex: string; ok?: boolean; x?: number }> = ({ y, start, label, tex, ok = false, x = PX }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, background: C.card, border: `5px solid ${ok ? OK : RED}`, borderRadius: 24, padding: '6px 26px', whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <span style={{ fontSize: 36, fontWeight: 800, color: ok ? OK : RED, width: 150 }}>{label}</span>
      <Tex tex={tex} size={52} />
      {ok ? <TickIcon /> : <Cross />}
    </div>
  );
};

const CHOICE_VALUES = ['1', '2', '3', '4', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; lit: (i: number) => number }> = ({ x, y, lit }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICE_VALUES.map((v, i) => {
        const on = ease(f, lit(i), 8);
        const sc = 1 + 0.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - lit(i)) / 14)));
        return (
          <div key={v} style={{ background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', opacity: 0.4 + 0.6 * on, transform: `scale(${sc})` }}>
            <span style={{ color: C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

/** A table row: pair | average | product | corner. */
const COLS = [PX, PX + 250, PX + 480, PX + 700];
const TRow: React.FC<{ y: number; start: number; cells: string[]; color?: string }> = ({ y, start, cells, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <>
      {cells.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: COLS[i], top: y, whiteSpace: 'nowrap', ...fadeUp(f, start + i * 7) }}>
          <Tex tex={c} size={50} color={i === 3 ? VIO : color} />
        </div>
      ))}
    </>
  );
};
const THead: React.FC<{ y: number }> = ({ y }) => {
  const f = useCurrentFrame();
  return (
    <>
      {['pair', 'average', 'product', 'corner'].map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: COLS[i], top: y, fontSize: 34, fontWeight: 800, color: C.muted, ...fadeUp(f, 2) }}>
          {h}
        </div>
      ))}
    </>
  );
};

const TOUCH = (m: Mp, i: number, d: D = MAIN): Pt => m(d.pts[i], d.pts[i] * d.pts[i]);
const CROSS = (m: Mp, i: number, d: D = MAIN): Pt => m(d.cr[i][0], d.cr[i][1]);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = at(scene, 1, 0.1);
  const fillO = 0.13 + 0.2 * ease(f, at(scene, 0, 0.8), 16);
  return (
    <>
      <Fig view={WIDE} fill={fillO}>
        {(m) => (
          <>
            {range(3).map((i) => {
              const t0 = at(scene, 0, 0.12 + 0.2 * i);
              const o = ease(f, t0, 4) * (1 - ease(f, t0 + 8, 18));
              return <Ring key={i} p={TOUCH(m, i)} r={14 + 34 * ease(f, t0, 20)} color={LC[i]} opacity={o} />;
            })}
            <Lbl p={m(1, -0.4)} text="?" size={92} color={VIO} opacity={ease(f, q, 14)} />
          </>
        )}
      </Fig>
      <Text x={PX + 20} y={230} w={900} size={80} weight={900} style={fadeUp(f, 6)}>
        Three tangent lines.
      </Text>
      <Text x={PX + 20} y={340} w={900} size={80} weight={900} color={GRN} style={fadeUp(f, 24)}>
        One triangle.
      </Text>
      <Text x={PX + 20} y={500} w={900} size={60} weight={800} color={VIO} style={fadeUp(f, q + 4)}>
        How big is it?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = [0.28, 0.55, 0.8].map((t) => at(scene, 1, t));
  return (
    <>
      <Fig view={WIDE} curve={ease(f, 4, 50)} lp={sw.map((s) => ease(f, s, 22))} dots={sw.map((s) => ease(f, s, 8))} fill={0.22 * ease(f, at(scene, 2, 0.55), 16)}>
        {(m) => (
          <>
            {range(3).map((i) => (
              <line key={i} x1={m(MAIN.pts[i], 0)[0]} y1={m(MAIN.pts[i], 0)[1]} x2={TOUCH(m, i)[0]} y2={TOUCH(m, i)[1]} stroke={LC[i]} strokeWidth={4} strokeDasharray="9 8" opacity={ease(f, sw[i], 10)} />
            ))}
            <Lbl p={m(1, -0.4)} text="?" size={92} color={VIO} opacity={ease(f, at(scene, 2, 0.6), 14)} />
          </>
        )}
      </Fig>
      <div style={{ position: 'absolute', left: PX, top: 120, width: 900, background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 44, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Three lines are tangent to the parabola <Mark on={at(scene, 0, 0.4)}><Tex tex="y = x^2" size={46} /></Mark> at{' '}
        <Mark on={at(scene, 1, 0.3)}><Tex tex="x=-1,\ x=1,\ x=3" size={46} /></Mark>. The lines form a triangle. What is the{' '}
        <Mark on={at(scene, 2, 0.2)}>area of this triangle</Mark>?
      </div>
      <ChoiceRow x={PX} y={540} lit={(i) => at(scene, 3, 0.1 + i * 0.17)} />
      <Pill x={PX} y={700} color={GRN} style={{ ...fadeUp(f, at(scene, 4, 0.1)), fontSize: 46 }}>
        Hi, I'm Vantee.
      </Pill>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c2 = at(scene, 1, 0.05);
  const lens = ease(f, 6, 14) * (1 - ease(f, c2, 10));
  const cx = 1400;
  const cy = 420;
  const R = 200;
  const U = 110;
  const Z = (x: number, y: number): Pt => [cx + (x + 1) * U, cy - (y - 1) * U];
  const dn = ease(f, c2 + 4, 12);
  return (
    <>
      <Fig view={WIDE} fill={0.18 * ease(f, c2 + 12, 16)} dots={[1 - 0.65 * dn, 1 - 0.65 * dn, 1]}>
        {(m) => (
          <>
            <Ring p={m(-1, 1)} color={OK} opacity={ease(f, 10, 10) * (1 - dn)} />
            <line x1={m(-1, 1)[0]} y1={m(-1, 1)[1]} x2={cx - R + 10} y2={cy + 40} stroke={C.muted} strokeWidth={3} strokeDasharray="10 9" opacity={lens} />
            {range(3).map((i) => <Corner key={i} p={CROSS(m, i)} opacity={ease(f, c2 + 8 + i * 6, 10)} />)}
            <Lbl p={[CROSS(m, 2)[0] + 34, CROSS(m, 2)[1] + 44]} text="corner" color={VIO} anchor="start" opacity={ease(f, c2 + 16, 10)} />
            <Lbl p={[TOUCH(m, 2)[0] - 34, TOUCH(m, 2)[1] + 6]} text="touch point" color={GRN} anchor="end" opacity={ease(f, c2 + 20, 10)} />
          </>
        )}
      </Fig>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: lens }}>
        <defs>
          <clipPath id="tt-lens">
            <circle cx={cx} cy={cy} r={R} />
          </clipPath>
        </defs>
        <circle cx={cx} cy={cy} r={R} fill={C.card} stroke={C.ink} strokeWidth={8} />
        <g clipPath="url(#tt-lens)">
          <path d={curveD(Z, -2.8, 1.2)} fill="none" stroke={GRN} strokeWidth={11} />
          <line x1={Z(-2.4, 3.8)[0]} y1={Z(-2.4, 3.8)[1]} x2={Z(0.4, -1.8)[0]} y2={Z(0.4, -1.8)[1]} stroke={LC[0]} strokeWidth={6} />
          <circle cx={Z(-1, 1)[0]} cy={Z(-1, 1)[1]} r={14} fill={OK} />
        </g>
      </svg>
      <Tag y={660} x={1160} start={at(scene, 0, 0.5)} out={c2} color={OK}>touches once</Tag>
      <Tag y={130} start={c2 + 8} color={VIO}>corner: where two lines cross</Tag>
      <Tag y={240} start={c2 + 22} color={GRN}>touch point: line meets curve</Tag>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig view={WIDE} fill={0.2}>{(m) => <Lbl p={m(1, -0.4)} text="?" size={92} color={VIO} />}</Fig>
      <Text x={PX + 20} y={110} w={880} size={46} weight={700} style={fadeUp(f, 6)}>
        Area of the triangle: 1, 2, 3, 4 or 8?
      </Text>
      <Countdown scene={scene} seconds={5} x={1400} y={540} tick={TICK} />
    </>
  );
};

const gapY = (x: number) => x * x;
const Bar: React.FC<{ m: Mp; x: number; color: string; op: number; label?: string; lop?: number }> = ({ m, x, color, op, label, lop = 1 }) => {
  const a = m(x, -2 * x - 1);
  const b = m(x, gapY(x));
  return (
    <g opacity={op}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={9} strokeLinecap="round" />
      {label && <Lbl p={[b[0] + 22, b[1] + 38]} text={label} color={color} anchor="start" opacity={lop} />}
    </g>
  );
};

const Sol1Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  const mv = -1.75 + 0.75 * ease(f, L(1, 0.25), 70);
  return (
    <>
      <Fig view={GAPV} lp={[ease(f, 2, 24), 0, 0]} lo={[1, 0, 0]} dots={[ease(f, L(1, 0.1), 10), 0, 0]}>
        {(m) => (
          <>
            {[0, 1, 2].map((x, i) => <Bar key={x} m={m} x={x} color={LC[0]} op={ease(f, L(0, 0.3 + i * 0.2), 12)} label={['1', '4', '9'][i]} lop={ease(f, L(3, 0.45 + i * 0.15), 10)} />)}
            <Bar m={m} x={mv} color={LC[0]} op={ease(f, L(0, 0.15), 12) * (1 - ease(f, L(1, 0.97), 6))} />
            <>
              <line x1={m(-1, 1)[0]} y1={m(-1, 1)[1]} x2={m(-1.3, 3.4)[0]} y2={m(-1.3, 3.4)[1] + 20} stroke={LC[0]} strokeWidth={4} opacity={ease(f, L(1, 0.9), 10)} />
              <Lbl p={m(-1.7, 4.2)} text="gap = 0" color={LC[0]} anchor="start" opacity={ease(f, L(1, 0.9), 10)} />
            </>
          </>
        )}
      </Fig>
      <Eq y={130} start={L(0, 0.15)} tex={T`\text{gap} = \text{curve} - \text{line}`} />
      <Eq y={230} start={L(1, 0.5)} tex={T`\text{gap} = 0 \text{ at } x = -1`} color={LC[0]} />
      <Eq y={340} start={L(2, 0.2)} tex={T`\text{gap} = x^2 + \cdots`} />
      <Eq y={420} start={L(2, 0.6)} size={46} tex={T`\text{zero only at } x = -1`} color={LC[0]} />
      <Eq y={540} start={L(3, 0.35)} size={62} tex={T`\text{gap} = (x+1)^2`} color={OK} />
      <Text x={PX} y={650} w={880} size={40} weight={700} color={C.muted} style={fadeUp(f, L(3, 0.7))}>
        Bars at x = 0, 1, 2 read 1, 4, 9.
      </Text>
    </>
  );
};

const Sol1Lines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  const on = [0, L(2, 0.0), L(3, 0.0)];
  const hl = (i: number) => ease(f, on[i] + 2, 12);
  return (
    <>
      <Fig view={WIDE} lo={[1, 0.3 + 0.7 * hl(1), 0.3 + 0.7 * hl(2)]} lw={[8, 8 + 5 * hl(1) * (1 - ease(f, on[1] + 60, 20)), 8 + 5 * hl(2) * (1 - ease(f, on[2] + 60, 20))]}>
        {(m) => (
          <>
            <Lbl p={m(0.76, -3.4)} text="y = −2x − 1" color={LC[0]} size={44} anchor="end" opacity={ease(f, L(1, 0.7), 10)} />
            <Lbl p={m(1.98, 1.7)} text="y = 2x − 1" color={LC[1]} size={44} anchor="start" opacity={ease(f, L(2, 0.7), 10)} />
            <Lbl p={m(2.85, 9.4)} text="y = 6x − 9" color={LC[2]} size={48} anchor="end" opacity={ease(f, L(3, 0.7), 10)} />
          </>
        )}
      </Fig>
      <Eq y={125} start={L(0, 0.2)} tex={T`y = x^2 - (x+1)^2`} />
      <Eq y={215} start={L(1, 0.1)} tex={T`y = \cancel{x^2} - \cancel{x^2} - 2x - 1`} />
      <Eq y={305} start={L(1, 0.55)} color={LC[0]} tex={T`y = -2x - 1`} />
      <Eq y={450} start={L(2, 0.25)} color={LC[1]} tex={T`y = x^2 - (x-1)^2 = 2x - 1`} />
      <Eq y={580} start={L(3, 0.25)} color={LC[2]} tex={T`y = x^2 - (x-3)^2 = 6x - 9`} />
    </>
  );
};

const Sol1Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  const view = lv(WIDE, ZOOM, ease(f, L(0, 0.15), 60));
  const act = [[0, 1], [0, 2], [1, 2]];
  const lw = [0, 1, 2].map((k) => {
    let w = 8;
    act.forEach((a, j) => {
      if (a.includes(k)) w = Math.max(w, 8 + 7 * ease(f, L(j + 1, 0), 10) * (1 - ease(f, L(j + 2, 0), 10)));
    });
    return w;
  });
  const lo = [0, 1, 2].map((k) => {
    let o = 1;
    if (f >= L(1, 0)) o = 0.35;
    act.forEach((a, j) => {
      if (a.includes(k) && f >= L(j + 1, 0) && f < L(j + 2, 0)) o = 1;
    });
    if (f >= L(3, 0.95)) o = 1;
    return o;
  });
  return (
    <>
      <Fig view={view} lw={lw} lo={lo} nums>
        {(m) => (
          <>
            <Corner p={CROSS(m, 0)} opacity={ease(f, L(1, 0.5), 8)} />
            <Corner p={CROSS(m, 1)} opacity={ease(f, L(2, 0.5), 8)} />
            <Corner p={CROSS(m, 2)} opacity={ease(f, L(3, 0.5), 8)} />
            <Lbl p={[CROSS(m, 0)[0] - 34, CROSS(m, 0)[1] + 6]} text="(0, −1)" color={VIO} anchor="end" opacity={ease(f, L(1, 0.6), 10)} />
            <Lbl p={[CROSS(m, 1)[0] + 34, CROSS(m, 1)[1] + 8]} text="(1, −3)" color={VIO} anchor="start" opacity={ease(f, L(2, 0.6), 10)} />
            <Lbl p={[CROSS(m, 2)[0] + 34, CROSS(m, 2)[1] + 44]} text="(2, 3)" color={VIO} anchor="start" opacity={ease(f, L(3, 0.6), 10)} />
          </>
        )}
      </Fig>
      <Eq y={125} start={L(1, 0.1)} tex={T`-2x - 1 = 2x - 1`} />
      <Eq y={200} start={L(1, 0.5)} color={VIO} tex={T`x = 0,\; y = -1`} />
      <Eq y={300} start={L(2, 0.1)} tex={T`-2x - 1 = 6x - 9`} />
      <Eq y={375} start={L(2, 0.3)} tex={T`8 = 8x`} />
      <Eq y={450} start={L(2, 0.5)} color={VIO} tex={T`x = 1,\; y = -2(1) - 1 = -3`} />
      <Eq y={550} start={L(3, 0.1)} tex={T`2x - 1 = 6x - 9`} />
      <Eq y={625} start={L(3, 0.3)} tex={T`8 = 4x`} />
      <Eq y={700} start={L(3, 0.5)} color={VIO} tex={T`x = 2,\; y = 3`} />
    </>
  );
};

const Sol1Slice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  const left = [MAIN.cr[0], [1, 1], MAIN.cr[1]] as Pt[];
  const right = [[1, 1], MAIN.cr[2], MAIN.cr[1]] as Pt[];
  const lOn = ease(f, L(3, 0.0), 12) * (1 - 0.65 * ease(f, L(3, 0.5), 10)) + 0.65 * ease(f, L(4, 0.0), 10);
  const rOn = ease(f, L(3, 0.5), 12);
  const END = at(scene, 4, 0.93);
  return (
    <>
      <Fig view={ZOOM} fill={0.1} under={(m) => (
        <>
          <path d={TriPath(left.map((p) => m(p[0], p[1])))} fill={OK} opacity={0.42 * lOn} />
          <path d={TriPath(right.map((p) => m(p[0], p[1])))} fill={VIO} opacity={0.5 * rOn} />
        </>
      )}>
        {(m) => (
          <>
            <Seg a={m(1, 3.8)} b={m(1, -3.8)} color={C.ink} width={4} dash="12 9" p={ease(f, L(0, 0.1), 30)} opacity={0.8} />
            <Lbl p={[m(1, 3.8)[0] - 14, m(1, 3.8)[1] + 28]} text="x = 1" size={40} anchor="end" opacity={ease(f, L(0, 0.5), 10)} />
            <Ring p={m(1, 1)} color={OK} opacity={ease(f, L(1, 0.3), 10)} />
            <Lbl p={[m(1, 1)[0] - 38, m(1, 1)[1] - 44]} text="(1, 1)" color={OK} size={44} anchor="end" opacity={ease(f, L(1, 0.4), 10)} />
            <Ring p={m(1, -3)} color={OK} opacity={ease(f, L(2, 0.2), 10)} />
            <VB x={m(1, 0)[0] + 70} y1={m(1, 1)[1]} y2={m(1, -3)[1]} color={OK} label="4" opacity={ease(f, L(2, 0.5), 12)} size={56} />
            {/* left piece: the arm from (0,-1) to the slice */}
            <Seg a={m(0, -1)} b={m(1, -1)} color={OK} width={8} p={ease(f, L(3, 0.2), 14)} />
            <Lbl p={[(m(0, -1)[0] + m(1, -1)[0]) / 2, m(0, -1)[1] + 34]} text="1" color={OK} size={50} opacity={ease(f, L(3, 0.3), 10)} />
            {/* right piece: the arm from (2,3), the slice's line extended up to y = 3 */}
            <Seg a={m(1, 1)} b={m(1, 3)} color={C.ink} width={5} dash="10 8" p={ease(f, L(3, 0.55), 14)} opacity={0.7} />
            <Lbl p={[m(1, 3)[0] - 18, m(1, 3)[1] - 2]} text="extend" size={34} color={C.muted} anchor="end" opacity={ease(f, L(3, 0.6), 10)} />
            <Seg a={m(2, 3)} b={m(1, 3)} color={VIO} width={8} p={ease(f, L(3, 0.7), 14)} />
            <Lbl p={[(m(2, 3)[0] + m(1, 3)[0]) / 2, m(2, 3)[1] - 34]} text="1" color={VIO} size={50} opacity={ease(f, L(3, 0.78), 10)} />
          </>
        )}
      </Fig>
      <Eq y={125} start={L(0, 0.3)} tex={T`x = 1`} />
      <Eq y={210} start={L(1, 0.3)} color={LC[1]} tex={T`2(1) - 1 = 1`} />
      <Eq y={300} start={L(2, 0.5)} color={OK} tex={T`\text{slice} = 1 - (-3) = 4`} />
      <Eq y={410} start={L(3, 0.2)} color={OK} tex={T`\tfrac{1}{2} \cdot 4 \cdot 1 = 2`} />
      <Eq y={500} start={L(3, 0.75)} color={VIO} tex={T`\tfrac{1}{2} \cdot 4 \cdot 1 = 2`} />
      <Eq y={610} start={L(4, 0.1)} size={62} tex={T`2 + 2 = 4`} />
      <Answer x={1660} y={700} value="4" chime={CHIME} start={END} />
      <Confetti x={1660} y={700} start={END} seed={5} />
      <Tag y={760} x={PX} start={END} color={OK}>Choice D</Tag>
    </>
  );
};

const Sol2Average: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  return (
    <>
      <Fig view={WIDE} lo={[1, 0, 1]} dots={[1, 0, 1]} nums={false}>
        {(m) => (
          <>
            <Lbl p={[m(-1, 0)[0], m(-1, 0)[1] + 44]} text="p" color={LC[0]} size={52} opacity={ease(f, L(0, 0.6), 10)} />
            <Lbl p={[m(3, 0)[0], m(3, 0)[1] + 44]} text="q" color={LC[2]} size={52} opacity={ease(f, L(0, 0.75), 10)} />
            <line x1={m(1, -3)[0]} y1={m(1, -3)[1]} x2={m(1, 1)[0]} y2={m(1, 1)[1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" opacity={ease(f, L(1, 0.35), 12)} />
            <Corner p={m(1, -3)} opacity={ease(f, L(1, 0.2), 10)} />
            <Lbl p={[m(1, -1)[0] + 24, m(1, -1)[1]]} text="gap" color={VIO} size={44} anchor="start" opacity={ease(f, L(1, 0.5), 10)} />
            {[-1, 3].map((t) => <line key={t} x1={m(t, 0)[0]} y1={m(t, 0)[1]} x2={m(t, -3.4)[0]} y2={m(t, -3.4)[1]} stroke={C.muted} strokeWidth={3} strokeDasharray="9 8" opacity={ease(f, L(2, 0.3), 10)} />)}
            <Arrow a={m(1, -3.4)} b={m(-1, -3.4)} color={VIO} p={ease(f, L(2, 0.45), 16)} />
            <Arrow a={m(1, -3.4)} b={m(3, -3.4)} color={VIO} p={ease(f, L(2, 0.45), 16)} />
            <Ring p={m(1, 0)} r={16} color={OK} opacity={ease(f, L(3, 0.5), 10)} />
          </>
        )}
      </Fig>
      <Eq y={125} start={L(0, 0.3)} size={46} tex={T`\text{tangents at } x = p \text{ and } x = q`} />
      <Eq y={230} start={L(1, 0.3)} size={50} tex={T`\text{gap for line } p = \text{gap for line } q`} color={VIO} />
      <Eq y={340} start={L(2, 0.3)} tex={T`(x-p)^2 = (x-q)^2`} />
      <Eq y={440} start={L(3, 0.3)} size={64} color={OK} tex={T`x = \dfrac{p+q}{2}`} />
      <Tag y={640} start={L(3, 0.6)} color={C.muted} size={36}>p ≠ q: two different tangents</Tag>
    </>
  );
};

const Sol2Product: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  return (
    <>
      <Fig view={WIDE} lo={[1, 0, 1]} dots={[1, 0, 1]} nums={false}>
        {(m) => (
          <>
            <Lbl p={[m(-1, 0)[0], m(-1, 0)[1] + 44]} text="p" color={LC[0]} size={52} />
            <Lbl p={[m(3, 0)[0], m(3, 0)[1] + 44]} text="q" color={LC[2]} size={52} />
            <line x1={m(1, -3)[0]} y1={m(1, -3)[1]} x2={m(1, 1)[0]} y2={m(1, 1)[1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
            <Corner p={m(1, -3)} />
            <Lbl p={[m(1, -3)[0] + 34, m(1, -3)[1] + 6]} text="height?" color={VIO} size={42} anchor="start" opacity={ease(f, L(0, 0.2), 10)} />
          </>
        )}
      </Fig>
      <Eq y={125} start={L(0, 0.3)} size={46} tex={T`\text{height} = x^2 - (x-p)^2`} />
      <Eq y={215} start={L(1, 0.3)} size={46} tex={T`= 2px - p^2`} />
      <Eq y={315} start={L(2, 0.1)} size={46} tex={T`2x = p + q`} />
      <Eq y={400} start={L(2, 0.4)} size={46} tex={T`p(p+q) - p^2`} />
      <Eq y={485} start={L(2, 0.7)} size={46} color={OK} tex={T`= \cancel{p^2} + pq - \cancel{p^2} = pq`} />
      <div style={{ position: 'absolute', left: PX, top: 560, width: 860, height: 280, background: C.card, border: `5px solid ${OK}`, borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, L(3, 0.35)) }}>
        <div style={{ position: 'absolute', left: 36, top: 22, fontSize: 38, fontWeight: 800 }}>Tangents at p and q cross at</div>
        <div style={{ position: 'absolute', left: 150, top: 76 }}>
          <Tex tex={T`\left(\dfrac{p+q}{2},\; pq\right)`} size={60} color={OK} />
        </div>
        <Pill x={560} y={-28} color={VIO} style={{ fontSize: 34, whiteSpace: 'nowrap' }}>for y = x²</Pill>
      </div>
    </>
  );
};

const Sol2Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  return (
    <>
      <Fig view={WIDE} fill={0.18}>
        {(m) => (
          <>
            {range(3).map((i) => {
              const t0 = L(i, 0.6);
              return (
                <g key={i}>
                  <Corner p={CROSS(m, i)} />
                  <Ring p={CROSS(m, i)} r={22 + 26 * ease(f, t0, 18)} color={VIO} opacity={ease(f, t0, 4) * (1 - ease(f, t0 + 6, 18))} />
                </g>
              );
            })}
          </>
        )}
      </Fig>
      <THead y={110} />
      <TRow y={190} start={L(0, 0.05)} cells={[T`-1,\ 1`, '0', '-1', '(0,-1)']} />
      <TRow y={290} start={L(1, 0.05)} cells={[T`-1,\ 3`, '1', '-3', '(1,-3)']} />
      <TRow y={390} start={L(2, 0.05)} cells={[T`1,\ 3`, '2', '3', '(2,3)']} />
      <Tag y={540} start={L(2, 0.7)} color={OK} size={38}>the same three corners</Tag>
    </>
  );
};

const Sol2Box: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  const tris: { p: Pt[]; at: number; label: string; tex: string }[] = [
    { p: [[0, -1], [0, 3], [2, 3]], at: L(1, 0.1), label: '4', tex: T`\tfrac{1}{2} \cdot 2 \cdot 4 = 4` },
    { p: [[0, -1], [0, -3], [1, -3]], at: L(1, 0.4), label: '1', tex: T`\tfrac{1}{2} \cdot 1 \cdot 2 = 1` },
    { p: [[1, -3], [2, -3], [2, 3]], at: L(1, 0.7), label: '3', tex: T`\tfrac{1}{2} \cdot 1 \cdot 6 = 3` },
  ];
  const lab: Pt[] = [[0.62, 2.05], [0.3, -2.45], [1.7, -2.4]];
  return (
    <>
      <Fig view={ZOOM} fill={0.2}>
        {(m) => (
          <>
            <path d={TriPath([m(0, 3), m(2, 3), m(2, -3), m(0, -3)])} fill="none" stroke={C.ink} strokeWidth={6} strokeDasharray="14 9" opacity={ease(f, L(0, 0.3), 16)} />
            <Lbl p={m(1, 3.45)} text="2" size={50} opacity={ease(f, L(0, 0.4), 10)} />
            <Lbl p={[m(0, 0)[0] - 34, m(0, 0)[1]]} text="6" size={50} anchor="end" opacity={ease(f, L(0, 0.5), 10)} />
            {tris.map((t, i) => (
              <g key={i}>
                <path d={TriPath(t.p.map((p) => m(p[0], p[1])))} fill={RED} opacity={0.28 * ease(f, t.at, 12)} stroke={RED} strokeWidth={4} strokeOpacity={ease(f, t.at, 12)} />
                <Lbl p={m(lab[i][0], lab[i][1])} text={t.label} color={RED} size={54} opacity={ease(f, t.at + 6, 10)} />
              </g>
            ))}
            {range(3).map((i) => <Corner key={i} p={CROSS(m, i)} r={16} />)}
          </>
        )}
      </Fig>
      <Eq y={115} start={L(0, 0.4)} size={52} tex={T`2 \times 6 = 12`} />
      {tris.map((t, i) => <Eq key={i} y={215 + i * 85} start={t.at + 6} size={48} color={RED} tex={t.tex} />)}
      <Eq y={480} start={L(1, 0.85)} size={52} tex={T`4 + 1 + 3 = 8`} color={RED} />
      <Eq y={575} start={L(2, 0.2)} size={62} color={OK} tex={T`12 - 8 = 4`} />
      <div style={{ position: 'absolute', left: PX + 380, top: 588, opacity: ease(f, L(2, 0.55), 10) }}>
        <TickIcon />
      </div>
      <Tag y={700} start={L(3, 0.45)} color={VIO} size={38}>y = x² + touch points known</Tag>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0.15) => at(scene, i, t);
  const fo = (i: number) => 1 - ease(f, l(i, 0.0), 10);
  const touchTri = [MAIN.pts[0], MAIN.pts[1], MAIN.pts[2]];
  return (
    <>
      <Fig view={WIDE} fill={0.1} lo={[0.8, 0.8, 0.8]}>
        {(m) => {
          const slice = (y1: number, y2: number, o: number, label: string) => (
            <g opacity={o}>
              <line x1={m(1, y1)[0]} y1={m(1, y1)[1]} x2={m(1, y2)[0]} y2={m(1, y2)[1]} stroke={RED} strokeWidth={11} strokeLinecap="round" />
              <Lbl p={[m(1, (y1 + y2) / 2)[0] + 22, m(1, (y1 + y2) / 2)[1]]} text={label} color={RED} size={44} anchor="start" />
            </g>
          );
          return (
            <>
              {range(3).map((i) => <Corner key={i} p={CROSS(m, i)} r={16} />)}
              {slice(1, -3, ease(f, l(0), 12) * fo(1), '4')}
              <path d={TriPath(touchTri.map((t) => m(t, t * t)))} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, l(1), 14) * fo(2)} />
              <Lbl p={m(-1.0, 6.6)} text="touch points ≠ corners" color={RED} size={36} anchor="start" opacity={ease(f, l(1, 0.5), 12) * fo(2)} />
              <path d={TriPath([m(0, -1), m(1, 1), m(1, -3)])} fill={RED} opacity={0.3 * ease(f, l(2), 12) * fo(3)} />
              {slice(1, 0, ease(f, l(3), 12) * fo(4), '')}
              {slice(0, -3, ease(f, l(4), 12), '')}
              <Lbl p={[m(1, 0.5)[0] + 22, m(1, 0.5)[1]]} text="1" color={RED} size={44} anchor="start" opacity={ease(f, l(3), 12)} />
              <Lbl p={[m(1, -1.5)[0] + 22, m(1, -1.5)[1]]} text="3" color={RED} size={44} anchor="start" opacity={ease(f, l(4), 12)} />
              <Seg a={m(0, -3.55)} b={m(2, -3.55)} color={C.ink} width={6} p={ease(f, l(3), 14)} />
              <Lbl p={[m(2, -3.55)[0] + 16, m(2, -3.55)[1]]} text="2 wide" size={34} color={C.ink} opacity={ease(f, l(3, 0.4), 10)} anchor="start" />
            </>
          );
        }}
      </Fig>
      <Card y={120} start={l(0)} label="Choice E" tex={T`4 \times 2 = 8`} />
      <Card y={225} start={l(1)} label="Also E" tex={T`\tfrac{1}{2} \cdot 2 \cdot 8 = 8`} />
      <Card y={330} start={l(2)} label="Choice B" tex={T`\tfrac{1}{2} \cdot 4 \cdot 1 = 2`} />
      <Card y={435} start={l(3)} label="Choice A" tex={T`\tfrac{1}{2} \cdot 1 \cdot 2 = 1`} />
      <Card y={540} start={l(4)} label="Choice C" tex={T`\tfrac{1}{2} \cdot 3 \cdot 2 = 3`} />
      <Eq y={665} start={l(4, 0.6)} size={52} color={OK} tex={T`1 + 3 = 4 \text{ long},\; \tfrac{1}{2} \cdot 4 \cdot 2 = 4`} />
    </>
  );
};

// ---------- the variant ----------
const VarFig: React.FC<{ show?: boolean; children?: (m: Mp) => React.ReactNode }> = ({ show = false, children }) => (
  <Fig view={VVIEW} d={VAR} ys={4} fill={0.2} nums>
    {(m) => (
      <>
        <Lbl p={m(2.05, -3)} text="touches at 0" color={LC[1]} size={40} anchor="start" />
        {!show && <Lbl p={m(0.67, -3.5)} text="?" size={80} color={VIO} />}
        {children && children(m)}
      </>
    )}
  </Fig>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VarFig />
      <Text x={PX + 20} y={150} w={880} size={56} weight={900} style={fadeUp(f, 6)}>
        <Tex tex={T`y = x^2`} size={60} />
      </Text>
      <Text x={PX + 20} y={260} w={880} size={50} weight={800} color={VIO} style={fadeUp(f, at(scene, 1, 0.05))}>
        <Tex tex={T`\text{tangent at } x = -2,\ 0,\ 4`} size={52} color={VIO} />
      </Text>
      <Text x={PX + 20} y={380} w={880} size={50} weight={800} style={fadeUp(f, at(scene, 1, 0.55))}>
        Area of the triangle?
      </Text>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VarFig />
      <Text x={PX + 20} y={110} w={880} size={46} weight={700} style={fadeUp(f, 6)}>
        <Tex tex={T`y = x^2,\ \text{tangent at } x = -2,\ 0,\ 4`} size={46} />
      </Text>
      <Countdown scene={scene} seconds={5} x={1400} y={540} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  const END = at(scene, 4, 0.93);
  const cl: [string, number, Pt][] = [['(−1, 0)', 0, [-1, 0]], ['(2, 0)', 1, [2, 0]], ['(1, −8)', 2, [1, -8]]];
  return (
    <>
      <VarFig show>
        {(m) => (
          <>
            {range(3).map((i) => <Corner key={i} p={CROSS(m, i, VAR)} opacity={ease(f, L(i, 0.5), 8)} />)}
            {cl.map(([t, i, p]) => (
              <Lbl key={t} p={[m(p[0], p[1])[0] + (i === 0 ? -34 : i === 1 ? 34 : 34), m(p[0], p[1])[1] + (i === 2 ? 8 : -34)]} text={t} color={VIO} size={44} anchor={i === 0 ? 'end' : 'start'} opacity={ease(f, L(i, 0.6), 10)} />
            ))}
            <path d={`M ${m(-1, 0)[0]} ${m(0, -0.9)[1]} L ${m(-1, 0)[0]} ${m(0, -1.5)[1]} L ${m(2, 0)[0]} ${m(0, -1.5)[1]} L ${m(2, 0)[0]} ${m(0, -0.9)[1]}`} stroke={OK} strokeWidth={5} fill="none" opacity={ease(f, L(3, 0.2), 12)} />
            <Lbl p={[(m(-1, 0)[0] + m(2, 0)[0]) / 2, m(0, -2.9)[1]]} text="3" color={OK} size={50} opacity={ease(f, L(3, 0.3), 10)} />
            <Seg a={m(1, 0)} b={m(1, -8)} color={OK} width={7} dash="12 9" p={ease(f, L(3, 0.5), 18)} />
            <Lbl p={[m(1, -2.9)[0] + 18, m(1, -2.9)[1]]} text="8" color={OK} size={50} anchor="start" opacity={ease(f, L(3, 0.8), 10)} />
          </>
        )}
      </VarFig>
      <THead y={110} />
      <TRow y={185} start={L(0, 0.1)} cells={[T`-2,\ 0`, '-1', '0', '(-1,0)']} />
      <TRow y={275} start={L(1, 0.1)} cells={[T`0,\ 4`, '2', '0', '(2,0)']} />
      <TRow y={365} start={L(2, 0.1)} cells={[T`-2,\ 4`, '1', '-8', '(1,-8)']} />
      <Eq y={490} start={L(3, 0.3)} size={46} tex={T`\text{base} = 2 - (-1) = 3`} color={OK} />
      <Eq y={565} start={L(3, 0.7)} size={46} tex={T`\text{height} = 0 - (-8) = 8`} color={OK} />
      <Eq y={690} start={L(4, 0.1)} size={62} tex={T`\tfrac{1}{2} \cdot 3 \cdot 8 = 12`} />
      <Answer x={1700} y={720} value="12" chime={CHIME} start={END} />
      <Confetti x={1700} y={720} start={END} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  return (
    <>
      <Fig view={WIDE} fill={0.2}>
        {(m) => <>{range(3).map((i) => <Corner key={i} p={CROSS(m, i)} r={16} />)}</>}
      </Fig>
      <div style={{ position: 'absolute', left: PX, top: 130, width: 880, height: 600, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) }}>
        <div style={{ position: 'absolute', left: 50, top: 40, fontSize: 44, fontWeight: 900, color: GRN, ...fadeUp(f, 4) }}>The big idea</div>
        <Pill x={560} y={38} color={VIO} style={{ fontSize: 36, whiteSpace: 'nowrap', ...fadeUp(f, 6) }}>for y = x²</Pill>
        <div style={{ position: 'absolute', left: 50, top: 150, fontSize: 46, fontWeight: 800, color: C.muted, ...fadeUp(f, L(0, 0.1)) }}>average</div>
        <div style={{ position: 'absolute', left: 280, top: 140, ...fadeUp(f, L(0, 0.2)) }}>
          <Tex tex={T`x = \dfrac{p+q}{2}`} size={64} />
        </div>
        <div style={{ position: 'absolute', left: 50, top: 340, fontSize: 46, fontWeight: 800, color: C.muted, ...fadeUp(f, L(1, 0.1)) }}>product</div>
        <div style={{ position: 'absolute', left: 280, top: 330, ...fadeUp(f, L(1, 0.2)) }}>
          <Tex tex={T`y = pq`} size={64} color={OK} />
        </div>
        <div style={{ position: 'absolute', left: 50, top: 500, fontSize: 38, fontWeight: 700, color: C.ink, ...fadeUp(f, L(1, 0.6)) }}>Find the corners, then the area.</div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-gap': Sol1Gap,
  'sol1-lines': Sol1Lines,
  'sol1-corners': Sol1Corners,
  'sol1-slice': Sol1Slice,
  'sol2-average': Sol2Average,
  'sol2-product': Sol2Product,
  'sol2-corners': Sol2Corners,
  'sol2-box': Sol2Box,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the curve, three tangents, the bright triangle with a "?". No coordinates, no equations, no answer.
export const Thumb: React.FC = () => {
  const m: Mp = (x, y) => [30 + (x + 1.8) * 120, 8 + (10 - y) * 45];
  const xs = -1.8;
  const xe = 3.4;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>How</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Big?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <path d={TriPath(MAIN.cr.map((c) => m(c[0], c[1])))} fill={VIO} opacity={0.5} />
        {MAIN.ln.map(([s, b], i) => (
          <line key={i} x1={m(xs, s * xs + b)[0]} y1={m(xs, s * xs + b)[1]} x2={m(xe, s * xe + b)[0]} y2={m(xe, s * xe + b)[1]} stroke={LC[i]} strokeWidth={12} strokeLinecap="round" />
        ))}
        <path d={curveD(m, -1.8, 3.1)} fill="none" stroke={GRN} strokeWidth={17} strokeLinecap="round" />
        {MAIN.pts.map((t, i) => <circle key={i} cx={m(t, t * t)[0]} cy={m(t, t * t)[1]} r={16} fill={LC[i]} stroke="#fff" strokeWidth={4} />)}
        <text x={m(1, -1.1)[0]} y={m(1, -1.1)[1] + 4} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={96} textAnchor="middle" dominantBaseline="middle" stroke={VIO} strokeWidth={8} paintOrder="stroke">
          ?
        </text>
      </svg>
    </ThumbFrame>
  );
};
