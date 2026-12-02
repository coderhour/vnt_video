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

export const SLUG = '2026-12-01-crossing-lines-shaded';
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
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');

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
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; box?: boolean }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, box = false,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7), ...(box ? { border: `6px solid ${GRN}`, borderRadius: 22, padding: '8px 26px', background: '#fff' } : {}) }}>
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
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

const BLU = C.blue;
const INK = C.ink;
const DEEP = '#5b3df5';
const GREY = '#d8dde3';
const xg = (s: string | number) => gc(s);
const yv = (s: string | number) => vc(s);

/** Scene-relative frame of the nth spoken token (exact word) of line i. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) if (w === word && seen++ === nth) return s.lines[i].from + fr + off;
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
const L = (s: Scene, i: number) => s.lines[i].from;
/** End of an answer line, chime goes here. */
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

// ---------- the figure (off scale on purpose) ----------
type Pt = [number, number];
const PA: Pt = [300, 0], PB: Pt = [0, 520], PC: Pt = [820, 520], PF: Pt = [126, 301.6], PE: Pt = [586, 286], PP: Pt = [361.4, 375.7];
const POLY = {
  BPF: [PB, PP, PF], BPC: [PB, PP, PC], CPE: [PC, PP, PE], AFP: [PA, PF, PP], APE: [PA, PP, PE], AFPE: [PA, PF, PP, PE],
  AFC: [PA, PF, PC], APC: [PA, PP, PC], ABE: [PA, PB, PE], APB: [PA, PP, PB], AFE: [PA, PF, PE], FPE: [PF, PP, PE], ABC: [PA, PB, PC],
} as const;
type RKey = keyof typeof POLY;
const pts = (a: readonly Pt[]) => a.map((p) => p.join(',')).join(' ');
const lerpP = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

type RegionItem = { r: RKey; color: string; from: number; to?: number; op?: number; flash?: boolean; stroke?: boolean; sw?: number; nofill?: boolean };
type SegItem = { a: Pt; b: Pt; color: string; w?: number; dash?: boolean; from: number; to?: number; dur?: number };
type LabItem = { t: string; p: Pt; color?: string; from: number; to?: number; px?: number; anchor?: 'start' | 'middle' | 'end'; bounce?: number[]; pulse?: boolean; weight?: number };

const Fig: React.FC<{
  tx: number; ty: number; scale: number; regions?: RegionItem[]; segs?: SegItem[]; labels?: LabItem[]; shade?: 'grey' | 'halves' | 'none';
  names?: boolean; note?: boolean; fr?: number; npx?: number; extra?: React.ReactNode | ((u: number) => React.ReactNode);
}> = ({ tx, ty, scale, regions = [], segs = [], labels = [], shade = 'grey', names = true, note = false, fr, npx = 54, extra }) => {
  const cf = useCurrentFrame();
  const f = fr ?? cf;
  const u = 1 / scale;
  return (
    <>
      <svg style={{ position: 'absolute', left: tx, top: ty, overflow: 'visible' }} width={820 * scale} height={520 * scale} viewBox="0 0 820 520">
        {shade !== 'none' && <polygon points={pts(POLY.AFPE)} fill={shade === 'grey' ? GREY : '#f1f3f7'} />}
        {shade === 'halves' && (
          <>
            <polygon points={pts(POLY.AFP)} fill={GRN} fillOpacity={0.16} />
            <polygon points={pts(POLY.APE)} fill={VIO} fillOpacity={0.16} />
          </>
        )}
        {regions.map((g, i) => {
          if (f < g.from - 1 || (g.to !== undefined && f >= g.to)) return null;
          const o = g.flash ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - g.from) / 26))) : ease(f, g.from, 10) * (g.to === undefined ? 1 : 1 - ease(f, g.to - 8, 8));
          return (
            <polygon key={i} points={pts(POLY[g.r])} fill={g.stroke || g.nofill ? 'none' : g.color} fillOpacity={o * (g.op ?? 0.4)} stroke={g.stroke || g.flash || g.nofill ? g.color : 'none'}
              strokeOpacity={o} strokeWidth={(g.sw ?? 8) * u} strokeLinejoin="round" />
          );
        })}
        <polygon points={pts(POLY.ABC)} fill="none" stroke={INK} strokeWidth={6 * u} strokeLinejoin="round" />
        <line x1={PB[0]} y1={PB[1]} x2={PE[0]} y2={PE[1]} stroke={INK} strokeWidth={5 * u} />
        <line x1={PC[0]} y1={PC[1]} x2={PF[0]} y2={PF[1]} stroke={INK} strokeWidth={5 * u} />
        {shade !== 'none' && <polyline points={pts([PA, PF, PP, PE, PA])} fill="none" stroke="#1f2937" strokeWidth={7 * u} strokeLinejoin="round" />}
        {segs.map((g, i) => {
          if (f < g.from - 1 || (g.to !== undefined && f >= g.to)) return null;
          const p = ease(f, g.from, g.dur ?? 14);
          const b = lerpP(g.a, g.b, p);
          const o = g.to === undefined ? 1 : 1 - ease(f, g.to - 8, 8);
          return <line key={i} x1={g.a[0]} y1={g.a[1]} x2={b[0]} y2={b[1]} stroke={g.color} strokeWidth={(g.w ?? 8) * u} strokeLinecap="round" strokeDasharray={g.dash ? `${16 * u} ${12 * u}` : undefined} opacity={o} />;
        })}
        <circle cx={PP[0]} cy={PP[1]} r={9 * u} fill={INK} />
        {typeof extra === 'function' ? extra(u) : extra}
        {names && (
          <g fontSize={npx * u} fontWeight={900} fill={INK} stroke="#f6f7fb" strokeWidth={7 * u} paintOrder="stroke" strokeLinejoin="round">
            <text x={300} y={-34 * u} textAnchor="middle">A</text>
            <text x={-30 * u} y={540 + 30 * u} textAnchor="middle">B</text>
            <text x={820 + 30 * u} y={540 + 30 * u} textAnchor="middle">C</text>
            <text x={126 - 28 * u} y={301.6 + 14 * u} textAnchor="end">F</text>
            <text x={586 + 28 * u} y={286 + 14 * u} textAnchor="start">E</text>
            <text x={361.4 - 44 * u} y={375.7 + 52 * u} textAnchor="middle">P</text>
          </g>
        )}
        {labels.map((l, i) => {
          if (f < l.from - 1 || (l.to !== undefined && f >= l.to)) return null;
          const o = ease(f, l.from, 8) * (l.to === undefined ? 1 : 1 - ease(f, l.to - 8, 8));
          let s = Math.min(1.25, pop(f, l.from)) * (l.pulse ? 1 + 0.12 * Math.sin(f / 5) : 1);
          for (const b of l.bounce ?? []) s *= 1 + 0.3 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - b) / 20)));
          return (
            <g key={i} transform={`translate(${l.p[0]} ${l.p[1]}) scale(${s})`} opacity={o}>
              <text x={0} y={0} textAnchor={l.anchor ?? 'middle'} dominantBaseline="central" fontSize={(l.px ?? npx) * u} fontWeight={l.weight ?? 900} fill={l.color ?? INK} stroke="#fff" strokeWidth={8 * u} paintOrder="stroke" strokeLinejoin="round">
                {l.t}
              </text>
            </g>
          );
        })}
      </svg>
      {note && <div style={{ position: 'absolute', left: tx + 330 * scale, top: ty + 520 * scale + 78, fontSize: 48, fontWeight: 700, color: C.muted, whiteSpace: 'nowrap' }}>not to scale</div>}
    </>
  );
};

