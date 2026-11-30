import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import type { Pt } from '../../lib/grid';

// Case colours, used consistently inside one example.
export const CASE = ['#0cc281', '#7b61ff', '#f59e0b', '#3b82f6'];
export const DARK = '#1b2236';
export const MINT = '#7cf5c2';

// ---------- digital clock ----------
/** Dark rounded box with big digits. `stair` raises digit k (0..3) by k*stair px, like stairs going up. */
export const Clock: React.FC<{ x: number; y: number; text: string; size?: number; stair?: number; blur?: number; o?: number; ring?: string; z?: number }> = ({ x, y, text, size = 200, stair = 0, blur = 0, o = 1, ring, z }) => {
  if (o <= 0) return null;
  let k = -1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: DARK, borderRadius: size * 0.22, padding: `${size * 0.14}px ${size * 0.3}px`, display: 'flex', alignItems: 'flex-end', boxSizing: 'border-box', height: size * 1.05 + stair * 3 + size * 0.45, boxShadow: ring ? `0 0 0 8px ${ring}` : '0 12px 34px rgba(30,40,80,0.25)', zIndex: z }}>
      {text.split('').map((ch, i) => {
        const colon = ch === ':';
        if (!colon) k++;
        return (
          <span key={i} style={{ display: 'inline-block', width: size * (colon ? 0.3 : 0.62), textAlign: 'center', fontSize: size, lineHeight: 1.05, fontWeight: 900, color: MINT, fontFamily: NUNITO, filter: blur ? `blur(${blur}px)` : undefined, transform: colon ? undefined : `translateY(${-k * stair}px)`, textShadow: `0 0 ${size * 0.12}px rgba(124,245,194,0.5)` }}>
            {ch}
          </span>
        );
      })}
    </div>
  );
};
export const clockWidth = (size: number) => size * (4 * 0.62 + 0.3 + 0.6);
export const clockH = (size: number, stair = 0) => size * 1.05 + stair * 3 + size * 0.45;

// ---------- case card ----------
export const CaseCard: React.FC<{ x: number; y: number; w: number; h: number; color: string; label: string; count?: string; start: number; countStart?: number; o?: number; fromPt?: Pt; labelSize?: number; children?: React.ReactNode }> = ({ x, y, w, h, color, label, count, start, countStart, o = 1, fromPt, labelSize = 38, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  if (p <= 0 || o <= 0) return null;
  const dx = fromPt ? (fromPt[0] - (x + w / 2)) * (1 - p) : 0;
  const dy = fromPt ? (fromPt[1] - (y + h / 2)) * (1 - p) : (1 - p) * 24;
  const sc = fromPt ? 0.3 + 0.7 * p : 1;
  const cp = countStart === undefined ? 0 : pop(f, countStart);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: p * o, transform: `translate(${dx}px, ${dy}px) scale(${sc})`, background: C.card, borderRadius: 26, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', overflow: 'visible' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 16, background: color, borderRadius: '26px 0 0 26px' }} />
      <div style={{ position: 'absolute', left: 36, top: 14, background: color, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: labelSize, fontWeight: 900, whiteSpace: 'nowrap' }}>{label}</div>
      {count !== undefined && cp > 0 && (
        <div style={{ position: 'absolute', right: 26, top: 10, background: C.green, color: '#fff', borderRadius: 999, minWidth: 74, textAlign: 'center', padding: '0 22px', fontSize: 52, fontWeight: 900, transform: `scale(${cp})`, boxShadow: '0 8px 20px rgba(33,196,93,0.35)' }}>{count}</div>
      )}
      {children}
    </div>
  );
};

/** Absolutely positioned child inside a CaseCard (coordinates relative to the card). */
export const At: React.FC<{ x: number; y: number; o?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, o = 1, w, center, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, whiteSpace: 'nowrap', textAlign: center ? 'center' : undefined, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>
  );

