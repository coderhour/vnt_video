import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-15-sat-exponential-two-points';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- the maths (same formulas as verify.py) ----------
type Fn = (x: number) => number;
export const f2: Fn = (x) => 2 * 3 ** x; // f(x) = 2 * 3^x
export const GREEN = C.primary;
export const VIO = C.violet;
export const AMB = C.amber;
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const MINUS = '−';

// ---------- plot helper: maths coordinates (y up) -> pixels ----------
type Curve = { fn: Fn; color: string; w?: number; o?: number; p?: number; x0?: number; x1?: number };
export type Geo = { ox: number; oy: number; kx: number; ky: number; xr: [number, number]; yr: [number, number] };
type PlotProps = Geo & {
  id: string; curves: Curve[]; xt?: number[]; nums?: number; axisO?: number; size?: number;
  children?: (m: (x: number, y: number) => Pt) => React.ReactNode;
};

export const Plot: React.FC<PlotProps> = ({ ox, oy, kx, ky, xr, yr, id, curves, xt = [], nums = 0, axisO = 1, size = 40, children }) => {
  const m = (x: number, y: number): Pt => [ox + x * kx, oy - y * ky];
  const [x0, y1] = m(xr[0], yr[1]);
  const [x1, y0] = m(xr[1], yr[0]);
  const path = (fn: Fn, a: number, b: number) => {
    const pts: string[] = [];
    const d = b >= a ? 0.05 : -0.05;
    for (let x = a; d > 0 ? x <= b + 1e-9 : x >= b - 1e-9; x += d) pts.push(m(x, fn(x)).join(' '));
    return `M ${pts.join(' L ')}`;
  };
  const [ax, ay] = m(0, 0);
  const head = (x: number, y: number, dx: number, dy: number) => `M ${x - 14 * dx - 9 * dy} ${y - 14 * dy + 9 * dx} L ${x} ${y} L ${x - 14 * dx + 9 * dy} ${y - 14 * dy - 9 * dx}`;
  return (
    <>
      <defs>
        <clipPath id={id}>
          <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} />
        </clipPath>
      </defs>
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} rx={18} fill={C.card} opacity={axisO} />
      <g opacity={axisO} stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <line x1={x0 + 8} y1={ay} x2={x1 - 4} y2={ay} />
        <line x1={ax} y1={y0 - 8} x2={ax} y2={y1 + 4} />
        <path d={head(x1 - 4, ay, 1, 0)} />
        <path d={head(ax, y1 + 4, 0, -1)} />
        <text x={x1 - 14} y={ay - 18} fill={C.ink} stroke="none" fontFamily={NUNITO} fontWeight={800} fontSize={size} textAnchor="end">x</text>
        <text x={ax + 22} y={y1 + 40} textAnchor="start" fill={C.ink} stroke="none" fontFamily={NUNITO} fontWeight={800} fontSize={size}>y</text>
      </g>
      {nums > 0 && (
        <g opacity={nums} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={size - 4} textAnchor="middle">
          {xt.map((t) => <text key={`x${t}`} x={m(t, 0)[0]} y={ay + 30} dominantBaseline="central">{t}</text>)}
        </g>
      )}
      <g clipPath={`url(#${id})`}>
        {curves.map((c, i) => (c.o ?? 1) <= 0 || (c.p ?? 1) <= 0 ? null : (
          <path key={i} d={path(c.fn, c.x0 ?? xr[0], c.x1 ?? xr[1])} fill="none" stroke={c.color} strokeWidth={c.w ?? 9} strokeLinecap="round" strokeLinejoin="round" opacity={c.o ?? 1} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - (c.p ?? 1)} />
        ))}
      </g>
      {children?.(m)}
    </>
  );
};

export const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

export const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = AMB, r = 15, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke={C.card} strokeWidth={4} opacity={o} />;

export const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 30 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

