import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-painted-cube-staircase';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GRN = C.primary;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame of the last spoken word of line i. */
const lw = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return s.lines[i].from + ws[ws.length - 1][1];
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- the maths (same as verify.py) ----------
const key = (x: number, y: number, z: number) => `${x},${y},${z}`;
const solid = (heights: number[], depth: number) => {
  const S = new Set<string>();
  heights.forEach((h, x) => { for (let y = 0; y < depth; y++) for (let z = 0; z < h; z++) S.add(key(x, y, z)); });
  return S;
};
const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const paintedFaces = (S: Set<string>, x: number, y: number, z: number) => DIRS.filter(([a, b, c]) => !S.has(key(x + a, y + b, z + c))).length;
const H4 = [1, 2, 3, 4];
const S4 = solid(H4, 3);
const twoFace = (x: number, y: number, z: number) => paintedFaces(S4, x, y, z) === 2;

/** Side-view open sides of square (c, r), 1-based, for a profile. */
const openOf = (heights: number[], c: number, r: number) =>
  [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dr]) => {
    const cc = c + dx - 1, rr = r + dr;
    return !(cc >= 0 && cc < heights.length && rr >= 1 && rr <= heights[cc]);
  }).length;

// ---------- the 3-D staircase ----------
type CS = { c?: 'grey' | 'paint' | 'green' | 'blue' | 'pale'; o?: number };
const FACE = {
  grey: { t: '#f2f2f2', f: '#d9d9d9', l: '#bfbfbf' },
  paint: { t: '#d9d2ff', f: '#b8acff', l: '#9a89ff' },
  green: { t: '#8fe3ac', f: '#21c45d', l: '#169a47' },
  blue: { t: '#cfe0ff', f: '#9fc2ff', l: '#7aa8f5' },
  pale: { t: '#f3f1fc', f: '#e6e2f6', l: '#d8d3ee' },
};
const EDGE = 'rgba(51,51,51,0.45)';

type StairProps = {
  u: number; x0: number; y0: number; heights?: number[]; depth?: number;
  style?: (x: number, y: number, z: number) => CS;
  ex?: number; gap?: number; dy?: number; opacity?: number;
  rim?: { color: string; o: number } | null;
};
const projector = (u: number, x0: number, y0: number) => (x: number, y: number, z: number): [number, number] => [x0 + u * x - 0.5 * u * y, y0 - u * z - 0.4 * u * y];

const Stair: React.FC<StairProps> = ({ u, x0, y0, heights = H4, depth = 3, style = () => ({ c: 'grey' }), ex = 0, gap = 0.8, dy = 0, opacity = 1, rim = null }) => {
  const Sx = solid(heights, depth);
  const P0 = projector(u, x0, y0 + dy);
  const faces: React.ReactNode[] = [];
  const pts = (a: [number, number][]) => a.map((p) => p.join(',')).join(' ');
  for (let y = depth - 1; y >= 0; y--) {
    const sh = (y - 1) * gap * ex;
    const P = (x: number, yy: number, z: number) => P0(x, yy + sh, z);
    for (let x = heights.length - 1; x >= 0; x--) {
      for (let z = 0; z < heights[x]; z++) {
        const st = style(x, y, z);
        const col = FACE[st.c ?? 'grey'];
        const o = (st.o ?? 1) * opacity;
        const k = key(x, y, z);
        if (y === 0 || ex > 0.3) faces.push(<polygon key={`f${k}`} points={pts([P(x, y, z), P(x + 1, y, z), P(x + 1, y, z + 1), P(x, y, z + 1)])} fill={col.f} stroke={EDGE} strokeWidth={2} opacity={o} />);
        if (!Sx.has(key(x, y, z + 1))) faces.push(<polygon key={`t${k}`} points={pts([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)])} fill={col.t} stroke={EDGE} strokeWidth={2} opacity={o} />);
        if (!Sx.has(key(x - 1, y, z))) faces.push(<polygon key={`l${k}`} points={pts([P(x, y, z), P(x, y + 1, z), P(x, y + 1, z + 1), P(x, y, z + 1)])} fill={col.l} stroke={EDGE} strokeWidth={2} opacity={o} />);
      }
    }
  }
  const n = heights.length;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {faces}
      {rim && rim.o > 0 && (
        <g opacity={rim.o * opacity}>
          <polyline points={pts([P0(0, 0, 0), P0(n, 0, 0)])} stroke={rim.color} strokeWidth={10} strokeLinecap="round" fill="none" />
          <polyline points={pts([P0(0, 0, 0), P0(0, depth, 0)])} stroke={rim.color} strokeWidth={10} strokeLinecap="round" fill="none" />
        </g>
      )}
    </svg>
  );
};

