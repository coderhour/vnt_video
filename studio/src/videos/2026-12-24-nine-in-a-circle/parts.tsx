import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-nine-in-a-circle';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const ORANGE = '#f59e0b';
export const GREY = '#9aa1b0';
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------------------------------------------------------------- the ring
export const CX = 480;
export const CY = 460;
export const RR = 270;
export const DR = 48;
export const ringPos = (i: number, n = 9, r = RR): [number, number] => {
  const a = ((-90 + (360 / n) * i) * Math.PI) / 180;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
};

export type DK = 'two' | 'zero' | 'oth' | 'lab' | 'q' | 'tag' | 'lock' | 'coin' | 'H' | 'T';
export type D = { k: DK; t?: string; sub?: string; hi?: string; lo?: string; op?: number; sc?: number; sx?: number; red?: boolean; ring?: string };
export const two: D = { k: 'two', t: '2' };
export const zero: D = { k: 'zero', t: '0' };
export const dv = (v: number | string, top = 2): D => (v === top || v === String(top) ? { k: 'two', t: String(top) } : v === 0 || v === '0' ? zero : { k: 'oth', t: String(v) });

export const Lock: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -9 -4 v -7 a 9 9 0 0 1 18 0 v 7" fill="none" stroke={GREY} strokeWidth={4} />
    <rect x={-13} y={-5} width={26} height={20} rx={5} fill={GREY} />
  </g>
);

