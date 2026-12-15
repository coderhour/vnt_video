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

export const SLUG = '2026-12-14-apples-oranges-split';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const APPLE = '#e2574c';
const ORANGE = '#f59e0b';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of `word` in line i (from words.json), plus `off`. */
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

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

// ---------- fruit ----------
type Kind = 'a' | 'o';
const Fruit: React.FC<{ x: number; y: number; r?: number; k: Kind; start: number; end?: number; from?: [number, number]; dur?: number; op?: number; glow?: boolean }> = ({
  x, y, r = 36, k, start, end = INF, from, dur = 18, op = 1, glow = false,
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
      {k === 'a' ? (
        <>
          <circle r={34} fill={APPLE} />
          <circle cx={-12} cy={-12} r={8} fill="#fff" opacity={0.28} />
          <path d="M0 -32 Q3 -44 9 -48" stroke="#7a4a21" strokeWidth={6} fill="none" strokeLinecap="round" />
          <ellipse cx={16} cy={-42} rx={13} ry={6} fill="#0cc281" transform="rotate(-25 16 -42)" />
        </>
      ) : (
        <>
          <circle r={34} fill={ORANGE} />
          <circle cx={-12} cy={-12} r={8} fill="#fff" opacity={0.28} />
          <circle cx={0} cy={-26} r={4} fill="#b45309" />
          <circle cx={-10} cy={4} r={2} fill="#d97706" />
          <circle cx={12} cy={10} r={2} fill="#d97706" />
          <circle cx={4} cy={-6} r={2} fill="#d97706" />
        </>
      )}
    </svg>
  );
};

// ---------- tray ----------
type Slot = null | { k: Kind | 'g'; at: number; from?: [number, number] };
const TW = 440, TH = 116, SL = 96;
const slotX = (cx: number, s: number, i: number) => cx + s * (-162 + 108 * i);
const Tray: React.FC<{
  cx: number; cy: number; s?: number; label?: string; start?: number; end?: number; slots?: Slot[]; fills?: [number, number][];
  lp?: number; sp?: number; red?: boolean; labelSize?: number; labelColor?: string; over?: number[]; noLabel?: boolean;
}> = ({ cx, cy, s = 1, label, start = 0, end = INF, slots, fills, lp, sp, red = false, labelSize = 48, labelColor = C.ink, over = [], noLabel = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let sl: Slot[] = slots ?? [null, null, null, null];
  if (fills) {
    let cur: [number, number] | null = null;
    for (const fl of fills) if (f >= fl[0]) cur = fl;
    if (cur) {
      const c = cur;
      sl = [0, 1, 2, 3].map((i) => ({ k: i < c[1] ? 'a' : 'o', at: c[0] }));
    }
  }
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const pls = (t?: number) => (t === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 26))));
  const sPulse = pls(sp);
  const lPulse = pls(lp);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <div style={{ position: 'absolute', left: cx - (TW * s) / 2, top: cy - (TH * s) / 2, width: TW * s, height: TH * s, boxSizing: 'border-box', background: '#fff', border: `${Math.max(3, 5 * s)}px solid ${red ? RED : '#cfd4e2'}`, borderRadius: 26 * s, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }} />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: slotX(cx, s, i) - (SL * s) / 2, top: cy - (SL * s) / 2, width: SL * s, height: SL * s, boxSizing: 'border-box', borderRadius: 16 * s, border: `3px dashed ${sPulse > 0.05 ? VIO : '#d5d9e6'}`, background: sPulse > 0.05 ? `rgba(123,97,255,${0.16 * sPulse})` : 'transparent', transform: `scale(${1 + 0.1 * sPulse})` }} />
      ))}
      {sl.map((it, i) => {
        if (!it) return null;
        const X = slotX(cx, s, i);
        if (it.k === 'g') {
          return <div key={i} style={{ position: 'absolute', left: X - (SL * s) / 2, top: cy - (SL * s) / 2, width: SL * s, height: SL * s, boxSizing: 'border-box', borderRadius: 16 * s, border: `4px dashed ${RED}`, background: 'rgba(239,67,67,0.10)', opacity: ease(f, it.at, 8) }} />;
        }
        return <Fruit key={i} x={X} y={cy} r={36 * s} k={it.k} start={it.at} from={it.from} />;
      })}
      {over.map((at0, i) => (
        <Fruit key={`o${i}`} x={cx + (150 + i * 100) * s} y={cy - (TH * s) / 2 - 50 * s} r={36 * s} k="a" start={at0} />
      ))}
      {label && !noLabel && (
        <div style={{ position: 'absolute', left: cx - 150, width: 300, textAlign: 'center', top: cy - (TH * s) / 2 - labelSize - 24 , fontSize: labelSize, fontWeight: 900, color: labelColor, transform: `scale(${1 + 0.18 * lPulse})`, lineHeight: 1.2 }}>{label}</div>
      )}
    </div>
  );
};

