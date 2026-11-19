import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { C } from '../../lib/theme';
import { ERR, GRN, OK, PINK, VIO } from './parts';

export const AMB = C.amber;
const NEVER = 1e9;

/** Sack-shaped bag, top-left (x, y), width w (height 1.2 w). `drop`: frame the stickers drop in. */
export const Bag: React.FC<{ x: number; y: number; w: number; start: number; end?: number; drop?: number; color?: string }> = ({ x, y, w, start, end, drop, color = AMB }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  const dp = drop === undefined ? 1 : ease(f, drop, 10);
  return (
    <svg width={w} height={w * 1.2} viewBox="0 0 100 120" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * o})`, transformOrigin: '50% 100%', overflow: 'visible' }}>
      <path d="M20 32 Q8 48 7 84 Q8 114 50 116 Q92 114 93 84 Q92 48 80 32 Z" fill={color} />
      <path d="M32 12 L68 12 L80 32 L20 32 Z" fill="#d68100" />
      <rect x={30} y={30} width={40} height={6} rx={3} fill="#a86400" />
      {[[36, 78], [62, 72], [50, 98]].map(([cx, cy], k) => (
        <circle key={k} cx={cx} cy={cy - (1 - dp) * 90} r={9} fill="#fff" opacity={0.9 * dp} />
      ))}
    </svg>
  );
};

/** Square box (variant), same footprint idea as Bag. */
export const Box: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o < 0.01) return null;
  return (
    <svg width={w} height={w} viewBox="0 0 100 100" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * o})`, transformOrigin: '50% 100%' }}>
      <rect x={6} y={26} width={88} height={68} rx={8} fill={C.blue} />
      <rect x={2} y={12} width={96} height={20} rx={8} fill="#2a6bd6" />
      <rect x={38} y={44} width={24} height={8} rx={4} fill="#fff" opacity={0.8} />
    </svg>
  );
};

/** A row of generic (unlabelled) bags or boxes plus "…" (many). Bag i sits at ox + 150 s i. */
export const BagRow: React.FC<{ ox: number; oy: number; s?: number; n?: number; at: (i: number) => number; end?: number; boxes?: boolean }> = ({ ox, oy, s = 1, n = 7, at, end, boxes }) => {
  const f = useCurrentFrame();
  const last = at(n - 1);
  return (
    <>
      {Array.from({ length: n }, (_, i) =>
        boxes ? <Box key={i} x={ox + i * 150 * s} y={oy + 24 * s} w={120 * s} start={at(i)} /> : <Bag key={i} x={ox + i * 150 * s} y={oy} w={120 * s} start={at(i)} end={end} drop={at(i) + 6} />,
      )}
      <div style={{ position: 'absolute', left: ox + n * 150 * s - 10 * s, top: oy + 30 * s, fontSize: 100 * s, fontWeight: 900, color: C.muted, opacity: ease(f, last + 6, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10)) }}>…</div>
    </>
  );
};

export const pilePos = (rows: number[], step = 36): [number, number][] => {
  const W = Math.max(...rows) * step;
  const out: [number, number][] = [];
  rows.forEach((n, r) => {
    const x0 = (W - n * step) / 2;
    for (let c = 0; c < n; c++) out.push([x0 + c * step + step / 2, r * step + step / 2]);
  });
  return out;
};

/** Violet pile of sticker dots (26 = 8+7+6+5 rows; 20 = 7+7+6). Top-left (x, y). */
export const Pile: React.FC<{ x: number; y: number; start: number; end?: number; rows?: number[]; s?: number }> = ({ x, y, start, end, rows = [8, 7, 6, 5], s = 1 }) => {
  const f = useCurrentFrame();
  const pos = pilePos(rows);
  return (
    <>
      {pos.map(([px, py], k) => {
        const o = ease(f, start + k * 0.7, 8) * (end === undefined ? 1 : 1 - ease(f, end, 10));
        if (o < 0.01) return null;
        return <div key={k} style={{ position: 'absolute', left: x + (px - 15) * s, top: y + (py - 15) * s - (1 - o) * 30, width: 30 * s, height: 30 * s, borderRadius: 30 * s, background: VIO, opacity: o }} />;
      })}
    </>
  );
};

