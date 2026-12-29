import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-leo-no-double-leaps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const PUR = C.violet;
const PUR2 = '#b3a6ff';
const RED = C.red;
const OK = C.green;
const INK = C.ink;
const MUT = '#6b7488';

// ---------- timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word offset inside the phrase, `nth` = which occurrence). Throws when absent. */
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
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of words said in this order in line i (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    cur = -1;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) {
        cur = k + t.length;
        break;
      }
    }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- generic pieces ----------
const fo = (f: number, b: number) => 1 - ease(f, b - 8, 8);

/** A group that fades in at `a` and out at `b`. */
const Win: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -100, b = INF, children }) => {
  const f = useCurrentFrame();
  if (f < a - 1 || f >= b) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, a, 10) * fo(f, b) }}>{children}</div>;
};

const Say: React.FC<{ x: number; y: number; a: number; b?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, a, b = INF, size = 52, color = INK, weight = 800, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const p = ease(f, a, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 14}px)`, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: weight, color, opacity: p * fo(f, b), lineHeight: 1.15 }}>{children}</div>
  );
};

const Tag: React.FC<{ x: number; y: number; a: number; b?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, a, b = INF, color = MUT, size = 48, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const p = pop(f, a);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${Math.min(1.08, p)})`, background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: Math.max(48, size), fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, a, 6) * fo(f, b) }}>{children}</div>
  );
};

type Part = [string, number];
/** KaTeX parts on one baseline, each fading in at its own frame. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; b?: number }> = ({ x, y, parts, size = 64, center = false, color = INK, lastColor, b = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= b) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: fo(f, b) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={t} size={Math.max(56, size)} color={col} />
          </span>
        );
      })}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; a: number; b?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, a, b = INF, color, style, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const p = ease(f, a, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, transform: `translateY(${(1 - p) * 24}px)`, opacity: p * fo(f, b), ...style }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;

const Ans: React.FC<{ x: number; y: number; a: number; value: string; size?: number }> = ({ x, y, a, value, size = 220 }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size / 2, fontWeight: 900, transform: `scale(${pop(f, a)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
  );
};

const Tick: React.FC<{ x: number; y: number; a: number; size?: number }> = ({ x, y, a, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, a))})` }} width={size} height={size} viewBox="0 0 24 24">
      <path d="M3 12.5 L9.5 19 L21 5.5" fill="none" stroke={OK} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Cross: React.FC<{ x: number; y: number; a: number; b?: number; size?: number }> = ({ x, y, a, b = INF, size = 96 }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, a))})`, fontSize: size, fontWeight: 900, color: RED, lineHeight: 1, opacity: fo(f, b) }}>✗</div>;
};

// ---------- tiles and slots (1 = teal, 2 = purple twice as wide) ----------
const TH = 80;
const Tile: React.FC<{ x: number; y: number; d: 1 | 2; u?: number; a?: number; b?: number; red?: boolean; glow?: number; dim?: number; tone?: string; from?: number }> = ({ x, y, d, u = 60, a = -100, b = INF, red, glow, dim = 1, tone, from = 0 }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const p = from ? ease(f, a, 14) : Math.min(1.05, pop(f, a));
  const g = glow === undefined ? 0 : ease(f, glow, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y - (1 - p) * from, width: d * u - 6, height: TH, boxSizing: 'border-box', borderRadius: 18, background: tone ?? (d === 1 ? GRN : PUR), color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, p * 1.5) * dim * fo(f, b), transform: from ? undefined : `scale(${p})`, boxShadow: red ? `0 0 0 6px ${RED}` : g > 0.02 ? `0 0 0 ${7 * g}px rgba(245,159,10,${0.85 * g}), 0 4px 10px rgba(30,40,80,0.2)` : '0 4px 10px rgba(30,40,80,0.18)' }}>
      {d}
    </div>
  );
};

/** A strip of tiles; `ts[k]` = frame tile k appears. `u` = width of one step in px. */
const Strip: React.FC<{ x: number; y: number; ds: (1 | 2)[]; ts: number | number[]; u?: number; b?: number; red?: number[]; glow?: [number, number][]; dim?: number }> = ({ x, y, ds, ts, u = 84, b = INF, red = [], glow = [], dim = 1 }) => {
  let cx = x;
  return (
    <>
      {ds.map((d, k) => {
        const el = <Tile key={k} x={cx} y={y} d={d} u={u} a={Array.isArray(ts) ? ts[k] : ts} b={b} red={red.includes(k)} glow={glow.find(([i]) => i === k)?.[1]} dim={dim} />;
        cx += d * u;
        return el;
      })}
    </>
  );
};

const Slot: React.FC<{ x: number; y: number; u?: number; a: number; b?: number; hot?: number; bad?: boolean }> = ({ x, y, u = 60, a, b = INF, hot, bad }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const h = hot === undefined ? 0 : ease(f, hot, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 2 * u - 6, height: TH, boxSizing: 'border-box', borderRadius: 18, border: `5px dashed ${bad ? RED : h > 0.05 ? PUR : '#9aa3b8'}`, background: h > 0.05 ? `rgba(123,97,255,${0.14 * h})` : 'transparent', opacity: ease(f, a, 10) * fo(f, b) }} />
  );
};

/** Layout of m teal tiles with m+1 slots around them: [slot teal slot teal … slot]. */
const lay = (m: number, x0: number, u = 60) => ({
  slot: (k: number) => x0 + 3 * u * k,
  teal: (j: number) => x0 + 2 * u + 3 * u * j,
  w: 3 * u * m + 2 * u,
});

/** The numbers 1..m+1 under the slots. */
const SlotNums: React.FC<{ m: number; x0: number; y: number; u?: number; ts: number[]; at: number; cur?: number }> = ({ m, x0, y, u = 60, ts, at: a, cur }) => {
  const f = useCurrentFrame();
  const L = lay(m, x0, u);
  if (f < a) return null;
  return (
    <>
      {ts.map((t, k) => (
        <div key={k} style={{ position: 'absolute', left: L.slot(k), top: y + TH + 8, width: 2 * u - 6, textAlign: 'center', fontSize: 52, fontWeight: 900, color: cur === k ? PUR : MUT, opacity: ease(f, t, 8) }}>{k + 1}</div>
      ))}
    </>
  );
};

