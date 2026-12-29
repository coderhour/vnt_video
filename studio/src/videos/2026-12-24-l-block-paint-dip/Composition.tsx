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

export const SLUG = '2026-12-24-l-block-paint-dip';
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

// ---------- the maths (same as verify.py): x = to the right along the front L, y = up, z = depth away from the viewer (0 = front) ----------
/** Column heights of an L that is k tall and k wide. */
const LH = (k: number) => [k, ...Array.from({ length: k - 1 }, () => 1)];
const H3 = LH(3), H4 = LH(4);
const has = (h: number[], x: number, y: number) => x >= 0 && x < h.length && y >= 0 && y < h[x];
const squares = (h: number[]) => h.flatMap((n, x) => Array.from({ length: n }, (_, y) => [x, y] as [number, number]));
/** Is each side open: left, right, top, bottom. */
const openSides = (h: number[], x: number, y: number) => [[-1, 0], [1, 0], [0, 1], [0, -1]].map(([a, b]) => !has(h, x + a, y + b));
const openOf = (h: number[], x: number, y: number) => openSides(h, x, y).filter(Boolean).length;
const isTip = (h: number[], x: number, y: number) => openOf(h, x, y) === 3;

// ---------- the solid ----------
type Hue = 'grey' | 'paint' | 'pale' | 'blue' | 'green';
const FACE: Record<Hue, { t: string; f: string; l: string }> = {
  grey: { t: '#f2f2f2', f: '#d9d9d9', l: '#bfbfbf' },
  paint: { t: '#c9beff', f: '#a797ff', l: '#8a75ff' },
  pale: { t: '#eeebfb', f: '#e3def8', l: '#d9d3f3' },
  blue: { t: '#cfd8e8', f: '#b3c0d6', l: '#9cabc6' },
  green: { t: '#8fe3ac', f: '#3fd077', l: '#21b052' },
};
const GLUED = { t: '#ffffff', f: '#fafafe', l: '#f1f1f7' }; // faces that were glued inside: no paint
const EDGE = 'rgba(51,51,51,0.55)';
const pts = (a: [number, number][]) => a.map((p) => p.join(',')).join(' ');
/** (ox, oy) = the bottom corner nearest to the viewer; the front L faces lower right, the depth runs up to the left. */
const projector = (s: number, ox: number, oy: number) => (x: number, y: number, z: number): [number, number] => [ox + (x - z) * s * 0.866, oy - y * s - (x + z) * s * 0.5];

type CS = { c: Hue; ring?: boolean; val?: string };
type SolidProps = {
  s: number; ox: number; oy: number; heights?: number[]; depth?: number; gap?: number;
  style?: (x: number, y: number, z: number) => CS;
  move?: (x: number, y: number, z: number) => [number, number];
  rim?: number; outline?: number;
};
/** Far cubes first (slice by slice, then right to left, bottom to top): grid planes always separate the cubes, also when pulled apart. */
const Solid: React.FC<SolidProps> = ({ s, ox, oy, heights = H3, depth = 4, gap = 0, style = () => ({ c: 'paint' }), move, rim = 0, outline = 0 }) => {
  const P0 = projector(s, ox, oy);
  const cubes: React.ReactNode[] = [];
  const order = squares(heights).sort((a, b) => b[0] - a[0] || a[1] - b[1]).flatMap(([x, y]) => Array.from({ length: depth }, (_, i) => [x, y, depth - 1 - i]));
  if (!move) order.sort((a, b) => b[2] - a[2]);
  order.forEach(([x, y, z]) => {
    const st: CS = style(x, y, z);
    const [mx, my] = move ? move(x, y, z) : [0, 0];
    const zz = z * (1 + gap);
    const P = (a: number, b: number, c: number): [number, number] => { const [u, v] = P0(x + a, y + b, zz + c); return [u + mx, v + my]; };
    const hue = FACE[st.c];
    const plain = st.c === 'grey';
    const [cx, cy] = P(0, 0.5, 0.5);
    cubes.push(
      <g key={`${x},${y},${z}`} stroke={EDGE} strokeWidth={2} strokeLinejoin="round">
        <polygon points={pts([P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)])} fill={plain || !has(heights, x, y + 1) ? hue.t : GLUED.t} />
        <polygon points={pts([P(0, 0, 0), P(0, 0, 1), P(0, 1, 1), P(0, 1, 0)])} fill={plain || !has(heights, x - 1, y) ? hue.l : GLUED.l} />
        <polygon points={pts([P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)])} fill={plain || z === 0 ? hue.f : GLUED.f} />
        {st.ring && <polygon points={pts([P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1), P(0, 0, 1)])} fill="none" stroke={C.amber} strokeWidth={6} />}
        {st.val && <text x={cx} y={cy + 17} fontSize={48} fontWeight={900} textAnchor="middle" fill={C.ink} stroke="#fff" strokeWidth={7} paintOrder="stroke">{st.val}</text>}
      </g>,
    );
  });
  const n = heights.length;
  const L: [number, number][] = [[0, 0], [n, 0], [n, 1], [1, 1], [1, heights[0]], [0, heights[0]]];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {cubes}
      {rim > 0 && <polyline points={pts([P0(0, 0, depth), P0(0, 0, 0), P0(n, 0, 0)])} stroke={VIO} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={rim} />}
      {outline > 0 && <polygon points={pts(L.map(([x, y]) => P0(x, y, 0)))} stroke={C.amber} strokeWidth={9} strokeLinejoin="round" fill="none" opacity={outline} />}
    </svg>
  );
};