/** Gold "?" badge on the y-axis (the unknown f(0)). */
export const QMark: React.FC<{ p: Pt; o: number; r?: number; pulse?: number }> = ({ p, o, r = 30, pulse = 0 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {pulse > 0 && <circle cx={p[0]} cy={p[1]} r={r + 8 + 16 * pulse} fill="none" stroke={AMB} strokeWidth={6} opacity={1 - pulse} />}
      <circle cx={p[0]} cy={p[1]} r={r} fill={AMB} stroke={C.card} strokeWidth={4} />
      <text x={p[0]} y={p[1] + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.4} textAnchor="middle" dominantBaseline="central">?</text>
    </g>
  );

// Main graph window: x in [-0.6, 5.6], y in [-340, 520] (non-square so the red line fits). No y-axis numbers.
const G: Geo = { ox: 169, oy: 555, kx: 115, ky: 0.82, xr: [-0.6, 5.6], yr: [-340, 520] };
const XT = [1, 2, 3, 4, 5];

type GraphProps = {
  id: string; geo?: Geo; main?: number; ext?: number; red?: number; q?: number; pts?: number; lab?: number;
  chip?: number; cross?: number; callout?: number; pulsePts?: number; pulseQ?: number; opacity?: number;
};

/** The shared graph: curve only on [2, 5] until `ext` (the reveal), trap line, points, "?" and the (0, 2) callout. */
const Graph: React.FC<GraphProps> = ({ id, geo = G, main = 1, ext = 0, red = 0, q = 0, pts = 1, lab = 1, chip = 0, cross = 0, callout = 0, pulsePts = 0, pulseQ = 0, opacity = 1 }) => (
  <Stage>
    <g opacity={opacity}>
      <Plot {...geo} id={id} nums={1} xt={XT} curves={[
        { fn: f2, color: GREEN, x0: 2, x1: 5, p: main },
        { fn: f2, color: GREEN, x0: 2, x1: geo.xr[0], p: ext },
        { fn: f2, color: GREEN, x0: 5, x1: geo.xr[1], p: ext },
      ]}>
        {(m) => {
          const a = m(5, 486);
          const b = m(0, -294);
          const e: Pt = [a[0] + (b[0] - a[0]) * red, a[1] + (b[1] - a[1]) * red];
          const s = geo.kx / 115;
          return (
            <>
              {red > 0 && <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={C.red} strokeWidth={8 * Math.max(s, 0.8)} strokeDasharray="26 16" strokeLinecap="round" />}
              {chip > 0 && (
                <g opacity={chip * (1 - 0.55 * cross)}>
                  <circle cx={b[0]} cy={b[1]} r={13} fill={C.red} stroke={C.card} strokeWidth={4} />
                  <rect x={b[0] + 34} y={b[1] - 28} width={160} height={62} rx={18} fill={C.card} stroke={C.red} strokeWidth={5} />
                  <text x={b[0] + 114} y={b[1] + 3} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">{MINUS}294</text>
                  {cross > 0 && <line x1={b[0] + 44} y1={b[1] + 4} x2={b[0] + 186} y2={b[1] + 4} stroke={C.red} strokeWidth={4} strokeLinecap="round" opacity={cross} />}
                </g>
              )}
              <QMark p={m(0, 70)} o={q} pulse={pulseQ} />
              <Dot p={m(2, 18)} o={pts} />
              <Dot p={m(5, 486)} o={pts} />
              {pulsePts > 0 && <><Ring p={m(2, 18)} color={AMB} o={1 - pulsePts} r={22 + 22 * pulsePts} /><Ring p={m(5, 486)} color={AMB} o={1 - pulsePts} r={22 + 22 * pulsePts} /></>}
              <Lbl p={[m(2, 18)[0] - 24, m(2, 18)[1] - 44]} text="(2, 18)" o={lab * pts} anchor="end" />
              <Lbl p={[m(5, 486)[0] - 30, m(5, 486)[1] - 4]} text="(5, 486)" o={lab * pts} anchor="end" />
              {callout > 0 && (
                <g opacity={callout}>
                  <line x1={m(0, 2)[0] + 6} y1={m(0, 2)[1] - 8} x2={m(0, 2)[0] + 28} y2={m(0, 2)[1] - 130} stroke={AMB} strokeWidth={5} strokeLinecap="round" />
                  <Dot p={m(0, 2)} r={14} />
                  <Lbl p={[m(0, 2)[0] + 40, m(0, 2)[1] - 156]} text="(0, 2)" anchor="start" />
                </g>
              )}
            </>
          );
        }}
      </Plot>
    </g>
  </Stage>
);

// ---------- table of values (HTML cells + SVG arrows) ----------
type Cell = { t: string; o: number; c?: string; hot?: boolean };
const LABW = 130;
const cellX = (x: number, labelW: number, cw: number, i: number) => x + labelW + cw * i + cw / 2;

export const Tbl: React.FC<{ x: number; y: number; n?: number; cw?: number; labelW?: number; fname?: string; cells: Cell[]; o?: number; k?: number }> = ({ x, y, n = 6, cw = 140, labelW = LABW, fname = 'f(x)', cells, o = 1, k = 1 }) => (
  <div style={{ opacity: o }}>
    <div style={{ position: 'absolute', left: x, top: y, height: 70 * k, width: labelW, display: 'flex', alignItems: 'center', fontSize: 48 * k, fontWeight: 800, color: C.muted }}>{labelW > 0 ? 'x' : ''}</div>
    <div style={{ position: 'absolute', left: x, top: y + 78 * k, height: 96 * k, width: labelW, display: 'flex', alignItems: 'center', fontSize: 48 * k, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{labelW > 0 ? fname : ''}</div>
    {Array.from({ length: n }, (_, i) => {
      const c = cells[i] ?? { t: '', o: 0 };
      return (
        <div key={i}>
          <div style={{ position: 'absolute', left: x + labelW + cw * i, top: y, width: cw, height: 70 * k, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52 * k, fontWeight: 800, color: C.muted }}>{i}</div>
          <div style={{ position: 'absolute', left: x + labelW + cw * i + 5, top: y + 78 * k, width: cw - 10, height: 96 * k, boxSizing: 'border-box', background: C.card, borderRadius: 18, border: `4px solid ${c.hot ? AMB : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56 * k, fontWeight: 900, color: c.c ?? C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: c.o }}>{c.t}</span>
          </div>
        </div>
      );
    })}
  </div>
);

/** Hop arrows under the table: dir 1 = left to right, -1 = right to left. */
export const Hops: React.FC<{ x: number; y: number; n?: number; cw?: number; labelW?: number; dir: 1 | -1; label: string; color: string; os: number[]; size?: number }> = ({ x, y, n = 5, cw = 140, labelW = LABW, dir, label, color, os, size = 46 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const o = os[i] ?? 0;
      if (o <= 0) return null;
      const c0 = cellX(x, labelW, cw, i);
      const c1 = cellX(x, labelW, cw, i + 1);
      const a = dir === 1 ? c0 + 26 : c1 - 26;
      const b = dir === 1 ? c1 - 26 : c0 + 26;
      const mid = (c0 + c1) / 2;
      const len = Math.hypot(b - mid, -46);
      const ux = (b - mid) / len;
      const uy = -46 / len;
      const tip = `${b},${y} ${b - 20 * ux + 10 * uy},${y - 20 * uy - 10 * ux} ${b - 20 * ux - 10 * uy},${y - 20 * uy + 10 * ux}`;
      return (
        <g key={i} opacity={o}>
          <path d={`M ${a} ${y} Q ${mid} ${y + 46} ${b} ${y}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />
          <polygon points={tip} fill={color} />
          <text x={mid} y={y + 66} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{label}</text>
        </g>
      );
    })}
  </>
);

/** A tex row at an absolute position. */
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string }> = ({ x, y, tex, start, size = 56, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const FQ = 'f(x) = a \\cdot b^x';

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [at(scene, 0, 0.3), at(scene, 0, 0.85)], [0, 1], clamp);
  return (
    <>
      <Graph id="p-intro" main={ease(f, 2, 30)} red={draw} chip={ease(f, at(scene, 0, 0.85), 10)} cross={ease(f, at(scene, 1, 0.05), 8)} pts={ease(f, 2, 14)} q={ease(f, at(scene, 1, 0.35), 12)} />
      <div style={{ position: 'absolute', left: 940, top: 230, width: 880, ...fadeUp(f, at(scene, 0, 0.4)) }}>
        <div style={{ fontSize: 50, fontWeight: 800, color: C.muted }}>a straight line through both points says</div>
        <div style={{ fontSize: 150, fontWeight: 900, color: C.red, lineHeight: 1.1, marginTop: 10 }}>{MINUS}294</div>
      </div>
      <div style={{ position: 'absolute', left: 1500, top: 330, fontSize: 200, fontWeight: 900, color: C.red, lineHeight: 1, ...fadeUp(f, at(scene, 1, 0.05)) }}>✗</div>
      <div style={{ position: 'absolute', left: 940, top: 560, fontSize: 64, fontWeight: 900, color: GREEN, ...fadeUp(f, at(scene, 1, 0.45)) }}>
        it is a curve, not a line
      </div>
    </>
  );
};

const PromptCard: React.FC<{ x: number; y: number; w: number; f: number; scene: Scene; marks?: boolean }> = ({ x, y, w, f, scene, marks = true }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 6) }}>
    The function <Tex tex="f" size={50} /> is defined by <span style={{ whiteSpace: 'nowrap' }}><Tex tex={FQ} size={52} /></span>, where <Tex tex="a" size={50} /> and <Tex tex="b" size={50} /> are positive constants. If{' '}
    <span style={{ whiteSpace: 'nowrap' }}>{marks ? <Mark on={at(scene, 2, 0.1)}><Tex tex="f(2) = 18" size={52} /></Mark> : <Tex tex="f(2) = 18" size={52} />}</span> and{' '}
    <span style={{ whiteSpace: 'nowrap' }}>{marks ? <Mark on={at(scene, 2, 0.35)}><Tex tex="f(5) = 486" size={52} /></Mark> : <Tex tex="f(5) = 486" size={52} />}</span>, what is the value of <Tex tex="f(0)" size={52} />?
  </div>
);

const CHOICES = ['-294', '2', '3', '6'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Graph id="p-q" q={1} />
      <PromptCard x={860} y={135} w={990} f={f} scene={scene} marks={false} />
      <Choices x={860} y={560} start={(i) => 8 + i * 3} items={CHOICES.map((v) => <Tex key={v} tex={v} size={50} />)} />
      <div style={{ position: 'absolute', left: 860, top: 700, ...fadeUp(f, at(scene, 4, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 860;
  const pulse = (a: number) => {
    const t = (f - a) / 24;
    return t >= 0 && t <= 1 ? t : 0;
  };
  const cells: Cell[] = [
    { t: '?', o: ease(f, at(scene, 2, 0.1), 10), c: AMB, hot: f >= at(scene, 2, 0.1) },
    { t: '', o: 0 },
    { t: '18', o: ease(f, at(scene, 1, 0.3), 10), c: AMB, hot: f >= at(scene, 1, 0.3) },
    { t: '', o: 0 },
    { t: '', o: 0 },
    { t: '486', o: ease(f, at(scene, 1, 0.6), 10), c: AMB, hot: f >= at(scene, 1, 0.6) },
  ];
  const hops = [0, 1, 2, 3, 4].map((i) => ease(f, at(scene, 0, 0.35 + i * 0.1), 10));
  return (
    <>
      <Graph id="p-asked" q={1} pulsePts={Math.max(pulse(at(scene, 1, 0.3)), pulse(at(scene, 1, 0.6)))} pulseQ={pulse(at(scene, 2, 0.15))} />
      <div style={{ position: 'absolute', left: X, top: 150, ...fadeUp(f, 4) }}><Tex tex={FQ} size={64} /></div>
      <Tbl x={X} y={260} cells={cells} o={ease(f, at(scene, 0, 0.1), 12)} />
      <Stage><Hops x={X} y={444} dir={1} label="×b" color={GREEN} os={hops} /></Stage>
      <div style={{ position: 'absolute', left: X, top: 560, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={fadeUp(f, at(scene, 1, 0.25))}><Mark on={at(scene, 1, 0.3)}><Tex tex="f(2) = 18" size={60} /></Mark></div>
        <div style={fadeUp(f, at(scene, 1, 0.55))}><Mark on={at(scene, 1, 0.6)}><Tex tex="f(5) = 486" size={60} /></Mark></div>
        <div style={fadeUp(f, at(scene, 2, 0.1))}><Mark on={at(scene, 2, 0.15)}><Tex tex="f(0) = \; ?" size={60} /></Mark></div>
      </div>
    </>
  );
};

const makePause = (seconds: number, kind: 'f' | 'g'): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const g = kind === 'g';
  const rows = g
    ? ['g(x) = a \\cdot b^x', 'g(2) = 80', 'g(4) = 20']
    : [FQ, 'f(2) = 18', 'f(5) = 486'];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 950, background: C.card, borderRadius: 32, padding: '36px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 42, fontWeight: 700, marginBottom: 14 }}>a and b are positive constants.</div>
        {rows.map((t, i) => <div key={i} style={{ marginBottom: 10 }}><Tex tex={t} size={60} color={i === 0 ? GREEN : undefined} /></div>)}
        <div style={{ fontSize: 52, fontWeight: 900, marginTop: 12 }}>What is <Tex tex={g ? 'g(0)' : 'f(0)'} size={58} />?</div>
      </div>
      {!g && <Choices x={100} y={745} start={() => 10} items={CHOICES.map((v) => <Tex key={v} tex={v} size={50} />)} />}
      <Countdown scene={scene} seconds={seconds} x={1440} y={480} tick={TICK} />
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 860;
  const cells: Cell[] = [
    { t: '?', o: 1, c: AMB }, { t: '?', o: 1, c: AMB }, { t: '18', o: 1 }, { t: '?', o: 1, c: AMB }, { t: '?', o: 1, c: AMB }, { t: '486', o: 1 },
  ];
  const lab = f >= at(scene, 5, 0.2) ? '×3' : '×b';
  const hops = [0, 1, 2, 3, 4].map((i) => ease(f, at(scene, 1, 0.35 + i * 0.1), 10));
  const br = ease(f, at(scene, 2, 0.2), 14);
  const c2 = cellX(X, LABW, 140, 2);
  const c5 = cellX(X, LABW, 140, 5);
  const bY = 480;
  return (
    <>
      <Graph id="p-s1" q={1} />
      <Tbl x={X} y={150} cells={cells} o={ease(f, at(scene, 0, 0.3), 12)} />
      <Stage>
        <Hops x={X} y={334} dir={1} label={lab} color={GREEN} os={hops} />
        <g opacity={br} stroke={AMB} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M ${c2} ${bY - 16} L ${c2} ${bY} L ${c5} ${bY} L ${c5} ${bY - 16}`} />
        </g>
        <Lbl p={[(c2 + c5) / 2, bY + 40]} text="3 steps" color={AMB} size={52} o={br} />
      </Stage>
      <TexRow x={X} y={565} start={at(scene, 3, 0.35)} tex="18 \cdot b \cdot b \cdot b = 486" />
      <TexRow x={X} y={650} start={at(scene, 4, 0.2)} tex="b^3 = 486 \div 18 = 27" />
      <TexRow x={X} y={735} start={at(scene, 5, 0.1)} tex={`b = ${cl(C.green, '3')}`} size={64} />
      <div style={{ position: 'absolute', left: X + 330, top: 745, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 5, 0.3)) }}><Tex tex="3^3 = 27" size={52} color={C.muted} /></div>
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 860;
  const reveal = at(scene, 4, 0.35);
  const ext = ease(f, reveal, 26);
  const fill = (a: number) => ease(f, a, 10);
  const cells: Cell[] = [
    { t: f >= at(scene, 3, 0.7) ? '2' : '?', o: f >= at(scene, 3, 0.7) ? fill(at(scene, 3, 0.7)) : 1, c: f >= at(scene, 3, 0.7) ? C.green : AMB, hot: f >= at(scene, 3, 0.7) },
    { t: f >= at(scene, 2, 0.65) ? '6' : '?', o: f >= at(scene, 2, 0.65) ? fill(at(scene, 2, 0.65)) : 1, c: f >= at(scene, 2, 0.65) ? C.ink : AMB },
    { t: '18', o: 1 },
    { t: f >= at(scene, 0, 0.35) ? '54' : '?', o: f >= at(scene, 0, 0.35) ? fill(at(scene, 0, 0.35)) : 1, c: f >= at(scene, 0, 0.35) ? C.ink : AMB },
    { t: f >= at(scene, 0, 0.6) ? '162' : '?', o: f >= at(scene, 0, 0.6) ? fill(at(scene, 0, 0.6)) : 1, c: f >= at(scene, 0, 0.6) ? C.ink : AMB },
    { t: '486', o: 1 },
  ];
  const flip = f >= at(scene, 1, 0.55);
  const hopsR = [0, 1, 2, 3, 4].map(() => (flip ? fadeTo(f, at(scene, 1, 0.55), 0, 8) : 1));
  const hopsL = [0, 1, 2, 3, 4].map((i) => ease(f, at(scene, 1, 0.55 + 0.05 * (4 - i)), 10));
  const chk = ease(f, at(scene, 0, 0.88), 10);
  const c5 = cellX(X, LABW, 140, 5);
  return (
    <>
      <Graph id="p-s1b" q={1 - ext} ext={ext} callout={ease(f, reveal + 20, 14)} />
      <Tbl x={X} y={150} cells={cells} />
      <Stage>
        <Hops x={X} y={334} dir={1} label="×3" color={GREEN} os={hopsR} />
        <Hops x={X} y={334} dir={-1} label="÷3" color={AMB} os={hopsL} />
        {chk > 0 && (
          <g opacity={chk}>
            <circle cx={c5 + 58} cy={150 + 78} r={26} fill={C.green} stroke={C.card} strokeWidth={4} />
            <path d={`M ${c5 + 46} ${150 + 78} L ${c5 + 55} ${150 + 88} L ${c5 + 72} ${150 + 68}`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </Stage>
      <div style={{ position: 'absolute', left: X, top: 560, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <Tex tex={`b = 3 \\;\\text{is not the answer}`} size={56} color={C.muted} />
      </div>
      <div style={{ position: 'absolute', left: X, top: 670, background: C.card, border: `6px solid ${C.green}`, borderRadius: 26, padding: '8px 40px', whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(33,196,93,0.18)', ...fadeUp(f, at(scene, 4, 0.3)) }}>
        <Tex tex={`f(0) = ${cl(C.green, '2')} \\quad (\\text{B})`} size={76} />
      </div>
      <Answer x={1700} y={740} value="2" start={at(scene, 4, 0.88)} chime={CHIME} />
      <Confetti x={1700} y={740} start={at(scene, 4, 0.88)} seed={21} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 860;
  const cx = f >= at(scene, 2, 0.5) ? '\\cancel{a}' : 'a';
  return (
    <>
      <Graph id="p-s2" ext={1} callout={1} q={0} />
      <TexRow x={X} y={105} start={at(scene, 1, 0.1)} size={52} tex={`\\textcircled{1}\\; a \\cdot b^2 = 18`} />
      <TexRow x={X} y={185} start={at(scene, 1, 0.55)} size={52} tex={`\\textcircled{2}\\; a \\cdot b^5 = 486`} />
      <TexRow x={X} y={270} start={at(scene, 2, 0.15)} size={52} tex={`\\dfrac{${cx} \\cdot b^5}{${cx} \\cdot b^2} = ${cl(GREEN, 'b^3')}`} />
      <TexRow x={X} y={425} start={at(scene, 3, 0.2)} size={52} tex={`b^3 = \\dfrac{486}{18} = 27 \\;\\Rightarrow\\; b = ${cl(C.green, '3')}`} />
      <TexRow x={X} y={580} start={at(scene, 4, 0.2)} size={52} tex={`a \\cdot 9 = 18 \\;\\Rightarrow\\; a = ${cl(C.green, '2')}`} />
      <TexRow x={X} y={665} start={at(scene, 5, 0.1)} size={52} tex={`f(0) = a \\cdot ${cl(AMB, 'b^0')} = a \\cdot 1 = ${cl(C.green, '2')}`} />
      <div style={{ position: 'absolute', left: X, top: 760, display: 'flex', gap: 22, ...fadeUp(f, at(scene, 6, 0.3)) }}>
        <div style={{ background: GREEN, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap' }}>x’s near: table</div>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap' }}>far apart: divide</div>
      </div>
    </>
  );
};

const GEO3: Geo = { ox: 964, oy: 551, kx: 140, ky: 0.81, xr: [-0.6, 5.6], yr: [-340, 520] };

const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pO = ease(f, at(scene, 1, 0.3), 14);
  const fit = ease(f, at(scene, 3, 0.3), 24);
  const row = (o: number): React.CSSProperties => ({ padding: '20px 28px', borderBottom: `3px solid ${C.line}`, display: 'flex', gap: 24, alignItems: 'center', opacity: o });
  const expr = f >= at(scene, 4, 0.15) ? 'y = 2 \\cdot 3^x' : `y_1 ${cl(AMB, '\\sim')} a \\cdot b^{x_1}`;
  return (
    <>
      {/* our own calculator-style panel */}
      <div style={{ position: 'absolute', left: 60, top: 130, width: 760, height: 700, background: C.card, borderRadius: 26, border: `4px solid ${C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.2)) }}>
        <div style={{ height: 70, borderBottom: `4px solid ${C.line}`, padding: '10px 28px', fontSize: 38, fontWeight: 800, color: C.muted }}>graphing calculator</div>
        <div style={{ ...row(ease(f, at(scene, 1, 0.15), 10)), flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
          <div style={{ display: 'flex', gap: 80, fontSize: 48, fontWeight: 800, color: C.muted, marginLeft: 20 }}><Tex tex="x_1" size={52} color={C.muted} /><Tex tex="y_1" size={52} color={C.muted} /></div>
          <div style={{ display: 'flex', gap: 60, marginLeft: 20, ...fadeUp(f, at(scene, 1, 0.3)) }}><div style={{ width: 80, fontSize: 56, fontWeight: 900 }}>2</div><div style={{ fontSize: 56, fontWeight: 900 }}>18</div></div>
          <div style={{ display: 'flex', gap: 60, marginLeft: 20, ...fadeUp(f, at(scene, 1, 0.6)) }}><div style={{ width: 80, fontSize: 56, fontWeight: 900 }}>5</div><div style={{ fontSize: 56, fontWeight: 900 }}>486</div></div>
        </div>
        <div style={row(ease(f, at(scene, 2, 0.25), 10))}>
          <div style={{ width: 20, height: 20, borderRadius: 10, background: GREEN }} />
          <Tex tex={expr} size={56} />
          {f < at(scene, 4, 0.15) && <span style={{ fontSize: 40, fontWeight: 800, color: AMB, marginLeft: 20, whiteSpace: 'nowrap' }}>~ = fit</span>}
        </div>
        <div style={{ ...row(ease(f, at(scene, 3, 0.1), 10)), borderBottom: 'none' }}>
          <div style={{ background: C.primarySoft, borderRadius: 18, padding: '10px 30px', whiteSpace: 'nowrap' }}>
            <Tex tex={`a = ${cl(C.green, '2')},\\;\\; b = ${cl(C.green, '3')}`} size={58} />
          </div>
        </div>
      </div>
      <Stage>
        <g opacity={pO}>
          <Plot {...GEO3} id="p-s3" nums={1} xt={XT} curves={[{ fn: f2, color: GREEN, p: fit }]}>
            {(m) => (
              <>
                <Dot p={m(2, 18)} />
                <Dot p={m(5, 486)} />
                <Lbl p={[m(2, 18)[0] - 24, m(2, 18)[1] - 44]} text="(2, 18)" anchor="end" />
                <Lbl p={[m(5, 486)[0] - 30, m(5, 486)[1] - 4]} text="(5, 486)" anchor="end" />
                <g opacity={ease(f, at(scene, 4, 0.5), 12)}>
                  <line x1={m(0, 2)[0] + 6} y1={m(0, 2)[1] - 8} x2={m(0, 2)[0] + 28} y2={m(0, 2)[1] - 130} stroke={AMB} strokeWidth={5} strokeLinecap="round" />
                  <Dot p={m(0, 2)} r={14} />
                  <Lbl p={[m(0, 2)[0] + 40, m(0, 2)[1] - 156]} text="(0, 2)" anchor="start" />
                </g>
              </>
            )}
          </Plot>
        </g>
      </Stage>
    </>
  );
};

// Trap cards.
const CARD_X = [60, 670, 1280];
const CARD_W = 580;
const CARD_TOP = 100;
const CARD_H = 650;

const MiniCard: React.FC<{ i: number; start: number; answer: string; note: string; noteStart: number; strike?: number; children?: React.ReactNode }> = ({ i, start, answer, note, noteStart, strike = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: CARD_X[i], top: CARD_TOP, width: CARD_W, height: CARD_H, background: C.card, borderRadius: 28, border: `5px solid ${C.red}`, boxShadow: '0 8px 30px rgba(239,67,67,0.1)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 24, top: 6, fontSize: 70, fontWeight: 900, color: C.red, lineHeight: 1.2 }}>
        {answer}
        {strike > 0 && <div style={{ position: 'absolute', left: -6, top: 36, height: 9, width: `${strike * 100}%`, maxWidth: 190, background: C.ink, borderRadius: 5 }} />}
      </div>
      <div style={{ position: 'absolute', left: 215, top: 34, fontSize: 32, fontWeight: 800, color: C.red, whiteSpace: 'nowrap', ...fadeUp(f, noteStart) }}>{note}</div>
      {children}
    </div>
  );
};

const CRow: React.FC<{ top: number; start: number; tex: string; size?: number }> = ({ top, start, tex, size = 52 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 24, top, whiteSpace: 'nowrap', ...fadeUp(f, start) }}><Tex tex={tex} size={size} /></div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mini: Geo = { ox: CARD_X[0] + 30 + 50, oy: 609, kx: 84, ky: 0.2, xr: [-0.6, 5.6], yr: [-340, 520] };
  const g1 = ease(f, at(scene, 1, 0.55), 18);
  const hops1 = [0, 1].map((i) => ease(f, at(scene, 5, 0.3 + 0.2 * i), 10));
  const hops2 = [0, 1].map((i) => ease(f, at(scene, 6, 0.55 + 0.15 * i), 10));
  const sx1 = CARD_X[1] + 27;
  const sx2 = CARD_X[2] + 27;
  return (
    <>
      <MiniCard i={0} start={at(scene, 0, 0.3)} answer={`${MINUS}294`} note="treating f like a line" noteStart={at(scene, 1, 0.5)} strike={ease(f, at(scene, 4, 0.7), 14)}>
        <CRow top={86} start={at(scene, 2, 0.15)} tex="486 - 18 = 468" />
        <CRow top={148} start={at(scene, 2, 0.45)} tex="468 \div 3 = 156" />
        <CRow top={210} start={at(scene, 2, 0.75)} tex="+156 \;\; +156 \;\; +156" size={42} />
        <CRow top={272} start={at(scene, 3, 0.15)} tex="18 - 2 \cdot 156" />
        <CRow top={334} start={at(scene, 3, 0.55)} tex={`= 18 - 312 = ${cl(C.red, `${MINUS}294`)}`} />
        <CRow top={590} start={at(scene, 4, 0.3)} tex="a, b > 0 \;\Rightarrow\; f(x) > 0" size={44} />
      </MiniCard>
      <MiniCard i={1} start={at(scene, 0, 0.55)} answer="3" note="b, the growth factor" noteStart={at(scene, 5, 0.1)}>
        <CRow top={96} start={at(scene, 5, 0.25)} tex="b = 3" />
        <CRow top={168} start={at(scene, 5, 0.6)} tex={`\\text{but we want } ${cl(C.red, 'f(0)')}`} size={48} />
      </MiniCard>
      <MiniCard i={2} start={at(scene, 0, 0.8)} answer="6" note="that is f(1)" noteStart={at(scene, 6, 0.1)}>
        <CRow top={96} start={at(scene, 6, 0.2)} tex={`18 \\div 3 = ${cl(C.red, '6')} = f(1)`} />
        <CRow top={168} start={at(scene, 6, 0.6)} tex={`\\text{2 steps back: } \\div 3 \\;\\; \\div 3`} size={40} />
      </MiniCard>
      <Tbl x={sx1} y={355} n={3} cw={175} labelW={0} cells={[{ t: '?', o: 1, c: AMB }, { t: '6', o: 1 }, { t: '18', o: 1 }]} o={ease(f, at(scene, 5, 0.2), 12)} />
      <Tbl x={sx2} y={355} n={3} cw={175} labelW={0} cells={[{ t: f >= at(scene, 6, 0.8) ? '2' : '?', o: 1, c: f >= at(scene, 6, 0.8) ? C.green : AMB }, { t: '6', o: 1, c: C.red, hot: true }, { t: '18', o: 1 }]} o={ease(f, at(scene, 6, 0.2), 12)} />
      <Stage>
        <Hops x={sx1} y={545} n={2} cw={175} labelW={0} dir={1} label="×3" color={GREEN} os={hops1} />
        <Hops x={sx2} y={545} n={2} cw={175} labelW={0} dir={-1} label="÷3" color={AMB} os={hops2} />
        <Plot {...mini} id="p-t1" size={34} axisO={g1} curves={[{ fn: f2, color: GREEN, w: 7, p: g1 }]}>
          {(m) => {
            const b = m(0, -294);
            return (
              <>
                <line x1={m(5, 486)[0]} y1={m(5, 486)[1]} x2={b[0]} y2={b[1]} stroke={C.red} strokeWidth={6} strokeDasharray="18 12" strokeLinecap="round" opacity={g1} />
                <Dot p={m(2, 18)} r={10} o={g1} />
                <Dot p={m(5, 486)} r={10} o={g1} />
                <Dot p={b} r={10} color={C.red} o={g1} />
              </>
            );
          }}
        </Plot>
      </Stage>
      <div style={{ position: 'absolute', left: 300, top: 770, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${C.primary}`, borderRadius: 999, padding: '2px 40px', fontSize: 44, fontWeight: 900, boxShadow: '0 6px 20px rgba(12,194,129,0.18)', ...fadeUp(f, at(scene, 7, 0.1)) }}>
        exponential: <span style={{ color: C.primary }}>× not +</span> · count the steps
      </div>
    </>
  );
};

// Variant: g(x) = a b^x, g(2) = 80, g(4) = 20, g(0)?
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={300} y={125} color={VIO} style={fadeUp(f, at(scene, 0, 0.2))}>this time it shrinks</Pill>
      <div style={{ position: 'absolute', left: 300, top: 220, width: 1320, background: C.card, borderRadius: 32, padding: '36px 56px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <div style={{ ...fadeUp(f, at(scene, 1, 0.15)) }}><Tex tex="g(x) = a \cdot b^x" size={66} color={GREEN} /><span style={{ fontSize: 44, fontWeight: 700, marginLeft: 36 }}>a, b positive constants</span></div>
        <div style={{ display: 'flex', gap: 80, marginTop: 24 }}>
          <div style={fadeUp(f, at(scene, 2, 0.15))}><Tex tex="g(2) = 80" size={66} /></div>
          <div style={fadeUp(f, at(scene, 2, 0.4))}><Tex tex="g(4) = 20" size={66} /></div>
        </div>
        <div style={{ marginTop: 30, fontSize: 56, fontWeight: 900, ...fadeUp(f, at(scene, 2, 0.65)) }}>What is <Mark on={at(scene, 2, 0.8)}><Tex tex="g(0)" size={62} /></Mark>?</div>
      </div>
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 100;
  const CW = 170;
  const c3 = f >= at(scene, 2, 0.5);
  const reveal = at(scene, 4, 0.4);
  const fill = (a: number) => ease(f, a, 10);
  const c1 = f >= at(scene, 3, 0.7);
  const c0 = f >= reveal;
  const cells: Cell[] = [
    { t: c0 ? '320' : '?', o: c0 ? fill(reveal) : 1, c: c0 ? C.green : AMB, hot: c0 },
    { t: c1 ? '160' : '?', o: c1 ? fill(at(scene, 3, 0.7)) : 1, c: c1 ? C.ink : AMB },
    { t: '80', o: 1 },
    { t: c3 ? '40' : '?', o: c3 ? fill(at(scene, 2, 0.5)) : 1, c: c3 ? C.ink : AMB },
    { t: '20', o: 1 },
  ];
  const hopsR = [0, 1, 2, 3].map((i) => ease(f, at(scene, 2, 0.15 + 0.08 * i), 10));
  const hopsL = [0, 1, 2, 3].map((i) => ease(f, at(scene, 2, 0.6 + 0.08 * (3 - i)), 10));
  return (
    <>
      <TexRow x={X + 20} y={165} start={at(scene, 0, 0.05)} size={54} tex="a \cdot b^2 = 80" />
      <TexRow x={X + 20} y={240} start={at(scene, 0, 0.2)} size={54} tex="a \cdot b^4 = 20" />
      <TexRow x={X + 640} y={165} start={at(scene, 0, 0.35)} size={52} tex={`\\dfrac{${f >= at(scene, 0, 0.6) ? '\\cancel{a}' : 'a'} \\cdot b^4}{${f >= at(scene, 0, 0.6) ? '\\cancel{a}' : 'a'} \\cdot b^2} = b^2 = \\dfrac{20}{80}`} />
      <TexRow x={X + 640} y={335} start={at(scene, 1, 0.1)} size={52} tex={`b^2 = \\dfrac{1}{4} \\;\\Rightarrow\\; b = ${cl(C.green, '\\dfrac{1}{2}')}`} />
      <div style={{ position: 'absolute', left: X + 1260, top: 335, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, 0.55)) }}>
        <Tex tex={`${cl(C.red, '\\cancel{b = -\\dfrac{1}{2}}')}`} size={48} />
        <span style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginLeft: 16 }}>b {'>'} 0</span>
      </div>
      <Tbl x={X} y={470} n={5} cw={CW} fname="g(x)" cells={cells} o={ease(f, at(scene, 2, 0.05), 12)} />
      <Stage>
        <Hops x={X} y={654} n={4} cw={CW} dir={1} label="×½" color={GREEN} os={hopsR} />
        <Hops x={X} y={744} n={4} cw={CW} dir={-1} label="×2" color={AMB} os={hopsL} />
      </Stage>
      <div style={{ position: 'absolute', left: 1160, top: 500, background: C.card, border: `6px solid ${C.green}`, borderRadius: 26, padding: '8px 30px', whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(33,196,93,0.18)', ...fadeUp(f, at(scene, 4, 0.3)) }}>
        <Tex tex={`g(0) = ${cl(C.green, '320')}`} size={60} />
      </div>
      <Answer x={1780} y={600} value="320" start={at(scene, 4, 0.88)} chime={CHIME} />
      <div style={{ position: 'absolute', left: 1160, top: 720, width: 700, fontSize: 42, fontWeight: 800, color: C.red, lineHeight: 1.3, ...fadeUp(f, at(scene, 5, 0.35)) }}>
        got 140? that is the straight-line slip: 80 + 2 · 30
      </div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { tex: string; label: string; color: string }[] = [
    { tex: '\\times b \\text{ each step}', label: 'one step right', color: GREEN },
    { tex: '\\dfrac{f(5)}{f(2)} = b^3', label: 'divide: a cancels', color: VIO },
    { tex: 'f(0) = a', label: 'walk back to x = 0', color: AMB },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 220, top: [150, 340, 570][i], width: 1480, background: C.card, borderRadius: 28, padding: '22px 40px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', ...fadeUp(f, at(scene, i, 0.15)) }}>
          <div style={{ fontSize: 46, fontWeight: 800, color: r.color, whiteSpace: 'nowrap' }}>{r.label}</div>
          <Tex tex={r.tex} size={58} />
        </div>
      ))}
      <SignOff start={at(scene, 3, 0.1)} text="" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, 'f'),
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, 'g'),
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="SAT-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two points, the curve between them, the red straight-line trap diving below the axis,
// a gold "?" on the y-axis. No y numbers, no answer.
const THUMB: Geo = { ox: 100, oy: 384, kx: 100, ky: 0.7, xr: [-0.6, 5.6], yr: [-340, 520] };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="SAT Math Practice" lines={['Think it’s', <span key="r" style={{ color: C.red }}>{MINUS}294?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Plot {...THUMB} id="p-thumb" size={44} curves={[{ fn: f2, color: GREEN, w: 15, x0: 2, x1: 5 }]}>
        {(m) => (
          <>
            <line x1={m(5, 486)[0]} y1={m(5, 486)[1]} x2={m(0, -294)[0]} y2={m(0, -294)[1]} stroke={C.red} strokeWidth={12} strokeDasharray="26 16" strokeLinecap="round" />
            <Dot p={m(2, 18)} r={20} />
            <Dot p={m(5, 486)} r={20} />
            <QMark p={m(0, 80)} o={1} r={44} />
          </>
        )}
      </Plot>
    </svg>
  </ThumbFrame>
);

export type { Scene };
