import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-19-remainder-theorem-crt';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per role, the whole video (figure AND KaTeX).
export const AMB = C.amber; // a, the plugged-in value, divisor box
export const GRN = C.primary; // remainders
export const VIO = C.violet; // modulus you filter by
export const BLU = C.blue; // modulus you list by
export const TEAL = '#0ea5b7'; // third modulus 7
export const RED = C.red;
export const INK = C.ink;
export const MUT = C.muted;

export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tA = (s: string) => cl(AMB, s);
export const tG = (s: string) => cl(GRN, s);
export const tV = (s: string) => cl(VIO, s);
export const tB = (s: string) => cl(BLU, s);
export const tT = (s: string) => cl(TEAL, s);
export const tR = (s: string) => cl(RED, s);
export const tM = (s: string) => cl(MUT, s);

export const A = at;
export const F = ease;
/** 1 between a and b (fade in at a, out at b). */
export const win = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));

/** Fade-up block at (x, y) (left/top, or centred on x when `c`). Visible from `a`, gone after `b`. */
export const Show: React.FC<{ x: number; y: number; a: number; b?: number; c?: boolean; w?: number; style?: React.CSSProperties; children: React.ReactNode; d?: number; up?: boolean }> = ({ x, y, a, b, c, w, style, children, d = 12, up = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (p <= 0.001) return null;
  const ty = up ? (1 - ease(f, a, d)) * 22 : 0;
  return (
    <div style={{ position: 'absolute', left: c ? x - (w ?? 1000) / 2 : x, top: y, width: w, display: 'flex', justifyContent: c ? 'center' : 'flex-start', opacity: p, transform: `translateY(${ty}px)`, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};

export const T: React.FC<{ s: string; size?: number; color?: string }> = ({ s, size = 56, color }) => <Tex tex={s} size={size} color={color} />;

/** Maths row (fade-up). */
export const Eq: React.FC<{ x: number; y: number; a: number; b?: number; tex: string; size?: number; c?: boolean; w?: number; box?: string; style?: React.CSSProperties }> = ({ x, y, a, b, tex, size = 56, c, w, box, style }) => (
  <Show x={x} y={y} a={a} b={b} c={c} w={w} style={style}>
    <div style={box ? { border: `5px solid ${box}`, borderRadius: 20, padding: '4px 22px', background: C.card } : undefined}>
      <Tex tex={tex} size={size} />
    </div>
  </Show>
);

/** Pill / chip with solid colour. */
export const Chip: React.FC<{ x: number; y: number; a: number; b?: number; bg?: string; fg?: string; border?: string; size?: number; c?: boolean; w?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, a, b, bg = C.card, fg = INK, border, size = 44, c, w, children, style }) => (
  <Show x={x} y={y} a={a} b={b} c={c} w={w}>
    <div style={{ background: bg, color: fg, border: border ? `5px solid ${border}` : undefined, borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...style }}>{children}</div>
  </Show>
);

/** Parchment-style chip: "puzzle, 1,500+ years old". */
export const Parchment: React.FC<{ x: number; y: number; a: number; b?: number; children: React.ReactNode; size?: number }> = ({ x, y, a, b, children, size = 40 }) => (
  <Show x={x} y={y} a={a} b={b}>
    <div style={{ background: '#f6e7bf', border: `4px solid #d9b45c`, color: '#6b4b12', borderRadius: 14, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(120,80,10,0.18)', display: 'flex', alignItems: 'center', gap: 12 }}>{children}</div>
  </Show>
);

export const Card: React.FC<{ x: number; y: number; w: number; h: number; a?: number; b?: number; border?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, a = 0, b, border, children, style }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (p <= 0.001) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', border: border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', opacity: p, ...style }}>{children}</div>;
};

/** Persistent top-left tag naming which shortcut we are in. */
export const PartTag: React.FC<{ n: 1 | 2; a?: number; big?: boolean }> = ({ n, a = 0, big }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: big ? 118 : 120, fontSize: big ? 60 : 44, fontWeight: 900, color: n === 1 ? AMB : VIO, whiteSpace: 'nowrap', ...fadeUp(f, a) }}>
      Shortcut {n}: {n === 1 ? 'Remainder Theorem' : 'Chinese Remainder Theorem'}
    </div>
  );
};

export const Chime: React.FC<{ at: number; v?: number }> = ({ at: t, v = 0.3 }) => (
  <Sequence from={Math.max(0, t)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={v} />
  </Sequence>
);

/** Red cross / green tick marks. */
export const Mark: React.FC<{ x: number; y: number; a: number; b?: number; ok?: boolean; s?: number }> = ({ x, y, a, b, ok, s = 54 }) => {
  const f = useCurrentFrame();
  const p = pop(f, a) * (b === undefined ? 1 : 1 - ease(f, b, 8));
  if (p <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: 'center' }} width={s} height={s} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : C.red} />
      {ok ? <path d="M14 28 L23 37 L40 18" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Stg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

export const SvgText: React.FC<{ x: number; y: number; t: string; size?: number; color?: string; o?: number; anchor?: 'middle' | 'start' | 'end'; rot?: number }> = ({ x, y, t, size = 56, color = INK, o = 1, anchor = 'middle', rot }) =>
  o <= 0.001 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>
      {t}
    </text>
  );

// -------------------------------------------------------------------------------------------------
// Figure G: the 3 x 5 remainder grid. Cell (r, c) centre = (585 + 150c, 330 + 130r).
export const cellX = (c: number) => 585 + 150 * c;
export const cellY = (r: number) => 330 + 130 * r;
export const rc = (n: number): [number, number] => [n % 3, n % 5];

