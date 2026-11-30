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

export const SLUG = '2026-11-29-lea-shelf-books';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // taken
const OK = C.green;
const VIO = C.violet; // gaps
const VT = 'rgba(123, 97, 255, 0.14)';
const AMB = C.amber;
const RED = C.red;
const MET = '#6f7a8c';
const GREY = '#9aa3ad';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, fr]) => w.split('-').map((p) => [p, fr] as [string, number]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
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

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

/** Red round cross. */
const XMark: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 76 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.66, fontWeight: 900, lineHeight: 1, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 4px 12px rgba(239,67,67,0.35)' }}>
      ✕
    </div>
  );
};
const TickMark: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 76 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.66, fontWeight: 900, lineHeight: 1, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      ✓
    </div>
  );
};

// ---------- the shelf (numbered books on a plank) ----------
const BCOL = ['#9ec5fe', '#ffd98a', '#c3b5ff', '#ffc29a', '#8fd8e8', '#f3b6d9', '#d9c7a3', '#aebcff', '#b8e0f6', '#ffe08f', '#d2b8ff', '#ffcdb0'];
type Rng = [number, number];
const bkx = (x: number, pad: number, bw: number, gap: number, i: number) => x + pad + i * (bw + gap) + bw / 2;
const Shelf: React.FC<{ x: number; y: number; n?: number; bw?: number; bh?: number; gap?: number; pad?: number; fs?: number; start?: number; end?: number; lifts?: Record<number, Rng>; dims?: Record<number, Rng>; labels?: boolean }> = ({
  x, y, n = 8, bw = 150, bh = 300, gap = 20, pad = 40, fs = 56, start = 0, end = INF, lifts = {}, dims = {}, labels = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const total = n * bw + (n - 1) * gap;
  const L = Math.round(bh * 0.2);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: x, top: y, width: total + 2 * pad, height: Math.max(22, bh * 0.08), borderRadius: 10, background: 'linear-gradient(#c28f5c, #9c6c3f)', boxShadow: '0 6px 14px rgba(80,50,20,0.25)' }} />
      {Array.from({ length: n }, (_, i) => {
        const lr = lifts[i + 1];
        const dr = dims[i + 1];
        const lift = lr ? ease(f, lr[0], 8) * (1 - ease(f, lr[1], 8)) : 0;
        const dim = dr ? ease(f, dr[0], 8) * (1 - ease(f, dr[1], 8)) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + pad + i * (bw + gap), top: y - bh - lift * L, width: bw, height: bh, boxSizing: 'border-box', borderRadius: '10px 10px 3px 3px', background: BCOL[i % BCOL.length],
            border: `${lift > 0.5 ? 6 : 0}px solid ${GRN}`, boxShadow: lift > 0.2 ? `0 10px 18px rgba(12,194,129,0.35)` : '0 3px 8px rgba(30,40,80,0.18)', opacity: 1 - 0.45 * dim, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', paddingTop: bh * 0.12 }}>
            {labels && <div style={{ fontSize: fs, fontWeight: 900, color: '#2b2f3a', lineHeight: 1 }}>{i + 1}</div>}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: bh * 0.14, height: Math.max(4, bh * 0.03), background: 'rgba(255,255,255,0.65)' }} />
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: bh * 0.07, height: Math.max(4, bh * 0.03), background: 'rgba(255,255,255,0.45)' }} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- the gap picture: grey books left behind, purple gap slots, green books dropped in ----------
const GapRow: React.FC<{ x: number; y: number; m: number; ew: number; eh: number; sp?: number; slotStart: (g: number) => number; bookStart?: number; fills?: Record<number, Rng>; flash?: Record<number, Rng>; off?: number[]; start?: number; end?: number }> = ({
  x, y, m, ew, eh, sp = 4, slotStart, bookStart = 0, fills = {}, flash = {}, off = [], start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pitch = ew + sp;
  const total = (2 * m + 1) * pitch - sp;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x - 20, top: y, width: total + 40, height: 20, borderRadius: 8, background: 'linear-gradient(#c28f5c, #9c6c3f)', opacity: ease(f, start, 8) }} />
      {Array.from({ length: m }, (_, k) => (
        <div key={`b${k}`} style={{ position: 'absolute', left: x + (2 * k + 1) * pitch, top: y - eh, width: ew, height: eh, borderRadius: '8px 8px 3px 3px', background: '#c7ccd4', border: '3px solid #aab1bc', boxSizing: 'border-box', opacity: ease(f, bookStart, 8), transform: `translateY(${(1 - ease(f, bookStart, 10)) * 20}px)` }} />
      ))}
      {Array.from({ length: m + 1 }, (_, g) => {
        const s = slotStart(g);
        const fr = fills[g];
        const filled = fr && f >= fr[0] && f < fr[1];
        const fl = flash[g] && f >= flash[g][0] && f < flash[g][1];
        const isOff = off.includes(g);
        const gx = x + 2 * g * pitch;
        const p = ease(f, s, 10);
        return (
          <div key={`g${g}`}>
            {f >= s && (
              <>
                <div style={{ position: 'absolute', left: gx, top: y - eh, width: ew, height: eh, boxSizing: 'border-box', borderRadius: 10, border: `4px dashed ${isOff ? GREY : fl ? AMB : VIO}`, background: fl ? 'rgba(245,159,10,0.22)' : isOff ? 'rgba(154,163,173,0.12)' : VT, opacity: p * (filled ? 0.35 : 1), transform: `scale(${0.8 + 0.2 * pop(f, s)})`, transformOrigin: '50% 100%' }} />
                <div style={{ position: 'absolute', left: gx + ew / 2 - 12, top: y + 24, width: 0, height: 0, borderLeft: '12px solid transparent', borderRight: '12px solid transparent', borderBottom: `18px solid ${isOff ? GREY : fl ? AMB : VIO}`, opacity: p }} />
              </>
            )}
            {filled && (
              <div style={{ position: 'absolute', left: gx + 3, top: y - eh + 3 - (1 - ease(f, fr[0], 9)) * 130, width: ew - 6, height: eh - 6, borderRadius: '8px 8px 3px 3px', background: GRN, boxShadow: '0 6px 14px rgba(12,194,129,0.4)', opacity: ease(f, fr[0], 6) }} />
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and the five lettered choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Eight books')} stand on a shelf. Lea takes {mk(m2, 'at least one book')}, and she {mk(m3, 'never takes two books that stand next to each other')}. {mk(m4, 'How many ways')} can she choose her books?
    </div>
  );
};
const CHOICES = ['33', '34', '54', '55', '89'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the sizes table (taken | stay | gaps | ways) ----------
type Cell = [string, number][];
const CX = [150, 340, 530, 720];
const TR = (i: number) => 290 + i * 90;
const SizeTable: React.FC<{ rows: Cell[][]; glow?: number }> = ({ rows, glow = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {f >= glow && <div style={{ position: 'absolute', left: CX[3] - 98, top: 180, width: 196, height: 580, borderRadius: 28, border: `5px solid ${AMB}`, background: 'rgba(245,159,10,0.12)', opacity: ease(f, glow, 10) }} />}
      {['taken', 'stay', 'gaps', 'ways'].map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: CX[i] - 95, top: 196, width: 190, textAlign: 'center', fontSize: 50, fontWeight: 800, color: i === 3 ? GRN : MET }}>{h}</div>
      ))}
      <div style={{ position: 'absolute', left: 55, top: 270, width: 790, height: 5, borderRadius: 3, background: C.line }} />
      {rows.map((r, ri) =>
        r.map((cell, ci) => {
          const cur = [...cell].reverse().find(([, s]) => f >= s);
          if (!cur) return null;
          const s = cur[1];
          const t = cur[0];
          return (
            <div key={`${ri}-${ci}`} style={{ position: 'absolute', left: CX[ci] - 95, top: TR(ri), width: 190, textAlign: 'center', fontSize: 62, fontWeight: 900, lineHeight: 1.1,
              color: t === '?' ? AMB : t === '–' ? RED : ci === 3 ? GRN : C.ink, opacity: ease(f, s, 8), transform: `scale(${0.8 + 0.2 * pop(f, s)})` }}>
              {t}
            </div>
          );
        }),
      )}
    </>
  );
};

// ---------- the walk table (book | Taken | Skipped) ----------
const WX = { lab: 60, tk: 430, sk: 700 };
const WY = (i: number) => 262 + i * 60;
const Pointer: React.FC<{ x: number; y: number; n: number; bw: number; gap: number; pad: number; steps: [number, number][] }> = ({ x, y, n, bw, gap, pad, steps }) => {
  const f = useCurrentFrame();
  const cur = [...steps].reverse().find(([s]) => f >= s);
  if (!cur) return null;
  const si = steps.indexOf(cur);
  const prev = si > 0 ? steps[si - 1][1] : cur[1];
  const px = (i: number) => bkx(x, pad, bw, gap, Math.min(n - 1, i));
  const cx = px(prev) + (px(cur[1]) - px(prev)) * ease(f, cur[0], 12);
  return <div style={{ position: 'absolute', left: cx - 40, top: y, width: 80, textAlign: 'center', fontSize: 64, lineHeight: 1, color: VIO, opacity: ease(f, steps[0][0], 8) }}>▼</div>;
};
type WRow = { book: string; tk: string; sk: string; sL: number; sT: number; sS: number };
const WalkTable: React.FC<{ rows: WRow[]; head?: number; ghost?: [number, number, number?] }> = ({ rows, head = 0, ghost }) => {
  const f = useCurrentFrame();
  const cellS: React.CSSProperties = { position: 'absolute', width: 170, textAlign: 'center', fontSize: 54, fontWeight: 900, lineHeight: 1 };
  return (
    <>
      <div style={{ position: 'absolute', left: WX.tk - 100, top: 190, width: 200, textAlign: 'center', fontSize: 54, fontWeight: 900, color: GRN, opacity: ease(f, head, 10) }}>Taken</div>
      <div style={{ position: 'absolute', left: WX.sk - 110, top: 190, width: 220, textAlign: 'center', fontSize: 54, fontWeight: 900, color: MET, opacity: ease(f, head, 10) }}>Skipped</div>
      <div style={{ position: 'absolute', left: 50, top: 252, width: 800, height: 5, borderRadius: 3, background: C.line, opacity: ease(f, head, 10) }} />
      {ghost && f >= ghost[0] && f < ghost[1] && [WX.tk, WX.sk].map((cx) => (
        <div key={cx} style={{ position: 'absolute', left: cx - 70, top: (ghost[2] ?? WY(1)) - 4, width: 140, height: 62, boxSizing: 'border-box', borderRadius: 14, border: `4px dashed ${C.line}`, opacity: ease(f, ghost[0], 8) * (1 - ease(f, ghost[1] - 6, 6)) }} />
      ))}
      {rows.map((r, i) => {
        const y = WY(i);
        const prevY = WY(Math.max(0, i - 1));
        const mv = (s: number, fromX: number, toX: number) => ({ opacity: ease(f, s, 8), transform: `translate(${(fromX - toX) * (1 - ease(f, s, 16))}px, ${(prevY - y) * (1 - ease(f, s, 16))}px)` });
        return (
          <div key={i}>
            {f >= r.sL && <div style={{ position: 'absolute', left: WX.lab, top: y, fontSize: 50, fontWeight: 800, lineHeight: 1.05, color: C.ink, opacity: ease(f, r.sL, 8) }}>{r.book}</div>}
            {f >= r.sT && <div style={{ ...cellS, left: WX.tk - 85, top: y, color: GRN, ...mv(r.sT, i === 0 ? WX.tk : WX.sk, WX.tk) }}>{r.tk}</div>}
            {f >= r.sS && <div style={{ ...cellS, left: WX.sk - 85, top: y, color: MET, ...mv(r.sS, i === 0 ? WX.sk : (WX.tk + WX.sk) / 2, WX.sk) }}>{r.sk}</div>}
          </div>
        );
      })}
    </>
  );
};
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color: string }> = ({ x1, y1, x2, y2, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hs = 22;
  const pts = [[ex, ey], [ex - hs * Math.cos(a - 0.45), ey - hs * Math.sin(a - 0.45)], [ex - hs * Math.cos(a + 0.45), ey - hs * Math.sin(a + 0.45)]].map((q) => q.join(',')).join(' ');
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <polygon points={pts} fill={color} />
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const rule = wf(scene, 0, 'never two');
  const sbs = wf(scene, 0, 'side by side');
  const back = wf(scene, 0, 'how many') - 4;
  const SX = 210, SY = 640, BW = 150, GP = 20, PAD = 40;
  const cx = (bkx(SX, PAD, BW, GP, 3) + bkx(SX, PAD, BW, GP, 4)) / 2;
  return (
    <>
      <Shelf x={SX} y={SY} lifts={{ 4: [sbs - 6, back], 5: [sbs - 6, back] }} />
      <XMark x={cx} y={SY - 190} start={sbs} end={back + 4} size={96} />
      <Chip x={960} y={730} center start={wf(scene, 0, 'how many')} color={VIO} size={68}>How many ways?</Chip>
      <Label x={960} y={190} start={rule} end={back} size={60} color={C.muted}>never two side by side</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const p4 = [wf(scene, 3, 'thirty three'), wf(scene, 3, 'thirty four'), wf(scene, 3, 'fifty four'), wf(scene, 3, 'fifty five'), wf(scene, 3, 'eighty nine')];
  return (
    <>
      <Shelf x={488} y={270} bw={100} bh={130} gap={12} pad={30} fs={48} />
      <QCard y={330} w={1800} sz={50} m1={wf(scene, 1, 'eight books')} m2={wf(scene, 1, 'at least one')} m3={wf(scene, 2, 'never takes')} m4={wf(scene, 2, 'how many ways')} />
      <ChoiceRow x={150} y={590} size={56} pulses={p4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const a = wf(scene, 0, 'which books');
  const b13 = wf(scene, 1, 'one and three');
  const b34 = wf(scene, 1, 'three and four');
  const none = wf(scene, 1, 'taking nothing');
  const SX = 60, SY = 780, BW = 90, GP = 12, PAD = 30;
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={395} size={48} />
      <Shelf x={SX} y={SY} bw={BW} bh={120} gap={GP} pad={PAD} fs={48}
        lifts={{ 2: [a, L2 - 4], 6: [a, L2 - 4], 1: [b13, b34 - 8], 3: [b13, none - 8], 4: [b34, none - 8] }} />
      <Label x={1000} y={478} center={false} size={52} color={VIO} start={a}>What we know</Label>
      <Label x={1000} y={530} center={false} w={860} size={48} start={a}>Only WHICH books matter,<br />not the order</Label>
      <TickMark x={972} y={686} start={b13} size={52} />
      <Label x={1020} y={661} center={false} size={48} color={OK} start={b13}>books 1 and 3: fine</Label>
      <XMark x={972} y={752} start={b34} size={52} />
      <Label x={1020} y={727} center={false} size={48} color={RED} start={b34}>books 3 and 4: neighbors</Label>
      <XMark x={972} y={818} start={none} size={52} />
      <EmptyThumb x={1010} y={810} start={none} w={90} x2={false} />
      <Label x={1120} y={793} center={false} size={48} start={none}>nothing: doesn't count</Label>
    </>
  );
};
const EmptyThumb: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; x2?: boolean }> = ({ x, y, start, end = INF, w = 130, x2 = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 18, borderRadius: 7, background: 'linear-gradient(#c28f5c, #9c6c3f)', opacity: ease(f, start, 10) }}>
      {x2 && <div style={{ position: 'absolute', left: w / 2 - 22, top: -62, fontSize: 56, fontWeight: 900, color: RED, lineHeight: 1 }}>✕</div>}
    </div>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={540} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: gaps ----------
const Gaps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L2b = at(scene, 2), L4 = at(scene, 4);
  const t0 = wf(scene, 3, 'each book');
  const fills: Record<number, Rng> = { 0: [t0 + 10, INF], 2: [t0 + 24, INF], 5: [t0 + 38, INF] }; // shelf spots 1, 4, 8
  const bt = wf(scene, 2, 'between each pair');
  return (
    <>
      <Label x={960} y={200} start={0} end={L2} size={70} weight={900}>Sort by how many books she takes</Label>
      <Win from={L2} to={L4}>
        <GapRow x={230} y={640} m={5} ew={110} eh={230} sp={10} slotStart={(g) => bt + (g === 0 ? -50 : g * 14)} bookStart={wf(scene, 1, 'line up')} fills={fills} start={L2} />
        <Label x={960} y={200} start={L2b} size={60} color={VIO}>a gap between each pair, and at each end</Label>
      </Win>
      <Chip x={960} y={750} center start={wf(scene, 3, 'never touch')} end={L4} color={OK} soft size={52}>never touching</Chip>
      <Win from={L4} to={INF}>
        <Shelf x={210} y={700} lifts={{ 1: [L4 + 6, INF], 4: [L4 + 6, INF], 8: [L4 + 6, INF] }} />
        <Chip x={960} y={150} center start={wf(scene, 4, 'count gap choices')} color={VIO} size={60}>count gap choices</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: sizes ----------
const Sizes: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const GX = 960, GY = 780;
  const slotAt = (i: number, ph: string, base = 0) => (g: number) => wf(scene, i, ph) + base + g * 5;
  // L1 hop
  const a1 = wf(scene, 0, 'making');
  const b1 = wf(scene, 0, 'eight ways');
  const hop = (k: number) => a1 + Math.round(((b1 - a1) * k) / 8);
  const hopFills: Record<number, Rng> = {};
  for (let g = 0; g < 8; g++) hopFills[g] = [hop(g), g === 7 ? INF : hop(g + 1)];
  const cnt = (f: number) => Math.max(0, Math.min(8, [0, 1, 2, 3, 4, 5, 6, 7].filter((g) => f >= hop(g)).length));
  const rows: Cell[][] = [
    [[['1', wf(scene, 0, 'one book')]], [['7', wf(scene, 0, 'seven stay')]], [['8', wf(scene, 0, 'eight gaps')]], [['8', b1]]],
    [[['2', wf(scene, 1, 'two books')]], [['6', wf(scene, 1, 'six stay')]], [['7', wf(scene, 1, 'seven gaps')]], [['?', wf(scene, 1, 'seven gaps')], ['21', wf(scene, 2, 'twenty one')]]],
    [[['3', wf(scene, 3, 'three books')]], [['5', wf(scene, 3, 'five stay')]], [['6', wf(scene, 3, 'six gaps')]], [['20', wf(scene, 4, 'twenty ways')]]],
    [[['4', wf(scene, 5, 'four books')]], [['4', wf(scene, 5, 'four stay')]], [['5', wf(scene, 5, 'five gaps')]], [['5', wf(scene, 5, 'five ways')]]],
    [[['5', wf(scene, 6, 'five books')]], [['3', wf(scene, 6, 'three stay')]], [['4', wf(scene, 6, 'four gaps')]], [['–', wf(scene, 6, "won't")]]],
  ];
  const e5 = wf(scene, 1, 'five gaps');
  const e2 = wf(scene, 1, 'two ends');
  const fl1: Record<number, Rng> = {};
  for (let g = 1; g <= 5; g++) fl1[g] = [e5, e2 - 2];
  fl1[0] = [e2, L[2] - 6];
  fl1[6] = [e2, L[2] - 6];
  const [s7, t6, t2, t21] = [wf(scene, 2, 'seven choices'), wf(scene, 2, 'six for'), wf(scene, 2, 'over two'), wf(scene, 2, 'twenty one')];
  const [q6, q5, q4] = sq(scene, 3, 'six five four', 'gaps');
  const q6b = wf(scene, 4, 'divide by six');
  const q20 = wf(scene, 4, 'twenty ways');
  const qo = wf(scene, 4, 'six orders');
  const g5 = wf(scene, 5, 'choosing four');
  const fills5: Record<number, Rng> = { 0: [g5, INF], 1: [g5 + 8, INF], 3: [g5 + 16, INF], 4: [g5 + 24, INF] };
  const g6 = wf(scene, 6, 'just four gaps');
  const fills6: Record<number, Rng> = { 0: [g6, INF], 1: [g6 + 8, INF], 2: [g6 + 16, INF], 3: [g6 + 24, INF] };
  const f = useCurrentFrame();
  return (
    <>
      <SizeTable rows={rows} />
      {/* L1 */}
      <Win from={0} to={L[1]}>
        <GapRow x={GX} y={GY} m={7} ew={50} eh={160} slotStart={slotAt(0, 'seven stay')} bookStart={wf(scene, 0, 'seven stay')} fills={hopFills} start={0} />
        <Label x={1700} y={420} center start={a1} size={80} weight={900} color={GRN}>×{cnt(f)}</Label>
      </Win>
      {/* L2-L3 */}
      <Win from={L[1]} to={L[3]}>
        <GapRow x={GX + 28} y={GY} m={6} ew={52} eh={160} slotStart={slotAt(1, 'six stay')} bookStart={wf(scene, 1, 'six stay')} flash={fl1}
          fills={{ 1: [wf(scene, 2, 'one book'), INF], 4: [wf(scene, 2, 'the other'), INF] }} start={L[1]} />
        <EqSplit x={960} y={240} parts={[[T`5 + 2 =`, e5], [T`7`, wf(scene, 1, 'seven gaps')]]} />
        <EqSplit x={960} y={400} parts={[[T`7`, s7], [T`{}\times 6`, t6], [T`{}\div 2`, t2], [T`= 21`, t21]]} lastColor={GRN} />
      </Win>
      {/* L4 */}
      <Win from={L[3]} to={L[5]}>
        <GapRow x={GX + 56} y={GY} m={5} ew={56} eh={160} slotStart={slotAt(3, 'five stay')} bookStart={wf(scene, 3, 'five stay')} start={L[3]} />
        <EqSplit x={960} y={400} parts={[[T`6`, q6], [T`{}\times 5`, q5], [T`{}\times 4`, q4], [T`{}\div 6`, q6b], [T`= 20`, q20]]} lastColor={GRN} />
        <Label x={1250} y={500} start={qo} size={52} color={GREY}>3 × 2 × 1 = 6 orders</Label>
      </Win>
      {/* L5 */}
      <Win from={L[5]} to={L[6]}>
        <GapRow x={GX + 84} y={GY} m={4} ew={58} eh={160} slotStart={slotAt(5, 'four stay')} bookStart={wf(scene, 5, 'four stay')} fills={fills5} flash={{ 2: [wf(scene, 5, 'skipping one'), INF] }} start={L[5]} />
        <Label x={1440} y={400} center start={wf(scene, 5, 'skipping one')} color={AMB} size={56}>skip one gap</Label>
      </Win>
      {/* L6 */}
      <Win from={L[6]} to={INF}>
        <GapRow x={GX + 112} y={GY} m={3} ew={62} eh={160} slotStart={slotAt(6, 'three stay')} bookStart={wf(scene, 6, 'three stay')} fills={fills6} start={L[6]} />
        <Label x={1440} y={330} center start={wf(scene, 6, "won't")} color={RED} size={56}>won't fit</Label>
        <ExtraBook x={1440 - 31} y={430} start={wf(scene, 6, "won't")} />
      </Win>
    </>
  );
};
const ExtraBook: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 62, height: 160, borderRadius: '8px 8px 3px 3px', background: GRN, opacity: ease(f, start, 8) }} />
      <XMark x={x + 31} y={y + 80} start={start + 6} size={56} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const [e8, e21, e20, e5] = sq(scene, 0, 'eight twenty twenty five', 'up');
  const rows: Cell[][] = [
    [[['1', -9]], [['7', -9]], [['8', -9]], [['8', -9]]],
    [[['2', -9]], [['6', -9]], [['7', -9]], [['21', -9]]],
    [[['3', -9]], [['5', -9]], [['6', -9]], [['20', -9]]],
    [[['4', -9]], [['4', -9]], [['5', -9]], [['5', -9]]],
    [[['5', -9]], [['3', -9]], [['4', -9]], [['–', -9]]],
  ];
  const w54 = wf(scene, 1, 'fifty four');
  const end = lineEnd(scene, 1);
  return (
    <>
      <SizeTable rows={rows} glow={4} />
      <EqSplit x={960} y={250} size={68} parts={[[T`8`, e8], [T`{}+ 21`, e21], [T`{}+ 20`, e20], [T`{}+ 5 =`, e5], [T`54`, w54]]} lastColor={OK} />
      <Confetti x={1600} y={560} start={w54} seed={54} />
      <Badge x={1600} y={560} value="54" start={w54} />
      <ChoiceRow x={60} y={770} size={48} greenAt={w54} />
      <Chime start={Math.max(end, L2 + 10)} />
    </>
  );
};

