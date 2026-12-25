import { staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-twelve-dots-on-circle';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const OR = C.amber;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const col = (c: string, t: string) => `\\textcolor{${c}}{${t}}`;
export const kf = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (f <= pts[i][0]) {
      const [a, va] = pts[i - 1], [b, vb] = pts[i];
      const t = (f - a) / Math.max(1, b - a);
      return va + (vb - va) * (t * t * (3 - 2 * t));
    }
  }
  return pts[pts.length - 1][1];
};

// ---------------------------------------------------------------- html helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const o = win(useCurrentFrame(), start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.15 }}>{children}</div>;
};
export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 56, color = C.ink, w = 1000, align = 'left' }) => {
  const o = win(useCurrentFrame(), start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>;
};
export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 46, solid, children }) => {
  const o = win(useCurrentFrame(), start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 800 }}>{children}</div>;
};
export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 48, children }) => {
  const o = win(useCurrentFrame(), start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};
export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const s = ease(useCurrentFrame(), start, 10);
  if (s <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

// ---------------------------------------------------------------- the question card + choices
export const CHOICES = ['6', '8', '10', '14', '28'];
export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; gap?: number; show: (i: number) => number; light?: (i: number) => number; red?: (i: number) => number; green?: number }> = ({ x, y, size = 56, w = 1000, gap = 14, show, light = () => NEVER, red = () => NEVER, green = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 12), lit = ease(f, light(i), 8), rd = ease(f, red(i), 8), gr = i === 3 ? ease(f, green, 10) : 0;
        const cc = gr > 0 ? C.green : rd > 0 ? C.red : C.violet;
        const on = Math.max(lit, rd, gr);
        return (
          <div key={i} style={{ opacity: (0.5 + 0.5 * on) * o, transform: `scale(${1 + 0.05 * on})`, background: gr > 0 ? 'rgba(33,196,93,0.14)' : rd > 0 ? 'rgba(239,67,67,0.1)' : '#fff', border: `5px solid ${on > 0 ? cc : C.line}`, borderRadius: 22, padding: '8px 22px', display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{ color: on > 0 ? cc : C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};
const Hl: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => (
  <span style={{ backgroundImage: 'linear-gradient(rgba(245,159,10,0.45), rgba(245,159,10,0.45))', backgroundRepeat: 'no-repeat', backgroundSize: `${t * 100}% 100%` }}>{children}</span>
);
/** The question card (full text from frame 0). hl = frames to highlight the circle, the points, the length. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; r2?: number; hl?: [number, number, number] }> = ({ x, y, w, size = 48, r2 = 25, hl = [NEVER, NEVER, NEVER] }) => {
  const f = useCurrentFrame();
  const h = hl.map((t) => ease(f, t, 22));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Chords are drawn between pairs of points with <Hl t={h[1]}>integer coordinates</Hl> on the circle{' '}
      <span style={{ whiteSpace: 'nowrap' }}><Hl t={h[0]}><Tex tex={`x^2+y^2=${r2}`} size={size + 4} /></Hl>.</span> How many of these chords have a <Hl t={h[2]}>whole-number length</Hl>?
    </div>
  );
};

// ---------------------------------------------------------------- the figure (y UP, equal scales)
export type Pt = [number, number];
export type V = { ox: number; oy: number; s: number };
export const MAIN: V = { ox: 440, oy: 440, s: 60 };
export const VAR: V = { ox: 440, oy: 440, s: 85 };
export const SMALL: V = { ox: 330, oy: 585, s: 36 };
export const sc = (v: V, p: Pt): Pt => [v.ox + p[0] * v.s, v.oy - p[1] * v.s];
// order: right, top, left, bottom, then (3,4) and (4,3) first, then the other six
export const AX: Pt[] = [[5, 0], [0, 5], [-5, 0], [0, -5]];
export const OTH: Pt[] = [[3, 4], [4, 3], [-3, 4], [-4, 3], [-4, -3], [-3, -4], [3, -4], [4, -3]];
export const PTS: Pt[] = [...AX, ...OTH];
export const VPTS: Pt[] = [[3, 1], [1, 3], [-1, 3], [-3, 1], [-3, -1], [-1, -3], [1, -3], [3, -1]];
export const d2 = (a: Pt, b: Pt) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
export const whole = (pts: Pt[]) => {
  const out: [Pt, Pt][] = [];
  pts.forEach((a, i) => pts.slice(i + 1).forEach((b) => { const l = Math.sqrt(d2(a, b)); if (Number.isInteger(l)) out.push([a, b]); }));
  return out;
};
export const lenOf = (a: Pt, b: Pt) => Math.round(Math.sqrt(d2(a, b)));

export const Board: React.FC<{ v: V; r2: number; lim?: number; o?: number; sw?: number }> = ({ v, r2, lim = 6, o = 1, sw = 6 }) => {
  const L = range(2 * lim + 1).map((i) => i - lim);
  const c = v.oy - lim * v.s, d = v.oy + lim * v.s, a = v.ox - lim * v.s, b = v.ox + lim * v.s;
  return (
    <g opacity={o}>
      {L.map((i) => <line key={'v' + i} x1={v.ox + i * v.s} y1={c} x2={v.ox + i * v.s} y2={d} stroke={i === 0 ? '#aeb4c2' : C.line} strokeWidth={i === 0 ? 3 : 2} />)}
      {L.map((i) => <line key={'h' + i} x1={a} y1={v.oy + i * v.s} x2={b} y2={v.oy + i * v.s} stroke={i === 0 ? '#aeb4c2' : C.line} strokeWidth={i === 0 ? 3 : 2} />)}
      <circle cx={v.ox} cy={v.oy} r={Math.sqrt(r2) * v.s} fill="none" stroke={C.ink} strokeWidth={sw} />
    </g>
  );
};
export const Dot: React.FC<{ v: V; p: Pt; start?: number; color?: string; r?: number; end?: number }> = ({ v, p, start = 0, color = C.ink, r = 10, end }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 8) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (e <= 0.01) return null;
  const [x, y] = sc(v, p);
  return <circle cx={x} cy={y} r={r * (0.4 + 0.6 * e)} fill={color} opacity={e} stroke="#fff" strokeWidth={2} />;
};
/** the dot we stand on: bigger, purple, with a ring */
export const Pin: React.FC<{ v: V; p: Pt; start: number; end?: number; color?: string }> = ({ v, p, start, end, color = C.violet }) => {
  const f = useCurrentFrame();
  const e = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (e <= 0.01) return null;
  const [x, y] = sc(v, p);
  return <g opacity={Math.min(1, e)}><circle cx={x} cy={y} r={26 * e} fill="none" stroke={color} strokeWidth={5} /><circle cx={x} cy={y} r={14 * e} fill={color} stroke="#fff" strokeWidth={2} /></g>;
};
export const Chord: React.FC<{ v: V; a: Pt; b: Pt; start: number; dur?: number; color?: string; w?: number; dash?: string; o?: number; end?: number }> = ({ v, a, b, start, dur = 14, color = C.primary, w = 7, dash, o = 1, end }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, dur);
  if (e <= 0.01) return null;
  const [x1, y1] = sc(v, a), [x2, y2] = sc(v, b);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * e} y2={y1 + (y2 - y1) * e} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o * (end === undefined ? 1 : 1 - ease(f, end, 8))} />;
};
export const Tx: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 50, anchor = 'middle', children }) => {
  const o = win(useCurrentFrame(), start, end);
  if (o <= 0) return null;
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={900} fill={color} opacity={o} stroke="#f6f7fb" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">{children}</text>;
};
/** label near a point, pushed away from the centre by `d` px (plus dx, dy) */
export const PLab: React.FC<{ v: V; p: Pt; start: number; end?: number; text: string; d?: number; dx?: number; dy?: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ v, p, start, end, text, d = 56, dx = 0, dy = 0, color = C.ink, size = 48, anchor = 'middle' }) => {
  const [x, y] = sc(v, p);
  const m = Math.hypot(p[0], p[1]) || 1;
  return <Tx x={x + (p[0] / m) * d + dx} y={y - (p[1] / m) * d + dy + size * 0.35} start={start} end={end} color={color} size={size} anchor={anchor}>{text}</Tx>;
};
/** length label at the middle of a chord, pushed off by (dx, dy) */
export const CLab: React.FC<{ v: V; a: Pt; b: Pt; start: number; end?: number; text: string; dx?: number; dy?: number; color?: string; size?: number }> = ({ v, a, b, start, end, text, dx = 0, dy = 0, color = C.primary, size = 56 }) => {
  const [x1, y1] = sc(v, a), [x2, y2] = sc(v, b);
  return <Tx x={(x1 + x2) / 2 + dx} y={(y1 + y2) / 2 + dy + size * 0.35} start={start} end={end} color={color} size={size}>{text}</Tx>;
};
export const Stick: React.FC<{ x1: number; y1: number; x2: number; y2: number; o?: number }> = ({ x1, y1, x2, y2, o = 1 }) => {
  const m = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / m * 14, ny = (x2 - x1) / m * 14;
  return <g opacity={o} stroke={C.violet} strokeWidth={8} strokeLinecap="round"><line x1={x1} y1={y1} x2={x2} y2={y2} /><line x1={x1 - nx} y1={y1 - ny} x2={x1 + nx} y2={y1 + ny} /><line x1={x2 - nx} y1={y2 - ny} x2={x2 + nx} y2={y2 + ny} /></g>;
};
/** squares strip 1…100 over a list of squared lengths: no match */
export const SqStrip: React.FC<{ x: number; y: number; start: number; list: number[] }> = ({ x, y, start, list }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  // box widths by digit count, so 48 px "100" fits; the whole row stays 960 wide
  const bw = (n: number) => (n < 10 ? 70 : n < 100 ? 94 : 114);
  const sq = range(10).map((i) => (i + 1) ** 2);
  const bx = (i: number) => x + sq.slice(0, i).reduce((s, n) => s + bw(n) + 8, 0);
  return (
    <g opacity={o}>
      {sq.map((n, i) => <g key={n}><rect x={bx(i)} y={y} width={bw(n)} height={70} rx={14} fill="#fff" stroke={C.violet} strokeWidth={4} /><text x={bx(i) + bw(n) / 2} y={y + 52} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.violet}>{n}</text></g>)}
      {list.map((n, i) => {
        const px = x + (list.length > 5 ? 0 : 0) + i * 110;
        return <g key={i} opacity={ease(f, start + 12 + i * 5, 8)}><rect x={px} y={y + 100} width={100} height={66} rx={14} fill="#fff" stroke={C.red} strokeWidth={4} /><text x={px + 50} y={y + 150} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.red}>{n}</text></g>;
      })}
    </g>
  );
};
