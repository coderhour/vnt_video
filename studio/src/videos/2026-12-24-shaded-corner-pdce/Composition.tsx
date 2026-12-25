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

export const SLUG = '2026-12-24-shaded-corner-pdce';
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

/** Rows are split at their + signs: give a split sign the space a whole KaTeX row would have (the flex gap is the other side). */
const plusGap = (t: string) => t.replace(/^(\+|\\cdot)\s+(?=\S)/, (_, o) => `\\mathord{${o}}\\:`).replace(/(\S)\s+\+$/, (_, a) => `${a}\\:\\mathord{+}`);
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; box?: boolean }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, box = false,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7), ...(box ? { border: `6px solid ${GRN}`, borderRadius: 22, padding: '8px 26px', background: '#fff' } : {}) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={plusGap(t)} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
const PA: Pt = [300, 0], PB: Pt = [0, 520], PC: Pt = [820, 520], PD: Pt = [369, 520], PE: Pt = [586, 286], PP: Pt = [350.4, 380.1];
const POLY = {
  ABP: [PA, PB, PP], BPD: [PB, PP, PD], APE: [PA, PP, PE], PDC: [PP, PD, PC], PEC: [PP, PE, PC], PDCE: [PP, PD, PC, PE],
  APC: [PA, PP, PC], BPC: [PB, PP, PC], ADC: [PA, PD, PC], BEC: [PB, PE, PC], ABD: [PA, PB, PD], ABE: [PA, PB, PE], ABC: [PA, PB, PC],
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
        {shade !== 'none' && <polygon points={pts(POLY.PDCE)} fill={shade === 'grey' ? GREY : '#f1f3f7'} />}
        {shade === 'halves' && (
          <>
            <polygon points={pts(POLY.PDC)} fill={GRN} fillOpacity={0.16} />
            <polygon points={pts(POLY.PEC)} fill={VIO} fillOpacity={0.16} />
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
        <line x1={PA[0]} y1={PA[1]} x2={PD[0]} y2={PD[1]} stroke={INK} strokeWidth={5 * u} />
        {shade !== 'none' && <polyline points={pts([PP, PD, PC, PE, PP])} fill="none" stroke="#1f2937" strokeWidth={7 * u} strokeLinejoin="round" />}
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
            <text x={369 - 40 * u} y={540 + 30 * u} textAnchor="middle">D</text>
            <text x={586 + 28 * u} y={286 + 14 * u} textAnchor="start">E</text>
            <text x={350.4 - 32 * u} y={380.1 - 18 * u} textAnchor="middle">P</text>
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
      {note && <div style={{ position: 'absolute', left: tx + 480 * scale, top: ty + 520 * scale + 78, fontSize: 48, fontWeight: 700, color: C.muted, whiteSpace: 'nowrap' }}>not to scale</div>}
    </>
  );
};

const P_LAB: Record<string, Pt> = { abp: [246, 240], bpd: [285, 464], ape: [440, 224], q: [530, 432], x: [480, 475], y: [586, 383], s: [530, 432] };
const nums = (vals: [string, string, string], from = 0, bounce: [number[], number[], number[]] = [[], [], []]): LabItem[] => [
  { t: vals[0], p: P_LAB.abp, from, bounce: bounce[0] },
  { t: vals[1], p: P_LAB.bpd, from, bounce: bounce[1] },
  { t: vals[2], p: P_LAB.ape, from, bounce: bounce[2] },
];
/** Small figures: 12 sits left of the P label, not above it. */
const smallNums = (): LabItem[] => nums(KNOWN, -10).map((l) => (l.t === KNOWN[0] ? { ...l, p: [170, 377] as Pt } : l));
const KNOWN: [string, string, string] = ['12', '6', '8'];
/** The line C to P, drawn from the far corner. */
const CP: SegItem = { a: PC, b: PP, color: DEEP, w: 8, dash: true, from: -60, dur: 1 };
const xyLabs = (xf = -60, yf = -60): LabItem[] => [
  { t: 'x', p: P_LAB.x, color: GRN, from: xf, px: 60 },
  { t: 'y', p: P_LAB.y, color: VIO, from: yf, px: 60 },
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
const VALS = ['14', '16', '18', '19', '20'];
const Chips: React.FC<{ size?: number; pulses?: number[]; greenAt?: number; gap?: number }> = ({ size = 52, pulses = [], greenAt = INF, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap }}>
      {VALS.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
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
const QBlock: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; pulses?: number[] }> = ({ x, y, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, pulses = [] }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexDirection: 'column', gap: 22, ...fadeUp(f, 0, 8) }}>
      <div style={{ boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4 }}>
        In triangle {QN('ABC', sz)}, {QN('D', sz)} is on {QN('BC', sz)} and {QN('E', sz)} is on {QN('AC', sz)}. {mk(m1, <>Segments {QN('AD', sz)} and {QN('BE', sz)} meet at {QN('P', sz)}</>)}. Triangles {QN('ABP', sz)}, {QN('BPD', sz)} and {QN('APE', sz)} {mk(m2, 'have areas 12, 6 and 8')}. {mk(m3, <>What is the area of the shaded region {QN('PDCE', sz)}?</>)}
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
      <span style={{ opacity: filled ? 1 : 0 }}>{v}</span>
    </span>
  );
};

