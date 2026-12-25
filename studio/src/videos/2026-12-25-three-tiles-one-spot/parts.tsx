import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-three-tiles-one-spot';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const ON = -30; // "already there at frame 0"
export const GR = C.primary; // a
export const PU = C.violet; // b
export const AM = C.amber; // c
export const BL = C.blue; // 4th polygon (variant)
export const RED = C.red;
export const OK = C.green;
export const COLS = [GR, PU, AM, BL];
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const tc = (col: string, tex: string) => String.raw`\textcolor{${col}}{${tex}}`;

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** Absolutely positioned fade-in (and optional fade-out) box. `align=center` centres on x. */
export const Ab: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, align = 'left', style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translate(${align === 'center' ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; align?: 'left' | 'center'; style?: React.CSSProperties }> = ({ x, y, start, end, tex, size = 56, color = C.ink, align = 'left', style }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={style}>
    <Tex tex={tex} size={size} color={color} />
  </Ab>
);

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; align?: 'left' | 'center'; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, align = 'left', weight = 800, style, children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.2, ...style }}>{children}</Ab>
);

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, align = 'left', children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</Ab>
);

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, start, end, border, bg = '#fff', style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '12px 30px', fontSize: 44, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...style }}>{children}</div>
  );
};

/** Red strike over a box of the given size at (x, y), drawn from frame `start`. */
export const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 56 }) => {
  const f = useCurrentFrame();
  const p = win(f, start, end);
  if (p <= 0) return null;
  return (
    <Svg>
      <g stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={p}>
        <line x1={x - size / 2} y1={y - size / 2} x2={x + size / 2} y2={y + size / 2} />
        <line x1={x + size / 2} y1={y - size / 2} x2={x - size / 2} y2={y + size / 2} />
      </g>
    </Svg>
  );
};

