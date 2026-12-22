import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-couples-across-the-table';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const DONE = -100;
const GRN = C.primary; // neighbour bands
const OK = C.green;
const PUR = C.violet; // across pairs
const RED = C.red; // stuck chair / traps only
const INK = C.ink;
const MUTE = C.muted;
const MCOL = '#6a7fb5'; // neutral man
const WCOL = '#d985ae'; // neutral woman
const TINT = ['#14b8a6', '#f59e0b', '#ec4899', '#3b82f6', '#a16207']; // Adams = teal
const TEAL = TINT[0];
const CX = 560;
const CY = 450;

/** Scene-relative frame of a spoken phrase in line i (matched in the caption). */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const l = s.lines[i];
  const cap = l.caption.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = cap.indexOf(phrase.toLowerCase(), idx + 1);
    if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  }
  return l.from + 6 + Math.round((idx / cap.length) * (l.frames - 26)) + off;
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const fr = (s: Scene, i: number, t: number) => s.lines[i].from + Math.round(s.lines[i].frames * t);

// ---------- chair maths ----------
const m10 = (x: number) => ((((x - 1) % 10) + 10) % 10) + 1;
const angOf = (k: number, n: number) => ((-90 + (360 / n) * (k - 1)) * Math.PI) / 180;
type Pr = [number, number];

/** Throws unless `pairs` is a real split of 1..n: every chair once, each pair neighbours or opposite. */
const assertSplit = (n: number, pairs: Pr[]) => {
  const seen = new Set<number>();
  for (const [a, b] of pairs) {
    const d = (((b - a) % n) + n) % n;
    if (!(d === 1 || d === n - 1 || d === n / 2)) throw new Error(`not a split pair ${a}-${b}`);
    seen.add(a);
    seen.add(b);
  }
  if (seen.size !== n || pairs.length !== n / 2) throw new Error(`not a split: ${JSON.stringify(pairs)}`);
};
const K0A: Pr[] = [[1, 2], [3, 4], [5, 6], [7, 8], [9, 10]];
const K0B: Pr[] = [[2, 3], [4, 5], [6, 7], [8, 9], [10, 1]];
/** One across pair d–(d+5); the rows of four on each side pair up as neighbours. */
const k1 = (d: number): Pr[] => [[d, m10(d + 5)], [m10(d + 1), m10(d + 2)], [m10(d + 3), m10(d + 4)], [m10(d + 6), m10(d + 7)], [m10(d + 8), m10(d + 9)]];
/** Three consecutive across pairs d, d+1, d+2 plus the neighbour pair facing its twin. */
const k3 = (d: number): Pr[] => [[d, m10(d + 5)], [m10(d + 1), m10(d + 6)], [m10(d + 2), m10(d + 7)], [m10(d + 3), m10(d + 4)], [m10(d + 8), m10(d + 9)]];
const K5: Pr[] = [[1, 6], [2, 7], [3, 8], [4, 9], [5, 10]];
const S3 = k3(1); // 1-6 2-7 3-8 4-5 9-10, the demo split
const mir = (p: Pr[]): Pr[] => p.map(([a, b]) => [m10(2 - a), m10(2 - b)]);
const M5: Pr[][] = [ // Mrs. Adams on chair 2
  [[1, 2], [3, 4], [5, 6], [7, 8], [9, 10]],
  [[1, 2], [3, 4], [5, 10], [6, 7], [8, 9]],
  [[1, 2], [3, 8], [4, 5], [6, 7], [9, 10]],
  [[1, 2], [3, 8], [4, 9], [5, 10], [6, 7]],
];
const V0: Pr[][] = [[[1, 2], [3, 4], [5, 6]], [[2, 3], [4, 5], [6, 1]]];
const V1: Pr[][] = [[[1, 4], [2, 3], [5, 6]], [[2, 5], [3, 4], [6, 1]], [[3, 6], [4, 5], [1, 2]]];
const V3: Pr[] = [[1, 4], [2, 5], [3, 6]];
[K0A, K0B, S3, K5.length === 5 ? K5 : K0A, ...M5, ...[1, 2, 3, 4, 5].map(k1), ...[1, 2, 3, 4, 5].map(k3), ...[1, 2, 3, 4, 5].map((d) => mir(k3(d))), ...M5.map(mir)].forEach((s) => assertSplit(10, s));
[...V0, ...V1, V3].forEach((s) => assertSplit(6, s));

