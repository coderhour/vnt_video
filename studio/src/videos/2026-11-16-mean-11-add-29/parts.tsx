import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-16-mean-11-add-29';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const G = C.primary; // old numbers / mean level
export const V = C.violet; // the 29 and its extra 18
export const O = '#f59e0b'; // the new mean
export const OK = C.green;
export const RED = C.red;
export const INK = C.ink;

export const tx = (color: string, s: string) => `\\textcolor{${color}}{${s}}`;
export const bump = (f: number, s: number, d = 18) => interpolate(f, [s, s + d / 2, s + d], [0, 1, 0], clamp);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------------- towers ----------------
export type Cfg = { x0: number; baseY: number; bw: number; bh: number; gap: number };
export const BIG: Cfg = { x0: 400, baseY: 820, bw: 56, bh: 22, gap: 14 };
export const SMALL: Cfg = { x0: 330, baseY: 640, bw: 40, bh: 10, gap: 10 };
export const lerpCfg = (a: Cfg, b: Cfg, p: number): Cfg => ({
  x0: lerp(a.x0, b.x0, p), baseY: lerp(a.baseY, b.baseY, p), bw: lerp(a.bw, b.bw, p), bh: lerp(a.bh, b.bh, p), gap: lerp(a.gap, b.gap, p),
});
export const px = (c: Cfg, t: number) => c.x0 + t * (c.bw + c.gap);
export const py = (c: Cfg, row: number) => c.baseY - (row + 1) * c.bh; // top y of the block at `row`
export const towerW = (c: Cfg, n: number) => n * (c.bw + c.gap) - c.gap;

export const Blk: React.FC<{ c: Cfg; x?: number; y?: number; t?: number; row?: number; color: string; o?: number; dashed?: boolean }> = ({ c, x, y, t = 0, row = 0, color, o = 1, dashed }) => (
  <rect
    x={x ?? px(c, t)}
    y={y ?? py(c, row)}
    width={c.bw}
    height={c.bh}
    rx={Math.min(3, c.bh / 4)}
    fill={dashed ? 'none' : color}
    stroke={dashed ? color : '#fff'}
    strokeWidth={dashed ? 3 : Math.max(1.5, c.bh / 9)}
    strokeDasharray={dashed ? '8 6' : undefined}
    opacity={o}
  />
);

export const Stack: React.FC<{ c: Cfg; t: number; n: number; color: string; from?: number; o?: number; dashed?: boolean }> = ({ c, t, n, color, from = 0, o = 1, dashed }) => (
  <g>{range(Math.max(0, n - from)).map((i) => <Blk key={i} c={c} t={t} row={from + i} color={color} o={o} dashed={dashed} />)}</g>
);

/** n green towers of height h. */
export const Greens: React.FC<{ c: Cfg; n: number; h?: number; o?: number }> = ({ c, n, h = 11, o = 1 }) => (
  <g opacity={o}>{range(n).map((t) => <Stack key={t} c={c} t={t} n={h} color={G} />)}</g>
);

/** Dashed level line at `h` blocks high across `n` towers, with an optional label at the left. */
export const LevelLine: React.FC<{ c: Cfg; n: number; h: number; color: string; label?: string; labelX?: number; size?: number; o?: number }> = ({ c, n, h, color, label, labelX, size = 48, o = 1 }) => {
  const y = c.baseY - h * c.bh;
  return (
    <g opacity={o}>
      <line x1={c.x0 - 16} y1={y} x2={px(c, n) + 6} y2={y} stroke={color} strokeWidth={5} strokeDasharray="14 9" strokeLinecap="round" />
      {label && (
        <text x={labelX ?? c.x0 - 30} y={y - 12} textAnchor={labelX === undefined ? 'end' : 'start'} fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color}>
          {label}
        </text>
      )}
    </g>
  );
};

/** One block hopping from (tower,row) to (tower,row) (or absolute px with toXY): up, across, down. */
export const HopBlock: React.FC<{ c: Cfg; f: number; from: [number, number]; to: [number, number]; toXY?: boolean; start: number; dur?: number; color: string; toColor?: string; lift?: number }> = ({
  c, f, from, to, toXY, start, dur = 22, color, toColor, lift = 70,
}) => {
  const ox = px(c, from[0]);
  const oy = py(c, from[1]);
  const tx_ = toXY ? to[0] : px(c, to[0]);
  const ty = toXY ? to[1] : py(c, to[1]);
  const p = ease(f, start, dur);
  const yUp = Math.max(140, Math.min(oy, ty) - lift);
  const x = interpolate(p, [0.28, 0.72], [ox, tx_], clamp);
  const y = interpolate(p, [0, 0.28, 0.72, 1], [oy, yUp, yUp, ty], clamp);
  return <Blk c={c} x={x} y={y} color={toColor && p > 0.97 ? toColor : color} />;
};

