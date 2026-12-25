import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ann-beside-ben-round';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const TEAL = '#0cc281';
const VCOL = '#7b61ff';
const ACOL = '#f5a524';
const GREY = '#9aa3b5';
const NAVY = '#6f86b0';
const PCOL: Record<string, string> = { A: TEAL, B: VCOL, C: RED, D: NAVY, E: NAVY, F: NAVY, G: NAVY, '?': VCOL };
const RING = 250, CHR = 50, TBR = 150;
const rad = (d: number) => (d * Math.PI) / 180;
const cpos = (k: number, cx: number, cy: number, s: number, rot = 0, dr = 0, n = 6) => {
  const a = rad((k - 1) * (360 / n) + rot);
  const r = (RING + dr) * s;
  return { x: cx + r * Math.sin(a), y: cy - r * Math.cos(a) };
};
const arcD = (k1: number, k2: number, cx: number, cy: number, s: number, rot = 0, dr = 0, inset = 0, n = 6) => {
  const a = cpos(k1 + inset / 60, cx, cy, s, rot, dr, n);
  const b = cpos(k2 - inset / 60, cx, cy, s, rot, dr, n);
  const r = (RING + dr) * s;
  return `M ${a.x} ${a.y} A ${r} ${r} 0 ${k2 - k1 > n / 2 + 0.01 ? 1 : 0} 1 ${b.x} ${b.y}`;
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

/** The round table and its six chairs (chairs drawn empty; people are drawn on top). */
const TableG: React.FC<{ cx: number; cy: number; s: number; rot?: number; o?: number; chairO?: number; dashed?: number[]; n?: number }> = ({ cx, cy, s, rot = 0, o = 1, chairO = 1, dashed = [], n = 6 }) => (
  <g opacity={o}>
    <circle cx={cx + 4 * s} cy={cy + 10 * s} r={TBR * s} fill="rgba(30,40,80,0.10)" />
    <circle cx={cx} cy={cy} r={TBR * s} fill="#f3efe6" stroke="#e1d9c8" strokeWidth={Math.max(2, 4 * s)} />
    {range(n).map((i) => {
      const p = cpos(i + 1, cx, cy, s, rot, 0, n);
      return <circle key={i} cx={p.x} cy={p.y} r={CHR * s} fill="#fff" fillOpacity={chairO} stroke="#c3cadb" strokeOpacity={chairO} strokeWidth={Math.max(2, 4 * s)} strokeDasharray={dashed.includes(i + 1) ? `${10 * s} ${8 * s}` : undefined} />;
    })}
  </g>
);

const ChairNum: React.FC<{ k: number; cx: number; cy: number; s: number; start: number; color?: string }> = ({ k, cx, cy, s, start, color = MET }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = cpos(k, cx, cy, s);
  return (
    <text x={p.x} y={p.y + 2} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={color} opacity={ease(f, start, 8)}>
      {k}
    </text>
  );
};

/** One person: a coloured disc with an initial (no letter when the disc is too small for 48 px text). */
const Person: React.FC<{ ch: string; x: number; y: number; s: number; o?: number; sc?: number; ghost?: boolean; col?: string; noLetter?: boolean; r?: number }> = ({ ch, x, y, s, o = 1, sc = 1, ghost = false, col, noLetter = false, r }) => {
  const c = col ?? PCOL[ch] ?? GREY;
  const rr = r ?? CHR * s;
  const letter = !noLetter && rr >= 30;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${sc})`}>
      <circle r={rr} fill={ghost ? '#fff' : c} fillOpacity={ghost ? 0.5 : 1} stroke={ghost ? c : '#fff'} strokeWidth={ghost ? 4 : 3} strokeDasharray={ghost ? '9 7' : undefined} />
      {letter && (
        <text y={3} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={ghost ? c : '#fff'}>
          {ch}
        </text>
      )}
    </g>
  );
};

/** A person standing on chair k (k may be fractional: he then sits on the ring between chairs). */
const OnChair: React.FC<{ ch: string; k: number; cx: number; cy: number; s: number; rot?: number; dr?: number; o?: number; sc?: number; ghost?: boolean; col?: string; noLetter?: boolean; n?: number }> = ({ ch, k, cx, cy, s, rot = 0, dr = 0, o = 1, sc = 1, ghost, col, noLetter, n = 6 }) => {
  const p = cpos(k, cx, cy, s, rot, dr, n);
  return <Person ch={ch} x={p.x} y={p.y} s={s} o={o} sc={sc} ghost={ghost} col={col} noLetter={noLetter} />;
};

/** A thick link along the ring between neighbouring chairs k1 -> k2 (draws on from `start`). */
const Link: React.FC<{ k1: number; k2: number; cx: number; cy: number; s: number; col: string; start: number; end?: number; rot?: number; w?: number; dur?: number; o?: number; inset?: number }> = ({ k1, k2, cx, cy, s, col, start, end = INF, rot = 0, w = 20, dur = 14, o = 1, inset = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <path d={arcD(k1, k2, cx, cy, s, rot, 0, inset)} fill="none" stroke={col} strokeWidth={w * Math.max(s, 0.5)} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} opacity={o * (p > 0.02 ? 1 : 0) * (1 - ease(f, end - 7, 7))} />;
};

/** A ribbon-tied capsule around the pair on chairs k1, k2 (a bow on the outside). */
const Capsule: React.FC<{ k1: number; k2: number; cx: number; cy: number; s: number; col: string; start: number; end?: number; rot?: number; o?: number; dur?: number; n?: number }> = ({ k1, k2, cx, cy, s, col, start, end = INF, rot = 0, o = 1, dur = 16, n = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const d = arcD(k1, k2, cx, cy, s, rot, 0, 0, n);
  const mid = (k1 + k2) / 2;
  const bp = cpos(mid, cx, cy, s, rot, CHR + 22, n);
  const bang = (mid - 1) * (360 / n) + rot;
  const op = o * (p > 0.02 ? 1 : 0) * (1 - ease(f, end - 7, 7));
  const wOut = (2 * CHR + 26) * s;
  return (
    <g opacity={op}>
      <path d={d} fill="none" stroke={col} strokeWidth={wOut} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
      <path d={d} fill="none" stroke="#fff" strokeOpacity={0.88} strokeWidth={wOut - 12 * Math.max(s, 0.5)} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
      <g transform={`translate(${bp.x} ${bp.y}) rotate(${bang}) scale(${Math.max(s, 0.5) * p})`}>
        <path d="M0 0 L-26 -17 L-26 17 Z M0 0 L26 -17 L26 17 Z" fill={col} />
        <circle r={8} fill={col} stroke="#fff" strokeWidth={3} />
      </g>
    </g>
  );
};

/** A tiny lock for "this block is fixed". */
const Lock: React.FC<{ x: number; y: number; start: number; end?: number; sc?: number }> = ({ x, y, start, end = INF, sc = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(f, start) * sc})`}>
      <path d="M-12 -6 V-16 A12 12 0 0 1 12 -16 V-6" fill="none" stroke="#333" strokeWidth={6} strokeLinecap="round" />
      <rect x={-20} y={-8} width={40} height={32} rx={7} fill="#333" />
      <circle cy={8} r={5} fill="#fff" />
    </g>
  );
};

