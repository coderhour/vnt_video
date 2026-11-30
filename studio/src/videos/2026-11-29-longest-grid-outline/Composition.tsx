import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-longest-grid-outline';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary; // shaded squares
const OK = C.green; // success / green dots
const VIO = C.violet; // purple dots
const AMB = '#f59e0b'; // fence
const RED = C.red;
const NEU = '#9aa3b5';

type RC = [number, number];
type Pt = [number, number];

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const FLAT = new Map<string, [string, number][]>();
const WS = (s: Scene, i: number) => {
  const k = `${s.id}:${i}`;
  let v = FLAT.get(k);
  if (!v) {
    v = (WORDS as unknown as Words)[k].flatMap(([w, f]) =>
      w.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean).map((x): [string, number] => [x, f]),
    );
    FLAT.set(k, v);
  }
  return v;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Answer chimes go at the end of the line. */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- grid geometry ----------
type G = { x0: number; y0: number; cell: number; rows: number; cols: number };
const QG: G = { x0: 220, y0: 220, cell: 120, rows: 4, cols: 4 };
const gx = (g: G, x: number) => g.x0 + x * g.cell;
const gy = (g: G, y: number) => g.y0 + y * g.cell;

const COMB4: RC[] = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [2, 0], [3, 0], [1, 2], [2, 2], [3, 2], [3, 3]];
const COMB5: RC[] = [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 0], [2, 0], [3, 0], [1, 2], [2, 2], [3, 2], [1, 4], [2, 4], [3, 4]];
const FULL4: RC[] = range(16).map((i): RC => [Math.floor(i / 4), i % 4]);

/** Unit boundary edges of a cell set, in grid-line coordinates. */
const edgesOf = (cells: RC[]) => {
  const S = new Set(cells.map(([r, c]) => r * 10 + c));
  const has = (r: number, c: number) => S.has(r * 10 + c);
  const E: [number, number, number, number][] = [];
  for (const [r, c] of cells) {
    if (!has(r - 1, c)) E.push([c, r, c + 1, r]);
    if (!has(r + 1, c)) E.push([c, r + 1, c + 1, r + 1]);
    if (!has(r, c - 1)) E.push([c, r, c, r + 1]);
    if (!has(r, c + 1)) E.push([c + 1, r, c + 1, r + 1]);
  }
  return E;
};
/** The boundary as one closed walk (clockwise from the top-left corner), as grid points; [] if the piece has more than one loop. */
const loopOf = (cells: RC[]): Pt[] => {
  const E = edgesOf(cells);
  const adj = new Map<string, Pt[]>();
  const add = (a: Pt, b: Pt) => {
    const k = `${a[0]},${a[1]}`;
    adj.set(k, [...(adj.get(k) ?? []), b]);
  };
  for (const [a, b, c, d] of E) {
    add([a, b], [c, d]);
    add([c, d], [a, b]);
  }
  const verts = [...adj.keys()].map((k) => k.split(',').map(Number) as Pt).sort((p, q) => p[1] - q[1] || p[0] - q[0]);
  const start = verts[0];
  const out: Pt[] = [];
  let prev: Pt | null = null;
  let cur: Pt = start;
  for (let n = 0; n < 200; n++) {
    out.push(cur);
    const ns: Pt[] = adj.get(`${cur[0]},${cur[1]}`)!;
    const next: Pt = prev === null ? ns.find((p) => p[1] === cur[1]) ?? ns[0] : ns.find((p) => !(p[0] === prev![0] && p[1] === prev![1])) ?? ns[0];
    prev = cur;
    cur = next;
    if (cur[0] === start[0] && cur[1] === start[1]) break;
  }
  return out.length === E.length ? out : [];
};
const LOOP4 = loopOf(COMB4);
const LOOP5 = loopOf(COMB5);

// ---------- text helpers ----------
const g_ = (s: React.ReactNode) => <span style={{ color: OK }}>{s}</span>;
const r_ = (s: React.ReactNode) => <span style={{ color: RED }}>{s}</span>;
const v_ = (s: React.ReactNode) => <span style={{ color: VIO }}>{s}</span>;
const a_ = (s: React.ReactNode) => <span style={{ color: AMB }}>{s}</span>;

