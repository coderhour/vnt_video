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

export const SLUG = '2026-12-14-stepped-cut-unfold';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const INK = '#1f2937';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, fr]) => w.split('-').filter(Boolean).map((p): [string, number] => [p, fr]));

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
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

/** The hidden letters: italic, brand violet. */

// ---------- grid geometry (folded coords: gx right, gy UP; px y is DOWN) ----------
type P = [number, number];
type Geo = { ox: number; oy: number; cell: number; n: number };
const PA: P[] = [[0, 4], [1, 4], [1, 3], [2, 3], [2, 1], [4, 1], [4, 0]];
const HA = [4, 3, 1, 1];
const PV: P[] = [[0, 3], [1, 3], [1, 2], [3, 2], [3, 0]];
const HV = [3, 2, 2];
const GA: Geo = { ox: 160, oy: 790, cell: 110, n: 6 };
const GV: Geo = { ox: 160, oy: 800, cell: 120, n: 5 };
const GX = (g: Geo, x: number) => g.ox + g.cell * x;
const GY = (g: Geo, y: number) => g.oy - g.cell * y;
const pt = (g: Geo, p: P): P => [GX(g, p[0]), GY(g, p[1])];
const PURP = 'rgba(123, 97, 255, 0.35)';
const GREY = '#cbd5e1';

