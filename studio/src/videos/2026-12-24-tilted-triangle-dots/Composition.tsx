import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-tilted-triangle-dots';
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
const BOT = '#3c83f6'; // lower / right side
const TOP = '#d6409f'; // left side
const FILL = 'rgba(123, 97, 255, 0.13)';
const CUT = 'rgba(239, 67, 67, 0.20)';

// ---------- word timing (words.json) ----------
type Words = Record<string, unknown>;
const NW = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`] as [string, number][]).flatMap(([w, fr]) => w.split('-').map((p) => [p, fr] as [string, number]));
/** Scene-relative frame of a spoken phrase in line i (`skip` words into the phrase, `nth` occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = NW(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order, optionally behind a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = NW(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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
/** Start of voiced segment k of line i (for lines whose word times are noisy). */
const sg = (s: Scene, i: number, k: number) => s.lines[i].from + ((WORDS as unknown as Words)[`${s.id}:${i}:segs`] as [number, number][])[k][0];
const lineEnd = (s: Scene, i: number) => {
  const ws = NW(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- HTML building blocks ----------
const W = (t: string) => <span>{t}</span>;
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, gap = 12,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

/** Maths label placed relative to an anchor point: `ax`/`ay` in 0..1 say which corner of the label sits on the point. */
const MLabel: React.FC<{ x: number; y: number; ax?: number; ay?: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({
  x, y, ax = 0, ay = 0, start, end = INF, tex, size = 56, color = C.ink,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${-ax * 100}%, ${-ay * 100}%) scale(${0.85 + 0.15 * ease(f, start, 10)})`, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)),
      background: 'rgba(246,247,251,0.92)', borderRadius: 14, padding: '0 10px' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card + choices ----------
const CH: [string, string][] = [['A', '43'], ['B', '44'], ['C', '45'], ['D', '46'], ['E', '47']];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; sz?: number; instant?: boolean; from?: number; children: React.ReactNode }> = ({ x = 1030, y = 135, w = 850, sz = 48, instant = false, from = 0, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...(instant ? {} : fadeUp(f, from, 8)) }}>
      {children}
    </div>
  );
};
type Marks = { o?: number; p?: number; q?: number; w?: number; s?: number };
const MainPrompt: React.FC<{ m?: Marks }> = ({ m = {} }) => (
  <>
    A triangle has corners at {mk(m.o ?? INF, '(0, 0)')}, {mk(m.p ?? INF, '(12, 5)')} and {mk(m.q ?? INF, '(3, 9)')}. How many points with {mk(m.w ?? INF, 'whole‑number coordinates')} are {mk(m.s ?? INF, 'strictly inside')} the triangle?
  </>
);
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number; instant?: boolean }> = ({ x, y, pulses = [], greenAt = INF, start = 0, gap = 10, instant = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...(instant ? {} : fadeUp(f, start, 8)) }}>
      {CH.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 16px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{l}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- coordinate figure (SVG) ----------
type Geo = { u: number; ox: number; oy: number };
type Pt = [number, number];
const G1: Geo = { u: 68, ox: 110, oy: 760 };
const GV: Geo = { u: 95, ox: 180, oy: 760 };
const GS: Geo = { u: 34, ox: 220, oy: 832 }; // small figures for the pause cards
const GSV: Geo = { u: 50, ox: 220, oy: 845 };
const px = (g: Geo, x: number) => g.ox + g.u * x;
const py = (g: Geo, y: number) => g.oy - g.u * y;
const PM: Pt[] = [[0, 0], [12, 5], [3, 9]];
const PVAR: Pt[] = [[0, 0], [8, 3], [2, 6]];
const EDGE: Pt[] = [[0, 0], [1, 3], [2, 6], [3, 9], [12, 5]];
const EDGEV: Pt[] = [[0, 0], [8, 3], [6, 4], [4, 5], [2, 6], [1, 3]];
const run = (y: number, a: number, b: number): Pt[] => Array.from({ length: b - a + 1 }, (_, i) => [a + i, y]);
const ROWS: [number, number][] = [[1, 2], [1, 4], [2, 7], [2, 9], [2, 11], [3, 9], [3, 7], [3, 5]]; // rows y = 1..8: first and last inside x
const ROW = (y: number) => run(y, ROWS[y - 1][0], ROWS[y - 1][1]);
const INSIDE: Pt[] = ROWS.flatMap((_, i) => ROW(i + 1));
const VINSIDE: Pt[] = [...run(1, 1, 2), ...run(2, 1, 5), ...run(3, 2, 7), ...run(4, 2, 5), ...run(5, 2, 3)];
const leftX = (y: number) => y / 3;
const rightX = (y: number) => (y <= 5 ? (12 * y) / 5 : 12 - (9 * (y - 5)) / 4);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);
const HALO = { paintOrder: 'stroke', stroke: '#f6f7fb', strokeWidth: 10, strokeLinejoin: 'round' } as const;

const Axes: React.FC<{ g: Geo; nx: number; ny: number; ticks?: boolean; start?: number }> = ({ g, nx, ny, ticks = true, start = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <g opacity={o}>
      <line x1={px(g, 0)} y1={py(g, 0)} x2={px(g, nx + 0.45)} y2={py(g, 0)} stroke={MET} strokeWidth={5} strokeLinecap="round" />
      <line x1={px(g, 0)} y1={py(g, 0)} x2={px(g, 0)} y2={py(g, ny + 0.45)} stroke={MET} strokeWidth={5} strokeLinecap="round" />
      {Array.from({ length: nx + 1 }, (_, k) => (
        <g key={`x${k}`}>
          <line x1={px(g, k)} y1={py(g, 0) - 8} x2={px(g, k)} y2={py(g, 0) + 8} stroke={MET} strokeWidth={4} />
          {ticks && <text x={px(g, k)} y={py(g, 0) + 48} textAnchor="middle" fontSize={48} fontWeight={700} fill={MET}>{k}</text>}
        </g>
      ))}
      {Array.from({ length: ny }, (_, k) => (
        <g key={`y${k + 1}`}>
          <line x1={px(g, 0) - 8} y1={py(g, k + 1)} x2={px(g, 0) + 8} y2={py(g, k + 1)} stroke={MET} strokeWidth={4} />
          {ticks && <text x={px(g, 0) - 22} y={py(g, k + 1) + 17} textAnchor="end" fontSize={48} fontWeight={700} fill={MET}>{k + 1}</text>}
        </g>
      ))}
    </g>
  );
};
const Poly: React.FC<{ g: Geo; pts: Pt[]; fill?: string; stroke?: string; sw?: number; dash?: string; start?: number; end?: number; opacity?: number }> = ({
  g, pts, fill = 'none', stroke = 'none', sw = 6, dash, start = 0, end = INF, opacity = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <polygon points={pts.map(([x, y]) => `${px(g, x)},${py(g, y)}`).join(' ')} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash}
      opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * opacity} />
  );
};
const Seg: React.FC<{ g: Geo; a: Pt; b: Pt; color: string; sw?: number; start: number; end?: number; dash?: string }> = ({ g, a, b, color, sw = 6, start, end = INF, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return (
    <line x1={px(g, a[0])} y1={py(g, a[1])} x2={px(g, a[0] + (b[0] - a[0]) * p)} y2={py(g, a[1] + (b[1] - a[1]) * p)} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, end - 7, 7)} />
  );
};

