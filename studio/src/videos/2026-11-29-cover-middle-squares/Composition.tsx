import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-cover-middle-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // the middle squares
const OK = C.green;
const VIO = C.violet; // row blocks
const AMB = C.amber; // column blocks
const RED = C.red;
const GREY = '#c9ced9';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- text building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** `pre ?` that flips to `pre ans` (green) at `flip`. */
const EqQ: React.FC<{ x: number; y: number; pre: string; ans: string; start: number; q: number; flip: number; size?: number; end?: number }> = ({ x, y, pre, ans, start, q, flip, size = 72, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const flipped = f >= flip;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={pre} size={size} />
      {f >= q && !flipped && <Tex tex="?" size={size} color={C.muted} />}
      {flipped && <span style={{ display: 'inline-block', transform: `scale(${Math.min(1.12, pop(f, flip))})` }}><Tex tex={ans} size={size} color={OK} /></span>}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the grid ----------
type G = { ox: number; oy: number; u: number; n: number };
type Rng = [number, number];
const gx = (g: G, c: number) => g.ox + (c - 1) * g.u; // left edge of column c (1-indexed)
const gy = (g: G, r: number) => g.oy + (r - 1) * g.u; // top edge of row r
const midOf = (g: G): Rng => (g.n === 4 ? [2, 3] : [2, 4]);
const c01 = (x: number) => Math.min(1, Math.max(0, x));

/** White grid, shaded middle block (teal, from frame 0), 4 px grid lines. `pulse` = frame the shaded cells pulse once. */
const GridBase: React.FC<{ g: G; pulse?: number }> = ({ g, pulse = INF }) => {
  const f = useCurrentFrame();
  const m = midOf(g);
  const p = Math.sin(Math.PI * c01((f - pulse) / 26));
  const Wd = g.n * g.u;
  const mw = (m[1] - m[0] + 1) * g.u;
  return (
    <g>
      <rect x={g.ox} y={g.oy} width={Wd} height={Wd} fill="#fff" />
      <rect x={gx(g, m[0])} y={gy(g, m[0])} width={mw} height={mw} fill={GRN} fillOpacity={0.35 + 0.35 * p} />
      {Array.from({ length: g.n + 1 }, (_, i) => (
        <g key={i} stroke="#333333" strokeOpacity={0.6} strokeWidth={4}>
          <line x1={g.ox} y1={g.oy + i * g.u} x2={g.ox + Wd} y2={g.oy + i * g.u} />
          <line x1={g.ox + i * g.u} y1={g.oy} x2={g.ox + i * g.u} y2={g.oy + Wd} />
        </g>
      ))}
      <rect x={gx(g, m[0])} y={gy(g, m[0])} width={mw} height={mw} fill="none" stroke={GRN} strokeWidth={6} />
    </g>
  );
};

/** A rectangle on grid lines (rows r, columns c, 1-indexed inclusive): fill + outline, fades in at `start`, out at `end`. */
const Box: React.FC<{ g: G; r: Rng; c: Rng; start: number; end?: number; color: string; fill?: string; fo?: number; sw?: number }> = ({
  g, r, c, start, end = INF, color, fill, fo = 0.22, sw = 6,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 6) * (1 - ease(f, end - 6, 6));
  const x = gx(g, c[0]), y = gy(g, r[0]), w = (c[1] - c[0] + 1) * g.u, h = (r[1] - r[0] + 1) * g.u;
  return (
    <g opacity={o}>
      {fill && <rect x={x} y={y} width={w} height={h} fill={fill} fillOpacity={fo} />}
      {sw > 0 && <rect x={x} y={y} width={w} height={h} fill="none" stroke={color} strokeWidth={sw} strokeLinejoin="round" />}
    </g>
  );
};
const RowBand: React.FC<{ g: G; r: Rng; start: number; end?: number; color?: string; fo?: number }> = ({ g, r, start, end, color = VIO, fo = 0.28 }) => (
  <Box g={g} r={r} c={[1, g.n]} start={start} end={end} color={color} fill={color} fo={fo} sw={0} />
);
const ColBand: React.FC<{ g: G; c: Rng; start: number; end?: number; color?: string; fo?: number }> = ({ g, c, start, end, color = AMB, fo = 0.28 }) => (
  <Box g={g} r={[1, g.n]} c={c} start={start} end={end} color={color} fill={color} fo={fo} sw={0} />
);
/** A horizontal grid line lit up (index k = 0..n). */
const LitLine: React.FC<{ g: G; k: number; start: number; end?: number; color?: string }> = ({ g, k, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <line x1={g.ox - 12} y1={g.oy + k * g.u} x2={g.ox + g.n * g.u + 12} y2={g.oy + k * g.u} stroke={color} strokeWidth={10} strokeLinecap="round" opacity={ease(f, start, 6) * (1 - ease(f, end - 6, 6))} />;
};
/** A check mark centred in cell (r, c). */
const CellCheck: React.FC<{ g: G; r: number; c: number; start: number; end?: number }> = ({ g, r, c, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={gx(g, c) + g.u / 2} y={gy(g, r) + g.u / 2 + 22} textAnchor="middle" fontSize={72} fontWeight={900} fill="#fff" opacity={ease(f, start, 6)} style={{ fontFamily: 'inherit' }}>✓</text>;
};

/** Row numbers 1..n on the left and column numbers 1..n on top. */
const GridLabels: React.FC<{ g: G; start: number }> = ({ g, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10);
  const lab = (t: number, x: number, y: number) => (
    <div key={`${x}-${y}`} style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{t}</div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {Array.from({ length: g.n }, (_, i) => lab(i + 1, g.ox - 58, g.oy + (i + 0.5) * g.u))}
      {Array.from({ length: g.n }, (_, i) => lab(i + 1, g.ox + (i + 0.5) * g.u, g.oy - 44))}
    </div>
  );
};

// ---------- mini strips (row blocks / column blocks) ----------
const STRIPS: Rng[] = [[1, 1], [1, 2], [1, 3], [1, 4], [2, 2], [2, 3], [2, 4], [3, 3], [3, 4], [4, 4]];
const GROUP = [0, 0, 0, 0, 1, 1, 1, 2, 2, 3];
/** One strip of 4 cells; cells r1..r2 filled. vertical = a row block (1 wide, 4 tall), else a column block (4 wide, 1 tall). */
const MStrip: React.FC<{ x: number; y: number; cell: number; vertical: boolean; rng: Rng; color: string; start: number; redAt?: number; greyAt?: number }> = ({
  x, y, cell, vertical, rng, color, start, redAt = INF, greyAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const col = f >= redAt ? RED : f >= greyAt ? GREY : color;
  const s = pop(f, start);
  const o = ease(f, start, 6);
  const wd = vertical ? cell : cell * 4, ht = vertical ? cell * 4 : cell;
  return (
    <g opacity={o} transform={`translate(${x + wd / 2} ${y + ht / 2}) scale(${Math.min(1, s)}) translate(${-wd / 2} ${-ht / 2})`}>
      {[0, 1, 2, 3].map((i) => {
        const on = i + 1 >= rng[0] && i + 1 <= rng[1];
        return <rect key={i} x={vertical ? 0 : i * cell} y={vertical ? i * cell : 0} width={cell} height={cell} fill={on ? col : '#fff'} fillOpacity={on ? 0.85 : 1} stroke={on ? col : '#b9bfcd'} strokeWidth={3} />;
      })}
    </g>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many rectangles ({mk(m3, 'of any size, including squares')}) in a {mk(m1, '4 by 4 grid')} of unit squares contain {mk(m2, 'at least one of the four middle squares')}?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; start: number; nineAt: number }> = ({ x, y, w, sz, start, nineAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many rectangles contain at least one of the <span style={{ opacity: f >= nineAt ? 1 : 0, fontWeight: 900, color: GRN }}>9</span>{f >= nineAt ? ' ' : ''}middle squares?
    </div>
  );
};
const CHOICES = ['16', '36', '60', '64', '84'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; starts?: number[]; pulses?: number[]; greenAt?: number }> = ({ x, y, size = 48, starts, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const s = starts ? starts[i] : 0;
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * c01((f - pulses[i]) / 26));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 20px', fontSize: Math.max(48, size), fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, s, 8), transform: `translateY(${(1 - ease(f, s, 8)) * 24}px) scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g: G = { ox: 700, oy: 230, u: 130, n: 4 };
  const t = wf(scene, 0, 'counts');
  return (
    <>
      <Stage>
        <GridBase g={g} />
        <Box g={g} r={[2, 4]} c={[1, 2]} start={t} end={t + 44} color={VIO} fill={VIO} fo={0.18} sw={10} />
      </Stage>
      <Chip x={1330} y={440} start={wf(scene, 0, 'how many')} color={GRN} size={72}>How many?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g: G = { ox: 700 - 400 * k, oy: 230 + 10 * k, u: 130 - 20 * k, n: 4 };
  const words = [wf(scene, 3, 'sixteen'), wf(scene, 3, 'thirty-six'), wf(scene, 3, 'sixty'), wf(scene, 3, 'sixty-four'), wf(scene, 3, 'eighty-four')];
  const starts = [8, 16, 24, 32, 40]; // the row is up inside line 1 (needed by ~8 s); each chip pulses as it is read out
  const pulse = wf(scene, 1, 'the four middle squares', 0, 0);
  return (
    <>
      <Stage><GridBase g={g} pulse={pulse} /></Stage>
      <Chip x={520} y={712} center start={wf(scene, 1, 'four by four')} color={VIO} soft size={48}>4 × 4 grid</Chip>
      <QCard x={800} y={170} w={1060} sz={48} m1={wf(scene, 1, 'four by four')} m2={wf(scene, 2, 'at least one')} m3={wf(scene, 3, 'squares count')} />
      <ChoiceRow x={800} y={540} starts={starts} pulses={words} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g: G = { ox: 180, oy: 200, u: 120, n: 4 };
  const a1 = wf(scene, 0, 'one little'), a2 = wf(scene, 0, 'long strip'), a3 = wf(scene, 0, 'whole');
  const L2 = at(scene, 1);
  const b1 = wf(scene, 1, 'one middle'), b2 = wf(scene, 1, 'or two'), b3 = wf(scene, 1, 'all four');
  const L2end = at(scene, 2);
  return (
    <>
      <Stage>
        <GridBase g={g} />
        <Box g={g} r={[1, 1]} c={[1, 1]} start={a1} end={a2} color={VIO} fill={VIO} sw={10} />
        <Box g={g} r={[1, 2]} c={[2, 4]} start={a2} end={a3} color={VIO} fill={VIO} sw={10} />
        <Box g={g} r={[1, 4]} c={[1, 4]} start={a3} end={L2} color={VIO} fill={VIO} sw={10} />
        {/* L2: rectangles that count */}
        <Box g={g} r={[3, 4]} c={[3, 4]} start={b1} end={b2} color={OK} fill={OK} fo={0.12} sw={10} />
        <Box g={g} r={[3, 3]} c={[3, 3]} start={b1} end={b2} color={GRN} fill={GRN} fo={0.6} sw={0} />
        <Box g={g} r={[2, 3]} c={[1, 2]} start={b2} end={b3} color={OK} fill={OK} fo={0.12} sw={10} />
        <Box g={g} r={[2, 3]} c={[2, 2]} start={b2} end={b3} color={GRN} fill={GRN} fo={0.6} sw={0} />
        <Box g={g} r={[2, 3]} c={[2, 3]} start={b3} end={L2end} color={OK} fill={GRN} fo={0.6} sw={10} />
      </Stage>
      <Label x={900} y={290} start={wf(scene, 0, 'grid lines')} end={L2} w={900} size={64} color={VIO}>sides on grid lines</Label>
      <Label x={900} y={290} start={b1} end={b2} size={64} color={GRN}>covers 1 middle square</Label>
      <Label x={900} y={290} start={b2} end={b3} size={64} color={GRN}>covers 2 middle squares</Label>
      <Label x={900} y={290} start={b3} end={L2end} size={64} color={GRN}>covers all 4</Label>
      <Chip x={900} y={470} start={wf(scene, 1, 'just one')} color={OK} size={56}>at least 1 middle square ✓</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const g: G = { ox: 60, oy: 200, u: 100, n: 4 };
  return (
    <>
      <Stage><GridBase g={g} /></Stage>
      <QCard x={520} y={170} w={880} sz={48} />
      <ChoiceRow x={520} y={590} />
      <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
    </>
  );
};

// ---------- solution 1: row block x column block ----------
/** Frame near the end of a line's words (used where a visual lands on the last word). */
const lineEndTight = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return s.lines[i].from + ws[ws.length - 1][1];
};
const Split: SceneComponent = ({ scene }) => {
  const g: G = { ox: 330, oy: 230, u: 120, n: 4 };
  const rowsAt = wf(scene, 0, 'block of rows'), colsAt = wf(scene, 0, 'block of columns');
  const crossAt = lineEndTight(scene, 0);
  const t2r = wf(scene, 1, 'rows'), t2c = wf(scene, 1, 'columns');
  const t3 = wf(scene, 2, 'cross');
  return (
    <>
      <Stage>
        <GridBase g={g} />
        <RowBand g={g} r={[1, 2]} start={rowsAt} color={VIO} />
        <ColBand g={g} c={[3, 4]} start={colsAt} color={AMB} />
        <Box g={g} r={[1, 2]} c={[3, 4]} start={crossAt} color={VIO} fill="#ffffff" fo={0} sw={10} />
        {/* L2 brackets on the middle rows and columns */}
        <Br x1={gx(g, 1) - 22} y1={gy(g, 2) + 6} x2={gx(g, 1) - 22} y2={gy(g, 4) - 6} start={t2r} />
        <Br x1={gx(g, 2) + 6} y1={gy(g, 1) - 22} x2={gx(g, 4) - 6} y2={gy(g, 1) - 22} start={t2c} />
        {/* L3: the shared middle row and column of the rectangle glow, their crossing flashes */}
        <Box g={g} r={[2, 2]} c={[3, 4]} start={t3} color={GRN} fill={GRN} fo={0.3} sw={0} />
        <Box g={g} r={[1, 2]} c={[3, 3]} start={wf(scene, 2, 'middle column')} color={GRN} fill={GRN} fo={0.3} sw={0} />
        <Box g={g} r={[2, 2]} c={[3, 3]} start={wf(scene, 2, 'middle square')} color={GRN} fill={GRN} fo={0.75} sw={8} />
        <CellCheck g={g} r={2} c={3} start={wf(scene, 2, 'middle square') + 4} />
      </Stage>
      <GridLabels g={g} start={0} />
      <Label x={860} y={250} start={wf(scene, 0, 'every rectangle')} end={INF} size={52} color={C.ink}>
        rectangle = <span style={{ color: VIO }}>row block</span> × <span style={{ color: AMB }}>column block</span>
      </Label>
      <Label x={900} y={400} w={960} start={wf(scene, 1, 'hits')} size={52} color={GRN}>
        hits the middle exactly when rows reach the middle AND columns reach the middle
      </Label>
      <Chip x={900} y={620} start={wf(scene, 3, 'row two')} color={VIO} soft size={52}>row 2</Chip>
      <Chip x={1160} y={620} start={wf(scene, 3, 'column three')} color={AMB} soft size={52}>column 3</Chip>
      <Chip x={900} y={730} start={wf(scene, 3, 'column three')} color={OK} size={52}>holds a middle square ✓</Chip>
    </>
  );
};
/** A teal bracket line with small end ticks (horizontal or vertical). */
const Br: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number }> = ({ x1, y1, x2, y2, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const vert = x1 === x2;
  const p = ease(f, start, 10);
  return (
    <g stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={p}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      {vert ? (
        <>
          <line x1={x1} y1={y1} x2={x1 + 16} y2={y1} />
          <line x1={x2} y1={y2} x2={x2 + 16} y2={y2} />
        </>
      ) : (
        <>
          <line x1={x1} y1={y1} x2={x1} y2={y1 + 16} />
          <line x1={x2} y1={y2} x2={x2} y2={y2 + 16} />
        </>
      )}
    </g>
  );
};

// ---------- solution 1: count row blocks ----------
const SX = (i: number) => 760 + i * 54 + GROUP[i] * 30;
const Rows: SceneComponent = ({ scene }) => {
  const g: G = { ox: 170, oy: 210, u: 110, n: 4 };
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const lit = wf(scene, 0, 'five', 0, -4);
  const gs = [wf(scene, 1, 'four'), wf(scene, 1, 'then three'), wf(scene, 1, 'two', 0, 0, 0), wf(scene, 1, 'one more')];
  const strokeAt = (i: number) => gs[GROUP[i]] + (i - STRIPS.findIndex((_, j) => GROUP[j] === GROUP[i])) * 6;
  const topRow = wf(scene, 3, 'top row'), botRow = wf(scene, 3, 'bottom row');
  const justTwo = wf(scene, 4, 'just two');
  const tags: [string, number][] = [['4', gs[0]], ['3', gs[1]], ['2', gs[2]], ['1', gs[3]]];
  const gcx = (k: number) => {
    const idx = STRIPS.map((_, j) => j).filter((j) => GROUP[j] === k);
    return (SX(idx[0]) + SX(idx[idx.length - 1]) + 40) / 2;
  };
  const SY = 250;
  return (
    <>
      <Stage>
        <GridBase g={g} />
        {[0, 1, 2, 3, 4].map((k) => <LitLine key={k} g={g} k={k} start={lit + k * 6} end={gs[0] + 20} />)}
        <RowBand g={g} r={[1, 1]} start={topRow} end={botRow} color={RED} fo={0.3} />
        <RowBand g={g} r={[4, 4]} start={botRow} end={L5} color={RED} fo={0.3} />
        {STRIPS.map((s, i) => (
          <MStrip key={i} x={SX(i)} y={SY} cell={40} vertical rng={s} color={VIO} start={strokeAt(i)} redAt={i === 0 ? topRow : i === 9 ? botRow : INF} greyAt={i === 0 || i === 9 ? justTwo : INF} />
        ))}
        <TealStripBand start={L3} end={L4} />
      </Stage>
      {[0, 1, 2, 3, 4].map((k) => (
        <Label key={k} x={g.ox + 4 * g.u + 28} y={g.oy + k * g.u - 30} start={lit + k * 6} end={gs[0] + 20} size={48} color={VIO}>{String(k + 1)}</Label>
      ))}
      {tags.map(([t, s], k) => (
        <Label key={t} x={gcx(k)} y={SY + 168} center start={s} size={48} color={VIO}>{t}</Label>
      ))}
      <EqSplit x={760} y={520} parts={[[T`4 +`, wf(scene, 1, 'four')], [T`3 +`, wf(scene, 1, 'then three')], [T`2 +`, gs[2]], [T`1 =`, gs[3]], [T`10`, wf(scene, 1, 'ten')]]} lastColor={VIO} />
      <Label x={1430} y={250} w={430} start={wf(scene, 2, 'no gaps')} end={L4} size={48} color={GRN}>no gaps, can&apos;t jump over</Label>
      <Label x={1430} y={400} start={topRow} end={botRow} size={48} color={RED}>above</Label>
      <Label x={1430} y={400} start={botRow} end={L5} size={48} color={RED}>below</Label>
      <EqSplit x={760} y={620} parts={[[T`10 - 2 =`, wf(scene, 4, 'ten minus two')], [T`8`, wf(scene, 4, 'eight')]]} lastColor={GRN} />
      <Chip x={760} y={730} start={wf(scene, 4, 'eight')} color={GRN} size={52}>8 row blocks reach the middle</Chip>
    </>
  );
};
/** Teal frame around rows 2-3 of all ten strips (the middle rows). */
const TealStripBand: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 6, 6));
  const x0 = SX(0) - 10, x1 = SX(9) + 40 + 10;
  return <rect x={x0} y={250 + 40} width={x1 - x0} height={80} fill={GRN} fillOpacity={0.16 * o} stroke={GRN} strokeWidth={6} strokeOpacity={o} rx={6} />;
};

// ---------- solution 1: multiply ----------
const Count: SceneComponent = ({ scene }) => {
  const g: G = { ox: 170, oy: 210, u: 110, n: 4 };
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const turn = wf(scene, 0, 'turned sideways');
  const eight = wf(scene, 0, 'eight');
  const ts = [wf(scene, 1, 'any'), wf(scene, 1, 'pairs'), wf(scene, 1, 'column blocks'), wf(scene, 1, 'eight times', 0, -10)];
  const ends = [ts[1], ts[2], ts[3], L3];
  const EX: { r: Rng; c: Rng; cell: [number, number] }[] = [
    { r: [1, 2], c: [1, 2], cell: [2, 2] },
    { r: [2, 4], c: [3, 4], cell: [2, 3] },
    { r: [3, 3], c: [2, 3], cell: [3, 2] },
    { r: [1, 4], c: [2, 2], cell: [3, 2] },
  ];
  const sixty = wf(scene, 2, 'sixty-four');
  const endL3 = lineEnd(scene, 2);
  return (
    <>
      <Stage>
        <GridBase g={g} />
        {EX.map((e, i) => (
          <g key={i}>
            <RowBand g={g} r={e.r} start={ts[i]} end={ends[i]} color={VIO} fo={0.22} />
            <ColBand g={g} c={e.c} start={ts[i]} end={ends[i]} color={AMB} fo={0.22} />
            <Box g={g} r={e.r} c={e.c} start={ts[i] + 4} end={ends[i]} color={VIO} fill="#ffffff" fo={0} sw={10} />
            <Box g={g} r={[e.cell[0], e.cell[0]]} c={[e.cell[1], e.cell[1]]} start={ts[i] + 8} end={ends[i]} color={GRN} fill={GRN} fo={0.8} sw={0} />
          </g>
        ))}
        {STRIPS.map((s, i) => (
          <MStrip key={i} x={760} y={220 + i * 44} cell={34} vertical={false} rng={s} color={AMB} start={turn + i * 4} greyAt={i === 0 || i === 9 ? 0 : INF} />
        ))}
      </Stage>
      <Chip x={960} y={290} start={eight} color={AMB} size={56}>8 column blocks</Chip>
      <EqQ x={960} y={430} pre={T`8 \times 8 =`} ans="64" start={wf(scene, 1, 'eight times eight')} q={wf(scene, 1, 'gives')} flip={sixty} />
      <ChoiceRow x={760} y={690} greenAt={sixty} />
      <Confetti x={1650} y={460} start={sixty} seed={5} />
      <Badge x={1650} y={460} value="64" start={sixty} />
      <Chime start={endL3} />
    </>
  );
};

// ---------- solution 2: take away the misses ----------
const Sol2: SceneComponent = ({ scene }) => {
  const g: G = { ox: 170, oy: 210, u: 110, n: 4 };
  const L3 = at(scene, 2), L7 = at(scene, 6), L8 = at(scene, 7);
  const top = wf(scene, 3, 'top row'), bot = wf(scene, 3, 'bottom row');
  const L5 = at(scene, 4);
  const left = wf(scene, 4, 'left column'), right = wf(scene, 4, 'right column');
  const L6 = at(scene, 5);
  const corner = wf(scene, 5, 'four corner');
  const px = 900;
  return (
    <>
      <Stage>
        <GridBase g={g} />
        <RowBand g={g} r={[1, 1]} start={top} end={bot} color={RED} fo={0.32} />
        <RowBand g={g} r={[4, 4]} start={bot} end={L5} color={RED} fo={0.32} />
        <ColBand g={g} c={[1, 1]} start={left} end={right} color={RED} fo={0.32} />
        <ColBand g={g} c={[4, 4]} start={right} end={L7} color={RED} fo={0.32} />
        <RowBand g={g} r={[1, 1]} start={L6} end={L7} color={RED} fo={0.14} />
        <RowBand g={g} r={[4, 4]} start={L6} end={L7} color={RED} fo={0.14} />
        <ColBand g={g} c={[1, 1]} start={L6} end={L7} color={RED} fo={0.14} />
        {([[1, 1], [1, 4], [4, 1], [4, 4]] as [number, number][]).map(([r, c], i) => (
          <Box key={i} g={g} r={[r, r]} c={[c, c]} start={corner + i * 5} end={L7} color={AMB} fill={AMB} fo={0.55} sw={8} />
        ))}
      </Stage>
      <Label x={px} y={175} start={wf(scene, 0, 'count all')} size={64} color={C.ink}>all <span style={{ color: RED }}>−</span> misses</Label>
      <EqSplit x={px} y={260} parts={[[T`10 \times 10 =`, wf(scene, 1, 'ten row blocks')], [T`100`, wf(scene, 1, 'one hundred')]]} />
      <Win from={L3} to={L7}>
        <Chip x={px} y={350} start={wf(scene, 2, 'its rows')} color={RED} soft size={48}>rows miss the middle</Chip>
        <Chip x={px} y={430} start={wf(scene, 2, 'or its columns')} color={RED} soft size={48}>or columns miss the middle</Chip>
      </Win>
      <EqSplit x={px} y={530} end={L7} parts={[[T`2 \times 10 =`, wf(scene, 3, 'two row blocks')], [T`20`, wf(scene, 3, 'twenty')]]} />
      <Label x={px + 400} y={535} start={wf(scene, 3, 'two row blocks')} end={L7} size={48} color={RED}>rows in one edge row</Label>
      <EqSplit x={px} y={620} end={L7} parts={[[T`20`, wf(scene, 4, 'twenty more')]]} />
      <Label x={px + 120} y={626} start={wf(scene, 4, 'twenty more')} end={L7} size={48} color={RED}>columns in one edge column</Label>
      <Chip x={px} y={720} start={corner} end={L7} color={AMB} size={48}>4 corners: counted twice</Chip>
      <Win from={L7} to={INF}>
        <EqSplit x={px} y={350} parts={[[T`20 +`, wf(scene, 6, 'twenty')], [T`20 -`, wf(scene, 6, 'twenty', 0, 0, 1)], [T`4 =`, wf(scene, 6, 'four')], [T`36`, wf(scene, 6, 'thirty-six')], [W('misses'), wf(scene, 6, 'misses')]]} lastColor={RED} />
        <EqSplit x={px} y={460} parts={[[T`100 - 36 =`, wf(scene, 6, 'one hundred')], [T`64`, wf(scene, 6, 'sixty-four')]]} lastColor={OK} />
      </Win>
      <Label x={px} y={580} start={L8} w={900} size={52} color={VIO}>When to use it:</Label>
      <Label x={px} y={650} start={wf(scene, 7, 'the misses')} size={52} color={C.ink}>the misses are easier to spot</Label>
      <Label x={px} y={715} start={wf(scene, 7, 'than the')} size={52} color={C.ink}>than the hits</Label>
    </>
  );
};

// ---------- traps ----------
const CW = 450, CY = 150, CH = 690;
const cx = (k: number) => 45 + k * 458;
const TCard: React.FC<{ k: number; from: number; bright: [number, number]; head: string; children: React.ReactNode }> = ({ k, from, bright, head, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const on = f >= bright[0] && f < bright[1];
  const o = ease(f, from, 8) * (on ? 1 : 0.45);
  return (
    <div style={{ position: 'absolute', left: cx(k), top: CY, width: CW, height: CH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 14, textAlign: 'center', fontSize: 80, fontWeight: 900, color: RED }}>{head}</div>
      {children}
    </div>
  );
};
/** Small n×n grid inside a card: middle block teal; `fills` colours single cells by [r,c]. */
const MiniGrid: React.FC<{ top: number; u: number; fills?: (r: number, c: number, f: number) => string | null; outline?: number }> = ({ top, u, fills, outline }) => {
  const f = useCurrentFrame();
  const Wd = 4 * u;
  const x0 = (CW - 12 - Wd) / 2;
  return (
    <svg style={{ position: 'absolute', left: x0, top }} width={Wd + 8} height={Wd + 8} viewBox={`-4 -4 ${Wd + 8} ${Wd + 8}`}>
      <rect x={0} y={0} width={Wd} height={Wd} fill="#fff" />
      {[1, 2, 3, 4].flatMap((r) => [1, 2, 3, 4].map((c) => {
        const mid = r >= 2 && r <= 3 && c >= 2 && c <= 3;
        const fc = fills ? fills(r, c, f) : null;
        return <rect key={`${r}${c}`} x={(c - 1) * u} y={(r - 1) * u} width={u} height={u} fill={fc ?? (mid ? GRN : '#fff')} fillOpacity={fc ? 0.7 : mid ? 0.35 : 1} stroke="#333" strokeOpacity={0.6} strokeWidth={outline ?? 3} />;
      }))}
    </svg>
  );
};
const CL: React.FC<{ y: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ y, start, end = INF, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: 20, right: 20, top: y, textAlign: 'center', fontSize: 48, fontWeight: 800, lineHeight: 1.2, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
const CEq: React.FC<{ y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}><Tex tex={tex} size={size} color={color} /></div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const border = (r: number, c: number) => r === 1 || r === 4 || c === 1 || c === 4;
  const t5 = wf(scene, 4, 'twelve'), t6 = wf(scene, 5, 'one by one');
  const t7 = wf(scene, 6, 'four');
  return (
    <>
      <TCard k={0} from={L(0)} bright={[L(0), L(1)]} head="36">
        <CL y={120} start={wf(scene, 0, 'miss')} color={RED}>the misses</CL>
        <CL y={200} start={wf(scene, 0, 'take them away')} color={C.muted}>↓</CL>
        <CEq y={290} start={wf(scene, 0, 'one hundred')} tex={T`100 - 36`} />
      </TCard>
      <TCard k={1} from={L(1)} bright={[L(1), L(3)]} head="60">
        <CEq y={130} start={wf(scene, 1, 'twenty')} tex={T`100 - 20 - 20`} size={50} />
        <MiniGrid top={340} u={44} fills={(r, c, f) => ((r === 1 || r === 4) && (c === 1 || c === 4) && f >= wf(scene, 1, 'four corners') ? AMB : null)} />
        <CL y={550} start={wf(scene, 1, 'four corners')} end={L(2)} color={AMB}>4 corners counted twice</CL>
        <CEq y={215} start={wf(scene, 2, 'one hundred')} tex={T`100 - 40 = 60`} size={50} />
        <CL y={550} start={wf(scene, 2, 'four rectangles')} color={RED}>4 too many: 60 vs 64</CL>
      </TCard>
      <TCard k={2} from={L(3)} bright={[L(3), L(5)]} head="84">
        <CEq y={130} start={wf(scene, 3, 'hundred', 0, 0)} tex={T`100 - 16 = 84`} size={50} />
        <MiniGrid top={215} u={36} fills={(r, c, f) => (border(r, c) && f >= t5 ? RED : null)} />
        <CL y={375} start={t5} color={RED}>12 squares miss</CL>
        <CL y={435} start={wf(scene, 4, 'middle four')} color={GRN}>middle 4 count!</CL>
        <CL y={495} start={wf(scene, 4, 'twenty-four')} color={RED}>+ 24 bigger ones miss</CL>
      </TCard>
      <TCard k={3} from={L(5)} bright={[L(5), 1e9]} head="16">
        <MiniGrid top={140} u={44} outline={7} fills={(r, c, f) => (f >= t7 ? ((r >= 2 && r <= 3 && c >= 2 && c <= 3) ? GRN : GREY) : null)} />
        <CL y={360} start={t6} end={L(6)} color={RED}>only 1 × 1 squares</CL>
        <CL y={360} start={t7} color={GRN}>only 4 are middle squares</CL>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g: G = { ox: 220, oy: 200, u: 100, n: 5 };
  const t3 = wf(scene, 0, 'three by three');
  return (
    <>
      <Stage>
        <GridBase g={g} pulse={t3} />
      </Stage>
      <Chip x={900} y={230} start={wf(scene, 0, 'five by five')} color={VIO} soft size={64}>5 × 5 grid</Chip>
      <Chip x={900} y={350} start={t3} color={GRN} soft size={64}>middle 3 × 3 shaded</Chip>
      <VCard x={800} y={500} w={1060} sz={52} start={at(scene, 1)} nineAt={wf(scene, 1, 'those nine')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g: G = { ox: 100, oy: 200, u: 100, n: 5 };
  return (
    <>
      <Stage><GridBase g={g} /></Stage>
      <VCard x={700} y={200} w={700} sz={48} start={0} nineAt={0} />
      <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const g: G = { ox: 150, oy: 210, u: 100, n: 5 };
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const six = wf(scene, 0, 'six');
  const top = wf(scene, 1, 'top row'), bot = wf(scene, 1, 'bottom row');
  const flip = wf(scene, 3, 'one hundred sixty-nine');
  const end = lineEnd(scene, 3);
  const nums = sq(scene, 0, 'five four three two one fifteen', 'pair');
  const px = 800;
  return (
    <>
      <Stage>
        <GridBase g={g} />
        {[0, 1, 2, 3, 4, 5].map((k) => <LitLine key={k} g={g} k={k} start={six + k * 5} end={L2} />)}
        <RowBand g={g} r={[1, 1]} start={top} end={bot} color={RED} fo={0.3} />
        <RowBand g={g} r={[5, 5]} start={bot} end={L5} color={RED} fo={0.3} />
      </Stage>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <Label key={k} x={g.ox + 5 * g.u + 30} y={g.oy + k * g.u - 30} start={six + k * 5} end={L2} size={48} color={VIO}>{String(k + 1)}</Label>
      ))}
      <Win from={0} to={L5}>
        <EqSplit x={px} y={250} size={64} parts={[[T`5`, nums[0]], [T`+ 4`, nums[1]], [T`+ 3`, nums[2]], [T`+ 2`, nums[3]], [T`+ 1`, nums[4]], [T`= 15`, nums[5]]]} lastColor={VIO} />
        <EqSplit x={px} y={360} size={64} parts={[[T`15 - 2 =`, wf(scene, 1, 'only two')], [T`13`, wf(scene, 1, 'thirteen')]]} lastColor={GRN} />
        <EqQ x={px} y={470} pre={T`13 \times 13 =`} ans="169" start={wf(scene, 2, 'thirteen times')} q={wf(scene, 2, 'times thirteen is', 2)} flip={flip} />
        <Confetti x={1650} y={520} start={end} seed={9} />
        <Badge x={1650} y={520} value="169" start={end} />
      </Win>
      <Win from={L5} to={L6}>
        <EqSplit x={px} y={250} size={64} parts={[[T`15 \times 15 =`, wf(scene, 4, 'fifteen times')], [T`225`, wf(scene, 4, 'twenty-five')]]} />
        <EqSplit x={px} y={370} size={64} parts={[[T`30 +`, wf(scene, 4, 'thirty')], [T`30 -`, wf(scene, 4, 'thirty', 0, 0, 1)], [T`4 =`, wf(scene, 4, 'four', 0, 0, 1)], [T`56`, wf(scene, 4, 'fifty-six')]]} />
        <Label x={px} y={470} start={wf(scene, 4, 'two times')} size={48} color={VIO}>30 = 2 edge rows × 15</Label>
        <Label x={px} y={540} start={wf(scene, 4, 'twice')} size={48} color={AMB}>30 = 2 edge columns × 15</Label>
        <Label x={px} y={610} start={wf(scene, 4, 'four', 0, 0, 1)} size={48} color={RED}>4 = corners twice</Label>
      </Win>
      <Win from={L6} to={INF}>
        <EqSplit x={px} y={250} size={64} parts={[[T`225 - 56 =`, wf(scene, 5, 'minus')], [T`169 \;\checkmark`, wf(scene, 5, 'sixty-nine')]]} lastColor={OK} />
        <EqSplit x={px} y={370} size={64} parts={[[T`30 + 30 - 4 =`, L6], [T`56`, L6]]} />
        <Chip x={px} y={500} start={wf(scene, 5, 'it matches')} color={OK} size={64}>It matches!</Chip>
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g: G = { ox: 200, oy: 250, u: 110, n: 4 };
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const a = wf(scene, 0, 'row block');
  return (
    <>
      <Win from={0} to={L2}>
        <Stage>
          <GridBase g={g} />
          <RowBand g={g} r={[1, 2]} start={a} color={VIO} />
          <ColBand g={g} c={[3, 4]} start={wf(scene, 0, 'column block')} color={AMB} />
          <Box g={g} r={[1, 2]} c={[3, 4]} start={wf(scene, 0, 'count each')} color={VIO} fill="#ffffff" fo={0} sw={10} />
        </Stage>
        <Label x={820} y={270} start={wf(scene, 0, 'a rectangle')} size={52} color={C.ink}>
          rectangle = <span style={{ color: VIO }}>row block</span> × <span style={{ color: AMB }}>column block</span>
        </Label>
        <Chip x={820} y={470} start={wf(scene, 0, 'count each')} color={GRN} size={60}>count each on its own</Chip>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Label x={960} y={300} start={L2 + 4} center size={72} weight={900} color={C.ink}>Or: all <span style={{ color: RED }}>−</span> misses</Label>
        <Chip x={960} y={470} center start={wf(scene, 1, 'counted twice')} color={AMB} size={60}>add back what you took away twice</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the puzzle hunt!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-rows': Rows,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): 4x4 grid, shaded middle, one rectangle reaching it. No answer.
export const Thumb: React.FC = () => {
  const u = 128;
  const Wd = 4 * u;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Touch the', <span key="u" style={{ color: GRN }}>Center?</span>]}>
      <svg width={Wd + 40} height={Wd + 40} viewBox={`-20 -20 ${Wd + 40} ${Wd + 40}`}>
        <rect x={0} y={0} width={Wd} height={Wd} fill="#fff" />
        <rect x={u} y={u} width={2 * u} height={2 * u} fill={GRN} fillOpacity={0.4} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} stroke="#333" strokeOpacity={0.6} strokeWidth={6}>
            <line x1={0} y1={i * u} x2={Wd} y2={i * u} />
            <line x1={i * u} y1={0} x2={i * u} y2={Wd} />
          </g>
        ))}
        <rect x={u} y={u} width={2 * u} height={2 * u} fill="none" stroke={GRN} strokeWidth={9} />
        <rect x={u} y={0} width={3 * u} height={3 * u} fill={VIO} fillOpacity={0.12} stroke={VIO} strokeWidth={14} strokeLinejoin="round" />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