/** The top 18 blocks of the 29 tower (rows 11..28, violet). Either hover above it (`hover`), or hop round-robin onto the T towers. */
export const Level: React.FC<{ c: Cfg; f: number; T: number; start: number; stagger?: number; dur?: number; leftoverY?: number; hoverPx?: number; hoverStart?: number; hoverOnly?: boolean; tIdx?: number }> = ({
  c, f, T, start, stagger = 3, dur = 22, leftoverY, hoverPx = 56, hoverStart = 0, hoverOnly, tIdx,
}) => {
  const ti = tIdx ?? T - 1;
  const lap = Math.floor(18 / T) * T;
  return (
    <g>
      {range(18).map((k) => {
        const from: [number, number] = [ti, 28 - k];
        if (hoverOnly) {
          const h = ease(f, hoverStart + k * 1, 16) * hoverPx;
          return <Blk key={k} c={c} x={px(c, ti)} y={py(c, 28 - k) - h} color={V} />;
        }
        if (k < lap) return <HopBlock key={k} c={c} f={f} from={from} to={[k % T, 11 + Math.floor(k / T)]} start={start + k * stagger} dur={dur} color={V} />;
        const j = k - lap;
        const lx = px(c, 0) + j * (c.bw + 12);
        return <HopBlock key={k} c={c} f={f} from={from} to={[lx, leftoverY ?? 340]} toXY start={start + k * stagger} dur={dur} color={V} toColor={RED} />;
      })}
    </g>
  );
};

/** Vertical brace on the right of tower t, between two rows. */
export const VBrace: React.FC<{ c: Cfg; t: number; r0: number; r1: number; color: string; label: string; o?: number; dy?: number }> = ({ c, t, r0, r1, color, label, o = 1, dy = 0 }) => {
  const x = px(c, t) + c.bw + 14;
  const y1 = py(c, r1) + dy;
  const y2 = py(c, r0) + c.bh + dy;
  return (
    <g opacity={o}>
      <path d={`M ${x} ${y1} H ${x + 14} V ${y2} H ${x}`} stroke={color} strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <text x={x + 34} y={(y1 + y2) / 2 + 16} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={color}>
        {label}
      </text>
    </g>
  );
};

/** Horizontal brace under towers [t0, t1]. */
export const HBrace: React.FC<{ c: Cfg; t0: number; t1: number; color: string; children: React.ReactNode; o?: number; gapY?: number }> = ({ c, t0, t1, color, children, o = 1, gapY = 16 }) => {
  const x1 = px(c, t0);
  const x2 = px(c, t1) + c.bw;
  const y = c.baseY + gapY;
  return (
    <g opacity={o}>
      <path d={`M ${x1} ${y} V ${y + 14} H ${x2} V ${y}`} stroke={color} strokeWidth={6} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <text x={(x1 + x2) / 2} y={y + 62} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={color}>
        {children}
      </text>
    </g>
  );
};

/** Outline around a whole tower, for pulses. */
export const Ring: React.FC<{ c: Cfg; t: number; rows: number; o: number; color?: string }> = ({ c, t, rows, o, color = INK }) =>
  o <= 0 ? null : <rect x={px(c, t) - 8} y={py(c, rows - 1) - 8} width={c.bw + 16} height={rows * c.bh + 16} rx={10} fill="none" stroke={color} strokeWidth={6} opacity={o} />;

// ---------------- html helpers ----------------
export const Card: React.FC<{ x: number; y: number; w?: number; color?: string; size?: number; start: number; end?: number; bg?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x, y, w, color = C.line, size = 50, start, end, bg = C.card, children, style,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: w, background: bg, border: `6px solid ${color}`, borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.3,
        boxShadow: '0 8px 26px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 22}px)`, whiteSpace: w ? undefined : 'nowrap', ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Pill2: React.FC<{ x: number; y: number; color: string; size?: number; start: number; end?: number; outline?: boolean; children: React.ReactNode; o?: number; scale?: number }> = ({
  x, y, color, size = 52, start, end, outline, children, o: oo = 1, scale = 1,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * oo;
  if (o <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, background: outline ? C.card : color, color: outline ? color : '#fff', border: `5px solid ${color}`, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900,
        opacity: o, transform: `translateY(${(1 - o) * 18}px) scale(${scale})`, transformOrigin: 'left center', whiteSpace: 'nowrap',
      }}
    >
      {children}
    </div>
  );
};

/** KaTeX on the page with a fade-up at `start` (and out at `end`). */
export const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; start: number; end?: number; color?: string; o?: number; style?: React.CSSProperties; moveTo?: { at: number; y: number } }> = ({
  x, y, tex, size = 54, start, end, color = INK, o: oo = 1, style, moveTo,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * oo;
  if (o <= 0) return null;
  const yy = moveTo ? lerp(y, moveTo.y, ease(f, moveTo.at, 16)) : y;
  return (
    <div style={{ position: 'absolute', left: x, top: yy, opacity: o, transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)`, whiteSpace: 'nowrap', ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Txt: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start: number; end?: number; weight?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x, y, w, size = 50, color = INK, start, end, weight = 800, children, style,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 18}px)`, whiteSpace: w ? undefined : 'nowrap', ...style }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}38, ${color}38)`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 900 }}>
      {children}
    </span>
  );
};

export const CheckMark: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Question card: the full text with highlights. */
export const QCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; marks?: [number, number, number] }> = ({ x, y, w, size, start, marks = [9999, 9999, 9999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.32, boxShadow: '0 10px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      A list of whole numbers has <Mk on={marks[0]} color={G}>mean&nbsp;11</Mk>. The number 29 <Mk on={marks[1]} color={V}>is added</Mk> to the list, and the new mean is{' '}
      <Mk on={marks[1] + 6} color={O}>also a whole number</Mk>. <Mk on={marks[2]} color={INK}>How many different values could the new mean be?</Mk>
    </div>
  );
};

export const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; o?: number }> = ({ x, y, start, size = 56, gap = 18, o = 1 }) => {
  const f = useCurrentFrame();
  const vals = ['3', '4', '5', '6', '18'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o }}>
      {vals.map((v, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 8 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
    </div>
  );
};
