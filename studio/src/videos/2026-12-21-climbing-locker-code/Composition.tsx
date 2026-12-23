import { Fragment } from 'react';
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

export const SLUG = '2026-12-21-climbing-locker-code';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const TEAL = '#0cc281';
const AMB = '#f5a524';
const RED = C.red;
const NEU = '#e8eaf1';
const GC = [TEAL, VIO, AMB];
const gcol = (d: number) => GC[d % 3];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []) as [string, number][];
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const toks = (p: string) => p.split(/\s+/).map(norm).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). A miss falls back to the line start (never throws). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => norm(ws[k + j][0]) === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[Math.min(k + skip, ws.length - 1)][1] + off;
    }
  }
  return s.lines[i].from;
};
/** Frames of a run of spoken words in order; `after` = a phrase to start behind. Misses fall back to the line start. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => norm(ws[k + j][0]) === x)) { cur = k + t.length; break; }
    }
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && norm(ws[k][0]) !== w) k++;
    if (k >= ws.length) return s.lines[i].from;
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Make a run of frames strictly increasing by at least `gap` (words the voice runs together). */
const stag = (a: number[], gap = 6) => a.map((v, i) => (i === 0 ? v : (a[i] = Math.max(v, a[i - 1] + gap))));
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  const last = ws.length ? ws[ws.length - 1][1] : 0;
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + last + 14);
};

const W = (t: string) => <span>{t}</span>;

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


/** Text / node that fades in at `s` (and out at `e`), absolutely placed. */
const At: React.FC<{ x: number; y: number; s: number; e?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s, e = INF, center = false, style, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const p = ease(f, s, 9);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 12}px)`, opacity: p * (1 - ease(f, e - 7, 7)), whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800, color: C.ink, lineHeight: 1.15, ...style }}>
      {children}
    </div>
  );
};
const Yes: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <At x={x} y={y} s={s} style={{ color: OK, fontSize: 60, fontWeight: 900 }}>✓</At>;
const No: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <At x={x} y={y} s={s} style={{ color: RED, fontSize: 60, fontWeight: 900 }}>✗</At>;

/** A digit tile: neutral grey until given a colour (`col`). */
const Tile: React.FC<{ d: string | number; x: number; y: number; sz?: number; col?: string | null; start?: number; end?: number; dimAt?: number; dashed?: boolean }> = ({
  d, x, y, sz = 110, col = null, start = 0, end = INF, dimAt = INF, dashed = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.06, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: sz, height: sz, boxSizing: 'border-box', borderRadius: sz * 0.2, background: col ?? NEU, color: col ? '#fff' : C.ink,
      border: `5px ${dashed ? 'dashed' : 'solid'} ${col ?? '#b9bfd0'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: sz * 0.58, fontWeight: 900,
      transform: `scale(${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * (1 - 0.72 * ease(f, dimAt, 8)), boxShadow: '0 3px 10px rgba(30,40,80,0.14)' }}>
      {d}
    </div>
  );
};
/** A tile that flies (with a little arc) from a to b starting at `start`; it takes its group colour on arrival. */
const Fly: React.FC<{ d: number; a: [number, number]; b: [number, number]; start: number; show?: number; dur?: number; sz?: number; arc?: number; paint?: boolean; colored?: boolean }> = ({
  d, a, b, start, show = start, dur = 22, sz = 110, arc = 70, paint = true, colored = false,
}) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  const p = ease(f, start, dur);
  const x = a[0] + (b[0] - a[0]) * p;
  const y = a[1] + (b[1] - a[1]) * p - arc * Math.sin(Math.PI * p);
  const col = colored || (paint && p > 0.85) ? gcol(d) : null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: sz, height: sz, boxSizing: 'border-box', borderRadius: sz * 0.2, background: col ?? NEU, color: col ? '#fff' : C.ink, border: `5px solid ${col ?? '#b9bfd0'}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: sz * 0.58, fontWeight: 900, opacity: ease(f, show, 6), boxShadow: '0 3px 10px rgba(30,40,80,0.14)' }}>
      {d}
    </div>
  );
};

const BX = [180, 720, 1260];
const Bucket: React.FC<{ g: number; y: number; start: number; end?: number; hot?: [number, number][]; h?: number }> = ({ g, y, start, end = INF, hot = [], h = 250 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const on = hot.some(([a, b]) => f >= a && f < b);
  return (
    <div style={{ position: 'absolute', left: BX[g], top: y, width: 480, height: h, boxSizing: 'border-box', borderRadius: 30, background: `${GC[g]}22`, border: `${on ? 10 : 6}px solid ${GC[g]}`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), boxShadow: on ? `0 0 28px ${GC[g]}` : 'none' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 10, textAlign: 'center', fontSize: 50, fontWeight: 900, color: GC[g] }}>remainder {g}</div>
    </div>
  );
};
const tileIn = (g: number, idx: number, by: number): [number, number] => [BX[g] + 50 + idx * 135, by + 118];

