import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ERR, GRN, MarkIcon, OK, VIO } from './parts';

/** A digit / number tile. `grey` 0..1 fades it out, `lit` = frame it turns green, `strike` = frame a red line crosses it. */
export const DTile: React.FC<{
  x: number;
  y: number;
  d: string | number;
  size?: number;
  w?: number;
  color?: string;
  start?: number;
  end?: number;
  grey?: number;
  lit?: number;
  strike?: number;
  fs?: number;
  dx?: number;
  dy?: number;
}> = ({ x, y, d, size = 120, w, color = GRN, start = 0, end, grey = 0, lit, strike, fs, dx = 0, dy = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  const l = lit === undefined ? 0 : ease(f, lit, 10);
  const pulse = lit === undefined ? 0 : ease(f, lit, 6) * (1 - ease(f, lit + 6, 14));
  const bg = l > 0.5 ? OK : grey > 0.5 ? '#e1e4ec' : color;
  const st = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div
      style={{
        position: 'absolute',
        left: x + dx,
        top: y + dy,
        width: w ?? size,
        height: size,
        borderRadius: size * 0.2,
        background: bg,
        color: grey > 0.5 && l <= 0.5 ? C.muted : '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: fs ?? size * 0.64,
        fontWeight: 900,
        fontStyle: typeof d === 'string' ? 'italic' : 'normal',
        opacity: o,
        transform: `scale(${(0.6 + 0.4 * o) * (1 + 0.12 * pulse)})`,
        boxShadow: l > 0.5 ? '0 8px 24px rgba(33,196,93,0.4)' : undefined,
      }}
    >
      {d}
      {st > 0 && <div style={{ position: 'absolute', left: -6, top: size / 2 - 4, width: (w ?? size) * st + 12, height: 8, borderRadius: 4, background: ERR }} />}
    </div>
  );
};

/** Two tiles that swap places along arcs: the first goes over the top, the second underneath. */
export const SwapTiles: React.FC<{ x: number; y: number; a: string | number; b: string | number; size?: number; gap?: number; start: number; end?: number; swapAt: number; dur?: number; ca?: string; cb?: string }> = ({
  x, y, a, b, size = 120, gap = 20, start, end, swapAt, dur = 26, ca = GRN, cb = VIO,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, swapAt, dur);
  const step = size + gap;
  const arc = Math.sin(Math.PI * p) * size * 0.75;
  return (
    <>
      <DTile x={x + p * step} y={y - arc} d={a} size={size} color={ca} start={start} end={end} />
      <DTile x={x + step - p * step} y={y + arc} d={b} size={size} color={cb} start={start} end={end} />
    </>
  );
};

/** "Read it backwards": a curved double-headed arrow with a check or cross. `up` curves above the line instead. */
export const MirrorArc: React.FC<{ cx: number; y: number; w: number; start: number; ok: boolean; up?: boolean; icon?: boolean }> = ({ cx, y, w, start, ok, up, icon = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  if (p <= 0.001) return null;
  const s = up ? -1 : 1;
  const h = 70 * s;
  const x1 = cx - w / 2;
  const x2 = cx + w / 2;
  const col = ok ? OK : ERR;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: p }} width={1920} height={1080}>
        <path d={`M ${x1} ${y} Q ${cx} ${y + 2 * h} ${x2} ${y}`} stroke={col} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray={1200} strokeDashoffset={(1 - p) * 1200} />
        <path d={`M ${x1 - 6} ${y + s * 32} L ${x1} ${y} L ${x1 + 30} ${y + s * 20}`} stroke={col} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${x2 + 6} ${y + s * 32} L ${x2} ${y} L ${x2 - 30} ${y + s * 20}`} stroke={col} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {icon && <MarkIcon ok={ok} size={72} x={cx - 36} y={up ? y + 2 * h - 90 : y + 2 * h * 0.5 + 40} start={start + 6} />}
    </>
  );
};

/** A maths row with a ✓/✗ that appears at `mark.at`; `strike` draws a line through it, `color` greys the row. */
export const PRow: React.FC<{ x: number; y: number; tex: string; size?: number; start: number; end?: number; mark?: { at: number; ok: boolean }; strike?: number; color?: string }> = ({ x, y, tex, size = 56, start, end, mark, strike, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  const st = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <div style={{ position: 'relative' }}>
        <Tex tex={tex} size={size} color={color ?? C.ink} />
        {st > 0 && <div style={{ position: 'absolute', left: -8, top: '50%', height: 7, marginTop: -3, width: `calc(${st * 100}% + 16px)`, borderRadius: 4, background: ERR }} />}
      </div>
      {mark && <MarkIcon ok={mark.ok} size={size * 0.9} start={mark.at} />}
    </div>
  );
};

/** One labelled box of the column board (label above, box below). */
export const Box: React.FC<{ x: number; y: number; w: number; h?: number; label: string; start: number; end?: number }> = ({ x, y, w, h = 140, label, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y - 62, width: w, opacity: o }}>
      <div style={{ fontSize: 42, fontWeight: 800, color: C.muted, textAlign: 'center', height: 56 }}>{label}</div>
      <div style={{ height: h, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `4px solid ${C.line}`, boxShadow: '0 6px 20px rgba(30,40,80,0.07)' }} />
    </div>
  );
};

/** Maths centred in a Box (box content height 140 starting at y). */
export const BoxText: React.FC<{ cx: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; h?: number }> = ({ cx, y, tex, start, end, size = 60, color = C.ink, h = 140 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 230, top: y, width: 460, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export { VIO };
