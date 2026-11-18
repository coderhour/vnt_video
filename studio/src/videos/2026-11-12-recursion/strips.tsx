import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { cl } from './parts';

// Figure S (strips of tiles) and the shared table, used by every scene of the recursion video.

export const VIO = C.violet; // square tile, a_{n-1}
export const AMB = C.amber; // domino, a_{n-2}
export const BLU = C.blue; // long tile, a_{n-3}
export const GRN = C.primary; // counts a_n
export const SLATE = '#64748b';
export const NEUTRAL = '#e8edf5';
export const RC = '#f87171';
export const GC = '#4ade80';
export const BC = '#60a5fa';

export const tn = (s = 'a_n') => cl('#0cc281', s);
export const t1 = (s = 'a_{n-1}') => cl('#7b61ff', s);
export const t2 = (s = 'a_{n-2}') => cl('#f59f0a', s);
export const t3 = (s = 'a_{n-3}') => cl('#3c83f6', s);
export const RULE = `${tn()} = ${t1()} + ${t2()}`;

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

export const KC: Record<string, string> = { S: VIO, D: AMB, L: BLU };
export const KL: Record<string, number> = { S: 1, D: 2, L: 3 };

const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};

export type TileSpec = {
  s: number; // first cell
  len: number;
  col: string; // outline colour
  t?: number; // frame it drops in (default: already there)
  text?: string;
  fs?: number;
  tcol?: string;
  fillCol?: string; // solid fill instead of the tint ('none' = outline only)
  bright?: number; // 0..1 while it moves: dark outline + brighter tint
  glow?: number; // 0..1 halo
  dx?: number;
  dy?: number;
  o?: number;
  noStroke?: boolean;
  dashed?: boolean;
  scaleX?: number; // shrink/grow from the left edge
  sw?: number; // outline width override
};

/** "SDDS" -> tiles. t0 = frame of the first drop, dt = frames between drops. */
export const tl = (str: string, s0 = 0, t0?: number, dt = 8): TileSpec[] => {
  let s = s0;
  return str.split('').map((k, i) => {
    const sp: TileSpec = { s, len: KL[k], col: KC[k], t: t0 === undefined ? undefined : t0 + i * dt };
    s += KL[k];
    return sp;
  });
};

const TileG: React.FC<{ sp: TileSpec; x: number; y: number; c: number }> = ({ sp, x, y, c }) => {
  const f = useCurrentFrame();
  const a = sp.t === undefined ? 1 : ease(f, sp.t, 8);
  const o = a * (sp.o ?? 1);
  if (o <= 0) return null;
  const inset = Math.max(3, Math.round(c * 0.055));
  const w = sp.len * c * (sp.scaleX ?? 1) - inset * 2;
  const h = c - inset * 2;
  const tx = x + sp.s * c + inset + (sp.dx ?? 0);
  const ty = y + inset + (sp.dy ?? 0) - (sp.t === undefined ? 0 : (1 - a) * 28);
  const br = sp.bright ?? 0;
  const fill = sp.fillCol === 'none' ? 'none' : sp.fillCol ?? rgba(sp.col, 0.2 + 0.18 * br);
  const stroke = br > 0 ? '#2a2f3a' : sp.col;
  const sw = sp.noStroke ? 0 : sp.sw ?? Math.max(2, c * 0.034) + (br > 0 ? 1 : 0);
  return (
    <g opacity={o}>
      {(sp.glow ?? 0) > 0 && <rect x={tx - 5} y={ty - 5} width={w + 10} height={h + 10} rx={c * 0.16} fill="none" stroke={sp.col} strokeWidth={12} opacity={0.4 * (sp.glow ?? 0)} />}
      <rect x={tx} y={ty} width={w} height={h} rx={c * 0.12} fill={fill} stroke={sp.noStroke ? 'none' : stroke} strokeWidth={sw} strokeDasharray={sp.dashed ? '10 8' : undefined} />
      {sp.text && (
        <text x={tx + w / 2} y={ty + h / 2 + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={sp.fs ?? Math.round(c * 0.5)} fill={sp.tcol ?? C.ink}>
          {sp.text}
        </text>
      )}
    </g>
  );
};

/** A strip of L cells (cell i spans x + i*c ... x + (i+1)*c) with tiles on top. `hatch` = [from, to) cells drawn hatched grey. */
export const Strip: React.FC<{ x: number; y: number; c: number; L: number; tiles?: TileSpec[]; hatch?: [number, number]; hatchO?: number; o?: number; cells?: boolean; id?: string }> = ({
  x, y, c, L, tiles = [], hatch, hatchO = 1, o = 1, cells = true, id = 'hat',
}) => {
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <defs>
        <pattern id={id} width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={16} height={16} fill="#eef0f5" />
          <rect width={7} height={16} fill="#d3d8e2" />
        </pattern>
      </defs>
      {cells &&
        Array.from({ length: L }, (_, i) => (
          <rect key={i} x={x + i * c} y={y} width={c} height={c} fill="#fff" stroke={SLATE} strokeWidth={2} />
        ))}
      {hatch && hatchO > 0 && (
        <rect x={x + hatch[0] * c} y={y} width={(hatch[1] - hatch[0]) * c} height={c} fill={`url(#${id})`} stroke={SLATE} strokeWidth={2} opacity={hatchO} />
      )}
      {tiles.map((sp, i) => (
        <TileG key={i} sp={sp} x={x} y={y} c={c} />
      ))}
    </g>
  );
};

