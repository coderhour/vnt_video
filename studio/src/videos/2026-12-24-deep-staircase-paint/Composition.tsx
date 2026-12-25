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

export const SLUG = '2026-12-24-deep-staircase-paint';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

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

// ---------- the maths (same as verify.py): x = column from the left (tall one first), y = slice (0 front), z = row ----------
const key = (x: number, y: number, z: number) => `${x},${y},${z}`;
const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const H4 = [4, 3, 2, 1];
const H5 = [5, 4, 3, 2, 1];
const solid = (heights: number[], depth: number) => {
  const S = new Set<string>();
  heights.forEach((h, x) => { for (let y = 0; y < depth; y++) for (let z = 0; z < h; z++) S.add(key(x, y, z)); });
  return S;
};
const S4 = solid(H4, 2);
const twoFace = (x: number, y: number, z: number) => DIRS.filter(([a, b, c]) => !S4.has(key(x + a, y + b, z + c))).length === 2;

/** Open sides of side-view square (c, r), 1-based. */
const openOf = (heights: number[], c: number, r: number) =>
  [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dr]) => {
    const cc = c + dx - 1, rr = r + dr;
    return !(cc >= 0 && cc < heights.length && rr >= 1 && rr <= heights[cc]);
  }).length;
const squares = (heights: number[]) => heights.flatMap((h, ci) => Array.from({ length: h }, (_, i) => [ci + 1, i + 1] as [number, number]));

// ---------- the 3-D staircase (depth recedes up and to the right) ----------
type CS = { c?: 'grey' | 'paint' | 'green' | 'pale' | 'ghost'; o?: number };
const FACE = {
  grey: { t: '#f2f2f2', f: '#d9d9d9', l: '#bfbfbf' },
  paint: { t: '#d9d2ff', f: '#b8acff', l: '#9a89ff' },
  green: { t: '#8fe3ac', f: '#21c45d', l: '#169a47' },
  pale: { t: '#f3f1fc', f: '#e6e2f6', l: '#d8d3ee' },
  ghost: { t: '#ffd6d6', f: '#ffb3b3', l: '#f79999' },
};
const EDGE = 'rgba(51,51,51,0.45)';
const pts = (a: [number, number][]) => a.map((p) => p.join(',')).join(' ');
/** (x0, y0) = front-bottom-left corner of the whole figure. */
const projector = (u: number, x0: number, y0: number) => (x: number, y: number, z: number): [number, number] => [x0 + u * x + 0.5 * u * y, y0 - u * z - 0.4 * u * y];

type StairProps = {
  u: number; x0: number; y0: number; heights?: number[]; depth?: number;
  style?: (x: number, y: number, z: number) => CS;
  ex?: number; gap?: number; opacity?: number; hole?: string;
  move?: (x: number, y: number, z: number) => [number, number];
  rim?: { color: string; o: number } | null;
};
// every cube draws its front, top and right face, back to front, so moved or removed cubes need no special cases
const Stair: React.FC<StairProps> = ({ u, x0, y0, heights = H4, depth = 2, style = () => ({ c: 'grey' }), ex = 0, gap = 8, opacity = 1, hole, move, rim = null }) => {
  const P0 = projector(u, x0, y0);
  const faces: React.ReactNode[] = [];
  for (let y = depth - 1; y >= 0; y--) {
    const sh = (y - 0.5) * gap * ex;
    for (let x = 0; x < heights.length; x++) {
      for (let z = 0; z < heights[x]; z++) {
        const k = key(x, y, z);
        if (k === hole) continue;
        const st = style(x, y, z);
        const col = FACE[st.c ?? 'grey'];
        const [mx, my] = move ? move(x, y, z) : [0, 0];
        const P = (xx: number, yy: number, zz: number): [number, number] => { const [a, b] = P0(xx, yy + sh, zz); return [a + mx, b + my]; };
        faces.push(
          <g key={k} opacity={(st.o ?? 1) * opacity} stroke={EDGE} strokeWidth={2}>
            <polygon points={pts([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)])} fill={col.t} />
            <polygon points={pts([P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)])} fill={col.l} />
            <polygon points={pts([P(x, y, z), P(x + 1, y, z), P(x + 1, y, z + 1), P(x, y, z + 1)])} fill={col.f} />
          </g>,
        );
      }
    }
  }
  const n = heights.length;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {faces}
      {rim && rim.o > 0 && <polyline points={pts([P0(0, 0, 0), P0(n, 0, 0), P0(n, depth, 0)])} stroke={rim.color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={rim.o * opacity} />}
    </svg>
  );
};

