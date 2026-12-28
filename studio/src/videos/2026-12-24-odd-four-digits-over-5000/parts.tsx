import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-odd-four-digits-over-5000';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour, one meaning, whole video.
export const BLUE = '#3c83f6'; // first digit
export const TEAL = '#0d9488'; // last digit
export const AMB = '#f59f0a'; // digits both slots want
export const GREY = '#9aa3ad'; // ruled out / not looked at yet
export const ERR = C.red;
export const OK = C.green;
export const VIO = C.violet; // counts

export const VALS = ['1120', '1200', '1232', '1344', '1400'];

// ---------- fades, positions ----------
export const Fx: React.FC<{ start?: number; end?: number; dy?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ start = -99, end, dy = 16, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return <span style={{ display: 'inline-block', opacity: o, transform: `translateY(${(1 - o) * dy}px)`, whiteSpace: 'nowrap', ...style }}>{children}</span>;
};

/** Show-and-hide window for a block of absolutely positioned things. */
export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** A flex row; (x, y) is its left-middle, or its centre with `c`. */
export const Rw: React.FC<{ x: number; y: number; c?: boolean; gap?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, c, gap = 26, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', transform: c ? 'translate(-50%,-50%)' : 'translateY(-50%)', ...style }}>{children}</div>
);

export const X: React.FC<{ tex: string; size?: number; color?: string; start?: number; end?: number }> = ({ tex, size = 56, color, start, end }) => (
  <Fx start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </Fx>
);

export const W: React.FC<{ size?: number; color?: string; weight?: number; start?: number; end?: number; children: React.ReactNode }> = ({ size = 52, color = C.ink, weight = 800, start, end, children }) => (
  <Fx start={start} end={end} style={{ fontSize: size, fontWeight: weight, color }}>
    {children}
  </Fx>
);

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, transform: `scale(${0.6 + 0.4 * p})`, flex: 'none' }}>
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

