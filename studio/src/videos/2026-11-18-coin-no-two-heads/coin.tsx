import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { C } from '../../lib/theme';
import { ERR, OK, VIO, win } from './parts';

export const GOLD = '#f5b301';
export const GOLD_D = '#c78f00';
export const SILV = '#cbd2d9';
export const SILV_D = '#8f99a5';

/** One coin. `s` = horizontal squash (flip animation), `ch` = letter shown. */
export const Coin: React.FC<{ ch: string; x?: number; y?: number; size?: number; o?: number; dim?: number; glow?: number; s?: number; inline?: boolean; ring?: string }> = ({
  ch, x = 0, y = 0, size = 96, o = 1, dim = 0, glow = 0, s = 1, inline, ring,
}) => {
  if (o < 0.01) return null;
  const h = ch === 'H';
  return (
    <div
      style={{
        position: inline ? 'relative' : 'absolute', left: inline ? undefined : x, top: inline ? undefined : y, flex: '0 0 auto',
        width: size, height: size, boxSizing: 'border-box', borderRadius: '50%',
        background: h ? GOLD : SILV, border: `${Math.max(4, size * 0.07)}px solid ${ring ?? (h ? GOLD_D : SILV_D)}`,
        boxShadow: glow > 0 ? `0 0 ${36 * glow}px ${12 * glow}px ${h ? 'rgba(245,179,1,0.6)' : 'rgba(123,97,255,0.55)'}` : '0 3px 10px rgba(30,40,80,0.12)',
        opacity: o * (1 - 0.65 * dim), filter: dim > 0 ? `grayscale(${dim})` : undefined,
        display: 'flex', alignItems: 'center', justifyContent: 'center', color: h ? '#6b4a00' : '#4b5563',
        fontSize: size * 0.56, fontWeight: 900, lineHeight: 1, transform: `scaleX(${s})`,
      }}
    >
      {ch}
    </div>
  );
};

/** Empty dashed coin slot. */
export const CoinSlot: React.FC<{ x: number; y: number; size?: number; o?: number }> = ({ x, y, size = 96, o = 1 }) =>
  o < 0.01 ? null : <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', border: `5px dashed ${C.muted}`, opacity: o }} />;

/** A coin that flips from `a` to `b` starting at frame `t0` (14 frames). */
export const FlipCoin: React.FC<{ a: string; b: string; t0: number; x: number; y: number; size?: number; o?: number }> = ({ a, b, t0, x, y, size = 96, o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, t0, 14);
  const s = Math.max(0.04, Math.abs(Math.cos(Math.PI * p)));
  return <Coin ch={p < 0.5 ? a : b} x={x} y={y - Math.sin(Math.PI * p) * 24} size={size} s={s} o={o} />;
};

/** Row of coins at (x, y). Each coin fades in via `startAt(i)` (negative = already there). */
export const CoinRow: React.FC<{ str: string; x: number; y: number; size?: number; gap?: number; startAt?: (i: number) => number; o?: number; dim?: number; glow?: number[]; rings?: string }> = ({
  str, x, y, size = 96, gap = 16, startAt = () => -1, o = 1, dim = 0, glow = [], rings,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {[...str].map((ch, i) => {
        const a = startAt(i);
        const p = a < 0 ? 1 : pop(f, a);
        return <Coin key={i} ch={ch} x={x + i * (size + gap)} y={y + (1 - Math.min(1, p)) * 20} size={size} o={o * Math.min(1, p)} dim={dim} glow={glow.includes(i) ? 1 : 0} ring={rings} />;
      })}
    </>
  );
};

/** Rounded outline around coins i..j of a row (size/gap as the row). */
export const Touch: React.FC<{ x: number; y: number; i: number; j: number; size?: number; gap?: number; start: number; end?: number; color?: string; dashed?: boolean; pad?: number }> = ({
  x, y, i, j, size = 96, gap = 16, start, end, color = ERR, dashed, pad = 9,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o < 0.01) return null;
  const w = (j - i) * (size + gap) + size;
  return (
    <div style={{ position: 'absolute', left: x + i * (size + gap) - pad, top: y - pad, width: w + 2 * pad, height: size + 2 * pad, boxSizing: 'border-box', borderRadius: (size + 2 * pad) / 2, border: `${dashed ? 5 : 7}px ${dashed ? 'dashed' : 'solid'} ${color}`, opacity: o, transform: `scale(${1.1 - 0.1 * o})` }} />
  );
};

/** Horizontal red strike line across (x, y, w). */
export const RowStrike: React.FC<{ x: number; y: number; w: number; start: number; color?: string }> = ({ x, y, w, start, color = ERR }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 10, top: y, width: (w + 20) * p, height: 9, borderRadius: 5, background: color, transform: 'rotate(-1deg)', transformOrigin: 'left center' }} />;
};