const P_LAB: Record<string, Pt> = { two: [162, 400], six: [394, 472], nine: [589, 394], q: [343, 241], x: [262, 226], y: [416, 220], s: [343, 130] };
const nums = (vals: [string, string, string], from = 0, bounce: [number[], number[], number[]] = [[], [], []]): LabItem[] => [
  { t: vals[0], p: P_LAB.two, from, bounce: bounce[0] },
  { t: vals[1], p: P_LAB.six, from, bounce: bounce[1] },
  { t: vals[2], p: P_LAB.nine, from, bounce: bounce[2] },
];
const AP: SegItem = { a: PA, b: PP, color: DEEP, w: 8, dash: true, from: -60, dur: 1 };
const xyLabs = (xt = 'x', yt = 'y', xf = -60, yf = -60, xto?: number, yto?: number): LabItem[] => [
  { t: xt, p: P_LAB.x, color: GRN, from: xf, to: xto, px: 60 },
  { t: yt, p: P_LAB.y, color: VIO, from: yf, to: yto, px: 60 },
];

/** Right-angle mark at corner `c` between directions to `p` and `q`. */
const RightMark: React.FC<{ c: Pt; p: Pt; q: Pt; u: number; size?: number; color: string }> = ({ c, p, q, u, size = 26, color }) => {
  const n = (a: Pt): Pt => { const d = Math.hypot(a[0] - c[0], a[1] - c[1]); return [(a[0] - c[0]) / d, (a[1] - c[1]) / d]; };
  const a = n(p), b = n(q), s = size * u;
  const p1: Pt = [c[0] + a[0] * s, c[1] + a[1] * s], p2: Pt = [c[0] + (a[0] + b[0]) * s, c[1] + (a[1] + b[1]) * s], p3: Pt = [c[0] + b[0] * s, c[1] + b[1] * s];
  return <polyline points={`${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`} fill="none" stroke={color} strokeWidth={4 * u} />;
};
const projectOnLine = (p: Pt, a: Pt, b: Pt): Pt => {
  const t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
  return lerpP(a, b, t);
};
/** Perpendicular tick marks (visible from `start`) at fractions of segment a->b. */
const Ticks: React.FC<{ a: Pt; b: Pt; at: number[]; u: number; start: number; color?: string; len?: number }> = ({ a, b, at: ts, u, start, color = INK, len = 30 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
  return (
    <g opacity={o}>
      {ts.map((t, i) => {
        const c = lerpP(a, b, t);
        return <line key={i} x1={c[0] - nx * len * u} y1={c[1] - ny * len * u} x2={c[0] + nx * len * u} y2={c[1] + ny * len * u} stroke={color} strokeWidth={7 * u} strokeLinecap="round" />;
      })}
    </g>
  );
};
const QTag: React.FC<{ p: Pt; u: number; start: number; r?: number }> = ({ p, u, start, r = 34 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = Math.min(1.2, pop(f, start));
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <circle r={r * u} fill={AMB} />
      <text textAnchor="middle" dominantBaseline="central" fontSize={50 * u} fontWeight={900} fill="#fff">?</text>
    </g>
  );
};
const TickMark: React.FC<{ p: Pt; u: number; start: number }> = ({ p, u, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = Math.min(1.2, pop(f, start));
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <circle r={26 * u} fill={GRN} />
      <path d={`M${-12 * u} ${1 * u} L${-3 * u} ${11 * u} L${13 * u} ${-9 * u}`} stroke="#fff" strokeWidth={6 * u} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

// ---------- the question card and the choices ----------
const QN = (s: string, sz: number) => <Tex tex={s} size={sz} />;
const VALS = ['17', '20', '23', '27', '40'];
const Chips: React.FC<{ size?: number; pulses?: number[]; greenAt?: number; gap?: number }> = ({ size = 52, pulses = [], greenAt = INF, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap }}>
      {VALS.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const QBlock: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; pulses?: number[]; chipsEnd?: number }> = ({ x, y, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, pulses = [] }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexDirection: 'column', gap: 22, ...fadeUp(f, 0, 8) }}>
      <div style={{ boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4 }}>
        In triangle {QN('ABC', sz)}, {mk(m1, <>segments {QN('BE', sz)} and {QN('CF', sz)} meet at {QN('P', sz)}</>)}. Triangles {QN('BPF', sz)}, {QN('BPC', sz)} and {QN('CPE', sz)} {mk(m2, 'have areas 2, 6 and 9')}. {mk(m3, <>What is the area of the shaded region {QN('AFPE', sz)}?</>)}
      </div>
      <Chips pulses={pulses} />
    </div>
  );
};

// ---------- little helpers ----------
const AnsBox: React.FC<{ v: string; at: number; size?: number }> = ({ v, at: a, size = 100 }) => {
  const f = useCurrentFrame();
  const filled = f >= a;
  const s = filled ? Math.min(1.15, pop(f, a)) : 1;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: size * 1.5, height: size * 1.25, boxSizing: 'border-box', borderRadius: 22, border: filled ? `6px solid ${OK}` : `6px dashed ${C.muted}`, background: filled ? OK : '#fff', color: '#fff', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: filled ? '0 12px 30px rgba(33,196,93,0.4)' : 'none' }}>
      {filled ? v : ''}
    </span>
  );
};
const StrikeTab: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => <Strike x={x} y={y} w={150} start={start} />;

