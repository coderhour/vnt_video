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

export const SLUG = '2026-11-29-grandma-candy-table';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GREY = '#8d9ab3';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (tokens as in words.json, hyphenated numbers are one token). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order, optionally starting behind a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    let found = false;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; found = true; break; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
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
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A fraction whose numerator terms and denominator show one by one as each is said. */
const FracP: React.FC<{ num: [string, number][]; den: [string, number][]; barAt: number; size?: number; color?: string }> = ({ num, den, barAt, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  const row = (items: [string, number][]) => (
    <div style={{ display: 'flex', gap: 10, justifyContent: 'center', whiteSpace: 'nowrap' }}>
      {items.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 10}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'stretch' }}>
      {row(num)}
      <div style={{ height: 6, borderRadius: 3, background: color, margin: '4px 0', transform: `scaleX(${ease(f, barAt, 10)})`, transformOrigin: '0 50%' }} />
      {row(den)}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; dashed?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, dashed = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px ${dashed ? 'dashed' : 'solid'} ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: dashed ? 'none' : '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const BigBadge: React.FC<{ x: number; y: number; value: string; sub?: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 110 : 130, fontWeight: 900, lineHeight: 1, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
      {sub && <div style={{ fontSize: 48, fontWeight: 800, marginTop: 6 }}>{sub}</div>}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CasePill: React.FC<{ x: number; y: number; start: number; color: string; label: string; val?: string; valAt?: number; end?: number }> = ({ x, y, start, color, label, val, valAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <Chip x={x} y={y} start={start} end={end} color={color} soft size={52}>
      {label}
      {val && f >= valAt && <span style={{ background: color, color: '#fff', borderRadius: 999, padding: '0 20px', transform: `scale(${pop(f, valAt)})` }}>{val}</span>}
    </Chip>
  );
};

// ---------- the round table ----------
type TB = { cx: number; cy: number; s: number };
const TB_BIG: TB = { cx: 960, cy: 470, s: 1 };
const TB_Q: TB = { cx: 420, cy: 470, s: 0.7 };
const TB_S: TB = { cx: 360, cy: 500, s: 0.55 };
const TB_T: TB = { cx: 330, cy: 440, s: 0.55 };
const SV: [number, number][] = [[0, -240], [240, 0], [0, 240], [-240, 0]]; // top, right, bottom, left
const OUTV: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const SC = ['#ff9bb0', '#ffc65c', '#79d6a3', '#8fb6ff']; // avatar pastels
const SCD = ['#ee5f80', '#f0a21a', '#2fb877', '#4d86f0']; // candy-piece colours, same order
const sp = (t: TB, i: number): [number, number] => [t.cx + SV[i][0] * t.s, t.cy + SV[i][1] * t.s];
const bp = (t: TB, i: number, bs = 72): [number, number] => {
  const [x, y] = sp(t, i);
  const d = i % 2 === 0 ? 62 * t.s + bs / 2 + 8 : 62 * t.s + bs * 0.75 + 8;
  return [x + OUTV[i][0] * d, y + OUTV[i][1] * d];
};
const ang = (deg: number) => (deg * Math.PI) / 180;

type SeatBadge = { i: number; text: string; kind: 'zero' | 'q' | 'ge' | 'num' | 'bad'; from: number; to?: number; color?: string };
type ArcSpec = { i: number; color: string; from: number; to?: number; cross?: boolean };
type AcrossSpec = { k: 0 | 1; color: string; from: number; to?: number };
type RingSpec = { i: number; color: string; from: number; to?: number };
const win = (f: number, from: number, to = INF) => ease(f, from, 8) * (1 - ease(f, to - 8, 8));

const Table: React.FC<{ t: TB; w?: number; h?: number; bowl?: number; bowlFrom?: number; badges?: SeatBadge[]; arcs?: ArcSpec[]; across?: AcrossSpec[]; rings?: RingSpec[]; bs?: number; end?: number }> = ({
  t, w = 1920, h = 1080, bowl = 0, bowlFrom = 0, badges = [], arcs = [], across = [], rings = [], bs = 72, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const arcPath = (i: number) => {
    const a1 = ang(-90 + 90 * i + 17), a2 = ang(-90 + 90 * (i + 1) - 17);
    return `M ${240 * Math.cos(a1)} ${240 * Math.sin(a1)} A 240 240 0 0 1 ${240 * Math.cos(a2)} ${240 * Math.sin(a2)}`;
  };
  const dotCols = ['#ff6f91', '#ffc65c', '#7bd88f', '#6ea8ff'];
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <g transform={`translate(${t.cx} ${t.cy}) scale(${t.s})`}>
          <circle r={178} cy={10} fill="rgba(30,40,80,0.10)" />
          <circle r={170} fill="#e2b27a" stroke="#c48a52" strokeWidth={8} />
          <circle r={142} fill="none" stroke="#edc795" strokeWidth={5} />
          {arcs.map((a, k) => (
            <path key={k} d={arcPath(a.i)} pathLength={1} fill="none" stroke={a.color} strokeWidth={16} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ease(f, a.from, 14)} opacity={1 - ease(f, (a.to ?? INF) - 8, 8)} />
          ))}
          {across.map((a, k) => {
            const [x1, y1, x2, y2] = a.k === 0 ? [0, -176, 0, 176] : [-176, 0, 176, 0];
            return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={a.color} strokeWidth={14} strokeDasharray="22 16" strokeLinecap="round" opacity={win(f, a.from, a.to)} />;
          })}
          <circle r={62} fill="#fff7e8" stroke="#e0c9a0" strokeWidth={6} />
          {Array.from({ length: bowl }, (_, k) => {
            const a = ang((360 * k) / Math.max(bowl, 1) + 20);
            const r = bowl > 5 ? 32 : 24;
            const vis = ease(f, bowlFrom + k * 2, 6);
            return <circle key={k} cx={r * Math.cos(a)} cy={r * Math.sin(a)} r={14 * vis} fill={dotCols[k % 4]} stroke="#fff" strokeWidth={3} />;
          })}
          {SV.map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              {rings.filter((r) => r.i === i).map((r, k) => (
                <circle key={k} r={76} fill="none" stroke={r.color} strokeWidth={10} opacity={win(f, r.from, r.to)} />
              ))}
              <circle r={62} fill={SC[i]} stroke="#fff" strokeWidth={6} />
              <circle cx={-21} cy={-8} r={6.5} fill="#444" />
              <circle cx={21} cy={-8} r={6.5} fill="#444" />
              <path d="M -19 14 Q 0 34 19 14" fill="none" stroke="#444" strokeWidth={6} strokeLinecap="round" />
            </g>
          ))}
        </g>
      </svg>
      {arcs.filter((a) => a.cross).map((a, k) => {
        const m = ang(-90 + 90 * a.i + 45);
        const cx = t.cx + 240 * Math.cos(m) * t.s, cy = t.cy + 240 * Math.sin(m) * t.s;
        const o = win(f, a.from + 8, a.to);
        const bar = (rot: number) => <div style={{ position: 'absolute', left: 0, top: 21, width: 52, height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)` }} />;
        return (
          <div key={k} style={{ position: 'absolute', left: cx - 26, top: cy - 26, width: 52, height: 52, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
            {bar(45)}
            {bar(-45)}
          </div>
        );
      })}
      {badges.map((b, k) => {
        if (f < b.from - 1 || f >= (b.to ?? INF)) return null;
        const [x, y] = bp(t, b.i, bs);
        const col = { zero: ['#b5bbc9', '#fff', 'none'], q: ['#fff', VIO, `4px solid ${VIO}`], ge: ['#fff', GRN, `4px solid ${GRN}`], num: [VIO, '#fff', 'none'], bad: [RED, '#fff', 'none'] }[b.kind];
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, b.from)})`, minWidth: bs + 12, height: bs, padding: '0 18px', boxSizing: 'border-box', borderRadius: bs / 2, background: b.color ?? col[0], color: col[1], border: col[2], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(bs * 0.72), fontWeight: 900, opacity: win(f, b.from, b.to), whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
            {b.text}
          </div>
        );
      })}
    </div>
  );
};

