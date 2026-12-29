import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hexagon-trapped-dots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // inside dots
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber; // edge dots
const RED = C.red;
const MET = '#8d9ab3';
const GREY = '#c3c9d8';
const FILL = 'rgba(123, 97, 255, 0.13)';
const CUT = 'rgba(239, 67, 67, 0.20)';

// ---------- word timing (words.json) ----------
const NW = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`]).flatMap(([w, fr]) => w.split('-').map((p) => [p, fr] as [string, number]));
/** Scene-relative frame of a spoken phrase in line i (`skip` words into the phrase). Throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0) => {
  const ws = NW(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = NW(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- HTML building blocks ----------
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, gap = 12,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})` }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '2px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 8) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card + choices ----------
const CH: [string, string][] = [['A', '121'], ['B', '132'], ['C', '133'], ['D', '144'], ['E', '145']];
/** Highlight that never changes the font weight, so the prompt doesn't reflow (lib Mark goes 600 -> 800). */
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (
  <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(useCurrentFrame(), on, 14) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>
);
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; instant?: boolean; from?: number; children: React.ReactNode }> = ({ x = 1040, y = 135, w = 840, instant = false, from = 0, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...(instant ? {} : fadeUp(f, from, 8)) }}>
      {children}
    </div>
  );
};
const NB = '\u00a0';
const pt = ([x, y]: Pt) => `(${x},${NB}${y})`;
/** The prompt's corner list, each point highlighted at its own frame. */
const Corners: React.FC<{ pts: Pt[]; on?: number[] }> = ({ pts, on }) => (
  <>{pts.map((p, i) => <span key={i}>{mk(on ? on[i] : INF, pt(p))}{i < 4 ? ', ' : i === 4 ? ' and ' : ''}</span>)}</>
);
const MainPrompt: React.FC<{ on?: number[]; w?: number; s?: number }> = ({ on, w = INF, s = INF }) => (
  <>A hexagon has corners at the points <Corners pts={PM} on={on} />. How many points with {mk(w, 'whole‑number coordinates')} lie {mk(s, 'strictly inside')} the hexagon?</>
);
const ChoiceRow: React.FC<{ x?: number; y?: number; pulses?: number[]; greenAt?: number; start?: number; instant?: boolean; column?: boolean }> = ({ x = 1040, y = 690, pulses = [], greenAt = INF, start = 0, instant = false, column = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: column ? 'column' : 'row', gap: column ? 14 : 9, ...(instant ? {} : fadeUp(f, start, 8)) }}>
      {CH.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ position: 'relative', width: 160, boxSizing: 'border-box', textAlign: 'center', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '2px 0', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.06 * p})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{l}</span> {v}
            {green && <span style={{ position: 'absolute', left: 170, top: 0, color: OK, fontSize: 56, lineHeight: 1.1, transform: `scale(${pop(f, greenAt)})` }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- coordinate figure (SVG) ----------
type Geo = { u: number; ox: number; oy: number };
type Pt = [number, number];
type Hex = { pts: Pt[]; nx: number; ny: number; step: number };
const PM: Pt[] = [[4, 0], [12, 0], [16, 6], [12, 12], [4, 12], [0, 6]];
const PVAR: Pt[] = [[3, 0], [9, 0], [12, 4], [9, 8], [3, 8], [0, 4]];
const HM: Hex = { pts: PM, nx: 16, ny: 12, step: 2 };
const HV: Hex = { pts: PVAR, nx: 12, ny: 8, step: 1 };
const G1: Geo = { u: 54, ox: 120, oy: 790 };
const GV: Geo = { u: 74, ox: 110, oy: 790 };
const px = (g: Geo, x: number) => g.ox + g.u * x;
const py = (g: Geo, y: number) => g.oy - g.u * y;

const cross = (a: Pt, b: Pt, q: Pt) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
const allPts = (h: Hex): Pt[] => Array.from({ length: (h.nx + 1) * (h.ny + 1) }, (_, k) => [k % (h.nx + 1), Math.floor(k / (h.nx + 1))]);
const insideOf = (h: Hex) => allPts(h).filter((q) => h.pts.every((p, i) => cross(p, h.pts[(i + 1) % 6], q) > 0));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** Grid dots on side i, from corner i to corner i + 1 (both included). */
const sideDots = (h: Hex, i: number): Pt[] => {
  const a = h.pts[i], b = h.pts[(i + 1) % 6];
  const n = gcd(b[0] - a[0], b[1] - a[1]);
  return Array.from({ length: Math.abs(n) + 1 }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / Math.abs(n), a[1] + ((b[1] - a[1]) * k) / Math.abs(n)]);
};
const edgeOf = (h: Hex) => [0, 1, 2, 3, 4, 5].flatMap((i) => sideDots(h, i).slice(0, -1));
const IN = insideOf(HM), EDGE = edgeOf(HM), IN_V = insideOf(HV), EDGE_V = edgeOf(HV);
const row = (y: number) => IN.filter((p) => p[1] === y);
const left = (y: number) => 4 - (2 * y) / 3;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);
const HALO = { paintOrder: 'stroke', stroke: '#f6f7fb', strokeWidth: 10, strokeLinejoin: 'round' } as const;

const Paper: React.FC<{ g: Geo; nx: number; ny: number; color?: string; sw?: number }> = ({ g, nx, ny, color = '#dde2ec', sw = 2 }) => (
  <g stroke={color} strokeWidth={sw}>
    {Array.from({ length: nx + 1 }, (_, k) => <line key={`v${k}`} x1={px(g, k)} y1={py(g, 0)} x2={px(g, k)} y2={py(g, ny)} />)}
    {Array.from({ length: ny + 1 }, (_, k) => <line key={`h${k}`} x1={px(g, 0)} y1={py(g, k)} x2={px(g, nx)} y2={py(g, k)} />)}
  </g>
);
const Axes: React.FC<{ g: Geo; h: Hex; ticks?: boolean }> = ({ g, h, ticks = true }) => {
  const n = (m: number) => Array.from({ length: Math.floor(m / h.step) + 1 }, (_, k) => k * h.step);
  return (
    <g>
      <line x1={px(g, 0)} y1={py(g, 0)} x2={px(g, h.nx) + 16} y2={py(g, 0)} stroke={MET} strokeWidth={5} strokeLinecap="round" />
      <line x1={px(g, 0)} y1={py(g, 0)} x2={px(g, 0)} y2={py(g, h.ny) - 16} stroke={MET} strokeWidth={5} strokeLinecap="round" />
      {ticks && n(h.nx).map((k) => (
        <g key={`x${k}`}>
          <line x1={px(g, k)} y1={py(g, 0) - 8} x2={px(g, k)} y2={py(g, 0) + 8} stroke={MET} strokeWidth={4} />
          <text x={px(g, k)} y={py(g, 0) + 48} textAnchor="middle" fontSize={48} fontWeight={700} fill={MET}>{k}</text>
        </g>
      ))}
      {ticks && n(h.ny).slice(1).map((k) => (
        <g key={`y${k}`}>
          <line x1={px(g, 0) - 8} y1={py(g, k)} x2={px(g, 0) + 8} y2={py(g, k)} stroke={MET} strokeWidth={4} />
          <text x={px(g, 0) - 16} y={py(g, k) + 17} textAnchor="end" fontSize={48} fontWeight={700} fill={MET}>{k}</text>
        </g>
      ))}
    </g>
  );
};

