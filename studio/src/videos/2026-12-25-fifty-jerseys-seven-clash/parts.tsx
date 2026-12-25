import { staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-fifty-jerseys-seven-clash';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const GREEN = C.primary;
export const KEEP: St = { fill: 'rgba(12,194,129,0.18)', stroke: C.primary };
export const PUR: St = { fill: C.violetSoft, stroke: C.violet };
export const DIM: St = { op: 0.28 };

export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
/** 0 -> 1 -> 0 over 16 frames from s (a pulse). */
export const bump = (f: number, s: number) => { const t = (f - s) / 16; return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t); };

// ------------------------------------------------------------------ geometry (brief: Crowd, Calendar7, Calendar8)
export const crowd = (n: number): [number, number] => { const i = n - 1; return [80 + 82 * (i % 10) + 41, 180 + 104 * Math.floor(i / 10) + 52]; };
export const cal = (n: number, k = 7): [number, number] => { const i = n - 1, cw = k === 7 ? 112 : 98; return [90 + cw * (i % k) + cw / 2, 240 + 72 * Math.floor(i / k) + 36]; };
export const hx = (c: number, k = 7) => 90 + (k === 7 ? 112 : 98) * (c - 1) + (k === 7 ? 56 : 49);
export const colOf = (n: number, k = 7) => ((n - 1) % k) + 1;

// ------------------------------------------------------------------ text pieces
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 56, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** Round check / cross badge. */
export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Padlock, left/top = x/y. */
export const Lock: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number }> = ({ x, y, start, end, color = C.violet, size = 64 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }} width={size} height={size} viewBox="0 0 48 52">
      <path d="M13 24 V16 a11 11 0 0 1 22 0 V24" stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
      <rect x={6} y={23} width={36} height={26} rx={6} fill={color} />
      <circle cx={24} cy={36} r={4} fill="#fff" />
    </svg>
  );
};

// ------------------------------------------------------------------ jerseys
export type St = { fill?: string; stroke?: string; color?: string; op?: number; sc?: number };
const JERSEY = 'M28 6 L4 20 L14 40 L24 34 L24 86 L76 86 L76 34 L86 40 L96 20 L72 6 Q50 22 28 6Z';

/** One jersey drawn big (HTML-free, inside an Svg). cx, cy centre; w width. */
export const BigJersey: React.FC<{ n: number | string; cx: number; cy: number; w: number; fill?: string; stroke?: string; color?: string; op?: number; size?: number }> = ({ n, cx, cy, w, fill = '#fff', stroke = C.line, color = C.ink, op = 1, size = 72 }) => {
  const s = w / 100;
  return (
    <g opacity={op}>
      <g transform={`translate(${cx - w / 2},${cy - 45 * s}) scale(${s})`}>
        <path d={JERSEY} fill={fill} stroke={stroke} strokeWidth={4 / s} strokeLinejoin="round" />
      </g>
      <text x={cx} y={cy + 12 * s} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill={color}>{n}</text>
    </g>
  );
};

/** The numbered jerseys: a crowd (10 wide), the calendar, or a crowd that travels into the calendar row by row. */
export const Board: React.FC<{ n?: number; k?: number; mode: 'crowd' | 'cal' | 'travel'; start?: number; per?: number; st?: (n: number, f: number) => St; drop?: (n: number) => number | undefined }> = ({ n = 50, k = 7, mode, start = 0, per = 8, st, drop }) => {
  const f = useCurrentFrame();
  const tw = k === 7 ? 104 : 90;
  return (
    <Svg>
      {range(n).map((i) => {
        const m = i + 1;
        const row = Math.floor(i / k);
        const p = mode === 'crowd' ? 0 : mode === 'cal' ? 1 : ease(f, start + row * per, 26);
        const [x0, y0] = crowd(m);
        const [x1, y1] = cal(m, k);
        const s = st?.(m, f) ?? {};
        const d = drop?.(m);
        const dp = d === undefined ? 1 : ease(f, d, 12);
        if (dp <= 0) return null;
        const x = x0 + (x1 - x0) * p;
        const y = y0 + (y1 - y0) * p - (1 - dp) * 70;
        const op = (s.op ?? 1) * dp;
        const fill = s.fill ?? '#fff', stroke = s.stroke ?? C.line, color = s.color ?? C.ink;
        return (
          <g key={m} opacity={op} transform={`translate(${x},${y}) scale(${s.sc ?? 1})`}>
            <g opacity={1 - p}>
              <g transform="translate(-37,-34) scale(0.75)"><path d={JERSEY} fill={fill} stroke={stroke} strokeWidth={s.stroke ? 6 : 3} strokeLinejoin="round" /></g>
            </g>
            <rect x={-tw / 2} y={-32} width={tw} height={64} rx={14} fill={fill} stroke={stroke} strokeWidth={s.stroke ? 5 : 3} opacity={p} />
            <text x={0} y={mode === 'crowd' ? 8 : 2} textAnchor="middle" dominantBaseline="central" fontSize={34 + 14 * p} fontWeight={900} fill={color}>{m}</text>
          </g>
        );
      })}
    </Svg>
  );
};

