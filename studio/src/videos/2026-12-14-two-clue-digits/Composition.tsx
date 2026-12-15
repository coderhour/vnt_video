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

export const SLUG = '2026-12-14-two-clue-digits';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // teal: clue one
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber; // eleven test
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (whitespace tokens; hyphenated numbers are one token). */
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
/** Frames of a run of spoken words in order (other words skipped); `after` = a phrase to start behind. */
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

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');
const D_ = vc('D');
const tx = (s: string, size = 60, color: string = C.ink) => <Tex tex={s} size={size} color={color} />;
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- building blocks ----------
type Part = [React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are plain text. */
const Seq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; gap?: number; start?: number; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, gap = 14, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size, fontWeight: 800, color }}>
          {t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Empty answer box that fills with `value` at `at`. */
const AnsBox: React.FC<{ show: number; fillAt: number; value: string; w?: number }> = ({ show, fillAt, value, w = 170 }) => {
  const f = useCurrentFrame();
  const filled = f >= fillAt;
  const p = filled ? pop(f, fillAt) : 1;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: w, height: 112, boxSizing: 'border-box', borderRadius: 24, border: `6px ${filled ? 'solid' : 'dashed'} ${filled ? OK : MET}`, background: filled ? OK : '#fff', color: '#fff', fontSize: 84, fontWeight: 900, opacity: ease(f, show, 8), transform: `scale(${Math.min(1.15, p)})` }}>
      {filled ? value : ''}
    </span>
  );
};

// ---------- the four slots ----------
const SW = 150, SH = 190, SG = 24;
const SLW = 4 * SW + 3 * SG;
const slotX = (cx: number, scale: number, i: number) => cx - (SLW * scale) / 2 + i * (SW + SG) * scale;
type Tile = { t: string; show?: number; swap?: [number, string][]; fill?: [string, number]; ring?: [string, number]; red?: number; anim?: (f: number) => string | null };
const SX = 361, SY = 230, SS = 0.6; // slots top-left in every solution scene

