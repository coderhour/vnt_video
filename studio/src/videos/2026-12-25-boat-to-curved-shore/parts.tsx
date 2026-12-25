import { Audio, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-boat-to-curved-shore';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const WATER = '#e6f2fc';
export const SAND = '#eee3bf';
export const PURPLE = '#7b61ff';

// ---------------------------------------------------------------- two views, equal scale on both axes
export type Pt = [number, number];
export type View = { u: number; x0: number; x1: number; y0: number; y1: number; P: (x: number, y: number) => Pt; boat: Pt };
const mkView = (u: number, x0: number, x1: number, y0: number, y1: number, boat: Pt): View => ({ u, x0, x1, y0, y1, boat, P: (x, y) => [60 + u * (x - x0), 860 - u * (y - y0)] });
export const MAIN = mkView(68, -1.5, 7.5, -1, 10, [6, 3]);
export const VAR = mkView(125, -1.5, 4, -1, 5, [3, 0]);

// ---------------------------------------------------------------- text helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 56, color = C.ink, w = 1000, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Label at a plot point (view v). */
export const PL: React.FC<{ v?: View; at: Pt; dx?: number; dy?: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; tex?: string; children?: React.ReactNode }> = ({ v = MAIN, at: p, dx = 0, dy = 0, start, end, color = C.ink, size = 48, w = 300, align = 'left', tex, children }) => {
  const [x, y] = v.P(p[0], p[1]);
  return tex ? <TexAt x={align === 'center' ? x + dx : align === 'right' ? x + dx - w : x + dx} y={y + dy} w={w} start={start} end={end} tex={tex} size={size} color={color} align={align === 'center' ? 'center' : 'left'} />
    : <Lbl x={x + dx} y={y + dy} start={start} end={end} color={color} size={size} w={w} align={align}>{children}</Lbl>;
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '12px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

/** A soft chime at frame `start` (put it at the END of the answer line). */
export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------------------------------------------------------------- figure
const curve = (v: View, xa: number, xb: number, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const x = xa + ((xb - xa) * i) / n; return v.P(x, x * x).join(','); }).join(' ');
const xTop = (v: View) => Math.sqrt(v.y1);

/** Base picture: water box, land above the curve, unit grid, axes, the shore y = x². Children (trips, dots) go on top; the boat last. */
export const Fig: React.FC<{ v?: View; glow?: number; landGlow?: number; boat?: number; children?: React.ReactNode; over?: React.ReactNode }> = ({ v = MAIN, glow = 0, landGlow = 0, boat = 1, children, over }) => {
  const { P } = v;
  const [bx0, by0] = P(v.x0, v.y1);
  const [bx1, by1] = P(v.x1, v.y0);
  const xt = xTop(v);
  const land = `M ${curve(v, v.x0, xt).replace(/ /g, ' L ')} L ${P(v.x0, v.y1).join(',')} Z`;
  const [ox, oy] = P(0, 0);
  const [boatX, boatY] = P(v.boat[0], v.boat[1]);
  const ticks = (a: number, b: number) => Array.from({ length: Math.floor(b) - Math.ceil(a) + 1 }, (_, i) => Math.ceil(a) + i);
  const f = useCurrentFrame();
  const pulse = 1 + 0.25 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - boat) / 40))) * (boat < NEVER / 2 && boat >= 0 && boat !== 1 ? 1 : 0);
  return (
    <Svg>
      <clipPath id="box"><rect x={bx0} y={by0} width={bx1 - bx0} height={by1 - by0} rx={14} /></clipPath>
      <rect x={bx0} y={by0} width={bx1 - bx0} height={by1 - by0} rx={14} fill={WATER} stroke={C.line} strokeWidth={3} />
      <g clipPath="url(#box)">
        <path d={land} fill={SAND} />
        {landGlow > 0 && <path d={land} fill={C.amber} opacity={0.3 * landGlow} />}
        {ticks(v.x0, v.x1).map((k) => <line key={`x${k}`} x1={P(k, 0)[0]} y1={by0} x2={P(k, 0)[0]} y2={by1} stroke="#fff" strokeWidth={2} opacity={0.7} />)}
        {ticks(v.y0, v.y1).map((k) => <line key={`y${k}`} x1={bx0} y1={P(0, k)[1]} x2={bx1} y2={P(0, k)[1]} stroke="#fff" strokeWidth={2} opacity={0.7} />)}
        <line x1={bx0} y1={oy} x2={bx1} y2={oy} stroke={C.muted} strokeWidth={3} />
        <line x1={ox} y1={by0} x2={ox} y2={by1} stroke={C.muted} strokeWidth={3} />
        {glow > 0 && <polyline points={curve(v, v.x0, xt)} fill="none" stroke={C.amber} strokeWidth={9 + 16 * glow} strokeLinecap="round" opacity={0.45 * glow} />}
        <polyline points={curve(v, v.x0, xt)} fill="none" stroke={C.primary} strokeWidth={9} strokeLinecap="round" />
        {children}
      </g>
      {ticks(v.x0, v.x1).filter((k) => k !== 0).map((k) => <text key={`tx${k}`} x={P(k, 0)[0]} y={oy + 30} textAnchor="middle" fontSize={26} fontWeight={800} fill={C.muted}>{k}</text>)}
      {ticks(v.y0, v.y1).filter((k) => k !== 0 && k < v.y1 && (v === VAR || k % 2 === 0)).map((k) => <text key={`ty${k}`} x={ox - 10} y={P(0, k)[1] + 9} textAnchor="end" fontSize={26} fontWeight={800} fill={C.muted}>{k}</text>)}
      {over}
      <g transform={`translate(${boatX} ${boatY}) scale(${pulse})`}>
        <path d="M-34 6 L34 6 L22 28 L-22 28 Z" fill="#a8663a" stroke="#fff" strokeWidth={3} />
        <path d="M-3 2 L-3 -40 L24 2 Z" fill="#fff" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
        <line x1={-3} y1={-42} x2={-3} y2={6} stroke={C.ink} strokeWidth={4} />
      </g>
      <circle cx={boatX} cy={boatY} r={9} fill={C.ink} stroke="#fff" strokeWidth={3} />
    </Svg>
  );
};

