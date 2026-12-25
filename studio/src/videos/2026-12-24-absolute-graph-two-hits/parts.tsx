import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-24-absolute-graph-two-hits';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
/** Eased value through keyframes [frame, value] (the spinning line's slope). */
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));


export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- figure (ONE helper P in every scene)
export type Pt = [number, number];
export const P = (x: number, y: number): Pt => [150 + 100 * x, 792 - 56 * y];
export const GRAPH: Pt[] = [[-0.6, 10.8], [1, 6], [3, 4], [5, 6], [7, 12]];
export const VGRAPH: Pt[] = [[-0.6, 9.2], [2, 4], [6, 4], [7.2, 6.4]];
const pstr = (pts: Pt[]) => pts.map((p) => P(p[0], p[1]).join(',')).join(' ');

export const Axes: React.FC = () => {
  const [x0, y0] = P(-0.6, 12);
  const x1 = P(7.2, 0)[0], y1 = P(0, 0)[1] + 48;
  return (
    <g>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={14} fill="#fff" stroke={C.line} strokeWidth={3} />
      <line x1={x0} y1={P(0, 0)[1]} x2={x1} y2={P(0, 0)[1]} stroke={C.muted} strokeWidth={3} />
      <line x1={P(0, 0)[0]} y1={y0} x2={P(0, 0)[0]} y2={y1} stroke={C.muted} strokeWidth={3} />
      {[1, 2, 3, 4, 5, 6, 7].map((k) => <text key={k} x={P(k, 0)[0]} y={P(0, 0)[1] + 36} textAnchor="middle" fontSize={32} fontWeight={800} fill={C.muted}>{k}</text>)}
      {[2, 4, 6, 8, 10, 12].map((k) => <text key={k} x={x0 - 12} y={Math.max(P(0, k)[1] + 11, 146) /* 12: clear of the chapter pill */} textAnchor="end" fontSize={32} fontWeight={800} fill={C.muted}>{k}</text>)}
    </g>
  );
};

/** The graph, one polyline per piece; t[i] = draw progress of piece i (left to right); hi = pieces drawn thick in `hiColor`. */
export const Graph: React.FC<{ pts?: Pt[]; t?: number[]; color?: string; hi?: number[]; hiColor?: string; w?: number }> = ({ pts = GRAPH, t = [1, 1, 1, 1], color = C.primary, hi = [], hiColor = C.amber, w = 9 }) => (
  <g strokeLinecap="round">
    {pts.slice(0, -1).map((a, i) => {
      const b = pts[i + 1];
      const p = t[i] ?? 1;
      if (p <= 0) return null;
      const e = P(a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p);
      const s = P(a[0], a[1]);
      const h = hi.includes(i);
      return <line key={i} x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke={h ? hiColor : color} strokeWidth={h ? w + 5 : w} />;
    })}
  </g>
);

/** A line y = m x through the origin, clipped to the plot box. */
export const Ln: React.FC<{ m: number; color?: string; w?: number; dash?: boolean; o?: number; prog?: number; x0?: number }> = ({ m, color = C.violet, w = 8, dash, o = 1, prog = 1, x0 }) => {
  if (o <= 0 || prog <= 0) return null;
  const xs = x0 ?? (m >= 0 ? Math.max(-0.2, -0.6 / Math.max(m, 0.001)) : -0.6);
  const xe0 = m > 0 ? Math.min(7.2, 12 / m) : m === 0 ? 7.2 : Math.min(7.2, 0.6 / -m);
  const xe = xs + (xe0 - xs) * prog;
  const a = P(xs, m * xs);
  const b = P(xe, m * xe);
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '4 18' : undefined} opacity={o} />;
};
/** Where the line exits the box (for labels). */
export const exitPt = (m: number): Pt => {
  const x = m > 0 ? Math.min(7.2, 12 / m) : 7.2;
  return [x, m * x];
};

export const Dot: React.FC<{ x: number; y: number; o?: number; color?: string; r?: number; open?: boolean }> = ({ x, y, o = 1, color = C.red, r = 10, open }) => {
  if (o <= 0) return null;
  const [cx, cy] = P(x, y);
  return open
    ? <circle cx={cx} cy={cy} r={r + 3} fill="#fff" stroke={color} strokeWidth={6} opacity={o} />
    : <circle cx={cx} cy={cy} r={r * (0.4 + 0.6 * o)} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;
};

export const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; dash?: boolean; o?: number; prog?: number }> = ({ a, b, color = C.violet, w = 6, dash, o = 1, prog = 1 }) => {
  if (o <= 0) return null;
  const s = P(a[0], a[1]);
  const e = P(a[0] + (b[0] - a[0]) * prog, a[1] + (b[1] - a[1]) * prog);
  return <line x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '10 12' : undefined} opacity={o} />;
};