/** Slate cover sliding down over `n` cells starting at cell `s` (violet or amber outline). */
export const Cover: React.FC<{ x: number; y: number; c: number; s: number; n: number; col: string; t: number; out?: number }> = ({ x, y, c, s, n, col, t, out }) => {
  const f = useCurrentFrame();
  const a = ease(f, t, 14) * (out === undefined ? 1 : 1 - ease(f, out, 14));
  if (a <= 0.01) return null;
  const p = out === undefined ? ease(f, t, 14) : ease(f, t, 14) * (1 - ease(f, out, 14));
  return <rect x={x + s * c + 3} y={y + 3 - (1 - p) * 70} width={n * c - 6} height={c - 6} rx={c * 0.12} fill="rgba(51,65,85,0.62)" stroke={col} strokeWidth={5} opacity={Math.min(1, a * 2)} />;
};

/** Outline around cells [s, s+n) of a strip (green "this is a tiling of 3"). */
export const Frame: React.FC<{ x: number; y: number; c: number; s: number; n: number; col: string; o: number }> = ({ x, y, c, s, n, col, o }) =>
  o <= 0 ? null : <rect x={x + s * c - 3} y={y - 3} width={n * c + 6} height={c + 6} rx={c * 0.14} fill="none" stroke={col} strokeWidth={6} opacity={o} />;

/** Brace under cells [s, s+n) of a strip, with a Tex label. */
export const BraceUnder: React.FC<{ x0: number; x1: number; y: number; color?: string; o?: number }> = ({ x0, x1, y, color = SLATE, o = 1 }) =>
  o <= 0 ? null : (
    <path d={`M ${x0} ${y} Q ${x0} ${y + 18} ${x0 + 24} ${y + 18} L ${(x0 + x1) / 2 - 20} ${y + 18} Q ${(x0 + x1) / 2} ${y + 18} ${(x0 + x1) / 2} ${y + 36} Q ${(x0 + x1) / 2} ${y + 18} ${(x0 + x1) / 2 + 20} ${y + 18} L ${x1 - 24} ${y + 18} Q ${x1} ${y + 18} ${x1} ${y}`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" opacity={o} />
  );

/** Centered HTML block at (cx, y). */
export const At: React.FC<{ cx: number; y: number; w?: number; o?: number; start?: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ cx, y, w = 1000, o, start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = start === undefined ? {} : fadeUp(f, start);
  const op = (o ?? 1) * ((s.opacity as number | undefined) ?? 1) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, display: 'flex', justifyContent: 'center', alignItems: 'center', whiteSpace: 'nowrap', ...s, opacity: op, ...style }}>
      {children}
    </div>
  );
};

/** Mini square / domino / long-tile glyph for labels (HTML). */
export const Glyph: React.FC<{ k: 'S' | 'D' | 'L'; c?: number }> = ({ k, c = 36 }) => (
  <svg width={KL[k] * c + 6} height={c + 6} style={{ verticalAlign: 'middle', margin: '0 6px' }}>
    <rect x={3} y={3} width={KL[k] * c} height={c} rx={c * 0.15} fill={rgba(KC[k], 0.22)} stroke={KC[k]} strokeWidth={4} />
  </svg>
);