// ---------- bowl ----------
const ROWS: Record<number, number[]> = { 5: [3, 2], 6: [3, 2, 1], 7: [4, 3], 12: [5, 4, 3] };
const Bowl: React.FC<{ cx: number; cy: number; s?: number; na: number; no: number; aAt: number; oAt: number; gap?: number; end?: number; dim?: number; glow?: boolean; start?: number }> = ({
  cx, cy, s = 1, na, no, aAt, oAt, gap = 4, end = INF, dim = 1, glow = false, start = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = na + no;
  const rows = ROWS[n] ?? [n];
  const pos: [number, number][] = [];
  rows.forEach((m, r) => { for (let j = 0; j < m; j++) pos.push([(j - (m - 1) / 2) * 70 * s, -(22 + r * 62) * s]); });
  let ai = 0, oi = 0;
  const w = 520 * s;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: dim * ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {pos.map(([dx, dy], i) => {
        const isA = Math.floor(((i + 1) * na) / n) - Math.floor((i * na) / n) > 0;
        const k: Kind = isA ? 'a' : 'o';
        const st = isA ? aAt + gap * ai++ : oAt + gap * oi++;
        return <Fruit key={i} x={cx + dx} y={cy + dy} r={36 * s} k={k} start={st} glow={glow} />;
      })}
      <div style={{ position: 'absolute', left: cx - w / 2, top: cy - 6, width: w, height: w * 0.3, boxSizing: 'border-box', background: 'linear-gradient(#e2c395, #cfa56d)', border: '6px solid #b8956a', borderRadius: '14px 14px 999px 999px / 14px 14px 100% 100%', boxShadow: '0 8px 20px rgba(30,40,80,0.12)' }} />
    </div>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 60, y = 110, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      {mk(m1, 'Ann, Ben and Cy')} share {mk(m2, '6 identical apples')} and {mk(m2, '6 identical oranges')} so that each kid gets {mk(m3, 'exactly 4 pieces')} of fruit. {mk(m4, 'In how many ways')} can the fruit be shared?
    </div>
  );
};

const CHOICES = ['7', '19', '28', '49', '784'];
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
const CY = 765; // choice row y