/** Chair-to-chair move along the ring: k from a to b (float chair number), radial bulge `dr` mid-way. */
const kMove = (f: number, start: number, a: number, b: number, dur = 20) => a + (b - a) * ease(f, start, dur);
const trap = (p: number) => Math.min(1, 1.6 * Math.sin(Math.PI * p));
const bulge = (f: number, start: number, sign: number, amt = 55, dur = 22) => sign * amt * trap(ease(f, start, dur));

/** One line of the variant card (shown from `start`). */
const VLine: React.FC<{ y: number; start: number; end?: number; x?: number; size?: number; children: React.ReactNode }> = ({ y, start, end = INF, x = 100, size = 52, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, ...fadeUp(f, start, 10) }}>{children}</div>;
};

/** Multiplication row with a tag under every factor, like  2 x 6 x 8 = 96. Each item shows from its own frame. */
const Factors: React.FC<{ x: number; y: number; items: { n: string; tag?: string; at: number }[]; eq?: { n: string; at: number; color?: string; tag?: string }; size?: number; step?: number }> = ({ x, y, items, eq, size = 72, step = 250 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => (
        <React.Fragment key={i}>
          {i > 0 && f >= it.at && (
            <div style={{ position: 'absolute', left: x + i * step - step / 2 - 30, top: y, width: 60, textAlign: 'center', fontSize: size * 0.8, fontWeight: 900, color: C.muted, opacity: ease(f, it.at, 8) }}>×</div>
          )}
          {f >= it.at && (
            <div style={{ position: 'absolute', left: x + i * step - 100, top: y, width: 200, textAlign: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, it.at, 10) }}>
              {it.n}
              {it.tag && <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginTop: -2 }}>{it.tag}</div>}
            </div>
          )}
        </React.Fragment>
      ))}
      {eq && f >= eq.at && (
        <>
          <div style={{ position: 'absolute', left: x + items.length * step - step / 2 - 30, top: y, width: 60, textAlign: 'center', fontSize: size * 0.8, fontWeight: 900, color: C.muted, opacity: ease(f, eq.at, 8) }}>=</div>
          <div style={{ position: 'absolute', left: x + items.length * step - 100, top: y, width: 200, textAlign: 'center', fontSize: size, fontWeight: 900, color: eq.color ?? OK, whiteSpace: 'nowrap', ...fadeUp(f, eq.at, 10) }}>{eq.n}{eq.tag && <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{eq.tag}</div>}</div>
        </>
      )}
    </>
  );
};

// ---------- building blocks of this video ----------
/** A person on chair k that pops in at `start` and fades out at `end`. */
const Who: React.FC<{ ch: string; k: number; cx: number; cy: number; s: number; start?: number; end?: number; dr?: number; col?: string; ghost?: boolean; o?: number; noLetter?: boolean; n?: number; rot?: number }> = ({ start = -100, end = INF, o = 1, ...p }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <OnChair {...p} sc={Math.min(1, pop(f, start))} o={o * (1 - ease(f, end - 6, 6))} />;
};
/** A ring round chair k (amber glow, or dashed). */
const Ring: React.FC<{ k: number; cx: number; cy: number; s: number; start: number; end?: number; col?: string; n?: number; fill?: string; dashed?: boolean }> = ({ k, cx, cy, s, start, end = INF, col = '#f5a524', n = 6, fill, dashed }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = cpos(k, cx, cy, s, 0, 0, n);
  return <circle cx={p.x} cy={p.y} r={CHR * s + 9} fill={fill ?? 'none'} fillOpacity={0.55} stroke={col} strokeWidth={9} strokeDasharray={dashed ? '12 9' : undefined} opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))} />;
};
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; col: string; start: number; end?: number }> = ({ x1, y1, x2, y2, col, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const a = Math.atan2(y2 - y1, x2 - x1);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={col} strokeWidth={9} strokeLinecap="round" />
      <polygon points="0,0 -26,-16 -26,16" fill={col} transform={`translate(${ex} ${ey}) rotate(${(a * 180) / Math.PI})`} opacity={p > 0.5 ? 1 : 0} />
    </g>
  );
};