const Poly: React.FC<{ g: Geo; pts: Pt[]; fill?: string; stroke?: string; sw?: number; dash?: string; start?: number; end?: number }> = ({
  g, pts, fill = 'none', stroke = 'none', sw = 6, dash, start = -INF, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <polygon points={pts.map(([x, y]) => `${px(g, x)},${py(g, y)}`).join(' ')} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash}
      opacity={ease(f, Math.max(start, -99), 10)} />
  );
};
const Seg: React.FC<{ g: Geo; a: Pt; b: Pt; color: string; sw?: number; start: number; end?: number; dash?: string; dur?: number }> = ({ g, a, b, color, sw = 9, start, end = INF, dash, dur = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={px(g, a[0])} y1={py(g, a[1])} x2={px(g, a[0] + (b[0] - a[0]) * p)} y2={py(g, a[1] + (b[1] - a[1]) * p)} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} />;
};
/** Text centred on a grid position. */
const GT: React.FC<{ g: Geo; x: number; y: number; start: number; end?: number; size?: number; color?: string; children: string }> = ({ g, x, y, start, end = INF, size = 52, color = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={px(g, x)} y={py(g, y) + size * 0.35} textAnchor="middle" fontSize={size} fontWeight={900} fill={color} opacity={ease(f, start, 8)} {...HALO}>{children}</text>;
};

/** Corner labels: the four slanted corners' labels sit in the cut-off triangles, the two side corners' labels inside the shape. */
const CornerLabels: React.FC<{ g: Geo; pts: Pt[]; starts?: number[]; end?: number }> = ({ g, pts, starts, end = INF }) => {
  const f = useCurrentFrame();
  const off: [number, number, 'start' | 'end'][] = [[-46, -14, 'end'], [46, -14, 'start'], [-22, 17, 'end'], [46, 48, 'start'], [-46, 48, 'end'], [22, 17, 'start']];
  return (
    <>
      {pts.map((p, i) => {
        const s = starts ? starts[i] : -99;
        if (f < s || f >= end) return null;
        return <text key={i} x={px(g, p[0]) + off[i][0]} y={py(g, p[1]) + off[i][1]} textAnchor={off[i][2]} fontSize={48} fontWeight={800} fill={C.ink} opacity={ease(f, s, 8)} {...HALO}>{pt(p)}</text>;
      })}
    </>
  );
};

/** One dot's colour over time: the latest event at or before the current frame wins. */
type Ev = Record<string, [number, string][]>;
const addEv = (ev: Ev, pts: Pt[], start: number, color: string, stagger = 0) => {
  pts.forEach(([x, y], i) => (ev[`${x},${y}`] ??= []).push([start + i * stagger, color]));
  return ev;
};
const Dots: React.FC<{ g: Geo; h: Hex; ev?: Ev; grid?: number; gridOpacity?: number; corners?: boolean; r?: number }> = ({ g, h, ev = {}, grid = INF, gridOpacity = 1, corners = false, r = 10 }) => {
  const f = useCurrentFrame();
  const gridO = grid < INF ? ease(f, grid, 14) * gridOpacity : 0;
  return (
    <>
      {allPts(h).map(([x, y]) => {
        const k = `${x},${y}`;
        const past = (ev[k] ?? []).filter(([s]) => f >= s).sort((a, b) => a[0] - b[0]);
        const cur = past.pop(); // only a dot's first colour pops in; later ones just recolour it
        if (cur) return <circle key={k} cx={px(g, x)} cy={py(g, y)} r={r * (cur[0] < 0 || past.length ? 1 : Math.min(1.25, 0.5 + 0.5 * pop(f, cur[0])))} fill={cur[1]} stroke="#fff" strokeWidth={2.5} />;
        if (corners && h.pts.some((p) => p[0] === x && p[1] === y)) return <circle key={k} cx={px(g, x)} cy={py(g, y)} r={r + 1} fill={VIO} stroke="#fff" strokeWidth={3} />;
        return gridO > 0.01 ? <circle key={k} cx={px(g, x)} cy={py(g, y)} r={r * 0.65} fill={GREY} opacity={gridO} /> : null;
      })}
    </>
  );
};
const Ring: React.FC<{ g: Geo; p: Pt; start: number; color?: string }> = ({ g, p, start, color = VIO }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 26;
  if (t < 0 || t > 1) return null;
  return <circle cx={px(g, p[0])} cy={py(g, p[1])} r={14 + 30 * t} fill="none" stroke={color} strokeWidth={6} opacity={1 - t} />;
};
/** One hop per step along side i, bulging outwards. */
const Hops: React.FC<{ g: Geo; h: Hex; i: number; start: number; every?: number; end?: number }> = ({ g, h, i, start, every = 4, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ds = sideDots(h, i);
  const a = h.pts[i], b = h.pts[(i + 1) % 6];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  // the inward normal of a counter-clockwise side is (-dy, dx): hops stay clear of the tick labels
  const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
  return (
    <>
      {ds.slice(1).map((q, k) => {
        const s = start + k * every;
        if (f < s) return null;
        const p0 = ds[k];
        const step = Math.hypot(q[0] - p0[0], q[1] - p0[1]);
        const bul = Math.min(0.9, step * 0.55);
        const mx = (p0[0] + q[0]) / 2 + nx * bul, my = (p0[1] + q[1]) / 2 + ny * bul;
        return <path key={k} d={`M ${px(g, p0[0])} ${py(g, p0[1])} Q ${px(g, mx)} ${py(g, my)} ${px(g, q[0])} ${py(g, q[1])}`} fill="none" stroke={AMB} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, s, Math.max(10, every))} />;
      })}
    </>
  );
};

