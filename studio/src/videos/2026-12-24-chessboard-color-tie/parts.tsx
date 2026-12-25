import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-chessboard-color-tie';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = (s: Scene, i: number, t = 0) => at(s, i, t);

export const BLK = '#4b5563', GRID = '#9ca3af', TIE = C.green, NO = C.red, NEU = C.violet, WOOD = '#b45309';
export const EVEN = '#3b82f6', ODD = '#f59e0b';
export const tG = (s: string) => `{\\color{#21c45d}${s}}`;
export const tR = (s: string) => `{\\color{#ef4343}${s}}`;

export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
/** 0 -> 1 -> 0 pulse starting at `a`. */
export const pulse = (f: number, a: number, d = 22) => ease(f, a, d / 2) * (1 - ease(f, a + d / 2, d / 2));

// ------------------------------------------------------------------ board geometry
export type G = { cs: number; ox: number; oy: number }; // cs = cell size, (ox, oy) = top-left of the first cell
export const G1: G = { cs: 84, ox: 160, oy: 130 }; // the main board
export const G2: G = { cs: 76, ox: 160, oy: 190 }; // main board in the solution scenes (room under the chapter pill)
export const G3: G = { cs: 100, ox: 160, oy: 180 }; // variant board, 6 across x 5 tall
export const gx = (g: G, c: number) => g.ox + (c - 1) * g.cs; // x of the left edge of column c (1-based)
export const gy = (g: G, r: number) => g.oy + (r - 1) * g.cs;
export const black = (r: number, c: number) => (r + c) % 2 === 1;

/** rows x cols cells; the first cell is board cell (r0, c0) (its colour comes from r0 + c0), drawn at (g.ox, g.oy). */
export const Cells: React.FC<{ g: G; rows: number; cols: number; r0?: number; c0?: number; op?: number }> = ({ g, rows, cols, r0 = 1, c0 = 1, op = 1 }) => (
  <g opacity={op}>
    {range(rows).flatMap((i) =>
      range(cols).map((j) => <rect key={`${i}-${j}`} x={g.ox + j * g.cs} y={g.oy + i * g.cs} width={g.cs} height={g.cs} fill={black(r0 + i, c0 + j) ? BLK : '#fff'} stroke={GRID} strokeWidth={2} />),
    )}
    <rect x={g.ox} y={g.oy} width={cols * g.cs} height={rows * g.cs} fill="none" stroke={GRID} strokeWidth={4} />
  </g>
);

