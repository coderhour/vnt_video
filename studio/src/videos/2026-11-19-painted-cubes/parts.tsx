import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-19-painted-cubes';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const VIO = C.violet;
export const BLU = C.blue;
export const AMB = C.amber;
export const OK = C.green;
export const RED = C.red;
export const INK = C.ink;
export const TEAL = '#0ea5a4';
export const TANC = '#d9bf8f';
export const TAND = '#a8854a';
export const rng = (n: number) => Array.from({ length: n }, (_, i) => i);
/** KaTeX colour helpers (colours are fixed for the whole video). */
export const tl = (s: string) => `{\\color{${TEAL}}${s}}`;
export const N = tl('n');
export const N2 = tl('(n-2)');

// ---------- isometric lattice: (a, b, h) -> pixels. +a runs right-down, +b left-down, +h up ----------
export type Dims = [number, number, number];
export type Face = 'top' | 'left' | 'right';
export type Proj = (a: number, b: number, h: number) => Pt;
export const C3 = 0.866;
export const mkProj = (A: number, B: number, H: number, u: number, cx: number, cy: number): Proj => {
  const x0 = cx - ((A - B) / 2) * C3 * u;
  const y0 = cy - ((A + B) / 2 - H) * 0.5 * u;
  return (a, b, h) => [x0 + (a - b) * C3 * u, y0 + ((a + b) / 2 - h) * u];
};
export const pts = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');

export type Shade = Record<Face, string>;
export const PAINT: Shade = { top: '#a9eed6', left: '#63dcb2', right: '#2cc994' };
export const TAN: Shade = { top: '#ecdcbc', left: '#dcc497', right: '#c9ad7a' };
export const GREY: Shade = { top: '#f7f8fa', left: '#eceef2', right: '#dde0e6' };
export const SH_VIO: Shade = { top: '#9c88ff', left: VIO, right: '#5f45e0' };
export const SH_BLU: Shade = { top: '#6ea3f9', left: BLU, right: '#2c68cc' };
export const SH_AMB: Shade = { top: '#f9bb4d', left: AMB, right: '#cc8200' };
export const SHADES: Shade[] = [TAN, SH_AMB, SH_BLU, SH_VIO]; // index = number of painted faces
export const CATC = [TANC, AMB, BLU, VIO]; // colours by painted-face count
export const FACES: Face[] = ['top', 'left', 'right'];
const SLATE = '#7b8190';

const cellPts = (p: Proj, off: Dims, d: Dims, face: Face, i: number, j: number, w = 1, g = 1): Pt[] => {
  const [a0, b0, h0] = off;
  const [A, B, H] = d;
  if (face === 'top') {
    const h = h0 + H;
    return [p(a0 + i, b0 + j, h), p(a0 + i + w, b0 + j, h), p(a0 + i + w, b0 + j + g, h), p(a0 + i, b0 + j + g, h)];
  }
  if (face === 'left') {
    const b = b0 + B;
    return [p(a0 + i, b, h0 + j), p(a0 + i + w, b, h0 + j), p(a0 + i + w, b, h0 + j + g), p(a0 + i, b, h0 + j + g)];
  }
  const a = a0 + A;
  return [p(a, b0 + i, h0 + j), p(a, b0 + i + w, h0 + j), p(a, b0 + i + w, h0 + j + g), p(a, b0 + i, h0 + j + g)];
};
const faceSize = (d: Dims, face: Face): [number, number] => (face === 'top' ? [d[0], d[1]] : face === 'left' ? [d[0], d[2]] : [d[1], d[2]]);

/** A box of A x B x H unit cubes drawn as three big faces (optionally with the cut grid). */
export const IsoBox: React.FC<{
  p: Proj;
  d: Dims;
  off?: Dims;
  base?: Shade;
  stroke?: string;
  grid?: boolean;
  gridO?: number;
  sw?: number;
  opacity?: number;
  dash?: string;
  fill?: boolean;
}> = ({ p, d, off = [0, 0, 0], base = PAINT, stroke = SLATE, grid = false, gridO = 1, sw = 2.5, opacity = 1, dash, fill = true }) => (
  <g opacity={opacity}>
    {FACES.map((fc) => {
      const [ni, nj] = faceSize(d, fc);
      return (
        <g key={fc}>
          <polygon points={pts(cellPts(p, off, d, fc, 0, 0, ni, nj))} fill={fill ? base[fc] : 'none'} stroke={stroke} strokeWidth={sw * 1.5} strokeLinejoin="round" strokeDasharray={dash} />
          {grid &&
            gridO > 0 &&
            rng(nj).flatMap((j) =>
              rng(ni).map((i) => <polygon key={`${i}-${j}`} points={pts(cellPts(p, off, d, fc, i, j))} fill="none" stroke={stroke} strokeOpacity={0.55 * gridO} strokeWidth={sw} strokeLinejoin="round" />),
            )}
        </g>
      );
    })}
  </g>
);