/** The middle piece as a loop, in cell offsets from the sheet's center (y down). */
const STAIR: P[] = [
  [0, -4], [1, -4], [1, -3], [2, -3], [2, -1], [4, -1], [4, 0],
  [4, 1], [2, 1], [2, 3], [1, 3], [1, 4], [0, 4],
  [-1, 4], [-1, 3], [-2, 3], [-2, 1], [-4, 1], [-4, 0],
  [-4, -1], [-2, -1], [-2, -3], [-1, -3], [-1, -4],
];
const stairPts = (cx: number, cy: number, c: number) => STAIR.map(([a, b]) => `${cx + a * c},${cy + b * c}`).join(' ');
const stairLen = (c: number) => STAIR.reduce((s, p, i) => { const q = STAIR[(i + 1) % STAIR.length]; return s + (Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1])) * c; }, 0);
/** One corner piece (columns of `heights`), corner at (0,0), growing right and up (y negative). */
const cornerPts = (heights: number[], c: number) => {
  const pts: string[] = ['0,0'];
  heights.forEach((h, k) => { pts.push(`${k * c},${-h * c}`); pts.push(`${(k + 1) * c},${-h * c}`); });
  pts.push(`${heights.length * c},0`);
  return pts.join(' ');
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
/** An SVG group that fades in at `from` and out at `to`. */
const Fade: React.FC<{ from?: number; to?: number; max?: number; children: React.ReactNode }> = ({ from = -100, to = INF, max = 1, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <g opacity={ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * max}>{children}</g>;
};

const Grid: React.FC<{ g: Geo; pulse?: number[]; tags?: boolean }> = ({ g, pulse = [], tags = false }) => {
  const f = useCurrentFrame();
  const L = g.cell * g.n;
  const pw = pulse.reduce((a, s) => a + Math.sin(Math.PI * clamp01((f - s) / 34)), 0);
  const lines: React.ReactNode[] = [];
  for (let i = 1; i < g.n; i++) {
    lines.push(<line key={'v' + i} x1={g.ox + i * g.cell} y1={g.oy - L} x2={g.ox + i * g.cell} y2={g.oy} stroke={GREY} strokeWidth={2} />);
    lines.push(<line key={'h' + i} x1={g.ox} y1={g.oy - i * g.cell} x2={g.ox + L} y2={g.oy - i * g.cell} stroke={GREY} strokeWidth={2} />);
  }
  const fw = 7 + 8 * pw;
  return (
    <g>
      <rect x={g.ox} y={g.oy - L} width={L} height={L} fill="#fff" />
      {lines}
      <rect x={g.ox} y={g.oy - L} width={L} height={L} fill="none" stroke={GREY} strokeWidth={3} />
      <line x1={g.ox} y1={g.oy - L} x2={g.ox} y2={g.oy} stroke={VIO} strokeWidth={fw} strokeDasharray="16 10" />
      <line x1={g.ox} y1={g.oy} x2={g.ox + L} y2={g.oy} stroke={VIO} strokeWidth={fw} strokeDasharray="16 10" />
      {tags && <text transform={`translate(${g.ox - 26},${g.oy - L + 150}) rotate(-90)`} fontSize={48} fontWeight={800} fill={VIO}>fold</text>}
      {tags && <text x={g.ox + L - 100} y={g.oy + 48} fontSize={48} fontWeight={800} fill={VIO}>fold</text>}
    </g>
  );
};

const Cut: React.FC<{ g: Geo; path: P[]; start?: number; dur?: number; segStarts?: number[]; color?: string; w?: number }> = ({ g, path, start = -1000, dur = 1, segStarts, color = INK, w = 10 }) => {
  const f = useCurrentFrame();
  const pts = path.map((p) => pt(g, p));
  const lens = pts.slice(1).map((p, i) => Math.abs(p[0] - pts[i][0]) + Math.abs(p[1] - pts[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  let cum = 0;
  return (
    <g>
      {lens.map((len, i) => {
        const s0 = segStarts ? segStarts[i] : start + (dur * cum) / total;
        const d = segStarts ? 14 : (dur * len) / total;
        cum += len;
        const p = clamp01((f - s0) / Math.max(1, d));
        if (p <= 0) return null;
        const [x1, y1] = pts[i];
        const [x2, y2] = pts[i + 1];
        return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Corner: React.FC<{ g: Geo; heights: number[]; starts: number | number[]; color?: string }> = ({ g, heights, starts, color = PURP }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {heights.map((h, k) => {
        const s = Array.isArray(starts) ? starts[k] : starts;
        return <rect key={k} x={GX(g, k)} y={GY(g, h)} width={g.cell} height={g.cell * h} fill={color} opacity={ease(f, s, 14)} />;
      })}
    </g>
  );
};

const SText: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; anchor?: 'middle' | 'start'; end?: number; children: React.ReactNode }> = ({ x, y, start, size = 56, color = INK, anchor = 'middle', end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={y + (1 - ease(f, start, 10)) * 12} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))}>{children}</text>;
};

const Dot: React.FC<{ g: Geo; start: number; ring?: number }> = ({ g, start, ring = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const rp = clamp01((f - ring) / 40);
  return (
    <g>
      {f >= ring && <circle cx={g.ox} cy={g.oy} r={14 + 40 * rp} fill="none" stroke={AMB} strokeWidth={8} opacity={1 - rp} />}
      <circle cx={g.ox} cy={g.oy} r={14 * pop(f, start)} fill={AMB} stroke="#fff" strokeWidth={4} />
    </g>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 46 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <svg width={2 * r} height={2 * r} viewBox="-50 -50 100 100" style={{ position: 'absolute', left: x - r, top: y - r, transform: `scale(${s})` }}>
      <circle r={48} fill={OK} />
      <path d="M-22,2 L-6,19 L24,-18" fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; start?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 900, y = 130, w = 960, start = -100, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.26, ...fadeUp(f, start, 16) }}>
      A 12 by 12 square of paper is {mk(m1, 'folded in half and then in half again')} to make the 6 by 6 square shown, with the folds along {mk(m2, 'its left and bottom sides')}. It is cut along {mk(m3, 'the thick path')}, which follows the grid lines. After unfolding, {mk(m4, 'what is the area of the middle piece?')}
    </div>
  );
};
const CH = ['9', '18', '27', '32', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; end?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, start = -100, end = INF, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 14) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * clamp01((f - pulses[i]) / 26));
        const green = i === 4 && f >= greenAt;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the fold-in-half animation (full sheet N x N, side S px, folded twice, then grown x2 into the figure) ----------
const FoldSheet: React.FC<{ ox: number; oy: number; S: number; N: number; show: number; f1: number; f2: number; grow: number; end: number }> = ({ ox, oy, S, N, show, f1, f2, grow, end }) => {
  const f = useCurrentFrame();
  if (f < show || f >= end) return null;
  const h = S / 2;
  const cell = S / N;
  const n = N / 2;
  const kx = 1 - 2 * ease(f, f1, 26);
  const ky = 1 - 2 * ease(f, f2, 26);
  const sc = 1 + ease(f, grow, 18);
  const quad = (x0: number, y0: number, back: boolean) => (
    <g>
      <rect x={x0} y={y0} width={h} height={h} fill={back ? '#e9e6ff' : '#fff'} stroke="#94a3b8" strokeWidth={3} />
      {Array.from({ length: n - 1 }, (_, i) => (
        <g key={i}>
          <line x1={x0 + (i + 1) * cell} y1={y0} x2={x0 + (i + 1) * cell} y2={y0 + h} stroke={GREY} strokeWidth={2} />
          <line x1={x0} y1={y0 + (i + 1) * cell} x2={x0 + h} y2={y0 + (i + 1) * cell} stroke={GREY} strokeWidth={2} />
        </g>
      ))}
    </g>
  );
  const xm = ox + h;
  const ym = oy - h;
  const fx = `translate(${xm},0) scale(${kx},1) translate(${-xm},0)`;
  const fy = `translate(0,${ym}) scale(1,${ky}) translate(0,${-ym})`;
  return (
    <Svg>
      <g opacity={ease(f, show, 8) * (1 - ease(f, end - 8, 8))} transform={`translate(${ox + S},${oy - S}) scale(${sc}) translate(${-ox - S},${S - oy})`}>
        {/* the top-right quarter stays put, so the creases end up on the left and bottom */}
        {quad(xm, oy - S, false)}
        <g transform={fx}>{quad(ox, oy - S, kx < 0)}</g>
        <g transform={fy}>{quad(xm, oy - h, ky < 0)}</g>
        <g transform={`${fy} ${fx}`}>{quad(ox, oy - h, kx * ky < 0)}</g>
      </g>
    </Svg>
  );
};

// ---------- a stack of four corner pieces that opens around a center (hinge flips) ----------
const Hinge: React.FC<{ cx: number; cy: number; c: number; heights: number[]; show: number; open1: number; open2: number; seamOff?: number; glow?: number; end?: number }> = ({ cx, cy, c, heights, show, open1, open2, seamOff = INF, glow = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < show || f >= end) return null;
  const kx = 1 - 2 * ease(f, open1, 24);
  const ky = 1 - 2 * ease(f, open2, 24);
  const seam = 5 * (1 - ease(f, seamOff, 10));
  const ext = heights.length * c;
  const gp = ease(f, glow, 16);
  const pc = cornerPts(heights, c);
  const pieces: [number, number][] = [[1, 1], [kx, 1], [1, ky], [kx, ky]];
  return (
    <g opacity={ease(f, show, 10) * (1 - ease(f, end - 8, 8))}>
      {pieces.map(([a, b], i) => (
        <polygon key={i} points={pc} transform={`translate(${cx},${cy}) scale(${a},${b})`} fill={PURP} stroke="#fff" strokeWidth={seam} strokeLinejoin="round" />
      ))}
      {glow < INF && (
        <>
          <line x1={cx} y1={cy - ext * gp} x2={cx} y2={cy + ext * gp} stroke={AMB} strokeWidth={9} strokeLinecap="round" opacity={0.9} />
          <line x1={cx - ext * gp} y1={cy} x2={cx + ext * gp} y2={cy} stroke={AMB} strokeWidth={9} strokeLinecap="round" opacity={0.9} />
        </>
      )}
      <circle cx={cx} cy={cy} r={15} fill={AMB} stroke="#fff" strokeWidth={4} />
    </g>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nine = wf(scene, 0, 'nine');
  const trap = wf(scene, 0, "here's");
  const cardAt = 186;
  const wig = f >= trap ? Math.sin((f - trap) / 2.5) * 7 : 0;
  return (
    <>
      <Svg><Grid g={GA} /><Cut g={GA} path={PA} /></Svg>
      <Chip x={900} y={300} start={nine} end={cardAt + 4} color={RED} soft size={72}>Hedda: 9</Chip>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: `rotate(${wig}deg)`, transformOrigin: '1000px 520px' }}>
        <Chip x={900} y={470} start={trap} end={cardAt + 4} color={AMB} size={64}>trap?</Chip>
      </div>
      <QCard start={cardAt} />
      <ChoiceRow x={900} y={730} start={cardAt + 4} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const [t12a, t12b] = sq(scene, 1, 'twelve twelve');
  const f1 = wf(scene, 1, 'half');
  const f2 = wf(scene, 1, 'again');
  const grow = L3;
  const figBack = grow + 22;
  const figOp = f < L2 ? 1 - ease(f, L2 - 8, 8) : ease(f, figBack, 8);
  const pulses = [wf(scene, 4, 'nine'), wf(scene, 4, 'eighteen'), wf(scene, 4, 'twenty seven'), wf(scene, 4, 'thirty two'), wf(scene, 4, 'thirty six')];
  return (
    <>
      <Svg>
        <g opacity={figOp}>
          <Grid g={GA} tags={f >= L3} pulse={[wf(scene, 2, 'left'), wf(scene, 2, 'bottom')]} />
        </g>
        <Cut g={GA} path={PA} start={wf(scene, 3, 'thick')} dur={80} />
      </Svg>
      <FoldSheet ox={160} oy={790} S={660} N={12} show={L2 - 6} f1={f1} f2={f2} grow={grow} end={figBack + 6} />
      <Label x={490} y={78} start={t12a} end={f1 + 10} size={56}>12</Label>
      <Label x={96} y={462} start={t12b} end={f1 + 10} size={56}>12</Label>
      <QCard m1={wf(scene, 1, 'folded in half')} m2={wf(scene, 2, 'left and bottom')} m3={wf(scene, 3, 'thick path')} m4={wf(scene, 4, 'what is')} />
      <ChoiceRow x={900} y={730} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'four');
  const b = wf(scene, 0, 'four', 0, 0, 1);
  const k = wf(scene, 1, 'little');
  const goal = wf(scene, 1, 'goal');
  const cellX = GX(GA, 0), cellY = GY(GA, 1);
  const f = useCurrentFrame();
  const fl = Math.sin(Math.PI * clamp01((f - k) / 40));
  return (
    <>
      <Svg>
        <Grid g={GA} tags />
        <Cut g={GA} path={PA} />
        <rect x={cellX} y={cellY} width={110} height={110} fill={AMB} opacity={0.55 * fl} />
        <Fade from={a}>
          <path d={`M ${GX(GA, 0) - 42},${GY(GA, 4)} h -14 V ${GA.oy} h 14`} fill="none" stroke={INK} strokeWidth={6} />
        </Fade>
        <SText x={64} y={GY(GA, 2) + 19} start={a} size={60}>4</SText>
        <Fade from={b}>
          <path d={`M ${GX(GA, 0)},${GA.oy + 24} v 14 H ${GX(GA, 4)} v -14`} fill="none" stroke={INK} strokeWidth={6} />
        </Fade>
        <SText x={GX(GA, 4) + 56} y={GA.oy + 52} start={b} size={60}>4</SText>
        <SText x={cellX + 55} y={cellY + 72} start={k} size={72} color={AMB} end={k + 60}>1</SText>
      </Svg>
      <div style={{ position: 'absolute', left: 900, top: 190, width: 960, boxSizing: 'border-box', background: C.card, border: `6px solid ${GRN}`, borderRadius: 28, padding: '16px 36px', fontSize: 56, fontWeight: 800, lineHeight: 1.25, ...fadeUp(f, goal, 14) }}>
        Goal: area of the middle piece after unfolding
      </div>
      <ChoiceRow x={900} y={480} />
    </>
  );
};

// ---------- try1 (pause) ----------
const GP: Geo = { ox: 70, oy: 520, cell: 66, n: 6 };
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg><Grid g={GP} /><Cut g={GP} path={PA} w={7} /></Svg>
    <QCard x={500} y={118} w={840} />
    <ChoiceRow x={500} y={730} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: count ----------
const Count: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const fillAt = w(0, 'corner');
  const c0 = w(1, 'first column');
  const c1 = w(1, 'next');
  const l4 = sq(scene, 3, 'four three one one nine');
  const nums: React.ReactNode[] = [];
  [4, 3, 1, 1].forEach((h, k) => {
    for (let r = 0; r < h; r++) {
      const s = k === 0 ? c0 + r * 9 : k === 1 ? c1 + r * 9 : w(2, 'one', 0, 0, 0) + (k - 2) * 20;
      nums.push(<SText key={`${k}-${r}`} x={GX(GA, k) + 55} y={GY(GA, r) - 55 + 19} start={s} size={54}>{r + 1}</SText>);
    }
  });
  const labs = [w(1, 'four'), w(1, 'three'), w(2, 'one'), w(2, 'each')];
  return (
    <>
      <Svg>
        <Grid g={GA} />
        <Corner g={GA} heights={HA} starts={fillAt} />
        <Cut g={GA} path={PA} />
        {nums}
        {HA.map((h, k) => <SText key={k} x={GX(GA, k) + 55} y={GY(GA, h) - 16} start={labs[k]} size={64} color={VIO}>{h}</SText>)}
        <Dot g={GA} start={w(0, 'folds')} />
      </Svg>
      <Chip x={960} y={250} start={fillAt} end={at(scene, 1)} color={VIO} soft size={56}>the snipped corner</Chip>
      <EqSplit x={960} y={400} size={80} parts={[[T`4`, l4[0]], [T`{}+3`, l4[1]], [T`{}+1`, l4[2]], [T`{}+1`, l4[3]], [T`{}=9`, l4[4]]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: layers ----------
const Layers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const cx = 1480, cy = 470, c = 40;
  const end7 = lineEnd(scene, 6);
  const stackAt = w(0, 'stack');
  const l4a = w(3, 'still'), l4b = w(3, 'joined');
  const seamOff = w(5, 'one piece');
  const pieceX = (k: number) => 900 + k * 240;
  return (
    <>
      <Svg>
        <Fade from={stackAt} to={L(3)}>
          {[3, 2, 1].map((k) => <rect key={k} x={GA.ox + 14 * k} y={GA.oy - 660 + 14 * k} width={660} height={660} fill="#fff" stroke="#94a3b8" strokeWidth={3} />)}
        </Fade>
        <Grid g={GA} />
        <Corner g={GA} heights={HA} starts={-50} />
        <Cut g={GA} path={PA} />
        <Dot g={GA} start={-50} ring={w(4, 'this corner')} />
        {/* L3: four pieces drop out */}
        <Fade from={w(2, 'four')} to={L(3) + 4}>
          {[0, 1, 2, 3].map((k) => {
            const s = w(2, 'four') + k * 10;
            const dy = (1 - ease(f, s, 14)) * -90;
            return (
              <g key={k} opacity={ease(f, s, 8)}>
                <polygon points={cornerPts(HA, c)} transform={`translate(${pieceX(k)},${540 + dy})`} fill={PURP} stroke={VIO} strokeWidth={4} />
                <SText x={pieceX(k) + 80} y={620} start={w(2, 'nine') + k * 6} size={64} color={VIO} end={L(3) + 4}>9</SText>
              </g>
            );
          })}
        </Fade>
        {/* L4-L7: hinge open around the center */}
        <Hinge cx={cx} cy={cy} c={c} heights={HA} show={L(3)} open1={l4a} open2={l4b} seamOff={seamOff} glow={w(3, 'folds', 0, 0, 0)} />
        <Fade from={seamOff}>
          <polygon points={stairPts(cx, cy, c)} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        </Fade>
      </Svg>
      <Label x={1100} y={250} start={w(0, 'layers')} end={L(1)} size={160} color={VIO}>?</Label>
      <Chip x={900} y={270} start={w(1, 'two')} end={L(2)} color={GRN} soft size={56}>fold → 2 layers</Chip>
      <Chip x={900} y={390} start={w(1, 'four')} end={L(2)} color={GRN} size={56}>fold again → 4 layers</Chip>
      <Label x={cx} y={200} start={w(4, 'center of')} size={56} color={AMB} end={L(5)}>center of the big sheet</Label>
      <EqSplit x={900} y={250} size={80} parts={[[T`4 {}\times`, w(5, 'four times')], [T`9`, w(5, 'nine')]]} />
      <EqSplit x={900} y={360} size={80} parts={[[T`{}=36`, w(6, 'thirty six')]]} lastColor={OK} />
      <ChoiceRow x={900} y={730} start={w(6, 'choice')} greenAt={w(6, 'choice e', 1)} />
      <Confetti x={1480} y={520} start={end7} seed={5} />
      <Chime start={end7} />
    </>
  );
};

// ---------- solution 2: open it on the big grid ----------
const CX = 960, CY = 470, KK = 60;
const URPATH = PA.map(([a, b]) => `${CX + KK * a},${CY - KK * b}`).join(' ');
const Quad: React.FC<{ kx: number; ky: number }> = ({ kx, ky }) => (
  <g transform={`translate(${CX},${CY}) scale(${kx},${ky}) translate(${-CX},${-CY})`}>
    <rect x={CX} y={CY - 360} width={360} height={360} fill="#fff" />
    {Array.from({ length: 5 }, (_, i) => (
      <g key={i}>
        <line x1={CX + KK * (i + 1)} y1={CY - 360} x2={CX + KK * (i + 1)} y2={CY} stroke={GREY} strokeWidth={2} />
        <line x1={CX} y1={CY - KK * (i + 1)} x2={CX + 360} y2={CY - KK * (i + 1)} stroke={GREY} strokeWidth={2} />
      </g>
    ))}
    <polyline points={URPATH} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
  </g>
);
const Brace: React.FC<{ y0: number; y1: number; start: number; end?: number; color?: string }> = ({ y0, y1, start, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m = (y0 + y1) / 2;
  return (
    <Fade from={start}>
      <path d={`M 1410,${y0 + 6} Q 1440,${y0 + 6} 1440,${y0 + 36} V ${m - 20} Q 1440,${m} 1466,${m} Q 1440,${m} 1440,${m + 20} V ${y1 - 36} Q 1440,${y1 - 6} 1410,${y1 - 6}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
    </Fade>
  );
};
const ROWS = [2, 4, 4, 8, 8, 4, 4, 2];
const Open: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const [t12a, t12b] = sq(scene, 0, 'twelve twelve');
  const s2 = w(1, 'across'), s3 = w(2, 'across');
  const e2 = ease(f, s2, 30), e3 = ease(f, s3, 30);
  const kx = 1 - 2 * e2, ky = 1 - 2 * e3;
  const tr = w(2, 'closed loop');
  const trp = clamp01((f - tr) / 60);
  const SL = stairLen(KK);
  const rowT = sq(scene, 4, 'two four four eight eight four four two');
  const l6 = sq(scene, 5, 'two four four eight eighteen');
  const end8 = lineEnd(scene, 7);
  const vEnd = CY + 360 * e3;
  return (
    <>
      <Svg>
        <rect x={600} y={110} width={720} height={720} fill="none" stroke="#b8bfce" strokeWidth={4} strokeDasharray="12 10" />
        <Quad kx={1} ky={1} />
        {f >= s2 && <Quad kx={kx} ky={1} />}
        {f >= s3 && <Quad kx={1} ky={ky} />}
        {f >= s3 && f >= s2 && <Quad kx={kx} ky={ky} />}
        <line x1={CX} y1={110} x2={CX} y2={vEnd} stroke={VIO} strokeWidth={7} strokeDasharray="16 10" />
        <line x1={CX - 360 * e2} y1={CY} x2={CX + 360} y2={CY} stroke={VIO} strokeWidth={7} strokeDasharray="16 10" />
        <Fade from={w(3, 'inside')} max={1}>
          <polygon points={stairPts(CX, CY, KK)} fill={PURP} />
        </Fade>
        {f >= tr && f < w(3, 'inside') + 4 && (
          <polygon points={stairPts(CX, CY, KK)} fill="none" stroke={AMB} strokeWidth={18} strokeLinejoin="round" strokeDasharray={SL} strokeDashoffset={SL * (1 - trp)} opacity={0.85} />
        )}
        {f >= tr && <polygon points={stairPts(CX, CY, KK)} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeDasharray={SL} strokeDashoffset={SL * (1 - trp)} />}
        {ROWS.map((n, i) => (
          <Fade key={i} from={rowT[i]}>
            <line x1={CX + 60 * Math.max(n / 2, 1) + 10} y1={260 + 60 * i} x2={1330} y2={260 + 60 * i} stroke="#b8bfce" strokeWidth={3} strokeDasharray="6 8" />
          </Fade>
        ))}
        {ROWS.map((n, i) => <SText key={'n' + i} x={1362} y={260 + 60 * i + 18} start={rowT[i]} size={52} anchor="start" color={VIO}>{n}</SText>)}
      </Svg>
      <Label x={CX} y={44} start={t12a} end={L(1)} size={56}>12</Label>
      <Label x={540} y={448} start={t12b} end={L(1)} size={56}>12</Label>
      <Chip x={1420} y={130} start={w(3, 'stair')} end={L(5)} color={VIO} soft size={52}>stair step</Chip>
      <EqSplit x={60} y={300} size={60} parts={[[T`2`, l6[0]], [T`{}+4`, l6[1]], [T`{}+4`, l6[2]], [T`{}+8`, l6[3]], [T`{}=18`, l6[4]]]} end={L(6)} />
      <Brace y0={230} y1={470} start={w(5, 'top half')} end={L(6)} />
      <Label x={1480} y={330} center={false} start={w(5, 'top half')} end={L(6)} size={48} color={GRN}>top half</Label>
      <EqSplit x={60} y={300} size={60} parts={[[T`2 + 4 + 4 + 8 = 18`, L(6)]]} end={L(7)} />
      <Brace y0={470} y1={710} start={w(6, 'bottom half')} end={L(7)} />
      <Label x={1480} y={560} center={false} start={w(6, 'bottom half')} end={L(7)} size={48} color={GRN}>bottom half</Label>
      <EqSplit x={60} y={430} size={72} parts={[[T`18 \times 2`, w(6, 'double')]]} end={L(7)} />
      <EqSplit x={60} y={430} size={72} parts={[[T`18 \times 2`, L(7)]]} />
      <EqSplit x={60} y={540} size={72} parts={[[T`{}=36`, w(7, 'thirty six')]]} lastColor={OK} />
      <Tick x={430} y={575} start={w(7, 'thirty six')} />
      <Confetti x={300} y={560} start={end8} seed={7} />
      <Label x={60} y={690} center={false} w={520} start={w(8, 'when')} size={52} color={VIO}>when you can picture the unfold</Label>
      <Chime start={end8} />
    </>
  );
};

// ---------- traps ----------
const TagChip: React.FC<{ letter: string; val: string; start: number; end?: number }> = ({ letter, val, start, end = INF }) => (
  <Chip x={120} y={150} start={start} end={end} color={RED} soft size={64}>{letter}  {val}</Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const mini = (k: number): Geo => ({ ox: 300 + k * 330, oy: 640, cell: 40, n: 6 });
  const gC: Geo = { ox: 200, oy: 770, cell: 80, n: 6 };
  const gD: Geo = { ox: 900, oy: 600, cell: 60, n: 6 };
  const gE: Geo = { ox: 140, oy: 700, cell: 80, n: 6 };
  const gF: Geo = { ox: 200, oy: 720, cell: 84, n: 6 };
  const f = useCurrentFrame();
  const outside: React.ReactNode[] = [];
  for (let gx = 0; gx < 6; gx++) for (let gy = 0; gy < 6; gy++) {
    if (gx < 4 && gy < HA[gx]) continue;
    outside.push(<rect key={`${gx}${gy}`} x={GX(gC, gx)} y={GY(gC, gy + 1)} width={80} height={80} fill={GREY} opacity={0.9 * ease(f, w(2, 'outside'), 14)} />);
  }
  const tickPts: P[] = [];
  PA.slice(1).forEach((p, i) => {
    const q = PA[i];
    const n = Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
    for (let k = 1; k <= n; k++) tickPts.push([q[0] + ((p[0] - q[0]) * k) / n, q[1] + ((p[1] - q[1]) * k) / n]);
  });
  const l3 = sq(scene, 3, 'six six thirty six');
  const dPerim = stairLen(44);
  const dp = clamp01((f - w(4, 'around')) / 70);
  const stampAt = w(6, 'coincidence');
  return (
    <>
      {/* A */}
      <TagChip letter="A" val="9" start={w(0, 'nine')} end={L(1)} />
      <Svg>
        <Fade from={w(0, 'corner')} to={L(1)}>
          <Grid g={mini(0)} /><Corner g={mini(0)} heights={HA} starts={-50} /><Cut g={mini(0)} path={PA} w={7} />
        </Fade>
        {[1, 2, 3].map((k) => (
          <Fade key={k} from={w(0, 'other') + k * 6} to={L(1)} max={0.35}>
            <Grid g={mini(k)} /><Corner g={mini(k)} heights={HA} starts={-50} /><Cut g={mini(k)} path={PA} w={7} />
          </Fade>
        ))}
      </Svg>
      <Label x={1080} y={700} start={w(0, 'forgets')} end={L(1)} size={64} color={RED}>forgotten</Label>
      {/* B */}
      <TagChip letter="B" val="18" start={w(1, 'eighteen')} end={L(2)} />
      <Svg>
        <Fade from={w(1, 'two copies')} to={L(2)}>
          <polygon points={cornerPts(HA, 56)} transform="translate(960,620)" fill={PURP} stroke={VIO} strokeWidth={4} />
          <polygon points={cornerPts(HA, 56)} transform="translate(960,620) scale(-1,1)" fill={PURP} stroke={VIO} strokeWidth={4} />
          <line x1={960} y1={380} x2={960} y2={620} stroke={VIO} strokeWidth={7} strokeDasharray="16 10" />
        </Fade>
      </Svg>
      <Chip x={700} y={290} center start={w(1, 'two copies')} end={L(2)} color={VIO} soft size={56}>2 copies</Chip>
      <Label x={1230} y={290} start={w(1, 'four')} end={L(2)} size={64} color={RED}>not 4</Label>
      {/* C */}
      <TagChip letter="C" val="27" start={w(2, 'twenty seven')} end={L(4)} />
      <Svg>
        <Fade from={w(2, 'rest')} to={L(4)}>
          <Grid g={gC} />{outside}<Cut g={gC} path={PA} w={9} />
        </Fade>
      </Svg>
      <EqSplit x={880} y={300} size={72} end={L(4)} parts={[[T`6`, l3[0]], [T`{}\times 6`, l3[1]], [T`{}=36`, l3[2]]]} />
      <EqSplit x={880} y={430} size={72} end={L(4)} parts={[[T`36 -`, w(3, 'take away')], [T`9`, w(3, 'nine')], [T`{}=27`, w(3, 'twenty seven')]]} lastColor={RED} />
      {/* D */}
      <TagChip letter="D" val="32" start={w(4, 'thirty two')} end={L(6)} />
      <Svg>
        <Fade from={w(4, 'around')} to={L(6)}>
          <polygon points={stairPts(420, 480, 44)} fill="none" stroke={RED} strokeWidth={9} strokeLinejoin="round" strokeDasharray={dPerim} strokeDashoffset={dPerim * (1 - dp)} />
        </Fade>
        <Fade from={w(5, 'cut')} to={L(6)}>
          <Grid g={gD} /><Cut g={gD} path={PA} w={9} />
          {tickPts.map(([a, b], i) => <circle key={i} cx={GX(gD, a)} cy={GY(gD, b)} r={11} fill={AMB} opacity={ease(f, L(5) + 30 + i * 8, 6)} />)}
        </Fade>
      </Svg>
      <EqSplit x={1330} y={250} size={72} end={L(6)} parts={[[T`\text{cut} =`, w(5, 'cut')], [T`8`, w(5, 'eight')]]} />
      <EqSplit x={1330} y={370} size={72} end={L(6)} parts={[[T`4 \times 8`, w(5, 'four copies')], [T`{}=32`, w(5, 'thirty two')]]} lastColor={RED} />
      <Chip x={1330} y={500} start={w(5, 'edge')} end={L(6)} color={AMB} soft size={52}>length, not area</Chip>
      {/* E: the coincidence */}
      <Svg>
        <Fade from={w(6, 'thirty six')} to={L(7)}>
          <polygon points={stairPts(1370, 450, 44)} fill={PURP} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        </Fade>
        <Fade from={w(6, 'folded')} to={L(7)}>
          <Grid g={gE} /><rect x={gE.ox} y={gE.oy - 480} width={480} height={480} fill={PURP} /><Cut g={gE} path={PA} w={9} />
        </Fade>
      </Svg>
      <Label x={1370} y={650} start={w(6, 'thirty six')} end={L(7)} size={80} color={VIO}>36</Label>
      <EqSplit x={140} y={735} size={64} end={L(7)} parts={[[T`6 \times 6 = 36`, w(6, 'area')]]} />
      <div style={{ position: 'absolute', left: 880, top: 400, transform: `translateX(-50%) rotate(-9deg) scale(${f >= stampAt ? pop(f, stampAt) : 0})`, opacity: f >= L(7) ? 0 : 1, border: `7px solid ${AMB}`, color: AMB, borderRadius: 18, padding: '4px 22px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', background: '#fff' }}>coincidence!</div>
      {/* F: change the cut */}
      <Svg>
        <Fade from={w(7, 'change')}>
          <Grid g={gF} /><Cut g={gF} path={[[0, 5], [2, 5], [2, 0]]} start={w(7, 'change')} dur={40} w={9} />
        </Fade>
      </Svg>
      <Label x={900} y={250} center={false} start={w(7, 'middle piece')} size={64}>middle piece</Label>
      <Label x={1380} y={210} start={w(7, 'changes')} size={150} color={AMB}>?</Label>
      <Label x={900} y={470} center={false} start={w(7, 'folded square')} size={64}>folded square</Label>
      <Label x={1470} y={460} center={false} start={w(7, 'thirty six')} size={96} color={VIO}>36</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [t10a, t10b] = sq(scene, 0, 'ten ten');
  const [t5a, t5b] = sq(scene, 0, 'five five');
  const f1 = w(0, 'folded');
  const f2 = w(0, 'same way');
  const grow = w(0, 'into');
  const figBack = grow + 22;
  const seg = [w(1, 'right one'), w(1, 'down one'), w(1, 'right two'), w(1, 'down two')];
  const th = w(1, 'three');
  const a = wf(scene, 2, 'area');
  return (
    <>
      <Svg>
        <Fade from={figBack}><Grid g={GV} /></Fade>
        <Cut g={GV} path={PV} segStarts={seg} />
        <Fade from={th}>
          <circle cx={GX(GV, 0)} cy={GY(GV, 3)} r={15} fill={AMB} stroke="#fff" strokeWidth={4} />
        </Fade>
        <SText x={104} y={GY(GV, 3) + 19} start={th} size={60}>3</SText>
        <SText x={GX(GV, 0.5)} y={GY(GV, 3) - 30} start={seg[0] + 8} size={56}>1</SText>
        <SText x={GX(GV, 1) + 40} y={GY(GV, 2.5) + 19} start={seg[1] + 8} size={56}>1</SText>
        <SText x={GX(GV, 2)} y={GY(GV, 2) + 66} start={seg[2] + 8} size={56}>2</SText>
        <SText x={GX(GV, 3) + 40} y={GY(GV, 1) + 19} start={seg[3] + 8} size={56}>2</SText>
      </Svg>
      <FoldSheet ox={160} oy={800} S={600} N={10} show={0} f1={f1} f2={f2} grow={grow} end={figBack + 6} />
      <Label x={460} y={150} start={t10a} end={f1 + 10} size={56}>10</Label>
      <Label x={96} y={640} start={t10b} end={f1 + 10} size={56}>10</Label>
      <Label x={460} y={150} start={t5a} size={56} color={VIO}>5</Label>
      <Label x={96} y={640} start={t5b} size={56} color={VIO}>5</Label>
      <Label x={900} y={200} center={false} start={0} size={72} weight={900} color={GRN}>Your turn!</Label>
      <div style={{ position: 'absolute', left: 900, top: 330, background: C.card, borderRadius: 28, padding: '14px 40px', fontSize: 64, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, a, 14) }}>Area of the middle piece?</div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Grid g={GV} /><Cut g={GV} path={PV} /></Svg>
    <div style={{ position: 'absolute', left: 880, top: 170, background: C.card, borderRadius: 28, padding: '14px 40px', fontSize: 60, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>Area of the middle piece?</div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const cols = sq(scene, 0, 'three two two');
  const l2 = sq(scene, 1, 'three two two seven');
  const end4 = lineEnd(scene, 3);
  const o1 = w(2, 'joined');
  return (
    <>
      <Svg>
        <Grid g={GV} />
        <Corner g={GV} heights={HV} starts={w(0, 'corner')} />
        <Cut g={GV} path={PV} />
        {HV.map((h, k) => <SText key={k} x={GX(GV, k) + 60} y={GY(GV, h) - 16} start={cols[k]} size={64} color={VIO}>{h}</SText>)}
        <Dot g={GV} start={w(0, 'corner')} />
        <Hinge cx={1430} cy={470} c={52} heights={HV} show={L(2)} open1={o1} open2={o1 + 30} glow={o1 + 50} />
      </Svg>
      <EqSplit x={900} y={250} size={72} parts={[[T`3`, l2[0]], [T`{}+2`, l2[1]], [T`{}+2`, l2[2]], [T`{}=7`, l2[3]]]} end={L(2)} />
      <EqSplit x={860} y={330} size={80} parts={[[T`4 \times 7`, w(2, 'four times')]]} />
      <EqSplit x={860} y={440} size={80} parts={[[T`{}=28`, w(3, 'twenty eight')]]} lastColor={OK} />
      <Tick x={1160} y={480} start={w(3, 'twenty eight')} />
      <Confetti x={1430} y={560} start={end4} seed={11} />
      <Chime start={end4} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Svg>
        <Fade from={wf(scene, 0, 'stack')} to={L2}>
          {[3, 2, 1, 0].map((k) => <rect key={k} x={260 + 24 * k} y={460 + 24 * k} width={300} height={300} fill="#fff" stroke="#94a3b8" strokeWidth={4} />)}
          <polygon points={cornerPts(HA, 40)} transform="translate(272,630)" fill={PURP} />
        </Fade>
        <Fade from={wf(scene, 1, 'joined')}>
          <polygon points={stairPts(960, 560, 50)} fill={PURP} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        </Fade>
      </Svg>
      <Label x={960} y={190} start={wf(scene, 0, 'cut')} end={L2} size={72} weight={900}>One cut through a stack</Label>
      <Label x={960} y={290} start={wf(scene, 0, 'one copy')} end={L2} size={72} weight={900} color={VIO}>= one copy per layer</Label>
      <Label x={960} y={180} start={wf(scene, 1, 'joined')} size={64} weight={900}>Joined by a crease</Label>
      <Label x={960} y={268} start={wf(scene, 1, 'together')} size={64} weight={900} color={VIO}>→ stays one piece</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the surprise!" />
      <div style={{ display: 'none' }}>{L3}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-count': Count,
  'sol1-layers': Layers,
  'sol2-open': Open,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the folded square with its cut, corner NOT shaded. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Think It’s', <span key="n"><span style={{ color: RED }}>9</span>?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <svg width={560} height={560} viewBox="130 110 720 720">
        <Grid g={GA} />
        <Cut g={GA} path={PA} w={16} />
      </svg>
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 52, fontWeight: 900 }}>unfold →</div>
    </div>
  </ThumbFrame>
);
export type { Scene };
void interpolate;
void clamp;