/** Depth label along the lower left edge. */
const DepthLabel: React.FC<{ s: number; ox: number; oy: number; depth: number; start: number }> = ({ s, ox, oy, depth, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const P = projector(s, ox - 14, oy + 24);
  const [ax, ay] = P(0, 0, 0), [bx, by] = P(0, 0, depth);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }} width={1920} height={1080}>
        <line x1={ax} y1={ay} x2={bx} y2={by} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
        {[[ax, ay], [bx, by]].map(([x, y], i) => <line key={i} x1={x - 6} y1={y + 11} x2={x + 6} y2={y - 11} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />)}
      </svg>
      <Label x={(ax + bx) / 2 - 36} y={(ay + by) / 2 + 8} start={start} size={60} color={C.amber} weight={900}>{depth}</Label>
    </>
  );
};

/** "The bottom is painted too": violet arrow up at the bottom corner. */
const BottomArrow: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) }} width={1920} height={1080}>
      <path d={`M ${x} ${y + 76} V ${y + 16} M ${x - 20} ${y + 36} L ${x} ${y + 14} L ${x + 20} ${y + 36}`} stroke={VIO} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
};

// ---------- the flat map of one slice ----------
type Sq = { open?: number | number[]; val?: string; valAt?: number; fill?: string; color?: string; glow?: boolean; ring?: string };
const LMap: React.FC<{ heights?: number[]; cell: number; x: number; yb: number; sq?: (x: number, y: number) => Sq; numSize?: number; start?: number }> = ({ heights = H3, cell, x: left, yb, sq: st = () => ({}), numSize = 64, start = -99 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const cells: React.ReactNode[] = [], lines: React.ReactNode[] = [];
  squares(heights).forEach(([cx, cy]) => {
    const q: Sq = st(cx, cy);
    const x = left + cx * cell, y = yb - (cy + 1) * cell;
    const ring = q.ring ?? (q.glow ? C.amber : undefined);
    const inset = cell * 0.1;
    const fs = q.val && q.val.length > 1 ? 50 : numSize; // "2+1" has to clear the cell edges
    cells.push(
      <g key={`${cx},${cy}`}>
        <rect x={x} y={y} width={cell} height={cell} fill={q.fill ?? '#fff'} stroke="#aab1c4" strokeWidth={3} />
        {ring && <rect x={x + inset} y={y + inset} width={cell - 2 * inset} height={cell - 2 * inset} fill="none" stroke={ring} strokeWidth={cell * 0.06} />}
        {q.val !== undefined && f >= (q.valAt ?? -99) && (
          <text x={x + cell / 2} y={y + cell / 2 + fs * 0.36} fontSize={fs} fontWeight={900} textAnchor="middle" fill={q.color ?? C.ink} opacity={ease(f, q.valAt ?? -99, 6)}>{q.val}</text>
        )}
      </g>,
    );
    if (q.open === undefined) return;
    const ends = [[x, y, x, y + cell], [x + cell, y, x + cell, y + cell], [x, y, x + cell, y], [x, y + cell, x + cell, y + cell]];
    openSides(heights, cx, cy).forEach((o, j) => {
      const t = typeof q.open === 'number' ? q.open : q.open![j];
      if (o && t === undefined) throw new Error(`open side ${j} of ${cx},${cy} has no frame`);
      if (o && f >= t) lines.push(<line key={`${cx},${cy},${j}`} x1={ends[j][0]} y1={ends[j][1]} x2={ends[j][2]} y2={ends[j][3]} stroke={VIO} strokeWidth={12} strokeLinecap="round" opacity={ease(f, t, 6)} />);
    });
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
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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
/** Highlighter like lib Mark, but the weight never changes, so the card's lines never re-wrap. */
const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = 100 * ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? children : <Hi on={on}>{children}</Hi>);

// ---------- question card and the five choices ----------
const CHOICES = [4, 6, 8, 10, 12];
const QCard: React.FC<{ x?: number; y?: number; w: number; marks?: [number, number, number, number] }> = ({ x = 60, y = 150, w, marks = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.32, ...fadeUp(f, 0, 8) }}>
      The solid shown is {mk(marks[0], '4 cubes long')} from front to back, and every front-to-back slice is {mk(marks[1], 'the same L shape of 5 squares')}. The whole outside, {mk(marks[2], 'including the bottom')}, is painted. Then it is taken apart into 20 unit cubes. How many of the unit cubes have {mk(marks[3], 'exactly three painted faces')}?
    </div>
  );
};
/** `wrong` = the trap choice on screen (red, ✗). The mark sits on the corner, so the row never shifts. */
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; wrong?: number }> = ({ x, y, pulses = [], greenAt = INF, wrong = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const bg = i === 3 && f >= greenAt ? OK : i === wrong ? RED : undefined;
        const gp = i === 3 && f >= greenAt ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: bg ?? C.card, color: bg ? '#fff' : C.ink, border: `4px solid ${bg ?? (p > 0.01 ? VIO : 'transparent')}`, borderRadius: 18, padding: '6px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: bg ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
            {bg && <div style={{ position: 'absolute', right: -24, top: -34, width: 56, height: 56, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: `4px solid ${bg}`, color: bg, fontSize: 48, lineHeight: '46px', textAlign: 'center', fontWeight: 900 }}>{bg === OK ? '✓' : '×'}</div>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fig = { s: 112, ox: 900, oy: 810 };
  // the paint level rises over the block, like a dip
  const level = 830 - 680 * ease(f, wf(scene, 0, 'paint') - 6, 44);
  const wave = Array.from({ length: 49 }, (_, i) => `${i * 40},${level + 12 * Math.sin(i * 0.9 + f / 6)}`).join(' ');
  return (
    <>
      <Solid {...fig} style={() => ({ c: 'grey' })} />
      <svg width={0} height={0} style={{ position: 'absolute' }}><clipPath id="dip" clipPathUnits="userSpaceOnUse"><polygon points={`${wave} 1920,1080 0,1080`} /></clipPath></svg>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, clipPath: 'url(#dip)' }}><Solid {...fig} /></div>
      <Chip x={1280} y={300} start={wf(scene, 0, 'exactly three')} color={VIO} size={56}>3 painted faces?</Chip>
    </>
  );
};

