import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-17-tiles-three-colors';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// tile colors: used ONLY for tiles and the matching table rows
export const TR = '#e5484d';
export const TW = '#ffffff';
export const TB = '#3e63dd';
export const TG = '#e9ecef';
export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const VALS = [42, 43, 64, 85, 128];

export type TC = 'R' | 'W' | 'B' | '?' | '-';
const FILL: Record<string, string> = { R: TR, W: TW, B: TB, '?': TG };
export const SWATCH = [TR, TW, TB];
const TINT = ['rgba(229,72,77,0.14)', '#eceef3', 'rgba(62,99,221,0.14)'];
const ROWNAME = ['red', 'white', 'blue'];

// ---------- show/hide window ----------
export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ---------- cards, tags, text ----------
export const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 42, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** Plain text at (x, y); `center` puts x at the middle. */
export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 56, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

// ---------- tiles ----------
export const Tile: React.FC<{ x: number; y: number; sz: number; c: TC; o?: number }> = ({ x, y, sz, c, o = 1 }) => {
  if (c === '-') return null;
  return (
    <g opacity={o}>
      <rect x={x} y={y} width={sz} height={sz} rx={sz * 0.14} fill={FILL[c]} stroke={c === 'W' ? '#c9ced6' : c === '?' ? '#d3d8e0' : 'none'} strokeWidth={c === 'W' ? 3 : 2} />
      {c === '?' && (
        <text x={x + sz / 2} y={y + sz * 0.68} textAnchor="middle" fontSize={sz * 0.5} fontWeight={800} fill={C.muted}>
          ?
        </text>
      )}
    </g>
  );
};

/** Split tile: left half red, right half blue (or any pair). */
export const SplitTile: React.FC<{ x: number; y: number; sz: number; a: string; b: string; q?: boolean; o?: number }> = ({ x, y, sz, a, b, q, o = 1 }) => (
  <g opacity={o}>
    <clipPath id={`sp-${Math.round(x)}-${Math.round(y)}`}>
      <rect x={x} y={y} width={sz} height={sz} rx={sz * 0.14} />
    </clipPath>
    <g clipPath={`url(#sp-${Math.round(x)}-${Math.round(y)})`}>
      <rect x={x} y={y} width={sz / 2} height={sz} fill={a} />
      <rect x={x + sz / 2} y={y} width={sz / 2} height={sz} fill={b} />
    </g>
    {q && (
      <text x={x + sz / 2} y={y + sz * 0.7} textAnchor="middle" fontSize={sz * 0.55} fontWeight={900} fill="#fff" stroke="#222" strokeWidth={sz * 0.02} paintOrder="stroke">
        ?
      </text>
    )}
  </g>
);

/** A row of tiles as SVG (put inside <Stage>). Tile i has its left edge at x + i * 168 * s. */
export const TileRowG: React.FC<{ x: number; y: number; s?: number; cols: TC[]; nums?: boolean; o?: number[]; rings?: Record<number, string>; numSize?: number }> = ({ x, y, s = 1, cols, nums = true, o, rings = {}, numSize = 40 }) => (
  <g>
    {cols.map((c, i) => {
      const px = x + i * 168 * s;
      return (
        <g key={i}>
          {rings[i] && <rect x={px - 9 * s} y={y - 9 * s} width={168 * s} height={168 * s} rx={26 * s} fill="none" stroke={rings[i]} strokeWidth={7} />}
          <Tile x={px} y={y} sz={150 * s} c={c} o={o?.[i] ?? 1} />
          {nums && c !== '-' && (
            <text x={px + 75 * s} y={y + 150 * s + numSize + 6} textAnchor="middle" fontSize={numSize} fontWeight={700} fill={C.muted} opacity={o?.[i] ?? 1}>
              {i + 1}
            </text>
          )}
        </g>
      );
    })}
  </g>
);

export const tileX = (x0: number, s: number, i: number) => x0 + i * 168 * s;

