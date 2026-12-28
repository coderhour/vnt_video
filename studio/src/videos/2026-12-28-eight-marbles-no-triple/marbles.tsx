import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ERR, win } from './parts';

export const RED = '#e8505b';
export const RED_D = '#b32d38';
export const BLU = '#3b82f6';
export const BLU_D = '#1d4fb5';
export const tint = (c: string) => (c === 'R' ? 'rgba(232,80,91,0.12)' : 'rgba(59,130,246,0.12)');
export const main = (c: string) => (c === 'R' ? RED : BLU);
export const dark = (c: string) => (c === 'R' ? RED_D : BLU_D);

export const Marble: React.FC<{ c: string; x?: number; y?: number; size?: number; o?: number; s?: number; sx?: number; inline?: boolean; ring?: string }> = ({ c, x = 0, y = 0, size = 64, o = 1, s = 1, sx = 1, inline, ring }) => {
  if (o < 0.01) return null;
  return (
    <div
      style={{
        position: inline ? 'relative' : 'absolute', left: inline ? undefined : x, top: inline ? undefined : y, flex: '0 0 auto',
        width: size, height: size, boxSizing: 'border-box', borderRadius: '50%',
        background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.8) 0, rgba(255,255,255,0) 30%), ${main(c)}`,
        border: `${Math.max(2, size * 0.06)}px solid ${ring ?? dark(c)}`, opacity: o,
        boxShadow: '0 3px 8px rgba(30,40,80,0.18)', transform: `scale(${s}) scaleX(${sx})`,
      }}
    />
  );
};

export type Block = { c: string; start: number; len: number };
export const blocksOf = (str: string): Block[] => {
  const out: Block[] = [];
  [...str].forEach((c, i) => {
    const l = out[out.length - 1];
    if (l && l.c === c) l.len++;
    else out.push({ c, start: i, len: 1 });
  });
  return out;
};

/** A row of marbles; `yOf` shifts a color's marbles (the zipper), `startAt` fades marbles in one by one. */
export const Marbles: React.FC<{ x: number; y: number; str: string; size?: number; pitch?: number; o?: number; yOf?: (c: string) => number; startAt?: (i: number) => number }> = ({ x, y, str, size = 64, pitch = 90, o = 1, yOf, startAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[...str].map((c, i) => {
        const oo = o * (startAt ? ease(f, startAt(i), 8) : 1);
        return <Marble key={i} c={c} x={x + i * pitch} y={y + (yOf ? yOf(c) : 0)} size={size} o={oo} s={startAt ? 0.7 + 0.3 * ease(f, startAt(i), 8) : 1} />;
      })}
    </>
  );
};

/** Pills around the same-color blocks of a row, each with its size underneath. */
export const Pills: React.FC<{ x: number; y: number; str: string; size?: number; pitch?: number; start: (k: number) => number; end?: number; labels?: boolean; struck?: number[]; strikeAt?: number; yOf?: (c: string) => number; labelSize?: number }> = ({ x, y, str, size = 64, pitch = 90, start, end, labels = true, struck = [], strikeAt = 0, yOf, labelSize = 48 }) => {
  const f = useCurrentFrame();
  const pad = size * 0.14;
  return (
    <>
      {blocksOf(str).map((b, k) => {
        const o = ease(f, start(k), 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
        if (o < 0.01) return null;
        const bad = struck.includes(k) && f >= strikeAt;
        const col = bad ? ERR : main(b.c);
        const w = (b.len - 1) * pitch + size + 2 * pad;
        const left = x + b.start * pitch - pad;
        const top = y - pad + (yOf ? yOf(b.c) : 0);
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left, top, width: w, height: size + 2 * pad, boxSizing: 'border-box', borderRadius: 999, border: `6px solid ${col}`, background: bad ? 'rgba(239,67,67,0.12)' : tint(b.c), opacity: o, transform: `scale(${0.85 + 0.15 * o})` }} />
            {labels && <div style={{ position: 'absolute', left, top: top + size + 2 * pad + 2, width: w, textAlign: 'center', fontSize: labelSize, fontWeight: 900, color: col, opacity: o }}>{b.len}</div>}
            {bad && (
              <svg width={70} height={70} viewBox="0 0 54 54" style={{ position: 'absolute', left: left + w / 2 - 35, top: top + (size + 2 * pad) / 2 - 35, opacity: ease(f, strikeAt, 8) }}>
                <circle cx={27} cy={27} r={27} fill={ERR} />
                <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

/** Split chip: pills of 1 or 2 marbles joined with +. */
export const Chip: React.FC<{ x: number; y: number; parts: number[]; c: string; size?: number; start: number; end?: number; active?: number }> = ({ x, y, parts, c, size = 54, start, end, active }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - o) * 14, display: 'flex', alignItems: 'center', gap: size * 0.28, opacity: o, whiteSpace: 'nowrap' }}>
      {parts.map((n, k) => (
        <div key={k} style={{ display: 'flex', alignItems: 'center', gap: size * 0.28 }}>
          {k > 0 && <span style={{ fontSize: Math.max(48, size * 0.8), fontWeight: 900, color: C.muted }}>+</span>}
          <div style={{ display: 'flex', gap: size * 0.06, padding: size * 0.12, borderRadius: 999, border: `5px solid ${active === k ? C.violet : main(c)}`, background: tint(c) }}>
            {range(n).map((j) => <Marble key={j} inline c={c} size={size} />)}
          </div>
        </div>
      ))}
    </div>
  );
};

/** Small strip of marbles for lists; `flip` (0..1) spins every marble to the other color. */
export const Strip: React.FC<{ x: number; y: number; str: string; size?: number; pitch?: number; start?: number; flip?: number; o?: number; gray?: boolean }> = ({ x, y, str, size = 26, pitch = 30, start = -1, flip = 0, o = 1, gray }) => {
  const f = useCurrentFrame();
  const a = (start < 0 ? 1 : ease(f, start, 8)) * o;
  if (a < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (start < 0 ? 0 : (1 - a) * 10), display: 'flex', gap: pitch - size, opacity: a, filter: gray ? 'grayscale(1)' : undefined }}>
      {[...str].map((c, i) => {
        const cc = flip > 0.5 ? (c === 'R' ? 'B' : 'R') : c;
        return <Marble key={i} inline c={cc} size={size} sx={Math.max(0.06, Math.abs(Math.cos(flip * Math.PI)))} />;
      })}
    </div>
  );
};

/** Big red stamp cross. */
export const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 70 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={ERR} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** The ways table: block counts `cols`, ways for red and blue. Frames: -1 = already there, null = hidden. */
export const WaysTable: React.FC<{ cols?: number[]; redVals?: string[]; blueVals?: string[]; start?: number; end?: number; head: (number | null)[]; red: (number | null)[]; blue: (number | null)[]; blueRowAt?: number | null; pulses?: [number, number, number][] }> = ({ cols = [2, 3, 4], redVals = ['1', '3', '1'], blueVals = ['1', '3', '1'], start = -1, end, head, red, blue, blueRowAt = -1, pulses = [] }) => {
  const f = useCurrentFrame();
  const o = (start < 0 ? 1 : ease(f, start, 12)) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  const cell = (at: number | null) => (at === null ? 0 : at < 0 ? 1 : ease(f, at, 10));
  const pulse = (row: number, col: number) => pulses.reduce((m, [r, c, t]) => (r === row && c === col ? Math.max(m, ease(f, t, 6) * (1 - ease(f, t + 14, 16))) : m), 0);
  const Cell: React.FC<{ row: number; col: number; a: number | null; v: string; color?: string }> = ({ row, col, a, v, color = C.ink }) => {
    const p = pulse(row, col);
    return (
      <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color, opacity: cell(a), borderRadius: 14, background: `rgba(123,97,255,${0.2 * p})`, border: `4px solid rgba(123,97,255,${p})`, boxSizing: 'border-box' }}>{v}</div>
    );
  };
  const n = cols.length;
  return (
    <div style={{ position: 'absolute', left: 1130, top: 130, width: 730, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 24px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, display: 'grid', gridTemplateColumns: `270px repeat(${n}, 1fr)`, columnGap: 10, rowGap: 6, alignItems: 'center' }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>blocks</div>
      {cols.map((c, i) => <Cell key={c} row={-1} col={i} a={head[i]} v={String(c)} color={C.muted} />)}
      <div style={{ fontSize: 48, fontWeight: 800, color: RED_D }}>red ways</div>
      {redVals.map((v, i) => <Cell key={i} row={0} col={i} a={red[i]} v={v} color={RED_D} />)}
      <div style={{ fontSize: 48, fontWeight: 800, color: BLU_D, opacity: blueRowAt === null ? 0 : blueRowAt < 0 ? 1 : ease(f, blueRowAt, 10) }}>blue ways</div>
      {blueVals.map((v, i) => <Cell key={i} row={1} col={i} a={blue[i]} v={v} color={BLU_D} />)}
    </div>
  );
};

/** A cloth bag (body + tied neck); the marbles are drawn on top by the caller. */
export const Bag: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o }}>
    <div style={{ position: 'absolute', left: 0, top: h * 0.12, width: w, height: h * 0.88, borderRadius: '24% 24% 18% 18%', background: 'linear-gradient(#d9a566, #b9833f)', border: '6px solid #8a5d27', boxSizing: 'border-box' }} />
    <div style={{ position: 'absolute', left: w * 0.2, top: 0, width: w * 0.6, height: h * 0.2, borderRadius: 22, background: '#b9833f', border: '6px solid #8a5d27', boxSizing: 'border-box' }} />
    <div style={{ position: 'absolute', left: w * 0.16, top: h * 0.16, width: w * 0.68, height: 14, borderRadius: 8, background: '#7b4f1f' }} />
  </div>
);

export { Tex, win };