// ---------- question ----------
const FIGQ = { s: 88, ox: 376, oy: 750 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const long = wf(scene, 1, 'four cubes long'), same = wf(scene, 2, 'same l shape'), five = wf(scene, 2, 'five squares');
  const paint = wf(scene, 3, 'painted'), bottom = wf(scene, 3, 'bottom');
  return (
    <>
      <Solid {...FIGQ} style={() => ({ c: f >= paint ? 'paint' : 'grey' })} outline={ease(f, same, 8) * (1 - ease(f, paint - 8, 8))} rim={ease(f, bottom, 8)} />
      <DepthLabel {...FIGQ} depth={4} start={long} />
      <Label x={500} y={702} start={five} center={false} color={C.amber} weight={900} end={paint}>5 squares</Label>
      <BottomArrow x={452} y={706} start={bottom} />
      <Label x={488} y={738} start={bottom} center={false} color={VIO} weight={900}>bottom too</Label>
      <Chip x={60} y={150} start={wf(scene, 3, 'twenty')} color={VIO} soft>20 unit cubes</Chip>
      <QCard x={700} y={140} w={1180} marks={[long, same, bottom, wf(scene, 4, 'exactly three')]} />
      <ChoiceRow x={780} y={640} pulses={sq(scene, 4, 'four six eight ten twelve', 'faces')} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const split = wf(scene, 0, 'a face');
  const g = 0.75 * ease(f, split, 20);
  const s = 54, P = projector(s, 790, 834);
  const cube = (x: number, first: boolean) => {
    const Q = (a: number, b: number, c: number) => P(x + a, b, c);
    return (
      <g stroke={EDGE} strokeWidth={2} strokeLinejoin="round">
        <polygon points={pts([Q(0, 1, 0), Q(1, 1, 0), Q(1, 1, 1), Q(0, 1, 1)])} fill={FACE.paint.t} />
        <polygon points={pts([Q(0, 0, 0), Q(0, 0, 1), Q(0, 1, 1), Q(0, 1, 0)])} fill={first ? FACE.paint.l : '#fff'} />
        <polygon points={pts([Q(0, 0, 0), Q(1, 0, 0), Q(1, 1, 0), Q(0, 1, 0)])} fill={FACE.paint.f} />
      </g>
    );
  };
  return (
    <>
      <Solid {...FIGQ} rim={1} />
      <QCard x={700} y={125} w={1180} marks={[INF, INF, INF, wf(scene, 1, 'exactly three')]} />
      <ChoiceRow x={720} y={562} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{cube(1 + g, false)}{cube(0, true)}</svg>
      <Label x={1020} y={742} start={wf(scene, 0, 'paint')} end={at(scene, 1)} center={false} weight={900}>white face: glued, no paint</Label>
      <Chip x={1020} y={730} start={at(scene, 1)} color={VIO} size={52}>exactly 3 painted faces</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={980} />
    <ChoiceRow x={70} y={740} />
    <Solid s={58} ox={1272} oy={780} rim={1} />
    <Countdown scene={scene} seconds={5} x={1650} y={400} tick={TICK} />
  </>
);

// ---------- solution 1: slices ----------
const FS = { s: 60, ox: 768, oy: 800 }, GAP = 3.2; // the gap that lets every slice show its whole L
const MAP = { cell: 130, x: 1180, yb: 620 };
const TIPFILL = '#d9d2ff', REST = '#dbe2ee', GOOD = '#c2efd1';
/** Which slice is which, under the slices' lower left edges. */
const SliceLabel: React.FC<{ i: number; start?: number; end?: number; color?: string; children: React.ReactNode }> = ({ i, start = -99, end, color, children }) => (
  <div style={{ position: 'absolute', left: i === 3 ? 60 : FS.ox - i * (1 + GAP) * FS.s * 0.866 - 66 - 600, top: FS.oy - i * (1 + GAP) * FS.s * 0.5 + (i === 3 ? 8 : -16), width: i === 3 ? 'max-content' : 600 }}>
    <LabelRight start={start} end={end} color={color}>{children}</LabelRight>
  </div>
);
const LabelRight: React.FC<{ start: number; end?: number; color?: string; children: React.ReactNode }> = ({ start, end = INF, color = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ textAlign: 'right', whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: 48, fontWeight: 900, color, opacity: ease(f, start, 8) }}>{children}</div>;
};

const SliceMap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, 0, nth);
  const gap = GAP * ease(f, w(0, 'cut'), 40);
  const shift = 350 * (1 - ease(f, L(1) - 8, 20));
  const tips = w(5, 'two tips'), rest = w(5, 'other three');
  // left, right, top, bottom: the frame each open side is said
  const S: Record<string, Sq> = {
    '0,2': { open: [w(2, 'left'), w(2, 'right'), w(2, 'top', 0, 1), INF], val: '3', valAt: lw(scene, 2), glow: f >= L(2) && f < L(3) },
    '0,1': { open: [w(3, 'left'), w(3, 'right')], val: '2', valAt: w(3, 'two'), glow: f >= L(3) && f < w(3, 'the corner') },
    '0,0': { open: [w(3, 'left', 0, 1), INF, INF, w(3, 'bottom')], val: '2', valAt: lw(scene, 3), glow: f >= w(3, 'the corner') && f < L(4) },
    '1,0': { open: [INF, INF, w(4, 'top'), w(4, 'bottom')], val: '2', valAt: w(4, 'two'), glow: f >= L(4) && f < w(4, 'the last') },
    '2,0': { open: [INF, w(4, 'right'), w(4, 'top', 0, 1), w(4, 'bottom', 0, 1)], val: '3', valAt: lw(scene, 4), glow: f >= w(4, 'the last') && f < L(5) },
  };
  const hue = (x: number, y: number, z: number): CS => {
    if (f < L(1)) return { c: 'paint' };
    if (z > 0) return { c: 'pale' };
    if (!isTip(H3, x, y) && f >= rest) return { c: 'blue' };
    return { c: 'paint' };
  };
  return (
    <>
      <Solid {...FS} ox={FS.ox + shift} gap={gap} style={hue} />
      <Chip x={1330} y={330} start={w(0, 'four slices')} end={L(1)} color={VIO} size={64}>4 slices</Chip>
      <SliceLabel i={0} start={L(1) + 12} color={VIO}>front</SliceLabel>
      <LMap {...MAP} start={L(1) + 4} sq={(x, y) => {
        const tip = isTip(H3, x, y);
        return { ...S[`${x},${y}`], fill: tip && f >= tips ? TIPFILL : !tip && f >= rest ? REST : undefined };
      }} />
      <Label x={1375} y={650} start={w(1, 'open sides')} color={VIO} weight={900}>violet edge = open side</Label>
      <Label x={1340} y={264} start={tips} center={false} color={VIO} weight={900}>tip</Label>
      <Label x={1505} y={420} start={tips} color={VIO} weight={900}>tip</Label>
    </>
  );
};