export const Trip: React.FC<{ v?: View; a: Pt; b: Pt; color?: string; w?: number; dash?: boolean; o?: number; prog?: number }> = ({ v = MAIN, a, b, color = C.violet, w = 7, dash, o = 1, prog = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  const s = v.P(a[0], a[1]);
  const e = v.P(a[0] + (b[0] - a[0]) * prog, a[1] + (b[1] - a[1]) * prog);
  return <line x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '10 12' : undefined} opacity={o} />;
};

export const Dot: React.FC<{ v?: View; x: number; y: number; o?: number; color?: string; r?: number }> = ({ v = MAIN, x, y, o = 1, color = C.red, r = 11 }) => {
  if (o <= 0) return null;
  const [cx, cy] = v.P(x, y);
  return <circle cx={cx} cy={cy} r={r * (0.4 + 0.6 * o)} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;
};

/** Right-angle mark at corner (a) between directions d1 and d2 (plot units; the view has equal scale). */
export const RightAngle: React.FC<{ v?: View; at: Pt; d1: Pt; d2: Pt; size?: number; o?: number; color?: string }> = ({ v = MAIN, at: p, d1, d2, size = 22, o = 1, color = C.ink }) => {
  if (o <= 0) return null;
  const [cx, cy] = v.P(p[0], p[1]);
  const n = (d: Pt): Pt => { const l = Math.hypot(d[0], d[1]); return [d[0] / l, -d[1] / l]; }; // screen y flipped
  const a = n(d1), b = n(d2);
  const pts = [[cx + a[0] * size, cy + a[1] * size], [cx + (a[0] + b[0]) * size, cy + (a[1] + b[1]) * size], [cx + b[0] * size, cy + b[1] * size]];
  return <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={4} opacity={o} />;
};

/** x(t) keyframes. */
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), clamp);

// ---------------------------------------------------------------- question card + choices (right panel)
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; variant?: boolean; marks?: number[] }> = ({ x, y, w, size = 46, variant, marks = [NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {variant
      ? <div>The boat is at <Mark on={marks[0]}><Tex tex="(3,\,0)" size={size} /></Mark>. What is the shortest distance from it to the parabola <Tex tex="y=x^2" size={size} />?</div>
      : <div>What is the shortest distance from the point <Mark on={marks[0]}><Tex tex="(6,\,3)" size={size} /></Mark> to a point on the parabola <Mark on={marks[1]}><Tex tex="y=x^2" size={size} /></Mark>?</div>}
  </div>
);

const CH = ['\\sqrt{13}', '\\sqrt{15}', '\\sqrt{17}', '\\sqrt{29}', '3\\sqrt5'];
export const Choices5: React.FC<{ x: number; y: number; size?: number; show?: number; light?: (i: number) => number; markC?: number; dim?: number[] }> = ({ x, y, size = 50, show = 0, light = () => NEVER, markC = NEVER, dim = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1120, display: 'flex', flexWrap: 'wrap', gap: 14, opacity: ease(f, show, 10) }}>
      {CH.map((c, i) => {
        const lit = ease(f, light(i), 8);
        const mk = i === 2 ? ease(f, markC, 10) : 0;
        const col = mk > 0 ? C.green : C.violet;
        return (
          <div key={i} style={{ opacity: dim.includes(i) ? 0.45 : 1, transform: `scale(${1 + 0.05 * Math.max(lit, mk)})`, background: mk > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${lit > 0 || mk > 0 ? col : C.line}`, borderRadius: 20, padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ color: lit > 0 || mk > 0 ? col : C.muted, fontSize: 40, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};
