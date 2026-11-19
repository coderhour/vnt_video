import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-18-coin-rolls-around';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const COIN = '#d9dde3'; // fixed coins
export const ROLL = 'rgba(12, 194, 129, 0.30)'; // rolling coin fill
export const ROLL_EDGE = '#0a9a68';
export const ARROW = C.violet;
export const PATH = C.primary;
export const SW = 13; // path stroke
export const rad = (d: number) => (d * Math.PI) / 180;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const cl = (v: number) => Math.max(0, Math.min(1, v));

// ---------- geometry: maths coordinates in cm (y up) -> screen ----------
export type G = { ox: number; oy: number; k: number };
export const X = (g: G, x: number) => g.ox + x * g.k;
export const Y = (g: G, y: number) => g.oy - y * g.k;
export const centers = (n: number) => range(n).map((i) => 2 * (i - (n - 1) / 2));

export type Seg = { cx: number; a0: number; a1: number; s0: number; len: number };
export type Path = { segs: Seg[]; total: number };
/** The center path of the rolling coin in travel order (clockwise), starting on top of the middle coin. */
export const buildPath = (n: number): Path => {
  const cs = centers(n);
  const raw: { cx: number; a0: number; a1: number }[] = [];
  if (n === 1) raw.push({ cx: 0, a0: 90, a1: -270 });
  else {
    const m = (n - 1) / 2;
    raw.push({ cx: cs[m], a0: 90, a1: 60 });
    for (let i = m + 1; i < n - 1; i++) raw.push({ cx: cs[i], a0: 120, a1: 60 });
    raw.push({ cx: cs[n - 1], a0: 120, a1: -120 });
    for (let i = n - 2; i >= 1; i--) raw.push({ cx: cs[i], a0: -60, a1: -120 });
    raw.push({ cx: cs[0], a0: -60, a1: -300 });
    for (let i = 1; i < m; i++) raw.push({ cx: cs[i], a0: 120, a1: 60 });
    raw.push({ cx: cs[m], a0: 120, a1: 90 });
  }
  let s = 0;
  const segs = raw.map((r) => {
    const len = Math.abs(r.a1 - r.a0);
    const o = { ...r, s0: s, len };
    s += len;
    return o;
  });
  return { segs, total: s };
};
export const P1 = buildPath(1);
export const P3 = buildPath(3);
export const P5 = buildPath(5);

const segPt = (sg: Seg, local: number): [number, number] => {
  const a = rad(sg.a0 + (sg.a1 - sg.a0) * (sg.len ? local / sg.len : 0));
  return [sg.cx + 2 * Math.cos(a), 2 * Math.sin(a)];
};
/** Center position (cm) after sweeping `s` degrees. */
export const pos = (p: Path, s: number): [number, number] => {
  const t = Math.max(0, Math.min(p.total, s));
  const sg = p.segs.find((q) => t <= q.s0 + q.len) ?? p.segs[p.segs.length - 1];
  return segPt(sg, t - sg.s0);
};
/** SVG path (screen px) of the center path between sweeps s0 and s1. */
export const trace = (g: G, p: Path, s0 = 0, s1 = p.total) => {
  const pts: [number, number][] = [];
  for (const sg of p.segs) {
    const a = Math.max(s0, sg.s0);
    const b = Math.min(s1, sg.s0 + sg.len);
    if (b < a || (b === a && pts.length)) continue;
    const n = Math.max(1, Math.ceil((b - a) / 3));
    for (let i = 0; i <= n; i++) pts.push(segPt(sg, a - sg.s0 + ((b - a) * i) / n));
  }
  if (!pts.length) return '';
  return 'M ' + pts.map(([x, y]) => `${X(g, x).toFixed(1)} ${Y(g, y).toFixed(1)}`).join(' L ');
};
/** Circle arc (center cm, radius cm) from angle a0 to a1 (maths degrees) as an SVG polyline. */
export const arcPath = (g: G, cx: number, cy: number, r: number, a0: number, a1: number, frac = 1, close = false) => {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 3));
  const pts = range(n + 1).map((i) => {
    const a = rad(lerp(a0, a0 + (a1 - a0) * frac, i / n));
    return `${X(g, cx + r * Math.cos(a)).toFixed(1)} ${Y(g, cy + r * Math.sin(a)).toFixed(1)}`;
  });
  return (close ? `M ${X(g, cx)} ${Y(g, cy)} L ` : 'M ') + pts.join(' L ') + (close ? ' Z' : '');
};

// ---------- SVG pieces ----------
export const Svg: React.FC<{ o?: number; children: React.ReactNode }> = ({ o = 1, children }) =>
  o <= 0 ? null : (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      {children}
    </svg>
  );

export const Coin: React.FC<{ g: G; x: number; y: number; fill?: string; stroke?: string; sw?: number; o?: number; scale?: number }> = ({ g, x, y, fill = COIN, stroke = C.ink, sw = 3, o = 1, scale = 1 }) => (
  <circle cx={X(g, x)} cy={Y(g, y)} r={g.k * scale} fill={fill} stroke={stroke} strokeWidth={sw} opacity={o} />
);

