import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-rae-pays-exactly';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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

const W = (t: string) => <span>{t}</span>;
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 22, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A run of tokens ("1, 4, 4") that each show when spoken. */
const Seq: React.FC<{ x: number; y: number; items: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, items, size = 52, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < items[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 6), transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, s))})` }}>{t}{i < items.length - 1 ? ',' : ''}</span>)}
    </div>
  );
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- coins ----------
type CK = 'q' | 'd' | 'n';
const COIN: Record<CK, { r: number; bg: string; bd: string; v: string }> = {
  q: { r: 84, bg: '#aebbd6', bd: '#7f90b3', v: '25' },
  d: { r: 56, bg: '#e6e9f0', bd: '#a9b0bf', v: '10' },
  n: { r: 70, bg: '#cdc1b2', bd: '#9c8e7c', v: '5' },
};
const CoinDisc: React.FC<{ k: CK; sc?: number; val?: boolean }> = ({ k, sc = 1, val = true }) => {
  const c = COIN[k];
  const d = c.r * 2 * sc;
  return (
    <div style={{ width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', background: c.bg, border: `${7 * sc}px solid ${c.bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: INK, boxShadow: '0 5px 14px rgba(30,40,80,0.2)' }}>
      {val ? c.v : ''}
    </div>
  );
};
/** A coin centred at (x, y); `vt` = frame its value shows (default: when it pops in). */
const Coin: React.FC<{ k: CK; x: number; y: number; start: number; sc?: number; vt?: number; pulse?: number; op?: number; end?: number }> = ({ k, x, y, start, sc = 1, vt, pulse, op = 1, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const r = COIN[k].r * sc;
  const pl = pulse !== undefined && f >= pulse && f < pulse + 20 ? Math.sin((Math.PI * (f - pulse)) / 20) : 0;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, opacity: op * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.08, pop(f, start)) * (1 + 0.2 * pl)})` }}>
      <CoinDisc k={k} sc={sc} val={f >= (vt ?? start)} />
    </div>
  );
};
const RAD: Record<CK, number> = { q: 84, d: 56, n: 70 };
/** Three groups of coins (quarters, dimes, nickels) in a row with "×n" labels. */
const CG: React.FC<{ counts: [number, number, number]; x0: number; cy: number; sc: number; t: [number, number, number]; lab?: boolean; nfade?: number; end?: number }> = ({ counts, x0, cy, sc, t, lab = true, nfade, end = INF }) => {
  const f = useCurrentFrame();
  let x = x0;
  const out: React.ReactNode[] = [];
  (['q', 'd', 'n'] as CK[]).forEach((k, g) => {
    const r = RAD[k] * sc;
    const gx = x;
    for (let i = 0; i < counts[g]; i++) {
      out.push(<Coin key={`${k}${i}`} k={k} x={x + r} y={cy} start={t[g] + i * 4} sc={sc} end={end} op={k === 'n' && nfade !== undefined ? 1 - 0.78 * ease(f, nfade, 14) : 1} />);
      x += 2 * r + 12 * sc;
    }
    if (lab) out.push(<Label key={`l${k}`} x={(gx + x - 12 * sc) / 2} y={cy + 84 * sc + 14} start={t[g] + 10} end={end} size={56} color={VIO}>{`×${counts[g]}`}</Label>);
    x += 90 * sc - 12 * sc;
  });
  return <>{out}</>;
};

// ---------- the strip of cells 5, 10, ... ----------
const put = (fill: Record<number, number>, vals: number[], times: number | number[], gap = 2) =>
  vals.forEach((v, i) => { fill[v / 5] = Array.isArray(times) ? times[i] : times + i * gap; });
const vr = (a: number, b: number, s = 5) => Array.from({ length: Math.floor((b - a) / s) + 1 }, (_, i) => a + i * s);
const CY0 = 160;
const Cells: React.FC<{ n: number; fill: Record<number, number>; empty?: number; glow?: [number, number][]; allGlow?: number; pulses?: [number, number][] }> = ({ n, fill, empty = INF, glow = [], allGlow = INF, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(1, n).map((k) => {
        const fl = fill[k];
        const filled = fl !== undefined && f >= fl;
        if (!filled && f < empty + k) return null;
        const x = 60 + ((k - 1) % 9) * 200, y = CY0 + Math.floor((k - 1) / 9) * 100;
        const g = f >= allGlow || glow.some(([c, s]) => c === k && f >= s);
        const pl = pulses.find(([c, s]) => c === k && f >= s && f < s + 26);
        const pv = pl ? Math.sin((Math.PI * (f - pl[1])) / 26) : 0;
        const sc = filled ? Math.min(1.1, pop(f, fl)) : 1;
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y, width: 188, height: 84, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: INK,
            background: g ? 'rgba(123,97,255,0.28)' : filled ? 'rgba(33,196,93,0.2)' : 'rgba(255,255,255,0.6)',
            border: filled ? `5px solid ${g ? VIO : OK}` : `5px dashed ${pv > 0.05 ? RED : '#cfd4e2'}`,
            transform: `scale(${sc * (1 + 0.15 * pv)})`, boxShadow: pv > 0.05 ? `0 0 ${22 * pv}px ${RED}` : undefined }}>{filled ? 5 * k : ''}</div>
        );
      })}
    </>
  );
};

// ---------- bars on a 0..135 axis ----------
type Seg = [number, number, number, string];
const BX = (v: number, S: number) => 130 + v * S;
const BY0 = 510;
const Bar: React.FC<{ row: number; segs: Seg[]; color: string; S?: number; y0?: number; end?: number }> = ({ row, segs, color, S = 12.4, y0 = BY0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < segs[0][0] || f >= end) return null;
  let i = 0;
  segs.forEach((s, k) => { if (s[0] <= f) i = k; });
  const cur = segs[i], prev = i > 0 ? segs[i - 1] : cur;
  const p = i > 0 ? ease(f, cur[0], 18) : 1;
  const a = prev[1] + (cur[1] - prev[1]) * p, b = prev[2] + (cur[2] - prev[2]) * p;
  return (
    <div style={{ position: 'absolute', left: BX(a, S), top: y0 + row * 76, width: (b - a) * S, height: 60, boxSizing: 'border-box', borderRadius: 14, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, segs[0][0], 8) * (1 - ease(f, end - 7, 7)) }}>{cur[3]}</div>
  );
};
const Band: React.FC<{ a: number; b: number; r0: number; r1: number; start: number; S?: number; y0?: number; end?: number }> = ({ a, b, r0, r1, start, S = 12.4, y0 = BY0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: BX(a, S), top: y0 + r0 * 76 - 14, width: (b - a) * S, height: (r1 - r0) * 76 + 88, boxSizing: 'border-box', borderRadius: 16, background: 'rgba(123,97,255,0.2)', border: `5px solid ${VIO}`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

const Ans: React.FC<{ v: string; t: number }> = ({ v, t }) => {
  const f = useCurrentFrame();
  return f >= t
    ? <span style={{ color: OK, display: 'inline-block', transform: `scale(${Math.min(1.12, pop(f, t))})` }}>{v}</span>
    : <span style={{ display: 'inline-block', width: 130, height: 84, border: `5px dashed ${MET}`, borderRadius: 16, verticalAlign: 'middle' }} />;
};

// ---------- question card and the five choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m2?: number; m3?: number }> = ({ x = 60, y = 170, w, sz, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Rae has 3 quarters, 5 dimes and 2 nickels. How many {mk(m2, 'different amounts')} can she pay exactly, using {mk(m3, 'one or more')} of these coins?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['24', '26', '27', '28', '71'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const INTRO_COINS: [CK, number, number][] = [
  ['q', 300, 330], ['q', 700, 300], ['q', 480, 540],
  ['d', 900, 420], ['d', 1050, 320], ['d', 1180, 500], ['d', 860, 640], ['d', 1030, 680],
  ['n', 260, 640], ['n', 680, 700],
];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tTen = wf(scene, 0, 'ten coins');
  const tPay = wf(scene, 0, 'pay');
  const tag = pop(f, tPay);
  return (
    <>
      {INTRO_COINS.map(([k, x, y], i) => <Coin key={i} k={k} x={x} y={y} start={i * 3} />)}
      <Label x={1500} y={680} start={tTen} size={64} color={VIO}>10 coins</Label>
      {f >= tPay && (
        <div style={{ position: 'absolute', left: 1330, top: 430, width: 340, height: 190, boxSizing: 'border-box', borderRadius: 28, border: `7px solid ${INK}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: RED, transform: `rotate(-6deg) scale(${Math.min(1.1, tag)})`, boxShadow: '0 8px 24px rgba(30,40,80,0.15)' }}>? ¢</div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['twenty four', 'twenty six', 'twenty seven', 'twenty eight', 'seventy one'].map((p) => wf(scene, 3, p));
  const t = [wf(scene, 1, 'three quarters'), wf(scene, 1, 'five dimes'), wf(scene, 1, 'two nickels')] as [number, number, number];
  return (
    <>
      <QCard w={1800} sz={50} m2={wf(scene, 2, 'different amounts')} m3={wf(scene, 2, 'one or more')} />
      <ChoiceRow x={60} y={400} size={56} pulses={pulses} />
      <CG counts={[3, 5, 2]} x0={120} cy={640} sc={1} t={t} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const tq = wf(scene, 0, 'quarter'), td = wf(scene, 0, 'dime'), tn = wf(scene, 0, 'nickel');
  const vq = wf(scene, 0, 'twenty five'), vd = wf(scene, 0, 'is ten', 1), vn = wf(scene, 0, 'is five', 1);
  const tD2 = wf(scene, 1, 'dime'), tTen = wf(scene, 1, 'ten cents'), tNk = wf(scene, 1, 'nickels');
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={60} y={360} size={48} />
      <Win from={0} to={L1}>
        <Coin k="q" x={360} y={640} start={tq} vt={vq} />
        <Coin k="d" x={960} y={640} start={td} vt={vd} />
        <Coin k="n" x={1560} y={640} start={tn} vt={vn} />
        <Label x={360} y={750} start={vq} size={60}>25¢</Label>
        <Label x={960} y={750} start={vd} size={60}>10¢</Label>
        <Label x={1560} y={750} start={vn} size={60}>5¢</Label>
      </Win>
      <Win from={L1} to={INF}>
        <Coin k="d" x={560} y={590} start={tD2} />
        <Label x={560} y={665} start={tTen} size={60}>10¢</Label>
        <Label x={860} y={555} start={tNk} size={90} weight={900} color={OK}>=</Label>
        <Coin k="n" x={1060} y={590} start={tNk} />
        <Coin k="n" x={1230} y={590} start={tNk + 6} />
        <Label x={1145} y={665} start={tNk + 10} size={60}>10¢</Label>
        <Chip x={1560} y={540} center start={wf(scene, 1, 'one amount')} color={OK} size={56}>1 amount</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow x={60} y={430} size={48} />
    <CG counts={[3, 5, 2]} x0={80} cy={680} sc={0.7} t={[0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: small coins ----------
const SolSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fill: Record<number, number> = {};
  const w1 = sq(scene, 1, 'ten twenty thirty forty fifty');
  put(fill, [10, 20, 30, 40, 50], w1);
  const w2 = sq(scene, 2, 'five fifteen twenty');
  put(fill, [5, 15, 25], w2);
  const so = wf(scene, 2, 'so on', 1);
  put(fill, [35, 45], [so, so + 8]);
  put(fill, [55], sq(scene, 2, 'fifty', 'up')[0]);
  put(fill, [60], wf(scene, 3, 'sixty'));
  const tAside = wf(scene, 0, 'aside');
  const mv = ease(f, tAside, 20);
  const qy = 600 + 130 * mv, qsc = 1 - 0.2 * mv;
  const dimeT = w1;
  const nickelT = wf(scene, 2, 'one nickel');
  const [tFive, tSixty] = sq(scene, 4, 'five sixty', 'from');
  return (
    <>
      <Cells n={27} fill={fill} />
      {[0, 1, 2].map((i) => <Coin key={`q${i}`} k="q" x={1180 + i * 190} y={qy} start={0} sc={qsc} op={1 - 0.55 * mv} />)}
      {[0, 1, 2, 3, 4].map((i) => <Coin key={`d${i}`} k="d" x={180 + i * 126} y={600} start={0} pulse={dimeT[i]} />)}
      {[0, 1].map((i) => <Coin key={`n${i}`} k="n" x={830 + i * 150} y={600} start={0} pulse={i === 0 ? nickelT : undefined} />)}
      <EqSplit x={960} y={420} center size={80} parts={[[W('5 to'), tFive], [W('60'), tSixty]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: slide the quarters in ----------
const SolQuarters: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const fill: Record<number, number> = {};
  put(fill, vr(5, 60), -99);
  const tE = wf(scene, 1, 'eighty');
  put(fill, vr(65, 85), tE, 3);
  const tTen = wf(scene, 3, 'hundred ten', 1);
  put(fill, vr(90, 110), tTen, 3);
  const t135 = wf(scene, 3, 'hundred thirty five', 1);
  put(fill, vr(115, 135), t135, 3);
  const tAdd = wf(scene, 0, 'add'), tSl = wf(scene, 0, 'slides');
  const tFifty = wf(scene, 3, 'fifty'), tSev = wf(scene, 3, 'seventy five');
  const tBandEnd = L[5];
  const t135b = wf(scene, 5, 'hundred thirty five', 2);
  const tAll = wf(scene, 5, 'all of');
  const tDiv = wf(scene, 7, 'divided');
  const t27 = wf(scene, 8, 'twenty seven');
  const end = lineEnd(scene, 8);
  return (
    <>
      <Cells n={27} fill={fill} allGlow={wf(scene, 4, 'every multiple')} />
      <Win from={0} to={tBandEnd}>
        <Band a={25} b={60} r0={0} r1={1} start={wf(scene, 2, 'sixty')} />
        <Band a={50} b={85} r0={1} r1={2} start={wf(scene, 4, 'starts')} />
        <Band a={75} b={110} r0={2} r1={3} start={wf(scene, 4, 'ends')} />
        <Bar row={0} color={C.blue} segs={[[0, 5, 60, '5 to 60']]} />
        <Bar row={1} color={GRN} segs={[[tAdd, 5, 60, ''], [tSl, 30, 85, ''], [wf(scene, 1, 'twenty five'), 25, 85, '25 to'], [tE, 25, 85, '25 to 85']]} />
        <Bar row={2} color={C.amber} segs={[[tFifty, 50, 110, '50 to'], [tTen, 50, 110, '50 to 110']]} />
        <Bar row={3} color={VIO} segs={[[tSev, 75, 135, '75 to'], [t135, 75, 135, '75 to 135']]} />
        <Chip x={1080} y={470} center start={wf(scene, 0, 'twenty five')} end={L[1]} color={GRN} size={56}>+25</Chip>
        <Chip x={1500} y={455} center start={wf(scene, 2, 'no gap')} end={L[3]} color={OK} size={56}>No gap!</Chip>
      </Win>
      <Win from={L[5]} to={INF}>
        <CG counts={[3, 5, 2]} x0={398} cy={560} sc={0.7} t={[tAll - 20, tAll - 10, tAll]} lab={false} end={L[7]} />
        <EqSplit x={960} y={650} center size={72} end={L[7]} parts={[[W('135¢'), t135b], [W('= all ten coins'), tAll]]} />
        <Chip x={960} y={740} center start={wf(scene, 6, 'every coin')} end={L[7]} color={C.amber} size={52}>every coin: a multiple of 5</Chip>
        <EqSplit x={960} y={560} center size={96} parts={[[T`135 \div 5 =`, tDiv], [<Ans key="a" v="27" t={t27} />, tDiv]]} />
        <ChoiceRow x={60} y={730} size={52} start={L[8]} greenAt={wf(scene, 8, 'choice c')} />
        <Confetti x={1500} y={600} start={t27} seed={5} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: pay or keep ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const fill: Record<number, number> = {};
  const [tFive] = sq(scene, 2, 'five', 'handle');
  put(fill, vr(5, 60), tFive, 3);
  const tP = wf(scene, 4, 'hundred thirty', 1);
  put(fill, vr(130, 75, -5), tP, 3);
  const t135 = wf(scene, 5, 'hundred thirty five', 2);
  put(fill, [135], t135);
  const t65 = wf(scene, 6, 'sixty five'), t70 = wf(scene, 6, 'seventy');
  const tq1 = wf(scene, 6, 'quarter plus forty'), tq2 = wf(scene, 6, 'quarter plus forty five');
  const t40 = wf(scene, 6, 'plus forty', 1), t45 = wf(scene, 6, 'plus forty five', 1);
  put(fill, [65], t40 + 14);
  put(fill, [70], t45 + 14);
  const tAll27 = wf(scene, 7, 'all twenty seven');
  const card = (x: number, c: string, h: string, th: number) => (
    <>
      <Card x={x} y={500} w={780} h={250} start={th} end={L[6]} color={c} />
      <Label x={x + 390} y={515} start={th + 2} end={L[6]} size={60} color={c}>{h}</Label>
    </>
  );
  return (
    <>
      <Cells n={27} fill={fill} empty={wf(scene, 1, 'at most')} pulses={[[13, t65], [14, t70]]} allGlow={tAll27} />
      <CG counts={[3, 5, 2]} x0={398} cy={330} sc={0.7} t={[0, 0, 0]} lab={false} end={wf(scene, 1, 'at most')} />
      <EqSplit x={960} y={520} center end={L[3]} size={80} parts={[[T`75 + 50 + 10 =`, wf(scene, 0, 'ten coins')], [T`135`, wf(scene, 0, 'hundred thirty five', 2)]]} />
      <Chip x={960} y={660} center start={wf(scene, 1, 'twenty seven')} end={L[3]} color={VIO} size={60}>at most 27</Chip>
      {card(120, OK, 'keep', wf(scene, 3, 'keeps'))}
      {card(1020, VIO, 'pay', wf(scene, 3, 'pay with'))}
      <Win from={L[4]} to={L[5]}>
        <EqSplit x={510} y={610} center size={72} parts={[[W('5 to 60'), wf(scene, 4, 'five to sixty')]]} />
        <EqSplit x={1410} y={610} center size={72} parts={[[W('130'), tP], [W('down to 75'), wf(scene, 4, 'seventy five')]]} />
      </Win>
      <Win from={L[5]} to={L[6]}>
        <EqSplit x={510} y={610} center size={72} parts={[[W('0'), wf(scene, 5, 'nothing')]]} />
        <EqSplit x={1410} y={610} center size={72} parts={[[W('135'), t135]]} />
      </Win>
      <Win from={L[6]} to={INF}>
        <EqSplit x={560} y={540} center size={72} parts={[[T`25`, tq1], [T`+\: 40 =`, t40], [T`65`, t40 + 12]]} />
        <EqSplit x={1360} y={540} center size={72} parts={[[T`25`, tq2], [T`+\: 45 =`, t45], [T`70`, t45 + 12]]} />
      </Win>
      <Chip x={960} y={690} center start={tAll27} color={OK} size={64}>all 27 work</Chip>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- traps ----------
const Cross: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => <Dot x={x} y={y} value="✗" start={start} color={RED} size={130} />;
const Hdr: React.FC<{ l: string; v: string; start: number }> = ({ l, v, start }) => <Chip x={140} y={190} start={start} color={RED} size={64}>{l} {v}</Chip>;
const Traps: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const w0 = sq(scene, 0, 'four six three');
  const tMul = wf(scene, 1, 'seventy two');
  const tMinus = wf(scene, 1, 'minus one');
  const same = wf(scene, 1, 'same amount');
  const tz = wf(scene, 2, 'zero cents');
  const cell = (x: number, v: string, s: number, bad = false) => (
    <Chip key={v} x={x} y={380} center start={s} color={bad ? RED : INK} soft size={60}>{v}</Chip>
  );
  const t6b = wf(scene, 4, 'zero');
  return (
    <>
      <Win from={0} to={L[2]}>
        <Card x={100} y={170} w={1720} h={660} start={0} />
        <Hdr l="E" v="71" start={wf(scene, 0, 'seventy one')} />
        <EqSplit x={960} y={330} center size={80} parts={[[T`4`, w0[0]], [T`\times\: 6`, w0[1]], [T`\times\: 3 =`, w0[2]], [T`72`, tMul]]} />
        {['0 to 3 quarters', '0 to 5 dimes', '0 to 2 nickels'].map((t, i) => <Label key={t} x={440 + i * 520} y={500} start={w0[i]} end={L[1]} size={56} color={VIO}>{t}</Label>)}
        <EqSplit x={960} y={450} center size={80} parts={[[T`72 - 1 =`, tMinus], [T`71`, tMinus + 14]]} />
        <Coin k="d" x={640} y={630} start={same - 20} />
        <Label x={850} y={580} start={same - 14} size={90} weight={900} color={OK}>=</Label>
        <Coin k="n" x={1060} y={630} start={same - 10} />
        <Coin k="n" x={1230} y={630} start={same - 6} />
        <Label x={960} y={740} start={same} size={60} color={RED}>same amount</Label>
        <Cross x={1700} y={270} start={wf(scene, 1, 'many sets')} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Card x={100} y={170} w={1720} h={660} start={0} />
        <Hdr l="D" v="28" start={wf(scene, 2, 'twenty eight')} />
        {cell(475, '0', tz, true)}
        {cell(715, '5', tz + 6)}
        {cell(955, '10', tz + 10)}
        {cell(1195, '15', tz + 14)}
        <Label x={1435} y={392} start={tz + 18} size={60}>…</Label>
        <Label x={960} y={560} start={wf(scene, 2, 'zero cents')} size={60} color={RED}>0¢ is no coin</Label>
        <Label x={960} y={660} start={wf(scene, 2, 'at least one')} size={60} color={OK}>use at least one coin</Label>
        <Cross x={1700} y={270} start={wf(scene, 2, 'at least one')} />
      </Win>
      <Win from={L[3]} to={L[5]}>
        <Card x={100} y={170} w={1720} h={660} start={0} />
        <Hdr l="B" v="26" start={wf(scene, 3, 'twenty six')} />
        <EqSplit x={960} y={330} center size={80} parts={[[T`27 - 1 =`, wf(scene, 3, 'took away')], [T`26`, wf(scene, 3, 'took away') + 14]]} />
        <Win from={L[4]} to={INF}>
          <Label x={620} y={592} start={wf(scene, 4, 'five cents')} size={60}>starts at</Label>
          <Chip x={910} y={575} center start={wf(scene, 4, 'five cents')} color={INK} soft size={60}>5</Chip>
          <Chip x={1070} y={575} center start={wf(scene, 4, 'five cents') + 4} color={INK} soft size={60}>10</Chip>
          <Chip x={1250} y={575} center start={wf(scene, 4, 'five cents') + 8} color={INK} soft size={60}>15</Chip>
          <Label x={1390} y={587} start={wf(scene, 4, 'five cents') + 12} size={60}>…</Label>
          <Label x={960} y={700} start={t6b} size={60} color={RED}>0 was never in it</Label>
          <Cross x={1700} y={270} start={t6b} />
        </Win>
      </Win>
      <Win from={L[5]} to={INF}>
        <Card x={100} y={170} w={1720} h={660} start={0} />
        <Hdr l="A" v="24" start={wf(scene, 5, 'twenty four')} />
        <CG counts={[3, 5, 2]} x0={398} cy={420} sc={0.7} t={[L[5], L[5] + 4, L[5] + 8]} lab={false} nfade={wf(scene, 5, 'forgot')} />
        <EqSplit x={960} y={600} center size={80} parts={[[T`4 \times 6 =`, wf(scene, 5, 'four choices')], [T`24`, wf(scene, 5, 'six')]]} />
        <Cross x={1700} y={270} start={wf(scene, 5, 'forgot')} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number; x: number; y: number; t1: number; t2: number }> = ({ w, sz, x, y, t1, t2 }) => (
  <>
    <Card x={x} y={y} w={w} h={sz * 5.4} start={0} color="#cfd4e2" />
    <Label x={x + 40} y={y + 24} center={false} start={t1} size={sz} w={w - 80} weight={900}>Now you have 2 quarters, 3 dimes and 1 nickel.</Label>
    <Label x={x + 40} y={y + 24 + sz * 1.45} center={false} start={t2} size={sz} w={w - 80} weight={700}>How many different amounts can you pay exactly, using one or more of these coins?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={134} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={120} y={250} w={1680} sz={52} t1={wf(scene, 0, 'now')} t2={at(scene, 1) + 2} />
    <CG counts={[2, 3, 1]} x0={300} cy={660} sc={1} t={[wf(scene, 0, 'two quarters'), wf(scene, 0, 'three dimes'), wf(scene, 0, 'one nickel')]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={134} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={250} w={1240} sz={50} t1={0} t2={0} />
    <CG counts={[2, 3, 1]} x0={100} cy={700} sc={0.8} t={[0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const S = 19.5, Y = 420;
  const fill: Record<number, number> = {};
  const t0 = wf(scene, 0, 'every multiple');
  put(fill, vr(5, 35), t0, 5);
  const t60 = wf(scene, 1, 'sixty');
  put(fill, vr(40, 60), t60, 4);
  const t85 = wf(scene, 1, 'eighty five');
  put(fill, vr(65, 85), t85, 3);
  const t17 = wf(scene, 3, 'seventeen');
  const tDiv = wf(scene, 2, 'divided');
  return (
    <>
      <Cells n={17} fill={fill} />
      {[700, 830, 960].map((x, i) => <Coin key={x} k="d" x={x} y={640} start={i * 4} end={L[1]} />)}
      <Coin k="n" x={1110} y={640} start={12} end={L[1]} />
      <Band a={25} b={35} r0={0} r1={1} start={wf(scene, 2, 'overlap')} S={S} y0={Y} end={L[3]} />
      <Band a={50} b={60} r0={1} r1={2} start={wf(scene, 2, 'overlap') + 8} S={S} y0={Y} end={L[3]} />
      <Bar row={0} color={C.blue} S={S} y0={Y} segs={[[wf(scene, 0, 'five'), 5, 35, '5 to'], [wf(scene, 0, 'thirty five', 1), 5, 35, '5 to 35']]} />
      <Bar row={1} color={GRN} S={S} y0={Y} segs={[[wf(scene, 1, 'twenty five'), 25, 60, '25 to'], [t60, 25, 60, '25 to 60']]} />
      <Bar row={2} color={C.amber} S={S} y0={Y} segs={[[wf(scene, 1, 'two quarters'), 50, 85, '50 to'], [t85, 50, 85, '50 to 85']]} />
      <EqSplit x={760} y={700} center size={96} parts={[[T`85 \div 5 =`, tDiv], [<Ans key="a" v="17" t={t17} />, tDiv]]} />
      <Confetti x={1500} y={740} start={t17} seed={9} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const S = 12.4, Y = 340;
  return (
    <>
      <Win from={0} to={L[1]}>
        <Coin k="d" x={640} y={330} start={0} />
        <Label x={850} y={285} start={wf(scene, 0, 'same amount')} size={90} weight={900} color={OK}>=</Label>
        <Coin k="n" x={1060} y={330} start={4} />
        <Coin k="n" x={1230} y={330} start={8} />
        <Label x={960} y={560} start={wf(scene, 0, 'count the amounts')} size={84} weight={900} color={VIO}>count amounts, not ways</Label>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Bar row={0} color={C.blue} S={S} y0={Y} segs={[[wf(scene, 1, 'small coins'), 5, 60, '']]} />
        <Bar row={1} color={GRN} S={S} y0={Y} segs={[[wf(scene, 1, 'slide'), 5, 60, ''], [wf(scene, 1, 'slide') + 20, 25, 85, '']]} />
        <Bar row={2} color={C.amber} S={S} y0={Y} segs={[[wf(scene, 1, 'big ones'), 25, 85, ''], [wf(scene, 1, 'big ones') + 20, 50, 110, '']]} />
        <Label x={960} y={640} start={wf(scene, 1, 'gaps')} size={72} weight={900} color={OK}>no gaps</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-small': SolSmall,
  'sol1-quarters': SolQuarters,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the ten coins and a price tag "? ¢". No total, no strip, no answer.
const TH: [CK, number, number][] = [
  ['q', 150, 150], ['q', 360, 110], ['q', 560, 200],
  ['d', 100, 360], ['d', 250, 330], ['d', 400, 380], ['d', 560, 400], ['d', 690, 330],
  ['n', 210, 540], ['n', 400, 560],
];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Empty', 'Your', <span key="p" style={{ color: RED }}>Pocket</span>]}>
    <div style={{ position: 'relative', width: 780, height: 700 }}>
      {TH.map(([k, x, y], i) => (
        <div key={i} style={{ position: 'absolute', left: x - COIN[k].r, top: y - COIN[k].r }}><CoinDisc k={k} /></div>
      ))}
      <div style={{ position: 'absolute', left: 520, top: 500, width: 250, height: 140, boxSizing: 'border-box', borderRadius: 24, border: `7px solid ${INK}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: RED, transform: 'rotate(-6deg)' }}>? ¢</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