// ---------- the "2-steps | ways" table ----------
const TX = 1350;
const TW = 510;
type Val = [string, number] | null;
const Tbl: React.FC<{ a: number; vals: Val[]; cur?: number; b?: number }> = ({ a, vals, cur, b = INF }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const p = ease(f, a, 14);
  return (
    <div style={{ position: 'absolute', left: TX, top: 120, width: TW, height: 610, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p * fo(f, b), transform: `translateY(${(1 - p) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 20, top: 16, width: 230, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUT, whiteSpace: 'nowrap' }}>2-steps</div>
      <div style={{ position: 'absolute', left: 270, top: 16, width: 220, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUT }}>ways</div>
      <div style={{ position: 'absolute', left: 24, top: 86, width: TW - 48, height: 4, background: C.line }} />
      {[0, 1, 2, 3, 4].map((k) => {
        const rp = ease(f, a + 8 + k * 4, 10);
        const v = vals[k];
        const on = cur === k;
        return (
          <div key={k} style={{ position: 'absolute', left: 16, top: 106 + k * 100, width: TW - 32, height: 90, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${on ? GRN : 'transparent'}`, background: on ? 'rgba(12,194,129,0.10)' : 'transparent', opacity: rp }}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: 230, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: PUR }}>{k}</div>
            {v && f >= v[1] && (
              <div style={{ position: 'absolute', left: 250, top: 0, width: 220, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: v[0] === '0' ? RED : OK, transform: `scale(${Math.min(1.1, pop(f, v[1]))})` }}>{v[0]}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- staircase ----------
const GY = 780;
const X0 = 110;
const geo = (n: number) => {
  const w = 840 / (n + 1);
  const h = 574 / n;
  return { n, w, h, cx: (i: number) => X0 + w * i + w / 2, top: (i: number) => GY - h * i };
};
const MV: Record<number, string> = { 1: GRN, 2: PUR };

type Badge = { i: number; v: string; a: number; hi?: number };
const Stairs: React.FC<{ n?: number; ground?: boolean; badges?: Badge[]; ph?: number; labels?: boolean; b?: number }> = ({ n = 8, ground = false, badges = [], ph, labels = true, b = INF }) => {
  const f = useCurrentFrame();
  const g = geo(n);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: fo(f, b) }}>
      <div style={{ position: 'absolute', left: 90, top: GY, width: g.w * (n + 1) + 60, height: 12, borderRadius: 6, background: '#b9c0d0' }} />
      {Array.from({ length: n }, (_, k) => k + 1).map((i) => (
        <div key={i} style={{ position: 'absolute', left: X0 + g.w * i, top: g.top(i), width: g.w, height: GY - g.top(i), boxSizing: 'border-box', background: '#e8ebf4', borderTop: '9px solid #b9c0d0', borderLeft: '3px solid #d4d9e6', borderRight: '3px solid #d4d9e6' }} />
      ))}
      {labels &&
        Array.from({ length: n + (ground ? 1 : 0) }, (_, k) => k + (ground ? 0 : 1)).map((i) => (
          <div key={i} style={{ position: 'absolute', left: g.cx(i) - 40, width: 80, top: GY + 18, textAlign: 'center', fontSize: 48, lineHeight: 1, fontWeight: 900, color: MUT }}>{i}</div>
        ))}
      {ph !== undefined &&
        f >= ph &&
        Array.from({ length: n + 1 }, (_, i) => i).map((i) => {
          const q = badges.find((x) => x.i === i);
          if (q && f >= q.a) return null;
          const cy = i === 0 ? GY - 50 : g.top(i) + g.h / 2 + 4;
          return (
            <div key={i} style={{ position: 'absolute', left: g.cx(i) - 38, top: cy - 38, width: 76, height: 76, borderRadius: '50%', boxSizing: 'border-box', border: '5px dashed #9aa3b8', background: '#fff', color: MUT, fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, ph + i * 2, 8) }}>?</div>
          );
        })}
      {badges.map((q, k) => {
        if (f < q.a) return null;
        const pu = q.hi === undefined ? 0 : ease(f, q.hi, 6) * (1 - ease(f, q.hi + 14, 24));
        const cy = q.i === 0 ? GY - 50 : g.top(q.i) + g.h / 2 + 4;
        return (
          <div key={k} style={{ position: 'absolute', left: g.cx(q.i) - 38, top: cy - 38, width: 76, height: 76, borderRadius: '50%', background: PUR, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, q.a)) * (1 + 0.28 * pu)})`, boxShadow: pu > 0.05 ? `0 0 0 ${9 * pu}px rgba(245,159,10,${0.7 * pu})` : '0 3px 8px rgba(30,40,80,0.2)' }}>{q.v}</div>
        );
      })}
    </div>
  );
};

/** An arc between two steps, drawn from frame `a`. `cut` < 1 draws only part of it (a hop that is called off). */
const Hop: React.FC<{ n?: number; from: number; to: number; a: number; b?: number; dur?: number; color?: string; cut?: number }> = ({ n = 8, from, to, a, b = INF, dur = 16, color, cut = 1 }) => {
  const f = useCurrentFrame();
  const g = geo(n);
  const d = to - from;
  const x1 = g.cx(from);
  const y1 = g.top(from) - 16;
  const x2 = g.cx(to);
  const y2 = g.top(to) - 16;
  const p = ease(f, a, dur) * cut;
  if (p < 0.01 || f >= b) return null;
  const col = color ?? MV[d] ?? PUR;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: fo(f, b) }} width={1920} height={1080}>
      <path d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.min(y1, y2) - 40 - 48 * d} ${x2} ${y2}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={col} strokeWidth={d >= 2 ? 12 : 9} strokeLinecap="round" />
      {p > 0.98 && cut === 1 && <circle cx={x2} cy={y2} r={9} fill={col} />}
    </svg>
  );
};

type Seg = { from: number; to: number; t: number; dur?: number; bounce?: boolean };
/** Leo: a dark token with an "L" that hops along `segs`. */
const Leo: React.FC<{ n?: number; segs?: Seg[]; b?: number; start?: number }> = ({ n = 8, segs = [], b = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const g = geo(n);
  let x = g.cx(start);
  let y = g.top(start) - 42;
  for (const s of segs) {
    if (f < s.t) break;
    const dur = s.dur ?? 16;
    const e = ease(f, s.t, dur);
    const x1 = g.cx(s.from);
    const y1 = g.top(s.from) - 42;
    const x2 = g.cx(s.to);
    const y2 = g.top(s.to) - 42;
    const q = s.bounce ? 0.5 * Math.sin(Math.PI * e) : e;
    x = x1 + (x2 - x1) * q;
    y = y1 + (y2 - y1) * q - Math.sin(Math.PI * e) * (36 + 24 * (s.to - s.from));
  }
  if (f >= b) return null;
  return (
    <div style={{ position: 'absolute', left: x - 36, top: y - 36, width: 72, height: 72, borderRadius: '50%', background: '#2f3445', color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 8px rgba(30,40,80,0.3)', opacity: fo(f, b) }}>L</div>
  );
};

// ---------- question card + choices ----------
const RX = 1010;
const RW = 860;
const QS = ['Leo climbs 8 steps.', ' Each move goes up 1 or 2 steps.', ' He never makes two 2-step moves in a row.', ' How many different ways can he climb?'];
const QCard: React.FC<{ x: number; y: number; w: number; lit: number[]; a: number; b?: number }> = ({ x, y, w, lit, a, b = INF }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} a={a} b={b} style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.28 }}>
      {QS.map((s, k) => (
        <span key={k} style={{ opacity: 0.3 + 0.7 * ease(f, lit[k], 10), color: INK }}>
          {s}
        </span>
      ))}
    </Card>
  );
};
const CH = ['18', '19', '20', '21', '34'];
const ChoiceRow: React.FC<{ x: number; y: number; a: number; b?: number; pulse?: number[]; hi?: number; hiAt?: number }> = ({ x, y, a, b = INF, pulse, hi, hiAt = INF }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const h = ease(f, hiAt, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: ease(f, a, 10) * fo(f, b) }}>
      {CH.map((c, i) => {
        const on = hi === i ? h : 0;
        const pu = pulse ? ease(f, pulse[i], 6) * (1 - ease(f, pulse[i] + 8, 18)) : 0;
        return (
          <div key={i} style={{ position: 'relative', background: on > 0.02 ? `rgba(33,196,93,${0.22 * on})` : C.card, borderRadius: 18, padding: '6px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${on > 0.02 ? OK : pu > 0.02 ? `rgba(12,194,129,${pu})` : 'transparent'}`, transform: `scale(${1 + 0.08 * pu})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: MUT, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {on > 0.02 && (
              <svg style={{ position: 'absolute', right: -22, top: -44, transform: `scale(${on})` }} width={70} height={70} viewBox="0 0 24 24">
                <path d="M3 12.5 L9.5 19 L21 5.5" fill="none" stroke={OK} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

const ScaledCount: React.FC<{ scene: Scene; x: number; y: number; s: number }> = ({ scene, x, y, s }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: `${x}px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);

// =============== INTRO ===============
const Intro: SceneComponent = ({ scene }) => {
  const [tBig, tLeap, tNever, tRow] = sq(scene, 0, 'big leap never in');
  const tBut = tLeap + 12;
  const U = 84;
  const X = 1040;
  const Y = 420;
  return (
    <Bg>
      <Stairs n={8} />
      <Hop from={0} to={2} a={tBig} dur={18} />
      <Hop from={2} to={3} a={tBut} dur={14} />
      <Hop from={3} to={5} a={tNever} dur={16} />
      <Hop from={5} to={7} a={tRow} dur={26} color={RED} cut={0.5} b={tRow + 50} />
      <Leo segs={[{ from: 0, to: 2, t: tBig, dur: 18 }, { from: 2, to: 3, t: tBut, dur: 14 }, { from: 3, to: 5, t: tNever, dur: 16 }, { from: 5, to: 7, t: tRow, dur: 26, bounce: true }]} />
      <Tile x={X} y={Y} d={2} u={U} a={tBig + 8} />
      <Tile x={X + 2 * U} y={Y} d={1} u={U} a={tBut + 6} />
      <Tile x={X + 3 * U} y={Y} d={2} u={U} a={tNever + 8} />
      <Tile x={X + 5 * U} y={Y} d={2} u={U} a={tRow + 6} red />
      <Cross x={X + 5 * U - 3} y={Y + 40} a={tRow + 10} size={110} />
      <Tag x={1400} y={600} a={tRow + 8} color={RED}>never two in a row</Tag>
    </Bg>
  );
};

// =============== QUESTION ===============
const Question: SceneComponent = ({ scene }) => {
  const a = 30;
  const [tOne, tTwo] = sq(scene, 1, 'one two', 'goes up');
  const lit = [wf(scene, 1, 'Leo climbs', 0, -4), wf(scene, 1, 'Each move', 0, -4), at(scene, 2, 0), wf(scene, 2, 'how many', 0, -4)];
  const [tA, tB] = sq(scene, 2, 'two two', 'never makes');
  const tRow = wf(scene, 2, 'in a row');
  const e2 = at(scene, 2, 0);
  const w = sq(scene, 3, 'eighteen nineteen twenty twenty one thirty four');
  const pulse = [w[0], w[1], w[2], w[3], w[5]];
  return (
    <Bg>
      <Stairs n={8} />
      <Hop from={0} to={1} a={tOne} b={e2} />
      <Hop from={1} to={3} a={tTwo} b={e2} />
      <Leo />
      <QCard x={RX} y={110} w={RW} lit={lit} a={a} />
      <ChoiceRow x={RX + 10} y={500} a={a + 6} pulse={pulse} />
      <Tile x={RX + 20} y={640} d={1} u={84} a={tOne} b={e2} />
      <Tile x={RX + 20 + 84} y={640} d={2} u={84} a={tTwo} b={e2} />
      <Tile x={RX + 20} y={640} d={2} u={84} a={tA} />
      <Tile x={RX + 20 + 168} y={640} d={2} u={84} a={tB} red />
      <Cross x={RX + 20 + 168 + 168 + 70} y={680} a={tRow} />
    </Bg>
  );
};

// =============== ASKED ===============
const Asked: SceneComponent = ({ scene }) => {
  const U = 84;
  const SX = RX + 20;
  const SY = 640;
  const t0 = sq(scene, 0, 'one two one one two one', 'like');
  const DS: (1 | 2)[] = [1, 2, 1, 1, 2, 1];
  const e1 = at(scene, 1, 0);
  const e2 = at(scene, 2, 0);
  const tFine = wf(scene, 1, 'fine');
  const tKeep = wf(scene, 1, 'keep');
  const bad = sq(scene, 2, 'one one two two one one', 'but');
  const tTouch = wf(scene, 2, 'breaks');
  const BD: (1 | 2)[] = [1, 1, 2, 2, 1, 1];
  const stops = [0, 1, 3, 4, 5, 7, 8];
  return (
    <Bg>
      <Stairs n={8} />
      {DS.map((d, k) => (
        <Hop key={k} from={stops[k]} to={stops[k + 1]} a={t0[k]} dur={12} b={e1} />
      ))}
      <Leo segs={DS.map((d, k) => ({ from: stops[k], to: stops[k + 1], t: t0[k], dur: 12 }))} b={e1} />
      <QCard x={RX} y={110} w={RW} lit={[0, 0, 0, 0]} a={-10} />
      <ChoiceRow x={RX + 10} y={500} a={-10} />
      <Strip x={SX} y={SY} ds={DS} ts={t0} u={U} b={e2} glow={[[2, tKeep], [3, tKeep]]} />
      <Say x={SX + 8 * U + 14} y={SY + 8} a={sq(scene, 0, 'one', 'two one one two')[0]} b={e2} size={56} center={false}>= 8</Say>
      <Win b={e2}>
        <Tick x={SX + 4 * U - 45} y={SY + 92} a={tFine} />
      </Win>
      <Strip x={SX} y={SY} ds={BD} ts={bad} u={U} red={[2, 3]} />
      <Cross x={SX + 4 * U} y={SY + 40} a={tTouch} size={110} />
    </Bg>
  );
};

// =============== TRY 1 ===============
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <div style={{ position: 'absolute', left: 40, top: 433, width: 1920, height: 1080, transform: 'scale(0.52)', transformOrigin: '0 0' }}>
      <Stairs n={8} labels={false} />
      <Leo />
    </div>
    <QCard x={60} y={128} w={1000} lit={[0, 0, 0, 0]} a={-10} />
    <ChoiceRow x={70} y={436} a={-10} />
    <ScaledCount scene={scene} x={1480} y={560} s={0.85} />
  </Bg>
);

