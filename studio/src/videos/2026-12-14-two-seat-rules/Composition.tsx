import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-two-seat-rules';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GREY = '#9aa3ad';
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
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

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
void rc;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks (text) ----------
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

const Mk: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 900 : 600 }}>
      {children}
    </span>
  );
};

// ---------- chairs and people ----------
const CW = 190, CH = 150, GP = 20, STEP = CW + GP, TW = 172, TH = 112;
const x0n = (n: number) => (1920 - (n * CW + (n - 1) * GP)) / 2;
const cxOf = (i: number, n = 6) => x0n(n) + i * STEP + CW / 2;
const colOf = (name: string) => (name === 'Ann' || name === 'Bo' ? GRN : name === 'Cal' || name === 'Dee' ? VIO : GREY);

type Hl = { i: number; start: number; end?: number; color?: string };
const Chairs: React.FC<{ n?: number; y: number; nums?: number; end?: number; hl?: Hl[] }> = ({ n = 6, y, nums = INF, end = INF, hl = [] }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x0n(n) + i * STEP, top: y, width: CW, height: CH, boxSizing: 'border-box', background: '#eef0f3', border: '5px solid #aab2bd', borderBottomWidth: 12, borderRadius: 26 }}>
            <div style={{ position: 'absolute', left: 14, right: 14, top: 8, height: 14, borderRadius: 7, background: '#d4d9e1' }} />
          </div>
          {hl.filter((h) => h.i === i).map((h, k) => {
            const o = ease(f, h.start, 10) * (1 - ease(f, (h.end ?? INF) - 8, 8));
            return o > 0 ? <div key={k} style={{ position: 'absolute', left: x0n(n) + i * STEP - 8, top: y - 8, width: CW + 16, height: CH + 16, boxSizing: 'border-box', border: `9px solid ${h.color ?? VIO}`, borderRadius: 32, background: 'rgba(123,97,255,0.10)', opacity: o }} /> : null;
          })}
          {nums < INF && (
            <div style={{ position: 'absolute', left: x0n(n) + i * STEP, top: y + CH + 6, width: CW, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, nums, 10) }}>{i + 1}</div>
          )}
        </div>
      ))}
    </div>
  );
};

