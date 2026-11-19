import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-15-sat-no-solution-system';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- the maths (same formulas as verify.py) ----------
type Fn = (x: number) => number;
/** Line 1: a x + 4 y = 10. */
export const f1 = (a: number): Fn => (x) => (10 - a * x) / 4;
/** Line 2: 3 x + (a - 4) y = 5 (a != 4). */
export const f2 = (a: number): Fn => (x) => (5 - 3 * x) / (a - 4);
/** Crossing point of the two lines (a != 6, -2). */
export const crossAt = (a: number): [number, number] => {
  const det = a * (a - 4) - 12;
  return [(10 * a - 60) / det, (5 * a - 30) / det];
};
export const GREEN = C.primary;
export const VIO = C.violet;
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- plot helper: maths coordinates (y up) -> pixels ----------
type Curve = { fn: Fn; color: string; w?: number; o?: number; p?: number };
type PlotProps = {
  ox: number; oy: number; kx: number; ky: number; xr: [number, number]; yr: [number, number]; id: string;
  curves: Curve[]; axisO?: number; size?: number;
  children?: (m: (x: number, y: number) => Pt) => React.ReactNode;
};

export const Plot: React.FC<PlotProps> = ({ ox, oy, kx, ky, xr, yr, id, curves, axisO = 1, size = 40, children }) => {
  const m = (x: number, y: number): Pt => [ox + x * kx, oy - y * ky];
  const [x0, y1] = m(xr[0], yr[1]);
  const [x1, y0] = m(xr[1], yr[0]);
  const path = (fn: Fn) => {
    const pts: string[] = [];
    for (let x = xr[0]; x <= xr[1] + 1e-9; x += 0.05) pts.push(m(x, fn(x)).join(' '));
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
      {/* light grid */}
      <g opacity={axisO * 0.8} stroke={C.line} strokeWidth={2}>
        {Array.from({ length: Math.floor(xr[1] - xr[0]) + 1 }, (_, i) => Math.ceil(xr[0]) + i).filter((t) => t <= xr[1] && t !== 0).map((t) => <line key={`gx${t}`} x1={m(t, 0)[0]} y1={y1 + 6} x2={m(t, 0)[0]} y2={y0 - 6} />)}
        {Array.from({ length: Math.floor(yr[1] - yr[0]) + 1 }, (_, i) => Math.ceil(yr[0]) + i).filter((t) => t <= yr[1] && t !== 0).map((t) => <line key={`gy${t}`} x1={x0 + 6} y1={m(0, t)[1]} x2={x1 - 6} y2={m(0, t)[1]} />)}
      </g>
      <g opacity={axisO} stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <line x1={x0 + 8} y1={ay} x2={x1 - 4} y2={ay} />
        <line x1={ax} y1={y0 - 8} x2={ax} y2={y1 + 4} />
        <path d={head(x1 - 4, ay, 1, 0)} />
        <path d={head(ax, y1 + 4, 0, -1)} />
        <text x={x1 - 14} y={ay + 40} fill={C.ink} stroke="none" fontFamily={NUNITO} fontWeight={800} fontSize={size}>x</text>
        <text x={ax + 22} y={y1 + 40} fill={C.ink} stroke="none" fontFamily={NUNITO} fontWeight={800} fontSize={size}>y</text>
      </g>
      <g clipPath={`url(#${id})`}>
        {curves.map((c, i) => (c.o ?? 1) <= 0 || (c.p ?? 1) <= 0 ? null : (
          <path key={i} d={path(c.fn)} fill="none" stroke={c.color} strokeWidth={c.w ?? 8} strokeLinecap="round" strokeLinejoin="round" opacity={c.o ?? 1} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - (c.p ?? 1)} />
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

export const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.amber, r = 13, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke={C.card} strokeWidth={4} opacity={o} />;

// ---------- the graph of the system, in the few states the video needs ----------
export const GEO = { ox: 452, oy: 530, kx: 62, ky: 65, xr: [-6, 6] as [number, number], yr: [-4, 6] as [number, number] };

type PairState = { a: number; o: number; dot?: number; p?: number };
export type GraphProps = {
  id: string; geo?: typeof GEO; w?: number; size?: number;
  pairs?: PairState[]; // crossing pairs at a given a
  six?: number; // a = 6: one line made of two strokes
  par?: number; // a = -2: parallel pair
  gap?: number; // shaded gap, intercept dots, bracket (a = -2 only)
  slopeLbl?: number; // "slope 1/2" labels (a = -2 only)
  axisO?: number;
};

export const Graph: React.FC<GraphProps> = ({ id, geo = GEO, w = 8, size = 40, pairs = [], six = 0, par = 0, gap = 0, slopeLbl = 0, axisO = 1 }) => {
  const curves: Curve[] = [];
  pairs.forEach((p) => {
    curves.push({ fn: f1(p.a), color: GREEN, w, o: p.o, p: p.p });
    curves.push({ fn: f2(p.a), color: VIO, w, o: p.o, p: p.p });
  });
  if (six > 0) curves.push({ fn: f1(6), color: GREEN, w: w * 2.6, o: six * 0.5 });
  if (par > 0) {
    curves.push({ fn: f1(-2), color: GREEN, w, o: par });
    curves.push({ fn: f2(-2), color: VIO, w, o: par });
  }
  const sc = geo.kx / 62;
  return (
    <Plot {...geo} id={id} size={size} axisO={axisO} curves={curves}>
      {(m) => {
        const line = (fn: Fn) => `M ${m(geo.xr[0], fn(geo.xr[0])).join(' ')} L ${m(geo.xr[1], fn(geo.xr[1])).join(' ')}`;
        const a1 = f1(-2);
        const a2 = f2(-2);
        const poly = `M ${m(-6, a1(-6)).join(' ')} L ${m(6, a1(6)).join(' ')} L ${m(6, a2(6)).join(' ')} L ${m(-6, a2(-6)).join(' ')} Z`;
        const bx = 4;
        const [bt, bb] = [m(bx, a1(bx)), m(bx, a2(bx))];
        return (
          <>
            {six > 0 && <path d={line(f2(6))} clipPath={`url(#${id})`} fill="none" stroke={VIO} strokeWidth={w} strokeDasharray={`${26 * sc} ${22 * sc}`} strokeLinecap="butt" opacity={six} />}
            {pairs.map((p, i) => {
              const [cx, cy] = crossAt(p.a);
              return <Dot key={i} p={m(cx, cy)} r={15 * sc} o={p.o * (p.dot ?? 0)} />;
            })}
            {gap > 0 && (
              <>
                <path d={poly} clipPath={`url(#${id})`} fill={C.amber} opacity={0.2 * gap} />
                <Dot p={m(0, 2.5)} o={gap} r={14 * sc} />
                <Dot p={m(0, -5 / 6)} o={gap} r={14 * sc} />
                <g opacity={gap} stroke={C.amber} strokeWidth={8 * sc} strokeLinecap="round">
                  <line x1={bt[0]} y1={bt[1]} x2={bb[0]} y2={bb[1]} />
                  <line x1={bt[0] - 12} y1={bt[1]} x2={bt[0] + 12} y2={bt[1]} />
                  <line x1={bb[0] - 12} y1={bb[1]} x2={bb[0] + 12} y2={bb[1]} />
                </g>
                {sc > 0.9 && <Lbl p={[bt[0] + 30, (bt[1] + bb[1]) / 2]} text="gap" color={C.amber} size={46} o={gap} anchor="start" />}
              </>
            )}
            {slopeLbl > 0 && sc > 0.9 && (
              <>
                <Lbl p={m(-3.4, 2.75)} text="slope 1/2" color={GREEN} size={46} o={slopeLbl} />
                <Lbl p={m(2.2, -1.7)} text="slope 1/2" color={VIO} size={46} o={slopeLbl} />
              </>
            )}
          </>
        );
      }}
    </Plot>
  );
};

// ---------- small layout helpers ----------
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; o?: number }> = ({ x, y, tex, start, size = 60, color, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Fade: React.FC<{ o: number; children: React.ReactNode }> = ({ o, children }) => (o <= 0 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>);

const Badge: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number; o?: number }> = ({ x, y, start, color, children, size = 46, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 34px', fontSize: size, fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.1)', ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </div>
  );
};

/** A neutral candidate / ratio chip. */
const Chip: React.FC<{ x: number; y: number; w: number; start: number; tex: string; color?: string; o?: number; size?: number; fill?: string }> = ({ x, y, w, start, tex, color = VIO, o = 1, size = 62, fill = C.card }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', background: fill, border: `6px solid ${color}`, borderRadius: 26, padding: '14px 0', boxShadow: '0 6px 20px rgba(30,40,80,0.1)', transform: `scale(${p})`, opacity: o }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const AnsChip: React.FC<{ x: number; y: number; tex: string; start: number; seed: number }> = ({ x, y, tex, start, seed }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: '0 50%', background: C.green, color: '#fff', borderRadius: 30, padding: '8px 44px', whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex={tex} size={84} color="#fff" />
        </div>
      )}
      <Confetti x={x + 260} y={y + 60} start={start} seed={seed} />
    </>
  );
};

const E1 = 'ax + 4y = 10';
const E2 = '3x + (a - 4)y = 5';

/** The two equations, coloured to match their lines. */
const SysRows: React.FC<{ x: number; y: number; size?: number; gap?: number; f: number; s1: number; s2: number }> = ({ x, y, size = 62, gap = 100, f, s1, s2 }) => (
  <>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, s1) }}><Tex tex={E1} size={size} color={GREEN} /></div>
    <div style={{ position: 'absolute', left: x, top: y + gap, whiteSpace: 'nowrap', ...fadeUp(f, s2) }}><Tex tex={E2} size={size} color={VIO} /></div>
  </>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = pop(f, at(scene, 1, 0.55));
  return (
    <>
      <Stage>
        <Graph id="g-intro" pairs={[{ a: 1, o: 1 }]} />
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 160, width: 760, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ marginBottom: 14 }}><Tex tex={E1} size={66} color={GREEN} /></div>
        <Tex tex={E2} size={66} color={VIO} />
      </div>
      <Chip x={900} y={500} w={320} start={at(scene, 0, 0.66)} tex="a = 6" />
      <Chip x={1450} y={500} w={320} start={at(scene, 0, 0.86)} tex="a = -2" />
      <div style={{ position: 'absolute', left: 1220, top: 470, width: 230, textAlign: 'center', fontSize: 150, fontWeight: 900, color: C.muted, lineHeight: 1.1, ...fadeUp(f, at(scene, 1, 0.0)) }}>?</div>
      <div style={{ position: 'absolute', left: 900, top: 700, width: 870, textAlign: 'center', fontSize: 100, fontWeight: 900, color: VIO, transform: `scale(${g})`, opacity: Math.min(1, g) }}>Guess!</div>
    </>
  );
};