export type GridProps = {
  /** per-number appear time (frame), Infinity = never */
  numAt?: (n: number) => number;
  lines?: number; // 0..1 draw progress of the grid lines
  rowHdr?: number; // appear frame
  colHdr?: number;
  hdrCaptions?: boolean;
  hl?: { r: number; c: number; color: string; a: number; b?: number; w?: number }[];
  /** transform of the whole figure: translate + scale (origin top-left) */
  tx?: number;
  ty?: number;
  s?: number;
  hdrLit?: { row?: number; col?: number; a: number; b?: number };
  extras?: React.ReactNode;
  inSvg?: React.ReactNode;
  numSize?: number;
  dim?: number; // opacity of whole grid
  fillTint?: boolean;
};

export const GridG: React.FC<GridProps> = ({ numAt = () => Infinity, lines = 1, rowHdr = 0, colHdr = 0, hdrCaptions = true, hl = [], tx = 0, ty = 0, s = 1, hdrLit, extras, inSvg, numSize = 64, dim = 1, fillTint }) => {
  const f = useCurrentFrame();
  const lit = hdrLit ? win(f, hdrLit.a, hdrLit.b) : 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})`, opacity: dim, pointerEvents: 'none' }}>
      <Stg>
        {range(3).map((r) =>
          range(5).map((c) => {
            const p = ease(f, 0, 1) * lines;
            return <rect key={`${r}${c}`} x={cellX(c) - 75 + 5} y={cellY(r) - 65 + 5} width={140} height={120} rx={14} fill={C.card} stroke={C.line} strokeWidth={3} opacity={p} />;
          }),
        )}
        {fillTint && range(15).map((n) => <rect key={n} x={cellX(rc(n)[1]) - 70} y={cellY(rc(n)[0]) - 60} width={140} height={120} rx={14} fill={C.primarySoft} opacity={ease(f, numAt(n), 8)} />)}
        {hl.map((h, i) => {
          const o = win(f, h.a, h.b);
          return o <= 0.01 ? null : <rect key={i} x={cellX(h.c) - 72} y={cellY(h.r) - 62} width={144} height={124} rx={16} fill={h.color} fillOpacity={0.18} stroke={h.color} strokeWidth={h.w ?? 7} opacity={o} />;
        })}
        {hdrCaptions && <SvgText x={1010} y={145} t="remainder by 5" size={48} color={BLU} o={ease(f, colHdr, 10)} />}
        {hdrCaptions && <SvgText x={372} y={460} t="remainder by 3" size={48} color={VIO} o={ease(f, rowHdr, 10)} rot={-90} />}
        {range(5).map((c) => <SvgText key={c} x={cellX(c)} y={215} t={String(c)} size={56} color={BLU} o={ease(f, colHdr + c * 3, 8) * (hdrLit?.col === c ? 1 : 1)} />)}
        {range(3).map((r) => <SvgText key={r} x={455} y={cellY(r)} t={String(r)} size={56} color={VIO} o={ease(f, rowHdr + r * 3, 8)} />)}
        {hdrLit && hdrLit.col !== undefined && lit > 0.01 && <circle cx={cellX(hdrLit.col)} cy={215} r={36} fill="none" stroke={BLU} strokeWidth={7} opacity={lit} />}
        {hdrLit && hdrLit.row !== undefined && lit > 0.01 && <circle cx={455} cy={cellY(hdrLit.row)} r={36} fill="none" stroke={VIO} strokeWidth={7} opacity={lit} />}
        {range(15).map((n) => {
          const t0 = numAt(n);
          if (!isFinite(t0)) return null;
          const p = pop(f, t0);
          if (p <= 0.01) return null;
          const [r, c] = rc(n);
          return (
            <text key={n} x={cellX(c)} y={cellY(r) + (1 - Math.min(1, p)) * -26} fill={INK} fontFamily={NUNITO} fontWeight={900} fontSize={numSize} textAnchor="middle" dominantBaseline="central" opacity={Math.min(1, p * 1.4)} transform={`scale(1)`}>
              {n}
            </text>
          );
        })}
        {inSvg}
      </Stg>
      {extras}
    </div>
  );
};

/** Green walker token sliding cell to cell with wraps. `times[n]` = frame number n is placed (its cell reached). */
export const Walker: React.FC<{ times: number[]; first: number }> = ({ times, first }) => {
  const f = useCurrentFrame();
  if (f < first) return null;
  const SL = 9;
  // find current number index
  let k = 0;
  for (let n = 0; n < times.length; n++) if (f >= times[n] - 4) k = n;
  const pFirst = ease(f, first, 8);
  if (k === 0) {
    const [r, c] = rc(0);
    return <rect x={cellX(c) - 70} y={cellY(r) - 60} width={140} height={120} rx={16} fill="none" stroke={GRN} strokeWidth={9} opacity={pFirst} />;
  }
  const t = ease(f, times[k] - 4 - 0, SL);
  const [r0, c0] = rc(k - 1);
  const [r1, c1] = rc(k);
  const wrapR = r1 < r0;
  const wrapC = c1 < c0;
  let x: number;
  let y: number;
  let o = 1;
  const ax = (a: number, b: number, wrap: boolean, cell: number) => (wrap ? (t < 0.5 ? a + t * cell : b - (1 - t) * cell) : a + (b - a) * t);
  x = ax(cellX(c0), cellX(c1), wrapC, 150);
  y = ax(cellY(r0), cellY(r1), wrapR, 130);
  if (wrapR || wrapC) o = Math.abs(2 * t - 1);
  return <rect x={x - 70} y={y - 60} width={140} height={120} rx={16} fill="none" stroke={GRN} strokeWidth={9} opacity={o} />;
};
