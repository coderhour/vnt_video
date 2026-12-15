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

export const SLUG = '2026-12-15-odd-gap-lottery';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // even numbers
const OK = C.green;
const VIO = C.violet; // odd numbers
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const par = (v: number) => (v % 2 ? VIO : GRN);

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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

const W = (t: string) => <span>{t}</span>;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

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

// ---------- number strip with tokens and odd-gap arcs ----------
const CW = 86;
const X0 = 100;
type Tok = { v: number; at: number; pat?: number; col?: string; end?: number };
type ArcD = { a: number; b: number; at: number; label?: (f: number) => React.ReactNode; labAt?: number; col?: string; h?: number; end?: number; down?: boolean };
const Strip: React.FC<{ y: number; lo?: number; hi?: number; cw?: number; x0?: number; start?: number; end?: number; toks?: Tok[]; arcs?: ArcD[]; ghost?: boolean }> = ({
  y, lo = 1, hi = 20, cw = CW, x0 = X0, start = 0, end = INF, toks = [], arcs = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cx = (v: number) => x0 + (v - lo) * cw + cw / 2;
  const y0 = y - 20;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: hi - lo + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: x0 + k * cw + 3, top: y, width: cw - 6, height: 76, borderRadius: 14, background: NEU, color: '#7b8499', fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{lo + k}</div>
      ))}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {arcs.map((a, i) => {
          if (f < a.at || f >= (a.end ?? INF)) return null;
          const dx = Math.abs(cx(a.b) - cx(a.a));
          const h = a.h ?? Math.min(150, 30 + dx * 0.24);
          const p = ease(f, a.at, 14);
          const x1 = cx(a.a);
          const x2 = cx(a.b);
          const yy = a.down ? y + 80 : y0;
          return <path key={i} d={`M ${x1} ${yy} Q ${(x1 + x2) / 2} ${a.down ? yy + 2 * h : yy - 2 * h} ${x2} ${yy}`} fill="none" stroke={a.col ?? MET} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={1 - ease(f, (a.end ?? INF) - 7, 7)} />;
        })}
      </svg>
      {toks.map((t, i) => {
        if (f < t.at || f >= (t.end ?? INF)) return null;
        const col = t.pat !== undefined && f >= t.pat ? par(t.v) : t.col ?? BLU;
        return (
          <div key={i} style={{ position: 'absolute', left: cx(t.v) - 38, top: y - 18, width: 76, height: 76, borderRadius: '50%', background: col, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, t.at))})`, boxShadow: '0 6px 14px rgba(30,40,80,0.25)', opacity: 1 - ease(f, (t.end ?? INF) - 7, 7) }}>{t.v}</div>
        );
      })}
      {arcs.map((a, i) => {
        if (!a.label) return null;
        const la = a.labAt ?? a.at + 10;
        if (f < la || f >= (a.end ?? INF)) return null;
        const dx = Math.abs(cx(a.b) - cx(a.a));
        const h = a.h ?? Math.min(150, 30 + dx * 0.24);
        return (
          <div key={i} style={{ position: 'absolute', left: (cx(a.a) + cx(a.b)) / 2, top: a.down ? y + 80 + h + 6 : y0 - h - 6, transform: `translate(-50%, ${a.down ? '0%' : '-100%'}) scale(${pop(f, la)})`, background: '#fff', border: `4px solid ${a.col ?? MET}`, borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', color: a.col ?? C.ink, opacity: 1 - ease(f, (a.end ?? INF) - 7, 7) }}>
            {a.label(f)}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the lottery ticket ----------
/** Bulge point and "?" pill spot for a curve between two cells (perpendicular, to the left or up). */
const qpos = (A: { cx: number; cy: number }, B: { cx: number; cy: number }) => {
  const dx = B.cx - A.cx;
  const dy = B.cy - A.cy;
  const len = Math.hypot(dx, dy);
  let nx = -dy / len;
  let ny = dx / len;
  if (nx > 0.01 || (Math.abs(nx) <= 0.01 && ny > 0)) { nx = -nx; ny = -ny; }
  const mx = (A.cx + B.cx) / 2;
  const my = (A.cy + B.cy) / 2;
  return { x: mx + nx * 140, y: my + ny * 140, px: mx + nx * 70, py: my + ny * 70 };
};
const Board: React.FC<{ x: number; y: number; cell: number; fs?: number; stamps: { v: number; at: number }[]; qs?: { a: number; b: number; at: number }[]; end?: number }> = ({ x, y, cell, fs = 48, stamps, qs = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const pos = (v: number) => ({ cx: x + 20 + ((v - 1) % 5) * cell + cell / 2, cy: y + 20 + Math.floor((v - 1) / 5) * cell + cell / 2 });
  const w = 5 * cell + 40;
  const h = 4 * cell + 40;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 28, background: '#fffdf4', border: `5px dashed ${AMB}`, boxShadow: '0 8px 28px rgba(30,40,80,0.12)' }} />
      {[0, 1].map((k) => (
        <div key={k} style={{ position: 'absolute', left: x + (k ? w - 22 : -22), top: y + h / 2 - 22, width: 44, height: 44, borderRadius: '50%', background: C.bg }} />
      ))}
      {Array.from({ length: 20 }, (_, k) => {
        const p = pos(k + 1);
        return <div key={k} style={{ position: 'absolute', left: p.cx - cell / 2, top: p.cy - cell / 2, width: cell, height: cell, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 800, color: '#7b8499' }}>{k + 1}</div>;
      })}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {qs.map((q, i) => {
          if (f < q.at) return null;
          const A = pos(q.a);
          const B = pos(q.b);
          const qp = qpos(A, B);
          return <path key={i} d={`M ${A.cx} ${A.cy} Q ${qp.x} ${qp.y} ${B.cx} ${B.cy}`} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="12 10" opacity={ease(f, q.at, 10)} />;
        })}
      </svg>
      {stamps.map((s, i) => {
        if (f < s.at) return null;
        const p = pos(s.v);
        const k = pop(f, s.at);
        return (
          <div key={i} style={{ position: 'absolute', left: p.cx - cell * 0.42, top: p.cy - cell * 0.42, width: cell * 0.84, height: cell * 0.84, borderRadius: '50%', boxSizing: 'border-box', background: 'rgba(245,159,10,0.28)', border: `7px solid ${AMB}`, color: C.ink, fontSize: fs, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${k * (1 + 0.35 * (1 - ease(f, s.at, 8)))}) rotate(${(1 - ease(f, s.at, 10)) * -20}deg)` }}>{s.v}</div>
        );
      })}
      {qs.map((q, i) => {
        if (f < q.at + 4) return null;
        const A = pos(q.a);
        const B = pos(q.b);
        return <div key={i} style={{ position: 'absolute', left: qpos(A, B).px, top: qpos(A, B).py, transform: `translate(-50%, -50%) scale(${pop(f, q.at + 4)})`, background: '#fff', border: `4px solid ${VIO}`, borderRadius: 999, padding: '0 20px', fontSize: 52, fontWeight: 900, color: VIO }}>?</div>;
      })}
    </div>
  );
};

