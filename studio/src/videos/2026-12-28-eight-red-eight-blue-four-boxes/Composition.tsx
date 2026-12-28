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

export const SLUG = '2026-12-28-eight-red-eight-blue-four-boxes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BALL = { r: '#d94a4a', b: '#3b82f6' };

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of `word` in line i (from words.json), plus `off`. Throws if absent. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}"#${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number, number?];
/** Parts on one baseline, each fading in at its own frame (and out at its optional third value). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, e], i) => {
        if (e !== undefined && f >= e) return null;
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: col }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={col} /> : t}
          </span>
        );
      })}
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; strike?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, strike = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textDecoration: strike ? `line-through ${RED} 8px` : undefined, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Cross: React.FC<{ x: number; y: number; size?: number; start: number; end?: number }> = ({ x, y, size = 110, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d="M-34 -34 L34 34 M34 -34 L-34 34" stroke={RED} strokeWidth={16} strokeLinecap="round" />
    </svg>
  );
};

const Lock: React.FC<{ x: number; y: number; size?: number; start: number; end?: number }> = ({ x, y, size = 48, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d="M-20 -8 V-26 A20 20 0 0 1 20 -26 V-8" fill="none" stroke="#6b7280" strokeWidth={10} strokeLinecap="round" />
      <rect x={-32} y={-8} width={64} height={50} rx={10} fill={AMB} />
      <circle cx={0} cy={16} r={7} fill="#7c4a03" />
    </svg>
  );
};

const Arrow: React.FC<{ x0: number; x1: number; y: number; start: number; color?: string; end?: number }> = ({ x0, x1, y, start, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const len = (x1 - x0) * p;
  return (
    <div style={{ position: 'absolute', left: x0, top: y - 6, width: len, height: 12, borderRadius: 6, background: color, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', right: -6, top: -14, width: 0, height: 0, borderTop: '20px solid transparent', borderBottom: '20px solid transparent', borderLeft: `34px solid ${color}`, opacity: p > 0.9 ? 1 : 0 }} />
    </div>
  );
};

// ---------- balls, boxes, piles ----------
type Col = 'r' | 'b';
const Ball: React.FC<{ x: number; y: number; r?: number; k: Col; start: number; end?: number; from?: [number, number]; dur?: number; op?: number; glow?: boolean }> = ({
  x, y, r = 30, k, start, end = INF, from, dur = 18, op = 1, glow = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const size = (r * 100) / 34;
  const p = from ? ease(f, start, dur) : 1;
  const px = from ? from[0] + (x - from[0]) * p : x;
  const py = from ? from[1] + (y - from[1]) * p - Math.sin(Math.PI * p) * 70 : y;
  const sc = from ? 1 : Math.min(1.1, pop(f, start));
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ position: 'absolute', left: px - size / 2, top: py - size / 2, transform: `scale(${sc})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * op, filter: glow ? 'drop-shadow(0 0 10px rgba(123,97,255,0.9))' : undefined, overflow: 'visible' }}>
      <circle r={34} fill={BALL[k]} />
      <circle cx={-12} cy={-12} r={8} fill="#fff" opacity={0.32} />
    </svg>
  );
};

/** A box: rounded 2 x 2 tray (outer 200 x 200 at s = 1), slots 80 px, gap 10. Slot i: 0 top-left, 1 top-right, 2 bottom-left, 3 bottom-right. */
type Sl = null | { k: Col | 'g'; at: number; from?: [number, number] };
const slotXY = (cx: number, cy: number, s: number, i: number): [number, number] => [cx + (i % 2 === 0 ? -45 : 45) * s, cy + (i < 2 ? -45 : 45) * s];
const fill = (nr: number, nb: number, t: number, gap = 4): Sl[] => [0, 1, 2, 3].map((i) => (i < nr ? { k: 'r' as const, at: t + gap * i } : i < nr + nb ? { k: 'b' as const, at: t + gap * i } : null));
const Box: React.FC<{
  cx: number; cy: number; s?: number; tag?: string; start?: number; end?: number; slots?: Sl[]; over?: number[]; bad?: number; sp?: number; lift?: number;
}> = ({ cx, cy, s = 1, tag, start = 0, end = INF, slots, over = [], bad = INF, sp, lift }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sl: Sl[] = slots ?? [null, null, null, null];
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const pls = sp === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - sp) / 26)));
  const lf = lift === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - lift) / 30)));
  const isBad = f >= bad;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <div style={{ position: 'absolute', left: cx - 100 * s, top: cy - 100 * s, width: 200 * s, height: 200 * s, boxSizing: 'border-box', background: '#fff', border: `${Math.max(3, 5 * s)}px solid ${isBad ? RED : '#cfd4e2'}`, borderRadius: 26 * s, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }} />
      {[0, 1, 2, 3].map((i) => {
        const [x, y] = slotXY(cx, cy, s, i);
        return <div key={i} style={{ position: 'absolute', left: x - 40 * s, top: y - 40 * s, width: 80 * s, height: 80 * s, boxSizing: 'border-box', borderRadius: 16 * s, border: `3px dashed ${pls > 0.05 ? VIO : '#d5d9e6'}`, background: pls > 0.05 ? `rgba(123,97,255,${0.16 * pls})` : 'transparent', transform: `scale(${1 + 0.12 * pls})` }} />;
      })}
      {sl.map((it, i) => {
        if (!it) return null;
        const [x, y] = slotXY(cx, cy, s, i);
        if (it.k === 'g') return <Ghost key={i} x={x} y={y} s={s} start={it.at} />;
        return <Ball key={i} x={x} y={y} r={30 * s} k={it.k} start={it.at} from={it.from} />;
      })}
      {over.map((t, i) => <Ball key={`o${i}`} x={cx + (105 - 70 * i) * s} y={cy - 122 * s} r={30 * s} k="r" start={t} />)}
      {tag !== undefined && (
        <div style={{ position: 'absolute', left: cx - 60, width: 120, textAlign: 'center', top: cy + 100 * s + 6, fontSize: 48, fontWeight: 900, color: C.muted, transform: `scale(${1 + 0.2 * lf})`, lineHeight: 1.2 }}>{tag}</div>
      )}
    </div>
  );
};
/** A dashed red slot: the ball this would need does not exist. */
const Ghost: React.FC<{ x: number; y: number; s?: number; start: number }> = ({ x, y, s = 1, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 40 * s, top: y - 40 * s, width: 80 * s, height: 80 * s, boxSizing: 'border-box', borderRadius: 16 * s, border: `4px dashed ${RED}`, background: 'rgba(239,67,67,0.10)', opacity: ease(f, start, 8) }} />;
};