// ---------- spots row (apples and dividers) ----------
const Spots: React.FC<{ cx: number; y: number; arrA: string; arrB?: string; hopAt?: number; aStarts: number[]; bStarts: number[]; labelsAt?: number; labelsEnd?: number; start?: number; end?: number; pitch?: number }> = ({
  cx, y, arrA, arrB, hopAt = INF, aStarts, bStarts, labelsAt = INF, labelsEnd = INF, start = 0, end = INF, pitch = 130,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = arrA.length;
  const xs = (i: number) => cx + (i - (n - 1) / 2) * pitch;
  const idx = (arr: string, ch: string) => arr.split('').map((c, i) => (c === ch ? i : -1)).filter((i) => i >= 0);
  const p = ease(f, hopAt, 22);
  const lerp = (a: number, b: number) => a + (b - a) * p;
  const aA = idx(arrA, 'a'), bA = idx(arrA, 'b');
  const aB = arrB ? idx(arrB, 'a') : aA, bB = arrB ? idx(arrB, 'b') : bA;
  // groups for Ann / Ben / Cy labels (arrangement A)
  const groups: [number, number][] = [];
  let g0 = 0;
  arrA.split('').forEach((c, i) => { if (c === 'b') { groups.push([g0, i - 1]); g0 = i + 1; } });
  groups.push([g0, n - 1]);
  const names = ['Ann', 'Ben', 'Cy'];
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: xs(i) - 52, top: y - 52, width: 104, height: 104, boxSizing: 'border-box', borderRadius: 24, border: '3px dashed #d5d9e6' }} />
      ))}
      {aA.map((ia, k) => <Fruit key={`a${k}`} x={lerp(xs(ia), xs(aB[k]))} y={y} r={38} k="a" start={aStarts[k]} />)}
      {bA.map((ib, k) => {
        const st = bStarts[k];
        if (f < st) return null;
        return <div key={`b${k}`} style={{ position: 'absolute', left: lerp(xs(ib), xs(bB[k])) - 14, top: y - 62, width: 28, height: 124, borderRadius: 14, background: VIO, transform: `scale(${Math.min(1.1, pop(f, st))})`, boxShadow: '0 4px 12px rgba(123,97,255,0.4)' }} />;
      })}
      {labelsAt < INF && groups.map(([a, b], gi) => (
        <Label key={gi} x={(xs(a) + xs(b)) / 2} y={y + 70} size={48} start={labelsAt + gi * 6} end={Math.min(labelsEnd, hopAt)}>{names[gi]}</Label>
      ))}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const aAt = wd(scene, 0, 'apples', 0, -6);
  const oAt = wd(scene, 0, 'oranges', 0, -4);
  return (
    <>
      <Bowl cx={960} cy={440} s={1.1} na={6} no={6} aAt={aAt} oAt={oAt} gap={3} />
      <Tray cx={420} cy={790} s={0.7} label="Ann" start={wd(scene, 0, 'ann')} />
      <Tray cx={960} cy={790} s={0.7} label="Ben" start={wd(scene, 0, 'ben')} />
      <Tray cx={1500} cy={790} s={0.7} label="Cy" start={wd(scene, 0, 'cy')} />
      <Chip x={1480} y={250} center start={wd(scene, 0, 'count')} color={VIO} size={54}>Count every fair split!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const names = [wd(scene, 1, 'ann'), wd(scene, 1, 'ben'), wd(scene, 1, 'cy')];
  const spots = wd(scene, 2, 'exactly');
  const marks: Record<number, [number, number, string?]> = {
    0: [wd(scene, 4, 'seven'), wd(scene, 4, 'seven') + 40],
    1: [wd(scene, 4, 'nineteen'), wd(scene, 4, 'nineteen') + 40],
    2: [wd(scene, 4, 'twenty-eight'), wd(scene, 4, 'twenty-eight') + 40],
    3: [wd(scene, 4, 'forty-nine'), wd(scene, 4, 'forty-nine') + 40],
    4: [wd(scene, 4, 'eighty-four'), wd(scene, 4, 'eighty-four') + 60],
  };
  return (
    <>
      <QCard w={1800} sz={52} start={2} m1={wd(scene, 1, 'ann')} m2={wd(scene, 2, 'six')} m3={wd(scene, 2, 'exactly')} m4={wd(scene, 3, 'in')} />
      <Bowl cx={330} cy={610} s={0.8} na={6} no={6} aAt={4} oAt={20} gap={3} />
      <Tray cx={820} cy={640} s={0.7} label="Ann" start={6} lp={names[0]} sp={spots} />
      <Tray cx={1190} cy={640} s={0.7} label="Ben" start={6} lp={names[1]} sp={spots} />
      <Tray cx={1560} cy={640} s={0.7} label="Cy" start={6} lp={names[2]} sp={spots} />
      <ChoiceRow y={CY} start={4} marks={marks} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const swap = wd(scene, 0, 'matters');
  const X1 = slotX(300, 0.8, 0), X2 = slotX(760, 0.8, 0);
  const Y = 700;
  return (
    <>
      <QCard w={1800} sz={48} y={100} />
      <ChoiceRow y={385} size={48} />
      <Label x={90} y={495} center={false} size={52} color={VIO} start={wd(scene, 0, 'only')}>Identical: only HOW MANY matters</Label>
      <Tray cx={300} cy={Y} s={0.8} label="Ann" slots={[null, { k: 'o', at: 0 }, null, null]} />
      <Tray cx={760} cy={Y} s={0.8} label="Ben" slots={[null, { k: 'o', at: 0 }, null, null]} />
      {/* two apples trade places */}
      <FlyApple x0={X1} x1={X2} y={Y} start={swap} />
      <FlyApple x0={X2} x1={X1} y={Y} start={swap} />
      <Chip x={530} y={770} center start={wd(scene, 0, 'same')} color={OK} size={50}>= same share</Chip>
      <EqSplit x={1090} y={560} size={68} parts={[[T`3 \times 4 =`, wd(scene, 1, 'three')], [T`12`, wd(scene, 1, 'twelve')], [W('pieces'), wd(scene, 1, 'pieces', 1)]]} />
      <EqSplit x={1090} y={670} size={68} parts={[[T`6 + 6 =`, wd(scene, 1, 'that\'s')], [T`12`, wd(scene, 1, 'all')]]} />
      <Label x={1090} y={780} center={false} size={52} color={OK} start={wd(scene, 1, 'none')}>✓ nothing left over</Label>
    </>
  );
};
const FlyApple: React.FC<{ x0: number; x1: number; y: number; start: number }> = ({ x0, x1, y, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 26);
  const x = x0 + (x1 - x0) * p;
  const yy = y - Math.sin(Math.PI * p) * (x1 > x0 ? 70 : -70);
  return <Fruit x={x} y={yy} r={29} k="a" start={0} />;
};
// ---------- pauses ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={100} />
    <ChoiceRow y={430} size={48} x={60} w={1240} />
    <Tray cx={250} cy={690} s={0.7} label="Ann" />
    <Tray cx={640} cy={690} s={0.7} label="Ben" />
    <Tray cx={1030} cy={690} s={0.7} label="Cy" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: forced oranges ----------
const Forced: SceneComponent = ({ scene }) => {
  const split = wd(scene, 0, 'first');
  const L4 = at(scene, 3);
  const f0 = useCurrentFrame();
  const apple = wd(scene, 1, 'apple');
  const ob = [wd(scene, 1, 'get', 0, 4), wd(scene, 1, 'three', 0, 0), wd(scene, 1, 'oranges', 0, -4)];
  const ann: Slot[] = [
    { k: 'a', at: apple, from: [250, 290] },
    { k: 'o', at: ob[0], from: [250, 545] },
    { k: 'o', at: ob[1], from: [250, 545] },
    { k: 'o', at: ob[2], from: [250, 545] },
  ];
  return (
    <>
      <Bowl cx={250} cy={440} s={0.7} na={6} no={6} aAt={0} oAt={0} gap={0} end={split} />
      <Bowl cx={250} cy={310} s={0.55} na={6} no={0} aAt={split} oAt={split} gap={3} start={split - 2} glow={false} />
      <Bowl cx={250} cy={570} s={0.55} na={0} no={6} aAt={split} oAt={split} gap={3} start={split - 2} dim={0.35 + 0.65 * (1 - ease(f0, L4, 14))} />
      <Tray cx={760} cy={390} s={0.7} label="Ann" slots={ann} start={4} />
      <Tray cx={1130} cy={390} s={0.7} label="Ben" start={4} />
      <Tray cx={1500} cy={390} s={0.7} label="Cy" start={4} />
      {[1, 2, 3].map((i) => <Lock key={i} x={slotX(760, 0.7, i) + 22} y={390 - 30} size={44} start={ob[i - 1] + 20} />)}
      <EqSplit x={620} y={530} parts={[[T`4 - 1 =`, wd(scene, 1, 'four')], [T`3`, wd(scene, 1, 'three')], [W('oranges'), wd(scene, 1, 'oranges')]]} lastColor={OK} />
      <EqSplit x={620} y={640} end={INF} parts={[[W('oranges ='), wd(scene, 2, 'oranges')], [T`4`, wd(scene, 2, 'four')], [T`-`, wd(scene, 2, 'minus')], [W('apples'), wd(scene, 2, 'apples', 1)]]} />
      <Win from={wd(scene, 2, 'fixed')} to={INF}>
        <Fruit x={1330} y={790} r={36} k="a" start={wd(scene, 2, 'fixed')} />
        <Arrow x0={1385} x1={1560} y={790} start={wd(scene, 2, 'fixed', 0, 8)} color={VIO} />
        <Fruit x={1640} y={790} r={36} k="o" start={wd(scene, 2, 'fixed', 0, 14)} />
        <Label x={1490} y={705} size={52} color={VIO} start={wd(scene, 2, 'fixed', 0, 16)}>forced</Label>
      </Win>
      <Label x={250} y={690} size={52} color={C.muted} start={L4 + 40}>fixed</Label>
      <Chip x={250} y={750} center start={wd(scene, 3, 'catch')} color={AMB} size={60}>catch!</Chip>
    </>
  );
};

// ---------- solution 1: the limit ----------
const Limit: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const five = wd(scene, 0, 'five');
  const ann: Slot[] = [0, 1, 2, 3].map((i) => ({ k: 'a' as const, at: wd(scene, 0, 'could', 0, 20) + i * 6 + 8 }));
  return (
    <>
      <Win from={0} to={L2}>
        <Tray cx={620} cy={600} s={1} label="Ann" slots={ann} over={[five + 20]} />
        <div style={{ position: 'absolute', left: 940 - 48, top: 600 - 48, width: 96, height: 96, boxSizing: 'border-box', borderRadius: 16, border: `4px dashed ${RED}`, background: 'rgba(239,67,67,0.10)' }} />
        <Label x={940} y={665} size={52} color={RED} start={wd(scene, 0, 'minus')}>−1 orange</Label>
        <Cross x={1340} y={560} size={150} start={wd(scene, 0, 'impossible')} />
        <Label x={1340} y={650} size={60} color={RED} start={wd(scene, 0, 'impossible')}>impossible</Label>
      </Win>
      <Win from={L2} to={INF}>
        <EqSplit x={160} y={250} size={70} parts={[[W('each kid:'), wd(scene, 1, 'each')], [T`0`, wd(scene, 1, 'zero')], [W('to'), wd(scene, 1, 'to')], [T`4`, wd(scene, 1, 'four')], [W('apples'), wd(scene, 1, 'apples')]]} />
        <Tray cx={430} cy={470} s={0.5} noLabel start={wd(scene, 1, 'three', 0, -6)} />
        <Tray cx={760} cy={470} s={0.5} noLabel start={wd(scene, 1, 'three', 0, 6)} />
        <Tray cx={1090} cy={470} s={0.5} noLabel start={wd(scene, 1, 'three', 0, 18)} />
        <Label x={595} y={420} size={60} color={C.muted} start={wd(scene, 1, 'three', 0, 10)}>+</Label>
        <Label x={925} y={420} size={60} color={C.muted} start={wd(scene, 1, 'three', 0, 20)}>+</Label>
        <EqSplit x={1260} y={430} size={70} parts={[[T`=`, wd(scene, 1, 'add')], [T`6`, wd(scene, 1, 'six')], [W('apples'), wd(scene, 1, 'six', 0, 6)]]} lastColor={C.ink} />
      </Win>
    </>
  );
};