// ---------- prompt card and choice row ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 130, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many {mk(m1, <>5-element subsets of <Tex tex={T`\{1, 2, 3, \ldots, 20\}`} size={sz} /></>)} have this property: when the elements are listed in increasing order, {mk(m2, 'the smallest is odd')} and {mk(m3, 'every two neighbors in the list differ by an odd number')}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz?: number }> = ({ x = 60, y = 130, w, sz = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Pick 4 different numbers from 1 to 15. Sorted, the smallest is odd and neighbors differ by an odd number. How many sets?
    </div>
  );
};
const CHOICES = ['462', '495', '792', '1287', '1584'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; lit?: number[]; red?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, lit, red = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const l = lit ? ease(f, lit[i], 8) : 1;
        const p = lit ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - lit[i]) / 26))) : 0;
        const isRed = red[i] !== undefined && f >= red[i];
        const green = i === 2 && f >= greenAt;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : isRed ? RED : C.card, color: green || isRed ? '#fff' : C.ink, border: `4px solid ${green ? OK : isRed ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: 0.4 + 0.6 * l, transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ opacity: 0.6, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- slot line (0..n boxes) ----------
type Slot = { k: number; at: number; col?: string; strikeAt?: number; strikeEnd?: number; colAt?: number; fill?: string };
const Slots: React.FC<{ x0: number; y: number; gap?: number; slots: Slot[]; end?: number; start?: number }> = ({ x0, y, gap = 130, slots, end = INF, start = 0 }) => {
  const f = useCurrentFrame();
  if (f >= end || f < start) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {slots.map((s, i) => {
        if (f < s.at) return null;
        const col = s.colAt !== undefined && f >= s.colAt ? s.fill ?? OK : s.col ?? MET;
        const struck = s.strikeAt !== undefined && f >= s.strikeAt && (s.strikeEnd === undefined || f < s.strikeEnd);
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + s.k * gap, top: y, width: 104, height: 84, boxSizing: 'border-box', borderRadius: 16, border: `6px solid ${struck ? RED : col}`, background: struck ? 'rgba(239,67,67,0.12)' : '#fff', color: struck ? RED : C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, s.at))})` }}>
            {s.k}
            {struck && <div style={{ position: 'absolute', left: -6, top: 34, width: 104, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-18deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; start: number; col?: string; end?: number; size?: number }> = ({ x, y, start, col = BLU, end = INF, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = (1 - ease(f, start, 10)) * -50;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2 + d, width: size, height: size, borderRadius: '50%', background: col, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 10px rgba(30,40,80,0.25)' }} />;
};
/** A 12-spot stars-and-bars row. `show[i]` = frame each spot appears (or INF). */
const SB = ['★', '|', '★', '★', '|', '|', '★', '★', '|', '★', '★', '|'];
const SBRow: React.FC<{ x0: number; y: number; show: number[]; hot?: number[]; hotAt?: number; plain?: boolean; end?: number }> = ({ x0, y, show, hot = [], hotAt = INF, plain = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {SB.map((c, i) => {
        if (f < show[i]) return null;
        const isHot = hot.includes(i) && f >= hotAt;
        const lit = !plain || isHot;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * 120, top: y, width: 100, height: 100, boxSizing: 'border-box', borderRadius: 18, background: isHot ? 'rgba(239,67,67,0.14)' : '#fff', border: `5px solid ${isHot ? RED : '#cfd4e2'}`, color: c === '★' ? AMB : isHot ? RED : C.ink, fontSize: c === '★' ? 64 : 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, show[i]))})` }}>
            {lit ? c : ''}
          </div>
        );
      })}
    </div>
  );
};

const PICKS = [3, 8, 9, 14, 19];
const COLX = [560, 810, 1060, 1310, 1560];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const base = wf(scene, 0, 'lottery');
  const qAt = wf(scene, 0, 'gap');
  return (
    <>
    <Board x={665} y={170} cell={110} fs={52} stamps={PICKS.map((v, i) => ({ v, at: base + i * 17 }))} />
      <Label x={560} y={700} center={false} start={qAt} size={48} weight={800} color={C.muted}>gaps:</Label>
      {[0, 1, 2, 3].map((i) => <Chip key={i} x={760 + i * 110} y={680} start={qAt + i * 7} color={VIO} size={52}>?</Chip>)}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 24);
  const cell = 110 - 30 * k;
  const lit = [wf(scene, 3, 'four'), wf(scene, 3, 'four', 0, 0, 1), wf(scene, 3, 'seven'), wf(scene, 3, 'one'), wf(scene, 3, 'one', 0, 0, 1)];
  return (
    <>
      <Board x={665 - 605 * k} y={170 - 20 * k} cell={cell} fs={48} stamps={PICKS.map((v) => ({ v, at: 0 }))} />
      <QCard x={560} y={150} w={1320} m1={wf(scene, 1, 'five different')} m2={wf(scene, 2, 'smallest')} m3={wf(scene, 2, 'differ')} />
      <Chip x={60} y={560} start={wf(scene, 1, 'amc')} color={VIO} size={48}>AMC 10-style</Chip>
      <ChoiceRow x={60} y={680} size={52} lit={lit} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const [t1, t4, t8, t11, t3, t5] = [wf(scene, 0, 'one'), wf(scene, 0, 'four'), wf(scene, 0, 'eight'), wf(scene, 0, 'eleven'), wf(scene, 0, 'three'), wf(scene, 0, 'five')];
  const p2 = [wf(scene, 1, 'three'), wf(scene, 1, 'eight'), wf(scene, 1, 'nine'), wf(scene, 1, 'fourteen'), wf(scene, 1, 'nineteen')];
  const g = sq(scene, 1, 'five one five five', 'its gaps are');
  return (
    <>
      <QCard w={1800} y={120} />
      <ChoiceRow x={60} y={366} size={48} />
      <Strip y={680} end={L2} toks={[{ v: 1, at: t1 }, { v: 4, at: t4 }, { v: 8, at: t8 }, { v: 11, at: t11 }, { v: 3, at: t3, col: MET }, { v: 5, at: t5, col: MET }]}
        arcs={[
          { a: 1, b: 4, at: t4, col: OK, label: () => <span>3 ✓</span> },
          { a: 8, b: 11, at: t11, col: OK, label: () => <span>3 ✓</span> },
          { a: 3, b: 5, at: t5, col: RED, down: true, h: 30, labAt: wf(scene, 0, 'banned'), label: () => <span>2 ✗</span> },
        ]} />
      <Strip y={680} start={L2}
        toks={PICKS.map((v, i) => ({ v, at: p2[i] }))}
        arcs={PICKS.slice(0, -1).map((v, i) => ({ a: v, b: PICKS[i + 1], at: g[i], col: VIO, label: () => <span>{PICKS[i + 1] - v}</span> }))} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} y={125} />
    <ChoiceRow x={60} y={560} size={48} />
    <Strip y={730} toks={PICKS.map((v) => ({ v, at: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} y={125} />
    <Strip y={480} lo={1} hi={15} cw={82} x0={60} />
    <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
  </>
);

// ---------- solution 1: parity ----------
const Parity: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const flip = wf(scene, 0, 'flips');
  const oe = sq(scene, 1, 'odd even odd even odd', 'goes');
  const pat = [flip, flip, wf(scene, 0, 'even to odd', 2), oe[3], oe[4]];
  const place = sq(scene, 1, 'each one matches its place number');
  return (
    <>
      <Strip y={340} toks={PICKS.map((v, i) => ({ v, at: 0, pat: pat[i] }))}
        arcs={[
          { a: 3, b: 8, at: wf(scene, 0, 'jump'), col: VIO, end: L2 - 4 },
          { a: 8, b: 9, at: wf(scene, 0, 'even', 0, 0, 1), col: GRN, end: L2 - 4 },
        ]} />
      <Chip x={960} y={500} center soft color={VIO} start={wf(scene, 0, 'jump')} end={L2 - 4} size={52}>odd jump: odd ↔ even</Chip>
      {PICKS.map((v, i) => {
        const cx = X0 + (v - 1) * CW + CW / 2;
        return (
          <div key={`l${v}`}>
            <Label x={cx} y={445 + (i % 2) * 62} start={oe[i]} size={52} weight={900} color={par(v)}>{i % 2 ? 'even' : 'odd'}</Label>
            <NumDot x={cx} y={600} v={i + 1} start={place[0] + i * 14} col={par(i + 1)} size={72} />
          </div>
        );
      })}
      <Chip x={960} y={740} center soft color={GRN} start={wf(scene, 1, 'its place')} size={52}>same as its place</Chip>
    </>
  );
};

// ---------- solution 1: shift and halve ----------
/** Tex parts at one spot: part i shows from its frame and cross-fades into the next. */
const Swap: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 56, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const nxt = parts[i + 1];
        const o = ease(f, s, 8) * (nxt ? 1 - ease(f, nxt[1], 8) : 1);
        return <div key={i} style={{ position: i ? 'absolute' : 'relative', left: 0, top: 0, width: '100%', textAlign: 'center', opacity: o, transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}><Tex tex={t} size={size} color={color} /></div>;
      })}
    </div>
  );
};
const NumDot: React.FC<{ x: number; y: number; v: number; start: number; col: string; end?: number; size?: number }> = ({ x, y, v, start, col, end = INF, size = 76 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y, width: size, height: size, borderRadius: '50%', background: col, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 5px 12px rgba(30,40,80,0.22)' }}>{v}</div>;
};

const Shift: SceneComponent = ({ scene }) => {
  const subAt = [wf(scene, 0, 'three'), wf(scene, 0, 'eight'), wf(scene, 0, 'nine'), wf(scene, 0, 'fourteen'), wf(scene, 0, 'nineteen')];
  const res = sq(scene, 1, 'two six six ten fourteen', 'we get');
  const halfAt = sq(scene, 1, 'one three three five seven', 'halve them');
  const arrow = wf(scene, 1, 'halve');
  const sub = PICKS.map((v, i) => v - (i + 1));
  const pl = (i: number) => (i % 2 ? gc(i + 1) : vc(i + 1));
  const one = wf(scene, 2, 'one');
  const five = wf(scene, 2, 'five');
  const climbs: [number, string, number, string][] = [[0, '+2', five, VIO], [1, '+0', one, MET], [2, '+2', five + 6, VIO], [3, '+2', five + 12, VIO]];
  return (
    <>
      {['number', 'minus place', 'halved'].map((t, i) => <Label key={t} x={40} y={[200, 330, 530][i]} center={false} start={0} size={48} weight={800} color={C.muted}>{t}</Label>)}
      {PICKS.map((v, i) => (
        <div key={v}>
          <NumDot x={COLX[i]} y={178} v={v} start={0} col={par(v)} />
          <Swap x={COLX[i]} y={320} size={56} parts={[[T`${v} - ${pl(i)}`, subAt[i]], [T`${gc(sub[i])}`, res[i]]]} />
          <Label x={COLX[i]} y={410} start={arrow + i * 4} size={64} weight={900} color={MET}>↓</Label>
          <Swap x={COLX[i]} y={520} size={60} parts={[[T`${sub[i] / 2}`, halfAt[i]]]} />
        </div>
      ))}
      <Chip x={1740} y={320} center start={wf(scene, 1, 'all even')} color={GRN} size={48}>all even</Chip>
      <Chip x={290} y={410} center start={arrow} color={VIO} soft size={48}>÷ 2</Chip>
      {climbs.map(([k, t, s, c]) => (
        <Chip key={k} x={(COLX[k] + COLX[k + 1]) / 2} y={630} center start={s} color={c} size={52}>{t}</Chip>
      ))}
      <Win from={wf(scene, 2, 'repeat')} to={INF}>
        <div style={{ position: 'absolute', left: COLX[1] - 90, top: 500, width: COLX[2] - COLX[1] + 180, height: 100, boxSizing: 'border-box', borderRadius: 50, border: `6px solid ${AMB}`, background: 'rgba(245,159,10,0.14)' }} />
      </Win>
      <Label x={100} y={760} center={false} start={one} size={48} weight={800}>gap 1 → repeat</Label>
      <Label x={640} y={760} center={false} start={wf(scene, 2, 'three')} size={48} weight={800}>gap 3 → +1</Label>
      <Label x={1130} y={760} center={false} start={five} size={48} weight={800}>gap 5 → +2</Label>
    </>
  );
};

// ---------- solution 1: range ----------
const HALVED = T`1,\ 3,\ 3,\ 5,\ 7`;
const Range: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const one = sq(scene, 0, 'one minus one zero', 'and');
  const nine = wf(scene, 1, 'nineteen', 0, 0, 1);
  const half = wf(scene, 1, 'half');
  const seven = wf(scene, 1, 'seven');
  const slots: Slot[] = [
    { k: 0, at: wf(scene, 0, 'zero'), col: GRN },
    ...[1, 2, 3, 4, 5, 6].map((k) => ({ k, at: half + k * 2, col: MET })),
    { k: 7, at: seven, col: GRN },
  ];
  const slotX = 520;
  const sx = (k: number) => slotX + k * 130 + 52;
  const drop = sq(scene, 2, 'never go down', 'to seven that');
  const dstart = wf(scene, 2, 'never');
  const dots: [number, number, number][] = [[1, 0, dstart], [3, 0, dstart + 10], [3, 1, dstart + 20], [5, 0, dstart + 30], [7, 0, dstart + 40]];
  void drop;
  return (
    <>
      <EqSplit x={100} y={140} size={60} parts={[[W('halved:'), 0], [HALVED, 0]]} />
      <EqSplit x={100} y={270} end={L3} parts={[[T`(1 - 1) \div 2 =`, one[0]], [T`0`, one[3]]]} />
      <EqSplit x={100} y={360} end={L3} parts={[[T`19 - 5 =`, nine], [T`14`, wf(scene, 1, 'fourteen')]]} />
      <EqSplit x={100} y={450} end={L3} parts={[[T`14 \div 2 =`, half], [T`7`, seven]]} />
      <Slots x0={slotX} y={620} slots={slots} />
      <Label x={960} y={290} start={wf(scene, 2, 'five numbers')} end={L4} size={56} weight={900}>5 numbers from 0 to 7 · never go down · repeats OK</Label>
      {dots.map(([k, lvl, s], i) => <Dot key={i} x={sx(k)} y={560 - lvl * 62} start={s} />)}
      <EqSplit x={100} y={290} parts={[[T`2 \times 1 + 1 =`, wf(scene, 3, 'double')], [T`3`, wf(scene, 3, 'add')]]} />
      {[8, 9, 14, 19].map((v, i) => (
        <NumDot key={v} x={120 + (i + 1) * 100} y={390} v={v} start={wf(scene, 3, 'valid') + i * 5} col={BLU} size={76} />
      ))}
      <NumDot x={120} y={390} v={3} start={wf(scene, 3, 'valid')} col={BLU} size={76} />
      <Chip x={1300} y={330} center soft color={VIO} start={wf(scene, 3, 'valid')} size={52}>every list ↔ one set</Chip>
    </>
  );
};

// ---------- solution 1: count ----------
const Count: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const add = sq(scene, 0, 'zero one two three four', 'add');
  const newv = [1, 4, 5, 8, 11];
  const list = [1, 3, 3, 5, 7];
  const nAt = [wf(scene, 1, 'becomes one', 1), ...sq(scene, 1, 'four five eight eleven', 'becomes')];
  const slotsAt = wf(scene, 2, 'any five');
  const lit = newv.map((_, i) => wf(scene, 2, 'different') + i * 8);
  const twelve = wf(scene, 3, 'twelve', 0, 0, 1);
  const tm = sq(scene, 3, 'eleven ten nine eight', 'twelve times');
  const over = wf(scene, 3, 'over');
  const facts = [twelve, ...tm];
  const facTex = [T`12`, T`\times 11`, T`\times 10`, T`\times 9`, T`\times 8`];
  const ans = at(scene, 5);
  return (
    <>
      {['list', 'add', 'new list'].map((t, i) => <Label key={t} x={40} y={[190, 300, 410][i]} center={false} start={0} end={L4} size={48} weight={800} color={C.muted}>{t}</Label>)}
      {list.map((v, i) => (
        <div key={i}>
          <Swap x={COLX[i]} y={175} size={60} end={L4} parts={[[T`${v}`, 0]]} />
          <Chip x={COLX[i]} y={290} center start={add[i]} end={L4} color={VIO} soft size={52}>{`+${i}`}</Chip>
          <NumDot x={COLX[i]} y={400} v={newv[i]} start={nAt[i]} end={L4} col={BLU} />
        </div>
      ))}
      <Chip x={960} y={520} center start={wf(scene, 1, 'always')} end={L3} color={OK} size={56}>always climb ✓</Chip>
      <EqSplit x={100} y={510} end={L4} parts={[[T`7 + 4 =`, wf(scene, 2, 'seven plus four')], [T`11`, wf(scene, 2, 'eleven')]]} />
      <Slots x0={180} y={690} gap={130} end={L4} slots={Array.from({ length: 12 }, (_, k) => ({ k, at: slotsAt + k * 2, col: MET, colAt: newv.includes(k) ? lit[newv.indexOf(k)] : undefined, fill: BLU }))} />
      <Label x={960} y={600} start={wf(scene, 2, 'any five')} end={L4} size={52} weight={900}>any 5 of 0 … 11</Label>
      {/* L4-L6 */}
      <Eq x={100} y={130} start={wf(scene, 3, 'choose')} tex={T`\dbinom{12}{5}`} size={64} />
      <EqSplit x={100} y={350} end={over} parts={facts.map((s, i) => [facTex[i], s] as [string, number])} size={64} />
      <Eq x={100} y={350} start={over} tex={T`\dfrac{12 \times 11 \times 10 \times 9 \times 8}{120}`} size={64} />
      <Eq x={100} y={560} start={wf(scene, 4, 'ninety-five')} end={wf(scene, 4, 'over')} tex={T`95040`} size={64} />
      <Eq x={100} y={560} start={wf(scene, 4, 'over')} tex={T`\dfrac{95040}{120}`} size={64} />
      <ChoiceRow x={60} y={770} size={48} start={L4 + 20} greenAt={ans + 4} />
      <Badge x={1500} y={400} value="792" start={ans + 4} />
      <Confetti x={1500} y={400} start={ans + 4} seed={7} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2: count the gaps ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const L6 = at(scene, 5);
  const gapAt = wf(scene, 0, 'each gap');
  const ex = sq(scene, 1, 'two four zero four four', 'jumps are');
  const hv = sq(scene, 1, 'one two zero two two', 'halve');
  const extras = [4, 0, 4, 4];
  const exFirst = 2;
  const four = wf(scene, 2, 'four');
  const hl = [four, four + 6, four + 12, four + 18];
  const gapLab = (i: number) => (f: number) => (
    <span>
      <span style={{ color: f >= hl[i] ? AMB : MET, background: f >= hl[i] ? 'rgba(245,159,10,0.2)' : 'transparent', borderRadius: 8, padding: '0 6px' }}>1</span>
      {' + '}
      <span style={{ color: GRN }}>{f >= ex[i + 1] ? extras[i] : 'even'}</span>
    </span>
  );
  const pilesAt = wf(scene, 3, 'five double steps');
  const piles = [1, 2, 0, 2, 2];
  const spots = sq(scene, 4, 'stars bars twelve');
  const sbShow = SB.map((c, i) => (c === '★' ? spots[0] + SB.slice(0, i).filter((x) => x === '★').length * 5 : wf(scene, 4, 'bars') + SB.slice(0, i).filter((x) => x === '|').length * 5));
  return (
    <>
      <Strip y={380} end={L4}
        toks={[{ v: 1, at: wf(scene, 0, 'one'), col: MET }, ...PICKS.map((v) => ({ v, at: 0, pat: 0 }))]}
        arcs={[
          { a: 1, b: 3, at: wf(scene, 0, 'even'), col: GRN, labAt: wf(scene, 0, 'jump'), label: (f) => <span style={{ color: GRN }}>{f >= ex[0] ? exFirst : 'even'}</span> },
          ...PICKS.slice(0, -1).map((v, i) => ({ a: v, b: PICKS[i + 1], at: gapAt + i * 10, col: MET, label: gapLab(i) })),
        ]} />
      <Chip x={960} y={575} center soft color={GRN} start={wf(scene, 1, 'halve')} end={L3} size={52}>÷ 2</Chip>
      {piles.map((v, i) => (
        <NumDot key={i} x={X0 + [2, 5.5, 8.5, 11.5, 16.5][i] * CW - CW / 2} y={470} v={v} start={hv[i]} end={L3} col={GRN} />
      ))}
      <EqSplit x={100} y={560} end={L4} parts={[[T`\text{last} = 1`, wf(scene, 2, 'one')], [T`{}+ 4`, four], [T`{}+ 2 \times (\text{sum of halves})`, wf(scene, 2, 'twice')]]} />
      <Eq x={100} y={670} start={wf(scene, 2, 'pass')} end={L4} tex={T`\text{last} \le 19`} size={60} color={RED} />
      {/* L4: piles */}
      {[...piles, 0].map((v, i) => {
        const x = 330 + i * 230;
        const sixth = i === 5;
        return (
          <div key={i}>
            <Win from={sixth ? wf(scene, 3, 'sixth') : pilesAt + i * 6} to={L5}>
              <div style={{ position: 'absolute', left: x, top: 260, width: 170, height: 120, boxSizing: 'border-box', borderRadius: 18, border: `6px ${sixth ? 'dashed' : 'solid'} ${sixth ? MET : GRN}`, background: '#fff' }} />
              {Array.from({ length: v }, (_, d) => (
                <div key={d} style={{ position: 'absolute', left: x + 28 + d * 66, top: 292, width: 52, height: 52, borderRadius: '50%', background: GRN }} />
              ))}
            </Win>
          </div>
        );
      })}
      <Label x={330 + 5 * 230 + 85} y={400} start={wf(scene, 3, 'leftovers')} end={L5} size={48} weight={800} color={C.muted}>leftovers</Label>
      <Label x={960} y={500} start={wf(scene, 3, 'at most')} end={L5} size={56} weight={900}>5 piles: total ≤ 7</Label>
      <Label x={960} y={600} start={wf(scene, 3, 'exactly')} end={L5} size={56} weight={900} color={GRN}>6 piles: total = 7</Label>
      {/* L5: stars and bars */}
      <SBRow x0={250} y={290} show={sbShow} end={L6} />
      <Label x={960} y={420} start={spots[2]} end={L6} size={52} weight={900} color={C.muted}>12 spots</Label>
      <Eq x={960} y={520} center start={wf(scene, 4, 'twelve', 0, 0, 1)} end={L6} tex={T`\dbinom{12}{5}`} size={72} />
      <Chip x={960} y={680} center soft color={VIO} start={wf(scene, 4, 'again')} end={L6} size={52}>same as Solution 1</Chip>
      {/* L6 */}
      <Card x={210} y={260} w={1500} h={260} start={wf(scene, 5, 'rules')} color={VIO} />
      <Label x={960} y={330} start={wf(scene, 5, 'rules')} size={64} weight={900} w={1380}>Pick this when the rules are about the gaps</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const L6 = at(scene, 5);
  const red = [wf(scene, 0, 'four'), wf(scene, 4, 'four'), INF, wf(scene, 2, 'one'), wf(scene, 5, 'one')];
  const slotsA = Array.from({ length: 8 }, (_, k) => ({ k, at: wf(scene, 0, 'new numbers') + k, col: MET } as Slot));
  slotsA[7] = { ...slotsA[7], strikeAt: wf(scene, 0, 'stop'), strikeEnd: wf(scene, 1, 'seven'), colAt: wf(scene, 1, 'seven'), fill: OK };
  const slotsB = Array.from({ length: 9 }, (_, k) => ({ k, at: k < 8 ? wf(scene, 2, 'lets') + k * 2 : wf(scene, 2, 'eight'), col: k < 8 ? OK : RED } as Slot));
  const g21 = wf(scene, 3, 'twenty-one');
  const gf = useCurrentFrame();
  const fall = Math.max(0, gf - g21 - 16);
  const sbPlain = SB.map((_, i) => wf(scene, 4, 'twelve') + i * 2);
  const hotAt = wf(scene, 4, 'chose');
  return (
    <>
      <ChoiceRow x={60} y={120} size={52} red={red} />
      {/* A */}
      <EqSplit x={100} y={260} end={L3} parts={[[T`\dbinom{11}{5} =`, wf(scene, 0, 'eleven')], [T`462`, wf(scene, 0, 'five')]]} />
      <Slots x0={450} y={600} slots={slotsA} end={L3} />
      <EqSplit x={100} y={460} end={L3} parts={[[T`(19 - 5) \div 2 =`, wf(scene, 1, 'nineteen')], [T`7`, wf(scene, 1, 'seven')]]} />
      <Chip x={1500} y={430} center soft color={GRN} start={wf(scene, 1, 'nineteen')} end={L3} size={52}>last = 19</Chip>
      {/* D */}
      <EqSplit x={100} y={260} end={L5} parts={[[T`\dbinom{13}{5} =`, wf(scene, 2, 'thirteen')], [T`1287`, wf(scene, 2, 'five')]]} />
      <Win from={L3} to={L4}><Slots x0={400} y={600} slots={slotsB} /></Win>
      <EqSplit x={100} y={460} end={L5} parts={[[T`2 \times 8 + 5 =`, wf(scene, 3, 'eight')], [T`21`, g21]]} />
      <Strip y={660} start={L4} end={L5} />
      {gf >= g21 && gf < L5 && (
        <div style={{ position: 'absolute', left: X0 + 20 * CW + 5, top: 642 + Math.min(90, fall * fall * 0.35), width: 76, height: 76, borderRadius: '50%', border: `6px dashed ${RED}`, background: 'rgba(239,67,67,0.12)', color: RED, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(gf, g21))})`, opacity: 1 - ease(gf, L5 - 7, 7) }}>21</div>
      )}
      <Label x={1500} y={560} start={wf(scene, 3, 'past')} end={L5} size={60} weight={900} color={RED}>past 20 ✗</Label>
      {/* B */}
      <EqSplit x={100} y={260} end={L6} parts={[[T`\dbinom{12}{4} =`, wf(scene, 4, 'twelve')], [T`495`, wf(scene, 4, 'four', 0, 0, 1)]]} />
      <SBRow x0={250} y={460} plain show={sbPlain} hot={[1, 4, 5, 8]} hotAt={hotAt} end={L6} />
      <Label x={960} y={610} start={wf(scene, 4, 'instead')} end={L6} size={60} weight={900} color={RED}>4 spots, not 5</Label>
      {/* E */}
      <EqSplit x={100} y={260} parts={[[T`792 \times 2 =`, wf(scene, 5, 'doubles')], [T`1584`, wf(scene, 5, 'count')]]} />
      {[2, 5, 6].map((v, i) => <NumDot key={v} x={320 + i * 120} y={460} v={v} start={wf(scene, 5, 'smallest')} col={MET} />)}
      <Label x={640} y={460} start={wf(scene, 5, 'smallest')} center={false} size={64} weight={900} color={MET}>…</Label>
      <Strike x={270} y={492} w={470} start={wf(scene, 5, 'even')} />
      <Label x={960} y={600} start={wf(scene, 5, 'be')} size={60} weight={900} color={RED}>smallest must be odd</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1760} y={130} />
    <Strip y={470} lo={1} hi={15} cw={100} x0={210} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const oe = sq(scene, 0, 'odd even odd even', 'pattern is');
  const lastAt = wf(scene, 0, 'last');
  const half = wf(scene, 1, 'half');
  const add = sq(scene, 1, 'zero three', 'adding');
  const top = sq(scene, 1, 'five plus three eight', 'top is');
  const slots: Slot[] = [
    ...[0, 1, 2, 3, 4, 5].map((k) => ({ k, at: wf(scene, 1, 'five') + k * 2, col: MET } as Slot)),
    ...[6, 7, 8].map((k) => ({ k, at: wf(scene, 2, 'eight') + (k - 6) * 3, col: MET } as Slot)),
  ];
  const nums = sq(scene, 3, 'nine eight seven six');
  const dens = sq(scene, 3, 'four three two one', 'over');
  const over = wf(scene, 3, 'over');
  return (
    <>
      {[0, 1, 2, 3].map((i) => {
        const x = 430 + i * 270;
        return (
          <div key={i}>
            <Chip x={x} y={190} center start={oe[i]} end={L2} color={par(i + 1)} size={56}>{i + 1}</Chip>
            <Label x={x} y={290} start={oe[i]} end={L2} size={56} weight={900} color={par(i + 1)}>{i % 2 ? 'even' : 'odd'}</Label>
          </div>
        );
      })}
      <Win from={lastAt} to={L2}><div style={{ position: 'absolute', left: 430 + 3 * 270 - 100, top: 170, width: 200, height: 200, boxSizing: 'border-box', borderRadius: 32, border: `6px solid ${AMB}`, background: 'rgba(245,159,10,0.12)' }} /></Win>
      <Chip x={960} y={450} center soft color={RED} start={wf(scene, 0, 'fourteen')} end={L2} size={64}>last ≤ 14</Chip>
      <EqSplit x={100} y={160} parts={[[T`14 - 4 =`, wf(scene, 1, 'fourteen')], [T`10`, wf(scene, 1, 'ten')]]} />
      <EqSplit x={100} y={250} parts={[[T`10 \div 2 =`, half], [T`5`, wf(scene, 1, 'five')]]} />
      <EqSplit x={100} y={340} parts={[[T`5 + 3 =`, top[0]], [T`8`, top[3]]]} />
      <Slots x0={300} y={640} slots={slots} />
      <EqSplit x={380} y={755} parts={[[T`+0`, add[0]], [T`\cdots`, add[0] + 12], [T`+3`, add[1]]]} />
      <Eq x={1050} y={150} start={wf(scene, 2, 'nine')} tex={T`\dbinom{9}{4}`} size={72} />
      {/* L4: numerator, bar, denominator */}
      <EqSplit x={1050} y={375} parts={[[T`9`, nums[0]], [T`\times 8`, nums[1]], [T`\times 7`, nums[2]], [T`\times 6`, nums[3]]]} size={60} />
      <Win from={over}><div style={{ position: 'absolute', left: 1050, top: 457, width: 470, height: 6, borderRadius: 3, background: C.ink }} /></Win>
      <EqSplit x={1050} y={480} parts={[[T`4`, dens[0]], [T`\times 3`, dens[1]], [T`\times 2`, dens[2]], [T`\times 1`, dens[3]]]} size={60} />
      <Badge x={1700} y={420} value="126" start={at(scene, 4) + 4} />
      <Confetti x={1700} y={420} start={at(scene, 4) + 4} seed={11} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const s = [wf(scene, 1, 'subtract'), wf(scene, 1, 'halve'), wf(scene, 1, 'spread'), wf(scene, 1, 'choosing')];
  const steps = ['subtract the place', 'halve', 'spread out', 'choose'];
  const xs = [380, 870, 1260, 1670];
  const ax = [710, 1030, 1490];
  return (
    <>
      <Card x={160} y={190} w={1600} h={230} start={0} end={L2 - 6} color={VIO} />
      <Label x={960} y={235} start={wf(scene, 0, 'with')} end={L2 - 6} size={60} weight={900} w={1480}>Odd start + odd gaps → each number's odd/even = its place</Label>
      {steps.map((t, i) => (
        <div key={t}>
          <Chip x={xs[i]} y={470} center start={s[i]} color={[VIO, GRN, BLU, OK][i]} size={56}>{t}</Chip>
          {i < 3 && <Label x={ax[i]} y={470} start={s[i + 1]} size={64} weight={900} color={MET}>→</Label>}
        </div>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Peek at the gaps on your next lottery ticket!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-parity': Parity,
  'sol1-shift': Shift,
  'sol1-range': Range,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the stamped lottery ticket and the odd gaps. No answer, no choices.
export const Thumb: React.FC = () => {
  const cell = 74;
  const gx = (i: number) => 80 + i * 112;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Tickets?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <div style={{ position: 'absolute', left: 130, top: 0, width: 5 * cell + 40, height: 4 * cell + 40, boxSizing: 'border-box', borderRadius: 24, background: '#fffdf4', border: `5px dashed ${AMB}`, boxShadow: '0 8px 28px rgba(30,40,80,0.12)' }} />
        {Array.from({ length: 20 }, (_, k) => {
          const v = k + 1;
          const on = PICKS.includes(v);
          return (
            <div key={k} style={{ position: 'absolute', left: 130 + 20 + (k % 5) * cell, top: 20 + Math.floor(k / 5) * cell, width: cell, height: cell, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: on ? 64 : cell, height: on ? 64 : cell, borderRadius: '50%', boxSizing: 'border-box', background: on ? 'rgba(245,159,10,0.3)' : 'transparent', border: on ? `6px solid ${AMB}` : 'none', fontSize: 48, fontWeight: 900, color: on ? C.ink : '#a2a9b9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
            </div>
          );
        })}
        <svg width={660} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M ${gx(i)} 470 Q ${(gx(i) + gx(i + 1)) / 2} ${470 - 120} ${gx(i + 1)} 470`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
          ))}
        </svg>
        {[5, 1, 5, 5].map((g, i) => (
          <div key={i} style={{ position: 'absolute', left: (gx(i) + gx(i + 1)) / 2, top: 350, transform: 'translateX(-50%)', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 999, padding: '0 16px', fontSize: 52, fontWeight: 900, color: VIO }}>{g}</div>
        ))}
        {PICKS.map((v, i) => (
          <div key={v} style={{ position: 'absolute', left: gx(i) - 38, top: 470, width: 76, height: 76, borderRadius: '50%', background: par(v), color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 5px 12px rgba(30,40,80,0.25)' }}>{v}</div>
        ))}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