// ---------- candy line with gaps and cuts ----------
const PITCH = 70;
type PieceFly = { from: number; targets: [number, number][]; seats: number[] };
const CandyLine: React.FC<{ n: number; cx: number; y: number; from: number; stagger?: number; ticksFrom?: number; tickStep?: number; cuts?: [number, number][]; colorFrom?: number; seats?: number[]; fly?: PieceFly; end?: number }> = ({
  n, cx, y, from, stagger = 3, ticksFrom = INF, tickStep = 5, cuts = [], colorFrom = INF, seats = [0, 1, 2, 3], fly, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < from || f >= end) return null;
  const cxk = (k: number) => cx + (k - (n - 1) / 2) * PITCH;
  const gx = (g: number) => cx + (g - n / 2) * PITCH;
  const sorted = [...cuts].sort((a, b) => a[0] - b[0]).map((c) => c[0]);
  const bounds = [0, ...sorted, n];
  const pieceOf = (k: number) => bounds.findIndex((b, p) => k >= b && k < bounds[p + 1]);
  const aux = fly ? 1 - ease(f, fly.from + 18, 12) : 1; // ticks, cuts and brackets leave once the candies have flown
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: n - 1 }, (_, k) => {
        const g = k + 1, s = ticksFrom + k * tickStep;
        if (f < s) return null;
        return <div key={g} style={{ position: 'absolute', left: gx(g) - 5, top: y - 34, width: 10, height: 68, borderRadius: 5, background: GRN, opacity: ease(f, s, 6) * 0.85 * aux, transform: `scaleY(${pop(f, s)})` }} />;
      })}
      {cuts.map(([g, s], k) => {
        if (f < s) return null;
        const p = ease(f, s, 8);
        return <div key={k} style={{ position: 'absolute', left: gx(g) - 7, top: y - 62 - (1 - p) * 70, width: 14, height: 124, borderRadius: 7, background: VIO, opacity: p * aux, boxShadow: '0 4px 12px rgba(123,97,255,0.4)' }} />;
      })}
      {Array.from({ length: n }, (_, k) => {
        const s = from + k * stagger;
        if (f < s) return null;
        const p = pieceOf(k);
        const colored = f >= colorFrom && p >= 0;
        let x = cxk(k), yy = y, sc = pop(f, s);
        if (fly && p >= 0) {
          const seat = fly.seats[p];
          const j = k - bounds[p];
          const tg = fly.targets[seat];
          const q = ease(f, fly.from + p * 10, 26);
          const fx = tg[0] + ((j % 3) - 1) * 26, fy = tg[1] + (Math.floor(j / 3) - 0.5) * 26;
          x = cxk(k) + (fx - cxk(k)) * q;
          yy = y + (fy - y) * q;
          sc = sc * (1 - 0.45 * q);
        }
        const col = colored ? SCD[seats[p] ?? p] : '#ffb02e';
        return <div key={k} style={{ position: 'absolute', left: x - 26, top: yy - 26, width: 52, height: 52, borderRadius: '50%', background: col, border: '5px solid #fff', boxSizing: 'border-box', boxShadow: '0 3px 10px rgba(30,40,80,0.25)', transform: `scale(${sc})` }} />;
      })}
      {f >= colorFrom && bounds.slice(0, -1).map((b, p) => {
        const x0 = cxk(b) - 30, x1 = cxk(bounds[p + 1] - 1) + 30;
        return <div key={p} style={{ position: 'absolute', left: x0, top: y + 40, width: (x1 - x0) * ease(f, colorFrom + p * 4, 10), height: 10, borderRadius: 5, background: SCD[seats[p] ?? p], opacity: aux }} />;
      })}
    </div>
  );
};