export const PillTag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode; hollow?: boolean }> = ({ x, y, start, out, color, size = 46, children, hollow }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: hollow ? C.card : color, color: hollow ? color : '#fff', border: hollow ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', ...s, opacity: op }}>
      {children}
    </div>
  );
};

/** Table: row n (slate) and row a_n (green), cells `w` wide starting at x0. */
export const Table: React.FC<{
  x0: number; w: number; yN: number; yA: number; n: number; from?: number; vals: (number | string)[]; at: (number | undefined)[]; nAt?: number; h?: number; fs?: number; out?: number;
  boom?: number; boomIdx?: number; ring?: { idx: number; t: number; col?: string }; vcol?: (i: number) => string | undefined;
}> = ({ x0, w, yN, yA, n, from = 1, vals, at, nAt = 0, h = 92, fs = 64, out, boom, boomIdx, ring, vcol }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (fo <= 0) return null;
  return (
    <g opacity={fo}>
      {Array.from({ length: n }, (_, i) => {
        const cx = x0 + i * w;
        const a = ease(f, nAt, 10);
        const t = at[i];
        const va = t === undefined ? 0 : ease(f, t, 8);
        const isBoom = boom !== undefined && boomIdx === i;
        const sc = isBoom && f >= boom! ? 1 + 0.4 * Math.sin(Math.min(1, (f - boom!) / 22) * Math.PI) : 1;
        return (
          <g key={i}>
            <rect x={cx} y={yN - h / 2} width={w} height={h} fill={C.card} stroke={C.line} strokeWidth={3} opacity={a} />
            <rect x={cx} y={yA - h / 2} width={w} height={h} fill={isBoom && f >= boom! ? 'rgba(12,194,129,0.16)' : C.card} stroke={isBoom && f >= boom! ? GRN : C.line} strokeWidth={isBoom && f >= boom! ? 6 : 3} opacity={a} />
            <text x={cx + w / 2} y={yN + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={SLATE} opacity={a}>
              {from + i}
            </text>
            {t !== undefined && (
              <text x={cx + w / 2} y={yA + 3} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={fs} fill={vcol?.(i) ?? GRN} opacity={va} transform={`translate(${cx + w / 2} ${yA}) scale(${sc}) translate(${-(cx + w / 2)} ${-yA})`}>
                {vals[i]}
              </text>
            )}
          </g>
        );
      })}
      {ring && f >= ring.t && <rect x={x0 + ring.idx * w - 4} y={yA - h / 2 - 4} width={w + 8} height={h + 8} rx={10} fill="none" stroke={ring.col ?? AMB} strokeWidth={7} opacity={ease(f, ring.t, 8)} />}
    </g>
  );
};

/** Row labels "n" and "a_n" to the left of a table. */
export const TableLabels: React.FC<{ x: number; yN: number; yA: number; start?: number; out?: number }> = ({ x, yN, yA, start = 0, out }) => (
  <>
    <At cx={x} y={yN - 30} w={140} start={start} out={out}>
      <Tex tex="n" size={52} color={SLATE} />
    </At>
    <At cx={x} y={yA - 36} w={140} start={start} out={out}>
      <Tex tex={tn()} size={60} />
    </At>
  </>
);

/** Curved arrows under a table from cells `srcs` into cell `dst` (drawn on over ~14 frames). */
export const Arcs: React.FC<{ x0: number; w: number; yB: number; dst: number; srcs: { i: number; col: string }[]; t: number; out?: number }> = ({ x0, w, yB, dst, srcs, t, out }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 14);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0) return null;
  const tx = x0 + dst * w + w / 2;
  return (
    <g opacity={o} fill="none" strokeWidth={7} strokeLinecap="round">
      {srcs.map((s, k) => {
        const d = dst - s.i;
        const sx = x0 + s.i * w + w / 2;
        const off = (k - (srcs.length - 1) / 2) * 22;
        const ex = tx + off;
        const cy = yB + 44 * d + 20;
        return <path key={k} d={`M ${sx} ${yB} Q ${(sx + ex) / 2} ${cy} ${ex} ${yB}`} stroke={s.col} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
      })}
    </g>
  );
};

