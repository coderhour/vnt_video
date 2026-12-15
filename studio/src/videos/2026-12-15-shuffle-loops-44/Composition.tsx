import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-shuffle-loops-44';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth occurrence of spoken word `tok` (lowercase, hyphenated like "forty-four") in line i. */
const wd = (s: Scene, i: number, tok: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === tok && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
void gc;
const W = (t: string) => <span>{t}</span>;

// ---------- the shuffle itself (computed, deterministic) ----------
const dest = (p: number, n: number) => (2 * p) % (n + 1);
const loopsOf = (n: number) => {
  const seen = new Set<number>();
  const out: number[][] = [];
  for (let s = 1; s <= n; s++) {
    if (seen.has(s)) continue;
    const c: number[] = [];
    let p = s;
    while (!seen.has(p)) { seen.add(p); c.push(p); p = dest(p, n); }
    out.push(c);
  }
  return out;
};
const LOOPS44 = loopsOf(44); // [12, 4, 6, 12, 4, 2, 4]
const LCOL = ['#3c83f6', '#f59f0a', '#ec4899', '#7b61ff', '#14b8a6', '#ea580c', '#84cc16'];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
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
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Big: React.FC<{ x: number; y: number; start: number; size: number; color?: string; children: React.ReactNode }> = ({ x, y, start, size, color = OK, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${Math.min(1.1, pop(f, start))})`, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1 }}>{children}</div>;
};

// ---------- question card, choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[] }> = ({ x = 60, y = 125, w, sz = 48, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => (m[i] === undefined ? INF : m[i]);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.32, ...fadeUp(f, 0, 8) }}>
      {mk(g(0), 'A deck of 44 cards is in positions 1 to 44 from the top.')} A shuffle cuts it into {mk(g(1), 'the top 22 cards and the bottom 22 cards and interleaves them')}, so the new order from the top is {mk(g(2), 'old card 23, old card 1, old card 24, old card 2')}, and so on, {mk(g(3), 'ending with old card 44, old card 22. The same shuffle is done over and over.')} Following where the card in each position goes splits the 44 positions into separate {mk(g(4), 'closed loops. How many loops are there?')}
    </div>
  );
};
const CH: [string, string][] = [['A', '2'], ['B', '6'], ['C', '7'], ['D', '8'], ['E', '12']];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 54, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{l}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Pause card countdown, compact: ring + number + label in one row. */
const MiniCount: React.FC<{ scene: Scene; seconds: number; x: number; y: number }> = ({ scene, seconds, x, y }) => {
  const f = useCurrentFrame();
  const start = scene.frames - seconds * 30;
  const left = Math.max(0, Math.min(seconds, Math.ceil((scene.frames - f) / 30)));
  const p = Math.max(0, Math.min(1, (f - start) / (seconds * 30)));
  const R = 56;
  const circ = 2 * Math.PI * R;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 28, ...fadeUp(f, 0) }}>
      <svg width={150} height={150} viewBox="-75 -75 150 150">
        <circle r={R} fill={C.card} stroke={C.line} strokeWidth={14} />
        <circle r={R} fill="none" stroke={C.primary} strokeWidth={14} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * p} transform="rotate(-90)" opacity={ease(f, start - 10, 10)} />
        <text y={4} fontSize={64} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={C.ink}>{left}</text>
      </svg>
      <div style={{ fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>Pause &amp; try it<span style={{ color: C.primary }}>!</span></div>
      {Array.from({ length: seconds }, (_, i) => (
        <Sequence key={i} from={start + i * 30} durationInFrames={10} layout="none">
          <Audio src={TICK} volume={0.2} />
        </Sequence>
      ))}
    </div>
  );
};

// ---------- the deck (cards as bars) ----------
const GT = GRN; // top half
const GB = VIO; // bottom half
const Deck: React.FC<{ n: number; vertical?: boolean; x: number; y: number; pitch: number; bw: number; bh: number; split: number; shuf: number; gap: number; hl?: number; hlAt?: number; opacity?: number }> = ({
  n, vertical = false, x, y, pitch, bw, bh, split, shuf, gap, hl, hlAt = 0, opacity = 1,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
      {Array.from({ length: n }, (_, k) => {
        const p = k + 1;
        const top = p <= n / 2;
        const ni = dest(p, n) - 1;
        const pos = k * (1 - shuf) + ni * shuf;
        const dx = (top ? -1 : 1) * (gap / 2) * split * (1 - shuf);
        const lit = hl === p && f >= hlAt;
        return (
          <div key={p} style={{ position: 'absolute', left: vertical ? x - bw / 2 + dx : x + pos * pitch + dx, top: vertical ? y + pos * pitch : y, width: bw, height: bh, borderRadius: 3, background: top ? GT : GB, boxShadow: lit ? `0 0 0 4px ${AMB}, 0 0 18px ${AMB}` : 'none', zIndex: lit ? 5 : 0 }} />
        );
      })}
    </div>
  );
};

// ---------- the spot ring ----------
type Loop = { color: string; steps: [number, number][]; close?: number; fadeAt?: number };
const Ring: React.FC<{ n: number; cx: number; cy: number; R: number; r: number; loops?: Loop[]; fills?: Record<number, [string, number]>; halo?: [number, number, string?][]; dim?: number[]; labels?: boolean }> = ({
  n, cx, cy, R, r, loops = [], fills = {}, halo = [], dim = [], labels = true,
}) => {
  const f = useCurrentFrame();
  const sp = (2 * Math.PI * R) / n;
  const pos = (p: number): [number, number] => {
    const a = -Math.PI / 2 + (2 * Math.PI * (p - 1)) / n;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  };
  const fill: Record<number, [string, number]> = { ...fills };
  const arrows: { a: number; b: number; at: number; color: string; fadeAt?: number }[] = [];
  loops.forEach((lp) => {
    lp.steps.forEach(([p, t], i) => {
      fill[p] = [lp.color, t];
      if (i > 0) arrows.push({ a: lp.steps[i - 1][0], b: p, at: t, color: lp.color, fadeAt: lp.fadeAt });
    });
    if (lp.close !== undefined) arrows.push({ a: lp.steps[lp.steps.length - 1][0], b: lp.steps[0][0], at: lp.close, color: lp.color, fadeAt: lp.fadeAt });
  });
  const geom = (a: number, b: number) => {
    const P = pos(a), Q = pos(b);
    const dx = Q[0] - P[0], dy = Q[1] - P[1];
    const len = Math.hypot(dx, dy);
    const mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2;
    let c: [number, number];
    if (len < 3.3 * sp) {
      const ox = mx - cx, oy = my - cy;
      const ol = Math.hypot(ox, oy) || 1;
      c = [mx + (ox / ol) * 1.2 * sp, my + (oy / ol) * 1.2 * sp];
    } else {
      c = [mx + (-dy / len) * 0.12 * len, my + (dx / len) * 0.12 * len];
    }
    const un = (v: [number, number]): [number, number] => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
    const u = un([c[0] - P[0], c[1] - P[1]]);
    const v = un([c[0] - Q[0], c[1] - Q[1]]);
    const S: [number, number] = [P[0] + u[0] * (r + 2), P[1] + u[1] * (r + 2)];
    const tip: [number, number] = [Q[0] + v[0] * (r + 2), Q[1] + v[1] * (r + 2)];
    const E: [number, number] = [tip[0] + v[0] * 12, tip[1] + v[1] * 12];
    const nx = -v[1], ny = v[0];
    const h1 = [tip[0] + v[0] * 18 + nx * 9, tip[1] + v[1] * 18 + ny * 9];
    const h2 = [tip[0] + v[0] * 18 - nx * 9, tip[1] + v[1] * 18 - ny * 9];
    return { d: `M ${S[0]} ${S[1]} Q ${c[0]} ${c[1]} ${E[0]} ${E[1]}`, head: `${tip[0]},${tip[1]} ${h1[0]},${h1[1]} ${h2[0]},${h2[1]}` };
  };
  const fs = r; // number labels on the ring are labels only (the spoken spots also appear big beside the ring)
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {arrows.map((ar, i) => {
        if (f < ar.at) return null;
        const g = geom(ar.a, ar.b);
        const pr = ease(f, ar.at, 10);
        return (
          <g key={i} opacity={0.9 - (ar.fadeAt === undefined ? 0 : 0.6 * ease(f, ar.fadeAt, 12))}>
            <path d={g.d} fill="none" stroke={ar.color} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pr} />
            {pr > 0.85 && <polygon points={g.head} fill={ar.color} />}
          </g>
        );
      })}
      {Array.from({ length: n }, (_, k) => {
        const p = k + 1;
        const [x, y] = pos(p);
        const fl = fill[p];
        const on = fl && f >= fl[1];
        const sc = on ? Math.min(1.25, 0.8 + 0.2 * pop(f, fl[1]) + 0.0) : 1;
        return (
          <g key={p} opacity={dim.includes(p) ? 0.35 : 1} transform={`translate(${x} ${y}) scale(${sc})`}>
            <circle r={r} fill={on ? fl[0] : NEU} stroke={on ? fl[0] : '#cfd4e2'} strokeWidth={3} />
            {labels && <text fontSize={fs} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={on ? '#fff' : MET}>{p}</text>}
          </g>
        );
      })}
      {halo.map(([p, t, col], i) => {
        if (f < t || f > t + 40) return null;
        const [x, y] = pos(p);
        const k = (f - t) / 40;
        return <circle key={i} cx={x} cy={y} r={r + 6 + 12 * Math.sin(Math.PI * k)} fill="none" stroke={col ?? AMB} strokeWidth={6} opacity={1 - k * 0.5} />;
      })}
    </svg>
  );
};

/** One loop's trace row: numbers (each when spoken), a closing arrow and a size pill. */
const TraceRow: React.FC<{ x: number; y: number; items: [string, number][]; color: string; lead?: boolean; tail?: number; pill?: [string, number] }> = ({ x, y, items, color, lead = false, tail, pill }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', height: 64 }}>
      {items.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-flex', alignItems: 'center', opacity: ease(f, s, 6), transform: `scale(${s <= f ? Math.min(1.1, pop(f, s)) : 0.8})` }}>
          {(i > 0 || lead) && <span style={{ fontSize: 48, fontWeight: 800, color: MET, margin: '0 3px' }}>→</span>}
          <span style={{ fontSize: 52, fontWeight: 900, color }}>{t}</span>
        </span>
      ))}
      {tail !== undefined && <span style={{ fontSize: 56, fontWeight: 900, color, marginLeft: 10, opacity: ease(f, tail, 6) }}>↺</span>}
      {pill && (
        <span style={{ marginLeft: 20, background: color, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 48, fontWeight: 900, opacity: ease(f, pill[1], 6), transform: `scale(${pill[1] <= f ? Math.min(1.1, pop(f, pill[1])) : 0.8})` }}>{pill[0]}</span>
      )}
    </div>
  );
};

// ---------- intro ----------
const tri = (f: number, period: number) => {
  const c = (f % period) / period;
  return c < 0.5 ? c * 2 : 2 - c * 2;
};
const sm = (v: number) => v * v * (3 - 2 * v);
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = tri(Math.max(0, f - 20), 170);
  const split = sm(Math.min(1, t / 0.3));
  const shuf = sm(Math.max(0, Math.min(1, (t - 0.3) / 0.45)));
  const fifteenth = wd(scene, 0, 'fifteenth');
  const visits = wd(scene, 0, 'visits');
  const two = wd(scene, 0, 'two');
  const dotX = 1100 + 400 * sm(tri(Math.max(0, f - visits), 60));
  const D = 82;
  return (
    <>
      <Label x={430} y={118} start={wd(scene, 0, 'forty-four')} size={60} weight={900}>44 cards</Label>
      <Deck n={44} vertical x={430} y={190} pitch={10} bw={230} bh={8} split={split} shuf={shuf} gap={150} hl={15} hlAt={fifteenth} />
      <Chip x={430} y={650} center start={0} color={GRN} size={56}>Basil</Chip>
      {f >= fifteenth && (
        <div style={{ position: 'absolute', left: 1000 - D, top: 420 - D, width: 2 * D, height: 2 * D, borderRadius: '50%', background: '#fff', border: `8px solid ${AMB}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, fifteenth))})`, boxShadow: `0 0 24px ${AMB}` }}>15</div>
      )}
      {f >= visits && (
        <>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <g stroke={MET} strokeWidth={8} fill={MET} opacity={ease(f, visits, 10)}>
              <line x1={1115} y1={420} x2={1485} y2={420} />
              <polygon points="1100,420 1128,404 1128,436" />
              <polygon points="1500,420 1472,404 1472,436" />
            </g>
            <circle cx={dotX} cy={420} r={18} fill={AMB} opacity={ease(f, visits, 10)} />
          </svg>
          <div style={{ position: 'absolute', left: 1600 - D, top: 420 - D, width: 2 * D, height: 2 * D, borderRadius: '50%', background: '#fff', border: `8px dashed ${VIO}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: VIO, transform: `scale(${Math.min(1.1, pop(f, visits))})` }}>?</div>
        </>
      )}
      <Label x={1300} y={560} start={two} size={72} weight={900}>2 spots</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = ['two', 'six', 'seven', 'eight', 'twelve'].map((w) => wd(scene, 6, w, 0, -8));
  const sx = 960;
  const sy = 748;
  const splitP = ease(f, wd(scene, 2, 'top'), 24);
  const shufP = ease(f, wd(scene, 3, 'old'), 80);
  const col = (v: number) => (v > 22 ? VIO : GRN);
  const chips: [string, number][] = [['23', 'twenty-three'], ['1', 'one'], ['24', 'twenty-four'], ['2', 'two']].map(([t, w]) => [t, wd(scene, 3, w)] as [string, number]);
  return (
    <>
      <QCard w={1800} m={[at(scene, 1) + 8, wd(scene, 2, 'top'), wd(scene, 3, 'old'), wd(scene, 4, 'ends'), wd(scene, 5, 'follow')]} />
      <ChoiceRow x={60} y={690} size={54} pulses={pulses} />
      <Deck n={44} x={sx} y={sy} pitch={20} bw={14} bh={46} split={splitP} shuf={shufP} gap={40} opacity={ease(f, at(scene, 1) + 6, 10)} />
      <Label x={sx + 11 * 20 - 20} y={672} start={wd(scene, 2, 'twenty-two', 0)} end={at(scene, 3)} size={48} color={GRN}>top 22</Label>
      <Label x={sx + 33 * 20 + 20} y={672} start={wd(scene, 2, 'twenty-two', 1)} end={at(scene, 3)} size={48} color={VIO}>bottom 22</Label>
      {chips.map(([t, s], i) => (
        <Chip key={i} x={sx + 20 + i * 110} y={672} start={s} color={col(Number(t))} size={52}>{t}</Chip>
      ))}
      <Chip x={sx + 20 + 4 * 110} y={672} start={wd(scene, 3, 'so')} soft color={MET} size={52}>…</Chip>
      <Chip x={sx + 20 + 5 * 110} y={672} start={wd(scene, 4, 'forty-four')} color={VIO} size={52}>44</Chip>
      <Chip x={sx + 20 + 6 * 110} y={672} start={wd(scene, 4, 'twenty-two')} color={GRN} size={52}>22</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 500, cy = 470, R = 230, r = 38;
  const P = (k: number): [number, number] => {
    const a = -Math.PI / 2 + (2 * Math.PI * k) / 6;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  };
  const cyc = [0, 2, 5, 3];
  const t0 = wd(scene, 0, 'start');
  const t1 = wd(scene, 0, 'jump');
  const t2 = wd(scene, 0, 'keep');
  const t3 = wd(scene, 0, 'back');
  const times = [t1, t2, t2 + 22, t3];
  const arrow = (a: number, b: number, at0: number, key: number) => {
    const A = P(a), B = P(b);
    const dx = B[0] - A[0], dy = B[1] - A[1];
    const l = Math.hypot(dx, dy);
    const ux = dx / l, uy = dy / l;
    const x1 = A[0] + ux * (r + 4), y1 = A[1] + uy * (r + 4);
    const x2 = B[0] - ux * (r + 8), y2 = B[1] - uy * (r + 8);
    const pr = ease(f, at0, 12);
    return (
      <g key={key} opacity={pr}>
        <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * pr} y2={y1 + (y2 - y1) * pr} stroke={VIO} strokeWidth={7} strokeLinecap="round" />
        {pr > 0.9 && <polygon points={`${x2 + ux * 10},${y2 + uy * 10} ${x2 - ux * 14 - uy * 14},${y2 - uy * 14 + ux * 14} ${x2 - ux * 14 + uy * 14},${y2 - uy * 14 - ux * 14}`} fill={VIO} />}
      </g>
    );
  };
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {cyc.map((a, i) => arrow(a, cyc[(i + 1) % 4], times[i], i))}
        {Array.from({ length: 6 }, (_, k) => {
          const [x, y] = P(k);
          const inLoop = cyc.includes(k);
          const lit = k === 0 && f >= t0;
          return <circle key={k} cx={x} cy={y} r={r} fill={lit ? GRN : inLoop && f >= t0 ? '#fff' : NEU} stroke={lit ? GRN : inLoop && f >= t0 ? VIO : '#cfd4e2'} strokeWidth={5} />;
        })}
      </svg>
      <Label x={cx} y={128} start={t0} size={52} color={GRN}>start</Label>
      <Label x={1000} y={250} start={0} size={64} weight={900} center={false}>A loop is</Label>
      <Label x={1000} y={345} start={t0} size={56} center={false} color={GRN}>start at a spot</Label>
      <Label x={1000} y={430} start={t1} size={56} center={false} color={VIO}>follow its card</Label>
      <Label x={1000} y={515} start={wd(scene, 0, 'until')} size={56} center={false}>until you're back</Label>
    </>
  );
};

