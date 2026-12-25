import { createContext, useContext } from 'react';
import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-tilt-line-into-the-v';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const GOLD = '#e0a800';
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------------------------------------------------------------- geometry (equal scales, y up)
export type Pt = [number, number];
export type Geo = { P: (x: number, y: number) => Pt; x0: number; x1: number; y0: number; y1: number; b: number; V: Pt[]; tx: number[]; ty: number[] };
export const G1: Geo = { P: (x, y) => [290 + 72 * x, 640 - 72 * y], x0: -3, x1: 8.5, y0: -1.5, y1: 6, b: 1, V: [[-3, 6], [3, 0], [8.5, 5.5]], tx: [1, 2, 3, 4, 5, 6, 7, 8], ty: [1, 2, 3, 4, 5] };
export const G2: Geo = { P: (x, y) => [240 + 66 * x, 770 - 66 * y], x0: -1, x1: 8, y0: -1, y1: 8, b: 2, V: [[0, 8], [4, 0], [8, 8]], tx: [1, 2, 3, 4, 5, 6, 7, 8], ty: [2, 4, 6, 8] };
export const GeoCtx = createContext<Geo>(G1);
export const useGeo = () => useContext(GeoCtx);

/** x-range of the line y = a x + b inside the window. */
export const clipX = (g: Geo, a: number, b: number): [number, number] => {
  let lo = g.x0, hi = g.x1;
  if (a > 1e-9) { lo = Math.max(lo, (g.y0 - b) / a); hi = Math.min(hi, (g.y1 - b) / a); }
  else if (a < -1e-9) { lo = Math.max(lo, (g.y1 - b) / a); hi = Math.min(hi, (g.y0 - b) / a); }
  return [lo, hi];
};

/** Real solutions of |x-3| = a x + 1 (the formulas from the script). */
export const hitsOf = (a: number): Pt[] => {
  const out: Pt[] = [];
  const e = 1e-9;
  if (Math.abs(1 + a) > e) { const x = 2 / (1 + a); if (x <= 3 + e) out.push([x, a * x + 1]); }
  if (a < 1 - e) { const x = 4 / (1 - a); if (x >= 3 - e && !(out.length && Math.abs(x - 3) < 1e-6 && Math.abs(out[0][0] - 3) < 1e-6)) out.push([x, a * x + 1]); }
  return out;
};
export const inWin = (g: Geo, p: Pt) => p[0] >= g.x0 && p[0] <= g.x1 && p[1] >= g.y0 && p[1] <= g.y1;
export const visHits = (a: number) => hitsOf(a).filter((p) => inWin(G1, p));

// ---------------------------------------------------------------- text pieces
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

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** Label placed at a plot point (current geometry). */
export const PL: React.FC<{ at: Pt; dx?: number; dy?: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; tex?: string; children?: React.ReactNode }> = ({ at: p, dx = 0, dy = 0, start, end, color = C.ink, size = 44, w = 300, align = 'left', tex, children }) => {
  const g = useGeo();
  const [x, y] = g.P(p[0], p[1]);
  if (tex) return <TexAt x={align === 'center' ? x + dx : align === 'right' ? x + dx - w : x + dx} y={y + dy} w={w} align={align === 'center' ? 'center' : 'left'} start={start} end={end} tex={tex} size={size} color={color} />;
  return <Lbl x={x + dx} y={y + dy} start={start} end={end} color={color} size={size} w={w} align={align}>{children}</Lbl>;
};