export const FixedCoins: React.FC<{ g: G; n: number; o?: (i: number) => number; label?: boolean }> = ({ g, n, o = () => 1 }) => (
  <>
    {centers(n).map((c, i) => (
      <g key={i} opacity={o(i)}>
        <Coin g={g} x={c} y={0} />
        <circle cx={X(g, c)} cy={Y(g, 0)} r={4} fill="#8a91a0" />
      </g>
    ))}
  </>
);

/** The rolling coin with its purple arrow (turned by `phi` degrees, default 2 x sweep, clockwise). */
export const Rolling: React.FC<{ g: G; p: Path; sw: number; phi?: number; o?: number; arrow?: boolean; at?: [number, number]; dashed?: boolean }> = ({ g, p, sw, phi, o = 1, arrow = true, at, dashed }) => {
  const [px, py] = at ?? pos(p, sw);
  const cx = X(g, px);
  const cy = Y(g, py);
  const r = g.k;
  const ph = phi ?? 2 * sw;
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={r} fill={ROLL} stroke={ROLL_EDGE} strokeWidth={4} strokeDasharray={dashed ? '10 8' : undefined} />
      {arrow && (
        <g transform={`translate(${cx} ${cy}) rotate(${ph})`}>
          <line x1={0} y1={0} x2={0} y2={-r * 0.62} stroke={ARROW} strokeWidth={Math.max(5, r * 0.09)} strokeLinecap="round" />
          <polygon points={`0,${-r * 0.97} ${-r * 0.2},${-r * 0.58} ${r * 0.2},${-r * 0.58}`} fill={ARROW} />
          <circle r={Math.max(5, r * 0.08)} fill={ARROW} />
        </g>
      )}
      {!arrow && <circle cx={cx} cy={cy} r={Math.max(5, r * 0.07)} fill={ROLL_EDGE} />}
    </g>
  );
};

/** Dot at the rolling coin's center. */
export const Dot: React.FC<{ g: G; x: number; y: number; r?: number; color?: string; o?: number }> = ({ g, x, y, r = 9, color = ARROW, o = 1 }) => (
  <circle cx={X(g, x)} cy={Y(g, y)} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />
);

/** Faint circles of radius 2 around each coin + dashed outline: the center path, drawn `p` of the way. */
export const PathLine: React.FC<{ g: G; path: Path; s0?: number; s1?: number; color?: string; width?: number; dashed?: boolean; o?: number }> = ({ g, path, s0 = 0, s1, color = PATH, width = SW, dashed, o = 1 }) => {
  const d = trace(g, path, s0, s1 ?? path.total);
  if (!d || o <= 0 || (s1 ?? path.total) - s0 < 0.5) return null;
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? '4 16' : undefined} opacity={o} />;
};

// ---------- HTML pieces ----------
export const Lab: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; bg?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, bg, center = true, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, calc(-50% + ${(1 - o) * 12}px))`, fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap', opacity: o, ...(bg && { background: 'rgba(255,255,255,0.92)', borderRadius: 16, padding: '2px 14px' }) }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 56, color = C.ink, center, w = 900, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = '#5b6475', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 12));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: o, ...style }}>
      {children}
    </div>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.28} />
  </Sequence>
);

/** Green answer chip. Appears at `start`; the chime is separate. */
export const Chip: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 28, padding: '10px 40px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', opacity: p, transform: `scale(${0.7 + 0.3 * p})`, transformOrigin: '0 50%', boxShadow: '0 14px 34px rgba(33,196,93,0.35)' }}>
      {children}
    </div>
  );
};

export const ChoiceRow: React.FC<{ x: number; y: number; start: number; pulse?: number; wrap?: boolean; size?: number; flow?: boolean }> = ({ x, y, start, pulse, wrap = true, size = 44, flow }) => {
  const f = useCurrentFrame();
  const vals = ['720', '1080', '1200', '1440', '1800'];
  return (
    <div style={{ position: flow ? 'relative' : 'absolute', left: x, top: y, display: 'flex', flexWrap: wrap ? 'wrap' : 'nowrap', gap: 14, width: 900, opacity: ease(f, start, 14) }}>
      {vals.map((v, i) => {
        const pl = pulse === undefined ? 0 : Math.max(0, 1 - Math.abs(f - (pulse + i * 12)) / 12);
        return (
          <div key={i} style={{ background: C.card, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `5px solid ${C.line}`, transform: `scale(${1 + pl * 0.12})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}°
          </div>
        );
      })}
    </div>
  );
};

/** Smoothly maps frame f within [a, b] to [from, to]. */
export const run = (f: number, a: number, b: number, from: number, to: number) => from + (to - from) * ease(f, a, Math.max(1, b - a));
export const lin = (f: number, a: number, b: number, from: number, to: number) => from + (to - from) * Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a)));
export { clamp };
