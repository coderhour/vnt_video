import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { cl, Lbl, Pg, type Map } from './parts';

// One colour per quantity, the whole video, figure AND KaTeX.
export const TOT = C.blue; // total region / area
export const FAV = C.primary; // favorable region / area
export const SLATE = '#94a3b8'; // the complement: the part we subtract
export const SLATE_D = '#64748b';
export const VIO = C.violet; // x, Ana's time a
export const AMB = C.amber; // y, Ben's time b
export const RED = C.red;
export const TOT_FILL = 'rgba(60,131,246,0.08)';
export const FAV_FILL = 'rgba(12,194,129,0.45)';
export const HATCH = 'url(#hatch)';
export const tT = (s: string) => cl('#3c83f6', s);
export const tF = (s: string) => cl('#0cc281', s);
export const tX = (s = 'x') => cl('#7b61ff', s);
export const tY = (s = 'y') => cl('#f59f0a', s);
export const tSl = (s: string) => cl('#64748b', s);
export const tR = (s: string) => cl('#ef4343', s);
export const FORM = `P = \\dfrac{${tF('\\text{favorable area}')}}{${tT('\\text{total area}')}}`;

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rangeN = range;

/** Frame (in the scene) where the word `w` of line i starts (or ends); estimated from character counts. */
export const cue = (scene: Scene, i: number, w: string, end = false) => {
  const t = scene.lines[i]?.text ?? '';
  const k = t.indexOf(w);
  return at(scene, i, k < 0 ? 0 : Math.min(0.97, (k + (end ? w.length : 0)) / t.length));
};

/** Hatch patterns (slate = the part we subtract). Put once inside every <Stage>/<svg> that uses `HATCH`. */
export const Hatch: React.FC = () => (
  <defs>
    <pattern id="hatch" patternUnits="userSpaceOnUse" width={16} height={16} patternTransform="rotate(45)">
      <rect width={16} height={16} fill="rgba(148,163,184,0.22)" />
      <line x1={0} y1={0} x2={0} y2={16} stroke={SLATE} strokeWidth={5} />
    </pattern>
  </defs>
);

/** Rectangle in maths coordinates. */
export const Rc: React.FC<{ m: Map; x0: number; y0: number; x1: number; y1: number; fill?: string; stroke?: string; w?: number; dash?: string; o?: number; fo?: number }> = ({ m, x0, y0, x1, y1, fill = 'none', stroke = 'none', w = 4, dash, o = 1, fo = 1 }) => {
  if (o <= 0) return null;
  const [ax, ay] = m([x0, y1]);
  const [bx, by] = m([x1, y0]);
  return <rect x={ax} y={ay} width={bx - ax} height={by - ay} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={w} strokeDasharray={dash} strokeLinejoin="round" opacity={o} />;
};

/** The frame (points within d of a side) of the square [0,s]², as an even-odd path. */
export const FramePath: React.FC<{ m: Map; s: number; d: number; fill: string; o?: number; fo?: number }> = ({ m, s, d, fill, o = 1, fo = 1 }) => {
  const q = (a: number, b: number) => m([a, b]).join(' ');
  return <path fillRule="evenodd" fill={fill} fillOpacity={fo} opacity={o} d={`M ${q(0, 0)} L ${q(s, 0)} L ${q(s, s)} L ${q(0, s)} Z M ${q(d, d)} L ${q(d, s - d)} L ${q(s - d, s - d)} L ${q(s - d, d)} Z`} />;
};

