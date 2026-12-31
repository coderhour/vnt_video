import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export { Tex };
// Row colours of the list ladder.
export const ROW = ['#0cc281', '#7b61ff', '#f59e0b', '#3b82f6'];
export const GOOD = '#21c45d';
export const BAD = '#ef4343';
export const GREY = '#9aa1b1';

export const STEPS = ['Pick a fixed order', 'List or branch, one choice at a time', 'Cross out repeats & rule-breakers', "Count what's left"];

// ---------- cards ----------
export const CaseCard: React.FC<{ x: number; y: number; w: number; h: number; color: string; label: string; start: number; o?: number; labelSize?: number; children?: React.ReactNode }> = ({ x, y, w, h, color, label, start, o = 1, labelSize = 48, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: p * o, transform: `translateY(${(1 - p) * 24}px)`, background: C.card, borderRadius: 26, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 16, background: color, borderRadius: '26px 0 0 26px' }} />
      <div style={{ position: 'absolute', left: 36, top: 14, background: color, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: labelSize, fontWeight: 900, whiteSpace: 'nowrap' }}>{label}</div>
      {children}
    </div>
  );
};
/** Absolutely positioned child inside a card. */
export const At: React.FC<{ x: number; y: number; o?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, o = 1, w, center, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, whiteSpace: 'nowrap', textAlign: center ? 'center' : undefined, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>
  );

export const GreenPill: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 52 }) => (
  <div style={{ background: C.green, color: '#fff', borderRadius: 999, minWidth: 74, textAlign: 'center', padding: '0 22px', fontSize: size, fontWeight: 900, boxShadow: '0 8px 20px rgba(33,196,93,0.35)' }}>{children}</div>
);
/** green tally pill that pops at `start`; `text` may change at `t2`. */
export const Tally: React.FC<{ x: number; y: number; start: number; text: string; t2?: number; text2?: string; w?: number; size?: number }> = ({ x, y, start, text, t2, text2, w, size = 56 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, textAlign: 'center', transform: `scale(${p})`, transformOrigin: 'left center' }}>
      <GreenPill size={size}>{t2 !== undefined && f >= t2 ? text2 : text}</GreenPill>
    </div>
  );
};

// ---------- the list ladder ----------
/** A white item chip that snaps into its row. strike = frame the red line is drawn; flip = text it turns into. */
export const Chip: React.FC<{ x: number; y: number; w: number; t: React.ReactNode; start: number; color?: string; size?: number; h?: number; strike?: number; flip?: { to: React.ReactNode; at: number }; ring?: string; o?: number }> = ({ x, y, w, t, start, color = C.ink, size = 52, h = 78, strike, flip, ring, o = 1 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01 || o <= 0) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 8);
  const dim = strike === undefined ? 0 : ease(f, strike + 8, 8);
  const flipped = flip !== undefined && f >= flip.at;
  const fp = flip ? pop(f, flip.at) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity: o * (1 - 0.65 * dim), transform: `scale(${Math.min(1.12, p) * (flipped ? Math.min(1.1, 0.88 + 0.12 * fp) : 1)})`, background: '#fff', border: `5px solid ${ring ?? (flipped ? ROW[0] : '#d3d8e4')}`, borderRadius: 20, boxShadow: '0 4px 12px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>
      {flipped ? flip.to : t}
      {sp > 0 && <div style={{ position: 'absolute', left: -6, top: h / 2 - 6, width: (w + 12) * sp, height: 8, borderRadius: 4, background: BAD, transform: 'rotate(-4deg)', transformOrigin: 'left center' }} />}
    </div>
  );
};
/** Coloured key chip leading a row. */
export const KeyChip: React.FC<{ x: number; y: number; w: number; t: string; color: string; start: number; pulse?: number; size?: number; h?: number }> = ({ x, y, w, t, color, start, pulse, size = 52, h = 78 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  const pu = pulse === undefined ? 0 : ease(f, pulse, 6) * (1 - ease(f, pulse + 20, 12));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: p, transform: `translateX(${(1 - p) * -30}px) scale(${1 + 0.16 * pu})`, background: color, color: '#fff', borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: pu > 0 ? `0 0 0 ${10 * pu}px ${color}55` : undefined }}>{t}</div>
  );
};
/** Grey stop bar at the end of a row; `flash` = frame it pulses red-free. */
export const Stop: React.FC<{ x: number; y: number; h?: number; start: number; flash?: number; color?: string }> = ({ x, y, h = 78, start, flash, color = GREY }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 8);
  if (p <= 0) return null;
  const fl = flash === undefined ? 0 : ease(f, flash, 5) * (1 - ease(f, flash + 22, 12));
  return <div style={{ position: 'absolute', left: x, top: y - 6 * fl, width: 12 + 8 * fl, height: h + 12 * fl, borderRadius: 6, background: fl > 0 ? C.violet : color, opacity: p }} />;
};