const SwapRow: React.FC<{ x: number; y: number; a: number; swap: number; plus: number; end?: number; size?: number }> = ({ x, y, a, swap, plus, end = INF, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < a || f >= end) return null;
  const sp = ease(f, swap, 14);
  const colA = (t: string) => <Tex tex={t} size={size} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, a, 8) * (1 - ease(f, end - 7, 7)) }}>
      {colA(T`2${yv('y')} =`)}
      <div style={{ position: 'relative', width: 175, height: size * 1.4 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - sp, transform: `translateY(${-sp * 40}px)` }}>{colA(T`3${xg('x')}`)}</div>
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: sp, transform: `translateY(${(1 - sp) * 40}px)` }}>{colA(T`${yv('y')} + 9`)}</div>
      </div>
      <span style={{ opacity: ease(f, plus, 8) }}>{colA(T`+ 6`)}</span>
    </div>
  );
};

// ---------- scenes ----------
const FQ = { tx: 70, ty: 290, scale: 0.75 };
const QLAB: LabItem = { t: '?', p: P_LAB.q, color: DEEP, from: -10, px: 96, pulse: true };
const H1 = projectOnLine(PB, PF, PC);
const H2 = projectOnLine(PA, PF, PC);
const H3 = projectOnLine(PC, PB, PE);
const H4 = projectOnLine(PA, PB, PE);