// =============== SOLUTION 1 ===============
const Row0 = (a: number, b?: number) => (
  <Win a={a} b={b}>
    <Strip x={420} y={470} ds={[1, 1, 1, 1, 1, 1, 1, 1]} ts={a} u={60} />
  </Win>
);

const S1Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const M = 5;
  const x0 = 150;
  const L = lay(M, x0);
  const Y = 470;
  const tSort = wf(scene, 0, 'sort');
  const tLine = wf(scene, 1, 'line up');
  const tGap = wf(scene, 1, 'gaps');
  const tEnds = wf(scene, 1, 'ends');
  const tEach = wf(scene, 2, 'each gap');
  const tMost = wf(scene, 2, 'at most');
  const tWay = wf(scene, 2, 'that way');
  const sp = ease(f, tGap, 22);
  const tx = (j: number) => 320 + j * 60 + (L.teal(j) - (320 + j * 60)) * sp;
  const slide = ease(f, tWay, 20);
  const x2 = L.slot(2) + (L.slot(4) - L.slot(2)) * slide;
  return (
    <Bg>
      <Tbl a={tSort} vals={[null, null, null, null, null]} />
      <Strip x={320} y={Y} ds={[1, 2, 1, 1, 2, 1]} ts={tSort} u={84} b={tLine - 2} glow={[[1, wf(scene, 0, 'two steps')], [4, wf(scene, 0, 'two steps')]]} />
      {[0, 1, 2, 3, 4].map((j) => (
        <Tile key={j} x={tx(j)} y={Y} d={1} a={tLine + j * 5} />
      ))}
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <Slot key={k} x={L.slot(k)} y={Y} a={tGap + 8 + k * 2} hot={k === 0 || k === 5 ? tEnds : undefined} />
      ))}
      <Tile x={L.slot(2)} y={Y} d={2} u={60} a={tGap + 26} from={170} />
      <Tile x={x2} y={Y - 150 + 150 * ease(f, tWay + 14, 14)} d={2} u={60} a={tEach} red={f > tMost && f < tWay} tone={PUR2} />
      <Cross x={L.slot(2) + 170} y={Y - 110} a={tMost} b={tWay + 4} size={96} />
    </Bg>
  );
};