/** One cube with per-face colours; `at` = (x, y, z) lattice corner in px of its front-bottom-left corner. */
const CubeIcon: React.FC<{ u: number; x: number; y: number; top?: string; front?: string; left?: string; opacity?: number; ring?: string }> = ({
  u, x, y, top = '#f2f2f2', front = '#d9d9d9', left = '#bfbfbf', opacity = 1, ring,
}) => {
  const P = projector(u, x, y);
  const pts = (a: [number, number][]) => a.map((p) => p.join(',')).join(' ');
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={1920} height={1080}>
      <polygon points={pts([P(0, 0, 0), P(0, 1, 0), P(0, 1, 1), P(0, 0, 1)])} fill={left} stroke={ring ?? EDGE} strokeWidth={ring ? 6 : 2} />
      <polygon points={pts([P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)])} fill={top} stroke={ring ?? EDGE} strokeWidth={ring ? 6 : 2} />
      <polygon points={pts([P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)])} fill={front} stroke={ring ?? EDGE} strokeWidth={ring ? 6 : 2} />
    </svg>
  );
};

// ---------- the side-view map ----------
type SqState = { open?: number; val?: string; valAt?: number; green?: number; glow?: number; color?: string };
const SideMap: React.FC<{ heights: number[]; cell: number; cx: number; yb: number; start: number; end?: number; sq?: Record<string, SqState>; edges?: boolean; numSize?: number }> = ({
  heights, cell, cx, yb, start, end = INF, sq: st = {}, edges = true, numSize = 64,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = heights.length;
  const left = cx - (n * cell) / 2;
  const cells: React.ReactNode[] = [];
  const lines: React.ReactNode[] = [];
  heights.forEach((h, ci) => {
    for (let r = 1; r <= h; r++) {
      const s = st[`${ci + 1},${r}`] ?? {};
      const x = left + ci * cell, y = yb - r * cell;
      const g = s.green !== undefined && f >= s.green;
      const glow = s.glow !== undefined && f >= s.glow ? 0.5 + 0.5 * Math.sin((f - s.glow) / 5) : 0;
      cells.push(
        <g key={`${ci},${r}`}>
          <rect x={x} y={y} width={cell} height={cell} fill={g ? 'rgba(33,196,93,0.28)' : '#fff'} stroke="#cfd4e2" strokeWidth={2} />
          {glow > 0 && <rect x={x + 4} y={y + 4} width={cell - 8} height={cell - 8} fill="none" stroke={C.amber} strokeWidth={8} opacity={glow} />}
          {s.val !== undefined && f >= (s.valAt ?? 0) && (
            <text x={x + cell / 2} y={y + cell / 2 + numSize * 0.36} fontSize={numSize} fontWeight={900} textAnchor="middle" fill={g ? OK : s.color ?? C.ink} transform={`translate(0 0)`} opacity={ease(f, s.valAt ?? 0, 8)}>{s.val}</text>
          )}
        </g>,
      );
      if (edges) {
        const nb = (dc: number, dr: number) => { const cc = ci + dc; const rr = r + dr; return cc >= 0 && cc < n && rr >= 1 && rr <= heights[cc]; };
        const sides: [boolean, number, number, number, number][] = [
          [nb(-1, 0), x, y, x, y + cell], [nb(1, 0), x + cell, y, x + cell, y + cell],
          [nb(0, 1), x, y, x + cell, y], [nb(0, -1), x, y + cell, x + cell, y + cell],
        ];
        sides.forEach(([glued, x1, y1, x2, y2], j) => {
          if (glued) return;
          const on = s.open !== undefined && f >= s.open;
          if (on) lines.push(<line key={`e${ci},${r},${j}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={VIO} strokeWidth={11} strokeLinecap="round" opacity={ease(f, s.open ?? 0, 8)} />);
        });
      }
    }
  });
  return <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }} width={1920} height={1080}>{cells}{lines}</svg>;
};

// ---------- building blocks ----------
const EqSplit: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 50, fontWeight: 800, color: C.ink }}>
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

const ColBadge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 34, top: y - 34, width: 68, height: 68, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: `5px solid ${VIO}`, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${pop(f, start)})` }}>{children}</div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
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
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

/** An arrow from (x1, y1) to (x2, y2) that draws itself. */
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string }> = ({ x1, y1, x2, y2, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 22;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <polygon points={`${ex},${ey} ${ex - h * Math.cos(a - 0.5)},${ey - h * Math.sin(a - 0.5)} ${ex - h * Math.cos(a + 0.5)},${ey - h * Math.sin(a + 0.5)}`} fill={color} opacity={p > 0.3 ? 1 : 0} />
    </svg>
  );
};

// ---------- question card and the five choices ----------
const CHOICES = [3, 8, 9, 11, 12];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A staircase is glued together from unit cubes. Seen from the side it has {mk(m1, 'columns of 1, 2, 3 and 4 cubes')}, and it is {mk(m2, '3 cubes wide')}. It is dipped in paint, so every outside face, {mk(m3, 'including the bottom')}, is painted. Then it is taken apart. How many cubes have paint on {mk(m4, 'exactly two faces')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; dim?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, dim = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: dim, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.1, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Dye the 11 two-face cubes green from frame `at`; others keep `base`. */
const greenFrom = (f: number, at0: number, base: CS): ((x: number, y: number, z: number) => CS) => (x, y, z) => (f >= at0 && twoFace(x, y, z) ? { c: 'green' } : base);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dipAt = wf(scene, 0, 'dips');
  const u = 110, x0 = 830, y0 = 740;
  const dy = interpolate(f, [dipAt, dipAt + 24, dipAt + 38, dipAt + 62], [0, 150, 150, 0], clamp);
  const painted = f >= dipAt + 31;
  const tray = ease(f, dipAt - 10, 10) * (1 - ease(f, dipAt + 74, 12));
  const trayL = x0 - 1.5 * u - 70, trayW = 5.5 * u + 140;
  const tag2 = wf(scene, 0, 'exactly two', 1);
  return (
    <>
      <Stair u={u} x0={x0} y0={y0} dy={dy} style={() => ({ c: painted ? 'paint' : 'grey' })} rim={painted ? { color: VIO, o: ease(f, dipAt + 62, 10) } : null} />
      {tray > 0.01 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: tray }} width={1920} height={1080}>
          <rect x={trayL} y={y0 - 14} width={trayW} height={190} rx={26} fill={VIO} opacity={0.93} />
          <rect x={trayL} y={y0 - 14} width={trayW} height={16} rx={8} fill="#a99bff" />
        </svg>
      )}
      <Chip x={1330} y={300} start={tag2} color={VIO} size={56}>exactly 2 faces?</Chip>
      <Label x={970} y={772} start={dipAt + 66} size={48} color={VIO} weight={900}>bottom: painted too</Label>
    </>
  );
};

// ---------- question ----------
const FIGQ = { u: 80, x0: 330, y0: 740 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colAt = sq(scene, 1, 'one two three four', 'columns');
  const wide = wf(scene, 2, 'three');
  const bottom = wf(scene, 2, 'bottom');
  const pulses = ['three', 'eight', 'nine', 'eleven', 'twelve'].map((w) => wf(scene, 3, w));
  const P = projector(FIGQ.u, FIGQ.x0, FIGQ.y0);
  const rimO = interpolate(f, [bottom - 4, bottom + 6, bottom + 40], [0, 1, 0.35], clamp);
  return (
    <>
      <Stair {...FIGQ} style={() => ({ c: 'paint' })} rim={{ color: VIO, o: Math.max(rimO, 0) }} />
      {H4.map((h, x) => {
        const [px, py] = P(x + 0.5, 0, h);
        return <ColBadge key={x} x={px} y={py - 40} start={colAt[x]}>{x + 1}</ColBadge>;
      })}
      <DepthBracket u={FIGQ.u} x0={FIGQ.x0} y0={FIGQ.y0} start={wide} />
      <Label x={330} y={776} start={bottom} size={48} color={VIO} weight={900}>bottom: painted too</Label>
      <QCard x={720} y={140} w={1160} m1={wf(scene, 1, 'columns')} m2={wide} m3={bottom} m4={wf(scene, 3, 'exactly two')} />
      <ChoiceRow x={720} y={690} pulses={pulses} />
    </>
  );
};
/** "3" along the receding left-bottom edge. */
const DepthBracket: React.FC<{ u: number; x0: number; y0: number; start: number; end?: number }> = ({ u, x0, y0, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const P = projector(u, x0, y0);
  const [ax, ay] = P(0, 0, 0), [bx, by] = P(0, 3, 0);
  const off = -36;
  const p = ease(f, start, 14);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: p * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
        <line x1={ax + off} y1={ay + 8} x2={bx + off} y2={by + 8} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
        <line x1={ax + off - 10} y1={ay + 8} x2={ax + off + 10} y2={ay + 8} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
        <line x1={bx + off - 10} y1={by + 8} x2={bx + off + 10} y2={by + 8} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <Label x={(ax + bx) / 2 + off - 42} y={(ay + by) / 2 - 26} start={start} end={end} size={52} color={C.amber} weight={900}>3</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (p: string, nth = 0) => wf(scene, 0, p, 0, 0, nth);
  const [a1, a2, a3, a4] = sq(scene, 0, 'one two three four');
  const ten = w('ten');
  const three2 = w('three', 1);
  const P = projector(130, 1190, 810);
  void P;
  const goal = wf(scene, 1, 'exactly two');
  return (
    <>
      <Stair u={80} x0={330} y0={740} style={() => ({ c: 'paint' })} />
      <EqSplit x={800} y={170} parts={[['1', a1], ['+ \\,2', a2], ['+ \\,3', a3], ['+ \\,4', a4], ['= \\,10', ten]]} size={64} />
      <EqSplit x={800} y={290} parts={[['10 \\times 3', three2], ['= \\,30', wf(scene, 0, 'thirty')], ['\\text{cubes}', wf(scene, 0, 'cubes in')]]} size={64} lastColor={C.ink} />
      <Win from={at(scene, 1)}>
        <CubeIcon u={150} x={930} y={780} top="#9a89ff" front="#d9d9d9" left="#d9d9d9" />
        <CubeIcon u={150} x={1080} y={780} top="#d9d9d9" front="#bfbfbf" left="#bfbfbf" />
        <Label x={880} y={500} start={wf(scene, 1, 'only if')} size={48} color={VIO} weight={900} center={false}>open: painted</Label>
        <Label x={1270} y={690} start={wf(scene, 1, 'glued')} size={48} color={C.muted} weight={900} center={false}>glued: no paint</Label>
        <Chip x={800} y={410} start={goal} color={VIO}>exactly 2 painted faces</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} />
    <ChoiceRow x={60} y={690} />
    <Countdown scene={scene} seconds={5} x={1610} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: slices ----------
const EXF = { u: 70, x0: 760, y0: 690 };
const Slices: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const split = wf(scene, 0, 'three slices');
  const ex = ease(f, split, 26);
  const P = projector(EXF.u, EXF.x0, EXF.y0);
  const gap = 5;
  const anchor = (s: number): [number, number] => P(4, s + (s - 1) * gap * ex, 3.5);
  const names = ['front', 'middle', 'back'];
  const ns = sq(scene, 0, 'front middle back', 'slices');
  const ten = sq(scene, 1, 'ten', 'shape')[0];
  const twins = wf(scene, 1, 'front and back');
  return (
    <>
      <Stair {...EXF} ex={ex} gap={gap} style={(x, y) => (y === 1 ? { c: 'blue' } : { c: 'paint' })} />
      {names.map((n, s) => {
        const [ax, ay] = anchor(s);
        return (
          <div key={n}>
            <Arrow x1={ax + 120} y1={ay} x2={ax + 14} y2={ay} start={ns[s]} color={C.muted} />
            <Label x={ax + 140} y={ay - 30} start={ns[s]} center={false} size={56} weight={900}>{n}</Label>
            <Label x={ax + 400} y={ay - 26} start={ten} center={false} size={48} weight={900} color={VIO}>10 cubes</Label>
          </div>
        );
      })}
      <Chip x={1200} y={303} start={twins} color={OK} soft size={48}>front = back</Chip>
      <SlicesCut f={f} start={split - 6} />
    </>
  );
};
const SlicesCut: React.FC<{ f: number; start: number }> = ({ f, start }) => {
  const p = ease(f, start, 14);
  if (p <= 0 || f > start + 40) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, start + 20, 16) }} width={1920} height={1080}>
      <line x1={420 + 300 * (1 - p)} y1={200 + 120 * (1 - p)} x2={470 + 520 * p * 0.6} y2={260 + 360 * p * 0.4} stroke={C.muted} strokeWidth={8} strokeDasharray="14 12" />
    </svg>
  );
};

// ---------- solution 1: middle slice ----------
const MF = { u: 70, x0: 300, y0: 720 };
const MAP = { heights: H4, cell: 110, cx: 1300, yb: 740 };
const midStyle = (f: number, greens: Record<string, number>) => (x: number, y: number, z: number): CS => {
  if (y !== 1) return { c: 'pale', o: y === 0 ? 0.3 : 0.6 };
  const g = greens[`${x},${z}`];
  return g !== undefined && f >= g ? { c: 'green' } : { c: 'paint' };
};
const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ex = ease(f, 0, 20);
  const L = (i: number) => at(scene, i);
  // line 3..9: each square's open sides and number, keyed to the words
  const sqs: Record<string, SqState> = {
    '1,1': { open: wf(scene, 3, 'left'), val: '3', valAt: lw(scene, 3) },
    '2,1': { open: wf(scene, 4, 'only the bottom'), val: '1', valAt: wf(scene, 4, 'one each') },
    '3,1': { open: wf(scene, 4, 'only the bottom'), val: '1', valAt: wf(scene, 4, 'one each') },
    '4,1': { open: wf(scene, 5, 'right'), val: '2', valAt: lw(scene, 5), green: lw(scene, 5) },
    '2,2': { open: wf(scene, 6, 'left and top'), val: '2', valAt: wf(scene, 6, 'two'), green: wf(scene, 6, 'two') },
    '3,2': { val: '0', valAt: lw(scene, 6) },
    '4,2': { open: wf(scene, 7, 'right side'), val: '1', valAt: lw(scene, 7) },
    '3,3': { open: wf(scene, 8, 'left and top'), val: '2', valAt: wf(scene, 8, 'two'), green: wf(scene, 8, 'two') },
    '4,3': { open: wf(scene, 8, 'just the right'), val: '1', valAt: lw(scene, 8) },
    '4,4': { open: wf(scene, 9, 'left'), val: '3', valAt: lw(scene, 9) },
  };
  const tally = wf(scene, 10, 'three');
  const pulse = (k: string) => (f >= tally ? { ...sqs[k], glow: tally } : sqs[k]);
  const sqf: Record<string, SqState> = { ...sqs, '4,1': pulse('4,1'), '2,2': pulse('2,2'), '3,3': pulse('3,3') };
  const greens: Record<string, number> = { '3,0': lw(scene, 5), '1,1': wf(scene, 6, 'two'), '2,2': wf(scene, 8, 'two') };
  const P = projector(MF.u, MF.x0, MF.y0);
  const gap = 2;
  const sA = (s: number): [number, number] => P(4, s + 0.5 + (s - 1) * gap * ex, 1.2);
  const mapAt = wf(scene, 2, 'side view');
  return (
    <>
      <Stair {...MF} ex={ex} gap={gap} style={midStyle(f, greens)} />
      <Chip x={60} y={140} start={0} color={VIO} soft>middle slice</Chip>
      {/* L1: arrows from the front and back slices into the middle one */}
      <Arrow x1={sA(0)[0] + 0.15 * (sA(1)[0] - sA(0)[0])} y1={sA(0)[1] + 0.15 * (sA(1)[1] - sA(0)[1])} x2={sA(0)[0] + 0.85 * (sA(1)[0] - sA(0)[0])} y2={sA(0)[1] + 0.85 * (sA(1)[1] - sA(0)[1])} start={wf(scene, 0, 'in front')} end={L(2)} color={VIO} />
      <Arrow x1={sA(2)[0] + 0.15 * (sA(1)[0] - sA(2)[0])} y1={sA(2)[1] + 0.15 * (sA(1)[1] - sA(2)[1])} x2={sA(2)[0] + 0.85 * (sA(1)[0] - sA(2)[0])} y2={sA(2)[1] + 0.85 * (sA(1)[1] - sA(2)[1])} start={wf(scene, 0, 'behind')} end={L(2)} color={VIO} />
      {/* L2: one cube, front and back glued (clean) */}
      <Win from={L(1)} to={mapAt}>
        <CubeIcon u={170} x={1180} y={640} top="#d9d2ff" front="#d9d9d9" left="#d9d2ff" />
        <Label x={1090} y={240} start={L(1) + 6} center={false} size={48} color={C.muted} weight={900}>front + back: glued</Label>
        <Label x={1090} y={305} start={wf(scene, 1, 'clean')} center={false} size={48} color={OK} weight={900}>so they stay clean</Label>
        <Label x={1090} y={700} start={wf(scene, 1, 'left')} center={false} size={48} color={VIO} weight={900}>left, right, top, bottom: open</Label>
      </Win>
      <SideMap {...MAP} start={mapAt} sq={sqf} />
      <Label x={1300} y={770} start={wf(scene, 2, 'open means')} size={48} color={VIO} weight={900}>thick purple edge = open = paint</Label>
      <Chip x={1450} y={170} start={tally} color={OK} size={56}>middle: 3</Chip>
    </>
  );
};

