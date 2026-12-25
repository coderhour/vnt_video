import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-corner-piece-mbng';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f59e0b';
const RED = C.red;
const BLU = C.blue;
const INK = '#333333';

/** Frame inside line i of a scene (t = fraction of the line): cues for visuals that land on the words. */
const cu = (s: Scene, i: number, t = 0) => at(s, i, t);
/** Frame a line's voice ends (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

type Pt = [number, number];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cen = (...p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
type Geo = { A: Pt; B: Pt; C: Pt; M: Pt; N: Pt; G: Pt; s: number };
/** Triangle ABC (px, y down) mapped by scale s and offset; M, N midpoints of AB, BC; G = centroid (AN and CM meet there). */
const mkTri = (tri: [Pt, Pt, Pt], s: number, ox: number, oy: number): Geo => {
  const f = (p: Pt): Pt => [(p[0] - tri[1][0]) * s + ox, (p[1] - tri[0][1]) * s + oy];
  const [A, B, C] = tri.map(f) as [Pt, Pt, Pt];
  return { A, B, C, M: lerp(A, B, 0.5), N: lerp(B, C, 0.5), G: cen(A, B, C), s };
};
const TRI: [Pt, Pt, Pt] = [[500, 130], [200, 800], [1100, 800]];
const TRI2: [Pt, Pt, Pt] = [[650, 130], [150, 800], [1000, 800]]; // the variant: another shape
const mkGeo = (s: number, ox: number, oy: number) => mkTri(TRI, s, ox, oy);
const G_BIG = mkGeo(0.85, 600, 150); // intro, centre stage
const G_Q = mkGeo(0.8, 90, 230); // question / asked
const G_PAUSE = mkGeo(0.39, 110, 516);
const G_FULL = mkGeo(0.88, 80, 190); // solution scenes
const G_VAR = mkTri(TRI2, 0.88, 80, 190);
const G_VAR_PAUSE = mkTri(TRI2, 0.39, 110, 516);
const pth = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;
const unit = (a: Pt, b: Pt): Pt => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
/** Unit normal of segment a→b pointing to the side where `ref` lies. */
const side = (a: Pt, b: Pt, ref: Pt): Pt => {
  const u = unit(a, b);
  const n: Pt = [-u[1], u[0]];
  return n[0] * (ref[0] - a[0]) + n[1] * (ref[1] - a[1]) >= 0 ? n : [-n[0], -n[1]];
};
const vis = (f: number, start: number, end = INF, d = 10) => (f < start ? 0 : ease(f, start, d) * (1 - ease(f, end - 7, 7)));
const pls = (f: number, start: number, dur = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));
const faded = (f: number, start: number, end = INF): React.CSSProperties => ({ opacity: vis(f, start, end) });

// ---------- SVG pieces (inside <Stage>) ----------
const Fill: React.FC<{ pts: Pt[]; fill?: string; op?: number; start: number; end?: number; stroke?: string; sw?: number; dash?: boolean; dx?: number; dy?: number; k?: number }> = ({
  pts, fill, op = 0.25, start, end = INF, stroke, sw = 6, dash = false, dx = 0, dy = 0, k = 1,
}) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end);
  if (v <= 0) return null;
  return (
    <g opacity={v * k} transform={`translate(${dx} ${dy})`}>
      {fill && <path d={pth(pts)} fill={fill} opacity={op} />}
      {stroke && <path d={pth(pts)} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash ? '14 11' : undefined} />}
    </g>
  );
};
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; start: number; end?: number; dash?: boolean; cap?: 'round' | 'butt'; grow?: number }> = ({ a, b, color, w = 9, start, end = INF, dash = false, cap = 'round', grow = 0 }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end);
  if (v <= 0) return null;
  const k = grow ? ease(f, start, grow) : 1;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * k} y2={a[1] + (b[1] - a[1]) * k} stroke={color} strokeWidth={w} strokeLinecap={cap} strokeDasharray={dash ? '14 11' : undefined} opacity={v} />;
};
/** A short tick across segment a→b at fraction t. */
const Tick: React.FC<{ a: Pt; b: Pt; t?: number; len?: number; color?: string; w?: number; start: number; end?: number; pulse?: number }> = ({ a, b, t = 0.5, len = 34, color = INK, w = 6, start, end = INF, pulse }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  const p = lerp(a, b, t);
  const u = unit(a, b);
  const n: Pt = [-u[1], u[0]];
  const k = pulse === undefined ? 1 : 1 + 0.6 * pls(f, pulse, 22);
  const L = (len / 2) * k;
  return <line x1={p[0] - n[0] * L} y1={p[1] - n[1] * L} x2={p[0] + n[0] * L} y2={p[1] + n[1] * L} stroke={pulse !== undefined && pls(f, pulse, 22) > 0.2 ? AMB : color} strokeWidth={w + (k - 1) * 6} strokeLinecap="round" opacity={v} />;
};
const Ring: React.FC<{ p: Pt; color: string; r?: number; start: number; end?: number; w?: number }> = ({ p, color, r = 34, start, end = INF, w = 6 }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  const k = 1 + 0.18 * Math.sin(((f - start) / 12) * Math.PI);
  return <circle cx={p[0]} cy={p[1]} r={r * k} fill="none" stroke={color} strokeWidth={w} opacity={v} />;
};
const Dot: React.FC<{ p: Pt; color: string; r?: number; start: number; end?: number }> = ({ p, color, r = 12, start, end = INF }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 6);
  if (v <= 0) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * pop(f, start)} fill={color} opacity={v} />;
};
// ---------- HTML pieces ----------
const Lab: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; start?: number; end?: number; halo?: boolean; children: React.ReactNode }> = ({
  x, y, size = 48, color = INK, weight = 900, start = 0, end = INF, halo = true, children,
}) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.1, opacity: v, textShadow: halo ? '0 0 6px #fff, 0 0 6px #fff, 0 0 10px #fff' : undefined }}>{children}</div>
  );
};
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when it is said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Note: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color = INK, size = 52, children }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 10);
  if (v <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, opacity: v, transform: `translateY(${(1 - v) * 14}px)` }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** Fraction label in a white pill (e.g. 1/3 on a segment). */