// ---------- small building blocks ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pulse?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, pulse = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start) * (pulse ? 1 + 0.05 * Math.sin((f - start) / 5) : 1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
type Part = [string | React.ReactNode, number];
const EqRow: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number; beat?: number }> = ({
  x, y, parts, size = 60, color = INK, lastColor, end = INF, beat,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const bs = beat !== undefined ? 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - beat) / 22))) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `scale(${bs})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2', fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const XMark: React.FC<{ x: number; y: number; r?: number; start: number; end?: number; w?: number }> = ({ x, y, r = 40, start, end = INF, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.min(1.1, p)})`} stroke={RED} strokeWidth={w} strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)}>
      <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} />
      <line x1={r * 0.7} y1={-r * 0.7} x2={-r * 0.7} y2={r * 0.7} />
    </g>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; start: number; text: string; end?: number }> = ({ x, y, start, text, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>;
};

// ---------- the table ----------
type PairSpec = { a: number; b: number; from: number; to?: number; color?: string; ghost?: boolean; dash?: boolean; cut?: boolean };
type Person = { k: number; t: 'M' | 'W'; tint?: string; tintFrom?: number; from: number; to?: number; ghost?: boolean };
type RingSpec = { k: number; color: string; from: number; to?: number; fill?: string; num?: string };
const mp = (split: Pr[], from: number, to?: number, o: Partial<PairSpec> = {}): PairSpec[] => split.map(([a, b], i) => ({ a, b, from: from + (o.cut ? 0 : i * 5), to, ...o }));
/** Men on odd chairs (or even), one tint per pair in the listed order. */
const couples = (split: Pr[], from: number, tintFrom?: number, odd = true, to?: number): Person[] =>
  split.flatMap(([a, b], i) => [a, b].map((k) => ({ k, t: ((k % 2 === 1) === odd ? 'M' : 'W') as 'M' | 'W', tint: TINT[i], tintFrom: tintFrom === undefined ? undefined : tintFrom + i * 10, from, to })));
const rotP = (p: Pr[], j: number): Pr[] => p.map(([a, b]) => [m10(a + j), m10(b + j)]);

const TableG: React.FC<{
  n?: number; cx?: number; cy?: number; R?: number; cr?: number; disc?: number; nums?: boolean; numSize?: number;
  pairs?: PairSpec[]; people?: Person[]; rings?: RingSpec[]; chairs?: boolean; discOn?: boolean; start?: number; end?: number; glow?: number;
}> = ({ n = 10, cx = CX, cy = CY, R = 300, cr, disc, nums = true, numSize, pairs = [], people = [], rings = [], chairs = true, discOn = true, start = DONE, end = INF, glow = INF }) => {
  const f = useCurrentFrame();
  const r = cr ?? (R * 46) / 300;
  const dr = disc ?? (R * 200) / 300;
  const sc = r / 46;
  const ns = numSize ?? 48 * sc;
  const pos = (k: number): [number, number] => [cx + R * Math.cos(angOf(k, n)), cy + R * Math.sin(angOf(k, n))];
  const live = (a: number, b?: number) => f >= a - 1 && f < (b ?? INF);
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  if (f < start - 1 || f >= end) return null;
  const ks = Array.from({ length: n }, (_, i) => i + 1);
  const hasPerson = (k: number) => people.some((p) => p.k === k && live(p.from, p.to));
  const pg = (p: PairSpec) => {
    const to = p.to ?? INF;
    const d = (((p.b - p.a) % n) + n) % n;
    if (!(d === 1 || d === n - 1 || d === n / 2)) throw new Error(`bad pair ${p.a}-${p.b} for n=${n}`);
    return { to, d, adj: d !== n / 2 };
  };
  const pairVis = (p: PairSpec, to: number) => (p.cut ? 1 : ease(f, p.from, 8) * (1 - ease(f, to - 7, 7))) * (p.ghost ? 0.3 : 1);
  return (
    <g opacity={o}>
      {discOn && <circle cx={cx} cy={cy} r={dr} fill="#f3e9d8" stroke={INK} strokeWidth={Math.max(2.5, 4 * sc)} />}
      {glow < INF && f >= glow && <circle cx={cx} cy={cy} r={R} fill="none" stroke={GRN} strokeWidth={14 * sc + 8} opacity={0.35 * ease(f, glow, 14)} />}
      {pairs.map((p, i) => {
        const { to, adj } = pg(p);
        if (!live(p.from, to) || !adj) return null;
        const s = (p.a % n) + 1 === p.b ? p.a : p.b;
        const e = s === p.a ? p.b : p.a;
        const [x1, y1] = pos(s), [x2, y2] = pos(e);
        const col = p.color ?? GRN;
        const d = `M${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2}`;
        return (
          <g key={`b${i}`} opacity={pairVis(p, to)} strokeLinecap="round" fill="none">
            <path d={d} stroke={col} strokeWidth={2 * r + 28 * sc} />
            <path d={d} stroke="#f6f7fb" strokeWidth={2 * r + 4 * sc} />
            <path d={d} stroke={col} strokeWidth={2 * r + 4 * sc} opacity={0.2} />
          </g>
        );
      })}
      {pairs.map((p, i) => {
        const { to, adj } = pg(p);
        if (!live(p.from, to) || adj) return null;
        const [x1, y1] = pos(p.a), [x2, y2] = pos(p.b);
        const q = p.cut ? 1 : ease(f, p.from, 10);
        return (
          <line key={`l${i}`} x1={x1} y1={y1} x2={x1 + (x2 - x1) * q} y2={y1 + (y2 - y1) * q} stroke={p.color ?? PUR} strokeWidth={Math.max(4, 8 * Math.sqrt(sc))} strokeLinecap="round" strokeDasharray={p.dash ? `${14 * sc + 6} ${10 * sc + 5}` : undefined} opacity={pairVis(p, to)} />
        );
      })}
      {chairs && ks.map((k) => {
        const [x, y] = pos(k);
        const rg = rings.filter((q) => q.k === k && live(q.from, q.to));
        const rn = rg.find((q) => q.num);
        return (
          <g key={`c${k}`}>
            <circle cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth={Math.max(2, 4 * sc)} />
            {rg.map((q, i) => {
              const a = ease(f, q.from, 8) * (1 - ease(f, (q.to ?? INF) - 7, 7));
              return (
                <g key={i} opacity={a}>
                  {q.fill && <circle cx={x} cy={y} r={r} fill={q.fill} />}
                  <circle cx={x} cy={y} r={r + 9 * sc} fill="none" stroke={q.color} strokeWidth={Math.max(3, 8 * sc)} />
                </g>
              );
            })}
            {nums && !hasPerson(k) && <text x={x} y={y} fontSize={ns} fontWeight={800} fill={rn?.num ?? INK} textAnchor="middle" dominantBaseline="central">{k}</text>}
          </g>
        );
      })}
      {people.map((p, i) => {
        if (!live(p.from, p.to)) return null;
        const [x, y] = pos(p.k);
        const col = p.tint && p.tintFrom !== undefined && f >= p.tintFrom ? p.tint : p.tintFrom === undefined && p.tint ? p.tint : p.t === 'M' ? MCOL : WCOL;
        const sp = Math.min(1.12, pop(f, p.from));
        const fo = 1 - ease(f, (p.to ?? INF) - 7, 7);
        if (p.ghost) {
          return (
            <g key={`p${i}`} opacity={0.6 * ease(f, p.from, 8) * fo}>
              <circle cx={x} cy={y} r={r - 2} fill="none" stroke={p.tint ?? MUTE} strokeWidth={Math.max(3, 6 * sc)} strokeDasharray="10 8" />
              <text x={x} y={y} fontSize={44 * sc} fontWeight={900} fill={p.tint ?? MUTE} textAnchor="middle" dominantBaseline="central">{p.t}</text>
            </g>
          );
        }
        return (
          <g key={`p${i}`} opacity={fo} transform={`translate(${x} ${y}) scale(${sp}) translate(${-x} ${-y})`}>
            <circle cx={x} cy={y} r={r} fill={col} stroke={INK} strokeWidth={Math.max(2, 4 * sc)} />
            {nums || sc > 0.6 ? <text x={x} y={y} fontSize={46 * sc} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{p.t}</text> : null}
          </g>
        );
      })}
    </g>
  );
};

/** A small table (no numbers) for lists of splits. */
const Mini: React.FC<{ cx: number; cy: number; R?: number; n?: number; pairs: Pr[]; from: number; to?: number; cut?: boolean; people?: Person[] }> = ({ cx, cy, R = 100, n = 10, pairs, from, to, cut, people = [] }) => (
  <TableG n={n} cx={cx} cy={cy} R={R} cr={R * 0.165} nums={false} start={from} end={to ?? INF} pairs={mp(pairs, from, undefined, cut ? { cut: true } : {})} people={people} />
);

/** Arcs between across pairs, outside the chairs. */
const ArcHi: React.FC<{ sets: { c: number[]; color: string; label: string }[]; from: number; to?: number; stag?: number }> = ({ sets, from, to = INF, stag = 14 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {sets.map((s, i) => {
        const st = from + i * stag;
        if (f < st || f >= to) return null;
        const a0 = angOf(s.c[0], 10) - (13 * Math.PI) / 180, a1 = angOf(s.c[s.c.length - 1], 10) + (13 * Math.PI) / 180;
        const Ra = 372;
        const P = (a: number, rr: number) => [CX + rr * Math.cos(a), CY + rr * Math.sin(a)];
        const [x1, y1] = P(a0, Ra), [x2, y2] = P(a1, Ra);
        const [lx, ly] = P((a0 + a1) / 2, 436);
        const o = ease(f, st, 10) * (1 - ease(f, to - 7, 7));
        return (
          <g key={i} opacity={o}>
            <path d={`M${x1} ${y1} A${Ra} ${Ra} 0 0 1 ${x2} ${y2}`} fill="none" stroke={s.color} strokeWidth={16} strokeLinecap="round" />
            <text x={lx} y={ly} fontSize={50} fontWeight={900} fill={s.color} textAnchor="middle" dominantBaseline="central">{s.label}</text>
          </g>
        );
      })}
    </g>
  );
};
const ARC_C = ['#f59e0b', '#3b82f6', '#ec4899', '#14b8a6'];

// ---------- right-panel tally ----------
const Tally: React.FC<{ x?: number; y?: number; cols?: number; colW?: number; vals: number[]; starts: number[]; start?: number; end?: number; red?: number[]; cross?: { col: number; from: number; to?: number }[]; hl?: Record<number, number> }> = ({
  x = 1000, y = 130, cols = 6, colW = 118, vals, starts, start = DONE, end = INF, red = [], cross = [], hl = {},
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const labW = 150;
  return (
    <g opacity={o}>
      <text x={x} y={y - 22} fontSize={40} fontWeight={800} fill={MUTE}>across pairs</text>
      <text x={x} y={y + 128} fontSize={40} fontWeight={800} fill={MUTE}>splits</text>
      {Array.from({ length: cols }, (_, j) => {
        const cx0 = x + labW + j * colW;
        const sj = starts[j];
        const shown = f >= sj;
        const pp = shown ? Math.min(1.15, pop(f, sj)) : 0;
        const ph = hl[j] !== undefined ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hl[j]) / 30))) : 0;
        const isRed = red.includes(j);
        const cr_ = cross.find((c) => c.col === j && f >= c.from && f < (c.to ?? INF));
        return (
          <g key={j}>
            <rect x={cx0 + 4} y={y} width={colW - 8} height={70} rx={16} fill="#fff" stroke="#cfd4e2" strokeWidth={4} />
            <text x={cx0 + colW / 2} y={y + 37} fontSize={52} fontWeight={900} fill={PUR} textAnchor="middle" dominantBaseline="central">{j}</text>
            <rect x={cx0 + 4} y={y + 80} width={colW - 8} height={96} rx={16} fill={shown ? (isRed ? '#fdecec' : '#e8f9f1') : '#fff'} stroke={ph > 0.02 ? PUR : shown ? (isRed ? RED : GRN) : '#cfd4e2'} strokeWidth={4 + ph * 4} strokeDasharray={shown ? undefined : '8 8'} />
            {shown && <text x={cx0 + colW / 2} y={y + 130} fontSize={68} fontWeight={900} fill={isRed ? RED : GRN} textAnchor="middle" dominantBaseline="central" transform={`translate(${cx0 + colW / 2} ${y + 130}) scale(${pp}) translate(${-(cx0 + colW / 2)} ${-(y + 130)})`}>{vals[j]}</text>}
            {cr_ && <XMark x={cx0 + colW / 2} y={y + 128} r={44} start={cr_.from} end={cr_.to} />}
          </g>
        );
      })}
    </g>
  );
};
const T6 = [2, 5, 0, 5, 0, 1];