const S1ZeroOne: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const M = 6;
  const x0 = 90;
  const L = lay(M, x0);
  const Y = 470;
  const e1 = at(scene, 1, 0);
  const tWay1 = wf(scene, 0, 'one way');
  const tSix = wf(scene, 1, 'six one');
  const tSeven = wf(scene, 1, 'seven gaps');
  const tCount = wf(scene, 1, 'counting');
  const tVal = wf(scene, 1, 'seven ways');
  const step = (tVal - 6 - (tSeven + 8)) / 6;
  const ts = Array.from({ length: 7 }, (_, k) => Math.round(tSeven + 8 + k * step));
  const cur = ts.reduce((acc, t, k) => (f >= t ? k : acc), -1);
  return (
    <Bg>
      <Tbl a={-30} vals={[['1', tWay1], ['7', tVal], null, null, null]} cur={f < e1 ? 0 : 1} />
      {Row0(wf(scene, 0, 'eight one'), e1)}
      <Win a={at(scene, 1, 0)}>
        <Tile x={L.slot(3)} y={Y - 150} d={2} u={60} a={wf(scene, 1, 'one two')} b={tSix} />
      </Win>
      {[0, 1, 2, 3, 4, 5].map((j) => (
        <Tile key={j} x={330 + j * 60 + (L.teal(j) - 330 - j * 60) * ease(f, tSeven - 8, 22)} y={Y} d={1} a={tSix + j * 4} />
      ))}
      {[0, 1, 2, 3, 4, 5, 6].map((k) => (
        <Slot key={k} x={L.slot(k)} y={Y} a={tSeven} />
      ))}
      <SlotNums m={M} x0={x0} y={Y} ts={ts} at={tSeven} cur={cur} />
      {ts.map((t, k) => (cur >= 0 && k < cur ? <Tile key={k} x={L.slot(k)} y={Y} d={2} a={t} tone={PUR} dim={0.22} /> : null))}
      {cur >= 0 && <Tile x={L.slot(cur)} y={Y} d={2} a={ts[cur]} />}
      <Tag x={700} y={310} a={tCount} color={PUR}>counting both ends</Tag>
      <Win a={tVal - 4}>
        <Say x={700} y={700} a={tVal - 4} color={OK}>7 ways</Say>
      </Win>
    </Bg>
  );
};