// ---------- solution 2: walk along the shelf ----------
const SHX = 1060, SHY = 440, SBW = 80, SGP = 10, SPAD = 30;
const WalkShelf: React.FC<{ steps: [number, number][]; start?: number }> = ({ steps, start = 0 }) => (
  <>
    <Shelf x={SHX} y={SHY} bw={SBW} bh={150} gap={SGP} pad={SPAD} fs={48} start={start} />
    <Pointer x={SHX} y={210} n={8} bw={SBW} gap={SGP} pad={SPAD} steps={steps} />
  </>
);
const Rules: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const rows: WRow[] = [{ book: 'book 1', tk: '1', sk: '1', sL: wf(scene, 3, 'book one'), sT: wf(scene, 3, 'one and one'), sS: wf(scene, 3, 'one and one', 2) }];
  const steps: [number, number][] = [[wf(scene, 0, 'walk along'), 0], [wf(scene, 4, 'on to'), 1]];
  const y0 = WY(0) + 28, GY = 398;
  return (
    <>
      <WalkShelf steps={steps} />
      <WalkTable rows={rows} head={wf(scene, 0, 'two counts')} ghost={[L[4], INF, GY]} />
      <Label x={1000} y={520} center={false} w={880} size={50} color={GRN} start={wf(scene, 1, 'taken counts')} end={L[2]}>Taken: picks that take this book</Label>
      <Label x={1000} y={640} center={false} w={880} size={50} color={MET} start={wf(scene, 1, 'skipped counts')} end={L[2]}>Skipped: picks that leave it</Label>
      <Chip x={1000} y={560} start={wf(scene, 2, 'taking nothing')} end={L[3]} color={AMB} soft size={50}>taking nothing counts (for now)</Chip>
      <Arrow x1={WX.sk - 10} y1={y0 + 24} x2={WX.tk + 30} y2={GY - 8} start={wf(scene, 4, 'only if')} color={GRN} />
      <Label x={1000} y={520} center={false} w={880} size={52} color={GRN} start={wf(scene, 4, 'new taken')}>new Taken = old Skipped</Label>
      <Arrow x1={WX.tk + 10} y1={y0 + 24} x2={WX.sk - 40} y2={GY - 8} start={wf(scene, 5, 'always skip')} color={MET} />
      <Arrow x1={WX.sk + 30} y1={y0 + 24} x2={WX.sk + 30} y2={GY - 8} start={wf(scene, 5, 'always skip', 0, 8)} color={MET} />
      <Label x={1000} y={620} center={false} w={880} size={52} color={MET} start={wf(scene, 5, 'new skipped')}>new Skipped = old Taken<br />+ old Skipped</Label>
    </>
  );
};