export type CubeFill = { s: Shade; o?: number } | undefined;
/** The n x n x n cube as unit cubes: only exposed faces are drawn. Outer faces are paint-green, cut faces tan. */
export const IsoCubes: React.FC<{
  p: Proj;
  n: number;
  present?: (i: number, j: number, k: number) => boolean;
  fill?: (i: number, j: number, k: number) => CubeFill;
  stroke?: string;
  sw?: number;
  gridO?: number;
  opacity?: number;
  dx?: number;
  dy?: number;
}> = ({ p, n, present = () => true, fill, stroke = SLATE, sw = 2.5, gridO = 1, opacity = 1, dx = 0, dy = 0 }) => {
  const items: React.ReactNode[] = [];
  for (let s = 0; s <= 3 * (n - 1); s++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const k = s - i - j;
        if (k < 0 || k >= n || !present(i, j, k)) continue;
        const f = fill ? fill(i, j, k) : undefined;
        const faces: [Face, Pt[], boolean][] = [];
        if (k === n - 1 || !present(i, j, k + 1)) faces.push(['top', [p(i, j, k + 1), p(i + 1, j, k + 1), p(i + 1, j + 1, k + 1), p(i, j + 1, k + 1)], k === n - 1]);
        if (j === n - 1 || !present(i, j + 1, k)) faces.push(['left', [p(i, j + 1, k), p(i + 1, j + 1, k), p(i + 1, j + 1, k + 1), p(i, j + 1, k + 1)], j === n - 1]);
        if (i === n - 1 || !present(i + 1, j, k)) faces.push(['right', [p(i + 1, j, k), p(i + 1, j + 1, k), p(i + 1, j + 1, k + 1), p(i + 1, j, k + 1)], i === n - 1]);
        for (const [fc, ps, painted] of faces) {
          items.push(
            <polygon key={`${i}-${j}-${k}-${fc}`} points={pts(ps)} fill={painted ? PAINT[fc] : TAN[fc]} stroke={stroke} strokeOpacity={0.55 * gridO} strokeWidth={sw} strokeLinejoin="round" />,
          );
          if (f && (f.o ?? 1) > 0) items.push(<polygon key={`t${i}-${j}-${k}-${fc}`} points={pts(ps)} fill={f.s[fc]} fillOpacity={f.o ?? 1} stroke={stroke} strokeOpacity={0.55 * gridO} strokeWidth={sw} strokeLinejoin="round" />);
        }
      }
  return (
    <g opacity={opacity} transform={`translate(${dx} ${dy})`}>
      {items}
    </g>
  );
};

/** Number of painted faces of unit cube (i, j, k) in an n-cube painted on all six faces. */
export const paintCount = (n: number, i: number, j: number, k: number, bottomPainted = true) =>
  [i, j, k].filter((v) => v === 0 || v === n - 1).length - (bottomPainted ? 0 : k === 0 ? 1 : 0);
export const edgeCube = (n: number, i: number, j: number, k: number) => paintCount(n, i, j, k) === 2;

/** Visible edges of the n-cube (those not through the hidden back-bottom corner): lists of their middle cubes + 2 end cubes. */
export type Edge = { cubes: [number, number, number][]; ends: [number, number, number][] };
export const visibleEdges = (n: number): Edge[] => {
  const out: Edge[] = [];
  const E = [0, n - 1];
  for (let axis = 0; axis < 3; axis++)
    for (const u of E)
      for (const v of E) {
        if (u === 0 && v === 0) continue;
        const mk = (m: number): [number, number, number] => (axis === 0 ? [m, u, v] : axis === 1 ? [u, m, v] : [u, v, m]);
        out.push({ cubes: Array.from({ length: n - 2 }, (_, q) => mk(q + 1)), ends: [mk(0), mk(n - 1)] });
      }
  return out;
};