/** Axes, graph paper and the hexagon: what every scene starts from. */
const Base: React.FC<{ g?: Geo; h?: Hex; ticks?: boolean; sw?: number; children?: React.ReactNode }> = ({ g = G1, h = HM, ticks = true, sw = 6, children }) => (
  <Svg>
    <Paper g={g} nx={h.nx} ny={h.ny} />
    <Axes g={g} h={h} ticks={ticks} />
    <Poly g={g} pts={h.pts} fill={FILL} stroke={VIO} sw={sw} />
    {children}
  </Svg>
);
const tri = (h: Hex): Pt[][] => {
  const { nx, ny, pts: [a, b, c, d, e, w] } = h;
  return [[[0, 0], a, w], [[nx, 0], c, b], [[nx, ny], d, c], [[0, ny], w, e]];
};
/** Middle of the label spot in each cut-off triangle. */
const triAt = (h: Hex): Pt[] => {
  const x = h.pts[0][0] * 0.29, y = h.pts[5][1] * 0.29;
  return [[x, y], [h.nx - x, y], [h.nx - x, h.ny - y], [x, h.ny - y]];
};

// ---------- tally table (sol1) ----------
const TX = 1060, TY = 135, RH = 60;
const Tally: React.FC<{ starts: Partial<Record<number, number>> }> = ({ starts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: TX, top: TY, width: 430, height: RH * 7 + 24, background: '#fff', borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 900 }}>
      <div style={{ position: 'absolute', left: 40, top: 6, color: MET }}>row</div>
      <div style={{ position: 'absolute', left: 240, top: 6, color: MET }}>dots</div>
      <div style={{ position: 'absolute', left: 190, top: 14, width: 4, height: RH * 7, background: C.line }} />
      {[1, 2, 3, 4, 5, 6].map((k) => {
        const s = starts[k];
        if (s === undefined || f < s) return null;
        return (
          <div key={k} style={{ position: 'absolute', left: 8, top: 12 + RH * k, width: 414, height: RH, lineHeight: `${RH}px`, opacity: ease(f, s, 8), background: s >= 0 && f < s + 24 ? 'rgba(12,194,129,0.16)' : 'transparent', borderRadius: 12 }}>
            <span style={{ position: 'absolute', left: 62 }}>{k}</span>
            <span style={{ position: 'absolute', left: 254, color: GRN }}>{row(k).length}</span>
          </div>
        );
      })}
    </div>
  );
};