// ---------- choices + question card ----------
const CHS = ['156', '192', '288', '312', '4992'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; size?: number; starts?: number[]; greenAt?: number; reds?: [number, number, number][]; end?: number; gap?: number }> = ({
  x, y, w, size = 46, starts = [DONE, DONE, DONE, DONE, DONE], greenAt = INF, reds = [], end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, opacity: 1 - ease(f, end - 7, 7) }}>
      {CHS.map((c, i) => {
        const green = i === 3 && f >= greenAt;
        const red = reds.some(([k, a, b]) => k === i && f >= a && f < b);
        const gp = green ? 1 + 0.14 * Math.sin(Math.PI * Math.min(1, (f - greenAt) / 20)) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : INK, border: `4px solid ${green ? OK : red ? RED : 'transparent'}`, borderRadius: 18, padding: '4px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.12, gp)})`, ...fadeUp(f, starts[i], 8), ...(green || red ? { transform: `scale(${Math.min(1.12, gp)})` } : {}) }}>
            <span style={{ color: green || red ? '#fff' : PUR, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? <span style={{ marginLeft: 10 }}>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[] }> = ({ x = 60, y = 140, w, sz = 44, m = [INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.34, ...fadeUp(f, 0, 8) }}>
      Five married couples sit at a round table with 10 equally spaced chairs. Men and women alternate, and {mk(m[0], 'everyone sits next to their partner or directly across')}. Rotations count as the same seating. {mk(m[1], 'How many seatings?')}
    </div>
  );
};

// ---------- ladders (2 x 4) for solution 2 ----------
const LAD_TOP = [2, 3, 4, 5];
const LAD_BOT = [7, 8, 9, 10];
const LadderG: React.FC<{ x: number; y: number; gap: number; row: number; r: number; pairs: Pr[]; from: number; to?: number; nums?: boolean }> = ({ x, y, gap, row, r, pairs, from, to = INF, nums = true }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 8) * (1 - ease(f, to - 7, 7));
  const pt = (k: number): [number, number] => {
    const ti = LAD_TOP.indexOf(k);
    return ti >= 0 ? [x + ti * gap, y] : [x + LAD_BOT.indexOf(k) * gap, y + row];
  };
  const sc = r / 38;
  return (
    <g opacity={o}>
      {pairs.map(([a, b], i) => {
        const [x1, y1] = pt(a), [x2, y2] = pt(b);
        const horiz = y1 === y2;
        return horiz ? (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GRN} strokeWidth={2 * r + 18 * sc} strokeLinecap="round" opacity={0.45} />
        ) : (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={PUR} strokeWidth={Math.max(4, 9 * sc)} strokeLinecap="round" />
        );
      })}
      {[...LAD_TOP, ...LAD_BOT].map((k) => {
        const [cx_, cy_] = pt(k);
        return (
          <g key={k}>
            <circle cx={cx_} cy={cy_} r={r} fill="#fff" stroke={INK} strokeWidth={Math.max(2, 4 * sc)} />
            {nums && <text x={cx_} y={cy_} fontSize={46 * sc} fontWeight={800} fill={INK} textAnchor="middle" dominantBaseline="central">{k}</text>}
          </g>
        );
      })}
    </g>
  );
};
const LADS: Pr[][] = [
  [[2, 7], [3, 8], [4, 9], [5, 10]],
  [[2, 3], [7, 8], [4, 9], [5, 10]],
  [[2, 7], [3, 4], [8, 9], [5, 10]],
  [[2, 7], [3, 8], [4, 5], [9, 10]],
  [[2, 3], [7, 8], [4, 5], [9, 10]],
];

const Legend: React.FC<{ x: number; y: number; start: number; end?: number; t: 'M' | 'W'; name: string }> = ({ x, y, start, end = INF, t, name }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <g opacity={ease(f, start, 8)}>
      <circle cx={x + 34} cy={y + 34} r={34} fill={TEAL} stroke={INK} strokeWidth={4} />
      <text x={x + 34} y={y + 34} fontSize={36} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{t}</text>
      <text x={x + 90} y={y + 36} fontSize={50} fontWeight={800} fill={INK} dominantBaseline="central">{name}</text>
    </g>
  );
};

const Dots: React.FC<{ x: number; y: number; n: number; from: number; stag?: number; end?: number; first?: number }> = ({ x, y, n, from, stag = 10, end = INF, first = 0 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      {Array.from({ length: n }, (_, i) => {
        const s = from + i * stag;
        if (f < s) return null;
        return <circle key={i} cx={x + i * 84} cy={y} r={32} fill={TINT[i + first]} stroke={INK} strokeWidth={4} transform={`translate(${x + i * 84} ${y}) scale(${Math.min(1.12, pop(f, s))}) translate(${-(x + i * 84)} ${-y})`} />;
      })}
    </g>
  );
};