export const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; c?: boolean; rot?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 48, c, rot = 0, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px) rotate(${rot}deg)` }}>
      {children}
    </div>
  );
};

// ---------- digit tiles ----------
/** A rounded tile centred at (x, y). `start` fades it in. */
export const DT: React.FC<{ x: number; y: number; t: React.ReactNode; w?: number; h?: number; size?: number; color?: string; bg?: string; o?: number; start?: number; end?: number; dashed?: boolean; glow?: string; border?: string }> = ({
  x, y, t, w = 150, h = 180, size = 110, color = BLUE, bg = '#fff', o = 1, start, end, dashed, glow, border,
}) => {
  const f = useCurrentFrame();
  const a = (start === undefined ? 1 : ease(f, start, 10)) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * o;
  if (a < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: Math.min(w, h) * 0.2, background: bg, border: dashed ? `5px dashed ${border ?? '#c4cad6'}` : border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', boxShadow: glow ? `0 0 0 6px ${glow}, 0 6px 20px rgba(30,40,80,0.10)` : dashed ? undefined : '0 4px 16px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, lineHeight: 1, opacity: a, whiteSpace: 'nowrap' }}>
      {t}
    </div>
  );
};

/** One of the five answer choices as a row of chips. */
export const ChoiceRow: React.FC<{
  cx: number;
  y: number;
  size?: number;
  starts?: number;
  pulse?: number[]; // frame each chip is read aloud
  lit?: number;
  litAt?: number;
  bad?: { i: number; at: number }[];
}> = ({ cx, y, size = 52, starts = -99, pulse = [], lit, litAt = 0, bad = []}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 22 }}>
      {VALS.map((v, i) => {
        const on = lit === i && f >= litAt;
        const isBad = bad.some((b) => b.i === i && f >= b.at);
        const pl = pulse[i] !== undefined && f >= pulse[i] && f < pulse[i] + 22;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, starts, 10) }}>
            <div style={{ background: on ? OK : isBad ? 'rgba(239,67,67,0.10)' : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: pl ? `6px solid ${VIO}` : isBad ? `4px solid ${ERR}` : undefined, transform: `scale(${on || pl ? 1.08 : 1})`, whiteSpace: 'nowrap' }}>
              <span style={{ color: on ? '#fff' : C.muted, fontSize: Math.max(48, size * 0.82), marginRight: 12 }}>{'ABCDE'[i]}</span>
              {v}
            </div>
            {isBad && <MarkIcon ok={false} size={size * 0.7} x={-size * 0.22} y={-size * 0.5} start={bad.find((b) => b.i === i)!.at} />}
          </div>
        );
      })}
    </div>
  );
};

/** A row of digit tiles centred at cx; `strike` = the frame a digit is ruled out, `ring` = the sample digit. */
export const Strip: React.FC<{ d: number[]; cx: number; y: number; w?: number; gap?: number; start?: number | number[]; color?: (d: number) => string; strike?: Record<number, number>; ring?: number; ringAt?: number }> = ({
  d, cx, y, w = 76, gap = 84, start = -99, color = () => C.ink, strike = {}, ring, ringAt = 0,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {d.map((n, i) => {
        const x = cx + (i - (d.length - 1) / 2) * gap;
        const s = Array.isArray(start) ? start[i] : start;
        const p = strike[n] === undefined ? 0 : ease(f, strike[n], 10);
        return (
          <div key={n}>
            <DT x={x} y={y} w={w} h={w + 10} size={Math.max(48, w * 0.72)} t={n} color={p > 0.5 ? GREY : color(n)} start={s} border={ring === n && f >= ringAt ? VIO : undefined} />
            {p > 0 && <div style={{ position: 'absolute', left: x - w / 2, top: y - 4, width: w * p, height: 8, borderRadius: 4, background: ERR, transform: 'rotate(-35deg)' }} />}
          </div>
        );
      })}
    </>
  );
};

/** How many choices a slot has: a violet disc. */
export const Cnt: React.FC<{ x: number; y: number; n: number; at: number }> = ({ x, y, n, at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return <div style={{ position: 'absolute', left: x - 46, top: y - 46, width: 92, height: 92, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 60, fontWeight: 900, lineHeight: '92px', textAlign: 'center', transform: `scale(${pop(f, at)})` }}>{n}</div>;
};

/** Pairs (first digit = row, last digit = column); (x, y) is the top-left of the cells. */
export const Grid: React.FC<{ x: number; y: number; cell: number; rows: number[]; cols: number[]; rowsAt?: number; colsAt?: number; heads?: boolean; fill?: (r: number, c: number) => string | undefined; cross?: (r: number, c: number) => number | undefined; ring?: { r: number; c: number; at: number; end: number } }> = ({
  x, y, cell, rows, cols, rowsAt = -99, colsAt = -99, heads = true, fill, cross, ring,
}) => {
  const f = useCurrentFrame();
  const g = cell > 50 ? 5 : 2;
  const k = cell * 0.26;
  return (
    <>
      {heads && rows.map((r, i) => <Rw key={r} x={x - 46} y={y + (i + 0.5) * cell} c><W size={60} weight={900} color={BLUE} start={rowsAt + 5 * i}>{r}</W></Rw>)}
      {heads && cols.map((c, j) => <Rw key={c} x={x + (j + 0.5) * cell} y={y - 40} c><W size={60} weight={900} color={TEAL} start={colsAt + 5 * j}>{c}</W></Rw>)}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {rows.map((r, i) => cols.map((c, j) => {
          const cx = x + (j + 0.5) * cell, cy = y + (i + 0.5) * cell;
          const at = cross?.(r, c);
          const p = at === undefined ? 0 : ease(f, at, 10);
          const rg = ring && ring.r === r && ring.c === c && f >= ring.at && f < ring.end;
          return (
            <g key={`${r}-${c}`} opacity={ease(f, colsAt + 5 * j, 8)}>
              <rect x={x + j * cell + g} y={y + i * cell + g} width={cell - 2 * g} height={cell - 2 * g} rx={cell * 0.14} fill={p > 0.5 ? '#fde0e0' : fill?.(r, c) ?? '#fff'} stroke={rg ? VIO : p > 0.5 ? ERR : '#cfd4e2'} strokeWidth={rg ? 9 : cell > 50 ? 4 : 2} />
              {p > 0 && <path d={`M ${cx - k} ${cy - k} L ${cx + k} ${cy + k} M ${cx + k} ${cy - k} L ${cx - k} ${cy + k}`} stroke={ERR} strokeWidth={cell * 0.1} strokeLinecap="round" opacity={p} />}
            </g>
          );
        }))}
      </svg>
    </>
  );
};