// ---------- solution 1: front and back slices ----------
const Outer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const four = wf(scene, 3, 'four', 0, 0, 0);
  const g4 = wf(scene, 3, 'four');
  const g5 = lw(scene, 4);
  const onesAt = wf(scene, 2, 'one open side');
  const goalAt = wf(scene, 2, 'exactly two');
  const frontGreen = new Set(['1,0,1', '2,0,1', '3,0,2', '3,0,3']);
  void four;
  const st = (x: number, y: number, z: number): CS => {
    const k = `${x},${y},${z}`;
    if (y === 0) return f >= g4 && twoFace(x, y, z) ? { c: 'green' } : { c: 'paint' };
    if (y === 2) return f >= g5 && twoFace(x, y, z) ? { c: 'green' } : f >= L(4) ? { c: 'paint' } : { c: 'pale' };
    void frontGreen; void k;
    return { c: 'pale' };
  };
  const ones = ['2,1', '3,1', '4,2', '4,3'];
  const sqs: Record<string, SqState> = {};
  [['1,1', '3'], ['2,1', '1'], ['3,1', '1'], ['4,1', '2'], ['2,2', '2'], ['3,2', '0'], ['4,2', '1'], ['3,3', '2'], ['4,3', '1'], ['4,4', '3']].forEach(([k, v]) => {
    const [c, r] = k.split(',').map(Number);
    const one = ones.includes(k);
    sqs[k] = { val: v, valAt: 0, open: 0, glow: one && f >= onesAt && f < g4 ? onesAt : undefined, green: one ? g4 : undefined };
    void c; void r;
  });
  return (
    <>
      <Stair {...MF} ex={1} gap={2} style={st} />
      <Chip x={60} y={140} start={0} color={VIO} soft>front slice</Chip>
      <SideMap {...MAP} start={0} sq={sqs} />
      <Win from={0} to={L(1)}>
        <CubeIcon u={130} x={1020} y={440} top="#d9d9d9" front="#b8acff" left="#d9d9d9" />
      </Win>
      <Label x={1300} y={770} start={wf(scene, 1, 'plus one')} size={52} color={VIO} weight={900}>front slice = map + 1</Label>
      <Label x={1560} y={300} start={wf(scene, 1, 'front face')} size={48} color={VIO} weight={900} center={false}>+1 front face</Label>
      <Chip x={1560} y={380} start={goalAt} color={C.ink} soft>2 = 1 + 1</Chip>
      <Chip x={1560} y={470} start={g4} color={OK} size={52}>front: 4</Chip>
      <Chip x={1560} y={560} start={g5} color={OK} size={52}>back: 4</Chip>
    </>
  );
};