// ---------- pause 1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} />
    <ChoiceRow x={60} y={690} size={54} />
    <MiniCount scene={scene} seconds={5} x={1000} y={650} />
  </>
);

// ---------- solution 1: the rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w0 = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  return (
    <>
      <Label x={100} y={125} start={0} center={false} size={48} color={GRN}>top half: old → new</Label>
      <Label x={1000} y={125} start={at(scene, 1)} center={false} size={48} color={VIO}>bottom half: old → new</Label>
      <EqSplit x={100} y={215} parts={[[T`1 \to`, w0(0, 'one')], [T`2`, w0(0, 'two')]]} />
      <EqSplit x={100} y={295} parts={[[T`2 \to`, w0(0, 'two', 1)], [T`4`, w0(0, 'four')]]} />
      <Chip x={100} y={385} start={w0(0, 'top')} soft color={GRN} size={50}>top cards: × 2</Chip>
      <EqSplit x={1000} y={215} parts={[[T`23 \to`, w0(1, 'twenty-three')], [T`1`, w0(1, 'one')]]} />
      <EqSplit x={1000} y={295} parts={[[T`24 \to`, w0(1, 'twenty-four')], [T`3`, w0(1, 'three')]]} />
      <EqSplit x={1000} y={395} parts={[[T`2 \times 23 =`, w0(2, 'double')], [T`46`, w0(2, 'forty-six')]]} />
      <EqSplit x={1000} y={475} parts={[[T`46 - 45 =`, w0(2, 'forty-six', 1)], [T`1`, w0(2, 'one')]]} lastColor={VIO} />
      <EqSplit x={100} y={585} parts={[[T`\text{top: } p \to 2p`, w0(3, 'so')]]} color={GRN} />
      <EqSplit x={1000} y={585} parts={[[T`\text{bottom: } p \to`, w0(3, 'bottom')], [T`2p`, w0(3, 'two')], [T`- 45`, w0(3, 'minus')]]} color={VIO} />
      {f >= at(scene, 4) && (
        <div style={{ position: 'absolute', left: 160, top: 690, width: 1600, height: 100, boxSizing: 'border-box', border: `6px solid ${VIO}`, background: '#fff', borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, at(scene, 4), 10), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <span style={{ opacity: ease(f, w0(4, 'double'), 8) }}>double the spot,</span>
          <span style={{ opacity: ease(f, w0(4, 'then'), 8), color: GRN }}>then take the remainder</span>
          <span style={{ opacity: ease(f, w0(4, 'forty-five'), 8), color: VIO }}>÷ 45</span>
        </div>
      )}
    </>
  );
};