// ---------------------------------------------------------------- figure
export const Axes: React.FC = () => {
  const g = useGeo();
  const [bx0, by0] = g.P(g.x0, g.y1);
  const [bx1, by1] = g.P(g.x1, g.y0);
  const [ox, oy] = g.P(0, 0);
  return (
    <g>
      <rect x={bx0} y={by0} width={bx1 - bx0} height={by1 - by0} rx={14} fill="#fff" stroke={C.line} strokeWidth={3} />
      <line x1={bx0} y1={oy} x2={bx1} y2={oy} stroke={C.muted} strokeWidth={3} />
      <line x1={ox} y1={by0} x2={ox} y2={by1} stroke={C.muted} strokeWidth={3} />
      {g.tx.map((k) => <text key={k} x={g.P(k, 0)[0]} y={oy + 38} textAnchor="middle" fontSize={32} fontWeight={800} fill={C.muted}>{k}</text>)}
      {g.ty.map((k) => <text key={k} x={bx0 - 10} y={g.P(0, k)[1] + 11} textAnchor="end" fontSize={32} fontWeight={800} fill={C.muted}>{k}</text>)}
    </g>
  );
};

/** The V; tl / tr = draw progress of the left / right arm out of the corner. */
export const Vee: React.FC<{ tl?: number; tr?: number; color?: string; w?: number; o?: number }> = ({ tl = 1, tr = 1, color = C.primary, w = 10, o = 1 }) => {
  const g = useGeo();
  const [a, c, d] = g.V;
  const lerp = (p: Pt, q: Pt, t: number) => g.P(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t);
  const cs = g.P(c[0], c[1]);
  return (
    <g strokeLinecap="round" opacity={o}>
      {tl > 0 && <line x1={cs[0]} y1={cs[1]} x2={lerp(c, a, tl)[0]} y2={lerp(c, a, tl)[1]} stroke={color} strokeWidth={w} />}
      {tr > 0 && <line x1={cs[0]} y1={cs[1]} x2={lerp(c, d, tr)[0]} y2={lerp(c, d, tr)[1]} stroke={color} strokeWidth={w} />}
    </g>
  );
};

export const Pin: React.FC<{ o?: number; drop?: number }> = ({ o = 1, drop = 1 }) => {
  const g = useGeo();
  if (o <= 0) return null;
  const [x, y] = g.P(0, g.b);
  return <path d="M 0 -17 L 14 0 L 0 17 L -14 0 Z" fill={GOLD} stroke="#fff" strokeWidth={3} opacity={o} transform={`translate(${x} ${y - (1 - drop) * 90})`} />;
};

/** The line y = a x + b (b = the pin height), clipped to the window. */
export const LineA: React.FC<{ a: number; color?: string; w?: number; o?: number; dash?: boolean }> = ({ a, color = C.violet, w = 8, o = 1, dash }) => {
  const g = useGeo();
  if (o <= 0) return null;
  const [lo, hi] = clipX(g, a, g.b);
  const p = g.P(lo, a * lo + g.b), q = g.P(hi, a * hi + g.b);
  return <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '4 18' : undefined} opacity={o} />;
};

export const Dot: React.FC<{ x: number; y: number; o?: number; color?: string; r?: number; open?: boolean }> = ({ x, y, o = 1, color = C.ink, r = 10, open }) => {
  const g = useGeo();
  if (o <= 0) return null;
  const [cx, cy] = g.P(x, y);
  return open
    ? <circle cx={cx} cy={cy} r={r + 3} fill="#fff" stroke={color} strokeWidth={6} opacity={o} />
    : <circle cx={cx} cy={cy} r={r * (0.4 + 0.6 * o)} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;
};

/** Filled hit dots of the line with slope a (window only). */
export const HitDots: React.FC<{ a: number; o?: number; color?: string }> = ({ a, o = 1, color = C.ink }) => (
  <>{visHits(a).map((p, i) => <Dot key={i} x={p[0]} y={p[1]} o={o} color={color} />)}</>
);