// ================= scenes =================

const MiniLabel: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = INK, children }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={color} center weight={900}>{children}</Label>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const a = wf(scene, 0, '2 couples', -6), b = wf(scene, 0, 'or 3', -4);
  return (
    <>
      <Svg>
        <TableG start={DONE} />
        <Mini cx={1190} cy={400} R={112} pairs={[[1, 6], [3, 8]]} from={a} cut />
        <Mini cx={1640} cy={400} R={112} pairs={S3} from={b} />
      </Svg>
      <MiniLabel x={1190} y={560} start={a + 6}>2 across</MiniLabel>
      <MiniLabel x={1640} y={560} start={b + 6}>3 across</MiniLabel>
      <Label x={1415} y={350} center start={b} size={84} color={MUTE} weight={900}>vs</Label>
      <Chip x={1190} y={650} center soft start={a + 14} color={PUR} size={46}>? seatings</Chip>
      <Chip x={1640} y={650} center soft start={b + 14} color={PUR} size={46}>? seatings</Chip>
      <Chip x={1415} y={760} center start={L1 + 4} color={GRN} size={64} pulse>Guess!</Chip>
      {void f}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nx = wf(scene, 2, 'next to their partner'), ac = wf(scene, 2, 'directly across');
  const L3 = at(scene, 3);
  const turn = wf(scene, 3, 'turning');
  const hm = wf(scene, 3, 'how many');
  const people: Person[] = [
    { k: 4, t: 'W', from: nx }, { k: 5, t: 'M', from: nx },
    { k: 1, t: 'M', from: ac }, { k: 6, t: 'W', from: ac },
  ];
  const aR = (210 * Math.PI) / 180, a0 = (-60 * Math.PI) / 180, r = 130;
  const ex = CX + r * Math.cos(aR), ey = CY + r * Math.sin(aR);
  const tx = -Math.sin(aR), ty = Math.cos(aR);
  const nxv = Math.cos(aR), nyv = Math.sin(aR);
  return (
    <>
      <Svg>
        <TableG start={DONE} pairs={[{ a: 4, b: 5, from: nx }, { a: 1, b: 6, from: ac }]} people={people} />
        <g opacity={ease(f, turn, 10)}>
          <path d={`M${CX + r * Math.cos(a0)} ${CY + r * Math.sin(a0)} A${r} ${r} 0 1 1 ${ex} ${ey}`} fill="none" stroke={PUR} strokeWidth={14} strokeLinecap="round" />
          <polygon points={`${ex + tx * 30},${ey + ty * 30} ${ex + nxv * 24},${ey + nyv * 24} ${ex - nxv * 24},${ey - nyv * 24}`} fill={PUR} />
        </g>
      </Svg>
      <QCard x={960} y={140} w={900} sz={42} m={[nx, hm]} />
      <Label x={CX} y={402} center start={turn + 10} size={40} color={PUR} weight={900}><span style={{ display: 'inline-block', background: '#fff', borderRadius: 18, padding: '2px 18px', lineHeight: 1.1 }}>same<br />seating</span></Label>
      <ChoiceRow x={960} y={590} w={900} size={46} starts={[wf(scene, 4, 'choice a'), wf(scene, 4, 'choice b'), wf(scene, 4, 'choice c'), wf(scene, 5, 'choice d'), wf(scene, 5, 'choice e')]} />
      {void L3}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sbs = wf(scene, 0, 'side by side'), sa = wf(scene, 0, 'straight across');
  const t10 = wf(scene, 1, 'all 10 turns'), one = wf(scene, 1, 'just one');
  const P: Person[] = [{ k: 4, t: 'W', from: DONE }, { k: 5, t: 'M', from: DONE }, { k: 1, t: 'M', from: DONE }, { k: 6, t: 'W', from: DONE }];
  const PR: Person[] = [{ k: 5, t: 'W', from: t10 }, { k: 6, t: 'M', from: t10 }, { k: 2, t: 'M', from: t10 }, { k: 7, t: 'W', from: t10 }];
  const turned = f >= t10;
  const pl = (s: number) => 1 + 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 30)));
  return (
    <>
      <Svg>
        <g opacity={turned ? 0 : 1}>
          <TableG start={DONE} pairs={[{ a: 4, b: 5, from: DONE }, { a: 1, b: 6, from: DONE }]} people={P} />
        </g>
        {turned && <TableG start={t10 - 1} pairs={[{ a: 5, b: 6, from: t10, cut: true }, { a: 2, b: 7, from: t10, cut: true }]} people={PR} />}
        {turned && <TableG start={t10} chairs={false} discOn={false} pairs={[{ a: 4, b: 5, from: t10, ghost: true, cut: true }, { a: 1, b: 6, from: t10, ghost: true, cut: true }]} people={P.map((p) => ({ ...p, ghost: true, from: t10 }))} />}
      </Svg>
      <Chip x={1000} y={200} start={sbs} color={GRN} size={60}><span style={{ transform: `scale(${pl(sbs)})` }}>next to</span></Chip>
      <Chip x={1000} y={330} start={sa} color={PUR} size={60}><span style={{ transform: `scale(${pl(sa)})` }}>across</span></Chip>
      <Label x={1000} y={520} start={t10} size={70} color={PUR} weight={900}>10 turns → 1 seating</Label>
      <Label x={1000} y={620} start={one} size={48} color={MUTE} weight={700}>one step = 36°</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1100} sz={44} />
    <ChoiceRow x={60} y={570} w={1100} size={48} />
    <Countdown scene={scene} seconds={5} x={1550} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Split: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L4 = at(scene, 4), L5 = at(scene, 5);
  const sa = wf(scene, 3, 'joins chair 2'), sb = wf(scene, 3, 'or chair 10'), two = wf(scene, 3, '2 splits');
  const rowsT = wf(scene, 4, 'rows of 4');
  const eachRow = wf(scene, 5, 'each row pairs');
  const t1 = wf(scene, 5, 'across pairs to pick'), t4 = wf(scene, 5, 'so 5 splits', -6);
  const hop = [eachRow, t1, t1 + Math.round((t4 - t1) / 3), t1 + Math.round(((t4 - t1) * 2) / 3), t4];
  const rows = [2, 3, 4, 5], rows2 = [7, 8, 9, 10];
  const rowRings: RingSpec[] = [
    ...rows.map((k) => ({ k, color: '#3b82f6', fill: 'rgba(59,130,246,0.14)', from: rowsT - 20, to: eachRow })),
    ...rows2.map((k) => ({ k, color: '#f59e0b', fill: 'rgba(245,158,11,0.16)', from: rowsT - 20, to: eachRow })),
  ];
  const pairs: PairSpec[] = [
    ...mp(K0A, sa, sb - 2, { cut: true }),
    ...mp(K0B, sb, L4 - 4, { cut: true }),
    { a: 1, b: 6, from: L4 + 10, to: eachRow },
    ...hop.flatMap((t, j) => [
      ...mp(k1(j + 1), t, j < 4 ? hop[j + 1] : undefined, { cut: true }),
      ...Array.from({ length: j }, (_, i) => ({ a: i + 1, b: i + 6, from: t, to: j < 4 ? hop[j + 1] : undefined, ghost: true, dash: true, cut: true })),
    ]),
  ];
  // the first stage's lone across line (1-6) stays through the hop stage 0 via mp above
  const f = useCurrentFrame();
  const cnt = hop.filter((t) => f >= t).length;
  return (
    <>
      <Svg>
        <TableG start={DONE} pairs={[{ a: 1, b: 2, from: wf(scene, 1, 'neighbors'), to: L2 }, { a: 1, b: 6, from: wf(scene, 1, 'straight across'), to: L2 }, ...pairs]} rings={rowRings} />
        <Mini cx={1230} cy={540} R={108} pairs={K0A} from={sa} to={L4 - 4} cut />
        <Mini cx={1640} cy={540} R={108} pairs={K0B} from={sb} to={L4 - 4} cut />
        <Tally vals={T6} starts={[two, hop[4], INF, INF, INF, INF]} start={L2} hl={{ 0: two, 1: hop[4] }} />
        {void 0}
      </Svg>
      <Label x={1000} y={150} start={0} end={L2 - 4} size={60} color={PUR} weight={900}>Step 1: split the chairs</Label>
      <Chip x={1000} y={300} start={wf(scene, 1, 'neighbors')} end={L2 - 4} color={GRN} size={54}>neighbors</Chip>
      <Chip x={1000} y={410} start={wf(scene, 1, 'straight across')} end={L2 - 4} color={PUR} size={54}>straight across</Chip>
      <Label x={1230} y={340} center start={sa + 8} end={L4 - 4} size={44} color={MUTE} weight={800}>2 splits</Label>
      <Label x={656} y={425} center start={rowsT} end={eachRow} size={36} color="#3b82f6" weight={900}>row of 4</Label>
      <Label x={464} y={425} center start={rowsT + 6} end={eachRow} size={36} color="#d97706" weight={900}>row of 4</Label>
      <Label x={1000} y={400} start={eachRow} size={54} color={GRN} weight={900}>each row: 1 way</Label>
      {f >= hop[0] && <Chip key={cnt} x={1000} y={520} start={hop[Math.max(0, cnt - 1)]} color={PUR} size={84}>×{Math.max(1, cnt)}</Chip>}
      {/* the counter chip restarts its pop on each hop via its own key */}
    </>
  );
};