const Intro: SceneComponent = ({ scene }) => {
  const four = wd(scene, 0, 'four');
  const fl: RegionItem[] = [
    { r: 'BPF', color: AMB, from: four, flash: true, op: 0.55 },
    { r: 'BPC', color: BLU, from: four + 12, flash: true, op: 0.55 },
    { r: 'CPE', color: VIO, from: four + 24, flash: true, op: 0.55 },
    { r: 'AFPE', color: GRN, from: four + 36, flash: true, op: 0.55 },
  ];
  return (
    <>
      <Fig tx={509} ty={150} scale={1.1} regions={fl} labels={[...nums(['2', '6', '9'], -10), QLAB]} note />
      <Chip x={60} y={170} start={0} color={VIO} soft size={50}>Juniper&apos;s triangle</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const tx = 509 + (FQ.tx - 509) * k, ty = 150 + (FQ.ty - 150) * k, sc = 1.1 + (FQ.scale - 1.1) * k;
  const a2 = wf(scene, 1, 'segments b e'), a3 = wf(scene, 1, 'and c f'), pP = wd(scene, 1, 'p');
  const L3 = L(scene, 2);
  const b = [wd(scene, 2, 'two'), wd(scene, 2, 'six'), wd(scene, 2, 'nine')];
  const regions: RegionItem[] = [
    { r: 'BPF', color: AMB, from: wf(scene, 2, 'b p f'), flash: true, op: 0.55 },
    { r: 'BPC', color: BLU, from: wf(scene, 2, 'b p c'), flash: true, op: 0.55 },
    { r: 'CPE', color: VIO, from: wf(scene, 2, 'c p e'), flash: true, op: 0.55 },
    { r: 'AFPE', color: GRN, from: wd(scene, 3, 'shaded'), flash: true, op: 0.5 },
  ];
  const segs: SegItem[] = [
    { a: PB, b: PE, color: DEEP, w: 12, from: a2, dur: 20, to: L3 },
    { a: PC, b: PF, color: DEEP, w: 12, from: a3, dur: 20, to: L3 },
  ];
  const pulse = (u: number) => (f >= pP && f < pP + 30 ? <circle cx={PP[0]} cy={PP[1]} r={(16 + 34 * Math.sin(Math.PI * (f - pP) / 30)) * u} fill="none" stroke={DEEP} strokeWidth={8 * u} /> : null);
  const pulses = [wd(scene, 3, 'seventeen'), wd(scene, 3, 'twenty'), wd(scene, 3, 'twenty-three'), wd(scene, 3, 'twenty-seven'), wd(scene, 3, 'forty')];
  return (
    <>
      <Fig tx={tx} ty={ty} scale={sc} regions={regions} segs={segs} labels={[...nums(['2', '6', '9'], -10, [[b[0]], [b[1]], [b[2]]]), QLAB]} extra={pulse} note={k > 0.99} />
      <QBlock x={760} y={130} w={1100} m1={wf(scene, 1, 'segments')} m2={wd(scene, 2, 'areas')} m3={wd(scene, 3, 'shaded')} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const kn = wd(scene, 0, 'known'), wa = wd(scene, 0, 'want');
  const L2 = L(scene, 1);
  const extra = (u: number) => (
    <>
      {([P_LAB.two, P_LAB.six, P_LAB.nine] as Pt[]).map((p, i) => <TickMark key={i} p={[p[0] + 56 * u, p[1]]} u={u} start={kn + i * 6} />)}
      <QTag p={lerpP(PA, PF, 0.5)} u={u} start={wd(scene, 1, 'where')} />
      <QTag p={lerpP(PA, PE, 0.5)} u={u} start={wd(scene, 1, 'e')} />
    </>
  );
  return (
    <>
      <Fig {...FQ} labels={[...nums(['2', '6', '9'], -10), QLAB]} extra={extra} note />
      <QBlock x={760} y={130} w={1100} />
      <Chip x={760} y={650} start={kn} end={L2} color={GRN} soft size={50}>✓ known: the triangles around P</Chip>
      <Chip x={760} y={750} start={wa} end={L2} color={VIO} soft size={50}>? want: the shaded piece</Chip>
      <Chip x={760} y={650} start={wd(scene, 1, 'told')} color={AMB} soft size={50}>F and E: position unknown</Chip>
      <Chip x={760} y={750} start={wd(scene, 1, 'only')} color={GRN} soft size={50}>only the areas are given</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig tx={700} ty={500} scale={0.5} labels={[...nums(['2', '6', '9'], -10), { ...QLAB, px: 72 }]} />
    <QBlock x={60} y={130} w={1260} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const Split: SceneComponent = ({ scene }) => {
  const ap = wd(scene, 0, 'from');
  const xs = wd(scene, 1, 'x'), ys = wd(scene, 1, 'y');
  const regions: RegionItem[] = [
    { r: 'AFP', color: AMB, from: wd(scene, 0, 'two'), flash: true, op: 0.5 },
    { r: 'APE', color: AMB, from: wd(scene, 0, 'two'), flash: true, op: 0.5 },
    { r: 'AFP', color: GRN, from: xs, op: 0.4 },
    { r: 'APE', color: VIO, from: ys, op: 0.4 },
  ];
  return (
    <>
      <Fig tx={100} ty={230} scale={0.95} regions={regions} segs={[{ a: PA, b: PP, color: DEEP, w: 9, dash: true, from: ap, dur: 32 }]}
        labels={[...nums(['2', '6', '9'], -10), { ...QLAB, to: ap }, { t: 'x', p: P_LAB.x, color: GRN, from: xs, px: 62 }, { t: 'y', p: P_LAB.y, color: VIO, from: ys, px: 62 }]} />
      <EqSplit x={1010} y={420} size={66} parts={[[T`\text{shaded} =`, xs], [xg('x'), xs + 4], [T`+`, ys - 3], [yv('y'), ys]]} />
    </>
  );
};

const SOFT = (r: RKey, color: string, from: number, to?: number, op = 0.4): RegionItem => ({ r, color, from, to, op });

const Ratio1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = L(scene, 1), L3 = L(scene, 2), L4 = L(scene, 3);
  const sc = 0.8;
  const regions: RegionItem[] = [
    SOFT('BPF', AMB, wd(scene, 0, 'b'), L3), SOFT('BPC', BLU, wd(scene, 0, 'b', 1), L3),
    SOFT('AFP', GRN, wd(scene, 2, 'a', 1), undefined, 0.45),
    { r: 'APC', color: DEEP, from: wd(scene, 2, 'a', 2), stroke: true, sw: 9 },
    { r: 'APC', color: DEEP, from: wd(scene, 2, 'a', 2), op: 0.12 },
  ];
  const sh = wd(scene, 0, 'share');
  const a3 = wd(scene, 2, 'corner');
  const segs: SegItem[] = [
    { a: PF, b: H1, color: C.muted, w: 5, dash: true, from: sh, dur: 20, to: L3 },
    { a: PB, b: H1, color: AMB, w: 9, dash: true, from: sh, dur: 22, to: L3 },
    { a: PF, b: PP, color: AMB, w: 15, from: wd(scene, 1, 'f'), dur: 12, to: L4 },
    { a: PP, b: PC, color: BLU, w: 15, from: wd(scene, 1, 'p', 1), dur: 14, to: L4 },
    { a: PA, b: H2, color: AMB, w: 9, dash: true, from: a3, dur: 22, to: L4 },
  ];
  const extra = (u: number) => (
    <>
      {f >= sh + 18 && f < L3 && <RightMark c={H1} p={PB} q={PF} u={u} color={AMB} />}
      {f >= a3 + 18 && f < L4 && <RightMark c={H2} p={PA} q={PC} u={u} color={AMB} />}
    </>
  );
  return (
    <>
      <Fig tx={90} ty={250} scale={sc} shade="halves" regions={regions} segs={[AP, ...segs]} extra={extra}
        labels={[...nums(['2', '6', '9'], -10), ...xyLabs()]} note />
      <Chip x={850} y={170} start={wd(scene, 0, 'same')} end={L4} color={AMB} soft size={52}>same height</Chip>
      <EqSplit x={850} y={300} end={L4} parts={[[T`FP : PC =`, wd(scene, 1, 'f')], [T`2`, wd(scene, 1, 'two')], [T`:`, wd(scene, 1, 'to')], [T`6`, wd(scene, 1, 'six')]]} />
      <EqSplit x={850} y={410} end={L4} parts={[[T`FP : PC =`, wd(scene, 1, 'or')], [T`1`, wd(scene, 1, 'one')], [T`:`, wd(scene, 1, 'to', 1)], [T`3`, wd(scene, 1, 'three')]]} />
      <EqSplit x={850} y={215} parts={[[T`AFP =`, wd(scene, 3, 'x')], [T`\dfrac{1}{3}`, wd(scene, 3, 'one')], [T`\cdot APC`, wd(scene, 3, 'a')]]} />
      <EqSplit x={850} y={380} parts={[[T`APC =`, wd(scene, 3, 'which')], [T`${yv('y')} +`, wd(scene, 3, 'y')], [T`9`, wd(scene, 3, 'nine')]]} />
      <EqSplit x={850} y={505} parts={[[T`${xg('x')} =`, wd(scene, 3, 'times') - 8], [T`\dfrac{1}{3}(${yv('y')} + 9)`, wd(scene, 3, 'times')]]} />
      <EqSplit x={850} y={670} box parts={[[T`3${xg('x')}`, wd(scene, 3, 'three', 1)], [T`=`, wd(scene, 3, 'equals')], [T`${yv('y')} + 9`, wd(scene, 3, 'y', 1)]]} />
    </>
  );
};

const Ratio2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = L(scene, 2), L4 = L(scene, 3);
  const regions: RegionItem[] = [
    SOFT('CPE', AMB, wd(scene, 0, 'c'), L3), SOFT('BPC', BLU, wd(scene, 0, 'c', 1), L3),
    SOFT('APE', VIO, wd(scene, 2, 'a', 1), undefined, 0.45),
    { r: 'APB', color: GRN, from: wd(scene, 2, 'a', 2), stroke: true, sw: 9 },
    { r: 'APB', color: GRN, from: wd(scene, 2, 'a', 2), op: 0.12 },
  ];
  const sh = wd(scene, 0, 'share');
  const a3 = wd(scene, 2, 'corner');
  const segs: SegItem[] = [
    { a: PE, b: H3, color: C.muted, w: 5, dash: true, from: sh, dur: 20, to: L3 },
    { a: PC, b: H3, color: AMB, w: 9, dash: true, from: sh, dur: 22, to: L3 },
    { a: PE, b: PP, color: AMB, w: 15, from: wd(scene, 1, 'e'), dur: 12, to: L4 },
    { a: PP, b: PB, color: BLU, w: 15, from: wd(scene, 1, 'p', 1), dur: 14, to: L4 },
    { a: PA, b: H4, color: AMB, w: 9, dash: true, from: a3, dur: 22, to: L4 },
  ];
  const extra = (u: number) => (
    <>
      {f >= sh + 18 && f < L3 && <RightMark c={H3} p={PC} q={PE} u={u} color={AMB} />}
      {f >= a3 + 18 && f < L4 && <RightMark c={H4} p={PA} q={PB} u={u} color={AMB} />}
    </>
  );
  return (
    <>
      <Fig tx={90} ty={250} scale={0.8} shade="halves" regions={regions} segs={[AP, ...segs]} extra={extra}
        labels={[...nums(['2', '6', '9'], -10), ...xyLabs()]} note />
      <Chip x={850} y={170} start={wd(scene, 0, 'corner')} end={L3 + 200} color={AMB} soft size={52}>same height</Chip>
      <EqSplit x={850} y={300} end={L3} parts={[[T`EP : PB =`, wd(scene, 1, 'e')], [T`9`, wd(scene, 1, 'nine')], [T`:`, wd(scene, 1, 'to', 1)], [T`6`, wd(scene, 1, 'six')]]} />
      <EqSplit x={850} y={410} end={L3} parts={[[T`EP : PB =`, wd(scene, 1, 'or')], [T`3`, wd(scene, 1, 'three')], [T`:`, wd(scene, 1, 'to', 2)], [T`2`, wd(scene, 1, 'two')]]} />
      <EqSplit x={850} y={290} end={L4} parts={[[T`APE =`, wd(scene, 2, 'a', 1)], [T`\dfrac{3}{2}`, wd(scene, 2, 'three')], [T`\cdot APB`, wd(scene, 2, 'a', 2)]]} />
      <EqSplit x={850} y={440} end={L4} parts={[[T`APB =`, wd(scene, 2, 'which')], [T`${xg('x')} +`, wd(scene, 2, 'x')], [T`2`, wd(scene, 2, 'two')]]} />
      <EqSplit x={850} y={290} parts={[[T`2${yv('y')} =`, wd(scene, 3, 'two')], [T`3(${xg('x')} + 2)`, wd(scene, 3, 'three')]]} />
      <EqSplit x={850} y={420} box parts={[[T`2${yv('y')} =`, wd(scene, 3, 'that\'s')], [T`3${xg('x')}`, wd(scene, 3, 'three', 1)], [T`+`, wd(scene, 3, 'plus', 1)], [T`6`, wd(scene, 3, 'six')]]} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = L(scene, 1), L3 = L(scene, 2), L4 = L(scene, 3);
  const y15 = wd(scene, 1, 'fifteen'), x8 = wd(scene, 1, 'eight');
  const regions: RegionItem[] = [{ r: 'AFPE', color: GRN, from: L4, op: 0.55 }, { r: 'AFPE', color: OK, from: L4, stroke: true, sw: 12 }];
  const labels: LabItem[] = [
    ...nums(['2', '6', '9'], -10),
    { t: 'x', p: P_LAB.x, color: GRN, from: -60, to: x8, px: 60 }, { t: '8', p: P_LAB.x, color: GRN, from: x8, px: 64 },
    { t: 'y', p: P_LAB.y, color: VIO, from: -60, to: y15, px: 60 }, { t: '15', p: P_LAB.y, color: VIO, from: y15, px: 64 },
  ];
  void f;
  return (
    <>
      <Fig tx={60} ty={300} scale={0.6} shade="halves" regions={regions} segs={[AP]} labels={labels} />
      <EqSplit x={680} y={170} end={L3} box parts={[[T`3${xg('x')}`, -20], [T`=`, -18], [T`${yv('y')} + 9`, -16]]} />
      <EqSplit x={1250} y={170} end={L3} box parts={[[T`2${yv('y')}`, -20], [T`=`, -18], [T`3${xg('x')} + 6`, -16]]} />
      <SwapRow x={680} y={290} a={wd(scene, 0, 'two')} swap={wd(scene, 0, 'y', 2)} plus={wd(scene, 0, 'plus', 2)} end={L3} />
      <EqSplit x={680} y={380} end={L3} parts={[[T`${yv('y')} =`, wd(scene, 1, 'both')], [T`9 + 6`, wd(scene, 1, 'sides')]]} />
      <EqSplit x={680} y={460} end={L3} parts={[[T`${yv('y')} =`, wd(scene, 1, 'y', 1)], [T`15`, y15]]} />
      <EqSplit x={680} y={540} end={L3} parts={[[T`3${xg('x')} =`, wd(scene, 1, 'three')], [T`15 + 9`, wd(scene, 1, 'is', 1)]]} />
      <EqSplit x={680} y={620} end={L3} parts={[[T`3${xg('x')} =`, wd(scene, 1, 'twenty-four') - 6], [T`24`, wd(scene, 1, 'twenty-four')]]} />
      <EqSplit x={680} y={700} end={L3} parts={[[T`${xg('x')} =`, wd(scene, 1, 'x', 1)], [T`8`, x8]]} />
      <EqSplit x={1100} y={400} size={110} center parts={[[T`8`, wd(scene, 2, 'eight')], [T`+`, wd(scene, 2, 'plus')], [T`15`, wd(scene, 2, 'fifteen')], [T`=`, wd(scene, 2, 'which')], [<AnsBox key="b" v="23" at={L4} />, wd(scene, 2, 'which')]]} />
      <div style={{ position: 'absolute', left: 760, top: 650, ...fadeUp(f, L4, 10), opacity: ease(f, L4, 10) }}><Chips size={56} greenAt={L4 + 4} /></div>
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = L(scene, 1), L3 = L(scene, 2), L4 = L(scene, 3), L5 = L(scene, 4), L6 = L(scene, 5), L7 = L(scene, 6);
  const regions: RegionItem[] = [
    { r: 'AFPE', color: AMB, from: wd(scene, 0, 'whole'), to: L2, stroke: true, sw: 12 },
    { r: 'AFC', color: BLU, from: wd(scene, 1, 'a'), to: L4, stroke: true, sw: 10 },
    { r: 'AFC', color: BLU, from: wd(scene, 1, 'a'), to: L4, op: 0.1 },
    { r: 'ABE', color: VIO, from: wd(scene, 3, 'a'), to: L5, stroke: true, sw: 10 },
    { r: 'ABE', color: VIO, from: wd(scene, 3, 'a'), to: L5, op: 0.1 },
    { r: 'AFPE', color: GRN, from: L7, op: 0.45 },
  ];
  const sLab = wd(scene, 0, 's');
  const labels: LabItem[] = [...nums(['2', '6', '9'], -10), ...xyLabs(), { t: 'S', p: P_LAB.s, color: DEEP, from: sLab, px: 72 }];
  const extra = (u: number) => (
    <>
      {f < L4 && <Ticks a={PP} b={PC} at={[1 / 6, 1 / 2, 5 / 6]} u={u} start={wd(scene, 2, 'three')} color={RED} len={34} />}
      {f < L4 && <Ticks a={PF} b={PP} at={[0.5]} u={u} start={wd(scene, 2, 'one')} color={RED} len={34} />}
      {f >= L4 && f < L5 && <Ticks a={PE} b={PP} at={[1 / 6, 1 / 2, 5 / 6]} u={u} start={wd(scene, 3, 'three')} color={RED} len={34} />}
      {f >= L4 && f < L5 && <Ticks a={PP} b={PB} at={[1 / 4, 3 / 4]} u={u} start={wd(scene, 3, 'two', 1)} color={RED} len={34} />}
    </>
  );
  return (
    <>
      <Fig tx={70} ty={270} scale={0.7} shade="halves" regions={regions} segs={[AP]} labels={labels} extra={extra} />
      <EqSplit x={730} y={165} end={L5} parts={[[T`S =`, sLab], [xg('x'), sLab + 6], [T`+`, sLab + 12], [yv('y'), sLab + 18]]} />
      <EqSplit x={730} y={240} end={L5} parts={[[T`AFC =`, wd(scene, 1, "that's")], [xg('x'), wd(scene, 1, 'x')], [T`+ (${yv('y')} +`, wd(scene, 1, 'y')], [T`9)`, wd(scene, 1, 'nine')]]} />
      <EqSplit x={730} y={315} end={L5} parts={[[T`AFC =`, wd(scene, 1, 'or')], [T`S +`, wd(scene, 1, 's')], [T`9`, wd(scene, 1, 'nine', 1)]]} />
      <Chip x={1360} y={400} start={wd(scene, 2, 'one')} end={L4} color={RED} soft size={54}>cut 1 : 3</Chip>
      <EqSplit x={730} y={415} end={L5} parts={[[T`${xg('x')} =`, wd(scene, 2, 'is')], [T`\dfrac{S + 9}{4}`, wd(scene, 2, 'quarter')]]} />
      <EqSplit x={730} y={585} end={L5} parts={[[T`ABE =`, wd(scene, 3, 'is')], [T`S +`, wd(scene, 3, 's')], [T`2`, wd(scene, 3, 'two')]]} />
      <Chip x={1360} y={585} start={wd(scene, 3, 'cut')} end={L5} color={RED} soft size={54}>cut 3 : 2</Chip>
      <EqSplit x={730} y={670} end={L5} parts={[[T`${yv('y')} =`, wd(scene, 3, 'is', 1)], [T`\dfrac{3(S + 2)}{5}`, wd(scene, 3, 'three', 1)]]} />
      <EqSplit x={730} y={240} end={L6} parts={[[T`\dfrac{S + 9}{4}`, wd(scene, 4, 'those')], [T`+ \dfrac{3(S + 2)}{5}`, wd(scene, 4, 'two')], [T`= S`, wd(scene, 4, 's')]]} />
      <Chip x={730} y={420} start={wd(scene, 4, 'twenty')} end={L6} color={VIO} size={64}>× 20</Chip>
      <EqSplit x={730} y={240} parts={[[T`5S`, wd(scene, 5, 'five')], [T`+ 45`, wd(scene, 5, 'forty-five')], [T`+ 12S`, wd(scene, 5, 'twelve')], [T`+ 24`, wd(scene, 5, 'twenty-four')], [T`= 20S`, wd(scene, 5, 'equals')]]} />
      <EqSplit x={730} y={360} parts={[[T`3S =`, wd(scene, 5, 'so')], [T`69`, wd(scene, 5, 'sixty-nine')]]} />
      <EqSplit x={730} y={500} size={100} color={OK} parts={[[T`S =`, wd(scene, 6, 's')], [T`23`, wd(scene, 6, 'twenty-three')]]} />
      <Label x={730} y={680} center={false} size={52} color={C.muted} start={wd(scene, 6, 'pick')}>When to use it</Label>
      <Chip x={730} y={750} start={wd(scene, 6, 'one', 0)} color={GRN} soft size={52}>One equation instead of two</Chip>
    </>
  );
};

// ---------- traps ----------
const Tab: React.FC<{ y: number; v: string; from: number; to: number; strike: number }> = ({ y, v, from, to, strike }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const active = f < to;
  return (
    <div style={{ position: 'absolute', left: 520, top: y, width: 150, height: 96, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${RED}`, background: active ? RED : '#fff', color: active ? '#fff' : RED, opacity: (active ? 1 : 0.45) * ease(f, from, 8),
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.10)' }}>
      {v}
      <Strike x={-12} y={36} w={170} start={strike} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L2 = L(scene, 2), L3 = L(scene, 3), L4 = L(scene, 4), L5 = L(scene, 5), L6 = L(scene, 6);
  const CX = 780;
  const regions: RegionItem[] = [
    { r: 'BPF', color: AMB, from: wd(scene, 0, 'two'), flash: true, op: 0.55 },
    { r: 'BPC', color: BLU, from: wd(scene, 0, 'six'), flash: true, op: 0.55 },
    { r: 'CPE', color: VIO, from: wd(scene, 0, 'nine'), flash: true, op: 0.55 },
    { r: 'BPF', color: AMB, from: wd(scene, 1, 'other'), to: L2, stroke: true, sw: 10 },
    { r: 'BPC', color: BLU, from: wd(scene, 1, 'other'), to: L2, stroke: true, sw: 10 },
    { r: 'CPE', color: VIO, from: wd(scene, 1, 'other'), to: L2, stroke: true, sw: 10 },
    { r: 'AFE', color: RED, from: wd(scene, 2, 'a'), to: L4, stroke: true, sw: 10 },
    { r: 'AFE', color: RED, from: wd(scene, 2, 'a'), to: L4, op: 0.14 },
    { r: 'FPE', color: AMB, from: wd(scene, 2, 'f', 1), to: L4, op: 0.6 },
    { r: 'FPE', color: AMB, from: L3, to: L4, op: 0.6 },
    { r: 'ABC', color: RED, from: wd(scene, 6, 'a'), stroke: true, sw: 12 },
  ];
  const segs: SegItem[] = [{ a: PF, b: PE, color: RED, w: 10, from: wd(scene, 2, 'f'), dur: 14, to: L4 }];
  return (
    <>
      <Fig tx={60} ty={330} scale={0.5} regions={regions} segs={segs} labels={nums(['2', '6', '9'], -10)} />
      <Tab y={190} v="17" from={0} to={L2} strike={wd(scene, 1, "isn't")} />
      <Tab y={330} v="20" from={L2} to={L4} strike={wd(scene, 3, 'twenty') + 10} />
      <Tab y={470} v="27" from={L4} to={L6} strike={wd(scene, 5, "isn't")} />
      <Tab y={610} v="40" from={L6} to={INF} strike={wd(scene, 6, 'seventeen') + 14} />
      <Card x={730} y={130} w={1150} h={660} start={-1} end={L2} />
      <Card x={730} y={130} w={1150} h={660} start={L2} end={L4} />
      <Card x={730} y={130} w={1150} h={660} start={L4} end={L6} />
      <Card x={730} y={130} w={1150} h={660} start={L6} />
      {/* 17 */}
      <Label x={CX} y={150} center={false} size={96} color={RED} start={0} end={L2}>17</Label>
      <EqSplit x={CX} y={290} end={L2} size={64} parts={[[T`2`, wd(scene, 0, 'two')], [T`+`, wd(scene, 0, 'plus')], [T`6`, wd(scene, 0, 'six')], [T`+`, wd(scene, 0, 'plus', 1)], [T`9`, wd(scene, 0, 'nine')], [T`= 17`, wd(scene, 0, 'nine') + 14]]} />
      <Label x={CX} y={440} center={false} size={54} color={RED} start={wd(scene, 1, 'shaded')} end={L2}>not the shaded piece</Label>
      {/* 20 */}
      <Label x={CX} y={150} center={false} size={96} color={RED} start={L2} end={L4}>20</Label>
      <Label x={CX} y={290} center={false} size={56} color={RED} start={wd(scene, 2, 'found')} end={L3}>found AFE</Label>
      <Label x={CX} y={390} center={false} size={56} color={AMB} start={wd(scene, 2, 'left')} end={L3}>left out FPE</Label>
      <EqSplit x={CX} y={290} end={L4} parts={[[T`FP : PC =`, wd(scene, 3, 'is')], [T`1 : 3`, wd(scene, 3, 'third')]]} />
      <EqSplit x={CX} y={390} end={L4} parts={[[T`FPE =`, wd(scene, 3, 'is', 1)], [T`\dfrac{1}{3}`, wd(scene, 3, 'one', 1)], [T`\cdot 9`, wd(scene, 3, 'c', 1)]]} />
      <EqSplit x={CX} y={540} end={L4} parts={[[T`FPE =`, wd(scene, 3, 'which')], [T`3`, wd(scene, 3, 'three')]]} />
      <EqSplit x={CX} y={650} end={L4} parts={[[T`23`, wd(scene, 3, 'twenty-three')], [T`-`, wd(scene, 3, 'minus')], [T`3`, wd(scene, 3, 'three', 1)], [T`= 20`, wd(scene, 3, 'twenty')]]} />
      {/* 27 */}
      <Label x={CX} y={150} center={false} size={96} color={RED} start={L4} end={L6}>27</Label>
      <Label x={CX} y={290} center={false} size={56} color={RED} start={wd(scene, 4, 'if')} end={L5}>Test S = 27</Label>
      <EqSplit x={CX} y={380} end={L5} parts={[[T`${xg('x')} =`, wd(scene, 4, 'a')], [T`\dfrac{27 + 9}{4}`, wd(scene, 4, 'would')]]} />
      <EqSplit x={CX} y={555} end={L5} parts={[[T`${xg('x')} =`, wd(scene, 4, 'thirty-six') - 4], [T`\dfrac{36}{4}`, wd(scene, 4, 'thirty-six')]]} />
      <EqSplit x={CX} y={685} end={L5} parts={[[T`${xg('x')} =`, wd(scene, 4, 'nine') - 4], [T`9`, wd(scene, 4, 'nine')]]} />
      <EqSplit x={CX} y={290} end={L6} parts={[[T`${yv('y')} =`, wd(scene, 5, 'a')], [T`27 - 9`, wd(scene, 5, 'would')]]} />
      <EqSplit x={CX} y={380} end={L6} parts={[[T`${yv('y')} =`, wd(scene, 5, 'be')], [T`18`, wd(scene, 5, 'eighteen')]]} />
      <EqSplit x={CX} y={470} end={L6} parts={[[T`APB =`, wd(scene, 5, 'a', 1)], [T`9 + 2`, wd(scene, 5, 'b')]]} />
      <EqSplit x={CX} y={560} end={L6} parts={[[T`APB =`, wd(scene, 5, 'eleven') - 6], [T`11`, wd(scene, 5, 'eleven')]]} />
      <EqSplit x={CX} y={680} end={L6} color={RED} parts={[[T`18`, wd(scene, 5, 'eighteen', 1)], [T`: 11`, wd(scene, 5, 'to')], [T`\neq`, wd(scene, 5, "isn't")], [T`3 : 2`, wd(scene, 5, 'three')]]} />
      {/* 40 */}
      <Label x={CX} y={150} center={false} size={96} color={RED} start={L6}>40</Label>
      <Label x={CX} y={290} center={false} size={56} color={INK} start={wd(scene, 6, 'whole')}>whole triangle ABC</Label>
      <EqSplit x={CX} y={400} parts={[[T`23`, wd(scene, 6, 'twenty-three')], [T`+`, wd(scene, 6, 'plus')], [T`17`, wd(scene, 6, 'seventeen')], [T`= 40`, wd(scene, 6, 'seventeen') + 14]]} />
      <Label x={CX} y={560} center={false} size={54} color={RED} start={wd(scene, 6, 'seventeen') + 20}>we want only the shaded part</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const l = (t: string, p: Pt, from: number): LabItem => ({ t, p, from });
  const regions: RegionItem[] = [
    { r: 'BPF', color: AMB, from: wd(scene, 0, 'b'), flash: true, op: 0.55 },
    { r: 'BPC', color: BLU, from: wd(scene, 0, 'b', 1), flash: true, op: 0.55 },
    { r: 'CPE', color: VIO, from: wd(scene, 0, 'c', 1), flash: true, op: 0.55 },
  ];
  return (
    <>
      <Fig tx={300} ty={170} scale={1.0} regions={regions} note labels={[l('2', P_LAB.two, wd(scene, 0, 'two')), l('4', P_LAB.six, wd(scene, 0, 'four')), l('5', P_LAB.nine, wd(scene, 0, 'five')), QLAB]} />
      <Chip x={1250} y={380} start={wd(scene, 1, 'a')} color={VIO} soft size={80}>AFPE = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig tx={60} ty={280} scale={0.8} labels={[{ t: '2', p: P_LAB.two, from: -10 }, { t: '4', p: P_LAB.six, from: -10 }, { t: '5', p: P_LAB.nine, from: -10 }, QLAB]} />
    <Chip x={780} y={270} start={0} color={VIO} soft size={80}>AFPE = ?</Chip>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = L(scene, 1), L3 = L(scene, 2), L4 = L(scene, 3), L5 = L(scene, 4), L6 = L(scene, 5);
  const x10 = wd(scene, 3, 'ten'), y15 = wd(scene, 3, 'fifteen');
  const labels: LabItem[] = [
    { t: '2', p: P_LAB.two, from: -10 }, { t: '4', p: P_LAB.six, from: -10 }, { t: '5', p: P_LAB.nine, from: -10 },
    { t: 'x', p: P_LAB.x, color: GRN, from: -60, to: x10, px: 60 }, { t: '10', p: P_LAB.x, color: GRN, from: x10, px: 64 },
    { t: 'y', p: P_LAB.y, color: VIO, from: -60, to: y15, px: 60 }, { t: '15', p: P_LAB.y, color: VIO, from: y15, px: 64 },
  ];
  const regions: RegionItem[] = [{ r: 'AFPE', color: GRN, from: L6, op: 0.55 }, { r: 'AFPE', color: OK, from: L6, stroke: true, sw: 12 }];
  const X1 = 740, X2 = 1320;
  return (
    <>
      <Fig tx={60} ty={300} scale={0.7} shade="halves" regions={regions} segs={[AP]} labels={labels} />
      <EqSplit x={X1} y={200} end={L4} parts={[[T`FP : PC =`, wd(scene, 0, 'is')], [T`2`, wd(scene, 0, 'two')], [T`:`, wd(scene, 0, 'to', 1)], [T`4`, wd(scene, 0, 'four')]]} />
      <EqSplit x={X1} y={290} end={L4} parts={[[T`FP : PC =`, wd(scene, 0, 'or')], [T`1`, wd(scene, 0, 'one')], [T`:`, wd(scene, 0, 'to', 2)], [T`2`, wd(scene, 0, 'two', 1)]]} />
      <EqSplit x={X1} y={390} end={L4} box parts={[[T`2${xg('x')}`, wd(scene, 0, 'two', 2)], [T`=`, wd(scene, 0, 'equals')], [T`${yv('y')} +`, wd(scene, 0, 'y')], [T`5`, wd(scene, 0, 'five')]]} />
      <EqSplit x={X2} y={200} end={L4} parts={[[T`EP : PB =`, wd(scene, 1, 'is')], [T`5`, wd(scene, 1, 'five')], [T`:`, wd(scene, 1, 'to', 1)], [T`4`, wd(scene, 1, 'four')]]} />
      <EqSplit x={X2} y={290} end={L4} parts={[[T`4${yv('y')} =`, wd(scene, 1, 'four', 1)], [T`5(${xg('x')} + 2)`, wd(scene, 1, 'five', 1)]]} />
      <EqSplit x={X2} y={380} end={L4} parts={[[T`4${yv('y')} =`, wd(scene, 1, 'five', 2) - 6], [T`5${xg('x')}`, wd(scene, 1, 'five', 2)], [T`+ 10`, wd(scene, 1, 'ten')]]} />
      <EqSplit x={X1} y={520} end={L4} parts={[[T`${yv('y')} =`, wd(scene, 2, 'y')], [T`2${xg('x')}`, wd(scene, 2, 'two')], [T`- 5`, wd(scene, 2, 'five')]]} />
      <EqSplit x={X1} y={620} end={L4} parts={[[T`8${xg('x')}`, wd(scene, 2, 'eight')], [T`- 20`, wd(scene, 2, 'twenty')], [T`=`, wd(scene, 2, 'equals')], [T`5${xg('x')}`, wd(scene, 2, 'five', 1)], [T`+ 10`, wd(scene, 2, 'ten')]]} />
      <EqSplit x={X1} y={220} end={L5} parts={[[T`3${xg('x')} =`, wd(scene, 3, 'three')], [T`30`, wd(scene, 3, 'thirty')]]} />
      <EqSplit x={X1} y={320} end={L5} parts={[[T`${xg('x')} =`, wd(scene, 3, 'x', 1)], [T`10`, x10]]} />
      <EqSplit x={X1} y={420} end={L5} parts={[[T`${yv('y')} =`, wd(scene, 3, 'then')], [T`20 - 5`, wd(scene, 3, 'twenty')]]} />
      <EqSplit x={X1} y={520} end={L5} parts={[[T`${yv('y')} =`, y15 - 8], [T`15`, y15]]} />
      <EqSplit x={1150} y={380} size={110} center parts={[[T`10`, wd(scene, 4, 'ten')], [T`+`, wd(scene, 4, 'plus')], [T`15`, wd(scene, 4, 'fifteen')], [T`=`, wd(scene, 4, 'which')], [<AnsBox key="b" v="25" at={L6} />, wd(scene, 4, 'which')]]} />
      <Chime start={endOf(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const MiniCard: React.FC<{ y: number; start: number; a: string; b: string; color: string }> = ({ y, start, a, b, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 780, top: y, width: 1080, boxSizing: 'border-box', padding: '22px 40px', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12) }}>
      <div style={{ fontSize: 56, fontWeight: 900, color }}>{a}</div>
      <div style={{ fontSize: 56, fontWeight: 800, color: INK, marginTop: 6 }}>{b}</div>
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = L(scene, 1);
  const k = ease(f, L2, 20);
  const tx = 560 + (60 - 560) * k, ty = 210 + (300 - 210) * k, sc = 1.0 + (0.65 - 1.0) * k;
  const glow = wd(scene, 0, 'draw');
  const segs: SegItem[] = [
    { a: PA, b: PP, color: 'rgba(91,61,245,0.30)', w: 36, from: glow, dur: 20 },
    { a: PA, b: PP, color: DEEP, w: 10, dash: true, from: glow, dur: 20 },
  ];
  return (
    <>
      <Fig tx={tx} ty={ty} scale={sc} segs={segs} labels={[...nums(['2', '6', '9'], -10), ...xyLabs('x', 'y', glow + 20, glow + 20)]} />
      <Chip x={1000} y={170} start={wd(scene, 0, 'far')} end={L2} color={VIO} soft size={52}>far corner</Chip>
      <Chip x={1420} y={560} start={wd(scene, 0, 'crossing')} end={L2} color={VIO} soft size={52}>crossing point</Chip>
      <MiniCard y={200} start={wd(scene, 1, 'same')} color={AMB} a="Same height" b="base ratio = area ratio" />
      <MiniCard y={480} start={wd(scene, 1, 'two')} color={GRN} a="Two ratios" b="give two equations" />
      <SignOff start={at(scene, 2, 0.1)} text="Next time two lines cross in a triangle, hunt for shared heights. Catch you at the next crossing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-ratio1': Ratio1,
  'sol1-ratio2': Ratio2,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale figure with 2, 6, 9 and a big "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What’s', <span key="u" style={{ color: RED }}>Left?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Fig fr={1000} tx={10} ty={110} scale={0.78} names={false} shade="grey" npx={84}
        regions={[{ r: 'BPF', color: AMB, from: 0, op: 0.35 }, { r: 'BPC', color: BLU, from: 0, op: 0.35 }, { r: 'CPE', color: VIO, from: 0, op: 0.35 }]}
        labels={[...nums(['2', '6', '9'], 0).map((l) => ({ ...l, px: 90 })), { t: '?', p: P_LAB.q, color: RED, from: 0, px: 170 }]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