// =====================================================================================
// scenes
// =====================================================================================
const Big: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end, children }) => (
  <Label x={1080} y={300} w={780} size={80} weight={900} start={start} end={end}>{children}</Label>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const how = wf(scene, 0, 'how many');
  return (
    <>
      <Base><CornerLabels g={G1} pts={PM} /><Dots g={G1} h={HM} corners /></Base>
      <div style={{ position: 'absolute', left: px(G1, 8) - 60, top: py(G1, 6) - 60, width: 120, height: 120, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
        transform: `scale(${1 + 0.08 * Math.sin(f / 6)})`, boxShadow: '0 8px 24px rgba(123,97,255,0.4)' }}>?</div>
      <Big start={-99} end={how}>A hexagon on <span style={{ color: VIO }}>graph paper</span></Big>
      <Big start={how}>How many <span style={{ color: GRN }}>dots</span> are trapped inside?</Big>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const on = ['four zero', 'twelve zero', 'sixteen six', 'twelve twelve', 'four twelve', 'zero six'].map((p) => wf(scene, 1, p));
  // words.json puts each number up to 1 s late, so use the audio's speech segments (segment 4 is "or")
  const segs = (WORDS as unknown as Record<string, [number, number][]>)[`${scene.id}:3:segs`];
  const pulses = [0, 1, 2, 3, 5].map((i) => scene.lines[3].from + segs[i][0]);
  return (
    <>
      <Base><CornerLabels g={G1} pts={PM} /><Dots g={G1} h={HM} corners />{PM.map((p, i) => <Ring key={i} g={G1} p={p} start={on[i]} />)}</Base>
      <QCard><MainPrompt on={on} w={wf(scene, 2, 'whole number')} s={wf(scene, 2, 'strictly')} /></QCard>
      <ChoiceRow pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const three = wf(scene, 0, 'three four'), sit = wf(scene, 1, 'sitting'), no = wf(scene, 1, "doesn't");
  return (
    <>
      <Base>
        <CornerLabels g={G1} pts={PM} />
        <Dots g={G1} h={HM} corners ev={addEv({}, [[8, 0]], sit, AMB)} r={12} />
        <circle cx={px(G1, 3)} cy={py(G1, 4)} r={12} fill={MET} stroke="#fff" strokeWidth={3} opacity={ease(f, three, 6)} />
        <text x={px(G1, 3) + 22} y={py(G1, 4) + 17} fontSize={48} fontWeight={800} fill={C.ink} opacity={ease(f, three, 8)} {...HALO}>{pt([3, 4])}</text>
        <Ring g={G1} p={[8, 0]} start={sit} color={AMB} />
      </Base>
      <QCard instant><MainPrompt w={0} s={wf(scene, 1, 'strictly')} /></QCard>
      <ChoiceRow instant />
      <Label x={px(G1, 8) - 26} y={py(G1, 0) - 88} size={68} weight={900} color={RED} start={no}>✗</Label>
      <Label x={1060} y={778} color={RED} start={wf(scene, 1, 'right on')}>on an edge → doesn&apos;t count</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const g: Geo = { u: 28, ox: 150, oy: 832 };
  return (
    <>
      <Base g={g} ticks={false} sw={5}><Dots g={g} h={HM} corners r={8} /></Base>
      <QCard x={60} y={125} w={1800} instant><MainPrompt /></QCard>
      <ChoiceRow x={60} y={375} instant />
      <Countdown scene={scene} seconds={5} x={1480} y={596} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const SolSetup: SceneComponent = ({ scene }) => {
  const x8 = wf(scene, 1, 'left mirrors'), y6 = wf(scene, 1, 'top mirrors'), lf = wf(scene, 1, 'left edge');
  return (
    <>
      <Base>
        <Dots g={G1} h={HM} corners grid={wf(scene, 0, 'dot grid')} />
        <Seg g={G1} a={[8, 0]} b={[8, 12]} color={AMB} sw={6} dash="16 14" start={x8} />
        <Seg g={G1} a={[0, 6]} b={[16, 6]} color={AMB} sw={6} dash="16 14" start={y6} />
        <Seg g={G1} a={[4, 0]} b={[0, 6]} color={GRN} sw={14} start={lf} />
        <GT g={G1} x={9.4} y={10.5} start={wf(scene, 1, 'x equals eight')}>x = 8</GT>
      </Base>
      <Label x={1080} y={200} size={72} weight={900} start={-99}>Now with a dot grid</Label>
      <Label x={1080} y={350} size={56} color={C.muted} start={wf(scene, 0, 'one row')}>one row at a time</Label>
      <Label x={1080} y={470} size={56} color={AMB} start={x8}>left half = right half</Label>
      <Label x={1080} y={560} size={56} color={AMB} start={y6}>top half = bottom half</Label>
      <Label x={1080} y={680} size={56} weight={900} color={GRN} start={lf}>so follow the left edge</Label>
    </>
  );
};

/** Rows 1 to 6: where the left edge is, the first dot in, the last dot in, and the frames each is said. */
const EDGE_TEX: Record<number, string> = { 1: T`3\dfrac{1}{3}`, 2: T`2\dfrac{2}{3}`, 3: '2', 4: T`1\dfrac{1}{3}`, 5: T`\dfrac{2}{3}` };
const SolRows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const at1 = [
    { k: 1, line: at(scene, 1), edge: wf(scene, 1, 'at three', 1), from: wf(scene, 2, 'from four', 1), to: wf(scene, 2, 'to twelve', 1), n: wf(scene, 2, 'nine') },
    { k: 2, line: at(scene, 3), edge: wf(scene, 3, 'at two', 1), from: wf(scene, 3, 'from three', 1), to: wf(scene, 3, 'to thirteen', 1), n: wf(scene, 3, 'eleven') },
    { k: 3, line: at(scene, 4), edge: wf(scene, 4, 'on two', 1), from: wf(scene, 4, 'three to'), to: wf(scene, 4, 'to thirteen', 1, 14), n: wf(scene, 4, 'eleven', 0, -9) },
    { k: 4, line: at(scene, 5), edge: wf(scene, 5, 'at one', 1), from: wf(scene, 5, 'from two', 1), to: wf(scene, 5, 'to fourteen', 1), n: wf(scene, 5, 'thirteen') },
    { k: 5, line: at(scene, 6), edge: wf(scene, 6, 'at two', 1), from: wf(scene, 6, 'from one', 1), to: wf(scene, 6, 'to fifteen', 1), n: wf(scene, 6, 'fifteen dots') },
    { k: 6, line: at(scene, 7), edge: wf(scene, 7, 'corners'), from: wf(scene, 7, 'one to'), to: wf(scene, 7, 'to fifteen', 1), n: wf(scene, 7, 'fifteen dots') },
  ];
  const ev: Ev = {};
  at1.forEach(({ k, from, to }) => {
    const r = row(k);
    r.forEach((p, i) => addEv(ev, [p], from + ((to - from) * i) / (r.length - 1), GRN));
  });
  addEv(ev, [[4, 1]], wf(scene, 1, 'at four', 1), GRN);
  addEv(ev, [[12, 1]], wf(scene, 2, 'at twelve', 1), GRN);
  const two = at1[2].edge, out = wf(scene, 4, 'out'), cor = at1[5].edge;
  addEv(ev, [[2, 3], [14, 3]], two, AMB);
  addEv(ev, [[0, 6], [16, 6]], cor, AMB);
  const E1 = wf(scene, 1, 'the edge'); // the 2/3 stays up until row 1's edge is named
  const third = wf(scene, 0, 'two thirds');
  const legs = third + 16;
  const cur = [...at1].reverse().find((r) => f >= r.line);
  const next = cur ? (at1[cur.k]?.line ?? INF) : INF;
  const rows = Object.fromEntries(at1.map((r) => [r.k, r.n]));
  return (
    <>
      <Base>
        {cur && <line x1={px(G1, 0)} y1={py(G1, cur.k)} x2={px(G1, 16)} y2={py(G1, cur.k)} stroke={VIO} strokeWidth={22} strokeLinecap="round" opacity={0.22} />}
        <Dots g={G1} h={HM} corners grid={-99} ev={ev} />
        <Seg g={G1} a={[4, 0]} b={[0, 0]} color={AMB} start={wf(scene, 0, 'four left')} end={legs} />
        <Seg g={G1} a={[0, 0]} b={[0, 6]} color={AMB} start={wf(scene, 0, 'climbs')} end={legs} />
        <GT g={G1} x={1.55} y={0.65} color={AMB} start={wf(scene, 0, 'four left')} end={legs}>4 left</GT>
        <GT g={G1} x={1.2} y={2.7} color={AMB} start={wf(scene, 0, 'six')} end={legs}>6 up</GT>
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <g key={k}>
            <Seg g={G1} a={[left(k), k]} b={[left(k), k + 1]} color={AMB} sw={6} start={legs + k * 4} end={E1} dur={6} />
            <Seg g={G1} a={[left(k), k + 1]} b={[left(k + 1), k + 1]} color={AMB} sw={9} start={legs + k * 4 + 3} end={E1} dur={6} />
          </g>
        ))}
        {cur && cur.k !== 3 && cur.k !== 6 && f >= cur.edge && <circle cx={px(G1, left(cur.k))} cy={py(G1, cur.k)} r={11 * Math.min(1.2, pop(f, cur.edge))} fill="#fff" stroke={AMB} strokeWidth={6} />}
        {[2, 14].map((x) => <GT key={x} g={G1} x={x === 2 ? 1.1 : 14.9} y={3} size={60} color={RED} start={out} end={at(scene, 5)}>✗</GT>)}
      </Base>
      <Tally starts={rows} />
      <EqSplit x={TX} y={615} end={E1} size={64} parts={[[T`\dfrac{4}{6}`, third], [T`=\dfrac{2}{3}`, third + 4], [T`\text{ left per row}`, wf(scene, 0, 'left per row')]]} />
      {cur?.k === 6 && <EqSplit x={TX} y={640} size={60} color={AMB} parts={[[T`\text{both ends:}`, cur.line - 8], [T`\text{corners}`, cur.edge]]} />}
      {cur && cur.k !== 6 && <EqSplit key={`e${cur.k}`} x={TX} y={cur.k === 3 ? 640 : 605} end={next} size={60} color={AMB} parts={[[T`\text{edge at } x =`, cur.k === 1 ? E1 : cur.line - 8], [EDGE_TEX[cur.k], cur.edge + 2]]} />}
      {cur && <EqSplit key={`d${cur.k}`} x={TX} y={755} end={next} size={60} color={GRN} parts={[[T`\text{dots } x = ${row(cur.k)[0][0]}`, cur.k === 1 ? wf(scene, 1, 'at four', 1) : cur.from], [T`\text{ to } ${row(cur.k)[row(cur.k).length - 1][0]}`, cur.k === 1 ? wf(scene, 2, 'at twelve', 1) : cur.to]]} />}
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const ans = wf(scene, 3, 'one hundred');
  const end = lineEnd(scene, 3);
  const up = wf(scene, 1, 'five rows');
  const ev: Ev = {};
  addEv(ev, IN.filter((p) => p[1] <= 6), -1, GRN);
  [5, 4, 3, 2, 1].forEach((k, i) => addEv(ev, row(12 - k), up + i * 9, GRN));
  const s = (p: string) => wf(scene, 0, p, 1);
  return (
    <>
      <Confetti x={1700} y={330} start={end} seed={5} />
      <Base>
        <Seg g={G1} a={[0, 6]} b={[16, 6]} color={AMB} sw={5} dash="16 14" start={up} />
        <Dots g={G1} h={HM} corners grid={-99} ev={ev} />
      </Base>
      <Tally starts={{ 1: -99, 2: -99, 3: -99, 4: -99, 5: -99, 6: -99 }} />
      <EqSplit x={TX} y={600} size={56} gap={4} lastColor={GRN} parts={[['9', wf(scene, 0, 'nine')], ['+11', s('plus eleven')], ['+11', wf(scene, 0, 'eleven plus thirteen')], ['+13', s('plus thirteen')], ['+15', s('plus fifteen')], [T`\;=59`, wf(scene, 0, 'fifty nine')]]} />
      <EqSplit x={TX} y={680} size={56} lastColor={GRN} parts={[[T`2 \times 59`, wf(scene, 1, 'two times')], [T`=118`, wf(scene, 1, 'one hundred')]]} />
      <EqSplit x={TX} y={760} size={60} lastColor={OK} parts={[['118', at(scene, 2)], [T`+\,15`, wf(scene, 2, 'fifteen')], [T`=133`, ans + 2]]} />
      <ChoiceRow x={1590} y={145} column start={at(scene, 2)} greenAt={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const SolArea: SceneComponent = ({ scene }) => {
  const box = wf(scene, 0, 'a sixteen', 1), first = wf(scene, 0, 'first'), c1 = wf(scene, 1, 'corner'), tw = wf(scene, 1, 'six twelve', 1), take = wf(scene, 1, 'take away');
  return (
    <>
      <Base>
        <Dots g={G1} h={HM} grid={-99} gridOpacity={0.5} />
        {tri(HM).map((t, i) => <Poly key={i} g={G1} pts={t} fill={CUT} stroke={RED} sw={5} start={i ? take + i * 5 : c1} />)}
        <Poly g={G1} pts={[[0, 0], [16, 0], [16, 12], [0, 12]]} stroke={C.ink} sw={5} dash="16 12" start={box} />
        <Seg g={G1} a={[4, 0]} b={[0, 0]} color={RED} start={wf(scene, 1, 'four times')} end={take} />
        <Seg g={G1} a={[0, 0]} b={[0, 6]} color={RED} start={wf(scene, 1, 'times six', 1)} end={take} />
        {triAt(HM).map(([x, y], i) => <GT key={i} g={G1} x={x} y={y} color={RED} size={56} start={i ? take + i * 5 : tw}>12</GT>)}
      </Base>
      <Label x={1080} y={150} size={60} weight={900} start={-99} end={first}>A rule that skips the rows</Label>
      <Label x={1080} y={150} size={60} weight={900} start={first}>First, the area</Label>
      <EqSplit x={1080} y={270} size={64} parts={[[T`16`, box], [T`\times\,12`, wf(scene, 0, 'twelve')], [T`=192`, wf(scene, 0, 'one hundred')]]} />
      <EqSplit x={1080} y={380} size={64} color={RED} parts={[[T`\dfrac{1}{2}`, wf(scene, 1, 'half of')], [T`\times\,4`, wf(scene, 1, 'four times')], [T`\times\,6`, wf(scene, 1, 'times six', 1)], [T`=12`, tw]]} />
      <EqSplit x={1080} y={550} size={64} lastColor={VIO} parts={[[T`192`, take], [T`-\,4 \times 12`, wf(scene, 1, 'four of')], [T`=144`, wf(scene, 1, 'one hundred')]]} />
      <Chip x={1080} y={680} start={wf(scene, 1, 'one hundred', 0, 8)} color={VIO} size={64}>area = 144</Chip>
    </>
  );
};

const SolEdge: SceneComponent = ({ scene }) => {
  const top = wf(scene, 0, 'top and'), bot = wf(scene, 0, 'bottom'), eight = wf(scene, 0, 'eight steps');
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const st = wf(scene, 1, 'two steps');
  const e8 = wf(scene, 2, 'two eights'), e2 = wf(scene, 2, 'four twos'), tot = wf(scene, 2, 'twenty four');
  const ev: Ev = {};
  addEv(ev, sideDots(HM, 3), eight, AMB, 4);
  addEv(ev, sideDots(HM, 0), eight, AMB, 4);
  addEv(ev, sideDots(HM, 1).slice(1), st + 20, AMB, 24);
  addEv(ev, [...sideDots(HM, 2), ...sideDots(HM, 4), ...sideDots(HM, 5)].filter(([x, y]) => ![0, 12].includes(y) && !(x === 16)), wf(scene, 2, 'each step'), AMB, 8);
  return (
    <>
      <Base>
        <Dots g={G1} h={HM} grid={-99} gridOpacity={0.5} corners ev={ev} />
        <Seg g={G1} a={[4, 12]} b={[12, 12]} color={AMB} sw={8} start={top} />
        <Seg g={G1} a={[4, 0]} b={[12, 0]} color={AMB} sw={8} start={bot} />
        <Hops g={G1} h={HM} i={0} start={eight} />
        <Hops g={G1} h={HM} i={3} start={eight} />
        <GT g={G1} x={8} y={10.8} color={AMB} start={eight}>8 steps</GT>
        <GT g={G1} x={8} y={1.35} color={AMB} start={eight}>8 steps</GT>
        <Seg g={G1} a={[12, 0]} b={[16, 0]} color={RED} start={wf(scene, 1, 'four across')} end={L2} />
        <Seg g={G1} a={[16, 0]} b={[16, 6]} color={RED} start={wf(scene, 1, 'six up')} end={L2} />
        <GT g={G1} x={14.4} y={0.7} color={RED} start={wf(scene, 1, 'four across')} end={L2}>4</GT>
        <GT g={G1} x={15.4} y={2.6} color={RED} start={wf(scene, 1, 'six up')} end={L2}>6</GT>
        <Hops g={G1} h={HM} i={1} start={st} every={24} />
        {[2, 4, 5].map((i) => <Hops key={i} g={G1} h={HM} i={i} start={wf(scene, 2, 'each step')} every={16} />)}
        {([[15, 2.1], [15, 9.9], [1, 9.9], [1, 2.1]] as Pt[]).map(([x, y], i) => <GT key={i} g={G1} x={x} y={y} color={AMB} start={e2 + i * 3}>2</GT>)}
      </Base>
      <Label x={1080} y={150} size={60} weight={900} start={-99}>Next, the edge dots</Label>
      <Label x={1080} y={260} size={56} color={AMB} start={eight}>top, bottom: 8 steps each</Label>
      <EqSplit x={1080} y={375} size={60} parts={[[T`4 \text{ across},`, wf(scene, 1, 'four across')], [T`6 \text{ up}`, wf(scene, 1, 'six up')], [T`\;(\div 2)`, wf(scene, 1, 'halve')]]} />
      <EqSplit x={1080} y={470} size={60} color={AMB} parts={[[T`\text{2 steps:}`, st], [T`2 \text{ across},`, wf(scene, 1, 'two across')], [T`3 \text{ up}`, wf(scene, 1, 'three up')]]} />
      <EqSplit x={1080} y={600} size={64} lastColor={AMB} parts={[[T`2 \times 8`, e8], [T`+\,4 \times 2`, e2], [T`=24`, tot]]} />
      <Chip x={1080} y={710} start={wf(scene, 2, 'edge dots')} color={AMB} size={60}>24 edge dots</Chip>
    </>
  );
};

const SolPick: SceneComponent = ({ scene }) => {
  const iAt = wf(scene, 1, 'inside dots'), bAt = wf(scene, 1, 'edge dots'), big = wf(scene, 3, 'when the shape');
  const ans = wf(scene, 2, 'thirty three', 0, -7); // spoken 9 frames before its words.json time
  const ev = addEv(addEv({}, EDGE, -1, AMB), IN, iAt, GRN);
  return (
    <>
      <Base><Dots g={G1} h={HM} grid={-99} gridOpacity={0.5} ev={ev} /></Base>
      <Card x={1040} y={135} w={840} h={704} start={-99} color={VIO} />
      <Label x={1080} y={143} size={60} weight={900} start={-99}>Pick&apos;s rule</Label>
      <Label x={1080} y={212} color={C.muted} start={wf(scene, 0, 'straight')}>straight sides,</Label>
      <Label x={1430} y={212} color={C.muted} start={wf(scene, 0, 'no holes')}>no holes,</Label>
      <Label x={1080} y={264} color={C.muted} start={wf(scene, 0, 'corners')}>corners on grid dots</Label>
      <EqSplit x={1080} y={332} size={64} parts={[[T`I =`, iAt], [T`\text{Area}`, wf(scene, 1, 'area')], [T`-\,\dfrac{B}{2}`, wf(scene, 1, 'minus')], [T`+\,1`, wf(scene, 1, 'plus one')]]} />
      <Chip x={1066} y={502} start={iAt} color={GRN}>I = inside dots</Chip>
      <Chip x={1478} y={502} start={bAt} color={AMB}>B = edge dots</Chip>
      <EqSplit x={1080} y={576} size={60} color={AMB} parts={[[T`24 \div 2 = 12`, wf(scene, 2, 'twelve')]]} />
      <EqSplit x={1080} y={646} size={60} lastColor={OK} parts={[[T`144`, wf(scene, 2, 'one hundred')], [T`-\,12`, wf(scene, 2, 'twelve')], [T`+\,1`, wf(scene, 2, 'plus one')], [T`=133`, ans]]} />
      <Chip x={1080} y={730} start={ans + 8} end={big} color={OK} size={48}>133 again!</Chip>
      <Chip x={1080} y={730} start={big} color={VIO} soft size={48}>big shape → Pick&apos;s rule</Chip>
      <Chime start={ans + 37} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ i: number; letter: string; value: string; start: number; said: number; next: number; tex: [string, number]; tag: [string, number] }> = ({ i, letter, value, start, said, next, tex, tag }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 1040, top: 135 + i * 176, width: 840, height: 164, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - 0.45 * ease(f, next, 10)) }}>
      <div style={{ position: 'absolute', left: 20, top: 12, width: 190, height: 66, lineHeight: '66px', background: RED, color: '#fff', borderRadius: 999, fontSize: 48, fontWeight: 900, textAlign: 'center' }}>
        {letter} <span style={{ opacity: ease(f, said, 6) }}>{value}</span>
      </div>
      <EqSplit x={240} y={8} size={56} parts={[tex]} />
      <Label x={30} y={88} color={RED} start={tag[1]}>{tag[0]}</Label>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [wf(scene, 0, 'choice'), at(scene, 1), at(scene, 2), at(scene, 3)];
  const n = (i: number) => wf(scene, i, 'one hundred');
  const sq = wf(scene, 0, 'counts');
  const all = wf(scene, 2, 'all twenty four'), forgot = wf(scene, 3, 'forgot');
  const ev: Ev = {};
  addEv(ev, IN, L[1], GRN);
  addEv(ev, EDGE, L[1], AMB);
  addEv(ev, IN, L[2], GREY);
  addEv(ev, IN, L[3], GRN);
  addEv(ev, EDGE, forgot, GREY);
  return (
    <>
      <Base>
        {f < L[1] && f >= sq && (
          <g opacity={ease(f, sq, 10)}>
            <clipPath id="hex"><polygon points={PM.map(([x, y]) => `${px(G1, x)},${py(G1, y)}`).join(' ')} /></clipPath>
            <g clipPath="url(#hex)"><Poly g={G1} pts={PM} fill="rgba(123,97,255,0.22)" /><Paper g={G1} nx={16} ny={12} color={VIO} sw={4} /></g>
          </g>
        )}
        <Dots g={G1} h={HM} corners grid={L[1]} gridOpacity={0.5} ev={ev} />
        {EDGE.map((p, i) => <Ring key={i} g={G1} p={p} start={all} color={RED} />)}
        {EDGE.map((p, i) => <Ring key={i} g={G1} p={p} start={forgot} color={RED} />)}
      </Base>
      <Label x={1080} y={190} size={72} weight={900} color={RED} start={-99} end={L[0]}>Watch the traps!</Label>
      <TrapCard i={0} letter="D" value="144" start={L[0]} said={n(0)} next={L[1]} tex={[T`\text{area} = 144`, wf(scene, 0, 'the area')]} tag={['counts squares, not dots', sq]} />
      <TrapCard i={1} letter="B" value="132" start={L[1]} said={n(1)} next={L[2]} tex={[T`144 - 12 = 132`, wf(scene, 1, 'one hundred forty four', 0, -23)]} tag={['the + 1 is missing', wf(scene, 1, 'plus one')]} />
      <TrapCard i={2} letter="A" value="121" start={L[2]} said={n(2)} next={L[3]} tex={[T`144 - 24 + 1 = 121`, wf(scene, 2, 'twenty four')]} tag={['all 24, not half of them', wf(scene, 2, 'not half')]} />
      <TrapCard i={3} letter="E" value="145" start={L[3]} said={n(3)} next={INF} tex={[T`144 + 1 = 145`, wf(scene, 3, 'added')]} tag={['forgot the edge dots', forgot]} />
    </>
  );
};

// ---------- variant ----------
const VarPrompt: React.FC<{ on?: number[]; q?: number }> = ({ on, q = INF }) => (
  <>A hexagon has corners at the points <Corners pts={PVAR} on={on} />. {mk(q, 'How many whole‑number points lie strictly inside it?')}</>
);
const Variant: SceneComponent = ({ scene }) => {
  const on = ['three zero', 'nine zero', 'twelve four', 'nine eight', 'three eight', 'zero four'].map((p) => wf(scene, 0, p));
  const q = wf(scene, 1, 'how many');
  return (
    <>
      <Base g={GV} h={HV}><CornerLabels g={GV} pts={PVAR} starts={on} /><Dots g={GV} h={HV} corners />{PVAR.map((p, i) => <Ring key={i} g={GV} p={p} start={on[i]} />)}</Base>
      <QCard x={1060} w={820}><VarPrompt on={on} q={q} /></QCard>
      <Chip x={1060} y={700} start={q} color={GRN} size={60}>How many inside?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g: Geo = { u: 54, ox: 150, oy: 838 };
  return (
    <>
      <Base g={g} h={HV} ticks={false}><Dots g={g} h={HV} corners /></Base>
      <QCard x={60} y={125} w={1800} instant><VarPrompt /></QCard>
      <Countdown scene={scene} seconds={5} x={1480} y={596} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const box = wf(scene, 0, 'twelve by'), four = wf(scene, 0, 'four corner'), six = wf(scene, 0, 'six leave');
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const one = wf(scene, 1, 'single step');
  const s6 = wf(scene, 2, 'two sixes'), s1 = wf(scene, 2, 'four ones'), tot = wf(scene, 2, 'sixteen');
  const half = wf(scene, 3, 'half of sixteen'), ans = wf(scene, 4, 'sixty five');
  const end = lineEnd(scene, 4);
  const ev: Ev = {};
  addEv(ev, [[9, 0], [12, 4]], one, AMB);
  addEv(ev, [...sideDots(HV, 0), ...sideDots(HV, 3)], s6, AMB, 2);
  addEv(ev, [[12, 4], [0, 4]], s1, AMB);
  addEv(ev, IN_V, ans, GRN);
  return (
    <>
      <Confetti x={1760} y={300} start={end} seed={9} />
      <Base g={GV} h={HV}>
        <Dots g={GV} h={HV} grid={L1} gridOpacity={0.6} corners ev={ev} r={11} />
        {tri(HV).map((t, i) => <Poly key={i} g={GV} pts={t} fill={CUT} stroke={RED} sw={5} start={four + i * 5} end={L1} />)}
        <Poly g={GV} pts={[[0, 0], [12, 0], [12, 8], [0, 8]]} stroke={C.ink} sw={5} dash="16 12" start={box} end={L1} />
        {triAt(HV).map(([x, y], i) => <GT key={i} g={GV} x={x} y={y} color={RED} size={56} start={six} end={L1}>6</GT>)}
        <Seg g={GV} a={[9, 0]} b={[12, 0]} color={RED} start={wf(scene, 1, 'three')} end={L2} />
        <Seg g={GV} a={[12, 0]} b={[12, 4]} color={RED} start={wf(scene, 1, 'four')} end={L2} />
        <GT g={GV} x={10.9} y={0.5} color={RED} start={wf(scene, 1, 'three')} end={L2}>3</GT>
        <GT g={GV} x={11.6} y={1.8} color={RED} start={wf(scene, 1, 'four')} end={L2}>4</GT>
        <Hops g={GV} h={HV} i={1} start={one} every={16} end={ans} />
        <Hops g={GV} h={HV} i={0} start={s6} every={2} end={ans} />
        <Hops g={GV} h={HV} i={3} start={s6} every={2} end={ans} />
        {[2, 4, 5].map((i) => <Hops key={i} g={GV} h={HV} i={i} start={s1} every={12} end={ans} />)}
        <GT g={GV} x={6} y={1.1} color={AMB} start={s6} end={at(scene, 3)}>6 steps</GT>
        <GT g={GV} x={6} y={6.9} color={AMB} start={s6} end={at(scene, 3)}>6 steps</GT>
        {([[11.1, 1.4], [11.1, 6.6], [0.9, 6.6], [0.9, 1.4]] as Pt[]).map(([x, y], i) => <GT key={i} g={GV} x={x} y={y} color={AMB} start={s1 + i * 3} end={ans}>1</GT>)}
      </Base>
      <EqSplit x={1080} y={140} parts={[[T`12`, box], [T`\times\,8`, wf(scene, 0, 'eight box')], [T`=96`, wf(scene, 0, 'ninety six')]]} />
      <EqSplit x={1080} y={230} lastColor={VIO} parts={[[T`96`, four], [T`-\,4 \times 6`, six], [T`=72`, wf(scene, 0, 'seventy two')]]} />
      <EqSplit x={1080} y={330} size={56} color={AMB} parts={[[T`3 \text{ across},`, wf(scene, 1, 'three')], [T`4 \text{ up:}`, wf(scene, 1, 'four')], [T`\text{1 step}`, one]]} />
      <EqSplit x={1080} y={425} lastColor={AMB} parts={[[T`2 \times 6`, s6], [T`+\,4 \times 1`, s1], [T`=16`, tot]]} />
      <EqSplit x={1080} y={520} color={AMB} parts={[[T`16 \div 2 = 8`, half + 19]]} />
      <EqSplit x={1080} y={615} size={64} lastColor={OK} parts={[[T`72`, at(scene, 3)], [T`-\,8`, half + 22], [T`+\,1`, wf(scene, 3, 'plus one')], [T`=65`, ans + 2]]} />
      <Chip x={1080} y={725} start={end} color={OK} size={68}>65 inside</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const SKETCH: Pt[] = [[2, 1], [7, 0], [10, 3], [9, 7], [4, 8], [0, 4]];
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const g: Geo = { u: 28, ox: 736, oy: 832 };
  const gb: Geo = { u: 18, ox: 386, oy: 726 };
  const gs: Geo = { u: 78, ox: 570, oy: 830 };
  const iAt = wf(scene, 0, 'inside dots'), bAt = wf(scene, 0, 'edge dots');
  if (f < L2) {
    return (
      <>
        <Label x={960} y={140} center size={76} weight={900} start={-99}>The big idea</Label>
        <EqSplit x={960} y={270} center size={72} parts={[[T`\text{inside dots}`, iAt], [T`=`, wf(scene, 0, 'equal')], [T`\text{area}`, wf(scene, 0, 'the area', 1)], [T`-\;\dfrac{\text{edge dots}}{2}`, wf(scene, 0, 'minus')], [T`+\,1`, wf(scene, 0, 'plus one')]]} />
        {f < L1 ? (
          <Base g={g} ticks={false} sw={5}><Dots g={g} h={HM} grid={-99} gridOpacity={0.6} r={8} ev={addEv(addEv({}, IN, iAt, GRN), EDGE, bAt, AMB)} /></Base>
        ) : (
          <>
            <Card x={140} y={476} w={780} h={360} start={-99} color={VIO} />
            <Card x={1000} y={476} w={780} h={360} start={-99} color={AMB} />
            <Svg>
              <Poly g={gb} pts={PM} fill={FILL} stroke={VIO} sw={5} />
              {tri(HM).map((t, i) => <Poly key={i} g={gb} pts={t} fill={CUT} start={wf(scene, 1, 'box')} />)}
              <Poly g={gb} pts={[[0, 0], [16, 0], [16, 12], [0, 12]]} stroke={C.ink} sw={5} dash="14 10" start={wf(scene, 1, 'box')} />
              <line x1={1150} y1={700} x2={1630} y2={535} stroke={VIO} strokeWidth={6} strokeLinecap="round" />
              {[0, 1, 2, 3].map((i) => f >= wf(scene, 1, 'steps') + i * 9 && <circle key={i} cx={1150 + i * 160} cy={700 - i * 55} r={20 * Math.min(1.15, pop(f, wf(scene, 1, 'steps') + i * 9))} fill={AMB} stroke="#fff" strokeWidth={4} />)}
            </Svg>
            <Label x={530} y={748} center size={52} weight={900} color={VIO} start={-99}>area → box minus corners</Label>
            <Label x={1390} y={748} center size={52} weight={900} color={AMB} start={-99}>edge dots → count steps</Label>
          </>
        )}
      </>
    );
  }
  return (
    <>
      <Svg>
        <Paper g={gs} nx={10} ny={8} color="#c9d0df" sw={3} />
        <Poly g={gs} pts={SKETCH} fill={FILL} start={L2 + 60} />
        {SKETCH.map((p, i) => <Seg key={i} g={gs} a={p} b={SKETCH[(i + 1) % 6]} color={VIO} start={L2 + i * 10} dur={10} />)}
      </Svg>
      <SignOff start={wf(scene, 2, 'happy', 0, -6)} text="Happy dot counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': SolSetup,
  'sol1-rows': SolRows,
  'sol1-total': SolTotal,
  'sol2-area': SolArea,
  'sol2-edge': SolEdge,
  'sol2-pick': SolPick,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail (`<slug>-thumb`): the hexagon with its corners and a "?". No dots, no box, no answer.
export const Thumb: React.FC = () => {
  const g: Geo = { u: 38, ox: 20, oy: 540 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Count the', <span key="p" style={{ color: RED, fontSize: 88 }}>Prisoners?</span>]}>
      <svg width={650} height={620} viewBox="0 0 650 620" style={{ overflow: 'visible' }}>
        <Paper g={g} nx={16} ny={12} sw={3} />
        <polygon points={PM.map(([x, y]) => `${px(g, x)},${py(g, y)}`).join(' ')} fill={FILL} stroke={VIO} strokeWidth={10} strokeLinejoin="round" />
        {PM.map(([x, y], i) => <circle key={i} cx={px(g, x)} cy={py(g, y)} r={12} fill={VIO} stroke="#fff" strokeWidth={3} />)}
        {PM.map((p, i) => {
          const [dx, dy, a] = ([[0, 56, 'middle'], [0, 56, 'middle'], [-24, 16, 'end'], [0, -24, 'middle'], [0, -24, 'middle'], [24, 16, 'start']] as [number, number, 'start' | 'middle' | 'end'][])[i];
          return <text key={i} x={px(g, p[0]) + dx} y={py(g, p[1]) + dy} textAnchor={a} fontSize={46} fontWeight={900} fill={C.ink} {...HALO}>{pt(p)}</text>;
        })}
        <text x={px(g, 8)} y={py(g, 6) + 78} textAnchor="middle" fontSize={220} fontWeight={900} fill={GRN}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
