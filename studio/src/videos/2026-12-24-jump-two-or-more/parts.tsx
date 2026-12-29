import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-jump-two-or-more';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour, one meaning, whole video.
export const GRN = '#0cc281'; // left digit
export const VIO = '#7b61ff'; // middle digit
export const ORG = '#f07a1a'; // right digit
export const GREY = '#9aa3ad'; // ruled out
export const ERR = C.red;
export const OK = C.green;

export const VALS = ['20', '35', '56', '84', '120'];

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

export const X: React.FC<{ tex: string; size?: number; color?: string; start?: number; end?: number }> = ({ tex, size = 52, color, start, end }) => (
  <Fx start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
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

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; c?: boolean; rot?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 42, c, rot = 0, children }) => {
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
  x, y, t, w = 150, h = 180, size = 110, color = C.ink, bg = '#fff', o = 1, start, end, dashed, glow, border,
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
  hot?: { i: number; at: number; end?: number }; // the trap being explained
}> = ({ cx, y, size = 52, starts = -99, pulse = [], lit, litAt = 0, hot }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 22 }}>
      {VALS.map((v, i) => {
        const on = lit === i && f >= litAt;
        const pl = pulse[i] !== undefined && f >= pulse[i] && f < pulse[i] + 22;
        const hotOn = hot && hot.i === i && f >= hot.at && (hot.end === undefined || f < hot.end);
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, starts, 10) }}>
            <div style={{ background: on ? OK : hotOn ? 'rgba(239,67,67,0.10)' : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: pl ? `6px solid ${VIO}` : hotOn ? `4px solid ${ERR}` : undefined, transform: `scale(${on || pl || hotOn ? 1.08 : 1})`, whiteSpace: 'nowrap' }}>
              <span style={{ color: on ? '#fff' : C.muted, fontSize: Math.max(48, size * 0.72), marginRight: 12 }}>{'ABCDE'[i]}</span>
              {v}
            </div>
            {on && <MarkIcon ok size={52} x={-20} y={-24} start={litAt} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the number strip and its frogs ----------
export type St = { cx: number; y: number; cw: number; ch: number; gap: number };
export const COLS = [GRN, VIO, ORG];
export const sx = (st: St, d: number) => st.cx + (d - 5) * (st.cw + st.gap);
const fw = (st: St) => st.cw * 0.8;
const frogTop = (st: St) => st.y - st.ch / 2 - fw(st) * 0.84 + 6;
const arcH = (st: St, a: number, b: number) => 30 + 0.16 * Math.abs(sx(st, b) - sx(st, a));
/** Top point of the jump arc from cell a to cell b. */
export const apex = (st: St, a: number, b: number) => ({ x: (sx(st, a) + sx(st, b)) / 2, y: frogTop(st) - arcH(st, a, b) });

export const Cells: React.FC<{ st: St; from?: number; to?: number; tint?: (d: number) => string | undefined; o?: (d: number) => number; grey?: (d: number) => boolean }> = ({ st, from = 1, to = 9, tint, o, grey }) => (
  <>
    {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((d) => {
      const col = tint?.(d);
      const off = grey?.(d);
      return <DT key={d} x={sx(st, d)} y={st.y} w={st.cw} h={st.ch} size={Math.max(48, st.cw * 0.52)} t={d} color={col ? '#fff' : off ? '#b3bac5' : C.ink} bg={col ?? (off ? '#eceef3' : '#fff')} o={o?.(d) ?? 1} />;
    })}
  </>
);

/** Jump arc a → b, drawn in up to p (0..1). */
export const Arc: React.FC<{ st: St; a: number; b: number; p?: number; color?: string; w?: number; dashed?: boolean; o?: number }> = ({ st, a, b, p = 1, color = '#8a91a0', w = 7, dashed, o = 1 }) => {
  if (p < 0.01 || o < 0.01) return null;
  const y = frogTop(st);
  const x1 = sx(st, a);
  const x2 = sx(st, b);
  return (
    <svg width={10} height={10} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o }}>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - 2 * arcH(st, a, b)} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" {...(dashed ? { strokeDasharray: '16 16' } : { pathLength: 1, strokeDasharray: '1 2', strokeDashoffset: 1 - p })} />
    </svg>
  );
};

/** A frog sitting on cell d (or `lift` px above it). */
export const Frog: React.FC<{ st: St; d: number; color: string; lift?: number; o?: number; glow?: number }> = ({ st, d, color, lift = 0, o = 1, glow = 0 }) => {
  if (o < 0.01) return null;
  const w = fw(st);
  return (
    <svg width={w} height={w * 0.84} viewBox="0 0 100 84" style={{ position: 'absolute', left: sx(st, d) - w / 2, top: frogTop(st) - lift, opacity: o, overflow: 'visible' }}>
      {glow > 0.01 && <circle cx={50} cy={46} r={62} fill={color} opacity={0.22 * glow} />}
      <ellipse cx={16} cy={72} rx={15} ry={10} fill={color} />
      <ellipse cx={84} cy={72} rx={15} ry={10} fill={color} />
      <ellipse cx={50} cy={52} rx={40} ry={30} fill={color} />
      {[29, 71].map((x) => (
        <g key={x}>
          <circle cx={x} cy={20} r={17} fill={color} />
          <circle cx={x} cy={19} r={11} fill="#fff" />
          <circle cx={x + 2} cy={19} r={5.5} fill="#333" />
        </g>
      ))}
      <path d="M32 54 Q50 70 68 54" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
};

/** Strip + three frogs: the first sits at ts[0], the others hop in from the frog before, landing on their word. */
export const Trio: React.FC<{ st: St; ds: number[]; ts?: number[]; from?: number; to?: number; arcs?: (string | undefined)[]; arcO?: number; o?: number; glow?: number; cellO?: (d: number) => number; grey?: (d: number) => boolean; tint?: (d: number) => string | undefined }> = ({ st, ds, ts = [-99, -99, -99], from, to, arcs = [], arcO = 1, o = 1, glow = 0, cellO, grey, tint }) => {
  const f = useCurrentFrame();
  const p = ts.map((t, i) => ease(f, i === 0 ? t : t - 10, i === 0 ? 8 : 16));
  return (
    <>
      <Cells st={st} from={from} to={to} o={cellO} grey={grey} tint={(d) => tint?.(d) ?? (o > 0.5 ? COLS.find((_, i) => p[i] > 0.9 && Math.abs(ds[i] - d) < 0.5) : undefined)} />
      {[0, 1].map((i) => <Arc key={i} st={st} a={ds[i]} b={ds[i + 1]} p={p[i + 1]} color={arcs[i]} w={arcs[i] ? 10 : 7} o={o * arcO} />)}
      {ds.map((d, i) => {
        const q = p[i];
        if (i === 0) return <Frog key={i} st={st} d={d} color={COLS[0]} o={q * o} />;
        const a = ds[i - 1];
        return <Frog key={i} st={st} d={a + (d - a) * q} color={COLS[i]} lift={4 * arcH(st, a, d) * q * (1 - q)} o={q > 0.01 ? o : 0} glow={i === 1 ? glow : 0} />;
      })}
    </>
  );
};