const Parity: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7), L8 = at(scene, 8);
  const imp = wf(scene, 4, 'impossible'), s5 = wf(scene, 5, '5 spots');
  const ar = wf(scene, 1, 'arcs');
  const arcSets = [
    { c: [2], color: ARC_C[0], label: '1' }, { c: [4, 5], color: ARC_C[1], label: '2' },
    { c: [7], color: ARC_C[2], label: '1' }, { c: [9, 10], color: ARC_C[3], label: '2' },
  ];
  const pairs: PairSpec[] = [
    { a: 1, b: 6, from: 6, to: L5 }, { a: 3, b: 8, from: 14, to: L5 },
    ...mp(S3, L5, L7, { cut: true }),
    ...[{ a: 1, b: 6 }, { a: 2, b: 7 }, { a: 3, b: 8 }, { a: 4, b: 9 }].map((p) => ({ ...p, from: L7, to: L8 })),
    { a: 5, b: 10, from: wf(scene, 7, "really all 5"), to: L8, dash: true },
    ...K5.map((p, i) => ({ a: p[0], b: p[1], from: L8 + i * 6 })),
  ];
  const glowR: RingSpec[] = [5, 10].map((k) => ({ k, color: '#f59e0b', fill: 'rgba(245,158,11,0.25)', from: wf(scene, 7, 'face each other', -10), to: L8 }));
  const stuck: RingSpec[] = [{ k: 2, color: RED, fill: '#fdecec', num: RED, from: wf(scene, 3, 'in 2 arcs'), to: L5 }];
  const m5 = [0, 1, 2, 3, 4].map((i) => wf(scene, 5, 'neighbor pair') + i * 22);
  const beat = wf(scene, 6, 'beats');
  return (
    <>
      <Svg>
        <TableG start={DONE} pairs={pairs} rings={[...stuck, ...glowR]} />
        <ArcHi sets={arcSets} from={ar} to={L5} />
        <Tally vals={T6} starts={[DONE, DONE, imp, wf(scene, 5, 'so 5 splits'), wf(scene, 7, "really all 5", 8), wf(scene, 8, 'all 5 across')]} red={[2, 4]} hl={{ 2: imp, 3: wf(scene, 5, 'so 5 splits'), 5: wf(scene, 8, 'all 5 across') }} />
        {[0, 1, 2, 3, 4].map((i) => (
          <Mini key={i} cx={1090 + i * 172} cy={580} R={64} pairs={k3(i + 1)} from={m5[i]} to={L6 - 4} cut />
        ))}
        <Mini cx={1240} cy={590} R={110} pairs={[[1, 6], [3, 8]]} from={beat - 30} to={L7 - 4} cut />
        <Mini cx={1640} cy={590} R={110} pairs={S3} from={beat - 22} to={L7 - 4} cut />
        <XMark x={1240} y={590} r={70} start={beat + 8} end={L7 - 4} w={16} />
      </Svg>
      <Label x={1000} y={400} start={ar + 4} end={L3} size={50} w={860} color={INK} weight={800}>arc chairs pair with neighbors only</Label>
      <Card x={1000} y={500} w={860} h={140} start={L2} end={L5 - 4} color={GRN} />
      <Label x={1430} y={525} center start={L2 + 6} end={L5 - 4} size={60} weight={800}>every arc: <b style={{ color: GRN, fontWeight: 900 }}>EVEN</b> chairs</Label>
      <Label x={1000} y={690} start={wf(scene, 3, '3 free chairs')} end={L5 - 4} size={54} w={860}>free chairs on one half: <span style={{ color: ARC_C[0] }}>2</span> | <span style={{ color: ARC_C[1] }}>4 5</span></Label>
      <Label x={1000} y={760} start={wf(scene, 3, 'in 2 arcs')} end={L4 + 30} size={52} color={RED} weight={900}>chair 2 has no partner!</Label>
      <Label x={1000} y={770} start={L4 + 30} end={L5 - 4} size={52} color={RED} weight={900}>3 = odd + even ✗</Label>
      <Label x={1000} y={410} start={m5[0] - 10} end={L6 - 4} size={48} color={GRN} weight={900} w={860}>free pair hops: 5 spots</Label>
      <Label x={1240} y={350} center start={beat - 30} end={L7 - 4} size={50} color={RED} weight={900}>2 across: 0</Label>
      <Label x={1640} y={350} center start={beat - 22} end={L7 - 4} size={50} color={OK} weight={900}>3 across: 5 ✓</Label>
      <Confetti x={1640} y={590} start={beat + 20} seed={4} />
      <Label x={1000} y={400} start={wf(scene, 7, 'face each other', -4)} end={L8} size={50} color={PUR} weight={900} w={860}>4 across forces a 5th: 5–10</Label>
      <EqRow x={1000} y={560} parts={[[T`2+5+5+1`, wf(scene, 8, 'total')], [T`=13`, wf(scene, 8, '= 13', -4)]]} lastColor={OK} size={64} beat={wf(scene, 8, '= 13', -4)} />
      {void f}{void L1}
    </>
  );
};