const Table: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const [b2, t2, s2, b3, t3, s3, b4, t4, s4] = [
    ...sq(scene, 0, 'two one two', 'book'),
    ...sq(scene, 0, 'three two three', 'skipped'),
    ...sq(scene, 0, 'four three five', 'and three'),
  ];
  const bk = (i: number, p: string) => wf(scene, i, p);
  const nm = (i: number, ph: string) => sq(scene, i, ph);
  const [b5, t5, s5, b6, t6, s6, b7, t7, s7] = nm(1, 'five five eight six eight thirteen seven thirteen twenty');
  const [b8, t8, s8] = nm(2, 'eight twenty thirty');
  const all: WRow[] = [
    { book: 'book 1', tk: '1', sk: '1', sL: -9, sT: -9, sS: -9 },
    { book: 'book 2', tk: '1', sk: '2', sL: bk(0, 'book two'), sT: t2, sS: s2 },
    { book: 'book 3', tk: '2', sk: '3', sL: bk(0, 'book three'), sT: t3, sS: s3 },
    { book: 'book 4', tk: '3', sk: '5', sL: bk(0, 'book four'), sT: t4, sS: s4 },
    { book: 'book 5', tk: '5', sk: '8', sL: bk(1, 'book five'), sT: t5, sS: s5 },
    { book: 'book 6', tk: '8', sk: '13', sL: bk(1, 'book six'), sT: t6, sS: s6 },
    { book: 'book 7', tk: '13', sk: '21', sL: bk(1, 'book seven'), sT: t7, sS: s7 },
    { book: 'book 8', tk: '21', sk: '34', sL: bk(2, 'book eight'), sT: t8, sS: s8 },
  ];
  const steps: [number, number][] = [[-9, 0], [b2, 1], [b3, 2], [b4, 3], [bk(1, 'book five'), 4], [bk(1, 'book six'), 5], [bk(1, 'book seven'), 6], [bk(2, 'book eight'), 7]];
  const w21 = wf(scene, 2, 'twenty one');
  const w34 = wf(scene, 2, 'thirty four');
  const w55 = wf(scene, 2, 'fifty five');
  const m55 = wf(scene, 3, 'fifty five');
  const w54 = wf(scene, 4, 'fifty four');
  const end = lineEnd(scene, 4);
  return (
    <>
      <WalkShelf steps={steps} />
      <WalkTable rows={all} head={-9} />
      <Win from={0} to={L[5]}>
        <EqSplit x={1000} y={530} parts={[[T`21 + 34 =`, w21], [T`55`, w55]]} lastColor={C.ink} />
        <XMark x={1030} y={809} start={L[3] + 6} size={56} />
        <EmptyThumb x={1075} y={800} start={L[3] + 6} w={250} x2={false} />
        <Label x={1350} y={776} center={false} size={50} color={MET} start={L[3] + 6}>no books</Label>
        <EqSplit x={1000} y={640} parts={[[T`55 - 1 =`, m55], [T`54`, w54]]} lastColor={OK} />
        <Confetti x={1700} y={700} start={w54} seed={5} />
        <Label x={1700} y={480} start={w54} size={60} weight={900} color={OK}>again</Label>
        <Badge x={1700} y={700} value="54" start={w54} />
      </Win>
      <Chime start={end} />
      <Label x={1000} y={560} center={false} w={880} size={50} color={VIO} weight={900} start={wf(scene, 5, 'when would')}>When to use it</Label>
      <PillBox x={1000} y={640} w={860} start={wf(scene, 5, 'long')}>long shelf: counting each size gets slow</PillBox>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const cD = wf(scene, 0, 'fifty five');
  const cB = wf(scene, 1, 'thirty four');
  const cA = wf(scene, 3, 'thirty three');
  const cE = wf(scene, 5, 'eighty nine');
  const f = useCurrentFrame();
  const cur = f >= L[5] ? 3 : f >= L[3] ? 2 : f >= L[1] ? 1 : 0;
  const hd = (k: number, x: number, s: number, t: string) => (
    <div key={k} style={{ position: 'absolute', left: x, top: 150, opacity: f < s ? 0 : cur === k ? 1 : 0.4, transform: `scale(${f < s ? 0 : pop(f, s) * (cur === k ? 1 : 0.92)})`, transformOrigin: '0 50%', background: '#fff', border: `5px solid ${RED}`, color: RED, borderRadius: 999, padding: '4px 30px', fontSize: 56, fontWeight: 900 }}>{t}</div>
  );
  const CY = 250;
  // B card pieces
  const t34 = wf(scene, 1, 'thirty four');
  const [a1, a2, a3, a4] = sq(scene, 3, 'seven fifteen ten one', 'end gap');
  return (
    <>
      {hd(0, 80, cD, 'D  55')}
      {hd(1, 480, cB, 'B  34')}
      {hd(2, 880, cA, 'A  33')}
      {hd(3, 1280, cE, 'E  89')}
      {/* D: 55 */}
      <Card x={60} y={CY} w={1800} h={590} start={L[0]} end={L[1]} />
      <Win from={L[0]} to={L[1]}>
        <Chip x={140} y={320} start={wf(scene, 0, 'counts taking nothing')} color={RED} soft size={56}>counts taking nothing</Chip>
        <EmptyThumb x={200} y={660} start={wf(scene, 0, 'counts taking nothing')} w={520} />
        <Label x={860} y={560} center={false} w={940} size={60} color={C.ink} start={wf(scene, 0, 'at least one')}>but Lea takes at least one book</Label>
      </Win>
      {/* B: 34 */}
      <Card x={60} y={CY} w={1800} h={590} start={L[1]} end={L[3]} />
      <Win from={L[1]} to={L[3]}>
        <div style={{ position: 'absolute', left: 340, top: 330, width: 200, textAlign: 'center', fontSize: 54, fontWeight: 900, color: GRN }}>Taken</div>
        <div style={{ position: 'absolute', left: 600, top: 330, width: 240, textAlign: 'center', fontSize: 54, fontWeight: 900, color: MET }}>Skipped</div>
        <Label x={110} y={430} center={false} size={52} start={wf(scene, 1, 'book eight')}>book 8</Label>
        <div style={{ position: 'absolute', left: 345, top: 420, width: 190, height: 80, boxSizing: 'border-box', borderRadius: 16, border: `4px dashed ${C.line}` }} />
        <Label x={440} y={425} size={62} weight={900} color={RED} start={wf(scene, 2, 'twenty one')}>21</Label>
        <Label x={720} y={425} size={62} weight={900} color={MET} start={t34}>34</Label>
        <Ring x={590} y={410} w={260} h={100} start={t34 + 8} />
        <Label x={960} y={410} center={false} w={880} size={52} color={RED} start={wf(scene, 2, 'misses all')}>missed: 21 picks that take book 8</Label>
        <Chip x={960} y={590} start={wf(scene, 2, 'still counts')} color={RED} soft size={52}>still counts taking nothing</Chip>
      </Win>
      {/* A: 33 */}
      <Card x={60} y={CY} w={1800} h={590} start={L[3]} end={L[5]} />
      <Win from={L[3]} to={L[5]}>
        <GapRow x={160} y={600} m={5} ew={64} eh={170} sp={6} slotStart={(g) => wf(scene, 3, 'forgot') + g * 8} bookStart={wf(scene, 3, 'forgot')} off={[5]} start={L[3]} />
        <Label x={160 + 10 * 70 - 40} y={370} center start={wf(scene, 3, 'end gap')} color={RED} size={52}>forgot it</Label>
        <EqSplit x={140} y={680} parts={[[T`7`, a1], [T`{}+ 15`, a2], [T`{}+ 10`, a3], [T`{}+ 1 = 33`, a4]]} />
        <Shelf x={1100} y={560} n={7} bw={60} bh={150} gap={8} pad={30} fs={48} start={L[4]} />
        <Chip x={1100} y={640} start={wf(scene, 4, 'one book short')} color={RED} soft size={52}>one book short</Chip>
        <Label x={1100} y={330} center={false} size={52} color={RED} start={wf(scene, 4, 'shelf of seven')}>a shelf of 7 books</Label>
      </Win>
      {/* E: 89 */}
      <Card x={60} y={CY} w={1800} h={590} start={L[5]} />
      <Win from={L[5]} to={INF}>
        <Label x={140} y={330} center={false} size={110} weight={900} color={RED} start={wf(scene, 6, 'eighty nine')}>89</Label>
        <Label x={140} y={490} center={false} size={52} start={wf(scene, 5, 'ninth book')}>book 9</Label>
        {[470, 700].map((cx) => (
          <div key={cx} style={{ position: 'absolute', left: cx - 100, top: 480, width: 200, height: 80, boxSizing: 'border-box', borderRadius: 16, border: `4px dashed ${RED}`, opacity: f >= wf(scene, 5, 'ninth book') ? 1 : 0 }} />
        ))}
        <Label x={470} y={410} size={48} color={GRN} start={wf(scene, 5, 'ninth book')}>Taken</Label>
        <Label x={700} y={410} size={48} color={MET} start={wf(scene, 5, 'ninth book')}>Skipped</Label>
        <Label x={470} y={485} size={62} weight={900} color={GRN} start={wf(scene, 6, 'thirty four')}>34</Label>
        <Label x={700} y={485} size={62} weight={900} color={MET} start={wf(scene, 6, 'fifty five')}>55</Label>
        <Chip x={140} y={650} start={wf(scene, 5, 'kept the')} color={RED} soft size={52}>no book 9; empty pick kept</Chip>
      </Win>
    </>
  );
};
const PillBox: React.FC<{ x: number; y: number; w: number; start: number; children: React.ReactNode }> = ({ x, y, w, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', border: `4px solid ${VIO}`, borderRadius: 36, background: '#fff', padding: '8px 28px', fontSize: 50, fontWeight: 800, lineHeight: 1.2, color: VIO, opacity: ease(f, start, 10) }}>{children}</div>;
};
const Ring: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - w / 2 + 130, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 40, border: `6px solid ${AMB}`, opacity: ease(f, start, 8), transform: `scale(${0.9 + 0.1 * pop(f, start)})` }} />;
};