/** Answer choices A-E (8, 9, 10, 11, 12). show(i) = fade-in frame; glow(i) = [from, to] violet window; mark(i) = [frame, colour] border. */
export const CH = ['8', '9', '10', '11', '12'];
export const Choices: React.FC<{ x: number; y: number; size?: number; show: (i: number) => number; glow?: (i: number) => [number, number]; mark?: (i: number) => [number, string] | null }> = ({ x, y, size = 52, show, glow = () => [NEVER, NEVER], mark = () => null }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const o = ease(f, show(i), 12);
        const g = win(f, glow(i)[0], glow(i)[1]);
        const m = mark(i);
        const mc = m && f >= m[0] ? m[1] : null;
        return (
          <div key={i} style={{ opacity: o, transform: `scale(${1 + 0.06 * g})`, background: mc ? `${mc}22` : '#fff', border: `5px solid ${mc ?? (g > 0.3 ? PU : C.line)}`, borderRadius: 20, padding: '4px 26px', display: 'flex', alignItems: 'center', gap: 14, fontSize: size, fontWeight: 900, color: mc ?? C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: mc ?? (g > 0.3 ? PU : C.muted) }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Underline-sweep highlight for words in the question. */
export const Under: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};

// ------------------------------------------------------------------ polygons around a point (same maths as verify.py, y up)
export type Pt = [number, number];
export const polyPts = (n: number, start: number, s = 1): Pt[] => {
  const out: Pt[] = [];
  let x = 0, y = 0;
  for (let i = 0; i < n; i++) {
    out.push([x, y]);
    const t = ((start + (360 * i) / n) * Math.PI) / 180;
    x += s * Math.cos(t);
    y += s * Math.sin(t);
  }
  return out;
};
const interior = (n: number) => 180 - 360 / n;
/** start angle of each polygon when they go round P one after another from angle `from`. */
export const ringStarts = (ns: number[], from = 0) => {
  let st = from;
  return ns.map((n) => { const r = st; st += interior(n); return r; });
};
export const bboxOf = (ns: number[]) => {
  const pts = ns.flatMap((n, i) => polyPts(n, ringStarts(ns)[i]));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};

export type ZoomSpec = { cx: number; cy: number; r: number; k: number; id: string };
export type TrioProps = {
  ns: number[];
  box: [number, number, number, number]; // x, y, w, h on screen
  cols?: string[];
  labels?: (string | null)[]; // text at each polygon's centre (null: none); tiny polygons skip it
  vis?: number[]; // opacity of each polygon
  arcs?: number; // opacity of the corner sectors at P
  ticks?: number; // opacity of the equal-side tick marks
  zoom?: ZoomSpec; // round inset magnifying the area around P
  fillAlpha?: string;
  grey?: boolean;
  noLabelMin?: number;
};

/** Regular polygons around P, all with the same side, to scale. Returns the pieces; `info` says where P is and how big a side is. */
export const trioLayout = (ns: number[], box: [number, number, number, number]) => {
  const b = bboxOf(ns);
  const [x, y, w, h] = box;
  const s = Math.min(w / (b.x1 - b.x0), h / (b.y1 - b.y0));
  const px = x + (w - (b.x1 - b.x0) * s) / 2 - b.x0 * s;
  const py = y + (h - (b.y1 - b.y0) * s) / 2 + b.y1 * s;
  return { s, px, py };
};

const Shapes: React.FC<TrioProps & { s: number; px: number; py: number; scale?: number }> = ({ ns, cols = COLS, labels, vis, arcs = 0, ticks = 0, fillAlpha = '33', grey, s, px, py, scale = 1 }) => {
  const starts = ringStarts(ns);
  const T = (p: Pt) => `${px + p[0] * s},${py - p[1] * s}`;
  return (
    <g>
      {ns.map((n, i) => {
        const col = grey ? C.muted : cols[i % cols.length];
        const pts = polyPts(n, starts[i], 1);
        const o = vis ? vis[i] : 1;
        const cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n;
        const rad = s / (2 * Math.sin(Math.PI / n));
        const lab = labels?.[i];
        return (
          <g key={i} opacity={o}>
            <polygon points={pts.map(T).join(' ')} fill={`${col}${fillAlpha}`} stroke={col} strokeWidth={5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            {ticks > 0 && pts.map((p, k) => {
              const q = pts[(k + 1) % n];
              const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
              const t = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2;
              const L = Math.max(0.1, Math.min(0.14, 16 / s));
              return <line key={k} x1={px + (mx - Math.cos(t) * L) * s} y1={py - (my - Math.sin(t) * L) * s} x2={px + (mx + Math.cos(t) * L) * s} y2={py - (my + Math.sin(t) * L) * s} stroke={C.ink} strokeWidth={5} strokeLinecap="round" opacity={ticks} vectorEffect="non-scaling-stroke" />;
            })}
            {lab && rad * scale >= 40 && (
              <text x={px + cx * s} y={py - cy * s} textAnchor="middle" dominantBaseline="central" fontSize={Math.min(64, 52) / scale} fontWeight={900} fill={col} stroke="#fff" strokeWidth={8 / scale} paintOrder="stroke" style={{ fontStyle: lab === 'a' || lab === 'b' || lab === 'c' ? 'italic' : 'normal' }}>{lab}</text>
            )}
          </g>
        );
      })}
      {arcs > 0 && ns.map((n, i) => {
        const col = cols[i % cols.length];
        const a0 = (starts[i] * Math.PI) / 180, a1 = ((starts[i] + interior(n)) * Math.PI) / 180;
        const r = Math.min(s * 0.62, 90 / scale);
        const d = `M ${px} ${py} L ${px + r * Math.cos(a0)} ${py - r * Math.sin(a0)} A ${r} ${r} 0 0 0 ${px + r * Math.cos(a1)} ${py - r * Math.sin(a1)} Z`;
        return <path key={i} d={d} fill={col} fillOpacity={0.55 * arcs} stroke={col} strokeOpacity={arcs} strokeWidth={4} vectorEffect="non-scaling-stroke" />;
      })}
    </g>
  );
};

export const Trio: React.FC<TrioProps & { start?: number; end?: number; extra?: React.ReactNode }> = ({ start = ON, end, extra, ...p }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const { s, px, py } = trioLayout(p.ns, p.box);
  const z = p.zoom;
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <Shapes {...p} s={s} px={px} py={py} />
      <circle cx={px} cy={py} r={9} fill={C.ink} />
      {extra}
      {z && (
        <g>
          <clipPath id={z.id}><circle cx={z.cx} cy={z.cy} r={z.r} /></clipPath>
          <circle cx={z.cx} cy={z.cy} r={z.r} fill="#fff" />
          <g clipPath={`url(#${z.id})`}>
            <g transform={`translate(${z.cx} ${z.cy}) scale(${z.k}) translate(${-px} ${-py})`}>
              <Shapes {...p} labels={undefined} s={s} px={px} py={py} scale={z.k} />
            </g>
            {ringStarts(p.ns).map((st, i) => {
              const m = ((st + interior(p.ns[i]) / 2) * Math.PI) / 180;
              return <text key={i} x={z.cx + 60 * Math.cos(m)} y={z.cy - 60 * Math.sin(m)} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={(p.cols ?? COLS)[i]}>{p.ns[i]}</text>;
            })}
            <circle cx={z.cx} cy={z.cy} r={9} fill={C.ink} />
          </g>
          <circle cx={z.cx} cy={z.cy} r={z.r} fill="none" stroke={C.ink} strokeWidth={6} />
          <line x1={px} y1={py} x2={z.cx - z.r * 0.7} y2={z.cy + z.r * 0.7} stroke={C.muted} strokeWidth={3} strokeDasharray="8 8" opacity={0} />
        </g>
      )}
    </svg>
  );
};

/** The four numbers on screen tabs: "a = 3" ... */
export const TABS = [3, 4, 5, 6];
export const TabStrip: React.FC<{ x: number; y: number; active: [number, number][]; done?: [number, number, string][]; dim?: number[]; dimFrom?: number; start?: number }> = ({ x, y, active, done = [], dim = [], dimFrom = NEVER, start = ON }) => {
  const f = useCurrentFrame();
  const cur = active.reduce((k, [t, i]) => (f >= t ? i : k), -1);
  const o = win(f, start);
  return (
    <div style={{ opacity: o }}>
      {TABS.map((a, i) => {
        const on = cur === i;
        const d = dim.includes(i) ? 1 - 0.7 * ease(f, dimFrom, 10) : 1;
        const bd = done.find((q) => q[0] === i);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x + i * 235, top: y, width: 215, height: 66, boxSizing: 'border-box', borderRadius: 18, background: on ? GR : '#fff', color: on ? '#fff' : C.ink, border: `5px solid ${on ? GR : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, opacity: d, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <i style={{ marginRight: 10 }}>a</i> = {a}
            </div>
            {bd && f >= bd[1] && (
              <div style={{ position: 'absolute', left: x + i * 235 + 108, top: y + 84, transform: `translateX(-50%) scale(${0.8 + 0.2 * ease(f, bd[1], 10)})`, opacity: ease(f, bd[1], 10), background: OK, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 40, fontWeight: 900, whiteSpace: 'nowrap' }}>{bd[2]}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** Horizontal table: header b values, "left" fractions, c values. col frames in the arrays. */
export type Col = { b: string; left?: string; c?: string; bad?: boolean; tb?: number; tl?: number; tc?: number };
export const TableH: React.FC<{ y: number; cols: Col[]; x0?: number; dx?: number; active?: number; lblX?: number }> = ({ y, cols, x0 = 400, dx = 150, lblX = 100 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {([['b', 12], ['left', 87], ['c', 246]] as [string, number][]).map(([l, dy]) => (
        <Lbl key={l} x={lblX} y={y + dy + (l === 'left' ? 28 : 0)} start={ON} size={40} color={C.muted}>{l === 'left' ? 'left' : <i>{l}</i>}</Lbl>
      ))}
      {cols.map((c, i) => {
        const x = x0 + i * dx;
        return (
          <div key={i}>
            <TexAt x={x} y={y} start={c.tb ?? ON} tex={c.b} size={56} align="center" />
            {c.left && <TexAt x={x} y={y + 87} start={c.tl ?? ON} tex={c.left} size={52} align="center" color={c.bad ? RED : C.ink} />
            }
            {c.c && <TexAt x={x} y={y + 234} start={c.tc ?? ON} tex={c.c} size={56} align="center" color={c.bad ? RED : OK} />}
            {c.bad && c.tc !== undefined && f >= c.tc && <Svg><line x1={x - 66} y1={y + 298} x2={x + 66} y2={y + 250} stroke={RED} strokeWidth={7} strokeLinecap="round" opacity={ease(f, c.tc, 8)} /></Svg>}
          </div>
        );
      })}
    </>
  );
};

/** Calc line shown for one line of narration then swapped. */
export const Calc: React.FC<{ y: number; x?: number; items: { t: number; e?: number; tex: string; color?: string }[]; size?: number }> = ({ y, x = 100, items, size = 52 }) => (
  <>
    {items.map((it, i) => <TexAt key={i} x={x} y={y} start={it.t} end={it.e} tex={it.tex} size={size} color={it.color} />)}
  </>
);