/** One cube: (x, y) = its front-bottom-left corner in px. */
const CubeIcon: React.FC<{ u: number; x: number; y: number; top?: string; front?: string; side?: string; opacity?: number; ring?: string }> = ({
  u, x, y, top = '#f2f2f2', front = '#d9d9d9', side = '#bfbfbf', opacity = 1, ring,
}) => {
  const P = projector(u, x, y);
  const s = { stroke: ring ?? EDGE, strokeWidth: ring ? 6 : 2, strokeLinejoin: 'round' as const };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={1920} height={1080}>
      <polygon points={pts([P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)])} fill={top} {...s} />
      <polygon points={pts([P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)])} fill={side} {...s} />
      <polygon points={pts([P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)])} fill={front} {...s} />
    </svg>
  );
};

// ---------- the side-view map ----------
type SqState = { open?: number; val?: string; valAt?: number; green?: number; glow?: number; glowEnd?: number; color?: string; fill?: string };
type MapProps = { heights: number[]; cell: number; cx: number; yb: number; start: number; end?: number; sq?: Record<string, SqState>; edges?: boolean; numSize?: number; rim?: string };
const SideMap: React.FC<MapProps> = ({ heights, cell, cx, yb, start, end = INF, sq: st = {}, edges = true, numSize = 64, rim }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = heights.length;
  const left = cx - (n * cell) / 2;
  const cells: React.ReactNode[] = [];
  const lines: React.ReactNode[] = [];
  squares(heights).forEach(([c, r]) => {
    const s = st[`${c},${r}`] ?? {};
    const x = left + (c - 1) * cell, y = yb - r * cell;
    const g = s.green !== undefined && f >= s.green;
    const glow = s.glow !== undefined && f >= s.glow && f < (s.glowEnd ?? INF) ? 0.55 + 0.45 * Math.sin((f - s.glow) / 5) : 0;
    cells.push(
      <g key={`${c},${r}`}>
        <rect x={x} y={y} width={cell} height={cell} fill={g ? '#c2efd1' : s.fill ?? '#fff'} stroke="#cfd4e2" strokeWidth={2} />
        {glow > 0 && <rect x={x + 8} y={y + 8} width={cell - 16} height={cell - 16} fill="none" stroke={C.amber} strokeWidth={8} opacity={glow} />}
        {s.val !== undefined && f >= (s.valAt ?? 0) && (
          <text x={x + cell / 2} y={y + cell / 2 + numSize * 0.36} fontSize={numSize} fontWeight={900} textAnchor="middle" fill={s.color ?? C.ink} opacity={ease(f, s.valAt ?? 0, 8)}>{s.val}</text>
        )}
      </g>,
    );
    if (edges && s.open !== undefined && f >= s.open) {
      const nb = (dc: number, dr: number) => { const cc = c - 1 + dc, rr = r + dr; return cc >= 0 && cc < n && rr >= 1 && rr <= heights[cc]; };
      const sides: [boolean, number, number, number, number][] = [
        [nb(-1, 0), x, y, x, y + cell], [nb(1, 0), x + cell, y, x + cell, y + cell],
        [nb(0, 1), x, y, x + cell, y], [nb(0, -1), x, y + cell, x + cell, y + cell],
      ];
      sides.forEach(([glued, x1, y1, x2, y2], j) => {
        if (!glued) lines.push(<line key={`e${c},${r},${j}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={VIO} strokeWidth={11} strokeLinecap="round" opacity={ease(f, s.open ?? 0, 8)} />);
      });
    }
  });
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }} width={1920} height={1080}>
      {cells}{lines}
      {rim && <line x1={left} y1={yb} x2={left + n * cell} y2={yb} stroke={rim} strokeWidth={14} strokeLinecap="round" />}
    </svg>
  );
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

// ---------- question card and the five choices ----------
const CHOICES = [4, 6, 8, 10, 12];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      The staircase shown is made of 20 unit cubes. Its {mk(m1, 'columns are 4, 3, 2 and 1')} cubes tall, and it is {mk(m2, '2 cubes deep')}. The whole outside, {mk(m3, 'including the bottom')}, is painted. Then the cubes are pulled apart. How many of the unit cubes have {mk(m4, 'exactly two painted faces')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number }> = ({ x, y, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.1, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Depth label along the lower right edge of the figure. */
const DepthBracket: React.FC<{ u: number; x0: number; y0: number; cols: number; start: number }> = ({ u, x0, y0, cols, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const P = projector(u, x0, y0);
  const [ax, ay] = P(cols, 0, 0), [bx, by] = P(cols, 2, 0);
  const off = 26;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 14) }} width={1920} height={1080}>
        <line x1={ax + off} y1={ay + 8} x2={bx + off} y2={by + 8} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
        <line x1={ax + off - 10} y1={ay + 8} x2={ax + off + 10} y2={ay + 8} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
        <line x1={bx + off - 10} y1={by + 8} x2={bx + off + 10} y2={by + 8} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <Label x={(ax + bx) / 2 + off + 58} y={(ay + by) / 2 - 4} start={start} size={56} color={C.amber} weight={900}>2</Label>
    </>
  );
};
const ColBadges: React.FC<{ u: number; x0: number; y0: number; heights: number[]; starts: number[] }> = ({ u, x0, y0, heights, starts }) => (
  <>
    {heights.map((h, x) => {
      const [px, py] = projector(u, x0, y0)(x + 0.5, 0, h);
      return <ColBadge key={x} x={px} y={py - 40} start={starts[x]}>{h}</ColBadge>;
    })}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const paintAt = wf(scene, 0, 'paint');
  const pull = wf(scene, 0, 'pull');
  const wash = ease(f, paintAt + 8, 26);
  const apart = interpolate(f, [pull, pull + 16, pull + 34, pull + 52], [0, 1, 1, 0], clamp);
  const u = 115, x0 = 560, y0 = 740;
  const move = (x: number, y: number, z: number): [number, number] => {
    if (x === 0 && z === 3) return [-70 * apart, -40 * apart];
    if (x === 1 && z === 2) return [20 * apart, -80 * apart];
    if (x === 3) return [110 * apart, 0];
    return [0, 0];
  };
  return (
    <>
      <Stair u={u} x0={x0} y0={y0} move={move} />
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${1920 - (x0 - 90 + wash * 900)}px 0 0)` }}>
        {wash > 0 && <Stair u={u} x0={x0} y0={y0} move={move} style={() => ({ c: 'paint' })} />}
      </div>
      <Chip x={1330} y={330} start={wf(scene, 0, 'how many')} color={VIO} size={56}>2 painted faces?</Chip>
    </>
  );
};

// ---------- question ----------
const FIGQ = { u: 100, x0: 80, y0: 740 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colAt = sq(scene, 1, 'four three two one', 'columns');
  const deep = wf(scene, 2, 'two cubes deep');
  const bottom = wf(scene, 2, 'bottom');
  const pulses = sq(scene, 3, 'four six eight ten twelve', 'faces');
  const rimO = interpolate(f, [bottom - 4, bottom + 6], [0, 1], clamp);
  return (
    <>
      <Stair {...FIGQ} style={() => ({ c: 'paint' })} rim={{ color: VIO, o: rimO }} />
      <ColBadges {...FIGQ} heights={H4} starts={colAt} />
      <DepthBracket {...FIGQ} cols={4} start={deep} />
      <Label x={380} y={776} start={bottom} size={48} color={VIO} weight={900}>bottom: painted too</Label>
      <QCard x={700} y={140} w={1180} m1={wf(scene, 1, 'columns')} m2={deep} m3={bottom} m4={wf(scene, 3, 'exactly two')} />
      <ChoiceRow x={720} y={720} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [a1, a2, a3, a4] = sq(scene, 0, 'four three two one');
  const [ten, deep, twenty] = sq(scene, 0, 'ten two twenty', 'one');
  const join = ease(f, at(scene, 1) + 4, 24);
  const glued = lw(scene, 1);
  const goal = wf(scene, 2, 'exactly two');
  const x1 = 970 - 90 * (1 - join), x2 = 1120 + 90 * (1 - join);
  return (
    <>
      <Stair {...FIGQ} style={() => ({ c: 'paint' })} />
      <EqSplit x={780} y={170} parts={[['4', a1], ['+ \\,3', a2], ['+ \\,2', a3], ['+ \\,1', a4], ['\\,= 10', ten]]} size={64} />
      <EqSplit x={780} y={290} parts={[['10 \\times 2', deep], ['\\,= 20', twenty], ['\\text{cubes}', wf(scene, 0, 'cubes in')]]} size={64} />
      <Win from={at(scene, 1)}>
        <CubeIcon u={150} x={x1} y={780} top="#d9d2ff" front="#b8acff" side="#9a89ff" />
        <CubeIcon u={150} x={x2} y={780} top="#d9d2ff" front="#b8acff" side="#9a89ff" />
        {f >= glued && (
          <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, glued, 8) }} width={1920} height={1080}>
            <line x1={1120} y1={630} x2={1120} y2={780} stroke={C.ink} strokeWidth={10} strokeDasharray="16 10" />
          </svg>
        )}
        <Label x={1120} y={790} start={glued} color={C.ink} weight={900}>glued</Label>
        <Label x={1420} y={590} start={wf(scene, 2, 'paint')} center={false} color={VIO} weight={900}>open: painted</Label>
        <Label x={1420} y={680} start={wf(scene, 2, 'glued')} center={false} color={C.muted} weight={900}>glued: no paint</Label>
        <Chip x={780} y={420} start={goal} color={VIO}>exactly 2 painted faces</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1020} />
    <ChoiceRow x={60} y={730} />
    <Stair u={74} x0={1110} y0={800} style={() => ({ c: 'paint' })} />
    <Countdown scene={scene} seconds={5} x={1640} y={440} tick={TICK} />
  </>
);

// ---------- solution 1: slices ----------
const Slices: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const split = wf(scene, 0, 'two slices');
  const ex = ease(f, split, 26);
  const [front, back] = sq(scene, 0, 'front back', 'slices');
  const ten = wf(scene, 1, 'ten');
  return (
    <>
      <Stair u={75} x0={690} y0={650} ex={ex} style={() => ({ c: 'paint' })} />
      <Label x={250} y={520} start={front} size={64} weight={900}>front</Label>
      <Label x={250} y={610} start={ten} weight={900} color={VIO}>10 cubes</Label>
      <Label x={1570} y={300} start={back} size={64} weight={900}>back</Label>
      <Label x={1570} y={390} start={ten} weight={900} color={VIO}>10 cubes</Label>
      <Chip x={1570} y={620} center start={wf(scene, 1, 'twins')} color={OK} soft>twins</Chip>
    </>
  );
};

// ---------- solution 1: side-view map ----------
const MF = { u: 60, x0: 230, y0: 560 };
const MAP = { heights: H4, cell: 130, cx: 1180, yb: 740 };
/** The two slices pulled apart: two-face cubes of a slice turn green from its frame. */
const sliceStyle = (f: number, frontAt: number, backAt: number) => (x: number, y: number, z: number): CS => {
  const at0 = y === 0 ? frontAt : backAt;
  if (f >= at0 && twoFace(x, y, z)) return { c: 'green' };
  return { c: y === 0 || at0 < INF ? 'paint' : 'pale' };
};
const SliceTags: React.FC = () => (
  <>
    <Label x={230} y={690} start={0} weight={900}>front</Label>
    <Label x={530} y={480} start={0} weight={900} color={C.muted}>back</Label>
  </>
);
const Front: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const g = (i: number) => ({ glow: L(i), glowEnd: i < 9 ? L(i + 1) : INF });
  const sqs: Record<string, SqState> = {
    '1,4': { open: w(3, 'its left'), val: '3', valAt: lw(scene, 3), ...g(3) },
    '1,3': { open: w(4, 'left sides'), val: '1', valAt: w(4, 'one each'), ...g(4) },
    '1,2': { open: w(4, 'left sides'), val: '1', valAt: w(4, 'one each'), ...g(4) },
    '1,1': { open: w(5, 'left and bottom'), val: '2', valAt: lw(scene, 5), ...g(5) },
    '2,3': { open: w(6, 'top and right'), val: '2', valAt: w(6, 'right two', 1), ...g(6) },
    '2,2': { val: '0', valAt: lw(scene, 6), ...g(6) },
    '2,1': { open: w(7, 'only the bottom'), val: '1', valAt: lw(scene, 7), ...g(7) },
    '3,2': { open: w(8, 'top and right'), val: '2', valAt: w(8, 'right two', 1), ...g(8) },
    '3,1': { open: w(8, 'just the bottom'), val: '1', valAt: lw(scene, 8), ...g(8) },
    '4,1': { open: w(9, 'top right'), val: '3', valAt: lw(scene, 9), ...g(9) },
  };
  const mapAt = w(2, 'mark');
  const behind = w(0, 'behind');
  const openAt = w(0, 'front face');
  return (
    <>
      <Stair {...MF} ex={1} style={sliceStyle(0, INF, INF)} />
      <SliceTags />
      <Chip x={60} y={140} start={0} color={VIO} soft>front slice</Chip>
      <Win from={0} to={mapAt}>
        <CubeIcon u={200} x={1000} y={620} top="#d9d9d9" front="#d9d9d9" side="#d9d9d9" opacity={0.9} />
        <CubeIcon u={200} x={900} y={700} top="#eeeafd" front="#b8acff" side="#eeeafd" />
        <Label x={1420} y={350} start={behind} center={false} color={C.muted} weight={900}>back face: glued</Label>
        <Label x={1000} y={720} start={openAt} color={VIO} weight={900}>front face: open</Label>
        <Chip x={1450} y={530} start={w(1, 'one more')} color={VIO} size={64}>1 + 1 = 2</Chip>
        <Label x={1430} y={630} start={w(1, 'one more')} center={false} color={VIO} weight={900}>front + one more</Label>
      </Win>
      <SideMap {...MAP} start={mapAt} sq={sqs} />
      <Label x={1180} y={760} start={w(2, 'open means')} color={VIO} weight={900}>thick violet edge = open</Label>
      <Chip x={1520} y={260} start={mapAt} color={VIO} soft>side view</Chip>
    </>
  );
};