// corner label anchors, kept clear of the sides, the ticks and the question card
type Anchor = [number, number, 'start' | 'end'];
const OFF_MAIN: Anchor[] = [[126, -12, 'start'], [74, 80, 'end'], [32, 4, 'start']];
const OFF_VAR: Anchor[] = [[130, -10, 'start'], [66, 74, 'end'], [20, -4, 'start']];
const CornerLabels: React.FC<{ g: Geo; pts: Pt[]; starts: number[]; off?: Anchor[]; end?: number }> = ({ g, pts, starts, off = OFF_MAIN, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {pts.map(([x, y], i) => {
        if (f < starts[i] || f >= end) return null;
        const [dx, dy, a] = off[i];
        const o = ease(f, starts[i], 8) * (1 - ease(f, end - 7, 7));
        return (
          <text key={i} x={px(g, x) + dx} y={py(g, y) + dy} textAnchor={a} fontSize={48} fontWeight={800} fill={C.ink} opacity={o} {...HALO}>
            {`(${x}, ${y})`}
          </text>
        );
      })}
    </>
  );
};
/** One dot's colour over time: the latest event at or before the current frame wins. */
type Ev = Record<string, [number, string][]>;
const addEv = (ev: Ev, pts: Pt[], starts: number | number[], color: string) => {
  pts.forEach(([x, y], i) => {
    const k = `${x},${y}`;
    (ev[k] ??= []).push([Array.isArray(starts) ? starts[i] : starts, color]);
  });
  return ev;
};
const Dots: React.FC<{ g: Geo; nx: number; ny: number; ev?: Ev; grid?: number; gridOpacity?: number; corners?: Pt[]; cornersFrom?: number; gridEnd?: number }> = ({
  g, nx, ny, ev = {}, grid = INF, gridOpacity = 1, corners = [], cornersFrom = INF, gridEnd = INF,
}) => {
  const f = useCurrentFrame();
  const out: React.ReactNode[] = [];
  for (let x = 0; x <= nx; x++) {
    for (let y = 0; y <= ny; y++) {
      const k = `${x},${y}`;
      const list = (ev[k] ?? []).filter(([s]) => f >= s).sort((a, b) => a[0] - b[0]);
      const cur = list.length ? list[list.length - 1] : null;
      const isCorner = corners.some(([cx, cy]) => cx === x && cy === y);
      const gridO = grid < INF ? ease(f, grid, 14) * (1 - ease(f, gridEnd - 8, 8)) * gridOpacity : 0;
      if (cur && cur[1] !== GREY) {
        const r = 12 * Math.min(1.25, pop(f, cur[0]));
        out.push(<circle key={k} cx={px(g, x)} cy={py(g, y)} r={r} fill={cur[1]} stroke="#fff" strokeWidth={3} />);
      } else if (isCorner && f >= cornersFrom) {
        out.push(<circle key={k} cx={px(g, x)} cy={py(g, y)} r={11} fill={VIO} stroke="#fff" strokeWidth={3} opacity={ease(f, cornersFrom, 8)} />);
      } else if (cur && cur[1] === GREY) {
        out.push(<circle key={k} cx={px(g, x)} cy={py(g, y)} r={9} fill={GREY} opacity={Math.max(gridO, ease(f, cur[0], 6))} />);
      } else if (gridO > 0.01) {
        out.push(<circle key={k} cx={px(g, x)} cy={py(g, y)} r={7} fill={GREY} opacity={gridO} />);
      }
    }
  }
  return <>{out}</>;
};

const Ring: React.FC<{ g: Geo; x: number; y: number; start: number; color?: string }> = ({ g, x, y, start, color = VIO }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 26;
  if (t < 0 || t > 1) return null;
  return <circle cx={px(g, x)} cy={py(g, y)} r={16 + 30 * t} fill="none" stroke={color} strokeWidth={6} opacity={1 - t} />;
};

/** Dashed row line y = k. */
const RowLine: React.FC<{ k: number; start: number; color?: string; solid?: boolean; end?: number }> = ({ k, start, color = '#b0b8cc', solid = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <line x1={px(G1, 0)} y1={py(G1, k)} x2={px(G1, 12 * ease(f, start, 14))} y2={py(G1, k)} stroke={color} strokeWidth={solid ? 6 : 3} strokeDasharray={solid ? undefined : '10 10'} opacity={(solid ? 0.55 : 1) * (1 - ease(f, end - 7, 7))} />
  );
};
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; color: string }> = ({ x, y, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={px(G1, x)} cy={py(G1, y)} r={10 * Math.min(1.2, pop(f, start))} fill="#fff" stroke={color} strokeWidth={6} opacity={1 - ease(f, end - 7, 7)} />;
};

// ---------- tally table (sol1) ----------
const TX = 1020, TY = 135, RH = 60, X2 = 1300;
const Tally: React.FC<{ starts: Partial<Record<number, number>>; from?: number }> = ({ starts, from = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: TX, top: TY, width: 250, height: RH * 9 + 24, boxSizing: 'border-box', background: '#fff', borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, from, 10) }} />
      <div style={{ position: 'absolute', left: TX + 30, top: TY + 10, fontSize: 48, fontWeight: 900, color: MET, opacity: ease(f, from, 10) }}>y</div>
      <div style={{ position: 'absolute', left: TX + 118, top: TY + 10, fontSize: 48, fontWeight: 900, color: MET, opacity: ease(f, from, 10) }}>dots</div>
      <div style={{ position: 'absolute', left: TX + 92, top: TY + 12, width: 4, height: RH * 9, background: C.line, opacity: ease(f, from, 10) }} />
      {ROWS.map(([a, b], i) => {
        const k = i + 1, s = starts[k];
        if (s === undefined || f < s) return null;
        const p = ease(f, s, 8);
        return (
          <div key={k} style={{ position: 'absolute', left: TX, top: TY + 12 + RH * k, width: 250, height: RH, opacity: p, transform: `translateY(${(1 - p) * 10}px)`, background: f < s + 20 ? 'rgba(12,194,129,0.16)' : 'transparent', borderRadius: 12 }}>
            <div style={{ position: 'absolute', left: 30, top: 2, fontSize: 48, fontWeight: 800 }}>{k}</div>
            <div style={{ position: 'absolute', left: 140, top: 2, fontSize: 48, fontWeight: 900, color: GRN }}>{b - a + 1}</div>
          </div>
        );
      })}
    </>
  );
};

