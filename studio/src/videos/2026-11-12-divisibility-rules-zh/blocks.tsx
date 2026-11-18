import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';

// ---------- colours (one meaning each, whole video) ----------
export const GREEN = C.primary; // kept pieces / made of nines (fours, eights)
export const VIOLET = C.violet; // divisors, elevens
export const AMBER = C.amber; // extras / digit sum / small piece
export const AMBER_D = '#d98400';
export const SLATE = '#9aa5b8';
export const NEUTRAL = '#e8edf5';
export const RED = C.red;

export const cc = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tG = (s: string) => cc('#0cc281', s);
export const tAm = (s: string) => cc('#f59f0a', s);
export const tVi = (s: string) => cc('#7b61ff', s);
export const tR = (s: string) => cc('#ef4343', s);

export const F = (f: number, a: number, d = 12) => ease(f, a, d);

// ---------- paint / cube engine ----------
export type RGBA = [number, number, number, number];
export type Paint = { fill: RGBA; stroke: RGBA; sw: number; dash?: boolean };
const rgba = (r: number, g: number, b: number, a = 1): RGBA => [r, g, b, a];
export const P_NEUT: Paint = { fill: rgba(232, 237, 245), stroke: rgba(154, 165, 184), sw: 1.5 };
export const P_GREEN: Paint = { fill: rgba(12, 194, 129, 0.35), stroke: rgba(12, 194, 129), sw: 2 };
export const P_VIOLET: Paint = { fill: rgba(123, 97, 255, 0.62), stroke: rgba(123, 97, 255), sw: 2 };
export const P_VIOLET2: Paint = { fill: rgba(123, 97, 255, 0.12), stroke: rgba(123, 97, 255, 0.55), sw: 2 };
export const P_AMBER: Paint = { fill: rgba(245, 159, 10), stroke: rgba(217, 132, 0), sw: 2 };
export const P_RED: Paint = { fill: rgba(239, 67, 67, 0.35), stroke: rgba(239, 67, 67), sw: 3 };
export const P_HOLE: Paint = { fill: rgba(245, 159, 10, 0.08), stroke: rgba(245, 159, 10), sw: 3, dash: true };
export const P_GHOST: Paint = { fill: rgba(232, 237, 245, 0), stroke: rgba(154, 165, 184, 0), sw: 1 };