const MapTips: React.FC = () => (
  <>
    <Label x={1340} y={264} start={-99} center={false} color={VIO} weight={900}>tip</Label>
    <Label x={1505} y={420} start={-99} color={VIO} weight={900}>tip</Label>
  </>
);

const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pick = wf(scene, 0, 'middle slice');
  const tips = wf(scene, 1, 'two tips');
  const both = wf(scene, 2, 'two middle');
  const active = (z: number) => (z === 1 && f >= pick) || (z === 2 && f >= both);
  return (
    <>
      <Solid {...FS} gap={GAP} style={(x, y, z) => ({ c: active(z) ? (f >= tips && isTip(H3, x, y) ? 'green' : f >= tips ? 'blue' : 'paint') : f < pick && z === 0 ? 'paint' : 'pale' })} />
      <SliceLabel i={0} start={wf(scene, 0, 'in front')} end={at(scene, 2)} color={C.muted}>in front</SliceLabel>
      <SliceLabel i={1} start={pick} color={VIO}>middle</SliceLabel>
      <SliceLabel i={2} start={wf(scene, 0, 'behind')} end={both} color={C.muted}>behind</SliceLabel>
      <SliceLabel i={2} start={both} color={VIO}>middle</SliceLabel>
      <LMap {...MAP} sq={(x, y) => {
        const tip = isTip(H3, x, y);
        return { open: -99, val: String(openOf(H3, x, y)), fill: tip ? (f >= tips ? GOOD : TIPFILL) : REST };
      }} />
      <MapTips />
      <Label x={1375} y={650} start={wf(scene, 1, 'open sides')} end={at(scene, 2)} color={VIO} weight={900}>paint = open sides only</Label>
      <EqSplit x={1375} y={690} center parts={[['2 \\times 2', wf(scene, 2, 'two times')], ['{} = 4', wf(scene, 2, 'four')]]} size={88} lastColor={OK} />
    </>
  );
};