/** A single labelled choice chip (A–E). */
export const OneChip: React.FC<{ x: number; y: number; letter: string; label: string; start: number; state?: 'grey' | 'right' | 'wrong'; size?: number; stateAt?: number; tag?: string; tagAt?: number; tag2?: string; tag2At?: number }> = ({
  x, y, letter, label, start, state, size = 64, stateAt, tag, tagAt, tag2, tag2At,
}) => {
  const f = useCurrentFrame();
  const sp = state ? ease(f, stateAt ?? start, 8) : 0;
  const bg = state === 'right' && sp > 0 ? C.green : state === 'wrong' && sp > 0 ? C.red : state === 'grey' && sp > 0 ? '#d9dce4' : C.card;
  const fg = (state === 'right' || state === 'wrong') && sp > 0 ? '#fff' : state === 'grey' && sp > 0 ? '#7c8393' : C.ink;
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      <div style={{ ...fadeUp(f, start, 10), background: bg, color: fg, borderRadius: 20, padding: '10px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
        <span style={{ opacity: 0.6, fontSize: size * 0.68, marginRight: 14 }}>{letter}</span>
        {label}
      </div>
      {tag !== undefined && tagAt !== undefined && (
        <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, tagAt, 10) }}>
          {tag !== '' && <Tex tex={tag} size={56} color={C.ink} />}
          {tag2 && <span style={{ opacity: ease(f, tag2At ?? tagAt, 10) }}>{tag2}</span>}
        </div>
      )}
    </div>
  );
};

/** Row of choice chips A–E (all the same style, shown from `start(i)`). */
export const ChoiceRow: React.FC<{ x: number; y: number; items: string[]; start: (i: number) => number; size?: number; gap?: number; out?: number }> = ({ x, y, items, start, size = 60, gap = 22, out }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (fo <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: fo }}>
      {items.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 20, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

export type TokC = { tex: string; show?: number; color?: string; hl?: number };
/** Centered formula row built from tokens that fade in separately (`show` 0..1). */
export const TokLine: React.FC<{ cx: number; y: number; toks: TokC[]; size?: number; out?: number }> = ({ cx, y, toks, size = 80, out }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (fo <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 1000, width: 2000, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 4, whiteSpace: 'nowrap', opacity: fo }}>
      {toks.map((t, i) => {
        const sh = t.show === undefined ? 1 : t.show;
        return (
          <span key={i} style={{ display: 'inline-block', padding: '2px 10px', opacity: sh, transform: `translateY(${(1 - sh) * 18}px)` }}>
            <Tex tex={t.tex} size={size} color={t.color ?? C.ink} />
          </span>
        );
      })}
    </div>
  );
};

/** Pill centered at cx. */
export const PillC: React.FC<{ cx: number; y: number; start: number; out?: number; color: string; size?: number; hollow?: boolean; children: React.ReactNode }> = ({ cx, y, start, out, color, size = 46, hollow, children }) => (
  <At cx={cx} y={y} w={1400} start={start} out={out}>
    <div style={{ background: hollow ? C.card : color, color: hollow ? color : '#fff', border: hollow ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>{children}</div>
  </At>
);

export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** Legend: tile + label per kind, laid out from (x, y). */
export const Legend: React.FC<{ x: number; y: number; c: number; fs: number; kinds: ('S' | 'D' | 'L')[]; o?: number }> = ({ x, y, c, fs, kinds, o = 1 }) => {
  const names: Record<string, string> = { S: 'square', D: 'domino', L: 'long tile' };
  let cx = x;
  return (
    <g opacity={o}>
      {kinds.map((k) => {
        const px = cx;
        cx += KL[k] * c + 16 + names[k].length * fs * 0.52 + 60;
        return (
          <g key={k}>
            <Strip x={px} y={y} c={c} L={KL[k]} cells={false} tiles={[{ s: 0, len: KL[k], col: KC[k] }]} />
            <text x={px + KL[k] * c + 16} y={y + c / 2 + 2} dominantBaseline="central" fontFamily={NUNITO} fontWeight={800} fontSize={fs} fill={C.ink}>
              {names[k]}
            </text>
          </g>
        );
      })}
    </g>
  );
};