const FracTag: React.FC<{ x: number; y: number; n: number; d: number; color: string; start: number; end?: number }> = ({ x, y, n, d, color, start, end = INF }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, background: '#fff', border: `4px solid ${color}`, borderRadius: 20, padding: '2px 16px', opacity: v, boxShadow: '0 4px 12px rgba(30,40,80,0.12)' }}>
      <Tex tex={`\\dfrac{${n}}{${d}}`} size={56} color={color} />
    </div>
  );
};
const QMark: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 150 }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  const k = pop(f, start) * (1 + 0.06 * Math.sin(f / 6));
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, opacity: v, transform: `scale(${k})`, boxShadow: '0 10px 28px rgba(123,97,255,0.35)' }}>?</div>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; start?: number; children: React.ReactNode }> = ({ x, y, w, sz = 48, start = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {children}
    </div>
  );
};

// ---------- figure ----------
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const u = unit(a, b);
  const t = (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1];
  return [a[0] + u[0] * t, a[1] + u[1] * t];
};
type BaseProps = {
  g: Geo;
  region?: Pt[]; // the shaded piece (default MBNG)
  shade?: number; // frame its fill appears
  shadeEnd?: number;
  shadeOp?: number;
  pulse?: boolean;
  an?: number; // frame AN is drawn
  cm?: number; // frame CM is drawn
  ticks?: number;
  tickPulse?: number;
  glow?: [number, number]; // AN and CM glow window
};
/** Triangle ABC with its two medians AN and CM (the bank figure), midpoint ticks and the shaded piece. */
const Base: React.FC<BaseProps> = ({ g, region, shade = INF, shadeEnd = INF, shadeOp = 0.3, pulse = false, an = 0, cm = 0, ticks = 0, tickPulse, glow }) => {
  const f = useCurrentFrame();
  const { A, B, C, M, N, G } = g;
  const gl = glow ? vis(f, glow[0], glow[1], 8) * (0.6 + 0.4 * Math.sin(f / 4)) : 0;
  const op = shadeOp * (pulse ? 1.15 + 0.5 * Math.sin(f / 7) : 1);
  return (
    <g>
      <Fill pts={region ?? [M, B, N, G]} fill={GRN} op={op} start={shade} end={shadeEnd} />
      <path d={pth([A, B, C])} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <Seg a={A} b={N} color={INK} w={4} start={an} cap="butt" />
      <Seg a={C} b={M} color={INK} w={4} start={cm} cap="butt" />
      {gl > 0 && (
        <g opacity={gl}>
          <line x1={A[0]} y1={A[1]} x2={N[0]} y2={N[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={0.55} />
          <line x1={C[0]} y1={C[1]} x2={M[0]} y2={M[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={0.55} />
        </g>
      )}
      <Tick a={A} b={M} start={ticks} pulse={tickPulse} />
      <Tick a={M} b={B} start={ticks} pulse={tickPulse} />
      <Tick a={B} b={N} t={0.43} start={ticks} pulse={tickPulse} />
      <Tick a={B} b={N} t={0.57} start={ticks} pulse={tickPulse} />
      <Tick a={N} b={C} t={0.43} start={ticks} pulse={tickPulse} />
      <Tick a={N} b={C} t={0.57} start={ticks} pulse={tickPulse} />
    </g>
  );
};
const ORG = '#f59e0b';
type PieceStarts = { bmg?: number; amg?: number; bng?: number; cng?: number };
/** The four small triangles around G: BMG and AMG orange, BNG and CNG purple. */
const Pieces: React.FC<{ g: Geo; st: PieceStarts; op?: number; end?: number }> = ({ g, st, op = 0.4, end = INF }) => {
  const { A, B, C, M, N, G } = g;
  return (
    <>
      <Fill pts={[B, M, G]} fill={ORG} op={op} start={st.bmg ?? INF} end={end} />
      <Fill pts={[A, M, G]} fill={ORG} op={op} start={st.amg ?? INF} end={end} />
      <Fill pts={[B, N, G]} fill={VIO} op={op} start={st.bng ?? INF} end={end} />
      <Fill pts={[C, N, G]} fill={VIO} op={op} start={st.cng ?? INF} end={end} />
    </>
  );
};
const LOFF: Record<string, Pt> = { A: [0, -46], B: [-46, 24], C: [46, 24], M: [-48, -8], N: [0, 46], G: [44, -16] };
/** Corner letters, placed outside the triangle; `hot[name]` = frame a pulse starts. */
const Labels: React.FC<{ g: Geo; names?: string[]; hot?: Record<string, number>; start?: number; end?: number; size?: number; lit?: Record<string, number>; hotColor?: string }> = ({
  g, names = ['A', 'B', 'C', 'M', 'N', 'G'], hot = {}, start = 0, end = INF, size = 54, lit = {}, hotColor = VIO,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {names.map((n) => {
        const p = g[n as 'A'];
        const o = LOFF[n];
        const k = size / 54;
        const h = hot[n] === undefined ? 0 : pls(f, hot[n], 26);
        const on = lit[n] !== undefined && f >= lit[n];
        return (
          <div key={n} style={{ position: 'absolute', left: p[0] + o[0] * k, top: p[1] + o[1] * k, transform: `translate(-50%, -50%) scale(${1 + 0.35 * h})`, fontSize: size, fontWeight: 900, color: h > 0.2 || on ? hotColor : INK, fontStyle: 'italic', lineHeight: 1, opacity: vis(f, start, end, 8), textShadow: '0 0 6px #fff, 0 0 6px #fff, 0 0 10px #fff' }}>
            {n}
          </div>
        );
      })}
    </>
  );
};
const AreaLab: React.FC<{ g: Geo; n: number; start: number; end?: number; beside?: boolean }> = ({ g, n, start, end, beside = false }) =>
  beside ? (
    <Lab x={g.C[0] + 200} y={g.C[1] - 60} size={52} start={start} end={end}>Area = {n}</Lab>
  ) : (
    <Lab x={g.A[0] + 300} y={g.A[1] + 70} size={52} start={start} end={end}>Area = {n}</Lab>
  );

/** Coloured tile = one small triangle (orange / purple); struck out from `cancelAt` to `cancelEnd`. */
const Tile: React.FC<{ color: string; cancelAt?: number; cancelEnd?: number }> = ({ color, cancelAt = INF, cancelEnd = INF }) => {
  const f = useCurrentFrame();
  const x = vis(f, cancelAt, cancelEnd, 8);
  return (
    <span style={{ position: 'relative', display: 'inline-block', width: 66, height: 66 }}>
      <span style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 14, background: color, opacity: 1 - 0.65 * x, border: '4px solid rgba(0,0,0,0.12)' }} />
      {x > 0 && <span style={{ position: 'absolute', left: '50%', top: '50%', width: 84 * x, height: 9, background: RED, borderRadius: 5, transform: 'translate(-50%, -50%) rotate(-35deg)' }} />}
    </span>
  );
};
/** "= 36" of a tile row, hidden while tiles are struck out (the leftover tile alone isn't 36). */
const Total36: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: 1 - vis(f, from, to, 8) }}><Tex tex="= 36" size={58} color={INK} /></span>;
};
const plus = T`+`;