const mixC = (a: RGBA, b: RGBA, t: number): RGBA => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
export const css = (c: RGBA) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${c[3].toFixed(3)})`;

export type Ev = { t: number; x?: number; y?: number; d?: number; paint?: Paint; lift?: number; scale?: number; hide?: boolean };
export type Cube = { id: string; x: number; y: number; ev: Ev[]; z?: number; glyph?: string };

const bez = Easing.bezier(0.33, 0, 0.2, 1);

/** State of one cube at frame f. Moves are pure translations (lift, slide, drop). */
export const cubeAt = (c: Cube, f: number) => {
  let x = c.x;
  let y = c.y;
  let lift = 0;
  let dx = 0;
  let dy = 0;
  let paint = P_NEUT;
  let hide = false;
  let scale = 1;
  const evs = [...c.ev].sort((a, b) => a.t - b.t);
  for (const e of evs) {
    const d = e.d ?? 25;
    const p = interpolate(f, [e.t, e.t + d], [0, 1], { ...clamp, easing: bez });
    if (e.x !== undefined || e.y !== undefined) {
      const nx = e.x ?? x;
      const ny = e.y ?? y;
      if (f >= e.t + d) {
        x = nx;
        y = ny;
      } else if (f > e.t) {
        lift = (e.lift ?? 30) * Math.sin(Math.PI * p);
        dx = (nx - x) * p;
        dy = (ny - y) * p;
      }
    }
    if (e.paint) {
      if (f >= e.t + (e.d ?? 10)) paint = e.paint;
      else if (f > e.t) {
        const pp = interpolate(f, [e.t, e.t + (e.d ?? 10)], [0, 1], clamp);
        paint = { fill: mixC(paint.fill, e.paint.fill, pp), stroke: mixC(paint.stroke, e.paint.stroke, pp), sw: paint.sw + (e.paint.sw - paint.sw) * pp, dash: pp > 0.5 ? e.paint.dash : paint.dash };
      }
    }
    if (e.hide !== undefined) {
      if (f >= e.t) hide = e.hide;
    }
    if (e.scale !== undefined) {
      const pp = interpolate(f, [e.t, e.t + (e.d ?? 10)], [0, 1], clamp);
      scale = scale + (e.scale - scale) * pp;
    }
  }
  return { x: x + dx, y: y + dy, lift, paint, hide, scale };
};

export const K = 26;

/** Draws cubes (size K). `appear` = frame each cube appears (default: always there). */
export const Cubes: React.FC<{ cubes: Cube[]; size?: number; appear?: (c: Cube) => number; skip?: (c: Cube) => boolean }> = ({ cubes, size = K, appear, skip }) => {
  const f = useCurrentFrame();
  const list = [...cubes].sort((a, b) => (a.z ?? 0) - (b.z ?? 0));
  return (
    <g>
      {list.map((c) => {
        if (skip?.(c)) return null;
        const s = cubeAt(c, f);
        if (s.hide) return null;
        const ap = appear ? ease(f, appear(c), 8) : 1;
        if (ap <= 0 || s.scale <= 0.01) return null;
        const sz = size * s.scale;
        const off = (size - sz) / 2;
        const yy = s.y - s.lift + off + (1 - ap) * -16;
        return (
          <g key={c.id} opacity={ap}>
            <rect x={s.x + off} y={yy} width={sz} height={sz} rx={3} fill={css(s.paint.fill)} stroke={css(s.paint.stroke)} strokeWidth={s.paint.sw} strokeDasharray={s.paint.dash ? '6 4' : undefined} />
            {c.glyph && (
              <text x={s.x + size / 2} y={yy + sz / 2 + 1} fontFamily={ZH_FONT} fontWeight={900} fontSize={sz * 0.95} textAnchor="middle" dominantBaseline="central" fill={AMBER_D}>
                {c.glyph}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** Build a w x h flat/rod grid of cubes: cube (col,row) with row 0 at the bottom; origin = bottom-left px. */
export const grid = (idp: string, ox: number, oyBottom: number, cols: number, rows: number, size = K): Cube[] =>
  Array.from({ length: cols * rows }, (_, n) => {
    const col = n % cols;
    const row = Math.floor(n / cols);
    return { id: `${idp}-${col}-${row}`, x: ox + col * size, y: oyBottom - (row + 1) * size, ev: [] };
  });

export const cubeOf = (cubes: Cube[], idp: string, col: number, row: number) => cubes.find((c) => c.id === `${idp}-${col}-${row}`)!;

// ---------- digit tiles ----------
export type TileSpec = { ch: string | null; kind?: 'plain' | 'letter' | 'box'; glow?: number; red?: number; fill?: string; dx?: number; dy?: number; o?: number; ring?: string; ringO?: number };

/** A row of digit tiles, `s` scales the 88x110 tile. */
export const Tiles: React.FC<{ x: number; y: number; tiles: TileSpec[]; s?: number; start?: number; gap?: number }> = ({ x, y, tiles, s = 1, start, gap = 12 }) => {
  const f = useCurrentFrame();
  const w = 88 * s;
  const h = 110 * s;
  const g = gap * s;
  const fu = start === undefined ? {} : fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: g, ...fu }}>
      {tiles.map((t, i) => {
        const glow = t.glow ?? 0;
        const red = t.red ?? 0;
        const box = t.kind === 'box';
        const letter = t.kind === 'letter';
        const border = red > 0 ? RED : t.ring ? t.ring : letter ? VIOLET : box ? SLATE : glow > 0 ? AMBER : C.line;
        const bg = t.fill ?? (red > 0 ? `rgba(239,67,67,${0.14 * red})` : glow > 0 ? `rgba(245,159,10,${0.3 * glow})` : box ? 'transparent' : C.card);
        return (
          <div
            key={i}
            style={{
              width: w,
              height: h,
              borderRadius: 18 * s,
              background: bg,
              border: `${(box ? 4 : letter || glow > 0 || red > 0 || t.ring ? 5 : 3) * Math.max(0.6, s)}px ${box ? 'dashed' : 'solid'} ${border}`,
              boxShadow: box ? 'none' : '0 4px 14px rgba(30,40,80,0.07)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: ZH_FONT,
              fontWeight: 900,
              fontSize: 72 * s,
              color: letter ? VIOLET : red > 0 ? RED : C.ink,
              transform: `translate(${t.dx ?? 0}px, ${t.dy ?? 0}px)`,
              opacity: t.o ?? 1,
              boxSizing: 'border-box',
            }}
          >
            {t.ch}
          </div>
        );
      })}
    </div>
  );
};

/** Plain digit string -> specs. */
export const digits = (s: string, over?: Partial<TileSpec>): TileSpec[] => s.split('').map((ch) => ({ ch, ...over }));

/** Static flat picture (10x10 cells) at (x,y) top-left with the given cell size; `tint` fills all cells. */
export const FlatPic: React.FC<{ x: number; y: number; cell: number; tint?: Paint; o?: number; quarters?: number; qColor?: string; gridO?: number; cols?: number; rows?: number }> = ({ x, y, cell, tint = P_NEUT, o = 1, quarters = 0, qColor = GREEN, gridO = 1, cols = 10, rows = 10 }) => {
  if (o <= 0) return null;
  const W = cols * cell;
  const H = rows * cell;
  const gap = 12 * quarters;
  const q = (i: number, j: number) => {
    const w = (cols / 2) * cell;
    const h = (rows / 2) * cell;
    return <rect key={`${i}${j}`} x={x + i * (w + gap)} y={y + j * (h + gap)} width={w} height={h} fill={css([12, 194, 129, 0.35 * quarters])} stroke={qColor} strokeWidth={3 * quarters} opacity={quarters} />;
  };
  return (
    <g opacity={o}>
      <rect x={x} y={y} width={W} height={H} fill={css(tint.fill)} stroke={css(tint.stroke)} strokeWidth={2} />
      {Array.from({ length: cols - 1 }, (_, i) => (
        <line key={`v${i}`} x1={x + (i + 1) * cell} x2={x + (i + 1) * cell} y1={y} y2={y + H} stroke={SLATE} strokeWidth={1.2} opacity={0.7 * gridO} />
      ))}
      {Array.from({ length: rows - 1 }, (_, i) => (
        <line key={`h${i}`} x1={x} x2={x + W} y1={y + (i + 1) * cell} y2={y + (i + 1) * cell} stroke={SLATE} strokeWidth={1.2} opacity={0.7 * gridO} />
      ))}
      {quarters > 0 && [0, 1].flatMap((i) => [0, 1].map((j) => q(i, j)))}
    </g>
  );
};

/** Plain number label in SVG. */
export const T: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; o?: number; anchor?: 'middle' | 'start' | 'end'; weight?: number }> = ({ x, y, text, size = 48, color = C.ink, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={ZH_FONT} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

/** Curly brace under (dir=1) or above (dir=-1) the span x0..x1 at y. */
export const Brace: React.FC<{ x0: number; x1: number; y: number; dir?: 1 | -1; color: string; o?: number; h?: number; w?: number }> = ({ x0, x1, y, dir = 1, color, o = 1, h = 22, w = 5 }) => {
  if (o <= 0) return null;
  const m = (x0 + x1) / 2;
  const d = dir * h;
  return <path d={`M ${x0} ${y} Q ${x0} ${y + d} ${x0 + 24} ${y + d} L ${m - 24} ${y + d} Q ${m} ${y + d} ${m} ${y + d * 1.9} Q ${m} ${y + d} ${m + 24} ${y + d} L ${x1 - 24} ${y + d} Q ${x1} ${y + d} ${x1} ${y}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

export const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const f = useCurrentFrame();
  const p = pop(f, at);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', transform: `scale(${p})`, opacity: Math.min(1, p * 2), ...style }}>{children}</div>;
};
