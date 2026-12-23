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

export const SLUG = '2026-12-21-palindromes-by-nine';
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
const GT = 'rgba(12, 194, 129, 0.16)';
const VT = 'rgba(123, 97, 255, 0.16)';
const AT = 'rgba(245, 159, 10, 0.20)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
const mkw = (s: Scene) => (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(s, i, p, sk, off, nth);

const W = (t: string) => <span>{t}</span>;
const col = (c: string, t: string) => <span style={{ color: c }}>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p}) rotate(${rot}deg)`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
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

/** "÷ 9 ✓" pill: green check = divides. */
const DivChip: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; center?: boolean }> = ({ x, y, start, end, size = 56, center }) => (
  <Chip x={x} y={y} start={start} end={end} color={OK} soft size={size} center={center}>÷ 9 ✓</Chip>
);

// ---------- the palindrome tiles: x y z y x ----------
const TILE_W = 140, TILE_H = 170, GAP = 10;
const ROLE = [
  { bg: GT, bd: GRN },
  { bg: VT, bd: VIO },
  { bg: AT, bd: AMB },
  { bg: VT, bd: VIO },
  { bg: GT, bd: GRN },
];
type Seq = [number, string[]][];
const LET = ['x', 'y', 'z', 'y', 'x'];
const isLetter = (t: string) => /^[xyz?]$/.test(t);
const Strip: React.FC<{ seq: Seq; cx: number; y: number; scale?: number; start?: number; end?: number; hot?: [number, number][]; dim?: number[]; arcs?: number; roles?: number }> = ({
  seq, cx, y, scale = 1, start = 0, end = INF, hot = [], dim = [], arcs = INF, roles = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const W5 = 5 * TILE_W + 4 * GAP;
  let k = 0;
  for (let j = 0; j < seq.length; j++) if (seq[j][0] <= f) k = j;
  const cur = seq[k][1];
  const prev = k > 0 ? seq[k - 1][1] : cur;
  const chg = seq[k][0];
  const ap = ease(f, arcs, 24);
  const mid = (i: number) => i * (TILE_W + GAP) + TILE_W / 2;
  return (
    <div style={{ position: 'absolute', left: cx - (W5 * scale) / 2, top: y, width: W5, height: TILE_H, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <svg width={W5} height={120} style={{ position: 'absolute', left: 0, top: -112, overflow: 'visible' }} viewBox={`0 0 ${W5} 120`}>
        {[[0, 4, 14], [1, 3, 62]].map(([a, b, top]) => (
          <path key={a} d={`M ${mid(a)} 108 C ${mid(a)} ${top} ${mid(b)} ${top} ${mid(b)} 108`} pathLength={1} fill="none" stroke={ROLE[a].bd} strokeWidth={9} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ap} opacity={ap > 0 ? 1 : 0} />
        ))}
      </svg>
      <div style={{ display: 'flex', gap: GAP }}>
        {cur.map((t, i) => {
          const changed = prev[i] !== t && t !== '';
          const sc = changed && f - chg < 14 ? 1 + 0.14 * Math.sin((Math.PI * (f - chg)) / 14) : 1;
          const role = roles <= f;
          const blank = t === '';
          const h = hot.find(([q, s]) => q === i && f >= s && f < s + 20);
          const dm = dim.includes(i);
          const r = ROLE[i];
          return (
            <div key={i} style={{ width: TILE_W, height: TILE_H, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900, transform: `scale(${sc})`, opacity: dm ? 0.4 : 1,
              background: blank ? '#fff' : role ? r.bg : NEU, color: isLetter(t) ? VIO : C.ink, fontStyle: isLetter(t) ? 'italic' : 'normal',
              border: `6px ${blank ? 'dashed' : 'solid'} ${h ? AMB : role ? r.bd : '#cfd4e2'}`, boxShadow: h ? `0 0 26px ${AMB}` : 'none' }}>
              {t}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const CHOICES = ['90', '99', '100', '110', '900'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; children: React.ReactNode }> = ({ x = 60, y = 150, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const ChoiceRow: React.FC<{ x: number; y: number; size: number; center?: boolean; pulses?: number[]; greenAt?: number; red?: Record<number, number>; start?: number; end?: number; gap?: number }> = ({
  x, y, size, center = false, pulses = [], greenAt = INF, red = {}, start = 0, end = INF, gap = 22,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, ...(center ? { opacity: (1 - ease(f, end - 7, 7)) * ease(f, start, 8) } : { ...fadeUp(f, start, 8), opacity: (1 - ease(f, end - 7, 7)) * ease(f, start, 8) }) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const rd = red[i] !== undefined && f >= red[i];
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : rd ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
            {rd && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-3deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the top-up gauge ----------
const GB = 830, GT0 = 230, GU = (GB - GT0) / 36; // bottom, top, px per unit
const GX = 1380, GW = 110; // bar left / width
const gy = (v: number) => GB - v * GU;
type GPhase = {
  from: number; g?: number; gAt?: number; a?: number; aAt?: number;
  ticks?: [number, number, string?][]; // [value, frame the label shows, label override]
  flash?: [number, number][]; dots?: [number, number][]; labs?: [string, string, number, number][]; // [text, color, value, frame]
};
const Gauge: React.FC<{ phases: GPhase[]; start: number; end?: number }> = ({ phases, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let k = 0;
  phases.forEach((p, i) => { if (p.from <= f) k = i; });
  const P = phases[k];
  const g = (P.g ?? 0) * ease(f, P.gAt ?? 0, 18);
  const a = (P.a ?? 0) * ease(f, P.aAt ?? 0, 16);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: GX, top: GT0, width: GW, height: GB - GT0, borderRadius: 18, background: '#fff', border: `5px solid ${C.line}`, boxSizing: 'border-box' }} />
      {[9, 18, 27, 36].map((v) => {
        const fl = (P.flash ?? []).find(([q, s]) => q === v && f >= s && f < s + 26);
        return <div key={v} style={{ position: 'absolute', left: GX - 24, top: gy(v) - 3, width: GW + 48, height: fl ? 10 : 6, borderRadius: 4, background: fl ? AMB : MET, boxShadow: fl ? `0 0 22px ${AMB}` : 'none' }} />;
      })}
      <div style={{ position: 'absolute', left: GX + 5, top: gy(g), width: GW - 10, height: g * GU, background: GRN, borderRadius: '0 0 12px 12px' }} />
      <div style={{ position: 'absolute', left: GX + 5, top: gy(g + a), width: GW - 10, height: a * GU, background: AMB }} />
      {(P.dots ?? []).map(([v, s], i) => f >= s && (
        <div key={i} style={{ position: 'absolute', left: GX + GW / 2 - 22, top: gy(v) - 22, width: 44, height: 44, borderRadius: '50%', background: AMB, transform: `scale(${pop(f, s)})`, border: '5px solid #fff', boxSizing: 'border-box' }} />
      ))}
      {(P.ticks ?? []).map(([v, s, lab]) => (
        <div key={v} style={{ position: 'absolute', left: GX + GW + (lab ? 38 : 22), top: gy(v) - 32, fontSize: lab ? 48 : 52, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', opacity: ease(f, s, 8) }}>{lab ?? v}</div>
      ))}
      {(P.labs ?? []).map(([t, c, v, s], i) => (
        <div key={i} style={{ position: 'absolute', right: 1920 - (GX - 26), top: gy(v) - 30, fontSize: 48, fontWeight: 900, color: c, whiteSpace: 'nowrap', opacity: ease(f, s, 8) }}>{t}</div>
      ))}
    </div>
  );
};

// ---------- number line (even ticks) ----------
const NumLine: React.FC<{ x0: number; x1: number; y: number; lo: number; hi: number; start: number; ends: [number, number]; marks?: [number, number, string][]; end?: number }> = ({ x0, x1, y, lo, hi, start, ends, marks = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const p = ease(f, start, 22);
  const n = (hi - lo) / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: n + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: px(lo + 2 * k) - 2, top: y - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: px(lo + 2 * k) - x0 <= (x1 - x0) * p ? 1 : 0 }} />
      ))}
      {[lo, hi].map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, ends[i], 8) }}>{v}</div>
      ))}
      {marks.map(([v, s, c]) => (
        <div key={v}>
          <div style={{ position: 'absolute', left: px(v) - 19, top: y - 19, width: 38, height: 38, borderRadius: '50%', background: c, transform: `scale(${pop(f, s)})`, boxShadow: `0 4px 14px ${c}` }} />
          {v !== lo && v !== hi && <div style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: c, opacity: ease(f, s, 8) }}>{v}</div>}
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const d = sq(scene, 0, 'two five four five two', 'reads');
  const nine = w(0, 'nine');
  const seq: Seq = [[0, ['', '', '', '', '']], [d[0], ['2', '', '', '', '']], [d[1], ['2', '5', '', '', '']], [d[2], ['2', '5', '4', '', '']], [d[3], ['2', '5', '4', '5', '']], [d[4], ['2', '5', '4', '5', '2']]];
  return (
    <>
      {/* odometer window */}
      <div style={{ position: 'absolute', left: 520, top: 170, width: 880, height: 600, boxSizing: 'border-box', borderRadius: 28, background: '#2b2f3a', border: '8px solid #1b1e26', opacity: ease(f, 0, 10), boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }} />
      <div style={{ position: 'absolute', left: 564, top: 200, background: '#fff', border: '5px solid #aab4cf', borderRadius: 12, padding: '4px 24px', fontSize: 52, fontWeight: 900, letterSpacing: 4, opacity: ease(f, 0, 10) }}>PEARL'S CAR</div>
      <Strip seq={seq} cx={960} y={380} arcs={d[4] + 4} roles={INF} />
      <DivChip x={1440} y={410} start={nine} size={84} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const k = ease(f, 0, 26);
  const pulses = [w(3, 'ninety'), w(3, 'ninety-nine'), w(3, 'hundred'), w(3, 'one hundred ten', 2), w(3, 'nine hundred', 1)];
  const seq: Seq = [[0, ['2', '5', '4', '5', '2']]];
  return (
    <>
      <Strip seq={seq} cx={960} y={380 - 230 * k} scale={1 - 0.5 * k} arcs={0} roles={INF} />
      <QCard x={110} y={300} w={1700} sz={58}>
        How many five-digit numbers {mk(w(2, 'read the same'), 'read the same forwards and backwards')} and are {mk(w(2, 'divisible by'), 'divisible by 9')}?
      </QCard>
      <ChoiceRow x={960} y={560} center size={64} pulses={pulses} gap={26} />
      <Chip x={960} y={730} center start={w(1, 'amc')} color={VIO} soft size={52}>AMC 8-style</Chip>
    </>
  );
};

// ---------- asked ----------
const ZeroDrop: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 62) return null;
  const drop = ease(f, start, 12);
  const shake = t > 12 && t < 34 ? Math.sin(t * 1.4) * 14 : 0;
  const out = ease(f, start + 36, 18);
  const red = t > 12;
  return (
    <div style={{ position: 'absolute', left: x - 52 + shake, top: y - 140 + drop * 140 + out * 290, width: 104, height: 104, borderRadius: '50%', boxSizing: 'border-box', background: '#fff', border: `7px solid ${red ? RED : MET}`, color: red ? RED : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, opacity: ease(f, start - 4, 4) * (1 - out) }}>
      0
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const xs = sq(scene, 0, 'x y z y x', 'looks');
  const seq: Seq = [[0, ['2', '5', '4', '5', '2']]];
  XS_SEQ.forEach((_, i) => seq.push([xs[i], ['2', '5', '4', '5', '2'].map((t, j) => (j <= i ? LET[j] : t))]));
  const tx = 960 - (740 * 0.8) / 2 + 70 * 0.8; // centre of tile 0
  return (
    <>
      <Strip seq={seq} cx={960} y={170} scale={0.8} arcs={w(0, 'palindromes', 0, 16)} roles={xs[0]} />
      <Label x={960} y={340} center start={w(0, 'palindromes')} end={L2} size={84} weight={900} color={VIO}>palindrome</Label>
      <Win from={L2} to={L3}>
        <ZeroDrop x={tx} y={238} start={w(1, 'zero')} />
        <Label x={960} y={330} center start={w(1, 'zero', 0, 26)} size={64} weight={900} color={RED}>first digit ≠ 0</Label>
        <Label x={960} y={430} center start={w(1, 'zero', 0, 12)} size={110} weight={900}>0 _ _ _ 0</Label>
        <Strike x={620} y={488} w={680} start={w(1, 'shrink')} />
        <Chip x={960} y={620} center start={w(1, 'four digits')} color={GRN} soft size={56}>needs 5 digits</Chip>
      </Win>
      <Win from={L3}>
        <Chip x={960} y={330} center start={w(2, 'test')} color={GRN} soft size={58}>Test for 9: add the digits</Chip>
        <EqSplit x={960} y={470} center parts={[[T`2 + 5 + 4 + 5 + 2 =`, w(2, 'pearl\'s')], [T`18`, w(2, 'eighteen')]]} size={76} />
        <EqSplit x={960} y={620} center parts={[[T`18`, w(2, 'a multiple')], [W('is a multiple of'), w(2, 'multiple')], [T`9 \;\checkmark`, w(2, 'of nine')]]} size={68} lastColor={OK} />
      </Win>
    </>
  );
};
const XS_SEQ = [0, 1, 2, 3, 4];

// ---------- pause cards ----------
const PauseQ: React.FC = () => (
  <QCard x={60} y={160} w={1290} sz={52}>
    How many five-digit numbers read the same forwards and backwards and are divisible by 9?
  </QCard>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <PauseQ />
    <ChoiceRow x={60} y={450} size={52} gap={16} />
    <Strip seq={[[0, LET]]} cx={700} y={640} scale={0.7} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: top up ----------
const TOPX = 420;
const Topup: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const d4 = sq(scene, 3, 'one two three two one', 'middle is three');
  const seq: Seq = [
    [0, LET],
    [w(3, 'try one', 1), ['1', 'y', 'z', 'y', '1']],
    [w(3, 'and two', 1), ['1', '2', 'z', '2', '1']],
    [w(3, 'middle is three', 2), ['1', '2', '3', '2', '1']],
    [L5, LET],
    [w(4, 'try three', 1), ['3', 'y', 'z', 'y', '3']],
    [w(4, 'and seven', 1), ['3', '7', 'z', '7', '3']],
    [w(4, 'a seven', 1), ['3', '7', '7', '7', '3']],
    [L6 + 60, LET],
  ];
  const hot: [number, number][] = [[0, w(0, 'x')], [1, w(0, 'y')], [2, w(0, 'z')], [3, w(0, 'y', 0, 0, 1)], [4, w(0, 'x', 0, 0, 1)]];
  const hot4: [number, number][] = d4.map((s, i) => [i, s]);
  const phases: GPhase[] = [
    { from: L3, g: 13, gAt: w(2, 'tops'), a: 5, aAt: w(2, 'up to'), flash: [[18, w(2, 'multiple of nine')]], ticks: [[18, w(2, 'multiple of nine'), 'multiple of 9']],
      labs: [['outer sum', GRN, 6.5, w(2, 'outer sum')], ['middle digit', AMB, 15.5, w(2, 'up to')]] },
    { from: L4, g: 6, gAt: w(3, 'six'), a: 3, aAt: w(3, 'middle is', 1), ticks: [[9, w(3, 'middle is three', 2)]] },
    { from: L5, g: 20, gAt: w(4, 'twenty'), a: 7, aAt: w(4, 'top up'), ticks: [[27, w(4, 'twenty-seven')]] },
  ];
  return (
    <>
      <Strip seq={seq} cx={TOPX} y={150} scale={0.7} hot={[...hot, ...hot4]} />
      {/* L1, L2: the sum in letters */}
      <EqSplit x={100} y={330} end={L4} parts={[[T`x`, w(0, 'x')], [T`+ y`, w(0, 'y')], [T`+ z`, w(0, 'z')], [T`+ y`, w(0, 'y', 0, 0, 1)], [T`+ x`, w(0, 'x', 0, 0, 1)], [T`= 2x`, w(0, 'two x')], [T`+ 2y`, w(0, 'plus two y')], [T`+ z`, w(0, 'plus z')]]} />
      {/* L2: bracket on the four outer tiles + the outer sum */}
      <Win from={L2} to={L4}>
        <div style={{ position: 'absolute', left: 161, top: 284, width: 203, height: 14, borderRadius: 7, background: GRN }} />
        <div style={{ position: 'absolute', left: 476, top: 284, width: 203, height: 14, borderRadius: 7, background: GRN }} />
      </Win>
      <EqSplit x={100} y={430} end={L4} parts={[[T`2x`, w(1, 'two x')], [T`+ 2y`, w(1, 'plus two y')]]} />
      <Chip x={560} y={436} start={w(1, 'outer sum')} end={L4} color={GRN} size={52}>outer sum</Chip>
      <Gauge phases={phases} start={L3} end={L6 + 60} />
      {/* L4 */}
      <Win from={L4} to={L5}>
        <EqSplit x={100} y={330} parts={[[col(GRN, 'outer sum'), w(3, 'outer sum')], [T`6`, w(3, 'six')]]} />
        <EqSplit x={100} y={430} parts={[[col(AMB, 'top-up'), w(3, 'middle is', 1)], [T`+ 3`, w(3, 'middle is three', 2)]]} />
      </Win>
      {/* L5 */}
      <Win from={L5} to={L6 + 60}>
        <EqSplit x={100} y={330} parts={[[col(GRN, 'outer sum'), w(4, 'outer sum')], [T`20`, w(4, 'twenty')]]} />
        <EqSplit x={100} y={430} parts={[[col(AMB, 'top-up'), w(4, 'top up')], [T`+ 7`, w(4, 'a seven', 1)]]} />
      </Win>
      {/* L6 */}
      <Win from={L6}>
        <EqSplit x={100} y={560} parts={[[col(AMB, 'top-up:'), w(5, 'top-up')], [T`0`, w(5, 'zero')], [W('to'), w(5, 'to')], [T`8`, w(5, 'eight')]]} />
        <EqSplit x={100} y={670} parts={[[W('→ exactly'), w(5, 'exactly')], [T`1`, w(5, 'one')], [W('middle digit'), w(5, 'middle')]]} />
      </Win>
    </>
  );
};

// ---------- solution 1: the bonus ----------
const Bonus: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const e18 = w(0, 'eighteen');
  const seq: Seq = [
    [0, LET],
    [w(0, 'four'), ['4', 'y', 'z', 'y', '4']],
    [w(0, 'five'), ['4', '5', 'z', '5', '4']],
  ];
  const phases: GPhase[] = [
    { from: 0, g: 18, gAt: e18, flash: [[18, e18 + 14]], ticks: [[18, e18 + 8]] },
    { from: L2, g: 18, gAt: -100, a: 9, aAt: w(1, 'nine') - 6, dots: [[18, w(1, 'zero')]], ticks: [[18, 0], [27, w(1, 'twenty-seven')]] },
  ];
  const s1 = wf(scene, 2, 'zero', 0, 15);
  const s2 = wf(scene, 2, 'five', 0, 26, 3);
  return (
    <>
      <Strip seq={seq} cx={TOPX} y={150} scale={0.7} />
      <Gauge phases={phases} start={0} />
      <EqSplit x={100} y={330} parts={[[col(GRN, 'outer sum'), w(0, 'outer sum')], [T`18`, e18]]} />
      <EqSplit x={100} y={450} parts={[[T`+ 0`, w(1, 'zero')], [T`\to 18`, w(1, 'eighteen')]]} />
      <EqSplit x={100} y={570} parts={[[T`+ 9`, w(1, 'nine')], [T`\to 27`, w(1, 'twenty-seven')]]} />
      <Win from={L3}>
        <Chip x={620} y={330} start={w(2, 'middle')} color={AMB} size={56} rot={-3}>2 middle digits!</Chip>
        <EqSplit x={620} y={450} parts={[[T`45054`, s1]]} size={84} />
        <DivChip x={1000} y={456} start={s1 + 6} size={56} />
        <EqSplit x={620} y={580} parts={[[T`45954`, s2]]} size={84} />
        <DivChip x={1000} y={586} start={s2 + 6} size={56} />
      </Win>
    </>
  );
};

// ---------- solution 1: count the bonus pairs ----------
const GX0 = 250, GY0 = 305, DX = 62, DY = 58;
const dotX = (c: number) => GX0 + c * DX;
const dotY = (r: number) => GY0 + r * DY;
const RX0 = 880; // right zone
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const cell = (r: number, c: number) => {
    const app = c === 0 ? w(0, 'nine', 0, r * 3) : w(0, 'ten', 0, -12 + c * 4);
    // diagonal x + y = 9: row r (first digit r + 1) with column 8 - r
    const dk = 9 - (r + 1);
    const diag = c === dk;
    const lit = diag ? (r === 0 ? w(3, 'eight') : r === 1 ? w(3, 'seven') : r === 8 ? w(3, 'zero') : w(3, 'up to', 0, (r - 2) * 2)) : INF;
    const corner = r === 8 && c === 9;
    return { app, diag, lit, corner };
  };
  const cornerAt = w(4, 'nine', 0, 0, 1);
  const bonusAt = w(5, 'bonus');
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 10; c++) {
      const { app, diag, lit, corner } = cell(r, c);
      if (f < app) continue;
      const isLit = diag && f >= lit;
      const isCorner = corner && f >= cornerAt;
      const glow = (diag || corner) && f >= bonusAt && f < bonusAt + 24 ? Math.sin(((f - bonusAt) / 24) * Math.PI) : 0;
      const colr = isCorner ? AMB : isLit ? VIO : '#c4cbdd';
      const at0 = isCorner ? cornerAt : isLit ? lit : app;
      const sz = 40 * (isLit || isCorner ? 0.9 + 0.35 * Math.max(0, 1 - (f - at0) / 14) : 1) * pop(f, app) + glow * 10;
      cells.push(<div key={`${r}-${c}`} style={{ position: 'absolute', left: dotX(c) - sz / 2, top: dotY(r) - sz / 2, width: sz, height: sz, borderRadius: '50%', background: colr, boxShadow: glow ? `0 0 ${24 * glow}px ${AMB}` : 'none' }} />);
    }
  }
  const rowLab = Array.from({ length: 9 }, (_, r) => (
    <div key={r} style={{ position: 'absolute', left: GX0 - 120, top: dotY(r) - 28, width: 60, textAlign: 'center', fontSize: 50, fontWeight: 900, color: GRN, opacity: ease(f, w(0, 'nine', 0, r * 3), 6) }}>{r + 1}</div>
  ));
  const colLab = Array.from({ length: 10 }, (_, c) => (
    <div key={c} style={{ position: 'absolute', left: dotX(c) - 30, top: GY0 - 92, width: 60, textAlign: 'center', fontSize: 50, fontWeight: 900, color: VIO, opacity: ease(f, c === 0 ? w(0, 'nine', 0, 30) : w(0, 'ten', 0, -12 + c * 4), 6) }}>{c}</div>
  ));
  return (
    <>
      <Strip seq={[[0, LET]]} cx={1400} y={150} scale={0.6} />
      {rowLab}{colLab}{cells}
      {/* L1 */}
      <Win from={0} to={L2}>
        <Label x={RX0} y={310} start={w(0, 'first digit')} size={56} color={GRN}>first digit: 9 choices</Label>
        <Label x={RX0} y={400} start={w(0, 'second')} size={56} color={VIO}>second digit: 10 choices</Label>
      </Win>
      <EqSplit x={RX0} y={560} end={L6} parts={[[T`9 \times 10 =`, w(0, 'that\'s')], [T`90`, w(0, 'ninety')], [W('pairs'), w(0, 'pairs')]]} />
      {/* L2 */}
      <Win from={L2} to={L3}>
        <EqSplit x={RX0} y={310} parts={[[W('each pair:'), w(1, 'each')], [T`1`, w(1, 'one')], [W('middle digit'), w(1, 'middle')]]} />
        <EqSplit x={RX0} y={400} parts={[[T`+ 1`, w(1, 'plus')], [W('bonus'), w(1, 'bonus')], [W('when outer sum'), w(1, 'when')]]} />
        <Label x={RX0} y={480} start={w(1, 'a multiple')} size={56} color={AMB}>is a multiple of 9</Label>
      </Win>
      {/* L3 */}
      <Win from={L3} to={L4}>
        <Label x={RX0} y={310} start={w(2, 'even')} size={56}>outer sum is even</Label>
        <Chip x={RX0} y={400} start={w(2, 'multiples')} color={VIO} soft size={52}>multiples of 9</Chip>
        <NumLine x0={940} x1={1840} y={730} lo={2} hi={36} start={w(2, 'from')} ends={[w(2, 'two'), w(2, 'thirty-six')]}
          marks={[[18, w(2, 'eighteen', 0, -4), AMB], [36, w(2, 'thirty-six', 0, 0, 1), AMB]]} />
      </Win>
      {/* L4 */}
      <Win from={L4} to={L5}>
        <EqSplit x={RX0} y={310} parts={[[T`18`, 0 + L4], [T`\Rightarrow\; x + y = 9`, w(3, 'nine')]]} />
        <EqSplit x={RX0} y={420} size={60} parts={[[T`1 + 8,`, w(3, 'eight')], [T`2 + 7,`, w(3, 'seven')], [T`\ldots,`, w(3, 'up to')], [T`9 + 0`, w(3, 'zero')]]} />
      </Win>
      {/* L5 */}
      <Win from={L5} to={L6}>
        <EqSplit x={RX0} y={310} parts={[[T`36`, L5], [T`\Rightarrow\; x + y = 18`, w(4, 'eighteen')]]} />
        <EqSplit x={RX0} y={420} parts={[[T`9 + 9`, w(4, 'nine', 0, 0, 1)]]} />
      </Win>
      <Chip x={RX0} y={690} start={w(3, 'nine pairs')} end={L7} color={VIO} size={56}>9 pairs</Chip>
      <Chip x={RX0 + 260} y={690} start={w(4, 'one more')} end={L7} color={AMB} size={56}>+ 1 pair</Chip>
      {/* L6, L7 */}
      <Win from={L6}>
        <EqSplit x={RX0} y={310} parts={[[T`10`, w(5, 'ten')], [W('pairs earn a bonus'), w(5, 'pairs')]]} />
        <EqSplit x={RX0} y={420} size={84} parts={[[T`90`, w(5, 'ninety')], [T`+ 10`, w(5, 'plus', 0, 0, 0)], [T`= 100`, L7]]} />
        <Chip x={RX0} y={545} start={w(5, 'bonus', 0, 0, 1)} color={AMB} soft size={52}>10 bonus</Chip>
      </Win>
      <ChoiceRow x={RX0 - 10} y={740} size={48} gap={12} start={L7} greenAt={w(6, 'choice c', 1)} />
      <Confetti x={1700} y={600} start={lineEnd(scene, 6)} seed={5} />
      <Badge x={1700} y={600} value="100" start={w(6, 'hundred', 0, 4)} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2 ----------
const LEFT = [2, 4, 6, 8, 1, 3, 5, 7, 0];
const CARDS = [2, 4, 6, 8, 10, 12, 14, 16, 18];
const CX = (k: number) => 133 + k * 188 + 75;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const seq: Seq = [[0, ['?', 'y', 'z', 'y', '?']], [w(4, 'outer digit'), LET]];
  const cardAt = sq(scene, 2, 'two four six eight ten twelve fourteen sixteen eighteen', 'giving');
  const leftAt = sq(scene, 3, 'two four six eight one three five seven zero', 'leftovers');
  const slideAt = w(3, 'each', 0, 0, 1);
  return (
    <>
      <Strip seq={seq} cx={480} y={150} scale={0.7} dim={f < w(4, 'outer digit') ? [0, 4] : []} hot={[[1, w(0, 'inside')], [2, w(0, 'z')], [3, w(0, 'inside')]]} />
      {/* L1 */}
      <Label x={960} y={400} center start={w(0, 'choose')} end={L2} size={72} weight={900} color={VIO}>choose the inside first</Label>
      {/* L2 + persistent */}
      <EqSplit x={900} y={165} end={L5} parts={[[T`10`, w(1, 'ten')], [T`\times 10`, w(1, 'ten', 0, 0, 1)], [T`= 100`, w(1, 'hundred')]]} size={64} lastColor={OK} />
      <Win from={L2} to={L3}>
        <Chip x={140} y={390} start={w(1, 'ten')} color={VIO} soft size={56}>y: 10 choices</Chip>
        <Chip x={140} y={520} start={w(1, 'ten', 0, 0, 1)} color={AMB} soft size={56}>z: 10 choices</Chip>
        <Label x={960} y={400} start={w(1, 'one hundred')} size={60} color={OK}>100 inside pairs</Label>
      </Win>
      {/* L3: the doubled outer digits */}
      <Win from={L3} to={L5}>
        <Label x={133} y={310} start={w(2, 'doubled')} size={60} weight={900} color={GRN}>2x:</Label>
        {CARDS.map((v, k) => f >= cardAt[k] && (
          <div key={k} style={{ position: 'absolute', left: 133 + k * 188, top: 400, width: 150, height: 96, boxSizing: 'border-box', borderRadius: 20, background: GT, border: `5px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, transform: `scale(${pop(f, cardAt[k])})` }}>{v}</div>
        ))}
        {/* L4: divide by 9 -> leftovers, then the sorted row */}
        <Chip x={420} y={298} start={L4} color={AMB} soft size={54}>÷ 9: leftover</Chip>
      </Win>
      <Win from={L4} to={L5 + 75}>
        {LEFT.map((v, k) => {
          if (f < leftAt[k]) return null;
          const p = ease(f, slideAt + k * 2, 18);
          const x = CX(k) + (CX(v) - CX(k)) * p;
          const y = 520 + (668 - 520) * p;
          return <div key={k} style={{ position: 'absolute', left: x - 50, top: y, width: 100, textAlign: 'center', fontSize: 64, fontWeight: 900, color: VIO, transform: `scale(${pop(f, leftAt[k])})` }}>{v}</div>;
        })}
        {LEFT.map((_, v) => f >= slideAt - 4 && (
          <div key={v} style={{ position: 'absolute', left: CX(v) - 65, top: 655, width: 130, height: 90, boxSizing: 'border-box', borderRadius: 20, border: `5px dashed ${MET}`, opacity: ease(f, slideAt - 4, 10) }} />
        ))}
        <Label x={960} y={765} center start={w(3, 'once')} size={56} color={OK}>each leftover exactly once</Label>
      </Win>
      {/* L5 */}
      <Win from={L5} to={L6 + 30}>
        <EqSplit x={140} y={300} parts={[[W('every inside →'), w(4, 'inside')], [W('exactly'), w(4, 'exactly')], [T`1`, w(4, 'one')], [W('outer digit'), w(4, 'outer')]]} />
        <Chip x={140} y={410} start={w(4, 'exceptions', 0, -8)} color={GRN} soft size={56}>no exceptions</Chip>
        <EqSplit x={140} y={520} parts={[[T`10 \times 10 = 100`, w(4, 'inside')]]} lastColor={OK} />
      </Win>
      {/* L6 */}
      <Win from={L6}>
        <Card x={210} y={380} w={1500} h={250} start={w(5, 'one')} color={GRN} />
        <EqSplit x={260} y={420} size={64} parts={[[W('One digit hits every leftover exactly once'), w(5, 'one')]]} />
        <EqSplit x={260} y={520} size={64} parts={[[col(GRN, '→ just multiply'), w(5, 'just')]]} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const N = (i: number) => (i + 1 < scene.lines.length ? at(scene, i + 1) : scene.frames);
  const red: Record<number, number> = { 0: w(0, 'ninety'), 1: w(2, 'ninety-nine'), 3: w(3, 'one hundred ten'), 4: w(4, 'nine hundred') };
  return (
    <>
      <ChoiceRow x={960} y={150} center size={56} gap={20} red={red} />
      {/* A */}
      <Win from={at(scene, 0)} to={N(0) + 30}>
        <Card x={260} y={330} w={1400} h={200} start={w(0, 'every')} />
        <EqSplit x={330} y={380} parts={[[W('every pair →'), w(0, 'every')], [T`1`, w(0, 'just one', 1)], [W('middle digit'), w(0, 'middle')]]} />
      </Win>
      <Win from={at(scene, 1)} to={N(1) + 30}>
        <Label x={960} y={290} center start={w(1, 'misses')} size={60} weight={900} color={RED}>missed!</Label>
        <Chip x={500} y={420} start={w(1, 'four')} color={C.ink} soft size={72}>4 5</Chip>
        <EqSplit x={800} y={410} size={76} parts={[[T`45054`, w(1, 'zero')]]} />
        <EqSplit x={800} y={540} size={76} parts={[[T`45954`, w(1, 'nine')]]} />
        <Label x={1280} y={420} start={w(1, 'both')} size={56} color={RED}>0 and 9</Label>
      </Win>
      {/* B */}
      <Win from={at(scene, 2)} to={N(2) + 40}>
        <Card x={260} y={330} w={1400} h={330} start={w(2, 'nine pairs')} />
        <EqSplit x={330} y={370} parts={[[T`90`, w(2, 'found')], [T`+ 9`, w(2, 'nine pairs')], [T`= 99`, w(2, 'pairs', 0, 6)]]} />
        <Label x={330} y={500} start={w(2, 'but not')} size={56} color={RED}>missed</Label>
        <EqSplit x={560} y={490} parts={[[T`9`, w(2, 'nine', 0, 0, 2)], [T`+ 9`, w(2, 'nine', 0, 0, 3)]]} color={RED} />
      </Win>
      {/* D */}
      <Win from={at(scene, 3)} to={N(3) + 50}>
        <Card x={260} y={330} w={1400} h={330} start={w(3, 'each')} />
        <EqSplit x={330} y={370} parts={[[T`2`, w(3, 'two')], [W('extra per bonus pair'), w(3, 'extra')]]} />
        <EqSplit x={330} y={500} parts={[[T`90`, w(3, 'ninety')], [T`+ 20`, w(3, 'plus')], [T`= 110`, w(3, 'twenty', 0, 8)]]} />
      </Win>
      {/* E */}
      <Win from={at(scene, 4)} to={N(4) + 30}>
        <Card x={260} y={330} w={1400} h={480} start={w(4, 'every')} />
        <EqSplit x={330} y={370} parts={[[T`9 \times 10 \times 10`, w(4, 'every')]]} />
        <EqSplit x={330} y={490} parts={[[T`900`, w(4, 'palindrome')]]} />
        <Label x={330} y={620} start={w(4, 'palindrome')} size={56} color={RED}>every palindrome counted</Label>
        <Label x={330} y={690} start={w(4, 'no')} size={56} color={RED}>no ÷ 9 test</Label>
      </Win>
      {/* habit */}
      <Win from={at(scene, 5)}>
        <Card x={260} y={330} w={1400} h={300} start={w(5, 'tops')} color={GRN} />
        <EqSplit x={330} y={380} size={66} parts={[[W('Topping up a total?'), w(5, 'tops')]]} />
        <EqSplit x={330} y={490} size={66} parts={[[col(GRN, 'Check if a second digit fits.'), w(5, 'check')]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF }) => (
  <QCard x={x} y={y} w={w} sz={sz}>
    How many five-digit palindromes {mk(m1, 'start with 5')} and are {mk(m2, 'divisible by 9')}?
  </QCard>
);
const Variant: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const seq: Seq = [[0, ['', '', '', '', '']], [w(0, 'palindromes'), LET], [w(0, 'with five', 1), ['5', 'y', 'z', 'y', '5']]];
  return (
    <>
      <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VQ x={110} y={280} w={1700} sz={58} m1={w(0, 'start with')} m2={w(0, 'divisible by')} />
      <Strip seq={seq} cx={960} y={560} scale={0.9} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VQ x={60} y={280} w={1290} sz={52} />
    <Strip seq={[[0, ['5', 'y', 'z', 'y', '5']]]} cx={700} y={580} scale={0.8} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const m1 = w(3, 'zero'), m2 = w(3, 'nine');
  const n1 = w(3, 'five', 0, 10, 1);
  const n2 = w(3, 'five', 0, 2, 3);
  const seq: Seq = [
    [0, ['5', 'y', 'z', 'y', '5']],
    [w(2, 'is four'), ['5', '4', 'z', '4', '5']],
    [m1, ['5', '4', '0', '4', '5']],
    [m2, ['5', '4', '9', '4', '5']],
  ];
  return (
    <>
      <Strip seq={seq} cx={1400} y={150} scale={0.6} />
      {/* L1 */}
      <Win from={0} to={L3}>
        <EqSplit x={100} y={300} parts={[[T`5 + 5 =`, w(0, 'ten')], [T`10`, w(0, 'ten')]]} />
        <EqSplit x={100} y={410} parts={[[col(GRN, 'outer sum ='), w(0, 'outer')], [T`10`, w(0, 'ten')], [T`+ 2y`, w(0, 'two')]]} />
      </Win>
      {/* L2 */}
      <Win from={L2} to={L4}>
        <EqSplit x={100} y={560} parts={[[T`1`, w(1, 'one')], [W('middle digit for each y:'), w(1, 'middle')], [T`10`, w(1, 'ten')], [W('choices'), w(1, 'choices')]]} />
      </Win>
      {/* L3 */}
      <Win from={L3} to={L4}>
        <EqSplit x={100} y={290} parts={[[T`10 + 2y`, w(2, 'ten')]]} />
        <Chip x={560} y={296} start={w(2, 'even')} color={GRN} soft size={52}>always even</Chip>
        <NumLine x0={160} x1={1560} y={440} lo={10} hi={28} start={w(2, 'from')} ends={[w(2, 'ten', 0, 0, 1), w(2, 'twenty-eight')]} end={L4}
          marks={[[18, w(2, 'eighteen'), OK]]} />
      </Win>
      <Win from={L3} to={L5}>
        <EqSplit x={100} y={690} parts={[[T`10 + 2 \times 4 =`, w(2, 'is four', 0, -8)], [T`18`, w(2, 'is four', 1)]]} />
        <Chip x={900} y={696} start={w(2, 'is four', 1)} color={GRN} size={56}>y = 4</Chip>
      </Win>
      {/* L4 */}
      <Win from={L4}>
        <Label x={100} y={300} start={w(3, 'middle')} size={56}>middle digit:</Label>
        <Chip x={560} y={296} start={m1} color={AMB} size={56}>0</Chip>
        <Chip x={680} y={296} start={m2} color={AMB} size={56}>9</Chip>
        <EqSplit x={1000} y={330} parts={[[T`54045`, n1]]} size={84} />
        <DivChip x={1480} y={336} start={n1 + 8} size={56} />
        <EqSplit x={1000} y={450} parts={[[T`54945`, n2]]} size={84} />
        <DivChip x={1480} y={456} start={n2 + 8} size={56} />
      </Win>
      {/* L5, L6 */}
      <Win from={L5}>
        <EqSplit x={100} y={560} size={84} parts={[[T`10`, w(4, 'ten')], [T`+ 1`, w(4, 'one')], [T`= 11`, L6]]} lastColor={OK} />
        <Chip x={100} y={690} start={w(4, 'bonus')} color={AMB} soft size={54}>1 bonus</Chip>
      </Win>
      <Confetti x={1600} y={700} start={end} seed={11} />
      <Badge x={1600} y={700} value="11" start={w(5, 'eleven', 0, 2)} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const seq: Seq = [[0, LET]];
  const phases: GPhase[] = [{ from: 0, g: 18, gAt: -100, dots: [[18, w(1, 'one')]], a: 9, aAt: w(1, 'two') - 10, ticks: [[18, 0], [27, w(1, 'two') - 6]] }];
  return (
    <>
      <Win from={0} to={L3}>
        <Strip seq={seq} cx={960} y={170} scale={0.8} hot={[[0, w(0, 'fix')], [1, w(0, 'fix')], [3, w(0, 'fix')], [4, w(0, 'fix')], [2, w(0, 'one digit')]]} />
        <Chip x={960} y={400} center start={w(0, 'fix')} end={L2} color={GRN} size={64}>Fix the other digits</Chip>
        <EqSplit x={140} y={540} end={L2} parts={[[W('One digit'), w(0, 'one')], [W('tops the total'), w(0, 'top')], [W('up to a multiple of'), w(0, 'up')], [T`9`, w(0, 'nine')]]} size={72} />
        <Label x={760} y={400} start={w(1, 'check')} size={64} color={C.ink}>One choice…</Label>
        <Label x={760} y={500} start={w(1, 'or')} size={64} color={VIO}>or two?</Label>
        <Gauge phases={phases} start={w(1, 'check')} end={L3} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Spot a palindrome? Add up its digits. Talk soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-topup': Topup,
  'sol1-bonus': Bonus,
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): Pearl's odometer number with mirror arcs + a ÷ 9 chip. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same Both', <span key="u" style={{ color: RED }}>Ways?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <svg width={600} height={110} viewBox="0 0 600 110" style={{ marginBottom: -26 }}>
        <path d="M 52 104 C 52 6 548 6 548 104" fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" />
        <path d="M 176 104 C 176 46 424 46 424 104" fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" />
      </svg>
      <div style={{ display: 'flex', gap: 8 }}>
        {['2', '5', '4', '5', '2'].map((t, i) => (
          <div key={i} style={{ width: 112, height: 140, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, background: ROLE[i].bg, border: `6px solid ${ROLE[i].bd}` }}>{t}</div>
        ))}
      </div>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 48px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>÷ 9 ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