const stag = (a: number, n: number, d = 3) => Array.from({ length: n }, (_, i) => a + i * d);

// =====================================================================================
// scenes
// =====================================================================================
const Base: React.FC<{ ev?: Ev; grid?: number; gridOpacity?: number; labels?: number[]; off?: Anchor[]; children?: React.ReactNode; under?: React.ReactNode }> = ({ ev, grid = INF, gridOpacity = 1, labels, off, children, under }) => (
  <Svg>
    <Axes g={G1} nx={12} ny={9} />
    {under}
    <Poly g={G1} pts={PM} fill={FILL} stroke={VIO} />
    <Dots g={G1} nx={12} ny={9} grid={grid} gridOpacity={gridOpacity} corners={PM} cornersFrom={0} ev={ev} />
    {labels && <CornerLabels g={G1} pts={PM} starts={labels} off={off} />}
    {children}
  </Svg>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const how = wf(scene, 0, 'how many');
  const pulse = 1 + 0.12 * Math.sin(Math.max(0, f - how) / 5);
  return (
    <>
      <Base labels={[8, 16, 24]} />
      <div style={{ position: 'absolute', left: px(G1, 5) - 70, top: py(G1, 4.7) - 70, width: 140, height: 140, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: ease(f, how, 8), transform: `scale(${ease(f, how, 10) * pulse})`, boxShadow: '0 8px 24px rgba(123,97,255,0.4)' }}>?</div>
      <QCard from={scene.frames - 30}><MainPrompt /></QCard>
      <ChoiceRow x={1040} y={600} start={scene.frames - 30} />
      <Label x={1060} y={330} center={false} w={800} size={76} weight={900} start={how} end={scene.frames - 40}>
        <span>How many <span style={{ color: GRN }}>grid dots</span> hide inside?</span>
      </Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const o = wf(scene, 1, 'zero'), p = sg(scene, 1, 1), q = sg(scene, 1, 2);
  const pulses = ['forty three', 'forty four', 'forty five', 'forty six', 'forty seven'].map((w) => wf(scene, 3, w));
  return (
    <>
      <Base labels={[0, 0, 0]}>
        {PM.map(([x, y], i) => <Ring key={i} g={G1} x={x} y={y} start={[o, p, q][i]} />)}
      </Base>
      <QCard instant><MainPrompt m={{ o, p, q, w: wf(scene, 2, 'whole number'), s: wf(scene, 2, 'strictly') }} /></QCard>
      <ChoiceRow x={1040} y={600} pulses={pulses} instant />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const three = wf(scene, 0, 'three');
  const edge = wf(scene, 1, 'sitting');
  const o = ease(f, L2, 10);
  return (
    <>
      <Base labels={[0, 0, 0]}>
        <circle cx={px(G1, 3)} cy={py(G1, 4)} r={11} fill={GREY} stroke="#fff" strokeWidth={3} opacity={ease(f, three, 6) * (1 - ease(f, L2 - 10, 8))} />
        <text x={px(G1, 3) + 20} y={py(G1, 4) - 18} fontSize={48} fontWeight={800} fill={C.ink} opacity={ease(f, three, 8) * (1 - ease(f, L2 - 10, 8))} {...HALO}>(3, 4)</text>
        {/* a loose edge beside the triangle, not one of its sides */}
        <line x1={1150} y1={745} x2={1590} y2={625} stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={o} />
        <circle cx={1370} cy={685} r={18} fill={AMB} stroke="#fff" strokeWidth={4} opacity={ease(f, edge, 8)} />
      </Base>
      <QCard><MainPrompt m={{ w: 0, s: L2 }} /></QCard>
      <ChoiceRow x={1040} y={520} />
      <Chip x={1420} y={688} start={wf(scene, 1, "doesn't")} color={RED} size={56}>✗</Chip>
      <Label x={1040} y={782} center={false} size={48} color={RED} start={wf(scene, 1, 'right on')}>on an edge → doesn&apos;t count</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Axes g={GS} nx={12} ny={9} ticks={false} />
      <Poly g={GS} pts={PM} fill={FILL} stroke={VIO} sw={4} />
      <CornerLabels g={GS} pts={PM} starts={[0, 0, 0]} off={[[-14, 4, 'end'], [14, 16, 'start'], [16, 12, 'start']]} />
      <Dots g={GS} nx={12} ny={9} corners={PM} cornersFrom={0} />
    </Svg>
    <QCard x={60} y={125} w={1180}><MainPrompt /></QCard>
    <ChoiceRow x={60} y={405} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolSetup: SceneComponent = ({ scene }) => {
  const rowsAt = wf(scene, 1, 'rows');
  return (
    <>
      <Base grid={wf(scene, 0, 'dot grid')} labels={[0, 0, 0]} under={stag(rowsAt, 8, 5).map((s, i) => <RowLine key={i} k={i + 1} start={s} />)} />
      <Label x={1060} y={250} center={false} w={800} size={64} weight={900} start={wf(scene, 0, 'count one')}>One row at a time</Label>
      <Label x={1060} y={440} center={false} w={800} size={56} color={C.muted} start={wf(scene, 1, 'inside dots')}>Inside dots sit in rows 1 to 8</Label>
      <Label x={1060} y={630} center={false} w={800} size={56} color={VIO} start={wf(scene, 1, 'where each')}>Where does each row cross the edges?</Label>
    </>
  );
};

/** Label for a row crossing on the lower/right side, set off to the right on the same row line. */
const RightLbl: React.FC<{ y: number; start: number; end: number; tex: string }> = ({ y, start, end, tex }) => (
  <MLabel x={px(G1, rightX(y)) + 136} y={py(G1, y)} ay={0.65} start={start} end={end} tex={tex} color={BOT} />
);

const SolLower: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const c = [
    [wf(scene, 2, 'one third'), wf(scene, 2, 'two and two')],
    [wf(scene, 3, 'two thirds'), wf(scene, 3, 'four and four')],
    [wf(scene, 4, 'lands'), wf(scene, 5, 'seven and one')],
    [wf(scene, 6, 'height four'), wf(scene, 6, 'height four')],
    [wf(scene, 6, 'height five'), wf(scene, 6, 'height five')],
  ];
  const ev: Ev = {};
  addEv(ev, ROW(1), sq(scene, 2, 'one two', 'dots'), GRN);
  addEv(ev, ROW(2), stag(wf(scene, 3, 'from one'), 4, 7), GRN);
  addEv(ev, [[1, 3]], wf(scene, 4, 'lands'), AMB);
  addEv(ev, ROW(3), stag(wf(scene, 5, 'two to seven'), 6, 5), GRN);
  addEv(ev, ROW(4), stag(wf(scene, 6, 'two to nine'), 8), GRN);
  addEv(ev, ROW(5), stag(wf(scene, 6, 'two to eleven'), 10), GRN);
  addEv(ev, [[12, 5]], wf(scene, 6, 'twelve is'), AMB);
  const rows: Partial<Record<number, number>> = {
    1: wf(scene, 2, 'two dots'), 2: wf(scene, 3, 'four dots'), 3: wf(scene, 5, 'six dots'), 4: wf(scene, 6, 'eight dots'), 5: wf(scene, 6, 'ten dots'),
  };
  const active = c.reduce((a, [s], i) => (f >= s ? i + 1 : a), 0);
  const lft = wf(scene, 0, 'one across'), bot = wf(scene, 1, 'twelve across');
  return (
    <>
      <Base grid={0} gridOpacity={0.9} ev={ev} under={<>{ROWS.map((_, i) => <RowLine key={i} k={i + 1} start={0} />)}{active > 0 && <RowLine key={`a${active}`} k={active} start={c[active - 1][0]} solid color={VIO} />}</>}>
        <Seg g={G1} a={[0, 0]} b={[0, 3]} color={TOP} sw={9} start={lft} end={L(2)} />
        <Seg g={G1} a={[0, 3]} b={[1, 3]} color={TOP} sw={9} start={lft + 14} end={L(2)} />
        <Seg g={G1} a={[0, 0]} b={[12, 0]} color={BOT} sw={9} start={bot} end={L(2)} />
        <Seg g={G1} a={[12, 0]} b={[12, 5]} color={BOT} sw={9} start={bot + 16} end={L(2)} />
        {c.map(([a, b], i) => (
          <g key={i}>
            {i !== 2 && <Cross x={leftX(i + 1)} y={i + 1} start={a} color={TOP} />}
            {i !== 4 && <Cross x={rightX(i + 1)} y={i + 1} start={b} color={BOT} />}
          </g>
        ))}
      </Base>
      <MLabel x={px(G1, leftX(1))} y={py(G1, 1) - 22} ax={0.5} ay={1} start={c[0][0]} end={L(3)} tex={T`\dfrac{1}{3}`} color={TOP} />
      <RightLbl y={1} start={c[0][1]} end={L(3)} tex={T`2\dfrac{2}{5}`} />
      <MLabel x={px(G1, leftX(2))} y={py(G1, 2) - 22} ax={0.5} ay={1} start={c[1][0]} end={L(4)} tex={T`\dfrac{2}{3}`} color={TOP} />
      <RightLbl y={2} start={c[1][1]} end={L(4)} tex={T`4\dfrac{4}{5}`} />
      <RightLbl y={3} start={c[2][1]} end={L(6)} tex={T`7\dfrac{1}{5}`} />
      <MLabel x={px(G1, rightX(4)) + 104} y={py(G1, 3.55)} ay={0.5} start={c[3][1]} end={c[4][1]} tex={T`9\dfrac{3}{5}`} color={BOT} />
      <Tally starts={rows} />
      <Chip x={X2} y={145} start={lft} color={TOP} soft>1 across, 3 up</Chip>
      <EqSplit x={X2} y={235} parts={[[T`1 \div 3 = \dfrac{1}{3}`, wf(scene, 0, 'one third')]]} size={56} color={TOP} />
      <Chip x={X2} y={400} start={bot} color={BOT} soft>12 across, 5 up</Chip>
      <EqSplit x={X2} y={490} parts={[[T`12 \div 5 = 2\dfrac{2}{5}`, wf(scene, 1, 'two and two')]]} size={56} color={BOT} />
      <Chip x={X2} y={700} start={wf(scene, 4, "doesn't")} end={L(6)} color={AMB} soft>(1, 3) is on the edge</Chip>
    </>
  );
};

const SolUpper: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const back = wf(scene, 0, 'back nine');
  const ev: Ev = {};
  for (let y = 1; y <= 5; y++) addEv(ev, ROW(y), 0, GRN);
  addEv(ev, [[1, 3], [12, 5]], 0, AMB);
  addEv(ev, [[2, 6]], wf(scene, 1, 'two is on'), AMB);
  addEv(ev, ROW(6), stag(wf(scene, 1, 'three to nine'), 7, 5), GRN);
  addEv(ev, ROW(7), stag(wf(scene, 2, 'three to seven'), 5), GRN);
  addEv(ev, ROW(8), stag(wf(scene, 2, 'three to five'), 3), GRN);
  const rows: Partial<Record<number, number>> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: wf(scene, 1, 'seven dots'), 7: wf(scene, 2, 'five dots'), 8: wf(scene, 2, 'three dots') };
  const ev5 = sq(scene, 3, 'two four six eight ten');
  const od = sq(scene, 3, 'seven five three', 'then');
  const fill = wf(scene, 4, 'forty five');
  const f = useCurrentFrame();
  const r6 = wf(scene, 1, 'nine and three');
  return (
    <>
      <Base grid={0} gridOpacity={0.9} ev={ev} under={ROWS.map((_, i) => <RowLine key={i} k={i + 1} start={0} />)}>
        <Seg g={G1} a={[12, 5]} b={[3, 5]} color={BOT} sw={9} start={back} end={L(1)} />
        <Seg g={G1} a={[3, 5]} b={[3, 9]} color={BOT} sw={9} start={wf(scene, 0, 'four up')} end={L(1)} />
        <Cross x={rightX(6)} y={6} start={r6} color={BOT} />
        <Cross x={rightX(7)} y={7} start={L(2)} color={BOT} />
        <Cross x={rightX(8)} y={8} start={wf(scene, 2, 'height eight')} color={BOT} />
      </Base>
      <RightLbl y={6} start={r6} end={L(2)} tex={T`9\dfrac{3}{4}`} />
      <RightLbl y={7} start={L(2)} end={wf(scene, 2, 'height eight')} tex={T`7\dfrac{1}{2}`} />
      <RightLbl y={8} start={wf(scene, 2, 'height eight')} end={L(3)} tex={T`5\dfrac{1}{4}`} />
      <Tally starts={rows} />
      <Chip x={X2} y={145} start={back} end={L(3)} color={BOT} soft>9 back, 4 up</Chip>
      <EqSplit x={X2} y={235} parts={[[T`9 \div 4 = 2\dfrac{1}{4}`, wf(scene, 0, 'two and one')]]} size={56} color={BOT} end={L(3)} />
      <EqSplit x={X2} y={150} gap={2} size={56} lastColor={GRN} parts={[[T`2`, ev5[0]], [T`+4`, ev5[1]], [T`+6`, ev5[2]], [T`+8`, ev5[3]], [T`+10`, ev5[4]], [T`=30`, wf(scene, 3, 'thirty')]]} />
      <EqSplit x={X2} y={250} gap={2} size={56} lastColor={GRN} parts={[[T`7`, od[0]], [T`+5`, od[1]], [T`+3`, od[2]], [T`=15`, wf(scene, 3, 'fifteen')]]} />
      <EqSplit x={X2} y={360} size={64} parts={[[T`30 + 15 =`, wf(scene, 3, 'in all')], [f >= fill ? T`45` : T`\square`, wf(scene, 3, 'in all', 0, 6)]]} lastColor={f >= fill ? OK : MET} />
      <ChoiceRow x={1040} y={750} start={L(3)} greenAt={end} />
      <Confetti x={1640} y={580} start={end} seed={5} />
      <Badge x={1640} y={580} value="45" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const PieceLbl: React.FC<{ g: Geo; x: number; y: number; text: string; start: number; end?: number; color?: string }> = ({ g, x, y, text, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={px(g, x)} y={py(g, y) + 17} textAnchor="middle" fontSize={56} fontWeight={900} fill={color} opacity={ease(f, start, 8)} transform={`translate(${px(g, x)} ${py(g, y)}) scale(${Math.min(1.15, pop(f, start))}) translate(${-px(g, x)} ${-py(g, y)})`}>{text}</text>;
};

const PIECES: Pt[][] = [[[0, 0], [12, 0], [12, 5]], [[12, 5], [12, 9], [3, 9]], [[0, 0], [3, 9], [0, 9]]];

const SolArea: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const boxAt = wf(scene, 0, 'twelve by nine');
  const s = [wf(scene, 1, 'half of twelve'), wf(scene, 2, 'half of nine'), wf(scene, 2, 'half of three')];
  const thirty = wf(scene, 1, 'thirty'), eighteen = wf(scene, 2, 'eighteen'), tw = wf(scene, 2, 'twenty seven');
  return (
    <>
      <Base grid={0} gridOpacity={0.45} under={PIECES.map((p, i) => <Poly key={i} g={G1} pts={p} fill={CUT} start={s[i]} />)}>
        <Poly g={G1} pts={[[0, 0], [12, 0], [12, 9], [0, 9]]} stroke={MET} sw={5} dash="16 12" start={boxAt} />
        <PieceLbl g={G1} x={8.3} y={1.6} text="30" start={thirty} />
        <PieceLbl g={G1} x={8.8} y={7.9} text="18" start={eighteen} />
      </Base>
      <MLabel x={px(G1, 1)} y={py(G1, 6.4)} ax={0.5} ay={0.5} start={tw} tex={T`\dfrac{27}{2}`} color={RED} />
      <EqSplit x={1040} y={145} size={60} lastColor={GRN} end={L4} parts={[[T`12 \times 9`, boxAt], [T`= 108`, wf(scene, 0, 'one hundred')]]} />
      <EqSplit x={1040} y={260} size={56} lastColor={RED} end={L4} parts={[[T`\dfrac{12 \times 5}{2}`, s[0]], [T`= 30`, thirty]]} />
      <EqSplit x={1040} y={420} size={56} lastColor={RED} end={L4} parts={[[T`\dfrac{9 \times 4}{2}`, s[1]], [T`= 18`, eighteen]]} />
      <EqSplit x={1040} y={580} size={56} lastColor={RED} end={L4} parts={[[T`\dfrac{3 \times 9}{2}`, s[2]], [T`= \dfrac{27}{2}`, tw]]} />
      <EqSplit x={1040} y={220} size={60} parts={[[T`108 - 30 - 18`, L4], [T`= 60`, wf(scene, 3, 'sixty')]]} />
      <EqSplit x={1040} y={360} size={60} lastColor={GRN} parts={[[T`60 - \dfrac{27}{2}`, wf(scene, 3, 'sixty', 1, 12)], [T`= \dfrac{93}{2}`, wf(scene, 3, 'ninety three')]]} />
      <EqSplit x={1040} y={540} size={72} color={OK} parts={[[T`\text{area} = \dfrac{93}{2}`, wf(scene, 3, 'ninety three', 0, 8)]]} />
    </>
  );
};

/** A curved hop along one edge step, bulging outwards (nrm in screen coordinates). */
const Hop: React.FC<{ g: Geo; a: Pt; b: Pt; nrm: [number, number]; start: number }> = ({ g, a, b, nrm, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const x1 = px(g, a[0]), y1 = py(g, a[1]), x2 = px(g, b[0]), y2 = py(g, b[1]);
  return <path d={`M ${x1} ${y1} Q ${(x1 + x2) / 2 + nrm[0] * 46} ${(y1 + y2) / 2 + nrm[1] * 46} ${x2} ${y2}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 14)} />;
};

const SolEdge: SceneComponent = ({ scene }) => {
  const h0 = wf(scene, 0, 'one across');
  const h1 = wf(scene, 0, 'three times');
  const hs = [h0, Math.round((h0 + h1) / 2), h1];
  const bottom = wf(scene, 1, 'single step', 0, -8), right = wf(scene, 1, 'nine and four');
  const ev: Ev = {};
  addEv(ev, [[0, 0]], h0, AMB);
  addEv(ev, [[1, 3], [2, 6], [3, 9]], hs.map((h) => h + 12), AMB);
  addEv(ev, [[12, 5]], bottom + 12, AMB);
  const five = sq(scene, 2, 'three one one', 'dot');
  const tot = wf(scene, 2, 'five edge');
  return (
    <>
      <Base grid={0} gridOpacity={0.45} ev={ev} labels={[0, 0, 0]} off={[[190, -12, 'start'], OFF_MAIN[1], OFF_MAIN[2]]}>
        <Hop g={G1} a={[0, 0]} b={[1, 3]} nrm={[-0.95, -0.32]} start={hs[0]} />
        <Hop g={G1} a={[1, 3]} b={[2, 6]} nrm={[-0.95, -0.32]} start={hs[1]} />
        <Hop g={G1} a={[2, 6]} b={[3, 9]} nrm={[-0.95, -0.32]} start={hs[2]} />
        <Hop g={G1} a={[0, 0]} b={[12, 5]} nrm={[0.38, 0.92]} start={bottom} />
        <Hop g={G1} a={[12, 5]} b={[3, 9]} nrm={[0.4, -0.92]} start={right} />
        {EDGE.map(([x, y], i) => <Ring key={i} g={G1} x={x} y={y} start={wf(scene, 2, 'each step', 0, i * 5)} color={AMB} />)}
      </Base>
      <MLabel x={px(G1, 1.5) + 16} y={py(G1, 4.5)} ax={0} ay={0.5} start={h1 + 12} tex={T`3`} color={AMB} />
      <MLabel x={px(G1, 6.4)} y={py(G1, 2.5) + 50} ax={0.5} start={bottom + 10} tex={T`1`} color={AMB} />
      <MLabel x={px(G1, 7.6) + 20} y={py(G1, 7) - 26} ax={0.5} ay={1} start={wf(scene, 1, 'one step too')} tex={T`1`} color={AMB} />
      <Chip x={1040} y={150} start={h0} color={AMB} soft>1 across, 3 up: {useCurrentFrame() >= h1 ? '3 steps' : '…'}</Chip>
      <Chip x={1040} y={270} start={wf(scene, 1, 'twelve and five')} color={AMB} soft>12 across, 5 up: {useCurrentFrame() >= bottom ? '1 step' : '…'}</Chip>
      <Chip x={1040} y={390} start={right} color={AMB} soft>9 back, 4 up: {useCurrentFrame() >= wf(scene, 1, 'one step too') ? '1 step' : '…'}</Chip>
      <EqSplit x={1040} y={520} size={64} lastColor={AMB} parts={[[T`3`, five[0]], [T`+\,1`, five[1]], [T`+\,1`, five[2]], [T`=\,5`, tot]]} />
      <Chip x={1040} y={660} start={tot + 4} color={AMB} size={56}>5 edge dots</Chip>
    </>
  );
};

const SolPick: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const iAt = wf(scene, 1, 'inside dots'), bAt = wf(scene, 1, 'edge dots');
  const ev: Ev = {};
  addEv(ev, EDGE, 0, AMB);
  addEv(ev, INSIDE, iAt, GRN);
  return (
    <>
      <Base grid={0} gridOpacity={0.55} ev={ev} />
      <Card x={1030} y={135} w={860} h={700} start={0} color={VIO} />
      <Label x={1070} y={142} center={false} size={60} weight={900} start={wf(scene, 0, "pick's rule")}>Pick&apos;s rule</Label>
      <Label x={1070} y={208} center={false} size={48} color={C.muted} start={wf(scene, 0, 'straight')}>no holes, corners on dots</Label>
      <EqSplit x={1070} y={288} end={L3} parts={[[T`\text{Area} = I + \dfrac{B}{2} - 1`, wf(scene, 1, 'area')]]} size={64} />
      <EqSplit x={1070} y={288} parts={[[T`I = \text{Area} - \dfrac{B}{2} + 1`, wf(scene, 2, 'inside dots')]]} size={64} />
      <Chip x={1070} y={480} start={iAt} end={L4} color={GRN}>I = inside dots</Chip>
      <Chip x={1470} y={480} start={bAt} end={L4} color={AMB}>B = edge dots</Chip>
      <EqSplit x={1070} y={462} size={56} parts={[[T`\dfrac{93}{2} - \dfrac{5}{2}`, L4], [T`= \dfrac{88}{2}`, wf(scene, 3, 'eighty eight')], [T`= 44`, wf(scene, 3, 'forty four')]]} />
      <EqSplit x={1070} y={622} size={60} lastColor={OK} parts={[[T`44 + 1`, wf(scene, 3, 'plus one')], [T`= 45`, wf(scene, 3, 'forty five')]]} />
      <Chip x={1070} y={730} start={wf(scene, 3, 'again')} end={L5} color={OK} size={56}>45 again!</Chip>
      <Chip x={1070} y={730} start={L5} color={VIO} soft>big shape → Pick&apos;s rule</Chip>
    </>
  );
};

// ---------- traps ----------
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => (
  <Label x={x} y={y} center={false} color={RED} start={start} end={end}>{children}</Label>
);
const TrapCard: React.FC<{ i: number; start: number; next: number; children: React.ReactNode }> = ({ i, start, next, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const y = 135 + i * 176;
  const dim = 1 - 0.55 * ease(f, next, 10);
  return (
    <div style={{ position: 'absolute', left: 1030, top: y, width: 860, height: 166, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * dim, transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      {children}
    </div>
  );
};
const Choice: React.FC<{ text: string; start: number; strike: number }> = ({ text, start, strike }) => (
  <>
    <Chip x={18} y={40} start={start} color={RED} soft>{text}</Chip>
    <Strike x={24} y={74} w={130} start={strike} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const two: Pt[] = [[1, 3], [2, 6]];
  const corners = wf(scene, 2, 'three corners');
  const more = wf(scene, 3, 'two more');
  const ev: Ev = {};
  addEv(ev, EDGE, 0, AMB);
  addEv(ev, two, L(2), GREY);
  addEv(ev, PM, corners, AMB);
  addEv(ev, two, [more, more + 8], AMB);
  addEv(ev, two, wf(scene, 4, 'counted'), GRN);
  addEv(ev, two, wf(scene, 4, 'on the'), RED);
  return (
    <>
      <Base grid={0} gridOpacity={0.5} ev={ev}>
        {PM.map(([x, y], i) => <Ring key={i} g={G1} x={x} y={y} start={corners + i * 5} color={AMB} />)}
        {two.map(([x, y], i) => <Ring key={`t${i}`} g={G1} x={x} y={y} start={wf(scene, 4, 'on the', 0, i * 5)} color={RED} />)}
      </Base>
      <TrapCard i={0} start={0} next={L(1)}>
        <Choice text="B 44" start={wf(scene, 0, 'forty four')} strike={wf(scene, 0, 'at the end')} />
        <EqSplit x={210} y={12} size={56} parts={[[T`\dfrac{93}{2} - \dfrac{5}{2} = 44`, wf(scene, 0, 'forty four')]]} />
        <Tag x={620} y={54} start={wf(scene, 0, 'forgot')}>no + 1</Tag>
      </TrapCard>
      <TrapCard i={1} start={L(1)} next={L(2)}>
        <Choice text="A 43" start={L(1)} strike={wf(scene, 1, 'adding')} />
        <EqSplit x={210} y={42} size={56} parts={[[T`44 - 1 = 43`, wf(scene, 1, 'took')]]} />
        <Tag x={570} y={52} start={wf(scene, 1, 'instead')}>− 1, not + 1</Tag>
      </TrapCard>
      <TrapCard i={2} start={L(2)} next={L(4)}>
        <Choice text="D 46" start={L(2)} strike={wf(scene, 3, 'left side')} />
        <Tag x={210} y={54} start={corners} end={L(3)}>only 3 edge dots</Tag>
        <EqSplit x={200} y={12} size={56} parts={[[T`\dfrac{93}{2}\!-\!\dfrac{3}{2}\!+\!1\!=\!46`, L(3)]]} />
        <Tag x={680} y={54} start={more}>2 lost</Tag>
      </TrapCard>
      <TrapCard i={3} start={L(4)} next={INF}>
        <Choice text="E 47" start={L(4)} strike={wf(scene, 4, 'on the')} />
        <EqSplit x={210} y={42} size={56} parts={[[T`45 + 2 = 47`, wf(scene, 4, 'those two')]]} />
        <Tag x={572} y={52} start={wf(scene, 4, "they're")}>on edge!</Tag>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VarPrompt: React.FC<{ m?: Marks & { h?: number } }> = ({ m = {} }) => (
  <>
    A triangle has corners at {mk(m.o ?? INF, '(0, 0)')}, {mk(m.p ?? INF, '(8, 3)')} and {mk(m.q ?? INF, '(2, 6)')}. {mk(m.h ?? INF, 'How many whole‑number points lie strictly inside it?')}
  </>
);
const VarFig: React.FC<{ labels?: number[]; g?: Geo; ticks?: boolean; sw?: number; rings?: number[] }> = ({ labels = [0, 0, 0], g = GV, ticks = true, sw = 6, rings }) => (
  <Svg>
    <Axes g={g} nx={8} ny={6} ticks={ticks} />
    <Poly g={g} pts={PVAR} fill={FILL} stroke={VIO} sw={sw} />
    <CornerLabels g={g} pts={PVAR} starts={labels} off={ticks ? OFF_VAR : [[-14, 4, 'end'], [14, 16, 'start'], [16, 0, 'start']]} />
    <Dots g={g} nx={8} ny={6} corners={PVAR} cornersFrom={0} />
    {rings && PVAR.map(([x, y], i) => <Ring key={i} g={g} x={x} y={y} start={rings[i]} />)}
  </Svg>
);
const Variant: SceneComponent = ({ scene }) => {
  const z = wf(scene, 0, 'zero'), e = wf(scene, 0, 'eight three'), t = wf(scene, 0, 'two six');
  const q = wf(scene, 1, 'how many');
  return (
    <>
      <VarFig labels={[z, e, t]} rings={[z, e, t]} />
      <QCard><VarPrompt m={{ o: z, p: e, q: t, h: q }} /></QCard>
      <Chip x={1040} y={580} start={q} color={GRN} size={64}>How many inside?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarFig g={GSV} ticks={false} sw={5} />
    <QCard x={60} y={125} w={1180}><VarPrompt /></QCard>
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

const VPIECES: [Pt[], Pt][] = [
  [[[0, 0], [8, 0], [8, 3]], [5.6, 0.9]],
  [[[8, 3], [8, 6], [2, 6]], [6.3, 5.1]],
  [[[0, 0], [2, 6], [0, 6]], [0.55, 4.3]],
];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 4);
  const box = wf(scene, 0, 'eight by');
  const cut = wf(scene, 1, 'three corner');
  const nums = [wf(scene, 1, 'twelve'), wf(scene, 1, 'nine'), wf(scene, 1, 'and six', 1)];
  const bot = wf(scene, 2, 'one step'), rgt = wf(scene, 2, 'six back'), lft = wf(scene, 2, 'two across');
  const fill = wf(scene, 4, 'nineteen');
  const ev: Ev = {};
  addEv(ev, [[0, 0], [8, 3]], bot, AMB);
  addEv(ev, [[6, 4], [4, 5], [2, 6]], stag(rgt + 14, 3, 16), AMB);
  addEv(ev, [[1, 3]], lft + 14, AMB);
  addEv(ev, VINSIDE, fill, GRN);
  return (
    <>
      <Svg>
        <Axes g={GV} nx={8} ny={6} />
        {VPIECES.map(([p], i) => <Poly key={i} g={GV} pts={p} fill={CUT} start={cut + i * 4} end={L3} />)}
        <Poly g={GV} pts={PVAR} fill={FILL} stroke={VIO} />
        <Poly g={GV} pts={[[0, 0], [8, 0], [8, 6], [0, 6]]} stroke={MET} sw={5} dash="16 12" start={box} end={L3} />
        {VPIECES.map(([, c], i) => <PieceLbl key={i} g={GV} x={c[0]} y={c[1]} text={['12', '9', '6'][i]} start={nums[i]} end={L3} />)}
        <Hop g={GV} a={[0, 0]} b={[8, 3]} nrm={[0.35, 0.94]} start={bot} />
        <Hop g={GV} a={[8, 3]} b={[6, 4]} nrm={[0.45, -0.89]} start={rgt} />
        <Hop g={GV} a={[6, 4]} b={[4, 5]} nrm={[0.45, -0.89]} start={rgt + 16} />
        <Hop g={GV} a={[4, 5]} b={[2, 6]} nrm={[0.45, -0.89]} start={rgt + 32} />
        <Hop g={GV} a={[2, 6]} b={[1, 3]} nrm={[-0.95, 0.32]} start={lft} />
        <Hop g={GV} a={[1, 3]} b={[0, 0]} nrm={[-0.95, 0.32]} start={lft + 16} />
        <Dots g={GV} nx={8} ny={6} corners={PVAR} cornersFrom={0} ev={ev} />
      </Svg>
      <EqSplit x={1040} y={145} size={60} lastColor={GRN} parts={[[T`8 \times 6`, box], [T`= 48`, wf(scene, 0, 'forty eight')]]} />
      <EqSplit x={1040} y={245} size={56} lastColor={RED} parts={[[T`12`, nums[0]], [T`+\,9`, nums[1]], [T`+\,6`, nums[2]], [T`=\,27`, wf(scene, 1, 'twenty seven')]]} />
      <EqSplit x={1040} y={345} size={60} lastColor={GRN} parts={[[T`48 - 27`, wf(scene, 1, 'that leaves')], [T`= 21`, wf(scene, 1, 'twenty one')]]} />
      <EqSplit x={1040} y={470} size={56} lastColor={AMB} parts={[[T`1`, wf(scene, 2, 'one step')], [T`+\,3`, wf(scene, 2, 'three steps')], [T`+\,2`, wf(scene, 2, 'two steps')], [T`=\,6`, wf(scene, 3, 'six edge')]]} />
      <EqSplit x={1040} y={590} size={64} lastColor={f >= fill ? OK : MET} parts={[[T`21`, wf(scene, 3, 'twenty one')], [T`-\,3`, wf(scene, 3, 'minus half')], [T`+\,1`, wf(scene, 3, 'plus one')], [f >= fill ? T`=\,19` : T`=\,\square`, wf(scene, 3, 'come to')]]} />
      <Label x={1480} y={350} center={false} color={C.muted} start={wf(scene, 1, 'area')}>area</Label>
      <Label x={1480} y={474} center={false} color={C.muted} start={wf(scene, 3, 'edge dots')}>edge dots</Label>
      <Chip x={1040} y={720} start={end} color={OK} size={72}>19 inside</Chip>
      <Confetti x={1690} y={710} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <EqSplit x={960} y={210} center end={L2} parts={[[T`I = \text{Area} - \dfrac{B}{2} + 1`, wf(scene, 0, 'inside dots')]]} size={88} lastColor={GRN} />
      <Label x={960} y={440} start={wf(scene, 0, 'inside dots')} end={L2} size={56} weight={800} color={C.muted}>inside = area − half the edge dots + 1</Label>
      {/* L2: two icons */}
      <Card x={140} y={200} w={780} h={420} start={wf(scene, 1, 'find the')} end={L3 + 400} color={VIO} />
      <svg style={{ position: 'absolute', left: 140, top: 200 }} width={780} height={300}>
        <g opacity={ease(useCurrentFrame(), wf(scene, 1, 'with a box'), 10)}>
          <rect x={290} y={60} width={200} height={200} fill="none" stroke={MET} strokeWidth={5} strokeDasharray="14 10" />
          <polygon points="290,260 490,260 490,149" fill={CUT} />
          <polygon points="490,149 490,60 340,60" fill={CUT} />
          <polygon points="290,260 340,60 290,60" fill={CUT} />
          <polygon points="290,260 490,149 340,60" fill="rgba(123,97,255,0.18)" stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
        </g>
      </svg>
      <Label x={530} y={500} start={wf(scene, 1, 'find the')} end={L3 + 400} size={52} weight={900} color={VIO}>area → box minus corners</Label>
      <Card x={1000} y={200} w={780} h={420} start={wf(scene, 1, 'count edge')} end={L3 + 400} color={AMB} />
      <svg style={{ position: 'absolute', left: 1000, top: 200 }} width={780} height={300}>
        <g opacity={ease(useCurrentFrame(), wf(scene, 1, 'steps'), 10)}>
          <line x1={150} y1={230} x2={630} y2={70} stroke={VIO} strokeWidth={6} strokeLinecap="round" />
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={150 + i * 160} cy={230 - i * 53.3} r={20} fill={AMB} stroke="#fff" strokeWidth={4} />)}
        </g>
      </svg>
      <Label x={1390} y={500} start={wf(scene, 1, 'count edge')} end={L3 + 400} size={52} weight={900} color={AMB}>edge dots → count the steps</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': SolSetup,
  'sol1-lower': SolLower,
  'sol1-upper': SolUpper,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the tilted triangle on bare axes. No dots, no box, no answer.
export const Thumb: React.FC = () => {
  const g: Geo = { u: 50, ox: 60, oy: 560 };
  const off: Anchor[] = [[-4, 50, 'start'], [34, 90, 'end'], [26, -6, 'start']];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Count', 'Them', <span key="u" style={{ color: RED }}>All?</span>]}>
      <svg width={700} height={640} viewBox="0 0 700 640" style={{ overflow: 'visible' }}>
        <line x1={g.ox} y1={g.oy} x2={g.ox + 12.5 * g.u} y2={g.oy} stroke={MET} strokeWidth={5} strokeLinecap="round" />
        <line x1={g.ox} y1={g.oy} x2={g.ox} y2={g.oy - 9.5 * g.u} stroke={MET} strokeWidth={5} strokeLinecap="round" />
        <polygon points={PM.map(([x, y]) => `${px(g, x)},${py(g, y)}`).join(' ')} fill={FILL} stroke={VIO} strokeWidth={9} strokeLinejoin="round" />
        {PM.map(([x, y], i) => <circle key={i} cx={px(g, x)} cy={py(g, y)} r={12} fill={VIO} stroke="#fff" strokeWidth={3} />)}
        {PM.map(([x, y], i) => (
          <text key={i} x={px(g, x) + off[i][0]} y={py(g, y) + off[i][1]} textAnchor={off[i][2]} fontSize={48} fontWeight={900} fill={C.ink} {...HALO}>{`(${x}, ${y})`}</text>
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
