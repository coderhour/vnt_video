import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { interpolate } from 'remotion';

export const SLUG = '2026-12-25-swing-line-smallest-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ------------------------------------------------------------------ colours
const INK = '#333333';
const BLUE = '#3b82f6';
const ORG = '#f59e0b';
const GRN = '#0cc281';
const PUR = '#7b61ff';
const RED = '#ef4343';
const OK = '#21c45d';
const GREY = '#8a91a0';
const HALO = '#f6f7fb';

// ------------------------------------------------------------------ coordinates (maths, y up)
type Cs = { ox: number; oy: number; u: number; P: [number, number]; xe: number; ye: number };
const C1: Cs = { ox: 110, oy: 760, u: 130, P: [3, 1], xe: 6.7, ye: 3.6 };
const C2: Cs = { ox: 110, oy: 760, u: 110, P: [5, 2], xe: 7.2, ye: 5.4 };
const sx = (c: Cs, x: number) => c.ox + c.u * x;
const sy = (c: Cs, y: number) => c.oy - c.u * y;
type V = [number, number];
/** The line through P and B = (b, 0): its meeting point A with y = x. */
const geo = (c: Cs, b: number): { A: V; B: V } => {
  const [px, py] = c.P;
  const t = (b / (py - px + b)) * py;
  return { A: [t, t], B: [b, 0] };
};
const pts = (c: Cs, p: V[]) => p.map(([x, y]) => `${sx(c, x)},${sy(c, y)}`).join(' ');

const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
const win = (f: number, a = 0, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const pulse = (f: number, a: number, dur = 30) => Math.sin(clamp_(((f - a) / dur)) * Math.PI);
const clamp_ = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (f: number, a: number, b: number, v0: number, v1: number) => interpolate(f, [a, b], [v0, v1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });

// ------------------------------------------------------------------ svg pieces
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
    <defs>
      <pattern id="hatch" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={14} height={14} fill="rgba(123,97,255,0.18)" />
        <rect width={6} height={14} fill="rgba(123,97,255,0.55)" />
      </pattern>
    </defs>
    {children}
  </svg>
);

const T: React.FC<{ x: number; y: number; start?: number; end?: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, start = 0, end, color = INK, size = 48, anchor = 'middle', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} opacity={o} stroke={HALO} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );
};

/** Axes and the line y = x, with optional glows (frames) and the O / "y = x" labels. */
const Base: React.FC<{ c: Cs; glowDiag?: number; glowAxis?: number; oPulse?: number }> = ({ c, glowDiag, glowAxis, oPulse }) => {
  const f = useCurrentFrame();
  const gd = glowDiag === undefined ? 0 : pulse(f, glowDiag, 45);
  const ga = glowAxis === undefined ? 0 : pulse(f, glowAxis, 45);
  const op = oPulse === undefined ? 0 : pulse(f, oPulse, 40);
  return (
    <>
      {ga > 0 && <line x1={sx(c, -0.3)} y1={sy(c, 0)} x2={sx(c, c.xe)} y2={sy(c, 0)} stroke={GRN} strokeWidth={10 + 22 * ga} opacity={0.35 * ga} strokeLinecap="round" />}
      {gd > 0 && <line x1={sx(c, 0)} y1={sy(c, 0)} x2={sx(c, c.ye)} y2={sy(c, c.ye)} stroke={GRN} strokeWidth={10 + 22 * gd} opacity={0.35 * gd} strokeLinecap="round" />}
      <line x1={sx(c, -0.3)} y1={sy(c, 0)} x2={sx(c, c.xe)} y2={sy(c, 0)} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <line x1={sx(c, 0)} y1={sy(c, 0)} x2={sx(c, c.ye)} y2={sy(c, c.ye)} stroke="#666" strokeWidth={6} strokeLinecap="round" />
      <T x={sx(c, c.ye) + 14} y={sy(c, c.ye) + 8} anchor="start" color="#666">y = x</T>
      {op > 0 && <circle cx={sx(c, 0)} cy={sy(c, 0)} r={20 + 26 * op} fill={GRN} opacity={0.35 * (1 - op * 0.4)} />}
      <T x={sx(c, 0) - 18} y={sy(c, 0) + 50} anchor="end">O</T>
    </>
  );
};

const Pt: React.FC<{ c: Cs; label?: string; start?: number; end?: number; labelStart?: number; nail?: number; left?: boolean }> = ({ c, label = 'P', start = 0, end, labelStart = 0, nail, left }) => {
  const f = useCurrentFrame();
  const [px, py] = c.P;
  const o = win(f, start, end);
  const p = nail === undefined ? 0 : pulse(f, nail, 30);
  return (
    <>
      <g opacity={o}>
        {p > 0 && <circle cx={sx(c, px)} cy={sy(c, py)} r={18 + 30 * p} fill={INK} opacity={0.25 * (1 - p * 0.5)} />}
        <circle cx={sx(c, px)} cy={sy(c, py)} r={13} fill={INK} stroke="#fff" strokeWidth={5} />
      </g>
      <T x={left ? sx(c, px) - 24 : sx(c, px) + 24} y={left ? sy(c, py) + 56 : sy(c, py) - 20} anchor={left ? 'end' : 'start'} start={labelStart} end={end}>{label}</T>
    </>
  );
};

/** The line through P and (b, 0), drawn a little past A and B, with dots on A and B. */
const Ln: React.FC<{ c: Cs; b: number; color: string; w?: number; op?: number; dash?: string; start?: number; end?: number; dots?: boolean; aText?: string; bText?: string; aStart?: number; bStart?: number; ext?: number }> = ({ c, b, color, w = 8, op = 1, dash, start = 0, end, dots = true, aText, bText, aStart, bStart, ext = 0.16 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  const { A, B } = geo(c, b);
  const k = (u: number): V => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u];
  const [p0, p1] = [k(-0.06), k(1 + ext)];
  return (
    <>
      <g opacity={o}>
        <line x1={sx(c, p0[0])} y1={sy(c, p0[1])} x2={sx(c, p1[0])} y2={sy(c, p1[1])} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
        {dots && <circle cx={sx(c, A[0])} cy={sy(c, A[1])} r={12} fill={color} stroke="#fff" strokeWidth={4} />}
        {dots && <circle cx={sx(c, B[0])} cy={sy(c, B[1])} r={12} fill={color} stroke="#fff" strokeWidth={4} />}
      </g>
      {aText && <T x={sx(c, A[0]) - 18} y={sy(c, A[1]) - 24} anchor="end" color={color === '#333333' ? INK : color} start={aStart ?? start} end={end}>{aText}</T>}
      {bText && <T x={sx(c, B[0])} y={sy(c, 0) + 64} color={color} start={bStart ?? start} end={end}>{bText}</T>}
    </>
  );
};