const ONES = ['1,3', '1,2', '2,1', '3,1'];
const mapVals = (heights: number[]) => Object.fromEntries(squares(heights).map(([c, r]) => [`${c},${r}`, { val: String(openOf(heights, c, r)), valAt: 0, open: 0 } as SqState]));
const Ones: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tall = wf(scene, 0, 'tall column');
  const row = wf(scene, 0, 'bottom row');
  const green = wf(scene, 1, 'exactly two');
  const back = wf(scene, 2, 'four more');
  const sqs = mapVals(H4);
  ONES.forEach((k) => {
    const g = k.startsWith('1,') ? tall : row;
    sqs[k] = { ...sqs[k], glow: g, glowEnd: green, green };
  });
  return (
    <>
      <Stair {...MF} ex={1} style={sliceStyle(f, green, f >= at(scene, 2) ? back : INF)} />
      <SliceTags />
      <SideMap {...MAP} start={0} sq={sqs} />
      <Chip x={1520} y={260} start={wf(scene, 0, 'four cubes')} end={at(scene, 1)} color={VIO} soft>4 cubes</Chip>
      <Chip x={1500} y={260} start={wf(scene, 1, 'front face')} color={VIO}>1 + 1 = 2</Chip>
      <Chip x={1500} y={420} start={green} color={OK} size={56}>front: 4</Chip>
      <Chip x={1500} y={540} start={back} color={OK} size={56}>back: 4</Chip>
    </>
  );
};