// ---------- question card and the five value chips (no letters: the figure owns the letters) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QText: React.FC<{ sz: number; mArea?: number; mMid?: number; mCross?: number; mShape?: number }> = ({ sz, mArea = INF, mMid = INF, mCross = INF, mShape = INF }) => {
  const t = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <>
      Triangle {t('ABC')} has {mk(mArea, <>area 72</>)}. Point {t('M')} is the {mk(mMid, <>midpoint of {t('AB')}</>)}, and {t('N')} is the midpoint of {t('BC')}. {mk(mCross, <>Segments {t('AN')} and {t('CM')} meet at {t('G')}</>)}. What is the area of the shaded region {mk(mShape, t('MBNG'))}?
    </>
  );
};
const CHOICES = ['12', '18', '24', '30', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pls(f, pulses[i]);
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.12 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const RX = 1000; // right panel x for rows

// ---------- intro ----------
const Intro: SceneComponent = () => {
  const g = G_BIG;
  const q = cen(g.M, g.B, g.N, g.G);
  return (
    <>
      <Stage>
        <Base g={g} shade={0} pulse shadeOp={0.35} />
      </Stage>
      <Labels g={g} />
      <QMark x={q[0]} y={q[1]} start={0} size={130} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const g = G_Q;
  const L3 = cu(scene, 2), L4 = cu(scene, 3);
  const mid = cu(scene, 1, 0.45);
  return (
    <>
      <Stage>
        <Base g={g} ticks={0} shade={0} tickPulse={cu(scene, 1, 0.5)} glow={[cu(scene, 2, 0.05), L4]} />
        <Fill pts={[g.M, g.B, g.N, g.G]} stroke={GRN} sw={9} start={cu(scene, 2, 0.7)} end={cu(scene, 2, 0.7) + 50} />
      </Stage>
      <Labels g={g} hot={{ M: mid, N: cu(scene, 1, 0.8), G: L3 + 20 }} />
      <AreaLab g={g} n={72} start={cu(scene, 1, 0.45)} />
      <QCard x={900} y={170} w={960} start={0}>
        <QText sz={48} mArea={cu(scene, 1, 0.45)} mMid={mid} mCross={L3 + 4} mShape={cu(scene, 2, 0.75)} />
      </QCard>
      <ChoiceRow x={900} y={640} start={0} pulses={[0.1, 0.28, 0.45, 0.66, 0.8].map((t) => cu(scene, 3, t))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = G_Q;
  const lit = { M: cu(scene, 1, 0.35), B: cu(scene, 1, 0.47), N: cu(scene, 1, 0.58), G: cu(scene, 1, 0.7) };
  return (
    <>
      <Stage>
        <Base g={g} ticks={0} shade={0} tickPulse={cu(scene, 0, 0.65)} an={0} cm={0} />
        <Fill pts={[g.M, g.B, g.N, g.G]} stroke={GRN} sw={9} start={lit.M - 4} end={lit.G + 50} />
      </Stage>
      <Labels g={g} lit={lit} hotColor={GRN} />
      <AreaLab g={g} n={72} start={0} />
      <Note x={900} y={190} w={1000} start={0} size={56}>What we know</Note>
      <EqSplit x={900} y={290} size={60} parts={[[<span key="a" style={{ fontSize: 52 }}>whole triangle =</span>, cu(scene, 0, 0.12)], [T`72`, cu(scene, 0, 0.2)]]} />
      <EqSplit x={900} y={400} size={60} parts={[[T`AM = MB,\ BN = NC`, cu(scene, 0, 0.5)]]} />
      <Note x={900} y={520} w={1000} start={cu(scene, 1, 0.1)} color={GRN} size={56}>4 corners: no quick formula</Note>
      <ChoiceRow x={900} y={690} start={0} />
    </>
  );
};

// ---------- pauses ----------
const Pause1: SceneComponent = ({ scene }) => {
  const g = G_PAUSE;
  return (
    <>
      <Stage>
        <Base g={g} ticks={0} shade={0} />
      </Stage>
      <Labels g={g} size={48} />
      <AreaLab g={g} n={72} start={0} beside />
      <QCard x={60} y={130} w={1250} start={0}>
        <QText sz={48} />
      </QCard>
      <ChoiceRow x={660} y={560} start={0} />
      <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
    </>
  );
};

// ---------- solution 1: split at G ----------
const Split: SceneComponent = ({ scene }) => {
  const g = G_FULL;
  const { A, B, C, M, N, G } = g;
  const hs = cu(scene, 2, 0.15);
  const bg = cu(scene, 0, 0.2);
  const pl = cu(scene, 2, 0.7);
  const ol = cu(scene, 3, 0.75);
  return (
    <>
      <Stage>
        <Base g={g} ticks={0} shade={cu(scene, 0, 0.6)} shadeEnd={cu(scene, 1, 0)} />
        <Seg a={B} b={G} color={INK} w={5} start={bg} grow={36} cap="butt" />
        <Fill pts={[B, N, G]} stroke={VIO} sw={7} start={cu(scene, 1, 0.2)} end={pl} />
        <Fill pts={[C, N, G]} stroke={VIO} sw={7} start={cu(scene, 1, 0.45)} end={pl} />
        <Seg a={B} b={N} color={VIO} w={14} start={cu(scene, 1, 0.72)} end={cu(scene, 2, 0)} />
        <Seg a={N} b={C} color={VIO} w={14} start={cu(scene, 1, 0.78)} end={cu(scene, 2, 0)} />
        <Pieces g={g} st={{ bng: pl, cng: pl + 4, bmg: ol, amg: ol + 4 }} />
        <Seg a={G} b={[G[0], B[1]]} color={INK} w={6} dash start={hs} end={cu(scene, 3, 0)} />
        <Fill pts={[B, M, G]} stroke={ORG} sw={7} start={cu(scene, 3, 0.2)} end={ol} />
        <Fill pts={[A, M, G]} stroke={ORG} sw={7} start={cu(scene, 3, 0.4)} end={ol} />
        <Seg a={A} b={M} color={ORG} w={14} start={cu(scene, 3, 0.62)} end={cu(scene, 3, 0.9)} />
        <Seg a={M} b={B} color={ORG} w={14} start={cu(scene, 3, 0.68)} end={cu(scene, 3, 0.9)} />
      </Stage>
      <Labels g={g} />
      <EqSplit x={RX} y={230} size={64} parts={[[T`BN = NC`, cu(scene, 1, 0.8)]]} />
      <Note x={RX} y={380} w={860} start={cu(scene, 2, 0.45)} size={54} color={VIO}>equal bases, same height<br />= equal areas</Note>
      <EqSplit x={RX} y={600} size={64} parts={[[T`AM = MB`, cu(scene, 3, 0.7)]]} />
    </>
  );
};

// ---------- solution 1: equal pieces ----------
const Equal: SceneComponent = ({ scene }) => {
  const g = G_FULL;
  const { A, B, C, M, N } = g;
  const cancel = cu(scene, 4, 0.3);
  const back = cu(scene, 5, 0);
  const lab = (p: Pt, dx = 0, dy = 0) => <Lab key={p.join()} x={p[0] + dx} y={p[1] + dy} size={56} start={cu(scene, 5, 0.75)}>12</Lab>;
  return (
    <>
      <Stage>
        <Base g={g} ticks={0} shade={INF} />
        <Pieces g={g} st={{ bmg: 0, amg: 0, bng: 0, cng: 0 }} />
        <Fill pts={[A, B, N]} stroke={INK} dash sw={7} start={cu(scene, 0, 0.15)} end={cu(scene, 2, 0)} />
        <Fill pts={[C, B, M]} stroke={INK} dash sw={7} start={cu(scene, 2, 0.1)} />
      </Stage>
      <Labels g={g} />
      {lab(cen(g.B, g.M, g.G), 8, 16)}
      {lab(cen(g.A, g.M, g.G), 0, 0)}
      {lab(cen(g.B, g.N, g.G), 8, 10)}
      {lab(cen(g.C, g.N, g.G), 8, 10)}
      <EqSplit x={RX} y={150} size={58} parts={[[T`\text{ABN} =`, cu(scene, 0, 0.2)], [T`72 \div 2 =`, cu(scene, 0, 0.5)], [T`36`, cu(scene, 0, 0.7)]]} />
      <EqSplit x={RX} y={250} size={58} parts={[[<Tile key="a" color={VIO} cancelAt={cancel} cancelEnd={back} />, cu(scene, 1, 0.15)], [plus, cu(scene, 1, 0.3)], [<Tile key="b" color={ORG} cancelAt={cancel} cancelEnd={back} />, cu(scene, 1, 0.4)], [plus, cu(scene, 1, 0.5)], [<Tile key="c" color={ORG} />, cu(scene, 1, 0.55)], [<Total36 key="t" from={cancel} to={back} />, cu(scene, 1, 0.7)]]} />
      <EqSplit x={RX} y={380} size={58} parts={[[T`\text{CBM} =`, cu(scene, 2, 0.15)], [T`72 \div 2 =`, cu(scene, 2, 0.4)], [T`36`, cu(scene, 2, 0.65)]]} />
      <EqSplit x={RX} y={480} size={58} parts={[[<Tile key="a" color={VIO} cancelAt={cancel} cancelEnd={back} />, cu(scene, 3, 0.15)], [plus, cu(scene, 3, 0.3)], [<Tile key="b" color={VIO} />, cu(scene, 3, 0.4)], [plus, cu(scene, 3, 0.55)], [<Tile key="c" color={ORG} cancelAt={cancel} cancelEnd={back} />, cu(scene, 3, 0.6)], [<Total36 key="t" from={cancel} to={back} />, cu(scene, 3, 0.75)]]} />
      <EqSplit x={RX} y={610} size={58} parts={[[<Tile key="a" color={ORG} />, cu(scene, 4, 0.55)], [T`=`, cu(scene, 4, 0.7)], [<Tile key="b" color={VIO} />, cu(scene, 4, 0.8)]]} />
      <EqSplit x={RX} y={730} size={62} parts={[[T`36 \div 3 =`, cu(scene, 5, 0.45)], [T`12`, cu(scene, 5, 0.7)]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: the answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const g = G_FULL;
  const { M, B, N, G } = g;
  const ans = cu(scene, 1, 0.05);
  const q = cen(M, B, N, G);
  return (
    <>
      <Stage>
        <Base g={g} ticks={0} shade={ans} shadeOp={0.3} />
        <Pieces g={g} st={{ amg: 0, cng: 0 }} op={0.3} />
        <Pieces g={g} st={{ bmg: 0, bng: 0 }} op={0.4} end={ans} />
        <Fill pts={[B, M, G]} stroke={ORG} sw={8} start={cu(scene, 0, 0.2)} />
        <Fill pts={[B, N, G]} stroke={VIO} sw={8} start={cu(scene, 0, 0.35)} />
      </Stage>
      <Labels g={g} />
      <Lab x={cen(B, M, G)[0] + 8} y={cen(B, M, G)[1] + 16} size={56} start={0} end={ans}>12</Lab>
      <Lab x={cen(B, N, G)[0] + 8} y={cen(B, N, G)[1] + 10} size={56} start={0} end={ans}>12</Lab>
      <Lab x={q[0] - 6} y={q[1] + 14} size={110} color={OK} start={ans + 2}>24</Lab>
      <EqSplit x={RX} y={230} size={64} parts={[[T`12 + 12 =`, cu(scene, 0, 0.4)], [T`24`, ans + 2]]} lastColor={OK} />
      <ChoiceRow x={RX} y={420} start={ans + 2} greenAt={ans + 6} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const g = G_FULL;
  const { A, B, C, M, N, G } = g;
  const nR = side(A, N, C);
  const nGM = side(M, G, A);
  const gA = lerp(A, G, 0.5), gN = lerp(G, N, 0.5), gM = lerp(G, M, 0.5);
  const fB = foot(B, A, N);
  const fC = foot(B, C, M);
  const q = cen(M, B, N, G);
  const L = (i: number, t = 0) => cu(scene, i, t);
  return (
    <>
      <Stage>
        <Base g={g} ticks={0} shade={L(5, 0.6)} shadeOp={0.3} glow={[L(0, 0.1), L(1, 0)]} />
        <Seg a={C} b={M} color={AMB} w={14} start={L(4, 0)} end={L(5, 0)} />
        <Tick a={A} b={N} t={1 / 3} len={46} w={8} start={L(1, 0.35)} />
        <Tick a={A} b={N} t={2 / 3} len={46} w={8} start={L(1, 0.35)} />
        <Fill pts={[A, B, N]} stroke={INK} dash sw={6} start={L(2, 0.1)} end={L(4, 0)} />
        <Fill pts={[B, N, G]} fill={VIO} op={0.4} start={L(2, 0.25)} end={L(5, 0.6)} />
        <Seg a={A} b={N} color={AMB} w={12} start={L(2, 0.6)} end={L(3, 0)} />
        <Seg a={G} b={N} color={VIO} w={16} start={L(2, 0.65)} end={L(3, 0)} />
        <Ring p={B} color={GRN} r={40} start={L(2, 0.3)} end={L(3, 0)} />
        <Seg a={B} b={fB} color={INK} w={6} dash start={L(3, 0.1)} end={L(4, 0) + 20} />
        <Fill pts={[C, B, M]} stroke={INK} dash sw={6} start={L(4, 0.05)} end={L(5, 0)} />
        <Fill pts={[B, M, G]} fill={ORG} op={0.4} start={L(4, 0.2)} end={L(5, 0.6)} />
        <Ring p={B} color={GRN} r={40} start={L(4, 0.1)} end={L(4, 0.45)} />
        <Seg a={B} b={fC} color={INK} w={6} dash start={L(4, 0.45)} end={L(5, 0)} />
      </Stage>
      <Labels g={g} />
      <Chip x={RX} y={230} soft color={INK} start={L(0, 0.3)} end={L(1, 0)}>median</Chip>
      <FracTag x={gA[0] - nR[0] * 58} y={gA[1] - nR[1] * 58} n={2} d={3} color="#b45309" start={L(1, 0.45)} end={L(2, 0)} />
      <FracTag x={gN[0] - nR[0] * 58} y={gN[1] - nR[1] * 58} n={1} d={3} color={VIO} start={L(1, 0.8)} end={L(2, 0)} />
      <FracTag x={gM[0]} y={gM[1]} n={1} d={3} color="#b45309" start={L(4, 0.25)} end={L(5, 0)} />
      <Lab x={cen(B, N, G)[0] + 35} y={cen(B, N, G)[1] - 54} size={56} start={L(3, 0.85)} end={L(5, 0.6)}>12</Lab>
      <Lab x={cen(B, M, G)[0] + 6} y={cen(B, M, G)[1] + 14} size={56} start={L(4, 0.85)} end={L(5, 0.6)}>12</Lab>
      <Lab x={q[0] - 6} y={q[1] + 14} size={110} color={OK} start={L(5, 0.75)}>24</Lab>
      <EqSplit x={RX} y={190} size={58} end={L(5, 0)} parts={[[T`\text{BNG} =`, L(3, 0.4)], [T`\dfrac13 \times`, L(3, 0.5)], [T`36 =`, L(3, 0.68)], [T`12`, L(3, 0.85)]]} />
      <EqSplit x={RX} y={400} size={58} end={L(5, 0)} parts={[[T`\text{BMG} =`, L(4, 0.45)], [T`\dfrac13 \times`, L(4, 0.55)], [T`36 =`, L(4, 0.7)], [T`12`, L(4, 0.85)]]} />
      <EqSplit x={RX} y={300} size={62} parts={[[T`12 + 12 =`, L(5, 0.3)], [T`24`, L(5, 0.75)]]} lastColor={OK} />
      <Chip x={RX} y={500} start={L(6, 0.55)} color={VIO} size={56}>Two medians crossing</Chip>
    </>
  );
};

// ---------- traps ----------
const CW = 880, CH = 340;
const CARD_POS: Pt[] = [[50, 120], [990, 120], [50, 470], [990, 470]];
const TrapCard: React.FC<{ k: number; start: number; dimAt: number; value: string; children: React.ReactNode }> = ({ k, start, dimAt, value, children }) => {
  const f = useCurrentFrame();
  const [x, y] = CARD_POS[k];
  const v = vis(f, start, INF, 10);
  if (v <= 0) return null;
  const dim = 1 - 0.55 * ease(f, dimAt, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: v * dim, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 24, top: y + 16, background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 56, fontWeight: 900 }}>{value} ✗</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const g = [0, 1, 2, 3].map((k) => mkGeo(0.27, CARD_POS[k][0] + 140, CARD_POS[k][1] + 84));
  const rx = (k: number) => CARD_POS[k][0] + 505;
  const ry = (k: number) => CARD_POS[k][1];
  const L = (i: number, t = 0) => cu(scene, i, t);
  const ls = 40;
  return (
    <>
      <TrapCard k={0} start={L(0, 0.3)} dimAt={L(1, 0)} value="12">
        <Stage>
          <Base g={g[0]} ticks={INF} shade={INF} />
          <Fill pts={[g[0].B, g[0].M, g[0].G]} fill={ORG} op={0.6} stroke={ORG} start={L(0, 0.35)} />
          <Fill pts={[g[0].B, g[0].N, g[0].G]} stroke={GRN} dash sw={6} start={L(0, 0.8)} />
        </Stage>
        <Labels g={g[0]} size={ls} />
        <Lab x={cen(g[0].B, g[0].M, g[0].G)[0] + 4} y={cen(g[0].B, g[0].M, g[0].G)[1] + 8} size={40} start={L(0, 0.35)}>12</Lab>
        <Note x={rx(0)} y={ry(0) + 70} w={360} start={L(0, 0.4)} size={50} color={RED}>just 1 small piece</Note>
        <Note x={rx(0)} y={ry(0) + 200} w={360} start={L(0, 0.78)} size={50} color={INK}>we need 2 pieces</Note>
      </TrapCard>
      <TrapCard k={1} start={L(1, 0.12)} dimAt={L(2, 0)} value="36">
        <Stage>
          <Base g={g[1]} ticks={INF} shade={INF} />
          <Fill pts={[g[1].A, g[1].B, g[1].N]} fill={RED} op={0.22} stroke={RED} start={L(1, 0.2)} />
          <Fill pts={[g[1].A, g[1].M, g[1].G]} fill={RED} op={0.5} start={L(1, 0.6)} />
        </Stage>
        <Labels g={g[1]} size={ls} />
        <Lab x={cen(g[1].A, g[1].B, g[1].N)[0] - 22} y={cen(g[1].A, g[1].B, g[1].N)[1] + 30} size={44} color={RED} start={L(1, 0.2)}>36</Lab>
        <EqSplit x={rx(1)} y={ry(1) + 40} size={54} color={RED} parts={[[T`\text{ABN} = 36`, L(1, 0.2)]]} />
        <Note x={rx(1)} y={ry(1) + 150} w={390} start={L(1, 0.6)} size={46} color={RED}>AMG is not shaded</Note>
      </TrapCard>
      <TrapCard k={2} start={L(2, 0.12)} dimAt={L(4, 0)} value="18">
        <Stage>
          <Base g={g[2]} ticks={INF} shade={INF} />
          <Fill pts={[g[2].M, g[2].B, g[2].N]} fill={RED} op={0.22} stroke={RED} start={L(2, 0.25)} />
          <Seg a={g[2].M} b={g[2].N} color={RED} w={6} dash start={L(2, 0.2)} />
          <Fill pts={[g[2].M, g[2].N, g[2].G]} fill={AMB} op={0.8} stroke={AMB} start={L(3, 0.1)} />
        </Stage>
        <Labels g={g[2]} size={ls} />
        <EqSplit x={rx(2)} y={ry(2) + 50} size={54} color={RED} parts={[[T`72 \div 4 =`, L(2, 0.55)], [T`18`, L(2, 0.8)]]} />
        <Note x={rx(2)} y={ry(2) + 170} w={390} start={L(3, 0.35)} size={46} color="#b45309">MNG is missed</Note>
      </TrapCard>
      <TrapCard k={3} start={L(4, 0.1)} dimAt={INF} value="30">
        <Stage>
          <Base g={g[3]} ticks={INF} shade={INF} />
          <Pieces g={g[3]} st={{ bmg: L(4, 0.3), bng: L(4, 0.3) }} />
          <Fill pts={[g[3].A, g[3].B, g[3].N]} stroke={RED} dash sw={6} start={L(4, 0.6)} />
        </Stage>
        <Labels g={g[3]} size={ls} />
        <EqSplit x={rx(3)} y={ry(3) + 30} size={54} color={RED} parts={[[T`30 \div 2 = 15`, L(4, 0.3)]]} />
        <EqSplit x={rx(3)} y={ry(3) + 120} size={54} color={RED} parts={[[T`3 \times 15 = 45`, L(4, 0.62)]]} />
        <Note x={rx(3)} y={ry(3) + 220} w={390} start={L(4, 0.82)} size={50} color={RED}>not 36!</Note>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VarText: React.FC<{ sz: number; s1?: number; s2?: number }> = ({ sz, s1 = 0, s2 = 0 }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <>
      {f >= s1 && <span style={faded(f, s1)}>A new triangle {t('ABC')} has area 84. {t('M')} and {t('N')} are midpoints of {t('AB')} and {t('BC')} again. </span>}
      {f >= s2 && <span style={faded(f, s2)}>Segments {t('AN')} and {t('CM')} meet at {t('G')}. This time, what is the area of triangle {t('AGC')}?</span>}
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const g = G_VAR;
  const { A, G, C } = g;
  const L2 = cu(scene, 1);
  const q = cen(A, G, C);
  return (
    <>
      <Stage>
        <Base g={g} ticks={0} region={[A, G, C]} shade={cu(scene, 1, 0.6)} an={cu(scene, 1, 0.1)} cm={cu(scene, 1, 0.12)} />
      </Stage>
      <Labels g={g} names={['A', 'B', 'C', 'M', 'N']} />
      <Labels g={g} names={['G']} start={cu(scene, 1, 0.12)} />
      <AreaLab g={g} n={84} start={cu(scene, 0, 0.5)} />
      <QMark x={q[0] - 26} y={q[1] - 66} start={cu(scene, 1, 0.75)} size={100} />
      <QCard x={1000} y={170} w={880} start={0}>
        <VarText sz={48} s1={cu(scene, 0, 0.02)} s2={L2} />
      </QCard>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = G_VAR_PAUSE;
  return (
    <>
      <Stage>
        <Base g={g} ticks={0} region={[g.A, g.G, g.C]} shade={0} an={0} cm={0} />
      </Stage>
      <Labels g={g} size={48} />
      <AreaLab g={g} n={84} start={0} beside />
      <QCard x={60} y={130} w={1250} start={0}>
        <VarText sz={48} />
      </QCard>
      <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = G_VAR;
  const { A, B, C, M, N, G } = g;
  const L = (i: number, t = 0) => cu(scene, i, t);
  const ans = L(3, 0.05);
  const q = cen(A, G, C);
  const s4: PieceStarts = { bmg: L(0, 0.62), amg: L(0, 0.66), bng: L(0, 0.7), cng: L(1, 0.3) };
  return (
    <>
      <Stage>
        <Base g={g} ticks={0} region={[A, G, C]} shade={ans} shadeOp={0.35} an={0} cm={0} />
        <Fill pts={[A, B, N]} stroke={INK} dash sw={6} start={L(0, 0.25)} end={L(1, 0)} />
        <Seg a={B} b={G} color={INK} w={5} start={L(0, 0.55)} grow={30} cap="butt" />
        <Pieces g={g} st={s4} />
        <Fill pts={[A, G, C]} stroke={GRN} sw={8} start={L(2, 0.35)} end={ans} />
      </Stage>
      <Labels g={g} />
      <AreaLab g={g} n={84} start={0} />
      <Lab x={cen(B, M, G)[0] + 6} y={cen(B, M, G)[1] + 14} size={52} start={L(0, 0.88)}>14</Lab>
      <Lab x={cen(A, M, G)[0] + 2} y={cen(A, M, G)[1]} size={52} start={L(0, 0.88)}>14</Lab>
      <Lab x={cen(B, N, G)[0] + 6} y={cen(B, N, G)[1] + 10} size={52} start={L(0, 0.88)}>14</Lab>
      <Lab x={cen(C, N, G)[0] + 6} y={cen(C, N, G)[1] + 10} size={52} start={L(1, 0.4)}>14</Lab>
      <Lab x={q[0] - 10} y={q[1] - 20} size={80} color={OK} start={ans + 2}>28</Lab>
      <EqSplit x={RX} y={300} size={58} parts={[[T`\text{ABN} =`, L(0, 0.2)], [T`84 \div 2 =`, L(0, 0.4)], [T`42`, L(0, 0.58)]]} />
      <EqSplit x={RX} y={410} size={58} parts={[[T`42 \div 3 =`, L(0, 0.7)], [T`14`, L(0, 0.88)]]} />
      <EqSplit x={RX} y={530} size={58} parts={[[T`4 \times 14 =`, L(1, 0.7)], [T`56`, L(1, 0.9)]]} />
      <EqSplit x={RX} y={660} size={62} parts={[[T`84 \mathbin{-} 56 =`, L(2, 0.7)], [T`28`, ans + 2]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = G_Q;
  const { A, B, C, M, N, G } = g;
  const L = (i: number, t = 0) => cu(scene, i, t);
  return (
    <>
      <Stage>
        <Base g={g} ticks={INF} shade={INF} an={0} cm={L(1, 0.1)} />
        <Fill pts={[A, B, N]} fill={VIO} op={0.2} start={L(0, 0.5)} end={L(1, 0)} />
        <Fill pts={[A, N, C]} fill={GRN} op={0.25} start={L(0, 0.6)} end={L(1, 0)} />
        <Pieces g={g} st={{ bmg: L(1, 0.4), amg: L(1, 0.5), bng: L(1, 0.6), cng: L(1, 0.7) }} />
      </Stage>
      <Labels g={g} names={['A', 'B', 'C', 'N']} />
      <Labels g={g} names={['M', 'G']} start={L(1, 0.1)} />
      <QCard x={860} y={220} w={1000} start={L(0, 0.3)} sz={56}>
        A line from a corner to the middle of the opposite side cuts a triangle in half.
      </QCard>
      <QCard x={860} y={520} w={1000} start={L(1, 0.1)} sz={56}>
        Two of them cross? Split into small triangles and compare them.
      </QCard>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
      {void [B, M, G]}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-split': Split,
  'sol1-equal': Equal,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the triangle with its two lines and the shaded corner piece. No answer, no choices.
export const Thumb: React.FC = () => {
  const g = mkGeo(0.6, 60, 50);
  const { A, B, C, M, N, G } = g;
  const q = cen(M, B, N, G);
  const lab = (n: string, p: Pt, o: Pt) => (
    <div key={n} style={{ position: 'absolute', left: p[0] + o[0], top: p[1] + o[1], transform: 'translate(-50%, -50%)', fontSize: 64, fontWeight: 900, fontStyle: 'italic', color: INK, lineHeight: 1 }}>{n}</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['The', 'Corner', <span key="s" style={{ color: RED }}>Piece</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg viewBox="0 0 660 560" style={{ position: 'absolute', inset: 0, width: 660, height: 560 }}>
          <path d={pth([M, B, N, G])} fill={GRN} opacity={0.5} />
          <path d={pth([A, B, C])} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <line x1={A[0]} y1={A[1]} x2={N[0]} y2={N[1]} stroke={INK} strokeWidth={8} />
          <line x1={C[0]} y1={C[1]} x2={M[0]} y2={M[1]} stroke={INK} strokeWidth={8} />
        </svg>
        {lab('A', A, [0, -40])}
        {lab('B', B, [-36, 24])}
        {lab('C', C, [36, 24])}
        <div style={{ position: 'absolute', left: 190, top: 480, background: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 60, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>Area 72</div>
        <div style={{ position: 'absolute', left: q[0] - 50, top: q[1] - 50, width: 100, height: 100, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