/** Label placed at a plot point. */
export const PL: React.FC<{ at: Pt; dx?: number; dy?: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; children: React.ReactNode }> = ({ at: p, dx = 0, dy = 0, start, end, color = C.ink, size = 44, w = 300, align = 'left', children }) => {
  const [x, y] = P(p[0], p[1]);
  return <Lbl x={x + dx} y={y + dy} start={start} end={end} color={color} size={size} w={w} align={align}>{children}</Lbl>;
};

// ---------------------------------------------------------------- m number line (right panel)
export const MLine: React.FC<{ x0: number; x1: number; y: number; max?: number; ticks?: number[]; children?: React.ReactNode }> = ({ x0, x1, y, max = 4, ticks = [0, 1, 2, 3, 4], children }) => {
  const mx = (m: number) => x0 + ((x1 - x0) * m) / max;
  return (
    <g>
      <line x1={x0 - 20} y1={y} x2={x1 + 30} y2={y} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
      {ticks.map((k) => (
        <g key={k}>
          <line x1={mx(k)} y1={y - 10} x2={mx(k)} y2={y + 10} stroke={C.muted} strokeWidth={4} />
          <text x={mx(k)} y={y + 52} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.muted}>{k}</text>
        </g>
      ))}
      {children}
    </g>
  );
};

export const CHOICES = ['\\dfrac45', '\\dfrac32', '\\dfrac53', '\\dfrac95', '\\dfrac94'];
export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; gap?: number; show?: number; light?: (i: number) => number; markD?: number; dim?: boolean }> = ({ x, y, size = 52, w = 960, gap = 16, show = 0, light = () => NEVER, markD = NEVER, dim = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, opacity: ease(f, show, 10) }}>
      {CHOICES.map((c, i) => {
        const lit = ease(f, light(i), 8);
        const mk = i === 3 ? ease(f, markD, 10) : 0;
        const col = mk > 0 ? C.green : C.violet;
        return (
          <div key={i} style={{ opacity: dim ? 0.55 + 0.45 * Math.max(lit, mk) : 1, transform: `scale(${1 + 0.05 * Math.max(lit, mk)})`, background: mk > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${lit > 0 || mk > 0 ? col : C.line}`, borderRadius: 20, padding: '6px 22px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: lit > 0 || mk > 0 ? col : C.muted, fontSize: 40, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** The question card (right panel). */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; tight?: boolean; marks?: number[] }> = ({ x, y, w, size = 46, tight, marks = [NEVER, NEVER, NEVER] }) => {
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>Graph: <Mark on={marks[0]}><Tex tex={'y=|x-1|+|x-3|+|x-5|'} size={size} /></Mark></div>
      <div style={{ display: tight ? 'inline' : 'block' }}>The line <Tex tex="y=mx" size={size} /> meets it in <Mark on={marks[1]}>exactly two points exactly when <Tex tex="a<m<b" size={size} /></Mark>. </div>
      <div style={{ display: tight ? 'inline' : 'block' }}>What is <Mark on={marks[2]}><Tex tex="b-a" size={size} /></Mark>?</div>
    </div>
  );
};

/** Zoom inset on the corner (5, 6): the main plot enlarged 2.5x (250 x 140 px per unit), clipped to its box. The line has slope m, `off` units above the corner; red marks = the gaps. */
export const Inset: React.FC<{ cx: number; cy: number; m: number; off?: number; o?: number }> = ({ cx, cy, m, off = 0, o = 1 }) => {
  if (o <= 0) return null;
  const pt = (dx: number, dy: number) => ({ x: cx + 250 * dx, y: cy - 140 * dy });
  const line = (dx1: number, dy1: number, dx2: number, dy2: number) => { const a = pt(dx1, dy1), b = pt(dx2, dy2); return { x1: a.x, y1: a.y, x2: b.x, y2: b.y }; };
  const ly = (dx: number) => off + m * dx;
  const gaps = off ? [0] : [-1.25, 0.6];
  return (
    <g opacity={o}>
      <clipPath id="inset"><rect x={cx - 360} y={cy - 290} width={720} height={510} rx={24} /></clipPath>
      <rect x={cx - 360} y={cy - 290} width={720} height={510} rx={24} fill="#fff" stroke={C.line} strokeWidth={4} />
      <g clipPath="url(#inset)">
        <line {...line(-2, -2, 0, 0)} stroke={C.primary} strokeWidth={9} />
        <line {...line(0, 0, 1, 3)} stroke={C.primary} strokeWidth={9} strokeLinecap="round" />
        <line {...line(-2, ly(-2), 2, ly(2))} stroke={C.violet} strokeWidth={7} />
        {gaps.map((d) => <line key={d} {...line(d, ly(d), d, d > 0 ? 3 * d : d)} stroke={C.red} strokeWidth={10} />)}
      </g>
      <circle cx={cx} cy={cy} r={11} fill={C.primary} stroke="#fff" strokeWidth={3} />
      <text x={cx + 24} y={cy + 50} fontSize={44} fontWeight={800} fill={C.muted}>(5, 6)</text>
    </g>
  );
};