/** Outline exactly on grid lines: top-left cell (r, c) of the board, h rows x w cols. */
export const Box: React.FC<{ g: G; r: number; c: number; h: number; w: number; color: string; start: number; end?: number; sw?: number; draw?: number }> = ({ g, r, c, h, w, color, start, end, sw = 8, draw = 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = draw ? ease(f, start, draw) : 1;
  return <rect x={gx(g, c)} y={gy(g, r)} width={w * g.cs} height={h * g.cs} fill="none" stroke={color} strokeWidth={sw} strokeLinejoin="miter" opacity={o} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};

/** Purple rounded domino outline (inset 8 px); `hl` = frame where it pulses. */
export const Dom: React.FC<{ x: number; y: number; w: number; h: number; start: number; hl?: number; end?: number }> = ({ x, y, w, h, start, hl, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = hl === undefined ? 0 : pulse(f, hl, 18);
  return <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} rx={24} fill={`rgba(123,97,255,${0.28 * p})`} stroke={NEU} strokeWidth={6 + 3 * p} opacity={o} />;
};

/** Dashed red ring around the leftover square. */
export const Ring: React.FC<{ x: number; y: number; s: number; start: number; end?: number }> = ({ x, y, s, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <rect x={x + 3} y={y + 3} width={s - 6} height={s - 6} rx={14} fill="none" stroke={NO} strokeWidth={10} opacity={o} strokeDasharray="14 10" />;
};

// ------------------------------------------------------------------ text bits
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode; scale?: number }> = ({ x, y, start, end, color = C.ink, size = 48, w = 900, align = 'left', weight = 800, children, scale = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px) scale(${scale})`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>{children}</div>;
};

/** A maths row: KaTeX with optional small label, optional red strike-through drawn from `strike`. */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; label?: string; labelColor?: string; strike?: number }> = ({ x, y, start, end, tex, size = 60, color = C.ink, label, labelColor = C.muted, strike }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
      {label && <div style={{ fontSize: 48, fontWeight: 900, color: labelColor }}>{label}</div>}
      <div style={{ position: 'relative' }}>
        <Tex tex={tex} size={size} color={color} />
        {sp > 0 && <div style={{ position: 'absolute', left: 0, top: '50%', height: 8, width: `${sp * 100}%`, background: NO, borderRadius: 4 }} />}
      </div>
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; end?: number }> = ({ x, y, ok, start, size = 56, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Sq: React.FC<{ dark: boolean; s: number }> = ({ dark, s }) => <span style={{ display: 'inline-block', width: s, height: s, borderRadius: 6, background: dark ? BLK : '#fff', border: `4px solid ${BLK}`, boxSizing: 'border-box', marginRight: 14 }} />;

/** "■ black n   □ white m" tally, optional ✓ / ✗ mark after it. */
export const Tally: React.FC<{ x: number; y: number; nb: React.ReactNode; nw: React.ReactNode; start: number; end?: number; size?: number; ok?: boolean; mx?: number }> = ({ x, y, nb, nw, start, end, size = 56, ok, mx = 640 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, display: 'flex', alignItems: 'center', gap: 44, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}><Sq dark s={size * 0.7} />black {nb}</div>
        <div style={{ display: 'flex', alignItems: 'center' }}><Sq dark={false} s={size * 0.7} />white {nw}</div>
      </div>
      {ok !== undefined && <Mk x={x + mx} y={y} ok={ok} start={start + 6} size={size} end={end} />}
    </>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; scale?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, scale = 1, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '22px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', border: border ? `6px solid ${border}` : undefined, opacity: o, transform: `translateY(${(1 - o) * 16}px) scale(${scale})`, fontSize: 46, fontWeight: 700, lineHeight: 1.3 }}>{children}</div>;
};

// frames T (ties, 6 and 6) and N (no tie, 5 and 4) on the main board: 1-based top-left cell, rows h, cols w
export const T = { r: 2, c: 3, h: 3, w: 4 };
export const N = { r: 5, c: 2, h: 3, w: 3 };

// ------------------------------------------------------------------ width table (widths 8..1 / spots 1..8)
const TC0 = 190, TCW = 82;
export const WTable: React.FC<{ x: number; y: number; colStart: (k: number) => number; ring?: (k: number) => number | undefined; dimAt?: number; end?: number }> = ({ x, y, colStart, ring, dimAt, end }) => {
  const f = useCurrentFrame();
  return (
    <>
      {['width', 'spots'].map((lab, ri) => (
        <Lbl key={lab} x={x} y={y + ri * 88} start={colStart(0)} end={end} size={48} color={C.muted} w={TC0}>{lab}</Lbl>
      ))}
      {range(8).map((k) => {
        const w = 8 - k, spots = k + 1;
        const odd = w % 2 === 1;
        const rs = ring?.(k);
        const dim = dimAt !== undefined && !odd ? 0.3 * ease(f, dimAt, 10) : 0;
        return (
          <div key={k}>
            {[w, spots].map((v, ri) => (
              <Lbl key={ri} x={x + TC0 + k * TCW + TCW / 2} y={y + ri * 88} w={TCW} align="center" size={60} weight={900} color={ri === 0 ? C.ink : NEU} start={colStart(k)} end={end}>
                <span style={{ opacity: 1 - dim * 2.2 }}>{v}</span>
              </Lbl>
            ))}
            {rs !== undefined && (
              <div style={{ position: 'absolute', left: x + TC0 + k * TCW + 2, top: y - 6, width: TCW - 4, height: 170, borderRadius: 20, border: `6px solid ${ODD}`, opacity: win(f, rs, end), boxSizing: 'border-box' }} />
            )}
          </div>
        );
      })}
    </>
  );
};
export { range, ease };
