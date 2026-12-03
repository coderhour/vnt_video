import { useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { BLU, PRE } from './parts';

// The digit tape: one row of cells around a FIXED decimal point (slot x 760-788).
// n = index of a digit: n >= 1 after the point, n = 0 the units digit, n = -1 the tens digit...
// A row is the number x = intp . pre blk blk blk ...; `shift` slides the cells left (x times 10^shift).
export const POINT_L = 760;
export const CELL_W = 76;
export const CELL_H = 96;
/** Row positions for the two-row subtraction layout (upper = shifted copy, lower = x). */
export const UY = 190;
export const LY = 320;
export const RY = 440;
/** Left edge of the cell at (fractional) index m: continuous across the point slot, exact at integers. */
export const pos = (m: number) => (m <= 0 ? 684 + 76 * m : m <= 1 ? 684 + 104 * m : 712 + 76 * m);

export type RowSpec = { intp: string; pre: string; blk: string };
export const ROWS = {
  r27: { intp: '0', pre: '', blk: '27' },
  r9: { intp: '0', pre: '', blk: '9' },
  r318: { intp: '0', pre: '3', blk: '18' },
  r45: { intp: '0', pre: '', blk: '45' },
  r455: { intp: '0', pre: '4', blk: '5' },
} satisfies Record<string, RowSpec>;

/** Digit of the row at index n (n <= 0: integer digits; the int part is right-aligned at n = 0). */
const digitAt = (r: RowSpec, n: number): { d: string; role: 'int' | 'pre' | 'blk'; blk: number } | null => {
  if (n <= 0) {
    const k = -n; // 0 = units
    const ch = r.intp[r.intp.length - 1 - k];
    return ch === undefined ? null : { d: ch, role: 'int', blk: -1 };
  }
  if (n <= r.pre.length) return { d: r.pre[n - 1], role: 'pre', blk: -1 };
  const j = n - 1 - r.pre.length;
  return { d: r.blk[j % r.blk.length], role: 'blk', blk: Math.floor(j / r.blk.length) };
};

export type TapeRowProps = {
  y: number;
  spec: RowSpec;
  label?: React.ReactNode;
  labelO?: number;
  shift?: number; // places the digits have slid left (float)
  /** first frame digit n is visible (default: all there) and frames per cell */
  buildAt?: number;
  per?: number;
  o?: number;
  /** tint 0..1 of displayed column j (j >= 1 after the point) */
  hl?: (j: number) => number;
  /** strike-through progress 0..1 of displayed column j */
  strike?: (j: number) => number;
  dotsO?: number;
  dotsGlow?: number;
  /** extra glow 0..1 on the integer digits (the left-over number) */
  intGlow?: number;
  digits?: number; // digits after the point shown (default 12)
  cellW?: number;
  hidePoint?: boolean;
  /** role colours */
  intColor?: string;
};

export const TapeRow: React.FC<TapeRowProps> = ({
  y, spec, label, labelO = 1, shift = 0, buildAt, per = 4, o = 1, hl, strike, dotsO = 1, dotsGlow = 0, intGlow = 0, digits = 12, hidePoint, intColor = C.ink,
}) => {
  const f = useCurrentFrame();
  const rowO = buildAt === undefined ? 1 : ease(f, buildAt - 4, 8);
  const sh = Math.round(shift);
  const cells: React.ReactNode[] = [];
  const panels: React.ReactNode[] = [];
  const lastX = 788 + 76 * (digits - 1);
  const edge = lastX + CELL_W;
  const nMax = digits + Math.ceil(shift) + 1;
  const seenBlk = new Set<number>();
  for (let n = -4; n <= nMax; n++) {
    const dd = digitAt(spec, n);
    if (!dd) continue;
    const x = pos(n - shift);
    if (x < 440 || x > lastX + 60) continue;
    // leading integer zero fades as the digits slide over it
    let op = o;
    if (dd.role === 'int' && dd.d === '0') op *= 1 - ease(shift, 0, 0.6);
    if (x > lastX) op *= Math.max(0, 1 - (x - lastX) / 50);
    if (x < 480) op *= Math.max(0, (x - 440) / 40);
    let vis = 1;
    if (buildAt !== undefined) vis = ease(f, buildAt + Math.max(0, n) * per, 8);
    if (vis <= 0 || op <= 0) continue;
    const j = n - sh;
    const h = hl && j >= 1 ? hl(j) : 0;
    const s = strike && j >= 1 ? strike(j) : 0;
    const col = dd.role === 'pre' ? PRE : dd.role === 'blk' ? BLU : intColor;
    const isLeft = dd.role === 'blk' && intGlow > 0 && n - shift <= 0;
    cells.push(
      <div
        key={n}
        style={{
          position: 'absolute', left: x, top: y, width: CELL_W, height: CELL_H, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 72, fontWeight: 800, color: col, opacity: op * vis * (1 - 0.85 * s), transform: `translateY(${(1 - vis) * 14}px)`, lineHeight: 1,
          background: h > 0 ? `rgba(60,131,246,${0.3 * h})` : isLeft ? `rgba(12,194,129,${0.22 * intGlow})` : undefined, borderRadius: 14,
        }}
      >
        {dd.d}
        {s > 0 && <span style={{ position: 'absolute', left: 6, top: '50%', height: 8, width: (CELL_W - 12) * s, background: C.red, borderRadius: 4, transform: 'translateY(-50%)' }} />}
      </div>,
    );
    // one soft panel per repeating block, only when the whole block sits after the point
    if (dd.role === 'blk' && !seenBlk.has(dd.blk)) {
      seenBlk.add(dd.blk);
      const first = spec.pre.length + 1 + dd.blk * spec.blk.length;
      const x0 = pos(first - shift);
      if (first - shift >= 1 - 1e-6) {
        const nCell = spec.blk.length;
        const vis0 = buildAt === undefined ? 1 : ease(f, buildAt + first * per, 8);
        let po = o * vis0;
        const xEnd = x0 + CELL_W * nCell;
        if (xEnd - CELL_W > lastX) po *= Math.max(0, 1 - (xEnd - CELL_W - lastX) / 50);
        if (po > 0)
          panels.push(
            <div key={`p${dd.blk}`} style={{ position: 'absolute', left: x0 - 2, top: y - 4, width: CELL_W * nCell + 4, height: CELL_H + 8, borderRadius: 18, background: dd.blk % 2 === 0 ? 'rgba(60,131,246,0.16)' : 'rgba(60,131,246,0.07)', opacity: po }} />,
          );
      }
    }
  }
  // guard: the panel of a block is keyed by its first cell, which may sit left of 440; handled by seenBlk only on visible cells
  return (
    <>
      {panels}
      {label !== undefined && (
        <div style={{ position: 'absolute', right: 1920 - 330, top: y - 6, height: CELL_H + 12, display: 'flex', alignItems: 'center', opacity: o * labelO * rowO, whiteSpace: 'nowrap' }}>{label}</div>
      )}
      {!hidePoint && <div style={{ position: 'absolute', left: POINT_L + 7, top: y + 62, width: 14, height: 14, borderRadius: 7, background: C.ink, opacity: o * rowO }} />}
      {cells}
      <div style={{ position: 'absolute', left: edge + 4, top: y + 6, fontSize: 64, fontWeight: 800, lineHeight: 1, color: dotsGlow > 0 ? BLU : C.ink, opacity: o * dotsO * rowO, transform: `scale(${1 + 0.25 * dotsGlow})`, textShadow: dotsGlow > 0 ? `0 0 ${24 * dotsGlow}px rgba(60,131,246,0.8)` : undefined }}>…</div>
    </>
  );
};

/** Scale / move a group of tape rows (for the small replays). */
export const TapeBox: React.FC<{ tx?: number; ty?: number; sc?: number; o?: number; children: React.ReactNode }> = ({ tx = 0, ty = 0, sc = 1, o = 1, children }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${sc})`, opacity: o, pointerEvents: 'none' }}>{children}</div>
);

/** Left label, KaTeX 64 px violet. */
export const Lab: React.FC<{ tex: string }> = ({ tex }) => <Tex tex={tex} size={64} color="#7b61ff" />;

/** Dashed vertical guide through displayed column j. */
export const Guide: React.FC<{ j: number; y0: number; y1: number; o: number }> = ({ j, y0, y1, o }) =>
  o <= 0 ? null : <div style={{ position: 'absolute', left: pos(j) + 37, top: y0, height: y1 - y0, borderLeft: '4px dashed rgba(60,131,246,0.7)', opacity: o }} />;

/** Subtraction rule + minus sign. */
export const Rule: React.FC<{ y: number; o: number; x0?: number; x1?: number }> = ({ y, o, x0 = 380, x1 = 1760 }) => (
  <div style={{ position: 'absolute', left: x0, top: y, width: (x1 - x0) * o, height: 4, background: C.ink, borderRadius: 2 }} />
);
export const clampN = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
void clamp;