// ---------- solution 1: total ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'four');
  const b = wf(scene, 0, 'plus four');
  const eight = wf(scene, 1, 'eight');
  const end = lineEnd(scene, 1);
  return (
    <>
      <Stair {...MF} ex={1} style={sliceStyle(f, -1, -1)} />
      <SliceTags />
      <EqSplit x={880} y={300} parts={[['4', a], ['+ \\,4', b], ['\\,= 8', eight]]} size={104} lastColor={OK} />
      <Win from={eight}>
        <Confetti x={1600} y={360} start={end} seed={11} />
        <Badge x={1600} y={360} value="8" start={end} />
      </Win>
      <ChoiceRow x={700} y={720} greenAt={eight} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count the glue ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const [six, two0, four0] = sq(scene, 0, 'six two four');
  const sweep = wf(scene, 3, 'write');
  const threes = wf(scene, 3, 'four squares');
  const [t4, t4b] = sq(scene, 4, 'four four');
  const t8 = wf(scene, 4, 'eight');
  const sqs: Record<string, SqState> = {};
  squares(H4).forEach(([c, r], i) => {
    const v = 4 - openOf(H4, c, r);
    sqs[`${c},${r}`] = { val: String(v), valAt: sweep + 6 + i * 4, glow: v === 3 ? threes : undefined, glowEnd: t4, green: v === 3 ? t4 : undefined };
  });
  const twin = wf(scene, 1, 'one glued');
  return (
    <>
      <Win from={0} to={L(2)}>
        <Stair {...MF} x0={MF.x0 + 1100} ex={1} style={(x, _y, z) => ({ c: f >= L(1) && x === 1 && z === 0 ? 'paint' : 'pale' })} />
        <Label x={1330} y={690} start={0} weight={900}>front</Label>
        <Label x={1630} y={480} start={0} weight={900}>back</Label>
      </Win>
      <SideMap {...MAP} cx={1520} start={L(2)} sq={sqs} edges={false} />
      <Label x={1520} y={765} start={sweep} weight={900} color={C.muted}>glued neighbors</Label>
      <Win from={0} to={L(5)}>
        <CubeIcon u={90} x={90} y={290} />
        <EqSplit x={300} y={180} parts={[['6', six], ['- \\,2', two0], ['\\,= 4', four0], [<span key="g" style={{ fontSize: 48, fontWeight: 900 }}>glued</span>, four0]]} size={64} />
        <Win from={L(1)}>
          <CubeIcon u={90} x={135} y={474} top="#d9d9d9" front="#c9c9c9" side="#b0b0b0" />
          <CubeIcon u={90} x={90} y={510} top="#d9d2ff" front="#b8acff" side="#9a89ff" />
          <Label x={360} y={380} start={L(1)} center={false} weight={900} color={VIO}>twin in the other slice</Label>
          <Label x={360} y={445} start={twin} center={false} weight={900}>1 glued face</Label>
        </Win>
        <EqSplit x={360} y={545} parts={[['1 + 3 = 4', wf(scene, 2, 'three')]]} size={64} />
        <EqSplit x={360} y={690} parts={[['4', t4], ['+ \\,4', t4b], ['\\,= 8', t8]]} size={80} lastColor={OK} />
      </Win>
      <Win from={L(5)}>
        <Label x={100} y={300} start={L(5)} center={false} w={1000} size={64} weight={900} color={VIO}>When to use it: matching slices, so one side view does all the work</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
type TrapCard = { x: number; y: number; letter: string; val: string; lines: number[] };
const TRAPS: TrapCard[] = [
  { x: 60, y: 135, letter: 'A', val: '4', lines: [0, 1] },
  { x: 980, y: 135, letter: 'B', val: '6', lines: [2] },
  { x: 60, y: 485, letter: 'D', val: '10', lines: [3, 4] },
  { x: 980, y: 485, letter: 'E', val: '12', lines: [5] },
];
const CARD_W = 880, CARD_H = 330;
const mini = (c: TrapCard) => ({ heights: H4, cell: 62, cx: c.x + 180, yb: c.y + 312 });
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const cur = [0, 1, 2, 3, 4, 5].filter((i) => f >= L(i)).pop() ?? 0;
  const [A, B, D, E] = TRAPS;
  const fadeOf = (c: TrapCard) => (f < L(c.lines[0]) ? 0 : c.lines.includes(cur) ? 1 : 0.55);
  // A
  const missed = wf(scene, 1, 'bottom cubes');
  const sa: Record<string, SqState> = {
    '1,3': { green: wf(scene, 0, 'middle') }, '1,2': { green: wf(scene, 0, 'middle') },
    '2,1': f >= missed ? { fill: '#ffc4c4', glow: missed, glowEnd: L(2) } : {}, '3,1': f >= missed ? { fill: '#ffc4c4', glow: missed, glowEnd: L(2) } : {},
  };
  // B
  const dry = wf(scene, 2, 'bottom stayed dry');
  const wet = wf(scene, 2, 'but');
  const sb: Record<string, SqState> = f >= dry && f < wet ? { '1,3': { green: dry }, '1,2': { green: dry }, '1,1': { green: dry } } : {};
  // D
  const added = wf(scene, 3, 'bottom cube');
  const three = wf(scene, 4, 'three faces');
  const sd: Record<string, SqState> = {
    '1,3': { green: L(3) }, '1,2': { green: L(3) }, '2,1': { green: L(3) }, '3,1': { green: L(3) },
    '1,1': { val: f >= three ? '3' : '2?', valAt: f >= three ? three : added, color: RED, fill: f >= added ? '#ffc4c4' : undefined, open: wf(scene, 4, 'left') },
  };
  // E
  const ghost = wf(scene, 5, 'three slices');
  const only = wf(scene, 5, 'only two');
  return (
    <>
      {TRAPS.map((c) => (
        <div key={c.letter} style={{ opacity: fadeOf(c) }}>
          <div style={{ position: 'absolute', left: c.x, top: c.y, width: CARD_W, height: CARD_H, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
          <Label x={c.x + 660} y={c.y + 14} start={L(c.lines[0])} center={false} size={60} color={RED} weight={900}>{c.letter}: {c.val}</Label>
        </div>
      ))}
      <div style={{ position: 'absolute', inset: 0, opacity: fadeOf(A) }}>
        <SideMap {...mini(A)} start={L(0)} sq={sa} />
        <Label x={A.x + 340} y={A.y + 90} start={wf(scene, 0, 'middle')} center={false} weight={800}>tall column only</Label>
        <Label x={A.x + 340} y={A.y + 165} start={wf(scene, 0, 'two in each')} center={false} weight={900}>2 + 2 = 4</Label>
        <Label x={A.x + 340} y={A.y + 250} start={missed} center={false} color={RED} weight={900}>missed these!</Label>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: fadeOf(B) }}>
        <SideMap {...mini(B)} start={L(2)} sq={sb} rim={f >= dry && f < wet ? '#9aa3b5' : VIO} />
        <Label x={B.x + 340} y={B.y + 100} start={dry} center={false} weight={800}>bottom stays dry</Label>
        <Label x={B.x + 340} y={B.y + 175} start={dry + 16} center={false} weight={900}>3 per slice: 6</Label>
        <Strike x={B.x + 335} y={B.y + 138} w={400} start={wet + 20} />
        <Label x={B.x + 340} y={B.y + 260} start={wet} center={false} color={VIO} weight={900}>it&apos;s painted too!</Label>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: fadeOf(D) }}>
        <SideMap {...mini(D)} start={L(3)} sq={sd} numSize={48} />
        <Label x={D.x + 340} y={D.y + 100} start={added} center={false} weight={900}>8 + 2 = 10</Label>
        <Label x={D.x + 340} y={D.y + 180} start={wf(scene, 4, 'front or back')} center={false} color={VIO} weight={900}>+ front or back</Label>
        <Label x={D.x + 340} y={D.y + 260} start={three} center={false} color={RED} weight={900}>3 faces, not 2</Label>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: fadeOf(E) }}>
        <Win from={L(5)}>
          <Stair u={46} x0={E.x + 40} y0={E.y + 304} depth={f >= ghost && f < only + 20 ? 3 : 2} style={(x, y) => (y === 2 ? { c: 'ghost' } : { c: 'paint' })} />
        </Win>
        <Label x={E.x + 340} y={E.y + 110} start={wf(scene, 5, 'three times four')} center={false} weight={900}>3 × 4 = 12</Label>
        <Label x={E.x + 340} y={E.y + 190} start={ghost} center={false} color={RED} weight={900}>a third slice?</Label>
        <Strike x={E.x + 335} y={E.y + 226} w={310} start={only + 8} />
        <Label x={E.x + 340} y={E.y + 265} start={only} center={false} color={VIO} weight={900}>only 2 deep</Label>
      </div>
    </>
  );
};