/** A list row: coins + optional struck/ok mark. `bad` frame strikes (dims to 35% + red line), `ok` frame draws a green check. */
export const ListRow: React.FC<{ str: string; x: number; y: number; size?: number; gap?: number; start: number; bad?: number; ok?: number; ringAt?: number; ringIJ?: [number, number]; markDx?: number }> = ({
  str, x, y, size = 64, gap = 10, start, bad, ok, ringAt, ringIJ, markDx = 14,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  const dim = bad !== undefined ? ease(f, bad, 10) : 0;
  const w = str.length * (size + gap) - gap;
  return (
    <>
      <CoinRow str={str} x={x} y={y + (1 - o) * 16} size={size} gap={gap} o={o} dim={dim * 0.0} />
      {dim > 0 && <div style={{ position: 'absolute', left: x - 6, top: y - 4, width: w + 12, height: size + 8, borderRadius: size / 2, background: `rgba(246,247,251,${0.62 * dim})` }} />}
      {ringAt !== undefined && ringIJ && <Touch x={x} y={y} i={ringIJ[0]} j={ringIJ[1]} size={size} gap={gap} start={ringAt} pad={6} />}
      {bad !== undefined && <RowStrike x={x} y={y + size / 2 - 4} w={w} start={bad} />}
      {ok !== undefined && <Tick x={x + w + markDx} y={y + size / 2 - 22} start={ok} />}
    </>
  );
};

export const Tick: React.FC<{ x: number; y: number; start: number; size?: number; color?: string }> = ({ x, y, start, size = 44, color = OK }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})` }}>
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- the count chain ----------
export const CH_X0 = 100, CH_P = 225, CH_W = 180, CH_H = 100;
export const chx = (i: number) => CH_X0 + i * CH_P;
export type Box = { label?: string; val?: string; labelAt?: number; valAt?: number; ring?: string; ringAt?: number; ringEnd?: number; glow?: number; dashed?: boolean; color?: string; check?: number };

export const Chain: React.FC<{ y: number; boxes: Box[]; scale?: number; hideLabels?: boolean }> = ({ y, boxes, hideLabels }) => {
  const f = useCurrentFrame();
  return (
    <>
      {boxes.map((b, i) => {
        const lo = b.labelAt === undefined ? 0 : ease(f, b.labelAt, 10);
        const vo = b.valAt === undefined ? 0 : ease(f, b.valAt, 10);
        const ringO = b.ringAt === undefined ? 0 : ease(f, b.ringAt, 8) * (b.ringEnd === undefined ? 1 : 1 - ease(f, b.ringEnd, 8));
        const gl = b.glow === undefined ? 0 : ease(f, b.glow, 12);
        const col = b.color ?? VIO;
        if (lo < 0.01 && vo < 0.01) return null;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: chx(i), top: y, width: CH_W, height: CH_H, boxSizing: 'border-box', borderRadius: 24, background: b.dashed ? 'transparent' : C.card, border: `5px ${b.dashed ? 'dashed' : 'solid'} ${b.dashed ? ERR : C.line}`, opacity: Math.max(lo, vo), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: b.dashed ? ERR : col, boxShadow: gl > 0 ? `0 0 ${40 * gl}px ${10 * gl}px rgba(245,179,1,${0.7 * gl})` : '0 4px 14px rgba(30,40,80,0.08)' }}>
              <span style={{ opacity: vo, transform: `scale(${0.8 + 0.2 * vo})` }}>{b.val}</span>
            </div>
            {ringO > 0.01 && <div style={{ position: 'absolute', left: chx(i) - 10, top: y - 10, width: CH_W + 20, height: CH_H + 20, boxSizing: 'border-box', borderRadius: 30, border: `8px solid ${b.ring ?? ERR}`, opacity: ringO }} />}
            {!hideLabels && b.label && <div style={{ position: 'absolute', left: chx(i) - 10, top: y + CH_H + 8, width: CH_W + 20, textAlign: 'center', fontSize: 38, fontWeight: 800, color: C.muted, opacity: lo }}>{b.label}</div>}
            {b.check !== undefined && <Tick x={chx(i) + CH_W - 22} y={y - 22} start={b.check} />}
          </div>
        );
      })}
    </>
  );
};

/** Arcs from the tops of boxes `from` to the top of box `to`, drawn at frame `start`. */
export const SumArcs: React.FC<{ y: number; from: number[]; to: number; start: number; end?: number; color?: string }> = ({ y, from, to, start, end, color = VIO }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (p <= 0.01 || o < 0.01) return null;
  const cx = (i: number) => chx(i) + CH_W / 2;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }}>
      {from.map((i, k) => {
        const x0 = cx(i) + (k - (from.length - 1) / 2) * 0, x1 = cx(to) + (k - (from.length - 1) / 2) * 24;
        const h = 50 + (to - i) * 28;
        return <path key={i} d={`M ${x0} ${y - 6} C ${x0} ${y - h}, ${x1} ${y - h}, ${x1} ${y - 14}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
      })}
    </svg>
  );
};

/** Straight arrow (x0,y0) -> (x1,y1). */
export const Arrow: React.FC<{ x0: number; y0: number; x1: number; y1: number; start: number; end?: number; color?: string }> = ({ x0, y0, x1, y1, start, end, color = C.ink }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (p <= 0.01 || o < 0.01) return null;
  const a = Math.atan2(y1 - y0, x1 - x0);
  const ex = x0 + (x1 - x0) * p, ey = y0 + (y1 - y0) * p;
  const hs = 22;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }}>
      <path d={`M ${x0} ${y0} L ${ex} ${ey}`} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <path d={`M ${ex} ${ey} L ${ex - hs * Math.cos(a - 0.5)} ${ey - hs * Math.sin(a - 0.5)} M ${ex} ${ey} L ${ex - hs * Math.cos(a + 0.5)} ${ey - hs * Math.sin(a + 0.5)}`} stroke={color} strokeWidth={7} strokeLinecap="round" />
    </svg>
  );
};

/** Red ✕. */
export const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 70 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (p <= 0.01) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${p})` }}>
      <circle cx={27} cy={27} r={27} fill={ERR} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** The "2^7 = 128 lists" chip, top right. */
export { win, range };