type Part = [React.ReactNode, number, number?];
/** Pieces of one row, each appearing at its own frame (a total shows only when it is said). `end` of a part removes just that part. */
const P: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number; center?: boolean }> = ({
  x, y, parts, size = 56, color = C.ink, end = INF, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'pre', display: 'flex', alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, fontSize: size, fontWeight: 800, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([n, s, e], i) =>
        f < s || (e !== undefined && f >= e) ? null : (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>{n}</span>
        ),
      )}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Ex: React.FC<{ size?: number; color?: string }> = ({ size = 48, color = RED }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" style={{ flex: 'none' }}>
    <path d="M8 8 L40 40 M40 8 L8 40" stroke={color} strokeWidth={9} strokeLinecap="round" />
  </svg>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Dot: React.FC<{ color: string; size?: number }> = ({ color, size = 40 }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: color, flex: 'none' }} />
);
const Count: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, start, end = INF, color, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.85 + 0.15 * pop(f, start)})`, transformOrigin: '0 50%' }}>
      <Dot color={color} />
      {children}
    </div>
  );
};

// ---------- grid drawing (SVG) ----------
const Lines: React.FC<{ g: G; opacity?: number }> = ({ g, opacity = 1 }) => (
  <g opacity={opacity}>
    <rect x={g.x0} y={g.y0} width={g.cols * g.cell} height={g.rows * g.cell} fill="#fff" />
    {range(g.rows - 1).map((i) => <line key={`h${i}`} x1={g.x0} x2={gx(g, g.cols)} y1={gy(g, i + 1)} y2={gy(g, i + 1)} stroke="#333" strokeOpacity={0.25} strokeWidth={2} />)}
    {range(g.cols - 1).map((i) => <line key={`v${i}`} y1={g.y0} y2={gy(g, g.rows)} x1={gx(g, i + 1)} x2={gx(g, i + 1)} stroke="#333" strokeOpacity={0.25} strokeWidth={2} />)}
    <rect x={g.x0} y={g.y0} width={g.cols * g.cell} height={g.rows * g.cell} fill="none" stroke="#333" strokeOpacity={0.6} strokeWidth={3} />
  </g>
);

type CellT = [number, number, number]; // row, col, start frame
const at_ = (cells: RC[], times: number[]): CellT[] => cells.map(([r, c], i) => [r, c, times[i]]);
/** Shaded squares: one merged path (no inner borders) once settled; each new one pops in. */
const Cells: React.FC<{ g: G; cells: CellT[]; end?: number; color?: string; op?: number }> = ({ g, cells, end = INF, color = GRN, op = 0.45 }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, end - 8, 8);
  if (o <= 0) return null;
  const vis = cells.filter(([, , s]) => f >= s);
  const d = vis.filter(([, , s]) => f >= s + 8).map(([r, c]) => `M${gx(g, c)} ${gy(g, r)}h${g.cell}v${g.cell}h${-g.cell}z`).join('');
  return (
    <g opacity={o}>
      <path d={d} fill={color} fillOpacity={op} />
      {vis.filter(([, , s]) => f < s + 8).map(([r, c, s]) => {
        const p = ease(f, s, 8);
        const sc = 0.7 + 0.3 * p;
        return <rect key={`${r}-${c}`} x={gx(g, c) + (g.cell * (1 - sc)) / 2} y={gy(g, r) + (g.cell * (1 - sc)) / 2} width={g.cell * sc} height={g.cell * sc} fill={color} fillOpacity={op * p} />;
      })}
    </g>
  );
};

/** The outline of a piece in thick amber; one closed loop draws itself on. */
const Fence: React.FC<{ g: G; cells: RC[]; start?: number; dur?: number; color?: string; width?: number; end?: number; progress?: number }> = ({
  g, cells, start = 0, dur = 30, color = AMB, width = 8, end = INF, progress,
}) => {
  const f = useCurrentFrame();
  const p = progress ?? ease(f, start, dur);
  if (p <= 0 || f >= end) return null;
  const loop = loopOf(cells);
  const o = 1 - ease(f, end - 8, 8);
  if (loop.length) {
    const d = `M ${loop.map(([x, y]) => `${gx(g, x)} ${gy(g, y)}`).join(' L ')} Z`;
    return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={o} />;
  }
  return (
    <g opacity={p * o} stroke={color} strokeWidth={width} strokeLinecap="round">
      {edgesOf(cells).map(([a, b, c, d], i) => <line key={i} x1={gx(g, a)} y1={gy(g, b)} x2={gx(g, c)} y2={gy(g, d)} />)}
    </g>
  );
};

/** All grid points; green (x + y even) / purple once recoloured; a bump when the walker passes. */
const DotGrid: React.FC<{ g: G; start: number; gap?: number; recolor?: number; rgap?: number; flash?: Record<string, number>; special?: { x: number; y: number; at: number }; end?: number; r?: number }> = ({
  g, start, gap = 2, recolor = INF, rgap = 1.5, flash = {}, special, end = INF, r = 10,
}) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, end - 8, 8);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {range(g.rows + 1).flatMap((y) =>
        range(g.cols + 1).map((x) => {
          const idx = y * (g.cols + 1) + x;
          const s = start + idx * gap;
          if (f < s) return null;
          const col = f >= recolor + idx * rgap ? ((x + y) % 2 === 0 ? OK : VIO) : NEU;
          const ft = flash[`${x},${y}`];
          const bump = ft === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - ft) / 16)));
          const rr = (r + 9 * bump) * pop(f, s);
          return <circle key={`${x}-${y}`} cx={gx(g, x)} cy={gy(g, y)} r={Math.max(0, rr)} fill={col} stroke="#fff" strokeWidth={2} />;
        }),
      )}
      {special && f >= special.at && (
        <circle cx={gx(g, special.x)} cy={gy(g, special.y)} r={18 + 8 * Math.sin((f - special.at) / 5)} fill="none" stroke={NEU} strokeWidth={6} opacity={ease(f, special.at, 8)} />
      )}
    </g>
  );
};

/** A marker hopping from point to point along a closed loop. */
const Walker: React.FC<{ g: G; loop: Pt[]; start: number; step: number; steps: number }> = ({ g, loop, start, step, steps }) => {
  const f = useCurrentFrame();
  const t = (f - start) / step;
  if (t < -0.5 || t > steps + 1.5) return null;
  const tc = Math.min(steps, Math.max(0, t));
  const i = Math.floor(tc);
  const k = (tc - i) * (tc - i) * (3 - 2 * (tc - i));
  const a = loop[i % loop.length];
  const b = loop[(i + 1) % loop.length];
  const x = gx(g, a[0] + (b[0] - a[0]) * k);
  const y = gy(g, a[1] + (b[1] - a[1]) * k);
  const o = ease(f, start - 8, 8) * (1 - ease(f, start + steps * step + 4, 10));
  return <circle cx={x} cy={y} r={17} fill={C.ink} stroke="#fff" strokeWidth={5} opacity={o} />;
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; m1?: number; m1b?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 780, y = 150, w, m1 = INF, m1b = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Some squares of a {mk(m1, '4 by 4 grid of unit squares')} are {mk(m1b, 'shaded')}. The shaded squares form {mk(m2, 'one piece joined along full sides')}, with {mk(m3, 'no holes')}. What is the {mk(m4, 'largest possible perimeter')} of the piece?
    </div>
  );
};
const CHOICES = ['16', '20', '22', '24', '26'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; amberAt?: number; greenAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], amberAt = INF, greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const amber = i === 3 && f >= amberAt && !green;
        const gp = green ? pop(f, greenAt) : amber ? pop(f, amberAt) : 1;
        const bc = green ? OK : amber ? AMB : p > 0.05 ? VIO : 'transparent';
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `5px solid ${bc}`, borderRadius: 18, padding: '6px 20px', fontSize: 52, fontWeight: 800, display: 'flex', alignItems: 'baseline', gap: 10, boxShadow: amber ? `0 0 0 6px rgba(245,158,11,0.25)` : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 0, 'how long');
  const gg: G = { x0: 680, y0: 210, cell: 140, rows: 4, cols: 4 };
  const pulse = ease(f, q, 8) * (0.7 + 0.3 * Math.sin((f - q) / 6));
  return (
    <>
      <Stage>
        <Lines g={gg} />
        <rect x={gg.x0 - 28} y={gg.y0 - 28} width={560 + 56} height={560 + 56} rx={26} fill="none" stroke={AMB} strokeWidth={8} strokeDasharray="22 16" opacity={pulse} />
      </Stage>
      <div style={{ position: 'absolute', left: 960, top: 92, transform: 'translateX(-50%)', background: C.violetSoft, color: VIO, borderRadius: 999, padding: '4px 36px', fontSize: 56, fontWeight: 900, opacity: ease(f, 4, 10) }}>Quinn</div>
      <div style={{ position: 'absolute', left: 1340, top: 330, fontSize: 300, fontWeight: 900, color: AMB, lineHeight: 1, opacity: ease(f, q + 6, 10), transform: `scale(${0.8 + 0.2 * pop(f, q + 6)})` }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const gg: G = { x0: 680 - 460 * k, y0: 210 + 10 * k, cell: 140 - 20 * k, rows: 4, cols: 4 };
  const pulses = sq(scene, 3, 'sixteen twenty twenty twenty twenty');
  return (
    <>
      <Stage>
        <Lines g={gg} />
        <rect x={gg.x0 - 28 * (1 - k)} y={gg.y0 - 28 * (1 - k)} width={gg.cols * gg.cell + 56 * (1 - k)} height={gg.cols * gg.cell + 56 * (1 - k)} rx={26} fill="none" stroke={AMB} strokeWidth={8} strokeDasharray="22 16" opacity={0.7 * (1 - k)} />
      </Stage>
      <QCard w={1100} m1={wf(scene, 1, 'four by four')} m1b={wf(scene, 1, 'shaded')} m2={wf(scene, 2, 'one piece')} m3={wf(scene, 2, 'no holes')} m4={wf(scene, 2, 'largest possible perimeter')} />
      <ChoiceRow x={780} y={560} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1end = at(scene, 1) - 10;
  const lc: RC[] = [[0, 0], [1, 0], [1, 1]];
  const o = wf(scene, 0, 'one piece');
  const lt = [o + 4, o + 16, o + 28];
  const walk = wf(scene, 0, 'walk');
  const cross = wf(scene, 0, 'crossing');
  const other = wf(scene, 0, 'any other');
  const ctr = (r: number, c: number): Pt => [gx(QG, c + 0.5), gy(QG, r + 0.5)];
  const pathPts = lc.map(([r, c]) => ctr(r, c));
  const prog = ease(f, walk, 70);
  // marker hops: waypoint 0 -> 1 -> 2
  const seg = Math.min(2, prog * 2);
  const si = Math.min(1, Math.floor(seg));
  const sk = seg - si;
  const mx = pathPts[si][0] + (pathPts[si + 1][0] - pathPts[si][0]) * sk;
  const my = pathPts[si][1] + (pathPts[si + 1][1] - pathPts[si][1]) * sk;
  const walkO = ease(f, walk, 6) * (1 - ease(f, L1end - 8, 8));
  const ring: RC[] = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2]];
  const rs = wf(scene, 1, 'never');
  const rg: G = { x0: 800, y0: 672, cell: 52, rows: 3, cols: 3 };
  const hole = wf(scene, 1, 'empty square');
  return (
    <>
      <QCard w={1100} />
      <ChoiceRow x={780} y={560} />
      <Stage>
        <Lines g={QG} />
        <Cells g={QG} cells={at_(lc, lt)} end={L1end} />
        <Cells g={QG} cells={[[2, 2, other]]} end={L1end} />
        <path d={`M ${pathPts.map((p) => p.join(' ')).join(' L ')}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 14" pathLength={1} opacity={walkO} style={{ strokeDashoffset: 0 }} />
        <circle cx={mx} cy={my} r={16} fill={C.ink} stroke="#fff" strokeWidth={4} opacity={walkO} />
        <rect x={rg.x0} y={rg.y0} width={156} height={156} fill="#fff" stroke="#333" strokeOpacity={0.4} strokeWidth={3} opacity={ease(f, rs, 8)} />
        <Cells g={rg} cells={at_(ring, ring.map((_, i) => rs + i * 4))} />
      </Stage>
      <Label x={220} y={730} start={walk} end={cross + 4} size={52} center={false} color={GRN}>walk across full sides</Label>
      <Label x={220} y={730} start={cross + 6} end={L1end} size={52} center={false} color={RED}><span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}><Ex />corner only: not joined</span></Label>
      <div style={{ position: 'absolute', left: 970, top: 710, display: 'flex', alignItems: 'center', gap: 14, fontSize: 52, fontWeight: 800, color: RED, opacity: ease(f, hole, 8) }}>
        <Ex /> hole
      </div>
      <Chip x={1230} y={702} start={wf(scene, 1, 'longest')} color={VIO} size={52}>Goal: longest outline</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} w={1240} />
    <ChoiceRow x={60} y={480} />
    <Stage>
      <Lines g={{ x0: 60, y0: 600, cell: 55, rows: 4, cols: 4 }} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 150, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36 }}>
      Same rules, on a grid 4 squares tall and 5 wide. What is the largest possible perimeter of one piece with no holes?
    </div>
    <Stage>
      <Lines g={{ x0: 60, y0: 470, cell: 70, rows: 4, cols: 5 }} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: shared sides cost two ----------