// ---------- tree ----------
export const NR = 40;
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>{children}</svg>
);
/** Edge that DRAWS from a to b (stops at the circle rims). */
export const Edge: React.FC<{ a: Pt; b: Pt; start: number; color?: string; dur?: number; w?: number; o?: number; r?: number }> = ({ a, b, start, color = GREY, dur = 12, w = 7, o = 1, r = NR }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  if (p <= 0 || o <= 0) return null;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / L;
  const uy = (b[1] - a[1]) / L;
  return <line x1={a[0] + ux * r} y1={a[1] + uy * r} x2={b[0] - ux * r} y2={b[1] - uy * r} stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={o} />;
};
export const Node: React.FC<{ p: Pt; t: string; start: number; color?: string; fill?: string; size?: number; o?: number; r?: number; ring?: string }> = ({ p, t, start, color = C.ink, fill = '#fff', size = 48, o = 1, r = NR, ring }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01 || o <= 0) return null;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={o}>
      {ring && <circle r={r + 9} fill="none" stroke={ring} strokeWidth={7} />}
      <circle r={r} fill={fill} stroke={color} strokeWidth={6} />
      <text fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color} textAnchor="middle" dominantBaseline="central" y={2}>{t}</text>
    </g>
  );
};
/** green check / red X (circle badge) */
export const Badge: React.FC<{ p: Pt; ok: boolean; start: number; size?: number; grey?: boolean }> = ({ p, ok, start, size = 50, grey }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  const col = grey ? GREY : ok ? GOOD : BAD;
  const h = size / 2;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <circle r={h} fill={col} />
      {ok ? <path d={`M ${-h * 0.45} 0 L ${-h * 0.1} ${h * 0.38} L ${h * 0.5} ${-h * 0.4}`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d={`M ${-h * 0.4} ${-h * 0.4} L ${h * 0.4} ${h * 0.4} M ${h * 0.4} ${-h * 0.4} L ${-h * 0.4} ${h * 0.4}`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />}
    </g>
  );
};

// ---------- H/T strings ----------
export const HT: React.FC<{ s: string; size?: number }> = ({ s, size }) => (
  <span style={{ fontSize: size, fontWeight: 900, letterSpacing: 2 }}>
    {s.split('').map((c, i) => (
      <span key={i} style={{ color: c === 'H' ? ROW[0] : ROW[1] }}>{c}</span>
    ))}
  </span>
);

// ---------- the number machine ----------
export const Machine: React.FC<{ x: number; y: number; w: number; h?: number; o?: number; size?: number }> = ({ x, y, w, h, o = 1, size = 64 }) => {
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity: o, background: C.card, borderRadius: 30, padding: '22px 40px', boxShadow: '0 8px 28px rgba(30,40,80,0.12)', fontWeight: 900, fontSize: size, lineHeight: 1.35, whiteSpace: 'nowrap' }}>
      <div style={{ fontSize: 48, color: C.muted, fontWeight: 800 }}>number machine</div>
      <div><span style={{ color: ROW[0] }}>even</span> → ÷ 2</div>
      <div><span style={{ color: ROW[1] }}>odd</span> → × 3 + 1</div>
    </div>
  );
};
export const QBox: React.FC<{ x: number; y: number; w: number; size?: number; o?: number; children: React.ReactNode }> = ({ x, y, w, size = 48, o = 1, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: o, background: C.card, borderRadius: 26, padding: '20px 40px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{children}</div>
  );

/** wrong-choice chip: letter + value, red border */
export const Opt: React.FC<{ x: number; y: number; i: number; label: string; start: number; red?: boolean; green?: boolean }> = ({ x, y, i, label, start, red = true, green }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10), background: green ? C.green : '#fde8e8', color: green ? '#fff' : BAD, border: `5px solid ${green ? C.green : red ? BAD : 'transparent'}`, borderRadius: 18, padding: '2px 24px', fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', minWidth: 190, boxSizing: 'border-box' }}>
      <span style={{ opacity: 0.7, fontSize: 36 + 12, marginRight: 12 }}>{'ABCDE'[i]}</span>
      {label}
    </div>
  );
};
