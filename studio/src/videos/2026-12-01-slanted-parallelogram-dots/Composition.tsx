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

export const SLUG = '2026-12-01-slanted-parallelogram-dots';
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
const BOT = '#3c83f6';
const TOP = '#d6409f';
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
const CH: [string, string][] = [['A', '17'], ['B', '20'], ['C', '21'], ['D', '23'], ['E', '24']];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; sz?: number; instant?: boolean; from?: number; children: React.ReactNode }> = ({ x = 1060, y = 140, w = 820, sz = 48, instant = false, from = 0, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...(instant ? {} : fadeUp(f, from, 8)) }}>
      {children}
    </div>
  );
};
type Marks = { o?: number; p?: number; q?: number; r?: number; w?: number; s?: number };
const MainPrompt: React.FC<{ m?: Marks }> = ({ m = {} }) => (
  <>
    A parallelogram has corners at the points {mk(m.o ?? INF, '(0, 0)')}, {mk(m.p ?? INF, '(6, 3)')}, {mk(m.q ?? INF, '(8, 8)')} and {mk(m.r ?? INF, '(2, 5)')}. How many points with {mk(m.w ?? INF, 'whole‑number coordinates')} lie {mk(m.s ?? INF, 'strictly inside')} it?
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
const G1: Geo = { u: 80, ox: 220, oy: 790 };
const GV: Geo = { u: 90, ox: 220, oy: 795 };
const GS: Geo = { u: 44, ox: 130, oy: 850 }; // small figure for the pause cards
const GSV: Geo = { u: 52, ox: 130, oy: 850 };
const px = (g: Geo, x: number) => g.ox + g.u * x;
const py = (g: Geo, y: number) => g.oy - g.u * y;
const PM: Pt[] = [[0, 0], [6, 3], [8, 8], [2, 5]];
const PVAR: Pt[] = [[0, 0], [4, 2], [6, 7], [2, 5]];
const EDGE8: Pt[] = [[0, 0], [2, 1], [4, 2], [6, 3], [8, 8], [6, 7], [4, 6], [2, 5]];
const EDGE6: Pt[] = [[0, 0], [2, 1], [4, 2], [6, 7], [4, 6], [2, 5]];
const COLS: Record<number, number[]> = { 1: [1, 2], 2: [2, 3, 4], 3: [2, 3, 4, 5], 4: [3, 4, 5], 5: [3, 4, 5, 6], 6: [4, 5, 6], 7: [6, 7] };
const COUNT: Record<number, number> = { 1: 2, 2: 3, 3: 4, 4: 3, 5: 4, 6: 3, 7: 2 };
const VAR_COLS: Record<number, number[]> = { 1: [1, 2], 2: [2, 3, 4], 3: [2, 3, 4, 5], 4: [3, 4, 5], 5: [5, 6] };
const bottomY = (x: number) => (x <= 6 ? x / 2 : 3 + 2.5 * (x - 6));
const topY = (x: number) => (x <= 2 ? 2.5 * x : 5 + (x - 2) / 2);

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

const CORNER_OFF: [number, number, 'start' | 'end'][] = [[-18, 14, 'end'], [16, 46, 'start'], [14, 16, 'start'], [-18, -8, 'end']];
const CornerLabels: React.FC<{ g: Geo; pts: Pt[]; starts: number[]; end?: number }> = ({ g, pts, starts, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {pts.map(([x, y], i) => {
        if (f < starts[i] || f >= end) return null;
        const [dx, dy, a] = CORNER_OFF[i];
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

/** Dashed full-height guide line x = k. */
const Guide: React.FC<{ g: Geo; k: number; start: number; color?: string; solid?: boolean; end?: number }> = ({ g, k, start, color = '#b0b8cc', solid = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return (
    <line x1={px(g, k)} y1={py(g, 0)} x2={px(g, k)} y2={py(g, 0) - (py(g, 0) - py(g, 7.75)) * p} stroke={solid ? color : '#b0b8cc'} strokeWidth={solid ? 7 : 3.5} strokeDasharray={solid ? undefined : '10 10'} strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)} />
  );
};
const ColName: React.FC<{ k: number; start: number; end?: number; color?: string }> = ({ k, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <text x={px(G1, k)} y={156} textAnchor="middle" fontSize={48} fontWeight={900} fill={color} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>{`x = ${k}`}</text>
  );
};
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; color: string }> = ({ x, y, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={px(G1, x)} cy={py(G1, y)} r={10 * Math.min(1.2, pop(f, start))} fill="#fff" stroke={color} strokeWidth={6} opacity={1 - ease(f, end - 7, 7)} />;
};

const Star: React.FC<{ g: Geo; x: number; y: number; start: number }> = ({ g, x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const cx = px(g, x), cy = py(g, y);
  const pts = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? 24 : 11;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
  }).join(' ');
  return <polygon points={pts} fill="#ffcc33" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" transform={`translate(${cx} ${cy}) scale(${Math.min(1.2, pop(f, start))}) translate(${-cx} ${-cy})`} />;
};

// ---------- tally table (sol1) ----------
const TX = 1060, TY = 135, RH = 60;
const Tally: React.FC<{ starts: Partial<Record<number, number>>; from?: number }> = ({ starts, from = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: TX, top: TY, width: 430, height: RH * 8 + 24, boxSizing: 'border-box', background: '#fff', borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, from, 10) }} />
      <div style={{ position: 'absolute', left: TX + 30, top: TY + 10, fontSize: 48, fontWeight: 900, color: MET, opacity: ease(f, from, 10) }}>x</div>
      <div style={{ position: 'absolute', left: TX + 250, top: TY + 10, fontSize: 48, fontWeight: 900, color: MET, opacity: ease(f, from, 10) }}>dots</div>
      <div style={{ position: 'absolute', left: TX + 210, top: TY + 12, width: 4, height: RH * 8, background: C.line, opacity: ease(f, from, 10) }} />
      {Array.from({ length: 7 }, (_, i) => i + 1).map((k) => {
        const s = starts[k];
        if (s === undefined || f < s) return null;
        const p = ease(f, s, 8);
        return (
          <div key={k} style={{ position: 'absolute', left: TX, top: TY + 12 + RH * k, width: 430, height: RH, opacity: p, transform: `translateY(${(1 - p) * 10}px)`, background: f < s + 20 ? 'rgba(12,194,129,0.16)' : 'transparent', borderRadius: 12 }}>
            <div style={{ position: 'absolute', left: 30, top: 2, fontSize: 48, fontWeight: 800 }}>{k}</div>
            <div style={{ position: 'absolute', left: 250, top: 2, fontSize: 48, fontWeight: 900, color: GRN }}>{COUNT[k]}</div>
          </div>
        );
      })}
    </>
  );
};

// =====================================================================================
// scenes
// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const how = wf(scene, 0, 'how many');
  const pulse = 1 + 0.12 * Math.sin(Math.max(0, f - how) / 5);
  return (
    <>
      <Svg>
        <Axes g={G1} nx={8} ny={8} />
        <Poly g={G1} pts={PM} fill={FILL} stroke={VIO} />
        <CornerLabels g={G1} pts={PM} starts={[8, 16, 24, 32]} />
        <Dots g={G1} nx={8} ny={8} corners={PM} cornersFrom={8} />
      </Svg>
      <div style={{ position: 'absolute', left: px(G1, 4) - 55, top: py(G1, 4) - 55, width: 110, height: 110, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: ease(f, how, 8), transform: `scale(${ease(f, how, 10) * pulse})`, boxShadow: '0 8px 24px rgba(123,97,255,0.4)' }}>?</div>
      <QCard from={scene.frames - 30}><MainPrompt /></QCard>
      <ChoiceRow x={1060} y={640} start={scene.frames - 30} />
      <Label x={1090} y={330} center={false} w={780} size={76} weight={900} start={how} end={scene.frames - 40}>
        <span>How many <span style={{ color: GRN }}>grid dots</span> sit strictly inside?</span>
      </Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const o = sg(scene, 1, 2), p = sg(scene, 1, 3), q = sg(scene, 1, 4), r = sg(scene, 1, 5);
  const pulses = [wf(scene, 3, 'seventeen'), wf(scene, 3, 'twenty'), wf(scene, 3, 'twenty one'), wf(scene, 3, 'twenty three'), wf(scene, 3, 'twenty four')];
  return (
    <>
      <Svg>
        <Axes g={G1} nx={8} ny={8} />
        <Poly g={G1} pts={PM} fill={FILL} stroke={VIO} />
        <CornerLabels g={G1} pts={PM} starts={[0, 0, 0, 0]} />
        <Dots g={G1} nx={8} ny={8} corners={PM} cornersFrom={0} />
        <Ring g={G1} x={0} y={0} start={o} />
        <Ring g={G1} x={6} y={3} start={p} />
        <Ring g={G1} x={8} y={8} start={q} />
        <Ring g={G1} x={2} y={5} start={r} />
      </Svg>
      <QCard instant><MainPrompt m={{ o, p, q, r, w: wf(scene, 2, 'whole number'), s: wf(scene, 2, 'strictly') }} /></QCard>
      <ChoiceRow x={1060} y={640} pulses={pulses} instant />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const three = wf(scene, 0, 'three');
  const edge = wf(scene, 1, 'sitting');
  return (
    <>
      <Svg>
        <Axes g={G1} nx={8} ny={8} />
        <Poly g={G1} pts={PM} fill={FILL} stroke={VIO} />
        <CornerLabels g={G1} pts={PM} starts={[0, 0, 0, 0]} />
        <Dots g={G1} nx={8} ny={8} corners={PM} cornersFrom={0} ev={addEv({}, [[4, 2]], edge, AMB)} />
        <circle cx={px(G1, 3)} cy={py(G1, 4)} r={10} fill={GREY} stroke="#fff" strokeWidth={3} opacity={ease(f, three, 6) * (1 - ease(f, L2 - 10, 8))} />
        <text x={px(G1, 3) + 20} y={py(G1, 4) - 18} fontSize={48} fontWeight={800} fill={C.ink} opacity={ease(f, three, 8) * (1 - ease(f, L2 - 10, 8))} {...HALO}>(3, 4)</text>
      </Svg>
      <QCard><MainPrompt m={{ w: 0, s: L2 }} /></QCard>
      <ChoiceRow x={1060} y={640} />
      <Chip x={px(G1, 4) + 26} y={py(G1, 2) + 8} start={wf(scene, 1, "doesn't")} color={RED} size={56}>✗</Chip>
      <Label x={1060} y={740} center={false} size={48} color={RED} start={wf(scene, 1, 'right on')}>on an edge → doesn&apos;t count</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Axes g={GS} nx={8} ny={8} ticks={false} />
      <Poly g={GS} pts={PM} fill={FILL} stroke={VIO} sw={4} />
      <Dots g={GS} nx={8} ny={8} corners={PM} cornersFrom={0} />
    </Svg>
    <QCard x={60} y={125} w={1180}><MainPrompt /></QCard>
    <ChoiceRow x={60} y={395} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolSetup: SceneComponent = ({ scene }) => {
  const gridAt = wf(scene, 0, 'dot grid');
  const g0 = wf(scene, 1, 'x equals one');
  const gs = [1, 2, 3, 4, 5, 6, 7].map((k) => g0 + 4 + (k - 1) * 7);
  const crossAt = wf(scene, 1, 'crosses');
  return (
    <>
      <Svg>
        <Axes g={G1} nx={8} ny={8} />
        <Poly g={G1} pts={PM} fill={FILL} stroke={VIO} />
        <Dots g={G1} nx={8} ny={8} grid={gridAt} corners={PM} cornersFrom={0} />
        {gs.map((s, i) => <Guide key={i} g={G1} k={i + 1} start={s} />)}
        <ColName k={1} start={gs[0] + 6} />
        <ColName k={7} start={gs[6] + 6} />
        {[1, 2, 3, 4, 5, 6, 7].map((k, i) => (
          <g key={k}>
            <Cross x={k} y={bottomY(k)} start={crossAt + i * 3} color={BOT} />
            <Cross x={k} y={topY(k)} start={crossAt + i * 3} color={TOP} />
          </g>
        ))}
      </Svg>
      <Label x={1090} y={300} center={false} w={780} size={64} weight={900} start={wf(scene, 0, 'count one')}>
        <span>One column at a time</span>
      </Label>
      <Label x={1090} y={500} center={false} w={780} size={56} weight={800} color={C.muted} start={wf(scene, 1, 'inside dots')}>
        <span>Inside dots sit on the lines</span>
      </Label>
      <Label x={1090} y={640} center={false} w={780} size={56} weight={800} color={VIO} start={crossAt}>
        <span>Where does each line cross the edges?</span>
      </Label>
    </>
  );
};

const SolLeft: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L4 = at(scene, 3), L6a = at(scene, 5), L6 = at(scene, 6);
  const active = f >= L6 ? 3 : f >= L4 ? 2 : f >= L2 ? 1 : 0;
  // green / amber dots
  const ev: Ev = {};
  addEv(ev, [[1, 1], [1, 2]], sq(scene, 2, 'one two', 'heights'), GRN);
  addEv(ev, [[2, 1], [2, 5]], wf(scene, 3, 'those two dots'), AMB);
  addEv(ev, [[2, 2], [2, 3], [2, 4]], sq(scene, 4, 'two three four', 'heights'), GRN);
  addEv(ev, [[3, 2], [3, 3], [3, 4], [3, 5]], wf(scene, 6, 'four dots'), GRN);
  const rows: Partial<Record<number, number>> = { 1: wf(scene, 2, "that's"), 2: wf(scene, 4, 'three dots'), 3: wf(scene, 6, 'four dots', 0, 6) };
  const stepsEnd = L2;
  return (
    <>
      <Svg>
        <Axes g={G1} nx={8} ny={8} />
        <Poly g={G1} pts={PM} fill={FILL} stroke={VIO} />
        <Dots g={G1} nx={8} ny={8} grid={0} gridOpacity={0.9} corners={PM} cornersFrom={0} ev={ev} />
        {[1, 2, 3, 4, 5, 6, 7].map((k) => <Guide key={k} g={G1} k={k} start={0} solid={active === k} color={VIO} />)}
        {active > 0 && <ColName k={active} start={active === 1 ? L2 : active === 2 ? L4 : L6} color={VIO} />}
        {/* L1: rise markers */}
        <Seg g={G1} a={[0, 0]} b={[2, 0]} color={BOT} sw={9} start={wf(scene, 0, 'bottom edge')} end={stepsEnd} />
        <Seg g={G1} a={[2, 0]} b={[2, 1]} color={BOT} sw={9} start={wf(scene, 0, 'bottom edge', 0, 14)} end={stepsEnd} />
        <Seg g={G1} a={[0, 0]} b={[0, 5]} color={TOP} sw={9} start={wf(scene, 0, 'top edge')} end={stepsEnd} />
        <Seg g={G1} a={[0, 5]} b={[2, 5]} color={TOP} sw={9} start={wf(scene, 0, 'top edge', 0, 14)} end={stepsEnd} />
        {/* L6a: the top edge past x = 2 is the long side */}
        <Seg g={G1} a={[2, 5]} b={[4, 5]} color={TOP} sw={9} start={wf(scene, 5, 'one for every')} end={L6} />
        <Seg g={G1} a={[4, 5]} b={[4, 6]} color={TOP} sw={9} start={wf(scene, 5, 'one for every', 0, 14)} end={L6} />
        {/* crossings */}
        <Cross x={1} y={0.5} start={wf(scene, 1, 'one half')} end={L4} color={BOT} />
        <Cross x={1} y={2.5} start={wf(scene, 1, 'five over two')} end={L4} color={TOP} />
        <Cross x={2} y={1} start={wf(scene, 3, 'at one')} end={L6a} color={BOT} />
        <Cross x={2} y={5} start={wf(scene, 3, 'and five')} end={L6a} color={TOP} />
        <Cross x={3} y={1.5} start={wf(scene, 6, 'three over two')} color={BOT} />
        <Cross x={3} y={5.5} start={wf(scene, 6, 'eleven over two')} color={TOP} />
      </Svg>
      <Chip x={500} y={700} start={wf(scene, 0, 'one for every')} end={stepsEnd} color={BOT} soft size={48}>2 across, 1 up</Chip>
      <Chip x={230} y={190} start={wf(scene, 5, 'one for every')} end={L6} color={TOP} soft size={48}>2 across, 1 up</Chip>
      <Chip x={250} y={172} start={wf(scene, 0, 'five')} end={stepsEnd} color={TOP} soft size={48}>2 across, 5 up</Chip>
      {/* crossing labels: bottom ones below-right of the point, top ones above-left */}
      <MLabel x={px(G1, 1) + 18} y={py(G1, 0.5)} ay={0.78} start={wf(scene, 1, 'one half')} end={L4} tex={T`\dfrac{1}{2}`} color={BOT} />
      <MLabel x={px(G1, 1) - 18} y={py(G1, 2.5)} ax={1} ay={0.5} start={wf(scene, 1, 'five over two')} end={L4} tex={T`\dfrac{5}{2}`} color={TOP} />
      <MLabel x={px(G1, 2) + 18} y={py(G1, 1)} ay={0.5} start={wf(scene, 3, 'at one')} end={L6a} tex={T`1`} color={BOT} />
      <MLabel x={px(G1, 2) - 18} y={py(G1, 5)} ax={1} ay={0.5} start={wf(scene, 3, 'and five')} end={L6a} tex={T`5`} color={TOP} />
      <MLabel x={px(G1, 3) + 18} y={py(G1, 1.5)} ay={0.78} start={wf(scene, 6, 'three over two')} tex={T`\dfrac{3}{2}`} color={BOT} />
      <MLabel x={px(G1, 3) - 18} y={py(G1, 5.5)} ax={1} ay={0.5} start={wf(scene, 6, 'eleven over two')} tex={T`\dfrac{11}{2}`} color={TOP} />
      <Tally starts={rows} />
    </>
  );
};

const SolRight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const spin = wf(scene, 0, 'spin');
  const star = wf(scene, 0, 'its center');
  const cx = px(G1, 4), cy = py(G1, 4);
  const ang = 180 * ease(f, spin, 70);
  const m7 = wf(scene, 1, 'column seven'), m6 = wf(scene, 1, 'six matches'), m5 = wf(scene, 1, 'five matches');
  const t4 = wf(scene, 2, 'three dots');
  const ev: Ev = {};
  addEv(ev, [[1, 1], [1, 2], [2, 2], [2, 3], [2, 4], [3, 2], [3, 3], [3, 4], [3, 5]], 0, GRN);
  addEv(ev, [[2, 1], [2, 5]], 0, AMB);
  addEv(ev, [[7, 6], [7, 7]], m7, GRN);
  addEv(ev, [[6, 4], [6, 5], [6, 6]], m6, GRN);
  addEv(ev, [[5, 3], [5, 4], [5, 5], [5, 6]], m5, GRN);
  addEv(ev, [[4, 3], [4, 4], [4, 5]], sq(scene, 2, 'three four five', 'heights'), GRN);
  const rows: Partial<Record<number, number>> = { 1: 0, 2: 0, 3: 0, 7: m7, 6: m6, 5: m5, 4: t4 };
  const rowY = (k: number) => TY + 12 + RH * k + RH / 2;
  const arcs: [number, number, number, string, number][] = [[1, 7, 120, GRN, m7], [2, 6, 85, VIO, m6], [3, 5, 50, AMB, m5]];
  const sums = sq(scene, 3, 'two three four three four three two');
  const sumStarts = [sums[0], sums[1], sums[2], sums[3], sums[4], sums[5], sums[6]];
  const tw1 = wf(scene, 4, 'twenty one');
  return (
    <>
      <Svg>
        <Axes g={G1} nx={8} ny={8} />
        <Poly g={G1} pts={PM} fill={FILL} stroke={VIO} />
        <Dots g={G1} nx={8} ny={8} grid={0} gridOpacity={0.9} corners={PM} cornersFrom={0} ev={ev} />
        {[1, 2, 3, 5, 6, 7].map((k) => <Guide key={k} g={G1} k={k} start={0} />)}
        <Guide g={G1} k={7} start={m7} solid color={GRN} />
        <Guide g={G1} k={1} start={m7} solid color={GRN} />
        <Guide g={G1} k={6} start={m6} solid color={VIO} />
        <Guide g={G1} k={2} start={m6} solid color={VIO} />
        <Guide g={G1} k={5} start={m5} solid color={AMB} />
        <Guide g={G1} k={3} start={m5} solid color={AMB} />
        <Guide g={G1} k={4} start={wf(scene, 2, 'line x')} solid color={VIO} />
        {/* L1: half-turn about (4, 4) */}
        {f >= spin && f < L2 && (
          <g transform={`rotate(${ang} ${cx} ${cy})`} opacity={1 - ease(f, L2 - 10, 10)}>
            <polygon points={PM.map(([x, y]) => `${px(G1, x)},${py(G1, y)}`).join(' ')} fill="rgba(245,159,10,0.18)" stroke={AMB} strokeWidth={6} strokeDasharray="14 10" strokeLinejoin="round" />
          </g>
        )}
        <Star g={G1} x={4} y={4} start={star} />
        <ColName k={4} start={wf(scene, 2, 'line x')} color={VIO} />
        <Cross x={4} y={2} start={wf(scene, 2, 'two to', 0)} color={BOT} />
        <Cross x={4} y={6} start={wf(scene, 2, 'six')} color={TOP} />
        <text x={cx + 28} y={cy + 56} fontSize={48} fontWeight={800} fill={C.ink} opacity={ease(f, wf(scene, 0, 'four'), 8) * (1 - ease(f, L2 - 10, 8))} {...HALO}>(4, 4)</text>
        {/* arcs between paired table rows */}
        {arcs.map(([a, b, bulge, col, s]) => {
          const x0 = TX + 440;
          const y1 = rowY(a), y2 = rowY(b);
          const p = ease(f, s, 14);
          return <path key={a} d={`M ${x0} ${y1} C ${x0 + bulge} ${y1}, ${x0 + bulge} ${y2}, ${x0} ${y2}`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - p)} opacity={p > 0 ? 1 : 0} />;
        })}
      </Svg>
      <Tally starts={rows} />
      <MLabel x={px(G1, 4) + 18} y={py(G1, 2)} ay={0.5} start={wf(scene, 2, 'two to')} end={L4} tex={T`2`} color={BOT} />
      <MLabel x={px(G1, 4) - 18} y={py(G1, 6)} ax={1} ay={0.5} start={wf(scene, 2, 'six')} end={L4} tex={T`6`} color={TOP} />
      <Label x={1090} y={TY + RH * 8 + 40} center={false} size={48} color={AMB} start={wf(scene, 1, 'lands on itself')} end={L3}>half-turn: lands on itself</Label>
      <EqSplit x={TX} y={TY + RH * 8 + 40} parts={[
        [T`2`, sumStarts[0]], [T`+3`, sumStarts[1]], [T`+4`, sumStarts[2]], [T`+3`, sumStarts[3]], [T`+4`, sumStarts[4]], [T`+3`, sumStarts[5]], [T`+2`, sumStarts[6]], [T`=21`, tw1 + 2],
      ]} lastColor={OK} size={56} gap={2} />
      <ChoiceRow x={TX} y={TY + RH * 8 + 125} start={L4} greenAt={end} />
      <Confetti x={1700} y={330} start={end} seed={5} />
      <Badge x={1700} y={330} value="21" start={end} />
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
const BELOW: [Pt[], Pt, string][] = [
  [[[0, 0], [6, 0], [6, 3]], [4.6, 0.9], '9'],
  [[[6, 0], [8, 0], [8, 3], [6, 3]], [7, 1.5], '6'],
  [[[6, 3], [8, 3], [8, 8]], [7.5, 4.6], '5'],
];
const ABOVE: [Pt[], Pt, string][] = [
  [[[0, 0], [2, 5], [0, 5]], [0.55, 3.6], '5'],
  [[[0, 5], [2, 5], [2, 8], [0, 8]], [1, 6.5], '6'],
  [[[2, 5], [8, 8], [2, 8]], [3.7, 7.2], '9'],
];

const SolArea: SceneComponent = ({ scene }) => {
  const boxAt = wf(scene, 0, 'eight by eight');
  const b = [wf(scene, 1, 'half of six'), wf(scene, 1, 'two by three'), wf(scene, 2, 'half of two')];
  const bl = [wf(scene, 1, 'triangle of nine', 2), wf(scene, 1, 'rectangle is six', 2), wf(scene, 2, 'is five', 1)];
  const a0 = wf(scene, 3, 'same pieces');
  return (
    <>
      <Svg>
        <Axes g={G1} nx={8} ny={8} />
        <Dots g={G1} nx={8} ny={8} grid={0} gridOpacity={0.45} />
        {BELOW.map(([pts], i) => <Poly key={`b${i}`} g={G1} pts={pts} fill={CUT} stroke="none" start={b[i]} />)}
        {ABOVE.map(([pts], i) => <Poly key={`a${i}`} g={G1} pts={pts} fill={CUT} stroke="none" start={a0 + i * 6} />)}
        <Poly g={G1} pts={PM} fill={FILL} stroke={VIO} />
        <Poly g={G1} pts={[[0, 0], [8, 0], [8, 8], [0, 8]]} stroke={MET} sw={5} dash="16 12" start={boxAt} />
        {BELOW.map(([, c, t], i) => <PieceLbl key={`bl${i}`} g={G1} x={c[0]} y={c[1]} text={t} start={bl[i]} />)}
        {ABOVE.map(([, c, t], i) => <PieceLbl key={`al${i}`} g={G1} x={c[0]} y={c[1]} text={t} start={a0 + i * 6} />)}
      </Svg>
      <EqSplit x={1060} y={160} parts={[[T`8 \times 8`, wf(scene, 0, 'eight by eight', 0, 6)], [T`= 64`, wf(scene, 0, 'sixty four')]]} lastColor={GRN} />
      <EqSplit x={1060} y={270} parts={[[T`9`, bl[0]], [T`+\,6`, bl[1]], [T`+\,5`, bl[2]], [T`=\,20`, wf(scene, 2, 'twenty')]]} lastColor={GRN} />
      <EqSplit x={1060} y={380} parts={[[T`20`, a0], [T`+\,20`, wf(scene, 3, 'another twenty')], [T`=\,40`, wf(scene, 3, 'forty')]]} />
      <EqSplit x={1060} y={490} parts={[[T`64`, wf(scene, 3, 'sixty four')], [T`-\,40`, wf(scene, 3, 'forty')], [T`=\,24`, wf(scene, 3, 'twenty four')]]} lastColor={GRN} />
      <Chip x={1060} y={620} start={wf(scene, 3, 'twenty four', 0, 6)} color={OK} size={64}>area = 24</Chip>
    </>
  );
};

const hop = (a: Pt, b: Pt, nrm: [number, number], g: Geo = G1) => {
  const x1 = px(g, a[0]), y1 = py(g, a[1]), x2 = px(g, b[0]), y2 = py(g, b[1]);
  const mx = (x1 + x2) / 2 + nrm[0] * 46, my = (y1 + y2) / 2 + nrm[1] * 46;
  return { x1, y1, x2, y2, mx, my };
};
const SolEdge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L2b = at(scene, 2), L3 = at(scene, 3);
  const h0 = wf(scene, 0, 'two across', 0, -12);
  const hs = [h0, h0 + 24, h0 + 48];
  const nodes: Pt[] = [[0, 0], [2, 1], [4, 2], [6, 3]];
  const q1 = wf(scene, 2, 'single step', 0, -26);
  const arcs = [hop(nodes[0], nodes[1], [0.447, 0.894]), hop(nodes[1], nodes[2], [0.447, 0.894]), hop(nodes[2], nodes[3], [0.447, 0.894]), hop([6, 3], [8, 8], [0.928, 0.371])];
  const starts = [...hs, q1];
  // moving token
  const tok = (() => {
    const ts = starts;
    for (let i = 3; i >= 0; i--) {
      if (f >= ts[i]) {
        const t = Math.min(1, (f - ts[i]) / 18);
        const a = arcs[i];
        const e = t * t * (3 - 2 * t);
        const x = (1 - e) * (1 - e) * a.x1 + 2 * (1 - e) * e * a.mx + e * e * a.x2;
        const y = (1 - e) * (1 - e) * a.y1 + 2 * (1 - e) * e * a.my + e * e * a.y2;
        return { x, y, show: f < ts[i] + 40 };
      }
    }
    return null;
  })();
  const ev: Ev = {};
  addEv(ev, [[2, 1], [4, 2], [6, 3]], [hs[0] + 16, hs[1] + 16, hs[2] + 16], AMB);
  addEv(ev, [[8, 8]], q1 + 16, AMB);
  const e3 = wf(scene, 3, 'each step ends');
  addEv(ev, [[0, 0], [6, 7], [4, 6], [2, 5]], [e3, e3 + 5, e3 + 10, e3 + 15], AMB);
  const sl = sq(scene, 3, 'three one three one', 'new dot');
  const eight = wf(scene, 3, 'eight edge');
  return (
    <>
      <Svg>
        <Axes g={G1} nx={8} ny={8} />
        <Poly g={G1} pts={PM} fill={FILL} stroke={VIO} />
        <Dots g={G1} nx={8} ny={8} grid={0} gridOpacity={0.45} corners={PM} cornersFrom={0} ev={ev} />
        <CornerLabels g={G1} pts={PM.slice(0, 3)} starts={[wf(scene, 0, 'zero zero'), wf(scene, 0, 'six three'), wf(scene, 1, 'eight eight')]} end={L3} />
        {arcs.map((a, i) => f >= starts[i] ? <path key={i} d={`M ${a.x1} ${a.y1} Q ${a.mx} ${a.my} ${a.x2} ${a.y2}`} fill="none" stroke={AMB} strokeWidth={6} strokeLinecap="round" opacity={ease(f, starts[i], 12) * (1 - ease(f, L3, 10) * 0.6)} /> : null)}
        {tok && tok.show && <circle cx={tok.x} cy={tok.y} r={15} fill={AMB} stroke="#fff" strokeWidth={4} opacity={1 - ease(f, starts[0] + 200, 10) * 0} />}
      </Svg>
      <Chip x={500} y={700} start={wf(scene, 0, 'two across')} end={L2} color={AMB} soft size={48}>2 across, 1 up</Chip>
      <Chip x={500} y={700} start={wf(scene, 1, 'three steps')} end={L3} color={AMB} soft size={48}>3 steps</Chip>
      <Chip x={880} y={330} start={wf(scene, 1, 'two across', 0, 0)} end={L2b} color={AMB} soft size={48}>2 across, 5 up</Chip>
      <Chip x={880} y={330} start={wf(scene, 2, 'one single')} end={L3} color={AMB} soft size={48}>1 step</Chip>
      {/* side labels (L3) */}
      <MLabel x={px(G1, 4.2) + 20} y={py(G1, 0.5)} ay={0.5} start={sl[0]} tex={T`3`} color={AMB} />
      <MLabel x={px(G1, 7.35) + 24} y={py(G1, 5.5)} ay={0.5} start={sl[1]} tex={T`1`} color={AMB} />
      <MLabel x={px(G1, 4.7)} y={py(G1, 6.9)} ax={0.5} ay={1} start={sl[2]} tex={T`3`} color={AMB} />
      <MLabel x={px(G1, 1) - 18} y={py(G1, 2.5)} ax={1} ay={0.5} start={sl[3]} tex={T`1`} color={AMB} />
      <EqSplit x={1060} y={600} parts={[[T`3`, sl[0]], [T`+\,1`, sl[1]], [T`+\,3`, sl[2]], [T`+\,1`, sl[3]], [T`=\,8`, eight]]} lastColor={GRN} />
      <Chip x={1060} y={720} start={eight + 4} color={AMB} size={56}>8 edge dots</Chip>
    </>
  );
};

const SolPick: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L5 = at(scene, 4);
  const ev: Ev = {};
  addEv(ev, EDGE8, 0, AMB);
  const inside: Pt[] = [];
  Object.entries(COLS).forEach(([x, ys]) => ys.forEach((y) => inside.push([Number(x), y])));
  addEv(ev, inside, wf(scene, 1, 'inside dots'), GRN);
  const iAt = wf(scene, 1, 'inside dots'), bAt = wf(scene, 1, 'edge dots');
  return (
    <>
      <Svg>
        <Axes g={G1} nx={8} ny={8} />
        <Poly g={G1} pts={PM} fill={FILL} stroke={VIO} />
        <Dots g={G1} nx={8} ny={8} grid={0} gridOpacity={0.55} corners={PM} cornersFrom={0} ev={ev} />
      </Svg>
      <Card x={1040} y={135} w={850} h={715} start={0} color={VIO} />
      <Label x={1080} y={150} center={false} size={60} weight={900} start={wf(scene, 0, "pick's rule")}>Pick&apos;s rule</Label>
      <Label x={1080} y={222} center={false} size={48} color={C.muted} start={wf(scene, 0, 'straight')}>straight sides, corners on dots</Label>
      <EqSplit x={1080} y={285} end={L3} parts={[[T`\text{Area} = I + \dfrac{B}{2} - 1`, wf(scene, 1, 'area')]]} size={64} />
      <EqSplit x={1080} y={285} parts={[[T`I = \text{Area} - \dfrac{B}{2} + 1`, wf(scene, 2, 'inside dots')]]} size={64} />
      <Chip x={1080} y={455} start={iAt} color={GRN} size={48}>I = inside dots</Chip>
      <Chip x={1080 + 400} y={455} start={bAt} color={AMB} size={48}>B = edge dots</Chip>
      <EqSplit x={1080} y={555} parts={[[T`8 \div 2 =`, wf(scene, 3, 'half of eight')], [T`4`, wf(scene, 3, 'four')]]} size={60} lastColor={AMB} />
      <EqSplit x={1080} y={640} parts={[[T`24 - 4`, wf(scene, 3, 'which is four', 2)], [T`+\,1 =`, wf(scene, 3, 'plus', 0, 4)], [T`21`, wf(scene, 3, 'twenty one')]]} size={60} lastColor={GRN} />
      <Chip x={1080} y={735} start={wf(scene, 3, 'again')} color={OK} size={56}>21 again!</Chip>
      <Chip x={1080} y={735} start={L5} color={VIO} soft size={48}>big shape → Pick&apos;s rule</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ i: number; start: number; next: number; children: React.ReactNode }> = ({ i, start, next, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const y = 140 + i * 172;
  const dim = 1 - 0.55 * ease(f, next, 10);
  return (
    <div style={{ position: 'absolute', left: 1040, top: y, width: 850, height: 160, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * dim, transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      {children}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode; size?: number }> = ({ x, y, start, end = INF, color = RED, children, size = 48 }) => (
  <Label x={x} y={y} center={false} size={size} color={color} start={start} end={end}>{children}</Label>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const ev: Ev = {};
  const mids: Pt[] = [[2, 1], [4, 2], [4, 6], [6, 7]];
  const eight = wf(scene, 2, 'all eight');
  addEv(ev, [[0, 0], [6, 3], [8, 8], [2, 5]], eight, AMB);
  addEv(ev, mids, [eight + 4, eight + 8, eight + 12, eight + 16], AMB);
  addEv(ev, mids, L(3), GREY);
  addEv(ev, [[0, 0], [6, 3], [8, 8], [2, 5]], wf(scene, 3, 'four corners'), AMB);
  addEv(ev, mids, [wf(scene, 4, 'long sides'), wf(scene, 4, 'long sides', 0, 6), wf(scene, 4, 'long sides', 0, 12), wf(scene, 4, 'long sides', 0, 18)], AMB);
  const hideAt = wf(scene, 4, 'two more');
  return (
    <>
      <Svg>
        <Axes g={G1} nx={8} ny={8} />
        <Poly g={G1} pts={PM} fill={FILL} stroke={VIO} />
        <Dots g={G1} nx={8} ny={8} grid={0} gridOpacity={0.5} corners={PM} cornersFrom={0} ev={ev} />
      </Svg>
      <Chip x={500} y={700} start={hideAt} color={AMB} soft size={48}>2 more</Chip>
      <Chip x={380} y={190} start={hideAt + 6} color={AMB} soft size={48}>2 more</Chip>
      {/* E 24 */}
      <TrapCard i={0} start={0} next={L(1)}>
        <Chip x={22} y={14} start={wf(scene, 0, 'twenty four')} color={RED} size={48}>E 24</Chip>
        <EqSplit x={250} y={14} parts={[[T`\text{area} = 24`, wf(scene, 0, 'area')]]} size={52} />
        <Tag x={28} y={92} start={wf(scene, 0, 'counts')}>squares, not dots</Tag>
      </TrapCard>
      {/* B 20 */}
      <TrapCard i={1} start={L(1)} next={L(2)}>
        <Chip x={22} y={14} start={L(1)} color={RED} size={48}>B 20</Chip>
        <EqSplit x={250} y={14} parts={[[T`24 - 4 = 20`, wf(scene, 1, 'twenty four')]]} size={52} />
        <Tag x={28} y={92} start={wf(scene, 1, 'dropping')}>forgot the</Tag>
        <Tag x={282} y={92} start={wf(scene, 1, 'plus one')}>+ 1</Tag>
        <Strike x={274} y={122} w={100} start={wf(scene, 1, 'plus one', 0, 14)} />
      </TrapCard>
      {/* A 17 */}
      <TrapCard i={2} start={L(2)} next={L(3)}>
        <Chip x={22} y={14} start={L(2)} color={RED} size={48}>A 17</Chip>
        <EqSplit x={250} y={14} parts={[[T`24 - 8 + 1 = 17`, wf(scene, 2, 'twenty four')]]} size={52} />
        <Tag x={28} y={92} start={wf(scene, 2, 'not half')}>all 8, not half</Tag>
      </TrapCard>
      {/* D 23 */}
      <TrapCard i={3} start={L(3)} next={INF}>
        <Chip x={22} y={14} start={L(3)} color={RED} size={48}>D 23</Chip>
        <Tag x={28} y={92} start={wf(scene, 3, 'four corners')} end={L(4)}>only the 4 corners</Tag>
        <EqSplit x={250} y={14} parts={[[T`24 - 2 + 1 = 23`, wf(scene, 4, 'twenty four')]]} size={52} />
        <Tag x={28} y={92} start={wf(scene, 4, 'hide')}>2 more on each long side</Tag>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VarPrompt: React.FC<{ m?: Marks & { h?: number } }> = ({ m = {} }) => (
  <>
    A parallelogram has corners at the points {mk(m.o ?? INF, '(0, 0)')}, {mk(m.p ?? INF, '(4, 2)')}, {mk(m.q ?? INF, '(6, 7)')} and {mk(m.r ?? INF, '(2, 5)')}. {mk(m.h ?? INF, 'How many whole‑number points lie strictly inside it?')}
  </>
);
const VarFig: React.FC<{ ev?: Ev; labels?: number[]; rings?: number[]; g?: Geo; ticks?: boolean; sw?: number }> = ({ ev, labels = [0, 0, 0, 0], rings, g = GV, ticks = true, sw = 6 }) => (
  <Svg>
    <Axes g={g} nx={6} ny={7} ticks={ticks} />
    <Poly g={g} pts={PVAR} fill={FILL} stroke={VIO} sw={sw} />
    {ticks && <CornerLabels g={g} pts={PVAR} starts={labels} />}
    <Dots g={g} nx={6} ny={7} corners={PVAR} cornersFrom={0} ev={ev} />
    {rings && PVAR.map(([x, y], i) => <Ring key={i} g={g} x={x} y={y} start={rings[i]} />)}
  </Svg>
);
const Variant: SceneComponent = ({ scene }) => {
  const z = wf(scene, 0, 'zero'), fo = wf(scene, 0, 'four'), si = wf(scene, 0, 'six'), tw = wf(scene, 0, 'two', 0, 0, 1);
  const q = wf(scene, 1, 'how many');
  return (
    <>
      <VarFig labels={[z, fo, si, tw]} rings={[z, fo, si, tw]} />
      <QCard><VarPrompt m={{ o: z, p: fo, q: si, r: tw, h: q }} /></QCard>
      <Chip x={1060} y={580} start={q} color={GRN} size={64}>How many inside?</Chip>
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

const VBELOW: [Pt[], Pt, string][] = [
  [[[0, 0], [4, 0], [4, 2]], [3, 0.6], '4'],
  [[[4, 0], [6, 0], [6, 2], [4, 2]], [5, 1], '4'],
  [[[4, 2], [6, 2], [6, 7]], [5.6, 3.7], '5'],
];
const VABOVE: [Pt[], Pt, string][] = [
  [[[6, 7], [2, 7], [2, 5]], [3.1, 6.4], '4'],
  [[[2, 7], [0, 7], [0, 5], [2, 5]], [1, 6], '4'],
  [[[2, 5], [0, 5], [0, 0]], [0.4, 3.2], '5'],
];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const box = wf(scene, 0, 'six by seven');
  const cut = sq(scene, 1, 'four four five', 'cut off');
  const twice = wf(scene, 1, 'twice');
  const ev: Ev = {};
  addEv(ev, EDGE6, [wf(scene, 2, 'four across'), wf(scene, 2, 'two steps'), wf(scene, 2, 'two steps', 0, 8), wf(scene, 2, 'others take'), wf(scene, 2, 'others take', 0, 8), wf(scene, 2, 'others take', 0, 16)], AMB);
  const inside: Pt[] = [];
  Object.entries(VAR_COLS).forEach(([x, ys]) => ys.forEach((y) => inside.push([Number(x), y])));
  const fourteen = wf(scene, 4, 'fourteen');
  addEv(ev, inside, fourteen, GRN);
  const sl = sq(scene, 2, 'two one two one', 'steps');
  return (
    <>
      <Svg>
        <Axes g={GV} nx={6} ny={7} />
        {VBELOW.map(([pts], i) => <Poly key={`b${i}`} g={GV} pts={pts} fill={CUT} start={cut[i]} end={L3} />)}
        {VABOVE.map(([pts], i) => <Poly key={`a${i}`} g={GV} pts={pts} fill={CUT} start={twice + i * 5} end={L3} />)}
        <Poly g={GV} pts={PVAR} fill={FILL} stroke={VIO} />
        <Poly g={GV} pts={[[0, 0], [6, 0], [6, 7], [0, 7]]} stroke={MET} sw={5} dash="16 12" start={box} end={L3} />
        {VBELOW.map(([, c, t], i) => <PieceLbl key={`bl${i}`} g={GV} x={c[0]} y={c[1]} text={t} start={cut[i]} end={L3} />)}
        {VABOVE.map(([, c, t], i) => <PieceLbl key={`al${i}`} g={GV} x={c[0]} y={c[1]} text={t} start={twice + i * 5} end={L3} />)}
        <Dots g={GV} nx={6} ny={7} corners={PVAR} cornersFrom={0} ev={ev} />
      </Svg>
      {/* side step counts (L3) */}
      <MLabel x={px(GV, 2.4) + 24} y={py(GV, 0.7)} ay={0.5} start={sl[0]} tex={T`2`} color={AMB} />
      <MLabel x={px(GV, 5.2) + 30} y={py(GV, 4.5)} ay={0.5} start={sl[1]} tex={T`1`} color={AMB} />
      <MLabel x={px(GV, 4.3)} y={py(GV, 6.2) - 10} ax={0.5} ay={1} start={sl[2]} tex={T`2`} color={AMB} />
      <MLabel x={px(GV, 1) - 20} y={py(GV, 2.5)} ax={1} ay={0.5} start={sl[3]} tex={T`1`} color={AMB} />
      <EqSplit x={1060} y={150} parts={[[T`6 \times 7`, wf(scene, 0, 'six by seven', 0, 8)], [T`=\,42`, wf(scene, 0, 'forty two')]]} />
      <EqSplit x={1060} y={250} parts={[[T`(4`, cut[0]], [T`+\,4`, cut[1]], [T`+\,5)`, cut[2]], [T`\times 2`, twice], [T`=\,26`, wf(scene, 1, 'twenty six')]]} />
      <EqSplit x={1060} y={350} parts={[[T`42`, wf(scene, 1, 'that leaves')], [T`-\,26`, wf(scene, 1, 'that leaves', 0, 8)], [T`=\,16`, wf(scene, 1, 'sixteen')]]} lastColor={GRN} />
      <EqSplit x={1060} y={470} parts={[[T`2`, sl[0]], [T`+\,1`, sl[1]], [T`+\,2`, sl[2]], [T`+\,1`, sl[3]], [T`=\,6`, wf(scene, 2, 'six')]]} lastColor={AMB} />
      <EqSplit x={1060} y={560} parts={[[T`6 \div 2`, wf(scene, 3, 'half of six')], [T`=\,3`, wf(scene, 3, 'which is three', 2)]]} lastColor={AMB} />
      <EqSplit x={1060} y={650} parts={[[T`16`, L4], [T`-\,3`, wf(scene, 3, 'which is three', 2)], [T`+\,1`, wf(scene, 3, 'plus one')], [T`=\,14`, fourteen + 2]]} lastColor={OK} />
      <Chip x={1060} y={760} start={end} color={OK} size={72}>14 inside</Chip>
      <Confetti x={1620} y={380} start={end} seed={9} />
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
          <polygon points="290,260 490,260 490,60 450,200" fill={CUT} />
          <polygon points="290,260 330,120 490,60 290,60" fill={CUT} />
          <polygon points="290,260 450,200 490,60 330,120" fill="rgba(123,97,255,0.18)" stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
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
      <SignOff start={at(scene, 2, 0.1)} text="Let the rule count for you!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': SolSetup,
  'sol1-left': SolLeft,
  'sol1-right': SolRight,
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

// YouTube thumbnail (`<slug>-thumb`): the slanted parallelogram on axes with "?" marks inside. No dots, no answer, no choices.
export const Thumb: React.FC = () => {
  const g: Geo = { u: 62, ox: 100, oy: 590 };
  const pts: Pt[] = PM;
  const off: [number, number, 'start' | 'end'][] = [[-10, 40, 'end'], [14, 44, 'start'], [10, 6, 'start'], [-14, -8, 'end']];
  const qs: [number, number, string][] = [[3, 3.2, VIO], [4.6, 4.8, AMB], [5.6, 5.9, GRN], [2.4, 2.2, GRN]];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={["Edges Don't", <span key="u" style={{ color: RED }}>Count!</span>]}>
      <svg width={700} height={640} viewBox="0 0 700 640" style={{ overflow: 'visible' }}>
        <line x1={g.ox} y1={g.oy} x2={g.ox + 8.5 * g.u} y2={g.oy} stroke={MET} strokeWidth={5} strokeLinecap="round" />
        <line x1={g.ox} y1={g.oy} x2={g.ox} y2={g.oy - 8.5 * g.u} stroke={MET} strokeWidth={5} strokeLinecap="round" />
        <polygon points={pts.map(([x, y]) => `${px(g, x)},${py(g, y)}`).join(' ')} fill={FILL} stroke={VIO} strokeWidth={9} strokeLinejoin="round" />
        {pts.map(([x, y], i) => <circle key={i} cx={px(g, x)} cy={py(g, y)} r={11} fill={VIO} stroke="#fff" strokeWidth={3} />)}
        {pts.map(([x, y], i) => (
          <text key={i} x={px(g, x) + off[i][0]} y={py(g, y) + off[i][1]} textAnchor={off[i][2]} fontSize={38} fontWeight={900} fill={C.ink} {...HALO}>{`(${x}, ${y})`}</text>
        ))}
        {qs.map(([x, y, c], i) => (
          <text key={i} x={px(g, x)} y={py(g, y) + 22} textAnchor="middle" fontSize={i === 0 ? 84 : 64} fontWeight={900} fill={c}>?</text>
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