/** n×n grid lines inside [x0,x1]×[y0,y1]; `p` = how far they have drawn in (0..1). */
export const GridLines: React.FC<{ m: Map; n: number; x0?: number; y0?: number; x1: number; y1: number; color?: string; w?: number; o?: number; p?: number }> = ({ m, n, x0 = 0, y0 = 0, x1, y1, color = C.ink, w = 2, o = 0.35, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  return (
    <g stroke={color} strokeWidth={w} opacity={o} strokeLinecap="round">
      {range(n - 1).map((k) => {
        const u = x0 + ((x1 - x0) * (k + 1)) / n;
        const v = y0 + ((y1 - y0) * (k + 1)) / n;
        const [ax, ay] = m([u, y0]);
        const [bx, by] = m([u, lerp(y0, y1, p)]);
        const [cx, cy] = m([x0, v]);
        const [dx, dy] = m([lerp(x0, x1, p), v]);
        return (
          <g key={k}>
            <line x1={ax} y1={ay} x2={bx} y2={by} />
            <line x1={cx} y1={cy} x2={dx} y2={dy} />
          </g>
        );
      })}
    </g>
  );
};

/** A dart (dark cross with a drop shadow). Lands (drops in) at frame `t`. */
export const Dart: React.FC<{ p: Pt; t?: number; s?: number; o?: number }> = ({ p, t = -99, s = 1, o = 1 }) => {
  const f = useCurrentFrame();
  const a = ease(f, t, 9);
  if (a <= 0 || o <= 0) return null;
  const k = 12 * s;
  const cross = (
    <>
      <line x1={-k} y1={-k} x2={k} y2={k} />
      <line x1={-k} y1={k} x2={k} y2={-k} />
    </>
  );
  return (
    <g opacity={o * Math.min(1, a * 2)} transform={`translate(${p[0]} ${p[1] - (1 - a) * 70})`}>
      <g stroke="rgba(0,0,0,0.25)" strokeWidth={8 * s} strokeLinecap="round" transform="translate(3 5)">{cross}</g>
      <g stroke="#333" strokeWidth={6 * s} strokeLinecap="round">{cross}</g>
    </g>
  );
};

/** Evenly spread points in [0,4]² (Halton), for "every spot equally likely". */
export const halton = (n: number, s = 4): Pt[] => {
  const h = (i: number, b: number) => {
    let r = 0;
    let fr = 1 / b;
    for (let k = i; k > 0; k = Math.floor(k / b)) {
      r += fr * (k % b);
      fr /= b;
    }
    return r;
  };
  return range(n).map((i): Pt => [0.15 * s + 0.7 * s * h(i + 1, 2), 0.15 * s + 0.7 * s * h(i + 1, 3)]);
};
export const rnd = mulberry32;

/** Brace from a to b; side +1 bulges to the right-hand side of the direction a→b. */
export const Brace: React.FC<{ a: Pt; b: Pt; color: string; o?: number; side?: 1 | -1; w?: number }> = ({ a, b, color, o = 1, side = 1, w = 6 }) => {
  if (o <= 0) return null;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const h = 18 * side;
  const mid = L / 2;
  return (
    <g transform={`translate(${a[0]} ${a[1]}) rotate(${ang})`} opacity={o}>
      <path d={`M 0 0 Q 0 ${h} 24 ${h} L ${mid - 24} ${h} Q ${mid} ${h} ${mid} ${h * 1.7} Q ${mid} ${h} ${mid + 24} ${h} L ${L - 24} ${h} Q ${L} ${h} ${L} 0`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
};

/** Centred KaTeX (cx, cy = centre), fades up at `start`, optionally out at `out`. */
export const Ctr: React.FC<{ cx: number; cy: number; tex: string; start: number; size?: number; out?: number; bg?: boolean }> = ({ cx, cy, tex, start, size = 64, out, bg }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', opacity: o, ...(bg && { background: C.card, borderRadius: 22, padding: '4px 22px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

/** Pill with plain text, centred at (cx, cy). */
export const PillC: React.FC<{ cx: number; cy: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ cx, cy, start, out, color, size = 42, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) translateY(${(1 - ease(f, start, 10)) * 16}px)`, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}>
      {children}
    </div>
  );
};

/** The formula card, built term by term: start = frames for [P, =, numerator, bar, denominator]. */
export const FormulaCard: React.FC<{ x: number; y: number; size?: number; start: [number, number, number, number, number]; oneD?: boolean; out?: number }> = ({ x, y, size = 96, start, oneD = false, out }) => {
  const f = useCurrentFrame();
  const W = (t: number): React.CSSProperties => ({ opacity: ease(f, t, 10), transform: `translateY(${(1 - ease(f, t, 10)) * 18}px)` });
  const word = oneD ? 'length' : 'area';
  const o = ease(f, start[0] - 4, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: size * 0.28, background: C.card, borderRadius: 36, padding: `${size * 0.2}px ${size * 0.45}px`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', opacity: o }}>
      <span style={W(start[0])}><Tex tex="P" size={size} /></span>
      <span style={W(start[1])}><Tex tex="=" size={size} /></span>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', textAlign: 'center' }}>
        <span style={W(start[2])}><Tex tex={tF(`\\text{favorable ${word}}`)} size={size} /></span>
        <div style={{ height: Math.max(5, size / 16), background: C.ink, borderRadius: 4, margin: `${size / 14}px 0`, transformOrigin: 'left', transform: `scaleX(${ease(f, start[3], 10)})` }} />
        <span style={W(start[4])}><Tex tex={tT(`\\text{total ${word}}`)} size={size} /></span>
      </div>
    </div>
  );
};

export const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; children: React.ReactNode }> = ({ x = 920, y = 130, w = 900, size = 44, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '22px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

export type Ch = { tex: string; start: number; right?: number; dim?: number; tag?: string; tagAt?: number; extra?: React.ReactNode };
/** Answer choices A–E: `col` = one per row with a tag (and an optional extra node) to the right; otherwise wrapped rows. */
export const ChipList: React.FC<{ x: number; y: number; items: Ch[]; col?: boolean; out?: number; w?: number; size?: number; step?: number }> = ({ x, y, items, col, out, w = 960, size = 50, step = 100 }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (fo <= 0) return null;
  const chip = (c: Ch, i: number) => {
    const right = c.right === undefined ? 0 : ease(f, c.right, 8);
    const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
    const bg = right > 0 ? C.green : dim > 0 ? '#d9dce4' : C.card;
    const fg = right > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
    return (
      <div key={i} style={{ ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', minWidth: col ? 250 : undefined, transform: right > 0 ? `scale(${1 + 0.06 * right})` : undefined }}>
        <span style={{ opacity: 0.6, fontSize: 34, marginRight: 14 }}>{'ABCDE'[i]}</span>
        <Tex tex={c.tex} size={size} />
      </div>
    );
  };
  if (!col) return <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 22, opacity: fo }}>{items.map(chip)}</div>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', gap: 22, opacity: fo }}>
      {items.map((c, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          {chip(c, i)}
          {c.tag && <div style={{ fontSize: 42, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, c.tagAt ?? c.start, 8) }}>{c.tag}</div>}
          {c.extra}
        </div>
      ))}
    </div>
  );
};

/** x/y tick labels for a square: values `vals` at positions `pos` along each axis. */
export const AxisTicks: React.FC<{ m: Map; pos: number[]; vals?: (string | number)[]; size?: number; o?: number; xColor?: string; yColor?: string; yPos?: number[]; yVals?: (string | number)[]; offX?: number; offY?: number }> = ({ m, pos, vals, size = 40, o = 1, xColor = VIO, yColor = AMB, yPos, yVals, offX = 36, offY = 34 }) => (
  <>
    {pos.map((v, i) => (
      <Lbl key={`x${i}`} p={[m([v, 0])[0], m([0, 0])[1] + offX]} text={String(vals ? vals[i] : v)} size={size} color={xColor} o={o} />
    ))}
    {(yPos ?? pos).map((v, i) => (
      <Lbl key={`y${i}`} p={[m([0, 0])[0] - offY, m([0, v])[1]]} text={String((yVals ?? vals ?? yPos ?? pos)[i] ?? v)} size={size} color={yColor} o={o} anchor="middle" />
    ))}
  </>
);

/** Pixel-space helper for the board figure B. */
export const board = (ox: number, oy: number, k: number): Map => (p: Pt): Pt => [ox + p[0] * k, oy - p[1] * k];

export const FontTag = NUNITO;
export { Pg };