const PromptCard: React.FC<{ x: number; y: number; w: number; f: number; scene: Scene; marks?: boolean; start?: number }> = ({ x, y, w, f, scene, marks = true, start = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
    <div>In this system of equations, <Tex tex="a" size={48} /> is a constant.</div>
    <div style={{ margin: '8px 0 2px' }}><Tex tex={E1} size={58} color={GREEN} /></div>
    <div style={{ marginBottom: 8 }}><Tex tex={E2} size={58} color={VIO} /></div>
    <div>
      For which value of <Tex tex="a" size={48} /> does the system have {marks ? <Mark on={at(scene, 2, 0.4)}>no solution</Mark> : 'no solution'}?
    </div>
  </div>
);

const CH = ['-6', '-2', '2', '6'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={880} y={104} color={VIO} style={fadeUp(f, 0)}>SAT-style · Level 5</Pill>
      <PromptCard x={880} y={180} w={960} f={f} scene={scene} marks={false} start={4} />
      <Choices x={880} y={640} start={(i) => 90 + i * 6} items={CH.map((v) => <Tex key={v} tex={v} size={54} />)} />
      <Stage>
        <Graph id="g-q" pairs={[{ a: 1, o: 1 }]} w={7} />
      </Stage>
      <div style={{ position: 'absolute', left: 880, top: 790, ...fadeUp(f, at(scene, 5, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // L2: a drifts 1 -> 3 -> 0.5 -> 1 (always one crossing, never near 4). No readout.
  const t0 = at(scene, 1, 0.05);
  const t1 = at(scene, 1, 0.95);
  const t = interpolate(f, [t0, t1], [0, 1], clamp);
  const a = 1.75 + 1.25 * Math.sin(2 * Math.PI * t - Math.asin(0.6));
  const dotO = ease(f, at(scene, 0, 0.4), 10);
  const tag = (color: string, label: string): React.ReactNode => (
    <span style={{ display: 'inline-block', width: 190, color, fontSize: 44, fontWeight: 900 }}>{label}</span>
  );
  return (
    <>
      <Stage>
        <Graph id="g-asked" pairs={[{ a, o: 1, dot: dotO }]} />
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 170, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', ...fadeUp(f, at(scene, 0, 0.1)) }}>
        {tag(GREEN, 'line 1')}<Tex tex={E1} size={62} color={GREEN} />
      </div>
      <div style={{ position: 'absolute', left: 900, top: 290, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', ...fadeUp(f, at(scene, 0, 0.3)) }}>
        {tag(VIO, 'line 2')}<Tex tex={E2} size={62} color={VIO} />
      </div>
      <div style={{ position: 'absolute', left: 900, top: 430, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, at(scene, 0, 0.45)) }}>
        <svg width={44} height={44}><circle cx={22} cy={22} r={16} fill={C.amber} stroke={C.card} strokeWidth={4} /></svg>
        <span><span style={{ color: C.amber }}>solution</span> = the shared point</span>
      </div>
      <div style={{ position: 'absolute', left: 900, top: 540, whiteSpace: 'nowrap', fontSize: 50, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 1, 0.05)) }}>
        change <Tex tex="a" size={52} color={C.muted} />: both lines move
      </div>
      <div style={{ position: 'absolute', left: 900, top: 650, width: 930, fontSize: 56, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, at(scene, 2, 0)) }}>
        We want <Mark on={at(scene, 2, 0.4)}>no solution</Mark>: no shared point.
      </div>
    </>
  );
};

const makePause = (seconds: number, rows: [string, string], ask: React.ReactNode, items?: string[]): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 190, width: 940, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '40px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 44, fontWeight: 700, marginBottom: 20 }}>No solution?</div>
        <div style={{ marginBottom: 12 }}><Tex tex={rows[0]} size={60} color={GREEN} /></div>
        <div style={{ marginBottom: 12 }}><Tex tex={rows[1]} size={60} color={VIO} /></div>
        <div style={{ fontSize: 50, fontWeight: 900, marginTop: 16 }}>{ask}</div>
      </div>
      {items && <Choices x={100} y={650} start={() => 10} items={items.map((v) => <Tex key={v} tex={v} size={54} />)} />}
      <Countdown scene={scene} seconds={seconds} x={1440} y={480} tick={TICK} />
    </>
  );
};

const SLOPE = C.blue;
const ICPT = C.amber;

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 900;
  const r1 = `y = ${cl(SLOPE, '-\\dfrac{a}{4}x')} + ${cl(ICPT, '\\dfrac{5}{2}')}`;
  const r2 = `y = ${cl(SLOPE, '-\\dfrac{3}{a-4}x')} + ${cl(ICPT, '\\dfrac{5}{a-4}')}`;
  return (
    <>
      <Stage>
        <Graph id="g-s1" pairs={[{ a: 1, o: 1 }]} />
      </Stage>
      <div style={{ position: 'absolute', left: X, top: 140, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, ...fadeUp(f, at(scene, 0, 0.5)) }}>
        no solution <Tex tex="\Longleftrightarrow" size={60} /> <span style={{ color: VIO }}>parallel</span>
      </div>
      <Badge x={X} y={240} start={at(scene, 1, 0.3)} color={SLOPE} size={42}><span style={{ color: SLOPE }}>same slope</span></Badge>
      <Badge x={X + 330} y={240} start={at(scene, 1, 0.6)} color={ICPT} size={42}><span style={{ color: ICPT }}>different y-intercept</span></Badge>
      <TexRow x={X} y={350} start={at(scene, 2, 0.2)} tex={E1} size={44} color={C.muted} />
      <TexRow x={X} y={410} start={at(scene, 2, 0.45)} tex={r1} size={64} />
      <TexRow x={X} y={585} start={at(scene, 3, 0.15)} tex={E2} size={44} color={C.muted} />
      <TexRow x={X} y={668} start={at(scene, 3, 0.4)} tex={r2} size={58} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 880;
  const swap = at(scene, 0, 0.5);
  const upOff = fadeTo(f, at(scene, 5, 0), 0, 14);
  const t6 = at(scene, 6, 0.25);
  const t8 = at(scene, 8, 0.0);
  const rv = at(scene, 9, 0.38);
  // graph states: generic a = 1 -> a = 6 (line 7) -> generic again (line 9) -> parallel pair at the reveal (line 10)
  const six = ease(f, t6, 12) * (1 - ease(f, t8, 12));
  const gen = (1 - ease(f, t6, 12)) + ease(f, t8, 12) * (1 - ease(f, rv, 6));
  const par = ease(f, rv, 22);
  const genO = Math.min(1, Math.max(0, gen)) * (1 - par);
  const same = ease(f, at(scene, 7, 0.05), 10);
  const dim6 = 1 - 0.65 * ease(f, at(scene, 7, 0.3), 12);
  const b2 = at(scene, 6, 0.5);
  return (
    <>
      <Stage>
        <Graph id="g-s1b" pairs={[{ a: 1, o: genO }]} six={six} par={par} gap={ease(f, rv + 14, 14)} slopeLbl={ease(f, rv + 26, 14)} />
      </Stage>
      <Fade o={upOff}>
        <div style={{ position: 'absolute', left: X, top: 140, opacity: 1 - ease(f, swap, 8) }}>
          <Tex tex={`${cl(C.red, '-')}\\dfrac{a}{4} = ${cl(C.red, '-')}\\dfrac{3}{a-4}`} size={62} />
        </div>
        <TexRow x={X} y={140} start={swap} tex="\dfrac{a}{4} = \dfrac{3}{a-4}" size={62} />
        <Badge x={X} y={310} start={at(scene, 1, 0.05)} color={VIO} size={38}>↘ ↙ cross-multiply</Badge>
        <TexRow x={X} y={385} start={at(scene, 1, 0.5)} tex="a(a - 4) = 12" />
        <TexRow x={X} y={490} start={at(scene, 2, 0.45)} tex="a^2 - 4a - 12 = 0" />
        <div style={{ position: 'absolute', left: X + 560, top: 480, whiteSpace: 'nowrap', background: C.card, borderRadius: 22, padding: '6px 26px', border: `4px solid ${C.line}`, ...fadeUp(f, at(scene, 3, 0.35)) }}>
          <div><Tex tex="(-6)(2) = -12" size={48} /></div>
          <div><Tex tex="-6 + 2 = -4" size={48} /></div>
        </div>
        <TexRow x={X} y={595} start={at(scene, 4, 0.1)} tex="(a - 6)(a + 2) = 0" />
      </Fade>
      <Chip x={X} y={695} w={320} start={at(scene, 4, 0.6)} tex="a = 6" o={dim6} />
      <Chip x={X + 360} y={695} w={320} start={at(scene, 4, 0.8)} tex="a = -2" color={f >= rv ? C.green : VIO} fill={f >= rv ? 'rgba(33,196,93,0.1)' : C.card} />
      <Badge x={X} y={150} start={at(scene, 5, 0.3)} color={C.amber} size={44}>parallel isn't enough: <span style={{ color: C.amber }}>intercepts must differ</span></Badge>
      <TexRow x={X} y={265} start={t6 - 20} tex="\text{first line: } \dfrac{5}{2}" size={58} />
      <TexRow x={X} y={395} start={b2} tex="\text{second line: } \dfrac{5}{6-4} = \dfrac{5}{2}" size={58} o={1 - ease(f, t8, 10)} />
      <Badge x={X + 700} y={405} start={at(scene, 6, 0.8)} color={C.red} size={46} o={1 - ease(f, t8, 10)}><span style={{ color: C.red }}>same!</span></Badge>
      <Badge x={X} y={560} start={at(scene, 7, 0.15)} color={C.red} size={44} o={(1 - ease(f, t8, 10)) * same}><span style={{ color: C.red }}>same line → infinitely many solutions</span></Badge>
      <TexRow x={X} y={395} start={at(scene, 8, 0.3)} tex="\text{second line: } \dfrac{5}{-2-4} = -\dfrac{5}{6}" size={58} />
      <Badge x={X + 640} y={545} start={at(scene, 8, 0.85)} color={C.green} size={46}><span style={{ color: C.green }}>different!</span></Badge>
      <AnsChip x={X} y={548} tex="a = -2 \;\text{(B)}" start={rv} seed={21} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const C1 = 200;
  const C2 = 520;
  const C3 = 960;
  const old = fadeTo(f, at(scene, 5, 0), 0, 14);
  const bar = (x: number, w: number, start: number) => (
    <div style={{ position: 'absolute', left: x, top: 257, width: w * ease(f, start, 14), height: 8, borderRadius: 4, background: C.amber }} />
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 110, fontSize: 56, fontWeight: 900, color: VIO, ...fadeUp(f, at(scene, 0, 0.4)), opacity: ease(f, at(scene, 0, 0.4), 14) * old }}>coefficient ratios</div>
      <Fade o={old}>
        <TexRow x={C1} y={170} start={at(scene, 0, 0.6)} tex={cl(GREEN, 'ax')} size={64} />
        <TexRow x={C2} y={170} start={at(scene, 0, 0.6)} tex={cl(GREEN, '+\\,4y')} size={64} />
        <TexRow x={C3} y={170} start={at(scene, 0, 0.6)} tex={cl(GREEN, '=\\,10')} size={64} />
        <TexRow x={C1} y={290} start={at(scene, 0, 0.8)} tex={cl(VIO, '3x')} size={64} />
        <TexRow x={C2} y={290} start={at(scene, 0, 0.8)} tex={cl(VIO, '+\\,(a-4)y')} size={64} />
        <TexRow x={C3} y={290} start={at(scene, 0, 0.8)} tex={cl(VIO, '=\\,5')} size={64} />
        {bar(C1 - 10, 150, at(scene, 1, 0.5))}
        {bar(C2 - 10, 360, at(scene, 1, 0.6))}
        {bar(C3 - 10, 170, at(scene, 1, 0.7))}
        <TexRow x={C1} y={410} start={at(scene, 2, 0.2)} tex="\dfrac{a}{3}" size={68} />
        <TexRow x={C2 + 30} y={410} start={at(scene, 2, 0.45)} tex="\dfrac{4}{a-4}" size={68} />
        <TexRow x={C3} y={410} start={at(scene, 2, 0.7)} tex="\dfrac{10}{5} = 2" size={68} />
        <div style={{ position: 'absolute', left: 200, top: 590, fontSize: 44, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 3, 0.1)) }}>no solution:</div>
        <div style={{ position: 'absolute', left: 200, top: 640, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${VIO}`, borderRadius: 26, padding: '10px 40px', boxShadow: '0 8px 30px rgba(123,97,255,0.15)', ...fadeUp(f, at(scene, 3, 0.35)) }}>
          <Tex tex="\dfrac{a}{3} = \dfrac{4}{a-4} \ne \dfrac{10}{5}" size={66} />
        </div>
        <TexRow x={1240} y={190} start={at(scene, 4, 0.4)} tex="a^2 - 4a - 12 = 0" size={58} />
        <TexRow x={1240} y={310} start={at(scene, 4, 0.7)} tex="a = 6 \text{ or } a = -2" size={58} />
      </Fade>
      {/* a = 6 */}
      <TexRow x={200} y={130} start={at(scene, 5, 0.1)} tex="a = 6" size={62} />
      <Chip x={480} y={118} w={170} start={at(scene, 5, 0.3)} tex="2" color={C.green} size={60} />
      <Chip x={680} y={118} w={170} start={at(scene, 5, 0.38)} tex="2" color={C.green} size={60} />
      <Chip x={880} y={118} w={170} start={at(scene, 5, 0.46)} tex="2" color={C.green} size={60} />
      <TexRow x={200} y={240} start={at(scene, 5, 0.6)} tex="6x + 4y = 10 \text{ is } 2 \times (3x + 2y = 5)" size={54} />
      {/* a = -2 */}
      <TexRow x={200} y={390} start={at(scene, 6, 0.1)} tex="a = -2" size={62} />
      <Chip x={480} y={372} w={190} start={at(scene, 6, 0.25)} tex="-\dfrac{2}{3}" color={C.green} size={58} />
      <Chip x={700} y={372} w={190} start={at(scene, 6, 0.32)} tex="-\dfrac{2}{3}" color={C.green} size={58} />
      <Chip x={920} y={372} w={190} start={at(scene, 6, 0.4)} tex="2" color={C.red} size={62} />
      <Badge x={200} y={530} start={at(scene, 6, 0.75)} color={C.green} size={48}><span style={{ color: C.green }}>no solution ✓</span></Badge>
      <Badge x={200} y={680} start={at(scene, 7, 0.2)} color={SLOPE} size={42}><span style={{ color: SLOPE }}>slopes: always works</span></Badge>
      <Badge x={780} y={680} start={at(scene, 7, 0.5)} color={ICPT} size={42}><span style={{ color: ICPT }}>ratios: fast in standard form</span></Badge>
    </>
  );
};

const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const GEO3 = { ...GEO, ox: 1422 };
  const s = (a: number, b?: number) => (b === undefined ? ease(f, a, 6) : ease(f, a, 6) * (1 - ease(f, b, 6)));
  const tM6 = at(scene, 2, 0.02);
  const t2 = at(scene, 2, 0.55);
  const t6 = at(scene, 3, 0.15);
  const tN2 = at(scene, 4, 0.1);
  const g1 = s(at(scene, 1, 0.5), tM6);
  const gM6 = s(tM6, t2);
  const g2 = s(t2, t6);
  const six = s(t6, tN2);
  const par = s(tN2);
  const av = f >= tN2 ? -2 : f >= t6 ? 6 : f >= t2 ? 2 : f >= tM6 ? -6 : 1;
  const sl = 10 + (500 * (av + 10)) / 20;
  const aTxt = `a = ${av < 0 ? `-${-av}` : av}`;
  const pO = ease(f, at(scene, 0, 0.3), 14);
  const sliderO = ease(f, at(scene, 1, 0.6), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 700, height: 640, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `4px solid ${C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.2)) }}>
        <div style={{ height: 70, borderBottom: `4px solid ${C.line}`, padding: '10px 28px', fontSize: 38, fontWeight: 800, color: C.muted }}>graphing calculator</div>
        <div style={{ padding: '22px 28px', borderBottom: `3px solid ${C.line}`, display: 'flex', gap: 24, alignItems: 'center', opacity: ease(f, at(scene, 1, 0.1), 10) }}>
          <div style={{ width: 20, height: 20, borderRadius: 10, background: GREEN }} />
          <Tex tex={E1} size={52} />
        </div>
        <div style={{ padding: '22px 28px', borderBottom: `3px solid ${C.line}`, display: 'flex', gap: 24, alignItems: 'center', opacity: ease(f, at(scene, 1, 0.35), 10) }}>
          <div style={{ width: 20, height: 20, borderRadius: 10, background: VIO }} />
          <Tex tex={E2} size={52} />
        </div>
        <div style={{ padding: '22px 28px', opacity: sliderO }}>
          <div style={{ display: 'flex', gap: 24, alignItems: 'center', marginBottom: 20 }}>
            <div style={{ width: 20, height: 20, borderRadius: 10, background: C.amber }} />
            <Tex tex={aTxt} size={56} />
          </div>
          <svg width={600} height={50} style={{ marginLeft: 44 }}>
            <line x1={10} y1={25} x2={510} y2={25} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
            <circle cx={sl} cy={25} r={18} fill={C.amber} />
          </svg>
        </div>
        <div style={{ margin: '0 28px', display: 'flex', alignItems: 'center', gap: 18, fontSize: 44, fontWeight: 900, color: C.green, ...fadeUp(f, at(scene, 4, 0.55)) }}>
          <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M14 28 L23 37 L40 18" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>
          parallel: no solution
        </div>
      </div>
      <Stage>
        <g opacity={pO}>
          <Graph id="g-s3" geo={GEO3} pairs={[{ a: 1, o: g1 }, { a: -6, o: gM6, dot: 1 }, { a: 2, o: g2, dot: 1 }]} six={six} par={par} gap={ease(f, at(scene, 4, 0.35), 12)} />
        </g>
      </Stage>
    </>
  );
};