// ---------- the padlock ----------
const Lock: React.FC<{ cx: number; top: number; scale?: number; n?: number; slots?: string[]; signsAt?: number; op?: number }> = ({ cx, top, scale = 1, n = 4, slots, signsAt = -999, op = 1 }) => {
  const f = useCurrentFrame();
  const sp = ease(f, signsAt, 10);
  const Wd = 900, Hd = 380, SH = 150;
  const s = slots ?? Array.from({ length: n }, () => '?');
  return (
    <div style={{ position: 'absolute', left: cx - Wd / 2, top, width: Wd, height: SH + Hd, transformOrigin: '50% 0', transform: `scale(${scale})`, opacity: op }}>
      <div style={{ position: 'absolute', left: Wd / 2 - 190, top: 0, width: 380, height: SH + 60, boxSizing: 'border-box', border: '46px solid #9aa3b8', borderBottom: 'none', borderRadius: '190px 190px 0 0' }} />
      <div style={{ position: 'absolute', left: 0, top: SH, width: Wd, height: Hd, borderRadius: 48, background: 'linear-gradient(#3b4d7a, #27355a)', boxShadow: '0 14px 40px rgba(30,40,80,0.25)' }} />
      <div style={{ position: 'absolute', left: 50, top: SH + 85, width: Wd - 100, height: 210, borderRadius: 28, background: '#eef0f7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {s.map((t, i) => (
          <Fragment key={i}>
            <div style={{ width: 150, height: 150, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: '6px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, color: t === '?' ? VIO : C.ink }}>{t}</div>
            {i < s.length - 1 && <div style={{ width: 60, textAlign: 'center', fontSize: 90, fontWeight: 900, color: AMB, opacity: sp }}>&lt;</div>}
          </Fragment>
        ))}
      </div>
    </div>
  );
};
const Note: React.FC<{ x: number; y: number; w: number; rot: number; start: number; children: React.ReactNode; size?: number }> = ({ x, y, w, rot, start, children, size = 72 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.min(1.05, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '18px 24px', textAlign: 'center', background: '#ffe27a', borderRadius: 10, fontSize: size, fontWeight: 900, color: '#4a3b00', transform: `rotate(${rot}deg) scale(${p})`, boxShadow: '0 10px 24px rgba(60,50,0,0.22)', opacity: ease(f, start, 6) }}>
      {children}
    </div>
  );
};

// ---------- question card and choice row ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; start?: number; three?: boolean }> = ({ x, y, w, sz, m1 = INF, m2 = INF, start = 0, three = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {three ? (
        <>How many three-digit numbers with {mk(m1, 'strictly increasing digits')} are {mk(m2, 'multiples of 3')}?</>
      ) : (
        <>How many four-digit numbers have digits that {mk(m1, 'strictly increase')} from left to right and are {mk(m2, 'multiples of 3')}?</>
      )}
    </div>
  );
};
const CHOICES = ['36', '39', '42', '45', '126'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Empty dashed box that fills with the answer (success green). */
const AnswerBox: React.FC<{ x: number; y: number; w?: number; showAt: number; fillAt: number; value: string; size?: number }> = ({ x, y, w = 170, showAt, fillAt, value, size = 80 }) => {
  const f = useCurrentFrame();
  if (f < showAt) return null;
  const filled = f >= fillAt;
  const p = filled ? Math.min(1.1, pop(f, fillAt)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: size * 1.4, boxSizing: 'border-box', borderRadius: 22, border: `6px ${filled ? 'solid' : 'dashed'} ${filled ? OK : '#9aa3b8'}`, background: filled ? OK : '#fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${p})`, opacity: ease(f, showAt, 8), boxShadow: filled ? '0 10px 28px rgba(33,196,93,0.4)' : 'none' }}>
      {filled ? value : ''}
    </div>
  );
};

/** The digits 1-9 on a ring (1 at the top, clockwise); `shift` = how many steps the ring has turned (fractions allowed). */
const RING_STEP = 40;
const ringPos = (k: number, shift: number, cx: number, cy: number, R: number): [number, number] => {
  const a = ((-90 + RING_STEP * (k - 1 + shift)) * Math.PI) / 180;
  return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
};
const RingTiles: React.FC<{ cx: number; cy: number; R: number; sz: number; starts: number[]; shift?: number }> = ({ cx, cy, R, sz, starts, shift = 0 }) => (
  <>
    {Array.from({ length: 9 }, (_, i) => {
      const [x, y] = ringPos(i + 1, shift, cx, cy, R);
      return <Tile key={i} d={i + 1} x={x - sz / 2} y={y - sz / 2} sz={sz} col={gcol(i + 1)} start={starts[i]} />;
    })}
  </>
);
/** Arc arrows k -> k+1 (9 -> 1 wraps) on a smaller circle; `starts[k]` draws arrow k, `hot` lists the arrows to emphasise from a frame. */
const RingArrows: React.FC<{ cx: number; cy: number; r: number; starts: number[]; hot?: [number, number][] }> = ({ cx, cy, r, starts, hot = [] }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      {Array.from({ length: 9 }, (_, k) => {
        if (f < starts[k]) return null;
        const a0 = -90 + RING_STEP * k + 9, a1 = -90 + RING_STEP * (k + 1) - 9;
        const P = (a: number) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
        const [x0, y0] = P(a0), [x1, y1] = P(a1);
        const p = ease(f, starts[k], 12);
        const isHot = hot.some(([kk, s]) => kk === k && f >= s);
        const col = isHot ? '#1f2a44' : '#9aa3b8';
        const sw = isHot ? 12 : 8;
        const tan = ((a1 + 90) * Math.PI) / 180;
        const hx = (d: number, w: number) => x1 + Math.cos(tan) * d + Math.cos(tan + Math.PI / 2) * w;
        const hy = (d: number, w: number) => y1 + Math.sin(tan) * d + Math.sin(tan + Math.PI / 2) * w;
        return (
          <g key={k}>
            <path d={`M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`} fill="none" stroke={col} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
            {p > 0.85 && <polygon points={`${hx(18, 0)},${hy(18, 0)} ${hx(-6, 15)},${hy(-6, 15)} ${hx(-6, -15)},${hy(-6, -15)}`} fill={col} />}
          </g>
        );
      })}
    </svg>
  );
};