const S1Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const M = 4;
  const x0 = 120;
  const L = lay(M, x0);
  const Y = 380;
  const e1 = at(scene, 1, 0);
  const tPair = wf(scene, 0, 'two two');
  const tFour = wf(scene, 0, 'four one');
  const tFive = wf(scene, 0, 'five gaps');
  const tCh = wf(scene, 1, 'five choices');
  const tFirst = wf(scene, 1, 'first');
  const tFour2 = wf(scene, 1, 'four for');
  const tSecond = wf(scene, 1, 'second');
  const tTw = wf(scene, 1, 'twenty');
  const tTwice = wf(scene, 2, 'twice');
  const tHalve = wf(scene, 2, 'halve');
  const tTen = wf(scene, 2, 'ten ways');
  const hotAll = [0, 1, 2, 3, 4];
  return (
    <Bg>
      <Tbl a={-30} vals={[['1', -99], ['7', -99], ['10', tTen], null, null]} cur={2} />
      <Win a={tPair} b={e1}>
        <Tile x={x0} y={Y - 150} d={2} u={60} a={tPair} />
        <Tile x={x0 + 140} y={Y - 150} d={2} u={60} a={tPair + 6} tone={PUR2} />
      </Win>
      {[0, 1, 2, 3].map((j) => (
        <Tile key={j} x={330 + j * 60 + (L.teal(j) - 330 - j * 60) * ease(f, tFive - 8, 22)} y={Y} d={1} a={tFour + j * 4} />
      ))}
      {hotAll.map((k) => (
        <Slot key={k} x={L.slot(k)} y={Y} a={tFive + k * 2} />
      ))}
      {hotAll.map((k) => (
        <Slot key={'h' + k} x={L.slot(k)} y={Y} a={tCh + k * 3} b={tFirst} hot={tCh + k * 3} />
      ))}
      {[0, 2, 3, 4].map((k) => (
        <Slot key={'q' + k} x={L.slot(k)} y={Y} a={tFour2 + k} b={tSecond} hot={tFour2 + k} />
      ))}
      <Tile x={L.slot(1)} y={Y} d={2} u={60} a={tFirst} from={150} />
      <Tile x={L.slot(3)} y={Y} d={2} u={60} a={tSecond} from={150} tone={PUR2} />
      <EqSplit x={120} y={640} parts={[['5', tCh], ['{}\\times 4', tFour2], ['{}= 20', tTw]]} lastColor={OK} b={INF} />
      {/* both orders */}
      <Win a={tTwice}>
        {[0, 1, 2, 3].map((j) => (
          <Tile key={j} x={L.teal(j)} y={Y + 140} d={1} a={tTwice} />
        ))}
        {[0, 2, 4].map((k) => (
          <Slot key={k} x={L.slot(k)} y={Y + 140} a={tTwice} />
        ))}
        <Tile x={L.slot(1)} y={Y + 140} d={2} u={60} a={tTwice} tone={PUR2} />
        <Tile x={L.slot(3)} y={Y + 140} d={2} u={60} a={tTwice + 4} />
        <Say x={L.slot(4) + 130} y={Y + 70} a={tTwice + 20} size={52} color={MUT} center={false}>same climb</Say>
      </Win>
      <EqSplit x={720} y={640} parts={[['20 \\div 2', tHalve], ['= 10', tTen]]} lastColor={OK} />
    </Bg>
  );
};

const S1Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const M = 2;
  const x0 = 250;
  const L = lay(M, x0);
  const Y = 420;
  const e1 = at(scene, 1, 0);
  const e2 = at(scene, 2, 0);
  const tTwo = wf(scene, 0, 'two one');
  const tGaps = wf(scene, 0, 'three gaps');
  const tEvery = wf(scene, 1, 'every gap');
  const tWay = wf(scene, 1, 'one way');
  const tFour = wf(scene, 2, 'four two');
  const tTouch = wf(scene, 2, 'touch');
  const tStop = wf(scene, 2, 'we stop');
  return (
    <Bg>
      <Tbl a={-30} vals={[['1', -99], ['7', -99], ['10', -99], ['1', tWay], ['0', tStop]]} cur={f < e2 ? 3 : 4} />
      {[0, 1, 2].map((k) => (
        <Tile key={'t' + k} x={L.slot(k)} y={Y - 150} d={2} a={wf(scene, 0, 'three two') + k * 5} b={tEvery} />
      ))}
      <Win a={tTwo - 2} b={e2}>
        {[0, 1].map((j) => (
          <Tile key={j} x={450 + j * 60 + (L.teal(j) - 450 - j * 60) * ease(f, tGaps - 8, 22)} y={Y} d={1} a={tTwo + j * 5} />
        ))}
        {[0, 1, 2].map((k) => (
          <Slot key={k} x={L.slot(k)} y={Y} a={tGaps + k * 3} b={tEvery + 30 + k * 10} />
        ))}
        {[0, 1, 2].map((k) => (
          <Tile key={'p' + k} x={L.slot(k)} y={Y} d={2} u={60} a={tEvery + k * 10} from={140} />
        ))}
        <Say x={x0 + 240} y={Y + 110} a={tWay} size={60} color={OK}>2, 1, 2, 1, 2</Say>
      </Win>
      <Win a={tFour}>
        <Strip x={420} y={Y} ds={[2, 2, 2, 2]} ts={[tFour, tFour + 5, tFour + 10, tFour + 15]} u={60} red={[0, 1, 2, 3]} />
        <Cross x={420 + 120} y={Y + 40} a={tTouch} size={64} />
        <Cross x={420 + 240} y={Y + 40} a={tTouch + 6} size={64} />
        <Cross x={420 + 360} y={Y + 40} a={tTouch + 12} size={64} />
        <Tag x={660} y={Y + 130} a={tTouch} color={RED}>they touch</Tag>
      </Win>
    </Bg>
  );
};