const Slots: React.FC<{ cx: number; y: number; scale?: number; start?: number; end?: number; tiles?: (string | Tile)[]; outline?: string; q?: boolean; flip?: [number, number] }> = ({
  cx, y, scale = 1, start = 0, end = INF, tiles = ['A', 'B', 'C', 'D'], outline = VIO, q = false, flip,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const fp = flip ? ease(f, flip[0], flip[1]) : 0;
  return (
    <div style={{ position: 'absolute', left: cx - (SLW * scale) / 2, top: y, width: SLW, height: SH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {tiles.map((raw, i) => {
        const s: Tile = typeof raw === 'string' ? { t: raw } : raw;
        const shown = s.show === undefined || f >= s.show;
        let text = s.t;
        (s.swap ?? []).forEach(([fr, t]) => { if (f >= fr) text = t; });
        const an = s.anim?.(f);
        if (an) text = an;
        const letter = /^[A-Z]$/.test(text);
        const filled = s.fill && f >= s.fill[1];
        const ring = s.ring && f >= s.ring[1];
        const red = s.red !== undefined && f >= s.red;
        const pos = flip ? i + (3 - i - i) * fp : i;
        const bd = ring ? s.ring![0] : red ? RED : outline;
        const p = s.show === undefined ? 1 : pop(f, s.show);
        return (
          <div key={i} style={{ position: 'absolute', left: pos * (SW + SG), top: 0, width: SW, height: SH, boxSizing: 'border-box', borderRadius: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            background: filled ? s.fill![0] : letter ? VT : '#fff', border: `7px solid ${bd}`, color: filled ? '#fff' : red ? RED : letter ? VIO : C.ink,
            fontSize: 112, fontWeight: 900, fontStyle: letter ? 'italic' : 'normal', lineHeight: 1, transform: shown ? `scale(${Math.min(1.1, p)})` : 'none', boxShadow: ring ? `0 0 26px ${s.ring![0]}` : 'none' }}>
            {shown ? text : ''}
            {q && <div style={{ fontSize: 76, color: VIO, fontStyle: 'normal', opacity: 0.55 + 0.45 * Math.sin(f / 6 + i), marginTop: 4 }}>?</div>}
          </div>
        );
      })}
    </div>
  );
};

const Draw: React.FC<{ d: string; color: string; p: number; w?: number }> = ({ d, color, p, w = 9 }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
);

/** Clue-one bracket: a cap over A B and over C D, joined by "=". */
const ClueBr: React.FC<{ cx: number; y: number; scale?: number; start: number; end?: number }> = ({ cx, y, scale = 1, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 18);
  const top = y - 24 * scale;
  const cap = (a: number, b: number) => `M ${slotX(cx, scale, a)} ${y - 8} L ${slotX(cx, scale, a)} ${top} L ${slotX(cx, scale, b) + SW * scale} ${top} L ${slotX(cx, scale, b) + SW * scale} ${y - 8}`;
  const mid = (slotX(cx, scale, 1) + SW * scale + slotX(cx, scale, 2)) / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <Draw d={cap(0, 1)} color={GRN} p={p} />
        <Draw d={cap(2, 3)} color={GRN} p={p} />
      </svg>
      <div style={{ position: 'absolute', left: mid, top: top - 86, transform: 'translateX(-50%)', fontSize: 72, fontWeight: 900, color: GRN, opacity: ease(f, start + 10, 8) }}>=</div>
    </div>
  );
};

/** Eleven-test bracket: arcs UNDER the slots joining A-C and B-D, labelled A + C and B + D. */
const ElevenBr: React.FC<{ cx: number; y: number; scale?: number; start: number; end?: number }> = ({ cx, y, scale = 1, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 20);
  const b = y + SH * scale + 6;
  const mx = (i: number) => slotX(cx, scale, i) + (SW * scale) / 2;
  const arc = (i: number, j: number, depth: number) => `M ${mx(i)} ${b} Q ${(mx(i) + mx(j)) / 2} ${b + 2 * depth} ${mx(j)} ${b}`;
  const d1 = 48, d2 = 116;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <Draw d={arc(0, 2, d1)} color={AMB} p={p} />
        <Draw d={arc(1, 3, d2)} color={AMB} p={p} />
      </svg>
      <div style={{ position: 'absolute', left: 160, top: 580, transform: 'translateX(-50%)', opacity: ease(f, start + 12, 8), whiteSpace: 'nowrap' }}>{tx(T`${A_} + ${C_}`, 56, AMB)}</div>
      <div style={{ position: 'absolute', left: 580, top: 580, transform: 'translateX(-50%)', opacity: ease(f, start + 18, 8), whiteSpace: 'nowrap' }}>{tx(T`${B_} + ${D_}`, 56, AMB)}</div>
    </div>
  );
};

/** A dashed arc over the top linking two slots (A with A, B with B). */
const Link: React.FC<{ cx: number; y: number; scale: number; i: number; j: number; h: number; color: string; start: number }> = ({ cx, y, scale, i, j, h, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const mx = (k: number) => slotX(cx, scale, k) + (SW * scale) / 2;
  const d = `M ${mx(i)} ${y - 6} Q ${(mx(i) + mx(j)) / 2} ${y - 6 - 2 * h} ${mx(j)} ${y - 6}`;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <Draw d={d} color={color} p={ease(f, start, 16)} w={8} />
    </svg>
  );
};

// ---------- seesaw ----------
const Seesaw: React.FC<{ cx: number; y: number; L?: number; color: string; left: React.ReactNode; right: React.ReactNode; start: number; leftAt?: number; rightAt?: number; tilt?: number; hlL?: [number, number][]; hlR?: [number, number][]; end?: number }> = ({
  cx, y, L = 190, color, left, right, start, leftAt = start, rightAt = start, tilt = 0, hlL, hlR, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const th = (tilt * Math.PI) / 180;
  const dx = L * Math.cos(th), dy = L * Math.sin(th);
  const o = ease(f, start, 10);
  const pan = (px: number, py: number, node: React.ReactNode, at0: number, hl: [number, number][] = []) => {
    const on = hl.some((h) => f >= h[0] && f < h[1]);
    return (
      <>
        <div style={{ position: 'absolute', left: px - 2, top: py, width: 4, height: 24, background: MET, opacity: ease(f, at0, 8) }} />
        <div style={{ position: 'absolute', left: px, top: py + 24, transform: `translateX(-50%) scale(${on ? 1.06 : 1})`, whiteSpace: 'nowrap', opacity: ease(f, at0, 8), background: on ? 'rgba(245,159,10,0.16)' : '#fff', border: `5px solid ${on ? AMB : color}`, borderRadius: 20, padding: '4px 22px', fontSize: 56, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{node}</div>
      </>
    );
  };
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg style={{ position: 'absolute', left: cx - 34, top: y + 4 }} width={68} height={70}><polygon points="34,0 68,70 0,70" fill={MET} /></svg>
      <div style={{ position: 'absolute', left: cx - L, top: y - 5, width: 2 * L, height: 10, borderRadius: 5, background: color, transform: `rotate(${tilt}deg)` }} />
      {pan(cx - dx, y - dy, left, leftAt, hlL)}
      {pan(cx + dx, y + dy, right, rightAt, hlR)}
    </div>
  );
};

// ---------- question card and the five value chips (no letters: A, B, C, D are the puzzle's digits) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A {mk(m1, <>four-digit number <Tex tex={T`${A_}${B_}${C_}${D_}`} size={sz} /></>)} has {mk(m2, <Tex tex={T`${A_} + ${B_} = ${C_} + ${D_}`} size={sz} />)} and is {mk(m3, <span style={{ whiteSpace: 'nowrap' }}>divisible by <Tex tex="11" size={sz} />.</span>)} How many such numbers are there?
    </div>
  );
};
const CHOICES = ['45', '81', '90', '99', '100'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; dim?: boolean }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, dim = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const lit = pulses[i] !== undefined && f >= pulses[i];
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, opacity: dim && !lit && !green ? 0.55 : 1, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** A circle with a digit in it. */
const Dig: React.FC<{ x: number; y: number; d: string | number; start: number; color?: string; red?: boolean }> = ({ x, y, d, start, color = GRN, red = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 64, height: 64, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, p)})`, opacity: ease(f, start, 6),
      background: red ? '#fff' : color, border: red ? `5px solid ${RED}` : 'none', color: red ? RED : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
      {d}
    </div>
  );
};

// ---------- number line (-18 to 18) ----------
const mn = (v: number) => (v < 0 ? `−${-v}` : `${v}`);
const NLine: React.FC<{ x0: number; x1: number; y: number; start: number; ends: [number, number]; end?: number; marks?: { v: number; s: number; red?: boolean }[]; glow?: number }> = ({ x0, x1, y, start, ends, end = INF, marks = [], glow = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const lo = -18, hi = 18;
  const px = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const p = ease(f, start, 22);
  const g = f >= glow;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: hi - lo + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: px(lo + k) - 2, top: y - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: px(lo + k) - x0 <= (x1 - x0) * p ? 1 : 0 }} />
      ))}
      {[lo, hi].map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: px(v) - 70, top: y + 24, width: 140, textAlign: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, ends[i], 8) }}>{mn(v)}</div>
      ))}
      {marks.map((m) => {
        const c = m.red ? RED : OK;
        return (
          <div key={m.v}>
            <div style={{ position: 'absolute', left: px(m.v) - 18, top: y - 18, width: 36, height: 36, borderRadius: '50%', background: c, transform: `scale(${pop(f, m.s)})`, boxShadow: `0 4px 12px ${m.red ? 'rgba(239,67,67,0.4)' : 'rgba(33,196,93,0.4)'}` }} />
            <div style={{ position: 'absolute', left: px(m.v) - 70, top: y + 24, width: 140, textAlign: 'center', fontSize: 52, fontWeight: 900, color: c, opacity: ease(f, m.s, 8) }}>{mn(m.v)}</div>
            {m.red && <div style={{ position: 'absolute', left: px(m.v) - 55, top: y + 48, width: 110 * ease(f, m.s + 10, 10), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-22deg)', transformOrigin: '0 50%' }} />}
            {!m.red && g && <div style={{ position: 'absolute', left: px(m.v) - 36, top: y - 36, width: 72, height: 72, borderRadius: '50%', border: `6px solid ${OK}`, opacity: 0.6 + 0.4 * Math.sin(f / 4) }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bet = wf(scene, 0, 'bet');
  const card = (x: number, label: string, s: number) => (
    <div style={{ position: 'absolute', left: x, top: 520, width: 560, height: 130, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.line}`, borderRadius: 26, padding: '14px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, s, 12) }}>
      <div style={{ fontSize: 56, fontWeight: 900, color: GRN }}>{label}</div>
      <div style={{ width: 380, height: 14, borderRadius: 7, background: C.line, marginTop: 6 }} />
    </div>
  );
  return (
    <>
      <Chip x={60} y={150} start={wf(scene, 0, 'lev')} soft color={VIO}>Lev&apos;s clues</Chip>
      <Slots cx={960} y={250} q />
      {card(390, 'Clue 1', wf(scene, 0, 'two'))}
      {card(970, 'Clue 2', wf(scene, 0, 'clues'))}
      <Chip x={960} y={700} center start={bet} color={VIO} size={64}>Count them all?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'forty-five'), wf(scene, 3, 'eighty-one'), wf(scene, 3, 'ninety'), wf(scene, 3, 'ninety-nine'), wf(scene, 3, 'one hundred')];
  const abcd = sq(scene, 1, 'a b c d', 'digits');
  const L3 = at(scene, 2);
  const c1 = wf(scene, 2, 'clue one'), c2 = wf(scene, 2, 'clue two');
  const tiles: Tile[] = ['A', 'B', 'C', 'D'].map((t, i) => ({ t, ring: [AMB, abcd[i]] as [string, number] }));
  const cardBox = (x: number, s: number, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: x, top: 560, width: 820, height: 100, boxSizing: 'border-box', background: C.card, border: `5px solid ${GRN}`, borderRadius: 26, padding: '10px 30px', display: 'flex', alignItems: 'center', gap: 14, fontSize: 56, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, s, 12) }}>{children}</div>
  );
  void L3;
  return (
    <>
      <Slots cx={960} y={250 - 90 * k} scale={1 - 0.25 * k} tiles={tiles} />
      <ClueBr cx={960} y={160} scale={0.75} start={c1} />
      <QCard x={60} y={340} w={1800} sz={50} m1={wf(scene, 1, 'four-digit number')} m2={wf(scene, 2, 'a plus b')} m3={wf(scene, 2, 'divisible by')} />
      {cardBox(110, c1, <><span style={{ color: GRN }}>Clue 1:</span>{tx(T`${A_} + ${B_} = ${C_} + ${D_}`, 56)}</>)}
      {cardBox(990, c2, <><span style={{ color: AMB }}>Clue 2:</span><span>divisible by</span>{tx('11', 56)}</>)}
      <ChoiceRow x={560} y={700} size={54} pulses={pulses} dim />
    </>
  );
};

