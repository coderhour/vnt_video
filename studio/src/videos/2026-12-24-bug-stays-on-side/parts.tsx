import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { C } from '../../lib/theme';
import { FB, GREY, GRN, MUTED, OK, RED } from './bits';
import { Badge, TABLE, type Lt } from './lat';
import type { Pt } from './bits';

/** The 15 blocked points (above the diagonal) in a fixed order. */
export const ZEROS: Pt[] = (() => {
  const z: Pt[] = [];
  for (let y = 1; y <= 5; y++) for (let x = 0; x < y; x++) z.push([x, y]);
  return z;
})();

/** Counting-table badges on the 5 x 5 lattice. `at` = pop frame (undefined: hidden). */
export const Tbl: React.FC<{ L: Lt; at: (x: number, y: number) => number | undefined; o?: (x: number, y: number) => number; ring?: (x: number, y: number) => string | undefined; glow?: (x: number, y: number) => number; w?: number; h?: number }> = ({ L, at, o, ring, glow, w = 5, h = 5 }) => (
  <g>
    {TABLE.slice(0, w + 1).flatMap((col, x) =>
      col.slice(0, h + 1).map((v, y) => {
        const a = at(x, y);
        if (a === undefined) return null;
        const zero = v === 0;
        const g = glow ? glow(x, y) : 0;
        return (
          <Badge key={`${x},${y}`} L={L} p={[x, y]} v={v} at={a} o={o ? o(x, y) : 1} color={zero ? GREY : g > 0 ? '#fff' : GRN} bg={zero ? '#eef0f5' : g > 0 ? OK : '#fff'} ring={ring?.(x, y)} />
        );
      }),
    )}
  </g>
);

/** Inline arrow glyph (HTML): l, r, u, lr. */
export const Glyph: React.FC<{ k: 'l' | 'r' | 'u' | 'lr'; color: string; size?: number }> = ({ k, color, size = 56 }) => {
  const d = {
    r: 'M6 20 H50 M38 8 L50 20 L38 32',
    l: 'M50 20 H6 M18 8 L6 20 L18 32',
    lr: 'M6 20 H58 M18 8 L6 20 L18 32 M46 8 L58 20 L46 32',
    u: 'M28 36 V4 M16 16 L28 4 L40 16',
  }[k];
  const w = k === 'lr' ? 64 : k === 'u' ? 56 : 56;
  return (
    <svg width={size * (w / 56)} height={size * 0.72} viewBox={`0 0 ${w} ${k === 'u' ? 40 : 40}`} style={{ verticalAlign: 'middle', marginRight: 8 }}>
      <path d={d} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** "all paths - bad paths = good paths" boxes. vals shown from their `at` frames; the good box can turn green. */
export const BoxRow: React.FC<{ y: number; x?: number; start: number; end?: number; vals: [string, string, string]; at: [number | undefined, number | undefined, number | undefined]; win?: number }> = ({ y, x = 840, start, end, vals, at, win }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  const names = ['all paths', 'bad paths', 'good paths'];
  const cols = [C.ink, RED, GRN];
  const xs = [x, x + 355, x + 710];
  const w = 295;
  const g = win !== undefined ? ease(f, win, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)` }}>
      {[0, 1, 2].map((i) => {
        const s = at[i] === undefined ? 0 : pop(f, at[i] as number);
        const goodWin = i === 2 && g > 0;
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i], top: y, width: w, height: 164, boxSizing: 'border-box', background: goodWin ? OK : C.card, borderRadius: 26, border: `5px solid ${goodWin ? OK : cols[i]}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: 'center', transform: goodWin ? `scale(${1 + 0.03 * g})` : undefined }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: goodWin ? '#fff' : MUTED, marginTop: 2 }}>{names[i]}</div>
            <div style={{ fontSize: 80, fontWeight: 900, lineHeight: 1, color: goodWin ? '#fff' : cols[i], transform: `scale(${s})` }}>{s > 0 ? vals[i] : ''}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: xs[0] + w, top: y + 30, width: 60, textAlign: 'center', fontSize: 80, fontWeight: 900, color: C.ink }}>−</div>
      <div style={{ position: 'absolute', left: xs[1] + w, top: y + 30, width: 60, textAlign: 'center', fontSize: 80, fontWeight: 900, color: C.ink }}>=</div>
    </div>
  );
};

export { FB };