/** Jagged clash mark with a red cross, centred on (x, y). */
export const ClashG: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 44, o = 1 }) => {
  const pts = range(16)
    .map((i) => {
      const a = (i / 16) * Math.PI * 2;
      const rr = i % 2 ? r * 0.58 : r;
      return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
    })
    .join(' ');
  const k = r * 0.32;
  return (
    <g opacity={o}>
      <polygon points={pts} fill="#fff" stroke="#222" strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${x - k} ${y - k} L${x + k} ${y + k} M${x + k} ${y - k} L${x - k} ${y + k}`} stroke={ERR} strokeWidth={r * 0.2} strokeLinecap="round" />
    </g>
  );
};

export const LockG: React.FC<{ x: number; y: number; size?: number; broken?: boolean; color?: string; o?: number }> = ({ x, y, size = 56, broken, color = '#444', o = 1 }) => (
  <g transform={`translate(${x - size / 2} ${y}) scale(${size / 56})`} opacity={o}>
    <path d={broken ? 'M14 26 V16 A14 14 0 0 1 42 12' : 'M14 26 V18 A14 14 0 0 1 42 18 V26'} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
    <rect x={6} y={26} width={44} height={30} rx={7} fill={color} />
    <circle cx={28} cy={40} r={5} fill="#fff" />
  </g>
);

export const Badge2: React.FC<{ x: number; y: number; start: number; text?: string; r?: number }> = ({ x, y, start, text = '2', r = 30 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start, 30);
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <circle r={r} fill={VIO} />
      <text y={r * 0.37} textAnchor="middle" fontSize={r * 1.3} fontWeight={900} fill="#fff">
        {text}
      </text>
    </g>
  );
};

/** A small row chip (mini tiles). */
export const MiniRowG: React.FC<{ x: number; y: number; cols: TC[]; sz?: number; gap?: number; ring?: Record<number, string> }> = ({ x, y, cols, sz = 44, gap = 5, ring = {} }) => (
  <g>
    {cols.map((c, i) => (
      <g key={i}>
        {ring[i] && <rect x={x + i * (sz + gap) - 4} y={y - 4} width={sz + 8} height={sz + 8} rx={sz * 0.18} fill="none" stroke={ring[i]} strokeWidth={4} />}
        <Tile x={x + i * (sz + gap)} y={y} sz={sz} c={c} />
      </g>
    ))}
  </g>
);

// ---------- choice row ----------
export const ChoiceRow: React.FC<{
  x: number;
  y: number;
  size?: number;
  starts: number[];
  lit?: number;
  litAt?: number;
  bad?: { i: number; at: number }[];
  active?: { i: number; a: number; b: number };
}> = ({ x, y, size = 44, starts, lit, litAt = 0, bad = [], active }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {VALS.map((v, i) => {
        const on = lit === i && f >= litAt;
        const isBad = bad.some((b) => b.i === i && f >= b.at);
        const act = active && active.i === i && f >= active.a && f < active.b;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, starts[i], 10) }}>
            <div style={{ background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: act ? `6px solid ${ERR}` : undefined, transform: on ? 'scale(1.08)' : undefined }}>
              <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {v}
            </div>
            {isBad && <MarkIcon ok={false} size={size * 0.8} x={size * 2.2} y={-size * 0.4} start={0} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the score table ----------
export type Cell = { v: string; at: number; color?: string };
export type Ring = { r: number; c: number; color: string; at: number };
const TW_ = 1560;
const LW = 170;
const rowY = (r: number) => (r < 3 ? 80 + r * 84 : 346);
/** The score table. Origin (x, y) is its top-left corner; s scales everything. Cells keyed `${row}-${col}` (row 0 red, 1 white, 2 blue, 3 total; col 0-based). */
export const Table: React.FC<{
  x: number;
  y: number;
  s?: number;
  n?: number;
  start: number;
  cells: Record<string, Cell>;
  rings?: Ring[];
  arrows?: { r: number; c: number; a: number; b: number }[];
  hops?: { c: number; at: number }[]; // x2 between col c and c+1 in the total row
  outline?: { rows: [number, number]; cols: [number, number]; at: number; end?: number; color: string };
  hideTotal?: boolean;
}> = ({ x, y, s = 1, n = 8, start, cells, rings = [], arrows = [], hops = [], outline, hideTotal }) => {
  const f = useCurrentFrame();
  const colW = (TW_ - LW) / n;
  const cx = (c: number) => LW + (c + 0.5) * colW;
  const p = ease(f, start, 14);
  const rows = hideTotal ? 3 : 4;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: TW_, height: 430, transform: `scale(${s}) translateY(${(1 - p) * 20}px)`, transformOrigin: '0 0', opacity: p }}>
      {range(n).map((c) => (
        <div key={c} style={{ position: 'absolute', left: LW + c * colW, top: 0, width: colW, height: 70, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted, lineHeight: '70px' }}>
          {c + 1}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 0, top: 0, width: LW, height: 70, fontSize: 30, fontWeight: 800, color: C.muted, lineHeight: '70px' }}>tile</div>
      {range(rows).map((r) => (
        <div key={r} style={{ position: 'absolute', left: 0, top: rowY(r), width: TW_, height: 78 }}>
          {r < 3 && <div style={{ position: 'absolute', left: LW - 6, right: 0, top: 0, bottom: 0, borderRadius: 16, background: TINT[r] }} />}
          <div style={{ position: 'absolute', left: 0, top: 0, height: 78, display: 'flex', alignItems: 'center', gap: 12, fontSize: 38, fontWeight: 800, color: C.ink }}>
            {r < 3 ? <div style={{ width: 34, height: 34, borderRadius: 8, background: SWATCH[r], border: r === 1 ? '3px solid #c9ced6' : 'none', boxSizing: 'border-box' }} /> : <div style={{ width: 34 }} />}
            {r < 3 ? ROWNAME[r] : 'total'}
          </div>
        </div>
      ))}
      {!hideTotal && <div style={{ position: 'absolute', left: 0, right: 0, top: 336, height: 4, background: C.line }} />}
      {Object.entries(cells).map(([k, cell]) => {
        const [r, c] = k.split('-').map(Number);
        const o = ease(f, cell.at, 8);
        if (o <= 0) return null;
        const sc = 0.6 + 0.4 * pop(f, cell.at, 30);
        return (
          <div key={k} style={{ position: 'absolute', left: LW + c * colW, top: rowY(r), width: colW, height: 78, textAlign: 'center', lineHeight: '78px', fontSize: r === 3 ? 54 : 56, fontWeight: 900, color: cell.color ?? C.ink, opacity: o, transform: `scale(${sc})` }}>
            {cell.v}
          </div>
        );
      })}
      {outline && (
        <div style={{ position: 'absolute', left: LW + outline.cols[0] * colW - 4, top: rowY(outline.rows[0]) - 4, width: (outline.cols[1] - outline.cols[0] + 1) * colW + 8, height: rowY(outline.rows[1]) - rowY(outline.rows[0]) + 86, border: `6px solid ${outline.color}`, borderRadius: 20, boxSizing: 'border-box', opacity: ease(f, outline.at, 10) * (outline.end === undefined ? 1 : 1 - ease(f, outline.end, 10)) }} />
      )}
      {rings.map((g, i) => (
        <div key={i} style={{ position: 'absolute', left: LW + g.c * colW + 3, top: rowY(g.r) - 3, width: colW - 6, height: 84, border: `7px solid ${g.color}`, borderRadius: 20, boxSizing: 'border-box', opacity: ease(f, g.at, 10) }} />
      ))}
      <svg width={TW_} height={430} style={{ position: 'absolute', left: 0, top: 0 }}>
        {arrows.map((a, i) => {
          const o = ease(f, a.a, 8) * (1 - ease(f, a.b, 8));
          if (o <= 0) return null;
          const tx = cx(a.c) - 46;
          const ty = rowY(a.r) + 39;
          return range(3)
            .filter((sr) => sr !== a.r)
            .map((sr) => {
              const sx = cx(a.c - 1) + 46;
              const sy = rowY(sr) + 39;
              const ang = Math.atan2(ty - sy, tx - sx);
              const hx = tx - Math.cos(ang) * 4;
              const hy = ty - Math.sin(ang) * 4;
              const h1 = `${hx - Math.cos(ang - 0.45) * 22},${hy - Math.sin(ang - 0.45) * 22}`;
              const h2 = `${hx - Math.cos(ang + 0.45) * 22},${hy - Math.sin(ang + 0.45) * 22}`;
              return (
                <g key={`${i}-${sr}`} opacity={o} stroke={VIO} strokeWidth={6} strokeLinecap="round" fill={VIO}>
                  <line x1={sx} y1={sy} x2={hx} y2={hy} />
                  <polygon points={`${hx},${hy} ${h1} ${h2}`} strokeWidth={2} strokeLinejoin="round" />
                </g>
              );
            });
        })}
      </svg>
      {hops.map((h, i) => (
        <div key={i} style={{ position: 'absolute', left: LW + (h.c + 1) * colW - 40, top: 346, width: 80, height: 78, textAlign: 'center', lineHeight: '78px', fontSize: 34, fontWeight: 900, color: VIO, opacity: ease(f, h.at, 8) }}>
          ×2
        </div>
      ))}
    </div>
  );
};

/** Centered strip of colored "a + b = c" sums under the table. */
export const Calc: React.FC<{ y: number; items: { r: number; text: string; at: number }[]; size?: number }> = ({ y, items, size = 50 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 120, width: 1680, top: y, display: 'flex', justifyContent: 'center', gap: 56 }}>
      {items.map((it, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, it.at, 10) }}>
          <div style={{ width: 34, height: 34, borderRadius: 8, background: SWATCH[it.r], border: it.r === 1 ? '3px solid #c9ced6' : 'none', boxSizing: 'border-box' }} />
          {it.text}
        </div>
      ))}
    </div>
  );
};

/** red <- white + blue picture: three tiles with a left arrow and a plus. */
export const RuleIcon: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size * 5.4} height={size} viewBox={`0 0 ${size * 5.4} ${size}`}>
    <Tile x={0} y={0} sz={size} c="R" />
    <path d={`M${size * 1.25} ${size / 2} H${size * 2.05} M${size * 1.55} ${size * 0.22} L${size * 1.22} ${size / 2} L${size * 1.55} ${size * 0.78}`} stroke={C.ink} strokeWidth={size * 0.1} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <Tile x={size * 2.3} y={0} sz={size} c="W" />
    <path d={`M${size * 3.6} ${size / 2} H${size * 4.0} M${size * 3.8} ${size * 0.3} V${size * 0.7}`} stroke={C.ink} strokeWidth={size * 0.1} strokeLinecap="round" />
    <Tile x={size * 4.3} y={0} sz={size} c="B" />
  </svg>
);

export const Stg = Stage;