// ---------- solution 1: the list ----------
const COLX = { ann: 190, left: 470, split: 590, ways: 1240 };
const RYS = [345, 409, 473, 537, 601];
const SplitChip: React.FC<{ x: number; y: number; start: number; end?: number; tex: string }> = ({ x, y, start, end = INF, tex }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: '#fff', border: `3px solid ${VIO}`, borderRadius: 999, padding: '0 16px', transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={48} color={VIO} />
    </div>
  );
};
const Num: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, start, color = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 70, width: 140, textAlign: 'center', top: y, fontSize: 54, fontWeight: 900, color, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.1, pop(f, start))})` }}>{children}</div>;
};
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wd(scene, i, p, nth, off);
  const end = lineEnd(scene, 7);
  const head = at(scene, 0);
  const hdr = (x: number, t: string, s: number, c = GRN) => <Label x={x} y={268} size={48} color={c} start={s} center>{t}</Label>;
  const benFills: [number, number][] = [[w(2, 'two'), 2], [w(2, 'three'), 3], [w(2, 'four', 1), 4]];
  const cyFills: [number, number][] = [[w(2, 'two'), 4], [w(2, 'three'), 3], [w(2, 'four', 1), 2]];
  const sumAt = [w(6, 'three'), w(6, 'four'), w(6, 'five'), w(6, 'four', 1), w(6, 'three', 1)];
  return (
    <>
      <Tray cx={700} cy={215} s={0.6} label="Ann" fills={[[w(1, 'zero'), 0]]} start={0} />
      <Tray cx={1050} cy={215} s={0.6} label="Ben" fills={benFills} start={0} />
      <Tray cx={1400} cy={215} s={0.6} label="Cy" fills={cyFills} start={0} />
      {hdr(COLX.ann, 'Ann', head + 36)}
      {hdr(COLX.left + 10, 'Ben+Cy get', head + 46)}
      {hdr(COLX.split + 240, 'splits', head + 56)}
      {hdr(COLX.ways, 'ways', head + 66)}
      <div style={{ position: 'absolute', left: 80, top: 330, width: 1260, height: 4, background: '#d5d9e6', opacity: ease(f, head + 36, 10) }} />
      {/* row 0 */}
      <Num x={COLX.ann} y={RYS[0]} start={w(1, 'zero')}>0</Num>
      <Num x={COLX.left + 10} y={RYS[0]} start={w(1, 'six')}>6</Num>
      <Label x={COLX.split} y={RYS[0] + 6} center={false} size={48} color={C.muted} start={w(1, 'at')} end={w(2, 'two')}>at most 4 each</Label>
      <SplitChip x={COLX.split} y={RYS[0] + 2} start={w(2, 'two')} tex={T`2 + 4`} />
      <SplitChip x={COLX.split + 190} y={RYS[0] + 2} start={w(2, 'three')} tex={T`3 + 3`} />
      <SplitChip x={COLX.split + 380} y={RYS[0] + 2} start={w(2, 'four', 1)} tex={T`4 + 2`} />
      <Num x={COLX.ways} y={RYS[0]} start={w(2, 'three', 2)} color={GRN}>3</Num>
      {/* row 1 */}
      <Num x={COLX.ann} y={RYS[1]} start={w(3, 'one')}>1</Num>
      <Num x={COLX.left + 10} y={RYS[1]} start={w(3, 'five')}>5</Num>
      <SplitChip x={COLX.split} y={RYS[1] + 2} start={w(3, 'one', 1)} tex={T`1 + 4 \;\ldots\; 4 + 1`} />
      <Num x={COLX.ways} y={RYS[1]} start={w(3, 'four', 2)} color={GRN}>4</Num>
      {/* row 2 */}
      <Num x={COLX.ann} y={RYS[2]} start={w(4, 'two')}>2</Num>
      <Num x={COLX.left + 10} y={RYS[2]} start={w(4, 'four')}>4</Num>
      <SplitChip x={COLX.split} y={RYS[2] + 2} start={w(4, 'zero')} tex={T`0 + 4 \;\ldots\; 4 + 0`} />
      <Num x={COLX.ways} y={RYS[2]} start={w(4, 'five')} color={GRN}>5</Num>
      {/* rows 3, 4 */}
      <Num x={COLX.ann} y={RYS[3]} start={w(5, 'three')}>3</Num>
      <Num x={COLX.left + 10} y={RYS[3]} start={w(5, 'three', 1)}>3</Num>
      <Label x={COLX.split} y={RYS[3] + 4} center={false} size={48} color={C.muted} start={w(5, 'three', 1)}>—</Label>
      <Num x={COLX.ways} y={RYS[3]} start={w(5, 'four')} color={GRN}>4</Num>
      <Num x={COLX.ann} y={RYS[4]} start={w(5, 'four', 1)}>4</Num>
      <Num x={COLX.left + 10} y={RYS[4]} start={w(5, 'two')}>2</Num>
      <Label x={COLX.split} y={RYS[4] + 4} center={false} size={48} color={C.muted} start={w(5, 'two')}>—</Label>
      <Num x={COLX.ways} y={RYS[4]} start={w(5, 'three', 2)} color={GRN}>3</Num>
      {/* sum */}
      <div style={{ position: 'absolute', left: COLX.ways - 70, top: RYS[0] - 6, width: 140, height: RYS[4] - RYS[0] + 70, boxSizing: 'border-box', border: `5px solid ${GRN}`, borderRadius: 26, opacity: ease(f, w(6, 'add'), 10) }} />
      <EqSplit x={560} y={682} size={56} parts={[[T`3`, sumAt[0]], [T`{}+ 4`, sumAt[1]], [T`{}+ 5`, sumAt[2]], [T`{}+ 4`, sumAt[3]], [T`{}+ 3 =`, sumAt[4]]]} />
      <Confetti x={1600} y={470} start={w(7, 'nineteen')} seed={3} />
      <Badge x={1600} y={500} value="19" start={w(7, 'nineteen')} />
      <ChoiceRow y={CY} size={48} greenAt={w(7, 'choice')} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wd(scene, i, p, nth, off);
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L8 = at(scene, 7), L9 = at(scene, 8);
  const end = lineEnd(scene, 6);
  const strikeAt = w(0, 'forget');
  const six = w(1, 'six');
  const aStarts = [0, 1, 2, 3, 4, 5].map((k) => six + 3 * k);
  const bStarts = [w(1, 'dividers', 0, -6), w(1, 'dividers', 0, 4)];
  return (
    <>
      {/* L1: rule card, "0 to 4" struck */}
      <Win from={0} to={L4}>
        <div style={{ position: 'absolute', left: 130, top: 150, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 800, opacity: ease(f, 6, 10) }}>
          each kid: <span style={{ position: 'relative', display: 'inline-block' }}>
            <span style={{ color: f >= strikeAt ? C.muted : C.ink }}>0 to 4</span>
            <span style={{ position: 'absolute', left: -6, top: 34, height: 10, width: `${105 * ease(f, strikeAt, 12)}%`, background: RED, borderRadius: 5, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />
          </span> apples
        </div>
      </Win>
      <Spots cx={960} y={320} arrA="aabaaaba" arrB="abaabaaa" hopAt={w(1, 'pick')} aStarts={aStarts} bStarts={bStarts} labelsAt={w(1, 'dividers', 0, 16)} start={L2 - 2} end={L4} />
      <Label x={960} y={500} size={56} color={VIO} start={w(1, 'eight')} end={at(scene, 2)}>8 spots</Label>
      <Win from={w(1, 'pick')} to={L4}>
        <Label x={1500} y={410} size={52} color={VIO} start={w(1, 'pick')}>pick 2 spots</Label>
      </Win>
      {/* L3: choose */}
      <Win from={at(scene, 2)} to={L4}>
        <EqSplit x={960} y={540} center size={64} parts={[[T`\binom{8}{2} =`, w(2, 'eight')], [T`\dfrac{8 \times 7}{2}`, w(2, 'eight', 1)], [T`= 28`, w(2, 'twenty-eight')], [W('ways'), w(2, 'ways')]]} lastColor={C.ink} />
      </Win>
      {/* L4: bad shares */}
      <Win from={L4} to={L5}>
        <Label x={300} y={190} size={48} color={C.muted} start={w(3, 'if')}>Ann, Ben, Cy</Label>
        {[
          { t: T`6 ,\; 0 ,\; 0`, s: [w(3, 'six'), w(3, 'zero'), w(3, 'zero', 1)] },
          { t: T`5 ,\; 1 ,\; 0`, s: [w(3, 'five'), w(3, 'one'), w(3, 'zero', 2)] },
          { t: T`5 ,\; 0 ,\; 1`, s: [w(3, 'five', 1), w(3, 'zero', 3), w(3, 'one', 1)] },
        ].map((r, k) => (
          <Rowset key={k} y={270 + k * 105} t={r.t} s={r.s} />
        ))}
        <Tray cx={1380} cy={560} s={1} label="Ann" slots={[0, 1, 2, 3].map((i) => ({ k: 'a' as const, at: w(3, 'if') + i * 4 }))} over={[w(3, 'many'), w(3, 'six', 0, 4)]} red={f >= w(3, 'many')} />
      </Win>
      {/* L5: three bad for each kid */}
      <Win from={L5} to={L6}>
        {['Ann', 'Ben', 'Cy'].map((n, i) => (
          <Chip key={n} x={110} y={230 + i * 100} start={w(4, 'three') + i * 6} color={RED} soft size={52}>{n}: 3 bad</Chip>
        ))}
        <Tray cx={980} cy={500} s={0.7} label="Ann" slots={[0, 1, 2, 3].map((i) => ({ k: 'a' as const, at: w(4, 'two') + i * 3 }))} over={[w(4, 'five', 0, -14)]} red />
        <Tray cx={1400} cy={500} s={0.7} label="Ben" slots={[0, 1, 2, 3].map((i) => ({ k: 'a' as const, at: w(4, 'two') + 8 + i * 3 }))} over={[w(4, 'five', 0, -10)]} red />
        <Cross x={1690} y={500} size={130} start={w(4, 'five')} />
        <EqSplit x={960} y={620} center size={72} parts={[[T`3 \times 3 =`, w(4, 'three', 1)], [T`9`, w(4, 'nine')]]} lastColor={RED} />
      </Win>
      {/* L6-L7: 28 - 9 = 19 */}
      <Win from={L6} to={L8}>
        <EqSplit x={960} y={400} center size={110} parts={[[T`28 - 9 =`, w(5, 'twenty-eight')], [T`19`, w(6, 'nineteen')]]} lastColor={OK} />
        <Confetti x={1500} y={330} start={end} seed={5} />
      </Win>
      {/* L8: the drop */}
      <Win from={L8} to={L9}>
        <Chip x={960} y={250} center start={w(7, 'four-piece')} color={VIO} soft size={56}>4-piece rule</Chip>
        <Arrow x0={700} x1={1180} y={470} start={w(7, 'took')} color={VIO} />
        <Num2 x={540} y={410} start={w(7, 'twenty-eight')} color={C.ink}>28</Num2>
        <Num2 x={1400} y={410} start={w(7, 'nineteen')} color={OK}>19</Num2>
        <Label x={540} y={560} size={52} color={C.muted} start={w(7, 'twenty-eight')}>ways</Label>
        <Label x={1400} y={560} size={52} color={C.muted} start={w(7, 'nineteen')}>ways</Label>
        <Label x={960} y={540} size={52} color={VIO} start={w(7, 'away')}>took ways away</Label>
      </Win>
      {/* L9 */}
      <Win from={L9} to={INF}>
        <Chip x={960} y={400} center start={w(8, 'when')} color={VIO} soft size={56}>Long list? Count all, remove the bad ones.</Chip>
      </Win>
      <ChoiceRow y={CY} size={48} greenAt={w(6, 'nineteen')} />
      <Chime start={end} />
    </>
  );
};
const Num2: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, start, color = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 150, width: 300, textAlign: 'center', top: y, fontSize: 130, fontWeight: 900, color, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.1, pop(f, start))})` }}>{children}</div>;
};
const Rowset: React.FC<{ y: number; t: string; s: number[] }> = ({ y, t, s }) => {
  const f = useCurrentFrame();
  const nums = t.match(/\d/g) ?? [];
  if (f < s[0]) return null;
  return (
    <div style={{ position: 'absolute', left: 100, top: y, width: 420, height: 90, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '0 16px', opacity: ease(f, s[0], 8) }}>
      {nums.map((n, i) => (
        <span key={i} style={{ fontSize: 64, fontWeight: 900, color: RED, opacity: f >= s[i] ? 1 : 0, transform: `scale(${f >= s[i] ? Math.min(1.1, pop(f, s[i])) : 0})` }}>{n}</span>
      ))}
    </div>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wd(scene, i, p, nth, off);
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const marks: Record<number, [number, number, string?]> = {
    2: [w(0, 'twenty-eight'), L[1], RED],
    4: [w(1, 'seven'), L[2] + 20, RED],
    0: [w(3, 'seven'), L[4], RED],
    3: [w(4, 'forty-nine'), 1e6, RED],
  };
  return (
    <>
      {/* 28 */}
      <Win from={0} to={L[1]}>
        <Card x={100} y={190} w={640} h={330} start={w(0, 'twenty-eight')} />
        <Label x={420} y={210} size={150} weight={900} color={RED} start={w(0, 'twenty-eight')}>28</Label>
        <Label x={420} y={400} size={52} color={RED} start={w(0, 'forgets')}>forgot the limit</Label>
        <Tray cx={1330} cy={560} s={1} label="Ann" slots={[0, 1, 2, 3].map((i) => ({ k: 'a' as const, at: w(0, 'take') + i * 4 }))} over={[w(0, 'six'), w(0, 'six', 0, 10)]} red />
        <GhostPair x={1330 + 300} y={560} start={w(0, 'minus')} />
        <Label x={1330 + 360} y={640} size={52} color={RED} start={w(0, 'two', 0, 4)}>−2 oranges</Label>
      </Win>
      {/* 784 */}
      <Win from={L[1]} to={L[3]}>
        <Card x={100} y={190} w={1000} h={250} start={L[1]} end={L[3]} />
        <EqSplit x={160} y={235} size={110} parts={[[W('784'), w(1, 'seven')], [T`=`, w(1, 'is')], [T`28`, w(1, 'twenty-eight', 0)], [T`\times`, w(1, 'times')], [T`28`, w(1, 'twenty-eight', 1)]]} color={RED} lastColor={RED} />
        <Bowl cx={430} cy={580} s={0.6} na={6} no={0} aAt={w(1, 'apples')} oAt={0} gap={3} start={w(1, 'apples', 0, -8)} end={L[3]} />
        <Bowl cx={1100} cy={580} s={0.6} na={0} no={6} aAt={0} oAt={w(1, 'oranges')} gap={3} start={w(1, 'oranges', 0, -8)} end={L[3]} />
        <Label x={430} y={676} size={52} color={RED} start={w(1, 'apples')} end={w(2, 'once')}>apples 28</Label>
        <Label x={1100} y={676} size={52} color={RED} start={w(1, 'oranges')} end={w(2, 'once')}>oranges 28</Label>
        <Win from={L[2]} to={L[3]}>
          <Arrow x0={650} x1={880} y={590} start={w(2, 'once')} color={VIO} />
          <Lock x={765} y={520} size={72} start={w(2, 'once', 0, 12)} />
          <Label x={765} y={676} size={52} color={VIO} start={w(2, 'no')}>no choice left</Label>
        </Win>
      </Win>
      {/* 7 */}
      <Win from={L[3]} to={L[4] + 40}>
        <Card x={100} y={190} w={640} h={400} start={w(3, 'seven')} />
        <Label x={420} y={210} size={150} weight={900} color={RED} start={w(3, 'seven')}>7</Label>
        <Chip x={160} y={370} start={w(3, 'limit')} color={RED} soft size={50}>no limit</Chip>
        <Chip x={160} y={460} start={w(3, 'who')} color={RED} soft size={50}>no who-gets-what</Chip>
        <EqSplit x={900} y={210} size={90} parts={[[T`4`, w(3, 'four')], [T`,\, 1`, w(3, 'one')], [T`,\, 1`, w(3, 'one', 1)]]} color={RED} />
        {[['Ann 4', 'Ben 1', 'Cy 1'], ['Ann 1', 'Ben 4', 'Cy 1'], ['Ann 1', 'Ben 1', 'Cy 4']].map((r, k) => (
          <Label key={k} x={900} y={340 + k * 90} center={false} size={56} color={C.ink} start={L[4] - 54 + k * 10}>
            {r.map((t, j) => <span key={j} style={{ marginRight: 34 }}>{t.split(' ')[0]} <span style={{ color: RED }}>{t.split(' ')[1]}</span></span>)}
          </Label>
        ))}
        <Label x={900} y={650} center={false} size={60} color={RED} start={L[4] - 22}>different shares!</Label>
      </Win>
      {/* 49 */}
      <Win from={L[4]} to={INF}>
        <Card x={100} y={190} w={1250} h={360} start={w(4, 'forty-nine')} />
        <Label x={150} y={225} center={false} size={150} weight={900} color={RED} start={w(4, 'forty-nine')}>49</Label>
        <Label x={470} y={260} center={false} size={110} weight={900} color={C.ink} start={w(4, 'is')}>=</Label>
        <Label x={620} y={225} center={false} size={150} weight={900} color={RED} start={w(4, 'seven')}>7</Label>
        <Label x={760} y={260} center={false} size={110} weight={900} color={C.ink} start={w(4, 'times')}>×</Label>
        <Label x={930} y={225} center={false} size={150} weight={900} color={RED} start={w(4, 'seven', 1)}>7</Label>
        <Label x={660} y={420} size={52} color={RED} start={w(4, 'apple')}>apple splits</Label>
        <Label x={1000} y={420} size={52} color={RED} start={w(4, 'orange')}>orange splits</Label>
      </Win>
      <ChoiceRow y={CY} size={48} marks={marks} />
    </>
  );
};
const GhostPair: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * 108 - 48, top: y - 48, width: 96, height: 96, boxSizing: 'border-box', borderRadius: 16, border: `4px dashed ${RED}`, background: 'rgba(239,67,67,0.10)', opacity: ease(f, start + i * 6, 8) }} />
      ))}
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ y?: number; sz: number; t: number[]; w: number }> = ({ y = 110, sz, t, w }) => {
  const f = useCurrentFrame();
  const o = (s: number) => ({ opacity: ease(f, s, 8) });
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, t[0], 8) }}>
      <span style={o(t[0])}>Ann, Ben and Cy share </span>
      <span style={o(t[1])}>5 identical apples </span>
      <span style={o(t[2])}>and 7 identical oranges </span>
      <span style={o(t[3])}>so that each kid gets exactly 4 pieces. </span>
      <span style={o(t[4])}>In how many ways can the fruit be shared?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const five = wd(scene, 0, 'five'), seven = wd(scene, 0, 'seven');
  const four = wd(scene, 1, 'four');
  return (
    <>
      <VQ sz={52} w={1800} t={[wd(scene, 0, 'ann'), five - 4, seven - 4, wd(scene, 1, 'each'), wd(scene, 1, 'in')]} />
      <Bowl cx={380} cy={610} s={0.8} na={5} no={7} aAt={five} oAt={seven} gap={5} />
      <Tray cx={900} cy={650} s={0.7} label="Ann" sp={four} />
      <Tray cx={1270} cy={650} s={0.7} label="Ben" sp={four} />
      <Tray cx={1640} cy={650} s={0.7} label="Cy" sp={four} />
      <Chip x={1270} y={740} center start={four + 10} color={VIO} soft size={50}>4 pieces each</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VQ sz={48} w={1240} t={[0, 0, 0, 0, 0]} y={100} />
    <Tray cx={250} cy={640} s={0.7} label="Ann" />
    <Tray cx={640} cy={640} s={0.7} label="Ben" />
    <Tray cx={1030} cy={640} s={0.7} label="Cy" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wd(scene, i, p, nth, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const five = w(1, 'five');
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={160} y={250} size={70} parts={[[W('each kid:'), w(0, 'each')], [T`0`, w(0, 'zero')], [W('to'), w(0, 'to')], [T`4`, w(0, 'four')], [W('apples'), w(0, 'four', 0, 14)]]} />
        <EqSplit x={160} y={400} size={70} parts={[[W('Ann + Ben + Cy ='), w(0, 'adding')], [T`5`, w(0, 'five')]]} />
      </Win>
      <Win from={L2} to={L3}>
        <Spots cx={960} y={330} arrA="aabaaba" aStarts={[0, 1, 2, 3, 4].map((k) => five + 3 * k)} bStarts={[w(1, 'dividers', 0, -4), w(1, 'dividers', 0, 6)]} pitch={140} start={L2 - 2} />
        <Label x={960} y={445} size={56} color={VIO} start={w(1, 'seven')}>7 spots</Label>
        <EqSplit x={960} y={560} center size={72} parts={[[T`\binom{7}{2} =`, w(1, 'choose')], [T`21`, w(1, 'twenty-one')]]} />
      </Win>
      <Win from={L3} to={L4}>
        <Tray cx={420} cy={480} s={0.7} label="Ann" slots={[0, 1, 2, 3].map((i) => ({ k: 'a' as const, at: w(2, 'one') + i * 3 }))} over={[w(2, 'five')]} red start={w(2, 'one', 0, -4)} />
        <Tray cx={960} cy={480} s={0.7} label="Ben" slots={[0, 1, 2, 3].map((i) => ({ k: 'a' as const, at: w(2, 'three') + i * 3 }))} over={[w(2, 'three', 0, 14)]} red start={w(2, 'three', 0, -4)} />
        <Tray cx={1500} cy={480} s={0.7} label="Cy" slots={[0, 1, 2, 3].map((i) => ({ k: 'a' as const, at: w(2, 'bad', 1) + i * 3 }))} over={[w(2, 'ways', 0, -6)]} red start={w(2, 'bad', 1, -4)} />
        <Chip x={960} y={640} center start={w(2, 'three')} color={RED} soft size={60}>3 bad</Chip>
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={620} y={380} center size={110} parts={[[T`21 - 3 =`, w(3, 'twenty-one')], [T`18`, w(4, 'eighteen')]]} lastColor={OK} />
        <Confetti x={1400} y={330} start={end} seed={9} />
        <Badge x={1400} y={420} value="18" start={w(4, 'eighteen')} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, nth = 0, off = 0) => wd(scene, i, p, nth, off);
  return (
    <>
      <Label x={960} y={190} start={w(0, 'when')} end={L2} size={70} weight={900}>Every kid's total fixed?</Label>
      <Chip x={960} y={330} center start={w(0, 'share')} end={L2} color={GRN} size={64}>Share the FIRST kind</Chip>
      <Label x={960} y={480} start={w(0, 'second')} end={L2} size={64} weight={800} color={VIO}>The second kind is forced</Label>
      <Fruit x={780} y={680} r={44} k="a" start={w(0, 'forced', 0, -8)} end={L2} />
      <Arrow x0={850} x1={1010} y={680} start={w(0, 'forced', 0, -4)} color={VIO} end={L2} />
      <Lock x={930} y={620} size={64} start={w(0, 'forced')} end={L2} />
      <Fruit x={1100} y={680} r={44} k="o" start={w(0, 'forced', 0, 2)} end={L2} />
      <Label x={960} y={260} start={w(1, 'check')} end={L3 + 400} size={74} weight={900} color={GRN}>Check the limit</Label>
      <Label x={960} y={400} start={w(1, 'nobody')} end={L3 + 400} size={60} weight={800}>no kid takes more than their total</Label>
      <Tray cx={960} cy={600} s={0.7} noLabel start={w(1, 'nobody')} end={L3 + 400} slots={[0, 1, 2, 3].map((i) => ({ k: 'a' as const, at: w(1, 'their') + i * 3 }))} />
      <SignOff start={at(scene, 2, 0.1)} text="Count the apples first. Have fun packing!" />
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
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the fruit bowl and three empty trays with "?". No number of ways, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ fontSize: 78 }}>Fill Every</span>, <span key="b" style={{ fontSize: 78, color: RED }}>Tray?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Bowl cx={330} cy={215} s={1.0} na={6} no={6} aAt={-100} oAt={-100} gap={0} start={-50} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 14 + i * 214, top: 420, width: 200, height: 120, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ position: 'absolute', left: 0, top: 40, width: 200, height: 56, boxSizing: 'border-box', background: '#fff', border: '4px solid #cfd4e2', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '0 6px' }}>
            {[0, 1, 2, 3].map((j) => <div key={j} style={{ width: 38, height: 38, borderRadius: 8, border: '3px dashed #d5d9e6' }} />)}
          </div>
          <div style={{ position: 'absolute', left: 0, top: -30, width: 200, textAlign: 'center', fontSize: 80, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
