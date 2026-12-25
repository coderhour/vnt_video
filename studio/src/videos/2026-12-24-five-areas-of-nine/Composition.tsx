import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-five-areas-of-nine';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary, OK = C.green, VIO = C.violet, AMB = C.amber, RED = C.red, INK = C.ink, BLU = C.blue;
const cl = (v: number) => Math.min(1, Math.max(0, v));

// ---------- small building blocks ----------
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = INK, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
/** A KaTeX row that fades in at `start`, out at `end`. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end = INF, size = 72, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 120, width: 260, height: 240, borderRadius: 120, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

// ---------- the grid ----------
type Geo = { X: number[]; Y: number[] };
const mkGeo = (ox: number, oy: number, sx: number, sy: number, cw: number[], rh: number[]): Geo => {
  const X = [ox], Y = [oy];
  cw.forEach((w) => X.push(X[X.length - 1] + w * sx));
  rh.forEach((h) => Y.push(Y[Y.length - 1] + h * sy));
  return { X, Y };
};
const lerpGeo = (a: Geo, b: Geo, k: number): Geo => ({ X: a.X.map((v, i) => v + (b.X[i] - v) * k), Y: a.Y.map((v, i) => v + (b.Y[i] - v) * k) });
const cx = (g: Geo, c: number) => (g.X[c] + g.X[c + 1]) / 2;
const cy = (g: Geo, r: number) => (g.Y[r] + g.Y[r + 1]) / 2;

// off-scale drawings (rulers read 147,147,147,117,117 / 107,107,80,80,80: verify.py) and true-scale ones
const OFF1 = { cw: [2, 3, 6.3], rh: [3, 4, 6] };
const TRUE1 = { cw: [2, 3, 5], rh: [3, 4, 6] };
const OFF2 = { cw: [3, 3, 2], rh: [2, 5, 3] };
const TRUE2 = { cw: [4, 3, 2], rh: [2, 5, 3] };
const g1 = (ox: number, oy: number, s: number, o = OFF1) => mkGeo(ox, oy, s, s, o.cw, o.rh);

type Cell = { r: number; c: number; v: string; at?: number; kind?: 'given' | 'fill' | 'new'; pulse?: number };
const GIVEN1: [number, number, string][] = [[0, 0, '6'], [0, 1, '9'], [1, 1, '12'], [1, 2, '20'], [2, 2, '30']];
const GIVEN2: [number, number, string][] = [[0, 0, '8'], [1, 0, '20'], [1, 1, '15'], [2, 1, '9'], [2, 2, '6']];
const givens = (a: [number, number, string][], t = -20, pulses: number[] = []): Cell[] => a.map(([r, c, v], i) => ({ r, c, v, at: t, kind: 'given', pulse: pulses[i] }));

const Grid: React.FC<{ g: Geo; cells: Cell[]; blanks?: [number, number][]; start?: number; end?: number; outerW?: number; glow?: number; ls?: number; q?: boolean; bare?: boolean }> = ({
  g, cells, blanks, start = -20, end = INF, outerW = 5, glow, ls = 56, q = false, bare = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const { X, Y } = g;
  const a = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  const pu = glow === undefined ? 0 : Math.sin(Math.PI * cl((f - glow) / 40));
  const on = (r: number, c: number) => cells.find((k) => k.r === r && k.c === c && f >= (k.at ?? -20));
  const blank = (blanks ?? []).filter(([r, c]) => !on(r, c));
  return (
    <g opacity={a}>
      <rect x={X[0]} y={Y[0]} width={X[3] - X[0]} height={Y[3] - Y[0]} fill="#fff" />
      {cells.map((k, i) => {
        const t = k.at ?? -20;
        if (f < t) return null;
        const col = k.kind === 'given' ? VIO : GRN;
        return <rect key={i} x={X[k.c]} y={Y[k.r]} width={X[k.c + 1] - X[k.c]} height={Y[k.r + 1] - Y[k.r]} fill={col} opacity={(k.kind === 'new' ? 0.3 : 0.2) * ease(f, t, 10)} />;
      })}
      {[1, 2].map((i) => <line key={`v${i}`} x1={X[i]} y1={Y[0]} x2={X[i]} y2={Y[3]} stroke="#b9c0d0" strokeWidth={3} />)}
      {[1, 2].map((i) => <line key={`h${i}`} x1={X[0]} y1={Y[i]} x2={X[3]} y2={Y[i]} stroke="#b9c0d0" strokeWidth={3} />)}
      <rect x={X[0]} y={Y[0]} width={X[3] - X[0]} height={Y[3] - Y[0]} fill="none" stroke={pu > 0 ? VIO : INK} strokeWidth={outerW + 10 * pu} />
      {!bare && blank.map(([r, c]) => (
        <g key={`b${r}${c}`}>
          <rect x={X[c] + 6} y={Y[r] + 6} width={X[c + 1] - X[c] - 12} height={Y[r + 1] - Y[r] - 12} fill="none" stroke="#b9c0d0" strokeWidth={4} strokeDasharray="12 10" rx={8} />
          {q && <text x={cx(g, c)} y={cy(g, r)} fontSize={ls} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={RED}>?</text>}
        </g>
      ))}
      {cells.map((k, i) => {
        const t = k.at ?? -20;
        if (f < t || bare) return null;
        const p = k.pulse === undefined ? 0 : Math.sin(Math.PI * cl((f - k.pulse) / 24));
        const s = (t < 0 ? 1 : Math.min(1.3, pop(f, t))) * (1 + 0.28 * p);
        return (
          <g key={`t${i}`} transform={`translate(${cx(g, k.c)} ${cy(g, k.r)}) scale(${s})`}>
            <text fontSize={ls} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={k.kind === 'given' ? '#4a33c4' : '#067a55'}>{k.v}</text>
          </g>
        );
      })}
    </g>
  );
};
/** Outline of one cell, between frames. */
const CellBox: React.FC<{ g: Geo; r: number; c: number; color?: string; start: number; end?: number }> = ({ g, r, c, color = AMB, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <rect x={g.X[c]} y={g.Y[r]} width={g.X[c + 1] - g.X[c]} height={g.Y[r + 1] - g.Y[r]} fill="none" stroke={color} strokeWidth={10} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};
/** A band over a whole row (kind 'r') or column ('c'). */
const Band: React.FC<{ g: Geo; kind: 'r' | 'c'; i: number; color: string; start: number; end?: number }> = ({ g, kind, i, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return kind === 'r'
    ? <rect x={g.X[0]} y={g.Y[i] + 4} width={g.X[3] - g.X[0]} height={g.Y[i + 1] - g.Y[i] - 8} rx={10} fill={color} opacity={0.22 * o} stroke={color} strokeWidth={5} />
    : <rect x={g.X[i] + 4} y={g.Y[0]} width={g.X[i + 1] - g.X[i] - 8} height={g.Y[3] - g.Y[0]} rx={10} fill={color} opacity={0.22 * o} stroke={color} strokeWidth={5} />;
};
/** Side-length marks: a number above a column or left of a row. */
const Dim: React.FC<{ g: Geo; kind: 'h' | 'w'; i: number; v: string; start: number; end?: number; color?: string }> = ({ g, kind, i, v, start, end = INF, color = BLU }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const x = kind === 'w' ? cx(g, i) : g.X[0] - 46;
  const y = kind === 'w' ? g.Y[0] - 46 : cy(g, i);
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(f, start)})`} opacity={o}>
      <circle r={34} fill={color} />
      <text fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{v}</text>
    </g>
  );
};

// ---------- question card and choices ----------
const CHOICES = ['104', '117', '126', '130', '150'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; hot?: [number, number, number][] }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF, hot = [] }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * cl((f - pulses[i]) / 26));
        const green = i === 3 && f >= greenAt;
        const isHot = hot.some(([k, a, b]) => k === i && f >= a && f < b);
        return (
          <div key={i} style={{ background: green ? OK : isHot ? 'rgba(239,67,67,0.14)' : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : isHot ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ opacity: green ? 0.9 : 0.55, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number }> = ({ x = 60, y = 150, w, sz = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A rectangle is cut into nine smaller rectangles by two vertical lines and two horizontal lines. The areas of five of them are shown. What is the area of the whole rectangle?
    </div>
  );
};
const NotScale: React.FC<{ g: Geo; start?: number }> = ({ g, start = 0 }) => (
  <Label x={(g.X[0] + g.X[3]) / 2} y={g.Y[3] + 18} center size={48} color={INK} start={start}>not to scale</Label>
);

// ---------- intro / question / asked / pause ----------
const FIG_I = g1(660, 150, 46);
const Intro: SceneComponent = ({ scene }) => {
  const g = FIG_I;
  return (
    <>
      <Svg><Grid g={g} cells={givens(GIVEN1, -20)} blanks={[[0, 2], [1, 0], [2, 0], [2, 1]]} outerW={6} ls={64} /></Svg>
      <NotScale g={g} start={20} />
      <Chip x={330} y={330} center start={at(scene, 0, 0.45)} color={RED} size={56}>no side lengths</Chip>
      <Chip x={330} y={470} center start={at(scene, 0, 0.78)} color={VIO} size={56}>total area?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const g = g1(1100, 150, 46);
  const pulses = [0.1, 0.28, 0.46, 0.66, 0.82].map((t) => at(scene, 2, t));
  return (
    <>
      <QCard x={60} y={170} w={940} />
      <Svg><Grid g={g} cells={givens(GIVEN1)} blanks={[[0, 2], [1, 0], [2, 0], [2, 1]]} />
      </Svg>
      <NotScale g={g} />
      <ChoiceRow x={60} y={700} size={52} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const g = g1(1100, 150, 46);
  const f = useCurrentFrame();
  const order = [0, 1, 2, 3, 4].map((i) => at(scene, 0, 0.1 + i * 0.1));
  const cells = givens(GIVEN1, -20, order);
  const blanks: [number, number][] = [[0, 2], [1, 0], [2, 0], [2, 1]];
  const bp = at(scene, 0, 0.72);
  const pu = Math.sin(Math.PI * cl((f - bp) / 40));
  return (
    <>
      <QCard w={940} y={170} />
      <Svg>
        <Grid g={g} cells={cells} blanks={blanks} glow={at(scene, 1, 0.55)} />
        {f >= bp && blanks.map(([r, c]) => <rect key={`${r}${c}`} x={g.X[c] + 6} y={g.Y[r] + 6} width={g.X[c + 1] - g.X[c] - 12} height={g.Y[r + 1] - g.Y[r] - 12} fill={AMB} opacity={0.4 * pu} rx={8} />)}
      </Svg>
      <NotScale g={g} />
      <Chip x={60} y={570} start={at(scene, 0, 0.05)} color={VIO} soft size={52}>5 areas known</Chip>
      <Chip x={520} y={570} start={bp} color={AMB} soft size={52}>4 blank boxes</Chip>
      <Chip x={60} y={690} start={at(scene, 1, 0.05)} color={RED} size={52}>no side lengths</Chip>
      <Chip x={520} y={690} start={at(scene, 1, 0.5)} color={GRN} size={52}>whole area?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const g = g1(900, 150, 38);
  return (
    <>
      <QCard w={780} y={170} sz={44} />
      <ChoiceRow x={60} y={740} size={48} />
      <Svg><Grid g={g} cells={givens(GIVEN1)} blanks={[[0, 2], [1, 0], [2, 0], [2, 1]]} ls={48} /></Svg>
      <NotScale g={g} />
      <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
    </>
  );
};

// ---------- step-by-step solver scene (grid at left, equations at right) ----------
type Spec = {
  hl?: [number, number, string?][];            // cells outlined while the line plays
  eq?: [string, number][];                     // KaTeX rows [tex, fraction of the line when it appears]
  tag?: [string, number];                      // violet chip under the rows
  fill?: [number, number, string, number];     // [row, col, value, fraction]: a blank gets its area
  dim?: [('h' | 'w'), number, string, number][]; // side-length marks, kept to the end of the scene
  band?: ['r' | 'c', number, number][];        // [kind, index, fraction]
};
const PX = 860;
const Solver: React.FC<{ scene: Scene; geo: (f: number) => Geo; specs: Spec[]; prior?: [number, number, string][]; given?: [number, number, string][]; blanks?: [number, number][]; extra?: React.ReactNode; ls?: number }> = ({
  scene, geo, specs, prior = [], given = GIVEN1, blanks = [[0, 2], [1, 0], [2, 0], [2, 1]], extra, ls = 56,
}) => {
  const f = useCurrentFrame();
  const g = geo(f);
  const cells: Cell[] = [...givens(given), ...prior.map(([r, c, v]): Cell => ({ r, c, v, at: -20, kind: 'fill' }))];
  specs.forEach((s, i) => { if (s.fill) cells.push({ r: s.fill[0], c: s.fill[1], v: s.fill[2], at: at(scene, i, s.fill[3]), kind: 'new' }); });
  return (
    <>
      <Svg>
        <Grid g={g} cells={cells} blanks={blanks} ls={ls} />
        {specs.map((s, i) => (
          <g key={i}>
            {(s.band ?? []).map(([k, j, t], n) => <Band key={n} g={g} kind={k} i={j} color={k === 'r' ? BLU : AMB} start={at(scene, i, t)} end={at(scene, i + 1)} />)}
            {(s.hl ?? []).map(([r, c, col], n) => <CellBox key={n} g={g} r={r} c={c} color={col ?? AMB} start={at(scene, i)} end={at(scene, i + 1)} />)}
          </g>
        ))}
        {specs.flatMap((s, i) => (s.dim ?? []).map(([k, j, v, t], n) => <Dim key={`${i}${n}`} g={g} kind={k} i={j} v={v} start={at(scene, i, t)} />))}
      </Svg>
      {specs.map((s, i) => (
        <div key={i}>
          {(s.eq ?? []).map(([tex, t], n) => <Eq key={n} x={PX} y={210 + n * 120} tex={tex} start={at(scene, i, t)} end={at(scene, i + 1)} />)}
          {s.tag && <Chip x={PX} y={210 + (s.eq ?? []).length * 120 + 20} start={at(scene, i, s.tag[1])} end={at(scene, i + 1)} color={VIO} size={56}>{s.tag[0]}</Chip>}
        </div>
      ))}
      {extra}
    </>
  );
};

// ---------- solution 1 ----------
const G_S1 = g1(190, 215, 46, TRUE1);
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const geo = () => lerpGeo(g1(190, 215, 46, OFF1), G_S1, ease(f, 4, 26));
  const specs: Spec[] = [
    { band: [['r', 0, 0.3], ['c', 0, 0.62]] },
    {},
    { hl: [[0, 1, VIO], [1, 1, VIO]], eq: [[T`9 = 3 \times 3`, 0.25], [T`12 = 4 \times 3`, 0.6]] },
    { hl: [[0, 1, VIO], [1, 1, VIO]], tag: ['3 parts : 4 parts', 0.3] },
    { hl: [[0, 0, VIO], [1, 0, GRN]], eq: [[T`6 = 3 \times 2`, 0.2], [T`4 \times 2 = 8`, 0.65]], fill: [1, 0, '8', 0.85] },
  ];
  const g = G_S1;
  const l0 = at(scene, 0), l1 = at(scene, 1), l2 = at(scene, 2);
  return (
    <>
      <Solver scene={scene} geo={geo} specs={specs} />
      <Label x={g.X[3] + 30} y={cy(g, 0) - 34} start={at(scene, 0, 0.3)} end={l1} size={52} color={BLU}>same height</Label>
      <Label x={g.X[0]} y={g.Y[0] - 75} start={at(scene, 0, 0.62)} end={l1} size={52} color={AMB}>same width</Label>
      {/* sol1:1 two boxes in a column, one twice as tall */}
      <Svg>
        {f >= l1 && f < l2 && (
          <g opacity={ease(f, l1, 10) * (1 - ease(f, l2 - 8, 8))}>
            <rect x={1000} y={230} width={200} height={110} fill={VIO} opacity={0.2} stroke={INK} strokeWidth={5} />
            <rect x={1000} y={340} width={200} height={220} fill={GRN} opacity={0.2} stroke={INK} strokeWidth={5} />
          </g>
        )}
      </Svg>
      <Label x={1240} y={250} start={at(scene, 1, 0.45)} end={l2} size={56} color={VIO}>1 box</Label>
      <Label x={1240} y={400} start={at(scene, 1, 0.45)} end={l2} size={56} color={GRN}>twice the area</Label>
      <Label x={1240} y={480} start={at(scene, 1, 0.7)} end={l2} size={56} color={INK}>twice as tall</Label>
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const specs: Spec[] = [
    { hl: [[1, 1, VIO], [1, 2, VIO]], eq: [[T`12 = 3 \times 4`, 0.25], [T`20 = 5 \times 4`, 0.55]], tag: ['3 : 5', 0.7] },
    { hl: [[0, 1, VIO], [0, 2, GRN]], eq: [[T`9 = 3 \times 3`, 0.3], [T`5 \times 3 = 15`, 0.72]], fill: [0, 2, '15', 0.9] },
    { hl: [[1, 2, VIO], [2, 2, VIO]], eq: [[T`20 = 2 \times 10`, 0.35], [T`30 = 3 \times 10`, 0.7]], tag: ['2 : 3', 0.85] },
    { hl: [[1, 0, VIO], [2, 0, GRN]], eq: [[T`8 = 2 \times 4`, 0.3], [T`3 \times 4 = 12`, 0.72]], tag: ['2 : 3', 0.05], fill: [2, 0, '12', 0.9] },
    { hl: [[1, 1, VIO], [2, 1, GRN]], eq: [[T`12 = 2 \times 6`, 0.3], [T`3 \times 6 = 18`, 0.72]], tag: ['2 : 3', 0.05], fill: [2, 1, '18', 0.9] },
  ];
  return <Solver scene={scene} geo={() => G_S1} specs={specs} prior={[[1, 0, '8']]} />;
};

const SUMS = [30, 40, 60];
const Sol1c: SceneComponent = ({ scene }) => {
  const g = G_S1;
  const all: [number, number, string][] = [[0, 2, '15'], [1, 0, '8'], [2, 0, '12'], [2, 1, '18']];
  const cells: Cell[] = [...givens(GIVEN1), ...all.map(([r, c, v]): Cell => ({ r, c, v, at: -20, kind: 'fill' }))];
  const rt = [at(scene, 0, 0.8), at(scene, 1, 0.3), at(scene, 1, 0.8)];
  const rev = at(scene, 3, 0.35);
  const end = at(scene, 3, 0.92);
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Svg><Grid g={g} cells={cells} /></Svg>
      {SUMS.map((s, r) => <Chip key={r} x={g.X[3] + 24} y={cy(g, r) - 34} start={rt[r]} color={GRN} size={56}>{s}</Chip>)}
      <Eq x={PX + 120} y={240} tex={T`6 + 9 + 15 = 30`} start={at(scene, 0, 0.5)} end={L(1)} />
      <Eq x={PX + 120} y={240} tex={T`8 + 12 + 20 = 40`} start={at(scene, 1, 0.1)} end={L(2)} />
      <Eq x={PX + 120} y={380} tex={T`12 + 18 + 30 = 60`} start={at(scene, 1, 0.55)} end={L(2)} />
      <Eq x={PX + 120} y={300} tex={T`30 + 40 + 60 = {?}`} start={at(scene, 2, 0.35)} end={rev} />
      <Eq x={PX + 120} y={300} tex={T`30 + 40 + 60 = 130`} start={rev} color={OK} />
      <ChoiceRow x={850} y={700} size={48} greenAt={rev} />
      <Confetti x={1560} y={520} start={end} seed={5} />
      <Badge x={1560} y={520} value="130" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const G_S2 = g1(200, 215, 46, TRUE1);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l6 = at(scene, 6);
  const specs: Spec[] = [
    { dim: [['h', 0, '3', 0.6]], tag: ['we picked this', 0.6] },
    { dim: [['w', 0, '2', 0.35], ['w', 1, '3', 0.7]], eq: [[T`6 = 3 \times 2`, 0.3], [T`9 = 3 \times 3`, 0.65]], hl: [[0, 0, VIO], [0, 1, VIO]] },
    { dim: [['h', 1, '4', 0.4], ['w', 2, '5', 0.85]], eq: [[T`12 = 3 \times 4`, 0.3], [T`20 = 4 \times 5`, 0.75]], hl: [[1, 1, VIO], [1, 2, VIO]] },
    { dim: [['h', 2, '6', 0.6]], eq: [[T`30 = 5 \times 6`, 0.5]], hl: [[2, 2, VIO]] },
    { eq: [[T`2 + 3 + 5 = 10`, 0.3], [T`3 + 4 + 6 = 13`, 0.7]] },
    { eq: [[T`10 \times 13 = 130`, 0.35]] },
    {},
  ];
  // stretched copy: heights doubled, widths halved, same areas
  const A = mkGeo(200, 280, 48, 22, [2, 3, 5], [3, 4, 6]);
  const B = mkGeo(1010, 220, 48, 22, [1, 1.5, 2.5], [6, 8, 12]);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, l6 - 8, 8) }}>
        <Solver scene={scene} geo={() => G_S2} specs={specs.slice(0, 6)} />
      </div>
      <Svg>
        {f >= l6 - 2 && (
          <g opacity={ease(f, l6, 10)}>
            <Grid g={A} cells={givens(GIVEN1)} blanks={[]} ls={48} start={l6 - 2} />
            <Grid g={B} cells={givens(GIVEN1)} blanks={[]} ls={48} start={l6 + 8} />
            <path d="M710 450 L900 450" stroke={INK} strokeWidth={8} markerEnd="url(#ah)" />
            <defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill={INK} /></marker></defs>
          </g>
        )}
      </Svg>
      <Svg><Dim g={A} kind="h" i={0} v="3" start={at(scene, 6, 0.05)} /><Dim g={B} kind="h" i={0} v="6" start={at(scene, 6, 0.2)} /></Svg>
      <Chip x={1330} y={260} start={at(scene, 6, 0.4)} color={BLU} size={52}>heights × 2</Chip>
      <Chip x={1330} y={370} start={at(scene, 6, 0.55)} color={AMB} size={52}>widths ÷ 2</Chip>
      <Chip x={1330} y={480} start={at(scene, 6, 0.8)} color={OK} size={52}>same areas</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const mini = (cw: number[]) => mkGeo(1280, 200, 40, 40, cw, [3, 4, 6]);
  const gB = mini([2, 3, 4]), gA = mini([2, 3, 3]), gT = mini([2, 3, 5]);
  const bar = (g: Geo, i: number, a: number, col: string) => (
    <>
      <Svg><Grid g={g} cells={[]} blanks={[]} start={L(i)} end={L(i + 1)} /><Band g={g} kind="c" i={2} color={col} start={L(i, 0.2)} end={L(i + 1)} /></Svg>
      {[2, 3, a].map((v, c) => <Label key={c} x={cx(g, c)} y={g.Y[0] - 70} center size={52} color={c === 2 ? col : INK} start={L(i)} end={L(i + 1)}>{v}</Label>)}
    </>
  );
  return (
    <>
      <Card x={60} y={170} w={1100} h={500} start={L(0)} end={L(1)} />
      <Card x={60} y={170} w={1100} h={500} start={L(1)} end={L(2)} />
      <Card x={60} y={170} w={1100} h={500} start={L(2)} end={L(3)} color={OK} />
      <Card x={60} y={170} w={1100} h={500} start={L(3)} end={L(4)} color={VIO} />
      <Card x={60} y={170} w={1100} h={500} start={L(4)} color={RED} />
      {/* B */}
      <Label x={110} y={200} size={56} color={RED} start={L(0)} end={L(1)}>Choice B: 117</Label>
      <Eq x={110} y={300} tex={T`(2 + 3 + 4) \times 13`} size={64} start={L(0, 0.4)} end={L(1)} />
      <Eq x={110} y={420} tex={T`9 \times 13 = 117`} size={72} start={L(0, 0.55)} end={L(1)} />
      <Label x={110} y={540} size={52} color={RED} start={L(0, 0.7)} end={L(1)}>right column 4 wide, not 5</Label>
      {bar(gB, 0, 4, RED)}
      {/* A */}
      <Label x={110} y={200} size={56} color={RED} start={L(1)} end={L(2)}>Choice A: 104</Label>
      <Eq x={110} y={300} tex={T`(2 + 3 + 3) \times 13`} size={64} start={L(1, 0.4)} end={L(2)} />
      <Eq x={110} y={420} tex={T`8 \times 13 = 104`} size={72} start={L(1, 0.55)} end={L(2)} />
      <Label x={110} y={540} size={52} color={RED} start={L(1, 0.7)} end={L(2)}>right column 3 wide, not 5</Label>
      {bar(gA, 1, 3, RED)}
      {/* the 20 box */}
      <Label x={110} y={200} size={56} color={OK} start={L(2)} end={L(3)}>The 20 box</Label>
      <Eq x={110} y={300} tex={T`20 = 4 \times 5`} size={72} start={L(2, 0.3)} end={L(3)} />
      <Label x={110} y={440} size={52} color={OK} start={L(2, 0.5)} end={L(3)}>4 tall, so 5 wide</Label>
      <Svg>
        <Grid g={gT} cells={[]} blanks={[]} start={L(2)} end={L(3)} />
        <CellBox g={gT} r={1} c={2} color={OK} start={L(2, 0.3)} end={L(3)} />
      </Svg>
      {[2, 3, 5].map((v, c) => <Label key={c} x={cx(gT, c)} y={gT.Y[0] - 70} center size={52} color={c === 2 ? OK : INK} start={L(2, 0.6)} end={L(3)}>{v}</Label>)}
      {/* C and E */}
      <Label x={110} y={200} size={56} color={VIO} start={L(3)} end={L(4)}>Areas given</Label>
      <Eq x={110} y={300} tex={T`6 + 9 + 12 + 20 + 30 = 77`} size={64} start={L(3, 0.55)} end={L(4)} />
      <Label x={110} y={200} size={56} color={RED} start={L(4)}>Blanks must total</Label>
      <Eq x={110} y={290} tex={T`126 - 77 = 49`} size={60} start={L(4, 0.25)} />
      <Eq x={110} y={390} tex={T`150 - 77 = 73`} size={60} start={L(4, 0.45)} />
      <Eq x={110} y={500} tex={T`8 + 15 + 12 + 18 = 53`} size={60} start={L(4, 0.75)} color={OK} />
      <ChoiceRow x={60} y={730} size={48} hot={[[1, L(0), L(1)], [0, L(1), L(2)], [2, L(4), INF], [4, L(4), INF]]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g = g1(660, 170, 56, OFF2);
  const c = givens(GIVEN2);
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Svg><Grid g={g} cells={c} blanks={[[0, 1], [0, 2], [1, 2], [2, 0]]} glow={at(scene, 2, 0.4)} /></Svg>
      <NotScale g={g} start={0} />
      <Chip x={1300} y={300} start={at(scene, 0, 0.55)} color={VIO} soft size={52}>8 and 20</Chip>
      <Chip x={1300} y={430} start={at(scene, 1, 0.1)} color={VIO} soft size={52}>15 and 9</Chip>
      <Chip x={1300} y={560} start={at(scene, 1, 0.65)} color={VIO} soft size={52}>6 at the corner</Chip>
      <Chip x={1300} y={690} start={at(scene, 2, 0.3)} color={RED} size={52}>whole area?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = g1(460, 220, 56, OFF2);
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Svg><Grid g={g} cells={givens(GIVEN2)} blanks={[[0, 1], [0, 2], [1, 2], [2, 0]]} /></Svg>
      <NotScale g={g} start={0} />
      <Countdown scene={scene} seconds={5} x={1400} y={560} tick={TICK} />
    </>
  );
};

const G_V = mkGeo(200, 215, 50, 50, TRUE2.cw, TRUE2.rh);
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const geo = () => lerpGeo(g1(200, 215, 50, OFF2), G_V, ease(f, 4, 26));
  const specs: Spec[] = [
    { dim: [['h', 0, '2', 0.5], ['w', 0, '4', 0.85]], eq: [[T`8 = 2 \times 4`, 0.45]], hl: [[0, 0, VIO]] },
    { dim: [['h', 1, '5', 0.4], ['w', 1, '3', 0.85]], eq: [[T`20 = 5 \times 4`, 0.2], [T`15 = 5 \times 3`, 0.6]], hl: [[1, 0, VIO], [1, 1, VIO]] },
    { dim: [['h', 2, '3', 0.4], ['w', 2, '2', 0.85]], eq: [[T`9 = 3 \times 3`, 0.2], [T`6 = 3 \times 2`, 0.6]], hl: [[2, 1, VIO], [2, 2, VIO]] },
    { eq: [[T`4 + 3 + 2 = 9`, 0.2], [T`2 + 5 + 3 = 10`, 0.5], [T`9 \times 10 = {?}`, 0.85]] },
    {},
  ];
  const rev = at(scene, 4, 0.5);
  const end = at(scene, 4, 0.95);
  return (
    <>
      <Solver scene={scene} geo={geo} specs={specs} given={GIVEN2} blanks={[[0, 1], [0, 2], [1, 2], [2, 0]]} />
      <Eq x={PX} y={360} tex={T`9 \times 10 = 90`} start={rev} color={OK} />
      <Confetti x={1500} y={640} start={end} seed={8} />
      <Badge x={1500} y={640} value="90" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = G_S1;
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const cells = givens(GIVEN1);
  return (
    <>
      <Svg>
        <Grid g={g} cells={cells} blanks={[[0, 2], [1, 0], [2, 0], [2, 1]]} />
        {[0, 1, 2].map((r) => <Band key={`r${r}`} g={g} kind="r" i={r} color={BLU} start={at(scene, 0, 0.3 + r * 0.06)} end={at(scene, 0, 0.58)} />)}
        {[0, 1, 2].map((c) => <Band key={`c${c}`} g={g} kind="c" i={c} color={AMB} start={at(scene, 0, 0.6 + c * 0.06)} end={L1} />)}
      </Svg>
      <Card x={800} y={230} w={1060} h={420} start={0} end={L1} color={VIO} />
      <Label x={860} y={290} size={56} start={at(scene, 0, 0.3)} end={L1} color={BLU}>each row: one height</Label>
      <Label x={860} y={400} size={56} start={at(scene, 0, 0.6)} end={L1} color={AMB}>each column: one width</Label>
      <Card x={800} y={230} w={1060} h={420} start={L1} color={GRN} />
      <Label x={860} y={290} size={56} start={at(scene, 1, 0.1)}>areas compare the sides</Label>
      <Label x={860} y={400} size={56} start={at(scene, 1, 0.6)} color={GRN}>that unlocks the rest</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol1b: Sol1b,
  sol1c: Sol1c,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale grid, five areas, "?" in the four blanks.
export const Thumb: React.FC = () => {
  const g = g1(40, 90, 44);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['No Side', <span key="u" style={{ color: RED }}>Lengths?</span>]}>
      <svg width={720} height={640} style={{ overflow: 'visible' }}>
        <Grid g={g} cells={givens(GIVEN1)} blanks={[[0, 2], [1, 0], [2, 0], [2, 1]]} outerW={10} ls={72} q />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