// ---------- solution 1: trace ----------
const RC = { n: 44, cx: 560, cy: 470, R: 315, r: 21 };
const Trace: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const loop1: [number, number][] = [
    [1, w(0, 'one', 1)], [2, w(0, 'two')], [4, w(0, 'four')], [8, w(0, 'eight')], [16, w(0, 'sixteen')], [32, w(0, 'thirty-two')],
    [19, w(1, 'nineteen')], [38, w(2, 'thirty-eight')], [31, w(2, 'thirty-one')], [17, w(2, 'seventeen')], [34, w(2, 'thirty-four')], [23, w(2, 'twenty-three')],
  ];
  const loop2: [number, number][] = [[3, w(4, 'three')], [6, w(4, 'six')], [12, w(4, 'twelve')], [24, w(4, 'twenty-four')]];
  const loop3: [number, number][] = [[5, w(5, 'five', 1)], [10, w(5, 'ten')], [20, w(5, 'twenty')], [40, w(5, 'forty')], [35, w(5, 'thirty-five')], [25, w(5, 'twenty-five')]];
  const b4 = w(6, 'gives');
  const loop4: [number, number][] = LOOPS44[3].map((p, k) => [p, b4 + k * 5] as [number, number]);
  const loop5: [number, number][] = [[9, w(6, 'nine', 1)], [18, w(6, 'eighteen')], [36, w(6, 'thirty-six')], [27, w(6, 'twenty-seven')]];
  const loop6: [number, number][] = [[15, w(7, 'fifteen')], [30, w(7, 'thirty')]];
  const loop7: [number, number][] = [[21, w(8, 'twenty-one')], [42, w(8, 'forty-two')], [39, w(8, 'thirty-nine')], [33, w(8, 'thirty-three')]];
  const loops: Loop[] = [
    { color: LCOL[0], steps: loop1, close: w(2, 'back'), fadeAt: loop2[0][1] },
    { color: LCOL[1], steps: loop2, close: w(4, 'three', 1), fadeAt: loop3[0][1] },
    { color: LCOL[2], steps: loop3, close: w(5, 'loop'), fadeAt: loop4[0][1] },
    { color: LCOL[3], steps: loop4, close: b4 + 60, fadeAt: loop5[0][1] },
    { color: LCOL[4], steps: loop5, close: w(6, 'twenty-seven', 0, 26), fadeAt: loop6[0][1] },
    { color: LCOL[5], steps: loop6, close: w(7, 'back'), fadeAt: loop7[0][1] },
    { color: LCOL[6], steps: loop7, close: w(8, 'another') },
  ];
  const txt = (s: [number, number][]) => s.map(([p, t]) => [String(p), t] as [string, number]);
  const X = 980;
  const RY = (k: number) => 125 + k * 74;
  const L11 = at(scene, 10);
  const end = lineEnd(scene, 10);
  const cardOn = ease(f, 0, 12);
  const sumT: [string, number, number][] = [
    ['12', w(9, 'twelve'), 0], ['4', w(9, 'four'), 1], ['6', w(9, 'six'), 2], ['12', w(9, 'twelve', 1), 3], ['4', w(9, 'four', 1), 4], ['2', w(9, 'two'), 5], ['4', w(9, 'four', 2), 6],
  ];
  const fade = 1 - ease(f, L11 - 2, 8);
  return (
    <>
      <Ring {...RC} loops={loops} halo={[[3, w(3, 'three'), AMB]]} />
      {/* pinned rule + side calculations, in the ring's centre */}
      <div style={{ position: 'absolute', left: 340, top: 300, width: 440, height: 330, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 28, opacity: cardOn, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.25, paddingTop: 10 }}>
        <div>double, then</div>
        <div style={{ color: VIO }}>remainder ÷ 45</div>
      </div>
      <EqSplit x={560} y={450} center end={at(scene, 2)} parts={[[T`2 \times 32 =`, w(1, 'thirty-two')], [T`64`, w(1, 'sixty-four')]]} size={56} />
      <EqSplit x={560} y={530} center end={at(scene, 2)} parts={[[T`64 - 45 =`, w(1, 'take')], [T`19`, w(1, 'nineteen')]]} size={56} />
      <EqSplit x={560} y={450} center end={at(scene, 5)} parts={[[T`2 \times 24 =`, w(4, 'twenty-four')], [T`48`, w(4, 'forty-eight')]]} size={56} />
      <EqSplit x={560} y={530} center end={at(scene, 5)} parts={[[T`48 - 45 =`, w(4, 'minus')], [T`3`, w(4, 'three', 1)]]} size={56} />
      {/* trace panel */}
      <div style={{ position: 'absolute', inset: 0, opacity: fade }}>
        <TraceRow x={X} y={RY(0)} color={LCOL[0]} items={txt(loop1.slice(0, 8))} />
        <TraceRow x={X} y={RY(1)} color={LCOL[0]} lead items={txt(loop1.slice(8))} tail={w(2, 'back')} pill={['12 spots', w(3, 'twelve')]} />
        <TraceRow x={X} y={RY(2)} color={LCOL[1]} items={txt(loop2)} tail={w(4, 'three', 1)} pill={['4 spots', w(4, 'four')]} />
        <TraceRow x={X} y={RY(3)} color={LCOL[2]} items={txt(loop3)} tail={w(5, 'loop')} pill={['6 spots', w(5, 'six')]} />
        <TraceRow x={X} y={RY(4)} color={LCOL[3]} items={[['7', w(6, 'seven')]]} pill={['12 spots', w(6, 'twelve')]} />
        <TraceRow x={X} y={RY(5)} color={LCOL[4]} items={txt(loop5)} tail={w(6, 'twenty-seven', 0, 26)} />
        <TraceRow x={X} y={RY(6)} color={LCOL[5]} items={[['15', w(7, 'fifteen')], ['30', w(7, 'thirty')]]} tail={w(7, 'back')} pill={['2 spots', w(7, 'two')]} />
        <TraceRow x={X} y={RY(7)} color={LCOL[6]} items={txt(loop7)} tail={w(8, 'another')} pill={['4 spots', w(8, 'four')]} />
        <div style={{ position: 'absolute', left: X, top: RY(8) + 6, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900 }}>
          {sumT.map(([t, s, k]) => (
            <span key={k} style={{ display: 'inline-flex', gap: 14, opacity: ease(f, s, 6), color: LCOL[k] }}>{k > 0 && <span style={{ color: C.ink }}>+</span>}{t}</span>
          ))}
          <span style={{ opacity: ease(f, w(9, 'forty-four'), 6), color: C.ink }}>= 44</span>
        </div>
      </div>
      {/* L11 */}
      {f >= L11 && (
        <>
          {LCOL.map((c, k) => (
            <div key={k} style={{ position: 'absolute', left: X + 40 + k * 118, top: 200, width: 96, height: 96, borderRadius: '50%', background: c, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L11 + k * 2, 4), transform: `scale(${f >= L11 + k * 2 ? Math.min(1.1, pop(f, L11 + k * 2)) : 0})` }}>{k + 1}</div>
          ))}
          <Big x={X + 440} y={340} start={L11 + 12} size={150}>7 loops</Big>
          <ChoiceRow x={X - 20} y={560} size={54} start={L11 + 4} greenAt={end} />
          <Confetti x={X + 440} y={420} start={end} seed={7} />
          <Chime start={end} />
        </>
      )}
    </>
  );
};