// ---------- variant ----------
const VSX = 60, VSY = 640, VBW = 100, VGP = 14, VPAD = 40;
const VCard: React.FC<{ a?: number; b?: number; sz?: number; y?: number; w?: number }> = ({ a = INF, b = INF, sz = 56, y = 190, w = 1800 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      {mk(a, '12 books')} on a shelf. Lea takes {mk(b, 'exactly 4')}, never two side by side.
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard a={wf(scene, 0, 'twelve')} b={wf(scene, 0, 'exactly four')} />
    <Shelf x={VSX + 150} y={VSY + 50} n={12} bw={100} bh={230} gap={VGP} pad={VPAD} fs={48} />
    <Chip x={960} y={745} center start={wf(scene, 1, 'how many')} color={GRN} size={60}>How many ways?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard sz={56} w={1300} y={170} />
    <Shelf x={60} y={720} n={12} bw={70} bh={140} gap={10} pad={30} fs={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const end = lineEnd(scene, 3);
  const [f4, f8, f9, f7] = [
    wf(scene, 0, 'four taken'), wf(scene, 0, 'eight stay'), wf(scene, 0, 'nine gaps'), wf(scene, 0, 'seven between'),
  ];
  const [m9, m8, m7, m6] = sq(scene, 1, 'nine eight seven six', 'gaps');
  const m3024 = wf(scene, 1, 'three thousand');
  const [d4, d3, d2, d1] = sq(scene, 2, 'four three two one', 'in');
  const d24 = wf(scene, 2, 'twenty four');
  const c24 = wf(scene, 2, 'divide');
  const w126 = wf(scene, 3, 'one hundred');
  const fills: Record<number, Rng> = { 1: [wf(scene, 1, 'choose four'), INF], 3: [wf(scene, 1, 'choose four', 0, 8), INF], 5: [wf(scene, 1, 'choose four', 0, 16), INF], 8: [wf(scene, 1, 'choose four', 0, 24), INF] };
  const gx = 1000;
  return (
    <>
      <GapRow x={gx} y={560} m={8} ew={44} eh={170} sp={4} slotStart={(g) => f9 - 40 + g * 4} bookStart={f8} fills={fills} start={0} />
      <EqSplit x={80} y={190} parts={[[T`12 - 4 =`, f4], [T`8`, f8]]} />
      <EqSplit x={80} y={290} parts={[[T`7 + 2 =`, f7], [T`9`, f9]]} />
      <EqSplit x={80} y={400} parts={[[T`9`, m9], [T`{}\times 8`, m8], [T`{}\times 7`, m7], [T`{}\times 6`, m6], [T`= 3024`, m3024]]} />
      <EqSplit x={80} y={500} parts={[[T`4`, d4], [T`{}\times 3`, d3], [T`{}\times 2`, d2], [T`{}\times 1`, d1], [T`= 24`, d24]]} />
      <EqSplit x={80} y={600} parts={[[T`3024 \div 24 =`, c24], [T`126`, w126]]} lastColor={OK} />
      <Win from={L[3]} to={INF}>
        <Confetti x={1400} y={740} start={w126} seed={126} />
        <Badge x={1400} y={740} value="126" start={w126} />
        <Label x={1660} y={715} start={w126} size={56} weight={900} color={OK}>ways</Label>
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={180} start={wf(scene, 0, 'give each')} end={L2} size={64} weight={900} w={1700} center>Give each taken book its own gap among the books left behind, ends included.</Label>
      <GapRow x={620} y={720} m={4} ew={80} eh={230} sp={8} slotStart={(g) => wf(scene, 0, 'its own') + g * 8} bookStart={wf(scene, 0, 'books left')} fills={{ 0: [wf(scene, 0, 'taken book'), L2], 2: [wf(scene, 0, 'taken book', 0, 10), L2], 4: [wf(scene, 0, 'taken book', 0, 20), L2] }} start={0} end={L2} />
      <Label x={960} y={190} start={wf(scene, 1, 'count the')} end={L3 + 400} size={64} weight={900} color={GRN} w={1700}>Count the gaps for each size, choose, and add.</Label>
      <Chip x={960} y={400} center start={wf(scene, 1, 'then ask')} end={L3 + 400} color={VIO} soft size={60}>Does taking nothing count?</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy reading!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-gaps': Gaps,
  'sol1-sizes': Sizes,
  'sol1-total': Total,
  'sol2-rules': Rules,
  'sol2-table': Table,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the shelf with two neighbors lifted and crossed out. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ color: RED }}>Never</span>, 'Side', 'by Side?']}>
    <div style={{ position: 'relative', width: 640, height: 480 }}>
      <Shelf x={40} y={370} bw={56} bh={190} gap={8} pad={24} labels={false} start={-9} lifts={{ 4: [-9, INF], 5: [-9, INF] }} />
      <XMark x={40 + 24 + 4 * 64 - 4} y={230} start={-9} size={86} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
