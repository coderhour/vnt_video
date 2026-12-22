import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { FB, GRN, MUTED, OK, RED, VIO, pulse, type Pt } from './kit';

export const HX = 1000; // right panel x
export const AMB = C.amber;
export const GREY = '#9aa5b1';
export const WORD = 'RURRUUURRURU'; // valid sample path

// ---------- geometry ----------
export type Lt = { ox: number; oy: number; u: number };
export const L0: Lt = { ox: 260, oy: 800, u: 100 };
export const P = (x: number, y: number, L: Lt = L0): Pt => [L.ox + L.u * x, L.oy - L.u * y];

/** Path counts in the lane |x - y| <= w on the (0..n)^2 grid. */
export const makeT = (n: number, w: number) => {
  const T: Record<string, number> = {};
  for (let y = 0; y <= n; y++)
    for (let x = 0; x <= n; x++) {
      if (Math.abs(x - y) > w) continue;
      T[`${x},${y}`] = x === 0 && y === 0 ? 1 : (T[`${x - 1},${y}`] ?? 0) + (T[`${x},${y - 1}`] ?? 0);
    }
  return T;
};
export const T6 = makeT(6, 2);
export const gv = (T: Record<string, number>, x: number, y: number) => T[`${x},${y}`] ?? 0;
export const inLane = (x: number, y: number, w: number) => Math.abs(x - y) <= w;

export const stepPts = (word: string, from: Pt = [0, 0]): Pt[] => {
  const pts: Pt[] = [from];
  let [x, y] = from;
  for (const ch of word) {
    if (ch === 'R') x += 1;
    else y += 1;
    pts.push([x, y]);
  }
  return pts;
};

// ---------- SVG pieces (inside <Stage>) ----------
/** Dot grid with the green lane band (w = half-width; null = no lane). */
export const LaneGrid: React.FC<{ n?: number; w?: number | null; L?: Lt; bandO?: number; hot?: number; o?: number; dotsO?: number }> = ({ n = 6, w = 2, L = L0, bandO = 1, hot = 0, o = 1, dotsO = 1 }) => {
  const s = L.u / 100;
  const poly: Pt[] | null = w === null ? null : [[0, 0], [w, 0], [n, n - w], [n, n], [n - w, n], [0, w]];
  const d = poly ? poly.map((p, i) => `${i ? 'L' : 'M'}${P(p[0], p[1], L).join(' ')}`).join(' ') + 'Z' : '';
  return (
    <g opacity={o}>
      {poly && (
        <g opacity={bandO}>
          <path d={d} fill={GRN} fillOpacity={0.15 + 0.2 * hot} stroke="none" />
          <path d={`M${P(w!, 0, L).join(' ')} L${P(n, n - w!, L).join(' ')} M${P(0, w!, L).join(' ')} L${P(n - w!, n, L).join(' ')}`} stroke={GRN} strokeOpacity={0.75} strokeWidth={(5 + 5 * hot) * s} fill="none" strokeLinecap="round" />
        </g>
      )}
      <g opacity={dotsO}>
        {Array.from({ length: (n + 1) * (n + 1) }, (_, k) => {
          const x = k % (n + 1);
          const y = Math.floor(k / (n + 1));
          const on = w === null || inLane(x, y, w);
          const [px, py] = P(x, y, L);
          return <circle key={k} cx={px} cy={py} r={(on ? 12 : 8) * s} fill={on ? C.ink : '#cfd4de'} />;
        })}
      </g>
    </g>
  );
};