// ---------- question card + choices ----------
const CH = ['119', '126', '133', '137', '165'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 760, y = 130, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, start, 8) }}>
      {mk(m1, 'Four kids')} sit around {mk(m2, 'a round table')} and share {mk(m3, '8 identical candies')}. A kid may get none, but {mk(m4, 'no two kids sitting next to each other may both get none')}. In how many ways can the candies be shared?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const RX = 760;
const CARD_W = 1100;
const CHOICE_Y = 536;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (p: string, sk = 0, off = 0, nth = 0) => wf(scene, 0, p, sk, off, nth);
  const nb = w('neighbors');
  const zeroAt = w('zero');
  const f = useCurrentFrame();
  const q0 = lineEnd(scene, 0);
  const k = ease(f, q0, 26);
  const t: TB = { cx: TB_BIG.cx + (TB_Q.cx - TB_BIG.cx) * k, cy: TB_BIG.cy, s: 1 + (TB_Q.s - 1) * k };
  const disc = (x: number, i: number) => (
    <div style={{ position: 'absolute', left: x - 50, top: 285, width: 100, height: 100, borderRadius: '50%', background: SC[i], border: '6px solid #fff', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.ink, opacity: ease(f, w('two'), 10), boxShadow: '0 4px 14px rgba(30,40,80,0.15)' }}>
      <span style={{ opacity: ease(f, zeroAt, 8) }}>0</span>
    </div>
  );
  return (
    <>
      <Table t={t} bowl={8} bowlFrom={0} rings={[{ i: 0, color: GRN, from: nb, to: q0 + 8 }, { i: 1, color: GRN, from: nb, to: q0 + 8 }]} arcs={[{ i: 0, color: GRN, from: nb, to: q0 + 8 }]} />
      <Win to={q0 + 8}>
      <Card x={1320} y={125} w={560} h={300} start={0} color={RED} />
      <Label x={1600} y={150} start={0} size={56} weight={900}>Grandma's rule</Label>
      {disc(1440, 0)}
      {disc(1760, 1)}
      <div style={{ position: 'absolute', left: 1574, top: 311, width: 52, height: 52, opacity: ease(f, w("can't"), 8) }}>
        <div style={{ position: 'absolute', left: 0, top: 21, width: 52, height: 10, borderRadius: 5, background: RED, transform: 'rotate(45deg)' }} />
        <div style={{ position: 'absolute', left: 0, top: 21, width: 52, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-45deg)' }} />
      </div>
      <Label x={1600} y={455} start={w('two')} size={52} color={GRN} weight={900}>2 neighbors</Label>
      <Chip x={1340} y={640} start={w('count the ways')} color={VIO} size={56}>Count the ways!</Chip>
      </Win>
      <QCard w={CARD_W} start={q0} />
      <ChoiceRow x={RX} y={CHOICE_Y} start={q0 + 8} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'nineteen'), wf(scene, 3, 'twenty-six'), wf(scene, 3, 'thirty-three'), wf(scene, 3, 'thirty-seven'), wf(scene, 3, 'sixty-five')];
  return (
    <>
      <Table t={TB_Q} bowl={8} bowlFrom={0} />
      <QCard w={CARD_W} start={-30} m1={wf(scene, 1, 'four')} m2={wf(scene, 1, 'round')} m3={wf(scene, 1, 'eight')} m4={wf(scene, 2, 'no')} />
      <ChoiceRow x={RX} y={CHOICE_Y} start={-30} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const many = wf(scene, 0, 'many');
  const nb = wf(scene, 1, 'neighbors');
  const ac = wf(scene, 1, 'across');
  return (
    <>
      <Table t={TB_Q} bowl={8} bowlFrom={-20}
        badges={[0, 1, 2, 3].map((i) => ({ i, text: '?', kind: 'q' as const, from: many }))}
        arcs={[{ i: 3, color: OK, from: nb }, { i: 0, color: OK, from: nb }]}
        across={[{ k: 0, color: GREY, from: ac }]} />
      <QCard w={CARD_W} />
      <ChoiceRow x={RX} y={CHOICE_Y} start={-10} />
      <Chip x={RX} y={640} start={wf(scene, 0, 'amounts')} end={L2} color={VIO} soft>identical: count how many, not which</Chip>
      <Chip x={RX} y={640} start={wf(scene, 1, 'two')} color={OK} soft>2 neighbors: one on each side</Chip>
      <Chip x={RX} y={730} start={ac} color={GREY} soft>across: not a neighbor</Chip>
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} w={1180} />
    <ChoiceRow x={60} y={CHOICE_Y} start={-10} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: plan ----------
const Plan: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const z1 = wf(scene, 1, 'zero'), ac = wf(scene, 1, 'across'), sd = wf(scene, 1, 'side');
  const z3 = wf(scene, 2, 'zero'), nb3 = wf(scene, 2, 'neighbors');
  const pl = wf(scene, 2, 'not', 0, -8);
  return (
    <>
      <Table t={TB_S} bowl={8} bowlFrom={-20}
        badges={[
          { i: 0, text: '0', kind: 'zero', from: z1, to: L3 },
          { i: 2, text: '0', kind: 'zero', from: z1, to: sd },
          { i: 1, text: '0', kind: 'zero', from: sd, to: L3 },
          { i: 0, text: '0', kind: 'zero', from: z3 },
          { i: 1, text: '0', kind: 'zero', from: z3 },
          { i: 2, text: '0', kind: 'zero', from: z3 },
        ]}
        across={[{ k: 0, color: OK, from: ac, to: sd }]}
        arcs={[{ i: 0, color: RED, from: sd, to: L3, cross: true }, { i: 0, color: RED, from: nb3, cross: true }, { i: 1, color: RED, from: nb3, cross: true }]} />
      <EqSplit x={RX} y={140} size={76} parts={[[W('Sort by who gets'), wf(scene, 0, 'sort')], [W('0'), wf(scene, 0, 'zero')]]} />
      <Chip x={RX} y={290} start={ac} end={L3} color={OK} soft>across the table: allowed</Chip>
      <Chip x={RX} y={390} start={sd} end={L3} color={RED} soft>side by side: not allowed</Chip>
      <Label x={RX} y={290} start={nb3} color={RED} center={false}>two zeros are neighbors: not allowed</Label>
      <Chip x={RX} y={440} start={pl} color={GRN} soft>No zeros</Chip>
      <Chip x={RX} y={540} start={pl + 6} color={VIO} soft>One zero</Chip>
      <Chip x={RX} y={640} start={pl + 12} color={AMB} soft>Two zeros across</Chip>
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

// ---------- solution 1: nobody gets zero ----------
const None: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const cx = 1250, y = 740;
  const cutF = w(2, 'cut');
  const fly = w(2, 'table');
  const targets = [0, 1, 2, 3].map((i) => bp(TB_S, i));
  const six2 = w(4, 'six', 0, 0, 1);
  return (
    <>
      <Table t={TB_S} bowl={8} bowlFrom={-20}
        badges={[0, 1, 2, 3].map((i) => ({ i, text: '≥ 1', kind: 'ge' as const, from: w(0, 'one', 0, 0, 1), to: fly }))} />
      <CasePill x={RX} y={130} start={w(0, 'nobody')} color={GRN} label="No zeros" val="35" valAt={w(5, 'thirty-five')} />
      <CandyLine n={8} cx={cx} y={y} from={w(1, 'eight')} stagger={3} ticksFrom={w(1, 'seven')} tickStep={5}
        cuts={[[2, cutF], [3, cutF + 12], [6, cutF + 24]]} colorFrom={w(2, 'four')} seats={[0, 1, 2, 3]}
        fly={{ from: fly, targets, seats: [0, 1, 2, 3] }} />
      <Label x={cx - 200} y={y - 130} start={w(1, 'eight')} end={L3} color={AMB} size={52}>8 candies</Label>
      <Label x={cx + 200} y={y - 130} start={w(1, 'seven')} end={L3} color={GRN} size={52}>7 gaps</Label>
      <Label x={cx - 200} y={y - 130} start={w(2, 'three')} end={L4} color={VIO} size={52}>3 cuts</Label>
      <Label x={cx + 200} y={y - 130} start={w(2, 'four')} end={L4} color={GRN} size={52}>4 pieces</Label>
      <EqSplit x={RX} y={250} parts={[[T`7`, w(3, 'seven')], [T`\times 6`, w(3, 'six')], [T`\times 5`, w(3, 'five')], [T`\div`, w(4, 'divide')], [T`6`, six2]]} />
      <EqSplit x={RX} y={360} size={56} color={VIO} parts={[[T`\text{same 3 cuts:}`, w(4, 'same')], [T`3`, w(4, 'three', 0, 0, 1)], [T`\times 2`, w(4, 'two')], [T`\times 1`, w(4, 'one')], [T`= 6 \text{ orders}`, w(4, 'six')]]} />
      <EqSplit x={RX} y={470} parts={[[
        <FracP key="f" num={[[T`210`, w(5, 'two')]]} den={[[T`6`, w(5, 'six')]]} barAt={w(5, 'over')} />, w(5, 'two')],
        [T`=`, w(5, 'thirty-five')], [T`35`, w(5, 'thirty-five')]]} lastColor={OK} />
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

// ---------- solution 1: one zero ----------
const One: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const cx = 1250, y = 740;
  const z0 = w(0, 'zero');
  const hop = [w(0, 'any'), w(0, 'of', 0, 4), w(0, 'four', 0, 6), w(0, 'kids', 0, 12)];
  const cutF = w(2, 'two', 0, 4, 0);
  return (
    <>
      <Table t={TB_S} bowl={8} bowlFrom={-20}
        badges={[
          { i: 0, text: '0', kind: 'zero', from: z0, to: hop[1] },
          { i: 1, text: '0', kind: 'zero', from: hop[1], to: hop[2] },
          { i: 2, text: '0', kind: 'zero', from: hop[2], to: hop[3] },
          { i: 3, text: '0', kind: 'zero', from: hop[3], to: L2 },
          { i: 0, text: '0', kind: 'zero', from: L2 },
          ...[1, 2, 3].map((i) => ({ i, text: '≥ 1', kind: 'ge' as const, from: w(2, 'one'), to: L4 })),
        ]}
        rings={[{ i: 1, color: OK, from: w(1, 'neighbors') }, { i: 3, color: OK, from: w(1, 'neighbors') }, { i: 2, color: OK, from: w(1, 'other') }]} />
      <CasePill x={RX} y={130} start={w(0, 'two')} color={VIO} label="One zero" val="84" valAt={w(3, 'eighty-four')} />
      <Chip x={RX} y={270} start={w(0, 'four')} end={L2} color={VIO} size={60}>× 4 kids</Chip>
      <Label x={RX} y={270} start={w(1, 'both')} color={OK} center={false} end={L3}>both neighbors get candy</Label>
      <Chip x={RX} y={360} start={w(1, 'safe')} end={L3} color={OK} soft>the rule is safe</Chip>
      <EqSplit x={RX} y={470} end={L3} size={72} parts={[[W('other'), w(1, 'other')], [W('3'), w(1, 'three')], [W('share all'), w(1, 'share')], [W('8'), w(1, 'eight')]]} color={GRN} />
      <CandyLine n={8} cx={cx} y={y} from={w(2, 'seven')} stagger={2} ticksFrom={w(2, 'gaps')} tickStep={3} end={L4}
        cuts={[[2, cutF], [5, cutF + 12]]} colorFrom={w(2, 'cuts', 0, 14)} seats={[1, 2, 3]} />
      <Label x={cx - 200} y={y - 130} start={w(2, 'seven')} end={L4} color={GRN}>7 gaps</Label>
      <Label x={cx + 200} y={y - 130} start={w(2, 'two')} end={w(2, 'two', 0, 0, 2)} color={VIO}>2 cuts</Label>
      <Label x={cx + 200} y={y - 130} start={w(2, 'two', 0, 0, 2)} end={L4} color={VIO}>2 cuts: 2 orders</Label>
      <EqSplit x={RX} y={250} parts={[[
        <FracP key="a" num={[[T`7`, w(3, 'seven')], [T`\times 6`, w(3, 'six')]]} den={[[T`2`, w(3, 'two')]]} barAt={w(3, 'over')} />, w(3, 'seven')],
        [T`=`, w(3, 'twenty-one')], [T`21`, w(3, 'twenty-one')]]} lastColor={GRN} />
      <EqSplit x={RX} y={470} parts={[[T`4`, w(3, 'four')], [T`\times 21`, w(3, 'twenty-one', 0, 0, 1)], [T`=`, w(3, 'eighty-four')], [T`84`, w(3, 'eighty-four')]]} lastColor={VIO} />
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

// ---------- solution 1: two zeros across ----------
const Two: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const top = w(0, 'top'), left = w(0, 'left');
  const pairs: [number, number][] = [[1, 7], [2, 6], [3, 5], [4, 4], [5, 3], [6, 2], [7, 1]];
  const st = [w(1, 'one'), w(1, 'two', 0, 0, 1), w(1, 'all', 0, 0, 1), w(1, 'all', 0, 5, 1), w(1, 'all', 0, 10, 1), w(1, 'all', 0, 15, 1), w(1, 'seven', 0, 0, 1)];
  const fin = (k: number) => (k < 6 ? st[k + 1] : L3);
  return (
    <>
      <Table t={TB_S} bowl={8} bowlFrom={-20}
        badges={[
          { i: 0, text: '0', kind: 'zero', from: top, to: left },
          { i: 2, text: '0', kind: 'zero', from: top, to: left },
          { i: 1, text: '0', kind: 'zero', from: left, to: L2 },
          { i: 3, text: '0', kind: 'zero', from: left, to: L2 },
          { i: 0, text: '0', kind: 'zero', from: L2, to: L3 },
          { i: 2, text: '0', kind: 'zero', from: L2, to: L3 },
          ...pairs.flatMap(([a, b], k) => [
            { i: 3, text: String(a), kind: 'num' as const, from: st[k], to: fin(k) },
            { i: 1, text: String(b), kind: 'num' as const, from: st[k], to: fin(k) },
          ]),
        ]}
        across={[{ k: 0, color: AMB, from: top, to: left }, { k: 1, color: AMB, from: left, to: L2 }, { k: 0, color: AMB, from: L2, to: L3 }]} />
      <CasePill x={RX} y={130} start={w(0, 'three')} color={AMB} label="Two zeros across" val="14" valAt={w(2, 'fourteen')} />
      <Chip x={RX} y={270} start={w(0, 'two', 0, 0, 1)} end={L2} color={AMB} size={60}>× 2 pairs</Chip>
      <EqSplit x={RX} y={270} end={L3} size={72} parts={[[W('other'), w(1, 'other')], [W('2'), w(1, 'two')], [W('share all'), w(1, 'share')], [W('8'), w(1, 'eight')]]} color={GRN} />
      {pairs.map(([a, b], k) => (
        <Chip key={k} x={RX + (k % 4) * 200} y={k < 4 ? 400 : 490} start={st[k]} end={L3} color={AMB} soft size={48}>{a} + {b}</Chip>
      ))}
      <Chip x={RX} y={340} start={w(2, 'seven')} color={AMB} soft>7 ways for each pair</Chip>
      <EqSplit x={RX} y={470} parts={[[T`2`, w(2, 'two')], [T`\times 7`, w(2, 'seven', 0, 0, 1)], [T`=`, w(2, 'fourteen')], [T`14`, w(2, 'fourteen')]]} lastColor={AMB} />
    </>
  );
};

// ---------- solution 1: total ----------
const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = L2 + scene.lines[1].frames - 6;
  const tcs = (tex: string, col: string) => T`\textcolor{${col}}{${tex}}`;
  return (
    <>
      <Chip x={540} y={170} start={w(0, 'three')} color={GRN} soft>No zeros</Chip>
      <Chip x={860} y={170} start={w(0, 'cases')} color={VIO} soft>One zero</Chip>
      <Chip x={1190} y={170} start={w(0, 'cases', 0, 8)} color={AMB} soft>Two across</Chip>
      <EqSplit x={540} y={300} size={96} parts={[
        [tcs('35', '#0cc281'), w(0, 'thirty-five')], [T`+`, w(0, 'plus')], [tcs('84', '#7b61ff'), w(0, 'eighty-four')],
        [T`+`, w(0, 'plus', 0, 0, 1)], [tcs('14', '#f59f0a'), w(0, 'fourteen')], [T`=`, w(0, 'makes')], [gc('133'), L2],
      ]} />
      <ChoiceRow x={470} y={560} size={52} greenAt={L2} />
      <Confetti x={1700} y={400} start={end} seed={7} />
      <BigBadge x={1700} y={400} value="133" start={L2} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count all, take away the bad ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const slots = ['c', 'c', 'd', 'd', 'c', 'c', 'c', 'd', 'c', 'c', 'c'];
  const grp = [0, 0, -1, -1, 2, 2, 2, -1, 3, 3, 3]; // seat group of each candy slot (-1 = divider); seat 1 gets 0
  const spots = w(1, 'spots');
  const f = useCurrentFrame();
  const sx = (k: number) => RX + 40 + k * 70;
  const cs = w(1, 'eight'), ds = w(1, 'dividers');
  let ci = 0, di = 0;
  const hop = [w(3, 'four'), w(3, 'four', 0, 14), w(3, 'four', 0, 28), w(3, 'four', 0, 42)];
  const pair = (p: number) => [p, (p + 1) % 4];
  return (
    <>
      <Table t={TB_S} bowl={8} bowlFrom={-20}
        badges={[
          ...[0, 1, 2, 3].flatMap((p) => pair(p).map((i) => ({ i, text: '0', kind: 'zero' as const, from: p === 0 ? w(3, 'zeros') : hop[p], to: p === 3 ? L5 : hop[p + 1] }))),
          ...[[0, '2'], [1, '0'], [2, '3'], [3, '3']].map(([i, text]) => ({ i: i as number, text: text as string, kind: text === '0' ? ('zero' as const) : ('num' as const), color: text === '0' ? undefined : SCD[i as number], from: spots + 8, to: L4 })),
          { i: 0, text: '8', kind: 'bad' as const, from: w(4, 'eight'), to: L6 },
          ...[1, 2, 3].map((i) => ({ i, text: '0', kind: 'zero' as const, from: w(4, 'zeros'), to: L6 })),
        ]}
        arcs={[0, 1, 2, 3].map((p) => ({ i: p, color: RED, from: p === 0 ? w(3, 'side') : hop[p], to: p === 3 ? L5 : hop[p + 1], cross: true }))} />
      <EqSplit x={RX} y={130} size={76} parts={[[W('All shares'), w(0, 'every')], [W('−'), w(0, 'take')], [W('bad shares'), w(0, 'break')]]} color={VIO} />
      {slots.map((s, k) => {
        const idx = s === 'c' ? ci++ : di++;
        const st = s === 'c' ? cs + idx * 3 : ds + idx * 8;
        if (f < st || f >= L4) return null;
        const p = pop(f, st);
        return s === 'c'
          ? <div key={k} style={{ position: 'absolute', left: sx(k) - 26, top: 280 - 26, width: 52, height: 52, borderRadius: '50%', background: f >= spots ? SCD[grp[k]] : '#ffb02e', border: '5px solid #fff', boxSizing: 'border-box', boxShadow: '0 3px 10px rgba(30,40,80,0.25)', transform: `scale(${p})` }} />
          : <div key={k} style={{ position: 'absolute', left: sx(k) - 7, top: 280 - 50 - (1 - ease(f, st, 8)) * 60, width: 14, height: 100, borderRadius: 7, background: VIO, opacity: ease(f, st, 6) }} />;
      })}
      {f >= spots && f < L4 && [[0, 1], [4, 6], [8, 10]].map(([a, b], q) => (
        <div key={q} style={{ position: 'absolute', left: sx(a) - 30, top: 280 + 40, width: (sx(b) - sx(a) + 60) * ease(f, spots + q * 4, 10), height: 10, borderRadius: 5, background: SCD[grp[a]], opacity: 1 - ease(f, L4 - 7, 7) }} />
      ))}
      <EqSplit x={RX} y={370} end={L4} size={68} parts={[[W('8'), w(1, 'eight')], [W('+ 3'), w(1, 'three')], [W('= 11 spots'), w(1, 'eleven')]]} color={C.ink} />
      <EqSplit x={RX} y={500} end={L4} parts={[[
        <FracP key="f" num={[[T`11`, w(2, 'eleven')], [T`\times 10`, w(2, 'ten')], [T`\times 9`, w(2, 'nine')]]} den={[[T`6`, w(2, 'six')]]} barAt={w(2, 'over')} />, w(2, 'eleven')],
        [T`=`, w(2, 'one', 0, 0)], [T`165`, w(2, 'sixty-five')]]} lastColor={VIO} />
      <EqSplit x={RX} y={400} end={L5} parts={[[T`4`, w(3, 'four')], [T`\times 7`, w(3, 'seven')], [T`=`, w(3, 'twenty-eight')], [rcx('28'), w(3, 'twenty-eight')]]} color={RED} />
      <Label x={RX} y={520} start={w(3, 'ways')} end={L5} color={RED} center={false}>bad: neighbors both 0</Label>
      <Chip x={RX} y={600} start={w(3, 'seven')} end={L5} color={AMB} soft size={48}>like Case 3: 1 + 7 … 7 + 1</Chip>
      <EqSplit x={RX} y={400} end={L6} parts={[[T`4`, w(4, 'four')], [W('more'), w(4, 'more')]]} color={RED} size={76} />
      <EqSplit x={RX} y={400} size={76} end={L7} parts={[[T`165`, w(5, 'one')], [T`-`, w(5, 'minus')], [T`28`, w(5, 'twenty-eight')], [T`-`, w(5, 'minus', 0, 0, 1)], [T`4`, w(5, 'four')], [T`=`, w(5, 'one', 0, 0, 1)], [gc('133'), w(5, 'thirty-three')]]} />
      <Chip x={RX} y={560} start={w(5, 'same')} end={L7} color={OK} size={60}>same answer!</Chip>
      <Label x={RX} y={300} start={w(6, 'when')} center={false} color={VIO} size={64} weight={900}>When to use it</Label>
      <Chip x={RX} y={420} start={w(6, 'bad', 0, 0)} color={VIO} soft>few bad cases, easy to list</Chip>
      <div style={{ display: 'none' }}>{L2 + L3 + L4}</div>
    </>
  );
};
const rcx = (s: string) => T`\textcolor{#ef4343}{${s}}`;

// ---------- common traps ----------
const TrapCard: React.FC<{ idx: number; letter: string; value: string; start: number; act: [number, number]; children?: React.ReactNode }> = ({ idx, letter, value, start, act, children }) => {
  const f = useCurrentFrame();
  const y = 115 + idx * 178;
  const dim = f >= act[0] - 2 && f < act[1] ? 1 : 0.42;
  return (
    <>
      <Card x={700} y={y} w={1160} h={164} start={start} color={RED} dim={dim} />
      {f >= start && (
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * dim }}>
          <div style={{ position: 'absolute', left: 740, top: y + 14, fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}><span style={{ color: C.muted }}>{letter}</span> {value}</div>
          {children}
        </div>
      )}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const END = scene.frames;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const Y = (idx: number) => 115 + idx * 178;
  const RXC = 1040;
  return (
    <>
      <Table t={TB_T} bowl={8} bowlFrom={-20}
        badges={[
          { i: 0, text: '0', kind: 'zero', from: w(0, 'both'), to: L[1] },
          { i: 1, text: '0', kind: 'zero', from: w(0, 'neighbors'), to: L[1] },
          { i: 0, text: '0', kind: 'zero', from: w(1, 'zeros'), to: L[2] },
          { i: 2, text: '0', kind: 'zero', from: w(1, 'zeros'), to: L[2] },
          { i: 0, text: '0', kind: 'zero', from: w(2, 'pair'), to: w(3, 'left') },
          { i: 2, text: '0', kind: 'zero', from: w(2, 'pair'), to: w(3, 'left') },
          { i: 1, text: '0', kind: 'zero', from: w(3, 'left'), to: L[4] },
          { i: 3, text: '0', kind: 'zero', from: w(3, 'left'), to: L[4] },
          { i: 0, text: '8', kind: 'num', from: w(4, 'eight'), to: INF },
          ...[1, 2, 3].map((i) => ({ i, text: '0', kind: 'zero' as const, from: w(5, 'zero'), to: INF })),
        ]}
        across={[
          { k: 0, color: AMB, from: w(1, 'across'), to: L[2] },
          { k: 0, color: AMB, from: w(2, 'across'), to: w(3, 'left') },
          { k: 1, color: VIO, from: w(3, 'left'), to: L[4] },
        ]}
        arcs={[{ i: 1, color: RED, from: w(5, 'two'), cross: true }, { i: 2, color: RED, from: w(5, 'two'), cross: true }]} />
      <TrapCard idx={0} letter="E" value="165" start={L[0]} act={[L[0], L[1]]}>
        <Label x={740} y={Y(0) + 98} start={w(0, 'ignoring')} color={RED} center={false} size={50}>rule ignored: every share counts</Label>
      </TrapCard>
      <TrapCard idx={1} letter="A" value="119" start={L[1]} act={[L[1], L[2]]}>
        <EqSplit x={RXC} y={Y(1) + 12} size={56} parts={[[T`35`, w(1, 'thirty-five')], [T`+ 84`, w(1, 'eighty-four')], [T`= 119`, w(1, 'eighty-four', 0, 14)]]} />
        <Chip x={740} y={Y(1) + 84} start={w(1, 'two', 0, 0, 0)} color={AMB} soft dashed size={48}>two zeros across</Chip>
        <Label x={1250} y={Y(1) + 90} start={w(1, 'skipped')} color={RED} center={false} size={48}>skipped</Label>
      </TrapCard>
      <TrapCard idx={2} letter="B" value="126" start={L[2]} act={[L[2], L[4]]}>
        <EqSplit x={RXC} y={Y(2) + 12} size={56} parts={[[T`35`, w(2, 'thirty-five')], [T`+ 84`, w(2, 'eighty-four')], [T`+ 7`, w(2, 'seven')], [T`= 126`, w(2, 'seven', 0, 14)]]} />
        <Label x={740} y={Y(2) + 98} start={w(2, 'only')} end={w(3, 'two')} color={RED} center={false} size={48}>only one pair across</Label>
        <Label x={740} y={Y(2) + 98} start={w(3, 'two')} color={OK} center={false} size={48}>really 2 pairs across</Label>
        <Strike x={RXC - 10} y={Y(2) + 52} w={540} start={w(3, 'pairs')} />
      </TrapCard>
      <TrapCard idx={3} letter="D" value="137" start={L[4]} act={[L[4], END]}>
        <EqSplit x={RXC} y={Y(3) + 12} size={56} parts={[[T`133`, w(4, 'thirty-three')], [T`+ 4`, w(4, 'four')], [T`= 137`, w(4, 'four', 0, 14)]]} />
        <Label x={740} y={Y(3) + 98} start={w(4, 'take')} end={L[5]} color={RED} center={false} size={48}>one kid takes all 8</Label>
        <Label x={740} y={Y(3) + 98} start={w(5, 'three')} color={RED} center={false} size={48}>3 zeros: two are neighbors</Label>
        <Strike x={RXC - 10} y={Y(3) + 52} w={400} start={w(5, 'side')} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; lines: [string, number][] }> = ({ x, y, w, lines }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 800, lineHeight: 1.35 }}>
      {lines.map(([t, s], i) => (
        <div key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)`, color: i === lines.length - 1 ? VIO : C.ink }}>{t}</div>
      ))}
    </div>
  );
};
const TB_V: TB = { cx: 600, cy: 470, s: 0.95 };
const Variant: SceneComponent = ({ scene }) => {
  const six = wf(scene, 0, 'six');
  return (
    <>
      <Table t={TB_V} bowl={6} bowlFrom={six} />
      <VCard x={1100} y={250} w={720} lines={[['Same table, same rule', wf(scene, 0, 'same')], ['6 identical candies', six], ['How many ways?', wf(scene, 1, 'in')]]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Table t={TB_Q} bowl={6} bowlFrom={-20} />
    <VCard x={700} y={250} w={690} lines={[['Same table, same rule', 0], ['6 identical candies', 0], ['How many ways?', 0]]} />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- variant: the answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 4);
  const cx = 1250, y = 760;
  const fiveGaps = w(0, 'five'), cut1 = w(0, 'cuts', 0, 0), cut2 = w(1, 'cuts');
  const pairs: [number, number][] = [[1, 5], [2, 4], [3, 3], [4, 2], [5, 1]];
  const pst = [w(2, 'one'), w(2, 'one', 0, 11), w(2, 'one', 0, 19), w(2, 'up', 0, 0), w(2, 'five', 0, 0, 1)];
  const RX2 = 720, EQ = 1010;
  return (
    <>
      <Table t={TB_S} bowl={6} bowlFrom={-20}
        badges={[
          { i: 0, text: '0', kind: 'zero', from: w(1, 'zero'), to: L3 },
          { i: 0, text: '0', kind: 'zero', from: w(2, 'zero'), to: L4 },
          { i: 2, text: '0', kind: 'zero', from: w(2, 'zero'), to: L4 },
          ...pairs.flatMap(([a, b], k) => [
            { i: 3, text: String(a), kind: 'num' as const, from: pst[k], to: k < 4 ? pst[k + 1] : L4 },
            { i: 1, text: String(b), kind: 'num' as const, from: pst[k], to: k < 4 ? pst[k + 1] : L4 },
          ]),
        ]}
        across={[{ k: 0, color: AMB, from: w(2, 'zero'), to: L4 }]} />
      {/* L1 */}
      <CasePill x={RX2} y={130} start={w(0, 'nobody')} color={GRN} label="No zeros" />
      <EqSplit x={EQ + 140} y={130} parts={[[
        <FracP key="f" num={[[T`5`, w(0, 'five', 0, 0, 1)], [T`\times 4`, w(0, 'four')], [T`\times 3`, w(0, 'three', 0, 0, 1)]]} den={[[T`6`, w(0, 'six')]]} barAt={w(0, 'over')} />, w(0, 'five', 0, 0, 1)],
        [T`=`, w(0, 'ten')], [T`10`, w(0, 'ten')]]} lastColor={GRN} />
      <Label x={cx + 200} y={y - 130} start={w(0, 'gaps')} end={L2} color={GRN}>5 gaps</Label>
      <Label x={cx - 200} y={y - 130} start={w(0, 'cuts')} end={L2} color={VIO}>3 cuts</Label>
      <Label x={cx + 200} y={y - 130} start={w(1, 'gaps')} end={L3} color={GRN}>5 gaps</Label>
      <Label x={cx - 200} y={y - 130} start={w(1, 'cuts')} end={L3} color={VIO}>2 cuts</Label>
      <CandyLine n={6} cx={cx} y={y} from={fiveGaps} stagger={3} ticksFrom={w(0, 'gaps')} tickStep={4} end={L2}
        cuts={[[1, w(0, 'cuts') - 8], [3, w(0, 'cuts') + 4], [4, w(0, 'cuts') + 16]]} colorFrom={w(0, 'cuts') + 26} seats={[0, 1, 2, 3]} />
      {/* L2 */}
      <CasePill x={RX2} y={330} start={w(1, 'one')} color={VIO} label="One zero" />
      <Label x={RX2} y={415} start={w(1, 'ten')} center={false} color={VIO} size={48}>10 shares</Label>
      <EqSplit x={EQ + 140} y={330} parts={[[T`4`, w(1, 'four')], [T`\times 10`, w(1, 'ten', 0, 0, 1)], [T`=`, w(1, 'forty')], [T`40`, w(1, 'forty')]]} lastColor={VIO} />
      <CandyLine n={6} cx={cx} y={y} from={w(1, 'five')} stagger={2} ticksFrom={w(1, 'gaps')} tickStep={4} end={L3}
        cuts={[[2, cut2 - 4], [4, cut2 + 8]]} colorFrom={cut2 + 20} seats={[1, 2, 3]} />
      {/* L3 */}
      <CasePill x={RX2} y={530} start={w(2, 'two')} color={AMB} label="Two across" />
      <EqSplit x={EQ + 140} y={530} parts={[[T`5`, w(2, 'five', 0, 0, 2)], [T`\times 2`, w(2, 'two', 0, 0, 2)], [T`=`, w(2, 'ten')], [T`10`, w(2, 'ten')]]} lastColor={AMB} />
      <Label x={RX2} y={625} start={w(2, 'other')} end={L4} center={false} color={GRN} size={48}>other 2 share 6</Label>
      {pairs.map(([a, b], k) => (
        <Chip key={k} x={RX2 + k * 190} y={700} start={pst[k]} end={L4} color={AMB} soft size={48}>{a} + {b}</Chip>
      ))}
      {/* L4-L5 */}
      <Win from={L4}>
        <EqSplit x={RX2} y={720} size={76} parts={[[T`10`, w(3, 'ten')], [T`+`, w(3, 'plus')], [T`40`, w(3, 'forty')], [T`+`, w(3, 'plus', 0, 0, 1)], [T`10`, w(3, 'ten', 0, 0, 1)], [T`=`, w(3, 'makes')], [gc('60'), L5]]} />
      </Win>
      <Confetti x={1700} y={560} start={end} seed={11} />
      <BigBadge x={1700} y={560} value="60" sub="ways" start={L5} />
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
      <Table t={TB_S} bowl={8} bowlFrom={-20} />
      <EqSplit x={RX} y={200} end={L2} size={80} parts={[[W('Sort the shares by who gets'), w(0, 'sort')], [W('0'), w(0, 'zero')]]} color={C.ink} />
      <EqSplit x={RX} y={330} end={L2} size={80} parts={[[W('Everyone else gets at least'), w(0, 'everyone')], [W('1'), w(0, 'one')]]} color={GRN} />
      <Label x={RX} y={200} start={w(1, 'count')}  center={false} size={64} weight={900} color={C.ink}>Count each allowed case</Label>
      <Label x={RX} y={290} start={w(1, 'gaps')}  center={false} size={64} weight={900} color={VIO}>with gaps and cuts</Label>
      <Chip x={RX} y={420} start={w(1, 'add')}  color={GRN} size={64}>then add the cases up</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the candy!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-plan': Plan,
  'sol1-none': None,
  'sol1-one': One,
  'sol1-two': Two,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the round table, two neighbors with zero. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Zero Next', <span key="u" style={{ color: RED }}>to Zero?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <Table t={{ cx: 320, cy: 322, s: 0.64 }} w={660} h={640} bowl={8} bowlFrom={-100} bs={96}
        badges={[
          { i: 0, text: '0', kind: 'zero', from: -100 }, { i: 1, text: '0', kind: 'zero', from: -100 },
          { i: 2, text: '?', kind: 'q', from: -100 }, { i: 3, text: '?', kind: 'q', from: -100 },
        ]}
        arcs={[{ i: 0, color: RED, from: -100, cross: true }]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