const S1Total: SceneComponent = ({ scene }) => {
  const t = sq(scene, 0, 'one seven ten one', 'add the groups');
  const tAns = wf(scene, 1, 'nineteen');
  const eAns = lineEnd(scene, 1);
  const tB = wf(scene, 1, 'choice b');
  return (
    <Bg>
      <Tbl a={-30} vals={[['1', -99], ['7', -99], ['10', -99], ['1', -99], ['0', -99]]} />
      <EqSplit x={110} y={230} parts={[['1', t[0]], ['{}+ 7', t[1]], ['{}+ 10', t[2]], ['{}+ 1', t[3]], ['{}=', t[3] + 12]]} size={80} />
      <Confetti x={1070} y={330} start={tAns} seed={19} />
      <Ans x={1070} y={330} a={tAns} value="19" />
      <ChoiceRow x={110} y={600} a={tAns} hi={1} hiAt={tB} />
      <Chime at={eAns} />
    </Bg>
  );
};

// =============== SOLUTION 2 ===============
const S2: SceneComponent = ({ scene }) => {
  const e = (i: number, t = 0) => at(scene, i, t);
  const VAL = [1, 1, 2, 3, 4, 6, 9, 13, 19];
  const cue = [
    wf(scene, 4, 'one way'),
    wf(scene, 4, 'one way', 0, 0, 1),
    wf(scene, 4, 'two ways'),
    wf(scene, 5, 'is three'),
    wf(scene, 5, 'is four'),
    wf(scene, 5, 'is six'),
    wf(scene, 6, 'is nine'),
    wf(scene, 6, 'is thirteen'),
    wf(scene, 7, 'is nineteen'),
  ];
  const BD: Badge[] = VAL.map((v, i) => ({ i, v: String(v), a: cue[i], hi: i === 5 ? wf(scene, 7, 'six', 0, 0, 0) : i === 7 ? wf(scene, 7, 'thirteen') : undefined }));
  const tOne = wf(scene, 2, 'one step comes');
  const tPur = wf(scene, 2, 'two step');
  const tThree = wf(scene, 2, 'three steps below');
  const [h1, h3] = [wf(scene, 3, 'one step below'), wf(scene, 3, 'three steps below')];
  const EY = (k: number) => 170 + 100 * k;
  const EQ: [string, string, number, number][] = [
    ['2 + 1', '= 3', wf(scene, 5, 'two plus one'), cue[3]],
    ['3 + 1', '= 4', wf(scene, 5, 'three plus one'), cue[4]],
    ['4 + 2', '= 6', wf(scene, 5, 'four plus two'), cue[5]],
    ['6 + 3', '= 9', wf(scene, 6, 'six plus three'), cue[6]],
    ['9 + 4', '= 13', wf(scene, 6, 'nine plus four'), cue[7]],
  ];
  const t13 = wf(scene, 7, 'thirteen plus six');
  return (
    <Bg>
      <Stairs n={8} ground badges={BD} ph={wf(scene, 0, 'every step')} />
      {/* L2 (idx1): one step below */}
      <Hop from={4} to={5} a={wf(scene, 1, 'one step below')} b={e(2)} />
      {/* idx2: a two-step is preceded by a one-step */}
      <Win a={tPur - 2} b={e(3)}>
        <Tile x={RX + 120} y={340} d={2} u={84} a={tPur} />
        <Tile x={RX + 36} y={340} d={1} u={84} a={tOne} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M ${RX + 40} 440 L ${RX + 40} 462 L ${RX + 120 + 162} 462 L ${RX + 120 + 162} 440`} fill="none" stroke={MUT} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Say x={RX + 161} y={480} a={tThree} color={INK}>3 steps</Say>
      </Win>
      <Hop from={3} to={5} a={tPur} b={e(3)} />
      <Hop from={2} to={3} a={tOne} b={e(3)} />
      {/* idx3: both arrows into step 5 */}
      <Hop from={2} to={3} a={h3} b={e(5)} dur={8} />
      <Hop from={3} to={5} a={h3 + 8} b={e(5)} dur={12} />
      <Hop from={4} to={5} a={h1} b={e(5)} dur={12} />
      <Card x={RX} y={150} w={RW} a={wf(scene, 3, 'add')} b={e(5)} color={PUR} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', whiteSpace: 'nowrap' }}>
        step = <span style={{ color: GRN }}>1 below</span> + <span style={{ color: PUR }}>3 below</span>
      </Card>
      {/* idx4: the start */}
      <Win a={wf(scene, 4, 'two one')} b={e(5)}>
        <Tile x={RX + 40} y={420} d={1} u={84} a={wf(scene, 4, 'two one')} />
        <Tile x={RX + 40 + 84} y={420} d={1} u={84} a={wf(scene, 4, 'two one') + 6} />
        <Say x={RX + 40 + 168 + 60} y={428} a={wf(scene, 4, 'or one two')} size={52} color={MUT} center={false}>or</Say>
        <Tile x={RX + 40 + 168 + 150} y={420} d={2} u={84} a={wf(scene, 4, 'or one two') + 6} />
      </Win>
      {EQ.map(([t1, t2, a1, a2], k) => (
        <EqSplit key={k} x={RX + 60} y={EY(k)} parts={[[t1, a1], [t2, a2]]} size={64} b={INF} />
      ))}
      <EqSplit x={RX + 60} y={EY(5)} parts={[['13 + 6', t13], ['= 19', cue[8]]]} size={64} lastColor={OK} />
      <Tag x={RX + 650} y={EY(2)} a={wf(scene, 8, 'tall')} color={PUR}>tall staircases</Tag>
      <Chime at={lineEnd(scene, 7)} />
    </Bg>
  );
};

// =============== TRAPS ===============
const TrapHead: React.FC<{ letter: string; v: string; a: number; av: number; b?: number; strike?: number }> = ({ letter, v, a, av, b = INF, strike }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const p = ease(f, a, 12);
  const s = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: 460, top: 120, width: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, opacity: p * fo(f, b), transform: `translateY(${(1 - p) * 18}px)` }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 64, fontWeight: 900 }}>{letter}</div>
      <div style={{ position: 'relative', fontSize: 110, fontWeight: 900, color: RED, lineHeight: 1.1, opacity: ease(f, av, 8) }}>
        {v}
        <div style={{ position: 'absolute', left: -12, right: -12, top: '54%', height: 10, borderRadius: 5, background: RED, transformOrigin: '0 50%', transform: `scaleX(${s})` }} />
      </div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const e = (i: number) => at(scene, i, 0);
  const U = 84;
  const SX = 960 - 4 * U;
  return (
    <Bg>
      {/* E 34 */}
      <TrapHead letter="E" v="34" a={e(0)} av={wf(scene, 0, 'thirty four')} b={e(1)} strike={lineEnd(scene, 0) - 30} />
      <Win a={e(0)} b={e(1)}>
        <Strip x={SX} y={400} ds={[1, 1, 2, 2, 1, 1]} ts={wf(scene, 0, 'every climb')} u={U} red={[2, 3]} />
        <Cross x={SX + 4 * U} y={440} a={wf(scene, 0, 'touch')} size={110} />
        <Say x={960} y={540} a={wf(scene, 0, 'every climb')} color={RED}>counts every climb</Say>
        <Say x={960} y={620} a={wf(scene, 0, 'even when')} color={RED}>even when 2-steps touch</Say>
      </Win>
      {/* A 18 */}
      <TrapHead letter="A" v="18" a={e(1)} av={wf(scene, 1, 'eighteen')} b={e(2)} strike={lineEnd(scene, 1) - 30} />
      <Win a={e(1)} b={e(2)}>
        <EqSplit x={960} y={300} parts={[['7 + 10 + 1 = 18', wf(scene, 1, 'get')]]} center color={RED} />
        <Strip x={SX} y={470} ds={[1, 1, 1, 1, 1, 1, 1, 1]} ts={wf(scene, 1, 'forgot')} u={U} dim={0.45} />
        <Cross x={SX + 8 * U + 60} y={510} a={wf(scene, 1, 'forgot') + 6} size={110} />
        <Say x={960} y={640} a={wf(scene, 1, 'zero two')} color={RED}>forgot the all-1-steps climb</Say>
      </Win>
      {/* C 20 */}
      <TrapHead letter="C" v="20" a={e(2)} av={wf(scene, 2, 'twenty')} b={e(3)} strike={lineEnd(scene, 2) - 30} />
      <Win a={e(2)} b={e(3)}>
        <EqSplit x={960} y={300} parts={[['19 + 1 = 20', wf(scene, 2, 'get')]]} center color={RED} />
        <Strip x={SX} y={440} ds={[2, 2, 2, 2]} ts={[0, 6, 12, 18].map((o) => wf(scene, 2, 'four two') + o)} u={U} red={[0, 1, 2, 3]} />
        <Cross x={SX + 2 * U} y={480} a={wf(scene, 2, 'but those')} size={96} />
        <Cross x={SX + 4 * U} y={480} a={wf(scene, 2, 'but those') + 6} size={96} />
        <Cross x={SX + 6 * U} y={480} a={wf(scene, 2, 'but those') + 12} size={96} />
        <Say x={960} y={600} a={wf(scene, 2, 'but those')} color={RED}>four 2-steps always touch</Say>
      </Win>
      {/* D 21 */}
      <TrapHead letter="D" v="21" a={e(3)} av={wf(scene, 3, 'twenty one')} strike={lineEnd(scene, 3) - 30} />
      <Win a={e(3)}>
        <Card x={190} y={330} w={720} a={wf(scene, 3, 'seven steps')} color={RED} style={{ textAlign: 'center', fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>
          7 steps<div style={{ color: RED }}>no rule</div>
        </Card>
        <Cross x={820} y={425} a={wf(scene, 3, 'with no rule')} size={110} />
        <Card x={1010} y={330} w={720} a={wf(scene, 3, 'leo climbs')} color={OK} style={{ textAlign: 'center', fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>
          8 steps<div style={{ color: OK }}>with the rule</div>
        </Card>
      </Win>
    </Bg>
  );
};

// =============== VARIANT ===============
const VCard: React.FC<{ y: number; a: number }> = ({ y, a }) => (
  <Card x={RX} y={y} w={RW} a={a} style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.28 }}>
    <span style={{ color: PUR, fontWeight: 900 }}>9 steps.</span> Each move goes up 1 or 2 steps. Never two 2-step moves in a row. How many ways?
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const tMoves = wf(scene, 0, 'same moves');
  const tRule = wf(scene, 0, 'same rule');
  return (
    <Bg>
      <Stairs n={9} />
      <Leo n={9} />
      <VCard y={120} a={-10} />
      <Tile x={RX + 20} y={560} d={1} u={84} a={tMoves} />
      <Tile x={RX + 20 + 84 + 40} y={560} d={2} u={84} a={tMoves + 8} />
      <Tile x={RX + 20} y={680} d={2} u={84} a={tRule} />
      <Tile x={RX + 20 + 168} y={680} d={2} u={84} a={tRule + 6} red />
      <Cross x={RX + 20 + 168 + 168 + 70} y={720} a={tRule + 16} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Stairs n={9} />
    <Leo n={9} />
    <VCard y={120} a={-10} />
    <ScaledCount scene={scene} x={1440} y={660} s={0.75} />
  </Bg>
);

// =============== VARIANT ANSWER ===============
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U = 54;
  const e = (i: number) => at(scene, i, 0);
  const Y = 400;
  const t0 = {
    zero: wf(scene, 0, 'zero two'),
    w1: wf(scene, 0, 'one way'),
    one: wf(scene, 0, 'one two'),
    seven: wf(scene, 0, 'seven one'),
    gaps8: wf(scene, 0, 'eight gaps'),
    w8: wf(scene, 0, 'eight ways'),
  };
  const L7 = lay(7, 70, U);
  const L5 = lay(5, 70, U);
  const L3 = lay(3, 70, U);
  const L1 = lay(1, 70, U);
  const tFive = wf(scene, 1, 'five one');
  const tTwo2 = wf(scene, 1, 'two two');
  const tSix = wf(scene, 1, 'six times');
  const tHalved = wf(scene, 1, 'halved');
  const tF15 = wf(scene, 1, 'fifteen ways');
  const tThree = wf(scene, 2, 'three one');
  const tFour = wf(scene, 2, 'four gaps');
  const tOneGap = wf(scene, 2, 'one gap');
  const tFourW = wf(scene, 2, 'four ways');
  const tSingle = wf(scene, 3, 'single one');
  const tToo = wf(scene, 3, 'too few');
  const tAdd = sq(scene, 4, 'one eight fifteen four');
  const tAns = wf(scene, 5, 'twenty eight');
  const eAns = lineEnd(scene, 5);
  const emp = Math.min(3, Math.floor(Math.max(0, f - tOneGap) / 16));
  return (
    <Bg>
      <Tbl a={-30} vals={[['1', t0.w1], ['8', t0.w8], ['15', tF15], ['4', tFourW], ['0', tToo]]} cur={f < t0.one ? 0 : f < e(1) ? 1 : f < e(2) ? 2 : f < e(3) ? 3 : f < e(4) ? 4 : undefined} />
      {/* L0 */}
      <Win a={t0.zero} b={t0.seven - 2}>
        <Strip x={110} y={Y} ds={[1, 1, 1, 1, 1, 1, 1, 1, 1]} ts={t0.zero} u={U} />
      </Win>
      <Win a={t0.seven - 2} b={e(1)}>
        {[0, 1, 2, 3, 4, 5, 6].map((j) => (
          <Tile key={j} x={L7.teal(j)} y={Y} d={1} u={U} a={t0.seven + j * 3} />
        ))}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
          <Slot key={k} x={L7.slot(k)} y={Y} u={U} a={t0.gaps8 - 20 + k * 2} />
        ))}
        <Tile x={L7.slot(3)} y={Y - 150} d={2} u={U} a={t0.one} />
        <Say x={700} y={Y + 150} a={t0.gaps8} color={PUR}>8 gaps</Say>
      </Win>
      {/* L1 */}
      <Win a={tFive} b={e(2)}>
        {[0, 1, 2, 3, 4].map((j) => (
          <Tile key={j} x={L5.teal(j)} y={Y} d={1} u={U} a={tFive + j * 4} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <Slot key={k} x={L5.slot(k)} y={Y} u={U} a={tFive + 14 + k * 2} />
        ))}
        <Tile x={L5.slot(1)} y={Y} d={2} u={U} a={tTwo2} from={150} />
        <Tile x={L5.slot(4)} y={Y} d={2} u={U} a={tTwo2 + 8} from={150} tone={PUR2} />
        <EqSplit x={110} y={620} parts={[['6', tSix], ['{}\\times 5', wf(scene, 1, 'five halved')], ['{}\\div 2', tHalved], ['{}= 15', tF15]]} lastColor={OK} />
      </Win>
      {/* L2 */}
      <Win a={tThree} b={e(3)}>
        {[0, 1, 2].map((j) => (
          <Tile key={j} x={L3.teal(j)} y={Y} d={1} u={U} a={tThree + j * 4} />
        ))}
        {[0, 1, 2, 3].map((k) => (
          <Slot key={k} x={L3.slot(k)} y={Y} u={U} a={tThree + 12 + k * 2} bad={f >= tOneGap && k === emp} />
        ))}
        {[0, 1, 2, 3].map((k) => (f >= tFour && k !== (f >= tOneGap ? emp : 3) ? <Tile key={k} x={L3.slot(k)} y={Y} d={2} u={U} a={tFour + k * 4} /> : null))}
        <SlotNums m={3} x0={70} y={Y} u={U} ts={[0, 16, 32, 48].map((o) => tOneGap + o)} at={tOneGap} cur={emp} />
        <Say x={364} y={Y + 180} a={tOneGap} color={RED}>one gap stays empty</Say>
      </Win>
      {/* L3 */}
      <Win a={tSingle} b={e(4)}>
        <Tile x={L1.teal(0)} y={Y} d={1} u={U} a={tSingle} />
        {[0, 1].map((k) => (
          <Slot key={k} x={L1.slot(k)} y={Y} u={U} a={tSingle + 6 + k * 3} />
        ))}
        <Strip x={110} y={Y - 160} ds={[2, 2, 2, 2]} ts={wf(scene, 3, 'four two')} u={U} red={[0, 1, 2, 3]} />
        <Cross x={600} y={Y - 120} a={tToo} />
        <Tag x={420} y={Y + 150} a={wf(scene, 3, 'just two')} color={RED}>only 2 gaps</Tag>
      </Win>
      {/* L4 + L5 */}
      <EqSplit x={110} y={260} parts={[['1', tAdd[0]], ['{}+ 8', tAdd[1]], ['{}+ 15', tAdd[2]], ['{}+ 4', tAdd[3]], ['{}=', tAdd[3] + 14]]} size={80} />
      <Confetti x={1070} y={300} start={tAns} seed={28} />
      <Ans x={1070} y={300} a={tAns} value="28" />
      <Chime at={eAns} />
    </Bg>
  );
};

// =============== RECAP ===============
const Recap: SceneComponent = ({ scene }) => {
  const L = lay(4, 540);
  const Y = 520;
  const tLine = wf(scene, 0, 'line up');
  const tPick = wf(scene, 0, 'pick gaps');
  const tl = sq(scene, 1, 'leap small leap');
  const tSee = wf(scene, 1, 'see you');
  return (
    <Bg>
      <Card x={160} y={170} w={1600} a={wf(scene, 0, 'the big idea')} b={tl[0] - 4} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        Line up the others, <span style={{ color: PUR }}>then pick gaps</span>
      </Card>
      <Win a={tLine} b={tl[0] - 4}>
        {[0, 1, 2, 3].map((j) => (
          <Tile key={j} x={L.teal(j)} y={Y} d={1} a={tLine + j * 5} />
        ))}
        {[0, 1, 2, 3, 4].map((k) => (
          <Slot key={k} x={L.slot(k)} y={Y} a={tPick - 14 + k * 2} />
        ))}
        <Tile x={L.slot(2)} y={Y} d={2} a={tPick + 4} from={130} />
      </Win>
      <Strip x={750} y={470} ds={[2, 1, 2]} ts={tl} u={84} />
      <SignOff start={tSee} text="See you next time!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-idea': S1Idea,
  'sol1-zero-one': S1ZeroOne,
  'sol1-two': S1Two,
  'sol1-three': S1Three,
  'sol1-total': S1Total,
  sol2: S2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail: the staircase, Leo, and two big leaps that meet ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">No two</span>, <span key="b" style={{ color: PUR }}>in a row?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, overflow: 'visible' }}>
      <div style={{ position: 'absolute', left: -52, top: -60, width: 1920, height: 1080, transform: 'scale(0.7)', transformOrigin: '0 0' }}>
        <Stairs n={8} labels={false} />
        <Hop from={0} to={2} a={-100} dur={1} />
        <Hop from={2} to={4} a={-100} dur={1} />
        <Leo />
        <Cross x={geo(8).cx(2)} y={geo(8).top(2) - 170} a={-100} size={150} />
        <Tile x={150} y={130} d={2} u={110} a={-100} />
        <Tile x={150 + 220} y={130} d={2} u={110} a={-100} red />
      </div>
    </div>
  </ThumbFrame>
);