const People: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const odd = wf(scene, 1, 'odd chairs'), even = wf(scene, 1, 'even ones'), alt = wf(scene, 1, 'alternating');
  const coup = wf(scene, 2, '5 couples');
  const s0 = wf(scene, 4, 'shows up 10', 10), s1 = wf(scene, 4, 'so ÷ 10', -10);
  const steps = Array.from({ length: 10 }, (_, j) => s0 + j * Math.round((s1 - s0) / 10));
  const f = useCurrentFrame();
  const rotating = f >= steps[0];
  const j = rotating ? steps.filter((t) => f >= t).length - 1 : 0;
  const flip = (t: 'M' | 'W'): 'M' | 'W' => (t === 'M' ? 'W' : 'M');
  const idx = (k: number) => S3.findIndex(([a, b]) => a === k || b === k);
  const base = S3.flatMap(([a, b]) => [a, b]).map((k) => ({ k, t: (k % 2 === 1 ? 'M' : 'W') as 'M' | 'W' }));
  const people: Person[] = rotating
    ? base.map((p) => ({ k: m10(p.k + j), t: flip(p.t), tint: TINT[idx(p.k)], tintFrom: DONE, from: DONE }))
    : [
        ...base.map((p) => ({ k: p.k, t: p.t, from: odd, to: even })),
        ...base.map((p) => ({ k: p.k, t: flip(p.t), tint: TINT[idx(p.k)], tintFrom: coup + idx(p.k) * 10, from: even })),
      ];
  const pairs = rotating ? mp(rotP(S3, j), DONE, undefined, { cut: true }) : mp(S3, 6, undefined, { cut: true });
  const rows = ['1 & 6', '7 & 2', '3 & 8', '5 & 4', '9 & 10'];
  return (
    <>
      <Svg>
        <TableG start={DONE} pairs={pairs} people={people} glow={alt} />
        <Tally vals={T6} starts={[DONE, DONE, DONE, DONE, DONE, DONE]} start={DONE} y={130} />
        <Dots x={1034} y={420} n={5} from={coup} end={L3 - 4} />
      </Svg>
      {rows.map((t, i) => (
        <Label key={i} x={1000} y={380 + i * 62} start={12 + i * 20} end={L1 - 6} size={50} weight={800}>
          chairs {t}: <span style={{ color: PUR }}>odd + even</span>
        </Label>
      ))}
      <Chip x={1000} y={380} start={odd} end={L2 - 4} color={PUR} size={54}>men on odd chairs</Chip>
      <Chip x={1000} y={490} start={even} end={L2 - 4} color={PUR} size={54}>or men on even</Chip>
      <Chip x={1000} y={600} start={wf(scene, 1, '2 ways')} end={L2 - 4} color={GRN} size={76}>× 2</Chip>
      <EqRow x={1000} y={470} parts={[[T`5! = 120`, wf(scene, 2, '5! = 120')]]} end={L3 - 4} size={72} />
      <EqRow x={1000} y={380} parts={[[T`13`, L3 + 4], [T`\times 2`, fr(scene, 3, 0.25)], [T`\times 120`, fr(scene, 3, 0.5)], [T`= 3120`, fr(scene, 3, 0.75)]]} size={64} />
      <EqRow x={1000} y={490} parts={[[T`3120 \div 10`, s1], [T`= 312`, wf(scene, 5, '312')]]} lastColor={OK} size={64} />
      {rotating && f < L5 && <Chip key={j} x={1000} y={620} start={steps[Math.max(0, j)]} color={PUR} size={64}>turn ×{Math.min(10, j + 1)}</Chip>}
      <ChoiceRow x={980} y={740} w={920} size={38} starts={[L5, L5, L5, L5, L5]} greenAt={lineEnd(scene, 5)} gap={10} />
      <Badge x={1700} y={600} start={lineEnd(scene, 5)} text="312" />
      <Confetti x={1700} y={600} start={lineEnd(scene, 5)} seed={7} />
      <Chime start={lineEnd(scene, 5)} />
      {void L4}
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7), L8 = at(scene, 8), L9 = at(scene, 9);
  const c6 = wf(scene, 2, 'chair 6'), c2 = wf(scene, 2, 'chair 2'), c10 = wf(scene, 2, 'chair 10');
  const lad = wf(scene, 3, 'ladder');
  const next = wf(scene, 5, 'right next door'), mirror = wf(scene, 6, 'mirror');
  const f = useCurrentFrame();
  const mr = f >= mirror;
  const mini = (arr: Pr[][], t0: number, to: number) => arr.map((s, i) => <Mini key={`${t0}-${i}`} cx={1115 + i * 215} cy={480} R={80} pairs={s} from={t0 + i * 14} to={to} cut />);
  const oddGhost: Person[] = [3, 5, 7, 9].map((k) => ({ k, t: 'M' as const, from: L1 + 18 + k, to: L2, ghost: true }));
  const mr6: Person[] = [{ k: 1, t: 'M', tint: TEAL, from: 6 }, { k: 6, t: 'W', tint: TEAL, from: lad - 40, to: L5 }];
  const mr2: Person[] = [{ k: 2, t: 'W', tint: TEAL, from: next, to: mirror }];
  const mr10: Person[] = [{ k: 10, t: 'W', tint: TEAL, from: mirror, to: L7 }];
  const ghosts: Person[] = [2, 10, 6].map((k, i) => ({ k, t: 'W' as const, tint: TEAL, from: [c2, c10, c6][i] + 4, to: L3, ghost: true }));
  const pairsA: PairSpec[] = [
    { a: 1, b: 6, from: lad - 40, to: L5 },
    { a: 1, b: 2, from: next, to: mirror },
    { a: 10, b: 1, from: mirror, to: L7 },
  ];
  const arrow = (k: number, t: number) => {
    const [x1, y1] = [CX + 300 * Math.cos(angOf(1, 10)), CY + 300 * Math.sin(angOf(1, 10))];
    const [x2, y2] = [CX + 300 * Math.cos(angOf(k, 10)), CY + 300 * Math.sin(angOf(k, 10))];
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;
    const sx = x1 + ux * 56, sy = y1 + uy * 56, ex = x2 - ux * 58, ey = y2 - uy * 58;
    const p = ease(f, t, 12);
    if (f < t || f >= L3) return null;
    return (
      <g key={k} opacity={p * (1 - ease(f, L3 - 7, 7))}>
        <line x1={sx} y1={sy} x2={sx + (ex - sx) * p} y2={sy + (ey - sy) * p} stroke={TEAL} strokeWidth={8} strokeLinecap="round" />
        <polygon points={`${ex},${ey} ${ex - ux * 30 - uy * 16},${ey - uy * 30 + ux * 16} ${ex - ux * 30 + uy * 16},${ey - uy * 30 - ux * 16}`} fill={TEAL} />
      </g>
    );
  };
  const s3p: Person[] = couples(S3, wf(scene, 7, 'other 4 couples'), undefined, true).map((p, i) => ({ ...p, tintFrom: wf(scene, 7, 'other 4 couples') + (S3.findIndex(([a, b]) => a === p.k || b === p.k)) * 12 }));
  const seat = f >= L7;
  return (
    <>
      <Svg>
        <TableG start={DONE} pairs={seat ? [...mp(S3, L7, undefined, { cut: true }), ...[]] : pairsA}
          people={seat ? s3p : [...mr6, ...mr2, ...mr10, ...oddGhost, ...ghosts]} />
        <g opacity={ease(f, 8, 10) * (1 - ease(f, L1 - 7, 7))}>
          <circle cx={630} cy={118} r={13} fill={INK} />
          <line x1={630} y1={118} x2={602} y2={142} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
        <g opacity={ease(f, L1 + 10, 10) * (1 - ease(f, L2 - 7, 7))}>
          <rect x={1006} y={346} width={44} height={34} rx={6} fill={INK} />
          <path d="M1014 346 V334 A14 14 0 0 1 1042 334 V346" fill="none" stroke={INK} strokeWidth={7} />
        </g>
        {arrow(2, c2 + 2)}{arrow(10, c10 + 2)}{arrow(6, c6 + 2)}
        <Legend x={1000} y={150} start={6} t="M" name="Mr. Adams" />
        <Legend x={1000} y={240} start={c2 - 10} end={L9} t="W" name="Mrs. Adams" />
        <LadderG x={1085} y={440} gap={150} row={170} r={40} pairs={LADS[0]} from={lad} to={L4} />
        {LADS.map((p, i) => (
          <LadderG key={i} x={1040 + (i % 3) * 290} y={400 + Math.floor(i / 3) * 190} gap={70} row={82} r={22} pairs={p} from={wf(scene, 4, 'draw them all') + i * 20} to={L5} nums={false} />
        ))}
        {mini(M5, wf(scene, 5, 'in 4 ways', -40), mirror - 2)}{mini(M5.map(mir), mirror + 2, L7 - 4)}
      </Svg>
      <Label x={620} y={62} start={4} end={L7} size={50} color={TEAL} weight={900}>Mr. Adams</Label>
      <Label x={625} y={760} start={c6} end={L3 + 60} size={48} color={TEAL} weight={900}>Mrs. Adams?</Label>
      <Label x={1070} y={340} start={L1 + 10} end={L2} size={52} weight={800} w={800}>no turning: men on odd chairs</Label>
      <Label x={1000} y={330} start={lad + 6} end={L4} size={46} color={MUTE} weight={800}>chairs 2–5 above 7–10</Label>
      <Label x={1000} y={730} start={wf(scene, 4, 'in 5 ways')} end={L5} size={70} color={GRN} weight={900}>5 ways</Label>
      <Label x={1000} y={640} start={wf(scene, 5, 'in 4 ways')} end={mirror} size={80} color={GRN} weight={900}>4 ways</Label>
      <Label x={1000} y={640} start={mirror + 20} end={L7} size={80} color={GRN} weight={900}>4 more</Label>
      {mr && f < L7 && <Label x={1000} y={320} start={mirror} end={L7} size={46} color={MUTE} weight={800}>mirror image</Label>}
      <EqRow x={1000} y={780} parts={[[T`5+4+4=13`, wf(scene, 6, '5 + 4 + 4')]]} lastColor={OK} size={64} end={L7} />
      <Svg><Dots x={1034} y={420} n={4} first={1} from={wf(scene, 7, 'other 4 couples')} end={L9} /></Svg>
      <EqRow x={1000} y={480} parts={[[T`4! = 24`, wf(scene, 7, '4! = 24')]]} size={72} end={L9} />
      <EqRow x={1000} y={620} parts={[[T`13 \times 24 = 312`, wf(scene, 8, '13 × 24')]]} lastColor={OK} size={72} end={L9} />
      <Badge x={1700} y={680} start={lineEnd(scene, 8)} text="312" end={L9} />
      <Chime start={lineEnd(scene, 8)} />
      <Card x={1000} y={300} w={860} h={330} start={L9} color={PUR} />
      <Label x={1040} y={330} start={L9 + 6} size={60} color={PUR} weight={900}>Pin one person</Label>
      <Label x={1040} y={420} start={wf(scene, 9, 'pick this way') + 20} size={46} w={780} weight={700}>Turns and the odd-or-even choice are handled for you.</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const swapAlone = wf(scene, 4, 'swapping alone'), twoMen = wf(scene, 4, '2 men side by side'), fullSwap = wf(scene, 4, 'only a full swap');
  const base = S3.flatMap(([a, b]) => [a, b].map((k) => ({ k, t: (k % 2 === 1 ? 'M' : 'W') as 'M' | 'W' })));
  const alone: Person[] = base.map((p) => (p.k === 5 ? { k: 4, t: 'M' as const } : p.k === 4 ? { k: 5, t: 'W' as const } : p)).map((p) => ({ ...p, from: swapAlone, to: fullSwap }));
  const first: Person[] = base.map((p) => ({ ...p, from: 8, to: swapAlone }));
  const full: Person[] = base.map((p) => ({ k: p.k, t: (p.t === 'M' ? 'W' : 'M') as 'M' | 'W', from: fullSwap }));
  const evenMen: Person[] = S3.flatMap(([a, b]) => [a, b].map((k) => ({ k, t: (k % 2 === 0 ? 'M' : 'W') as 'M' | 'W', from: L[0] + 10 })));
  return (
    <>
      <ChoiceRow x={980} y={130} w={920} size={38} gap={8} end={L[4]} reds={[[0, L[0] + 4, L[1]], [1, L[1] + 4, L[2]], [2, L[2] + 4, L[3]], [4, L[3] + 4, L[4]]]} />
      <Svg>
        <Tally vals={T6} starts={[DONE, DONE, DONE, DONE, DONE, DONE]} start={L[1] + 4} end={L[3] - 4} y={330}
          cross={[{ col: 3, from: L[1] + 30, to: L[2] }, { col: 5, from: L[2] + 30, to: L[3] }]} />
        <Mini cx={1420} cy={620} R={140} pairs={S3} from={L[0] + 10} to={L[1] - 4} people={evenMen} cut />
        <XMark x={1420} y={620} r={120} start={L[0] + 40} end={L[1] - 4} w={18} />
        <TableG start={L[4]} end={L[5] - 4} pairs={mp(S3, L[4] + 4, undefined, { cut: true })} people={[...first, ...alone, ...full]}
          rings={[3, 4].map((k) => ({ k, color: RED, fill: '#fdecec', from: twoMen, to: fullSwap }))} />
      </Svg>
      <EqRow x={60} y={200} parts={[[T`13 \times 120 \div 10 = 156`, L[0] + 20]]} size={64} lastColor={RED} end={L[1] - 4} />
      <Label x={60} y={310} start={L[0] + 40} end={L[1] - 4} size={52} color={RED} weight={800} w={860}>forgot ×2: the men on even chairs</Label>
      <Label x={1420} y={400} center start={L[0] + 50} end={L[1] - 4} size={44} color={MUTE} weight={800}>men on even: skipped</Label>
      <EqRow x={60} y={200} parts={[[T`2+5+1=8`, wf(scene, 1, '8 splits', -20)]]} size={64} end={L[2] - 4} lastColor={RED} />
      <EqRow x={60} y={330} parts={[[T`8 \times 2 \times 120 \div 10 = 192`, wf(scene, 1, '8 splits')]]} size={60} end={L[2] - 4} lastColor={RED} />
      <EqRow x={60} y={200} parts={[[T`2+5+5=12`, wf(scene, 2, '12 splits', -20)]]} size={64} end={L[3] - 4} lastColor={RED} />
      <EqRow x={60} y={330} parts={[[T`12 \times 2 \times 120 \div 10 = 288`, wf(scene, 2, '12 splits')]]} size={60} end={L[3] - 4} lastColor={RED} />
      <EqRow x={60} y={200} parts={[[T`13 \times 2^5 \times 120 \div 10 = 4992`, wf(scene, 3, '2⁵')]]} size={60} end={L[4] - 4} lastColor={RED} />
      <EqRow x={1000} y={330} parts={[[T`2 \times 2 \times 2 \times 2 \times 2 = 32`, wf(scene, 3, 'every couple')]]} size={56} end={L[4] - 4} />
      <Label x={1000} y={270} start={swapAlone + 10} end={fullSwap} size={52} color={RED} weight={900}>M M: two men side by side!</Label>
      <Label x={1000} y={400} start={fullSwap + 10} end={L[5] - 4} size={52} color={OK} weight={900}>✓ all swap = men on even chairs</Label>
      <Label x={1000} y={490} start={fullSwap + 24} end={L[5] - 4} size={60} color={OK} weight={900}>our × 2</Label>
      <Label x={60} y={230} start={L[5] + 6} size={170} color={RED} weight={900}>3120</Label>
      <Chip x={60} y={450} start={wf(scene, 5, 'forget to')} color={RED} size={60}>÷ 10 missing</Chip>
      <Label x={60} y={580} start={wf(scene, 5, 'not even')} size={60} color={MUTE} weight={800}>not even a choice</Label>
      {void f}
    </>
  );
};