const SwapRow: React.FC<{ x: number; y: number; a: number; swap: number; end?: number; size?: number }> = ({ x, y, a, swap, end = INF, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < a || f >= end) return null;
  const sp = ease(f, swap, 14);
  const t = (s: string) => <Tex tex={s} size={size} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'flex-start', gap: 14, opacity: ease(f, a, 8) * (1 - ease(f, end - 7, 7)) }}>
      {t(T`3${yv('y')} =`)}
      <div style={{ position: 'relative', width: 168, height: size * 1.4 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - sp, transform: `translateY(${-sp * 40}px)` }}>{t(T`2${xg('x')}`)}</div>
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: sp, transform: `translateY(${(1 - sp) * 40}px)` }}>{t(T`${yv('y')} + 8`)}</div>
      </div>
      {t(plusGap(T`+ 12`))}
    </div>
  );
};

// ---------- scenes ----------
const FQ = { tx: 90, ty: 290, scale: 0.72 };
const QLAB: LabItem = { t: '?', p: P_LAB.q, color: DEEP, from: -10, px: 96, pulse: true };
const H1 = projectOnLine(PB, PA, PD);
const H2 = projectOnLine(PC, PA, PD);
const H3 = projectOnLine(PC, PB, PE);
const H4 = projectOnLine(PA, PB, PE);
const SOFT = (r: RKey, color: string, from: number, to?: number, op = 0.4): RegionItem => ({ r, color, from, to, op });
const OUT = (r: RKey, color: string, from: number, to?: number, sw = 10): RegionItem => ({ r, color, from, to, stroke: true, sw });