/** One unit cube icon with per-face colours (dashed outline only when `ghost`). */
export const Cube1: React.FC<{ x: number; y: number; u: number; sh: Shade; ghost?: string; opacity?: number }> = ({ x, y, u, sh, ghost, opacity = 1 }) => {
  const p = mkProj(1, 1, 1, u, x, y);
  return (
    <g opacity={opacity}>
      {FACES.map((fc) => (
        <polygon key={fc} points={pts(cellPts(p, [0, 0, 0], [1, 1, 1], fc, 0, 0))} fill={ghost ? 'none' : sh[fc]} stroke={ghost ?? SLATE} strokeWidth={ghost ? 6 : 3.5} strokeDasharray={ghost ? '12 9' : undefined} strokeLinejoin="round" />
      ))}
    </g>
  );
};

// ---------- text / layout helpers ----------
export const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; stroke?: boolean }> = ({ p, text, color = INK, size = 48, anchor = 'middle', stroke = true }) => (
  <text x={p[0]} y={p[1]} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={stroke ? C.bg : 'none'} strokeWidth={stroke ? 9 : 0} strokeLinejoin="round">
    {text}
  </text>
);
export const Line: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; dash?: string; head?: boolean }> = ({ a, b, color = C.muted, w = 5, dash, head }) => {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hl = 22;
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
      {head && <path d={`M ${b[0] - hl * Math.cos(ang - 0.5)} ${b[1] - hl * Math.sin(ang - 0.5)} L ${b[0]} ${b[1]} L ${b[0] - hl * Math.cos(ang + 0.5)} ${b[1] - hl * Math.sin(ang + 0.5)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};
/** A measuring bracket from a to b pushed out by `off`, with a label beyond it. */
export const Brk: React.FC<{ a: Pt; b: Pt; off: Pt; label: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; gap?: number }> = ({ a, b, off, label, color = TEAL, size = 48, anchor = 'middle', gap = 1.0 }) => {
  const A: Pt = [a[0] + off[0], a[1] + off[1]];
  const B: Pt = [b[0] + off[0], b[1] + off[1]];
  const m: Pt = [(A[0] + B[0]) / 2 + off[0] * gap, (A[1] + B[1]) / 2 + off[1] * gap];
  return (
    <g>
      <Line a={A} b={B} color={color} w={6} />
      <Line a={a} b={A} color={color} w={4} />
      <Line a={b} b={B} color={color} w={4} />
      <Lbl p={m} text={label} color={color} size={size} anchor={anchor} />
    </g>
  );
};

export const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
export const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
export const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; align?: 'left' | 'center' }> = ({ x, y, tex, size = 64, color = INK, align = 'left' }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: align === 'center' ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
export const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 52, align = 'left', children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, transform: align === 'center' ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
export const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number }> = ({ x, y, w, children, border, size = 50, t = 0, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
  </H>
);
/** Filled chip (white text unless `ink`). */
export const Chip: React.FC<{ x: number; y: number; t: number; out?: number; color: string; size?: number; ink?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color, size = 40, ink, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, t);
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (s <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${Math.min(s, 1.12)})`, transformOrigin: 'left center', background: color, color: ink ? INK : '#fff', borderRadius: 999, padding: `${size * 0.2}px ${size * 0.7}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};
export const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
export const Tick: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={20} layout="none">
    <Audio src={TICK} volume={0.2} />
  </Sequence>
);
export const Ex: React.FC<{ x: number; y: number; t: number; size?: number }> = ({ x, y, t, size = 60 }) => {
  const f = useCurrentFrame();
  const s = pop(f, t);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', fontSize: size * 0.7, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(s, 1.1)})` }}>
      ✗
    </div>
  );
};
export const Tick2: React.FC<{ x: number; y: number; t: number; size?: number }> = ({ x, y, t, size = 60 }) => {
  const f = useCurrentFrame();
  const s = pop(f, t);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', fontSize: size * 0.7, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(s, 1.1)})` }}>
      ✓
    </div>
  );
};
export const Strike: React.FC<{ x: number; y: number; w: number; t: number }> = ({ x, y, w, t }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 10);
  return q <= 0 ? null : <div style={{ position: 'absolute', left: x, top: y, width: w * q, height: 8, borderRadius: 4, background: RED }} />;
};

