import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-diamond-dots-real-or-fake';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const TEAL = '#0891b2'; // x-y plane
export const PURPLE = '#7b61ff'; // u-v plane
export const RED = C.red;
export const GREEN = C.green;
export const NEUTRAL = '#8d96b3';
export const FAINT = '#cdd2e2';
export const DCOL = ['#0cc281', '#3c83f6', '#f59e0b', '#e0529c', '#0891b2'];

export type Geo = { ox: number; oy: number; u: number; m: number };
export const P = (g: Geo, x: number, y: number): [number, number] => [g.ox + g.u * x, g.oy - g.u * y];

/** Labelled axes (y / v up) with faint dots at every integer point. */
export const Axes: React.FC<{ g: Geo; color: string; h: string; v: string; start?: number; dots?: boolean; size?: number }> = ({ g, color, h, v, start = -8, dots = true, size = 46 }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const e = g.m + 0.75;
  const [x0, y0] = P(g, -e, 0);
  const [x1] = P(g, e, 0);
  const [, ya] = P(g, 0, -e);
  const [, yb] = P(g, 0, e);
  return (
    <g opacity={o}>
      {dots && range(2 * g.m + 1).flatMap((i) => range(2 * g.m + 1).map((j) => { const [cx, cy] = P(g, i - g.m, j - g.m); return <circle key={`${i}-${j}`} cx={cx} cy={cy} r={4.5} fill={FAINT} />; }))}
      <line x1={x0} y1={g.oy} x2={x1} y2={g.oy} stroke={color} strokeWidth={5} strokeLinecap="round" />
      <line x1={g.ox} y1={ya} x2={g.ox} y2={yb} stroke={color} strokeWidth={5} strokeLinecap="round" />
      <path d={`M ${x1 + 6} ${g.oy} l -18 -10 l 0 20 z`} fill={color} />
      <path d={`M ${g.ox} ${yb - 6} l -10 18 l 20 0 z`} fill={color} />
      <text x={x1 + 22} y={g.oy + 16} fontSize={size} fontWeight={900} fontStyle="italic" fill={color}>{h}</text>
      <text x={g.ox + 20} y={yb + 8} fontSize={size} fontWeight={900} fontStyle="italic" fill={color}>{v}</text>
    </g>
  );
};

/** A dot that pops in at `start`. */
export const Dot: React.FC<{ g: Geo; x: number; y: number; start: number; r?: number; fill?: string; stroke?: string; sw?: number; end?: number; hollow?: boolean }> = ({ g, x, y, start, r = 11, fill = NEUTRAL, stroke, sw = 4, end, hollow }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const [cx, cy] = P(g, x, y);
  return <circle cx={cx} cy={cy} r={r * s} fill={hollow ? '#fff' : fill} stroke={stroke ?? (hollow ? fill : 'none')} strokeWidth={sw} strokeDasharray={hollow ? '6 5' : undefined} />;
};

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, solid, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; end?: number }> = ({ x, y, ok, start, size = 56, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** In-SVG check / cross badge on a dot. */
export const SvgMk: React.FC<{ g: Geo; x: number; y: number; ok: boolean; start: number; r?: number }> = ({ g, x, y, ok, start, r = 20 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0.01) return null;
  const [cx, cy] = P(g, x, y);
  const col = ok ? C.green : C.red;
  const k = r * 0.42;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <circle r={r} fill={col} stroke="#fff" strokeWidth={4} />
      {ok ? <path d={`M ${-k} ${0} L ${-k * 0.25} ${k * 0.8} L ${k} ${-k * 0.7}`} stroke="#fff" strokeWidth={r * 0.28} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d={`M ${-k} ${-k} L ${k} ${k} M ${k} ${-k} L ${-k} ${k}`} stroke="#fff" strokeWidth={r * 0.28} fill="none" strokeLinecap="round" />}
    </g>
  );
};

export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, w, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '0 16px', width: w ? w : undefined } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.primary, size = 52, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: C.card, borderLeft: `10px solid ${color}`, borderRadius: 18, padding: '14px 28px', fontSize: size, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{children}</div>
  );
};

/** Answer pill with a chime. */
export const AnswerChip: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 100 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 999, padding: '6px 48px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>}
    </>
  );
};

/** Coloured Tex helpers. */
export const tc = (c: string, s: string) => `{\\color{${c}}${s}}`;
export const tR = (s: string) => tc('#ef4343', s);
export const tG = (s: string) => tc('#16a34a', s);
export const tP = (s: string) => tc('#7b61ff', s);
export const tT = (s: string) => tc('#0891b2', s);

// ---- the maths (same as verify.py)
export const inDiamond = (u: number, v: number) => Math.abs(u) + Math.abs(v) <= 6;
export const isReal = (u: number, v: number) => (((u + v) % 3) + 3) % 3 === 0;
export const diamondDots = (): [number, number][] => range(13).flatMap((i) => range(13).map((j): [number, number] => [i - 6, 6 - j])).filter(([u, v]) => inDiamond(u, v));
export const inRect = (x: number, y: number, lim = 6, d = 2) => Math.abs(x - y) <= d && Math.abs(x + y) <= lim;
/** Dots on diagonal x - y = d inside |x+y| <= lim, ordered by x. */
export const diag = (d: number, lim: number): [number, number][] => range(21).map((i) => i - 10).filter((x) => Math.abs(2 * x - d) <= lim).map((x): [number, number] => [x, x - d]);