const SIDE_IN = 8;
/** The four sides of one square, inset so two neighbours show two separate lines on their shared side. */
const SqSides: React.FC<{ g: G; r: number; c: number; start: number; dur?: number; end?: number; hide?: ('t' | 'r' | 'b' | 'l')[]; redAt?: number; goneAt?: number; backAt?: number; backEnd?: number; shared?: 't' | 'r' | 'b' | 'l' }> = ({
  g, r, c, start, dur = 24, end = INF, redAt = INF, goneAt = INF, backAt = INF, backEnd = INF, shared,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  if (p <= 0 || f >= end) return null;
  const x1 = gx(g, c) + SIDE_IN, x2 = gx(g, c + 1) - SIDE_IN, y1 = gy(g, r) + SIDE_IN, y2 = gy(g, r + 1) - SIDE_IN;
  const sides: Record<string, [number, number, number, number]> = { t: [x1, y1, x2, y1], r: [x2, y1, x2, y2], b: [x2, y2, x1, y2], l: [x1, y2, x1, y1] };
  return (
    <g strokeWidth={7} strokeLinecap="round" opacity={1 - ease(f, end - 8, 8)}>
      {Object.entries(sides).map(([k, [a, b, c2, d]], i) => {
        const q = Math.min(1, Math.max(0, p * 4 - i));
        let col = AMB;
        let op = 1;
        if (k === shared) {
          if (f >= redAt) col = RED;
          if (f >= goneAt && f < backAt) op = 1 - ease(f, goneAt, 10);
          if (f >= backAt) op = f < backEnd ? ease(f, backAt, 10) : 0;
          if (f >= redAt && f < goneAt) op = 0.55 + 0.45 * Math.sin((f - redAt) / 3) ** 2;
        }
        return <line key={k} x1={a} y1={b} x2={a + (c2 - a) * q} y2={b + (d - b) * q} stroke={col} opacity={op} />;
      })}
    </g>
  );
};

const SolCost: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const sq1 = wf(scene, 0, 'every');
  const four = wf(scene, 0, 'four sides');
  const sq2 = wf(scene, 1, 'two shaded squares');
  const share = wf(scene, 1, 'share');
  const drops = wf(scene, 1, 'drops');
  const back = wf(scene, 2, 'one side');
  const fillStart = wf(scene, 3, 'shade');
  const fill = FULL4.map((_, i) => fillStart + i * 3);
  const s64 = wf(scene, 3, 'sixty four');
  const s48 = wf(scene, 3, 'forty eight');
  return (
    <>
      <Stage>
        <Lines g={QG} />
        <Cells g={QG} cells={[[1, 1, sq1], [1, 2, sq2]]} end={L4} />
        <SqSides g={QG} r={1} c={1} start={four} end={L4} shared="r" redAt={share} goneAt={drops} backAt={back} backEnd={L4} />
        <SqSides g={QG} r={1} c={2} start={wf(scene, 1, 'squares')} end={L4} shared="l" redAt={share} goneAt={drops} backAt={back} backEnd={L4} />
        <Cells g={QG} cells={at_(FULL4, fill)} />
        <Fence g={QG} cells={FULL4} start={wf(scene, 4, 'leaves')} dur={30} />
      </Stage>
      <Label x={780} y={290} start={four} end={sq2} size={72} weight={900} center={false} color={AMB}>4 sides</Label>
      <P x={780} y={420} end={L4} parts={[['each shared side:', wf(scene, 2, 'each shared')], [r_(' − 2'), wf(scene, 2, 'costs two', 1)]]} size={60} />
      <P x={780} y={290} parts={[['16 squares', wf(scene, 3, 'sixteen squares')], [' → 64 sides', s64]]} size={60} />
      <P x={780} y={390} parts={[['hidden inside: ', wf(scene, 3, 'but')], ['48', s48]]} size={60} />
      <P x={780} y={510} size={72} parts={[['64', wf(scene, 4, 'sixty four')], [' − ', wf(scene, 4, 'minus')], ['48', wf(scene, 4, 'forty eight')], [' = ', wf(scene, 4, 'leaves')], [g_('16'), wf(scene, 4, 'sixteen')]]} />
      {void L5}
    </>
  );
};