/** Tinted outline around a whole column. */
export const ColBox: React.FC<{ c: number; k?: number; color: string; start: number; end?: number }> = ({ c, k = 7, color, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  const cw = k === 7 ? 112 : 98;
  if (o <= 0) return null;
  return (
    <Svg>
      <rect x={90 + cw * (c - 1) + 3} y={238} width={cw - 6} height={584} rx={18} fill={color} fillOpacity={0.14} stroke={color} strokeWidth={5} opacity={o} />
    </Svg>
  );
};

/** Remainder headers above the calendar. */
export const Heads: React.FC<{ k?: number; start: number; end?: number; label?: boolean; labelEnd?: number }> = ({ k = 7, start, end, label = true, labelEnd }) => (
  <>
    {range(k).map((i) => (
      <Lbl key={i} x={hx(i + 1, k)} y={178} w={100} align="center" size={48} color={C.violet} start={start + i * 2} end={end}>{i + 1 < k ? i + 1 : 0}</Lbl>
    ))}
    {label && <Lbl x={90} y={120} w={300} size={32} weight={700} color={C.muted} start={start} end={labelEnd ?? end}>remainder</Lbl>}
  </>
);

/** Arc over the headers (or a row) between two x positions. */
/** Point on the arc at parameter t. */
export const bz = (x1: number, x2: number, y: number, h: number, t: number): [number, number] => {
  const u = 1 - t, a = u * u * u + 3 * u * u * t, b = 3 * u * t * t + t * t * t;
  return [x1 * a + x2 * b, y - 1.33 * h * (3 * u * u * t + 3 * u * t * t)];
};
export const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; start: number; end?: number; color?: string; cross?: boolean }> = ({ x1, x2, y, h, start, end, color = C.red, cross }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const o = win(f, start, end);
  if (o <= 0) return null;
  const len = 1000;
  return (
    <>
      <Svg>
        <path d={`M${x1} ${y} C${x1} ${y - h * 1.33},${x2} ${y - h * 1.33},${x2} ${y}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} opacity={o} />
      </Svg>
      {cross && <Mk x={bz(x1, x2, y, h, 0.8)[0] - 18} y={bz(x1, x2, y, h, 0.8)[1] - 18} ok={false} start={start + 12} end={end} size={36} />}
    </>
  );
};

// ------------------------------------------------------------------ question card and choices
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[]; variant?: boolean }> = ({ x, y, w, size = 44, marks = [NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    A set of numbers is chosen from <Mark on={marks[0]}><Tex tex={'\\{1,2,\\ldots,50\\}'} size={size} /></Mark> so that the sum of{' '}
    <Mark on={marks[1]}>no two different numbers</Mark> in the set is <Mark on={marks[1]}>divisible by 7</Mark>. What is the <Mark on={marks[2]}>largest possible size</Mark> of the set?
  </div>
);

const CH = ['22', '23', '24', '29', '30'];
export const Choices5: React.FC<{ x: number; y: number; w?: number; size?: number; show?: (i: number) => number; good?: number; dim?: boolean }> = ({ x, y, w = 900, size = 48, show = () => 0, good = NEVER, dim }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      {CH.map((c, i) => {
        const o = ease(f, show(i), 10);
        const g = i === 1 ? ease(f, good, 10) : 0;
        const col = g > 0 ? C.green : C.muted;
        return (
          <div key={i} style={{ opacity: o * (dim && g === 0 && good < f ? 0.45 : 1), transform: `translateY(${(1 - o) * 12}px) scale(${1 + 0.06 * g})`, background: g > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${g > 0 ? C.green : C.line}`, borderRadius: 20, padding: '6px 22px', display: 'flex', gap: 12, alignItems: 'center', fontSize: size, fontWeight: 900 }}>
            <span style={{ color: col, fontSize: 38 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