export const Disc: React.FC<{ x: number; y: number; d: D; r?: number }> = ({ x, y, d, r = DR }) => {
  const k = r / DR;
  const o = d.op ?? 1;
  if (o <= 0) return null;
  const col = d.k === 'two' || d.k === 'H' ? C.primary : d.k === 'T' ? C.violet : d.k === 'coin' ? C.amber : d.k === 'oth' || d.k === 'lab' ? C.violet : d.k === 'q' ? C.red : GREY;
  const fill = d.k === 'two' || d.k === 'H' || d.k === 'T' || d.k === 'coin' ? col : d.k === 'oth' || d.k === 'lab' ? '#ece8ff' : d.k === 'lock' ? '#eceef4' : '#fff';
  const tc = fill === col ? '#fff' : d.k === 'q' ? C.red : d.k === 'oth' || d.k === 'lab' ? C.violet : C.ink;
  const fs = 56 * k;
  const stroke = d.ring ?? (d.k === 'lock' ? '#c9cedb' : col);
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${(d.sc ?? 1) * (d.sx ?? 1)} ${d.sc ?? 1})`}>
      {d.k === 'tag' ? (
        <>
          <path d={`M 0 ${-r} A ${r} ${r} 0 0 0 0 ${r} Z`} fill="#fff" />
          <path d={`M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r} Z`} fill={C.primary} />
          <circle r={r} fill="none" stroke={stroke === C.primary || stroke === GREY ? '#7d8596' : stroke} strokeWidth={5} />
          <text x={-r * 0.45} y={fs * 0.05} textAnchor="middle" dominantBaseline="central" fontSize={fs * 0.9} fontWeight={900} fill={C.ink}>{d.lo ?? '0'}</text>
          <text x={r * 0.45} y={fs * 0.05} textAnchor="middle" dominantBaseline="central" fontSize={fs * 0.9} fontWeight={900} fill="#fff">{d.hi ?? '2'}</text>
        </>
      ) : (
        <>
          <circle r={r} fill={fill} stroke={stroke} strokeWidth={5 * Math.max(k, 0.8)} strokeDasharray={d.k === 'q' ? `${14 * k} ${9 * k}` : undefined} />
          {d.k === 'lock' ? <Lock x={0} y={-2 * k} s={1.1 * k} /> : d.sub ? (
            <text y={fs * 0.05} textAnchor="middle" dominantBaseline="central" fontSize={fs * 0.92} fontWeight={900} fill={tc}>
              {d.t}
              <tspan fontSize={fs * 0.55} dy={fs * 0.22}>{d.sub}</tspan>
            </text>
          ) : (
            <text y={fs * 0.05} textAnchor="middle" dominantBaseline="central" fontSize={d.t && d.t.length > 2 ? fs * 0.8 : fs} fontWeight={900} fill={tc}>{d.t}</text>
          )}
        </>
      )}
      {d.red && (
        <g>
          <circle r={r + 8} fill="none" stroke={C.red} strokeWidth={6} />
        </g>
      )}
    </g>
  );
};

export type Ar = { i: number; col?: string; w?: number; op?: number };
/** Arrow from disc i to disc i+1 (clockwise). */
export const Arr: React.FC<Ar & { n?: number }> = ({ i, n = 9, col = '#c3c8d4', w = 7, op = 1 }) => {
  if (op <= 0) return null;
  const [x1, y1] = ringPos(i, n);
  const [x2, y2] = ringPos((i + 1) % n, n);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const g = DR + 8;
  const ax = x1 + ux * g;
  const ay = y1 + uy * g;
  const bx = x2 - ux * g;
  const by = y2 - uy * g;
  const h = 10 + w;
  return (
    <g opacity={op} stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill={col}>
      <line x1={ax} y1={ay} x2={bx - ux * h * 0.6} y2={by - uy * h * 0.6} />
      <path d={`M ${bx} ${by} L ${bx - ux * h - uy * h * 0.7} ${by - uy * h + ux * h * 0.7} L ${bx - ux * h + uy * h * 0.7} ${by - uy * h - ux * h * 0.7} Z`} stroke="none" />
    </g>
  );
};

export type Ch = { i: number; t: string; col?: string; op?: number };
/** Product chip between disc i and i+1, outside the ring (radius 335). */
export const RChip: React.FC<Ch & { n?: number }> = ({ i, t, n = 9, col = GREY, op = 1 }) => {
  if (op <= 0) return null;
  const a = ((-90 + (360 / n) * (i + 0.5)) * Math.PI) / 180;
  const x = CX + 335 * Math.cos(a);
  const y = CY + 335 * Math.sin(a);
  const w = Math.max(58, t.length * 30 + 28);
  return (
    <g opacity={op} transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-27} width={w} height={54} rx={27} fill="#fff" stroke={col} strokeWidth={4} />
      <text y={3} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={900} fill={col}>{t}</text>
    </g>
  );
};

/** Bracket just inside the ring around discs i and i+1. */
export const Brk: React.FC<{ i: number; n?: number; col?: string; op?: number }> = ({ i, n = 9, col = C.violet, op = 1 }) => {
  if (op <= 0) return null;
  const step = 360 / n;
  const a0 = -90 + step * i - 11;
  const a1 = -90 + step * (i + 1) + 11;
  const r = RR - 70;
  const pt = (a: number, rr: number) => `${CX + rr * Math.cos((a * Math.PI) / 180)} ${CY + rr * Math.sin((a * Math.PI) / 180)}`;
  return (
    <g opacity={op}>
      <path d={`M ${pt(a0, r + 14)} L ${pt(a0, r)} A ${r} ${r} 0 0 1 ${pt(a1, r)} L ${pt(a1, r + 14)}`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

export const Ring: React.FC<{ n?: number; discs: D[]; arrows?: Ar[]; chips?: Ch[]; brackets?: { i: number; col?: string; op?: number }[]; x?: number }> = ({ n = 9, discs, arrows, chips, brackets }) => (
  <>
    {(arrows ?? range(n).map((i) => ({ i }))).map((a) => <Arr key={`a${a.i}`} n={n} {...a} />)}
    {(brackets ?? []).map((b) => <Brk key={`b${b.i}`} n={n} {...b} />)}
    {discs.map((d, i) => {
      const [x, y] = ringPos(i, n);
      return <Disc key={i} x={x} y={y} d={d} />;
    })}
    {(chips ?? []).map((c) => <RChip key={`c${c.i}`} n={n} {...c} />)}
  </>
);

// ---------------------------------------------------------------- text helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 900, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 960, align = 'left' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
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

/** Red circle with a cross, or green with a check, popping in at `start`. */
export const Mk: React.FC<{ x: number; y: number; ok?: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 64 }) => {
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

// ---------------------------------------------------------------- question card + choices
export const CHOICES = ['9', '12', '16', '18', '20'];

export const Choices: React.FC<{ x: number; y: number; size?: number; show: number; light?: (i: number) => number; markC?: number }> = ({ x, y, size = 56, show, light, markC = NEVER }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: o }}>
      {CHOICES.map((c, i) => {
        const lit = light ? ease(f, light(i), 8) : 0;
        const mk = i === 2 ? ease(f, markC, 10) : 0;
        const col = mk > 0 ? C.green : C.violet;
        return (
          <div key={i} style={{ opacity: 0.55 + 0.45 * Math.max(lit, mk), background: mk > 0 ? 'rgba(33,196,93,0.16)' : '#fff', border: `5px solid ${lit > 0 || mk > 0 ? col : C.line}`, borderRadius: 20, padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 10, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: lit > 0 || mk > 0 ? col : C.muted, fontSize: Math.max(48, size * 0.8) }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; goalT?: number }> = ({ x, y, w, size = 42, goalT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, goalT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>Each of the real numbers <Tex tex="a_1,a_2,\ldots,a_9" size={size + 8} /> is between 0 and 2, inclusive.</div>
      <div>What is the <span style={{ background: `rgba(245,159,10,${0.35 * g})`, borderRadius: 10, padding: '0 8px', fontWeight: 900 }}>largest possible</span> value of</div>
      <div><Tex tex={'a_1(2-a_2)+a_2(2-a_3)+\\cdots'} size={size + 10} /></div>
      <div><Tex tex={'\\;+\\,a_8(2-a_9)+a_9(2-a_1)\\,?'} size={size + 10} /></div>
    </div>
  );
};

export const QCard7: React.FC<{ x: number; y: number; w: number; size?: number; goalT?: number }> = ({ x, y, w, size = 42, goalT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, goalT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>Seven real numbers <Tex tex="b_1,b_2,\ldots,b_7" size={size + 8} /> are each between 0 and 3.</div>
      <div>What is the <span style={{ background: `rgba(245,159,10,${0.35 * g})`, borderRadius: 10, padding: '0 8px', fontWeight: 900 }}>largest possible</span> value of</div>
      <div><Tex tex={'b_1(3-b_2)+b_2(3-b_3)+\\cdots'} size={size + 10} /></div>
      <div><Tex tex={'\\;+\\,b_6(3-b_7)+b_7(3-b_1)\\,?'} size={size + 10} /></div>
    </div>
  );
};

// ---------------------------------------------------------------- graph (x 0..2 -> px 1000..1720, y 0..4 -> px 800..480)
export const gx = (x: number) => 1000 + 360 * x;
export const gy = (y: number) => 800 - 80 * y;

export const GraphAxes: React.FC<{ start: number; yLabel?: string }> = ({ start, yLabel }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <g opacity={o}>
      <line x1={gx(0)} y1={gy(0)} x2={gx(2) + 50} y2={gy(0)} stroke={GREY} strokeWidth={5} />
      <line x1={gx(0)} y1={gy(0)} x2={gx(0)} y2={gy(4) - 20} stroke={GREY} strokeWidth={5} />
      {[0, 1, 2].map((v) => (
        <text key={v} x={gx(v)} y={gy(0) + 40} textAnchor="middle" fontSize={36} fontWeight={800} fill={C.muted}>{v}</text>
      ))}
      <text x={gx(2) + 70} y={gy(0) + 12} fontSize={44} fontWeight={900} fill={C.violet}>x</text>
      {[2, 4].map((v) => (
        <text key={v} x={gx(0) - 36} y={gy(v) + 12} textAnchor="end" fontSize={36} fontWeight={800} fill={C.muted}>{v}</text>
      ))}
      {yLabel && <text x={gx(0) + 18} y={gy(4) - 30} fontSize={38} fontWeight={800} fill={C.muted}>{yLabel}</text>}
    </g>
  );
};

/** Straight line from (0, y0) to (2, y1), drawn from `start` over `dur` frames. */
export const GLine: React.FC<{ y0: number; y1: number; col: string; start: number; dur?: number }> = ({ y0, y1, col, start, dur = 20 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  if (p <= 0) return null;
  return <line x1={gx(0)} y1={gy(y0)} x2={gx(0) + (gx(2) - gx(0)) * p} y2={gy(y0) + (gy(y1) - gy(y0)) * p} stroke={col} strokeWidth={9} strokeLinecap="round" />;
};

export const Dot: React.FC<{ x: number; y: number; col: string; r?: number; op?: number; ring?: boolean }> = ({ x, y, col, r = 16, op = 1, ring }) => {
  if (op <= 0) return null;
  return (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r} fill={ring ? '#fff' : col} stroke={col} strokeWidth={ring ? 8 : 4} />
    </g>
  );
};

/** A mini pair row: two discs with an arrow, used in the case tables. */
export const Pair: React.FC<{ x: number; y: number; a: D; b: D; col?: string; w?: number; op?: number; r?: number; sp?: number }> = ({ x, y, a, b, col = '#c3c8d4', w = 7, op = 1, r = 40, sp = 170 }) => (
  <g opacity={op}>
    <Disc x={x} y={y} d={a} r={r} />
    <Disc x={x + sp} y={y} d={b} r={r} />
    <g stroke={col} strokeWidth={w} strokeLinecap="round" fill={col}>
      <line x1={x + r + 12} y1={y} x2={x + sp - r - 24} y2={y} />
      <path d={`M ${x + sp - r - 8} ${y} l -18 -13 v 26 Z`} stroke="none" />
    </g>
  </g>
);

export { fadeUp };
