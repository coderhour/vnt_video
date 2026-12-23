import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-climb-or-fall-digits';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const UP = C.primary; // climbing
const DN = C.violet; // falling
const OK = C.green;
const AMB = C.amber;
const RED = C.red;
const GREY = '#9aa3b5';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (whisper-aligned words.json). Tokens are whitespace-separated, e.g. "eighty-four". */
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
/** Words the aligner put on one frame get a minimum gap so each one reveals visibly. */
const spread = (a: number[], g = 8) => a.reduce<number[]>((o, v, i) => [...o, i ? Math.max(v, o[i - 1] + g) : v], []);

const tc = (col: string, s: string | number) => T`\textcolor{${col}}{${s}}`;
const rc = (s: string | number) => tc(RED, s);
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: [number, number] }> = ({ x, y, w, h, start, end = INF, color = RED, dim }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = dim ? 1 - 0.55 * ease(f, dim[0], 10) : 1;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * o }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Round mark: green check or red cross. */
const Tick: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean; size?: number }> = ({ x, y, start, end = INF, ok = true, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = ok ? OK : RED;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg width={size} height={size} viewBox="0 0 90 90">
        <circle cx={45} cy={45} r={45} fill={col} />
        {ok ? <path d="M24 46 L38 60 L66 30" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M28 28 L62 62 M62 28 L28 62" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />}
      </svg>
    </div>
  );
};

// ---------- the digit staircase ----------
const TW = 110, TG = 12, TH = 100, BU = 40, SH = TH + 9 * BU;
const Stair: React.FC<{ digits: number[]; cx: number; base: number; scale?: number; color?: string; start?: number; end?: number; at?: number[]; hot?: number; hotAt?: number; tie?: number; cross?: number; crossSize?: number; base0?: boolean }> = ({
  digits, cx, base, scale = 1, color = UP, start, end = INF, at: ats, hot = -1, hotAt = INF, tie = INF, cross = INF, crossSize = 140, base0 = false,
}) => {
  const f = useCurrentFrame();
  const st = start ?? (ats ? ats[0] : 0);
  if ((f < st - 1 && !base0) || f >= end) return null;
  const n = digits.length;
  const Wd = n * TW + (n - 1) * TG;
  const o = (base0 ? 1 : ease(f, st, 8)) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: cx - Wd / 2, top: base - SH, width: Wd, height: SH, transformOrigin: '50% 100%', transform: `scale(${scale})`, opacity: o }}>
      <div style={{ position: 'absolute', left: -14, right: -14, bottom: -8, height: 8, borderRadius: 4, background: '#d5d9e4' }} />
      {digits.map((d, i) => {
        const s = ats ? ats[i] : st;
        if (f < s) return null;
        const bh = d === 0 ? 8 : d * BU;
        const isHot = hot === i && f >= hotAt;
        return (
          <div key={i} style={{ position: 'absolute', left: i * (TW + TG), bottom: 0, width: TW, height: bh + TH, transformOrigin: '50% 100%', transform: `scaleY(${Math.min(1.06, pop(f, s))})`, opacity: ease(f, s, 6) }}>
            <div style={{ height: TH, boxSizing: 'border-box', borderRadius: 20, background: color, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: isHot ? `8px solid ${AMB}` : 'none', boxShadow: isHot ? `0 0 22px ${AMB}` : 'none' }}>{d}</div>
            <div style={{ height: bh, background: color, opacity: 0.42, borderRadius: '0 0 8px 8px' }} />
          </div>
        );
      })}
      {f >= tie && (
        <>
          <div style={{ position: 'absolute', left: 0, top: -30, width: Wd, height: 22, boxSizing: 'border-box', borderTop: `8px solid ${RED}`, borderLeft: `8px solid ${RED}`, borderRight: `8px solid ${RED}`, opacity: ease(f, tie, 10) }} />
          <div style={{ position: 'absolute', left: 0, top: -100, width: Wd, textAlign: 'center', fontSize: 60, fontWeight: 900, color: RED, opacity: ease(f, tie, 10) }}>tie</div>
        </>
      )}
      {f >= cross && (
        <div style={{ position: 'absolute', left: Wd / 2 - crossSize / 2, top: 110 - (crossSize - 140) / 2, width: crossSize, height: crossSize, transform: `scale(${pop(f, cross)}) rotate(-8deg)` }}>
          <svg width={crossSize} height={crossSize} viewBox="0 0 90 90">
            <circle cx={45} cy={45} r={43} fill="#fff" stroke={RED} strokeWidth={6} />
            <path d="M26 26 L64 64 M64 26 L26 64" stroke={RED} strokeWidth={10} fill="none" strokeLinecap="round" />
          </svg>
        </div>
      )}
    </div>
  );
};