// ---------- traps ----------
const TRAP_TOP = 110;
const TCARD = [{ x: 50, w: 800 }, { x: 890, w: 980 }];

const TrapCard: React.FC<{ i: number; start: number; head: string; letters: string; h: number; children: React.ReactNode }> = ({ i, start, head, letters, h, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: TCARD[i].x, top: TRAP_TOP, width: TCARD[i].w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${C.red}`, boxShadow: '0 8px 30px rgba(239,67,67,0.1)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 28, top: 8, fontSize: 70, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>
        <Tex tex={head} size={70} color={C.red} /> <span style={{ fontSize: 38, color: C.muted, marginLeft: 8 }}>{letters}</span>
      </div>
      {children}
    </div>
  );
};

const Small: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 42, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, ...fadeUp(f, start) }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const MG = (cx: number, cy: number, k = 36) => ({ ox: cx + 6 * k, oy: cy + 6 * (k * 0.9), kx: k, ky: k * 0.9, xr: [-6, 6] as [number, number], yr: [-4, 6] as [number, number] });
  const g6 = MG(TCARD[0].x + 30, TRAP_TOP + 120, 34);
  const gA = MG(TCARD[1].x + 30, TRAP_TOP + 260, 26);
  const gB = MG(TCARD[1].x + 30 + 470, TRAP_TOP + 260, 26);
  return (
    <>
      <TrapCard i={0} start={at(scene, 0, 0.3)} head="6" letters="(D)" h={630}>
        <Small x={290} y={22} start={at(scene, 1, 0.1)} color={C.red} size={40}>stopped early</Small>
        <Small x={455} y={150} start={at(scene, 1, 0.6)} color={C.green} size={40}>slopes match ✓</Small>
        <Small x={455} y={260} start={at(scene, 2, 0.3)} color={C.red} size={38}>same line!</Small>
        <Small x={455} y={330} start={at(scene, 2, 0.55)} color={C.red} size={38}>infinitely many</Small>
        <Small x={455} y={380} start={at(scene, 2, 0.55)} color={C.red} size={38}>solutions, not 0</Small>
      </TrapCard>
      <TrapCard i={1} start={at(scene, 0, 0.55)} head="-6 \text{ and } 2" letters="(A, C)" h={630}>
        <Small x={560} y={22} start={at(scene, 3, 0.3)} color={C.red} size={40}>switched the signs</Small>
        <div style={{ position: 'absolute', left: 28, top: 105, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 3, 0.55)) }}>
          <Tex tex={`(a + 6)(a - 2) = a^2 ${cl(C.red, '+ 4a')} - 12`} size={50} />
        </div>
        <div style={{ position: 'absolute', left: 28, top: 180, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 5, 0.1)) }}>
          <Tex tex={`\\text{real: } a^2 ${cl(C.green, '- 4a')} - 12`} size={50} />
        </div>
        <Small x={28} y={510} start={at(scene, 6, 0.1)} size={44}>a = −6</Small>
        <Small x={500} y={510} start={at(scene, 6, 0.4)} size={44}>a = 2</Small>
        <Small x={240} y={560} start={at(scene, 6, 0.75)} color={C.red} size={42}>slopes differ → cross once</Small>
      </TrapCard>
      <Stage>
        <Graph id="g-t1" geo={{ ...g6, ox: g6.ox - 8, oy: g6.oy + 80 }} w={7} size={30} six={ease(f, at(scene, 2, 0.1), 14)} axisO={ease(f, at(scene, 1, 0.5), 10)} />
        <Graph id="g-t2" geo={gA} w={7} size={30} pairs={[{ a: -6, o: ease(f, at(scene, 6, 0.1), 12), dot: ease(f, at(scene, 6, 0.6), 8) }]} axisO={ease(f, at(scene, 6, 0.1), 10)} />
        <Graph id="g-t3" geo={gB} w={7} size={30} pairs={[{ a: 2, o: ease(f, at(scene, 6, 0.4), 12), dot: ease(f, at(scene, 6, 0.7), 8) }]} axisO={ease(f, at(scene, 6, 0.4), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 300, top: 765, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${C.primary}`, borderRadius: 999, padding: '4px 40px', fontSize: 42, fontWeight: 900, boxShadow: '0 6px 20px rgba(12,194,129,0.18)', ...fadeUp(f, at(scene, 7, 0.1)) }}>
        match slopes → <span style={{ color: C.primary }}>check constants</span> → multiply factors back
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={250} y={140} color={VIO} style={fadeUp(f, at(scene, 0, 0.2))}>same idea, new numbers</Pill>
      <div style={{ position: 'absolute', left: 250, top: 240, width: 1300, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '36px 56px', fontSize: 50, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.35)) }}>
        <div style={{ marginBottom: 6, ...fadeUp(f, at(scene, 0, 0.5)) }}><Tex tex="kx + 2y = 5" size={68} color={GREEN} /></div>
        <div style={{ marginBottom: 14, ...fadeUp(f, at(scene, 1, 0.55)) }}><Tex tex="8x + ky = -10" size={68} color={VIO} /></div>
        <div style={{ fontWeight: 900, ...fadeUp(f, at(scene, 2, 0.05)) }}>
          For which value of <Tex tex="k" size={56} /> does the system have <Mark on={at(scene, 2, 0.5)}>no solution</Mark>?
        </div>
      </div>
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const XL = 150;
  const XR = 960;
  return (
    <>
      <TexRow x={XL} y={140} start={at(scene, 0, 0.1)} tex="\dfrac{k}{8} = \dfrac{2}{k}" size={66} />
      <TexRow x={XL} y={330} start={at(scene, 0, 0.6)} tex="k^2 = 16" size={66} />
      <TexRow x={XL} y={450} start={at(scene, 1, 0.1)} tex="k = 4 \text{ or } k = -4" size={62} />
      <TexRow x={XL} y={580} start={at(scene, 1, 0.55)} tex="\dfrac{5}{-10} = -\dfrac{1}{2}" size={62} />
      <TexRow x={XR} y={130} start={at(scene, 2, 0.1)} tex="k = -4" size={60} />
      <Chip x={XR + 250} y={112} w={180} start={at(scene, 2, 0.3)} tex="-\dfrac{1}{2}" color={C.green} size={58} />
      <Chip x={XR + 450} y={112} w={180} start={at(scene, 2, 0.4)} tex="-\dfrac{1}{2}" color={C.green} size={58} />
      <Chip x={XR + 650} y={112} w={180} start={at(scene, 2, 0.5)} tex="-\dfrac{1}{2}" color={C.green} size={58} />
      <Badge x={XR} y={325} start={at(scene, 2, 0.7)} color={C.red} size={46}><span style={{ color: C.red }}>same line (trap!)</span></Badge>
      <TexRow x={XR} y={430} start={at(scene, 3, 0.05)} tex="k = 4" size={60} />
      <Chip x={XR + 250} y={412} w={180} start={at(scene, 3, 0.2)} tex="\dfrac{1}{2}" color={C.green} size={58} />
      <Chip x={XR + 450} y={412} w={180} start={at(scene, 3, 0.28)} tex="\dfrac{1}{2}" color={C.green} size={58} />
      <Chip x={XR + 650} y={412} w={180} start={at(scene, 3, 0.36)} tex="-\dfrac{1}{2}" color={C.red} size={58} />
      <AnsChip x={XR} y={610} tex="k = 4" start={at(scene, 3, 0.9)} seed={9} />
      <div style={{ position: 'absolute', left: XL, top: 700, width: 0, height: 0, opacity: f * 0 }} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [
    { label: 'no solution = same slope, different intercept', color: GREEN },
    { label: 'candidates → check constants → drop the same line', color: VIO },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 160, top: 210 + i * 190, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '34px 44px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 50, fontWeight: 800, color: r.color, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, i, 0.15)) }}>
          {r.label}
        </div>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Find the parallel lines!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, [E1, E2], <>For which <Tex tex="a" size={54} /> is there no solution?</>, CH),
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, ['kx + 2y = 5', '8x + ky = -10'], <>For which <Tex tex="k" size={54} /> is there no solution?</>),
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="SAT-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the system + two parallel lines, no numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="SAT Math Practice" lines={['No', <span style={{ color: VIO }}>solution?</span>]}>
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      <div style={{ background: C.card, borderRadius: 24, padding: '14px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
        <div><Tex tex={E1} size={50} color={GREEN} /></div>
        <div><Tex tex={E2} size={50} color={VIO} /></div>
      </div>
      <svg viewBox="0 0 640 380" style={{ width: '100%' }}>
        <Plot ox={320} oy={226} kx={48} ky={36} xr={[-6, 6]} yr={[-4, 6]} id="p-thumb" size={36}
          curves={[{ fn: f1(-2), color: GREEN, w: 14 }, { fn: f2(-2), color: VIO, w: 14 }]} />
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