/** A number that flies from `a` to `b`. */
const FlyNum: React.FC<{ a: [number, number]; b: [number, number]; start: number; dur?: number; size?: number; color?: string; children: React.ReactNode }> = ({ a, b, start, dur = 18, size = 84, color = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  return <div style={{ position: 'absolute', left: a[0] + (b[0] - a[0]) * p, top: a[1] + (b[1] - a[1]) * p, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{children}</div>;
};
const Total126: React.FC<{ s: number }> = ({ s }) => (
  <Chip x={1560} y={118} start={s} color={C.muted} soft size={48}>126 sets</Chip>
);

type SC = { scene: Scene };
const mkw = (scene: Scene) => (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  return (
    <>
      <Lock cx={600} top={190} signsAt={w(0, 'climbs')} />
      <Chip x={150} y={230} start={w(0, 'grant')} color={VIO} soft size={56}>Grant</Chip>
      <At x={600} y={352} center s={w(0, 'four-digit')} style={{ color: '#fff', fontSize: 56 }}>4 digits</At>
      <Note x={1130} y={290} w={640} rot={-3} start={w(0, 'climbs')}>climbs ↗</Note>
      <Note x={1130} y={500} w={640} rot={2} start={w(0, 'and three')}>3 divides it</Note>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const k = ease(f, 0, 26);
  const pulses = [w(3, 'thirty-six'), w(3, 'thirty-nine'), w(3, 'forty-two'), w(3, 'forty-five'), w(3, 'twenty-six')];
  return (
    <>
      <Lock cx={600 + 360 * k} top={190 - 170 * k} scale={1 - 0.45 * k} signsAt={-999} />
      <Chip x={60} y={300} start={6} color={C.primary} soft size={48}>AMC 8-style</Chip>
      <QCard x={60} y={380} w={1800} sz={56} start={6} m1={w(1, 'strictly')} m2={w(2, 'multiples')} />
      <ChoiceRow x={330} y={620} size={54} start={14} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const ex = stag(sq(scene, 0, 'each digit beats before'), 8);
  const exv = [1, 3, 5, 7];
  const rep = w(0, 'repeat');
  const zero = w(1, 'zero');
  return (
    <>
      <QCard x={60} y={125} w={1800} sz={48} />
      <ChoiceRow x={60} y={310} size={48} />
      {exv.map((d, i) => (
        <Fragment key={i}>
          <Tile d={d} x={100 + i * 170} y={470} start={ex[i]} />
          {i < 3 && <At x={100 + i * 170 + 118} y={485} s={ex[i + 1] - 2} style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>&lt;</At>}
        </Fragment>
      ))}
      {[1, 1, 2, 3].map((d, i) => <Tile key={`r${i}`} d={d} x={830 + i * 105} y={480} sz={90} start={rep + i * 3} />)}
      <Strike x={820} y={520} w={410} start={rep + 14} />
      <At x={1030} y={590} center s={rep + 8} style={{ color: RED }}>repeat</At>
      {[0, 1, 2, 3].map((d, i) => <Tile key={`z${i}`} d={d} x={1330 + i * 105} y={480} sz={90} start={zero + i * 3} />)}
      <Strike x={1320} y={520} w={410} start={zero + 14} />
      <At x={1530} y={590} center s={w(1, 'being')} style={{ color: RED }}>0 can't lead</At>
      <At x={100} y={700} s={w(2, 'multiple', 0, 0, 0)} style={{ color: TEAL }}>a multiple of 3</At>
      <At x={560} y={700} s={w(2, 'exactly')}>exactly when</At>
      <At x={980} y={700} s={w(2, 'digit sum')} style={{ color: VIO }}>its digit sum is too</At>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={470} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: sets ----------
const Sets: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const w = mkw(scene);
  const TX = [560, 740, 920, 1100];
  const loose = [7, 2, 9, 4];
  const st0 = stag([w(0, 'seven'), w(0, 'two'), w(0, 'nine'), w(0, 'four')]);
  // sorted 2 4 7 9: the loose tile index each sorted slot takes
  const order = [1, 3, 0, 2];
  const st1 = stag(sq(scene, 1, 'two four seven nine'), 10);
  return (
    <>
      <Win from={0} to={L2}>
        {loose.map((d, i) => {
          const slot = order.indexOf(i);
          return <Tile key={i} d={d} x={TX[i]} y={250} start={st0[i]} dimAt={st1[slot]} />;
        })}
        <At x={960} y={400} center s={w(0, 'what order')} e={w(1, 'just') + 4} style={{ fontSize: 58 }}>which order?</At>
        <At x={960} y={400} center s={w(1, 'just one')} style={{ fontSize: 58, color: OK }}>1 way!</At>
        {order.map((li, slot) => (
          <Fly key={slot} d={loose[li]} a={[TX[li], 250]} b={[TX[slot], 540]} start={st1[slot]} paint={false} arc={0} />
        ))}
        {[0, 1, 2].map((k) => (
          <At key={k} x={TX[k] + 112} y={555} s={st1[k + 1] + 14} style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>&lt;</At>
        ))}
        <Chip x={960} y={700} center start={w(1, 'each set')} color={VIO} soft size={52}>1 set → 1 number</Chip>
      </Win>
      <EqSplit x={960} y={380} center size={84} parts={[[W('9 digits,'), w(2, 'nine')], [W('choose 4:'), w(2, 'choose')], [T`\textcolor{#21c45d}{126}`, w(2, 'one hundred')], [W('sets'), w(2, 'sets')]]} />
    </>
  );
};

// ---------- solution 1: groups ----------
const Groups: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const BY = 370;
  const row = (d: number): [number, number] => [345 + (d - 1) * 140, 200];
  const rowShow = w(0, 'sort');
  const t0 = sq(scene, 1, 'three six nine');
  const t1 = sq(scene, 1, 'one four seven', 'remainder one');
  const t2 = sq(scene, 2, 'two five eight', 'remainder two');
  const fly: Record<number, number> = {};
  [[3, 6, 9], [1, 4, 7], [2, 5, 8]].forEach((g, gi) => {
    const st = stag((gi === 0 ? t0 : gi === 1 ? t1 : t2).slice());
    g.forEach((d, k) => { fly[d] = st[k]; });
  });
  const bs = [w(1, 'remainder'), w(1, 'remainder', 0, 0, 1), w(2, 'remainder')];
  return (
    <>
      <Total126 s={0} />
      <At x={960} y={118} center s={w(0, 'how much')} style={{ fontSize: 52 }}>÷ 3: what's left over?</At>
      {[0, 1, 2].map((g) => <Bucket key={g} g={g} y={BY} start={bs[g]} hot={[[fly[[3, 1, 2][g]], fly[[9, 7, 8][g]] + 30]]} />)}
      {Array.from({ length: 9 }, (_, i) => {
        const d = i + 1;
        const g = d % 3;
        const idx = Math.floor((d - (g === 0 ? 3 : g)) / 3);
        return <Fly key={d} d={d} a={row(d)} b={tileIn(g, idx, BY)} start={fly[d]} show={rowShow + i * 3} arc={60} />;
      })}
      <At x={960} y={632} center s={w(2, 'three digits')} style={{ fontSize: 54 }}>3 digits in each group</At>
      <At x={100} y={725} s={w(3, 'remainders')} style={{ fontSize: 50 }}>remainders:</At>
      {[0, 1, 2, 3].map((k) => (
        <Fragment key={k}>
          <At x={440 + k * 150} y={715} s={w(3, 'remainders') + k * 3}>
            <div style={{ width: 90, height: 90, boxSizing: 'border-box', border: '6px dashed #9aa3b8', borderRadius: 18, background: '#fff' }} />
          </At>
          {k < 3 && <At x={440 + k * 150 + 100} y={725} s={w(3, 'remainders') + k * 3} style={{ fontSize: 60, fontWeight: 900 }}>+</At>}
        </Fragment>
      ))}
      <At x={1060} y={725} s={w(3, 'multiple')} style={{ fontSize: 54 }}>= a multiple of 3?</At>
    </>
  );
};

// ---------- solution 1: the mixes table ----------
const COL = [110, 470, 1260, 1640];
const RP = 66;
const RowBg: React.FC<{ y: number; s: number; v?: number; ok?: boolean }> = ({ y, s, v = INF, ok = true }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const t = ease(f, v, 10);
  const tint = ok ? '33,196,93' : '239,67,67';
  return <div style={{ position: 'absolute', left: 70, top: y - 4, width: 1790, height: 62, borderRadius: 18, background: `rgba(${tint},${0.14 * t})`, border: `3px solid rgba(${tint},${0.5 * t})`, opacity: ease(f, s, 8) }} />;
};
const Mixes: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const Y = (k: number) => 240 + k * RP;
  const c = (x: number, k: number, s: number, t: React.ReactNode, color?: string) => <At key={`${x}${k}${s}`} x={x} y={Y(k)} s={s} style={{ fontSize: 50, color: color ?? C.ink }}>{t}</At>;
  const v = (k: number, s: number, ok: boolean) => (ok ? <Yes x={COL[3]} y={Y(k) - 6} s={s} /> : <No x={COL[3]} y={Y(k) - 6} s={s} />);
  const r1 = { v: w(0, 'fail') };
  const r2 = { v: w(1, 'works') };
  const r3 = { v: w(2, 'fail') };
  const r4a = w(3, 'three', 0, 0, 1) + 14;
  const r4b = w(3, 'six') + 6;
  const r4c = w(3, 'fails');
  const r5 = w(4, 'works');
  const r6 = w(5, 'seven') + 12;
  return (
    <>
      <Total126 s={0} />
      <At x={COL[0]} y={165} s={0} style={{ fontSize: 48, color: TEAL }}>from 0-group</At>
      <At x={COL[1]} y={165} s={0} style={{ fontSize: 48, color: C.muted }}>others' remainders</At>
      <At x={COL[2]} y={165} s={0} style={{ fontSize: 48, color: C.muted }}>total</At>
      {/* R1: three from the zero group */}
      <RowBg y={Y(0)} s={w(0, 'all three')} v={r1.v} ok={false} />
      {c(COL[0] + 120, 0, w(0, 'all three', 1), '3', TEAL)}
      {c(COL[1], 0, w(0, 'one or'), '1 or 2')}
      {c(COL[2], 0, w(0, 'or two', 1), '1 or 2')}
      {v(0, r1.v, false)}
      {/* R2: two from the zero group */}
      <RowBg y={Y(1)} s={w(1, 'two')} v={r2.v} />
      {c(COL[0] + 120, 1, w(1, 'two'), '2', TEAL)}
      {c(COL[1], 1, w(1, 'a one', 1), '1', VIO)}
      {c(COL[1] + 50, 1, w(1, 'and'), '+')}
      {c(COL[1] + 105, 1, w(1, 'and a two', 2), '2', AMB)}
      {c(COL[2], 1, w(1, 'is three', 1), '3')}
      {v(1, r2.v, true)}
      {/* R3: two ones / two twos */}
      <RowBg y={Y(2)} s={w(2, 'two ones')} v={r3.v} ok={false} />
      {c(COL[0] + 120, 2, w(2, 'two ones'), '2', TEAL)}
      {c(COL[1], 2, w(2, 'ones'), '1 + 1')}
      {c(COL[1] + 150, 2, w(2, 'two twos'), 'or 2 + 2')}
      {c(COL[2], 2, w(2, 'make two', 1), '2')}
      {c(COL[2] + 45, 2, w(2, 'four'), 'or 4')}
      {v(2, r3.v, false)}
      {/* R4a/b/c: one from the zero group */}
      <RowBg y={Y(3)} s={w(3, 'three ones')} v={r4a} />
      {c(COL[0] + 120, 3, w(3, 'one'), '1', TEAL)}
      {c(COL[1], 3, w(3, 'three ones'), '1 + 1 + 1')}
      {c(COL[2], 3, w(3, 'make three', 1), '3')}
      {v(3, r4a, true)}
      <RowBg y={Y(4)} s={w(3, 'three twos')} v={r4b} />
      {c(COL[0] + 120, 4, w(3, 'three twos'), '1', TEAL)}
      {c(COL[1], 4, w(3, 'three twos'), '2 + 2 + 2')}
      {c(COL[2], 4, w(3, 'six'), '6')}
      {v(4, r4b, true)}
      <RowBg y={Y(5)} s={w(3, 'mixing')} v={r4c} ok={false} />
      {c(COL[0] + 120, 5, w(3, 'mixing'), '1', TEAL)}
      {c(COL[1], 5, w(3, 'mixing'), 'mixed')}
      {v(5, r4c, false)}
      {/* R5: none from the zero group */}
      <RowBg y={Y(6)} s={w(4, 'none')} v={r5} />
      {c(COL[0] + 120, 6, w(4, 'none'), '0', TEAL)}
      {c(COL[1], 6, w(4, 'two ones'), '1 + 1')}
      {c(COL[1] + 140, 6, w(4, 'two twos'), '+ 2 + 2')}
      {c(COL[2], 6, w(4, 'six'), '6')}
      {v(6, r5, true)}
      {/* R6: three of one kind and one of the other */}
      <RowBg y={Y(7)} s={w(5, 'three of')} v={r6} ok={false} />
      {c(COL[0] + 120, 7, w(5, 'three of'), '0', TEAL)}
      {c(COL[1], 7, w(5, 'one kind'), '1+1+1+2')}
      {c(COL[1] + 270, 7, w(5, 'the other'), 'or 1+2+2+2')}
      {c(COL[2], 7, w(5, 'five'), '5')}
      {c(COL[2] + 45, 7, w(5, 'seven'), 'or 7')}
      {v(7, r6, false)}
    </>
  );
};

// ---------- solution 1: count ----------
const PAT = [[2, 1, 1], [1, 3, 0], [1, 0, 3], [0, 2, 2]];
const PCX = [190, 400, 610];
const RY2 = (k: number) => 205 + k * 158;
/** A part of a row that fades in at frame s. */
const Fac: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 9);
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * 12}px)`, textAlign: 'center' }}>{f < s ? <div style={{ visibility: 'hidden' }}>{children}</div> : children}</div>;
};
const Col: React.FC<{ n: string; label: string; color: string }> = ({ n, label, color }) => (
  <div>
    <div style={{ fontSize: 76, fontWeight: 900, lineHeight: 1.1 }}>{n}</div>
    <div style={{ fontSize: 48, fontWeight: 800, color, lineHeight: 1.1 }}>{label}</div>
  </div>
);
const Count: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L4 = at(scene, 4), L5 = at(scene, 5);
  const r0 = w(0, 'four');
  const rowS = (k: number) => r0 + k * 8;
  const t3 = w(1, 'three times');
  const big = { fontSize: 76, fontWeight: 900, color: OK } as const;
  return (
    <>
      {['0-group', '1-group', '2-group'].map((t, g) => (
        <At key={g} x={PCX[g]} y={122} center s={r0} style={{ fontSize: 48, color: GC[g] }}>{t}</At>
      ))}
      {PAT.map((p, k) =>
        p.map((n, g) => (
          <At key={`${k}${g}`} x={PCX[g]} y={RY2(k)} center s={rowS(k)} style={{ fontSize: 76, fontWeight: 900, color: GC[g] }}>{n}</At>
        )),
      )}
      {/* the count of each mix stays in this column */}
      <At x={720} y={RY2(0)} s={w(1, 'twenty-seven')} style={big}>27</At>
      <At x={720} y={RY2(1)} s={w(2, 'three sets')} style={big}>3</At>
      <At x={720} y={RY2(2)} s={w(2, 'three more')} style={big}>3</At>
      <At x={720} y={RY2(3)} s={w(3, 'nine')} style={big}>9</At>
      <Win from={0} to={L4}>
        {/* row 0: pick the pair, then 3 x 3 x 3 */}
        <At x={900} y={RY2(0) + 6} s={w(0, 'two from')} e={t3} style={{ fontSize: 52, color: TEAL }}>pick 2:</At>
        {['3 & 6', '3 & 9', '6 & 9'].map((t, i) => (
          <Chip key={i} x={1110 + i * 245} y={RY2(0)} start={w(0, 'three ways') + i * 6} end={t3} color={TEAL} soft size={52}>{t}</Chip>
        ))}
        <At x={1110} y={RY2(0) + 104} s={w(0, 'three ways')} e={t3} style={{ fontSize: 52, color: TEAL }}>3 ways to pick the pair</At>
        <div style={{ position: 'absolute', left: 900, top: RY2(0) - 10, display: 'flex', alignItems: 'flex-start', gap: 22 }}>
          <Fac s={t3}><Col n="3" label="the pair" color={TEAL} /></Fac>
          <Fac s={t3}><div style={{ fontSize: 64, fontWeight: 900, paddingTop: 6 }}>×</div></Fac>
          <Fac s={w(1, 'three', 0, 0, 1)}><Col n="3" label="a 1" color={VIO} /></Fac>
          <Fac s={w(1, 'times three', 1)}><div style={{ fontSize: 64, fontWeight: 900, paddingTop: 6 }}>×</div></Fac>
          <Fac s={w(1, 'three', 0, 0, 2)}><Col n="3" label="a 2" color={AMB} /></Fac>
          <Fac s={w(1, 'twenty-seven')}><div style={{ fontSize: 76, fontWeight: 900, color: OK, paddingTop: 0 }}>= 27</div></Fac>
        </div>
        {/* rows 1 and 2 */}
        <At x={900} y={RY2(1) + 8} s={w(2, 'one from')} style={{ fontSize: 48, color: TEAL }}>1 of 3 6 9</At>
        <At x={1180} y={RY2(1) + 8} s={w(2, 'with all')} style={{ fontSize: 48 }}>+ all of <span style={{ color: VIO }}>1 4 7</span></At>
        <At x={1580} y={RY2(1) + 8} s={w(2, 'three sets')} style={{ fontSize: 48, color: OK }}>= 3 sets</At>
        <At x={900} y={RY2(2) + 8} s={w(2, 'with all', 0, 0, 1)} style={{ fontSize: 48, color: TEAL }}>1 of 3 6 9</At>
        <At x={1180} y={RY2(2) + 8} s={w(2, 'with all', 0, 0, 1)} style={{ fontSize: 48 }}>+ all of <span style={{ color: AMB }}>2 5 8</span></At>
        <At x={1580} y={RY2(2) + 8} s={w(2, 'three more')} style={{ fontSize: 48, color: OK }}>= 3 sets</At>
        {/* row 3 */}
        <At x={900} y={RY2(3) - 10} s={w(3, 'two of')} style={{ fontSize: 48, color: VIO }}>2 of the 1s</At>
        <At x={1160} y={RY2(3) - 10} s={w(3, 'three times three')} style={{ fontSize: 48, color: VIO }}>→ 3 ways</At>
        <At x={900} y={RY2(3) + 50} s={w(3, 'and two')} style={{ fontSize: 48, color: AMB }}>2 of the 2s</At>
        <At x={1160} y={RY2(3) + 50} s={w(3, 'times three', 1)} style={{ fontSize: 48, color: AMB }}>→ 3 ways</At>
        <EqSplit x={1480} y={RY2(3) - 6} size={72} parts={[[T`3 \times`, w(3, 'three times three')], [T`3`, w(3, 'times three', 1)], [T`= 9`, w(3, 'nine')]]} />
      </Win>
      {/* the sum */}
      <EqSplit x={900} y={300} size={84} parts={[[T`27`, w(4, 'twenty-seven')], [T`+ 3`, w(4, 'three')], [T`+ 3`, w(4, 'three', 0, 0, 1)], [T`+ 9 =`, w(4, 'nine')]]} />
      <AnswerBox x={1570} y={300} w={190} showAt={w(4, 'the answer')} fillAt={L5} value="42" />
      <Confetti x={1665} y={360} start={L5} seed={4} />
      <ChoiceRow x={900} y={520} size={48} start={L5} greenAt={L5 + 6} />
      <Chime start={L5} />
    </>
  );
};

// ---------- solution 2: the bump trick ----------
const RCX = 570, RCY = 470, RR = 220;
const Sol2: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const PX = 1060;
  const put = w(0, 'put');
  const bump = w(0, 'bump');
  const arrowS = Array.from({ length: 9 }, (_, k) => bump + 8 + k * 5);
  const eight = w(1, 'eight');
  const wrap = w(1, 'wraps');
  const remS = w(1, 'remainder');
  const clearA = w(4, 'remainder') - 2;
  const binS = w(4, 'remainder');
  const bins = [PX + 20, PX + 320, PX + 620];
  const BY2 = 180;
  const eqS = w(5, 'one hundred');
  const tileX = (i: number) => PX + i * 92;
  const a3 = sq(scene, 3, 'one three five eight');
  const b3 = stag(sq(scene, 3, 'two four six nine', 'bump it'));
  return (
    <>
      <RingTiles cx={RCX} cy={RCY} R={RR} sz={100} starts={Array.from({ length: 9 }, (_, i) => put + i * 4)} />
      <RingArrows cx={RCX} cy={RCY} r={130} starts={arrowS} hot={[[7, eight], [8, wrap]]} />
      {Array.from({ length: 9 }, (_, i) => {
        const d = i + 1;
        const [cx0, cy0] = ringPos(d, 0, RCX, RCY, 1);
        const x = RCX + (cx0 - RCX) * 372, y = RCY + (cy0 - RCY) * 315;
        return (
          <At key={d} x={x} y={y - 28} center s={remS + i * 3} style={{ fontSize: 48, color: gcol(d), fontWeight: 900 }}>
            {d % 3}→{(d + 1) % 3}
          </At>
        );
      })}
      {/* L3 and L4 panel (2 rows of reasoning, then the worked example) */}
      <Win from={0} to={clearA}>
        <EqSplit x={PX} y={180} size={64} parts={[[W('4 digits:'), w(2, 'four')], [W('remainder'), w(2, 'remainder')], [T`+ 4`, w(2, 'four', 0, 0, 1)]]} />
        <EqSplit x={PX} y={262} size={64} parts={[[T`+ 4`, w(2, 'the same')], [W('is the same as'), w(2, 'same as')], [T`+ 1`, w(2, 'one')]]} />
        <At x={PX} y={340} s={w(2, 'same as')} style={{ fontSize: 48, color: C.muted }}>3 steps = a full lap</At>
        {[1, 3, 5, 8].map((d, i) => <Tile key={`a${d}`} d={d} x={tileX(i)} y={440} sz={84} col={gcol(d)} start={a3[i]} />)}
        <At x={PX + 400} y={430} s={w(3, 'seventeen')}>sum 17</At>
        <At x={PX + 400} y={490} s={w(3, 'two')} style={{ color: TEAL }}>remainder 2</At>
        <At x={PX} y={545} s={w(3, 'bump')} style={{ fontSize: 56, color: VIO }}>bump ↓</At>
        {[2, 4, 6, 9].map((d, i) => <Tile key={`b${d}`} d={d} x={tileX(i)} y={640} sz={84} col={gcol(d)} start={b3[i]} />)}
        <At x={PX + 400} y={630} s={w(3, 'twenty-one')}>sum 21</At>
        <At x={PX + 400} y={690} s={w(3, 'twenty-one') + 12} style={{ color: OK }}>multiple of 3 ✓</At>
      </Win>
      <At x={PX} y={BY2 - 70} s={binS} style={{ fontSize: 52, color: C.muted }}>remainder</At>
      {[0, 1, 2].map((r) => (
        <At key={r} x={bins[r]} y={BY2} s={binS + r * 4}>
          <div style={{ width: 170, height: 130, boxSizing: 'border-box', borderRadius: 24, background: `${GC[r]}33`, border: `7px solid ${GC[r]}`, color: GC[r], fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{r}</div>
        </At>
      ))}
      <At x={bins[0] + 195} y={BY2 + 28} s={w(4, 'zero to one', 2)} style={{ fontSize: 80, fontWeight: 900 }}>→</At>
      <At x={bins[1] + 195} y={BY2 + 28} s={w(4, 'one to two', 1)} style={{ fontSize: 80, fontWeight: 900 }}>→</At>
      <At x={bins[2] - 150} y={BY2 + 140} s={w(4, 'back')} style={{ fontSize: 56, fontWeight: 900, color: C.ink }}>↩ back to 0</At>
      <At x={PX + 360} y={420} s={w(5, 'equal')} style={{ fontSize: 56, color: C.muted }}>equal shares</At>
      <FlyNum a={[1650, 118]} b={[PX + 30, 500]} start={eqS} size={84}>126</FlyNum>
      <At x={PX + 270} y={500} s={eqS + 16} style={{ fontSize: 84, fontWeight: 900 }}>÷ 3</At>
      <At x={PX + 500} y={500} s={w(5, 'forty-two')} style={{ fontSize: 84, fontWeight: 900, color: OK }}>= 42</At>
      <Chime start={lineEnd(scene, 5)} />
      <At x={PX} y={650} s={w(6, 'when')} style={{ whiteSpace: 'normal', width: 780, fontSize: 52, fontWeight: 900, color: '#fff', background: VIO, borderRadius: 28, padding: '14px 30px', boxSizing: 'border-box' }}>
        Use it when the number of digits isn't a multiple of 3
      </At>
    </>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ s: number; e?: number; letter: string; v: string }> = ({ s, e, letter, v }) => (
  <Chip x={150} y={185} start={s} end={e} color={RED} size={64}>{letter} {v} ✗</Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const starts = [L[0], L[1] + 24, L[2] + 28, L[3] + 40, L[4] + 34];
  const ends = [starts[1], starts[2], starts[3], starts[4], INF];
  const rowsY = [330, 420, 510, 600];
  return (
    <>
      {starts.map((s, i) => <Card key={i} x={100} y={150} w={1720} h={650} start={s} end={ends[i]} />)}
      {/* A: dropped two mixes */}
      <TrapChip s={w(0, 'thirty-six')} e={ends[0]} letter="A" v="36" />
      <Win from={w(0, 'dropped')} to={ends[0]}>
        {PAT.map((p, k) => (
          <Fragment key={k}>
            {p.map((n, g) => <At key={g} x={230 + g * 120} y={rowsY[k]} s={w(0, 'dropped') + k * 4} style={{ fontSize: 70, fontWeight: 900, color: GC[g] }}>{n}</At>)}
            <At x={650} y={rowsY[k]} s={w(0, 'dropped') + k * 4} style={{ fontSize: 70, fontWeight: 900, color: OK }}>{['27', '3', '3', '9'][k]}</At>
          </Fragment>
        ))}
        <Strike x={215} y={rowsY[1] + 36} w={600} start={w(0, 'three-ones')} />
        <At x={860} y={rowsY[1] + 6} s={w(0, 'three-ones')} style={{ color: RED }}>left out: three 1s</At>
        <Strike x={215} y={rowsY[2] + 36} w={600} start={w(0, 'three-twos')} />
        <At x={860} y={rowsY[2] + 6} s={w(0, 'three-twos')} style={{ color: RED }}>left out: three 2s</At>
        <EqSplit x={230} y={680} size={72} parts={[[T`27 + 9`, w(0, 'dropped') + 20], [T`= 36`, w(0, 'mixes')]]} />
      </Win>
      {/* B: dropped the 3 sets 2 5 8 + a multiple of 3 */}
      <TrapChip s={w(1, 'thirty-nine')} e={ends[1]} letter="B" v="39" />
      <Win from={w(1, 'leaves out')} to={ends[1]}>
        <EqSplit x={230} y={320} size={84} parts={[[T`42 -`, w(1, 'leaves out')], [T`3`, w(1, 'three sets')], [T`= 39`, w(1, 'sets')]]} />
        {[2, 5, 8].map((d, i) => <Tile key={d} d={d} x={230 + i * 130} y={490} col={AMB} start={w(1, 'all') + i * 8} />)}
        <At x={650} y={505} s={w(1, 'and a')} style={{ fontSize: 64, fontWeight: 900 }}>+</At>
        <At x={730} y={510} s={w(1, 'multiple')} style={{ color: TEAL }}>one of 3 6 9</At>
        <At x={230} y={640} s={w(1, 'three sets')} style={{ color: RED }}>these 3 sets are left out</At>
      </Win>
      {/* D: any fourth digit */}
      <TrapChip s={w(2, 'forty-five')} e={ends[2]} letter="D" v="45" />
      <Win from={w(2, 'one')} to={ends[2]}>
        {[1, 4, 7].map((d, i) => <Tile key={d} d={d} x={230 + i * 130} y={380} col={VIO} start={w(2, ['one', 'four', 'seven'][i])} />)}
        <At x={650} y={400} s={w(2, 'take')} style={{ fontSize: 64, fontWeight: 900 }}>+</At>
        <Tile d="?" x={730} y={380} col={null} dashed start={w(2, 'any')} />
        <At x={880} y={400} s={w(2, 'fourth')} style={{ color: C.ink }}>any fourth digit</At>
      </Win>
      {/* L3: 12 then 14 */}
      <Win from={starts[3]} to={ends[3]}>
        <EqSplit x={230} y={190} size={84} parts={[[T`1 + 4`, starts[3]], [T`+ 7`, w(3, 'seven')], [T`= 12`, w(3, 'twelve')]]} />
        <EqSplit x={230} y={330} size={84} parts={[[T`1 + 4 + 7`, w(3, 'add')], [T`+ 2`, w(3, 'two')], [T`= 14`, w(3, 'fourteen')]]} />
        <At x={1050} y={320} s={w(3, 'fourteen') + 10} style={{ fontSize: 96, fontWeight: 900, color: RED }}>✗</At>
        <At x={230} y={480} s={w(3, 'fourteen') + 14} style={{ color: RED }}>3 bad sets sneak in → 45</At>
      </Win>
      {/* E: every climbing number */}
      <TrapChip s={w(4, 'one hundred')} letter="E" v="126" />
      <At x={230} y={330} s={w(4, 'counts')} style={{ fontSize: 72, fontWeight: 900 }}>126 = every climbing number</At>
      <Chip x={230} y={470} start={w(4, 'skips')} color={VIO} soft size={64}>test for 3</Chip>
      <Strike x={215} y={505} w={300} start={w(4, 'test')} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  return (
    <>
      <Chip x={60} y={175} start={0} color={C.primary} size={56}>Your turn!</Chip>
      <Lock cx={1300} top={60} scale={0.55} n={3} signsAt={w(0, 'your turn')} />
      <QCard x={60} y={380} w={1800} sz={56} three m1={w(0, 'strictly')} m2={w(0, 'multiples')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={C.primary} size={52}>Your turn!</Chip>
    <QCard x={60} y={250} w={1240} sz={52} three />
    <Lock cx={620} top={540} scale={0.52} n={3} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const BY = 190;
  const sets = [[3, 6, 9], [1, 4, 7], [2, 5, 8]];
  const st = [sq(scene, 0, 'three six nine'), sq(scene, 0, 'one four seven', 'six nine'), sq(scene, 0, 'two five eight', 'four seven')];
  const clearSets = w(2, 'twenty-seven');
  const fadeBuckets = L4 - 6;
  const sumX = 100;
  const ring: [number, number] = [1300, 440];
  const stepAt = [w(4, 'push'), w(4, 'up'), w(4, 'three', 0, 0, 1)];
  const shift = stepAt.reduce((acc, s0) => acc + ease(f, s0, 16), 0);
  const one = w(1, 'one from');
  const fac = sq(scene, 1, 'three three three');
  return (
    <>
      <Win from={0} to={fadeBuckets}>
        {[0, 1, 2].map((g) => (
          <Bucket key={g} g={g} y={BY} start={0} hot={[[st[g][0], st[g][2] + 36], [one, one + 40]]} />
        ))}
        {[0, 1, 2].map((g) => sets[g].map((d, k) => <Tile key={`b${g}${k}`} d={d} x={tileIn(g, k, BY)[0]} y={tileIn(g, k, BY)[1]} col={GC[g]} start={0} />))}
        <Win from={0} to={clearSets}>
          {sets.map((g, gi) => (
            <Fragment key={gi}>
              {g.map((d, k) => <Fly key={d} d={d} a={tileIn(gi, k, BY)} b={[BX[gi] + 95 + k * 100, 610]} start={st[gi][k]} sz={90} arc={40} colored />)}
              <At x={BX[gi] + 240} y={712} center s={st[gi][2] + 14} style={{ fontSize: 48, color: GC[gi] }}>{['0 + 0 + 0 = 0', '1 + 1 + 1 = 3', '2 + 2 + 2 = 6'][gi]}</At>
            </Fragment>
          ))}
        </Win>
        {[0, 1, 2].map((g) => (
          <At key={g} x={BX[g] + 240} y={452} center s={fac[g]} style={{ fontSize: 76, fontWeight: 900, color: GC[g] }}>3</At>
        ))}
        <At x={BX[0] + 496} y={462} s={fac[1] - 8} style={{ fontSize: 64, fontWeight: 900 }}>×</At>
        <At x={BX[1] + 496} y={462} s={fac[2] - 8} style={{ fontSize: 64, fontWeight: 900 }}>×</At>
        <At x={1570} y={452} s={w(1, 'twenty-seven')} style={{ fontSize: 76, fontWeight: 900, color: OK }}>= 27</At>
        <At x={960} y={545} center s={w(1, 'works too')} e={L2} style={{ fontSize: 52, color: C.muted }}>remainders 0 + 1 + 2 = 3</At>
        <At x={960} y={545} center s={w(2, 'any other')} e={clearSets} style={{ fontSize: 56, color: RED }}>any other mix fails</At>
      </Win>
      <EqSplit x={sumX} y={620} size={84} parts={[[T`27`, clearSets], [T`+ 3 =`, w(2, 'plus three', 1)]]} />
      <At x={sumX + 20} y={735} s={w(2, 'plus three', 1)} style={{ fontSize: 48, color: C.muted }}>the 3 same-group sets</At>
      <AnswerBox x={sumX + 450} y={620} w={170} showAt={w(2, 'the answer')} fillAt={L3} value="30" />
      <Confetti x={sumX + 535} y={680} start={L3} seed={7} />
      <Chime start={L3} />
      <RingTiles cx={ring[0]} cy={ring[1]} R={190} sz={96} shift={shift} starts={Array.from({ length: 9 }, (_, i) => L4 + i * 3)} />
      <At x={ring[0]} y={700} center s={w(4, 'right back')} style={{ fontSize: 60, fontWeight: 900, color: VIO }}>+3 → no change</At>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  return (
    <>
      <Lock cx={540} top={190} scale={0.85} signsAt={-999} />
      <Chip x={540} y={700} center start={w(0, 'forty-two')} color={OK} size={60}>42 possible codes</Chip>
      <Chip x={1010} y={230} start={w(0, 'sort')} color={VIO} soft size={52}>Key idea</Chip>
      <At x={1010} y={320} s={w(0, 'sort')} style={{ whiteSpace: 'normal', width: 830, fontSize: 60, fontWeight: 900, lineHeight: 1.3 }}>
        Sort digits by remainder, <span style={{ color: OK }}>then count the mixes that work.</span>
      </At>
      <SignOff start={at(scene, 1, 0.1)} text="Try the bump trick on five climbing digits tonight!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sets': Sets,
  'sol1-groups': Groups,
  'sol1-mixes': Mixes,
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): Grant's padlock with a "? < ? < ? < ?" window and a "÷ 3" note. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Narrow It', <span key="u" style={{ color: RED }}>Down?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 560 }}>
      <Lock cx={340} top={40} scale={0.74} />
      <div style={{ position: 'absolute', left: 400, top: 400, width: 240, height: 150, borderRadius: 12, background: '#ffe27a', color: '#4a3b00', fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'rotate(-7deg)', boxShadow: '0 10px 24px rgba(60,50,0,0.3)' }}>÷ 3</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
