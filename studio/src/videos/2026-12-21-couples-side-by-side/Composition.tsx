import React from 'react';
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { range } from '../../lib/anim';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-couples-side-by-side';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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
const PCOL: Record<string, string> = { K: TEAL, M: TEAL, L: VCOL, P: VCOL, G: ACOL, T: ACOL, F: GREY, '?': VCOL };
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

// ---------- shared pieces ----------
const CH_ITEMS: [string, string][] = [['A', '8'], ['B', '12'], ['C', '16'], ['D', '48'], ['E', '96']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, gap = 14 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH_ITEMS.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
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
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Three couples')} sit around a round table with {mk(m2, 'six chairs')}. Seatings that are {mk(m3, 'rotations of each other count as the same')}. Each couple must {mk(m4, 'sit next to each other')}. {mk(m5, 'How many seatings are there?')}
    </div>
  );
};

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

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = wf(scene, 0, 'chair one', 1);
  const c6 = wf(scene, 0, 'chair six', 1);
  const sbs = wf(scene, 0, 'touch');
  const CX = 960, CY = 470;
  const glow = (k: number, on: number) => {
    if (f < on) return null;
    const p = cpos(k, CX, CY, 1);
    const q = pop(f, on);
    return (
      <g>
        <circle cx={p.x} cy={p.y} r={CHR + 14 * ease(f, on, 14)} fill="none" stroke={TEAL} strokeOpacity={0.45} strokeWidth={10} />
        <circle cx={p.x} cy={p.y} r={CHR * Math.min(1.1, q)} fill={TEAL} stroke="#fff" strokeWidth={3} />
        <text x={p.x} y={p.y + 3} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill="#fff" opacity={ease(f, on, 6)}>{k}</text>
      </g>
    );
  };
  const pulse = 1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - sbs - 14) / 22)));
  return (
    <Svg>
      <TableG cx={CX} cy={CY} s={1} />
      <Link k1={6} k2={1} cx={CX} cy={CY} s={1} col={TEAL} start={sbs} w={22 * pulse} dur={16} />
      {glow(1, c1)}
      {glow(6, c6)}
    </Svg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['eight', 'twelve', 'sixteen', 'forty-eight', 'ninety-six'].map((w) => wf(scene, 4, w));
  return (
    <>
      <Svg>
        <TableG cx={960 - 530 * k} cy={470 + 10 * k} s={1 - 0.4 * k} />
      </Svg>
      <QCard x={800} y={170} w={1080} sz={50} m1={wf(scene, 1, 'three couples')} m2={wf(scene, 1, 'six chairs')} m3={wf(scene, 2, 'rotations')} m4={wf(scene, 3, 'next to each other')} m5={wf(scene, 3, 'how many seatings')} />
      <ChoiceRow x={800} y={650} size={50} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const COUPLES: { a: string; b: string; na: string; nb: string; col: string; k: number }[] = [
  { a: 'K', b: 'M', na: 'Kirsten', nb: 'Max', col: TEAL, k: 1 },
  { a: 'L', b: 'P', na: 'Lena', nb: 'Paul', col: VCOL, k: 3 },
  { a: 'G', b: 'T', na: 'Gina', nb: 'Ted', col: ACOL, k: 5 },
];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 640, CY = 480, S = 0.85;
  const who: [string, number][] = [['K', wf(scene, 0, 'kirsten')], ['M', wf(scene, 0, 'max')], ['L', wf(scene, 0, 'lena')], ['P', wf(scene, 0, 'paul')], ['G', wf(scene, 0, 'gina')], ['T', wf(scene, 0, 'ted')]];
  const touch = wf(scene, 1, 'touch');
  const shift = wf(scene, 1, 'over');
  const e = ease(f, shift, 26);
  const rot = 60 * e;
  const ghostO = (1 - ease(f, shift + 26, 30)) * ease(f, shift, 6) * 0.9;
  const same = wf(scene, 1, 'the same');
  return (
    <>
      <Svg>
        <TableG cx={CX} cy={CY} s={S} />
        {COUPLES.map((c, i) => (
          <g key={i} transform={`rotate(${rot} ${CX} ${CY})`}>
            <Link k1={c.k} k2={c.k + 1} cx={CX} cy={CY} s={S} col={c.col} start={touch + i * 6} w={22} />
          </g>
        ))}
        {who.map(([ch, st], i) => {
          if (f < st) return null;
          const k = i + 1;
          const drop = 1 - ease(f, st, 12);
          const p = cpos(k + e, CX, CY, S);
          return <Person key={ch} ch={ch} x={p.x} y={p.y - 70 * drop} s={S} o={ease(f, st, 6)} />;
        })}
        {who.map(([ch], i) => {
          if (f < shift) return null;
          const p = cpos(i + 1, CX, CY, S);
          return <Person key={'g' + ch} ch={ch} x={p.x} y={p.y} s={S} ghost o={ghostO} />;
        })}
      </Svg>
      <Label x={1450} y={160} start={wf(scene, 0, 'couples')} size={56} weight={900}>What we know</Label>
      {COUPLES.map((c, i) => (
        <Chip key={i} x={1060} y={250 + i * 88} start={wf(scene, 0, c.nb.toLowerCase())} color={c.col} size={50}>{c.na} + {c.nb}</Chip>
      ))}
      <Label x={1060} y={545} center={false} start={wf(scene, 1, 'partners must touch')} size={52} weight={800}>Partners must touch</Label>
      <Label x={1060} y={625} center={false} start={wf(scene, 1, 'one chair')} size={52} weight={800}>
        Everyone shifts <span style={{ color: VIO }}>1</span> chair over
      </Label>
      <Chip x={1060} y={715} start={same} color={OK} size={52}>= same seating</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={600} size={48} />
    <Svg>
      <TableG cx={1600} cy={205} s={0.34} />
      {[1, 2, 3, 4, 5, 6].map((k) => <OnChair key={k} ch={SEATC[k]} k={k} cx={1600} cy={205} s={0.34} noLetter />)}
    </Svg>
    <Countdown scene={scene} seconds={5} x={1600} y={605} tick={TICK} />
  </>
);
const SEATC: Record<number, string> = { 1: 'K', 2: 'M', 3: 'L', 4: 'P', 5: 'G', 6: 'T' };

// ---------- the factor bar (solution 1) ----------
const SLOT_X = [260, 590, 920, 1250];
const BAR_Y = 650;
type SlotCfg = { box: number; val: number; tag: string; pulse?: number };
const Bar: React.FC<{ slots: SlotCfg[]; eq?: number; ans?: number; answer?: string }> = ({ slots, eq = INF, ans = INF, answer = '16' }) => {
  const f = useCurrentFrame();
  return (
    <>
      {slots.map((sl, i) => {
        if (f < sl.box) return null;
        const filled = f >= sl.val;
        const pl = sl.pulse !== undefined ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - sl.pulse) / 20))) : 0;
        return (
          <React.Fragment key={i}>
            {i > 0 && <div style={{ position: 'absolute', left: SLOT_X[i] - 165 - 30, top: BAR_Y + 8, width: 60, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, sl.box, 8) }}>×</div>}
            <div style={{ position: 'absolute', left: SLOT_X[i] - 60, top: BAR_Y, width: 120, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `5px ${filled ? 'solid' : 'dashed'} ${filled ? GRN : MET}`, background: filled ? '#fff' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900, transform: `scale(${(filled ? Math.min(1.15, pop(f, sl.val)) : 1) * (1 + 0.12 * pl)})`, opacity: ease(f, sl.box, 8) }}>
              {filled ? '2' : ''}
            </div>
            <div style={{ position: 'absolute', left: SLOT_X[i] - 160, top: BAR_Y + 108, width: 320, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, sl.box, 10) }}>{sl.tag}</div>
          </React.Fragment>
        );
      })}
      {f >= eq && <div style={{ position: 'absolute', left: 1440 - 30, top: BAR_Y + 8, width: 60, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, eq, 8) }}>=</div>}
      {f >= eq && (
        <div style={{ position: 'absolute', left: 1530, top: BAR_Y - 6, width: 250, height: 112, boxSizing: 'border-box', borderRadius: 24, border: `6px ${f >= ans ? 'solid' : 'dashed'} ${f >= ans ? OK : MET}`, background: f >= ans ? OK : 'transparent', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${f >= ans ? Math.min(1.12, pop(f, ans)) : 1})`, opacity: ease(f, eq, 8) }}>
          {f >= ans ? answer : ''}
        </div>
      )}
    </>
  );
};

// ---------- solution 1: fix Kirsten ----------
const T1 = { cx: 620, cy: 385, s: 0.65 };
const Fix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, cy, s } = T1;
  const kAppear = wf(scene, 0, 'kirsten');
  const put = wf(scene, 1, 'put her there');
  const turned = wf(scene, 1, 'turned');
  const stop = wf(scene, 1, 'stop');
  const side = wf(scene, 2, 'side');
  const other = wf(scene, 2, 'other', 0, 0, 0);
  const two = wf(scene, 2, 'two choices');
  const c1 = cpos(1, cx, cy, s);
  const mv = ease(f, put, 22);
  const blink = (a: number) => 0.35 + 0.4 * Math.sin((f - a) / 5) ** 2;
  return (
    <>
      <Svg>
        <TableG cx={cx} cy={cy} s={s} />
        {f >= kAppear && <Person ch="K" x={1000 + (c1.x - 1000) * mv} y={c1.y} s={s} sc={Math.min(1, pop(f, kAppear))} r={32} />}
        <Lock x={c1.x + 52} y={c1.y - 10} start={stop} />
        {f >= side && f < two + 40 && (() => { const p = cpos(2, cx, cy, s); return <Person ch="M" x={p.x} y={p.y} s={s} ghost o={blink(side)} r={32} />; })()}
        {f >= other && f < two + 40 && (() => { const p = cpos(6, cx, cy, s); return <Person ch="M" x={p.x} y={p.y} s={s} ghost o={blink(other)} r={32} />; })()}
      </Svg>
      <Chip x={900} y={300} start={turned} color={TEAL} soft size={50}>turned so she's on top</Chip>
      <Bar slots={[{ box: two, val: two, tag: "Max's side" }]} />
    </>
  );
};

// ---------- solution 1: the curved row ----------
const SEATX = [1080, 1260, 1440, 1620];
const ROWY = 330;
const Seat: React.FC<{ x: number; y?: number; ch?: string; start: number; ghost?: boolean; glow?: boolean; col?: string; sc?: number }> = ({ x, y = ROWY, ch, start, ghost, glow, col, sc = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.min(1.08, pop(f, start));
  return (
    <g transform={`translate(${x} ${y}) scale(${p * sc})`} opacity={ease(f, start, 6)}>
      {glow && <circle r={CHR + 14} fill="none" stroke={ACOL} strokeWidth={9} strokeOpacity={0.9} />}
      {ch ? <Person ch={ch} x={0} y={0} s={1} r={48} col={col} ghost={ghost} /> : <circle r={48} fill="#fff" stroke="#c3cadb" strokeWidth={5} />}
    </g>
  );
};
const Bracket: React.FC<{ x1: number; x2: number; start: number; col: string; end?: number }> = ({ x1, x2, start, col, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <path d={`M ${x1} 285 V 262 H ${x2} V 285`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ease(f, start, 14)} />;
};
const OrdTag: React.FC<{ i: number; start: number }> = ({ i, start }) => (
  <Label x={SEATX[i]} y={ROWY + 62} start={start} size={48} color={C.muted}>{['1st', '2nd', '3rd', '4th'][i]}</Label>
);
const RowRail: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <rect x={900} y={ROWY - 6} width={900 * ease(f, start, 18)} height={12} rx={6} fill="#d6dbe8" />;
};

const SolRow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, cy, s } = T1;
  const L3 = at(scene, 2);
  const maxAt = wf(scene, 0, 'max');
  const cw = wf(scene, 0, 'clockwise');
  const four = wf(scene, 0, 'four');
  const curved = wf(scene, 0, 'curved');
  const rowW = wf(scene, 0, 'row');
  const taken = wf(scene, 1, 'taken');
  const first = wf(scene, 1, 'first chair');
  const open = wf(scene, 1, 'open');
  const partner = wf(scene, 2, 'partner');
  const right = wf(scene, 2, 'right');
  const firstSit = wf(scene, 2, 'sits first', 1);
  const firstTwo = wf(scene, 2, 'first two');
  const lastTwo = wf(scene, 3, 'last two');
  const other = wf(scene, 3, 'other couple');
  const qAt = (i: number) => [firstSit, right, lastTwo, lastTwo + 8][i];
  const a0 = rad(12), a1 = rad(48);
  const rr = (RING + 82) * s;
  const ap = (a: number) => ({ x: cx + rr * Math.sin(a), y: cy - rr * Math.cos(a) });
  const q0 = ap(a0), q1 = ap(a1);
  const ar = ease(f, cw, 16);
  return (
    <>
      <Svg>
        <TableG cx={cx} cy={cy} s={s} />
        {/* band along chairs 3..6 */}
        {f >= four && <path d={arcD(3, 6, cx, cy, s)} fill="none" stroke={VCOL} strokeOpacity={0.55} strokeWidth={14} strokeDasharray="16 12" strokeLinecap="round" pathLength={1} style={{ opacity: ease(f, four, 20) }} />}
        <OnChair ch="K" k={1} cx={cx} cy={cy} s={s} />
        {f >= maxAt && <OnChair ch="M" k={2} cx={cx} cy={cy} s={s} sc={Math.min(1, pop(f, maxAt))} />}
        {f >= cw && (
          <g opacity={ar * (1 - ease(f, cw + 50, 10))}>
            <path d={`M ${q0.x} ${q0.y} A ${rr} ${rr} 0 0 1 ${q0.x + (q1.x - q0.x) * ar} ${q0.y + (q1.y - q0.y) * ar}`} fill="none" stroke={TEAL} strokeWidth={9} strokeLinecap="round" />
            <polygon points="0,0 -22,-15 -22,15" fill={TEAL} transform={`translate(${q1.x} ${q1.y}) rotate(${30 + 90 - 10})`} />
          </g>
        )}
        {/* table mirrors of the row */}
        {f >= first && f < L3 && (() => { const p = cpos(3, cx, cy, s); return <circle cx={p.x} cy={p.y} r={CHR * s + 10} fill="none" stroke={ACOL} strokeWidth={8} />; })()}
        {range(4).map((i) => {
          const k = 3 + i;
          const st = qAt(i);
          return f >= st ? <OnChair key={k} ch="?" k={k} cx={cx} cy={cy} s={s} col={i < 2 ? VCOL : ACOL} sc={Math.min(1, pop(f, st))} /> : null;
        })}
        {/* the straight row */}
        <RowRail start={curved} />
        <Seat x={900} ch="M" start={rowW} />
        <Seat x={1800} ch="K" start={rowW} />
        {range(4).map((i) => {
          const st = qAt(i);
          return <Seat key={i} x={SEATX[i]} start={curved + i * 4} ch={f >= st ? '?' : undefined} col={i < 2 ? VCOL : ACOL} glow={i === 0 && f >= first && f < L3} />;
        })}
        {f >= partner && (
          <g opacity={ease(f, partner, 8)}>
            <path d={`M ${SEATX[0] + 56} ${ROWY} H ${SEATX[0] + 56 + 68 * ease(f, partner, 20)}`} stroke={VCOL} strokeWidth={10} strokeLinecap="round" />
            <polygon points="0,0 -20,-16 -20,16" fill={VCOL} transform={`translate(${SEATX[0] + 56 + 68 * ease(f, partner, 20) + 14} ${ROWY})`} />
          </g>
        )}
      </Svg>
      <Label x={1350} y={190} start={four} end={L3} size={50} weight={900}>4 empty chairs</Label>
      {range(4).map((i) => <OrdTag key={i} i={i} start={curved + i * 4 + 6} />)}
      <Label x={900} y={ROWY + 62} start={taken} end={L3} size={48} color={RED}>taken ✗</Label>
      <Label x={SEATX[1]} y={ROWY + 122} start={open} end={L3} size={48} color={OK} weight={900}>open ✓</Label>
      <Bracket x1={SEATX[0] - 50} x2={SEATX[1] + 50} start={firstTwo} col={VCOL} />
      <Label x={(SEATX[0] + SEATX[1]) / 2} y={190} start={firstTwo} size={50} weight={900} color={VCOL}>one couple</Label>
      <Bracket x1={SEATX[2] - 50} x2={SEATX[3] + 50} start={lastTwo} col={ACOL} />
      <Label x={(SEATX[2] + SEATX[3]) / 2} y={190} start={other} size={50} weight={900} color={ACOL}>other couple</Label>
      <Bar slots={[{ box: 0, val: 0, tag: "Max's side" }]} />
    </>
  );
};

// ---------- solution 1: counting ----------
const BASE = [{ ch: 'L', s0: 0 }, { ch: 'P', s0: 1 }, { ch: 'G', s0: 2 }, { ch: 'T', s0: 3 }];
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, cy, s } = T1;
  const swapAt = wf(scene, 0, 'two choices');
  const flipAt = wf(scene, 0, 'picks');
  const cplr = wf(scene, 1, "couple's");
  const ordr = wf(scene, 1, 'order');
  const twos = sq(scene, 1, 'two two two two', 'order');
  const eqAt = wf(scene, 2, 'seatings');
  const boxAt = wf(scene, 2, 'is');
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const a = ease(f, swapAt, 28);
  const swapDone = f >= swapAt + 28;
  const b = ease(f, flipAt, 24);
  const who = BASE.map((p) => {
    const dir = p.s0 % 2 === 0 ? 1 : -1;
    const sw = p.s0 < 2 ? 2 : -2;
    const u = p.s0 + sw * a + dir * b;
    const lane = (p.s0 < 2 ? 85 : -50) * trap(a) + dir * 55 * trap(b);
    const rowY = (p.s0 < 2 ? -1 : 1) * 56 * trap(a) - dir * 55 * trap(b);
    return { ch: p.ch, u, lane, rowY };
  });
  const c1 = swapDone ? ACOL : VCOL;
  const c2 = swapDone ? VCOL : ACOL;
  const hide = (from: number, to: number) => ease(f, from, 6) * (1 - ease(f, to, 8));
  const bo = 1 - Math.max(hide(swapAt - 6, swapAt + 32), hide(flipAt - 6, flipAt + 30));
  const o0 = ease(f, 0, 8);
  return (
    <>
      <Svg>
        <TableG cx={cx} cy={cy} s={s} />
        <OnChair ch="K" k={1} cx={cx} cy={cy} s={s} />
        <OnChair ch="M" k={2} cx={cx} cy={cy} s={s} />
        <RowRail start={0} />
        <Seat x={900} ch="M" start={0} />
        <Seat x={1800} ch="K" start={0} />
        {range(4).map((i) => <Seat key={i} x={SEATX[i]} start={0} />)}
        {who.map((p) => (
          <React.Fragment key={p.ch}>
            <OnChair ch={p.ch} k={3 + p.u} dr={p.lane} cx={cx} cy={cy} s={s} o={o0} sc={Math.min(1, pop(f, 0))} />
            <g opacity={o0}>
              <Person ch={p.ch} x={SEATX[0] + p.u * 180} y={ROWY + p.rowY} s={1} r={48} sc={Math.min(1, pop(f, 0))} />
            </g>
          </React.Fragment>
        ))}
        <g opacity={bo}>
          <Bracket x1={SEATX[0] - 50} x2={SEATX[1] + 50} start={0} col={c1} />
          <Bracket x1={SEATX[2] - 50} x2={SEATX[3] + 50} start={0} col={c2} />
        </g>
      </Svg>
      <Confetti x={1250} y={560} start={L4} seed={21} />
      <div style={{ opacity: bo }}>
        {range(4).map((i) => <OrdTag key={i} i={i} start={0} />)}
        <Label x={(SEATX[0] + SEATX[1]) / 2} y={190} start={0} size={50} weight={900} color={c1}>one couple</Label>
        <Label x={(SEATX[2] + SEATX[3]) / 2} y={190} start={0} size={50} weight={900} color={c2}>other couple</Label>
      </div>
      <ChoiceRow x={880} y={520} size={48} greenAt={L4} gap={12} />
      <Bar
        slots={[
          { box: 0, val: 0, tag: "Max's side", pulse: twos[0] },
          { box: swapAt, val: swapAt, tag: 'which couple', pulse: twos[1] },
          { box: cplr, val: twos[2], tag: "Lena's order" },
          { box: ordr, val: twos[3], tag: "Gina's order" },
        ]}
        eq={eqAt}
        ans={L4}
        answer="16"
      />
      <Chime start={end} />
    </>
  );
};


// ---------- solution 2: tie each couple ----------
const MiniTable: React.FC<{ cx: number; cy: number; s: number; swap: boolean; start: number; end?: number }> = ({ cx, cy, s, swap, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const rot = -30;
  const c2 = swap ? ACOL : VCOL;
  const c3 = swap ? VCOL : ACOL;
  return (
    <g opacity={o}>
      <TableG cx={cx} cy={cy} s={s} rot={rot} />
      <Capsule k1={1} k2={2} cx={cx} cy={cy} s={s} col={TEAL} start={-100} rot={rot} />
      <Capsule k1={3} k2={4} cx={cx} cy={cy} s={s} col={c2} start={-100} rot={rot} />
      <Capsule k1={5} k2={6} cx={cx} cy={cy} s={s} col={c3} start={-100} rot={rot} />
      {[1, 2].map((k) => <OnChair key={k} ch="K" k={k} cx={cx} cy={cy} s={s} rot={rot} noLetter />)}
      {[3, 4].map((k) => <OnChair key={k} ch="K" k={k} cx={cx} cy={cy} s={s} rot={rot} col={c2} noLetter />)}
      {[5, 6].map((k) => <OnChair key={k} ch="K" k={k} cx={cx} cy={cy} s={s} rot={rot} col={c3} noLetter />)}
    </g>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 600, CY = 500, S = 0.85;
  const L3 = at(scene, 3), L5 = at(scene, 5);
  const tie = wf(scene, 0, 'tie');
  const rot = -30 * ease(f, wf(scene, 1, 'turn'), 36);
  const top = wf(scene, 1, 'at the top');
  const swapAt = wf(scene, 2, 'two ways');
  const two1 = wf(scene, 2, 'two times one');
  const untie = wf(scene, 3, 'untie');
  const fl = sq(scene, 3, 'two two two', 'flip');
  const eight = wf(scene, 3, 'eight');
  const sw = f >= swapAt;
  const tab = 1 - ease(f, L5 + 52, 14);
  // pairs: [first chair, flip frame, who is there before / after the swap]
  const pairs: { k: number; fl: number; a: [string, string]; b: [string, string]; popIt: boolean }[] = [
    { k: 1, fl: fl[0], a: ['K', 'M'], b: ['K', 'M'], popIt: false },
    { k: 3, fl: fl[1], a: ['L', 'P'], b: ['G', 'T'], popIt: true },
    { k: 5, fl: fl[2], a: ['G', 'T'], b: ['L', 'P'], popIt: true },
  ];
  const capCol = (i: number) => (i === 0 ? TEAL : i === 1 ? (sw ? ACOL : VCOL) : sw ? VCOL : ACOL);
  return (
    <>
      <Svg>
        <g opacity={tab}>
          <TableG cx={CX} cy={CY} s={S} rot={rot} />
          {pairs.map((p, i) => (
            <Capsule key={i} k1={p.k} k2={p.k + 1} cx={CX} cy={CY} s={S} rot={rot} col={capCol(i)} start={tie + i * 11} end={untie} />
          ))}
          {pairs.map((p, i) => {
            const who = sw ? p.b : p.a;
            const t = ease(f, p.fl, 22);
            const sc = p.popIt && f >= swapAt ? Math.min(1, 0.8 + 0.2 * pop(f, swapAt)) : 1;
            return (
              <React.Fragment key={i}>
                <OnChair ch={who[0]} k={p.k + t} dr={bulge(f, p.fl, 1)} cx={CX} cy={CY} s={S} rot={rot} sc={sc} />
                <OnChair ch={who[1]} k={p.k + 1 - t} dr={bulge(f, p.fl, -1)} cx={CX} cy={CY} s={S} rot={rot} sc={sc} />
              </React.Fragment>
            );
          })}
          <Lock x={CX} y={CY - (RING + CHR + 76) * S} start={top} end={untie} />
        </g>
        <MiniTable cx={1290} cy={410} s={0.34} swap={false} start={two1} end={L3} />
        <MiniTable cx={1650} cy={410} s={0.34} swap start={swapAt} end={L3} />
      </Svg>
      <Chip x={1130} y={190} start={wf(scene, 1, 'three')} end={L3} color={TEAL} soft size={52}>3 blocks</Chip>
      <EqSplit x={1130} y={545} size={64} parts={[[T`2 \times 1 =`, two1], [T`2`, swapAt]]} />
      <Label x={1130} y={625} center={false} start={swapAt} size={48} color={C.muted}>block orders</Label>
      <EqSplit x={1130} y={300} size={64} parts={[[T`2`, fl[0]], [T`\times 2`, fl[1]], [T`\times 2`, fl[2]], [T`= 8`, eight]]} />
      <Label x={1130} y={385} center={false} start={wf(scene, 3, 'flip choices')} size={48} color={C.muted}>flip choices</Label>
      <EqSplit x={1130} y={710} size={68} parts={[[T`2`, wf(scene, 4, 'two')], [T`\times 8 =`, wf(scene, 4, 'eight')], [T`16`, wf(scene, 4, 'sixteen')]]} lastColor={OK} />
      {/* tip card */}
      <Card x={90} y={190} w={960} h={600} start={wf(scene, 5, 'with')} color={VCOL} />
      <Label x={570} y={215} start={wf(scene, 5, 'lots of couples')} size={60} weight={900} color={VCOL}>Many couples?</Label>
      <Chip x={570} y={310} center start={wf(scene, 5, 'tie')} color={TEAL} size={56}>Tie each couple</Chip>
      <Label x={570} y={400} start={wf(scene, 5, 'place')} size={56} color={C.muted}>↓</Label>
      <Chip x={570} y={470} center start={wf(scene, 5, 'place')} color={VCOL} size={56}>Place the blocks</Chip>
      <Label x={570} y={560} start={wf(scene, 5, 'flip')} size={56} color={C.muted}>↓</Label>
      <Chip x={570} y={630} center start={wf(scene, 5, 'flip')} color={ACOL} size={56}>Flip each couple</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 3: number the chairs ----------
const S3 = { cx: 560, cy: 470, s: 0.85 };
const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, cy, s } = S3;
  const L3 = at(scene, 3), L5 = at(scene, 5);
  const one = wf(scene, 0, 'one', 0, 0, 1);
  const six = wf(scene, 0, 'six');
  const numAt = (k: number) => Math.round(one + ((k - 1) * (six - one)) / 5);
  const p1 = [wf(scene, 1, 'with two', 1), wf(scene, 1, 'with four', 1), wf(scene, 1, 'with six', 1)];
  const p1t = [wf(scene, 1, 'one with'), wf(scene, 1, 'three with'), wf(scene, 1, 'five with')];
  const p2 = [wf(scene, 2, 'three'), wf(scene, 2, 'five'), wf(scene, 2, 'one')];
  const p2t = [wf(scene, 2, 'two'), wf(scene, 2, 'four'), wf(scene, 2, 'six')];
  const sixLine = wf(scene, 4, 'six');
  const dim = 1 - 0.62 * ease(f, at(scene, 2), 14);
  const tab = 1 - ease(f, L5 + 4, 14);
  const pulse6 = 1 + 0.15 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p2[2] - 14) / 22)));
  // thumbnails
  const TH = range(6).map((i) => ({ cx: 250 + i * 285, at: wf(scene, 5, 'moves') + i * 14 }));
  const seatCol = ['K', 'M', 'L', 'P', 'G', 'T'].map((c) => PCOL[c]);
  return (
    <>
      <Svg>
        <g opacity={tab}>
          <TableG cx={cx} cy={cy} s={s} />
          <g opacity={dim}>
            {[1, 3, 5].map((k, i) => <Link key={k} k1={k} k2={k + 1} cx={cx} cy={cy} s={s} col={MET} start={p1[i]} w={24} inset={13} />)}
          </g>
          {[2, 4, 6].map((k, i) => <Link key={k} k1={k} k2={k === 6 ? 1 : k + 1} cx={cx} cy={cy} s={s} col={VCOL} start={p2[i]} w={24 * (i === 2 ? pulse6 : 1)} inset={13} />)}
          {range(6).map((i) => <ChairNum key={i} k={i + 1} cx={cx} cy={cy} s={s} start={numAt(i + 1)} />)}
        </g>
        {f >= L5 &&
          TH.map((t, i) => (
            <g key={i} opacity={ease(f, t.at, 10)}>
              <TableG cx={t.cx} cy={290} s={0.3} />
              {seatCol.map((c, j) => <OnChair key={j} ch="K" k={((j + i) % 6) + 1} cx={t.cx} cy={290} s={0.3} col={c} noLetter />)}
            </g>
          ))}
        {f >= L5 && (
          <path d="M 160 410 V 435 H 1760 V 410" fill="none" stroke={OK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ease(f, wf(scene, 5, 'numbers'), 18)} />
        )}
      </Svg>
      <Win from={0} to={L5}>
        <Chip x={1010} y={160} start={wf(scene, 1, 'two ways')} color={VIO} soft size={52}>2 ways to split</Chip>
        <Label x={1010} y={270} center={false} start={p1t[0]} end={L3} size={52} weight={900} color={MET}>Pairing 1</Label>
        <EqSplit x={1010} y={335} size={66} end={L3} parts={[[W('1–2'), p1t[0]], [W('3–4'), p1t[1]], [W('5–6'), p1t[2]]]} />
        <Label x={1010} y={420} center={false} start={wf(scene, 2, 'two')} end={L3} size={52} weight={900} color={VCOL}>Pairing 2</Label>
        <EqSplit x={1010} y={485} size={66} end={L3} parts={[[W('2–3'), p2t[0]], [W('4–5'), p2t[1]], [W('6–1'), p2t[2]]]} />
        <EqSplit x={1010} y={490} size={64} parts={[[T`3`, wf(scene, 3, 'three')], [T`\times 2`, wf(scene, 3, 'two')], [T`\times 1`, wf(scene, 3, 'one')], [T`= 6`, sixLine]]} />
        <Label x={1010} y={420} center={false} start={wf(scene, 3, 'pairs')} size={48} color={C.muted}>pairs → couples</Label>
        <Chip x={1010} y={575} start={wf(scene, 3, 'eight')} color={VIO} soft size={52}>8 flip choices</Chip>
        <Factors x={1000} y={665} step={250} size={68}
          items={[
            { n: '2', tag: 'pairings', at: wf(scene, 4, 'two') },
            { n: '6', tag: 'to couples', at: sixLine },
            { n: '8', tag: 'flips', at: wf(scene, 4, 'eight') },
          ]}
          eq={{ n: '96', at: wf(scene, 4, 'ninety-six'), color: VIO, tag: 'numbered' }} />
      </Win>
      <Label x={960} y={455} start={wf(scene, 5, 'numbers')} size={52} weight={900} color={OK}>same seating</Label>
      <EqSplit x={960} y={580} center size={96} parts={[[T`96`, wf(scene, 5, 'ninety-six')], [T`\div 6 =`, wf(scene, 5, 'six', 0, 0, 1)], [T`16`, wf(scene, 5, 'sixteen')]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 5)} />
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
const Bar3: React.FC<{ x: number; y: number; cols: string[]; start: number; end?: number; w?: number }> = ({ x, y, cols, start, end = INF, w = 150 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8, ...fadeUp(f, start, 10) }}>
      {cols.map((c, i) => <div key={i} style={{ width: w, height: 46, borderRadius: 23, background: c }} />)}
    </div>
  );
};
const CapRow: React.FC<{ x: number; y: number; starts: number[]; end?: number }> = ({ x, y, starts, end = INF }) => {
  const f = useCurrentFrame();
  const cs: [string, string, string][] = [['K', 'M', TEAL], ['L', 'P', VCOL], ['G', 'T', ACOL]];
  return (
    <>
      {cs.map(([a, b, c], i) => {
        if (f < starts[i] || f >= end) return null;
        const o = ease(f, starts[i], 10) * (1 - ease(f, end - 7, 7));
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 330, top: y, width: 290, height: 104, boxSizing: 'border-box', borderRadius: 52, border: `10px solid ${c}`, background: '#fff', opacity: o, transform: `translateY(${(1 - ease(f, starts[i], 10)) * 14}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
            {[a, b].map((ch) => (
              <div key={ch} style={{ width: 66, height: 66, borderRadius: '50%', background: c, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{ch}</div>
            ))}
          </div>
        );
      })}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L4 = at(scene, 4), L5 = at(scene, 5);
  const twoA = sq(scene, 0, 'two two two', 'around');
  const dTwo = wf(scene, 2, 'forty-eight');
  const dRow = sq(scene, 2, 'three two one eight', 'straight');
  const stopD = wf(scene, 4, 'stopped');
  const cut = wf(scene, 3, 'three', 0, 0, 0);
  const sixteenD = wf(scene, 3, 'sixteen');
  const bSum = sq(scene, 5, 'two two two', 'flips');
  const doubled = wf(scene, 5, 'doubled');
  const ft = (i: number) => (f >= twoA[i] ? ease(f, twoA[i], 22) : 0);
  const CXA = 760, CYA = 560, SA = 0.55;
  const flipPairs = [1, 3, 5];
  const cols: [string, string, string] = [TEAL, VCOL, ACOL];
  const gapAng = [60, 180, 300];
  const DCX = 640, DCY = 640, DS = 0.4;
  const rows = [[TEAL, VCOL, ACOL], [VCOL, ACOL, TEAL], [ACOL, TEAL, VCOL]];
  return (
    <>
      <Card x={390} y={165} w={1470} h={670} start={0} />
      <TrapChip y={185} start={wf(scene, 0, 'eight')} strike={wf(scene, 1, 'half')}>A · 8</TrapChip>
      <TrapChip y={305} start={dTwo} strike={sixteenD + 30}>D · 48</TrapChip>
      <TrapChip y={425} start={wf(scene, 4, 'ninety-six')} strike={wf(scene, 4, 'before')}>E · 96</TrapChip>
      <TrapChip y={545} start={wf(scene, 5, 'twelve')} strike={wf(scene, 6, 'add')}>B · 12</TrapChip>

      {/* A: frozen blocks, then the two orders */}
      <Win from={0} to={L2}>
        <EqSplit x={440} y={200} size={64} parts={[[T`2`, twoA[0]], [T`\times 2`, twoA[1]], [T`\times 2`, twoA[2]], [T`= 8`, twoA[2] + 16]]} />
      </Win>
      <Label x={1010} y={500} center={false} start={wf(scene, 0, 'never')} end={at(scene, 1)} size={48} color={RED}>blocks never move</Label>
      <Svg>
        {f < L2 && (
          <g>
            <TableG cx={CXA} cy={CYA} s={SA} rot={-30} />
            {cols.map((c, i) => <Capsule key={i} k1={flipPairs[i]} k2={flipPairs[i] + 1} cx={CXA} cy={CYA} s={SA} rot={-30} col={c} start={-100} />)}
            {flipPairs.map((k, i) => (
              <React.Fragment key={k}>
                <OnChair ch="K" k={k + ft(i)} dr={bulge(f, twoA[i], 1)} cx={CXA} cy={CYA} s={SA} rot={-30} col={cols[i]} noLetter />
                <OnChair ch="K" k={k + 1 - ft(i)} dr={bulge(f, twoA[i], -1)} cx={CXA} cy={CYA} s={SA} rot={-30} col={cols[i]} noLetter />
              </React.Fragment>
            ))}
          </g>
        )}
        <MiniTable cx={CXA} cy={CYA} s={SA} swap={false} start={at(scene, 1)} end={L2} />
        <MiniTable cx={1280} cy={CYA} s={SA} swap start={wf(scene, 1, 'two ways')} end={L2} />
        {/* D2: bend the row into the table */}
        {f >= at(scene, 3) && f < stopD && (
          <g opacity={ease(f, wf(scene, 3, 'round table'), 12) * (1 - ease(f, stopD - 8, 8))}>
            <TableG cx={DCX} cy={DCY} s={DS} rot={-30} />
            {cols.map((c, i) => <Capsule key={i} k1={flipPairs[i]} k2={flipPairs[i] + 1} cx={DCX} cy={DCY} s={DS} rot={-30} col={c} start={-100} />)}
            {flipPairs.map((k, i) => (
              <React.Fragment key={k}>
                <OnChair ch="K" k={k} cx={DCX} cy={DCY} s={DS} rot={-30} col={cols[i]} noLetter />
                <OnChair ch="K" k={k + 1} cx={DCX} cy={DCY} s={DS} rot={-30} col={cols[i]} noLetter />
              </React.Fragment>
            ))}
            {gapAng.map((a, i) => {
              const at0 = cut + i * 9;
              if (f < at0) return null;
              const ca = rad(a);
              const p1 = { x: DCX + (RING - 62) * DS * Math.sin(ca), y: DCY - (RING - 62) * DS * Math.cos(ca) };
              const p2 = { x: DCX + (RING + 62) * DS * Math.sin(ca), y: DCY - (RING + 62) * DS * Math.cos(ca) };
              return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={ease(f, at0, 8)} />;
            })}
          </g>
        )}
      </Svg>
      <Label x={CXA} y={735} start={wf(scene, 1, 'eight')} end={L2} size={64} weight={900} color={C.ink}>8</Label>
      <Label x={1280} y={735} start={wf(scene, 1, 'half')} end={L2} size={52} weight={900} color={RED}>missed</Label>
      <Chip x={1010} y={200} start={wf(scene, 1, 'two ways')} end={L2} color={VIO} soft size={52}>2 ways to sit</Chip>

      {/* D: a straight row, three of them make one seating */}
      <Win from={L2} to={stopD}>
        <CapRow x={440} y={225} starts={[wf(scene, 2, 'couples'), wf(scene, 2, 'couples', 0, 8), wf(scene, 2, 'couples', 0, 16)]} />
        <EqSplit x={440} y={355} size={64} parts={[[T`3`, dRow[0]], [T`\times 2`, dRow[1]], [T`\times 1`, dRow[2]], [T`\times 8`, dRow[3]], [T`= 48`, dRow[3] + 16]]} />
        <Bar3 x={1000} y={480} cols={rows[0]} start={cut} />
        <Bar3 x={1000} y={535} cols={rows[1]} start={cut + 9} />
        <Bar3 x={1000} y={590} cols={rows[2]} start={cut + 18} />
        <Label x={1500} y={530} center={false} start={wf(scene, 3, 'those rows')} size={48} color={C.muted}>one seating</Label>
        <EqSplit x={1000} y={650} size={64} parts={[[T`\dfrac{48}{3} =`, wf(scene, 3, 'three', 0, 0, 1)], [T`16`, sixteenD]]} lastColor={OK} />
      </Win>

      {/* E: stopped before dividing */}
      <Win from={stopD} to={L5}>
        <Label x={440} y={215} center={false} start={wf(scene, 4, 'solution three')} size={52} weight={900} color={VIO}>Solution 3 row</Label>
        <Factors x={560} y={310} step={210} size={72}
          items={[{ n: '2', at: stopD }, { n: '6', at: stopD + 6 }, { n: '8', at: stopD + 12 }]}
          eq={{ n: '96', at: stopD + 18, color: RED }} />
        <Label x={1190} y={425} start={stopD + 18} size={48} color={RED} weight={900}>stopped here</Label>
        <Chip x={1380} y={310} start={wf(scene, 4, 'dividing')} color={MET} soft size={64}>÷ 6 skipped</Chip>
      </Win>

      {/* B: added the flips */}
      <Win from={L5} to={INF}>
        <EqSplit x={440} y={260} size={64} parts={[[T`2 + 2 + 2`, bSum[0]], [T`= 6`, wf(scene, 5, 'six')]]} />
        <Label x={1050} y={270} center={false} start={wf(scene, 5, 'added')} size={48} color={RED} weight={900}>added the flips</Label>
        <EqSplit x={440} y={380} size={64} parts={[[T`6 \times 2 =`, doubled], [T`12`, doubled + 14]]} lastColor={RED} />
        <Label x={1130} y={560} start={wf(scene, 6, 'multiply')} size={76} weight={900} color={OK}>Flips multiply,</Label>
        <Label x={1130} y={660} start={wf(scene, 6, 'never')} size={76} weight={900} color={OK}>never add</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Dot: React.FC<{ ch: string; sz?: number }> = ({ ch, sz = 72 }) => (
  <span style={{ width: sz, height: sz, borderRadius: '50%', background: PCOL[ch], color: '#fff', fontSize: 48, fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{ch}</span>
);
const VLines: React.FC<{ s0: number[]; size: number; y0: number; dy: number }> = ({ s0, size, y0, dy }) => (
  <>
    <VLine y={y0} start={s0[0]} size={size}>3 couples <Dot ch="K" /><Dot ch="M" /><Dot ch="L" /><Dot ch="P" /><Dot ch="G" /><Dot ch="T" /></VLine>
    <VLine y={y0 + dy} start={s0[1]} size={size}>2 single friends <Dot ch="F" /><Dot ch="F" /></VLine>
    <VLine y={y0 + 2 * dy} start={s0[2]} size={size}>round table, 8 chairs</VLine>
    <VLine y={y0 + 3 * dy} start={s0[3]} size={size}>couples sit together</VLine>
    <VLine y={y0 + 4 * dy} start={s0[4]} size={size}>turns count as the same</VLine>
    <VLine y={y0 + 5 * dy} start={s0[5]} size={size} >How many seatings?</VLine>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tableAt = wf(scene, 0, 'round table');
  const chairAt = wf(scene, 0, 'eight');
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Svg>
        {f >= tableAt && (
          <g opacity={ease(f, tableAt, 12)}>
            <TableG cx={1530} cy={540} s={0.7} n={8} chairO={ease(f, chairAt, 12)} o={1} />
          </g>
        )}
      </Svg>
      <VLines s0={[wf(scene, 0, 'three'), wf(scene, 0, 'two'), tableAt, wf(scene, 1, 'couple'), wf(scene, 1, 'turns'), wf(scene, 1, 'how many')]} size={52} y0={280} dy={96} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VLines s0={[0, 0, 0, 0, 0, 0]} size={50} y0={275} dy={90} />
    <Svg>
      <TableG cx={1530} cy={210} s={0.3} n={8} />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1530} y={605} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 560, CY = 470, S = 0.85, N = 8;
  const end = lineEnd(scene, 3);
  const L4 = at(scene, 3);
  const rotAt = wf(scene, 1, 'fix');
  const rot = -22.5 * ease(f, rotAt, 30);
  const top = wf(scene, 1, 'at the top');
  const ways = sq(scene, 1, 'four three two one', 'fill');
  const fl = sq(scene, 2, 'two two two', 'flip');
  const eight = wf(scene, 2, 'eight');
  const eight2 = wf(scene, 2, 'eight', 0, 0, 1);
  const people: { ch: string; k: number; fl: number; dir: number }[] = [
    { ch: 'K', k: 1, fl: fl[0], dir: 1 }, { ch: 'M', k: 2, fl: fl[0], dir: -1 },
    { ch: 'L', k: 3, fl: fl[1], dir: 1 }, { ch: 'P', k: 4, fl: fl[1], dir: -1 },
    { ch: 'G', k: 5, fl: fl[2], dir: 1 }, { ch: 'T', k: 6, fl: fl[2], dir: -1 },
  ];
  return (
    <>
      <Svg>
        <TableG cx={CX} cy={CY} s={S} rot={rot} n={N} />
        <Capsule k1={1} k2={2} cx={CX} cy={CY} s={S} rot={rot} col={TEAL} start={0} n={N} />
        <Capsule k1={3} k2={4} cx={CX} cy={CY} s={S} rot={rot} col={VCOL} start={10} n={N} />
        <Capsule k1={5} k2={6} cx={CX} cy={CY} s={S} rot={rot} col={ACOL} start={20} n={N} />
        {people.map((p) => (
          <OnChair key={p.ch} ch={p.ch} k={p.k + p.dir * ease(f, p.fl, 22)} dr={bulge(f, p.fl, p.dir)} cx={CX} cy={CY} s={S} rot={rot} n={N} />
        ))}
        <OnChair ch="F" k={7} cx={CX} cy={CY} s={S} rot={rot} n={N} />
        <OnChair ch="F" k={8} cx={CX} cy={CY} s={S} rot={rot} n={N} />
        <Lock x={CX} y={CY - (RING + CHR + 76) * S} start={top} />
      </Svg>
      <Chip x={1130} y={185} start={wf(scene, 0, 'five')} color={VIO} soft size={52}>5 things</Chip>
      <Chip x={1130} y={285} start={wf(scene, 0, 'three')} color={TEAL} soft size={52}>3 blocks</Chip>
      <Chip x={1130} y={385} start={wf(scene, 0, 'two')} color={GREY} soft size={52}>2 friends</Chip>
      <EqSplit x={1130} y={500} size={64} parts={[[T`4`, ways[0]], [T`\times 3`, ways[1]], [T`\times 2`, ways[2]], [T`\times 1`, ways[3]], [T`= 24`, wf(scene, 1, 'twenty-four')]]} />
      <EqSplit x={1130} y={600} size={64} parts={[[T`2`, fl[0]], [T`\times 2`, fl[1]], [T`\times 2`, fl[2]], [T`= 8`, eight]]} />
      <EqSplit x={1130} y={700} size={64} parts={[[T`24`, wf(scene, 2, 'twenty-four')], [T`\times 8 =`, eight2]]} />
      {/* the answer box */}
      {f >= wf(scene, 2, 'makes') && (
        <div style={{ position: 'absolute', left: 1530, top: 688, width: 260, height: 100, boxSizing: 'border-box', borderRadius: 22, border: `6px ${f >= L4 ? 'solid' : 'dashed'} ${f >= L4 ? OK : MET}`, background: f >= L4 ? OK : 'transparent', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, transform: `scale(${f >= L4 ? Math.min(1.12, pop(f, L4)) : 1})`, opacity: ease(f, wf(scene, 2, 'makes'), 8) }}>
          {f >= L4 ? '192' : ''}
        </div>
      )}
      <Confetti x={1650} y={480} start={L4} seed={24} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 960, CY = 690, S = 0.45;
  const L2 = at(scene, 1);
  const tie = wf(scene, 0, 'tie');
  const seat = wf(scene, 0, 'seat');
  const flip = wf(scene, 0, 'flip');
  const cols = [TEAL, VCOL, ACOL];
  const steps: [string, string, number][] = [['Tie each couple', TEAL, tie], ['Place the blocks', VCOL, seat], ['Flip each couple', ACOL, flip]];
  const out = 1 - ease(f, L2 + 10, 10);
  return (
    <>
      <Svg>
        <g opacity={out}>
          <TableG cx={CX} cy={CY} s={S} />
          {[1, 3, 5].map((k, i) => <Capsule key={k} k1={k} k2={k + 1} cx={CX} cy={CY} s={S} col={cols[i]} start={tie + i * 10} />)}
          {[1, 3, 5].map((k, i) => {
            const st = tie + i * 10 + 6;
            const fl = flip + i * 10;
            const t = ease(f, fl, 22);
            return f >= st ? (
              <React.Fragment key={k}>
                <OnChair ch="K" k={k + t} dr={bulge(f, fl, 1)} cx={CX} cy={CY} s={S} col={cols[i]} noLetter o={ease(f, st, 6)} />
                <OnChair ch="K" k={k + 1 - t} dr={bulge(f, fl, -1)} cx={CX} cy={CY} s={S} col={cols[i]} noLetter o={ease(f, st, 6)} />
              </React.Fragment>
            ) : null;
          })}
        </g>
      </Svg>
      <Label x={960} y={190} start={wf(scene, 0, 'big idea')} end={L2 + 20} size={60} weight={900}>The big idea</Label>
      {steps.map(([t, c, st], i) => (
        <Chip key={i} x={[130, 700, 1290][i] + (i === 1 ? 0 : 0)} y={[300, 300, 300][i]} start={st} end={L2 + 20} color={c} size={50}>
          {t}
        </Chip>
      ))}
      <SignOff start={at(scene, 1, 0.1)} text="Enjoy the meal!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-fix': Fix,
  'sol1-row': SolRow,
  'sol1-count': SolCount,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the round table, three couples touching. No numbers, no answer.
export const Thumb: React.FC = () => {
  const CX = 320, CY = 300, S = 1.0;
  const pairs: [number, number, string][] = [[6, 1, TEAL], [2, 3, VCOL], [4, 5, ACOL]];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Never', <span key="u" style={{ color: RED }}>Apart?</span>]}>
      <svg width={640} height={600} viewBox="0 0 640 600">
        <TableG cx={CX} cy={CY} s={S} />
        {pairs.map(([a, b, c]) => (
          <path key={a} d={arcD(a, b, CX, CY, S)} fill="none" stroke={c} strokeWidth={34} strokeLinecap="round" />
        ))}
        {pairs.flatMap(([a, b, c]) => [a, b].map((k) => <OnChair key={k} ch="K" k={k} cx={CX} cy={CY} s={S} col={c} noLetter />))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void fadeUp;