/** A pill / chip that flies from one point to another and vanishes on arrival. */
export const Fly: React.FC<{ from: Pt; to: Pt; start: number; dur?: number; children: React.ReactNode }> = ({ from, to, start, dur = 20, children }) => {
  const f = useCurrentFrame();
  if (f < start || f > start + dur) return null;
  const p = ease(f, start, dur);
  return (
    <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p, top: from[1] + (to[1] - from[1]) * p, transform: 'translate(-50%,-50%)', zIndex: 5 }}>{children}</div>
  );
};

export const GreenPill: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 52 }) => (
  <div style={{ background: C.green, color: '#fff', borderRadius: 999, minWidth: 74, textAlign: 'center', padding: '0 22px', fontSize: size, fontWeight: 900, boxShadow: '0 8px 20px rgba(33,196,93,0.35)' }}>{children}</div>
);

// ---------- split lines: one source splits into N lanes ----------
export const SplitLines: React.FC<{ from: Pt; to: Pt[]; start: number; dur?: number; colors?: string[]; o?: number }> = ({ from, to, start, dur = 24, colors = CASE, o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  if (p <= 0 || o <= 0) return null;
  return (
    <g opacity={o} fill="none" strokeWidth={8} strokeLinecap="round">
      {to.map((t, i) => {
        const my = from[1] + (t[1] - from[1]) * 0.55;
        const d = `M ${from[0]} ${from[1]} C ${from[0]} ${my}, ${t[0]} ${from[1] + (t[1] - from[1]) * 0.35}, ${t[0]} ${t[1]}`;
        return <path key={i} d={d} stroke={colors[i % colors.length]} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
      })}
    </g>
  );
};

// ---------- steps card ----------
export const STEPS = ['Pick the deciding feature', 'Split into cases', 'Count each case', 'Add'];
export const StepsCard: React.FC<{ x: number; y: number; w: number; size?: number; starts: number[]; o?: number; title?: boolean; rowH?: number }> = ({ x, y, w, size = 64, starts, o = 1, title = false, rowH }) => {
  const f = useCurrentFrame();
  const rh = rowH ?? size * 1.75;
  const circ = size * 1.15;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, background: C.card, borderRadius: size * 0.5, padding: `${size * 0.35}px ${size * 0.45}px`, boxShadow: '0 8px 28px rgba(30,40,80,0.1)' }}>
      {title && <div style={{ fontSize: size * 0.7, fontWeight: 900, color: C.violet, marginBottom: size * 0.2 }}>Casework in 4 steps</div>}
      {STEPS.map((s, i) => (
        <div key={i} style={{ ...fadeUp(f, starts[i], 12), display: 'flex', alignItems: 'center', gap: size * 0.4, minHeight: rh }}>
          <div style={{ flex: 'none', width: circ, height: circ, borderRadius: '50%', background: i === 1 ? CASE[1] : C.primary, color: '#fff', fontSize: size * 0.72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.15 }}>{s}</div>
        </div>
      ))}
    </div>
  );
};

// ---------- demo grid: two-digit numbers 10..99 ----------
export const GX0 = 170;
export const GY0 = 190;
export const CW = 76;
export const CH = 58;
export const cellC = (t: number, u: number): Pt => [GX0 + u * CW + (CW - 6) / 2, GY0 + (t - 1) * CH + (CH - 6) / 2];
export const rowC = (t: number): Pt => [GX0 + 5 * CW, GY0 + (t - 1) * CH + (CH - 6) / 2];
export const pillC = (t: number): Pt => [GX0 + 10 * CW + 52, rowC(t)[1]];