// ---------- solution 1: total ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [a, b, c] = sq(scene, 0, 'three four four', 'slices');
  const eleven = wf(scene, 1, 'eleven');
  const end = lineEnd(scene, 1);
  const gp = ease(f, eleven, 10);
  return (
    <>
      <Stair {...MF} y0={640} ex={1} gap={2} style={(x, y, z) => greenFrom(f, eleven, { c: 'pale', o: y === 0 ? 0.35 : 1 })(x, y, z)} />
      <EqSplit x={900} y={250} parts={[['3', a], ['+ \\,4', b], ['+ \\,4', c]]} size={84} />
      <Win from={eleven}>
        <EqSplit x={900} y={400} parts={[['= \\,11', eleven]]} size={104} lastColor={OK} />
        <Confetti x={1500} y={330} start={end} seed={11} />
        <Badge x={1560} y={360} value="11" start={end} />
      </Win>
      <div style={{ position: 'absolute', inset: 0, opacity: gp }} />
      <ChoiceRow x={560} y={770} greenAt={eleven} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count the glue ----------
const NB: Record<string, string> = { '1,1': '1', '2,1': '3', '3,1': '3', '4,1': '2', '2,2': '2', '3,2': '4', '4,2': '3', '3,3': '2', '4,3': '3', '4,4': '1' };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const [six, two0, four0] = sq(scene, 0, 'six two four');
  const sweep = wf(scene, 3, 'write');
  const twosAt = wf(scene, 3, 'two neighbors');
  const threesAt = wf(scene, 3, 'three', 0, 0, 1);
  const order = Object.keys(NB);
  const sqs: Record<string, SqState> = {};
  order.forEach((k, i) => {
    const v = NB[k];
    sqs[k] = { val: v, valAt: sweep + 8 + i * 3, green: v === '2' ? twosAt : undefined, color: v === '3' && f >= threesAt ? VIO : C.ink, glow: v === '3' && f >= threesAt && f < L(4) ? threesAt : undefined };
  });
  const [t3, t4, t4b, t11] = [wf(scene, 4, 'three'), wf(scene, 4, 'four'), wf(scene, 4, 'each'), wf(scene, 4, 'eleven')];
  return (
    <>
      <SideMap {...MAP} cx={1480} start={L(1)} sq={sqs} edges={false} />
      <Win from={0} to={L(5)}>
        <CubeIcon u={90} x={110} y={330} />
        <EqSplit x={330} y={180} parts={[['6', six], ['- \\,2', two0], ['= \\,4', four0], [<span key="g" style={{ fontSize: 48, fontWeight: 900 }}>glued</span>, four0]]} size={64} />
        <Label x={70} y={340} start={L(1)} center={false} size={48} weight={900} color={VIO}>middle cube</Label>
        <EqSplit x={540} y={332} parts={[['2 + 2 = 4', wf(scene, 1, 'two more')]]} size={64} />
        <Label x={70} y={470} start={L(2)} center={false} size={48} weight={900} color={VIO}>front or back cube</Label>
        <EqSplit x={540} y={462} parts={[['1 + 3 = 4', wf(scene, 2, 'three')]]} size={64} />
        <EqSplit x={110} y={670} parts={[['3', t3], ['+ \\,4', t4], ['+ \\,4', t4b], ['= \\,11', t11]]} size={72} lastColor={OK} />
      </Win>
      <Win from={wf(scene, 5, 'when')}>
        <Label x={90} y={250} start={0} center={false} w={1000} size={56} weight={900} color={VIO}>When to use it: matching slices, so one side view does all the work</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
type TrapCard = { x: number; y: number; letter: string; val: string; line: number };
const TRAPS: TrapCard[] = [
  { x: 60, y: 130, letter: 'A', val: '3', line: 0 },
  { x: 980, y: 130, letter: 'B', val: '8', line: 1 },
  { x: 60, y: 490, letter: 'C', val: '9', line: 2 },
  { x: 980, y: 490, letter: 'E', val: '12', line: 3 },
];
const CARD_W = 880, CARD_H = 340;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const dimOf = (c: TrapCard) => {
    const cur = f >= L(4) ? 3 : [0, 1, 2, 3, 4].filter((i) => f >= L(i)).pop() ?? 0;
    const voiced = cur === 4 ? 3 : cur;
    return voiced === c.line ? 1 : 0.5;
  };
  const MS = { u: 44 };
  const stA = (x: number, y: number, z: number): CS => ({ c: 'paint', o: y === 1 || f >= wf(scene, 0, 'front') ? (y === 1 ? 1 : 0.9) : 0 });
  void stA;
  const forgot = wf(scene, 0, 'front and back');
  const stairA = (x: number, y: number, z: number): CS => (y === 1 ? { c: 'paint' } : { c: 'grey', o: f >= forgot ? 0.85 : 0 });
  const dry = wf(scene, 2, 'bottom stayed dry');
  const wet = wf(scene, 2, 'but');
  const rimC = f >= wet ? VIO : '#9aa3b5';
  const e5 = L(4);
  void MS;
  return (
    <>
      {TRAPS.map((c) => {
        const start = L(c.line);
        const o = f >= start ? dimOf(c) : 0;
        return (
          <div key={c.letter} style={{ opacity: o }}>
            <div style={{ position: 'absolute', left: c.x, top: c.y, width: CARD_W, height: CARD_H, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
          </div>
        );
      })}
      {/* A */}
      <Label x={90} y={146} start={L(0)} center={false} size={56} color={RED} weight={900}>A  3</Label>
      <Win from={L(0)}><Stair u={46} x0={185} y0={445} style={stairA} opacity={f >= L(1) ? 0.5 : 1} /></Win>
      <Label x={430} y={300} start={forgot} center={false} size={48} color={RED} weight={900}>forgot these!</Label>
      <Label x={430} y={225} start={wf(scene, 0, 'middle slice')} center={false} size={48} weight={800}>middle slice only</Label>
      {/* B */}
      <Label x={1010} y={146} start={L(1)} center={false} size={56} color={RED} weight={900}>B  8</Label>
      <EqSplit x={1010} y={260} parts={[['4', wf(scene, 1, 'four')], ['+ \\,4', wf(scene, 1, 'each', 0, -6)], ['= \\,8', wf(scene, 1, 'each', 0, 6)]]} size={64} />
      <Label x={1010} y={380} start={wf(scene, 1, 'skip')} center={false} size={48} color={RED} weight={900}>middle slice: skipped!</Label>
      {/* C */}
      <Label x={90} y={506} start={L(2)} center={false} size={56} color={RED} weight={900}>C  9</Label>
      <Win from={L(2)}><Stair u={46} x0={185} y0={805} rim={{ color: rimC, o: 1 }} style={() => ({ c: 'paint' })} /></Win>
      <Label x={430} y={600} start={dry} center={false} size={48} weight={800}>bottom stays dry</Label>
      <Label x={430} y={670} start={wet} center={false} size={48} color={VIO} weight={900}>it was dipped too!</Label>
      <Strike x={90} y={540} w={170} start={wet + 20} />
      {/* E */}
      <Label x={1010} y={506} start={L(3)} center={false} size={56} color={RED} weight={900}>E  12</Label>
      <EqSplit x={1010} y={600} parts={[['11 + 1', wf(scene, 3, 'twelve')], ['= \\,12', wf(scene, 3, 'twelve')]]} size={64} />
      <Chip x={1010} y={700} start={wf(scene, 3, 'top')} color={RED} soft>top cube: 2?</Chip>
      <Win from={e5}>
        <div style={{ position: 'absolute', left: 1500, top: 560, width: 300, height: 260, background: '#fff', zIndex: 1 }} />
        <svg style={{ position: 'absolute', left: 0, top: 0, zIndex: 2 }} width={1920} height={1080}>
          <rect x={1560} y={600} width={150} height={150} fill="#fff" stroke="#cfd4e2" strokeWidth={3} />
          <line x1={1560} y1={600} x2={1560} y2={750} stroke={VIO} strokeWidth={11} strokeLinecap="round" />
          <line x1={1560} y1={600} x2={1710} y2={600} stroke={VIO} strokeWidth={11} strokeLinecap="round" />
          <line x1={1710} y1={600} x2={1710} y2={750} stroke={VIO} strokeWidth={11} strokeLinecap="round" />
          <text x={1635} y={702} fontSize={80} fontWeight={900} textAnchor="middle" fill={C.ink}>3</text>
        </svg>
        <Label x={1635} y={770} start={wf(scene, 4, 'three')} size={48} color={RED} weight={900}>3, not 2</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VF = { u: 95, x0: 760, y0: 790 };
const H5 = [1, 2, 3, 4, 5];
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nums = sq(scene, 0, 'one two three four five', 'columns');
  const wide = wf(scene, 0, 'three', 0, 0, 1);
  const dipAt = wf(scene, 1, 'dipped');
  const u = VF.u;
  const dy = interpolate(f, [dipAt, dipAt + 24, dipAt + 38, dipAt + 62], [0, 140, 140, 0], clamp);
  const painted = f >= dipAt + 31;
  const tray = ease(f, dipAt - 10, 10) * (1 - ease(f, dipAt + 74, 12));
  const P = projector(u, VF.x0, VF.y0);
  const trayL = VF.x0 - 1.5 * u - 60;
  return (
    <>
      <Stair {...VF} heights={H5} dy={dy} style={() => ({ c: painted ? 'paint' : 'grey' })} rim={painted ? { color: VIO, o: ease(f, dipAt + 62, 10) } : null} />
      {tray > 0.01 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: tray }} width={1920} height={1080}>
          <rect x={trayL} y={VF.y0 - 14} width={6.5 * u + 120} height={190} rx={26} fill={VIO} opacity={0.93} />
          <rect x={trayL} y={VF.y0 - 14} width={6.5 * u + 120} height={16} rx={8} fill="#a99bff" />
        </svg>
      )}
      {H5.map((h, x) => {
        const [px, py] = P(x + 0.5, 0, h);
        return <ColBadge key={x} x={px} y={py - 40} start={nums[x]}>{x + 1}</ColBadge>;
      })}
      <DepthBracket u={u} x0={VF.x0} y0={VF.y0} start={wide} />
      <Chip x={50} y={260} start={wf(scene, 1, 'exactly two')} color={VIO} size={48}>exactly 2 painted faces?</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stair u={95} x0={300} y0={790} heights={H5} style={() => ({ c: 'paint' })} rim={{ color: VIO, o: 1 }} />
      <div style={{ position: 'absolute', left: 800, top: 150, width: 600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
        Columns of 1, 2, 3, 4 and 5 cubes, 3 wide, dipped in paint, bottom too. How many cubes have exactly 2 painted faces?
      </div>
      <Countdown scene={scene} seconds={5} x={1660} y={640} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VMAP = { heights: H5, cell: 90, cx: 700, yb: 770 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [c2, c3, c4] = sq(scene, 0, 'two three four', 'columns');
  const m3 = wf(scene, 0, 'three cubes');
  const m4 = wf(scene, 1, 'four');
  const [six0, six1] = [wf(scene, 2, 'six'), wf(scene, 2, 'three')];
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const sqs: Record<string, SqState> = {
    '2,2': { open: c2, val: '2', valAt: c2 + 4, green: c2 + 4 },
    '3,3': { open: c3, val: '2', valAt: c3 + 4, green: c3 + 4 },
    '4,4': { open: c4, val: '2', valAt: c4 + 4, green: c4 + 4 },
    '1,1': { open: m3, val: '3', valAt: m3 },
    '5,5': { open: m3, val: '3', valAt: m3 },
    '5,1': { open: wf(scene, 1, 'right'), val: '2', valAt: wf(scene, 1, 'right') + 6, green: wf(scene, 1, 'right') + 6 },
  };
  ['2,1', '3,1', '4,1', '5,2', '5,3', '5,4'].forEach((k, i) => {
    sqs[k] = { open: six1 + i * 6, val: '1', valAt: six1 + 6 + i * 6, green: six1 + 6 + i * 6 };
  });
  const [s4a, s6a, s6b] = sq(scene, 3, 'four six six');
  void six0;
  return (
    <>
      <SideMap {...VMAP} start={0} sq={sqs} />
      <Label x={700} y={790} start={wf(scene, 0, 'columns')} size={48} color={C.muted} weight={800}>columns 1 to 5</Label>
      <Chip x={1260} y={180} start={wf(scene, 0, 'three cubes')} end={L(1)} color={OK} size={52}>middle: 3</Chip>
      <Chip x={1260} y={180} start={m4} color={OK} size={52}>middle: 4</Chip>
      <Chip x={1260} y={270} start={wf(scene, 2, 'six each')} color={OK} size={52}>6 each</Chip>
      <EqSplit x={1260} y={420} parts={[['4', s4a], ['+ \\,6', s6a], ['+ \\,6', s6b]]} size={84} />
      <Win from={L(4)}>
        <Confetti x={1560} y={660} start={end} seed={16} />
        <Badge x={1560} y={660} value="16" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wf(scene, 0, 'slice the shape')} end={L2} size={64} weight={900}>Slice the shape.</Label>
      <Label x={960} y={340} start={wf(scene, 0, 'mark each')} end={L2} size={56} weight={800} color={VIO}>Mark each cube&apos;s open sides on one side view.</Label>
      <Label x={960} y={260} start={wf(scene, 1, 'middle cubes')} end={L3 + 400} size={60} weight={900} color={GRN}>Middle cubes: the side view&apos;s count</Label>
      <Label x={960} y={380} start={wf(scene, 1, 'outer cubes')} end={L3 + 400} size={60} weight={900} color={VIO}>Outer cubes: +1 (front or back face)</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy painting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-slices': Slices,
  'sol1-middle': Middle,
  'sol1-outer': Outer,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the painted staircase with one cube pulled out. No answer, no counts, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Pull It', <span key="u" style={{ color: VIO }}>Apart?</span>]}>
    <div style={{ position: 'relative', width: 620, height: 620 }}>
      <Stair u={96} x0={180} y0={600} style={(x, y, z) => ({ c: 'paint', o: x === 1 && z === 1 ? 0 : 1 })} rim={{ color: VIO, o: 1 }} />
      <CubeIcon u={110} x={110} y={270} top="#9a89ff" front="#d9d9d9" left="#9a89ff" ring="#333333" />
      <div style={{ position: 'absolute', left: 110, top: 175, width: 110, textAlign: 'center', fontSize: 84, fontWeight: 900, color: C.ink, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
