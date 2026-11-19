import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-18-cube-tunnel';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// color meanings: one each, whole video
export const PAINT = '#7b61ff'; // outside paint
export const TUN = '#f59e0b'; // tunnel paint
export const WOOD = '#f2d9a6'; // bare cube
export const DARK = '#333333'; // the hole
export const ERR = C.red;
export const OK = C.green;
export const SLATE = '#5b6475';
export const cl = (v: number) => Math.max(0, Math.min(1, v));
/** Screen shift of moving (u, w, h) units from the origin. */
export const shift = (p: Proj, u: number, w: number, h: number): [number, number] => { const a = pt(p, 0, 0, 0); const b = pt(p, u, w, h); return [b[0] - a[0], b[1] - a[1]]; };

// ---------- colors ----------
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, p: number) => {
  const A = hex(a);
  const B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * p).toString(16).padStart(2, '0')).join('');
};
/** Face shade of a base color: top lighter, left darker. */
const shade = (c: string, face: 'top' | 'left' | 'front') => (face === 'top' ? mix(c, '#ffffff', 0.35) : face === 'left' ? mix(c, '#000000', 0.16) : c);

export type CellFx = {
  o?: number; // opacity
  dx?: number;
  dy?: number;
  base?: string; // base color of the cube (default wood / grey)
  top?: string; // per-face overrides (already shaded)
  left?: string;
  front?: string;
  hide?: boolean;
};

export type Proj = { n: number; ox: number; oy: number; k?: number };
export const P5: Proj = { n: 5, ox: 560, oy: 830 };
export const P7: Proj = { n: 7, ox: 560, oy: 830 };
const ax = (p: Proj) => (292.5 * (p.k ?? 1)) / p.n;
const ay = (p: Proj) => (169 * (p.k ?? 1)) / p.n;
const az = (p: Proj) => (338 * (p.k ?? 1)) / p.n;
/** Screen point of corner (u, w, h), u left→right on the front face, w depth, h up. */
export const pt = (p: Proj, u: number, w: number, h: number): [number, number] => [p.ox + ax(p) * (u - w), p.oy - ay(p) * (u + w) - az(p) * h];
const poly = (pts: [number, number][]) => pts.map((q) => q.join(',')).join(' ');

export const GREY = { top: '#f2f2f2', left: '#bfbfbf', front: '#d9d9d9' };