export const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; dash?: boolean; o?: number; prog?: number; head?: boolean }> = ({ a, b, color = C.violet, w = 6, dash, o = 1, prog = 1, head }) => {
  const g = useGeo();
  if (o <= 0) return null;
  const s = g.P(a[0], a[1]);
  const e = g.P(a[0] + (b[0] - a[0]) * prog, a[1] + (b[1] - a[1]) * prog);
  const ang = Math.atan2(e[1] - s[1], e[0] - s[0]);
  const hd = 16;
  return (
    <g opacity={o} strokeLinecap="round">
      <line x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeDasharray={dash ? '10 12' : undefined} />
      {head && <path d={`M ${e[0]} ${e[1]} l ${-hd * Math.cos(ang - 0.45)} ${-hd * Math.sin(ang - 0.45)} M ${e[0]} ${e[1]} l ${-hd * Math.cos(ang + 0.45)} ${-hd * Math.sin(ang + 0.45)}`} stroke={color} strokeWidth={w} fill="none" />}
    </g>
  );
};

/** Hit-count chip, live from the tilting slope (counts hits beyond the plot window too). */
export const HitChip: React.FC<{ x: number; y: number; a: number; start: number; end?: number }> = ({ x, y, a, start, end }) => {
  const n = hitsOf(a).length;
  return <Chip x={x} y={y} color={n === 2 ? C.green : n === 1 ? C.amber : C.red} solid size={52} start={start} end={end}>{n} {n === 1 ? 'hit' : 'hits'}</Chip>;
};

// ---------------------------------------------------------------- a-number line (right panel)
export const AX0 = 1280, ASC = 300;
export const aX = (a: number) => AX0 + ASC * a;
export const ALine: React.FC<{ y: number; lo?: number; hi?: number; children?: React.ReactNode }> = ({ y, lo = -0.7, hi = 1.4, children }) => (
  <g>
    <line x1={aX(lo)} y1={y} x2={aX(hi)} y2={y} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
    {[0, 1].map((k) => (
      <g key={k}>
        <line x1={aX(k)} y1={y - 10} x2={aX(k)} y2={y + 10} stroke={C.muted} strokeWidth={4} />
        <text x={aX(k)} y={y + 52} textAnchor="middle" fontSize={36} fontWeight={800} fill={C.muted}>{k}</text>
      </g>
    ))}
    {children}
  </g>
);
export const OpenC: React.FC<{ x: number; y: number; color?: string; o?: number; filled?: boolean }> = ({ x, y, color = C.violet, o = 1, filled }) => (
  o > 0 ? <circle cx={x} cy={y} r={18} fill={filled ? color : '#fff'} stroke={color} strokeWidth={7} opacity={o} /> : null
);

// ---------------------------------------------------------------- question card + choices
export const CHOICES = ['\\dfrac23', '\\dfrac43', '\\dfrac53', '\\dfrac73', '\\dfrac83'];
export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; gap?: number; show?: number; markB?: number; dim?: boolean }> = ({ x, y, size = 52, w = 960, gap = 16, show = 0, markB = NEVER, dim = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, opacity: ease(f, show, 10) }}>
      {CHOICES.map((c, i) => {
        const mk = i === 1 ? ease(f, markB, 10) : 0;
        return (
          <div key={i} style={{ opacity: dim ? 0.55 + 0.45 * mk : 1, transform: `scale(${1 + 0.05 * mk})`, background: mk > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${mk > 0 ? C.green : C.line}`, borderRadius: 20, padding: '6px 22px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: mk > 0 ? C.green : C.muted, fontSize: 40, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; tight?: boolean; marks?: number[] }> = ({ x, y, w, size = 48, tight, marks = [NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div>The equation <Mark on={marks[0]}><Tex tex={'|x-3|=ax+1'} size={size} /></Mark></div>
    <div style={{ display: tight ? 'inline' : 'block' }}>has <Mark on={marks[1]}>exactly two real solutions when <Tex tex="p<a<q" size={size} /></Mark>. </div>
    <div style={{ display: tight ? 'inline' : 'block' }}>What is <Mark on={marks[2]}><Tex tex="q-p" size={size} /></Mark>?</div>
  </div>
);