const PILE_ROWS: Record<number, number[]> = { 6: [3, 3], 8: [4, 4], 10: [4, 4, 2] };
const pilePos = (cx: number, cy: number, n: number, i: number, s = 1): [number, number] => {
  const rows = PILE_ROWS[n];
  let idx = i;
  for (let r = 0; r < rows.length; r++) {
    if (idx < rows[r]) return [cx + (idx - (rows[r] - 1) / 2) * 70 * s, cy + (r - (rows.length - 1) / 2) * 66 * s];
    idx -= rows[r];
  }
  throw new Error(`no pile spot ${i}`);
};
const Pile: React.FC<{ cx: number; cy: number; k: Col; n: number; at?: number; gap?: number; start?: number; end?: number; dim?: number; glow?: boolean; hide?: Record<number, number>; s?: number }> = ({
  cx, cy, k, n, at: t0 = 0, gap = 3, start = 0, end = INF, dim = 1, glow = false, hide = {}, s = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: dim * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = pilePos(cx, cy, n, i, s);
        return <Ball key={i} x={x} y={y} r={30 * s} k={k} start={t0 + gap * i} end={hide[i] ?? INF} glow={glow} />;
      })}
    </div>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
type QM = { red?: number; blue?: number; box?: number; ex?: number; how?: number };
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: QM; start?: number }> = ({ x = 60, y = 122, w, sz, m = {}, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      {mk(m.red ?? INF, 'Eight identical red balls')} and {mk(m.blue ?? INF, '8 identical blue balls')} are put into {mk(m.box ?? INF, '4 different boxes')} so that each box holds {mk(m.ex ?? INF, 'exactly 4 balls')}. {mk(m.how ?? INF, 'In how many ways')} can this be done?
    </div>
  );
};

const CHOICES = ['35', '85', '91', '125', '165'];
/** marks: choice index -> [from, to] frames of a violet / red lift. */
const ChoiceRow: React.FC<{ y: number; size?: number; marks?: Record<number, [number, number, string?]>; greenAt?: number; start?: number; end?: number; x?: number; w?: number }> = ({ y, size = 52, marks = {}, greenAt = INF, start = 0, end = INF, x = 0, w }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, width: w ?? 1920 - x, top: y, display: 'flex', justifyContent: 'center', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const mk_ = marks[i];
        const on = mk_ ? Math.min(ease(f, mk_[0], 8), 1 - ease(f, mk_[1] - 8, 8)) : 0;
        const col = mk_?.[2] ?? VIO;
        const green = i === 1 && f >= greenAt;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : on > 0.05 ? col : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.12 * on) * gp})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size * 0.8, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const CY = 742; // choice row y

// ---------- spots row (reds and dividers) ----------
const Spots: React.FC<{ cx: number; y: number; arrA: string; arrB?: string; hopAt?: number; rStarts: number[]; bStarts: number[]; labelsAt?: number; labelsEnd?: number; start?: number; end?: number; pitch?: number }> = ({
  cx, y, arrA, arrB, hopAt = INF, rStarts, bStarts, labelsAt = INF, labelsEnd = INF, start = 0, end = INF, pitch = 100,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = arrA.length;
  const xs = (i: number) => cx + (i - (n - 1) / 2) * pitch;
  const idx = (arr: string, ch: string) => arr.split('').map((c, i) => (c === ch ? i : -1)).filter((i) => i >= 0);
  const p = ease(f, hopAt, 22);
  const lerp = (a: number, b: number) => a + (b - a) * p;
  const rA = idx(arrA, 'r'), bA = idx(arrA, 'b');
  const rB = arrB ? idx(arrB, 'r') : rA, bB = arrB ? idx(arrB, 'b') : bA;
  const groups: [number, number][] = [];
  let g0 = 0;
  arrA.split('').forEach((c, i) => { if (c === 'b') { groups.push([g0, i - 1]); g0 = i + 1; } });
  groups.push([g0, n - 1]);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: xs(i) - 44, top: y - 44, width: 88, height: 88, boxSizing: 'border-box', borderRadius: 20, border: '3px dashed #d5d9e6' }} />
      ))}
      {rA.map((ir, k) => <Ball key={`r${k}`} x={lerp(xs(ir), xs(rB[k]))} y={y} r={34} k="r" start={rStarts[k]} />)}
      {bA.map((ib, k) => {
        const st = bStarts[k];
        if (f < st) return null;
        return <div key={`b${k}`} style={{ position: 'absolute', left: lerp(xs(ib), xs(bB[k])) - 14, top: y - 62, width: 28, height: 124, borderRadius: 14, background: VIO, transform: `scale(${Math.min(1.1, pop(f, st))})`, boxShadow: '0 4px 12px rgba(123,97,255,0.4)' }} />;
      })}
      {labelsAt < INF && groups.map(([a, b], gi) => (
        <Label key={gi} x={(xs(a) + xs(b)) / 2} y={y + 70} size={48} color={C.muted} start={labelsAt + gi * 6} end={Math.min(labelsEnd, hopAt)}>{gi + 1}</Label>
      ))}
    </div>
  );
};