// ---------- asked ----------
const Row: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, opacity: ease(f, start, 10), transform: `translateX(${(1 - ease(f, start, 12)) * 30}px)` }}>
      <span style={{ width: 22, height: 22, borderRadius: '50%', background: color, display: 'inline-block' }} />
      {children}
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const same = wf(scene, 0, 'same total');
  const eleven = wf(scene, 1, 'eleven');
  const [f1, th, s2, f4] = sq(scene, 1, 'first third second fourth', 'eleven');
  const must = wf(scene, 2, 'must');
  const zero = wf(scene, 2, 'zero counts');
  const fz = wf(scene, 2, 'first digit');
  return (
    <>
      <Slots cx={370} y={SY} scale={0.8} tiles={[{ t: 'A', ring: [RED, fz + 24] }, 'B', 'C', 'D']} />
      <ClueBr cx={370} y={SY} scale={0.8} start={same - 20} />
      <ElevenBr cx={370} y={SY} scale={0.8} start={eleven} />
      <Chip x={161} y={128} center start={fz + 24} soft color={RED}>{tx(T`\neq 0`, 56, RED)}</Chip>
      <Label x={720} y={140} start={0} size={60} weight={900} color={VIO} center={false}>What we know</Label>
      <Row x={720} y={240} start={wf(scene, 0, 'first two')} color={GRN}>
        <span>first two digits: same sum as last two</span>
      </Row>
      <Seq x={762} y={340} size={48} gap={12} parts={[
        ['Test for', eleven], [tx('11:', 56), eleven + 4], ['(1st +', f1], ['3rd)', th], ['and (2nd +', s2], ['4th)', f4]]} />
      <Row x={720} y={340} start={eleven} color={AMB}><span style={{ visibility: 'hidden' }}>.</span></Row>
      <Row x={720} y={470} start={must} color={VIO}><span>the two sums differ by a multiple of</span>{tx('11', 56)}</Row>
      <Label x={762} y={540} start={zero} size={48} weight={800} color={C.muted} center={false}>(0 counts)</Label>
      <Row x={720} y={650} start={fz} color={RED}><span>first digit</span>{tx(T`\neq 0`, 56)}</Row>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={470} size={52} />
    <Slots cx={650} y={620} scale={0.6} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: two fair splits ----------
const Splits: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const so = wf(scene, 0, 'so'), even = wf(scene, 0, 'even');
  const [z, e11, t22, too] = [wf(scene, 2, 'zero'), wf(scene, 2, 'eleven'), wf(scene, 2, 'twenty-two'), wf(scene, 2, 'too')];
  const out = wf(scene, 4, 'out');
  const tilt = 8 * ease(f, L4 + 70, 22) * (1 - ease(f, out, 22));
  const opt = (x: number, label: string, s: number, struckAt = INF) => (
    <>
      <Chip x={x} y={610} start={s} soft color={struckAt < INF && f >= struckAt ? RED : VIO}>{label}</Chip>
    </>
  );
  return (
    <>
      <Slots cx={SX} y={SY} scale={SS} />
      <ClueBr cx={SX} y={SY} scale={SS} start={0} />
      {/* L1-L2: two seesaws */}
      <Seesaw cx={1560} y={290} color={GRN} start={wf(scene, 0, 'clue one')}
        left={<><V>A</V> + <V>B</V></>} right={<><V>C</V> + <V>D</V></>} leftAt={wf(scene, 0, 'two pairs')} rightAt={wf(scene, 0, 'two pairs', 0, 8)} />
      <Seesaw cx={1560} y={640} color={AMB} start={wf(scene, 1, 'eleven test')} tilt={tilt}
        left={<><V>A</V> + <V>C</V></>} right={<><V>B</V> + <V>D</V></>} leftAt={wf(scene, 1, 'a plus c')} rightAt={wf(scene, 1, 'b plus d')} />
      {/* L1 */}
      <Seq x={60} y={430} start={so} end={L3} size={56} parts={[
        [tx('total =', 56), so], [tx(T`(${A_} + ${B_})`, 56), so + 8], [tx(T`+ (${C_} + ${D_})`, 56), so + 16]]} />
      <Chip x={60} y={530} start={even} end={L3} soft color={GRN}>two equal halves → total is even</Chip>
      {/* L3 */}
      <Seq x={60} y={430} start={wf(scene, 2, 'at most')} size={56} parts={[
        [tx(T`${A_} + ${C_} \le 9 + 9 =`, 56), wf(scene, 2, 'at most')], [tx('18', 56), wf(scene, 2, 'eighteen')]]} />
      <Seq x={60} y={515} start={wf(scene, 2, 'eighteen')} size={56} parts={[[tx(T`${B_} + ${D_} \le 18`, 56), wf(scene, 2, 'eighteen', 0, 6)]]} />
      {opt(60, 'differ by 0', z)}
      {opt(376, 'differ by 11', e11, out)}
      {opt(720, 'differ by 22', t22, too)}
      <Strike x={730} y={645} w={312} start={too} />
      <Chip x={720} y={710} start={too + 6} color={RED} soft>{tx(T`22 > 18`, 56, RED)}</Chip>
      <Strike x={386} y={645} w={308} start={out} />
      {/* L4 */}
      <Chip x={1560} y={720} center start={wf(scene, 3, 'eleven')} end={out + 16} color={AMB}>{tx('11', 56, '#fff')}</Chip>
      <Chip x={1370} y={520} center start={wf(scene, 3, 'odd')} end={out + 10} color={VIO} soft>odd</Chip>
      <Chip x={1750} y={520} center start={wf(scene, 3, 'even')} end={out + 10} color={VIO} soft>even</Chip>
      <Seq x={700} y={440} start={wf(scene, 3, 'odd plus even')} end={wf(scene, 4, 'but') + 10} size={56} parts={[
        ['odd', wf(scene, 3, 'odd plus even')], ['+', wf(scene, 3, 'odd plus even', 1)], ['even', wf(scene, 3, 'odd plus even', 2)], ['=', wf(scene, 3, 'is odd', 0, -4, 1)], [<span key="o" style={{ color: RED }}>odd</span>, wf(scene, 3, 'is odd', 1, 0, 1)]]} />
      {/* L5 */}
      <Chip x={700} y={430} start={wf(scene, 4, 'but')} color={RED} soft>total: odd? ✗</Chip>
      <Chip x={700} y={510} start={wf(scene, 4, 'even')} color={OK}>total is even ✓</Chip>
      <Chip x={1560} y={520} center start={out + 24} color={GRN} soft>{tx(T`${A_} + ${C_} = ${B_} + ${D_}`, 56)}</Chip>
    </>
  );
};

