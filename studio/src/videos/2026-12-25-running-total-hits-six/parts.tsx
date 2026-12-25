import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-25-running-total-hits-six';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
/** Eased value through keyframes [frame, value] (the spinning line's slope). */
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));


export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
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

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- figures
export const TX = (k: number) => 240 + 160 * k;
const hopH = (roll: number) => 70 + 25 * roll;

/** Die face with pips (s = side). */
export const DieFace: React.FC<{ cx: number; cy: number; s: number; v: number; o?: number }> = ({ cx, cy, s, v, o = 1 }) => {
  const d = s * 0.27;
  const grid: Record<number, [number, number][]> = {
    1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
  };
  return (
    <g opacity={o}>
      <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.2} fill="#fff" stroke={C.ink} strokeWidth={5} />
      {(grid[v] ?? []).map(([a, b], i) => <circle key={i} cx={cx + a * d} cy={cy + b * d} r={s * 0.085} fill={C.ink} />)}
    </g>
  );
};

export type Hop = { a: number; b: number; at: number; color?: string; end?: number };
export type Lit = { k: number; at: number; color: string; end?: number };
export const Track: React.FC<{ y: number; n?: number; lit?: Lit[]; hops?: Hop[]; token?: boolean; ring?: { k: number; at: number; color: string }; startLabel?: boolean }> = ({ y, n = 10, lit = [], hops = [], token = true, ring, startLabel = true }) => {
  const f = useCurrentFrame();
  const B = y - 96;
  const sorted = [...hops].sort((p, q) => p.at - q.at);
  const cur = [...sorted].reverse().find((h) => f >= h.at);
  let tx = TX(sorted[0]?.a ?? 0), ty = B;
  if (cur) {
    const p = Math.min(1, (f - cur.at) / 18);
    const roll = cur.b - cur.a;
    tx = TX(cur.a) + (TX(cur.b) - TX(cur.a)) * p;
    ty = B - 4 * hopH(roll) * p * (1 - p);
  }
  return (
    <g>
      {Array.from({ length: n }, (_, k) => {
        const l = lit.find((q) => q.k === k);
        const o = l ? win(f, l.at, l.end) : 0;
        const col = l?.color ?? C.line;
        return (
          <g key={k}>
            <rect x={TX(k) - 60} y={y - 60} width={120} height={120} rx={22} fill={o > 0 ? col : '#fff'} fillOpacity={o > 0 ? 0.12 + 0.1 * o : 1} stroke={o > 0 ? col : C.line} strokeWidth={o > 0 ? 6 : 4} />
            <text x={TX(k)} y={y + 20} textAnchor="middle" fontSize={64} fontWeight={900} fill={o > 0 ? col : C.muted}>{k}</text>
          </g>
        );
      })}
      {startLabel && <text x={TX(0)} y={y + 108} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>start</text>}
      {ring && ease(f, ring.at, 10) > 0 && <rect x={TX(ring.k) - 72} y={y - 72} width={144} height={144} rx={30} fill="none" stroke={ring.color} strokeWidth={9} opacity={ease(f, ring.at, 10)} />}
      {sorted.map((h, i) => {
        const roll = h.b - h.a;
        const o = win(f, h.at, h.end);
        if (o <= 0) return null;
        const p = Math.min(1, (f - h.at) / 18);
        const x1 = TX(h.a), x2 = TX(h.b), mid = (x1 + x2) / 2, H = hopH(roll);
        const col = h.color ?? C.violet;
        return (
          <g key={i} opacity={o}>
            <path d={`M ${x1} ${B} Q ${mid} ${B - 2 * H} ${x2} ${B}`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
            {p > 0.5 && (
              <g transform={`translate(${mid} ${B - H}) scale(${ease(f, h.at + 9, 8)})`}>
                <rect x={-34} y={-34} width={68} height={68} rx={16} fill="#fff" stroke={col} strokeWidth={6} />
                <text y={16} textAnchor="middle" fontSize={48} fontWeight={900} fill={col}>{roll}</text>
              </g>
            )}
          </g>
        );
      })}
      {token && <circle cx={tx} cy={ty - 6} r={28} fill={C.violet} stroke="#fff" strokeWidth={5} />}
    </g>
  );
};

/** Curved arrow p1 -> p2 (lift = height of the bulge, negative = down). */
export const ArcArrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; lift?: number; color?: string; o?: number; prog?: number; dash?: boolean; w?: number }> = ({ x1, y1, x2, y2, lift = 60, color = C.violet, o = 1, prog = 1, dash, w = 7 }) => {
  if (o <= 0) return null;
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 - lift * 2;
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const hd = (a: number) => `${x2 - 24 * Math.cos(ang + a)},${y2 - 24 * Math.sin(ang + a)}`;
  return (
    <g opacity={o}>
      <path d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={dash ? '0.03 0.03' : 1} strokeDashoffset={dash ? 0 : 1 - prog} />
      {prog > 0.9 && <polygon points={`${x2},${y2} ${hd(0.45)} ${hd(-0.45)}`} fill={color} />}
    </g>
  );
};

