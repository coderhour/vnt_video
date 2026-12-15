import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-four-swaps-reds-home';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red; // trap red (cards, strikes, ✗)
const MET = '#8d9ab3';
const RB = '#d64545'; // red balls (deeper crimson, reserved from the trap red)
const BB = '#3b82f6'; // blue balls

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) for (const p of w.split('-')) if (p) out.push([p, fr]);
  return out;
};
/** Scene-relative frame of a spoken phrase in line i (skip = word within the phrase, off = frames, nth = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const Z = (n: string, d: string) => T`\dfrac{${n}}{${d}}`;
const X = (tex: string, size = 60, color?: string) => <Tex tex={tex} size={size} color={color} />;

// ---------- layout helpers ----------
/** A container (row of parts) at x,y; fades in at `start`, out at `end`. Children can be `Pt`. */
const Fx: React.FC<{ x: number; y: number; start?: number; end?: number; center?: boolean; gap?: number; size?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start = 0, end = INF, center = false, gap = 10, size = 52, color = C.ink, style, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7), ...style }}>
      {children}
    </div>
  );
};
/** A part that fades in at frame `at` (it keeps its space before that, so rows don't jump). */
const Pt: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at: a, children, style }) => {
  const f = useCurrentFrame();
  return <span style={{ display: 'inline-block', opacity: ease(f, a, 8), transform: `translateY(${(1 - ease(f, a, 10)) * 12}px)`, ...style }}>{children}</span>;
};
/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%' }} />;
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** Straight arrow (SVG over the whole frame), drawn from (x1,y1) to (x2,y2) from `start`. */
const Arr: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, start, end = INF, color = MET, w = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = (a: number) => ex - Math.cos(ang + a) * 26;
  const hy = (a: number) => ey - Math.sin(ang + a) * 26;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${ex},${ey} ${hx(0.5)},${hy(0.5)} ${hx(-0.5)},${hy(-0.5)}`} fill={color} />
    </svg>
  );
};

// ---------- balls and boxes ----------
const fillOf = (c: string) => (c === 'R' ? RB : BB);
const Ball: React.FC<{ x: number; y: number; r: number; c: string; glow?: string }> = ({ x, y, r, c, glow }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%',
    background: `radial-gradient(circle at 34% 30%, rgba(255,255,255,0.8) 0, rgba(255,255,255,0) 30%), ${fillOf(c)}`,
    boxShadow: glow ? `0 0 0 ${Math.max(3, r * 0.2)}px ${glow}, 0 0 ${r * 0.9}px ${glow}` : '0 2px 6px rgba(30,40,80,0.25)' }} />
);
const eio = (t: number) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
type Swap = { t0: number; ai: number; bi: number; dur?: number };
type Glow = [number, number, number?]; // ball index, from frame, to frame
const hop = (p: number, x0: number, x1: number, y0: number, hy: number): [number, number] => {
  if (p < 0.25) return [x0, y0 + (hy - y0) * eio(p / 0.25)];
  if (p < 0.75) return [x0 + (x1 - x0) * eio((p - 0.25) / 0.5), hy];
  return [x1, hy + (y0 - hy) * eio((p - 0.75) / 0.25)];
};
/** Box A at xa, Box B at xb (top-left of each box), box height 170·s. Swaps: two balls lift out, pass at different heights, drop in. */
const Boxes: React.FC<{ xa: number; xb: number; y: number; s: number; a: string; b: string; swaps?: Swap[]; start?: number; end?: number; glowA?: Glow[]; glowB?: Glow[]; labelSize?: number; labels?: boolean; side?: boolean }> = ({
  xa, xb, y, s, a, b, swaps = [], start = 0, end = INF, glowA = [], glowB = [], labelSize = 48, labels = true, side = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = a.length;
  const w = n * 140 * s, h = 170 * s, r = 44 * s;
  const sl = (bx: number, i: number): [number, number] => [bx + (i + 0.5) * 140 * s, y + h - 70 * s];
  const A = a.split(''), B = b.split('');
  let mv: { sw: Swap; p: number } | null = null;
  for (const sw of swaps) {
    const d = sw.dur ?? 36;
    if (f >= sw.t0 + d) { const t = A[sw.ai]; A[sw.ai] = B[sw.bi]; B[sw.bi] = t; }
    else { if (f >= sw.t0) mv = { sw, p: (f - sw.t0) / d }; break; }
  }
  const gl = (g: Glow[], i: number) => g.some(([k, s0, e0]) => k === i && f >= s0 && f < (e0 ?? INF));
  const box = (bx: number) => (
    <div style={{ position: 'absolute', left: bx, top: y, width: w, height: h, boxSizing: 'border-box', background: '#e9ecf3', border: '6px solid #4b5266', borderTop: 'none', borderRadius: '0 0 26px 26px' }} />
  );
  let m1: [number, number] | null = null, m2: [number, number] | null = null, c1 = '', c2 = '';
  if (mv) {
    const [ax, ay] = sl(xa, mv.sw.ai), [bx2, by2] = sl(xb, mv.sw.bi);
    m1 = hop(mv.p, ax, bx2, ay, y - 70 * s); c1 = A[mv.sw.ai];
    m2 = hop(mv.p, bx2, ax, by2, y - 130 * s); c2 = B[mv.sw.bi];
  }
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {box(xa)}
      {box(xb)}
      {A.map((c, i) => (mv && mv.sw.ai === i ? null : <Ball key={`a${i}`} x={sl(xa, i)[0]} y={sl(xa, i)[1]} r={r} c={c} glow={gl(glowA, i) ? AMB : undefined} />))}
      {B.map((c, i) => (mv && mv.sw.bi === i ? null : <Ball key={`b${i}`} x={sl(xb, i)[0]} y={sl(xb, i)[1]} r={r} c={c} glow={gl(glowB, i) ? AMB : undefined} />))}
      {m1 && <Ball x={m1[0]} y={m1[1]} r={r} c={c1} />}
      {m2 && <Ball x={m2[0]} y={m2[1]} r={r} c={c2} />}
      {labels && [xa, xb].map((bx, k) => (
        <div key={k} style={side
          ? { position: 'absolute', left: k === 0 ? bx - 170 : bx + w + 16, width: 154, top: y + h - 70 * s - 32, textAlign: k === 0 ? 'right' : 'left', fontSize: labelSize, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }
          : { position: 'absolute', left: bx, width: w, top: y + h + 8, textAlign: 'center', fontSize: labelSize, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>{k === 0 ? 'Box A' : 'Box B'}</div>
      ))}
    </div>
  );
};
/** Small picture of both boxes (balls only, no text). */
const Pair: React.FC<{ cx: number; y: number; a: string; b: string; r?: number; start?: number; end?: number; ring?: string; dim?: number }> = ({ cx, y, a, b, r = 15, start = 0, end = INF, ring, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = a.length, sp = 2 * r + 6, bw = n * sp + 12, h = 2 * r + 18, gap = 22;
  const left = cx - (2 * bw + gap) / 2;
  const one = (bx: number, s: string) => (
    <>
      <div style={{ position: 'absolute', left: bx, top: y, width: bw, height: h, boxSizing: 'border-box', background: '#e9ecf3', border: '4px solid #4b5266', borderTop: 'none', borderRadius: '0 0 14px 14px' }} />
      {s.split('').map((c, i) => <Ball key={i} x={bx + 6 + (i + 0.5) * sp} y={y + h - 8 - r} r={r} c={c} />)}
    </>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * dim * (1 - ease(f, end - 7, 7)) }}>
      {ring && <div style={{ position: 'absolute', left: left - 12, top: y - 12, width: 2 * bw + gap + 24, height: h + 20, borderRadius: 22, border: `5px solid ${ring}` }} />}
      {one(left, a)}
      {one(left + bw + gap, b)}
    </div>
  );
};

// ---------- the state strip: reds in Box A = 3, 2, 1, 0 ----------
const SX = [300, 680, 1060, 1440];
const SCY = 360;
const STATES: { k: number; a: string; b: string }[] = [
  { k: 3, a: 'RRR', b: 'BBB' }, { k: 2, a: 'RRB', b: 'RBB' }, { k: 1, a: 'RBB', b: 'RRB' }, { k: 0, a: 'BBB', b: 'RRR' },
];
const StateStrip: React.FC<{ lit: number[]; start?: number; end?: number; label?: boolean; xs?: number[]; states?: { k: number; a: string; b: string }[]; pr?: number; cy?: number }> = ({
  lit, start = 0, end = INF, label = true, xs = SX, states = STATES, pr = 15, cy = SCY,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {label && <div style={{ position: 'absolute', left: xs[0] - 190, width: 380, top: cy - 205, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>reds in Box A</div>}
      {states.map((st, i) => {
        const on = f >= lit[i];
        const zero = st.k === 0;
        return (
          <div key={i} style={{ opacity: zero ? 0.45 : 1 }}>
            <div style={{ position: 'absolute', left: xs[i] - 58, top: cy - 58, width: 116, height: 116, boxSizing: 'border-box', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 76, fontWeight: 900, background: on ? GRN : '#fff', color: on ? '#fff' : C.ink, border: `6px solid ${on ? GRN : '#cfd4e2'}`, transform: `scale(${on ? 1 + 0.12 * Math.max(0, 1 - (f - lit[i]) / 14) : 1})`, boxShadow: on ? '0 6px 18px rgba(12,194,129,0.35)' : 'none' }}>{st.k}</div>
            <Pair cx={xs[i]} y={cy + 82} a={st.a} b={st.b} r={pr} ring={on ? GRN : undefined} />
          </div>
        );
      })}
    </div>
  );
};
/** Arrow between neighbouring circles i and i+1: 'down' = right (fewer reds), 'up' = left (more reds). */
const StripArrow: React.FC<{ i: number; dir: 'down' | 'up'; start: number; end?: number; tex?: string; texAt?: number; tag?: string; xs?: number[]; cy?: number; color?: string }> = ({
  i, dir, start, end = INF, tex, texAt, tag, xs = SX, cy = SCY, color = MET,
}) => {
  const x0 = xs[i], x1 = xs[i + 1];
  const mid = (x0 + x1) / 2;
  const right = dir === 'down';
  const yy = right ? cy - 16 : cy + 22;
  return (
    <>
      <Arr x1={right ? x0 + 70 : x1 - 70} y1={yy} x2={right ? x1 - 70 : x0 + 70} y2={yy} start={start} end={end} color={color} />
      {tex && <Fx x={mid} y={right ? cy - 170 : cy + 38} center start={texAt ?? start} end={end}>{X(tex, 56, color === MET ? undefined : color)}</Fx>}
      {tag && <Fx x={mid} y={right ? cy - 150 : cy + 40} center start={start} end={end} size={48} color={GRN}>{tag}</Fx>}
    </>
  );
};
const StripLoop: React.FC<{ i: number; start: number; end?: number; tex?: string; texAt?: number; xs?: number[]; cy?: number }> = ({ i, start, end = INF, tex, texAt, xs = SX, cy = SCY }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x = xs[i];
  const p = ease(f, start, 18);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: p * (1 - ease(f, end - 7, 7)) }}>
        <path d={`M ${x - 34} ${cy - 58} C ${x - 96} ${cy - 150}, ${x + 96} ${cy - 150}, ${x + 40} ${cy - 62}`} stroke={MET} strokeWidth={8} fill="none" strokeLinecap="round" />
        <polygon points={`${x + 40},${cy - 62} ${x + 18},${cy - 92} ${x + 58},${cy - 90}`} fill={MET} transform={`rotate(20 ${x + 40} ${cy - 62})`} />
      </svg>
      {tex && <Fx x={x} y={cy - 275} center start={texAt ?? start} end={end}>{X(tex, 56)}</Fx>}
    </>
  );
};

// ---------- 5-slot timeline: start · after 1 · … · after 4 ----------
const TX = [240, 580, 920, 1260, 1600];
const TLAB = ['start', 'after 1', 'after 2', 'after 3', 'after 4'];
const Padlock: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={90} height={100} viewBox="0 0 90 100" style={{ position: 'absolute', left: x - 45, top: y - 50, transform: `scale(${pop(f, start)})` }}>
      <path d="M22 44 V30 a23 23 0 0 1 46 0 V44" stroke={VIO} strokeWidth={10} fill="none" />
      <rect x={10} y={44} width={70} height={50} rx={12} fill={VIO} />
      <circle cx={45} cy={66} r={7} fill="#fff" />
    </svg>
  );
};
const Timeline5: React.FC<{ y: number; vals: (string | null)[]; at: number[]; labelAt?: number; start?: number; end?: number; hot?: number[] }> = ({ y, vals, at: ats, labelAt = 0, start = 0, end = INF, hot = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {TX.map((x, i) => {
        const v = vals[i];
        const on = v !== null && f >= ats[i];
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x - 100, top: y, width: 200, height: 200, boxSizing: 'border-box', borderRadius: 34, background: on ? (v === '?' ? '#fff' : GRN) : '#fff', border: `6px solid ${on ? (v === '?' ? VIO : GRN) : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 120, fontWeight: 900, color: v === '?' ? VIO : '#fff', transform: `scale(${on ? Math.min(1.08, 0.9 + pop(f, ats[i]) * 0.1) : 1})`, boxShadow: hot.includes(i) ? `0 0 0 8px ${AMB}` : 'none' }}>
              {on ? v : ''}
            </div>
            <div style={{ position: 'absolute', left: x - 150, width: 300, top: y + 214, textAlign: 'center', fontSize: 52, fontWeight: 800, color: C.muted, opacity: ease(f, labelAt, 10) }}>{TLAB[i]}</div>
          </div>
        );
      })}
      {[0, 1, 2, 3].map((g) => (
        <div key={g} style={{ position: 'absolute', left: TX[g] + 118, top: y + 88, width: 104, height: 8, borderRadius: 4, background: '#cfd4e2' }} />
      ))}
    </div>
  );
};