/** The "10 per bag" example: 26 leftover dots regroup into two bags of 10 and 6 loose. */
export const Example: React.FC<{ ox: number; oy: number; pileAt: number; moveAt: number; twoAt: number; sixAt: number; end?: number }> = ({ ox, oy, pileAt, moveAt, twoAt, sixAt, end }) => {
  const f = useCurrentFrame();
  const src = pilePos([8, 7, 6, 5]);
  const tgt = (k: number): [number, number] => {
    if (k < 20) {
      const b = Math.floor(k / 10);
      const j = k % 10;
      return [400 + b * 300 + 35 + (j % 5) * 45, 35 + Math.floor(j / 5) * 60 + 15];
    }
    const j = k - 20;
    return [1020 + (j % 3) * 45, 35 + Math.floor(j / 3) * 60 + 15];
  };
  const vis = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <div style={{ opacity: vis }}>
      {[0, 1].map((b) => (
        <div key={b} style={{ position: 'absolute', left: ox + 400 + b * 300, top: oy - 5, width: 250, height: 160, boxSizing: 'border-box', borderRadius: 26, border: `7px solid ${AMB}`, background: 'rgba(245,159,10,0.10)', opacity: ease(f, moveAt + 10 + b * 6, 10) }} />
      ))}
      {src.map(([sx, sy], k) => {
        const [tx, ty] = tgt(k);
        const m = ease(f, moveAt + k * 0.8, 22);
        const o = ease(f, pileAt + k * 0.7, 8);
        return <div key={k} style={{ position: 'absolute', left: ox + sx + (tx - sx) * m - 15, top: oy + sy + (ty - sy) * m - 15 - (1 - o) * 30, width: 30, height: 30, borderRadius: 30, background: VIO, opacity: o }} />;
      })}
      <div style={{ position: 'absolute', left: ox + 525, top: oy - 85, transform: 'translateX(-50%)', background: AMB, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, twoAt, 12) }}>2 more bags</div>
      <div style={{ position: 'absolute', left: ox + 1085, top: oy - 85, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, sixAt, 12) }}>6 left</div>
    </div>
  );
};

// ---------- divisor grid ----------
export const DGrid: React.FC<{
  cols: number[];
  rows: number[];
  ox: number;
  oy: number;
  limit: number;
  head: (j: number) => number;
  side: (i: number) => number;
  cell: (i: number, j: number) => number;
  red: (i: number, j: number) => number;
  green: (i: number, j: number) => number;
  cw?: number;
  ch?: number;
  end?: number;
}> = ({ cols, rows, ox, oy, limit, head, side, cell, red, green, cw = 150, ch = 110, end }) => {
  const f = useCurrentFrame();
  const vis = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (vis < 0.01) return null;
  const hdr = (o: number) => ({ opacity: o, transform: `scale(${0.7 + 0.3 * o})` });
  return (
    <div style={{ opacity: vis }}>
      {cols.map((c, j) => (
        <div key={`c${j}`} style={{ position: 'absolute', left: ox + j * cw + 15, top: oy + 8, width: cw - 30, height: 84, borderRadius: 18, background: C.blue, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, ...hdr(ease(f, head(j), 10)) }}>{c}</div>
      ))}
      {rows.map((r, i) => (
        <div key={`r${i}`} style={{ position: 'absolute', left: ox - 135, top: oy + 100 + i * ch + 10, width: 120, height: ch - 30, borderRadius: 18, background: PINK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, ...hdr(ease(f, side(i), 10)) }}>{r}</div>
      ))}
      {rows.map((r, i) =>
        cols.map((c, j) => {
          const v = r * c;
          const o = ease(f, cell(i, j), 8);
          const rd = ease(f, red(i, j), 10);
          const gAt = green(i, j);
          const gp = ease(f, gAt, 8);
          const pulse = ease(f, gAt, 8) * (1 - ease(f, gAt + 14, 16));
          const big = v > limit;
          return (
            <div
              key={`${i}-${j}`}
              style={{
                position: 'absolute',
                left: ox + j * cw + 5,
                top: oy + 100 + i * ch + 5,
                width: cw - 10,
                height: ch - 10,
                boxSizing: 'border-box',
                borderRadius: 16,
                background: rd > 0.02 ? `rgba(239,67,67,${0.06 + 0.16 * rd})` : C.card,
                border: big && gp > 0.5 ? `6px solid ${OK}` : rd > 0.5 ? `4px solid ${ERR}` : `3px solid ${C.line}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 52,
                fontWeight: 800,
                color: rd > 0.5 ? ERR : C.ink,
                opacity: o,
                transform: `scale(${0.85 + 0.15 * o + 0.1 * pulse})`,
                boxShadow: big && gp > 0.02 ? `0 0 ${26 * pulse}px rgba(33,196,93,${0.6 * pulse})` : undefined,
              }}
            >
              {v}
            </div>
          );
        }),
      )}
    </div>
  );
};

/** Small number-free grid (5 columns x 4 rows) for the trap pictures. lit(i,j) returns the frame a cell turns red. */
export const MiniGrid: React.FC<{ x: number; y: number; lit: (i: number, j: number) => number; end?: number; cw?: number; ch?: number }> = ({ x, y, lit, end, cw = 120, ch = 90 }) => {
  const f = useCurrentFrame();
  const vis = 1 - (end === undefined ? 0 : ease(f, end, 10));
  return (
    <div style={{ opacity: vis * ease(f, -5, 8) }}>
      {[0, 1, 2, 3].map((i) =>
        [0, 1, 2, 3, 4].map((j) => {
          const r = ease(f, lit(i, j), 8);
          return <div key={`${i}${j}`} style={{ position: 'absolute', left: x + j * cw + 4, top: y + i * ch + 4, width: cw - 8, height: ch - 8, borderRadius: 14, boxSizing: 'border-box', background: r > 0.02 ? `rgba(239,67,67,${0.1 + 0.3 * r})` : C.card, border: r > 0.5 ? `4px solid ${ERR}` : `3px solid ${C.line}` }} />;
        }),
      )}
    </div>
  );
};

export { GRN, NEVER };