export const DemoGrid: React.FC<{
  o?: number;
  greenT?: (t: number) => number; // frame the qualifying cells of row t turn green
  purpleT?: number; // frame the rest turn purple
  flash?: (t: number) => number; // 0..1 row flash
  countT?: (t: number) => number; // frame the row count pops
  labelsO?: number;
  labelHi?: number; // 0..1 highlight on the tens labels column
}> = ({ o = 1, greenT, purpleT, flash, countT, labelsO = 1, labelHi = 0 }) => {
  const f = useCurrentFrame();
  const rows = Array.from({ length: 9 }, (_, i) => i + 1);
  const cols = Array.from({ length: 10 }, (_, i) => i);
  return (
    <g opacity={o}>
      {cols.map((u) => (
        <text key={u} x={cellC(1, u)[0]} y={GY0 - 22} fontFamily={NUNITO} fontWeight={800} fontSize={32} fill={C.muted} textAnchor="middle">{u}</text>
      ))}
      {rows.map((t) => {
        const fl = flash?.(t) ?? 0;
        const gt = greenT?.(t);
        const cnt = countT?.(t);
        return (
          <g key={t}>
            {labelHi > 0 && <rect x={GX0 - 84} y={GY0 + (t - 1) * CH - 2} width={64} height={CH - 2} rx={12} fill={C.violetSoft} stroke={C.violet} strokeWidth={5} opacity={labelHi} />}
            <text x={GX0 - 52} y={rowC(t)[1] + 2} opacity={labelsO} fontFamily={NUNITO} fontWeight={900} fontSize={42} fill={C.violet} textAnchor="middle" dominantBaseline="central">{t}</text>
            {cols.map((u) => {
              const ok = t + u >= 10;
              const gp = ok && gt !== undefined ? pop(f, gt + (u - (10 - t)) * 3) : 0;
              const on = gp > 0.05;
              const pp = !ok && purpleT !== undefined ? ease(f, purpleT + u * 2, 8) : 0;
              const [cx, cy] = cellC(t, u);
              return (
                <g key={u}>
                  <rect x={cx - (CW - 6) / 2} y={cy - (CH - 6) / 2} width={CW - 6} height={CH - 6} rx={10} fill={on ? C.primary : pp > 0 ? C.violet : '#fff'} fillOpacity={on ? 1 : pp > 0 ? 0.25 + 0.75 * pp : 1} stroke={on ? '#089a66' : pp > 0 ? C.violet : C.line} strokeWidth={3} transform={on ? `translate(${cx} ${cy}) scale(${0.85 + 0.15 * Math.min(1, gp)}) translate(${-cx} ${-cy})` : undefined} />
                  <text x={cx} y={cy + 2} fontFamily={NUNITO} fontWeight={800} fontSize={34} fill={on || pp > 0.6 ? '#fff' : C.ink} textAnchor="middle" dominantBaseline="central">{10 * t + u}</text>
                </g>
              );
            })}
            {fl > 0 && <rect x={GX0 - 8} y={GY0 + (t - 1) * CH - 4} width={10 * CW + 4} height={CH + 2} rx={14} fill="none" stroke={C.violet} strokeWidth={8} opacity={fl} />}
            {cnt !== undefined && f >= cnt && (
              <g transform={`translate(${pillC(t)[0]} ${pillC(t)[1]}) scale(${pop(f, cnt)})`}>
                <circle r={31} fill={C.green} />
                <text y={2} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill="#fff" textAnchor="middle" dominantBaseline="central">{t}</text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

// ---------- misc ----------
/** Chip with digits "12:34" style (light) */
export const TimeChip: React.FC<{ x: number; y: number; t: string; color?: string; o?: number; size?: number; strike?: boolean; w?: number }> = ({ x, y, t, color = C.ink, o = 1, size = 38, strike, w }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: o, background: '#fff', border: `4px solid ${strike ? C.red : color}`, borderRadius: 14, padding: '0 12px', fontSize: size, fontWeight: 800, color: strike ? C.red : color, textAlign: 'center', whiteSpace: 'nowrap', transform: `scale(${0.8 + 0.2 * o})`, textDecoration: strike ? 'line-through' : undefined }}>{t}</div>
  );

/** Digit tile (HTML). */
export const DTile: React.FC<{ x: number; y: number; d: string; size?: number; fill?: string; ink?: string; o?: number; ring?: string; scale?: number }> = ({ x, y, d, size = 100, fill = '#fff', ink = C.ink, o = 1, ring, scale = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, opacity: o, boxSizing: 'border-box', background: fill, border: `5px solid ${ring ?? C.line}`, borderRadius: size * 0.2, fontSize: size * 0.62, fontWeight: 900, color: ink, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${scale})`, boxShadow: '0 4px 12px rgba(30,40,80,0.08)' }}>{d}</div>
  );

export { Tex };