// ---------- question card (verbatim bank prompt) and the five value chips (no A–E letters: A and B are the boxes) ----------
const CH = ['25', '29', '32', '41', '50'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[] }> = ({ x = 60, y = 120, w, sz = 48, m = [] }) => {
  const f = useCurrentFrame();
  const k = (i: number, t: React.ReactNode) => (m[i] === undefined ? <span>{t}</span> : <Mark on={m[i]}>{t}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Box A initially holds {k(0, '3 red balls')} and Box B initially holds {k(1, '3 blue balls')}. In each step, one ball is {k(2, 'chosen uniformly at random')} from Box A and one ball is chosen uniformly at random from Box B, and the two chosen balls are {k(3, 'swapped simultaneously')}. What is the probability that {k(4, 'after 4 steps')}, Box A {k(5, 'again holds all 3 red balls')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; w?: number; start?: number; end?: number; pulses?: number[]; pulseAll?: number; greenAt?: number; redAt?: Record<number, number>; noOk?: boolean }> = ({
  x, y, size = 56, w, start = 0, end = INF, pulses = [], pulseAll = INF, greenAt = INF, redAt = {}, noOk = false,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : 'flex-start', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      <div style={{ display: 'flex', gap: 22 }}>
        {CH.map((c, i) => {
          const pk = (t: number | undefined) => (t === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 26))));
          const pv = Math.max(pk(pulses[i]), pk(pulseAll));
          const green = i === 3 && f >= greenAt;
          const red = redAt[i] !== undefined && f >= redAt[i];
          const gp = green ? pop(f, greenAt) : red ? pop(f, redAt[i]) : 1;
          const col = green ? OK : red ? RED : C.ink;
          return (
            <div key={i} style={{ background: green ? OK : red ? '#fff' : C.card, color: green ? '#fff' : col, border: `5px solid ${green ? OK : red ? RED : pv > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10,
              boxShadow: `0 4px 14px rgba(30,40,80,0.07)${pv > 0.05 ? `, 0 0 ${24 * pv}px ${VIO}` : ''}`, transform: `scale(${1 + 0.1 * pv} ) scale(${Math.min(1.15, gp)})` }}>
              <Tex tex={Z(c, '729')} size={size} color="inherit" />
              {!noOk && green ? '✓' : ''}{red ? '✗' : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- swap grid (rows = ball in Box A, columns = ball in Box B) ----------
const CELL: Record<string, [string, string]> = {
  plain: ['#ffffff', '#cfd4e2'], work: ['#c8f0d6', OK], no: ['#eef0f6', '#dde1ec'], up: ['#ddd5ff', VIO], down: ['#ffe2b0', AMB], stay: ['#dfe6f3', MET],
};
const Grid: React.FC<{ x: number; y: number; a: string; b: string; mode: (i: number, j: number) => string; modeAt?: number; start?: number; end?: number }> = ({ x, y, a, b, mode, modeAt = 0, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cs = 64, g = 8, hd = 44;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {b.split('').map((c, j) => <Ball key={`c${j}`} x={x + hd + j * (cs + g) + cs / 2} y={y + hd / 2 - 2} r={16} c={c} />)}
      {a.split('').map((c, i) => <Ball key={`r${i}`} x={x + hd / 2 - 2} y={y + hd + i * (cs + g) + cs / 2} r={16} c={c} />)}
      {a.split('').flatMap((_, i) => b.split('').map((__, j) => {
        const m = f >= modeAt ? mode(i, j) : 'plain';
        const [bg, bd] = CELL[m];
        return <div key={`${i}${j}`} style={{ position: 'absolute', left: x + hd + j * (cs + g), top: y + hd + i * (cs + g), width: cs, height: cs, boxSizing: 'border-box', borderRadius: 12, background: bg, border: `5px solid ${bd}` }} />;
      }))}
    </div>
  );
};
const GW = 44 + 3 * 72; // grid width/height
// kind of swap for a given state (a = Box A's balls, b = Box B's balls): A gives red + B gives blue = down; A gives blue + B gives red = up
const kindOf = (a: string, b: string) => (i: number, j: number) => (a[i] === 'R' && b[j] === 'B' ? 'down' : a[i] === 'B' && b[j] === 'R' ? 'up' : 'stay');
const S2A = 'RRB', S2B = 'RBB', S1A = 'RBB', S1B = 'RRB', S3A = 'RRR', S3B = 'BBB';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = wf(scene, 0, 'four');
  const tS = wf(scene, 0, 'swaps');
  return (
    <>
      <Boxes xa={300} xb={1200} y={360} s={1} a="RRR" b="BBB" swaps={[{ t0: tS, ai: 1, bi: 1 }, { t0: tS + 56, ai: 1, bi: 1 }]} labelSize={56} />
      <Chip x={960} y={405} center start={4} color={VIO} soft size={52}>Cosima</Chip>
      <Fx x={960} y={650} center start={t4} size={52} gap={16}>
        <span style={{ color: C.muted }}>swap</span>
        {[1, 2, 3, 4].map((n) => (
          <span key={n} style={{ width: 76, height: 76, borderRadius: '50%', boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900,
            background: n === 1 && f >= tS ? GRN : '#fff', color: n === 1 && f >= tS ? '#fff' : C.ink, border: `5px solid ${n === 1 && f >= tS ? GRN : '#cfd4e2'}` }}>{n}</span>
        ))}
      </Fx>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 4, 'twenty five'), wf(scene, 4, 'twenty nine'), wf(scene, 4, 'thirty two'), wf(scene, 4, 'forty one'), wf(scene, 4, 'fifty')];
  const all = wf(scene, 4, 'all over');
  const m = [wf(scene, 1, 'three red balls'), wf(scene, 1, 'three blue balls'), wf(scene, 2, 'at random'), wf(scene, 2, 'swap'), wf(scene, 3, 'after four'), wf(scene, 3, 'holds all')];
  return (
    <>
      <QCard w={1800} m={m} />
      <ChoiceRow x={60} y={495} w={1800} size={48} pulses={pulses} pulseAll={all} />
      <Boxes xa={760} xb={1150} y={735} s={0.5} a="RRR" b="BBB" side swaps={[{ t0: wf(scene, 2, 'swap'), ai: 1, bi: 1 }, { t0: wf(scene, 2, 'swap') + 50, ai: 1, bi: 1 }]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const tS = wf(scene, 0, 'swap trades');
  return (
    <>
      <Boxes xa={110} xb={470} y={330} s={0.7} a="RRR" b="BBB" swaps={[{ t0: tS + 6, ai: 1, bi: 1 }, { t0: tS + 90, ai: 1, bi: 1 }]} labelSize={48} />
      <Chip x={290} y={600} center start={wf(scene, 0, 'each box')} color={GRN} soft size={56}>3</Chip>
      <Chip x={650} y={600} center start={wf(scene, 0, 'each box')} color={GRN} soft size={56}>3</Chip>
      <Fx x={900} y={150} size={56} color={C.muted}><Pt at={2}>What we know</Pt></Fx>
      <Fx x={900} y={250} size={52} gap={14} start={wf(scene, 0, 'notice')} end={L2} style={{ whiteSpace: 'normal', width: 960, flexWrap: 'wrap' }}>
        <Pt at={wf(scene, 0, 'one ball for')}>1 ball out,</Pt><Pt at={wf(scene, 0, 'for one ball', 1)}>1 ball in</Pt><Pt at={wf(scene, 0, 'each box')}>→ each box always holds 3</Pt>
      </Fx>
      <Fx x={900} y={250} size={52} gap={14} start={L2 - 4} style={{ whiteSpace: 'normal', width: 960, flexWrap: 'wrap' }}>
        <Pt at={wf(scene, 1, 'we need')}>Goal:</Pt><Pt at={wf(scene, 1, 'all three')} style={{ color: RB }}>3 reds</Pt><Pt at={wf(scene, 1, 'in box')}>back in Box A</Pt><Pt at={wf(scene, 1, 'after exactly')}>after exactly</Pt><Pt at={wf(scene, 1, 'four')} style={{ color: VIO }}>4 swaps</Pt>
      </Fx>
      <Boxes xa={910} xb={2800} y={470} s={0.5} a="RRR" b="BBB" start={wf(scene, 1, 'box a')} labelSize={48} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1220} />
    <ChoiceRow x={60} y={700} size={52} />
    <Boxes xa={1340} xb={1620} y={700} s={0.4} a="RRR" b="BBB" labelSize={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={400} tick={TICK} />
  </>
);

// ---------- solution 1: follow the red count ----------
const SolState: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const lit = [wf(scene, 0, 'starts at three', 2), wf(scene, 1, 'has two', 1), wf(scene, 2, 'one red'), INF];
  const g3 = L(2), g4 = L(3), g5 = L(4);
  return (
    <>
      <StateStrip lit={lit} start={0} />
      {/* L2: Box A holds 2 reds */}
      <Boxes xa={110} xb={480} y={560} s={0.7} a={S2A} b={S2B} start={wf(scene, 1, 'say box')} end={g5}
        glowA={[[0, g3 + 52, g4], [1, g3 + 52, g4], [2, wf(scene, 3, 'its blue'), g5]]} glowB={[[1, g3 + 137, g4], [2, g3 + 137, g4], [0, wf(scene, 3, 'its red'), g5]]} />
      <Fx x={264} y={760} center gap={0} size={48} start={wf(scene, 1, 'has two', 1)} end={g5}>
        <Pt at={wf(scene, 1, 'two reds', 0)}><span style={{ color: RB }}>2 red</span></Pt><Pt at={wf(scene, 1, 'one blue')}><span style={{ color: BB }}>, 1 blue</span></Pt>
      </Fx>
      <Fx x={634} y={760} center gap={0} size={48} start={wf(scene, 1, 'has two', 1)} end={g5}>
        <Pt at={wf(scene, 1, 'one red')}><span style={{ color: RB }}>1 red</span></Pt><Pt at={wf(scene, 1, 'two blues')}><span style={{ color: BB }}>, 2 blue</span></Pt>
      </Fx>
      {/* L3: drop to one red */}
      <StripArrow i={1} dir="down" start={wf(scene, 2, 'drop to')} tex={Z('4', '9')} texAt={wf(scene, 2, 'four ninths')} />
      <Win from={g3} to={g4}>
        <Fx x={900} y={520} size={48}><Pt at={wf(scene, 2, 'box a gives')}>Box A gives red</Pt><Pt at={wf(scene, 2, 'two out of three')}>{X(Z('2', '3'), 56)}</Pt></Fx>
        <Fx x={1400} y={520} size={48}><Pt at={wf(scene, 2, 'box b a')}>Box B gives blue</Pt><Pt at={wf(scene, 2, 'two out of three', 0, 0, 1)}>{X(Z('2', '3'), 56)}</Pt></Fx>
        <Fx x={900} y={690} size={52}><Pt at={wf(scene, 2, 'two out of three', 0, 0, 1)} style={{ display: 'inline-flex' }}>{X(T`\dfrac{2}{3}\times\dfrac{2}{3}`, 56)}</Pt><Pt at={wf(scene, 2, 'four ninths')}>{X(T`=\dfrac{4}{9}`, 56)}</Pt></Fx>
      </Win>
      {/* L4: climb to three */}
      <StripArrow i={0} dir="up" start={wf(scene, 3, 'climb to')} tex={Z('1', '9')} texAt={wf(scene, 3, 'one ninth')} />
      <Win from={g4} to={g5}>
        <Fx x={900} y={520} size={48}><Pt at={wf(scene, 3, 'gives its blue')}>Box A gives blue</Pt><Pt at={wf(scene, 3, 'one third')}>{X(Z('1', '3'), 56)}</Pt></Fx>
        <Fx x={1400} y={520} size={48}><Pt at={wf(scene, 3, 'gives its red')}>Box B gives red</Pt><Pt at={wf(scene, 3, 'one third', 0, 0, 1)}>{X(Z('1', '3'), 56)}</Pt></Fx>
        <Fx x={900} y={690} size={52}><Pt at={wf(scene, 3, 'times')}>{X(T`\dfrac{1}{3}\times\dfrac{1}{3}`, 56)}</Pt><Pt at={wf(scene, 3, 'one ninth')}>{X(T`=\dfrac{1}{9}`, 56)}</Pt></Fx>
      </Win>
      {/* L5: stay at two */}
      <StripLoop i={1} start={wf(scene, 4, 'keeps two')} tex={Z('4', '9')} texAt={wf(scene, 4, 'is four', 2)} />
      <Fx x={110} y={540} start={g5} size={52}><Pt at={wf(scene, 4, 'red for red')}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16, background: '#fff', border: `5px solid ${GRN}`, borderRadius: 26, padding: '10px 24px' }}>
          <svg width={150} height={64}><circle cx={32} cy={32} r={26} fill={RB} /><circle cx={118} cy={32} r={26} fill={RB} /><path d="M62 24 H88 M80 16 L90 24 L80 32 M88 40 H62 M70 32 L60 40 L70 48" stroke={C.ink} strokeWidth={5} fill="none" /></svg>
          red for red
        </span></Pt></Fx>
      <Fx x={110} y={680} start={g5} size={52}><Pt at={wf(scene, 4, 'blue for blue')}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16, background: '#fff', border: `5px solid ${GRN}`, borderRadius: 26, padding: '10px 24px' }}>
          <svg width={150} height={64}><circle cx={32} cy={32} r={26} fill={BB} /><circle cx={118} cy={32} r={26} fill={BB} /><path d="M62 24 H88 M80 16 L90 24 L80 32 M88 40 H62 M70 32 L60 40 L70 48" stroke={C.ink} strokeWidth={5} fill="none" /></svg>
          blue for blue
        </span></Pt></Fx>
      <Fx x={760} y={610} start={g5} size={52}>
        <Pt at={wf(scene, 4, 'one minus')}>{X('1', 64)}</Pt>
        <Pt at={wf(scene, 4, 'four ninths')}>{X(T`-\dfrac{4}{9}`, 64)}</Pt>
        <Pt at={wf(scene, 4, 'minus one', 0, 0, 0)}>{X(T`-\dfrac{1}{9}`, 64)}</Pt>
        <Pt at={wf(scene, 4, 'is four')}>{X(T`=\dfrac{4}{9}`, 64)}</Pt>
      </Fx>
    </>
  );
};

const SolEnds: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const ats = [wf(scene, 0, 'step one'), wf(scene, 0, 'two reds', 0), wf(scene, 1, 'steps two', 1), wf(scene, 1, 'from two'), wf(scene, 1, 'to three', 1)];
  return (
    <>
      <Timeline5 y={290} vals={['3', '2', '?', '2', '3']} at={[ats[0], ats[1], wf(scene, 1, 'steps two'), ats[3], ats[4]]} labelAt={4} />
      <Chip x={580} y={200} center start={wf(scene, 0, 'always')} end={L2} color={GRN} soft size={52}>for sure</Chip>
      <Boxes xa={560} xb={1060} y={660} s={0.5} a="RRR" b="BBB" start={wf(scene, 0, 'box a has')} end={L2}
        swaps={[{ t0: wf(scene, 0, 'box a has') + 20, ai: 1, bi: 1 }]} glowA={[[0, wf(scene, 0, 'only reds'), L2], [2, wf(scene, 0, 'only reds'), L2]]} glowB={[[0, wf(scene, 0, 'only blues'), L2], [2, wf(scene, 0, 'only blues'), L2]]} />
      <Arr x1={1368} y1={390} x2={1492} y2={390} start={wf(scene, 1, 'climb')} color={GRN} />
      <Fx x={1430} y={190} center start={wf(scene, 1, 'one ninth')}>{X(Z('1', '9'), 64)}</Fx>
      <Fx x={920} y={170} center start={wf(scene, 1, 'steps two')}>{X(T`2\to ?\to 2`, 64)}</Fx>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        <BracketLine start={wf(scene, 1, 'steps two')} x0={580} x1={1260} y={260} />
      </svg>
    </>
  );
};
const BracketLine: React.FC<{ start: number; x0: number; x1: number; y: number; end?: number }> = ({ start, x0, x1, y, end = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (f < start || f >= end) return null;
  return <path d={`M ${x0} ${y + 18} V ${y} H ${x0 + (x1 - x0) * p} ${p > 0.99 ? `V ${y + 18}` : ''}`} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
};

const SolRoutes: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4), L7 = at(scene, 6);
  const end = lineEnd(scene, 6);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const R = [190, 360, 530];
  return (
    <>
      {/* rows */}
      <Fx x={100} y={R[0]} start={w(0, 'path')}>{X(T`2\to3\to2:`, 64)}</Fx>
      <Fx x={510} y={R[0]}><Pt at={w(0, 'one ninth')}>{X(Z('1', '9'), 60)}</Pt><Pt at={w(0, 'times one', 1)}>{X(T`\times 1`, 60)}</Pt><Pt at={w(0, 'nine over')}>{X(T`=\dfrac{9}{81}`, 60)}</Pt></Fx>
      <Chip x={1010} y={R[0] + 8} start={w(0, 'for sure')} end={L5} color={GRN} soft size={52}>for sure</Chip>
      <Fx x={100} y={R[1]} start={w(1, 'path', 0, -4)}>{X(T`2\to2\to2:`, 64)}</Fx>
      <Fx x={510} y={R[1]}><Pt at={w(1, 'four ninths')}>{X(Z('4', '9'), 60)}</Pt><Pt at={w(1, 'times four')}>{X(T`\times\dfrac{4}{9}`, 60)}</Pt><Pt at={w(1, 'sixteen')}>{X(T`=\dfrac{16}{81}`, 60)}</Pt></Fx>
      <Fx x={100} y={R[2]} start={w(2, 'path', 0, -4)}>{X(T`2\to1\to2:`, 64)}</Fx>
      <Fx x={510} y={R[2]}>
        <Pt at={w(3, 'four ninths', 0, 0, 1)}>{X(Z('4', '9'), 60)}</Pt><Pt at={w(3, 'times')}>{X(T`\times\dfrac{4}{9}`, 60)}</Pt><Pt at={w(3, 'sixteen')}>{X(T`=\dfrac{16}{81}`, 60)}</Pt>
      </Fx>
      {/* L3-L4: the one-red state */}
      <Boxes xa={1330} xb={1620} y={230} s={0.5} a={S1A} b={S1B} start={w(2, 'down to')} end={L5}
        glowA={[[1, w(2, 'gives a blue'), L5], [2, w(2, 'gives a blue'), L5]]} glowB={[[0, w(2, 'a red', 0, 0, 0), L5], [1, w(2, 'a red', 0, 0, 0), L5]]} />
      <Fx x={1435} y={400} center start={w(2, 'two out of three')} end={L5}>{X(Z('2', '3'), 56)}</Fx>
      <Fx x={1725} y={400} center start={w(2, 'two out of three', 0, 12)} end={L5}>{X(Z('2', '3'), 56)}</Fx>
      <Fx x={1280} y={560} end={L5}><Pt at={L4}>{X(T`\dfrac{2}{3}\times\dfrac{2}{3}`, 56)}</Pt><Pt at={w(3, 'four', 0)}>{X(T`=\dfrac{4}{9}`, 56)}</Pt></Fx>
      {/* L5: add them up */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        <Brace start={L5 + 10} x={1075} y0={190} y1={680} />
      </svg>
      <Fx x={1130} y={250} start={L5}>
        <Pt at={w(4, 'nine plus')}>{X('9', 64)}</Pt><Pt at={w(4, 'plus sixteen')}>{X('+16', 64)}</Pt><Pt at={w(4, 'plus sixteen', 0, 0, 1)}>{X('+16', 64)}</Pt><Pt at={w(4, 'forty one')}>{X('=41', 64)}</Pt>
      </Fx>
      <Fx x={1130} y={410} start={L5}>
        <Pt at={w(4, 'over eighty', 0, -6)}>{X(Z('41', '81'), 64)}</Pt>
        <Pt at={w(5, 'ninth', 0, -14)}>{X(T`\times\dfrac{1}{9}`, 64)}</Pt>
        <Pt at={L7 + 4}>{X(T`=\dfrac{41}{729}`, 64, OK)}</Pt>
      </Fx>
      <ChoiceRow x={0} y={712} w={1920} size={48} start={L7} greenAt={end} />
      <Confetti x={1100} y={500} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};
const Brace: React.FC<{ start: number; x: number; y0: number; y1: number }> = ({ start, x, y0, y1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16);
  const m = (y0 + y1) / 2;
  return <path d={`M ${x - 22} ${y0} Q ${x} ${y0} ${x} ${y0 + 30} V ${m - 24} Q ${x} ${m} ${x + 24} ${m} Q ${x} ${m} ${x} ${m + 24} V ${y1 - 30} Q ${x} ${y1} ${x - 22} ${y1}`} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" opacity={p} />;
};

// ---------- solution 2: count the swap pairs ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L2, L3, L4, L5, L6, L7, L8] = [L(1), L(2), L(3), L(4), L(5), L(6), L(7)];
  const GX = [160, 590, 1020, 1450];
  return (
    <>
      {/* L1: one grid, all nine swaps */}
      <Grid x={760} y={250} a={S3A} b={S3B} mode={kindOf(S3A, S3B)} modeAt={w(0, 'three times')} end={L2} />
      <Fx x={960} y={560} center end={L2} size={72}>
        <Pt at={w(0, 'three times', 0)}>{X('3', 80)}</Pt><Pt at={w(0, 'times three', 0)}>{X(T`\times 3`, 80)}</Pt><Pt at={w(0, 'nine equally', 0)}>{X(T`=9`, 80)}</Pt>
      </Fx>
      {/* L2-L3: four steps */}
      {GX.map((gx, k) => (
        <Grid key={k} x={gx} y={250} a={k === 3 ? S2A : S3A} b={k === 3 ? S2B : S3B} start={w(1, 'four steps', 0, k * 6) + (k ? 0 : 0)} end={L4}
          mode={(i, j) => (k === 0 ? 'work' : k === 3 ? (i === 2 && j === 0 ? 'work' : 'no') : 'plain')} modeAt={k === 0 || k === 3 ? w(2, k === 0 ? 'step one' : 'step four', 1) : INF} />
      ))}
      {GX.map((gx, k) => (
        <Fx key={k} x={gx + GW / 2} y={500} center start={w(1, 'four steps', 0, k * 6)} end={L4} size={52}>step {k + 1}</Fx>
      ))}
      <Fx x={960} y={620} center start={w(1, 'nine to')} end={L3} size={72}><Pt at={w(1, 'nine to')}>{X(T`9^4`, 80)}</Pt><Pt at={w(1, 'six thousand')}>{X(T`=6561`, 80)}</Pt></Fx>
      <Chip x={GX[0] + GW / 2} y={580} center start={w(2, 'all nine', 1)} end={L4} color={OK} size={52}>9 work</Chip>
      <Chip x={GX[3] + GW / 2} y={580} center start={w(2, 'only one', 1)} end={L4} color={OK} size={52}>1 works</Chip>
      <Fx x={(GX[1] + GX[2] + GW) / 2} y={150} center start={w(2, 'steps two')} end={L4} size={64}>{X(T`81`, 70, VIO)}<span style={{ color: VIO }}>pairs</span></Fx>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        <BracketLine start={w(2, 'steps two')} end={L4} x0={GX[1]} x1={GX[2] + GW} y={235} />
      </svg>
      {/* L4: up, then down */}
      <Grid x={200} y={250} a={S2A} b={S2B} mode={kindOf(S2A, S2B)} modeAt={w(3, 'one swap')} start={L4} end={L5} />
      <Arr x1={520} y1={400} x2={700} y2={400} start={w(3, 'then all')} end={L5} color={MET} />
      <Grid x={760} y={250} a={S3A} b={S3B} mode={kindOf(S3A, S3B)} modeAt={w(3, 'all nine')} start={w(3, 'then all', 0, -4)} end={L5} />
      <Fx x={200} y={560} start={L4} end={L5} size={52}><Pt at={w(3, 'one swap')}><span style={{ color: VIO }}>1 swap up</span></Pt></Fx>
      <Fx x={760} y={560} start={L4} end={L5} size={52}><Pt at={w(3, 'all nine')}><span style={{ color: AMB }}>9 swaps down</span></Pt></Fx>
      <Fx x={1200} y={330} start={L4} end={L5}><Pt at={w(3, 'one swap')}>{X('1', 72)}</Pt><Pt at={w(3, 'all nine')}>{X(T`\times 9`, 72)}</Pt><Pt at={w(3, 'nine pairs')}>{X(T`=9`, 72)}</Pt></Fx>
      {/* L5: stay twice, then down and up */}
      <Grid x={100} y={240} a={S2A} b={S2B} mode={(i, j) => (kindOf(S2A, S2B)(i, j) === 'stay' ? 'stay' : 'no')} modeAt={w(4, 'four staying')} start={L5} end={L6} />
      <Grid x={380} y={240} a={S2A} b={S2B} mode={(i, j) => (kindOf(S2A, S2B)(i, j) === 'stay' ? 'stay' : 'no')} modeAt={w(4, 'four staying')} start={L5} end={L6} />
      <Fx x={100} y={555} start={L5} end={L6}><Pt at={w(4, 'four staying')}>{X(T`4\times 4`, 72)}</Pt><Pt at={w(4, 'sixteen pairs')}>{X(T`=16`, 72)}</Pt></Fx>
      <Grid x={1000} y={240} a={S2A} b={S2B} mode={(i, j) => (kindOf(S2A, S2B)(i, j) === 'down' ? 'down' : 'no')} modeAt={w(4, 'down then')} start={L5} end={L6} />
      <Grid x={1280} y={240} a={S1A} b={S1B} mode={(i, j) => (kindOf(S1A, S1B)(i, j) === 'up' ? 'up' : 'no')} modeAt={w(4, 'up four') } start={L5} end={L6} />
      <Fx x={1000} y={555} start={L5} end={L6}><Pt at={w(4, 'four times')}>{X(T`4\times 4`, 72)}</Pt><Pt at={w(4, 'sixteen more')}>{X(T`=16`, 72)}</Pt></Fx>
      <Fx x={380} y={165} center start={L5} end={L6} size={52} color={MET}>stay, stay</Fx>
      <Fx x={1200} y={165} center start={wf(scene, 4, 'down then')} end={L6} size={52} color={MET}>down, then up</Fx>
      {/* L6: multiply the steps */}
      {[['9', 'step 1', 360, 0], [T`\times 41`, 'steps 2 and 3', 720, 1], [T`\times 1`, 'step 4', 1080, 2]].map(([tex, tag, cx, k], i) => {
        const at0 = [w(5, 'nine times'), w(5, 'forty one'), w(5, 'one is', 0)][k as number];
        return (
          <div key={i}>
            <Fx x={cx as number} y={230} center start={L6} end={L7}><Pt at={at0}>{X(tex as string, 84)}</Pt></Fx>
            <Fx x={cx as number} y={340} center start={L6} end={L7} size={48} color={C.muted}><Pt at={at0}>{tag as string}</Pt></Fx>
          </div>
        );
      })}
      <Fx x={1260} y={230} start={L6} end={L7}><Pt at={w(5, 'three hundred')}>{X(T`=369`, 84)}</Pt></Fx>
      <Fx x={960} y={470} center start={L6} end={L7}><Pt at={w(5, 'out of')}>{X(Z('369', '6561'), 84)}</Pt></Fx>
      {/* L7: divide by nine */}
      <Fx x={600} y={420} center start={L7} end={L8}><Pt at={L7 + 2}>{X(Z('369', '6561'), 84)}</Pt></Fx>
      <Arr x1={780} y1={480} x2={1000} y2={480} start={w(6, 'divide')} end={L8} color={MET} />
      <Fx x={890} y={350} center start={w(6, 'divide')} end={L8}>{X(T`\div 9`, 64)}</Fx>
      <Fx x={1260} y={420} center start={L7} end={L8}><Pt at={w(6, 'forty one')}>{X(Z('41', '729'), 84, OK)}</Pt></Fx>
      {/* L8 */}
      <Chip x={960} y={400} center start={L8 + 10} color={VIO} size={56}>equally likely swaps → count whole numbers</Chip>
      <ChoiceRow x={0} y={712} w={1920} size={48} start={L7} greenAt={L7} pulses={[INF, INF, INF, w(6, 'forty one')]} />
    </>
  );
};

// ---------- traps ----------
const Swapper: React.FC<{ c: string; label: string; border?: string; glow?: boolean }> = ({ c, label, border = GRN, glow = false }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16, background: '#fff', border: `5px solid ${border}`, borderRadius: 26, padding: '10px 24px', boxShadow: glow ? `0 0 28px ${OK}` : 'none' }}>
    <svg width={150} height={64}><circle cx={32} cy={32} r={26} fill={fillOf(c)} /><circle cx={118} cy={32} r={26} fill={fillOf(c)} /><path d="M62 24 H88 M80 16 L90 24 L80 32 M88 40 H62 M70 32 L60 40 L70 48" stroke={C.ink} strokeWidth={5} fill="none" /></svg>
    {label}
  </span>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L2, L3, L4, L5, L6, L7] = [L(1), L(2), L(3), L(4), L(5), L(6)];
  const redAt = { 0: w(0, 'twenty five'), 1: w(1, 'twenty nine'), 2: w(4, 'thirty two'), 4: w(5, 'fifty') };
  const RY = (k: number) => 172 + k * 165;
  const rows = (start: number, end: number, faded: number, strikeAt: number) => (
    <>
      {[T`2\to3\to2`, T`2\to2\to2`, T`2\to1\to2`].map((t, k) => (
        <Fx key={k} x={110} y={RY(k)} start={start} end={end} style={{ opacity: faded === k ? 0.35 : 1 }}>
          {X(T`${t}:\ ${[Z('9', '81'), Z('16', '81'), Z('16', '81')][k]}`, 60)}
        </Fx>
      ))}
      <Strike x={100} y={RY(faded) + 66} w={560} start={strikeAt} end={end} />
    </>
  );
  return (
    <>
      {/* L1: 25/729 leaves out a 16 */}
      <Card x={60} y={150} w={1800} h={540} start={0} end={L2} />
      {rows(4, L2, 2, w(0, 'one of'))}
      <Fx x={900} y={290} start={w(0, 'nine plus')} end={L2} color={RED}><Pt at={w(0, 'nine plus')}>{X(T`9+16`, 72, RED)}</Pt><Pt at={w(0, 'is twenty')}>{X(T`=25`, 72, RED)}</Pt></Fx>
      {/* L2-L4: 29/729 only counts red for red */}
      <Card x={60} y={150} w={1800} h={540} start={L2} end={L5} />
      <Fx x={110} y={200} start={L2} end={L5}><Pt at={w(1, 'only red')}><Swapper c="R" label="red for red" /></Pt></Fx>
      <Fx x={110} y={350} start={L2} end={L4}><Pt at={w(1, 'only red')} style={{ opacity: 0.5 }}><Swapper c="B" label="blue for blue" border="#cfd4e2" /></Pt></Fx>
      <Fx x={110} y={350} start={L4} end={L5}><Swapper c="B" label="blue for blue" border={OK} glow /></Fx>
      <Fx x={900} y={190} start={L3} end={L4}><Pt at={w(2, 'two ninths')}>{X(Z('2', '9'), 72, RED)}</Pt></Fx>
      <Fx x={900} y={375} start={L3} end={L4}><Pt at={w(2, 'squared')}>{X(T`\left(\dfrac{2}{9}\right)^2`, 72, RED)}</Pt><Pt at={w(2, 'four over')}>{X(T`=\dfrac{4}{81}`, 72, RED)}</Pt></Fx>
      <Fx x={900} y={250} start={L4} end={L5}><Pt at={w(3, 'nine plus')}>{X('9', 72, RED)}</Pt><Pt at={w(3, 'plus four')}>{X('+4', 72, RED)}</Pt><Pt at={w(3, 'plus sixteen')}>{X('+16', 72, RED)}</Pt><Pt at={w(3, 'twenty nine')}>{X('=29', 72, RED)}</Pt></Fx>
      {/* L5: 32/729 forgets the trip up */}
      <Card x={60} y={150} w={1800} h={540} start={L5} end={L6} />
      {rows(L5, L6, 0, w(4, 'trip up'))}
      <Fx x={900} y={290} start={L5} end={L6} color={RED}><Pt at={w(4, 'sixteen')}>{X(T`16+16`, 72, RED)}</Pt><Pt at={w(4, 'sixteen', 0, 12)}>{X(T`=32`, 72, RED)}</Pt></Fx>
      <Pair cx={1650} y={250} a="RRR" b="BBB" r={24} start={w(4, 'all red')} end={L6} ring={OK} />
      <Fx x={1650} y={370} center start={w(4, 'all red')} end={L6} size={52} color={OK}>after step 2</Fx>
      {/* L6-L7: 50/729 treats staying as 5/9 */}
      <Card x={60} y={150} w={1800} h={540} start={L6} />
      <Win from={L6} to={L7}>
        <Fx x={130} y={200} size={72}><Pt at={w(5, 'staying is')}><span style={{ color: RED, fontSize: 52 }}>stay</span></Pt><Pt at={w(5, 'one minus')}>{X(T`=1-\dfrac{4}{9}`, 72, RED)}</Pt></Fx>
        <Fx x={130} y={440} size={72}><Pt at={w(5, 'five ninths')}><span style={{ color: RED, fontSize: 52 }}>stay</span></Pt><Pt at={w(5, 'five ninths')}>{X(T`=\dfrac{5}{9}`, 72, RED)}</Pt></Fx>
        <Strike x={110} y={520} w={380} start={w(5, 'forgetting')} />
        <Fx x={800} y={215}><Pt at={w(5, 'forgetting')}>
          <svg width={620} height={220} viewBox="0 0 620 220">
            <circle cx={90} cy={110} r={58} fill="#fff" stroke="#cfd4e2" strokeWidth={6} /><text x={90} y={132} textAnchor="middle" fontSize={64} fontWeight={900} fill={MET}>3</text>
            <circle cx={310} cy={110} r={58} fill={GRN} /><text x={310} y={132} textAnchor="middle" fontSize={64} fontWeight={900} fill="#fff">2</text>
            <circle cx={530} cy={110} r={58} fill="#fff" stroke="#cfd4e2" strokeWidth={6} /><text x={530} y={132} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>1</text>
            <path d="M 235 110 H 160 M 175 94 L 158 110 L 175 126" stroke="#cfd4e2" strokeWidth={8} fill="none" strokeDasharray="14 10" strokeLinecap="round" />
            <path d="M 385 110 H 460 M 445 94 L 462 110 L 445 126" stroke={MET} strokeWidth={8} fill="none" strokeLinecap="round" />
          </svg></Pt></Fx>
      </Win>
      <Win from={L7} to={INF}>
        <Fx x={130} y={200} size={72}><Pt at={w(6, 'five ninths')}>{X(T`\left(\dfrac{5}{9}\right)^2`, 72, RED)}</Pt><Pt at={w(6, 'twenty five')}>{X(T`=\dfrac{25}{81}`, 72, RED)}</Pt></Fx>
        <Fx x={130} y={450} size={72}><Pt at={w(6, 'nine plus')}>{X('9', 72, RED)}</Pt><Pt at={w(6, 'plus twenty')}>{X('+25', 72, RED)}</Pt><Pt at={w(6, 'plus sixteen')}>{X('+16', 72, RED)}</Pt><Pt at={w(6, 'is fifty')}>{X('=50', 72, RED)}</Pt></Fx>
      </Win>
      <ChoiceRow x={0} y={712} w={1920} size={48} redAt={redAt} greenAt={0} noOk />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Boxes xa={400} xb={1130} y={260} s={1} a="RR" b="BB" labelSize={56} glowA={[[0, wf(scene, 0, 'two red'), INF], [1, wf(scene, 0, 'two red'), INF]]} glowB={[[0, wf(scene, 0, 'two blue'), INF], [1, wf(scene, 0, 'two blue'), INF]]} />
    <Chip x={960} y={660} center start={wf(scene, 1, 'four steps')} color={VIO} soft size={56}>4 swaps · chance Box A is all red?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <Boxes xa={150} xb={560} y={300} s={0.9} a="RR" b="BB" labelSize={48} />
    <Chip x={150} y={640} start={0} color={VIO} soft size={56}>4 swaps · chance Box A is all red?</Chip>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L2, L3, L4, L5] = [L(1), L(2), L(3), L(4)];
  const end = lineEnd(scene, 4);
  const xs = [520, 980, 1440];
  const sts = [{ k: 2, a: 'RR', b: 'BB' }, { k: 1, a: 'RB', b: 'RB' }, { k: 0, a: 'BB', b: 'RR' }];
  return (
    <>
      <StateStrip lit={[w(0, 'step one'), w(0, 'leaves one'), INF]} xs={xs} states={sts} pr={18} label={false} end={L3} />
      <StripArrow i={0} dir="down" start={w(0, 'always')} end={L3} xs={xs} tag="for sure" />
      <StripArrow i={0} dir="up" start={w(0, 'climb')} end={L3} xs={xs} tex={Z('1', '4')} texAt={w(0, 'one fourth')} />
      <Win from={0} to={L2}>
        <Fx x={960} y={600} center>
          <Pt at={w(0, 'one half')}>{X(T`\dfrac{1}{2}\times\dfrac{1}{2}`, 64)}</Pt><Pt at={w(0, 'one fourth')}>{X(T`=\dfrac{1}{4}`, 64)}</Pt>
        </Fx>
      </Win>
      <StripArrow i={1} dir="down" start={w(1, 'dropping')} end={L3} xs={xs} tex={Z('1', '4')} texAt={w(1, 'one fourth')} />
      <StripLoop i={1} start={w(1, 'staying')} end={L3} xs={xs} tex={Z('1', '2')} texAt={w(1, 'one half')} />
      <Win from={L2} to={L3}>
        <Fx x={960} y={600} center><Pt at={w(1, 'staying')}>{X(T`1-\dfrac{1}{4}-\dfrac{1}{4}`, 64)}</Pt><Pt at={w(1, 'one half')}>{X(T`=\dfrac{1}{2}`, 64)}</Pt></Fx>
      </Win>
      <Win from={L3} to={L4}>
        <Fx x={420} y={180}><Pt at={w(2, 'up and')}>{X(T`1\to2\to1:`, 56)}</Pt><Pt at={w(2, 'one fourth')}>{X(Z('1', '4'), 60)}</Pt></Fx>
        <Fx x={420} y={370}><Pt at={w(2, 'stay twice')}>{X(T`1\to1\to1:`, 56)}</Pt><Pt at={w(2, 'one half')}>{X(T`\dfrac{1}{2}\times\dfrac{1}{2}`, 60)}</Pt><Pt at={w(2, 'one fourth', 0, 0, 1)}>{X(T`=\dfrac{1}{4}`, 60)}</Pt></Fx>
        <Fx x={420} y={560}><Pt at={w(2, 'down and')}>{X(T`1\to0\to1:`, 56)}</Pt><Pt at={w(2, 'one fourth', 0, 0, 2)}>{X(Z('1', '4'), 60)}</Pt></Fx>
      </Win>
      <Win from={L4} to={INF}>
        <Fx x={960} y={230} center><Pt at={w(3, 'so the')}>{X(T`\dfrac{1}{4}+\dfrac{1}{4}+\dfrac{1}{4}`, 60)}</Pt><Pt at={w(3, 'three fourths')}>{X(T`=\dfrac{3}{4}`, 64)}</Pt></Fx>
        <Fx x={960} y={470} center><Pt at={w(3, 'times the')}>{X(T`\dfrac{3}{4}\times\dfrac{1}{4}`, 64)}</Pt><Pt at={L5 + 2}>{X(T`=\dfrac{3}{16}`, 64, OK)}</Pt></Fx>
      </Win>
      <Confetti x={1500} y={470} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <StateStrip lit={[w(0, 'step by', 0, -40), w(0, 'step by', 0, -20), w(0, 'step by'), INF]} start={w(0, 'track')} end={L2} />
      <Fx x={960} y={620} center start={w(0, 'one number')} end={L2} size={72}>Track ONE number</Fx>
      <Timeline5 y={250} vals={['3', '2', '?', '2', '3']} at={[0, 0, 0, 0, 0]} start={L2 - 4} end={L3 + 400} labelAt={L2} />
      <Padlock x={410} y={350} start={w(1, 'first')} />
      <Padlock x={1430} y={350} start={w(1, 'last')} />
      <Chip x={960} y={620} center start={w(1, 'add every')} color={GRN} size={62}>add every path</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Try it tonight with 2 cups and 6 coins!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-state': SolState,
  'sol1-ends': SolEnds,
  'sol1-routes': SolRoutes,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two boxes with swap arrows and a ×4. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Back to', <span key="u" style={{ color: RED }}>the Start?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 560 }}>
      <Boxes xa={0} xb={350} y={215} s={0.75} a="RRR" b="BBB" labels={false} start={-20} />
      <svg width={680} height={560} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M 150 195 C 190 70, 470 70, 510 195" stroke={VIO} strokeWidth={14} fill="none" strokeLinecap="round" />
        <polygon points="510,212 486,176 534,180" fill={VIO} />
        <path d="M 510 375 C 470 500, 190 500, 150 375" stroke={VIO} strokeWidth={14} fill="none" strokeLinecap="round" />
        <polygon points="150,358 126,394 174,390" fill={VIO} />
      </svg>
      <div style={{ position: 'absolute', left: 330, top: 60, transform: 'translateX(-50%)', background: AMB, color: '#fff', borderRadius: 999, padding: '2px 34px', fontSize: 80, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>×4</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