export const PathS: React.FC<{ word: string; prog: number; color?: string; w?: number; L?: Lt; o?: number; from?: Pt }> = ({ word, prog, color = VIO, w = 14, L = L0, o = 1, from = [0, 0] }) => {
  if (prog <= 0.001 || o <= 0.001) return null;
  const d = stepPts(word, from).map((p, i) => `${i ? 'L' : 'M'}${P(p[0], p[1], L).join(' ')}`).join(' ');
  return <path d={d} pathLength={1} stroke={color} strokeWidth={w * (L.u / 100)} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${prog} 2`} opacity={o} />;
};

export const XMark: React.FC<{ at: Pt; start: number; size?: number }> = ({ at: [x, y], start, size = 30 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  const k = size * 0.4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={size} fill={RED} />
      <path d={`M${-k} ${-k} L${k} ${k} M${k} ${-k} L${-k} ${k}`} stroke="#fff" strokeWidth={size * 0.22} strokeLinecap="round" />
    </g>
  );
};

export const Ring: React.FC<{ p: Pt; color: string; r?: number; o?: number; w?: number; L?: Lt }> = ({ p, color, r = 46, o = 1, w = 6, L = L0 }) => {
  if (o <= 0.001) return null;
  const [x, y] = P(p[0], p[1], L);
  return <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} />;
};

/** Number tag centred on a dot (pops at frame `at`). */
export const Tag: React.FC<{ p: Pt; v: number | string; at?: number; size?: number; color?: string; ring?: string; o?: number; plain?: boolean; grow?: number; L?: Lt; dx?: number; dy?: number }> = ({ p, v, at: a = -99, size = 40, color = C.ink, ring, o = 1, plain = false, grow = 0, L = L0, dx = 0, dy = 0 }) => {
  const f = useCurrentFrame();
  if (f < a || o <= 0.001) return null;
  const [x, y] = P(p[0], p[1], L);
  const s = pop(f, a) * (1 + grow * 0.25);
  const t = String(v);
  const w = Math.max(size * 1.1, t.length * size * 0.56 + size * 0.4);
  const h = size * 1.26;
  return (
    <g transform={`translate(${x + dx} ${y + dy}) scale(${s})`} opacity={o}>
      {!plain && <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.3} fill="#fff" stroke={ring ?? 'rgba(30,40,80,0.16)'} strokeWidth={ring ? 6 : 2} />}
      <text textAnchor="middle" dominantBaseline="central" y={2} fontSize={size} fontWeight={900} fill={color}>
        {t}
      </text>
    </g>
  );
};

export const LArr: React.FC<{ a: Pt; b: Pt; color: string; start: number; end?: number; gap?: number; w?: number; L?: Lt }> = ({ a, b, color, start, end, gap = 30, w = 9, L = L0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  const [x1, y1] = P(a[0], a[1], L);
  const [x2, y2] = P(b[0], b[1], L);
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const sx = x1 + ux * gap;
  const sy = y1 + uy * gap;
  const ex = x2 - ux * gap;
  const ey = y2 - uy * gap;
  const hl = w * 2.1;
  const hx = ex - ux * hl;
  const hy = ey - uy * hl;
  return (
    <g opacity={o}>
      <line x1={sx} y1={sy} x2={hx} y2={hy} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d={`M${ex} ${ey} L${hx - uy * hl * 0.6} ${hy + ux * hl * 0.6} L${hx + uy * hl * 0.6} ${hy - ux * hl * 0.6}Z`} fill={color} />
    </g>
  );
};

/** Table value tags for every lane dot; `show` gives the pop frame (undefined: hidden). */
export const TagGrid: React.FC<{ T: Record<string, number>; n: number; show: (x: number, y: number) => number | undefined; size?: number; o?: (x: number, y: number) => number; skip?: (x: number, y: number) => boolean }> = ({ T, n, show, size = 40, o, skip }) => (
  <g>
    {Array.from({ length: (n + 1) * (n + 1) }, (_, k) => {
      const x = k % (n + 1);
      const y = Math.floor(k / (n + 1));
      if (!(`${x},${y}` in T) || skip?.(x, y)) return null;
      const a = show(x, y);
      if (a === undefined) return null;
      return <Tag key={k} p={[x, y]} v={T[`${x},${y}`]} at={a} size={size} o={o ? o(x, y) : 1} />;
    })}
  </g>
);

/** Faint grey zeros on the dots outside the lane; zero k pops at times[k] (default: shown). */
export const Zeros: React.FC<{ n?: number; w?: number; times?: number[]; o?: number }> = ({ n = 6, w = 2, times, o = 1 }) => {
  const pts: Pt[] = [];
  for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) if (!inLane(x, y, w)) pts.push([x, y]);
  return (
    <g>
      {pts.map((p, i) => (
        <Tag key={i} p={p} v={0} plain color={GREY} size={34} at={times ? times[i] : -99} o={o} />
      ))}
    </g>
  );
};
export const countOutside = (n = 6, w = 2) => {
  let c = 0;
  for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) if (!inLane(x, y, w)) c++;
  return c;
};

// ---------- HTML pieces ----------
export const Glyph: React.FC<{ ch: 'R' | 'U'; size?: number }> = ({ ch, size = 56 }) => {
  const d = ch === 'R' ? 'M6 20 H50 M38 8 L50 20 L38 32' : 'M28 36 V4 M16 16 L28 4 L40 16';
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 56 40" style={{ verticalAlign: 'middle', margin: '0 6px' }}>
      <path d={d} stroke={ch === 'R' ? GRN : VIO} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const CH = ['64', '486', '540', '792', '924'];
export const Choices: React.FC<{ x: number; y: number; start?: number; size?: number; wrapW?: number; okAt?: number }> = ({ x, y, start = -20, size = 42, wrapW, okAt }) => {
  const f = useCurrentFrame();
  const g = okAt !== undefined ? ease(f, okAt, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: wrapW, display: 'flex', flexWrap: wrapW ? 'wrap' : undefined, gap: 14, ...fadeUp(f, start, 10) }}>
      {CH.map((c, i) => {
        const win = i === 1 && g > 0;
        return (
          <div key={i} style={{ background: win ? OK : C.card, color: win ? '#fff' : C.ink, borderRadius: 18, padding: '8px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: win ? `scale(${1 + 0.1 * g})` : undefined }}>
            <span style={{ color: win ? '#fff' : MUTED, fontSize: size * 0.72, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: number[]; variant?: boolean }> = ({ x, y, w, size = 36, start = -30, m = [], variant = false }) => {
  const f = useCurrentFrame();
  const M = (i: number, children: React.ReactNode) => <Mark on={m[i] ?? -9999}>{children}</Mark>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '22px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {variant ? (
        <>
          A path goes {M(0, 'from (0, 0) to (5, 5)')}, one unit right or up per step. {M(1, 'x and y differ by at most 2')} at every point. {M(2, 'How many such paths are there?')}
        </>
      ) : (
        <>
          A path goes {M(0, 'from (0, 0) to (6, 6)')} on a grid. {M(1, 'Each step goes 1 unit right or 1 unit up.')} At every point (x, y) on the path, {M(2, 'x and y differ by at most 2')}. {M(3, 'How many such paths are there?')}
        </>
      )}
    </div>
  );
};

/** Keyframed smooth value: pts = [frame, value][]. */
export const kf = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, va] = pts[i];
    const [b, vb] = pts[i + 1];
    if (f < b) {
      const t = (f - a) / (b - a);
      return va + (vb - va) * t * t * (3 - 2 * t);
    }
  }
  return pts[pts.length - 1][1];
};
void interpolate;
void clamp;
void FB;
void pulse;
void RED;
void Tex;