const CH_ITEMS: [string, string][] = [['A', '24'], ['B', '36'], ['C', '48'], ['D', '72'], ['E', '96']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, gap = 14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH_ITEMS.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{l}</span>
            {v}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Six friends')} sit around a round table. Seatings that are {mk(m2, 'rotations of each other count as the same')}. {mk(m3, 'Ann must sit next to Ben, and Ann must not sit next to Cal')}. {mk(m4, 'How many seatings are there?')}
    </div>
  );
};

/** Factor bar with a value in every slot (solution 1). */
const SLOT_X = [260, 590, 920];
const BAR_Y = 650;
type SlotCfg = { box: number; val: number; tag: string; text: string };
const Bar: React.FC<{ slots: SlotCfg[]; eq?: number; ans?: number; answer?: string }> = ({ slots, eq = INF, ans = INF, answer = '36' }) => {
  const f = useCurrentFrame();
  return (
    <>
      {slots.map((sl, i) => {
        if (f < sl.box) return null;
        const filled = f >= sl.val;
        return (
          <React.Fragment key={i}>
            {i > 0 && <div style={{ position: 'absolute', left: SLOT_X[i] - 165 - 30, top: BAR_Y + 8, width: 60, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, sl.box, 8) }}>×</div>}
            <div style={{ position: 'absolute', left: SLOT_X[i] - 60, top: BAR_Y, width: 120, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `5px ${filled ? 'solid' : 'dashed'} ${filled ? GRN : MET}`, background: filled ? '#fff' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900, transform: `scale(${filled ? Math.min(1.15, pop(f, sl.val)) : 1})`, opacity: ease(f, sl.box, 8) }}>
              {filled ? sl.text : ''}
            </div>
            <div style={{ position: 'absolute', left: SLOT_X[i] - 160, top: BAR_Y + 108, width: 320, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, sl.box, 10) }}>{sl.tag}</div>
          </React.Fragment>
        );
      })}
      {f >= eq && <div style={{ position: 'absolute', left: 1110 - 30, top: BAR_Y + 8, width: 60, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, eq, 8) }}>=</div>}
      {f >= eq && (
        <div style={{ position: 'absolute', left: 1190, top: BAR_Y - 6, width: 250, height: 112, boxSizing: 'border-box', borderRadius: 24, border: `6px ${f >= ans ? 'solid' : 'dashed'} ${f >= ans ? OK : MET}`, background: f >= ans ? OK : 'transparent', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${f >= ans ? Math.min(1.12, pop(f, ans)) : 1})`, opacity: ease(f, eq, 8) }}>
          {f >= ans ? answer : <span style={{ color: MET }}>?</span>}
        </div>
      )}
    </>
  );
};

const lineEnd = (s: Scene, i: number) => at(s, i, 0.86);
const rule = (y: number, start: number, end?: number, bad = false) => (
  <Chip x={1060} y={y} start={start} end={end} color={bad ? RED : OK} soft size={48}>{bad ? 'Ann not beside Cal' : 'Ann beside Ben'}</Chip>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 960, CY = 470;
  const calAt = at(scene, 0, 0.45);
  const w = ease(f, calAt, 36);
  const ben = cpos(2, CX, CY, 1);
  return (
    <>
      <Svg>
        <TableG cx={CX} cy={CY} s={1} />
        <Who ch="A" k={1} cx={CX} cy={CY} s={1} start={4} />
        <Who ch="B" k={2} cx={CX} cy={CY} s={1} ghost start={at(scene, 0, 0.2)} />
        {f >= calAt && <Person ch="C" x={1760 - 330 * w} y={720} s={1} sc={Math.min(1, pop(f, calAt))} />}
      </Svg>
      <Chip x={ben.x + 90} y={ben.y - 36} start={at(scene, 0, 0.25)} color={VIO} soft size={46}>saved</Chip>
      <Label x={1430} y={575} start={at(scene, 0, 0.6)} size={80} weight={900} color={RED}>?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [0.1, 0.3, 0.5, 0.68, 0.86].map((p) => at(scene, 4, p));
  const cx = 960 - 530 * k, cy = 470 + 10 * k, s = 1 - 0.4 * k;
  return (
    <>
      <Svg>
        <TableG cx={cx} cy={cy} s={s} />
        <Who ch="A" k={1} cx={cx} cy={cy} s={s} />
      </Svg>
      <QCard x={800} y={170} w={1080} sz={50} m1={at(scene, 1, 0.55)} m2={at(scene, 2, 0.3)} m3={at(scene, 3, 0.05)} m4={at(scene, 3, 0.62)} />
      <ChoiceRow x={800} y={650} size={50} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 640, CY = 480, S = 0.85;
  const touch = at(scene, 0, 0.35);
  const shift = at(scene, 2, 0.3);
  const e = ease(f, shift, 26);
  const ghostO = (1 - ease(f, shift + 26, 30)) * ease(f, shift, 6) * 0.9;
  const seats: [string, number, number][] = [['A', 1, 0], ['B', 2, 0], ['D', 3, at(scene, 1, 0.3)], ['C', 4, 0], ['E', 5, at(scene, 1, 0.5)], ['F', 6, at(scene, 1, 0.7)]];
  return (
    <>
      <Svg>
        <TableG cx={CX} cy={CY} s={S} />
        <g transform={`rotate(${60 * e} ${CX} ${CY})`}>
          <Link k1={1} k2={2} cx={CX} cy={CY} s={S} col={OK} start={touch} w={24} />
        </g>
        {seats.map(([ch, k, st]) => <Who key={ch} ch={ch} k={k + e} cx={CX} cy={CY} s={S} start={st} />)}
        {f >= shift && seats.map(([ch, k]) => { const p = cpos(k, CX, CY, S); return <Person key={'g' + ch} ch={ch} x={p.x} y={p.y} s={S} ghost o={ghostO} />; })}
      </Svg>
      <Label x={1060} y={190} center={false} start={touch} size={52} weight={900}>Next to = touching</Label>
      <Chip x={1060} y={330} start={at(scene, 1, 0.3)} color={NAVY} size={46}>Dev</Chip>
      <Chip x={1230} y={330} start={at(scene, 1, 0.5)} color={NAVY} size={46}>Eli</Chip>
      <Chip x={1380} y={330} start={at(scene, 1, 0.7)} color={NAVY} size={46}>Fay</Chip>
      <Label x={1060} y={430} center={false} start={at(scene, 1, 0.78)} size={50} color={C.muted}>no rules at all</Label>
      <Label x={1060} y={570} center={false} start={at(scene, 2, 0.1)} size={52} weight={800}>Everyone shifts <span style={{ color: VIO }}>1</span> chair</Label>
      <Chip x={1060} y={660} start={at(scene, 2, 0.6)} color={OK} size={52}>= same seating</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={600} size={48} />
    <Svg>
      <TableG cx={1600} cy={205} s={0.34} />
      <Who ch="A" k={1} cx={1600} cy={205} s={0.34} noLetter />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1600} y={605} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const T1 = { cx: 620, cy: 385, s: 0.65 };
const Fix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, cy, s } = T1;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const turnAt = at(scene, 1, 0.12);
  const e = ease(f, turnAt, 44);
  const rot = 120 * (1 - e);
  const a0 = cpos(1, cx, cy, s, 120);
  const glow = 0.5 + 0.5 * Math.sin(f / 6);
  const ap = e < 1 ? cpos(1, cx, cy, s, rot) : cpos(1, cx, cy, s);
  return (
    <>
      <Svg>
        <TableG cx={cx} cy={cy} s={s} />
        {f < L2 && <circle cx={a0.x} cy={a0.y} r={CHR * s + 8 + 6 * glow} fill="none" stroke={OK} strokeWidth={8} opacity={ease(f, at(scene, 0, 0.2), 8)} />}
        <Who ch="A" k={1} rot={rot} cx={cx} cy={cy} s={s} start={at(scene, 0, 0.15)} />
        <Arrow x1={1040} y1={272} x2={a0.x + 52} y2={a0.y - 8} col={OK} start={at(scene, 0, 0.55)} end={L2} />
        <Arrow x1={1040} y1={372} x2={a0.x + 50} y2={a0.y + 12} col={RED} start={at(scene, 0, 0.7)} end={L2} />
        <Lock x={ap.x + 58} y={ap.y - 4} start={at(scene, 1, 0.78)} />
        {range(5).map((i) => <Ring key={i} k={i + 2} cx={cx} cy={cy} s={s} start={at(scene, 2, 0.3 + i * 0.06)} col={VIO} dashed />)}
      </Svg>
      {rule(250, at(scene, 0, 0.45), L2)}
      {rule(350, at(scene, 0, 0.6), L2, true)}
      <Chip x={900} y={520} start={turnAt} end={L3} color={GRN} soft size={50}>turn until Ann is on top</Chip>
      <Chip x={900} y={300} start={at(scene, 2, 0.35)} color={VIO} soft size={52}>5 chairs to fill</Chip>
    </>
  );
};

const Beside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, cy, s } = T1;
  const L2 = at(scene, 2);
  const settle = at(scene, 0, 0.62);
  const blink = (a: number) => 0.35 + 0.4 * Math.sin((f - a) / 5) ** 2;
  const c6 = cpos(6, cx, cy, s);
  const calAt = at(scene, 1, 0.2);
  const w = trap(ease(f, calAt, 38));
  const seq: [string, number, number][] = [['D', 0.1, 0.28], ['E', 0.28, 0.46], ['F', 0.46, 0.64], ['D', 0.64, 9]];
  return (
    <>
      <Svg>
        <TableG cx={cx} cy={cy} s={s} />
        <Who ch="A" k={1} cx={cx} cy={cy} s={s} />
        <Lock x={cpos(1, cx, cy, s).x + 58} y={cpos(1, cx, cy, s).y - 4} start={-100} />
        {f < settle && f >= at(scene, 0, 0.3) && (
          <>
            <Person ch="B" x={cpos(2, cx, cy, s).x} y={cpos(2, cx, cy, s).y} s={s} ghost r={32} o={blink(0)} />
            <Person ch="B" x={c6.x} y={c6.y} s={s} ghost r={32} o={blink(5)} />
          </>
        )}
        <Who ch="B" k={2} cx={cx} cy={cy} s={s} start={settle} />
        <Ring k={6} cx={cx} cy={cy} s={s} start={at(scene, 1, 0.05)} end={L2 + 400} />
        {f >= calAt && f < L2 && <Person ch="C" x={230 + 190 * w} y={c6.y} s={s} r={32} sc={Math.min(1, pop(f, calAt))} />}
        {seq.map(([ch, a, b], i) => <Who key={i} ch={ch} k={6} cx={cx} cy={cy} s={s} start={at(scene, 2, a)} end={b > 1 ? INF : at(scene, 2, b)} />)}
      </Svg>
      <Label x={c6.x} y={c6.y - 140} start={at(scene, 1, 0.42)} end={L2} size={90} weight={900} color={RED}>✕</Label>
      <Bar slots={[{ box: settle, val: settle, tag: "Ben's side", text: '2' }, { box: at(scene, 2, 0.6), val: at(scene, 2, 0.6), tag: 'other side', text: '3' }]} />
    </>
  );
};

const Rest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, cy, s } = T1;
  const L4 = at(scene, 3);
  const move = at(scene, 1, 0.32);
  const m = ease(f, move, 26);
  const outs: [string, number, number][] = [['C', 3, at(scene, 0, 0.35)], ['E', 4, at(scene, 0, 0.55)], ['F', 5, at(scene, 0, 0.75)]];
  const sixAt = at(scene, 1, 0.9);
  return (
    <>
      <Svg>
        <TableG cx={cx} cy={cy} s={s} />
        <Who ch="A" k={1} cx={cx} cy={cy} s={s} />
        <Lock x={cpos(1, cx, cy, s).x + 58} y={cpos(1, cx, cy, s).y - 4} start={-100} />
        <Who ch="B" k={2} cx={cx} cy={cy} s={s} />
        <Who ch="D" k={6} cx={cx} cy={cy} s={s} />
        {[3, 4, 5].map((k) => <Ring key={k} k={k} cx={cx} cy={cy} s={s} start={at(scene, 1, 0.08)} col="#7bd3b0" fill="#d9f5e9" />)}
        {outs.map(([ch, k, st]) => <Who key={ch} ch={ch} k={k} dr={70 * (1 - m)} cx={cx} cy={cy} s={s} start={st} />)}
      </Svg>
      <Label x={1130} y={190} center={false} start={at(scene, 1, 0.12)} size={52} weight={900} color={OK}>none touches Ann</Label>
      <EqSplit x={1130} y={290} size={64} parts={[[T`3`, at(scene, 1, 0.55)], [T`\times 2`, at(scene, 1, 0.66)], [T`\times 1`, at(scene, 1, 0.77)], [T`= 6`, sixAt]]} />
      <Confetti x={1320} y={560} start={L4} seed={31} />
      <ChoiceRow x={880} y={520} size={48} greenAt={at(scene, 3, 0.08)} start={at(scene, 2, 0.85)} gap={12} />
      <Bar
        slots={[
          { box: -100, val: -100, tag: "Ben's side", text: '2' },
          { box: -100, val: -100, tag: 'other side', text: '3' },
          { box: at(scene, 1, 0.8), val: sixAt, tag: 'last three', text: '6' },
        ]}
        eq={at(scene, 2, 0.7)}
        ans={at(scene, 3, 0.08)}
      />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2 ----------
const S2 = { cx: 560, cy: 470, s: 0.85 };
const Together: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, cy, s } = S2;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const f1 = at(scene, 1, 0.3), f2 = at(scene, 1, 0.55);
  const kb = 2 + 4 * ease(f, f1, 28) - 4 * ease(f, f2, 28);
  const other = f >= f1 + 28 && f < f2 ? 2 : 6;
  const free = f >= at(scene, 1, 0.7) ? [3, 4, 5, other] : [];
  const cs: [string, number][] = [['C', 3], ['D', 4], ['E', 5], ['F', 6]];
  const lp = cpos(1, cx, cy, s);
  return (
    <>
      <Svg>
        <TableG cx={cx} cy={cy} s={s} />
        <Who ch="A" k={1} cx={cx} cy={cy} s={s} />
        <Lock x={lp.x + 62} y={lp.y - 4} start={at(scene, 1, 0)} />
        <Who ch="B" k={kb} dr={bulge(f, f1, 1, 40, 28) + bulge(f, f2, -1, 40, 28)} cx={cx} cy={cy} s={s} start={L2} />
        {range(6).map((i) => <Ring key={i} k={i + 1} cx={cx} cy={cy} s={s} start={at(scene, 1, 0.7)} end={L3} col={VIO} dashed={false} fill={free.includes(i + 1) ? '#ece8ff' : undefined} />).filter((_, i) => free.includes(i + 1))}
        {cs.map(([ch, k], i) => <Who key={ch} ch={ch} k={k} cx={cx} cy={cy} s={s} start={at(scene, 2, 0.04 + 0.1 * i)} end={INF} />)}
      </Svg>
      {rule(200, at(scene, 0, 0.35), L2, true)}
      <Strike x={1054} y={242} w={515} start={at(scene, 0, 0.6)} end={L2} />
      <Chip x={1130} y={200} start={at(scene, 1, 0.2)} end={L3} color={VIO} soft size={50}>Ben: 2 sides</Chip>
      <Label x={1130} y={310} center={false} start={at(scene, 1, 0.72)} end={L3} size={56} weight={900}>4 free chairs</Label>
      <EqSplit x={1130} y={250} size={64} parts={[[T`4`, at(scene, 2, 0.06)], [T`\times 3`, at(scene, 2, 0.15)], [T`\times 2`, at(scene, 2, 0.24)], [T`\times 1`, at(scene, 2, 0.33)], [T`= 24`, at(scene, 2, 0.46)]]} />
      <EqSplit x={1130} y={380} size={64} parts={[[T`24 \times 2 =`, at(scene, 2, 0.66)], [T`48`, at(scene, 2, 0.84)]]} />
    </>
  );
};

const Bad: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, cy, s } = S2;
  const L3 = at(scene, 3), L5 = at(scene, 4);
  const sw = at(scene, 1, 0.15);
  const e = ease(f, sw, 28);
  const lp = cpos(1, cx, cy, s);
  return (
    <>
      <Svg>
        <TableG cx={cx} cy={cy} s={s} />
        <Link k1={6} k2={8} cx={cx} cy={cy} s={s} col={RED} start={at(scene, 0, 0.6)} end={sw} w={22} />
        <Who ch="A" k={1} cx={cx} cy={cy} s={s} />
        <Lock x={lp.x + 62} y={lp.y - 4} start={-100} />
        <Who ch="B" k={2 + 4 * e} dr={bulge(f, sw, 1, 55, 28)} cx={cx} cy={cy} s={s} />
        <Who ch="C" k={6 - 4 * e} dr={bulge(f, sw, -1, 55, 28)} cx={cx} cy={cy} s={s} start={at(scene, 0, 0.35)} />
        {[['D', 3, 0.55], ['E', 4, 0.67], ['F', 5, 0.8]].map(([ch, k, p]) => <Who key={ch as string} ch={ch as string} k={k as number} cx={cx} cy={cy} s={s} start={at(scene, 1, p as number)} />)}
      </Svg>
      <Label x={1130} y={190} center={false} start={at(scene, 0, 0.6)} end={L5} size={52} weight={900} color={RED}>Cal's rule broken</Label>
      <Win to={L5}>
        <EqSplit x={1130} y={290} size={64} parts={[[T`2`, at(scene, 1, 0.3)], [T`\times 6`, at(scene, 1, 0.78)], [T`= 12`, at(scene, 2, 0.28)]]} lastColor={RED} />
        <EqSplit x={1130} y={420} size={64} end={L3} parts={[[T`48 - 12 =`, at(scene, 2, 0.62)], [T`?`, at(scene, 2, 0.7)]]} />
        <EqSplit x={1130} y={420} size={64} parts={[[T`48 - 12 =`, L3], [T`36`, L3 + 2]]} lastColor={OK} />
      </Win>
      <Label x={1660} y={425} start={L3 + 12} end={L5} size={70} weight={900} color={OK}>✓</Label>
      <Card x={1060} y={190} w={790} h={580} start={at(scene, 4, 0.1)} color={VIO} />
      <Label x={1455} y={215} start={at(scene, 4, 0.1)} size={54} weight={900} color={VIO}>When to pick this one?</Label>
      <Chip x={1455} y={330} center start={at(scene, 4, 0.4)} color={GRN} size={52}>Count them all</Chip>
      <Label x={1455} y={420} start={at(scene, 4, 0.5)} size={60} color={C.muted}>↓</Label>
      <Chip x={1455} y={500} center start={at(scene, 4, 0.5)} color={VIO} size={52}>Take away the bad</Chip>
      <Label x={1455} y={620} start={at(scene, 4, 0.7)} size={46} color={C.muted}>when they are quick to count</Label>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ y: number; start: number; strike: number; children: React.ReactNode }> = ({ y, start, strike, children }) => (
  <>
    <Chip x={70} y={y} start={start} color={RED} soft size={56}>{children}</Chip>
    <Strike x={64} y={y + 42} w={230} start={strike} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const cx = 760, cy = 510, s = 0.8;
  const faces = ['C', 'D', 'E', 'F'];
  const cal = [0.12, 0.22, 0.32];
  const ex = 1200;
  return (
    <>
      <Card x={390} y={165} w={1470} h={670} start={0} />
      <TrapChip y={185} start={at(scene, 0, 0.08)} strike={at(scene, 0, 0.55)}>C · 48</TrapChip>
      <TrapChip y={305} start={at(scene, 1, 0.08)} strike={at(scene, 2, 0.9)}>D · 72</TrapChip>
      <TrapChip y={425} start={at(scene, 3, 0.08)} strike={at(scene, 4, 0.9)}>A · 24</TrapChip>
      <TrapChip y={545} start={at(scene, 5, 0.08)} strike={at(scene, 5, 0.6)}>E · 96</TrapChip>
      <Svg>
        <g opacity={1 - ease(f, L5 - 6, 6)}>
          <TableG cx={cx} cy={cy} s={s} />
          <Who ch="A" k={1} cx={cx} cy={cy} s={s} end={L5} />
          {/* C: any of four friends beside Ann */}
          <Who ch="B" k={2} cx={cx} cy={cy} s={s} end={L1} />
          <Ring k={6} cx={cx} cy={cy} s={s} start={at(scene, 0, 0.3)} end={L1} />
          {faces.map((ch, j) => <Who key={ch} ch={ch} k={6} cx={cx} cy={cy} s={s} start={at(scene, 0, 0.35 + 0.13 * j)} end={j === 3 ? L1 : at(scene, 0, 0.48 + 0.13 * j)} />)}
          {/* D: Ben's rule forgotten, Cal has three chairs */}
          <Who ch="B" k={4} cx={cx} cy={cy} s={s} start={at(scene, 1, 0.45)} end={L2} />
          {[3, 4, 5].map((k) => <Ring key={k} k={k} cx={cx} cy={cy} s={s} start={at(scene, 2, 0.05)} end={L3} col="#7bd3b0" fill="#d9f5e9" />)}
          {[3, 4, 5].map((k, i) => <Who key={k} ch="C" k={k} cx={cx} cy={cy} s={s} start={at(scene, 2, cal[i])} end={i === 2 ? L3 : at(scene, 2, cal[i + 1])} />)}
          {/* A: Ben and Cal kept apart */}
          <Link k1={2} k2={3} cx={cx} cy={cy} s={s} col={RED} start={at(scene, 3, 0.3)} end={L4} w={30} />
          <Who ch="B" k={2} cx={cx} cy={cy} s={s} start={L3} end={L5} />
          <Who ch="C" k={3} cx={cx} cy={cy} s={s} start={at(scene, 3, 0.15)} end={L4} />
          <Ring k={3} cx={cx} cy={cy} s={s} start={L4} end={at(scene, 4, 0.78)} col="#c3cadb" fill="#cfd5e3" />
          <Ring k={4} cx={cx} cy={cy} s={s} start={at(scene, 4, 0.08)} end={L5} col="#7bd3b0" fill="#d9f5e9" />
          <Ring k={5} cx={cx} cy={cy} s={s} start={at(scene, 4, 0.08)} end={L5} col="#7bd3b0" fill="#d9f5e9" />
          <Who ch="C" k={3} cx={cx} cy={cy} s={s} start={at(scene, 4, 0.78)} end={L5} />
        </g>
      </Svg>
      <Label x={ex} y={250} center={false} start={at(scene, 0, 0.35)} end={L1} size={52} weight={900} color={RED}>any of 4 friends</Label>
      <Label x={ex} y={330} center={false} start={at(scene, 0, 0.35)} end={L1} size={48} color={C.muted}>on Ann's other side</Label>

      {rule(260, at(scene, 1, 0.1), L2)}
      <Strike x={1054} y={302} w={440} start={at(scene, 1, 0.5)} end={L2} />
      <Label x={1060} y={380} center={false} start={at(scene, 1, 0.55)} end={L2} size={52} weight={900} color={RED}>rule forgotten</Label>

      <Label x={ex} y={230} center={false} start={at(scene, 2, 0.15)} end={L3} size={52} weight={900}>3 chairs for Cal</Label>
      <Label x={ex} y={320} center={false} start={at(scene, 2, 0.5)} end={L3} size={52} weight={900}>other 4: 24 ways</Label>
      <EqSplit x={ex} y={420} size={64} end={L3} parts={[[T`3 \times 24 =`, at(scene, 2, 0.8)], [T`72`, at(scene, 2, 0.92)]]} lastColor={RED} />

      <Label x={ex} y={230} center={false} start={at(scene, 3, 0.35)} end={L4} size={52} weight={900} color={RED}>Ben away from Cal?</Label>
      <Label x={ex} y={320} center={false} start={at(scene, 3, 0.55)} end={L4} size={56} weight={900} color={RED}>not a rule</Label>

      <Label x={ex} y={230} center={false} start={at(scene, 4, 0.1)} end={L5} size={52} weight={900}>Cal: 2 chairs</Label>
      <EqSplit x={ex} y={320} size={64} end={L5} parts={[[T`2`, at(scene, 4, 0.18)], [T`\times 2`, at(scene, 4, 0.3)], [T`\times 6`, at(scene, 4, 0.42)], [T`= 24`, at(scene, 4, 0.52)]]} lastColor={RED} />
      <Label x={ex} y={450} center={false} start={at(scene, 4, 0.8)} end={L5} size={52} weight={900} color={OK}>Cal may sit here ✓</Label>

      <Win from={L5}>
        <div style={{ position: 'absolute', left: 440, top: 270, width: 480, height: 70, borderRadius: 35, background: VIO, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', paddingLeft: 30, boxSizing: 'border-box' }}>48</div>
        <Label x={940} y={278} center={false} start={at(scene, 5, 0.45)} size={48} color={C.muted}>all with Ann beside Ben</Label>
        <div style={{ position: 'absolute', left: 440, top: 410, width: 960 * ease(f, at(scene, 5, 0.2), 20), height: 70, borderRadius: 35, background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', paddingLeft: 30, boxSizing: 'border-box', overflow: 'hidden' }}>96</div>
        <Label x={1430} y={418} center={false} start={at(scene, 5, 0.3)} size={48} color={RED} weight={900}>too big</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VT7 = { cx: 560, cy: 470, s: 0.85, n: 7 };
const SEVEN: [string, number][] = [['A', 1], ['B', 2], ['D', 3], ['C', 4], ['E', 5], ['F', 6], ['G', 7]];
const Variant: SceneComponent = ({ scene }) => {
  const { cx, cy, s, n } = VT7;
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Svg>
        <TableG cx={cx} cy={cy} s={s} n={n} />
        {SEVEN.map(([ch, k], i) => <Who key={ch} ch={ch} k={k} cx={cx} cy={cy} s={s} n={n} start={at(scene, 0, 0.1 + 0.05 * i)} />)}
      </Svg>
      <VLine x={1130} y={260} start={at(scene, 0, 0.3)} size={52}>7 friends at a table</VLine>
      <VLine x={1130} y={350} start={at(scene, 0, 0.55)} size={52}>Ann beside Ben</VLine>
      <VLine x={1130} y={440} start={at(scene, 0, 0.75)} size={52}>Ann not beside Cal</VLine>
      <VLine x={1130} y={560} start={at(scene, 1, 0.1)} size={52}>turning = same seating</VLine>
      <VLine x={1130} y={650} start={at(scene, 1, 0.55)} size={52}>How many seatings?</VLine>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VLine x={100} y={275} start={0} size={50}>7 friends at a round table</VLine>
    <VLine x={100} y={365} start={0} size={50}>Ann beside Ben</VLine>
    <VLine x={100} y={455} start={0} size={50}>Ann not beside Cal</VLine>
    <VLine x={100} y={545} start={0} size={50}>turning = same seating</VLine>
    <VLine x={100} y={635} start={0} size={50}>How many seatings?</VLine>
    <Svg>
      <TableG cx={1530} cy={210} s={0.3} n={7} />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1530} y={605} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, cy, s, n } = VT7;
  const L4 = at(scene, 3);
  const blink = (a: number) => 0.35 + 0.4 * Math.sin((f - a) / 5) ** 2;
  const settle = at(scene, 0, 0.6);
  const lp = cpos(1, cx, cy, s, 0, 0, n);
  const c7 = cpos(7, cx, cy, s, 0, 0, n);
  const calAt = at(scene, 1, 0.12);
  const w = trap(ease(f, calAt, 38));
  const discs: [string, string][] = [['A', OK], ['B', VIO], ['C', RED], ['D', NAVY], ['E', NAVY], ['F', NAVY], ['G', NAVY]];
  const dAt = at(scene, 1, 0.45);
  const strikes = [at(scene, 1, 0.58), at(scene, 1, 0.66), at(scene, 1, 0.74)];
  const rest: [string, number][] = [['C', 3], ['E', 4], ['F', 5], ['G', 6]];
  return (
    <>
      <Svg>
        <TableG cx={cx} cy={cy} s={s} n={n} />
        <Who ch="A" k={1} cx={cx} cy={cy} s={s} n={n} />
        <Lock x={lp.x + 62} y={lp.y - 4} start={-100} />
        {f < settle && f >= at(scene, 0, 0.3) && (
          <>
            <Person ch="B" x={cpos(2, cx, cy, s, 0, 0, n).x} y={cpos(2, cx, cy, s, 0, 0, n).y} s={s} ghost o={blink(0)} />
            <Person ch="B" x={c7.x} y={c7.y} s={s} ghost o={blink(5)} />
          </>
        )}
        <Who ch="B" k={2} cx={cx} cy={cy} s={s} n={n} start={settle} />
        <Ring k={7} cx={cx} cy={cy} s={s} n={n} start={at(scene, 1, 0.05)} />
        {f >= calAt && f < at(scene, 1, 0.5) && <Person ch="C" x={c7.x - 140 + 90 * w} y={c7.y + 110 - 60 * w} s={s} sc={Math.min(1, pop(f, calAt))} />}
        <Who ch="D" k={7} cx={cx} cy={cy} s={s} n={n} start={dAt + 6} />
        {rest.map(([ch, k], i) => <Who key={ch} ch={ch} k={k} cx={cx} cy={cy} s={s} n={n} start={at(scene, 2, 0.06 + 0.09 * i)} />)}
        {discs.map(([ch, col], i) => (f >= at(scene, 1, 0.35) ? <Person key={ch} ch={ch} x={1040 + i * 100} y={260} s={1} r={30} noLetter col={col} o={ease(f, at(scene, 1, 0.35), 8)} /> : null))}
      </Svg>
      {strikes.map((st, i) => <Strike key={i} x={1040 + i * 100 - 36} y={255} w={72} start={st} />)}
      <Label x={1440} y={315} start={at(scene, 1, 0.84)} size={56} weight={900} color={OK}>4 choices</Label>
      <Label x={c7.x} y={c7.y - 150} start={at(scene, 1, 0.3)} end={at(scene, 1, 0.5)} size={90} weight={900} color={RED}>✕</Label>
      <EqSplit x={1000} y={400} size={64} parts={[[T`4`, at(scene, 2, 0.08)], [T`\times 3`, at(scene, 2, 0.16)], [T`\times 2`, at(scene, 2, 0.24)], [T`\times 1`, at(scene, 2, 0.32)], [T`= 24`, at(scene, 2, 0.46)]]} />
      <Factors x={960} y={560} step={260} size={72}
        items={[
          { n: '2', tag: 'Ben', at: settle },
          { n: '4', tag: 'her side', at: at(scene, 1, 0.84) },
          { n: '24', tag: 'last four', at: at(scene, 2, 0.74) },
        ]}
        eq={{ n: f >= L4 + 4 ? '192' : '?', at: at(scene, 2, 0.88), color: f >= L4 + 4 ? OK : MET }} />
      <Confetti x={1720} y={560} start={L4 + 4} seed={37} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 960, CY = 470, S = 1;
  const L2 = at(scene, 2);
  const lp = cpos(1, CX, CY, S);
  const out = 1 - ease(f, L2 + 8, 10);
  return (
    <>
      <Svg>
        <g opacity={out}>
          <TableG cx={CX} cy={CY} s={S} />
          <Who ch="A" k={1} cx={CX} cy={CY} s={S} />
          <Lock x={lp.x + 70} y={lp.y - 4} start={at(scene, 0, 0.55)} />
          <Ring k={2} cx={CX} cy={CY} s={S} start={at(scene, 1, 0.2)} col={OK} />
          <Ring k={6} cx={CX} cy={CY} s={S} start={at(scene, 1, 0.3)} col={OK} />
        </g>
      </Svg>
      <Label x={1560} y={250} start={at(scene, 0, 0.35)} end={L2 + 20} size={56} weight={900}>Fix one seat</Label>
      <Label x={1560} y={330} start={at(scene, 0, 0.55)} end={L2 + 20} size={48} color={C.muted}>no more spins</Label>
      <Label x={1560} y={620} start={at(scene, 1, 0.3)} end={L2 + 20} size={56} weight={900} color={OK}>Beside her first</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy your dinner!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-fix': Fix,
  'sol1-beside': Beside,
  'sol1-rest': Rest,
  'sol2-together': Together,
  'sol2-bad': Bad,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the round table, Ann on top with two empty chairs beside her. No numbers, no answer.
export const Thumb: React.FC = () => {
  const CX = 320, CY = 300, S = 0.95;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Who Sits', <span key="u" style={{ color: RED }}>Where?</span>]}>
      <svg width={640} height={600} viewBox="0 0 640 600">
        <TableG cx={CX} cy={CY} s={S} />
        <OnChair ch="A" k={1} cx={CX} cy={CY} s={S} />
        <Person ch="?" x={590} y={545} s={1} col={VCOL} r={46} />
        <Person ch="?" x={50} y={545} s={1} col={RED} r={46} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void Audio;
void Sequence;
void Tex;