// ---------- solution 2: groups ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const RY = (k: number) => 275 + k * 84;
  const cell = (x: number, k: number, s: number, text: React.ReactNode, color: string = C.ink) => (
    <div style={{ position: 'absolute', left: x, top: RY(k), fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', color, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}>{text}</div>
  );
  const dots = (k: number, s: number, cols: number[]) => cols.map((c, j) => (
    <div key={j} style={{ position: 'absolute', left: 1700 + j * 52, top: RY(k) + 12, width: 40, height: 40, borderRadius: '50%', background: LCOL[c], opacity: ease(f, s, 8), transform: `scale(${f >= s ? Math.min(1.1, pop(f, s)) : 0})` }} />
  ));
  return (
    <>
      {dots(0, w(3, 'two'), [0, 3])}
      {dots(1, w(4, 'two'), [1, 6])}
      {dots(2, w(5, 'one'), [2])}
      {dots(3, w(5, 'one', 1), [4])}
      {dots(4, w(5, 'one', 2), [5])}
      <EqSplit x={100} y={118} parts={[[T`45 =`, w(0, 'forty-five')], [T`3`, w(0, 'three')], [T`\times 3`, w(0, 'three', 1)], [T`\times 5`, w(0, 'five')]]} />
      <Label x={700} y={128} start={w(0, 'doubling')} center={false} size={48} color={MET}>doubling never adds or removes a 3 or a 5</Label>
      {/* L2 example */}
      <Label x={100} y={215} start={w(1, 'share')} end={L3} center={false} size={50}>same common factor with 45</Label>
      <EqSplit x={100} y={295} end={L3} parts={[[T`3 \to 6 \to 12 \to 24`, w(1, 'common')]]} color={GRN} />
      <Label x={800} y={300} start={w(1, 'factor')} end={L3} center={false} size={48} color={GRN}>all multiples of 3, not 9 or 5</Label>
      {/* L3 */}
      <Chip x={100} y={225} start={w(2, 'group')} end={L4} soft color={GRN} size={52}>one group</Chip>
      <Chip x={470} y={225} start={w(2, 'same')} end={L4} soft color={VIO} size={52}>same loop length</Chip>
      <Chip x={1010} y={225} start={w(2, 'trace')} end={L4} soft color={AMB} size={52}>trace one, divide</Chip>
      {/* table */}
      <Label x={100} y={205} start={L4} center={false} size={48} color={MET}>group</Label>
      <Label x={700} y={205} start={L4} center={false} size={48} color={MET}>spots</Label>
      <Label x={900} y={205} start={L4} center={false} size={48} color={MET}>one loop</Label>
      <Label x={1180} y={205} start={L4} center={false} size={48} color={MET}>loops</Label>
      {cell(100, 0, w(3, 'no'), 'no common factor')}
      {cell(700, 0, w(3, 'twenty-four'), '24', GRN)}
      {cell(900, 0, w(3, 'twelve'), '12', VIO)}
      <div style={{ position: 'absolute', left: 1180, top: RY(0) - 6, opacity: ease(f, w(3, 'so'), 8) }}><EqSplit x={0} y={0} parts={[[T`24 \div 12 =`, w(3, 'so')], [T`2`, w(3, 'two')]]} size={56} lastColor={OK} /></div>
      {cell(100, 1, w(4, 'just'), 'shares 3')}
      {cell(700, 1, w(4, 'eight'), '8', GRN)}
      {cell(900, 1, w(4, 'four'), '4', VIO)}
      <EqSplit x={1180} y={RY(1) - 6} parts={[[T`8 \div 4 =`, w(4, 'so')], [T`2`, w(4, 'two')]]} size={56} lastColor={OK} />
      {cell(100, 2, w(5, 'only'), 'shares 5')}
      {cell(700, 2, w(5, 'six'), '6', GRN)}
      {cell(1180, 2, w(5, 'one'), '1 loop', OK)}
      {cell(100, 3, w(5, 'share', 1), 'shares 9')}
      {cell(700, 3, w(5, 'four'), '4', GRN)}
      {cell(1180, 3, w(5, 'one', 1), '1 loop', OK)}
      {cell(100, 4, w(5, 'fifteen'), '15 and 30')}
      {cell(700, 4, w(5, 'thirty'), '2', GRN)}
      {cell(1180, 4, w(5, 'one', 2), '1 loop', OK)}
      <EqSplit x={100} y={RY(5) + 6} parts={[[T`2`, w(6, 'two')], [T`+ 2`, w(6, 'two', 1)], [T`+ 1`, w(6, 'one')], [T`+ 1`, w(6, 'one', 1)], [T`+ 1`, w(6, 'one', 2)], [T`= 7`, w(6, 'seven')]]} lastColor={OK} />
      <Chip x={800} y={RY(5) + 6} start={w(7, 'big')} soft color={VIO} size={50}>big deck: group, don't trace it all</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const hdr = (l: string, v: string, s: number, e: number) => (
    <Chip x={100} y={150} start={s} end={e} color={RED} size={60}>{l} {v}</Chip>
  );
  const coprime = LOOPS44.flatMap((c, k) => c.filter((p) => gcd(p, 45) === 1).map((p) => [p, k] as [number, number]));
  const fills: Record<number, [string, number]> = {};
  coprime.forEach(([p, k]) => { fills[p] = [LCOL[k], w(0, 'share')]; });
  LOOPS44.forEach((c, k) => c.filter((p) => gcd(p, 45) !== 1).forEach((p) => { fills[p] = [LCOL[k], L1 + 6]; }));
  const others = LOOPS44.flat().filter((p) => gcd(p, 45) !== 1);
  const selfAt = w(2, 'doubles');
  const f = useCurrentFrame();
  return (
    <>
      <Card x={60} y={125} w={1800} h={670} start={0} end={at(scene, 4)} />
      <Card x={60} y={125} w={1800} h={670} start={at(scene, 4)} color={GRN} />
      {hdr('A', '2', w(0, 'two'), L1)}
      {hdr('B', '6', w(1, 'six'), L2)}
      {hdr('D', '8', w(2, 'eight'), L3)}
      {hdr('E', '12', w(3, 'twelve'), L4)}
      <Win from={0} to={L3}>
        <Ring n={44} cx={480} cy={480} R={270} r={19} fills={fills} halo={[...others.map((p) => [p, w(0, 'twenty'), AMB] as [number, number, string]), [15, w(1, 'fifteen'), RED], [30, w(1, 'thirty'), RED]]} />
      </Win>
      {/* A */}
      <Label x={900} y={290} start={w(0, 'share')} end={L1} center={false} size={64} weight={900}>2 loops</Label>
      <Label x={900} y={400} start={w(0, 'twenty')} end={L1} center={false} size={64} weight={900} color={RED}>+ 20 spots</Label>
      <Label x={900} y={500} start={w(0, 'twenty')} end={L1} center={false} size={50} color={MET}>they loop too</Label>
      {/* B */}
      <EqSplit x={900} y={290} end={L2} parts={[[T`7 - 1 = 6`, w(1, 'six')]]} size={70} />
      <Strike x={890} y={333} w={480} start={w(1, 'leaves')} end={L2} />
      <Label x={900} y={420} start={w(1, 'swap')} end={L2} center={false} size={64} weight={900} color={OK}>swaps count!</Label>
      <EqSplit x={900} y={510} end={L2} parts={[[T`15 \rightleftarrows 30`, w(1, 'fifteen')]]} size={64} color={LCOL[5]} />
      {/* D */}
      {f >= L2 && f < L3 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <circle cx={1450} cy={480} r={80} fill="#fff" stroke={MET} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, w(2, 'zero'), 10)} />
          <path d="M 1405 412 C 1380 330 1520 330 1495 412" fill="none" stroke={MET} strokeWidth={6} strokeLinecap="round" opacity={ease(f, selfAt, 8)} />
          <polygon points="1495,412 1482,386 1510,392" fill={MET} opacity={ease(f, selfAt, 8)} />
          <text x={1450} y={482} fontSize={84} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={MET} opacity={ease(f, w(2, 'zero'), 10)}>0</text>
        </svg>
      )}
      <EqSplit x={900} y={290} end={L3} parts={[[T`7 + 1 = 8`, w(2, 'adds')]]} size={70} />
      <Strike x={890} y={333} w={440} start={w(2, 'no')} end={L3} />
      <EqSplit x={900} y={560} end={L3} parts={[[T`0 \to 0`, selfAt]]} size={64} />
      <Label x={900} y={650} start={w(2, 'no')} end={L3} center={false} size={64} weight={900} color={RED}>no spot 0 here</Label>
      {/* E */}
      <Label x={100} y={290} start={w(3, 'twelve')} end={L4} center={false} size={64} weight={900}>12 loops?</Label>
      <Strike x={90} y={333} w={330} start={w(3, 'different')} end={L4} />
      <Label x={100} y={420} start={w(3, 'shuffles')} end={L4} center={false} size={56} color={GRN}>12 = shuffles until the deck is back</Label>
      {/* last line */}
      <Label x={100} y={150} start={at(scene, 4)} center={false} size={52} color={MET}>every loop length divides 12</Label>
      {[12, 4, 6, 2].map((v, k) => (
        <Chip key={k} x={100 + k * 260} y={250} start={w(4, 'divides', 0, 4 + k * 6)} soft color={[LCOL[0], LCOL[1], LCOL[2], LCOL[5]][k]} size={64}>{v} ✓</Chip>
      ))}
      <Label x={100} y={420} start={w(4, 'reset')} center={false} size={56}>12 shuffles: the deck is back</Label>
      <Big x={620} y={560} start={w(4, 'seven')} size={110}>still 7 loops</Big>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; m?: number[] }> = ({ w, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => (m[i] === undefined ? INF : m[i]);
  return (
    <div style={{ position: 'absolute', left: 60, top: 215, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 54, fontWeight: 700, lineHeight: 1.32, ...fadeUp(f, 0, 8) }}>
      {mk(g(0), 'A deck of 20 cards: top 10, bottom 10, same interleave.')} {mk(g(1), 'New order: old card 11, old card 1, old card 12, old card 2, and so on.')} {mk(g(2), 'How many loops?')}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const splitP = ease(f, w(0, 'cut'), 24);
  const sx = 200;
  const cs: [string, string, number][] = [['11', 'eleven', 0], ['1', 'one', 0], ['12', 'twelve', 0], ['2', 'two', 0]];
  return (
    <>
      <Chip x={60} y={125} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard w={1800} m={[at(scene, 0) + 10, at(scene, 1) + 4, w(1, 'how')]} />
      <Deck n={20} x={sx} y={560} pitch={30} bw={22} bh={70} split={splitP} shuf={ease(f, w(1, 'old'), 80)} gap={60} opacity={ease(f, w(0, 'take'), 10)} />
      <Label x={sx + 5 * 30} y={650} start={w(0, 'ten')} end={at(scene, 1)} size={52} color={GRN}>10</Label>
      <Label x={sx + 15 * 30 + 30} y={650} start={w(0, 'ten', 1)} end={at(scene, 1)} size={52} color={VIO}>10</Label>
      {cs.map(([t, word], i) => (
        <Chip key={i} x={sx + 740 + i * 120} y={575} start={w(1, word, word === 'one' ? 0 : 0)} color={t === '11' || t === '12' ? VIO : GRN} size={56}>{t}</Chip>
      ))}
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard w={1800} />
    <Deck n={20} x={200} y={560} pitch={30} bw={22} bh={70} split={0} shuf={1} gap={60} />
    <MiniCount scene={scene} seconds={5} x={1000} y={560} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const end = lineEnd(scene, 5);
  const la: [number, number][] = [[1, w(2, 'one')], [2, w(2, 'two')], [4, w(2, 'four')], [8, w(2, 'eight')], [16, w(2, 'sixteen')], [11, w(2, 'eleven')]];
  const lb: [number, number][] = [[3, w(3, 'three', 1)], [6, w(3, 'six', 1)], [12, w(3, 'twelve')]];
  const lc: [number, number][] = [[7, w(4, 'seven')], [14, w(4, 'fourteen')]];
  const loops: Loop[] = [
    { color: LCOL[0], steps: la, close: w(2, 'eleven', 0, 24) },
    { color: LCOL[1], steps: lb, close: w(3, 'twelve', 0, 24) },
    { color: LCOL[3], steps: lc, close: w(4, 'swap') },
  ];
  const fills: Record<number, [string, number]> = {};
  [5, 10, 20, 19, 17, 13].forEach((p) => { fills[p] = [LCOL[2], w(3, 'two')]; });
  [9, 18, 15].forEach((p) => { fills[p] = [LCOL[4], w(3, 'more')]; });
  const X = 1000;
  return (
    <>
      <Ring n={20} cx={520} cy={470} R={235} r={30} loops={loops} fills={fills} />
      <EqSplit x={X} y={150} end={at(scene, 1)} parts={[[T`2 \times 11 =`, w(0, 'eleven')], [T`22`, w(0, 'twenty-two')]]} size={56} />
      <EqSplit x={X} y={235} end={at(scene, 1)} parts={[[T`22 - 21 =`, w(0, 'minus')], [T`1`, w(0, 'one', 1)]]} size={56} lastColor={VIO} />
      <Label x={X} y={125} start={w(1, 'doubles')} center={false} size={52} color={VIO}>double, then remainder ÷ 21</Label>
      <EqSplit x={X} y={195} parts={[[T`21 =`, w(1, 'twenty-one')], [T`3 \times 7`, w(1, 'three')]]} />
      <Label x={X} y={280} start={w(2, 'twelve')} center={false} size={50}>12 spots, no common factor</Label>
      <TraceRow x={X} y={350} color={LCOL[0]} items={la.map(([p, t]) => [String(p), t] as [string, number])} tail={w(2, 'eleven', 0, 24)} />
      <Chip x={X} y={435} start={w(2, 'six')} end={at(scene, 3)} soft color={LCOL[0]} size={50}>6 spots a loop</Chip>
      <Label x={X} y={440} start={w(3, 'two')} center={false} size={52} color={OK}>2 loops</Label>
      <Label x={X} y={515} start={w(3, 'six')} center={false} size={48} color={LCOL[1]}>6 spots share a 3</Label>
      <TraceRow x={X} y={575} color={LCOL[1]} items={lb.map(([p, t]) => [String(p), t] as [string, number])} tail={w(3, 'twelve', 0, 24)} />
      <TraceRow x={X} y={650} color={LCOL[3]} items={[['7', w(4, 'seven')], ['14', w(4, 'fourteen')]]} tail={w(4, 'swap')} pill={['1 loop', w(4, 'one')]} />
      <EqSplit x={X} y={725} parts={[[T`2`, w(3, 'two')], [T`+ 2`, w(3, 'two', 1)], [T`+ 1`, w(4, 'one')], [T`= 5`, w(5, 'five')]]} size={60} lastColor={OK} />
      {f >= w(5, 'five') && (
        <>
          <div style={{ position: 'absolute', left: 520, top: 410, transform: `translateX(-50%) scale(${Math.min(1.1, pop(f, w(5, 'five')))})`, background: '#fff', borderRadius: 28, padding: '10px 24px', fontSize: 84, fontWeight: 900, color: OK, whiteSpace: 'nowrap', lineHeight: 1.1, boxShadow: '0 6px 24px rgba(30,40,80,0.12)' }}>5 loops</div>
          <Confetti x={520} y={470} start={end} seed={9} />
        </>
      )}
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L2 = at(scene, 1);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', opacity: 1 - ease(f, L2 + 380, 10) }}>
        {([['double', 'double', GRN, false], ['→', 'take', MET, false], ['remainder', 'remainder', VIO, false], ['→', 'count', MET, false], ['count loops by group', 'count', GRN, true]] as [string, string, string, boolean][]).map(([t, k, c, soft], i) => {
          const s0 = w(0, k);
          return <span key={i} style={{ opacity: ease(f, s0, 6), transform: `scale(${f >= s0 ? Math.min(1.1, pop(f, s0)) : 0.8})`, fontSize: 60, fontWeight: 900, padding: t === '→' ? 0 : '4px 28px', borderRadius: 999, background: soft || t === '→' ? '#fff' : c, color: soft || t === '→' ? c : '#fff', border: soft ? `4px solid ${c}` : 'none' }}>{t}</span>;
        })}
      </div>
      <SignOff start={at(scene, 1, 0.1)} text="Chase one card around its loop!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-trace': Trace,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the deck split in two halves zipping together, a card looping back. No answer, no choices.
export const Thumb: React.FC = () => {
  const bars = (n: number, x: number, y: number, pitch: number, cols: (i: number) => string, hl = -1) =>
    Array.from({ length: n }, (_, i) => <rect key={`${x}-${y}-${i}`} x={x} y={y + i * pitch} width={170} height={13} rx={4} fill={cols(i)} stroke={i === hl ? AMB : 'none'} strokeWidth={i === hl ? 6 : 0} />);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Round And', <span key="u" style={{ color: RED }}>Round?</span>]}>
      <svg width={660} height={560} viewBox="0 0 660 560" style={{ overflow: 'visible' }}>
        {bars(11, 20, 50, 19, () => GRN)}
        {bars(11, 20, 300, 19, () => VIO)}
        {bars(22, 400, 60, 21, (i) => (i % 2 === 0 ? VIO : GRN), 15)}
        <g fill="none" stroke={MET} strokeWidth={10} strokeLinecap="round">
          <path d="M 205 150 C 270 150 300 190 370 230" />
          <path d="M 205 400 C 270 400 300 350 370 310" />
        </g>
        <polygon points="388,240 358,232 372,212" fill={MET} transform="rotate(14 380 238)" />
        <polygon points="388,300 358,308 372,328" fill={MET} transform="rotate(-14 380 302)" />
        <path d="M 585 385 C 670 470 560 560 300 540 C 120 525 60 520 30 480" fill="none" stroke={AMB} strokeWidth={12} strokeLinecap="round" strokeDasharray="1 0" />
        <polygon points="14,462 52,472 30,508" fill={AMB} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