// ---------- variant ----------
const VF = { u: 92, x0: 700, y0: 790 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nums = sq(scene, 0, 'five four three two one', 'columns');
  const deep = wf(scene, 0, 'two cubes deep');
  const paintAt = wf(scene, 1, 'painted');
  const bottom = wf(scene, 1, 'bottom');
  return (
    <>
      <Stair {...VF} heights={H5} style={() => ({ c: f >= paintAt ? 'paint' : 'grey' })} rim={{ color: VIO, o: ease(f, bottom, 10) }} />
      <ColBadges {...VF} heights={H5} starts={nums} />
      <DepthBracket {...VF} cols={5} start={deep} />
      <Label x={1620} y={620} start={bottom} color={VIO} weight={900}>bottom too</Label>
      <Chip x={60} y={330} start={wf(scene, 1, 'exactly two')} color={VIO}>exactly 2 faces?</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stair u={92} x0={90} y0={780} heights={H5} style={() => ({ c: 'paint' })} rim={{ color: VIO, o: 1 }} />
      <div style={{ position: 'absolute', left: 690, top: 150, width: 700, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
        Columns of 5, 4, 3, 2 and 1 cubes, 2 cubes deep, painted all over, bottom too. How many cubes have exactly two painted faces?
      </div>
      <Countdown scene={scene} seconds={5} x={1640} y={640} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VMAP = { heights: H5, cell: 100, cx: 600, yb: 780 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const colAt = wf(scene, 1, 'middle three');
  const rowAt = wf(scene, 2, 'middle three');
  const rest = wf(scene, 3, 'corner');
  const inside = wf(scene, 3, 'inside');
  const sqs: Record<string, SqState> = {};
  squares(H5).forEach(([c, r]) => {
    const v = openOf(H5, c, r);
    const col = c === 1 && r >= 2 && r <= 4, row = r === 1 && c >= 2 && c <= 4;
    if (col || row) {
      const t = col ? colAt : rowAt;
      const o = wf(scene, col ? 1 : 2, col ? 'left sides' : 'bottoms');
      sqs[`${c},${r}`] = { val: '1', valAt: o, open: o, green: o, glow: t, glowEnd: o };
    } else {
      const t = v === 0 ? inside : rest;
      sqs[`${c},${r}`] = { val: String(v), valAt: t, open: v ? t : undefined, color: C.muted };
    }
  });
  const six = wf(scene, 4, 'six');
  const two = wf(scene, 4, 'two slices');
  const twelve = wf(scene, 5, 'twelve');
  const end = lineEnd(scene, 5);
  return (
    <>
      <SideMap {...VMAP} start={0} sq={sqs} />
      <Chip x={1100} y={180} start={wf(scene, 0, 'one open side')} color={VIO} size={56}>goal: 1 open side</Chip>
      <Chip x={1100} y={310} start={colAt} color={OK} soft>tall column: 3</Chip>
      <Chip x={1100} y={410} start={rowAt} color={OK} soft>bottom row: 3</Chip>
      <Chip x={1100} y={510} start={six} color={OK}>6 per slice</Chip>
      <EqSplit x={1100} y={630} parts={[['2 \\times 6', two], ['\\,= 12', twelve]]} size={96} lastColor={OK} />
      <Win from={L(5)}>
        <Confetti x={1740} y={360} start={end} seed={16} />
        <Badge x={1740} y={360} value="12" start={end} />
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
      <Label x={960} y={260} start={wf(scene, 0, 'slice the shape')} end={L3} size={72} weight={900}>Slice the shape.</Label>
      <Label x={960} y={390} start={wf(scene, 0, 'mark each')} end={L3} size={56} color={VIO}>Mark each cube&apos;s open sides on one side view.</Label>
      <Label x={960} y={520} start={L2} end={L3} size={56} weight={900} color={GRN}>Two deep: every cube gets +1 (front or back)</Label>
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
  'sol1-front': Front,
  'sol1-ones': Ones,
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

// Thumbnail: the painted staircase with one cube lifted out. No answer, no counts, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Count the', <span key="u" style={{ color: RED }}>Paint?</span>]}>
    <div style={{ position: 'relative', width: 620, height: 620 }}>
      <Stair u={104} x0={50} y0={600} hole="1,0,2" style={() => ({ c: 'paint' })} rim={{ color: VIO, o: 1 }} />
      <CubeIcon u={110} x={300} y={240} top="#d9d2ff" front="#b8acff" side="#9a89ff" ring="#333333" />
      <div style={{ position: 'absolute', left: 300, top: 0, width: 160, textAlign: 'center', fontSize: 96, fontWeight: 900, color: C.ink, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