// ---------- variant ----------
const T4 = [2, 3, 0, 1];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <TableG n={6} start={DONE} />
    </Svg>
    <Label x={1000} y={170} start={4} size={64} color={PUR} weight={900}>3 couples, 6 chairs</Label>
    <Label x={1000} y={270} start={wf(scene, 0, 'same rules')} size={54} w={860}>alternate · next to or across</Label>
    <Label x={1000} y={420} start={at(scene, 1)} size={54} w={860}>rotations count once</Label>
    <Label x={1000} y={510} start={wf(scene, 1, 'how many')} size={90} color={PUR} weight={900}>how many?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <TableG n={6} start={DONE} />
    </Svg>
    <Label x={1000} y={150} start={0} size={52} w={860}>3 couples, 6 chairs</Label>
    <Label x={1000} y={215} start={0} size={46} w={860} color={MUTE} weight={700}>alternate · next to or across</Label><Label x={1000} y={275} start={0} size={46} w={860} color={MUTE} weight={700}>rotations count once</Label>
    <Countdown scene={scene} seconds={5} x={1500} y={610} tick={TICK} />
  </>
);
const VarAns: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const z = wf(scene, 0, 'zero across'), o = wf(scene, 0, '1 across gives 3'), a3 = wf(scene, 0, 'all 3 across');
  const arcs = wf(scene, 1, 'arcs of one chair'), zero = wf(scene, 1, 'zero again');
  const colX = (j: number) => 1000 + 150 + j * 180 + 90;
  const minis = (arr: Pr[][], col: number, t0: number) => arr.map((s, i) => <Mini key={`${col}-${i}`} n={6} cx={colX(col)} cy={470 + i * 140} R={52} pairs={s} from={t0 + i * 12} to={L1 - 2} cut />);
  const hisAd = wf(scene, 4, 'his wife has 3 spots');
  const mrP: Person[] = [{ k: 1, t: 'M', tint: TEAL, from: wf(scene, 4, 'fix mr') }];
  const gh: Person[] = [2, 6, 4].map((k, i) => ({ k, t: 'W' as const, tint: TEAL, from: hisAd + i * 14, ghost: true }));
  return (
    <>
      <Svg>
        <TableG n={6} start={DONE}
          pairs={[{ a: 1, b: 4, from: L1 + 4, to: L2 }, { a: 2, b: 5, from: L1 + 12, to: L2 }]}
          rings={[3, 6].map((k) => ({ k, color: RED, fill: '#fdecec', num: RED, from: arcs, to: L2 }))}
          people={[...(L4 > 0 ? mrP : []), ...gh]} />
        <Tally x={1000} y={170} cols={4} colW={180} vals={T4} starts={[z, o, zero, a3]} red={[2]} />
        {minis(V0, 0, z + 4)}{minis(V1, 1, o + 4)}{minis([[V3]][0], 3, a3 + 4)}
      </Svg>
      <Label x={1000} y={450} start={arcs} end={L2} size={52} color={RED} weight={900} w={860}>arcs of 1 chair: odd ✗</Label>
      <EqRow x={1000} y={450} parts={[[T`6 \times 2 \times 3! = 72`, wf(scene, 2, '2 for the men')]]} size={64} end={L4 - 4} />
      <EqRow x={1000} y={570} parts={[[T`72 \div 6 = 12`, wf(scene, 3, 'the answer', -30)]]} size={64} lastColor={OK} end={L4 - 4} />
      <Badge x={1640} y={720} start={lineEnd(scene, 3)} text="12" end={L4 - 4} />
      <Chime start={lineEnd(scene, 3)} />
      <Label x={620} y={62} start={wf(scene, 4, 'fix mr')} size={46} color={TEAL} weight={900}>Mr. Adams</Label>
      <EqRow x={1000} y={450} parts={[[T`2+2+2=6`, wf(scene, 4, '2 splits each')]]} size={64} />
      <EqRow x={1000} y={570} parts={[[T`6 \times 2! = 12`, wf(scene, 4, 'then × 2!')]]} size={64} lastColor={OK} />
      {void L3}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const arcSets = [{ c: [2, 3, 4, 5], color: ARC_C[1], label: '4' }, { c: [7, 8, 9, 10], color: ARC_C[0], label: '4' }];
  return (
    <>
      <Svg>
        <TableG start={DONE} pairs={[{ a: 1, b: 6, from: L1 + 4, to: L2 }]} />
        <ArcHi sets={arcSets} from={L1 + 14} to={L2} />
      </Svg>
      <Card x={1040} y={160} w={820} h={180} start={6} end={L2} color={GRN} />
      <Label x={1080} y={190} start={wf(scene, 0, 'split the seats')} end={L2} size={52} w={740} weight={900}>1 · split the chairs into pairs</Label>
      <Card x={1040} y={380} w={820} h={180} start={wf(scene, 0, 'seat the people')} end={L2} color={PUR} />
      <Label x={1080} y={410} start={wf(scene, 0, 'seat the people') + 6} end={L2} size={52} w={740} weight={900}>2 · seat the people</Label>
      <Label x={1040} y={620} start={wf(scene, 1, 'even number')} end={L2} size={60} color={GRN} weight={900}>even arcs</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-parity': Parity,
  'sol1-people': People,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the table with a real split (1-6, 2-7, 3-8, 4-5, 9-10), men on odd chairs. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="t" style={{ color: RED }}>288?</span>]}>
    <svg width={660} height={660} viewBox="0 0 660 660">
      <TableG cx={330} cy={330} R={262} cr={56} disc={176} nums={false} start={DONE} pairs={mp(S3, DONE, undefined, { cut: true })} people={couples(S3, DONE, DONE).map((p, i) => ({ ...p, tintFrom: DONE }))} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