/** Empty n-slot frame; the middle slot can show a digit (mid) and glow. */
const SW = 130, SG = 30;
const Frame: React.FC<{ cx: number; y: number; n?: number; color: string; start?: number; end?: number; glow?: number; mid?: (f: number) => string; left?: (f: number) => string; right?: (f: number) => string; empty?: boolean }> = ({
  cx, y, n = 3, color, start = 0, end = INF, glow = INF, mid, left, right, empty = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const Wd = n * SW + (n - 1) * SG;
  return (
    <div style={{ position: 'absolute', left: cx - Wd / 2, top: y, width: Wd, display: 'flex', gap: SG, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => {
        const isMid = n === 3 && i === 1;
        const g = isMid && f >= glow;
        const v = isMid && mid ? mid(f) : n === 3 && i === 0 && left ? left(f) : n === 3 && i === 2 && right ? right(f) : '';
        return (
          <div key={i} style={{ width: SW, height: SW, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px ${empty ? 'dashed' : 'solid'} ${color}`, boxShadow: g ? `0 0 ${16 + 8 * Math.sin(f / 5)}px ${color}` : 'none', color, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
        );
      })}
    </div>
  );
};

/** Round digit chip (pools). mark: red cross or green check over it. */
const DR = 36;
const Dot: React.FC<{ x: number; y: number; d: number | string; start: number; end?: number; color: string; mark?: 'x' | 'ok'; markAt?: number; drop?: boolean }> = ({
  x, y, d, start, end = INF, color, mark, markAt = INF, drop = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.1, pop(f, start));
  const dy = drop ? (1 - ease(f, start, 14)) * -110 : 0;
  const bad = mark === 'x' && f >= markAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy, width: 2 * DR, height: 2 * DR, transform: `scale(${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ width: 2 * DR, height: 2 * DR, boxSizing: 'border-box', borderRadius: '50%', background: bad ? '#fff' : color, border: bad ? `6px solid ${RED}` : 'none', color: bad ? RED : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>{d}</div>
      {bad && <div style={{ position: 'absolute', left: -6, top: 2 * DR / 2 - 5, width: 2 * DR + 12, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-35deg)' }} />}
      {mark === 'ok' && f >= markAt && <Tick x={2 * DR - 4} y={6} start={markAt} size={46} />}
    </div>
  );
};

/** A chart column (width 100) with its value above and a digit under the baseline. */
const Col: React.FC<{ x: number; base: number; h: number; color: string; start: number; value?: string; axis?: string; axisAt?: number; ghost?: boolean; end?: number; w?: number; plain?: boolean }> = ({
  x, base, h, color, start, value, axis, axisAt, ghost = false, end = INF, w = 100, plain = false,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const ax = axisAt ?? start;
  const hh = ghost ? 8 : h * ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {f >= start && <div style={{ position: 'absolute', left: x - w / 2, top: base - hh, width: w, height: hh, borderRadius: '10px 10px 0 0', background: ghost ? GREY : color, opacity: ghost ? 0.7 : 1 }} />}
      {!plain && value !== undefined && f >= start && !ghost && (
        <div style={{ position: 'absolute', left: x - 70, top: base - hh - 60, width: 140, textAlign: 'center', fontSize: 52, fontWeight: 900, color, opacity: ease(f, start + 6, 6) }}>{value}</div>
      )}
      {!plain && axis !== undefined && f >= ax && <div style={{ position: 'absolute', left: x - 50, top: base + 8, width: 100, textAlign: 'center', fontSize: 50, fontWeight: 800, color: C.muted, opacity: ease(f, ax, 8) }}>{axis}</div>}
    </div>
  );
};

/** Highlighted words inside the question card. */
const Hl: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 700 }}>{children}</span>
  );
};
const UPSOFT = 'rgba(12, 194, 129, 0.28)';
const DNSOFT = 'rgba(123, 97, 255, 0.24)';

const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many three-digit numbers have digits that either <Hl on={m1} color={UPSOFT}>strictly increase</Hl> or <Hl on={m2} color={DNSOFT}>strictly decrease</Hl> <Hl on={m3} color="rgba(245,159,10,0.25)">from left to right</Hl>?
    </div>
  );
};

const CHOICES = ['84', '120', '168', '204', '240'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? DN : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** The row of ten digit cards 0-9. st returns per-card state at frame f. */
const CW = 90, CG = 14;
type CardSt = { liftAt?: number; glow?: boolean; dim?: boolean; lockAt?: number; strikeAt?: number };
const Cards: React.FC<{ y?: number; start?: number; end?: number; st?: (f: number, i: number) => CardSt }> = ({ y = 135, start = 0, end = INF, st }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x0 = (1920 - (10 * CW + 9 * CG)) / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: 10 }, (_, i) => {
        const s = st ? st(f, i) : {};
        const lift = s.liftAt !== undefined ? 70 * ease(f, s.liftAt, 10) : 0;
        const locked = s.lockAt !== undefined && f >= s.lockAt;
        const hot = lift > 5 || s.glow;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * (CW + CG), top: y + lift, width: CW, height: 110, boxSizing: 'border-box', borderRadius: 18, background: locked ? AMB : NEU, color: locked ? '#fff' : C.ink, border: `6px solid ${hot || locked ? AMB : '#cfd4e2'}`, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: s.dim ? 0.3 : 1, boxShadow: hot ? `0 0 14px ${AMB}` : 'none' }}>
            {i}
            {s.strikeAt !== undefined && f >= s.strikeAt && <div style={{ position: 'absolute', left: -8, top: 48, width: CW + 4, height: 10, borderRadius: 5, background: RED, transform: `rotate(-35deg) scaleX(${ease(f, s.strikeAt, 10)})` }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the three staircases of the hook (intro, then a strip) ----------
const Trio: React.FC<{ k: number; ats: number[][]; crossAt: number; end?: number; base0?: boolean }> = ({ k, ats, crossAt, end, base0 }) => {
  const big = [460, 960, 1460];
  const sm = [700, 960, 1220];
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const defs: [number[], string][] = [[[1, 2, 3], UP], [[9, 8, 7], DN], [[9, 9, 9], GREY]];
  return (
    <>
      {defs.map(([d, col], i) => (
        <Stair key={i} digits={d} color={col} cx={lerp(big[i], sm[i])} base={lerp(800, 322)} scale={lerp(1, 0.38)} at={ats[i]} end={end} base0={base0} cross={i === 2 ? crossAt : INF} />
      ))}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = spread(sq(scene, 0, 'one two three'));
  const b = spread(sq(scene, 0, 'nine eight seven', 'and'));
  const c = sq(scene, 0, 'nine nine nine', 'never');
  return (
    <>
      <Trio k={0} ats={[a, b, c]} crossAt={c[2] + 8} base0 />
      <Label x={710} y={190} start={0} size={60} weight={900}>Franklin&apos;s list</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'eighty-four'), wf(scene, 3, 'one hundred twenty'), wf(scene, 3, 'one hundred sixty-eight'), wf(scene, 3, 'two hundred four'), wf(scene, 3, 'two hundred forty')];
  return (
    <>
      <Trio k={k} ats={[[-99, -99, -99], [-99, -99, -99], [-99, -99, -99]]} crossAt={-99} end={at(scene, 1)} />
      <QCard y={360} w={1800} sz={52} m1={wf(scene, 1, 'strictly increase')} m2={wf(scene, 2, 'strictly decrease')} m3={wf(scene, 2, 'from left to right')} />
      <ChoiceRow x={120} y={640} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const up = sq(scene, 1, 'one two three', 'climbing');
  const dn = sq(scene, 1, 'nine eight seven', 'falling');
  const mx = sq(scene, 1, 'one five two', 'mixed');
  return (
    <>
      <Chip x={960} y={150} center start={wf(scene, 0, 'strictly')} color={AMB} soft size={56}>Strictly = no ties</Chip>
      <Stair digits={[9, 9, 9]} color={GREY} cx={420} base={800} scale={0.8} start={wf(scene, 0, 'no')} tie={wf(scene, 0, 'ties')} end={L1} />
      <Chip x={330} y={250} start={wf(scene, 0, 'bigger')} color={UP} size={54}>▲ each digit bigger</Chip>
      <Chip x={1010} y={250} start={wf(scene, 0, 'smaller')} color={DN} size={54}>▼ each digit smaller</Chip>
      <Stair digits={[1, 2, 3]} color={UP} cx={400} base={800} scale={0.75} at={spread(up)} />
      <Tick x={400} y={575} start={Math.max(...up) + 18} size={80} />
      <Stair digits={[9, 8, 7]} color={DN} cx={960} base={800} scale={0.75} at={spread(dn)} />
      <Tick x={960} y={395} start={Math.max(...dn) + 18} size={80} />
      <Stair digits={[1, 5, 2]} color={GREY} cx={1520} base={800} scale={0.75} at={spread(mx)} />
      <Tick x={1440} y={520} start={wf(scene, 1, 'are')} ok={false} size={80} />
      <Label x={1500} y={490} center={false} start={wf(scene, 1, 'are')} color={RED} size={54}>mixed</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={480} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: climbing ----------
const CH = 140; // chart pitch
const SolUp: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const mid4 = wf(scene, 1, 'four');
  const pl = spread(sq(scene, 1, 'one two three', 'smaller'));
  const zeroAt = wf(scene, 1, 'zero');
  const leadAt = wf(scene, 1, 'lead');
  const pr = spread(sq(scene, 2, 'five six seven eight nine', 'bigger'));
  const Tm = sq(scene, 3, 'seven twelve fifteen sixteen fifteen twelve seven', 'are');
  const vals = [7, 12, 15, 16, 15, 12, 7];
  const t2 = wf(scene, 3, 'two');
  const t8 = wf(scene, 3, 'eight');
  const mid = (f: number) => {
    if (f < mid4) return '';
    if (f < t2) return '4';
    let d = 2;
    Tm.forEach((t, k) => { if (f >= t) d = 2 + k; });
    return String(d);
  };
  const CX = (d: number) => 400 + CH * (d - 1);
  const BASE = 770;
  const sumRow = wf(scene, 5, 'add');
  return (
    <>
      <Label x={1010} y={128} start={wf(scene, 0, 'climbing')} size={64} weight={900} color={UP}>Climbing numbers</Label>
      <Stair digits={[1, 2, 3]} color={UP} cx={190} base={330} scale={0.7} start={wf(scene, 0, 'climbing')} />
      <Frame cx={1010} y={205} color={UP} start={wf(scene, 0, 'around')} glow={wf(scene, 0, 'middle')} mid={mid} />
      {/* L2: the first digit */}
      {[1, 2, 3].map((d, i) => <Dot key={d} x={360 + 80 * i} y={234} d={d} start={pl[i]} end={L3} color={UP} />)}
      <Dot x={360 + 240} y={234} d={0} start={zeroAt} end={L3} color={GREY} mark="x" markAt={leadAt} />
      <Label x={556} y={345} start={wf(scene, 1, 'smaller')} end={L3} color={UP}>smaller than 4</Label>
      <Label x={640} y={405} start={leadAt} end={L3} color={RED} size={50}>0 can&apos;t lead</Label>
      {/* L3: the last digit */}
      {[5, 6, 7, 8, 9].map((d, i) => <Dot key={d} x={1255 + 80 * i} y={234} d={d} start={pr[i]} end={L3} color={UP} />)}
      <Label x={1451} y={345} start={wf(scene, 2, 'bigger')} end={L3} color={UP}>bigger than 4</Label>
      <EqSplit x={1010} y={440} center end={wf(scene, 3, 'products')} parts={[[T`3 \times 5 =`, wf(scene, 2, 'three')], [tc(UP, '15'), wf(scene, 2, 'fifteen')]]} />
      {/* L4: the chart */}
      {vals.map((v, k) => (
        <Col key={k} x={CX(k + 2)} base={BASE} h={v * 15} color={UP} start={Tm[k]} value={String(v)} axis={String(k + 2)} axisAt={k === 0 ? t2 : k === 6 ? t8 : Tm[k]} />
      ))}
      <Col x={CX(1)} base={BASE} h={0} color={GREY} ghost start={wf(scene, 4, 'one')} axis="1" />
      <Col x={CX(9)} base={BASE} h={0} color={GREY} ghost start={wf(scene, 4, 'nine')} axis="9" />
      <Label x={CX(1)} y={535} start={wf(scene, 4, 'zero')} size={48} color={RED}>needs a 0 in front</Label>
      <Label x={CX(9)} y={535} start={wf(scene, 4, 'nothing')} size={48} color={RED}>nothing bigger</Label>
      {/* L5 */}
      <EqSplit x={150} y={370} parts={[[T`7 + 12 + 15 + 16 + 15 + 12 + 7 =`, sumRow], [tc(UP, '84'), wf(scene, 5, 'eighty-four')]]} />
      <Chip x={1330} y={365} start={wf(scene, 5, 'eighty-four')} color={UP} size={54}>84 climbing</Chip>
    </>
  );
};

// ---------- solution 1: falling ----------
const SolDown: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4), L7 = at(scene, 8), L8 = at(scene, 9);
  const mid4 = wf(scene, 2, 'four');
  const oneAt = wf(scene, 4, 'one');
  const T5 = sq(scene, 6, 'eight fourteen eighteen twenty twenty eighteen fourteen eight', 'are');
  const vals = [8, 14, 18, 20, 20, 18, 14, 8];
  const mid = (f: number) => {
    if (f < mid4) return '';
    if (f < oneAt) return '4';
    let d = 1;
    T5.forEach((t, k) => { if (f >= t) d = 1 + k; });
    return String(d);
  };
  const CX = (d: number) => 700 + CH * (d - 1);
  const BASE = 770;
  const zero1 = wf(scene, 1, 'zero');
  const st960 = spread(sq(scene, 1, 'nine six zero', 'twist'));
  const lf = sq(scene, 2, 'five nine', 'is');
  const lp = [0, 1, 2, 3, 4].map((k) => Math.round(lf[0] + ((lf[1] - lf[0]) * k) / 4));
  const zz = sq(scene, 2, 'zero three', 'choices');
  const rp = [zz[0] + 6, Math.round((zz[0] + zz[1]) / 2) + 4, zz[1]];
  const st910 = sq(scene, 4, 'nine one zero', 'with');
  const sumAt = wf(scene, 7, 'add');
  const hundred = wf(scene, 7, 'one hundred twenty');
  const slide = (f: number, s: number, d = 24) => ease(f, s, d);
  const tl = (f: number) => slide(f, L8); // teal pill
  const f0 = useCurrentFrame();
  const pl = wf(scene, 9, 'one hundred twenty');
  const tx = 60 + (500 - 60) * tl(f0);
  const ty = 560 + (470 - 560) * tl(f0);
  const px = 1440 + (1020 - 1440) * slide(f0, pl);
  const py = 125 + (470 - 125) * slide(f0, pl);
  const pillBase: React.CSSProperties = { position: 'absolute', width: 400, boxSizing: 'border-box', textAlign: 'center', borderRadius: 999, padding: '8px 0', fontSize: 54, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' };
  const D = wf(scene, 10, 'two hundred four');
  const dEnd = lineEnd(scene, 10);
  return (
    <>
      <Label x={1010} y={128} start={wf(scene, 0, 'falling')} size={64} weight={900} color={DN}>Falling numbers</Label>
      <Stair digits={[9, 8, 7]} color={DN} cx={190} base={520} scale={0.7} start={wf(scene, 0, 'falling')} />
      {/* mini climbing chart + badge, left */}
      {[7, 12, 15, 16, 15, 12, 7].map((v, k) => <Col key={k} x={130 + 62 * k} base={BASE} h={v * 8} color={UP} start={0} w={44} plain end={L8} />)}
      <div style={{ ...pillBase, left: tx, top: ty, background: UP, opacity: ease(f0, 0, 10) }}>84 climbing</div>
      {/* L0 frame and labels */}
      <Frame cx={1010} y={205} color={DN} start={wf(scene, 0, 'first')} end={L7} glow={mid4 - 3} mid={mid} left={(f) => (f >= st910[0] && f < T5[0] ? '9' : '')} right={(f) => (f >= st910[2] && f < T5[0] ? '0' : '')} />
      <Label x={850} y={345} start={wf(scene, 0, 'bigger')} end={at(scene, 2)} color={DN}>bigger</Label>
      <Label x={1170} y={345} start={wf(scene, 0, 'smaller')} end={at(scene, 2)} color={DN}>smaller</Label>
      {/* L1: the twist */}
      <Dot x={1255} y={234} d={0} start={zero1} end={L4} color={DN} mark="ok" markAt={zero1 + 10} drop />
      <Stair digits={[9, 6, 0]} color={DN} cx={960} base={820} scale={0.7} at={st960} end={L4} />
      {/* L2: pools */}
      {[5, 6, 7, 8, 9].map((d, i) => <Dot key={d} x={360 + 80 * i} y={234} d={d} start={lp[i]} end={L4} color={DN} />)}
      {[1, 2, 3].map((d, i) => <Dot key={d} x={1255 + 80 * (i + 1)} y={234} d={d} start={rp[i]} end={L4} color={DN} />)}
      <Label x={556} y={345} start={wf(scene, 2, 'five choices')} end={L4} color={DN}>5 choices</Label>
      <Label x={1411} y={345} start={wf(scene, 2, 'four choices')} end={L4} color={DN}>4 choices</Label>
      <EqSplit x={1010} y={395} center end={wf(scene, 4, 'a middle')} parts={[[T`5 \times 4 =`, wf(scene, 3, 'five')], [tc(DN, '20'), wf(scene, 3, 'twenty')]]} />
      {/* L4-L5: the chart */}
      <Col x={CX(0)} base={BASE} h={0} color={GREY} ghost start={wf(scene, 5, 'zero')} axis="0" end={L7} />
      <Col x={CX(9)} base={BASE} h={0} color={GREY} ghost start={wf(scene, 5, 'nine')} axis="9" end={L7} />
      <Label x={CX(0)} y={400} w={320} start={wf(scene, 5, 'zero')} end={at(scene, 6)} size={48} color={RED}>nothing smaller after</Label>
      <Label x={CX(9) - 90} y={400} w={300} start={wf(scene, 5, 'nothing')} end={at(scene, 6)} size={48} color={RED}>nothing bigger in front</Label>
      {vals.map((v, k) => (
        <Col key={k} x={CX(k + 1)} base={BASE} h={v * 12} color={DN} start={T5[k]} value={String(v)} axis={String(k + 1)} axisAt={k === 0 ? oneAt : k === 7 ? wf(scene, 4, 'eight') : T5[k]} end={L7} />
      ))}
      <EqSplit x={1010} y={365} center end={L7} parts={[[T`8 + 14 + 18 + 20 + 20 + 18 + 14 + 8 =`, sumAt], [tc(DN, '120'), hundred]]} />
      {f0 >= hundred && (
        <div style={{ ...pillBase, left: px, top: py, background: DN, transform: `scale(${pop(f0, hundred)})`, opacity: 1 }}>120 falling</div>
      )}
      {/* L7: no overlap */}
      <Win from={L7} to={L8}>
        <div style={{ position: 'absolute', left: 760 - 155, top: 520 - 155, width: 310, height: 310, boxSizing: 'border-box', borderRadius: '50%', border: `8px solid ${UP}`, background: 'rgba(12,194,129,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: UP }}>climb</div>
        <div style={{ position: 'absolute', left: 1160 - 155, top: 520 - 155, width: 310, height: 310, boxSizing: 'border-box', borderRadius: '50%', border: `8px solid ${DN}`, background: 'rgba(123,97,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: DN }}>fall</div>
      </Win>
      <Label x={960} y={700} start={wf(scene, 8, 'no way')} end={L8} color={RED} size={56}>can&apos;t do both</Label>
      {/* L8-L9: the sum */}
      <Label x={960} y={478} start={wf(scene, 9, 'plus')} end={INF} size={64} weight={900}>+</Label>
      <Label x={1480} y={478} start={wf(scene, 9, 'makes')} end={INF} size={64} weight={900}>=</Label>
      <Label x={1530} y={470} center={false} start={D} size={84} weight={900} color={OK}>204</Label>
      <ChoiceRow x={330} y={700} size={56} start={wf(scene, 9, 'makes')} greenAt={wf(scene, 10, 'choice')} />
      <Confetti x={1620} y={520} start={dEnd} seed={4} />
      <Chime start={dEnd} />
    </>
  );
};

// ---------- solution 2: pick three digits ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const L3 = L(3), L5 = L(5), L6 = L(6), L7 = L(7), L8 = L(8), L9 = L(9), L10 = L(10);
  const f = useCurrentFrame();
  // L0: 2, 5, 8 lift
  const lift = sq(scene, 0, 'two five eight', 'like');
  // L1 staircases
  const up = spread(sq(scene, 1, 'two five eight'), 10);
  const dn = spread(sq(scene, 1, 'eight five two', 'climbs'), 10);
  // L3 picks
  const ten = wf(scene, 3, 'ten');
  const nine = wf(scene, 3, 'nine', 0, 0, 1);
  const eight = wf(scene, 3, 'eight');
  const o6 = wf(scene, 4, 'six');
  // L6 lifts
  const lz = spread(sq(scene, 6, 'zero four seven', 'like'), 14);
  const cardSt = (ff: number, i: number): CardSt => {
    if (ff < L3) {
      const k = [2, 5, 8].indexOf(i);
      return k >= 0 ? { liftAt: lift[k] } : {};
    }
    if (ff < L(4)) {
      if (ff < nine) return { glow: ff >= ten };
      if (ff < eight) return i === 7 ? { dim: true } : { glow: true };
      return i === 7 || i === 3 ? { dim: true } : { glow: true };
    }
    if (ff >= L6 && ff < L7) {
      const k = [0, 4, 7].indexOf(i);
      return k >= 0 ? { liftAt: lz[k] } : {};
    }
    if (ff >= L7 && ff < L8) {
      if (i === 0) return { lockAt: wf(scene, 7, 'zero') };
      return { glow: ff >= wf(scene, 7, 'one') };
    }
    return {};
  };
  const orders = ['258', '285', '528', '582', '825', '852'];
  const oStart = [0, 1, 2, 3, 4, 5].map((k) => o6 + 6 * k);
  const divide = wf(scene, 4, 'divide');
  const hundred = wf(scene, 4, 'one hundred twenty');
  return (
    <>
      <Cards start={wf(scene, 0, 'shortcut')} end={L10} st={cardSt} />
      <Label x={960} y={345} start={wf(scene, 0, 'three')} end={L(2)} size={54} color={AMB}>3 different digits</Label>
      {/* L1 */}
      <Stair digits={[2, 5, 8]} color={UP} cx={520} base={800} scale={0.8} at={up} end={L3} />
      <Label x={690} y={600} center={false} start={wf(scene, 1, 'climbs')} end={L3} size={56} color={UP}>climbs</Label>
      <Stair digits={[8, 5, 2]} color={DN} cx={1400} base={800} scale={0.8} at={dn} end={L3} />
      <Label x={1570} y={600} center={false} start={wf(scene, 1, 'falls')} end={L3} size={56} color={DN}>falls</Label>
      {/* L2 */}
      <Win from={wf(scene, 2, 'three')} to={divide}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 350, display: 'flex', justifyContent: 'center', gap: 28, alignItems: 'center' }}>
          <FlowChip start={wf(scene, 2, 'three')} color={AMB} text="any 3 digits" />
          <span style={{ fontSize: 56, fontWeight: 900, opacity: ease(f, wf(scene, 2, 'one'), 8) }}>→</span>
          <FlowChip start={wf(scene, 2, 'climbing')} color={UP} text="1 climbing order" />
          <span style={{ fontSize: 56, fontWeight: 900, opacity: ease(f, wf(scene, 2, 'falling'), 8) }}>+</span>
          <FlowChip start={wf(scene, 2, 'falling')} color={DN} text="1 falling order" />
        </div>
      </Win>
      {/* L3 */}
      <EqSplit x={960} y={250} center gap={9} end={L5} parts={[[T`10`, ten], [T`{}\times 9`, nine], [T`{}\times 8`, eight], [T`=`, wf(scene, 3, 'is')], [tc(AMB, '720'), wf(scene, 3, 'seven hundred twenty')]]} />
      {/* L4 */}
      {orders.map((o, k) => <Chip key={o} x={330 + k * 210} y={505} start={oStart[k]} end={L5} color={AMB} soft size={52}>{o}</Chip>)}
      <EqSplit x={960} y={380} center end={L8} parts={[[T`720 \div 6 =`, divide], [tc(OK, '120'), hundred]]} />
      <Chip x={1330} y={385} start={wf(scene, 4, 'sets')} end={L8} color={OK} size={54}>120 sets</Chip>
      {/* L5 */}
      <Stair digits={[8, 5, 2]} color={DN} cx={400} base={800} scale={0.75} at={[wf(scene, 5, 'falling'), wf(scene, 5, 'falling') + 8, wf(scene, 5, 'falling') + 16]} hot={0} hotAt={wf(scene, 5, 'biggest')} end={L6 + 40} />
      <Label x={760} y={540} center={false} start={wf(scene, 5, 'falling')} end={L6 + 40} size={54} color={DN} w={560}>every set → 1 falling number</Label>
      <Label x={760} y={690} center={false} start={wf(scene, 5, 'never')} end={L6 + 40} size={54} color={RED} w={560}>biggest is never 0</Label>
      {/* L6 */}
      <Stair digits={[0, 4, 7]} color={UP} cx={1560} base={800} scale={0.7} at={lz} hot={0} hotAt={wf(scene, 6, 'front')} end={wf(scene, 6, 'forty-seven')} />
      <Stair digits={[4, 7]} color={UP} cx={1560} base={800} scale={0.7} start={wf(scene, 6, 'forty-seven')} end={L8} />
      <Tick x={1740} y={680} ok={false} start={wf(scene, 6, 'forty-seven') + 12} end={L8} size={96} />
      {/* L7 */}
      <EqSplit x={140} y={500} end={wf(scene, 7, 'halved')} parts={[[T`9 \times 8`, wf(scene, 7, 'nine', 0, 0, 1)]]} />
      <EqSplit x={140} y={500} end={L9} parts={[[T`\dfrac{9 \times 8}{2} =`, wf(scene, 7, 'halved')], [tc(AMB, '36'), wf(scene, 7, 'thirty-six')]]} />
      <Chip x={140} y={720} start={wf(scene, 7, 'thirty-six')} end={L9} color={AMB} soft size={54}>36 sets with 0</Chip>
      {/* L8 */}
      <EqSplit x={1000} y={440} end={L9 + 60} parts={[[T`120`, wf(scene, 8, 'one hundred twenty')], [T`{}-36`, wf(scene, 8, 'minus')], [T`=`, wf(scene, 8, 'leaves')], [tc(UP, '84'), wf(scene, 8, 'eighty-four')]]} />
      <Chip x={1530} y={435} start={wf(scene, 8, 'climb')} end={L9 + 60} color={UP} size={54}>climb</Chip>
      <EqSplit x={1000} y={535} end={L9 + 60} parts={[[tc(DN, T`{}+120`), wf(scene, 8, 'one hundred twenty', 0, 0, 1)]]} />
      <Chip x={1300} y={530} start={wf(scene, 8, 'fall')} end={L9 + 60} color={DN} size={54}>fall</Chip>
      {/* L9 */}
      <EqSplit x={960} y={670} center end={INF} parts={[[T`84 + 120 =`, L9 + 4], [tc(OK, '204'), wf(scene, 9, 'two hundred four')]]} size={72} />
      <ChoiceRow x={330} y={770} size={56} start={L9} end={L10} greenAt={L9 + 8} />
      <Chime start={lineEnd(scene, 9)} />
      {/* L10 */}
      <Chip x={960} y={300} center start={wf(scene, 10, 'when')} color={AMB} size={60}>When to use it</Chip>
      <Label x={960} y={410} start={wf(scene, 10, 'when the digits')} size={56} color={C.ink}>Digits must be in order → count the digit sets</Label>
    </>
  );
};
const FlowChip: React.FC<{ start: number; color: string; text: string }> = ({ start, color, text }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ opacity: ease(f, start, 8), transform: `scale(${0.9 + 0.1 * ease(f, start, 10)})`, background: '#fff', color, border: `4px solid ${color}`, borderRadius: 999, padding: '8px 28px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</span>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = [0, 1, 2, 3].map((i) => at(scene, i));
  const GX = [60, 990], GY = [135, 495], CWD = 870, CHT = 340;
  const pos = [[GX[0], GY[0]], [GX[1], GY[0]], [GX[0], GY[1]], [GX[1], GY[1]]];
  const val = ['84', '120', '168', '240'];
  const letters = ['A', 'B', 'C', 'E'];
  const vAt = [wf(scene, 0, 'eighty-four'), wf(scene, 1, 'one hundred twenty'), wf(scene, 2, 'one hundred sixty-eight'), wf(scene, 3, 'two hundred forty')];
  const dimOf = (i: number) => (i < 3 ? 1 - 0.55 * ease(f, S[i + 1] + (i === 2 ? 45 : 0), 10) : 1);
  const rowC = wf(scene, 2, 'eighty-four');
  const strikeC = rowC + 14;
  const hundred = wf(scene, 3, 'one hundred twenty');
  const strikeE = hundred + 30;
  const lead = wf(scene, 3, 'lead');
  const collapse = wf(scene, 3, 'number') + 4;
  const G = (i: number, children: React.ReactNode) => <div style={{ position: 'absolute', inset: 0, opacity: dimOf(i) }}>{children}</div>;
  return (
    <>
      {pos.map(([x, y], i) => (
        <div key={i}>
          {G(i, (
            <>
              <Card x={x} y={y} w={CWD} h={CHT} start={vAt[i] - 4} color={RED} />
              <Label x={x + 36} y={y + (i === 3 ? 8 : 16)} center={false} start={vAt[i]} size={64} weight={900} color={RED}>{letters[i]} · {val[i]}</Label>
            </>
          ))}
        </div>
      ))}
      {G(0, (
        <>
          <Chip x={GX[0] + 36} y={GY[0] + 130} start={wf(scene, 0, 'climbing')} color={UP} size={54}>84 climbing</Chip>
          <Chip x={GX[0] + 36} y={GY[0] + 240} start={wf(scene, 0, 'forgets')} color={GREY} soft size={50}>falling: forgot</Chip>
        </>
      ))}
      {G(1, (
        <>
          <Chip x={GX[1] + 36} y={GY[0] + 130} start={wf(scene, 1, 'falling')} color={DN} size={54}>120 falling</Chip>
          <Chip x={GX[1] + 36} y={GY[0] + 240} start={wf(scene, 1, 'alone')} color={GREY} soft size={50}>climbing: forgot</Chip>
        </>
      ))}
      {G(2, (
        <>
          <Label x={GX[0] + 36} y={GY[1] + 110} center={false} start={wf(scene, 2, 'falling')} size={52} color={DN}>falling without 0 =</Label>
          <Label x={GX[0] + 600} y={GY[1] + 110} center={false} start={wf(scene, 2, 'eighty-four')} size={56} color={DN}>84</Label>
          <div style={{ position: 'absolute', left: GX[0] + 720, top: GY[1] + 22, width: 70, height: 84, boxSizing: 'border-box', borderRadius: 14, background: NEU, border: '5px solid #cfd4e2', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, wf(scene, 2, 'zero'), 8) }}>0</div>
          <Strike x={GX[0] + 710} y={GY[1] + 62} w={90} start={wf(scene, 2, 'out')} />
          <EqSplit x={GX[0] + 36} y={GY[1] + 200} parts={[[T`84 \times 2 = 168`, rowC]]} />
          <Strike x={GX[0] + 26} y={GY[1] + 245} w={430} start={strikeC} />
        </>
      ))}
      <Stair digits={[0, 4, 7]} color={UP} cx={GX[1] + 290} base={GY[1] + 330} scale={0.7} at={[lead, lead + 8, lead + 16]} end={collapse} />
      <Stair digits={[4, 7]} color={UP} cx={GX[1] + 290} base={GY[1] + 330} scale={0.7} start={collapse} />
      <Tick x={GX[1] + 80} y={GY[1] + 250} ok={false} start={collapse + 10} size={70} />
      <EqSplit x={GX[1] + 420} y={GY[1] + 80} parts={[[tc(UP, '120'), hundred], [W('climbing'), hundred + 3]]} size={56} />
      <EqSplit x={GX[1] + 420} y={GY[1] + 150} parts={[[tc(DN, '+ 120'), hundred + 8], [W('falling'), hundred + 11]]} size={56} />
      <EqSplit x={GX[1] + 420} y={GY[1] + 230} parts={[[T`120 \times 2 = 240`, hundred + 16]]} size={56} />
      <Strike x={GX[1] + 410} y={GY[1] + 272} w={400} start={strikeE} />
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ y: number; sz: number; w: number; hl?: number }> = ({ y, sz, w, hl = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many <Hl on={hl} color="rgba(245,159,10,0.3)">four-digit</Hl> numbers have digits that strictly increase or strictly decrease?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={UP} size={56}>Your turn!</Chip>
    <VQ y={250} sz={58} w={1800} hl={wf(scene, 0, 'four-digit')} />
    <Frame cx={960} y={600} n={4} color={AMB} start={wf(scene, 0, 'four-digit')} empty />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={UP} size={52}>Your turn!</Chip>
    <VQ y={230} sz={48} w={1240} />
    <Frame cx={680} y={560} n={4} color={AMB} empty />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L4 = at(scene, 4), L5 = at(scene, 5);
  const end = lineEnd(scene, 6);
  const lifts = spread(sq(scene, 0, 'nine six four zero', 'digits'), 10);
  const fall = wf(scene, 1, 'falls');
  const st = [fall, fall + 10, fall + 20, wf(scene, 1, 'zero')];
  const ord = sq(scene, 2, 'four three two one', 'in');
  const nf = sq(scene, 3, 'ten nine eight seven');
  const nc = sq(scene, 4, 'nine eight seven six', 'skip');
  const cardSt = (ff: number, i: number): CardSt => {
    if (ff < L2) {
      const k = [9, 6, 4, 0].indexOf(i);
      return k >= 0 ? { liftAt: lifts[k] } : {};
    }
    if (ff >= L4 && ff < L5 + 60) return i === 0 ? { strikeAt: wf(scene, 4, 'zero') } : {};
    return {};
  };
  const RX = 790;
  return (
    <>
      <Cards y={110} start={0} st={cardSt} />
      <Chip x={60} y={330} start={wf(scene, 0, 'four')} color={AMB} soft size={54}>4 digits</Chip>
      <Stair digits={[9, 6, 4, 0]} color={DN} cx={330} base={800} scale={0.75} at={st} hot={3} hotAt={wf(scene, 1, 'sit')} />
      <Label x={525} y={640} center={false} w={250} start={wf(scene, 1, 'sit')} size={48} color={DN}>0 can sit at the end</Label>
      {/* L2: where 24 comes from */}
      <EqSplit x={RX} y={265} color={AMB} parts={[[T`4`, ord[0]], [T`{}\times 3`, ord[1]], [T`{}\times 2`, ord[2]], [T`{}\times 1 = 24`, ord[3]]]} end={L2 + (at(scene, 3) - L2)} />
      <Label x={1530} y={262} center={false} start={wf(scene, 2, 'orders')} size={52} color={AMB}>24 orders</Label>
      {/* L3 */}
      <EqSplit x={RX} y={265} parts={[[T`10`, nf[0]], [T`\times 9`, nf[1]], [T`\times 8`, nf[2]], [T`\times 7`, nf[3]]]} end={wf(scene, 3, 'over')} />
      <EqSplit x={RX} y={250} parts={[[T`\dfrac{10 \times 9 \times 8 \times 7}{24} =`, wf(scene, 3, 'over')], [tc(DN, '210'), wf(scene, 3, 'two hundred ten')]]} />
      <Chip x={1500} y={335} start={wf(scene, 3, 'falling')} color={DN} size={50}>210 falling</Chip>
      {/* L4 */}
      <EqSplit x={RX} y={440} parts={[[T`9`, nc[0]], [T`\times 8`, nc[1]], [T`\times 7`, nc[2]], [T`\times 6`, nc[3]]]} end={wf(scene, 4, 'over')} />
      <EqSplit x={RX} y={425} parts={[[T`\dfrac{9 \times 8 \times 7 \times 6}{24} =`, wf(scene, 4, 'over')], [tc(UP, '126'), wf(scene, 4, 'one hundred twenty-six')]]} />
      <Chip x={1480} y={500} start={wf(scene, 4, 'one hundred twenty-six')} color={UP} size={50}>126 climbing</Chip>
      {/* L5-L6 */}
      <EqSplit x={RX + 90} y={640} parts={[[tc(DN, '210'), wf(scene, 5, 'two hundred ten')], [T`+`, wf(scene, 5, 'plus')], [tc(UP, '126'), wf(scene, 5, 'one hundred twenty-six')], [T`=`, wf(scene, 5, 'makes')], [tc(OK, '336'), wf(scene, 6, 'three hundred thirty-six')]]} size={64} />
      <Chip x={1480} y={625} start={wf(scene, 6, 'three hundred thirty-six')} color={OK} size={54}>336 numbers</Chip>
      <Confetti x={1560} y={560} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L0 = (p: string, s = 0, o = 0) => wf(scene, 0, p, s, o);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', gap: 24, alignItems: 'center' }}>
        <FlowChip start={L0('three')} color={AMB} text="3 different digits" />
        <FlowChip start={L0('one')} color={UP} text="1 climbing order" />
        <FlowChip start={wf(scene, 0, 'one', 0, 0, 1)} color={DN} text="1 falling order" />
      </div>
      <Stair digits={[2, 5, 8]} color={UP} cx={620} base={800} scale={0.7} start={L0('climbing')} />
      <Stair digits={[8, 5, 2]} color={DN} cx={1300} base={800} scale={0.7} start={L0('falling')} />
      <Label x={960} y={320} start={wf(scene, 1, 'end')} size={60} weight={900} color={DN}>0 can END a falling number</Label>
      <Label x={960} y={410} start={wf(scene, 1, 'never')} size={60} weight={900} color={UP}>never LEAD a climbing one</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Does it climb, or fall? Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-up': SolUp,
  'sol1-down': SolDown,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two big staircases (123 climbs, 987 falls) and a struck 999. No 0, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Only <span style={{ color: UP }}>Up</span></span>, <span key="b">or <span style={{ color: DN }}>Down?</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Stair digits={[1, 2, 3]} color={UP} cx={150} base={520} scale={0.72} start={-20} />
      <Stair digits={[9, 8, 7]} color={DN} cx={520} base={520} scale={0.72} start={-20} />
      <Stair digits={[9, 9, 9]} color={GREY} cx={150} base={340} scale={0.45} start={-20} cross={-20} crossSize={260} />
    </div>
  </ThumbFrame>
);

export type { Scene };