// ---------------------------------------------------------------- bars (heights to scale: 1000 px per 1.0)
export const BH = [0, 167, 194, 227, 265, 309, 360, 254];
export const BASE = 780;
export const BX = (k: number) => 1000 + 130 * (k - 1);
export const Bars: React.FC<{ items: { k: number; at: number; color?: string; end?: number }[] }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <line x1={BX(1) - 70} y1={BASE} x2={BX(7) + 70} y2={BASE} stroke={C.muted} strokeWidth={4} opacity={Math.max(0, ...items.map((b) => ease(f, b.at, 16) * (b.end ? 1 - ease(f, b.end, 8) : 1)))} />
      {items.map((b) => {
        const p = ease(f, b.at, 16) * (b.end ? 1 - ease(f, b.end, 8) : 1);
        if (p <= 0) return null;
        const h = BH[b.k] * p;
        const col = b.color ?? (b.k === 7 ? C.amber : C.violet);
        return (
          <g key={b.k}>
            <rect x={BX(b.k) - 50} y={BASE - h} width={100} height={h} rx={10} fill={col} opacity={0.85} />
            <text x={BX(b.k)} y={BASE + 50} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted} opacity={p}>{b.k}</text>
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- blocks, choices, question, table
export const BlockRow: React.FC<{ x: number; y: number; h?: number; gap?: number; ls?: number; items: { label?: string; color: string; w: number; at: number; end?: number }[] }> = ({ x, y, h = 90, gap = 8, items, ls = 48 }) => {
  const f = useCurrentFrame();
  let cx = x;
  return (
    <>
      {items.map((b, i) => {
        const left = cx;
        cx += b.w + gap;
        const o = win(f, b.at, b.end);
        if (o <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left, top: y, width: b.w, height: h, boxSizing: 'border-box', borderRadius: 16, background: b.color, opacity: 0.9 * o, transform: `translateY(${(1 - o) * 12}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, fontWeight: 900 }}>
            {b.label ? <Tex tex={b.label} size={ls} color="#fff" /> : null}
          </div>
        );
      })}
    </>
  );
};

export const CH = ['\\dfrac16', '\\dfrac27', '\\dfrac{16807}{46656}', '\\dfrac{117649}{279936}', '\\dfrac12'];
export const Choices5: React.FC<{ x: number; y: number; size?: number; show?: number; light?: Record<number, number>; good?: number; bad?: Record<number, number> }> = ({ x, y, size = 48, show = 0, light = {}, good = NEVER, bad = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: ease(f, show, 10) }}>
      {CH.map((c, i) => {
        const lit = ease(f, light[i] ?? NEVER, 8);
        const g = i === 2 ? ease(f, good, 10) : 0;
        const b = ease(f, bad[i] ?? NEVER, 8);
        const col = g > 0 ? C.green : b > 0 ? C.red : C.violet;
        const on = Math.max(lit, g, b);
        return (
          <div key={i} style={{ transform: `scale(${1 + 0.04 * on})`, background: g > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${on > 0 ? col : C.line}`, borderRadius: 20, padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: on > 0 ? col : C.muted, fontSize: 40, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
            {b > 0 && <span style={{ color: C.red, fontSize: 48, fontWeight: 900 }}>✗</span>}
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[] }> = ({ x, y, w, size = 46, marks = [NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    A fair six-sided die is <Mark on={marks[0]}>rolled again and again</Mark>, and a <Mark on={marks[1]}>running total</Mark> of the numbers rolled is kept. What is the probability that the running total is <Mark on={marks[2]}>exactly <Tex tex="6" size={size} /> at some point</Mark>?
  </div>
);

export type Row = { n: string; w: string; c?: string; at: number; cAt?: number };
export const Table: React.FC<{ y: number; step: number; size: number; cols: [number, number, number]; rows: Row[]; headAt?: number }> = ({ y, step, size, cols, rows, headAt = 0 }) => {
  const f = useCurrentFrame();
  const cell = (x: number, top: number, w: number, o: number, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: x - w / 2, top, width: w, textAlign: 'center', whiteSpace: 'nowrap', opacity: o, fontSize: size, fontWeight: 800 }}>{children}</div>
  );
  const ho = ease(f, headAt, 10);
  const tall = rows.some((r) => r.c?.includes('dfrac'));
  const cOff = tall ? 26 : size > 44 ? 8 : 4;
  const rule = tall ? y - cOff - 25 : y - 8; // header sits above the rule; stacked fractions get clearance below it
  return (
    <>
      {['rolls', 'ways', 'chance of each'].map((t, i) => <div key={t} style={{ position: 'absolute', left: cols[i] - 150, top: rule - 58, width: 300, textAlign: 'center', fontSize: Math.min(size, 40), fontWeight: 800, color: C.muted, opacity: ho }}>{t}</div>)}
      <div style={{ position: 'absolute', left: cols[0] - 170, top: rule, width: cols[2] - cols[0] + 340, height: 4, background: C.line, opacity: ho }} />
      {rows.map((r, i) => {
        const o = ease(f, r.at, 10);
        const oc = ease(f, r.cAt ?? r.at, 10);
        const top = y + i * step;
        return (
          <div key={i}>
            {cell(cols[0], top, 200, o, r.n)}
            {cell(cols[1], top, 200, o, <span style={{ color: C.violet }}>{r.w}</span>)}
            {r.c && cell(cols[2], top - cOff, 320, oc, <Tex tex={r.c} size={size} />)}
          </div>
        );
      })}
    </>
  );
};