// ---------- the pair table (solution 1) ----------
const COLX = (k: number) => 400 + 170 * k;
const Y_REDS = 316, Y_WAYS = 392;
const PAIR_WAYS = [1, 2, 3, 4, 5, 4, 3, 2, 1];
const Num: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 54, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 70, width: 140, textAlign: 'center', top: y, fontSize: size, fontWeight: 900, lineHeight: 1.2, color, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.1, pop(f, start))})` }}>{children}</div>;
};
const PChip: React.FC<{ x: number; y: number; start: number; tex: string; bad?: boolean; color?: string }> = ({ x, y, start, tex, bad = false, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const col = bad ? RED : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: '#fff', border: `3px solid ${col}`, borderRadius: 999, padding: '0 10px', height: 56, boxSizing: 'border-box', display: 'flex', alignItems: 'center', transform: `translateX(-50%) scale(${Math.min(1.08, pop(f, start))})`, opacity: ease(f, start, 6) * (bad ? 0.75 : 1) }}>
      <Tex tex={tex} size={48} color={col} />
      {bad && <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 7, marginTop: -3, borderRadius: 4, background: RED, transform: 'rotate(-6deg)' }} />}
    </div>
  );
};
/** Table frame: row labels, the reds heads 0 to 8, and the ways values (each at its own frame). */
const TableBase: React.FC<{ headAt: number; waysAt: number[] }> = ({ headAt, waysAt }) => (
  <>
    <Label x={215} y={Y_REDS + 2} size={52} color={C.muted} start={headAt}>reds</Label>
    <Label x={215} y={Y_WAYS + 2} size={52} color={C.muted} start={headAt}>ways</Label>
    {Array.from({ length: 9 }, (_, k) => <Num key={`h${k}`} x={COLX(k)} y={Y_REDS} start={headAt + k * 2}>{k}</Num>)}
    {PAIR_WAYS.map((v, k) => <Num key={`w${k}`} x={COLX(k)} y={Y_WAYS} start={waysAt[k]} color={GRN}>{v}</Num>)}
  </>
);
const TOP_BOXES = [620, 800, 1120, 1300];
const Bracket: React.FC<{ x0: number; x1: number; color: string; start: number; dim?: number }> = ({ x0, x1, color, start, dim = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x0, top: 122, width: x1 - x0, height: 158, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 28, opacity: ease(f, start, 8) * (f >= dim ? 0.3 : 1) }} />;
};
/** Small row of four boxes at the top, in two pairs. */
const PairRow: React.FC<{ leftAt: number; rightAt: number; dimRightAt?: number }> = ({ leftAt, rightAt, dimRightAt = INF }) => {
  const f = useCurrentFrame();
  const rd = f >= dimRightAt ? 0.3 : 1;
  return (
    <>
      {TOP_BOXES.map((x, i) => <Box key={i} cx={x} cy={201} s={0.6} start={0} />)}
      <Bracket x0={535} x1={885} color={VIO} start={leftAt} />
      <Bracket x0={1035} x1={1385} color={AMB} start={rightAt} dim={dimRightAt} />
      <Label x={300} y={174} size={52} color={VIO} start={leftAt}>left pair</Label>
      <div style={{ opacity: rd }}><Label x={1700} y={174} size={52} color={AMB} start={rightAt}>right pair</Label></div>
    </>
  );
};

// ---------- intro ----------
const BOXY = 540;
const BOXX = [420, 780, 1140, 1500];
const RP = { cx: 600, cy: 200 }, BP = { cx: 1320, cy: 200 };
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Pile {...RP} k="r" n={8} at={0} gap={2} />
    <Pile {...BP} k="b" n={8} at={4} gap={2} />
    {BOXX.map((x, i) => <Box key={i} cx={x} cy={BOXY} tag={`${i + 1}`} />)}
    <Chip x={960} y={330} center start={wd(scene, 0, 'how')} color={VIO} size={54}>How many ways?</Chip>
  </>
);

// ---------- question ----------
const SMALL = [620, 860, 1100, 1340];
const SmallBoxes: React.FC<{ y: number; xs?: number[]; s?: number; sp?: number; lift?: number[] }> = ({ y, xs = SMALL, s = 0.6, sp, lift = [] }) => (
  <>{xs.map((x, i) => <Box key={i} cx={x} cy={y} s={s} tag={`${i + 1}`} sp={sp} lift={lift[i]} />)}</>
);
const Question: SceneComponent = ({ scene }) => {
  const marks: Record<number, [number, number, string?]> = {
    0: [wd(scene, 4, 'thirty-five'), wd(scene, 4, 'thirty-five') + 40],
    1: [wd(scene, 4, 'eighty-five'), wd(scene, 4, 'eighty-five') + 40],
    2: [wd(scene, 4, 'ninety-one'), wd(scene, 4, 'ninety-one') + 40],
    3: [wd(scene, 4, 'twenty-five'), wd(scene, 4, 'twenty-five') + 40],
    4: [wd(scene, 4, 'sixty-five'), wd(scene, 4, 'sixty-five') + 60],
  };
  return (
    <>
      <QCard w={1800} sz={52} start={2} m={{ red: wd(scene, 1, 'eight', 0), blue: wd(scene, 1, 'eight', 1), box: wd(scene, 2, 'four', 0), ex: wd(scene, 2, 'exactly'), how: wd(scene, 3, 'in') }} />
      <Pile cx={240} cy={540} k="r" n={8} at={0} gap={2} s={0.8} />
      <Pile cx={1680} cy={540} k="b" n={8} at={4} gap={2} s={0.8} />
      <SmallBoxes y={540} sp={wd(scene, 2, 'exactly')} />
      <ChoiceRow y={CY} start={4} marks={marks} />
    </>
  );
};

// ---------- asked ----------
const FlyBall: React.FC<{ x0: number; y0: number; x1: number; y1: number; start: number; sign: number }> = ({ x0, y0, x1, y1, start, sign }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 26);
  return <Ball x={x0 + (x1 - x0) * p + sign * Math.sin(Math.PI * p) * 40} y={y0 + (y1 - y0) * p + sign * Math.sin(Math.PI * p) * 40} k="r" start={0} />;
};
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const swap = wd(scene, 0, 'matters');
  const [ax, ay] = slotXY(700, 640, 1, 0);
  const [bx, by] = slotXY(700, 640, 1, 3);
  const pics: [number, number, number][] = [[620, 800, wd(scene, 1, 'first')], [1400, 1580, wd(scene, 1, 'second')]];
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow y={360} size={48} />
      <Win from={0} to={L1}>
        <Label x={960} y={460} size={52} color={VIO} start={wd(scene, 0, 'only')}>Identical: only HOW MANY matters</Label>
        <Box cx={700} cy={640} />
        <FlyBall x0={ax} y0={ay} x1={bx} y1={by} start={swap} sign={1} />
        <FlyBall x0={bx} y0={by} x1={ax} y1={ay} start={swap} sign={-1} />
        <Chip x={1040} y={610} start={wd(scene, 0, 'same')} color={OK} size={52}>= same</Chip>
      </Win>
      <Win from={L1} to={L2}>
        <Label x={960} y={460} size={52} color={VIO} start={L1 + 4}>Different boxes: WHERE matters</Label>
        {pics.map(([c1, c2, t], pi) => (
          <div key={pi}>
            <Box cx={c1} cy={640} s={0.7} tag="1" start={L1} slots={pi === 0 ? [{ k: 'r', at: t }, null, null, null] : undefined} />
            <Box cx={c2} cy={640} s={0.7} tag="2" start={L1} slots={pi === 1 ? [{ k: 'r', at: t }, null, null, null] : undefined} />
          </div>
        ))}
        <Chip x={1100} y={610} center start={wd(scene, 1, 'not')} color={RED} soft size={52}>different</Chip>
      </Win>
      <Win from={L2} to={INF}>
        <SmallBoxes y={600} xs={[260, 500, 740, 980]} />
        <EqSplit x={1180} y={470} size={80} parts={[[T`4 \times 4 =`, wd(scene, 2, 'four', 1)], [T`16`, wd(scene, 2, 'sixteen')]]} />
        <EqSplit x={1180} y={590} size={80} parts={[[T`8 + 8 =`, wd(scene, 2, "that's")], [T`16`, wd(scene, 2, 'all')]]} />
        <Label x={1180} y={710} center={false} size={52} color={OK} start={wd(scene, 2, 'none')}>✓ none left over</Label>
      </Win>
    </>
  );
};

// ---------- pauses ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow y={430} size={48} x={60} w={1240} />
    <SmallBoxes y={680} xs={[210, 480, 750, 1020]} s={0.7} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the colors are linked ----------
const Forced: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const drop = wd(scene, 1, 'red');
  const blue = [wd(scene, 1, 'must'), wd(scene, 1, 'get'), wd(scene, 1, 'three')];
  const dimBlue = f >= L4 ? 0.3 : f >= L1 ? 1 : 1 - 0.65 * ease(f, wd(scene, 0, 'red'), 10);
  const slots: Sl[] = [
    { k: 'r', at: drop, from: pilePos(RP.cx, RP.cy, 8, 7) },
    ...blue.map((t, i): Sl => ({ k: 'b', at: t, from: pilePos(BP.cx, BP.cy, 8, 7 - i) })),
  ];
  return (
    <>
      <Pile {...RP} k="r" n={8} start={0} at={-60} glow={f < L1} hide={{ 7: drop }} />
      <Pile {...BP} k="b" n={8} start={0} at={-60} dim={dimBlue} hide={{ 7: blue[0], 6: blue[1], 5: blue[2] }} />
      {BOXX.map((x, i) => <Box key={i} cx={x} cy={BOXY} tag={`${i + 1}`} slots={i === 0 ? slots : undefined} />)}
      {[1, 2, 3].map((i) => {
        const [x, y] = slotXY(BOXX[0], BOXY, 1, i);
        return <Lock key={i} x={x + 30} y={y - 30} size={44} start={blue[i - 1] + 20} />;
      })}
      <EqSplit x={960} y={735} center end={L2} parts={[[T`4 - 1 =`, wd(scene, 1, 'four')], [T`3`, wd(scene, 1, 'three')], [W('blues'), wd(scene, 1, 'blues')]]} lastColor={OK} />
      <EqSplit x={960} y={735} center end={L3} parts={[[W('blues ='), wd(scene, 2, 'blues')], [T`4`, wd(scene, 2, 'four')], [T`-`, wd(scene, 2, 'minus')], [W('reds'), wd(scene, 2, 'reds', 1)]]} />
      <Ball x={800} y={360} k="r" start={wd(scene, 2, 'fixed')} end={L4} />
      <Arrow x0={860} x1={1000} y={360} start={wd(scene, 2, 'fixed', 0, 6)} color={VIO} end={L4} />
      <Lock x={930} y={312} size={52} start={wd(scene, 2, 'fixed', 0, 14)} end={L4} />
      <Ball x={1080} y={360} k="b" start={wd(scene, 2, 'fixed', 0, 12)} end={L4} />
      <EqSplit x={960} y={735} center end={L4} parts={[[T`16`, wd(scene, 3, 'sixteen')], [T`-`, wd(scene, 3, 'minus')], [T`8`, wd(scene, 3, 'eight', 0)], [T`=`, wd(scene, 3, 'leaves')], [T`8`, wd(scene, 3, 'eight', 1)]]} lastColor={OK} />
      <Label x={1700} y={170} size={52} color={OK} start={wd(scene, 3, 'yes')} end={L4}>✓ 8 blues</Label>
      <Chip x={960} y={330} center start={wd(scene, 4, 'catch')} color={AMB} size={60}>a catch!</Chip>
    </>
  );
};

// ---------- solution 1: the limit ----------
const Limit: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const take = wd(scene, 0, 'take');
  const five = wd(scene, 0, 'five');
  const four = wd(scene, 1, 'four', 1);
  return (
    <>
      <Win from={0} to={L1}>
        <Box cx={620} cy={560} s={1.3} slots={fill(4, 0, take, 5)} over={[five + 14]} bad={five + 14} />
        <Ghost x={940} y={560} s={1.3} start={wd(scene, 0, 'minus')} />
        <Label x={940} y={640} size={52} color={RED} start={wd(scene, 0, 'minus')}>−1 blue</Label>
        <Cross x={1380} y={520} size={150} start={wd(scene, 0, 'impossible')} />
        <Label x={1380} y={620} size={60} color={RED} start={wd(scene, 0, 'impossible')}>impossible</Label>
      </Win>
      <Win from={L1} to={INF}>
        <EqSplit x={160} y={230} parts={[[W('each box:'), wd(scene, 1, 'each')], [T`0`, wd(scene, 1, 'zero')], [W('to'), wd(scene, 1, 'to')], [T`4`, wd(scene, 1, 'four', 0)], [W('reds'), wd(scene, 1, 'reds')]]} />
        {[380, 600, 820, 1040].map((x, i) => <Box key={i} cx={x} cy={470} s={0.5} start={four - 6 + i * 6} />)}
        {[490, 710, 930].map((x, i) => <Label key={i} x={x} y={440} size={60} color={C.muted} start={four + i * 6}>+</Label>)}
        <EqSplit x={1170} y={430} parts={[[T`=`, wd(scene, 1, 'add')], [T`8`, wd(scene, 1, 'eight')], [W('reds'), wd(scene, 1, 'eight', 0, 6)]]} />
      </Win>
    </>
  );
};

// ---------- solution 1: ways for one pair ----------
const Pair: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wd(scene, i, p, nth, off);
  const waysAt = [w(2, 'way'), w(2, 'ways'), w(3, 'ways', 0), w(3, 'four'), w(4, 'five'), w(5, 'ways'), w(6, 'three'), w(6, 'two'), w(6, 'one')];
  /** chip for column k, row j: tex, start, bad */
  const chips: [number, number, string, number, boolean?][] = [
    [0, 0, '0 + 0', w(2, 'no')],
    [1, 0, '0 + 1', w(2, 'first')], [1, 1, '1 + 0', w(2, 'second')],
    [2, 0, '0 + 2', w(3, 'zero', 0)], [2, 1, '1 + 1', w(3, 'one', 0)], [2, 2, '2 + 0', w(3, 'two', 2)],
    [3, 0, '0 + 3', w(3, 'three', 1)], [3, 1, '1 + 2', w(3, 'three', 1, 10)], [3, 2, '2 + 1', w(3, 'three', 1, 20)], [3, 3, '3 + 0', w(3, 'four', 0, -6)],
    [4, 0, '0 + 4', w(4, 'zero', 0)], [4, 1, '1 + 3', w(4, 'up', 0)], [4, 2, '2 + 2', w(4, 'up', 0, 6)], [4, 3, '3 + 1', w(4, 'up', 0, 12)], [4, 4, '4 + 0', w(4, 'zero', 1)],
    [5, 0, '0 + 5', w(5, 'now'), true], [5, 5, '5 + 0', w(5, 'now', 0, 6), true],
    [5, 1, '1 + 4', w(5, 'one', 0)], [5, 2, '2 + 3', w(5, 'up', 0)], [5, 3, '3 + 2', w(5, 'to', 0)], [5, 4, '4 + 1', w(5, 'one', 1)],
    [6, 0, '2 + 4', w(6, 'reds', 0)], [6, 1, '3 + 3', w(6, 'reds', 0, 8)], [6, 2, '4 + 2', w(6, 'reds', 0, 16)],
    [7, 0, '3 + 4', w(6, 'seven')], [7, 1, '4 + 3', w(6, 'reds', 1)],
    [8, 0, '4 + 4', w(6, 'four', 0)],
  ];
  return (
    <>
      <PairRow leftAt={w(0, 'left')} rightAt={w(0, 'right')} dimRightAt={w(1, 'one')} />
      <TableBase headAt={w(1, 'reds')} waysAt={waysAt} />
      {chips.map(([k, j, tex, t, bad]) => <PChip key={`${k}-${j}`} x={COLX(k)} y={466 + j * 60} start={t} tex={tex} bad={bad} />)}
    </>
  );
};

// ---------- solution 1: join the pairs ----------
const SQ = [1, 4, 9, 16, 25, 16, 9, 4, 1];
const Join: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wd(scene, i, p, nth, off);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L5 = at(scene, 5);
  const sqAt = [w(3, 'one'), w(3, 'four'), w(3, 'nine'), w(3, 'sixteen'), w(3, 'twenty-five'), w(3, 'back'), w(3, 'back', 0, 6), w(3, 'back', 0, 12), w(3, 'back', 0, 18)];
  const end = lineEnd(scene, 6);
  const colBox = (k: number, color: string, start: number) => (
    <div key={k} style={{ position: 'absolute', left: COLX(k) - 72, top: Y_REDS - 12, width: 144, height: 154, boxSizing: 'border-box', border: `5px solid ${color}`, borderRadius: 22, opacity: ease(f, start, 8) * (1 - ease(f, L2 - 7, 7)) }} />
  );
  const arcs = [0, 1, 2, 3].map((a) => {
    const x0 = COLX(a), x1 = COLX(8 - a), sag = 40 + 28 * (3 - a);
    return <path key={a} d={`M ${x0} 462 Q ${(x0 + x1) / 2} ${462 + 2 * sag} ${x1} 462`} fill="none" stroke={VIO} strokeWidth={5} strokeLinecap="round" opacity={ease(f, w(2, 'backward') + a * 6, 10) * (1 - ease(f, L3 - 7, 7))} />;
  });
  const gridStart = w(1, 'left');
  return (
    <>
      <PairRow leftAt={0} rightAt={0} />
      <TableBase headAt={0} waysAt={PAIR_WAYS.map(() => 0)} />
      {colBox(3, VIO, w(0, 'three'))}
      {colBox(5, AMB, w(0, 'five'))}
      <EqSplit x={960} y={520} center end={L1} parts={[[T`3 + {}`, w(0, 'three')], [T`5`, w(0, 'five')], [T`= 8`, w(0, 'five', 0, 12)]]} />
      <Win from={L1} to={L2}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i}>
            <PChip x={1080} y={496 + 66 * i} tex={['0 + 3', '1 + 2', '2 + 1', '3 + 0'][i]} start={gridStart + i * 4} />
            {[0, 1, 2, 3].map((j) => <PChip key={j} x={1280 + 165 * j} y={496 + 66 * i} tex={['1 + 4', '2 + 3', '3 + 2', '4 + 1'][j]} color={AMB} start={w(1, 'each') + (i * 4 + j) * 3} />)}
          </div>
        ))}
        <EqSplit x={330} y={570} size={90} parts={[[T`4 \times 4 =`, w(1, 'four', 1)], [T`16`, w(1, 'sixteen')]]} />
      </Win>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={COLX(4)} x2={COLX(4)} y1={466} y2={650} stroke={C.muted} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, w(2, 'mirror'), 10) * (1 - ease(f, L3 - 7, 7))} />
        {arcs}
      </svg>
      <Label x={193} y={498} size={48} color={C.muted} start={L3}>ways × ways</Label>
      {SQ.map((v, k) => <Num key={k} x={COLX(k)} y={490} start={sqAt[k]} color={k === 4 ? AMB : C.ink}>{v}</Num>)}
      {[[0, 3, 'thirty', 0], [5, 8, 'thirty', 1]].map(([a, b, word, nth]) => {
        const t = w(4, word as string, nth as number);
        const x0 = COLX(a as number) - 50, x1 = COLX(b as number) + 50;
        return (
          <div key={a as number}>
            <div style={{ position: 'absolute', left: x0, top: 552, width: x1 - x0, height: 22, boxSizing: 'border-box', borderLeft: `6px solid ${VIO}`, borderRight: `6px solid ${VIO}`, borderBottom: `6px solid ${VIO}`, borderRadius: '0 0 16px 16px', opacity: ease(f, t, 8) }} />
            <Num x={(x0 + x1) / 2} y={578} start={t} color={VIO} size={60}>30</Num>
          </div>
        );
      })}
      <EqSplit x={620} y={665} size={72} parts={[[T`30`, w(5, 'thirty', 0)], [T`{}+ 25`, w(5, 'twenty-five')], [T`{}+ 30 =`, w(5, 'thirty', 1)], [T`?`, w(5, 'makes'), w(6, 'eighty-five')], [T`85`, w(6, 'eighty-five')]]} lastColor={OK} />
      <ChoiceRow y={775} size={48} start={L5} greenAt={w(6, 'eighty-five')} />
      <Confetti x={1500} y={330} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wd(scene, i, p, nth, off);
  const L1 = at(scene, 1), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7), L8 = at(scene, 8), L9 = at(scene, 9);
  const end = lineEnd(scene, 8);
  const strikeAt = w(0, 'limit');
  const eight = w(1, 'eight');
  const rStarts = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => eight + 3 * k);
  const bStarts = [w(1, 'dividers', 0, -6), w(1, 'dividers', 0, 4), w(1, 'dividers', 0, 14)];
  const five = w(3, 'five');
  const loose = w(3, 'three', 0);
  const loose4 = [0, 1, 2].map((i) => 860 + 100 * i);
  const flights: [number, number][] = [[1, 1], [3, 1], [0, 1]]; // [box, over index]
  const small = [620, 860, 1100, 1340];
  const bx = [420, 780, 1140, 1500];
  return (
    <>
      <Win from={0} to={L3}>
        <div style={{ position: 'absolute', left: 130, top: 150, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 800, opacity: ease(f, 6, 10) }}>
          each box: <span style={{ position: 'relative', display: 'inline-block' }}>
            <span style={{ color: f >= strikeAt ? C.muted : C.ink }}>0 to 4</span>
            <span style={{ position: 'absolute', left: -6, top: 34, height: 10, width: `${105 * ease(f, strikeAt, 12)}%`, background: RED, borderRadius: 5, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />
          </span> reds
        </div>
        <Spots cx={960} y={420} arrA="rrbrrrbrbrr" arrB="rbrrbrrrbrr" hopAt={w(1, 'pick')} rStarts={rStarts} bStarts={bStarts} labelsAt={w(1, 'dividers', 0, 20)} start={L1 - 2} end={L3} />
        <Label x={960} y={290} size={56} color={VIO} start={w(1, 'eleven')}>11 spots</Label>
        <Label x={1500} y={290} size={52} color={VIO} start={w(1, 'pick')}>pick 3 spots</Label>
        <EqSplit x={960} y={560} center size={72} parts={[[T`11`, w(2, 'eleven')], [T`{}\times 10`, w(2, 'ten')], [T`{}\times 9`, w(2, 'nine')], [T`{}\div 6`, w(2, 'six')], [T`= 165`, w(2, 'sixty-five')]]} />
        <EqSplit x={960} y={700} center size={64} parts={[[T`6 = 3 \times 2 \times 1`, w(2, 'since')], [W('orders of the dividers'), w(2, 'alike')]]} />
      </Win>
      <Win from={L3} to={L4}>
        <Box cx={520} cy={520} s={1.3} slots={fill(4, 0, five + 4, 4)} over={[w(3, 'over')]} bad={w(3, 'over')} />
        <Label x={520} y={690} size={52} color={RED} start={w(3, 'limit')}>over the limit</Label>
        {[0, 1, 2].map((i) => <Ball key={i} x={loose4[i]} y={520} r={34} k="r" start={loose + 6 * i} />)}
      </Win>
      <Win from={L4} to={L5}>
        {small.map((x, i) => <Box key={i} cx={x} cy={250} s={0.6} tag={`${i + 1}`} slots={i === 0 ? fill(4, 0, L4) : undefined} over={i === 0 ? [L4] : []} bad={i === 0 ? L4 : INF} />)}
        {flights.map(([b, oi], i) => {
          const tx = b === 0 ? small[0] + (105 - 70 * oi) * 0.6 : small[b] + 27;
          const ty = b === 0 ? 250 - 122 * 0.6 : 250 + 27;
          return <Ball key={i} x={tx} y={ty} r={20} k="r" from={[loose4[i], 450]} start={w(4, 'any', 0, 10 * i)} dur={22} />;
        })}
        {loose4.map((x, i) => <Ball key={i} x={x} y={450} r={34} k="r" start={0} end={w(4, 'any', 0, 10 * i)} />)}
        <Spots cx={960} y={620} arrA="rbrbbr" pitch={130} rStarts={[0, 1, 2].map((k) => w(4, 'three', 1) + 4 * k)} bStarts={[0, 1, 2].map((k) => w(4, 'dividers') - 4 + 8 * k)} start={w(4, 'three', 1, -4)} />
        <Label x={960} y={700} size={56} color={VIO} start={w(4, 'six')}>6 spots</Label>
      </Win>
      <Win from={L5} to={L6}>
        <EqSplit x={960} y={170} center size={72} parts={[[T`\binom{6}{3} =`, w(5, 'three')], [T`6 \times 5 \times 4 \div 6 =`, w(5, 'three', 0, 8)], [T`20`, w(5, 'twenty', 0)]]} />
        {bx.map((x, i) => (
          <div key={i}>
            <Box cx={x} cy={470} s={0.6} slots={fill(4, 0, L5)} over={[L5]} bad={L5} />
            <Chip x={x} y={560} center start={w(5, 'twenty', 1) + i * 5} color={RED} soft size={50}>20 bad</Chip>
          </div>
        ))}
      </Win>
      <Win from={L6} to={L7}>
        <Box cx={420} cy={520} slots={fill(4, 0, w(6, 'two'))} over={[w(6, 'two', 0, 10)]} bad={w(6, 'two', 0, 10)} />
        <Box cx={760} cy={520} slots={fill(4, 0, w(6, 'two', 0, 6))} over={[w(6, 'two', 0, 16)]} bad={w(6, 'two', 0, 16)} />
        <EqSplit x={1020} y={380} size={80} parts={[[T`5 + 5 =`, w(6, 'takes')], [T`10`, w(6, 'ten')]]} />
        <EqSplit x={1020} y={510} size={80} parts={[[T`10 > 8`, w(6, 'only')]]} />
        <Cross x={1700} y={460} size={140} start={w(6, 'only')} />
      </Win>
      <Win from={L7} to={L9}>
        <EqSplit x={560} y={300} size={90} parts={[[T`4 \times 20 =`, w(7, 'four')], [T`80`, w(7, 'eighty', 0)]]} />
        <EqSplit x={560} y={450} size={90} parts={[[T`165 - {}`, w(7, 'sixty-five')], [T`80 =`, w(7, 'eighty', 1)], [T`?`, w(7, 'leaves'), w(8, 'eighty-five')], [T`85`, w(8, 'eighty-five')]]} lastColor={OK} />
        <Confetti x={1500} y={330} start={end} seed={5} />
        <Badge x={1560} y={400} value="85" start={w(8, 'eighty-five')} />
      </Win>
      <Win from={L9} to={INF}>
        <Chip x={960} y={400} center start={w(9, 'when')} color={VIO} soft size={56}>Long list? Count all, remove the bad ones.</Chip>
      </Win>
      <ChoiceRow y={CY} size={48} start={L7} greenAt={w(8, 'eighty-five')} />
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wd(scene, i, p, nth, off);
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const marks: Record<number, [number, number, string?]> = {
    4: [w(0, 'sixty-five'), L[1], RED],
    3: [L[1], L[2], RED],
    2: [L[2], L[4], RED],
    0: [L[4], 1e6, RED],
  };
  const far = [1260, 1620];
  return (
    <>
      <Win from={0} to={L[1]}>
        <Card x={100} y={190} w={640} h={330} start={w(0, 'sixty-five')} />
        <Label x={420} y={210} size={150} weight={900} color={RED} start={w(0, 'sixty-five')}>165</Label>
        <Label x={420} y={400} size={52} color={RED} start={w(0, 'forgets')}>forgot the limit</Label>
        <Box cx={1250} cy={560} slots={fill(4, 0, w(0, 'hold'))} over={[0, 1, 2, 3].map((i) => w(0, 'eight', 0, 4 * i))} bad={w(0, 'eight')} />
        <Ghost x={1500} y={560} start={w(0, 'minus')} />
        <Label x={1500} y={620} size={52} color={RED} start={w(0, 'minus')}>−4 blues</Label>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Card x={100} y={190} w={1100} h={180} start={L[1]} />
        <EqSplit x={150} y={215} size={100} color={RED} lastColor={RED} parts={[[T`125 =`, w(1, 'twenty-five')], [T`165 - {}`, w(1, 'removed')], [T`2 \times 20`, w(1, 'two')]]} />
        {BOXX.map((x, i) => (
          <div key={i}>
            <Box cx={x} cy={550} s={0.6} slots={fill(4, 0, L[1])} over={[L[1]]} bad={L[1]} />
            {i < 2 ? <Cross x={x} y={550} size={190} start={w(1, 'two') + i * 8} /> : <Chip x={x} y={632} center start={w(1, 'four') + (i - 2) * 8} color={RED} soft size={50}>still bad</Chip>}
          </div>
        ))}
      </Win>
      <Win from={L[2]} to={L[4]}>
        <Card x={100} y={190} w={1080} h={180} start={L[2]} />
        <EqSplit x={150} y={215} size={100} color={RED} lastColor={RED} parts={[[T`91 =`, w(2, 'ninety-one')], [T`165 - {}`, w(2, 'removed')], [T`80`, w(2, 'eighty')], [T`{}+ 6`, w(2, 'six')]]} />
        <Win from={L[2]} to={L[3]}>
          <Links t={w(2, 'six', 0, 4)} P={[[far[0], 440], [far[1], 440], [far[0], 660], [far[1], 660]]} />
          {[[far[0], 440], [far[1], 440], [far[0], 660], [far[1], 660]].map(([x, y], i) => <Box key={i} cx={x} cy={y} s={0.5} start={w(2, 'one', 0, 4)} />)}
        </Win>
        <Win from={L[3]} to={L[4]}>
          <Box cx={420} cy={600} s={0.8} slots={fill(4, 0, L[3])} over={[L[3]]} bad={L[3]} />
          <Box cx={740} cy={600} s={0.8} slots={fill(4, 0, L[3])} over={[L[3]]} bad={L[3]} />
          <Label x={1100} y={540} center={false} size={56} color={RED} start={w(3, 'nothing')} strike>add back 6</Label>
          <Cross x={1020} y={565} size={90} start={w(3, 'both')} />
        </Win>
      </Win>
      <Win from={L[4]} to={INF}>
        <Card x={100} y={190} w={640} h={420} start={L[4]} />
        <Label x={420} y={210} size={150} weight={900} color={RED} start={L[4]}>35</Label>
        <Chip x={160} y={398} start={w(4, 'limit')} color={RED} soft size={50}>no limit</Chip>
        <Chip x={160} y={500} start={w(4, 'every')} color={RED} soft size={50}>every box has a red</Chip>
        {Array.from({ length: 8 }, (_, i) => <Ball key={i} x={820 + 105 * i} y={280} r={30} k="r" start={w(4, 'forgot') + 3 * i} />)}
        <Bars start={w(4, 'gave')} />
        <Label x={1190} y={355} size={52} color={VIO} start={w(4, 'every')}>7 gaps</Label>
        <EqSplit x={800} y={450} size={72} color={RED} lastColor={RED} parts={[[T`\dfrac{7 \times 6 \times 5}{6} = 35`, w(4, 'least')]]} />
      </Win>
      <ChoiceRow y={CY} size={48} marks={marks} />
    </>
  );
};
const Links: React.FC<{ t: number; P: number[][] }> = ({ t, P }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {[[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([a, b], k) => (
        <line key={k} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={ease(f, t + k * 5, 8)} />
      ))}
    </svg>
  );
};
const Bars: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[1, 4, 5].map((g, i) => f >= start + 8 * i && (
        <div key={g} style={{ position: 'absolute', left: 820 + 105 * g + 52 - 14, top: 218, width: 28, height: 124, borderRadius: 14, background: VIO, transform: `scale(${Math.min(1.1, pop(f, start + 8 * i))})`, boxShadow: '0 4px 12px rgba(123,97,255,0.4)' }} />
      ))}
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ y?: number; sz: number; t: number[]; w: number }> = ({ y = 122, sz, t, w }) => {
  const f = useCurrentFrame();
  const o = (s: number) => ({ opacity: ease(f, s, 8) });
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, t[0], 8) }}>
      <span style={o(t[0])}>Six identical red balls </span>
      <span style={o(t[1])}>and 10 identical blue balls </span>
      <span style={o(t[2])}>are put into 4 different boxes so that each box holds exactly 4 balls. </span>
      <span style={o(t[3])}>In how many ways can this be done?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const six = wd(scene, 0, 'six'), ten = wd(scene, 0, 'ten');
  const each = wd(scene, 1, 'each');
  return (
    <>
      <VQ sz={52} w={1800} t={[six - 6, ten - 6, each, wd(scene, 1, 'in')]} />
      <Pile cx={240} cy={560} k="r" n={6} at={six} gap={5} s={0.8} />
      <Pile cx={1680} cy={560} k="b" n={10} at={ten} gap={4} s={0.8} />
      <SmallBoxes y={560} sp={wd(scene, 1, 'exactly')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VQ sz={48} w={1240} t={[0, 0, 0, 0]} />
    <SmallBoxes y={680} xs={[210, 480, 750, 1020]} s={0.7} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wd(scene, i, p, nth, off);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const end = lineEnd(scene, 5);
  const six = w(1, 'six');
  const hops = [0, 1, 2, 3].map((i) => w(2, 'any') + 14 * i);
  const f = useCurrentFrame();
  const hop = Math.min(3, Math.max(0, hops.filter((t) => f >= t).length - 1));
  const SB = [540, 820, 1100, 1380];
  return (
    <>
      <Win from={0} to={L1}>
        <EqSplit x={160} y={230} parts={[[W('each box:'), w(0, 'each')], [T`0`, w(0, 'zero')], [W('to'), w(0, 'to')], [T`4`, w(0, 'four', 0)], [W('reds'), w(0, 'four', 0, 12)]]} />
        {[380, 600, 820, 1040].map((x, i) => <Box key={i} cx={x} cy={470} s={0.5} start={w(0, 'adding', 0, -8) + i * 5} />)}
        {[490, 710, 930].map((x, i) => <Label key={i} x={x} y={440} size={60} color={C.muted} start={w(0, 'adding') + i * 5}>+</Label>)}
        <EqSplit x={1170} y={430} parts={[[T`=`, w(0, 'up')], [T`6`, w(0, 'six')], [W('reds'), w(0, 'six', 0, 6)]]} />
      </Win>
      <Win from={L1} to={L2}>
        <Spots cx={960} y={300} arrA="rrbrrbrrb" pitch={140} rStarts={[0, 1, 2, 3, 4, 5].map((k) => six + 3 * k)} bStarts={[0, 1, 2].map((k) => w(1, 'dividers') - 4 + 8 * k)} start={L1 - 2} />
        <Label x={960} y={150} size={56} color={VIO} start={w(1, 'nine', 0)}>9 spots</Label>
        <EqSplit x={960} y={470} center size={80} parts={[[T`\binom{9}{3} =`, w(1, 'three', 1)], [T`9 \times 8 \times 7 \div 6 =`, w(1, 'three', 1, 8)], [T`84`, w(1, 'eighty-four')]]} />
      </Win>
      <Win from={L2} to={L3}>
        {SB.map((x, i) => <Box key={i} cx={x} cy={470} tag={`${i + 1}`} slots={i === 0 ? fill(4, 0, L2) : undefined} over={i === 0 ? [w(2, 'five')] : []} bad={i === 0 ? w(2, 'five') : INF} />)}
        <Ball x={hop === 0 ? SB[0] + 35 : SB[hop] - 45} y={hop === 0 ? 348 : 425} k="r" start={w(2, 'last')} glow />
        <Label x={960} y={700} size={60} color={RED} start={w(2, 'four', 1)}>4 bad ways</Label>
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={960} y={200} center size={90} parts={[[T`4 \times 4 =`, w(3, 'four', 0)], [T`16`, w(3, 'sixteen')]]} lastColor={RED} />
        <EqSplit x={540} y={380} size={110} parts={[[T`84 - 16 =`, w(4, 'eighty-four')], [T`?`, w(4, 'leaves'), w(5, 'sixty-eight')], [T`68`, w(5, 'sixty-eight')]]} lastColor={OK} />
        <Confetti x={1560} y={330} start={end} seed={9} />
        <Badge x={1500} y={560} value="68" start={w(5, 'sixty-eight')} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const w = (i: number, p: string, nth = 0, off = 0) => wd(scene, i, p, nth, off);
  return (
    <>
      <Label x={960} y={190} start={w(0, 'when')} end={L1} size={70} weight={900}>Every box's total is fixed?</Label>
      <Chip x={960} y={330} center start={w(0, 'place')} end={L1} color={GRN} size={64}>Place ONE color</Chip>
      <Label x={960} y={480} start={w(0, 'other')} end={L1} size={64} weight={800} color={VIO}>The other color is forced</Label>
      <Ball x={780} y={680} r={44} k="r" start={w(0, 'forced', 0, -8)} end={L1} />
      <Arrow x0={850} x1={1010} y={680} start={w(0, 'forced', 0, -4)} color={VIO} end={L1} />
      <Lock x={930} y={620} size={64} start={w(0, 'forced')} end={L1} />
      <Ball x={1100} y={680} r={44} k="b" start={w(0, 'forced', 0, 2)} end={L1} />
      <Label x={960} y={190} start={w(1, 'check')} end={L2 + 400} size={74} weight={900} color={GRN}>Check the limit</Label>
      <Label x={960} y={300} start={w(1, 'no')} end={L2 + 400} size={58} weight={800}>no box holds more of one color than its total</Label>
      <Box cx={960} cy={560} slots={fill(2, 2, w(1, 'than'))} start={w(1, 'no')} end={L2 + 400} />
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-forced': Forced,
  'sol1-limit': Limit,
  'sol1-pair': Pair,
  'sol1-join': Join,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four empty boxes in a square and a loose heap of 8 red and 8 blue balls. No filled box, no counts, no answer.
const HEAP: [number, number][] = [];
[6, 5, 5].forEach((m, r) => { for (let j = 0; j < m; j++) HEAP.push([330 + (j - (m - 1) / 2) * 68, 420 + r * 62]); });
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 78 }}>Which Colors</span>, <span key="b" style={{ fontSize: 78 }}>Go <span style={{ color: RED }}>Where?</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      {[[215, 90], [445, 90], [215, 270], [445, 270]].map(([x, y], i) => <Box key={i} cx={x} cy={y} s={0.75} start={-100} />)}
      {HEAP.map(([x, y], i) => <Ball key={i} x={x} y={y} r={30} k={(i * 7) % 16 < 8 ? 'r' : 'b'} start={-100} />)}
    </div>
  </ThumbFrame>
);

export type { Scene };
