import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { AMB, BLU, GRN, RED, VIO } from './parts';

export { Tex };

// ---------- tile of a sequence strip (centred on cx, cy) ----------
export const Tile: React.FC<{ cx: number; cy: number; w: number; t: string; h?: number; fs?: number; fill?: string; ink?: string; ring?: string; o?: number; scale?: number }> = ({ cx, cy, w, t, h = 100, fs = 56, fill = '#fff', ink = C.ink, ring = C.line, o = 1, scale = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: cx, top: cy, width: w, height: h, boxSizing: 'border-box', opacity: o, transform: `translate(-50%,-50%) scale(${scale})`, background: fill, border: `5px solid ${ring}`, borderRadius: 24, fontSize: fs, fontWeight: 900, color: ink, fontFamily: NUNITO, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(30,40,80,0.08)' }}>{t}</div>
  );

/** small place number under / above a tile */
export const Place: React.FC<{ cx: number; y: number; t: string; o?: number; color?: string }> = ({ cx, y, t, o = 1, color = BLU }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', opacity: o, fontSize: 48, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{t}</div>
  );

/** tile width from its text */
export const tw = (t: string, fs = 56) => Math.max(fs * 1.5, t.length * fs * 0.56 + 44);

/** a row of tiles laid out left to right from x0 with a gap; returns centres */
export const layout = (labels: string[], x0: number, gap = 14, fs = 56) => {
  let x = x0;
  return labels.map((t) => {
    const w = tw(t, fs);
    const cx = x + w / 2;
    x += w + gap;
    return { cx, w };
  });
};

// ---------- cycle wheel ----------
export type Spot = { t: string; fill?: string; ink?: string; ring?: string; o?: number };
export const spotAt = (cx: number, cy: number, R: number, n: number, i: number): Pt => {
  const a = (i / n) * 2 * Math.PI - Math.PI / 2;
  return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
};
export const Wheel: React.FC<{ cx: number; cy: number; R: number; sr?: number; spots: Spot[]; o?: number; fs?: number }> = ({ cx, cy, R, sr = 62, spots, o = 1, fs = 52 }) => {
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" />
      {spots.map((s, i) => {
        const [x, y] = spotAt(cx, cy, R, spots.length, i);
        const so = s.o ?? 1;
        if (so <= 0) return null;
        return (
          <g key={i} opacity={so}>
            {s.ring && <circle cx={x} cy={y} r={sr + 9} fill="none" stroke={s.ring} strokeWidth={9} />}
            <circle cx={x} cy={y} r={sr} fill={s.fill ?? '#fff'} stroke={s.fill ? 'none' : C.line} strokeWidth={5} />
            <text x={x} y={y + 2} fontFamily={NUNITO} fontWeight={900} fontSize={fs} fill={s.ink ?? C.ink} textAnchor="middle" dominantBaseline="central">{s.t}</text>
          </g>
        );
      })}
    </g>
  );
};

/** the hopping marker: a bright ring at (fractional) spot position `pos` */
export const Marker: React.FC<{ cx: number; cy: number; R: number; n: number; pos: number; sr?: number; color?: string; o?: number }> = ({ cx, cy, R, n, pos, sr = 62, color = GRN, o = 1 }) => {
  if (o <= 0) return null;
  const [x, y] = spotAt(cx, cy, R, n, pos);
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={sr + 20} fill="none" stroke={color} strokeWidth={12} opacity={0.35} />
      <circle cx={x} cy={y} r={sr + 12} fill="none" stroke={color} strokeWidth={12} />
    </g>
  );
};

/** marker position: `laps` whole laps (spin, from t0 to t1), then hops of one spot at the given frames. */
export const markerPos = (f: number, n: number, start: number, spin: [number, number, number] | null, hops: number[]) => {
  let p = start;
  if (spin) p += spin[2] * n * ease(f, spin[0], spin[1] - spin[0]);
  hops.forEach((h) => {
    p += ease(f, h, 9);
  });
  return p;
};
/** completed laps shown by the counter */
export const lapCount = (f: number, n: number, spin: [number, number, number]) => Math.floor(spin[2] * ease(f, spin[0], spin[1] - spin[0]) + 1e-6);

/** laps counter chip */
export const Laps: React.FC<{ x: number; y: number; n: number; color?: string; start: number; center?: boolean }> = ({ x, y, n, color = BLU, start, center }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${center ? 'translateX(-50%) ' : ''}scale(${0.8 + 0.2 * Math.min(1, pop(f, start))})`, background: color, color: '#fff', borderRadius: 999, padding: '2px 28px', fontSize: 64, fontWeight: 900, fontFamily: NUNITO, boxShadow: '0 8px 20px rgba(30,40,80,0.2)', whiteSpace: 'nowrap' }}>× {n}</div>
  );
};

// ---------- the purple "why?" habit chip, same place every time (top-right) ----------
export const Reason: React.FC<{ start: number; end?: number; x?: number; y?: number; children: React.ReactNode }> = ({ start, end, x, y = 262, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', ...(x === undefined ? { right: 40 } : { left: x }), top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${0.9 + 0.1 * Math.min(1, pop(f, start))})`, transformOrigin: x === undefined ? '100% 50%' : '0 50%', background: VIO, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(123,97,255,0.3)' }}>why? {children}</div>
  );
};

// ---------- step pill (top-left under the chapter pill) ----------
export const STEP_TXT = ['Write out the first few', 'Find the repeat', 'Say WHY it repeats', 'Divide: the remainder is your spot'];
export const StepPill: React.FC<{ step: number; start: number; end?: number; x?: number; y?: number }> = ({ step, start, end, x = 60, y = 262 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: `5px solid ${GRN}`, borderRadius: 999, padding: '4px 30px 4px 8px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', transform: `translateY(${(1 - o) * 12}px)` }}>
      <span style={{ background: GRN, color: '#fff', borderRadius: '50%', width: 64, height: 64, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>{step}</span>
      {STEP_TXT[step - 1]}
    </div>
  );
};

/** Several KaTeX parts on one baseline, each fading in at its own frame (a number shows only when said). */
export const Parts: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number; center?: boolean }> = ({ x, y, parts, size = 72, color = C.ink, end, center }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (f < parts[0][1] || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: o, transform: center ? 'translateX(-50%)' : undefined }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {/* {} = an empty left operand, so KaTeX keeps the space before the sign */}
          <Tex tex={/^(=|\\to)/.test(t) ? `{}${t}` : t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

/** `100 = 7 × 14 + 2` with laps in blue and leftover steps in amber (parts keyed to the spoken numbers) */
export const divParts = (n: number, d: number, q: number, r: number, t: { say: number; q: number; r: number }): [string, number][] => [
  [`${n}=${d}\\times{}`, t.say],
  [`{\\color{${BLU}}${q}}`, t.q],
  [`{}+{\\color{${AMB}}${r}}`, t.r],
];

/** a red "wrong" chip row used by the check scenes: big value chip + short reason */
export const CheckRow: React.FC<{ x: number; y: number; w: number; letter: string; v: string; why: React.ReactNode; start: number; sub?: React.ReactNode }> = ({ x, y, w, letter, v, why, start, sub }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: o, transform: `translateX(${(1 - o) * 40}px)`, background: '#fde8e8', border: `5px solid ${RED}`, borderRadius: 26, padding: '8px 28px', display: 'flex', alignItems: 'center', gap: 24 }}>
      <div style={{ fontSize: 64, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}><span style={{ opacity: 0.6, fontSize: 48, marginRight: 8 }}>{letter}</span>{v}</div>
      <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.15 }}>
        {why}
        {sub && <div style={{ marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
};