// ---------- solution 1: build the comb ----------
const Counter: React.FC<{ start: number; at24: number }> = ({ start, at24 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const done = f >= at24;
  return (
    <div style={{ position: 'absolute', left: 780, top: 160, background: C.card, borderRadius: 24, padding: '8px 36px', fontSize: 60, fontWeight: 800, display: 'flex', gap: 18, alignItems: 'baseline', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: `5px solid ${done ? OK : 'transparent'}`, ...fadeUp(f, start, 10) }}>
      Perimeter:
      <span style={{ color: done ? OK : VIO, fontSize: 72, fontWeight: 900, display: 'inline-block', transform: `scale(${done ? 0.9 + 0.1 * pop(f, at24) : 1})` }}>{done ? '24' : '?'}</span>
    </div>
  );
};

const SolComb: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  // L2: first two squares
  const [a4, a2, aPlus] = sq(scene, 1, 'four two plus');
  const c1 = wf(scene, 1, 'new square');
  const c2 = wf(scene, 1, 'shaded square');
  // L3: side demo
  const dg: G = { x0: 1270, y0: 290, cell: 100, rows: 2, cols: 2 };
  const [d4a, d4b] = sq(scene, 2, 'four four');
  // L5: the comb grows
  const b0 = wf(scene, 4, 'bar');
  const t0 = wf(scene, 4, 'two long teeth');
  const foot = wf(scene, 4, 'foot');
  const times = [...range(4).map((i) => b0 + i * 8), ...range(6).map((i) => t0 + i * 9), foot - 6];
  // L8: the reveal
  const t24 = L(7) + 4;
  const chime = lineEnd(scene, 7);
  // L9: ghosts
  const ghosts: RC[] = [[1, 1], [2, 1], [3, 1], [1, 3], [2, 3]];
  const nbrs = [3, 2, 2, 2, 2];
  const gs = wf(scene, 8, 'every empty');
  const bs = wf(scene, 8, 'touches');
  return (
    <>
      <Stage>
        <Lines g={QG} />
        <Cells g={QG} cells={[[0, 0, c1], [0, 1, c2]]} end={L(3)} />
        <Cells g={dg} cells={[[0, 0, wf(scene, 2, 'touching') + 2], [0, 1, wf(scene, 2, 'touching') + 8], [1, 0, wf(scene, 2, 'touching') + 14]]} end={L(3)} />
        <Cells g={dg} cells={[[1, 1, wf(scene, 2, 'two shaded')]]} end={L(3)} color={VIO} op={0.55} />
        <rect x={dg.x0} y={dg.y0} width={200} height={200} fill="none" stroke="#333" strokeOpacity={0.5} strokeWidth={3} opacity={ease(f, L(2), 8) * (1 - ease(f, L(3) - 8, 8))} />
        <Cells g={QG} cells={at_(COMB4, times)} />
        <Fence g={QG} cells={COMB4} start={t24} dur={36} />
        {ghosts.map(([r, c], i) => {
          const s = gs + i * 6;
          const o = ease(f, s, 8) * (1 - ease(f, L(9) - 8, 8));
          return <rect key={i} x={gx(QG, c) + 8} y={gy(QG, r) + 8} width={QG.cell - 16} height={QG.cell - 16} rx={10} fill={AMB} fillOpacity={0.14 * o} stroke={AMB} strokeWidth={5} strokeDasharray="12 10" opacity={o} />;
        })}
      </Stage>
      {ghosts.map(([r, c], i) => {
        const s = bs + i * 12;
        const o = (1 - ease(f, L(9) - 8, 8));
        return f < s ? null : (
          <div key={i} style={{ position: 'absolute', left: gx(QG, c) + 30, top: gy(QG, r) + 30, width: 60, height: 60, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, s)})`, opacity: o }}>{nbrs[i]}</div>
        );
      })}
      <Counter start={wf(scene, 0, 'perimeter')} at24={t24} />
      {/* L2 */}
      <P x={780} y={300} end={L(2)} size={64} parts={[['+4', a4], [' − 2', a2], [g_(' = +2'), aPlus]]} />
      {/* L3 */}
      <P x={780} y={300} end={L(3)} size={64} parts={[['+4', d4a], [' − 4', d4b], [g_(' = 0'), wf(scene, 2, 'gain')]]} />
      <Label x={1370} y={510} start={wf(scene, 2, 'two shaded')} end={L(3)} size={52} color={VIO}>touches 2</Label>
      {/* L4 */}
      <Chip x={780} y={330} start={wf(scene, 3, 'just')} end={L(4)} color={VIO} size={60}>touch just ONE</Chip>
      {/* L6 */}
      <P x={780} y={300} end={L(7)} size={60} parts={[['11 squares', wf(scene, 5, 'eleven')]]} />
      <P x={780} y={385} end={L(7)} size={60} parts={[['first: ', wf(scene, 5, 'first')], ['4', wf(scene, 5, 'gives four', 1)]]} />
      <P x={780} y={470} end={L(7)} size={60} parts={[['10 more', wf(scene, 5, 'ten')], [' × 2', wf(scene, 5, 'add two', 1)]]} />
      {/* L7 + L8 */}
      <P x={780} y={575} end={L(7)} size={72} parts={[['4', wf(scene, 6, 'four')], [' + ', wf(scene, 6, 'plus')], ['20', wf(scene, 6, 'twenty')], [' = ', wf(scene, 6, 'gives')], ['?', wf(scene, 6, 'gives'), t24], [g_('24'), t24]]} />
      {/* L9 */}
      <P x={780} y={300} end={L(9)} size={60} parts={[['12th square', wf(scene, 8, 'twelfth')], [r_(': no gain'), wf(scene, 8, 'no gain')]]} />
      {/* L10 */}
      <Label x={460} y={250} start={wf(scene, 9, 'different')} size={380} weight={900} color={VIO}>?</Label>
      <Label x={780} y={330} start={wf(scene, 9, 'different')} size={64} weight={900} center={false} color={VIO}>a different shape?</Label>
      <ChoiceRow x={780} y={730} amberAt={t24 + 8} />
      <Chime start={chime} />
    </>
  );
};

// ---------- solution 2: walk the fence ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const dotsAt = wf(scene, 1, 'five rows');
  const recolor = wf(scene, 5, 'checkerboard');
  const wStart = wf(scene, 6, 'each');
  const step6 = 6;
  const flash: Record<string, number> = {};
  LOOP4.forEach(([x, y], i) => {
    flash[`${x},${y}`] = wStart + i * step6;
  });
  const hits = wf(scene, 8, 'hits');
  const sg: G = { x0: 1400, y0: 250, cell: 80, rows: 4, cols: 4 };
  const trap: RC[] = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 3], [2, 0], [2, 2], [3, 0], [3, 1], [3, 2], [3, 3]];
  const holes: RC[] = [[1, 1], [1, 2], [2, 1]];
  const f = useCurrentFrame();
  const sk = wf(scene, 2, 'criss');
  const hk = L(3);
  const sOn = ease(f, sk, 10) * (1 - ease(f, L(5) - 8, 8));
  return (
    <>
      <Stage>
        <Lines g={QG} />
        <Cells g={QG} cells={at_(COMB4, COMB4.map(() => -20))} />
        <Fence g={QG} cells={COMB4} progress={1} />
        <DotGrid g={QG} start={dotsAt} recolor={recolor} flash={flash} special={{ x: 4, y: 2, at: wf(scene, 8, 'but') }} />
        <Walker g={QG} loop={LOOP4} start={wf(scene, 0, 'along')} step={14} steps={6} />
        <Walker g={QG} loop={LOOP4} start={wStart} step={step6} steps={LOOP4.length} />
        {/* L4 side sketch: the trap-26 piece */}
        <g opacity={sOn}>
          <Lines g={sg} />
          <Cells g={sg} cells={at_(trap, trap.map(() => -20))} />
          {holes.map(([r, c], i) => (
            <g key={i} stroke={RED} strokeWidth={4} opacity={ease(f, hk, 10)}>
              <rect x={gx(sg, c)} y={gy(sg, r)} width={80} height={80} fill={RED} fillOpacity={0.22} stroke="none" />
              {[0.33, 0.66, 1].map((k) => <line key={k} x1={gx(sg, c)} y1={gy(sg, r) + k * 80} x2={gx(sg, c) + k * 80} y2={gy(sg, r)} />)}
              {[0.33, 0.66].map((k) => <line key={k} x1={gx(sg, c) + k * 80} y1={gy(sg, r) + 80} x2={gx(sg, c) + 80} y2={gy(sg, r) + k * 80} />)}
            </g>
          ))}
          <Fence g={sg} cells={trap} progress={1} width={6} />
          <circle cx={gx(sg, 3)} cy={gy(sg, 2)} r={20} fill="none" stroke={RED} strokeWidth={7} />
          {([[1, 3], [2, 2]] as RC[]).map(([r, c]) => (
            <rect key={`g${r}${c}`} x={gx(sg, c) + 3} y={gy(sg, r) + 3} width={74} height={74} fill="none" stroke={OK} strokeWidth={7} opacity={1 - ease(f, hk, 10)} />
          ))}
          {([[1, 2], [2, 3]] as RC[]).map(([r, c]) => (
            <text key={`x${r}${c}`} x={gx(sg, c) + 40} y={gy(sg, r) + 58} textAnchor="middle" fontSize={56} fontWeight={900} fill={RED} opacity={1 - ease(f, hk, 10)}>✗</text>
          ))}
        </g>
      </Stage>
      {/* L2 */}
      <P x={780} y={230} end={L(5)} size={60} parts={[['4 × 4 squares', wf(scene, 1, 'four by four')]]} />
      <P x={780} y={315} end={L(5)} size={60} parts={[['5', wf(scene, 1, 'five rows')], [' × 5', wf(scene, 1, 'five dots')], [' = 25 dots', wf(scene, 1, 'twenty five')]]} />
      {/* L3 */}
      <Label x={1390} y={600} start={sk} end={hk} size={52} color={RED} center={false} w={520}>criss-cross dot</Label>
      {/* L4 */}
      <Label x={1390} y={600} start={hk} end={L(5)} size={52} color={RED} center={false} w={520}>corner touch → hole</Label>
      {/* L5 */}
      <Chip x={780} y={430} start={wf(scene, 4, 'never')} end={L(5)} color={VIO} size={52}>each dot at most once</Chip>
      {/* L5 */}
      <Count x={780} y={240} start={wf(scene, 5, 'thirteen')} end={L(9)} color={OK}>{g_('13')} green</Count>
      <Count x={780} y={330} start={wf(scene, 5, 'twelve')} end={L(9)} color={VIO}>{v_('12')} purple</Count>
      {/* L7 */}
      <P x={780} y={440} end={L(8)} size={56} parts={[['purple ≤ 12', wf(scene, 7, 'twelve purple')], [' → green ≤ 12', wf(scene, 7, 'most twelve green')]]} />
      <P x={780} y={530} end={L(8)} size={56} parts={[['12 + 12', wf(scene, 7, 'twelve plus twelve')], [' = 24 steps', wf(scene, 7, 'twenty four')], [' at most', wf(scene, 7, 'at most', 0, 0, 1)]]} />
      {/* L8 */}
      <Label x={740} y={430} start={wf(scene, 8, 'one')} end={L(9)} size={52} color={C.muted} center={false}>unused</Label>
      {/* L9 */}
      <Chip x={780} y={300} start={wf(scene, 9, 'when would')} color={VIO} size={56}>When to use it</Chip>
      <Label x={780} y={410} start={wf(scene, 9, 'longest outline')} size={56} weight={800} center={false} w={1080}>longest outline on a grid</Label>
      <Label x={780} y={490} start={wf(scene, 9, 'color the dots')} size={64} weight={900} center={false} color={GRN} w={1080}>→ color the dots</Label>
      <ChoiceRow x={780} y={730} amberAt={0} greenAt={hits} />
    </>
  );
};

// ---------- traps ----------
const TX = [50, 510, 970, 1430];
const TW = 440;
const TC: G[] = TX.map((x) => ({ x0: x + 100, y0: 280, cell: 60, rows: 4, cols: 4 }));
const TrapCard: React.FC<{ i: number; start: number; end?: number; value: string }> = ({ i, start, end = INF, value }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 8) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', left: TX[i], top: 140, width: TW, height: 600, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p, transform: `scale(${0.94 + 0.06 * p})` }}>
      <div style={{ textAlign: 'center', fontSize: 84, fontWeight: 900, color: RED, lineHeight: 1.2, marginTop: 6 }}>{value}</div>
    </div>
  );
};
const Hatch: React.FC<{ g: G; r: number; c: number }> = ({ g, r, c }) => {
  const s = g.cell, x = gx(g, c), y = gy(g, r);
  return (
    <g stroke={RED} strokeWidth={3}>
      <rect x={x} y={y} width={s} height={s} fill={RED} fillOpacity={0.2} stroke="none" />
      {[0.33, 0.66, 1].map((k) => <line key={k} x1={x} y1={y + k * s} x2={x + k * s} y2={y} />)}
      {[0.33, 0.66].map((k) => <line key={k} x1={x + k * s} y1={y + s} x2={x + s} y2={y + k * s} />)}
    </g>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L5 = L(4);
  const c3: RC[] = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [2, 0], [2, 1], [2, 2], [2, 3]];
  const c4: RC[] = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 3], [2, 0], [2, 2], [3, 0], [3, 1], [3, 2], [3, 3]];
  const c2 = COMB4.slice(0, 10);
  const foot = L(1) + 8;
  const ty = 535; // text slots under the grids
  const tx = (i: number) => TX[i] + 20;
  const fade = (s: number, e: number) => ease(f, s, 8) * (1 - ease(f, e - 8, 8));
  const hole = c4.length ? [[1, 1], [1, 2], [2, 1]] : [];
  return (
    <>
      <TrapCard i={0} start={0} end={L5} value="16" />
      <TrapCard i={1} start={L(1)} end={L5} value="22" />
      <TrapCard i={2} start={L(2)} end={L5} value="20" />
      <TrapCard i={3} start={L(3)} value="26" />
      <Stage>
        {/* card 1 */}
        <g opacity={fade(8, L5)}>
          <Lines g={TC[0]} />
          <Cells g={TC[0]} cells={at_(FULL4, FULL4.map((_, k) => 4 + k * 2))} />
          <Fence g={TC[0]} cells={FULL4} start={30} width={6} />
        </g>
        {/* card 2 */}
        <g opacity={fade(L(1) + 8, L5)}>
          <Lines g={TC[1]} />
          <Cells g={TC[1]} cells={at_(c2, c2.map((_, k) => L(1) + 8 + k * 2))} />
          <rect x={gx(TC[1], 3) + 4} y={gy(TC[1], 3) + 4} width={52} height={52} fill={RED} fillOpacity={0.12} stroke={RED} strokeWidth={4} strokeDasharray="8 6" opacity={ease(f, foot + 10, 8)} />
          <Fence g={TC[1]} cells={c2} start={L(1) + 40} width={6} />
        </g>
        {/* card 3 */}
        <g opacity={fade(L(2) + 8, L5)}>
          <Lines g={TC[2]} />
          <Cells g={TC[2]} cells={at_(c3, c3.map((_, k) => L(2) + 8 + k * 3))} />
          <Fence g={TC[2]} cells={c3} start={L(2) + 45} width={6} />
        </g>
        {/* card 4 */}
        <g opacity={fade(L(3) + 8, INF)}>
          <Lines g={TC[3]} />
          <Cells g={TC[3]} cells={at_(c4, c4.map((_, k) => L(3) + 8 + k * 2))} />
          {hole.map(([r, c], k) => <g key={k} opacity={ease(f, L(3) + 40, 10)}><Hatch g={TC[3]} r={r} c={c} /></g>)}
          <Fence g={TC[3]} cells={c4} start={L(3) + 34} width={6} />
        </g>
        {/* L5: back to the comb */}
        <g opacity={ease(f, L5, 10)}>
          <Lines g={QG} />
          <Cells g={QG} cells={at_(COMB4, COMB4.map(() => L5))} />
          <Fence g={QG} cells={COMB4} progress={1} />
        </g>
      </Stage>
      {/* texts */}
      <Label x={TX[0] + TW / 2} y={ty} start={wf(scene, 0, 'whole')} end={L5} size={48} color={C.ink} w={400}>the whole grid</Label>
      <Label x={TX[1] + TW / 2} y={ty - 10} start={wf(scene, 1, 'ten squares')} end={L5} size={48} w={400}>10 squares</Label>
      <P x={TX[1] + TW / 2} y={ty + 52} center end={L5} size={48} parts={[['4 + 9 × 2', wf(scene, 1, 'four plus nine twos')], [r_(' = 22'), wf(scene, 1, 'twos')]]} />
      <Label x={TX[2] + TW / 2} y={ty} start={wf(scene, 2, 'nine squares')} end={L5} size={48} w={400}>9 squares</Label>
      <Label x={TX[2] + TW / 2} y={ty + 56} start={wf(scene, 2, 'two rows')} end={L5} size={48} color={C.muted} w={400}>{'2 rows + 1'}</Label>
      <Label x={TX[3] + TW / 2} y={ty} start={wf(scene, 3, "hole's edges")} size={48} w={400}>hole edges count</Label>
      <div style={{ position: 'absolute', left: TC[3].x0 + 60 - 24, top: TC[3].y0 + 90 - 24, opacity: ease(f, wf(scene, 4, 'holes break'), 8), transform: `scale(${0.7 + 0.3 * pop(f, wf(scene, 4, 'holes break'))})` }}>
        <Ex size={72} />
      </div>
      <P x={780} y={330} size={64} parts={[['dots cap: ', wf(scene, 4, 'dots cap')], [g_('24'), wf(scene, 4, 'twenty four')]]} />
    </>
  );
};

// ---------- variant ----------
const VG: G = { x0: 420, y0: 230, cell: 110, rows: 4, cols: 5 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tall = wf(scene, 0, 'four squares');
  const wide = wf(scene, 0, 'five squares');
  return (
    <>
      <Stage>
        <Lines g={VG} />
        <line x1={VG.x0 - 24} x2={VG.x0 - 24} y1={VG.y0} y2={VG.y0 + 440 * ease(f, tall, 16)} stroke={AMB} strokeWidth={8} strokeLinecap="round" />
        <line y1={VG.y0 + 440 + 24} y2={VG.y0 + 440 + 24} x1={VG.x0} x2={VG.x0 + 550 * ease(f, wide, 16)} stroke={AMB} strokeWidth={8} strokeLinecap="round" />
      </Stage>
      <P x={VG.x0 - 250} y={VG.y0 + 190} parts={[[a_('4 tall'), tall]]} size={56} center={false} />
      <P x={VG.x0 + 275} y={VG.y0 + 440 + 44} parts={[[a_('5 wide'), wide]]} size={56} center />
      <div style={{ position: 'absolute', left: 1100, top: 300, width: 740, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', fontSize: 56, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 1), 10) }}>
        One piece, no holes. Largest perimeter?
      </div>
    </>
  );
};

// ---------- variant answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const b0 = wf(scene, 0, 'bar');
  const t0 = wf(scene, 0, 'three teeth');
  const times = [...range(5).map((i) => b0 + i * 8), ...range(9).map((i) => t0 + i * 7)];
  const t30 = L(3) + 2;
  const chime = L(3) + scene.lines[3].frames - 4;
  const vg: G = { x0: 110, y0: 230, cell: 110, rows: 4, cols: 5 };
  const dotsAt = wf(scene, 4, 'dots split');
  const flash: Record<string, number> = {};
  return (
    <>
      <Stage>
        <Lines g={vg} />
        <Cells g={vg} cells={at_(COMB5, times)} />
        <Fence g={vg} cells={COMB5} start={t30} dur={20} />
        <DotGrid g={vg} start={dotsAt} gap={1.5} recolor={dotsAt} rgap={1.5} flash={flash} r={10} />
      </Stage>
      <P x={780} y={240} end={L(1)} size={60} parts={[['bar of ', wf(scene, 0, 'bar')], ['5', wf(scene, 0, 'five')]]} />
      <P x={780} y={325} end={L(1)} size={60} parts={[['3', wf(scene, 0, 'three teeth')], [' teeth', wf(scene, 0, 'teeth')]]} />
      <P x={780} y={240} end={L(4)} size={60} parts={[['14 squares', wf(scene, 1, 'fourteen')]]} />
      <P x={780} y={325} end={L(4)} size={60} parts={[['first: ', wf(scene, 1, 'first')], ['4', wf(scene, 1, 'gives four', 1)]]} />
      <P x={780} y={410} end={L(4)} size={60} parts={[['13 more', wf(scene, 1, 'thirteen')], [' × 2', wf(scene, 1, 'add two', 1)]]} />
      <P x={780} y={525} end={L(4)} size={72} parts={[['4', wf(scene, 2, 'four')], [' + ', wf(scene, 2, 'plus')], ['26', wf(scene, 2, 'twenty six')], [' = ', wf(scene, 2, 'gives')], ['?', wf(scene, 2, 'gives'), t30], [g_('30'), t30]]} />
      <Confetti x={1560} y={330} start={t30} seed={30} />
      <Badge x={1560} y={330} value="30" start={t30} />
      <Count x={780} y={240} start={wf(scene, 4, 'fifteen green')} color={OK}>{g_('15')} green</Count>
      <Count x={780} y={330} start={wf(scene, 4, 'fifteen', 0, 0, 1)} color={VIO}>{v_('15')} purple</Count>
      <P x={780} y={430} size={64} parts={[['2', wf(scene, 4, 'two times')], [' × 15', wf(scene, 4, 'times fifteen', 1)], [' = ', wf(scene, 4, 'is thirty')], [g_('30'), wf(scene, 4, 'thirty')]]} />
      <Chime start={chime} />
      {void f}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const rg: G = { x0: 140, y0: 240, cell: 110, rows: 4, cols: 4 };
  return (
    <>
      <Stage>
        <Lines g={rg} />
        <Cells g={rg} cells={at_(COMB4, COMB4.map(() => -20))} />
        <Fence g={rg} cells={COMB4} progress={1} />
        <DotGrid g={rg} start={wf(scene, 1, 'color')} gap={1.2} recolor={wf(scene, 1, 'color')} rgap={1.2} />
      </Stage>
      <Label x={720} y={250} start={wf(scene, 0, 'each shared')} end={L2} size={72} weight={900} center={false} color={RED} w={1150}>Each shared side costs 2</Label>
      <Label x={720} y={360} start={wf(scene, 0, 'spread')} end={L2} size={60} weight={800} center={false} color={GRN} w={1150}>→ spread the squares out like a comb</Label>
      <Label x={720} y={250} start={wf(scene, 1, 'color')} size={72} weight={900} center={false} color={VIO} w={1150}>Color the dots</Label>
      <Label x={720} y={360} start={wf(scene, 1, 'at most')} size={60} weight={800} center={false} w={1150}>no holes → at most 2 fence steps per dot of the rarer color</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See how far your fence goes!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-cost': SolCost,
  'sol1-comb': SolComb,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: the 4×4 grid with a non-comb blob and a dashed "?" outline. No answer, no choices.
export const Thumb: React.FC = () => {
  const tg: G = { x0: 100, y0: 70, cell: 120, rows: 4, cols: 4 };
  const blob: RC[] = [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Longest', <span key="u" style={{ color: RED }}>Outline?</span>]}>
      <svg width={700} height={600} viewBox="0 0 700 600">
        <Lines g={{ ...tg, x0: 80, y0: 60 }} />
        <Cells g={{ ...tg, x0: 80, y0: 60 }} cells={at_(blob, blob.map(() => -20))} />
        <rect x={52} y={32} width={536} height={536} rx={26} fill="none" stroke={AMB} strokeWidth={10} strokeDasharray="26 18" />
        <circle cx={590} cy={70} r={62} fill={AMB} />
        <text x={590} y={106} fontSize={100} fontWeight={900} fontFamily="Nunito, sans-serif" textAnchor="middle" fill="#fff">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