// ---------- solution 1: matching digits ----------
const Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L7 = at(scene, 6);
  const same = wf(scene, 1, 'same', 0, 0, 1);
  const bc = wf(scene, 1, 'equals');
  const cd = wf(scene, 2, 'c plus d');
  const ba = wf(scene, 2, 'b plus a');
  const da = wf(scene, 2, 'equals');
  const strike = (on: boolean): React.CSSProperties => ({ opacity: on ? 0.3 : 1, textDecoration: on ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 6 });
  const aGone = f >= same && f < L3;
  const topL = f >= ba && f < L4 ? <><V>B</V> + <V>A</V></> : <><span style={strike(aGone)}><V>A</V></span> + <V>B</V></>;
  const botL = <><span style={strike(f >= same && f < L3)}><V>A</V></span> + <V>C</V></>;
  const b1 = wf(scene, 5, 'thousand');
  const tiles: Tile[] = [
    { t: 'A', fill: [GRN, da] },
    { t: 'B', fill: [VIO, bc] },
    { t: 'C', fill: [VIO, bc], swap: [[wf(scene, 3, 'b', 0, 0, 1) + 0, 'B']] },
    { t: 'D', fill: [GRN, da], swap: [[wf(scene, 3, 'a', 0, 0, 1) + 0, 'A']] },
  ];
  const mid = slotX(SX, SS, 1) + SW * SS + (SG * SS) / 2;
  const pl = ['1000', '100', '10', '1'];
  return (
    <>
      <Slots cx={SX} y={SY} scale={SS} tiles={tiles} />
      <ClueBr cx={SX} y={SY} scale={SS} start={0} end={L4} />
      <Seesaw cx={990} y={310} L={160} color={GRN} start={0} left={topL} right={<><V>C</V> + <V>D</V></>} hlL={[[wf(scene, 0, 'a plus b'), L2], [ba, L4]]} hlR={[[cd, L4]]} />
      <Seesaw cx={1590} y={310} L={160} color={AMB} start={0} left={botL} right={<><V>B</V> + <V>D</V></>} hlL={[[wf(scene, 0, 'a plus c'), L2]]} />
      <Chip x={830} y={205} center start={wf(scene, 0, 'half the')} end={L2} color={AMB} soft>half the total</Chip>
      <Chip x={1430} y={205} center start={wf(scene, 0, 'so is')} end={L2} color={AMB} soft>half the total</Chip>
      {/* L2, L3 */}
      <Seq x={100} y={520} start={wf(scene, 1, 'b equals c')} size={88} parts={[[tx(T`${B_} = ${C_}`, 90), wf(scene, 1, 'b equals c')]]} />
      <Seq x={100} y={620} start={da - 10} size={88} parts={[[tx(T`${D_} = ${A_}`, 90), da - 10]]} />
      {/* L4 */}
      <Win from={wf(scene, 3, "it's")} to={INF}>
        <div style={{ position: 'absolute', left: mid - 3, top: SY - 40, width: 0, height: SH * SS + 80, borderLeft: `6px dashed ${AMB}` }} />
      </Win>
      <Chip x={100} y={740} start={wf(scene, 3, 'palindrome')} color={VIO}>palindrome</Chip>
      {/* L5 */}
      <Seq x={760} y={440} start={wf(scene, 4, 'a plus b equals')} size={56} parts={[[tx(T`${A_} + ${B_} = ${B_} + ${A_}`, 60), wf(scene, 4, 'b plus a')]]} />
      <Chip x={1330} y={435} start={wf(scene, 4, 'always')} color={OK} soft>✓ always</Chip>
      {/* L6 */}
      {pl.map((p, i) => (
        <Label key={p} x={slotX(SX, SS, i) + (SW * SS) / 2} y={SY + SH * SS + 12 + (i % 2) * 58} start={b1 + i * 3} size={48} weight={900} color={MET}>{p}</Label>
      ))}
      <Seq x={760} y={520} start={wf(scene, 5, 'number')} size={56} parts={[
        [tx(T`ABBA =`.replace('ABBA', `${A_}${B_}${B_}${A_}`), 60), wf(scene, 5, 'number')],
        [tx(T`1001 \times ${A_}`, 60), b1],
        [tx(T`+ 110 \times ${B_}`, 60), wf(scene, 5, 'hundred')]]} />
      {/* L7 */}
      <Seq x={760} y={600} start={L7} size={56} parts={[
        [tx('1001 =', 60), L7], [tx(T`11 \times`, 60), wf(scene, 6, 'eleven')], [tx('91', 60), wf(scene, 6, 'ninety-one')]]} />
      <Chip x={1400} y={600} start={wf(scene, 6, 'ninety-one', 0, 10)} color={OK} soft>✓</Chip>
      <Seq x={760} y={680} start={wf(scene, 6, 'and')} size={56} parts={[
        [tx('110 =', 60), wf(scene, 6, 'and')], [tx(T`11 \times`, 60), wf(scene, 6, 'eleven', 0, 0, 1)], [tx('10', 60), wf(scene, 6, 'times', 0, 0, 1) + 10]]} />
      <Chip x={1400} y={680} start={wf(scene, 6, 'times', 0, 22, 1)} color={OK} soft>✓</Chip>
      <Chip x={760} y={765} start={wf(scene, 6, 'both', 0, -14)} color={GRN}>both multiples of 11</Chip>
    </>
  );
};