const Tri: React.FC<{ c: Cs; b: number; fill: string; op?: number; stroke?: string; start?: number; end?: number }> = ({ c, b, fill, op = 0.3, stroke, start = 0, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const { A, B } = geo(c, b);
  return <polygon points={pts(c, [[0, 0], B, A])} fill={fill} opacity={op * o} stroke={stroke} strokeWidth={stroke ? 6 : 0} strokeLinejoin="round" />;
};

const Poly: React.FC<{ c: Cs; p: V[]; fill: string; op?: number; stroke?: string; start?: number; end?: number; rot?: number; dash?: string; sw?: number }> = ({ c, p, fill, op = 1, stroke, start = 0, end, rot, dash, sw = 5 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [px, py] = c.P;
  return <polygon points={pts(c, p)} fill={fill} opacity={op * o} stroke={stroke} strokeWidth={stroke ? sw : 0} strokeLinejoin="round" strokeDasharray={dash} transform={rot ? `rotate(${rot} ${sx(c, px)} ${sy(c, py)})` : undefined} />;
};

const Seg: React.FC<{ c: Cs; a: V; b: V; color: string; w?: number; start?: number; end?: number; dash?: string; grow?: number }> = ({ c, a, b, color, w = 7, start = 0, end, dash, grow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = grow === undefined ? 1 : grow;
  const x2 = a[0] + (b[0] - a[0]) * g, y2 = a[1] + (b[1] - a[1]) * g;
  return <line x1={sx(c, a[0])} y1={sy(c, a[1])} x2={sx(c, x2)} y2={sy(c, y2)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};

/** A step arrow from a to b (maths coordinates) with a head and a label beside it. */
const Arr: React.FC<{ c: Cs; a: V; b: V; color: string; start: number; end?: number; lend?: number; label?: string; lx?: number; ly?: number }> = ({ c, a, b, color, start, end, lend, label, lx = 0, ly = 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = ease(f, start, 14);
  const [x1, y1, x2, y2] = [sx(c, a[0]), sy(c, a[1]), sx(c, a[0] + (b[0] - a[0]) * g), sy(c, a[1] + (b[1] - a[1]) * g)];
  const ang = Math.atan2(y2 - y1, x2 - x1), h = 24;
  const hd = `${x2},${y2} ${x2 - h * Math.cos(ang - 0.45)},${y2 - h * Math.sin(ang - 0.45)} ${x2 - h * Math.cos(ang + 0.45)},${y2 - h * Math.sin(ang + 0.45)}`;
  return (
    <>
      <g opacity={o}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={8} strokeLinecap="round" />
        <polygon points={hd} fill={color} />
      </g>
      {label && <T x={(sx(c, a[0]) + sx(c, b[0])) / 2 + lx} y={(sy(c, a[1]) + sy(c, b[1])) / 2 + ly} color={color} start={start} end={lend ?? end}>{label}</T>}
    </>
  );
};

/** Tick marks across the middle of segment a-b, `n` of them. */
const Tick: React.FC<{ c: Cs; a: V; b: V; color: string; start: number; end?: number }> = ({ c, a, b, color, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const mx = sx(c, (a[0] + b[0]) / 2), my = sy(c, (a[1] + b[1]) / 2);
  const dx = sx(c, b[0]) - sx(c, a[0]), dy = sy(c, b[1]) - sy(c, a[1]);
  const n = Math.hypot(dx, dy);
  const [nx, ny] = [-dy / n, dx / n];
  return <line x1={mx - nx * 20} y1={my - ny * 20} x2={mx + nx * 20} y2={my + ny * 20} stroke={color} strokeWidth={8} strokeLinecap="round" opacity={o} />;
};

// ------------------------------------------------------------------ html pieces
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, start, end, size = 58, color, box }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '8px 18px' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 54, solid = true, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color, size = 52, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '16px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; start?: number; tex?: string; children: React.ReactNode }> = ({ x, y, w, size, start = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '20px 32px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const Qtext = (P: string) => (
  <>
    A line through <b>P = {P}</b> meets the line <b style={{ whiteSpace: 'nowrap' }}>y = x</b> at a point <b>A</b> in the first quadrant and meets the positive x-axis at <b>B</b>. What is the smallest possible area of triangle <b>OAB</b>, where <b>O</b> is the origin?
  </>
);

const Choices: React.FC<{ x: number; y: number; start: (i: number) => number; green?: number }> = ({ x, y, start, green }) => {
  const f = useCurrentFrame();
  const g = green === undefined ? 0 : ease(f, green, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {['4', '6', '8', '9', '12'].map((v, i) => {
        const hot = i === 0 && g > 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: hot ? OK : C.card, color: hot ? '#fff' : INK, borderRadius: 18, padding: '10px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: hot ? '#fff' : C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
      )}
    </>
  );
};

// ================================================================== scenes

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = C1;
  const [a1, a2] = [L(scene, 0, 0.05), L(scene, 0, 0.55)];
  const ps = pulse(f, L(scene, 1, 0.1), 40), po = pulse(f, L(scene, 1, 0.45), 40);
  return (
    <>
      <Svg>
        <Base c={c} />
        <Tri c={c} b={3} fill={BLUE} op={0.4} start={a1} end={L(scene, 0, 0.5)} />
        <Tri c={c} b={6} fill={ORG} op={0.4} start={a2} end={L(scene, 1, 0.05)} />
        <Ln c={c} b={3} color={BLUE} w={8 + 8 * ps} />
        <Ln c={c} b={6} color={ORG} w={8 + 8 * po} />
        <Pt c={c} />
        <T x={sx(c, 3) - 24} y={sy(c, 3.45)} anchor="end" color={BLUE} start={L(scene, 1, 0.1)}>steep?</T>
        <T x={sx(c, 5.1)} y={sy(c, 1.0)} color={ORG} start={L(scene, 1, 0.45)}>shallow?</T>
      </Svg>
      <div style={{ position: 'absolute', left: 1080, top: 250, width: 760, fontSize: 84, fontWeight: 900, lineHeight: 1.15, ...fadeUp(f, L(scene, 0, 0.2)) }}>
        Which triangle is <span style={{ color: PUR }}>smaller</span>?
      </div>
      <Chip x={1080} y={560} start={L(scene, 1, 0.1)} color={BLUE}>steep</Chip>
      <Chip x={1380} y={560} start={L(scene, 1, 0.45)} color={ORG}>shallow</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = C1;
  return (
    <>
      <Svg>
        <Base c={c} glowDiag={L(scene, 0, 0.45)} glowAxis={L(scene, 1, 0.1)} oPulse={L(scene, 2, 0.5)} />
        <Tri c={c} b={5} fill={GRN} op={0.28} start={L(scene, 2, 0.15)} />
        <Ln c={c} b={5} color={INK} w={7} dots={false} start={L(scene, 0, 0.6)} />
        <circle cx={sx(c, 5 / 3)} cy={sy(c, 5 / 3)} r={13} fill={INK} opacity={ease(useCurrentFrame(), L(scene, 0, 0.7), 8)} />
        <T x={sx(c, 5 / 3) - 18} y={sy(c, 5 / 3) - 24} anchor="end" start={L(scene, 0, 0.7)}>A</T>
        <circle cx={sx(c, 5)} cy={sy(c, 0)} r={13} fill={INK} opacity={ease(useCurrentFrame(), L(scene, 1, 0.5), 8)} />
        <T x={sx(c, 5)} y={sy(c, 0) + 64} start={L(scene, 1, 0.5)}>B</T>
        <Pt c={c} label="P = (3, 1)" labelStart={L(scene, 0, 0.3)} />
      </Svg>
      <QCard x={1040} y={120} w={820} size={40} tex="" start={2}>{Qtext('(3, 1)')}</QCard>
      <Choices x={1040} y={630} start={(i) => L(scene, 3, 0.1 + i * 0.17)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = C1;
  // smooth swing between b = 2.8 and 6 (never rests at 4)
  const b = 4.4 + 1.6 * Math.sin((f / 150) * 2 * Math.PI - Math.PI / 2);
  return (
    <>
      <Svg>
        <Base c={c} />
        <Tri c={c} b={b} fill={GRN} op={0.3} start={L(scene, 1, 0.0)} />
        <Ln c={c} b={b} color={INK} w={8} aText="A" bText="B" />
        <Pt c={c} nail={L(scene, 0, 0.02)} />
      </Svg>
      <div style={{ position: 'absolute', left: 1080, top: 230, width: 760, fontSize: 60, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, L(scene, 0, 0.1)) }}>P is nailed down. The line can swing.</div>
      <Chip x={1080} y={520} start={L(scene, 1, 0.5)} color={PUR} size={64}>smallest area = ?</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const c = C1;
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <Base c={c} />
        <Ln c={c} b={5} color={GREY} op={0.5} aText="A" bText="B" />
        <Pt c={c} label="P = (3, 1)" />
      </Svg>
      <QCard x={1040} y={110} w={820} size={46} tex="">Smallest area of triangle <b>OAB</b>?</QCard>
      <Choices x={1040} y={235} start={() => 0} />
      <Countdown scene={scene} seconds={5} x={1430} y={582} tick={TICK} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const SolTest: SceneComponent = ({ scene }) => {
  const c = C1;
  const f = useCurrentFrame();
  const fadeSteep = L(scene, 2, 0.0);
  return (
    <>
      <Svg>
        <Base c={c} />
        <Tri c={c} b={3} fill={BLUE} op={0.3} start={L(scene, 1, 0.55)} end={fadeSteep} />
        <Tri c={c} b={6} fill={ORG} op={0.3} start={L(scene, 4, 0.5)} />
        {/* steep */}
        <Ln c={c} b={3} color={BLUE} ext={0} start={L(scene, 0, 0.45)} aText="(3, 3)" bText="(3, 0)" aStart={L(scene, 0, 0.6)} bStart={L(scene, 0, 0.75)} />
        <T x={sx(c, 1.5)} y={sy(c, 0) + 64} color={BLUE} start={L(scene, 1, 0.3)} end={fadeSteep}>3</T>
        <T x={sx(c, 3) + 18} y={sy(c, 1.7)} anchor="start" color={BLUE} start={L(scene, 1, 0.5)} end={fadeSteep}>3</T>
        {/* shallow */}
        <Ln c={c} b={6} color={ORG} start={L(scene, 2, 0.1)} bText="B (6, 0)" aText="A" aStart={L(scene, 3, 0.5)} />
        <Arr c={c} a={[6, 0]} b={[3, 0]} color={PUR} start={L(scene, 2, 0.4)} end={L(scene, 4, 0)} lend={L(scene, 3, 0)} label="3 left" ly={64} />
        <Arr c={c} a={[3, 0]} b={[3, 1]} color={PUR} start={L(scene, 2, 0.7)} end={L(scene, 4, 0)} lend={L(scene, 3, 0)} label="1 up" lx={80} />
        <Arr c={c} a={[3, 1]} b={[1.5, 1]} color={PUR} start={L(scene, 3, 0.1)} end={L(scene, 4, 0)} />
        <Arr c={c} a={[1.5, 1]} b={[1.5, 1.5]} color={PUR} start={L(scene, 3, 0.35)} end={L(scene, 4, 0)} />
        <T x={sx(c, 2.25)} y={sy(c, 1) + 56} color={PUR} start={L(scene, 3, 0.2)} end={L(scene, 4, 0)}>1½</T>
        <T x={sx(c, 1.5) - 20} y={sy(c, 1.25) + 14} anchor="end" color={PUR} start={L(scene, 3, 0.4)} end={L(scene, 4, 0)}>½</T>
        <Seg c={c} a={[1.5, 1.5]} b={[1.5, 0]} color={ORG} dash="12 10" start={L(scene, 3, 0.6)} />
        <T x={sx(c, 1.5) + 14} y={sy(c, 0.08)} anchor="start" color={ORG} start={L(scene, 3, 0.7)}>1½</T>
        <Pt c={c} />
      </Svg>
      <TexRow x={1050} y={190} tex={'\\dfrac12\\cdot3\\cdot3=4\\dfrac12'} color={BLUE} start={L(scene, 1, 0.6)} />
      <TexRow x={1050} y={440} tex={'\\dfrac12\\cdot6\\cdot1\\dfrac12=4\\dfrac12'} color={ORG} start={L(scene, 4, 0.35)} />
      <Chip x={1220} y={320} start={L(scene, 4, 0.7)} color={PUR} size={60}>TIE</Chip>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const SolMiddle: SceneComponent = ({ scene }) => {
  const c = C1;
  const hid = L(scene, 3, 0.0);
  return (
    <>
      <Svg>
        <Base c={c} />
        <Tri c={c} b={4} fill={GRN} op={0.35} start={L(scene, 4, 0.1)} />
        <Ln c={c} b={4} color={GRN} w={10} start={L(scene, 0, 0.3)} aText="A (2, 2)" bText="B (4, 0)" aStart={L(scene, 2, 0.4)} bStart={L(scene, 3, 0.7)} />
        <T x={sx(c, 2) - 18} y={sy(c, 2) - 24} anchor="end" color={GRN} start={L(scene, 0, 0.3)} end={L(scene, 2, 0.4)}>A</T>
        <T x={sx(c, 4)} y={sy(c, 0) + 64} color={GRN} start={L(scene, 0, 0.3)} end={L(scene, 3, 0.7)}>B</T>
        <Tick c={c} a={[2, 2]} b={[3, 1]} color={PUR} start={L(scene, 0, 0.6)} />
        <Tick c={c} a={[3, 1]} b={[4, 0]} color={PUR} start={L(scene, 0, 0.6)} />
        {/* height bars */}
        <Seg c={c} a={[2, 0]} b={[2, 2]} color={PUR} w={12} dash="2 0" start={L(scene, 1, 0.5)} end={hid} />
        <Seg c={c} a={[3, 0]} b={[3, 1]} color={PUR} w={12} start={L(scene, 1, 0.3)} end={hid} />
        <T x={sx(c, 2) - 18} y={sy(c, 1.0)} anchor="end" color={PUR} start={L(scene, 1, 0.6)} end={hid}>2</T>
        <T x={sx(c, 3) - 18} y={sy(c, 0.4)} anchor="end" color={PUR} start={L(scene, 1, 0.4)} end={hid}>1</T>
        <T x={sx(c, 4) + 22} y={sy(c, 0.4)} anchor="start" color={PUR} start={L(scene, 1, 0.1)} end={hid}>0</T>
        {/* steps A -> P -> B */}
        <Arr c={c} a={[2, 2]} b={[3, 2]} color={ORG} start={L(scene, 3, 0.1)} label="1" ly={-26} />
        <Arr c={c} a={[3, 2]} b={[3, 1]} color={ORG} start={L(scene, 3, 0.25)} label="1" lx={34} ly={16} />
        <Arr c={c} a={[3, 1]} b={[4, 1]} color={ORG} start={L(scene, 3, 0.5)} label="1" lx={34} ly={-26} />
        <Arr c={c} a={[4, 1]} b={[4, 0]} color={ORG} start={L(scene, 3, 0.65)} label="1" lx={34} ly={16} />
        <Pt c={c} end={hid} />
        <Pt c={c} left start={hid} labelStart={hid} />
      </Svg>
      <TexRow x={1050} y={200} tex={'\\dfrac12\\cdot4\\cdot2=4'} color={OK} size={64} start={L(scene, 4, 0.3)} />
      <TexRow x={1050} y={380} tex={'4<4\\dfrac12'} start={L(scene, 4, 0.7)} />
    </>
  );
};

const GAIN: V[] = [[3, 1], [2, 2], [3, 3]];
const LOSE: V[] = [[3, 1], [4, 0], [3, 0]];
const SPARE: V[] = [[2, 2], [3, 2], [3, 3]];

const SwingRight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = C1;
  const b = lerp(f, L(scene, 0, 0.25), L(scene, 0, 0.9), 4, 3);
  const rot = lerp(f, L(scene, 2, 0.35), L(scene, 3, 0.25), 0, 180);
  const spare = pulse(f, L(scene, 5, 0.1), 40);
  const glowTop = pulse(f, L(scene, 4, 0.35), 30), glowDiag = pulse(f, L(scene, 4, 0.7), 40);
  return (
    <>
      <Svg>
        <Base c={c} />
        <Ln c={c} b={4} color={GRN} w={8} op={0.7} dash="14 10" dots aText="A (2, 2)" bText="B (4, 0)" />
        <Poly c={c} p={GAIN} fill={GRN} op={0.3} stroke={GRN} start={L(scene, 1, 0.1)} />
        <Poly c={c} p={LOSE} fill="url(#hatch)" stroke={PUR} start={L(scene, 1, 0.5)} end={L(scene, 2, 0.3)} />
        <Poly c={c} p={LOSE} fill="none" stroke={PUR} dash="10 8" start={L(scene, 2, 0.3)} sw={4} />
        <Poly c={c} p={LOSE} fill="url(#hatch)" stroke={PUR} start={L(scene, 2, 0.3)} rot={rot} />
        <Ln c={c} b={b} color={BLUE} w={9} start={L(scene, 0, 0.0)} dots={false} />
        {f >= L(scene, 0, 0.9) && (
          <>
            <circle cx={sx(c, 3)} cy={sy(c, 3)} r={12} fill={BLUE} stroke="#fff" strokeWidth={4} />
            <circle cx={sx(c, 3)} cy={sy(c, 0)} r={12} fill={BLUE} stroke="#fff" strokeWidth={4} />
            <T x={sx(c, 3) + 18} y={sy(c, 3) - 8} anchor="start" color={BLUE}>A′</T>
            <T x={sx(c, 3)} y={sy(c, 0) + 64} color={BLUE}>B′</T>
          </>
        )}
        {glowTop > 0 && <line x1={sx(c, 2)} y1={sy(c, 2)} x2={sx(c, 3)} y2={sy(c, 2)} stroke={ORG} strokeWidth={10 + 12 * glowTop} strokeLinecap="round" />}
        {f >= L(scene, 4, 0.35) && <line x1={sx(c, 2)} y1={sy(c, 2)} x2={sx(c, 3)} y2={sy(c, 2)} stroke={ORG} strokeWidth={10} strokeLinecap="round" opacity={0.6} />}
        {glowDiag > 0 && <line x1={sx(c, 2)} y1={sy(c, 2)} x2={sx(c, 3)} y2={sy(c, 3)} stroke={ORG} strokeWidth={10 + 14 * glowDiag} strokeLinecap="round" />}
        {f >= L(scene, 5, 0.0) && <polygon points={pts(c, SPARE)} fill={OK} opacity={0.45 + 0.45 * spare} stroke={OK} strokeWidth={5} />}
        <Pt c={c} />
      </Svg>
      <Chip x={1050} y={190} start={L(scene, 1, 0.1)} color={GRN} size={58}>gain</Chip>
      <Chip x={1050} y={290} start={L(scene, 1, 0.5)} color={PUR} size={58}>lose</Chip>
      <Chip x={1050} y={400} start={L(scene, 5, 0.1)} color={OK} size={54} solid={false}>spare</Chip>
      <Chip x={1050} y={520} start={L(scene, 5, 0.55)} color={OK} size={64}>area grew</Chip>
    </>
  );
};

const GAIN2: V[] = [[3, 1], [4, 0], [6, 0]];
const LOSE2: V[] = [[3, 1], [2, 2], [1.5, 1.5]];
const SPARE2: V[] = [[4, 0], [4.5, 0.5], [6, 0]];

const SwingLeft: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = C1;
  const s0 = L(scene, 2, 0), s1 = L(scene, 2, 0.3), s2 = L(scene, 2, 0.65), s3 = L(scene, 3, 0);
  let b = lerp(f, L(scene, 0, 0.2), L(scene, 0, 0.85), 4, 6);
  if (f >= s0) b = f < s1 ? lerp(f, s0, s1, 6, 3.2) : f < s2 ? lerp(f, s1, s2, 3.2, 5.4) : lerp(f, s2, s3, 5.4, 4);
  const settled = f >= s3;
  const rot = lerp(f, L(scene, 1, 0.2), L(scene, 1, 0.7), 0, 180);
  const spare = pulse(f, L(scene, 1, 0.75), 40);
  const pieces = (a: number) => win(f, a, s0);
  return (
    <>
      <Svg>
        <Base c={c} />
        <Ln c={c} b={4} color={GRN} w={8} op={settled ? 0 : 0.7} dash="14 10" aText="A (2, 2)" bText="B (4, 0)" />
        {settled && <Tri c={c} b={4} fill={GRN} op={0.35} start={s3} />}
        <g opacity={pieces(0)}>
          <Poly c={c} p={LOSE2} fill="url(#hatch)" stroke={PUR} start={L(scene, 0, 0.8)} end={L(scene, 1, 0.2)} />
          <Poly c={c} p={LOSE2} fill="none" stroke={PUR} dash="10 8" sw={4} start={L(scene, 1, 0.2)} />
          <Poly c={c} p={GAIN2} fill={GRN} op={0.3} stroke={GRN} start={L(scene, 0, 0.8)} />
          <Poly c={c} p={LOSE2} fill="url(#hatch)" stroke={PUR} start={L(scene, 1, 0.2)} rot={rot} />
          {f >= L(scene, 1, 0.75) && <polygon points={pts(c, SPARE2)} fill={OK} opacity={0.45 + 0.45 * spare} stroke={OK} strokeWidth={5} />}
        </g>
        <Ln c={c} b={b} color={settled ? GRN : f >= s0 ? INK : BLUE} w={settled ? 11 : 9} start={0} dots={settled} aText={settled ? 'A (2, 2)' : undefined} bText={settled ? 'B (4, 0)' : undefined} aStart={s3} bStart={s3} />
        {!settled && f < s0 && f >= L(scene, 0, 0.85) && (
          <>
            <T x={sx(c, 1.5) - 18} y={sy(c, 1.5) - 24} anchor="end" color={BLUE}>A′</T>
            <T x={sx(c, 6)} y={sy(c, 0) + 64} color={BLUE}>B′</T>
          </>
        )}
        <Pt c={c} />
      </Svg>
      <Chip x={1050} y={190} start={L(scene, 0, 0.8)} end={s0} color={PUR} size={54}>lose</Chip>
      <Chip x={1230} y={190} start={L(scene, 0, 0.8)} end={s0} color={GRN} size={54}>gain</Chip>
      <Chip x={1050} y={290} start={L(scene, 1, 0.75)} end={s0} color={OK} size={54} solid={false}>spare</Chip>
      <Chip x={1050} y={290} start={s0} end={s3} color={PUR} size={54}>every other line</Chip>
      <Choices x={1050} y={430} start={() => 0} green={L(scene, 3, 0.55)} />
      <Badge x={1500} y={700} value="4" start={L(scene, 3, 1.0)} />
    </>
  );
};

// h and m for a sample line b = 5 (not the best one)
const SB = 5;
const SH = SB / (SB - 2);
const SolPieces: SceneComponent = ({ scene }) => {
  const c = C1;
  const f = useCurrentFrame();
  const { A, B } = geo(c, SB);
  const m = SB / 2;
  const two = L(scene, 3, 0.1);
  return (
    <>
      <Svg>
        <Base c={c} />
        <Tri c={c} b={SB} fill={GREY} op={0.18} />
        <Poly c={c} p={[[0, 0], [3, 1], [SB, 0]]} fill={BLUE} op={0.22} start={L(scene, 2, 0.5)} />
        <Poly c={c} p={[[0, 0], [3, 1], A]} fill={ORG} op={0.22} start={L(scene, 2, 0.5)} />
        <Ln c={c} b={SB} color={INK} w={7} dots={false} />
        <Seg c={c} a={[0, 0]} b={[3, 1]} color={INK} w={6} start={L(scene, 2, 0.1)} grow={ease(f, L(scene, 2, 0.1), 14)} />
        <circle cx={sx(c, A[0])} cy={sy(c, A[1])} r={12} fill={INK} />
        <circle cx={sx(c, B[0])} cy={sy(c, B[1])} r={12} fill={INK} />
        <T x={sx(c, A[0]) - 18} y={sy(c, A[1]) - 24} anchor="end">A</T>
        <T x={sx(c, B[0]) + 36} y={sy(c, 0) + 64}>B</T>
        {/* h and m */}
        <Seg c={c} a={[A[0], 0]} b={A} color={PUR} w={7} dash="12 10" start={L(scene, 0, 0.3)} />
        <T x={sx(c, A[0]) + 18} y={sy(c, 0.5)} anchor="start" color={PUR} start={L(scene, 0, 0.35)}>h</T>
        <Seg c={c} a={[0, 0]} b={[m, 0]} color={GRN} w={14} start={L(scene, 0, 0.6)} end={two} />
        <Seg c={c} a={[m, 0]} b={[SB, 0]} color={GRN} w={14} start={L(scene, 0, 0.6)} end={two} />
        <circle cx={sx(c, m)} cy={sy(c, 0)} r={11} fill={GRN} opacity={win(f, L(scene, 0, 0.6), two)} />
        <T x={sx(c, m / 2)} y={sy(c, 0) + 64} color={GRN} start={L(scene, 0, 0.7)} end={two}>m</T>
        <T x={sx(c, (m + SB) / 2)} y={sy(c, 0) + 64} color={GRN} start={L(scene, 0, 0.7)} end={two}>m</T>
        <Seg c={c} a={[0, 0]} b={[SB, 0]} color={BLUE} w={14} start={two} end={L(scene, 4, 0)} />
        <T x={sx(c, m)} y={sy(c, 0) + 64} color={BLUE} start={two} end={L(scene, 4, 0)}>2m</T>
        <Seg c={c} a={[3, 0]} b={[3, 1]} color={BLUE} w={8} dash="10 8" start={two} end={L(scene, 4, 0)} />
        <T x={sx(c, 3) + 20} y={sy(c, 0.45)} anchor="start" color={BLUE} start={two} end={L(scene, 4, 0)}>1</T>
        {/* segment P to (1, 1) */}
        <Seg c={c} a={[3, 1]} b={[1, 1]} color={PUR} w={9} start={L(scene, 4, 0.2)} />
        <T x={sx(c, 2.65)} y={sy(c, 1) + 62} color={PUR} start={L(scene, 4, 0.5)}>2</T>
        <circle cx={sx(c, 1)} cy={sy(c, 1)} r={12} fill={INK} stroke="#fff" strokeWidth={4} opacity={ease(f, L(scene, 4, 0.55), 8)} />
        <T x={sx(c, 1) - 18} y={sy(c, 1) - 24} anchor="end" start={L(scene, 4, 0.6)}>(1, 1)</T>
        <Poly c={c} p={[[1, 1], [3, 1], A]} fill={PUR} op={0.4} start={L(scene, 5, 0.25)} />
        <Poly c={c} p={[[1, 1], [3, 1], [0, 0]]} fill={GRN} op={0.4} start={L(scene, 5, 0.5)} />
        {/* stacked bars 1 and h - 1 */}
        <Seg c={c} a={[5.6, 0]} b={[5.6, 1]} color={GRN} w={14} start={L(scene, 5, 0.55)} />
        <Seg c={c} a={[5.6, 1]} b={[5.6, SH]} color={PUR} w={14} start={L(scene, 5, 0.3)} />
        <T x={sx(c, 5.6) + 22} y={sy(c, 0.5) + 14} anchor="start" color={GRN} start={L(scene, 5, 0.6)}>1</T>
        <T x={sx(c, 5.6) + 22} y={sy(c, 1.35) + 4} anchor="start" color={PUR} start={L(scene, 5, 0.35)}>h − 1</T>
        <Pt c={c} label="P" />
      </Svg>
      <TexRow x={1050} y={150} tex={'\\text{area}=h\\cdot m'} start={L(scene, 1, 0.5)} />
      <TexRow x={1050} y={260} tex={'\\dfrac12\\cdot2m\\cdot1=m'} color={BLUE} start={L(scene, 3, 0.55)} />
      <TexRow x={1050} y={430} tex={'\\dfrac12\\cdot2\\cdot h=h'} color={ORG} start={L(scene, 6, 0.6)} />
      <TexRow x={1050} y={610} tex={'h+m=h\\cdot m'} box={OK} size={64} start={L(scene, 7, 0.55)} />
    </>
  );
};

// pinwheel: h x m rectangles round a square hole
const Pinwheel: React.FC<{ x0: number; y0: number; u: number; h: number; m: number; start: number; label: (i: number) => string; holeLabel?: boolean }> = ({ x0, y0, u, h, m, start, label, holeLabel }) => {
  const f = useCurrentFrame();
  const S = h + m;
  const X = (x: number) => x0 + u * x, Y = (y: number) => y0 + u * (S - y);
  const rects: [number, number, number, number, string][] = [
    [0, 0, h, m, BLUE],
    [h, 0, m, h, ORG],
    [m, h, h, m, BLUE],
    [0, m, m, h, ORG],
  ];
  return (
    <>
      <rect x={X(0)} y={Y(S)} width={u * S} height={u * S} fill="none" stroke={INK} strokeWidth={6} />
      {rects.map(([rx, ry, rw, rh, col], i) => {
        const o = ease(f, start + i * 10, 14);
        return (
          <g key={i} opacity={o} transform={`translate(0 ${(1 - o) * 20})`}>
            <rect x={X(rx)} y={Y(ry + rh)} width={u * rw} height={u * rh} fill={col} fillOpacity={0.3} stroke={col} strokeWidth={5} />
            <text x={X(rx + rw / 2)} y={Y(ry + rh / 2) + 16} fontSize={48} fontWeight={900} fill={INK} textAnchor="middle">{label(i)}</text>
          </g>
        );
      })}
      {holeLabel && h - m > 0.9 && <text x={X((m + h) / 2)} y={Y((m + h) / 2) + 16} fontSize={44} fontWeight={900} fill={RED} textAnchor="middle" opacity={ease(f, start + 40, 12)}>hole</text>}
    </>
  );
};

const SolSquare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = lerp(f, L(scene, 4, 0.05), L(scene, 4, 0.6), 0, 1);
  const h = 3 - t4, m = 1.5 + t4 * 0.5;
  const u = 125;
  const x0 = 190, y0 = 215;
  const S = h + m;
  const c: Cs = { ox: 1150, oy: 720, u: 60, P: [3, 1], xe: 4.8, ye: 2.6 };
  const T2 = f >= L(scene, 2, 0.0);
  const lab = (i: number) => (f < L(scene, 2, 0.1) ? 'h × m' : t4 > 0.02 ? 'T' : 'T');
  return (
    <>
      <Svg>
        <rect x={x0} y={y0} width={0} height={0} />
        {f >= L(scene, 0, 0.5) && (
          <g opacity={ease(f, L(scene, 0, 0.5), 12)}>
            <Pinwheel x0={x0} y0={y0} u={u} h={h} m={m} start={L(scene, 1, 0.1)} label={lab} holeLabel={t4 < 0.01} />
          </g>
        )}
        {/* the c wedge for h = m = 2 */}
        {f >= L(scene, 4, 0.8) && f < L(scene, 5, 0.1) && (
          <g opacity={ease(f, L(scene, 4, 0.8), 14)}>
            <line x1={sx(c, 0)} y1={sy(c, 0)} x2={sx(c, 4.6)} y2={sy(c, 0)} stroke={INK} strokeWidth={5} />
            <line x1={sx(c, 0)} y1={sy(c, 0)} x2={sx(c, 2.5)} y2={sy(c, 2.5)} stroke="#666" strokeWidth={5} />
            <polygon points={pts(c, [[0, 0], [4, 0], [2, 2]])} fill={GRN} opacity={0.35} />
            <line x1={sx(c, 4.4)} y1={sy(c, -0.4)} x2={sx(c, 1.6)} y2={sy(c, 2.4)} stroke={GRN} strokeWidth={8} strokeLinecap="round" />
            <circle cx={sx(c, 2)} cy={sy(c, 2)} r={10} fill={GRN} />
            <circle cx={sx(c, 4)} cy={sy(c, 0)} r={10} fill={GRN} />
            <text x={sx(c, 2) - 14} y={sy(c, 2) - 22} fontSize={48} fontWeight={900} fill={INK} textAnchor="end" stroke={HALO} strokeWidth={10} paintOrder="stroke">A(2, 2)</text>
            <text x={sx(c, 4)} y={sy(c, 0) + 60} fontSize={48} fontWeight={900} fill={INK} textAnchor="middle" stroke={HALO} strokeWidth={10} paintOrder="stroke">B(4, 0)</text>
          </g>
        )}
      </Svg>
      <div style={{ position: 'absolute', left: x0, top: y0 - 82, width: u * S, textAlign: 'center', opacity: win(f, L(scene, 0, 0.55)) }}>
        <Tex tex={t4 > 0.02 ? 'h+m=T' : 'h+m=T'} size={56} />
      </div>
      <TexRow x={1050} y={100} tex={'\\text{area}=T'} start={L(scene, 0, 0.1)} />
      <TexRow x={1050} y={180} tex={'T\\cdot T=4T+\\text{hole}'} start={L(scene, 2, 0.45)} size={54} />
      <TexRow x={1050} y={260} tex={'T\\cdot T\\ge4T'} start={L(scene, 2, 0.75)} size={54} />
      <TexRow x={1050} y={340} tex={'T\\ge4'} start={L(scene, 3, 0.4)} box={OK} size={60} />
      <TexRow x={1050} y={450} tex={'h=m=2'} start={L(scene, 4, 0.65)} size={58} />
      <Card x={1050} y={620} w={800} start={L(scene, 5, 0.2)} color={PUR} size={50}>
        Pick this when: <span style={{ color: PUR }}>one area, two ways</span>
      </Card>
      <Sequence from={L(scene, 4, 1.0)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = C1;
  const slot = [L(scene, 1, 0), L(scene, 2, 0), L(scene, 3, 0), L(scene, 4, 0), scene.frames];
  const card = (i: number, tag: string, tex: string, note: React.ReactNode, color = RED) => (
    <>
      <Card x={1040} y={170} w={800} start={slot[i - 1]} end={slot[i]} color={color}>
        <div style={{ fontSize: 60, fontWeight: 900, color }}>{tag}</div>
        <div style={{ margin: '8px 0' }}>{note}</div>
      </Card>
      <div style={{ position: 'absolute', left: 1090, top: 370, opacity: win(f, slot[i - 1] + 10, slot[i]) }}>{null}</div>
      {tex && (
        <div style={{ position: 'absolute', left: 1090, top: 480, opacity: win(f, slot[i - 1] + 8, slot[i]) }}>
          <Tex tex={tex} size={72} color={INK} />
        </div>
      )}
    </>
  );
  return (
    <>
      <Svg>
        <Base c={c} />
        <Tri c={c} b={3} fill={BLUE} op={0.1} stroke={BLUE} start={0} end={slot[0] + 40} />
        <Tri c={c} b={3} fill={BLUE} op={0.3} stroke={BLUE} start={slot[2]} end={slot[3]} />
        <Tri c={c} b={6} fill={ORG} op={0.1} stroke={ORG} start={0} end={slot[0] + 40} />
        <Tri c={c} b={4} fill={GRN} op={0.35} stroke={GRN} start={L(scene, 0, 0.55)} />
        <T x={sx(c, 3.3)} y={sy(c, 2.4)} anchor="start" color={BLUE} start={L(scene, 0, 0.15)} end={slot[0] + 40}>4½</T>
        <T x={sx(c, 5.1)} y={sy(c, 0.95)} color={ORG} start={L(scene, 0, 0.3)} end={slot[0] + 40}>4½</T>
        <T x={sx(c, 2)} y={sy(c, 0.5)} color={OK} start={L(scene, 0, 0.6)} end={slot[0]}>4</T>
        {/* B: base 4 and height 2 */}
        <Seg c={c} a={[2, 0]} b={[2, 2]} color={GREY} dash="10 8" start={slot[0] + 10} end={slot[1]} />
        <T x={sx(c, 2) + 16} y={sy(c, 1.6)} anchor="start" color={INK} start={slot[0] + 10} end={slot[1]}>height 2</T>
        <T x={sx(c, 2)} y={sy(c, 0) + 64} color={INK} start={slot[0] + 10} end={slot[1]}>base 4</T>
        {/* E: horizontal distance 3 in red, real height 2 in green */}
        <Seg c={c} a={[0, 0]} b={[3, 0]} color={RED} w={12} start={slot[3] + 8} />
        <Seg c={c} a={[3, 0]} b={[3, 1]} color={RED} w={8} dash="10 8" start={slot[3] + 8} />
        <T x={sx(c, 1.5)} y={sy(c, 0) + 64} color={RED} start={slot[3] + 8}>3 across</T>
        <Seg c={c} a={[2, 0]} b={[2, 2]} color={OK} w={12} start={slot[3] + 40} />
        <T x={sx(c, 2) - 16} y={sy(c, 1.3)} anchor="end" color={OK} start={slot[3] + 40}>height 2</T>
        <Pt c={c} />
      </Svg>
      <Card x={1040} y={170} w={800} start={L(scene, 0, 0.2)} end={slot[0]} color={GRN}>
        <div style={{ fontSize: 48 }}>Steep and shallow tie at <span style={{ color: BLUE }}>4½</span>.</div>
        <div style={{ fontSize: 48 }}>A line in between gives <span style={{ color: OK }}>4</span>.</div>
      </Card>
      {card(1, 'Choice B: 6', '4+2=6', 'Added the base and the height.')}
      {card(2, 'Choice C: 8', '4\\cdot2=8', <>Forgot the <span style={{ color: RED }}>½</span>.</>)}
      {card(3, 'Choice D: 9', '3\\cdot3=9', <>The steep line, and forgot the <span style={{ color: RED }}>½</span> again.</>)}
      {card(4, 'Choice E: 12', '4\\cdot3=12', <>The <span style={{ color: RED }}>3</span> is not a height. The real height is <span style={{ color: OK }}>2</span>.</>)}
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const c = C2;
  return (
    <>
      <Svg>
        <Base c={c} glowDiag={L(scene, 1, 0.2)} glowAxis={L(scene, 1, 0.2)} />
        <Ln c={c} b={7} color={INK} w={7} dots aText="A" bText="B" start={L(scene, 1, 0.5)} />
        <Pt c={c} label="P = (5, 2)" labelStart={L(scene, 0, 0.5)} />
      </Svg>
      <QCard x={1040} y={150} w={820} size={42} tex="" start={L(scene, 0, 0.1)}>
        Now <b style={{ whiteSpace: 'nowrap' }}>P = (5, 2)</b>. The line still meets <b style={{ whiteSpace: 'nowrap' }}>y = x</b> at <b>A</b> and the positive x-axis at <b>B</b>. What is the smallest area of triangle <b>OAB</b>?
      </QCard>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const c = C2;
  return (
    <>
      <Svg>
        <Base c={c} />
        <Ln c={c} b={7} color={GREY} op={0.5} aText="A" bText="B" />
        <Pt c={c} label="P = (5, 2)" />
      </Svg>
      <QCard x={1040} y={120} w={820} size={40} tex="">
        <b>P = (5, 2)</b>. Smallest area of triangle <b>OAB</b>?
      </QCard>
      <Countdown scene={scene} seconds={5} x={1450} y={610} tick={TICK} />
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const c = C2;
  return (
    <>
      <Svg>
        <Base c={c} />
        <Tri c={c} b={6} fill={GRN} op={0.35} start={L(scene, 2, 0.3)} />
        <Ln c={c} b={5} color={BLUE} w={8} op={0.9} start={L(scene, 3, 0.3)} aText="(5, 5)" aStart={L(scene, 3, 0.5)} />
        <T x={sx(c, 5) - 16} y={sy(c, 0) + 64} anchor="end" color={BLUE} start={L(scene, 3, 0.6)}>(5, 0)</T>
        <Ln c={c} b={6} color={GRN} w={10} start={0} aText="A (4, 4)" bText="B (6, 0)" aStart={L(scene, 0, 0.7)} bStart={L(scene, 1, 0.7)} />
        <T x={sx(c, 4) - 18} y={sy(c, 4) - 24} anchor="end" color={GRN} start={0} end={L(scene, 0, 0.7)}>A</T>
        <T x={sx(c, 6)} y={sy(c, 0) + 64} color={GRN} start={0} end={L(scene, 1, 0.7)}>B</T>
        <Tick c={c} a={[4, 4]} b={[5, 2]} color={PUR} start={L(scene, 0, 0.2)} />
        <Tick c={c} a={[5, 2]} b={[6, 0]} color={PUR} start={L(scene, 0, 0.2)} />
        <Seg c={c} a={[5, 0]} b={[5, 2]} color={PUR} w={12} start={L(scene, 0, 0.35)} end={L(scene, 1, 0)} />
        <Seg c={c} a={[4, 0]} b={[4, 4]} color={PUR} w={12} start={L(scene, 0, 0.5)} end={L(scene, 1, 0)} />
        <T x={sx(c, 5) - 18} y={sy(c, 0.9)} anchor="end" color={PUR} start={L(scene, 0, 0.4)} end={L(scene, 1, 0)}>2</T>
        <T x={sx(c, 4) - 18} y={sy(c, 2.2)} anchor="end" color={PUR} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)}>4</T>
        <Arr c={c} a={[4, 4]} b={[5, 4]} color={ORG} start={L(scene, 1, 0.1)} label="1" ly={-26} />
        <Arr c={c} a={[5, 4]} b={[5, 2]} color={ORG} start={L(scene, 1, 0.25)} label="2" lx={34} ly={16} />
        <Arr c={c} a={[5, 2]} b={[6, 2]} color={ORG} start={L(scene, 1, 0.5)} label="1" ly={-26} />
        <Arr c={c} a={[6, 2]} b={[6, 0]} color={ORG} start={L(scene, 1, 0.65)} label="2" lx={34} ly={16} />
        <Pt c={c} label="P" left />
      </Svg>
      <TexRow x={1050} y={190} tex={'\\dfrac12\\cdot6\\cdot4=12'} color={OK} size={66} start={L(scene, 2, 0.3)} />
      <Badge x={1500} y={460} value="12" start={L(scene, 2, 1.0)} />
      <TexRow x={1050} y={640} tex={'\\dfrac12\\cdot5\\cdot5=12\\dfrac12>12'} color={BLUE} start={L(scene, 3, 0.55)} size={56} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const c = C1;
  const f = useCurrentFrame();
  const ph = f >= L(scene, 1, 0.5);
  return (
    <>
      <Svg>
        <Base c={c} />
        <Tri c={c} b={4} fill={GRN} op={0.3} />
        <Ln c={c} b={4} color={GRN} w={10} op={ph ? 0.6 : 1} dash={ph ? '14 10' : undefined} aText="A (2, 2)" bText="B (4, 0)" />
        <Tick c={c} a={[2, 2]} b={[3, 1]} color={PUR} start={L(scene, 0, 0.3)} />
        <Tick c={c} a={[3, 1]} b={[4, 0]} color={PUR} start={L(scene, 0, 0.3)} />
        <Poly c={c} p={GAIN} fill={GRN} op={0.35} stroke={GRN} start={L(scene, 1, 0.1)} end={L(scene, 1, 0.5)} />
        <Poly c={c} p={LOSE} fill="url(#hatch)" stroke={PUR} start={L(scene, 1, 0.1)} end={L(scene, 1, 0.5)} />
        <Ln c={c} b={3} color={BLUE} w={8} start={L(scene, 1, 0.1)} end={L(scene, 1, 0.5)} dots={false} />
        <Poly c={c} p={GAIN2} fill={GRN} op={0.35} stroke={GRN} start={L(scene, 1, 0.55)} />
        <Poly c={c} p={LOSE2} fill="url(#hatch)" stroke={PUR} start={L(scene, 1, 0.55)} />
        <Ln c={c} b={6} color={ORG} w={8} start={L(scene, 1, 0.55)} dots={false} />
        <Pt c={c} />
      </Svg>
      <Card x={1040} y={200} w={850} size={46} start={L(scene, 0, 0.25)} color={GRN}>
        Make <span style={{ color: INK }}>P</span> the <span style={{ color: OK }}>middle</span> of the cut.
      </Card>
      <Card x={1040} y={400} w={850} size={46} start={L(scene, 1, 0.3)} color={PUR}>
        Swing away: <span style={{ color: OK }}>gain</span> &gt; <span style={{ color: PUR }}>lose</span>.
      </Card>
      <SignOff start={L(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-test': SolTest,
  'sol1-middle': SolMiddle,
  'sol1-swing-right': SwingRight,
  'sol1-swing-left': SwingLeft,
  'sol2-pieces': SolPieces,
  'sol2-square': SolSquare,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the wedge, the dot P, a steep blue and a shallow orange line. No numbers, no best line. */
export const Thumb: React.FC = () => {
  const ox = 50, oy = 570, u = 80;
  const X = (x: number) => ox + u * x, Y = (y: number) => oy - u * y;
  const ln = (b: number, col: string) => {
    const t = b / (b - 2);
    const k = (v: number) => [X(t + (b - t) * v), Y(t + (0 - t) * v)];
    const [p0, p1] = [k(-0.15), k(1.1)];
    return (
      <g key={b}>
        <path d={`M${p0[0]} ${p0[1]} L${p1[0]} ${p1[1]}`} stroke={col} strokeWidth={16} strokeLinecap="round" />
        <circle cx={X(t)} cy={Y(t)} r={15} fill={col} />
        <circle cx={X(b)} cy={Y(0)} r={15} fill={col} />
      </g>
    );
  };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Which Line</span>, <span key="b" style={{ color: C.red }}>Wins?</span>]}>
      <svg width={660} height={660} viewBox="0 0 660 660" style={{ overflow: 'hidden' }}>
        <path d={`M${X(-0.3)} ${Y(0)} L${X(6.9)} ${Y(0)}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d={`M${X(0)} ${Y(0)} L${X(4)} ${Y(4)}`} stroke="#666" strokeWidth={8} strokeLinecap="round" />
        {ln(3, BLUE)}
        {ln(6, ORG)}
        <circle cx={X(3)} cy={Y(1)} r={20} fill={INK} stroke="#fff" strokeWidth={6} />
      </svg>
    </ThumbFrame>
  );
};
