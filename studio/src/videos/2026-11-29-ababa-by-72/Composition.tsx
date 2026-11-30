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

export const SLUG = '2026-11-29-ababa-by-72';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // letter B and "brand" green
const OK = C.green;
const VIO = C.violet; // letter A
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const GREY = '#9aa3b5';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  raw.forEach(([w, fr], k) => {
    const parts = w.split('-').filter(Boolean);
    const nxt = k + 1 < raw.length ? raw[k + 1][1] : fr + 14;
    parts.forEach((p, j) => out.push([p, Math.round(fr + ((nxt - fr) * 0.8 * j) / parts.length)]));
  });
  return out;
};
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
/** The puzzle's digits: italic, A purple, B green, everywhere. */
const LA = <i style={{ color: VIO, fontStyle: 'italic' }}>A</i>;
const LB = <i style={{ color: GRN, fontStyle: 'italic' }}>B</i>;
const tA = T`\textcolor{#7b61ff}{A}`;
const tB = T`\textcolor{#0cc281}{B}`;
const tOK = T`\;\textcolor{#21c45d}{\checkmark}`;
const tNO = T`\;\textcolor{#ef4343}{\times}`;

// ---------- building blocks ----------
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
        <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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

/** A small tag hanging under its parent part (the parent must be position:relative). */
const Under: React.FC<{ start: number; color?: string; w?: number; children: React.ReactNode }> = ({ start, color = VIO, w = 320, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'absolute', left: '50%', top: '100%', width: w, marginLeft: -w / 2, textAlign: 'center', fontSize: 52, fontWeight: 900, color, opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 10}px)` }}>{children}</span>
  );
};

// ---------- number line ----------
const NumLine: React.FC<{ x0: number; x1: number; y: number; lo: number; hi: number; start: number; ends: [number, number]; marks?: [number, number][]; end?: number }> = ({ x0, x1, y, lo, hi, start, ends, marks = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const p = ease(f, start, 22);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: hi - lo + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: px(lo + k) - 2, top: y - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: px(lo + k) - x0 <= (x1 - x0) * p ? 1 : 0 }} />
      ))}
      {[lo, hi].map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, opacity: ease(f, ends[i], 8) }}>{v}</div>
      ))}
      {marks.map(([v, s]) => (
        <div key={v}>
          <div style={{ position: 'absolute', left: px(v) - 20, top: y - 20, width: 40, height: 40, borderRadius: '50%', background: OK, transform: `scale(${pop(f, s)})`, boxShadow: '0 4px 12px rgba(33,196,93,0.4)' }} />
          <div style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, color: OK, opacity: ease(f, s, 8) }}>{v}</div>
        </div>
      ))}
    </div>
  );
};

// ---------- digit strip ----------
const TILE_W = 140, TILE_H = 170, GAP = 10;
const STRIP_W = 5 * TILE_W + 4 * GAP;
const tileX = (cx: number, sc: number, i: number) => cx - (STRIP_W * sc) / 2 + i * (TILE_W + GAP) * sc;

type Ov = { i: number; t: string; from: number; to: number };
type StripProps = {
  pat: string; cx: number; y: number; scale?: number; start?: number; starts?: number[]; vals?: (string | undefined)[]; flips?: number[];
  glows?: number[]; reds?: number[]; ov?: Ov[]; end?: number; zig?: boolean; goods?: number[];
};
/** Five tiles: A tiles purple, B tiles green (pale fill, coloured letter). `vals` + `flips` turn a tile into its digit. */
const Strip: React.FC<StripProps> = ({ pat, cx, y, scale = 1, start = 0, starts, vals, flips, glows, reds, ov = [], end = INF, zig = false, goods }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: tileX(cx, scale, 0), top: y, width: STRIP_W, height: TILE_H, display: 'flex', gap: GAP, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {pat.split('').map((k, i) => {
        const s = starts ? starts[i] : start;
        if (f < s) return <div key={i} style={{ width: TILE_W, height: TILE_H }} />;
        const col = k === 'A' ? VIO : GRN;
        const o = ov.find((q) => q.i === i && f >= q.from && f < q.to);
        const flipped = vals && vals[i] !== undefined && f >= (flips ? flips[i] : 0);
        const text = o ? o.t : flipped ? (vals as string[])[i] : k;
        const red = !!o || (reds !== undefined && reds[i] !== undefined && f >= reds[i]);
        const good = goods !== undefined && goods.includes(i);
        let gl = 0;
        if (zig) gl = (Math.floor(f / 24) % 2 === (k === 'A' ? 0 : 1)) ? 1 : 0;
        else if (glows && glows[i] !== undefined) gl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - glows[i]) / 34)));
        const bc = red ? RED : good ? OK : col;
        return (
          <div key={i} style={{ transform: `scale(${Math.min(1, pop(f, s)) * (1 + 0.1 * gl)})`, opacity: ease(f, s, 6) }}>
            <div style={{ width: TILE_W, height: TILE_H, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900,
              background: red ? 'rgba(239,67,67,0.12)' : k === 'A' ? 'rgba(123,97,255,0.14)' : 'rgba(12,194,129,0.14)', color: red ? RED : col, border: `${6 + 3 * gl}px solid ${bc}`,
              fontStyle: text === 'A' || text === 'B' ? 'italic' : 'normal', boxShadow: gl > 0.05 ? `0 0 ${34 * gl}px ${col}` : 'none' }}>{text}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Bracket under (or over) tiles i0..i1 of a strip, with a label. */
const Brk: React.FC<{ cx: number; y: number; scale: number; i0: number; i1: number; below?: boolean; label: string; color: string; start: number; end?: number; size?: number }> = ({
  cx, y, scale, i0, i1, below = true, label, color, start, end = INF, size = 48,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x0 = tileX(cx, scale, i0), x1 = tileX(cx, scale, i1) + TILE_W * scale;
  const top = below ? y + TILE_H * scale + 12 : y - 12 - 18;
  const p = ease(f, start, 14);
  return (
    <div style={{ opacity: p * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: x0, top, width: x1 - x0, height: 18, boxSizing: 'border-box', border: `6px solid ${color}`, borderTop: below ? 'none' : `6px solid ${color}`, borderBottom: below ? `6px solid ${color}` : 'none', borderRadius: below ? '0 0 12px 12px' : '12px 12px 0 0' }} />
      <div style={{ position: 'absolute', left: (x0 + x1) / 2 - 300, width: 600, textAlign: 'center', top: below ? top + 22 : top - 62, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>
    </div>
  );
};

/** "÷ 72" badge next to a strip. */
const Badge72: React.FC<{ cx: number; y: number; sc: number; start?: number }> = ({ cx, y, sc, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx + (STRIP_W * sc) / 2 + 50 * sc, top: y + 24 * sc, opacity: ease(f, start, 10), transform: `scale(${0.9 + 0.1 * ease(f, start, 12)})`, transformOrigin: '0 50%', background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: `4px ${34 * sc}px`, fontSize: Math.max(52, 96 * sc), fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>÷ 72</div>
  );
};

/** Ending box: number + mark, turns green / red / grey. `label` is shown from `reveal` ("?" before). */
const Ending: React.FC<{ x: number; y: number; label: string; start: number; reveal?: number; badAt?: number; greyAt?: number; okAt?: number; w?: number; size?: number; end?: number; center?: boolean }> = ({
  x, y, label, start, reveal = 0, badAt = INF, greyAt = INF, okAt = INF, w = 210, size = 56, end = INF, center = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ok = f >= okAt, bad = f >= badAt, grey = f >= greyAt && !ok;
  const col = ok ? OK : bad ? RED : grey ? GREY : '#6b7280';
  const shown = f >= reveal ? label : '?';
  const mk = ok ? ' ✓' : bad || grey ? ' ✗' : '';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 84, boxSizing: 'border-box', transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1, pop(f, start))})`, borderRadius: 20, background: ok ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${col}`, color: col, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
      {shown}{mk}
    </div>
  );
};

// ---------- question card, choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const UL: React.FC<{ t: string }> = ({ t }) => (
  <span style={{ display: 'inline-block', borderBottom: '4px solid currentColor', padding: '0 10px', margin: '0 3px', fontStyle: 'italic', lineHeight: 1.1 }}>{t}</span>
);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 0, 8) }}>
      There is {mk(m2, 'exactly one')} {mk(m1, <>five-digit number of the form <UL t="a" /><UL t="b" /><UL t="a" /><UL t="b" /><UL t="a" /></>)} that is {mk(m3, 'divisible by 72')}. What is {mk(m4, <i>a + b</i>)}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 0, 8) }}>
      There is exactly one {mk(m1, <>five-digit number of the form <UL t="a" /><UL t="a" /><UL t="b" /><UL t="a" /><UL t="a" /></>)} that is divisible by 72. What is {mk(m2, <i>a + b</i>)}?
    </div>
  );
};
const CHOICES = ['9', '12', '15', '17', '18'];
/** The five values, no letters (A and B are the puzzle's digits). */
const ChoiceRow: React.FC<{ x?: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; center?: boolean }> = ({ x = 60, y, size, pulses = [], greenAt = INF, start = 0, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
        {CHOICES.map((c, i) => {
          const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
          const green = i === 2 && f >= greenAt;
          const gp = green ? pop(f, greenAt) : 1;
          return (
            <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 34px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
              {c}{green ? ' ✓' : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Padlock: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg style={{ position: 'absolute', left: x, top: y }} width={170} height={210} viewBox="0 0 160 200">
    <path d="M42 86 V58 a38 38 0 0 1 76 0 V86" fill="none" stroke={MET} strokeWidth={17} strokeLinecap="round" />
    <rect x={14} y={80} width={132} height={104} rx={20} fill={AMB} />
    <circle cx={80} cy={124} r={14} fill="#fff" />
    <rect x={74} y={128} width={12} height={32} rx={6} fill="#fff" />
  </svg>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = wf(scene, 0, 'crack');
  const pc = pop(f, h);
  return (
    <>
      <div style={{ position: 'absolute', left: 960 - STRIP_W / 2 - 44, top: 268, width: STRIP_W + 88, height: TILE_H + 64, borderRadius: 44, background: '#22273d', boxShadow: '0 14px 40px rgba(30,40,80,0.28)' }} />
      <Padlock x={250} y={290} />
      <Strip pat="ABABA" cx={960} y={300} zig />
      <Badge72 cx={960} y={300} sc={1} />
      {f >= h && (
        <div style={{ position: 'absolute', left: 960, top: 600, transform: `translateX(-50%) scale(${pc})`, background: OK, color: '#fff', borderRadius: 999, padding: '10px 54px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(33,196,93,0.35)' }}>Crack it!</div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'nine'), wf(scene, 3, 'twelve'), wf(scene, 3, 'fifteen'), wf(scene, 3, 'seventeen'), wf(scene, 3, 'eighteen')];
  const sc = 1 - 0.4 * k, y = 300 - 190 * k;
  return (
    <>
      <Strip pat="ABABA" cx={960} y={y} scale={sc} zig />
      <Badge72 cx={960} y={y} sc={sc} />
      <QCard y={260} w={1800} sz={54} m1={wf(scene, 1, 'five digit number')} m2={wf(scene, 2, 'exactly one')} m3={wf(scene, 2, 'divisible by seventy two')} m4={wf(scene, 2, 'a plus b')} />
      <ChoiceRow y={540} size={64} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const p = sq(scene, 0, 'one three five two four', 'places');
  const g = [p[0], p[3], p[1], p[4], p[2]]; // tile order 1..5: A B A B A
  const z = wf(scene, 1, 'zero');
  const five = wf(scene, 1, 'five digits');
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      {['1', '2', '3', '4', '5'].map((n, i) => (
        <Label key={n} x={tileX(960, 1, i) + TILE_W / 2} y={335} size={52} color={C.muted} start={g[i]}>{n}</Label>
      ))}
      <Strip pat="ABABA" cx={960} y={405} glows={g} ov={[{ i: 0, t: '0', from: z, to: five }]} />
      <Label x={tileX(960, 1, 0) + TILE_W / 2} y={590} size={52} color={RED} start={wf(scene, 1, "wouldn't")} end={five}>4 digits?</Label>
      <Label x={1560} y={460} size={56} color={OK} start={five} weight={900}>5 digits</Label>
      <Label x={960} y={690} size={96} start={z}><Tex tex={T`${tA} \neq 0`} size={96} /></Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} y={150} />
    <ChoiceRow y={470} size={52} />
    <Strip pat="ABABA" cx={560} y={610} scale={0.75} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: split 72 ----------
const TOPY = 110, TOPS = 0.6;
const Top: React.FC<{ pat?: string; y?: number; end?: number; goods?: number[]; vals?: (string | undefined)[]; flips?: number[]; glows?: number[] }> = ({ pat = 'ABABA', y = TOPY, ...r }) => (
  <Strip pat={pat} cx={960} y={y} scale={TOPS} {...r} />
);

const Split: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const e = sq(scene, 0, 'seventy two eight nine', 'welcome back');
  const q = sq(scene, 1, 'both seventy two', 'passing');
  const c = sq(scene, 2, 'six twelve');
  const ev = sq(scene, 3, 'two four six eight', 'is even');
  return (
    <>
      <Top glows={[]} />
      <Win from={0} to={L3}>
        <EqSplit x={960} y={250} center size={120} parts={[[T`72`, e[0]], [T`= 8`, e[2]], [T`\times 9`, e[3]]]} lastColor={GRN} />
        <Label x={960} y={410} size={52} color={C.muted} start={wf(scene, 1, 'no factor')}>8 and 9 share no factor &gt; 1</Label>
        <EqSplit x={960} y={520} center size={64} parts={[[T`\div 8 ${tOK}`, q[0]], [T`\div 9 ${tOK}`, q[0] + 14], [T`\to \; \div 72 ${tOK}`, q[2]]]} />
      </Win>
      <Card x={300} y={230} w={1320} h={520} start={L3 + 2} end={L4} color={MET} />
      <EqSplit x={960} y={270} center size={100} end={L4} parts={[[T`72`, c[0]], [T`= 6`, c[0] + 2], [T`\times 12`, c[1]]]} />
      <EqSplit x={960} y={420} center size={72} end={L4} parts={[[T`12 \div 6 ${tOK}`, wf(scene, 2, 'passes both')], [T`12 \div 12 ${tOK}`, wf(scene, 2, 'passes both', 1, 8)]]} />
      <EqSplit x={960} y={560} center size={72} end={L4} parts={[[T`12 \div 72 ${tNO}`, wf(scene, 2, 'no multiple')]]} />
      <Brk cx={960} y={TOPY} scale={TOPS} i0={4} i1={4} label="last digit" color={VIO} start={wf(scene, 3, 'last digit')} />
      <Label x={960} y={330} size={60} start={wf(scene, 3, 'is even')} color={C.ink}>multiple of 72 → even → {LA} is even</Label>
      {[2, 4, 6, 8].map((v, i) => (
        <Chip key={v} x={600 + i * 250} y={500} center start={ev[i + 0]} color={VIO} soft size={64}>{LA} = {v}</Chip>
      ))}
    </>
  );
};

// ---------- solution 1: nine test ----------
const CANDS = ['26262', '43434', '60606', '69696', '86868'];
const CX = (k: number) => 300 + k * 330;
const Nine: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const y = 230;
  const t1 = sq(scene, 0, 'three two', 'here');
  const ev = [wf(scene, 1, 'is even', 0, 0, 1), wf(scene, 1, 'always even'), wf(scene, 1, 'total', 0, 0, 0)];
  const mx = sq(scene, 2, 'twenty four eighteen forty two', 'at most');
  const r18 = sq(scene, 4, 'two six four three six zero');
  const r36 = sq(scene, 5, 'six nine eight six');
  const fiveT = wf(scene, 5, 'smaller');
  return (
    <>
      <Top y={y} />
      <Brk cx={960} y={y} scale={TOPS} i0={0} i1={4} below={false} label="digit total" color={GRN} start={wf(scene, 0, 'digit total')} />
      <Chip x={110} y={y + 6} start={wf(scene, 0, 'nine')} color={GRN} soft size={60}>÷ 9</Chip>
      <Win from={0} to={L2}>
        <EqSplit x={960} y={370} center size={64} parts={[[tA + T`+` + tB + T`+` + tA + T`+` + tB + T`+` + tA, wf(scene, 0, 'must be')]]} />
        <EqSplit x={960} y={490} center size={72} parts={[[T`= 3` + tA, t1[0]], [T`+ 2` + tB, t1[1]]]} />
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={960} y={420} center size={84} parts={[
          [<span key="a" style={{ position: 'relative', display: 'inline-block', padding: '0 44px' }}><Tex tex={T`3` + tA} size={84} /><Under start={ev[0]}>even</Under></span>, L2 + 2],
          [T`+`, L2 + 2],
          [<span key="b" style={{ position: 'relative', display: 'inline-block', padding: '0 44px' }}><Tex tex={T`2` + tB} size={84} /><Under start={ev[1]} color={GRN} w={420}>always even</Under></span>, L2 + 2],
          [T`= \text{even}`, ev[2]],
        ]} />
      </Win>
      <Win from={L3} to={L4}>
        <Label x={960} y={370} size={60} start={L3 + 2}>even multiple of 9 → multiple of 18</Label>
        <EqSplit x={960} y={510} center size={64} parts={[[T`\text{max: } 3 \times 8 + 2 \times 9`, wf(scene, 2, 'at most')], [T`= 24`, mx[0]], [T`+ 18`, mx[2]], [T`= 42`, mx[3]]]} lastColor={GRN} />
      </Win>
      <Win from={L4} to={L5}>
        <Label x={960} y={380} size={64} start={wf(scene, 3, 'thirty six')}>digit total: 18 or 36</Label>
        <NumLine x0={200} x1={1720} y={560} lo={0} hi={42} start={L4 + 4} ends={[L4 + 10, L4 + 24]} marks={[[18, wf(scene, 3, 'eighteen')], [36, wf(scene, 3, 'thirty six')]]} />
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={120} y={350} size={60} parts={[[T`3` + tA + T`+ 2` + tB + T`= 18`, wf(scene, 4, 'eighteen')]]} />
        {[[2, 6], [4, 3], [6, 0]].map(([a, b], k) => (
          <EqSplit key={k} x={160} y={430 + k * 84} size={60} parts={[[tA + T`= ${a}`, r18[2 * k]], [T`,\; ` + tB + T`= ${b}`, r18[2 * k + 1]]]} />
        ))}
      </Win>
      <Win from={L6} to={INF}>
        <EqSplit x={1000} y={350} size={60} parts={[[T`3` + tA + T`+ 2` + tB + T`= 36`, wf(scene, 5, 'thirty six')]]} />
        {[[6, 9], [8, 6]].map(([a, b], k) => (
          <EqSplit key={k} x={1040} y={430 + k * 84} size={60} parts={[[tA + T`= ${a}`, r36[2 * k]], [T`,\; ` + tB + T`= ${b}`, r36[2 * k + 1]]]} />
        ))}
        {CANDS.map((v, k) => (
          <Chip key={v} x={CX(k)} y={715} center start={fiveT + k * 5} color={MET} soft size={60}>{v}</Chip>
        ))}
        <Label x={1420} y={600} size={56} color={C.muted} start={fiveT}>5 candidates</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: eight test ----------
const ENDS = ['262', '434', '606', '696', '868'];
const Eight: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const end6 = lineEnd(scene, 5);
  const fit = wf(scene, 5, 'fifteen');
  const dg = sq(scene, 3, 'six nine six nine six', 'number is');
  const ab = sq(scene, 3, 'six nine', 'makes');
  const reveal = [wf(scene, 1, 'sixty two', 1), wf(scene, 1, 'thirty four', 1), wf(scene, 1, 'six hundred six', 2), wf(scene, 2, 'ninety six', 1), wf(scene, 1, 'sixty eight', 1)];
  const here = wf(scene, 1, 'here they read');
  return (
    <>
      <Top y={110} vals={['6', '9', '6', '9', '6']} flips={dg} />
      <Brk cx={960} y={110} scale={TOPS} i0={2} i1={4} label="last 3 digits" color={AMB} start={wf(scene, 0, 'last three digits')} />
      <EqSplit x={960} y={340} center size={80} end={L4} parts={[[T`1000 \div 8 ${tOK}`, wf(scene, 0, 'thousand')]]} />
      <Win from={0} to={L4}>
        {CANDS.map((v, k) => (
          <Chip key={v} x={CX(k)} y={470} center start={4 + k * 2} color={MET} soft size={60}>{v}</Chip>
        ))}
        {ENDS.map((v, k) => (
          <Ending key={v} x={CX(k)} y={600} label={v} start={k === 3 ? here : reveal[k]} reveal={reveal[k]} badAt={k === 3 ? INF : reveal[k] + 14} okAt={k === 3 ? wf(scene, 2, 'passes') : INF} />
        ))}
        <EqSplit x={960} y={715} center size={68} parts={[[T`696 = 8 \times 87 ${tOK}`, wf(scene, 2, 'eight times')]]} />
      </Win>
      <Win from={L4} to={L7}>
        <Chip x={960} y={350} center start={dg[4]} color={MET} soft size={72}>69696</Chip>
        <EqSplit x={960} y={465} center size={80} parts={[[tA + T`= 6`, ab[0]], [T`,\; ` + tB + T`= 9`, ab[1]]]} />
      </Win>
      <Win from={L5} to={L6}>
        <EqSplit x={960} y={590} center size={96} parts={[[tA + T`+` + tB + T`= ?`, L5 + 4]]} />
      </Win>
      <Win from={L6} to={L7}>
        <EqSplit x={780} y={590} center size={96} parts={[[T`6 + 9 =`, L6 + 2], [T`15`, fit]]} lastColor={OK} />
        <Confetti x={1500} y={520} start={fit} seed={7} />
        <Badge x={1500} y={520} value="15" start={fit} />
      </Win>
      <Win from={L7} to={INF}>
        <EqSplit x={960} y={380} center size={110} parts={[[T`72`, wf(scene, 6, 'seventy two')], [T`\times 968`, wf(scene, 6, 'nine hundred')], [T`= 69{,}696`, wf(scene, 6, 'sixty nine')]]} lastColor={GRN} />
      </Win>
      <ChoiceRow center x={960} y={770} size={52} start={L5} greenAt={fit} />
      <Chime start={end6} />
    </>
  );
};

// ---------- solution 2 ----------
const GROUPS: { a: number; v: string[] }[] = [
  { a: 2, v: ['232', '272'] }, { a: 4, v: ['424', '464'] }, { a: 6, v: ['616', '656', '696'] }, { a: 8, v: ['808', '848', '888'] },
];
const OFF = [0, 2, 4, 7];
const Sol2: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 5);
  const starts = [
    wf(scene, 1, 'thirty two'), wf(scene, 1, 'seventy two'), wf(scene, 1, 'twenty four'), wf(scene, 1, 'sixty four'),
    wf(scene, 2, 'sixteen'), wf(scene, 2, 'fifty six'), wf(scene, 2, 'ninety six'), wf(scene, 2, 'eight hundred eight', 2), wf(scene, 2, 'forty eight'), wf(scene, 2, 'eighty eight'),
  ];
  const nine = wf(scene, 3, 'nine test');
  const sweep = nine + 24;
  const fin = sq(scene, 4, 'six nine six nine six', 'passes');
  const tot = wf(scene, 4, 'thirty six');
  return (
    <>
      <Top glows={[]} />
      <Brk cx={960} y={TOPY} scale={TOPS} i0={2} i1={4} label="last 3 digits" color={AMB} start={wf(scene, 0, 'ending')} end={L5} />
      <Label x={960} y={335} size={64} start={wf(scene, 0, 'ending')}><Tex tex={T`\text{ending: } ${tA}${tB}${tA}\text{, } ${tA} \text{ even}`} size={64} /></Label>
      <Win from={0} to={L5}>
        {GROUPS.map((g, r) => (
          <div key={g.a}>
            <EqSplit x={110} y={450 + r * 100} size={60} parts={[[tA + T`= ${g.a}`, starts[OFF[r]]]]} />
            {g.v.map((v, j) => {
              const k = OFF[r] + j;
              const keep = v === '696';
              return <Ending key={v} x={500 + j * 240} y={450 + r * 100} center={false} w={210} label={v} start={starts[k] + 2} greyAt={keep ? INF : sweep + k * 4} okAt={keep ? tot : INF} />;
            })}
          </div>
        ))}
        <Chip x={1520} y={450} center start={wf(scene, 3, 'all ten')} color={VIO} soft size={60}>all 10</Chip>
        <Chip x={1520} y={550} center start={fin[0]} color={MET} soft size={64}>69696</Chip>
        <EqSplit x={1520} y={650} center size={56} parts={[[T`3${tA}+2${tB}=36`, tot]]} />
        <EqSplit x={1520} y={745} center size={64} parts={[[T`\div 9 ${tOK}`, tot + 8]]} />
      </Win>
      <Win from={L5} to={INF}>
        <Card x={260} y={260} w={1400} h={520} start={L5} color={VIO} />
        <Label x={960} y={290} start={L5 + 6} size={72} weight={900}>When to use it</Label>
        <Label x={960} y={410} start={wf(scene, 5, 'pick')} size={60} weight={900} color={VIO}>when checking 8 first leaves fewer</Label>
        <Label x={960} y={540} start={wf(scene, 5, 'ten')} size={72} weight={900} color={AMB}>8 first: 10</Label>
        <Label x={960} y={640} start={wf(scene, 5, 'five')} size={72} weight={900} color={GRN}>9 first: 5</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Head: React.FC<{ v: string; slot: number; start: number; end: number }> = ({ v, slot, start, end }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f < end;
  return (
    <div style={{ position: 'absolute', left: 150 + slot * 190, top: 185, opacity: ease(f, start, 6) * (on ? 1 : 0.35), transform: `scale(${Math.min(1, pop(f, start))})`, background: RED, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>{v}</div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const d2 = sq(scene, 1, 'two seven two seven two', 'then');
  const d4 = sq(scene, 3, 'eight four eight four eight', 'picked');
  const d5 = sq(scene, 4, 'nine nine nine nine nine', 'took');
  const d6a = sq(scene, 5, 'eight nine eight nine eight', 'nine');
  const d6b = sq(scene, 5, 'nine eight nine eight nine', 'test');
  const TY = 300;
  const odd4 = wf(scene, 4, 'odd');
  const odd5 = wf(scene, 5, 'odd');
  return (
    <>
      <Card x={100} y={165} w={1700} h={540} start={0} />
      <Head v="9" slot={0} start={0} end={L(3)} />
      <Head v="12" slot={1} start={L(3)} end={L(4)} />
      <Head v="18" slot={2} start={L(4)} end={L(5)} />
      <Head v="17" slot={3} start={L(5)} end={INF} />
      {/* 9 */}
      <Win from={0} to={L(1)}>
        <EqSplit x={150} y={310} size={72} parts={[[tA + T`+` + tB, wf(scene, 0, 'a and b')]]} />
        <Label x={760} y={324} center={false} size={52} color={RED} start={wf(scene, 0, 'just')}>only 2 digits</Label>
        <EqSplit x={150} y={470} size={72} parts={[[tA + T`+` + tB + T`+` + tA + T`+` + tB + T`+` + tA, wf(scene, 0, 'five digits')]]} />
        <Label x={1330} y={484} center={false} size={52} color={OK} start={wf(scene, 0, 'five digits')}>5 digits</Label>
      </Win>
      <Win from={L(1)} to={L(3)}>
        <Strip pat="ABABA" cx={640} y={TY + 40} scale={0.8} vals={['2', '7', '2', '7', '2']} flips={d2} starts={d2} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        <EqSplit x={1100} y={TY + 20} size={64} parts={[[T`272 \div 8 ${tOK}`, wf(scene, 1, 'eight test')]]} />
        <EqSplit x={1100} y={TY + 130} size={64} parts={[[T`2 + 7`, wf(scene, 1, 'plus')], [T`= 9`, wf(scene, 1, 'makes')]]} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={1000} y={TY + 20} size={64} parts={[[T`2+7+2+7+2`, wf(scene, 2, 'add to')], [T`= \textcolor{#ef4343}{20}`, wf(scene, 2, 'twenty')]]} />
        <Label x={1000} y={TY + 150} center={false} size={52} color={RED} start={wf(scene, 2, 'not a multiple')}>20 is not a multiple of 9</Label>
      </Win>
      {/* 12 */}
      <Win from={L(3)} to={L(4)}>
        <Strip pat="ABABA" cx={640} y={TY + 40} scale={0.8} vals={['8', '4', '8', '4', '8']} flips={d4} starts={d4} />
        <EqSplit x={1100} y={TY + 20} size={64} parts={[[T`848 \div 8 ${tOK}`, wf(scene, 3, 'only the eight test')]]} />
        <EqSplit x={1000} y={TY + 150} size={60} parts={[[T`8+4+8+4+8`, wf(scene, 3, 'add to')], [T`= \textcolor{#ef4343}{32}`, wf(scene, 3, 'thirty two')]]} />
        <EqSplit x={1100} y={TY + 260} size={64} parts={[[T`\div 9 ${tNO}`, wf(scene, 3, 'thirty two', 1)]]} />
      </Win>
      {/* 18 */}
      <Win from={L(4)} to={L(5)}>
        <Strip pat="ABABA" cx={640} y={TY + 40} scale={0.8} vals={['9', '9', '9', '9', '9']} flips={d5} starts={d5} reds={[INF, INF, INF, INF, odd4]} />
        <Label x={1100} y={TY + 10} center={false} size={52} color={C.muted} start={wf(scene, 4, 'skipped')}>8 test skipped</Label>
        <EqSplit x={1100} y={TY + 110} size={64} parts={[[T`\div 9 ${tOK}`, wf(scene, 4, 'multiple of nine')]]} />
        <Label x={640} y={TY + 230} size={52} color={RED} start={odd4}>last tile odd</Label>
      </Win>
      {/* 17 */}
      <Win from={L(5)} to={INF}>
        <EqSplit x={150} y={TY - 10} size={72} parts={[[T`17`, wf(scene, 5, 'seventeen')], [T`= 8 + 9`, wf(scene, 5, 'eight and a nine')]]} />
        <Strip pat="ABABA" cx={560} y={TY + 130} scale={0.6} vals={['8', '9', '8', '9', '8']} flips={d6a} starts={d6a} />
        <EqSplit x={560} y={TY + 270} center size={60} parts={[[T`898 \div 8 ${tNO}`, wf(scene, 5, 'fails')]]} />
        <Strip pat="ABABA" cx={1360} y={TY + 130} scale={0.6} vals={['9', '8', '9', '8', '9']} flips={d6b} starts={d6b} reds={[INF, INF, INF, INF, odd5]} />
        <Label x={1360} y={TY + 270} size={52} color={RED} start={odd5}>last tile odd</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const gl = sq(scene, 0, 'a a b a a', 'form');
  return (
    <>
      <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard y={270} w={1800} sz={52} m1={wf(scene, 0, 'five digit number')} m2={wf(scene, 1, 'a plus b')} />
      <Strip pat="AABAA" cx={800} y={490} scale={0.9} glows={gl} />
      <Badge72 cx={800} y={490} sc={0.9} start={wf(scene, 1, 'seventy two')} />
      <EqSplit x={960} y={690} center size={96} parts={[[tA + T`+` + tB + T`= ?`, wf(scene, 1, 'what is')]]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard y={260} w={1240} sz={50} />
    <Strip pat="AABAA" cx={620} y={590} scale={0.75} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const PX = (k: number) => 330 + k * 420;
const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const fin = wf(scene, 5, 'twelve');
  const four = wf(scene, 0, 'four');
  const pr = sq(scene, 1, 'two one four two six three eight four', 'multiple of nine');
  const ends = ['122', '244', '366', '488'];
  const en = [wf(scene, 2, 'twenty two'), wf(scene, 2, 'forty four'), wf(scene, 2, 'sixty six'), wf(scene, 2, 'eighty eight')];
  const dg = sq(scene, 3, 'eight eight four eight eight', 'digits are');
  const only = wf(scene, 3, 'only');
  const times = wf(scene, 3, 'times');
  return (
    <>
      <Top pat="AABAA" vals={['8', '8', '4', '8', '8']} flips={dg} glows={[INF, INF, INF, INF, wf(scene, 0, 'last digit')]} />
      <Brk cx={960} y={TOPY} scale={TOPS} i0={2} i1={4} label="last 3 digits" color={AMB} start={wf(scene, 2, 'last three digits')} />
      <Win from={0} to={L3}>
        <Label x={960} y={330} size={64} start={wf(scene, 0, 'so a is even')}>{LA} is even</Label>
        <EqSplit x={960} y={430} center size={72} parts={[[T`\text{digit total} = 4${tA} + ${tB}`, four - 4]]} />
      </Win>
      <Win from={pr[0] - 6} to={L5}>
        {[0, 1, 2, 3].map((k) => (
          <div key={k}>
            <EqSplit x={PX(k)} y={535} center size={64} parts={[[tA + T`= ${[2, 4, 6, 8][k]}`, pr[2 * k]]]} />
            <EqSplit x={PX(k)} y={625} center size={64} parts={[[tB + T`= ${[1, 2, 3, 4][k]}`, pr[2 * k + 1]]]} />
          </div>
        ))}
        {ends.map((v, k) => (
          <Ending key={v} x={PX(k)} y={400} label={v} start={en[k] + 2} badAt={k < 3 ? only : INF} okAt={k === 3 ? times : INF} />
        ))}
        <EqSplit x={1400} y={735} center size={64} parts={[[T`488 = 8`, times], [T`\times 61 ${tOK}`, wf(scene, 3, 'sixty one')]]} />
        <Chip x={700} y={735} center start={dg[4] + 6} color={OK} size={64}>88488</Chip>
      </Win>
      <Win from={L5} to={L6}>
        <EqSplit x={960} y={400} center size={130} parts={[[tA + T`+` + tB + T`= ?`, L5 + 4]]} />
      </Win>
      <Win from={L6} to={INF}>
        <EqSplit x={780} y={400} center size={130} parts={[[T`8 + 4 =`, L6 + 2], [T`12`, fin]]} lastColor={OK} />
        <Confetti x={1500} y={430} start={fin} seed={9} />
        <Badge x={1500} y={430} value="12" start={fin} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const e = sq(scene, 1, 'seventy two eight nine');
  return (
    <>
      <Win from={0} to={L2}>
        <Strip pat="ABABA" cx={960} y={330} scale={0.9} />
        <Brk cx={960} y={330} scale={0.9} i0={0} i1={4} below={false} label="digit total" color={GRN} start={wf(scene, 0, 'digit total')} size={56} />
        <Brk cx={960} y={330} scale={0.9} i0={2} i1={4} label="the ending" color={AMB} start={wf(scene, 0, 'ending')} size={56} />
        <Label x={960} y={680} size={60} start={wf(scene, 0, 'two places')}>two places to look</Label>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <EqSplit x={960} y={200} center size={120} parts={[[T`72`, e[0]], [T`= 8`, e[2]], [T`\times 9`, e[3]]]} lastColor={GRN} />
        <Chip x={960} y={400} center start={wf(scene, 1, 'nine checks')} color={GRN} soft size={64}>9 → digit total</Chip>
        <Chip x={960} y={540} center start={wf(scene, 1, 'eight checks')} color={AMB} soft size={64}>8 → last 3 digits</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun cracking!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-nine': Nine,
  'sol1-eight': Eight,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the lock-code strip. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which Two', <span key="u" style={{ color: VIO }}>Digits?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: '50%', top: 0, transform: 'translateX(-50%) rotate(-3deg)', background: '#fff', border: `6px solid ${C.line}`, color: C.ink, borderRadius: 999, padding: '4px 44px', fontSize: 92, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>÷ 72</div>
      <div style={{ position: 'absolute', left: 0, top: 180, width: 660, height: 250, borderRadius: 40, background: '#22273d', boxShadow: '0 12px 30px rgba(30,40,80,0.3)' }} />
      <div style={{ position: 'absolute', left: 34, top: 224, display: 'flex', gap: 10 }}>
        {['A', 'B', 'A', 'B', 'A'].map((k, i) => (
          <div key={i} style={{ width: 106, height: 162, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900, fontStyle: 'italic', background: k === 'A' ? '#ece8ff' : '#dcf7ee', color: k === 'A' ? VIO : GRN, border: `7px solid ${k === 'A' ? VIO : GRN}` }}>{k}</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