const Ends: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const pick = wf(scene, 0, 'front slice'), plus = wf(scene, 0, 'one more');
  const four = wf(scene, 1, 'four'), out = wf(scene, 1, "don't count");
  const three = wf(scene, 2, 'three', 0, 1), back = wf(scene, 3, 'back slice');
  const hue = (x: number, y: number, z: number): CS => {
    const on = (z === 0 && f >= pick) || (z === 3 && f >= back);
    if (!on) return { c: f < pick && (z === 1 || z === 2) ? 'paint' : 'pale' };
    if (isTip(H3, x, y)) return { c: f >= out ? 'pale' : 'paint' };
    return { c: f >= three ? 'green' : 'paint' };
  };
  return (
    <>
      <Solid {...FS} gap={GAP} style={hue} />
      <SliceLabel i={0} start={pick} color={VIO}>front</SliceLabel>
      <SliceLabel i={3} start={back} color={VIO}>back</SliceLabel>
      <Label x={300} y={190} start={wf(scene, 3, 'back face')} center={false} color={VIO} weight={900}>back faces: painted</Label>
      <LMap {...MAP} sq={(x, y) => {
        const tip = isTip(H3, x, y), n = openOf(H3, x, y);
        const done = tip ? f >= four : f >= three;
        return { open: -99, val: done ? String(n + 1) : f >= plus ? `${n}+1` : String(n), fill: tip ? (f >= out ? '#f1f1f5' : TIPFILL) : f >= three ? GOOD : REST, color: tip && f >= out ? C.muted : C.ink };
      }} />
      <MapTips />
      <Label x={1375} y={650} start={plus} end={L(2)} color={VIO} weight={900}>+1: the front face</Label>
      <Label x={1375} y={650} start={wf(scene, 2, "that's three")} end={wf(scene, 3, 'two end')} color={OK} size={60} weight={900}>3 cubes count</Label>
      <EqSplit x={1375} y={690} center parts={[['3 + 3', wf(scene, 3, 'two end')], ['{} = 6', wf(scene, 3, 'six')]]} size={88} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: total ----------
const counts = (x: number, y: number, z: number) => (z === 0 || z === 3) !== isTip(H3, x, y);
const Total: SceneComponent = ({ scene }) => {
  const ten = wf(scene, 1, 'ten'), end = lineEnd(scene, 1);
  return (
    <>
      <Confetti x={1430} y={540} start={end} seed={11} />
      <Solid {...FS} gap={GAP} style={(x, y, z) => ({ c: counts(x, y, z) ? 'green' : 'pale' })} />
      <SliceLabel i={0} color={VIO}>front</SliceLabel>
      <SliceLabel i={1} color={VIO}>middle</SliceLabel>
      <SliceLabel i={2} color={VIO}>middle</SliceLabel>
      <SliceLabel i={3} color={VIO}>back</SliceLabel>
      <EqSplit x={1430} y={210} center parts={[['4', wf(scene, 0, 'four')], ['{} + 6', wf(scene, 0, 'plus six')], ['{} = 10', ten]]} size={110} lastColor={OK} />
      <Badge x={1430} y={530} value="10" start={ten} />
      <ChoiceRow x={1020} y={735} greenAt={ten} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: rods ----------
const FR = { s: 62, ox: 275, oy: 790 };
const RH = 276, RV = 160; // rods laid out like the L itself: 276 px apart along the foot, 160 px up the column
const Rods: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string) => wf(scene, i, p);
  const t = ease(f, w(0, 'cut'), 40);
  const s = FR.s;
  const move = (x: number, y: number): [number, number] => [t * x * (RH - 0.866 * s), t * (x * 0.5 * s - y * (RV - s))];
  const shift = 330 * (1 - t);
  const endRing = w(1, 'two end');
  const t3 = w(2, 'three'), t4 = w(2, 'four'), tc = w(2, 'two cubes');
  const o2 = w(3, 'two'), o3 = w(3, 'three'), oc = w(3, 'two cubes');
  const style = (x: number, y: number, z: number): CS => {
    const tip = isTip(H3, x, y), end = z === 0 || z === 3;
    const at0 = tip ? (end ? t4 : t3) : end ? o3 : o2;
    const val = f >= at0 ? String(openOf(H3, x, y) + (end ? 1 : 0)) : undefined;
    const green = tip ? !end && f >= tc : end && f >= oc;
    const dim = (f >= L(2) && f < L(3) && !tip) || (f >= L(3) && f < L(4) && tip && !green);
    return { c: green ? 'green' : dim ? 'pale' : 'paint', val, ring: end && f >= endRing && f < L(2) };
  };
  return (
    <>
      <Solid {...FR} ox={FR.ox + shift} move={move} style={style} />
      <Chip x={960} y={150} start={w(0, 'five rods')} color={VIO} size={56}>5 rods</Chip>
      <Label x={1220} y={164} start={w(0, 'four cubes')} center={false} size={56} weight={900} color={VIO}>of 4 cubes</Label>
      <Label x={970} y={290} start={w(1, 'one extra')} center={false} size={52} weight={900} color={C.amber}>end cube: +1 painted face</Label>
      <Label x={970} y={390} start={tc} center={false} size={52} weight={900} color={OK}>tip rod: 2 cubes count</Label>
      <Label x={970} y={480} start={oc} center={false} size={52} weight={900} color={OK}>other rod: 2 cubes count</Label>
      <Label x={400} y={390} w={520} start={t3} center={false} color={C.muted} weight={900}>painted faces you can't see count too</Label>
      <EqSplit x={970} y={580} parts={[['5 \\times 2', w(4, 'five')], ['{} = 10', w(4, 'ten')]]} size={96} lastColor={OK} />
      <Chip x={960} y={740} start={w(5, 'every slice')} color={VIO} soft>every slice the same? Use rods!</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const trap = f >= L(4) ? 4 : f >= L(2) ? 2 : f >= L(1) ? 1 : 0; // choice index
  const missA = w(0, 'front and'), four = w(3, 'four'), instead = w(3, 'other three'), only = w(4, 'only two');
  // one label whose text switches with the picture (a cut, no fade in between)
  const note = [...([
    [0, 'only the middle slices', VIO],
    [missA, 'missed: the front and back slices', C.amber],
    [L(1), 'only the two end slices', VIO],
    [L(2), 'two tips in all four slices', VIO],
    [four, 'end slices: the tips have 4 painted faces', RED],
    [L(4), 'three cubes in every slice', VIO],
    [only, 'a middle slice has only two', RED],
  ] as [number, string, string][])].reverse().find(([from]) => f >= from)!.slice(1) as [string, string];
  const cell = 100, left = 180, step = 420;
  const look = (x: number, y: number, z: number): Sq => {
    const tip = isTip(H3, x, y), end = z === 0 || z === 3;
    const counted: Sq = { fill: '#b8acff' }, missed: Sq = { ring: C.amber, fill: '#fff3dc' }, wrong: Sq = { fill: '#ffb3b3' }, right: Sq = { fill: '#8fe3ac' };
    if (trap === 0) return !end && tip ? counted : end && !tip && f >= missA ? missed : {};
    if (trap === 1) return end && !tip ? counted : {};
    if (trap === 2) {
      if (!tip) return end && f >= instead ? right : {};
      return end && f >= four ? { ...wrong, val: '4' } : f >= instead ? right : counted;
    }
    if (end) return tip ? {} : counted;
    return f >= only ? (tip ? right : wrong) : tip ? {} : counted;
  };
  return (
    <>
      <ChoiceRow x={560} y={150} wrong={trap} />
      {[0, 1, 2, 3].map((z) => (
        <div key={z}>
          <LMap cell={cell} x={left + z * step} yb={610} sq={(x, y) => look(x, y, z)} />
          <Label x={left + z * step + 150} y={630} start={-99} weight={900} color={C.muted}>{['front', 'middle', 'middle', 'back'][z]}</Label>
        </div>
      ))}
      <Label x={960} y={730} start={-99} size={60} weight={900} color={note[1]}>{note[0]}</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fig = { s: 82, ox: 520, oy: 780 };
  const paint = wf(scene, 1, 'painted'), bottom = wf(scene, 1, 'bottom');
  const tall = wf(scene, 0, 'four squares tall'), wide = wf(scene, 0, 'four squares wide');
  return (
    <>
      <Solid {...fig} heights={H4} depth={6} style={() => ({ c: f >= paint ? 'paint' : 'grey' })} outline={ease(f, wf(scene, 0, 'now'), 8) * (1 - ease(f, paint - 8, 8))} rim={ease(f, bottom, 8)} />
      <DepthLabel {...fig} depth={6} start={wf(scene, 1, 'six cubes')} />
      <Label x={640} y={778} start={bottom} center={false} color={VIO} weight={900}>bottom too</Label>
      <LMap heights={H4} cell={105} x={1240} yb={600} />
      <Label x={1190} y={355} start={tall} size={64} color={C.amber} weight={900}>4</Label>
      <Label x={1450} y={612} start={wide} size={64} color={C.amber} weight={900}>4</Label>
      <Label x={1400} y={300} start={wf(scene, 0, 'seven squares')} center={false} size={60} weight={900}>7 squares</Label>
      <Chip x={1450} y={730} center start={wf(scene, 2, 'exactly three')} color={VIO} size={56}>exactly 3 painted faces?</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fig = { s: 72, ox: 466, oy: 780 };
  return (
    <>
      <Solid {...fig} heights={H4} depth={6} rim={1} />
      <DepthLabel {...fig} depth={6} start={-99} />
      <div style={{ position: 'absolute', left: 750, top: 150, width: 640, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.34, ...fadeUp(f, 0, 8) }}>
        The L is 4 squares tall and 4 squares wide (7 squares). The solid is 6 cubes long, painted all over, bottom too, then taken apart. How many cubes have exactly three painted faces?
      </div>
      <Countdown scene={scene} seconds={5} x={1650} y={440} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string) => wf(scene, i, p);
  const tips = w(0, 'two tips'), three = w(0, 'three open'), rest = w(0, 'other five'), two = lw(scene, 0);
  const mid = w(1, 'four middle'), midTips = w(1, 'two tips'), ends = w(2, 'front and'), five = w(2, 'other five');
  const eighteen = w(4, 'eighteen'), end = lineEnd(scene, 4);
  const cell = 44, left = 700, step = 197;
  return (
    <>
      <Confetti x={1600} y={640} start={end} seed={16} />
      <LMap heights={H4} cell={135} x={80} yb={760} sq={(x, y) => {
        const tip = isTip(H4, x, y);
        return { open: tip ? three : two, val: tip ? '3' : '2', valAt: tip ? three : two, fill: tip ? (f >= tips ? TIPFILL : undefined) : f >= rest ? REST : undefined };
      }} />
      {[0, 1, 2, 3, 4, 5].map((z) => {
        const e = z === 0 || z === 5;
        return <LMap key={z} heights={H4} cell={cell} x={left + z * step} yb={330} sq={(x, y) => {
          const tip = isTip(H4, x, y);
          if (e) return { fill: !tip && f >= five ? '#5fd68a' : f >= ends ? '#eeebfb' : undefined };
          return { fill: tip && f >= midTips ? '#5fd68a' : f >= mid ? '#eeebfb' : undefined };
        }} />;
      })}
      <Label x={left + 88} y={345} start={0} weight={900} color={C.muted}>front</Label>
      <Label x={left + 2.5 * step + 88} y={345} start={0} weight={900} color={C.muted}>middle slices</Label>
      <Label x={left + 5 * step + 88} y={345} start={0} weight={900} color={C.muted}>back</Label>
      <Label x={740} y={458} start={mid} center={false} size={56} weight={900} color={VIO}>middle:</Label>
      <EqSplit x={980} y={446} parts={[['4', mid], ['{} \\times 2', midTips], ['{} = 8', w(1, 'eight')]]} size={72} />
      <Label x={740} y={568} start={ends} center={false} size={56} weight={900} color={VIO}>ends:</Label>
      <EqSplit x={980} y={556} parts={[['2 \\times 5', w(2, 'two times')], ['{} = 10', w(2, 'ten')]]} size={72} />
      <EqSplit x={740} y={690} parts={[['8', w(3, 'eight')], ['{} + 10', w(3, 'plus ten')], ['{} = 18', eighteen]]} size={104} lastColor={OK} />
      <Badge x={1700} y={640} value="18" start={eighteen} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const count = wf(scene, 0, 'count open'), end = wf(scene, 0, 'end and'), middle = wf(scene, 0, 'middle slices');
  return (
    <>
      <LMap cell={170} x={150} yb={720} numSize={80} sq={(x, y) => ({ open: count, val: String(openOf(H3, x, y)), valAt: count + 10, fill: f >= count ? (isTip(H3, x, y) ? TIPFILL : REST) : undefined })} />
      <Label x={820} y={250} start={0} center={false} size={72} weight={900}>One slice first</Label>
      <Label x={820} y={370} start={count} center={false} size={60} weight={900} color={VIO}>Count its open sides.</Label>
      <Label x={820} y={490} start={end} center={false} size={60} weight={900} color={GRN}>End slice: +1 painted face</Label>
      <Label x={820} y={600} start={middle} center={false} size={60} weight={900} color={GRN}>Middle slice: just the open sides</Label>
      <SignOff start={wf(scene, 1, 'see you')} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-map': SliceMap,
  'sol1-middle': Middle,
  'sol1-ends': Ends,
  'sol1-total': Total,
  sol2: Rods,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: one cube slid out of the painted block, so white glued faces show. No counts, no map, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Why White', <span key="u" style={{ color: RED }}>Inside?</span>]}>
    <div style={{ position: 'relative', width: 620, height: 640, borderRadius: 36, background: '#ddd6ff' }}>
      <Solid s={76} ox={295} oy={530} move={(x, _y, z) => (x === 2 && z === 0 ? [95, 55] : [0, 0])} />
    </div>
  </ThumbFrame>
);