const Intro: SceneComponent = ({ scene }) => {
  const k = wd(scene, 0, 'three'), q = wd(scene, 0, 'fourth');
  const fl: RegionItem[] = [
    { r: 'ABP', color: BLU, from: k, flash: true, op: 0.55 },
    { r: 'BPD', color: AMB, from: k + 10, flash: true, op: 0.55 },
    { r: 'APE', color: VIO, from: k + 20, flash: true, op: 0.55 },
    { r: 'PDCE', color: GRN, from: q, flash: true, op: 0.6 },
  ];
  return <Fig tx={509} ty={145} scale={1.05} regions={fl} labels={[...nums(KNOWN, -10), QLAB]} note />;
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const tx = 509 + (FQ.tx - 509) * k, ty = 145 + (FQ.ty - 145) * k, sc = 1.05 + (FQ.scale - 1.05) * k;
  const a2 = wf(scene, 1, 'segments a d'), a3 = wf(scene, 1, 'and b e'), pP = wd(scene, 1, 'p');
  const L3 = L(scene, 2);
  const b = [wd(scene, 2, 'twelve'), wd(scene, 2, 'six'), wd(scene, 2, 'eight')];
  const regions: RegionItem[] = [
    { r: 'ABP', color: BLU, from: wf(scene, 2, 'a b p'), flash: true, op: 0.55 },
    { r: 'BPD', color: AMB, from: wf(scene, 2, 'b p d'), flash: true, op: 0.55 },
    { r: 'APE', color: VIO, from: wf(scene, 2, 'a p e'), flash: true, op: 0.55 },
    { r: 'PDCE', color: GRN, from: wd(scene, 3, 'shaded'), flash: true, op: 0.5 },
  ];
  const segs: SegItem[] = [
    { a: PA, b: PD, color: DEEP, w: 12, from: a2, dur: 20, to: L3 },
    { a: PB, b: PE, color: DEEP, w: 12, from: a3, dur: 20, to: L3 },
  ];
  const pulse = (u: number) => (f >= pP && f < pP + 30 ? <circle cx={PP[0]} cy={PP[1]} r={(16 + 34 * Math.sin(Math.PI * (f - pP) / 30)) * u} fill="none" stroke={DEEP} strokeWidth={8 * u} /> : null);
  const pulses = ['fourteen', 'sixteen', 'eighteen', 'nineteen', 'twenty'].map((w) => wd(scene, 3, w));
  return (
    <>
      <Fig tx={tx} ty={ty} scale={sc} regions={regions} segs={segs} labels={[...nums(KNOWN, -10, [[b[0]], [b[1]], [b[2]]]), QLAB]} extra={pulse} note={k > 0.99} />
      <QBlock x={760} y={130} w={1100} m1={wf(scene, 1, 'segments')} m2={wd(scene, 2, 'areas')} m3={wd(scene, 3, 'shaded')} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const kn = wd(scene, 0, 'known'), wa = wd(scene, 0, 'want');
  const L2 = L(scene, 1);
  const extra = (u: number) => (
    <>
      {([[230, 322], [208, 478], [430, 304]] as Pt[]).map((p, i) => <TickMark key={i} p={p} u={u} start={kn + i * 6} />)}
      <QTag p={[PD[0] + 22 * u, PD[1] + 42 * u]} u={u} start={wd(scene, 1, 'd')} />
      <QTag p={[PE[0] + 104 * u, PE[1] - 4 * u]} u={u} start={wd(scene, 1, 'e')} />
    </>
  );
  return (
    <>
      <Fig {...FQ} regions={[{ r: 'PDCE', color: GRN, from: wa, to: L2, flash: true, op: 0.55 }]} labels={[...nums(KNOWN, -10), QLAB]} extra={extra} note />
      <QBlock x={760} y={130} w={1100} />
      <Chip x={760} y={645} start={kn} end={L2} color={GRN} soft size={48}>✓ known: three pieces around P</Chip>
      <Chip x={760} y={740} start={wa} end={L2} color={VIO} soft size={48}>? want: the piece at corner C</Chip>
      <Chip x={760} y={645} start={wd(scene, 1, 'told')} color={AMB} soft size={48}>D and E: position unknown</Chip>
      <Chip x={760} y={740} start={wd(scene, 1, 'only')} color={GRN} soft size={48}>only the areas are given</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig tx={880} ty={540} scale={0.48} npx={48} labels={[...smallNums(), { ...QLAB, px: 72 }]} />
    <QBlock x={60} y={130} w={1340} />
    <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
  </>
);

const Split: SceneComponent = ({ scene }) => {
  const cp = wd(scene, 0, 'from');
  const xs = wd(scene, 1, 'x'), ys = wd(scene, 1, 'y');
  const regions: RegionItem[] = [
    { r: 'PDC', color: AMB, from: wd(scene, 0, 'two'), flash: true, op: 0.5 },
    { r: 'PEC', color: AMB, from: wd(scene, 0, 'two'), flash: true, op: 0.5 },
    { r: 'PDC', color: GRN, from: xs, op: 0.4 },
    { r: 'PEC', color: VIO, from: ys, op: 0.4 },
  ];
  return (
    <>
      <Fig tx={100} ty={200} scale={0.95} regions={regions} segs={[{ ...CP, w: 9, from: cp, dur: 32 }]}
        labels={[...nums(KNOWN, -10), { ...QLAB, to: cp }, ...xyLabs(xs, ys)]} note />
      <EqSplit x={1040} y={420} size={66} parts={[[T`\text{shaded} =`, xs], [xg('x'), xs + 4], [T`+`, ys - 3], [yv('y'), ys]]} />
    </>
  );
};

const Ratio1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = L(scene, 1), L3 = L(scene, 2), L4 = L(scene, 3);
  const regions: RegionItem[] = [
    SOFT('BPD', AMB, wd(scene, 0, 'b'), L3), SOFT('ABP', BLU, wf(scene, 0, 'a b p'), L3),
    SOFT('PDC', GRN, wf(scene, 2, 'p d c'), undefined, 0.45),
    OUT('APC', DEEP, wf(scene, 2, 'a p c'), undefined, 9),
    SOFT('APC', DEEP, wf(scene, 2, 'a p c'), undefined, 0.12),
  ];
  const sh = wd(scene, 0, 'share');
  const a3 = wd(scene, 2, 'corner');
  const segs: SegItem[] = [
    { a: PB, b: H1, color: AMB, w: 9, dash: true, from: sh, dur: 22, to: L3 },
    { a: PD, b: PP, color: AMB, w: 15, from: wf(scene, 1, 'd p'), dur: 12, to: L4 },
    { a: PP, b: PA, color: BLU, w: 15, from: wf(scene, 1, 'p a'), dur: 14, to: L4 },
    { a: PD, b: H2, color: C.muted, w: 5, dash: true, from: a3, dur: 14, to: L4 },
    { a: PC, b: H2, color: AMB, w: 9, dash: true, from: a3, dur: 22, to: L4 },
  ];
  const extra = (u: number) => (
    <>
      {f >= sh + 20 && f < L3 && <RightMark c={H1} p={PB} q={PA} u={u} color={AMB} />}
      {f >= a3 + 20 && f < L4 && <RightMark c={H2} p={PC} q={PA} u={u} color={AMB} />}
    </>
  );
  return (
    <>
      <Fig tx={90} ty={250} scale={0.8} shade="halves" regions={regions} segs={[CP, ...segs]} extra={extra}
        labels={[...nums(KNOWN, -10).map((l) => (l.t === '6' ? { ...l, p: [285, 446] as Pt } : l)), ...xyLabs()]} note />
      <Chip x={850} y={170} start={wd(scene, 0, 'same')} end={L4} color={AMB} soft size={52}>same height</Chip>
      <EqSplit x={850} y={300} end={L4} parts={[[T`DP : PA =`, wf(scene, 1, 'd p')], [T`6`, wd(scene, 1, 'six')], [T`:`, wd(scene, 1, 'to')], [T`12`, wd(scene, 1, 'twelve')]]} />
      <EqSplit x={850} y={410} end={L4} parts={[[T`DP : PA =`, wd(scene, 1, 'or')], [T`1`, wd(scene, 1, 'one')], [T`:`, wd(scene, 1, 'to', 1)], [T`2`, wd(scene, 1, 'two')]]} />
      <EqSplit x={850} y={200} parts={[[T`${xg('x')} =`, wd(scene, 3, 'x')], [T`\dfrac{1}{2}`, wd(scene, 3, 'one')], [T`\cdot APC`, wd(scene, 3, 'a')]]} />
      <EqSplit x={850} y={380} parts={[[T`APC =`, wd(scene, 3, 'a', 1)], [T`${yv('y')} +`, wd(scene, 3, 'y')], [T`8`, wd(scene, 3, 'eight')]]} />
      <EqSplit x={850} y={540} box parts={[[T`2${xg('x')}`, wd(scene, 3, 'two')], [T`=`, wd(scene, 3, 'equals')], [T`${yv('y')} +`, wd(scene, 3, 'y', 1)], [T`8`, wd(scene, 3, 'eight', 1)]]} />
    </>
  );
};

const Ratio2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = L(scene, 2), L4 = L(scene, 3);
  const regions: RegionItem[] = [
    SOFT('APE', VIO, wf(scene, 0, 'a p e'), L3), SOFT('ABP', BLU, wf(scene, 0, 'a b p'), L3),
    SOFT('PEC', VIO, wd(scene, 2, 'y'), undefined, 0.45),
    OUT('BPC', AMB, wf(scene, 2, 'b p c'), undefined, 9),
    SOFT('BPC', AMB, wf(scene, 2, 'b p c'), undefined, 0.14),
  ];
  const sh = wd(scene, 0, 'share');
  const a3 = wd(scene, 2, 'corner');
  const segs: SegItem[] = [
    { a: PA, b: H4, color: AMB, w: 9, dash: true, from: sh, dur: 22, to: L3 },
    { a: PE, b: PP, color: VIO, w: 15, from: wd(scene, 1, 'e'), dur: 12, to: L4 },
    { a: PP, b: PB, color: BLU, w: 15, from: wf(scene, 1, 'p b'), dur: 14, to: L4 },
    { a: PE, b: H3, color: C.muted, w: 5, dash: true, from: a3, dur: 14, to: L4 },
    { a: PC, b: H3, color: AMB, w: 9, dash: true, from: a3, dur: 22, to: L4 },
  ];
  const extra = (u: number) => (
    <>
      {f >= sh + 20 && f < L3 && <RightMark c={H4} p={PA} q={PB} u={u} color={AMB} />}
      {f >= a3 + 20 && f < L4 && <RightMark c={H3} p={PC} q={PB} u={u} color={AMB} />}
    </>
  );
  return (
    <>
      <Fig tx={90} ty={250} scale={0.8} shade="halves" regions={regions} segs={[CP, ...segs]} extra={extra}
        labels={[...nums(KNOWN, -10), ...xyLabs()]} note />
      <Chip x={850} y={170} start={wd(scene, 0, 'corner')} end={L3} color={AMB} soft size={52}>same height</Chip>
      <EqSplit x={850} y={300} end={L3} parts={[[T`EP : PB =`, wd(scene, 1, 'e')], [T`8`, wd(scene, 1, 'eight')], [T`:`, wd(scene, 1, 'to', 1)], [T`12`, wd(scene, 1, 'twelve')]]} />
      <EqSplit x={850} y={410} end={L3} parts={[[T`EP : PB =`, wd(scene, 1, 'or')], [T`2`, wd(scene, 1, 'two')], [T`:`, wd(scene, 1, 'to', 2)], [T`3`, wd(scene, 1, 'three')]]} />
      <EqSplit x={850} y={240} end={L4} parts={[[T`${yv('y')} =`, wd(scene, 2, 'y')], [T`\dfrac{2}{3}`, wd(scene, 2, 'two')], [T`\cdot BPC`, wd(scene, 2, 'triangle')]]} />
      <EqSplit x={850} y={440} end={L4} parts={[[T`BPC =`, wd(scene, 2, 'b', 1)], [T`${xg('x')} +`, wd(scene, 2, 'x')], [T`6`, wd(scene, 2, 'six')]]} />
      <EqSplit x={850} y={300} parts={[[T`3${yv('y')} =`, wd(scene, 3, 'three')], [T`2(${xg('x')} + 6)`, wd(scene, 3, 'two')]]} />
      <EqSplit x={850} y={430} box parts={[[T`3${yv('y')} =`, wd(scene, 3, 'that\'s')], [T`2${xg('x')}`, wd(scene, 3, 'two', 1)], [T`+`, wd(scene, 3, 'plus', 1)], [T`12`, wd(scene, 3, 'twelve')]]} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = L(scene, 3), L5 = L(scene, 4);
  const y10 = wd(scene, 1, 'ten'), x9 = wd(scene, 2, 'nine');
  const regions: RegionItem[] = [{ r: 'PDCE', color: GRN, from: L5, op: 0.55 }, OUT('PDCE', OK, L5, undefined, 12)];
  const labels: LabItem[] = [
    ...nums(KNOWN, -10),
    { t: 'x', p: P_LAB.x, color: GRN, from: -60, to: x9, px: 60 }, { t: '9', p: P_LAB.x, color: GRN, from: x9, px: 54 },
    { t: 'y', p: P_LAB.y, color: VIO, from: -60, to: y10, px: 60 }, { t: '10', p: P_LAB.y, color: VIO, from: y10, px: 54 },
  ];
  return (
    <>
      <Fig tx={90} ty={300} scale={0.6} npx={48} note shade="halves" regions={regions} segs={[CP]} labels={labels} />
      <EqSplit x={680} y={160} end={L4} box parts={[[T`2${xg('x')}`, -20], [T`=`, -18], [T`${yv('y')} + 8`, -16]]} />
      <EqSplit x={1250} y={160} end={L4} box parts={[[T`3${yv('y')}`, -20], [T`=`, -18], [T`2${xg('x')} + 12`, -16]]} />
      <SwapRow x={680} y={300} a={wd(scene, 0, 'swap')} swap={wd(scene, 0, 'equals')} end={L4} />
      <EqSplit x={680} y={420} end={L4} parts={[[T`2${yv('y')} =`, wd(scene, 1, 'two')], [T`20`, wd(scene, 1, 'twenty')]]} />
      <EqSplit x={1100} y={420} end={L4} parts={[[T`${yv('y')} =`, wd(scene, 1, 'y', 2)], [T`10`, y10]]} />
      <EqSplit x={680} y={560} end={L4} parts={[[T`2${xg('x')} =`, wd(scene, 2, 'two')], [T`10 + 8`, wd(scene, 2, 'ten')]]} />
      <EqSplit x={1100} y={560} end={L4} parts={[[T`${xg('x')} =`, wd(scene, 2, 'x', 1)], [T`9`, x9]]} />
      <EqSplit x={1100} y={400} size={110} center parts={[[T`9`, wd(scene, 3, 'nine')], [T`+`, wd(scene, 3, 'plus')], [T`10`, wd(scene, 3, 'ten')], [T`=`, wd(scene, 3, 'which')], [<AnsBox key="b" v="19" at={L5} />, wd(scene, 3, 'which')]]} />
      <div style={{ position: 'absolute', left: 760, top: 650, ...fadeUp(f, L5, 10), opacity: ease(f, L5, 10) }}><Chips size={56} greenAt={L5 + 4} /></div>
      <Chime start={endOf(scene, 4)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = L(scene, 1), L3 = L(scene, 2), L4 = L(scene, 3), L5 = L(scene, 4), L6 = L(scene, 5);
  const regions: RegionItem[] = [
    OUT('PDCE', AMB, wd(scene, 0, 'whole'), L2, 12),
    OUT('ADC', BLU, wd(scene, 1, 'a'), L4), SOFT('ADC', BLU, wd(scene, 1, 'a'), L4, 0.1),
    OUT('BEC', VIO, wd(scene, 3, 'b'), L5), SOFT('BEC', VIO, wd(scene, 3, 'b'), L5, 0.1),
    SOFT('PDCE', GRN, L(scene, 6), undefined, 0.45),
  ];
  const sLab = wd(scene, 0, 's');
  const cp = wd(scene, 1, 'p');
  const labels: LabItem[] = [...nums(KNOWN, -10), { t: 'S', p: P_LAB.s, color: DEEP, from: sLab, to: cp, px: 80 }, ...xyLabs(cp, cp)];
  const extra = (u: number) => (
    <>
      {f >= L3 && f < L4 && <Ticks a={PD} b={PP} at={[0.5]} u={u} start={wd(scene, 2, 'one')} color={RED} len={20} />}
      {f >= L3 && f < L4 && <Ticks a={PP} b={PA} at={[0.25, 0.75]} u={u} start={wd(scene, 2, 'two')} color={RED} len={20} />}
      {f >= L4 && f < L5 && <Ticks a={PE} b={PP} at={[0.25, 0.75]} u={u} start={wd(scene, 3, 'two')} color={RED} len={20} />}
      {f >= L4 && f < L5 && <Ticks a={PP} b={PB} at={[1 / 6, 1 / 2, 5 / 6]} u={u} start={wd(scene, 3, 'three')} color={RED} len={20} />}
    </>
  );
  return (
    <>
      <Fig tx={95} ty={270} scale={0.66} note shade={f < cp ? 'grey' : 'halves'} regions={regions} segs={[{ ...CP, from: cp, dur: 20 }]} labels={labels} extra={extra} />
      <Label x={730} y={170} center={false} size={60} start={sLab} end={L2}>shaded area = <span style={{ color: DEEP }}>S</span></Label>
      <EqSplit x={730} y={165} end={L5} parts={[[T`ADC =`, wd(scene, 1, "that's")], [xg('x'), wd(scene, 1, 'x')], [T`+ ${yv('y')}`, wd(scene, 1, 'y')], [T`+ 8`, wd(scene, 1, 'eight')]]} />
      <EqSplit x={730} y={260} end={L5} parts={[[T`ADC =`, wd(scene, 1, 'or')], [T`S +`, wd(scene, 1, 's')], [T`8`, wd(scene, 1, 'eight', 1)]]} />
      <Chip x={1360} y={405} start={wd(scene, 2, 'one')} end={L4} color={RED} soft size={54}>cut 1 : 2</Chip>
      <EqSplit x={730} y={370} end={L5} parts={[[T`${xg('x')} =`, wd(scene, 2, 'is')], [T`\dfrac{S + 8}{3}`, wd(scene, 2, 'third')]]} />
      <EqSplit x={730} y={555} end={L5} parts={[[T`BEC =`, wd(scene, 3, 'is')], [T`S +`, wd(scene, 3, 's')], [T`6`, wd(scene, 3, 'six')]]} />
      <Chip x={1360} y={545} start={wd(scene, 3, 'cut')} end={L5} color={RED} soft size={54}>cut 2 : 3</Chip>
      <EqSplit x={730} y={660} end={L5} parts={[[T`${yv('y')} =`, wd(scene, 3, 'is', 1)], [T`\dfrac{2(S + 6)}{5}`, wd(scene, 3, 'two', 1)]]} />
      <EqSplit x={730} y={200} end={L6} parts={[[T`\dfrac{S + 8}{3}`, wd(scene, 4, 'those')], [T`+ \dfrac{2(S + 6)}{5}`, wd(scene, 4, 'two')], [T`= S`, wd(scene, 4, 's')]]} />
      <Chip x={730} y={390} start={wd(scene, 4, 'fifteen')} end={L6} color={VIO} size={64}>× 15</Chip>
      <EqSplit x={730} y={200} parts={[[T`5S + 40 + 6S + 36 = 15S`, wd(scene, 5, 'add')]]} />
      <EqSplit x={730} y={320} parts={[[T`11S + 76`, wd(scene, 5, 'eleven')], [T`= 15S`, wd(scene, 5, 'equals')]]} />
      <EqSplit x={730} y={440} parts={[[T`4S =`, wd(scene, 5, 'four')], [T`76`, wd(scene, 5, 'seventy-six', 1)]]} />
      <EqSplit x={730} y={570} size={100} color={OK} parts={[[T`S =`, wd(scene, 6, 's')], [T`19`, wd(scene, 6, 'nineteen')]]} />
      <Chip x={730} y={724} start={wd(scene, 6, 'one')} color={GRN} soft size={52}>One equation instead of two</Chip>
    </>
  );
};

// ---------- traps ----------
const Tab: React.FC<{ y: number; v: string; from: number; to: number; strike: number }> = ({ y, v, from, to, strike }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const active = f < to;
  return (
    <div style={{ position: 'absolute', left: 558, top: y, width: 150, height: 96, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${RED}`, background: active ? RED : '#fff', color: active ? '#fff' : RED, opacity: (active ? 1 : 0.45) * ease(f, from, 8),
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.10)' }}>
      {v}
      <Strike x={-10} y={36} w={158} start={strike} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L2 = L(scene, 1), L3 = L(scene, 2), L4 = L(scene, 3), L5 = L(scene, 4), L6 = L(scene, 5), L7 = L(scene, 6);
  const CX = 780;
  const regions: RegionItem[] = [
    SOFT('BPD', AMB, wd(scene, 0, 'six'), L2, 0.55), SOFT('APE', VIO, wd(scene, 0, 'eight'), L2, 0.55),
    SOFT('APE', VIO, wd(scene, 1, 'eight'), L3, 0.55),
    SOFT('PDC', GRN, wd(scene, 2, 'x'), L4, 0.55),
    OUT('APC', DEEP, wf(scene, 2, 'a p c'), L4), SOFT('APE', VIO, wd(scene, 2, 'eight'), L4, 0.55),
    OUT('ABD', RED, wf(scene, 3, 'a b d'), L5), SOFT('ABD', RED, wf(scene, 3, 'a b d'), L5, 0.14),
    OUT('ABE', RED, wf(scene, 4, 'a b e'), L6), SOFT('ABE', RED, wf(scene, 4, 'a b e'), L6, 0.14),
    OUT('ABD', RED, wd(scene, 5, 'those'), L7), OUT('ABE', AMB, wd(scene, 5, 'those'), L7),
    SOFT('PDCE', GRN, wd(scene, 5, 'shaded'), L7, 0.6),
    SOFT('PDCE', GRN, L7, undefined, 0.5),
  ];
  return (
    <>
      <Fig tx={90} ty={330} scale={0.5} npx={48} regions={regions} segs={[{ ...CP, from: wd(scene, 2, 'x'), to: L4 }, { ...CP, from: L7 }]}
        labels={[...smallNums(), { t: 'x', p: P_LAB.x, color: GRN, from: wd(scene, 2, 'x'), to: L4, px: 56 },
          { t: '9', p: P_LAB.x, color: GRN, from: wd(scene, 6, 'nine', 0) }, { t: '10', p: P_LAB.y, color: VIO, from: wd(scene, 6, 'ten', 0) }]} />
      <Tab y={190} v="14" from={0} to={L2} strike={wd(scene, 0, "aren't") + 6} />
      <Tab y={330} v="16" from={L2} to={L4} strike={wd(scene, 2, 'not')} />
      <Tab y={470} v="18" from={L4} to={L5} strike={wd(scene, 3, "that's")} />
      <Tab y={610} v="20" from={L5} to={L7} strike={wd(scene, 4, "that's")} />
      <Card x={730} y={130} w={1150} h={660} start={-1} end={L2} />
      <Card x={730} y={130} w={1150} h={660} start={L2} end={L4} />
      <Card x={730} y={130} w={1150} h={660} start={L4} end={L5} />
      <Card x={730} y={130} w={1150} h={660} start={L5} end={L7} />
      <Card x={730} y={130} w={1150} h={660} start={L7} color={OK} />
      {/* 14 */}
      <Label x={CX} y={150} center={false} size={96} color={RED} start={0} end={L2}>14</Label>
      <EqSplit x={CX} y={320} end={L2} size={72} parts={[[T`6`, wd(scene, 0, 'six')], [T`+`, wd(scene, 0, 'and')], [T`8`, wd(scene, 0, 'eight')], [T`= 14`, wd(scene, 0, 'eight') + 14]]} />
      <Label x={CX} y={480} center={false} size={56} color={RED} start={wd(scene, 0, 'pieces')} end={L2}>those pieces are not shaded</Label>
      {/* 16 */}
      <Label x={CX} y={150} center={false} size={96} color={RED} start={L2} end={L4}>16</Label>
      <EqSplit x={CX} y={310} end={L4} size={68} parts={[[T`12 = 2 \times 6`, wd(scene, 1, 'twelve')]]} />
      <EqSplit x={CX} y={440} end={L4} size={68} parts={[[T`2 \times 8 = 16`, wd(scene, 1, 'doubled')]]} />
      <Strike x={CX - 10} y={480} w={420} start={wd(scene, 2, 'not')} end={L4} />
      <EqSplit x={CX} y={590} end={L4} size={68} color={OK} parts={[[T`APC = 2${xg('x')}`, wf(scene, 2, 'a p c')]]} />
      {/* 18 */}
      <Label x={CX} y={150} center={false} size={96} color={RED} start={L4} end={L5}>18</Label>
      <EqSplit x={CX} y={320} end={L5} size={72} parts={[[T`12`, wd(scene, 3, 'twelve')], [T`+ 6`, wd(scene, 3, 'six')], [T`= 18`, wd(scene, 3, 'six') + 12]]} />
      <Label x={CX} y={480} center={false} size={56} color={RED} start={wd(scene, 3, 'triangle')} end={L5}>that is triangle ABD</Label>
      {/* 20 */}
      <Label x={CX} y={150} center={false} size={96} color={RED} start={L5} end={L7}>20</Label>
      <EqSplit x={CX} y={320} end={L7} size={72} parts={[[T`12`, wd(scene, 4, 'twelve')], [T`+ 8`, wd(scene, 4, 'eight')], [T`= 20`, wd(scene, 4, 'eight') + 12]]} />
      <Label x={CX} y={480} center={false} size={56} color={RED} start={wd(scene, 4, 'triangle')} end={L7}>that is triangle ABE</Label>
      <Label x={CX} y={600} center={false} size={52} color={INK} start={wd(scene, 5, 'neither')} end={L7}>ABD and ABE miss all of PDCE</Label>
      {/* check 19 */}
      <Label x={CX} y={150} center={false} size={96} color={OK} start={L7}>19</Label>
      <EqSplit x={CX} y={320} size={68} color={OK} parts={[[T`9 =`, wd(scene, 6, 'nine', 0)], [T`\dfrac{1}{2}(10 + 8)`, wd(scene, 6, 'half')]]} />
      <EqSplit x={CX} y={520} size={68} color={OK} parts={[[T`10 =`, wd(scene, 6, 'ten', 1)], [T`\dfrac{2}{3}(9 + 6)`, wd(scene, 6, 'thirds')]]} />
    </>
  );
};

// ---------- variant ----------
const VKNOWN: [string, string, string] = ['15', '5', '9'];
const Variant: SceneComponent = ({ scene }) => {
  const l = (t: string, p: Pt, from: number): LabItem => ({ t, p, from });
  const regions: RegionItem[] = [
    { r: 'ABP', color: BLU, from: wf(scene, 0, 'a b p'), flash: true, op: 0.55 },
    { r: 'BPD', color: AMB, from: wf(scene, 0, 'b p d'), flash: true, op: 0.55 },
    { r: 'APE', color: VIO, from: wf(scene, 0, 'a p e'), flash: true, op: 0.55 },
  ];
  return (
    <>
      <Fig tx={300} ty={170} scale={1.0} regions={regions} note labels={[l('15', P_LAB.abp, wd(scene, 0, 'fifteen')), l('5', P_LAB.bpd, wd(scene, 0, 'five')), l('9', P_LAB.ape, wd(scene, 0, 'nine')), QLAB]} />
      <Chip x={1250} y={380} start={wd(scene, 1, 'p')} color={VIO} soft size={80}>PDCE = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig tx={90} ty={280} scale={0.8} labels={[...nums(VKNOWN, -10), QLAB]} note />
    <Chip x={800} y={270} start={0} color={VIO} soft size={80}>PDCE = ?</Chip>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = L(scene, 2), L4 = L(scene, 3), L5 = L(scene, 4), L6 = L(scene, 5);
  const y6 = wd(scene, 3, 'six'), x5 = wd(scene, 3, 'five');
  const labels: LabItem[] = [
    ...nums(VKNOWN, -10),
    { t: 'x', p: P_LAB.x, color: GRN, from: -60, to: x5, px: 60 }, { t: '5', p: P_LAB.x, color: GRN, from: x5, px: 54 },
    { t: 'y', p: P_LAB.y, color: VIO, from: -60, to: y6, px: 60 }, { t: '6', p: P_LAB.y, color: VIO, from: y6, px: 54 },
  ];
  const regions: RegionItem[] = [{ r: 'PDCE', color: GRN, from: L6, op: 0.55 }, OUT('PDCE', OK, L6, undefined, 12)];
  const X1 = 720, X2 = 1320;
  void L3;
  return (
    <>
      <Fig tx={90} ty={300} scale={0.6} npx={48} note shade="halves" regions={regions} segs={[CP]} labels={labels} />
      <EqSplit x={X1} y={180} end={L4} parts={[[T`DP : PA =`, wd(scene, 0, 'is')], [T`5`, wd(scene, 0, 'five')], [T`:`, wd(scene, 0, 'to', 1)], [T`15`, wd(scene, 0, 'fifteen')]]} />
      <EqSplit x={X1} y={280} end={L4} parts={[[T`DP : PA =`, wd(scene, 0, 'or')], [T`1`, wd(scene, 0, 'one')], [T`:`, wd(scene, 0, 'to', 2)], [T`3`, wd(scene, 0, 'three')]]} />
      <EqSplit x={X1} y={390} end={L4} box parts={[[T`3${xg('x')}`, wd(scene, 0, 'three', 1)], [T`=`, wd(scene, 0, 'equals')], [T`${yv('y')} +`, wd(scene, 0, 'y')], [T`9`, wd(scene, 0, 'nine')]]} />
      <EqSplit x={X2} y={180} end={L4} parts={[[T`EP : PB =`, wd(scene, 1, 'is')], [T`9`, wd(scene, 1, 'nine')], [T`:`, wd(scene, 1, 'to', 1)], [T`15`, wd(scene, 1, 'fifteen')]]} />
      <EqSplit x={X2} y={280} end={L4} parts={[[T`EP : PB =`, wd(scene, 1, 'or')], [T`3`, wd(scene, 1, 'three')], [T`:`, wd(scene, 1, 'to', 2)], [T`5`, wd(scene, 1, 'five')]]} />
      <EqSplit x={X2} y={390} end={L4} box parts={[[T`5${yv('y')}`, wd(scene, 1, 'five', 1)], [T`=`, wd(scene, 1, 'equals')], [T`3(${xg('x')} + 5)`, wd(scene, 1, 'three', 1)]]} />
      <EqSplit x={X1} y={520} end={L4} parts={[[T`5${yv('y')} =`, wd(scene, 2, "that's")], [T`3${xg('x')}`, wd(scene, 2, 'three')], [T`+ 15`, wd(scene, 2, 'fifteen')]]} />
      <EqSplit x={X1} y={620} end={L4} parts={[[T`5${yv('y')} =`, wd(scene, 2, 'swap')], [T`${yv('y')} + 9`, wd(scene, 2, 'y')], [T`+ 15`, wd(scene, 2, 'nine')]]} />
      <EqSplit x={X1} y={720} end={L4} parts={[[T`5${yv('y')} =`, wd(scene, 2, 'five')], [T`${yv('y')} + 24`, wd(scene, 2, 'twenty-four')]]} />
      <EqSplit x={X1} y={260} end={L5} parts={[[T`4${yv('y')} =`, wd(scene, 3, 'four')], [T`24`, wd(scene, 3, 'twenty-four')]]} />
      <EqSplit x={X2} y={260} end={L5} parts={[[T`${yv('y')} =`, wd(scene, 3, 'y', 1)], [T`6`, y6]]} />
      <EqSplit x={X1} y={440} end={L5} parts={[[T`3${xg('x')} =`, wd(scene, 3, 'three')], [T`15`, wd(scene, 3, 'fifteen')]]} />
      <EqSplit x={X2} y={440} end={L5} parts={[[T`${xg('x')} =`, wd(scene, 3, 'x', 1)], [T`5`, x5]]} />
      <EqSplit x={1150} y={380} size={110} center parts={[[T`5`, wd(scene, 4, 'five')], [T`+`, wd(scene, 4, 'plus')], [T`6`, wd(scene, 4, 'six')], [T`=`, wd(scene, 4, 'which')], [<AnsBox key="b" v="11" at={L6} />, wd(scene, 4, 'which')]]} />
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
  const tx = 560 + (90 - 560) * k, ty = 210 + (300 - 210) * k, sc = 1.0 + (0.65 - 1.0) * k;
  const glow = wd(scene, 0, 'draw');
  const segs: SegItem[] = [
    { a: PC, b: PP, color: 'rgba(91,61,245,0.30)', w: 36, from: glow, dur: 20 },
    { a: PC, b: PP, color: DEEP, w: 10, dash: true, from: glow, dur: 20 },
  ];
  return (
    <>
      <Fig tx={tx} ty={ty} scale={sc} segs={segs} labels={[...nums(KNOWN, -10), ...xyLabs(glow + 20, glow + 20)]} />
      <Chip x={1450} y={640} start={wd(scene, 0, 'far')} end={L2} color={VIO} soft size={52}>far corner</Chip>
      <Chip x={190} y={420} start={wd(scene, 0, 'crossing')} end={L2} color={VIO} soft size={52}>crossing point P</Chip>
      <MiniCard y={200} start={wd(scene, 1, 'same')} color={AMB} a="Same height" b="base ratio = area ratio" />
      <MiniCard y={480} start={wd(scene, 1, 'two')} color={GRN} a="Two ratios" b="give two equations" />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />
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

// Thumbnail: the off-scale figure with 12, 6, 8 and a big "?". No answer, no choices, no line CP.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Much', <span key="u" style={{ color: RED }}>Shaded?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Fig fr={1000} tx={10} ty={110} scale={0.78} names={false} shade="grey" npx={84}
        regions={[{ r: 'ABP', color: BLU, from: 0, op: 0.35 }, { r: 'BPD', color: AMB, from: 0, op: 0.35 }, { r: 'APE', color: VIO, from: 0, op: 0.35 }]}
        labels={[...nums(KNOWN, 0).map((l) => ({ ...l, px: 84, p: l.t === '12' ? [238, 300] as Pt : l.p })), { t: '?', p: P_LAB.q, color: RED, from: 0, px: 150 }]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