const Tok: React.FC<{ name: string; cx: number; cy: number; start?: number; end?: number; scale?: number; dy?: number; pulse?: number }> = ({ name, cx, cy, start = 0, end = INF, scale = 1, dy = 0, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulse < INF ? 1 + 0.14 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24))) : 1;
  return (
    <div style={{ position: 'absolute', left: cx - TW / 2, top: cy - TH / 2 + dy, width: TW, height: TH, borderRadius: 44, background: colOf(name), color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 5px 14px rgba(30,40,80,0.22)', transform: `scale(${Math.min(1.1, pop(f, start)) * scale * pl})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {name}
    </div>
  );
};

type KF = [number, number][];
/** Position from keyframes: ±1 chair hops tween over 8 frames; bigger moves jump. */
const posAt = (kf: KF, f: number) => {
  let k = -1;
  for (let i = 0; i < kf.length; i++) if (kf[i][0] <= f) k = i;
  if (k < 0) return kf[0][1];
  if (k > 0 && Math.abs(kf[k][1] - kf[k - 1][1]) === 1) return kf[k - 1][1] + (kf[k][1] - kf[k - 1][1]) * ease(f, kf[k][0], 8);
  return kf[k][1];
};

/** Two people that move together, optionally swap seats (hop over each other), joined by a green glue bar or a red dashed ✗ link. */
const Pair: React.FC<{ names: [string, string]; kf: KF; y: number; n?: number; swaps?: number[]; gap?: number; bar?: 'glue' | 'bad' | 'none'; start?: number; end?: number; drop?: boolean; pulse?: number }> = ({
  names, kf, y, n = 6, swaps = [], gap = 1, bar = 'glue', start = 0, end = INF, drop = false, pulse = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pos = posAt(kf, f);
  const cnt = swaps.filter((s) => f >= s).length;
  const last = swaps[cnt - 1];
  const prog = cnt > 0 ? ease(f, last, 10) : 1;
  const prev = cnt > 0 ? (cnt - 1) % 2 : 0;
  const cur = cnt % 2;
  const a = prev + (cur - prev) * prog;
  const bob = Math.sin(Math.PI * prog) * 46 * (cnt > 0 && prog < 1 ? 1 : 0);
  const cy = y + CH / 2 + (drop ? -(1 - ease(f, start, 14)) * 170 : 0);
  const xa = cxOf(pos + a * gap, n);
  const xb = cxOf(pos + (1 - a) * gap, n);
  const xl = cxOf(pos, n);
  const xr = cxOf(pos + gap, n);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {bar === 'glue' && <div style={{ position: 'absolute', left: xl - TW / 2, top: cy + TH / 2 - 6 + (drop ? 0 : 0), width: xr - xl + TW, height: 20, borderRadius: 10, background: GRN, boxShadow: '0 3px 8px rgba(12,194,129,0.4)' }} />}
      {bar === 'bad' && (
        <>
          <div style={{ position: 'absolute', left: xl + TW / 2 - 6, top: cy - 5, width: xr - xl - TW + 12, height: 0, borderTop: `10px dashed ${RED}` }} />
          <div style={{ position: 'absolute', left: (xl + xr) / 2 - 32, top: cy - 32, width: 64, height: 64, borderRadius: '50%', background: RED, color: "#fff", fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✗</div>
        </>
      )}
      <Tok name={names[0]} cx={xa} cy={cy} dy={-bob} start={start} pulse={pulse} />
      <Tok name={names[1]} cx={xb} cy={cy} dy={bob} start={start} pulse={pulse} />
    </div>
  );
};

/** Curved "touching pair" arc over chairs i and i+1. */
const Arc: React.FC<{ i: number; n?: number; y: number; start: number; end?: number; color?: string }> = ({ i, n = 6, y, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = cxOf(i, n), x2 = cxOf(i + 1, n);
  const p = ease(f, start, 14);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d={`M ${x1} ${y - 6} Q ${(x1 + x2) / 2} ${y - 96} ${x2} ${y - 6}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};

/** Bracket under chairs i..j. */
const Brace: React.FC<{ i: number; j: number; y: number; start: number; end?: number; color?: string }> = ({ i, j, y, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = cxOf(i) - CW / 2, x2 = cxOf(j) + CW / 2;
  const p = ease(f, start, 14);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: (1 - ease(f, end - 7, 7)) }}>
      <path d={`M ${x1} ${y} L ${x1} ${y + 22} L ${x1 + (x2 - x1) * p} ${y + 22} L ${x1 + (x2 - x1) * p} ${y}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- cards (Solution 2: pieces in a line) ----------
const PW = 190, PH = 118;
const PC: React.FC<{ name: string; kf: KF; y: number; start: number; end?: number; swaps?: number[]; dx?: number }> = ({ name, kf, y, start, end = INF, swaps = [], dx = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let k = -1;
  for (let i = 0; i < kf.length; i++) if (kf[i][0] <= f) k = i;
  const x = k < 0 ? kf[0][1] : k === 0 ? kf[0][1] : kf[k - 1][1] + (kf[k][1] - kf[k - 1][1]) * ease(f, kf[k][0], 16);
  const cnt = swaps.filter((s) => f >= s).length;
  const prog = cnt > 0 ? ease(f, swaps[cnt - 1], 12) : 1;
  const prev = cnt > 0 ? (cnt - 1) % 2 : 0;
  const cur = cnt % 2;
  const off = (prev + (cur - prev) * prog) * dx;
  const bob = Math.sin(Math.PI * prog) * 40 * (cnt > 0 && prog < 1 ? 1 : 0) * (dx > 0 ? -1 : 1);
  return (
    <div style={{ position: 'absolute', left: x + off - PW / 2, top: y + bob, width: PW, height: PH, borderRadius: 28, background: colOf(name), color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 5px 14px rgba(30,40,80,0.22)', transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {name}
    </div>
  );
};
const Block: React.FC<{ cx: number | KF; y: number; start: number; color: string; end?: number }> = ({ cx, y, start, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let x: number;
  if (typeof cx === 'number') x = cx;
  else {
    let k = -1;
    for (let i = 0; i < cx.length; i++) if (cx[i][0] <= f) k = i;
    x = k <= 0 ? cx[0][1] : cx[k - 1][1] + (cx[k][1] - cx[k - 1][1]) * ease(f, cx[k][0], 16);
  }
  return <div style={{ position: 'absolute', left: x - (2 * PW + 40) / 2, top: y - 14, width: 2 * PW + 40, height: PH + 28, boxSizing: 'border-box', border: `10px solid ${color}`, borderRadius: 40, background: color === GRN ? 'rgba(12,194,129,0.10)' : 'rgba(123,97,255,0.10)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- choices ----------
const CHOICES = ['96', '120', '144', '192', '240'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulse?: number; greenAt?: number; start?: number; end?: number; center?: boolean }> = ({ x, y, size, pulse = INF, greenAt = INF, start = 0, end = INF, center = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const p = pulse < INF ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 28))) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7), ...(center ? { opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) } : fadeUp(f, start, 8)) }}>
      {CHOICES.map((c, i) => {
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.08 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, color: string | undefined, ch: React.ReactNode) => (on >= INF ? <span>{ch}</span> : <Mk on={on} color={color}>{ch}</Mk>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      Six friends sit in a row. {mk(m1, undefined, 'Ann and Bo must sit next to each other')}, but Cal and Dee {mk(m2, 'rgba(239,67,67,0.22)', 'must not')} sit next to each other. How many seatings are possible?
    </div>
  );
};

// ---------- scene-level people sets ----------
const ORDER = ['Dagny', 'Ann', 'Bo', 'Cal', 'Hollis', 'Dee']; // a valid seating, used on the question / pause cards
const Seated: React.FC<{ y: number; start: number; names?: string[]; n?: number; stagger?: number; skipGlue?: boolean; pulseAB?: number }> = ({ y, start, names = ORDER, n = 6, stagger = 5, pulseAB = INF }) => (
  <>
    {names.map((nm, i) => (
      <Tok key={nm} name={nm} cx={cxOf(i, n)} cy={y + CH / 2} start={start + i * stagger} pulse={nm === 'Ann' || nm === 'Bo' ? pulseAB : INF} />
    ))}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 440;
  const bo = wf(scene, 0, 'two hundred forty');
  const ex = wf(scene, 0, 'say');
  const bubble = pop(f, bo);
  return (
    <>
      <Chairs y={y} />
      <Pair names={['Ann', 'Bo']} kf={[[0, 1]]} y={y} />
      <Tok name="Hollis" cx={cxOf(0)} cy={y + CH / 2} start={2} />
      <Tok name="Dagny" cx={cxOf(3)} cy={y + CH / 2} start={6} />
      <Tok name="Cal" cx={cxOf(4)} cy={y + CH / 2} start={10} />
      <Tok name="Dee" cx={cxOf(5)} cy={y + CH / 2} start={14} />
      {f >= bo && (
        <div style={{ position: 'absolute', left: cxOf(2) - 150, top: y - 215, width: 300, height: 130, borderRadius: 40, background: '#fff', border: `6px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${bubble})`, transformOrigin: '50% 100%', boxShadow: '0 6px 24px rgba(30,40,80,0.12)' }}>
          240
          <div style={{ position: 'absolute', left: 120, bottom: -30, width: 0, height: 0, borderLeft: '24px solid transparent', borderRight: '24px solid transparent', borderTop: `30px solid ${GRN}` }} />
        </div>
      )}
      {f >= ex && (
        <div style={{ position: 'absolute', left: (cxOf(4) + cxOf(5)) / 2 - 48, top: y - 78, width: 96, height: 96, borderRadius: '50%', background: RED, color: '#fff', fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, ex)})`, boxShadow: '0 6px 18px rgba(239,67,67,0.45)' }}>✗</div>
      )}
      <Chip x={960} y={700} center start={ex + 10} color={RED} soft size={56}>Cal and Dee touch!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 580;
  const mAB = wf(scene, 1, 'ann and bo');
  const mNot = wf(scene, 2, 'must not');
  const link = wf(scene, 2, 'cal and dee');
  const lx1 = cxOf(3), lx2 = cxOf(5);
  const p = ease(f, link, 16);
  return (
    <>
      <QCard w={1800} sz={50} y={140} m1={mAB} m2={mNot} />
      <ChoiceRow x={960} y={420} size={54} center pulse={wf(scene, 3, 'choices')} />
      <Chairs y={y} />
      <Seated y={y} start={4} pulseAB={mAB + 6} />
      {f >= link && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${lx1} ${y + CH + 8} Q ${(lx1 + lx2) / 2} ${y + CH + 100} ${lx2} ${y + CH + 8}`} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" strokeDasharray="22 16" opacity={p} />
        </svg>
      )}
      {f >= mNot + 6 && (
        <div style={{ position: 'absolute', left: cxOf(4) - 40, top: y + CH + 36, width: 80, height: 80, borderRadius: '50%', background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, mNot + 6)})` }}>✗</div>
      )}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 230;
  const sbs = wf(scene, 0, 'side by side');
  const nob = wf(scene, 0, 'nobody in between');
  const dag = wf(scene, 1, 'dagny');
  const rem = wf(scene, 1, 'hollis');
  const any = wf(scene, 1, 'no rules');
  const goal = wf(scene, 1, 'at all');
  const ex1 = 110, ex2 = 560;
  const box = (x: number, i: number, st: number) => (
    <div key={`${x}${i}`} style={{ position: 'absolute', left: x + i * STEP, top: y, width: CW, height: CH, boxSizing: 'border-box', background: '#eef0f3', border: '5px solid #aab2bd', borderBottomWidth: 12, borderRadius: 26, opacity: ease(f, st, 10) }} />
  );
  return (
    <>
      {[0, 1].map((i) => box(ex1, i, sbs))}
      {[0, 1, 2].map((i) => box(ex2, i, nob))}
      <Tok name="Ann" cx={ex1 + CW / 2} cy={y + CH / 2} start={sbs} />
      <Tok name="Bo" cx={ex1 + CW / 2 + STEP} cy={y + CH / 2} start={sbs + 5} />
      <Tok name="Cal" cx={ex2 + CW / 2} cy={y + CH / 2} start={nob} />
      <Tok name="Dee" cx={ex2 + CW / 2 + 2 * STEP} cy={y + CH / 2} start={nob + 5} />
      <Label x={ex1 + 200} y={y + CH + 30} start={sbs + 14} size={56} color={OK} weight={900}>✓ next to</Label>
      <Label x={ex2 + 300} y={y + CH + 30} start={nob + 14} size={56} color={RED} weight={900}>✗ not next to</Label>
      {/* Dagny and Hollis */}
      <Tok name="Dagny" cx={1400} cy={y + CH / 2} start={dag} />
      <Tok name="Hollis" cx={1640} cy={y + CH / 2} start={rem} />
      {f >= any && [0, 1, 2, 3].map((k) => {
        const a = (k / 4) * Math.PI * 2 + f / 18;
        const r = 130 + 8 * Math.sin(f / 7 + k);
        const op = ease(f, any, 10) * (0.5 + 0.5 * Math.sin(f / 6 + k * 2));
        return <div key={k} style={{ position: 'absolute', left: 1520 + Math.cos(a) * r * 1.5 - 22, top: y + CH / 2 + Math.sin(a) * r * 0.8 - 22, fontSize: 48, color: '#f5b50a', opacity: op }}>✦</div>;
      })}
      <Label x={1520} y={y + CH + 30} start={any} size={56} color={C.muted} weight={900}>sit anywhere</Label>
      <Chip x={960} y={600} center start={goal} color={GRN} size={50}>Count seatings: Ann–Bo together, Cal–Dee apart</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1250} sz={48} y={150} />
    <ChoiceRow x={60} y={490} size={48} />
    <Chairs y={680} end={INF} />
    <Seated y={680} start={0} stagger={0} />
    <Countdown scene={scene} seconds={5} x={1640} y={400} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const CY = 250; // chair row top in the Solution 1 scenes
const TALLY = ['1–2: 6', '2–3: 8', '3–4: 8', '4–5: 8', '5–6: 6'];
const Tally: React.FC<{ starts: number[]; end?: number }> = ({ starts, end = INF }) => (
  <>
    {TALLY.map((t, k) => (
      starts[k] < INF && <Chip key={k} x={150 + k * 330} y={758} start={starts[k]} end={end} color={k === 0 || k === 4 ? GRN : VIO} soft size={50}>{t}</Chip>
    ))}
  </>
);

const Spots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = wf(scene, 0, 'ann and bo');
  const L2 = at(scene, 1);
  const back0 = wf(scene, 1, 'watch');
  const hop = [back0, back0 + 10, back0 + 20, back0 + 30];
  const back = back0 + 44;
  const five = wf(scene, 1, 'five', 0, 0, 1);
  const kf: KF = [[0, 0], ...hop.map((h, i) => [h, i + 1] as [number, number]), [back, 0]];
  const k = 1 + hop.filter((h) => f >= h).length;
  return (
    <>
      <Chairs y={CY} nums={0} />
      {/* ghosts of the spots the block has left */}
      {[0, 1, 2, 3].map((i) => f >= hop[i] && (
        <div key={i} style={{ position: 'absolute', left: x0n(6) + i * STEP - 6, top: CY - 6, width: 2 * CW + GP + 12, height: CH + 12, boxSizing: 'border-box', border: `7px dashed ${GRN}`, borderRadius: 34, opacity: 0.4 * ease(f, hop[i], 10) }} />
      ))}
      <Pair names={['Ann', 'Bo']} kf={kf} y={CY} start={drop} drop />
      <Chip x={960} y={560} center start={L2 + 4} color={GRN} soft size={64}>{f >= five ? '5 spots' : `${k} ${k === 1 ? 'spot' : 'spots'}`}</Chip>
    </>
  );
};

const End1: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const four = wf(scene, 0, 'four chairs');
  const x4 = sq(scene, 1, 'four times three twelve', 'then dee');
  const arcAt = [wf(scene, 2, 'three'), wf(scene, 2, 'touching'), wf(scene, 2, 'pairs')];
  const cal = wf(scene, 3, 'cal and dee');
  const hops = [wf(scene, 3, 'any'), wf(scene, 3, 'them')];
  const sw = wf(scene, 3, 'two orders');
  const e3 = sq(scene, 3, 'three two six', 'orders');
  const bad = wf(scene, 3, 'bad');
  const six2 = wf(scene, 4, 'six', 0, 0, 1);
  const right = wf(scene, 4, 'right end');
  const more = wf(scene, 4, 'six more');
  const hl: Hl[] = [2, 3, 4, 5].map((i) => ({ i, start: four + 4 * (i - 2), end: L2 }));
  const ys = 570;
  const f = useCurrentFrame();
  const mini = (i: number) => (
    <div key={i} style={{ position: 'absolute', left: 1030 + i * 74, top: 695, width: 64, height: 64, borderRadius: 14, background: i >= 4 ? GRN : '#eef0f3', border: `5px solid ${i >= 4 ? GRN : '#aab2bd'}` }} />
  );
  return (
    <>
      <Chairs y={CY} nums={0} hl={hl} />
      <Pair names={['Ann', 'Bo']} kf={[[0, 0]]} y={CY} />
      <Brace i={2} j={5} y={CY + CH + 70} start={four} />
      <Label x={(cxOf(2) + cxOf(5)) / 2} y={CY + CH + 108} start={four + 4} end={L2} size={52} color={VIO} weight={900}>4 chairs</Label>
      {/* arcs over the touching pairs of the free run */}
      {[2, 3, 4].map((i, k) => <Arc key={i} i={i} y={CY} start={arcAt[k]} />)}
      <Label x={(cxOf(2) + cxOf(5)) / 2} y={CY + CH + 108} start={arcAt[0]} end={L3} size={52} color={RED} weight={900}>3 touching pairs</Label>
      {/* Cal and Dee in a touching pair, then in the other order */}
      <Pair names={['Cal', 'Dee']} kf={[[cal, 2], [hops[0], 3], [hops[1], 4]]} y={CY} bar="bad" swaps={[sw]} start={cal} end={L4} />
      {/* rows */}
      <Chip x={600} y={ys + 2} start={wf(scene, 1, 'four')} end={wf(scene, 1, 'three')} color={VIO} soft size={48}>Cal: 4 chairs</Chip>
      <Chip x={600} y={ys + 2} start={wf(scene, 1, 'three')} end={x4[0] - 4} color={VIO} soft size={48}>Dee: 3 chairs</Chip>
      <EqSplit x={100} y={ys} parts={[[T`4`, x4[0]], [T`{}\times 3`, x4[2]], [T`{}= 12`, x4[3]]]} />
      <EqSplit x={100} y={ys + 105} color={RED} parts={[[T`3`, e3[0]], [T`{}\times 2`, e3[1]], [T`{}= 6`, e3[2]]]} />
      <Label x={520} y={ys + 112} start={bad} size={52} color={RED} weight={900} center={false}>bad</Label>
      <EqSplit x={1030} y={600} lastColor={OK} parts={[[T`12`, L4], [T`{}- 6`, L4 + 7], [T`{}= 6`, six2]]} />
      <Label x={1500} y={697} start={right} size={50} color={GRN} weight={900} center={false}>right end</Label>
      {f >= right && [0, 1, 2, 3, 4, 5].map((i) => mini(i))}
      <Tally starts={[six2 + 14, INF, INF, INF, more]} />
    </>
  );
};

const Mid1: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const hopA = wf(scene, 0, 'two and three');
  const free0 = wf(scene, 0, 'free chairs');
  const alone = wf(scene, 1, 'alone');
  const two = wf(scene, 1, 'two touching pairs');
  const a45 = wf(scene, 1, 'four and five');
  const a56 = wf(scene, 1, 'five and six');
  const bad = wf(scene, 2, 'four bad');
  const hop3 = wf(scene, 3, 'three and four');
  const hop4 = wf(scene, 3, 'or four');
  const eight = wf(scene, 3, 'eight good');
  const kf: KF = [[0, 0], [hopA, 1], [hop3, 2], [hop4, 3]];
  const f = useCurrentFrame();
  const p = f < hop3 ? 1 : f < hop4 ? 2 : 3;
  const free = [0, 1, 2, 3, 4, 5].filter((i) => i !== p && i !== p + 1);
  const hl: Hl[] = free.map((i) => ({ i, start: free0 }));
  const ys = 570;
  const e1 = sq(scene, 2, 'two two four');
  const e2 = [wf(scene, 2, 'twelve'), wf(scene, 2, 'minus'), wf(scene, 2, 'eight good')];
  return (
    <>
      <Chairs y={CY} nums={0} hl={hl} />
      <Pair names={['Ann', 'Bo']} kf={kf} y={CY} />
      {/* spot 2-3: free 1, 4, 5, 6 */}
      <Label x={cxOf(0)} y={CY + CH + 70} start={alone} end={L2} size={50} color={C.muted} weight={900}>alone</Label>
      <Arc i={3} y={CY} start={a45} end={hop3} />
      <Arc i={4} y={CY} start={a56} end={hop3} />
      <Label x={(cxOf(3) + cxOf(5)) / 2} y={CY + CH + 70} start={two} end={hop3} size={52} color={RED} weight={900}>2 touching pairs</Label>
      {/* spot 3-4: free 1, 2, 5, 6 */}
      <Arc i={0} y={CY} start={hop3 + 10} end={hop4} />
      <Arc i={4} y={CY} start={hop3 + 14} end={hop4} />
      {/* spot 4-5: free 1, 2, 3, 6 */}
      <Arc i={0} y={CY} start={hop4 + 10} />
      <Arc i={1} y={CY} start={hop4 + 14} />
      <Label x={960} y={CY + CH + 70} start={hop3 + 10} size={52} color={RED} weight={900}>2 touching pairs</Label>
      <EqSplit x={100} y={ys} color={RED} parts={[[T`2`, e1[0]], [T`{}\times 2`, e1[1]], [T`{}= 4`, e1[2]]]} />
      <Label x={520} y={ys + 7} start={bad} size={52} color={RED} weight={900} center={false}>bad</Label>
      <EqSplit x={100} y={ys + 105} lastColor={OK} parts={[[T`12`, e2[0]], [T`{}- 4`, e2[1]], [T`{}= 8`, e2[2]]]} />
      <Tally starts={[0, e2[2] + 10, eight, eight + 12, 0]} />
    </>
  );
};

const Total1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const nums = sq(scene, 0, 'six six eight eight eight');
  const t36 = wf(scene, 0, 'thirty-six');
  const swap = wf(scene, 1, 'swap');
  const x2a = wf(scene, 1, 'times two');
  const x2b = wf(scene, 1, 'times two', 0, 0, 1);
  const trade = wf(scene, 1, 'trade');
  const s1 = sq(scene, 2, 'thirty-six four is');
  const end = lineEnd(scene, 3);
  const pc = (i: number) => cxOf(i);
  const tok0 = at(scene, 1, 0.02);
  return (
    <>
      <Chairs y={CY} nums={0} />
      <Pair names={['Ann', 'Bo']} kf={[[0, 0]]} y={CY} swaps={[swap]} start={tok0} />
      <Tok name="Cal" cx={pc(2)} cy={CY + CH / 2} start={tok0 + 6} />
      <Tok name="Dee" cx={pc(4)} cy={CY + CH / 2} start={tok0 + 10} />
      <Pair names={['Dagny', 'Hollis']} kf={[[0, 3]]} y={CY} gap={2} bar="none" swaps={[trade]} start={tok0 + 14} />
      <Chip x={(pc(0) + pc(1)) / 2} y={CY - 70} center start={x2a} color={OK} size={52}>× 2</Chip>
      {f >= trade && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, trade, 10) }}>
          <path d={`M ${pc(3)} ${CY - 6} Q ${pc(4)} ${CY - 150} ${pc(5)} ${CY - 6}`} stroke={GREY} strokeWidth={9} strokeDasharray="22 14" fill="none" />
        </svg>
      )}
      <Chip x={pc(4)} y={CY - 200} center start={x2b} color={GREY} size={52}>× 2</Chip>
      <EqSplit x={110} y={500} parts={[[T`6`, nums[0]], [T`{}+ 6`, nums[1]], [T`{}+ 8`, nums[2]], [T`{}+ 8`, nums[3]], [T`{}+ 8`, nums[4]], [T`{}= 36`, t36]]} />
      <EqSplit x={110} y={620} end={L3} parts={[[T`36`, s1[0]], [T`{}\times 4`, s1[1]], [T`{}= ?`, s1[2]]]} />
      <EqSplit x={110} y={620} lastColor={OK} size={72} parts={[[T`36 \times 4`, L3], [T`{}= 144`, L3 + 2]]} />
      {f >= L3 && <ChoiceRow x={960} y={740} size={56} center greenAt={L3 + 6} start={L3} />}
      <Tally starts={[0, 0, 0, 0, 0]} end={L3} />
      <Confetti x={1650} y={560} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const PY = 250;
const L5X = [414, 620, 860, 1070, 1310, 1530].slice(0, 6); // Ann, Bo, Cal, Dee, Dagny, Hollis in the five-piece row (block = 305-735)
const L5 = { Ann: 414, Bo: 620, Cal: 860, Dee: 1070, Dagny: 1310, Hollis: 1530 };
const L4 = { Ann: 404, Bo: 610, Cal: 864, Dee: 1070, Dagny: 1310, Hollis: 1530 };
void L5X;

const Glue2: SceneComponent = ({ scene }) => {
  const glue = wf(scene, 0, 'glue');
  const blk = wf(scene, 0, 'block');
  const five = wf(scene, 1, 'five pieces');
  const fr = ['cal', 'dee', 'dagny', 'hollis'].map((n) => wf(scene, 1, n));
  const m = sq(scene, 2, 'five four three two one');
  const hundred = wf(scene, 2, 'one hundred twenty');
  const fl = [wf(scene, 3, 'flip'), wf(scene, 3, 'ann first'), wf(scene, 3, 'bo first')];
  const q = [wf(scene, 3, 'one hundred twenty'), wf(scene, 3, 'times two'), wf(scene, 3, 'two hundred forty')];
  const L1s = at(scene, 1);
  return (
    <>
      <Block cx={518} y={PY} start={blk} color={GRN} />
      <PC name="Ann" kf={[[0, 760], [glue, L5.Ann]]} y={PY} start={2} swaps={fl} dx={206} />
      <PC name="Bo" kf={[[0, 1160], [glue, L5.Bo]]} y={PY} start={8} swaps={fl} dx={-206} />
      <PC name="Cal" kf={[[0, L5.Cal]]} y={PY} start={fr[0]} />
      <PC name="Dee" kf={[[0, L5.Dee]]} y={PY} start={fr[1]} />
      <PC name="Dagny" kf={[[0, L5.Dagny]]} y={PY} start={fr[2]} />
      <PC name="Hollis" kf={[[0, L5.Hollis]]} y={PY} start={fr[3]} />
      <Chip x={960} y={PY + 170} center start={five} color={GRN} soft size={56}>5 pieces</Chip>
      <Label x={518} y={PY + 150} start={blk + 6} end={wf(scene, 1, 'five pieces')} size={50} color={GRN} weight={900}>one block</Label>
      <EqSplit x={160} y={510} size={68} parts={[[T`5`, m[0]], [T`{}\times 4`, m[1]], [T`{}\times 3`, m[2]], [T`{}\times 2`, m[3]], [T`{}\times 1`, m[4]], [T`{}= 120`, hundred]]} />
      <EqSplit x={160} y={640} size={68} parts={[[T`120`, q[0]], [T`{}\times 2`, q[1]], [T`{}= 240`, q[2]]]} />
    </>
  );
};

const Both2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3), L4s = at(scene, 4);
  const all = wf(scene, 0, 'all');
  const touch = wf(scene, 0, 'cal and dee');
  const glue = wf(scene, 1, 'glue');
  const blk2 = wf(scene, 1, 'two blocks');
  const four = wf(scene, 1, 'four pieces');
  const t24 = wf(scene, 1, 'twenty-four');
  const flip = wf(scene, 2, 'turn');
  const m2 = sq(scene, 2, 'twenty-four two two ninety-six');
  const bad = wf(scene, 2, 'bad');
  const m3 = [wf(scene, 3, 'two hundred forty'), wf(scene, 3, 'minus'), wf(scene, 3, 'is')];
  const end = lineEnd(scene, 4);
  const k = (nm: keyof typeof L5): KF => [[0, L5[nm]], [glue, L4[nm as keyof typeof L4]]];
  void f;
  return (
    <>
      <Label x={960} y={140} start={all} size={52} color={C.ink} weight={900}>240 = all seatings with Ann–Bo together</Label>
      <Block cx={[[0, 517], [glue, 507]]} y={PY} start={0} color={GRN} />
      <Block cx={[[0, 967], [glue, 967]]} y={PY} start={glue + 14} color={VIO} />
      {/* Cal and Dee touching, as in the 240 */}
      {f >= touch && f < glue && (
        <div style={{ position: 'absolute', left: L5.Cal - PW / 2 - 14, top: PY - 14, width: L5.Dee - L5.Cal + PW + 28, height: PH + 28, boxSizing: 'border-box', border: `9px dashed ${RED}`, borderRadius: 34, opacity: ease(f, touch, 10) }} />
      )}
      <Label x={965} y={PY + 150} start={touch + 8} end={glue} size={50} color={RED} weight={900}>Cal–Dee touching</Label>
      <PC name="Ann" kf={k('Ann')} y={PY} start={0} swaps={[flip + 12]} dx={206} />
      <PC name="Bo" kf={k('Bo')} y={PY} start={0} swaps={[flip + 12]} dx={-206} />
      <PC name="Cal" kf={k('Cal')} y={PY} start={0} swaps={[flip + 12]} dx={206} />
      <PC name="Dee" kf={k('Dee')} y={PY} start={0} swaps={[flip + 12]} dx={-206} />
      <PC name="Dagny" kf={k('Dagny')} y={PY} start={0} />
      <PC name="Hollis" kf={k('Hollis')} y={PY} start={0} />
      <Chip x={960} y={PY + 150} center start={blk2 + 10} end={t24} color={VIO} soft size={52}>2 blocks + 2 friends</Chip>
      <EqSplit x={200} y={455} end={L3} size={64} parts={[[T`4 \times 3 \times 2 \times 1`, four], [T`{}= 24`, t24]]} />
      <EqSplit x={200} y={560} end={L3} size={64} color={RED} parts={[[T`24`, m2[0]], [T`{}\times 2`, m2[1]], [T`{}\times 2`, m2[2]], [T`{}= 96`, m2[3]]]} />
      <Label x={860} y={568} start={bad} end={L3} size={52} color={RED} weight={900} center={false}>bad</Label>
      <EqSplit x={200} y={455} size={72} end={L4s} parts={[[T`240`, m3[0]], [T`{}- 96`, m3[1]], [T`{}= ?`, m3[2]]]} />
      <Eq x={200} y={455} start={L4s} size={72} tex={T`240 - 96 = \textcolor{#21c45d}{144}`} />
      <Badge x={1550} y={540} value="144" start={end} />
      <Confetti x={1550} y={540} start={end} seed={7} />
      <Chip x={960} y={700} center start={wf(scene, 5, 'when')} color={VIO} soft size={50}>Bad case easy to glue? Count it, subtract it.</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; value: string; from: number; to: number; numAt: number; why: string; whyAt: number; h?: number; children?: React.ReactNode }> = ({ letter, value, from, to, numAt, why, whyAt, h = 250, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1680, height: h, boxSizing: 'border-box', background: '#fff', border: `7px solid ${RED}`, borderRadius: 34, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 160, top: 190, width: 250, height: 170, borderRadius: 30, background: RED, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, lineHeight: 1.05 }}>
        <div style={{ fontSize: 56 }}>{letter}</div>
        <div style={{ fontSize: 72, opacity: ease(f, numAt, 8) }}>{value}</div>
      </div>
      <div style={{ position: 'absolute', left: 450, top: 170, width: 1300, fontSize: 56, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, whyAt, 10), color: C.ink }}>{why}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const eN = wf(scene, 0, 'two hundred forty');
  const aN = wf(scene, 1, 'ninety-six');
  const dN = wf(scene, 2, 'one hundred ninety-two');
  const d1 = sq(scene, 3, 'only forty-eight');
  const d2 = [wf(scene, 4, 'two hundred forty'), wf(scene, 4, 'minus'), wf(scene, 4, 'one hundred ninety-two')];
  const b1 = [wf(scene, 5, 'choice b'), wf(scene, 5, 'one hundred twenty')];
  const bo = wf(scene, 0, "bo's count");
  return (
    <>
      <TrapCard letter="E" value="240" from={0} to={L(1)} numAt={eN} why="Bo's count: it ignores the Cal–Dee rule." whyAt={bo}>
        <Tok name="Bo" cx={1560} cy={640} start={bo} />
        {f >= bo && (
          <div style={{ position: 'absolute', left: 1410, top: 450, width: 300, height: 120, borderRadius: 36, background: '#fff', border: `6px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, transform: `scale(${pop(f, bo)})` }}>240</div>
        )}
        <Label x={960} y={460} start={wf(scene, 0, 'ignores')} size={56} color={RED} weight={900}>✗ Cal and Dee may touch</Label>
      </TrapCard>
      <TrapCard letter="A" value="96" from={L(1)} to={L(2)} numAt={aN} why="The bad case: both pairs together. That's the part we throw away." whyAt={wf(scene, 1, 'is the bad')} h={300}>
        <PC name="Ann" kf={[[0, 700]]} y={520} start={wf(scene, 1, 'both pairs')} />
        <PC name="Bo" kf={[[0, 910]]} y={520} start={wf(scene, 1, 'both pairs')} />
        <PC name="Cal" kf={[[0, 1130]]} y={520} start={wf(scene, 1, 'both pairs') + 6} />
        <PC name="Dee" kf={[[0, 1340]]} y={520} start={wf(scene, 1, 'both pairs') + 6} />
        <Label x={960} y={670} start={wf(scene, 1, 'throw')} size={56} color={RED} weight={900}>✗ thrown away</Label>
      </TrapCard>
      <TrapCard letter="D" value="192" from={L(2)} to={L(5)} numAt={dN} why="You'd get this if you forgot that Cal and Dee can swap." whyAt={wf(scene, 2, 'is what')} h={300}>
        <EqSplit x={400} y={520} color={RED} parts={[[T`24 \times 2`, d1[0]], [T`{}= 48`, wf(scene, 3, 'forty-eight')]]} />
        <EqSplit x={400} y={640} color={RED} parts={[[T`240`, d2[0]], [T`{}- 48`, d2[1]], [T`{}= 192`, d2[2]]]} />
      </TrapCard>
      <TrapCard letter="B" value="120" from={L(5)} to={INF} numAt={b1[1]} why="You'd get this if you forgot the flip, and skipped the apart rule." whyAt={wf(scene, 5, 'is what')} h={300}>
        <EqSplit x={330} y={560} color={RED} size={64} parts={[[T`5 \times 4 \times 3 \times 2 \times 1`, b1[0] + 8], [T`{}= 120`, b1[1]]]} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VY = 470;
const SEVEN = ['Ann', 'Bo', 'Cal', 'Dagny', 'Dee', 'Hollis'];
const Variant: SceneComponent = ({ scene }) => {
  const pim = wf(scene, 0, 'pim joins');
  const q = wf(scene, 0, 'seven friends');
  const rules = wf(scene, 0, 'same two rules');
  const n = 7;
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Label x={960} y={290} start={q} size={64} weight={900}>7 friends, same rules. How many seatings?</Label>
      <Chairs n={n} y={VY} />
      {SEVEN.map((nm, i) => <Tok key={nm} name={nm} cx={cxOf(i, n)} cy={VY + CH / 2} start={i * 4} />)}
      <Tok name="Pim" cx={cxOf(6, n)} cy={VY + CH / 2} start={pim} />
      <Chip x={cxOf(6, n) - 60} y={VY - 74} start={pim + 8} color={AMBER} size={48}>new</Chip>
      <Chip x={600} y={720} center start={rules} color={GRN} soft size={52}>Ann–Bo together</Chip>
      <Chip x={1280} y={720} center start={rules + 12} color={VIO} soft size={52}>Cal–Dee apart ✗</Chip>
    </>
  );
};
const AMBER = C.amber;

const Pause2: SceneComponent = ({ scene }) => {
  const n = 7;
  const y = 660;
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 60, top: 250, width: 1200, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', fontSize: 56, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        7 friends sit in a row, same two rules. How many seatings?
      </div>
      <Chairs n={n} y={y} />
      {[...SEVEN, 'Pim'].map((nm, i) => <Tok key={nm} name={nm} cx={cxOf(i, n)} cy={y + CH / 2} />)}
      <Countdown scene={scene} seconds={5} x={1640} y={400} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const L5s = at(scene, 5);
  const end = lineEnd(scene, 5);
  const a = [wf(scene, 0, 'six pieces'), wf(scene, 0, 'seven hundred twenty'), wf(scene, 0, 'orders')];
  const b = [wf(scene, 1, 'times two'), wf(scene, 1, 'two'), wf(scene, 1, 'fourteen hundred forty')];
  const c = [wf(scene, 2, 'five pieces'), wf(scene, 2, 'one hundred twenty'), wf(scene, 2, 'orders')];
  const d = [wf(scene, 3, 'times four'), wf(scene, 3, 'four'), wf(scene, 3, 'four hundred eighty')];
  const e = [wf(scene, 4, 'fourteen hundred forty'), wf(scene, 4, 'minus'), wf(scene, 4, 'is')];
  const X = 140;
  return (
    <>
      <EqSplit x={X} y={150} size={64} parts={[[T`6 \text{ pieces:}`, a[0]], [T`720`, a[1]], [T`\text{orders}`, a[2]]]} />
      <Label x={X} y={232} start={a[0]} size={48} color={C.muted} weight={700} center={false}>block, Cal, Dee, Dagny, Hollis, Pim</Label>
      <EqSplit x={X} y={288} size={64} parts={[[T`720`, b[0]], [T`{}\times 2`, b[1]], [T`{}= 1440`, b[2]]]} />
      <EqSplit x={X} y={410} size={64} parts={[[T`5 \text{ pieces:}`, c[0]], [T`120`, c[1]], [T`\text{orders}`, c[2]]]} />
      <Label x={X} y={492} start={c[0]} size={48} color={C.muted} weight={700} center={false}>2 blocks, Dagny, Hollis, Pim</Label>
      <EqSplit x={X} y={548} size={64} parts={[[T`120`, d[0]], [T`{}\times 4`, d[1]], [T`{}= 480`, d[2]]]} />
      <EqSplit x={X} y={700} size={76} end={L5s} parts={[[T`1440`, e[0]], [T`{}- 480`, e[1]], [T`{}= ?`, e[2]]]} />
      <Eq x={X} y={700} start={L5s} size={76} tex={T`1440 - 480 = \textcolor{#21c45d}{960}`} />
      <Badge x={1550} y={520} value="960" start={end} />
      <Confetti x={1550} y={520} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const glue = wf(scene, 0, 'glue');
  const sub = wf(scene, 0, 'subtract');
  const y = 560;
  return (
    <>
      <Label x={960} y={190} start={glue} end={L2} size={66} weight={900} color={GRN}>Glue the pair that must touch.</Label>
      <Label x={960} y={300} start={sub} end={L2} size={66} weight={900} color={VIO}>Subtract the seatings where both pairs touch.</Label>
      <Block cx={600} y={y} start={glue} end={L2} color={GRN} />
      <PC name="Ann" kf={[[0, 505]]} y={y} start={glue} end={L2} />
      <PC name="Bo" kf={[[0, 695]]} y={y} start={glue} end={L2} />
      <Block cx={1300} y={y} start={sub} end={L2} color={VIO} />
      <PC name="Cal" kf={[[0, 1205]]} y={y} start={sub} end={L2} />
      <PC name="Dee" kf={[[0, 1395]]} y={y} start={sub} end={L2} />
      <SignOff start={at(scene, 1, 0.1)} text="Invent a seating rule. See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-spots': Spots,
  'sol1-end': End1,
  'sol1-middle': Mid1,
  'sol1-total': Total1,
  'sol2-glue': Glue2,
  'sol2-both': Both2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the chair row, Ann–Bo glued, Cal–Dee crossed. No answer, no choices.
export const Thumb: React.FC = () => {
  const cw = 104, gap = 8, th = 82;
  const seats: (string | null)[] = [null, 'A', 'B', 'C', null, 'D'];
  const colorOf = (s: string | null) => (s === 'A' || s === 'B' ? GRN : s ? VIO : GREY);
  const x = (i: number) => i * (cw + gap);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Bo Says', <span key="u" style={{ color: RED }}>240?</span>]}>
      <div style={{ position: 'relative', width: 6 * cw + 5 * gap, height: 420 }}>
        {seats.map((s, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: x(i), top: 170, width: cw, height: 120, boxSizing: 'border-box', background: '#eef0f3', border: '5px solid #aab2bd', borderBottomWidth: 11, borderRadius: 22 }} />
            <div style={{ position: 'absolute', left: x(i) + (cw - th) / 2, top: 186, width: th, height: th, borderRadius: '50%', background: colorOf(s), color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{s === 'B' ? 'Bo' : ''}</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: x(1) + 8, top: 292, width: 2 * cw + gap - 16, height: 24, borderRadius: 12, background: GRN }} />
        <svg width={6 * cw + 5 * gap} height={420} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${x(3) + cw / 2} 150 Q ${(x(3) + x(5) + cw) / 2} 40 ${x(5) + cw / 2} 150`} fill="none" stroke={RED} strokeWidth={12} strokeLinecap="round" strokeDasharray="26 18" />
        </svg>
        <div style={{ position: 'absolute', left: (x(3) + x(5) + cw) / 2 - 46, top: 22, width: 92, height: 92, borderRadius: '50%', background: RED, color: '#fff', fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✗</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