/** The isometric cube, drawn cell by cell, far to near. Tunnel cells are cells (c, d, c). */
export const Iso: React.FC<{
  p: Proj;
  fx?: (x: number, d: number, z: number) => CellFx;
  grey?: boolean; // the bank's grey shades instead of wood
  tunnel?: 'open' | 'solid' | ((d: number) => boolean); // open = tunnel cells removed; function = removed for those d
  farDark?: number; // opacity of the dark far end of the tunnel
  edge?: number;
  late?: (x: number, d: number, z: number) => boolean; // drawn after everything else (popped-out cubes)
  far?: [number, number]; // offset of the dark far end
  box?: [number, number, number, number]; // viewBox override (thumbnail)
}> = ({ p, fx, grey, tunnel = 'solid', farDark = 0.85, edge = 1.5, late, far = [0, 0], box }) => {
  const n = p.n;
  const c = Math.floor(n / 2);
  const removed = (x: number, d: number, z: number) => x === c && z === c && (tunnel === 'open' || (typeof tunnel === 'function' && tunnel(d)));
  const cells: [number, number, number][] = [];
  for (let x = 0; x < n; x++) for (let d = 0; d < n; d++) for (let z = 0; z < n; z++) cells.push([x, d, z]);
  const key = (a: [number, number, number]) => (late?.(a[0], a[1], a[2]) ? -1000 : 0) + a[0] + a[1] - a[2];
  cells.sort((a, b) => key(b) - key(a));
  const fxs = new Map<string, CellFx>();
  for (const [x, d, z] of cells) fxs.set(`${x},${d},${z}`, fx ? fx(x, d, z) : {});
  const solid = (x: number, d: number, z: number) => {
    if (x < 0 || d < 0 || z < 0 || x >= n || d >= n || z >= n) return false;
    if (removed(x, d, z)) return false;
    const f = fxs.get(`${x},${d},${z}`)!;
    return !f.hide && (f.o ?? 1) >= 1 && !f.dx && !f.dy;
  };
  const anyOpen = tunnel !== 'solid';
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, ...(box && { width: '100%', height: '100%' }) }} {...(box ? { viewBox: box.join(' ') } : { width: 1920, height: 1080, viewBox: '0 0 1920 1080' })}>
      {anyOpen && farDark > 0 && (
        <polygon transform={`translate(${far[0]} ${far[1]})`} points={poly([pt(p, c, n, c), pt(p, c + 1, n, c), pt(p, c + 1, n, c + 1), pt(p, c, n, c + 1)])} fill={DARK} opacity={farDark} />
      )}
      {cells.map(([x, d, z]) => {
        if (removed(x, d, z)) return null;
        const f = fxs.get(`${x},${d},${z}`)!;
        if (f.hide) return null;
        const base = f.base ?? WOOD;
        const col = (face: 'top' | 'left' | 'front') => f[face] ?? (grey ? GREY[face] : shade(base, face));
        const faces: React.ReactNode[] = [];
        if (!solid(x, d, z + 1) || f.dx || f.dy || (f.o ?? 1) < 1)
          faces.push(<polygon key="t" points={poly([pt(p, x, d, z + 1), pt(p, x + 1, d, z + 1), pt(p, x + 1, d + 1, z + 1), pt(p, x, d + 1, z + 1)])} fill={col('top')} />);
        if (!solid(x - 1, d, z) || f.dx || f.dy || (f.o ?? 1) < 1)
          faces.push(<polygon key="l" points={poly([pt(p, x, d, z), pt(p, x, d + 1, z), pt(p, x, d + 1, z + 1), pt(p, x, d, z + 1)])} fill={col('left')} />);
        if (!solid(x, d - 1, z) || f.dx || f.dy || (f.o ?? 1) < 1)
          faces.push(<polygon key="f" points={poly([pt(p, x, d, z), pt(p, x + 1, d, z), pt(p, x + 1, d, z + 1), pt(p, x, d, z + 1)])} fill={col('front')} />);
        return (
          <g key={`${x}${d}${z}`} opacity={f.o ?? 1} transform={`translate(${f.dx ?? 0} ${f.dy ?? 0})`} stroke={DARK} strokeWidth={edge} strokeLinejoin="round">
            {faces}
          </g>
        );
      })}
    </svg>
  );
};

/** A faint dashed outline of the whole cube (3 visible faces), e.g. the ghost of a peeled shell. */
export const GhostCube: React.FC<{ p: Proj; o: number }> = ({ p, o }) => {
  const n = p.n;
  const A = pt(p, 0, 0, 0), B = pt(p, n, 0, 0), Cc = pt(p, n, 0, n), D = pt(p, 0, 0, n), E = pt(p, 0, n, n), F = pt(p, n, n, n), G = pt(p, 0, n, 0);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <g fill="none" stroke={C.muted} strokeWidth={3} strokeDasharray="10 9" strokeLinejoin="round">
        <polygon points={poly([A, B, Cc, D])} />
        <polygon points={poly([D, Cc, F, E])} />
        <polygon points={poly([A, D, E, G])} />
      </g>
    </svg>
  );
};

// ---------- helpers on cells ----------
export const isOutside = (n: number, x: number, d: number, z: number) => x === 0 || d === 0 || z === 0 || x === n - 1 || d === n - 1 || z === n - 1;
export const inHidden = (n: number, x: number, d: number, z: number) => x >= 1 && x <= n - 2 && d >= 1 && d <= n - 2 && z >= 1 && z <= n - 2;
/** Outer-surface paint on the visible faces of a cell (front d=0, left x=0, top z=n-1). */
export const outsidePaint = (n: number, x: number, d: number, z: number, amt = 1): CellFx => {
  const o: CellFx = {};
  const k = (face: 'top' | 'left' | 'front') => shade(mix(WOOD, PAINT, amt), face);
  if (d === 0) o.front = k('front');
  if (x === 0) o.left = k('left');
  if (z === n - 1) o.top = k('top');
  return o;
};
/** Tunnel paint on the visible walls: floor = top of (c,d,c-1), right wall = left face of (c+1,d,c). */
export const tunnelPaint = (n: number, x: number, d: number, z: number, amt = 1): CellFx => {
  const c = Math.floor(n / 2);
  const o: CellFx = {};
  if (x === c && z === c - 1) o.top = shade(mix(WOOD, TUN, amt), 'top');
  if (x === c + 1 && z === c) o.left = shade(mix(WOOD, TUN, amt), 'left');
  return o;
};
export const merge = (...a: CellFx[]): CellFx => Object.assign({}, ...a);