// ---------- solution 1: counting ----------
const Count: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const [one, , nine1] = sq(scene, 0, 'one through nine');
  const nine2 = wf(scene, 0, 'nine choices');
  const [zero, , ninez] = sq(scene, 1, 'zero through nine');
  const ten = wf(scene, 1, 'ten choices');
  const cyc = (f: number, a: number, b: number, lo: number) => (f >= a && f <= b + 4 ? String(lo + Math.min(8, Math.floor(((f - a) / (b - a + 1)) * 9))) : null);
  const tiles: Tile[] = [
    { t: 'A', anim: (f) => cyc(f, one, nine1, 1) },
    { t: 'B', anim: (f) => (f >= zero && f <= ninez + 4 ? String(Math.min(9, Math.floor(((f - zero) / (ninez - zero + 1)) * 10))) : null) },
    { t: 'B', anim: (f) => (f >= zero && f <= ninez + 4 ? String(Math.min(9, Math.floor(((f - zero) / (ninez - zero + 1)) * 10))) : null) },
    { t: 'A', anim: (f) => cyc(f, one, nine1, 1) },
  ];
  const [x9, xt, x10, xe] = [wf(scene, 2, 'nine'), wf(scene, 2, 'times'), wf(scene, 2, 'ten'), wf(scene, 2, 'count')];
  const end = lineEnd(scene, 3);
  return (
    <>
      <Slots cx={SX} y={SY} scale={SS} tiles={tiles} />
      <Link cx={SX} y={SY} scale={SS} i={0} j={3} h={70} color={VIO} start={one} />
      <Link cx={SX} y={SY} scale={SS} i={1} j={2} h={36} color={GRN} start={zero} />
      {Array.from({ length: 9 }, (_, k) => <Dig key={k} x={760 + k * 74} y={240} d={k + 1} start={one + Math.round((k * (nine1 - one)) / 8)} color={VIO} />)}
      <Label x={1450} y={242} start={nine2} size={56} weight={900} color={VIO} center={false}>9 choices</Label>
      {Array.from({ length: 10 }, (_, k) => <Dig key={k} x={760 + k * 74} y={370} d={k} start={zero + Math.round((k * (ninez - zero)) / 9)} color={GRN} />)}
      <Label x={1520} y={372} start={ten} size={56} weight={900} color={GRN} center={false}>10 choices</Label>
      <Seq x={760} y={500} size={90} gap={22} parts={[
        [tx('9', 96), x9], [tx(T`\times`, 96), xt], [tx('10', 96), x10], [tx('=', 96), xe],
        [<AnsBox key="b" show={xe} fillAt={L4 + 2} value="90" />, xe]]} />
      <ChoiceRow x={760} y={700} size={54} greenAt={L4 + 2} start={0} />
      <Confetti x={1380} y={560} start={L4 + 2} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the doubling trick ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const l1 = sq(scene, 0, 'a b c d', 'test');
  const signs = ['+', '−', '+', '−'];
  const twice = wf(scene, 2, 'twice');
  const mor = ease(f, twice, 20);
  return (
    <>
      <Slots cx={SX} y={SY} scale={SS} />
      {signs.map((s, i) => (
        <Chip key={i} x={slotX(SX, SS, i) + (SW * SS) / 2} y={SY - 84} center start={l1[i]} color={s === '+' ? OK : RED}>{s}</Chip>
      ))}
      <Win from={0} to={L6}>
        {/* L1 */}
        <Seq x={100} y={420} size={60} parts={[[tx(A_, 64), l1[0]], [tx(T`- ${B_}`, 64), l1[1]], [tx(T`+ ${C_}`, 64), l1[2]], [tx(T`- ${D_}`, 64), l1[3]]]} />
        <Chip x={100} y={510} start={wf(scene, 0, 'multiple')} soft color={AMB}>a multiple of 11</Chip>
        {/* L2 */}
        <Win from={L2} to={L5}>
          <Seq x={760} y={230} size={60} parts={[[tx(T`${A_} + ${B_}`, 64, GRN), wf(scene, 1, 'a plus b')], [tx(T`= ${C_} + ${D_}`, 64, GRN), wf(scene, 1, 'equals')]]} />
          <Label x={760} y={320} start={wf(scene, 1, 'then')} size={64} color={MET} center={false}>↓</Label>
          <Seq x={760} y={400} size={60} parts={[[tx(T`${A_} - ${D_}`, 64), wf(scene, 1, 'a minus d')], [tx(T`= ${C_} - ${B_}`, 64), wf(scene, 1, 'equals', 0, 0, 1)]]} />
        </Win>
        {/* L3 */}
        <Seq x={100} y={620} start={wf(scene, 2, 'a minus d')} size={60} parts={[
          [<span key="m" style={{ position: 'relative', display: 'inline-grid' }}>
            <span style={{ gridArea: '1 / 1', opacity: 1 - mor }}>{tx(T`(${A_} - ${D_})`, 64)}</span>
            <span style={{ gridArea: '1 / 1', opacity: mor }}>{tx(T`(${C_} - ${B_})`, 64)}</span>
          </span>, wf(scene, 2, 'a minus d')],
          [tx(T`+ (${C_} - ${B_})`, 64), wf(scene, 2, 'plus')]]} />
        <Seq x={100} y={730} start={wf(scene, 2, 'two times')} size={60} parts={[
          [tx(T`2 \times`, 72), wf(scene, 2, 'two times')], [tx(T`(${C_} - ${B_})`, 72), wf(scene, 2, 'c', 0, 0, 1)]]} />
        {/* L4 */}
        <Chip x={1200} y={530} center start={wf(scene, 3, 'even')} color={VIO} soft>even</Chip>
        <NLine x0={880} x1={1830} y={640} start={L4} ends={[wf(scene, 3, 'minus eighteen'), wf(scene, 3, 'and eighteen', 1)]}
          marks={[{ v: 11, s: wf(scene, 4, 'eleven'), red: true }, { v: -11, s: wf(scene, 4, 'minus eleven', 1), red: true }, { v: 0, s: wf(scene, 4, 'zero'), }]} glow={wf(scene, 4, 'zero')} />
        <Chip x={1520} y={530} center start={wf(scene, 4, 'odd')} color={RED} soft>odd</Chip>
        {/* L5 */}
        <Seq x={760} y={230} start={wf(scene, 4, 'b equals c')} size={60} parts={[[tx(T`${B_} = ${C_}`, 72), wf(scene, 4, 'b equals c')]]} />
        <Seq x={760} y={330} start={wf(scene, 4, 'a equals d')} size={60} parts={[[tx(T`${A_} = ${D_}`, 72), wf(scene, 4, 'a equals d')]]} />
      </Win>
      {/* L6 */}
      <Label x={960} y={330} start={wf(scene, 5, 'when')} size={64} weight={900} color={GRN}>When to use it</Label>
      <Chip x={960} y={450} center start={wf(scene, 5, 'plus minus test')} color={VIO} soft size={56}>plus, minus test → look for a difference that doubles</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; head: string; from: number; dimFrom: number }> = ({ x, y, head, from, dimFrom }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const dim = 1 - 0.5 * ease(f, dimFrom, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, height: 340, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, from, 8) * dim }}>
      <div style={{ position: 'absolute', left: 28, top: 8, fontSize: 72, fontWeight: 900, color: RED }}>{head}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const X1 = 60, X2 = 960, Y1 = 120, Y2 = 470;
  // card 1: 100
  const [t1, t2] = sq(scene, 0, 'ten ten');
  const [z1, f1, f2, z2] = [wf(scene, 0, 'zero five five zero'), wf(scene, 0, 'zero five five zero', 1), wf(scene, 0, 'zero five five zero', 2), wf(scene, 0, 'zero five five zero', 3)];
  const isnt = wf(scene, 0, "isn't");
  // card 2: 99
  const run = wf(scene, 1, 'run from');
  const n99 = wf(scene, 1, 'ninety-nine', 0, 0, 1);
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  const [zz, sv] = [wf(scene, 2, 'zero seven'), wf(scene, 2, 'zero seven', 1)];
  const sw = wf(scene, 2, 'starts with');
  // card 3: 81
  const n9a = wf(scene, 3, 'nine times'), n9b = wf(scene, 3, 'times nine', 1);
  const works = wf(scene, 4, 'works');
  const [o1, o2, o3, o4] = [wf(scene, 4, 'one zero zero one'), wf(scene, 4, 'one zero zero one', 1), wf(scene, 4, 'one zero zero one', 2), wf(scene, 4, 'one zero zero one', 3)];
  const its = wf(scene, 4, "it's");
  // card 4: 45
  const hv = wf(scene, 5, 'halved');
  const bw = wf(scene, 6, 'read backwards');
  const ox = (x: number) => x + 28;
  return (
    <>
      <TrapCard x={X1} y={Y1} head="100" from={0} dimFrom={L(1)} />
      <TrapCard x={X2} y={Y1} head="99" from={L(1)} dimFrom={L(3)} />
      <TrapCard x={X1} y={Y2} head="81" from={L(3)} dimFrom={L(5)} />
      <TrapCard x={X2} y={Y2} head="45" from={L(5)} dimFrom={INF} />
      {/* card 1 */}
      <Chip x={ox(X1)} y={Y1 + 190} start={wf(scene, 0, 'zero')} end={isnt} soft color={RED}>first digit 0 too?</Chip>
      <Seq x={ox(X1)} y={Y1 + 92} parts={[[tx(T`10`, 60), t1], [tx(T`\times 10`, 60), t2], [tx('= 100', 60), t2 + 8]]} />
      <Strike x={ox(X1) - 6} y={Y1 + 132} w={430} start={isnt} />
      <Slots cx={X1 + 690} y={Y1 + 92} scale={0.5} tiles={[{ t: '0', show: z1, red: z1 }, { t: '5', show: f1 }, { t: '5', show: f2 }, { t: '0', show: z2 }]} start={z1} />
      <Chip x={ox(X1)} y={Y1 + 190} start={isnt} soft color={RED}>not four digits</Chip>
      {/* card 2 */}
      <Win from={L(1)} to={L(2)}>
        <Chip x={ox(X2)} y={Y1 + 225} start={run - 6} soft color={RED}>front pairs 1 to 99</Chip>
      </Win>
      <Win from={L(2)} to={INF}>
        <Slots cx={X2 + 690} y={Y1 + 92} scale={0.5} tiles={[{ t: '0', show: zz, red: zz }, { t: '7', show: sv }, { t: '7', show: sv + 6 }, { t: '0', show: sv + 12 }]} start={zz} />
        <Label x={ox(X2)} y={Y1 + 92} start={sv} size={72} weight={900} color={RED} center={false}>07</Label>
        <Chip x={ox(X2)} y={Y1 + 205} start={wf(scene, 2, 'only')} color={OK} soft>10 to 99</Chip>
      </Win>
      <Label x={ox(X2) + 140} y={Y1 + 110} start={sw} size={48} weight={800} color={RED} center={false}>starts with 0</Label>
      {/* card 3 */}
      <Seq x={ox(X1)} y={Y2 + 92} parts={[[tx('9', 60), n9a], [tx(T`\times 9`, 60), n9b], [tx('= 81', 60), n9b + 8]]} />
      <Chip x={ox(X1)} y={Y2 + 170} start={wf(scene, 3, 'zero')} end={L(4)} soft color={RED}><span>middle digit</span>{tx(T`\neq 0?`, 56, RED)}</Chip>
      <Strike x={ox(X1) - 6} y={Y2 + 132} w={380} start={works} />
      <Slots cx={X1 + 690} y={Y2 + 88} scale={0.5} outline={OK} tiles={[{ t: '1', show: o1 }, { t: '0', show: o2 }, { t: '0', show: o3 }, { t: '1', show: o4 }]} start={o1} />
      <Seq x={ox(X1)} y={Y2 + 165} start={wf(scene, 4, 'one plus zero')} parts={[
        [tx('1 + 0 =', 60), wf(scene, 4, 'one plus zero')], [tx('0 + 1', 60), wf(scene, 4, 'zero plus one', 0, 0)]]} />
      <Seq x={ox(X1)} y={Y2 + 240} start={its} parts={[[tx('1001 =', 60), its], [tx(T`11 \times`, 60), wf(scene, 4, 'eleven')], [tx('91', 60), wf(scene, 4, 'ninety-one')]]} />
      {/* card 4 */}
      <Seq x={ox(X2)} y={Y2 + 92} parts={[[tx('90', 60), wf(scene, 5, 'ninety')], [tx(T`\div 2`, 60), wf(scene, 5, 'ninety', 0, 6)], [tx('= 45', 60), wf(scene, 5, 'ninety', 0, 14)]]} />
      <Strike x={ox(X2) - 6} y={Y2 + 132} w={400} start={wf(scene, 6, 'nothing')} />
      <Win from={wf(scene, 5, 'pairing')} to={bw - 8}>
        <Seq x={ox(X2)} y={Y2 + 185} size={56} gap={20} parts={[
          [<span key="a" style={{ background: VT, border: `4px solid ${VIO}`, borderRadius: 18, padding: '2px 18px', letterSpacing: 8 }}><V>ABCD</V></span>, wf(scene, 5, 'pairing')],
          ['↔', wf(scene, 5, 'with')],
          [<span key="b" style={{ background: VT, border: `4px solid ${VIO}`, borderRadius: 18, padding: '2px 18px', letterSpacing: 8 }}><V>DCBA</V></span>, wf(scene, 5, 'reverse')]]} />
      </Win>
      <Slots cx={X2 + 690} y={Y2 + 88} scale={0.5} tiles={['A', 'B', 'B', 'A']} start={bw} flip={[bw + 10, 30]} />
      <Chip x={ox(X2)} y={Y2 + 240} start={wf(scene, 6, 'itself')} soft color={OK}>its own reverse</Chip>
    </>
  );
};