// ---------- answer choices (fixed-width boxes so tags line up) ----------
export const CH_X = 770;
export const CH_W = 205;
export const CH_GAP = 16;
export const chX = (i: number, x = CH_X) => x + i * (CH_W + CH_GAP);
export type ChState = { green?: number; red?: number }; // 0..1 progress
export const ChoiceRow: React.FC<{ x?: number; y: number; values: React.ReactNode[]; size?: number; start?: (i: number) => number; state?: (i: number) => ChState }> = ({ x = CH_X, y, values, size = 48, start = () => -30, state }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: CH_GAP }}>
      {values.map((v, i) => {
        const st = state ? state(i) : {};
        const g = st.green ?? 0;
        const r = st.red ?? 0;
        return (
          <div
            key={i}
            style={{
              ...fadeUp(f, start(i), 10),
              width: CH_W,
              height: size * 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: g > 0 ? `rgba(33,196,93,${0.2 + 0.5 * g})` : r > 0 ? `rgba(239,67,67,${0.1 + 0.2 * r})` : C.card,
              border: g > 0 ? `4px solid ${OK}` : r > 0 ? `4px solid ${RED}` : '4px solid transparent',
              borderRadius: size * 0.4,
              fontSize: size,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              whiteSpace: 'nowrap',
              transform: `${fadeUp(f, start(i), 10).transform ?? ''} scale(${1 + 0.1 * Math.sin(Math.PI * Math.min(1, g * 1))})`,
            }}
          >
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: size * 0.25 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};
/** Tag under choice i (2 lines max, width of the box). */
export const ChTag: React.FC<{ i: number; y: number; t: number; color?: string; size?: number; x?: number; w?: number; children: React.ReactNode }> = ({ i, y, t, color = RED, size = 34, x = CH_X, w = CH_W, children }) => (
  <H t={t}>
    <div style={{ position: 'absolute', left: chX(i, x) - (w - CH_W) / 2, top: y, width: w, textAlign: 'center', fontSize: size, fontWeight: 900, color, lineHeight: 1.12 }}>{children}</div>
  </H>
);

// ---------- the formula card ----------
const ROWS = [
  { chip: '3 faces', where: 'corners', col: VIO, n: '8', num: '8' },
  { chip: '2 faces', where: 'edges', col: BLU, n: `12${N2}`, num: `12 \\times ${tl('1')} = 12` },
  { chip: '1 face', where: 'face middles', col: AMB, n: `6${N2}^2`, num: `6 \\times ${tl('1')}^2 = 6` },
  { chip: '0 faces', where: 'inside', col: TANC, n: `${N2}^3`, num: `${tl('1')}^3 = 1` },
];
export const FormulaCard: React.FC<{
  ox: number;
  y0?: number;
  pitch?: number;
  tRow: number[]; // chip + where
  tCount: number[]; // count column
  tTotal: number;
  swap?: number[]; // frame at which row r switches to the n = 3 numbers
  totalNum?: { t: number; tex: string };
  hl?: number; // highlighted row
  out?: number;
  totalTex?: string;
}> = ({ ox, y0 = 230, pitch = 110, tRow, tCount, tTotal, swap, totalNum, hl = -1, out, totalTex }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      {ROWS.map((r, i) => {
        const y = y0 + i * pitch;
        const sw = swap ? ease(f, swap[i], 12) : 0;
        return (
          <div key={i}>
            {hl === i && <div style={{ position: 'absolute', left: ox - 24, top: y - 14, width: 880, height: pitch - 18 + 6, borderRadius: 22, background: 'rgba(33,196,93,0.14)' }} />}
            <Chip x={ox} y={y} t={tRow[i]} color={r.col} ink={i === 3} size={40}>
              {r.chip}
            </Chip>
            <Tag x={ox + 215} y={y + 6} t={tRow[i] + 4} size={44}>
              {r.where}
            </Tag>
            <H t={tCount[i]}>
              <div style={{ position: 'absolute', left: ox + 510, top: y - 6 }}>
                <div style={{ opacity: 1 - sw, position: 'absolute', whiteSpace: 'nowrap' }}>
                  <Tex tex={r.n} size={64} />
                </div>
                <div style={{ opacity: sw, whiteSpace: 'nowrap' }}>
                  <Tex tex={r.num} size={56} />
                </div>
              </div>
            </H>
          </div>
        );
      })}
      <H t={tTotal}>
        <div style={{ position: 'absolute', left: ox, top: y0 + 4 * pitch - 6, height: 6, width: 840, background: C.line, borderRadius: 3 }} />
        <div style={{ position: 'absolute', left: ox, top: y0 + 4 * pitch + 10 }}>
          <div style={{ opacity: totalNum ? 1 - ease(f, totalNum.t, 12) : 1, position: 'absolute', whiteSpace: 'nowrap' }}>
            <Tex tex={totalTex ?? `\\text{total} = ${N}^3`} size={64} />
          </div>
          {totalNum && (
            <div style={{ opacity: ease(f, totalNum.t, 12), whiteSpace: 'nowrap' }}>
              <Tex tex={totalNum.tex} size={64} />
            </div>
          )}
        </div>
      </H>
    </div>
  );
};

/** Explicit use so unused-import lint stays quiet. */
void fadeUp;