// ---------- 3D position of a cell's center (for labels) ----------
export const cellPt = (p: Proj, x: number, d: number, z: number) => pt(p, x + 0.5, d + 0.5, z + 0.5);

// ---------- flat slice ----------
export type SliceFx = { fill?: string; mark?: string; markColor?: string; o?: number; outline?: string; hole?: boolean };
/** A face-on slice: n × n cells, x left→right, z bottom→top; the center cell is the hole. */
export const Slice: React.FC<{ n: number; cell: number; x0: number; y0: number; fx: (x: number, z: number) => SliceFx; fontSize?: number }> = ({ n, cell, x0, y0, fx, fontSize = 56 }) => {
  const c = Math.floor(n / 2);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {range(n).flatMap((x) =>
        range(n).map((z) => {
          const f = fx(x, z);
          const hole = x === c && z === c;
          const px = x0 + x * cell;
          const py = y0 + (n - 1 - z) * cell;
          return (
            <g key={`${x}${z}`} opacity={f.o ?? 1}>
              <rect x={px + 2} y={py + 2} width={cell - 4} height={cell - 4} rx={cell * 0.1} fill={hole ? DARK : f.fill ?? WOOD} stroke={f.outline ?? DARK} strokeWidth={f.outline ? 8 : 1.5} />
              {f.mark && (
                <text x={px + cell / 2} y={py + cell / 2 + fontSize * 0.36} textAnchor="middle" fontSize={fontSize} fontWeight={900} fill={f.markColor ?? DARK}>
                  {f.mark}
                </text>
              )}
            </g>
          );
        }),
      )}
    </svg>
  );
};

// ---------- show/hide window ----------
export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 10)) * (1 - ease(f, b, 10));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ---------- text pieces ----------
export const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = SLATE, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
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

/** A math row (KaTeX) that fades in. */
export const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 72, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Chip row of the five choices. `state(i)` = 'green' | 'red' | undefined. */
export const ChoiceRow: React.FC<{ x: number; y: number; flow?: boolean; start: number; pulse?: number; state?: (i: number) => 'green' | 'red' | undefined; vals?: string[] }> = ({ x, y, flow, start, pulse, state, vals = ['9', '12', '18', '24', '27'] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: flow ? 'relative' : 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: ease(f, start, 14) }}>
      {vals.map((v, i) => {
        const s = state?.(i);
        const pl = pulse === undefined ? 0 : Math.max(0, 1 - Math.abs(f - (pulse + i * 14)) / 14);
        return (
          <div key={i} style={{ position: 'relative', background: s === 'green' ? OK : C.card, color: s === 'green' ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `5px solid ${s === 'red' ? ERR : s === 'green' ? OK : C.line}`, transform: `scale(${1 + pl * 0.12})` }}>
            <span style={{ color: s === 'green' ? '#fff' : C.muted, fontSize: 36, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
            {s === 'red' && <span style={{ position: 'absolute', right: -14, top: -26, background: ERR, color: '#fff', borderRadius: '50%', width: 44, height: 44, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✗</span>}
          </div>
        );
      })}
    </div>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.28} />
  </Sequence>
);

/** Pulsing "5" / "7" edge labels around the cube. */
export const EdgeLabels: React.FC<{ p: Proj; pulse?: number; o?: number }> = ({ p, pulse, o = 1 }) => {
  const f = useCurrentFrame();
  const n = p.n;
  const s = pulse === undefined ? 1 : 1 + 0.35 * Math.max(0, 1 - Math.abs(f - pulse) / 16);
  const spots: [number, number][] = [
    [pt(p, n / 2, 0, 0)[0] + 50, pt(p, n / 2, 0, 0)[1] + 50],
    [pt(p, 0, n / 2, 0)[0] - 50, pt(p, 0, n / 2, 0)[1] + 50],
    [pt(p, n, 0, n / 2)[0] + 50, pt(p, n, 0, n / 2)[1]],
  ];
  return (
    <>
      {spots.map(([x, y], i) => (
        <div key={i} style={{ position: 'absolute', left: x - 30, top: y - 36, width: 60, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.ink, opacity: o, transform: `scale(${s})` }}>
          {n}
        </div>
      ))}
    </>
  );
};