// ---------- variant ----------
const clueCard = (f: number, x: number, y: number, w: number, s: number, color: string, children: React.ReactNode) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: 100, boxSizing: 'border-box', background: C.card, border: `5px solid ${color}`, borderRadius: 26, padding: '10px 30px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 56, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, s, 12) }}>{children}</div>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Slots cx={960} y={170} outline={OK} />
      {clueCard(f, 360, 440, 560, wf(scene, 0, 'a plus b'), GRN, tx(T`${A_} + ${B_} = ${C_} + ${D_}`, 56))}
      {clueCard(f, 960, 440, 620, wf(scene, 0, 'divisible'), AMB, <><span>divisible by</span>{tx('11', 56)}</>)}
      {clueCard(f, 660, 570, 600, wf(scene, 1, 'odd'), VIO, <span>the number is odd</span>)}
      <Chip x={960} y={700} center start={wf(scene, 1, 'how many')} color={GRN}>How many?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Slots cx={620} y={230} scale={0.75} outline={OK} />
      {clueCard(f, 120, 450, 600, 0, GRN, tx(T`${A_} + ${B_} = ${C_} + ${D_}`, 56))}
      {clueCard(f, 120, 570, 620, 0, AMB, <><span>divisible by</span>{tx('11', 56)}</>)}
      {clueCard(f, 120, 690, 620, 0, VIO, <span>the number is odd</span>)}
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const [wa, wb, wb2, wa2] = sq(scene, 0, 'a b b a', 'pattern');
  const odds = sq(scene, 1, 'one three five seven nine', 'so');
  const five = wf(scene, 2, 'five', 0, 0, 0), ten = wf(scene, 2, 'ten');
  const tiles: Tile[] = [
    { t: 'A', swap: [[wa - 1, 'A']] },
    { t: 'B', swap: [[wb - 1, 'B']] },
    { t: 'C', swap: [[wb2 - 1, 'B']] },
    { t: 'D', swap: [[wa2 - 1, 'A']], ring: [AMB, wf(scene, 1, 'last digit')] },
  ];
  const cx = 700;
  return (
    <>
      <Slots cx={cx} y={150} scale={0.9} tiles={tiles} outline={OK} />
      <Link cx={cx} y={150} scale={0.9} i={0} j={3} h={64} color={VIO} start={odds[0] + 10} />
      <Chip x={slotX(cx, 0.9, 3) + (SW * 0.9) / 2} y={400} center start={wf(scene, 1, 'odd')} color={AMB}>odd</Chip>
      {odds.map((s, k) => <Dig key={k} x={1120 + k * 84} y={170} d={[1, 3, 5, 7, 9][k]} start={s} color={VIO} />)}
      <Label x={slotX(cx, 0.9, 0) + (SW * 0.9) / 2} y={490} start={five} size={52} weight={900} color={VIO}>5 choices</Label>
      <Label x={slotX(cx, 0.9, 1.5) + (SW * 0.9) / 2 + 60} y={490} start={ten} size={52} weight={900} color={GRN} center>10 choices</Label>
      <Seq x={400} y={580} size={90} gap={22} parts={[
        [tx('5', 96), wf(scene, 2, 'five', 0, 0, 1)], [tx(T`\times`, 96), wf(scene, 2, 'times')], [tx('10', 96), wf(scene, 2, 'ten', 0, 0, 1)], [tx('=', 96), wf(scene, 2, 'makes')],
        [<AnsBox key="b" show={wf(scene, 2, 'makes')} fillAt={L4 + 2} value="50" />, wf(scene, 2, 'makes')]]} />
      <Confetti x={1400} y={620} start={L4 + 2} seed={7} />
      <Badge x={1500} y={640} value="50" start={L4 + 2} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L3}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const card = (y: number, s: number, end: number, children: React.ReactNode) => (
    <Win from={s} to={end}>
      <div style={{ position: 'absolute', left: 160, top: y, width: 1600, boxSizing: 'border-box', background: C.card, border: `5px solid ${GRN}`, borderRadius: 30, padding: '24px 44px', fontSize: 60, fontWeight: 900, lineHeight: 1.3, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
    </Win>
  );
  const glow = wf(scene, 1, 'two free');
  const tiles: Tile[] = [{ t: 'A', ring: [AMB, glow] }, { t: 'B', ring: [AMB, glow] }, 'B', 'A'];
  return (
    <>
      {card(260, wf(scene, 0, 'line up'), L2, <>Line up the {tx('11', 64)} test with the other clue: they force digits to match.</>)}
      {card(250, wf(scene, 1, 'count only'), L3 + 400, <>Then count only the free choices</>)}
      <Slots cx={960} y={470} tiles={tiles} start={wf(scene, 1, 'count only')} end={L3 + 400} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep playing with digits!" />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-splits': Splits,
  'sol1-match': Match,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): four slots with the teal bracket and a ÷ 11 badge. No answer, no choices.
export const Thumb: React.FC = () => {
  const tw = 122, th = 150, g = 16;
  const W = 4 * tw + 3 * g;
  const cap = (a: number, b: number) => `M ${a * (tw + g)} 24 L ${a * (tw + g)} 0 L ${b * (tw + g) + tw} 0 L ${b * (tw + g) + tw} 24`;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Bet You', "Can't Count", 'Them']}>
      <div style={{ position: 'relative', width: 620, height: 520, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
        <div style={{ position: 'relative', width: W, paddingTop: 90 }}>
          <svg width={W} height={40} style={{ position: 'absolute', left: 0, top: 70 }}>
            <path d={cap(0, 1)} fill="none" stroke={GRN} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" transform="translate(0,2)" />
            <path d={cap(2, 3)} fill="none" stroke={GRN} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" transform="translate(0,2)" />
          </svg>
          <div style={{ position: 'absolute', left: W / 2, top: -6, transform: 'translateX(-50%)', fontSize: 90, fontWeight: 900, color: GRN, lineHeight: 1 }}>=</div>
          <div style={{ display: 'flex', gap: g }}>
            {['A', 'B', 'C', 'D'].map((t) => (
              <div key={t} style={{ width: tw, height: th, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, fontStyle: 'italic', background: VT, color: VIO, border: `6px solid ${VIO}` }}>{t}</div>
            ))}
          </div>
        </div>
        <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 48px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>÷ 11</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
