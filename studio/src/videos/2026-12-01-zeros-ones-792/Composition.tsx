import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-zeros-ones-792';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;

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
/** Frame of the word at token index k of line i. */
const wi = (s: Scene, i: number, k: number, off = 0) => s.lines[i].from + WS(s, i)[k][1] + off;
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string, sz = 60) => <span style={{ fontSize: sz, fontWeight: 800 }}>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: INK }}>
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, children,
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A red cross drawn with two bars (no font dependency). */
const Cross: React.FC<{ x: number; y: number; size: number; start: number; end?: number; color?: string }> = ({ x, y, size, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, opacity: ease(f, start, 5) * (1 - ease(f, end - 7, 7)) }}>
      <path d="M18 18 L82 82 M82 18 L18 82" stroke={color} strokeWidth={16} strokeLinecap="round" />
    </svg>
  );
};
/** A green tick drawn as a path. */
const TickMark: React.FC<{ x: number; y: number; size: number; start: number; end?: number; color?: string }> = ({ x, y, size, start, end = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, opacity: ease(f, start, 5) * (1 - ease(f, end - 7, 7)) }}>
      <path d="M15 55 L40 80 L86 24" stroke={color} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
};

// ---------- digit tiles ----------
const TS = 72; // tile size
const TG = 6; // tile gap
const TP = TS + TG;
const ONE_BG = '#fff';
const ZERO_BG = '#e8eaf1';

const TileBox: React.FC<{ left: number; top: number; d: string; size?: number; opacity?: number; scale?: number; ring?: string | null; rot?: number }> = ({
  left, top, d, size = TS, opacity = 1, scale = 1, ring = null, rot = 0,
}) => {
  const one = d === '1';
  const blank = d === '_';
  const zero = d === '0';
  return (
    <div style={{ position: 'absolute', left, top, width: size, height: size, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, opacity, transform: `scale(${scale}) rotate(${rot}deg)`,
      background: one ? ONE_BG : zero ? ZERO_BG : '#f0f2f8', color: one ? INK : '#9aa1b2',
      border: ring ? `6px solid ${ring}` : one ? `5px solid ${INK}` : blank ? '4px dashed #cfd4e2' : '4px solid #cfd4e2',
      boxShadow: ring ? `0 0 14px ${ring}` : one ? '0 3px 8px rgba(30,40,80,0.15)' : 'none' }}>
      {blank ? '' : d}
    </div>
  );
};

type RowProps = {
  x: number; y: number; ds: string; start: number | ((i: number) => number); end?: number;
  mark?: (i: number) => number; sign?: (i: number) => '+' | '-';
  op?: (i: number, f: number) => number; ring?: (i: number, f: number) => string | null; dx?: (i: number, f: number) => number; dig?: (i: number, f: number) => string;
};
/** A row of tiles; each pops at its own frame, optional +/- place markers underneath. */
const TileRow: React.FC<RowProps> = ({ x, y, ds, start, end = INF, mark, sign, op, ring, dx, dig }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const out = 1 - ease(f, end - 7, 7);
  return (
    <>
      {ds.split('').map((d0, i) => {
        const s = typeof start === 'function' ? start(i) : start;
        if (f < s) return null;
        const left = x + i * TP + (dx ? dx(i, f) : 0);
        const mk = mark ? mark(i) : INF;
        const sg = sign ? sign(i) : '+';
        const o = (op ? op(i, f) : 1) * out;
        return (
          <div key={i}>
            <TileBox left={left} top={y} d={dig ? dig(i, f) : d0} opacity={o * ease(f, s, 5)} scale={Math.min(1.08, pop(f, s))} ring={ring ? ring(i, f) : null} />
            {f >= mk && (
              <div style={{ position: 'absolute', left, top: y + TS + 2, width: TS, textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: 1.1, color: sg === '+' ? GRN : VIO, opacity: ease(f, mk, 6) * o }}>{sg === '+' ? '+' : '−'}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

/** One tile moving through keyframes [frame, x, y]; pops in at the first keyframe. */
const Mover: React.FC<{ kf: [number, number, number][]; d?: string; end?: number; wob?: number; wobEnd?: number; ring?: (f: number) => string | null }> = ({ kf, d = '1', end = INF, wob = INF, wobEnd = INF, ring }) => {
  const f = useCurrentFrame();
  if (f < kf[0][0] || f >= end) return null;
  const fr: number[] = [];
  kf.forEach(([t], i) => fr.push(i === 0 ? t : Math.max(t, fr[i - 1] + 1)));
  const opt = { ...clamp, easing: Easing.inOut(Easing.cubic) };
  const xx = interpolate(f, fr, kf.map((k) => k[1]), opt);
  const yy = interpolate(f, fr, kf.map((k) => k[2]), opt);
  const rot = f >= wob && f < wobEnd ? 14 * Math.sin((f - wob) / 3) * Math.min(1, (f - wob) / 8) : 0;
  return <TileBox left={xx} top={yy} d={d} scale={Math.min(1.08, pop(f, kf[0][0]))} opacity={ease(f, kf[0][0], 5) * (1 - ease(f, end - 7, 7))} rot={rot} ring={ring ? ring(f) : null} />;
};

const Bucket: React.FC<{ x: number; y: number; w?: number; plus: boolean; start: number; end?: number; labelSize?: number }> = ({ x, y, w = 760, plus, start, end = INF, labelSize = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = plus ? GRN : VIO;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o }}>
      <div style={{ textAlign: 'center', fontSize: labelSize, fontWeight: 900, color: col, marginBottom: 8 }}>{plus ? '+ spots' : '− spots'}</div>
      <div style={{ height: 120, boxSizing: 'border-box', border: `6px solid ${col}`, borderRadius: 24, background: plus ? 'rgba(12,194,129,0.10)' : 'rgba(123,97,255,0.10)' }} />
    </div>
  );
};
const BX = [100, 1060]; // bucket left edges
const BY = 410; // bucket label top
const SLOT_Y = BY + 74 + 24; // tile top inside the bucket box
const slotX = (plus: boolean, j: number) => BX[plus ? 0 : 1] + 30 + j * TP;

// ---------- the three tests ----------
const Tests: React.FC<{ labels?: string[]; appear?: number[]; active?: number; activeAt?: number; tick?: number[]; y?: number }> = ({
  labels = ['8', '9', '11'], appear = [0, 0, 0], active = -1, activeAt = 0, tick = [INF, INF, INF], y = 140,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {labels.map((lb, i) => {
        if (f < appear[i]) return null;
        const ticked = f >= tick[i];
        const act = active === i && f >= activeAt && !ticked;
        const p = pop(f, appear[i]);
        const col = ticked ? OK : act ? AMB : '#b8bfd0';
        return (
          <div key={i} style={{ position: 'absolute', left: 960 + (i - 1) * 420, top: y, transform: `translateX(-50%) scale(${Math.min(1.05, p) * (act ? 1.06 : 1)})`, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap',
            background: ticked ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${col}`, borderRadius: 999, padding: '6px 30px 6px 18px', fontSize: 56, fontWeight: 900, color: INK, boxShadow: act ? `0 0 18px ${AMB}` : '0 4px 14px rgba(30,40,80,0.08)' }}>
            <div style={{ width: 54, height: 54, boxSizing: 'border-box', borderRadius: 12, border: `5px solid ${col}`, background: ticked ? OK : '#fff', position: 'relative' }}>
              {ticked && <TickMark x={5} y={5} size={34} start={tick[i]} color="#fff" />}
            </div>
            <span>÷ {lb}</span>
          </div>
        );
      })}
    </>
  );
};

// ---------- question card and the five choice chips ----------
const PROMPT_A = 'The ';
const QMark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 700 }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <QMark on={on}>{children}</QMark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; pad?: string }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, pad = '16px 44px' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: pad, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {PROMPT_A}{mk(m1, 'smallest positive multiple of 792')} that uses {mk(m2, 'only the digits 0 and 1')} has {mk(m3, 'how many digits')}?
    </div>
  );
};
const CHOICES = ['12', '18', '20', '21', '27'];
const ChoiceRow: React.FC<{ y: number; size: number; x?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ y, size, x = 960, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 1000, top: y, width: 2000, display: 'flex', justifyContent: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
    <div style={{ display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, display: 'flex', gap: 14 }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <span>{c}{green ? ' ✓' : ''}</span>
          </div>
        );
      })}
    </div>
    </div>
  );
};

/** Nico's red sticky note. */
const Note: React.FC<{ x: number; y: number; scale?: number; opacity?: number; twelveAt: number }> = ({ x, y, scale = 1, opacity = 1, twelveAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(-3deg) scale(${scale})`, opacity, background: '#fde8e8', border: `6px solid ${RED}`, borderRadius: 18, padding: '14px 44px', fontSize: 72, fontWeight: 900, color: INK, whiteSpace: 'nowrap', boxShadow: '0 10px 28px rgba(239,67,67,0.22)' }}>
      Nico: <span style={{ color: RED, opacity: ease(f, twelveAt, 8) }}>12 digits</span>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nico = wf(scene, 0, 'nico');
  const wrong = wf(scene, 0, 'wrong');
  const slide = ease(f, nico, 16);
  return (
    <>
      <QCard x={160} y={220} w={1600} sz={64} pad="24px 56px" />
      <Note x={960 + (1 - slide) * 700} y={640} opacity={slide} twelveAt={wf(scene, 0, 'twelve')} />
      <Cross x={1260} y={560} size={190} start={wrong} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'twelve'), wf(scene, 3, 'eighteen'), wf(scene, 3, 'twenty'), wf(scene, 3, 'twenty-one'), wf(scene, 3, 'twenty-seven')];
  const noteK = ease(f, 0, 24);
  return (
    <>
      <QCard x={160 - 100 * k} y={220 + 40 * k} w={1600 + 200 * k} sz={64 - 12 * k} pad={`${24 - 8 * k}px ${56 - 12 * k}px`} m1={wf(scene, 1, 'smallest')} m2={wf(scene, 2, 'only')} m3={wf(scene, 2, 'how')} />
      <Note x={960 + 600 * noteK} y={640 - 470 * noteK} scale={1 - 0.3 * noteK} opacity={1 - ease(f, 20, 20)} twelveAt={0} />
      <ChoiceRow y={560} size={60} start={12} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const zero = wf(scene, 0, 'zero');
  const one = wf(scene, 0, 'one');
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow y={345} size={48} />
      <Label x={100} y={480} center={false} size={52} color={C.muted} start={wf(scene, 0, 'so')}>What we know</Label>
      <Chip x={100} y={570} start={wf(scene, 0, 'every')} color={VIO} soft size={56}>every digit: 0 or 1</Chip>
      <TileBox left={900} top={578} d="0" size={64} opacity={ease(useCurrentFrame(), zero, 6)} />
      <TileBox left={980} top={578} d="1" size={64} opacity={ease(useCurrentFrame(), one, 6)} />
      <Chip x={100} y={700} start={wf(scene, 0, 'divides')} color={GRN} soft size={56}>divides evenly by 792</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={680} y={500} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: split 792 ----------
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const s792 = wf(scene, 0, 'seven');
  const r = sq(scene, 1, 'seven eight ninety-nine nine eleven');
  const nn = wf(scene, 1, 'ninety-nine', 0, 0, 1);
  const tre = (x: number, y: number, t: string, s: number, col: string) => (
    <div style={{ position: 'absolute', left: x - 70, top: y - 70, width: 140, height: 140, borderRadius: '50%', boxSizing: 'border-box', background: '#fff', border: `6px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: INK, transform: `scale(${Math.min(1.05, pop(f, s))})`, opacity: ease(f, s, 6) * (1 - ease(f, L2 - 6, 6)) }}>{t}</div>
  );
  const line = (x1: number, y1: number, x2: number, y2: number, s: number) => (
    <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * ease(f, s, 12)} y2={y1 + (y2 - y1) * ease(f, s, 12)} stroke="#b8bfd0" strokeWidth={8} strokeLinecap="round" />
  );
  const RX = 1290, RY2 = 300;
  return (
    <>
      {/* L0: the big 792 */}
      <Label x={960} y={330} start={s792} end={L1 + 4} size={220} weight={900}>792</Label>
      {/* L1: the tree */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, L2 - 6, 6) }}>
        {line(RX, RY2 + 70, 1040, 520 - 70, r[1])}
        {line(RX, RY2 + 70, 1540, 520 - 70, nn)}
        {line(1540, 520 + 70, 1340, 720 - 70, r[3])}
        {line(1540, 520 + 70, 1740, 720 - 70, r[4])}
      </svg>
      {tre(RX, RY2, '792', r[0], VIO)}
      {tre(1040, 520, '8', r[1], GRN)}
      {tre(1540, 520, '99', nn, VIO)}
      {tre(1340, 720, '9', r[3], GRN)}
      {tre(1740, 720, '11', r[4], GRN)}
      <EqSplit x={80} y={400} end={L2} parts={[[T`792 =\;`, r[0]], [T`8 \;\times\;`, r[1]], [T`99`, nn - 6]]} />
      <EqSplit x={80} y={540} end={L2} parts={[[T`99 =\;`, nn], [T`9 \;\times\;`, r[3]], [T`11`, r[4]]]} />
      {/* L2: three tests */}
      <Tests appear={sq(scene, 2, 'eight nine eleven')} y={150} />
      <Chip x={960} y={400} center start={wf(scene, 2, 'share')} color={VIO} soft size={56}>no shared factor except 1</Chip>
      <Chip x={960} y={540} center start={wf(scene, 2, 'three')} color={GRN} size={64}>3 tests</Chip>
    </>
  );
};

// ---------- solution 1: eight ----------
const EndingCell: React.FC<{ x: number; y: number; text: string; val?: string; start: number; xAt?: number; dimAt?: number; glowAt?: number }> = ({ x, y, text, val, start, xAt = INF, dimAt = INF, glowAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const bad = f >= xAt;
  const glow = f >= glowAt;
  const col = glow ? OK : bad ? RED : '#cfd4e2';
  const o = ease(f, start, 8) * (1 - 0.6 * ease(f, dimAt, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 330, height: 92, boxSizing: 'border-box', borderRadius: 20, background: glow ? 'rgba(33,196,93,0.16)' : '#fff', border: `5px solid ${col}`, boxShadow: glow ? `0 0 22px ${OK}` : 'none', opacity: o, transform: `scale(${glow ? 1 + 0.05 * pop(f, glowAt) : 1})`, display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', fontSize: 56, fontWeight: 900 }}>
      <span>{text}</span>
      {bad && val && val !== text.replace(/^0+/, '') && <span style={{ color: C.muted, fontSize: 52, opacity: ease(f, xAt, 6) }}>= {val}</span>}
      {bad && <Cross x={270} y={14} size={56} start={xAt} />}
    </div>
  );
};
const ENDINGS = ['000', '001', '010', '011', '100', '101', '110', '111'];
const EVAL = ['0', '1', '10', '11', '100', '101', '110', '111'];

const Eight: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L3 = at(scene, 3);
  const RX = 417;
  const ending = wf(scene, 3, 'end');
  const xs = [0, 1, 2, 3, 5, 8, 11].map((k) => wi(scene, 2, k, 4));
  const zero3 = wf(scene, 3, 'zero');
  const tickAt = lineEnd(scene, 3);
  return (
    <>
      <Tests active={0} activeAt={0} tick={[tickAt, INF, INF]} />
      <TileRow x={RX} y={290} ds="______________" start={(i) => 4 + i * 2} dig={(i, f) => (i >= 11 && f >= ending ? '0' : '_')} />
      <div style={{ position: 'absolute', left: RX + 11 * TP, top: 374, width: 3 * TP - TG, height: 14, borderLeft: `6px solid ${VIO}`, borderRight: `6px solid ${VIO}`, borderBottom: `6px solid ${VIO}`, boxSizing: 'border-box', opacity: ease(useCurrentFrame(), wf(scene, 0, 'last'), 10) }} />
      <Label x={RX + 11 * TP + (3 * TP - TG) / 2} y={392} size={52} color={VIO} start={wf(scene, 0, 'last')}>last 3 digits</Label>
      {ENDINGS.map((t, k) => {
        const col = k % 4, row = Math.floor(k / 4);
        return <EndingCell key={k} x={264 + col * 354} y={500 + row * 120} text={t} val={EVAL[k]} start={wf(scene, 1, 'eight') + k * 3}
          xAt={k === 0 ? INF : xs[k - 1]} dimAt={k === 0 ? INF : L3} glowAt={k === 0 ? zero3 : INF} />;
      })}
      <Label x={960} y={740} start={wf(scene, 2, 'none')} end={L3} size={56} color={RED}>none divides by 8</Label>
      <Label x={960} y={740} start={wf(scene, 3, 'only')} size={56} color={OK}>000 is the only ending left</Label>
    </>
  );
};

// ---------- solution 1: nine ----------
const Nine: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const pat = '110100110101';
  const X0 = 960 - (12 * TP - TG) / 2;
  const pills = sq(scene, 1, 'nine eighteen twenty-seven');
  const nOnes = wf(scene, 1, 'number');
  const tickAt = lineEnd(scene, 1);
  return (
    <>
      <Tests active={1} activeAt={0} tick={[0, tickAt, INF]} />
      <EqSplit x={960} y={290} center parts={[[W('digit sum =', 68), wf(scene, 0, 'add')], [W('a multiple of 9', 68), wf(scene, 0, 'multiple')]]} size={72} />
      <TileRow x={X0} y={440} ds={pat} start={(i) => wf(scene, 0, 'up') + i * 3} op={(i, f) => (pat[i] === '0' ? 1 - 0.7 * ease(f, wf(scene, 1, 'zeros'), 12) : 1)} />
      <Label x={X0} y={600} center={false} size={56} start={nOnes}>number of ones:</Label>
      {['9', '18', '27', '…'].map((p, i) => (
        <Chip key={i} x={X0 + 560 + i * 190} y={596} start={i < 3 ? pills[i] : wf(scene, 1, 'on')} color={GRN} soft size={56}>{p}</Chip>
      ))}
      <Label x={960} y={730} size={52} color={C.muted} start={L1 + 8} end={INF}>zeros add nothing</Label>
    </>
  );
};

// ---------- solution 1: eleven ----------
const Eleven: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const pat = '110110101101';
  const X0 = 960 - (12 * TP - TG) / 2;
  const m = sq(scene, 0, 'plus minus plus minus');
  const mark = (i: number) => {
    const p = 11 - i;
    return p < 4 ? m[p] : m[3] + (p - 3) * 5;
  };
  const sign = (i: number) => ((11 - i) % 2 === 0 ? '+' : '-');
  const ones = sq(scene, 3, 'nine five four five four');
  const five = ones[1], four = ones[2];
  const eq = wf(scene, 4, 'equal');
  const nine5 = wf(scene, 5, 'nine');
  const rowX = 609;
  const kfs = Array.from({ length: 9 }, (_, i) => {
    const t0 = ones[0] + i * 3;
    const drop = i < 5 ? five + i * 6 : four + (i - 5) * 6;
    const to = i < 5 ? [slotX(true, i), SLOT_Y] : [slotX(false, i - 5), SLOT_Y];
    const kf: [number, number, number][] = [[t0, rowX + i * TP, 260], [drop, rowX + i * TP, 260], [drop + 18, to[0], to[1]]];
    if (i === 4) kf.push([eq, to[0], to[1]], [eq + 20, 928, SLOT_Y]);
    kf.push([nine5 + i * 2, i === 4 ? 928 : to[0], to[1]], [nine5 + i * 2 + 20, slotX(true, i), SLOT_Y]);
    return kf;
  });
  return (
    <>
      <Tests active={2} activeAt={0} tick={[0, 0, INF]} />
      {/* L0..L2: the 12-tile row with place markers */}
      <TileRow x={X0} y={260} ds={pat} start={wf(scene, 0, 'eleven')} end={L3} mark={mark} sign={sign} />
      <Bucket x={BX[0]} y={BY} plus start={wf(scene, 1, 'add')} />
      <Bucket x={BX[1]} y={BY} plus={false} start={wf(scene, 1, 'take')} />
      <EqSplit x={960} y={650} center end={L3} parts={[[<span key="a" style={{ fontSize: 60 }}>(ones on <span style={{ color: GRN }}>+</span>)</span>, wf(scene, 1, 'ones')], [W('−'), wf(scene, 1, 'take')], [<span key="b" style={{ fontSize: 60 }}>(ones on <span style={{ color: VIO }}>−</span>)</span>, wf(scene, 1, 'ones', 0, 0, 1)]]} />
      <EqSplit x={960} y={735} center end={L3} parts={[[W('… = a multiple of'), wf(scene, 2, 'multiple')], [W('11,'), wf(scene, 2, 'eleven')], [W('like 0'), wf(scene, 2, 'like')]]} />
      {/* L3..L5: nine ones */}
      {kfs.map((kf, i) => <Mover key={i} kf={kf} wob={i === 4 ? eq + 24 : INF} wobEnd={nine5} />)}
      <EqSplit x={960} y={650} center end={L4} parts={[[T`5`, five], [T`-`, ones[3]], [T`4`, ones[4] + 0], [T`= 1`, wf(scene, 3, 'is')]]} />
      <Chip x={960} y={745} center start={wf(scene, 3, 'no')} end={L4} color={RED} size={52}>not a multiple of 11</Chip>
      <Label x={960} y={650} start={eq - 6} end={L5} size={60} color={RED}>2 equal piles?</Label>
      <EqSplit x={960} y={625} center end={INF} parts={[[W('biggest gap:'), wf(scene, 5, 'with')], [W('9 − 0 = 9'), nine5 + 4], [W('< 11'), wf(scene, 5, 'eleven')]]} size={60} />
      <Chip x={960} y={705} center start={wf(scene, 5, 'nine', 0, 0, 1)} color={RED} size={60}>9 ones always fail</Chip>
    </>
  );
};

// ---------- solution 1: build ----------
const Build: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const X0 = 144;
  const nn = sq(scene, 0, 'eighteen nine nine');
  const lines1 = sq(scene, 1, 'eighteen plus minus nine nine');
  const ds = '111111111111111111000';
  const sign = (i: number) => ((20 - i) % 2 === 0 ? '+' : '-');
  const zeros = wf(scene, 2, 'three');
  const end = lineEnd(scene, 4);
  const tickAt = lineEnd(scene, 1);
  const mkf = (i: number) => (i < 18 ? lines1[1] + i * 3 : zeros + 6);
  return (
    <>
      <Tests active={2} activeAt={0} tick={[0, 0, tickAt]} />
      {/* L0: buckets */}
      <Chip x={960} y={300} center start={nn[0]} end={L1} color={GRN} size={56}>18 ones</Chip>
      <Bucket x={BX[0]} y={BY} plus start={nn[1] - 10} end={L1} />
      <Bucket x={BX[1]} y={BY} plus={false} start={nn[2] - 10} end={L1} />
      {Array.from({ length: 9 }, (_, j) => (
        <Mover key={`p${j}`} kf={[[nn[1] + j * 3, slotX(true, j), SLOT_Y]]} end={L1} />
      ))}
      {Array.from({ length: 9 }, (_, j) => (
        <Mover key={`m${j}`} kf={[[nn[2] + j * 2, slotX(false, j), SLOT_Y]]} end={L1} />
      ))}
      {/* L1..: the 21-slot row (18 ones, then three zeros) */}
      <TileRow x={X0} y={310} ds={ds.slice(0, 18)} start={(i) => lines1[0] + 10 + i * 2} mark={mkf} sign={sign} />
      <TileRow x={X0 + 18 * TP} y={310} ds="___" start={lines1[0] + 10 + 18 * 2} mark={(i) => lines1[1] + 54 + i * 3} sign={(i) => ((2 - i) % 2 === 0 ? '+' : '-')} />
      <TileRow x={X0 + 18 * TP} y={310} ds="000" start={zeros} mark={(i) => zeros + 8 + i * 3} sign={(i) => ((2 - i) % 2 === 0 ? '+' : '-')} />
      <EqSplit x={960} y={500} center end={L2} parts={[[<span key="p" style={{ fontSize: 64, fontWeight: 900, color: GRN, marginRight: 70 }}>+ : 9</span>, lines1[3]], [<span key="m" style={{ fontSize: 64, fontWeight: 900, color: VIO }}>− : 9</span>, lines1[4]]]} size={64} />
      <EqSplit x={960} y={560} center end={L3} parts={[[W('at least 18 ones', 64), wf(scene, 2, 'at')], [W('+ 3 zeros', 64), wf(scene, 2, 'three', 0, 0, 1)]]} size={64} />
      {/* L3, L4 */}
      <EqSplit x={960} y={580} center end={INF} parts={[[T`18 + 3 =`, L3 + 4]]} size={72} />
      <BoxFill start={wf(scene, 4, 'twenty-one')} at={L3} />
      <ChoiceRow y={730} size={56} start={L3 + 6} greenAt={end - 6} />
      <Confetti x={1180} y={600} start={end - 6} seed={21} />
      <Chime start={end} />
    </>
  );
};
/** The empty box after `18 + 3 =` (L4) that fills with 21 on the answer line. */
const BoxFill: React.FC<{ start: number; at: number }> = ({ start, at: a }) => {
  const f = useCurrentFrame();
  if (f < a + 4) return null;
  const filled = f >= start;
  return (
    <div style={{ position: 'absolute', left: 1160, top: 556, width: 150, height: 110, boxSizing: 'border-box', borderRadius: 18, border: `6px ${filled ? 'solid' : 'dashed'} ${filled ? OK : '#b8bfd0'}`, background: filled ? 'rgba(33,196,93,0.16)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: OK, opacity: ease(f, a + 4, 8), transform: `scale(${filled ? Math.min(1.2, pop(f, start)) : 1})` }}>
      {filled ? '21' : ''}
    </div>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const X0 = 144;
  const ds = '111111111111111111000';
  const split = wf(scene, 1, 'written');
  const sp = ease(f, split - 6, 16);
  const dx = (i: number) => (i < 9 ? -20 : i < 18 ? 20 : 40) * sp;
  const nines = sq(scene, 1, 'eighteen nine written nine billion');
  const b = sq(scene, 5, 'eight nine eleven');
  const zeroRing = (i: number, ff: number) => (i >= 18 && ff >= wf(scene, 4, 'zeros') && ff < L5 ? AMB : null);
  const blockRing = (i: number, ff: number) => (i < 9 && ff >= L2 + 4 && ff < L3 ? AMB : null);
  const ring = (i: number, ff: number) => zeroRing(i, ff) ?? blockRing(i, ff);
  const tenAt = wf(scene, 3, 'one');
  const markersAt = wf(scene, 3, 'plus');
  const G = '{,}';
  return (
    <>
      <TileRow x={X0} y={240} ds={ds} start={(i) => 4 + i} dx={(i) => dx(i)} ring={ring} />
      <Label x={X0 + 4 * TP + 24 - 20} y={326} size={48} color={C.muted} start={nines[1]} end={L5}>9 ones</Label>
      <Label x={X0 + 13 * TP + 22} y={326} size={48} color={C.muted} start={nines[2] + 4} end={L5}>9 ones</Label>
      <EqSplit x={110} y={420} end={L5} size={56} parts={[
        [T`111${G}111${G}111${G}111${G}111${G}111`, nines[0]],
        [T`= 111${G}111${G}111`, wf(scene, 1, 'nine', 0, 0, 1)],
        [T`\times 1${G}000${G}000${G}001`, nines[4]],
      ]} />
      {/* L2: nine ones -> divides by 9 */}
      <EqSplit x={960} y={560} center end={L3} parts={[[T`1 + 1 + \cdots + 1 =`, L2 + 4], [T`9`, wf(scene, 2, 'nine', 0, 0, 1)]]} size={64} />
      <Chip x={960} y={680} center start={wf(scene, 2, 'divides')} end={L3} color={OK} size={60}>÷ 9</Chip>
      {/* L3: one billion and one -> divides by 11 */}
      <TileRow x={960 - (10 * TP - TG) / 2} y={520} ds="1000000001" start={(i) => tenAt + i * 2} end={L4} mark={(i) => (i === 9 ? markersAt : i === 0 ? wf(scene, 3, 'minus') : INF)} sign={(i) => (i === 9 ? '+' : '-')} />
      <EqSplit x={960} y={700} center end={L4} parts={[[T`1 - 1 = 0`, wf(scene, 3, 'zero')]]} size={64} />
      <Chip x={1420} y={690} start={wf(scene, 3, 'eleven')} end={L4} color={OK} size={60}>÷ 11</Chip>
      {/* L4: three zeros -> times 1000 -> divides by 8 */}
      <EqSplit x={960} y={520} center end={L5} parts={[[T`\times 1000`, wf(scene, 4, 'times')]]} size={64} />
      <EqSplit x={960} y={630} center end={L5} parts={[[T`1000 =`, wf(scene, 4, 'one', 0, 0, 1)], [T`8 \times 125`, wf(scene, 4, 'eight')]]} size={64} />
      <Chip x={1420} y={715} start={wf(scene, 4, 'one hundred')} end={L5} color={OK} size={60}>÷ 8</Chip>
      {/* L5: the three tags gather */}
      <Chip x={600} y={400} center start={b[0]} color={OK} size={60}>÷ 8</Chip>
      <Chip x={960} y={400} center start={b[1]} color={OK} size={60}>÷ 9</Chip>
      <Chip x={1320} y={400} center start={b[2]} color={OK} size={60}>÷ 11</Chip>
      <EqSplit x={960} y={510} center parts={[[T`8 \times 9 \times 11 = 792`, wf(scene, 5, 'inside')]]} size={72} />
      <TickMark x={1520} y={506} size={90} start={wf(scene, 5, 'inside', 0, 8)} />
      <Chip x={960} y={650} center start={wf(scene, 5, 'when')} color={VIO} soft size={52}>When to use it: to prove an answer really works</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const hs: [string, number][] = [
    ['A · 12', wf(scene, 0, 'twelve')], ['B · 18', wf(scene, 1, 'eighteen')], ['C · 20', wf(scene, 2, 'twenty')], ['E · 27', wf(scene, 3, 'twenty-seven')],
  ];
  const ends = [L1, L2, L3, INF];
  const hdr = hs.map(([t, s], i) => {
    if (f < s) return null;
    const voiced = f >= s && f < ends[i] + 2;
    return (
      <div key={i} style={{ position: 'absolute', left: 100 + i * 440, top: 170, background: RED, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', opacity: (voiced ? 1 : 0.35) * ease(f, s, 6), transform: `scale(${Math.min(1.05, pop(f, s))})` }}>{t}</div>
    );
  });
  const X0 = 144;
  const a = sq(scene, 0, 'nine three eight nine eleven');
  const c = sq(scene, 2, 'two three hundred not');
  const tests: [string, number, boolean][] = [['÷ 8', a[2], true], ['÷ 9', a[3], true], ['÷ 11', a[4], false]];
  return (
    <>
      <Card x={80} y={285} w={1760} h={540} start={0} />
      {hdr}
      {/* A: 9 ones + 000 */}
      <TileRow x={960 - (12 * TP - TG) / 2} y={330} ds="111111111000" start={(i) => (i < 9 ? a[0] + i * 2 : a[1] + (i - 9) * 4)} end={L1} />
      {tests.map(([t, s, ok], i) => (
        <div key={i}>
          <Chip x={290 + i * 510} y={470} start={s} end={L1} color={ok ? OK : RED} soft size={60}>{t}</Chip>
          {ok ? <TickMark x={290 + i * 510 + 190} y={474} size={64} start={s + 8} end={L1} /> : <Cross x={290 + i * 510 + 230} y={474} size={64} start={s + 8} end={L1} />}
        </div>
      ))}
      <EqSplit x={960} y={640} center end={L1} parts={[[T`9 + 3 =`, a[1]], [T`12`, wf(scene, 0, 'twelve') + 150]]} size={72} />
      {/* B: forgotten zeros */}
      <TileRow x={X0} y={340} ds="111111111111111111" start={(i) => wf(scene, 1, 'only') + i * 2} end={L2} />
      <TileRow x={X0 + 18 * TP} y={340} ds="000" start={wf(scene, 1, 'forgetting')} end={L2} op={() => 0.35} ring={() => '#b8bfd0'} />
      <Label x={X0 + 18 * TP + (3 * TP - TG) / 2} y={430} size={52} color={RED} start={wf(scene, 1, 'forgetting')} end={L2}>forgotten</Label>
      <Chip x={960} y={560} center start={L1 + 4} end={L2} color={AMB} size={60}>only the ones: 18</Chip>
      <Label x={960} y={680} size={56} start={wf(scene, 1, 'three')} end={L2}>3 zeros left out</Label>
      {/* C: only two zeros */}
      <TileRow x={960 - (20 * TP - TG) / 2} y={340} ds="11111111111111111100" start={(i) => L2 + 4 + i} end={L3} ring={(i, ff) => (i >= 17 && ff >= c[2] - 20 ? VIO : null)} />
      <Label x={960 - (20 * TP - TG) / 2 + 18.5 * TP} y={430} size={56} color={VIO} start={wf(scene, 2, 'hundred')} end={L3}>100</Label>
      <EqSplit x={960} y={520} center end={L3} parts={[[T`18 + 2 =`, c[0]], [T`20`, c[0] + 4]]} size={64} />
      <Strike x={1000 - 280} y={552} w={560} start={c[3] - 4} end={L3} />
      <EqSplit x={960} y={650} center end={L3} parts={[[T`100 \div 8 \text{ is not a whole number}`, c[3] - 4]]} size={60} />
      {/* E: 27 */}
      <EqSplit x={960} y={470} center parts={[[T`27`, wf(scene, 3, 'twenty-seven')], [T`> 21`, wf(scene, 3, 'twenty-one')]]} size={96} />
      <Chip x={960} y={640} center start={wf(scene, 3, 'too')} color={RED} size={64}>too many</Chip>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Smallest positive multiple of <b>264</b> using only the digits 0 and 1: how many digits?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const h = sq(scene, 1, 'two eight thirty-three', 'start');
  return (
    <>
      <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={60} y={300} w={1800} sz={60} />
      <EqSplit x={960} y={560} center size={80} parts={[[T`264 =\;`, h[0]], [T`8 \;\times\;`, h[1]], [T`33`, h[2]]]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={290} w={1240} sz={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const a = sq(scene, 0, 'thirty-three three eleven eight three');
  const p = sq(scene, 1, 'three six nine', 'multiple of three');
  const t3 = wf(scene, 2, 'three'), t6 = wf(scene, 2, 'six');
  const six = sq(scene, 3, 'six three');
  const end = lineEnd(scene, 4);
  const G3 = 400;
  return (
    <>
      <Tests labels={['8', '3', '11']} appear={[a[3], a[1], a[2]]} tick={[a[4] + 16, lineEnd(scene, 1), wf(scene, 2, 'three', 0, 0, 1) + 6]} />
      {/* L1: factors + zeros */}
      <Win from={0} to={L2}>
        <EqSplit x={110} y={260} parts={[[T`264 = 8 \times 33`, 0]]} size={64} />
        <EqSplit x={110} y={360} parts={[[T`33 =\;`, a[0]], [T`3 \;\times\;`, a[1]], [T`11`, a[2]]]} size={64} />
        <TileRow x={1920 - 160 - 3 * TP} y={290} ds="000" start={(i) => a[4] + i * 4} />
        <TileRow x={1920 - 160 - 4 * TP} y={290} ds="_" start={a[3]} />
        <Label x={X_ZERO} y={380} size={48} color={C.muted} start={a[4]}>3 zeros</Label>
        <Label x={110} y={500} center={false} size={56} start={wf(scene, 1, 'number')}>number of ones:</Label>
        {['3', '6', '9', '…'].map((s, i) => (
          <Chip key={i} x={720 + i * 190} y={496} start={i < 3 ? p[i] : wf(scene, 1, 'on') + 4} color={GRN} soft size={56}>{s}</Chip>
        ))}
      </Win>
      {/* L2: buckets */}
      <Win from={L2} to={L3}>
        <Bucket x={BX[0]} y={BY - 130} plus start={L2} />
        <Bucket x={BX[1]} y={BY - 130} plus={false} start={L2} />
        <Chip x={960} y={285} center start={t3} end={t6 - 4} color={GRN} size={56}>3 ones</Chip>
        <Chip x={960} y={285} center start={t6 - 4} color={GRN} size={56}>6 ones</Chip>
        {[0, 1].map((j) => <Mover key={`a${j}`} kf={[[t3 + 4 + j * 5, slotX(true, j), SLOT_Y - 130]]} end={t6 - 4} />)}
        <Mover kf={[[t3 + 14, slotX(false, 0), SLOT_Y - 130]]} end={t6 - 4} />
        <Chip x={960} y={540} center start={wf(scene, 2, 'differ')} end={t6 - 4} color={RED} size={56}>can't differ by 11</Chip>
        {[0, 1, 2].map((j) => <Mover key={`b${j}`} kf={[[t6 + 4 + j * 4, slotX(true, j), SLOT_Y - 130]]} />)}
        {[0, 1, 2].map((j) => <Mover key={`c${j}`} kf={[[t6 + 18 + j * 4, slotX(false, j), SLOT_Y - 130]]} />)}
        <Chip x={960} y={540} center start={wf(scene, 2, 'three', 0, 0, 1)} color={OK} size={60}>balanced</Chip>
      </Win>
      {/* L3, L4: the number */}
      <TileRow x={960 - (9 * TP - TG) / 2} y={330} ds="111111000" start={(i) => (i < 6 ? six[0] + i * 4 : six[1] + (i - 6) * 4)} />
      <Chime start={end} />
      <Confetti x={810} y={640} start={end} seed={9} />
      <div style={{ position: 'absolute', left: 810 - 120, top: 640 - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', transform: `scale(${pop(useCurrentFrame(), end)})`, opacity: useCurrentFrame() >= end ? 1 : 0 }}>9</div>
      <Label x={1090} y={600} center={false} size={90} weight={900} color={OK} start={end}>digits</Label>
      <Label x={960} y={450} size={48} color={C.muted} start={L4 + 2} end={end}>the number of digits is…</Label>
    </>
  );
};
const X_ZERO = 1920 - 160 - 1.5 * TP;

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const rows: [string, number, string][] = [
    ['÷ 8  →  the ending (000)', wf(scene, 1, 'eight'), GRN],
    ['÷ 9  →  how many ones', wf(scene, 1, 'nine'), VIO],
    ['÷ 11  →  balance + and − spots', wf(scene, 1, 'eleven'), AMB],
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 300, width: 1600, boxSizing: 'border-box', padding: '34px 56px', background: C.card, borderRadius: 32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 68, fontWeight: 800, lineHeight: 1.35, textAlign: 'center', opacity: ease(f, wf(scene, 0, 'big'), 10) * (1 - ease(f, L2 - 8, 8)) }}>
        Split the divisor into factors that share nothing. Let each rule shape the number.
      </div>
      {rows.map(([t, s, col], i) => (
        <Chip key={i} x={960} y={250 + i * 160} center start={s} end={L3 + 400} color={col} soft size={64}>{t}</Chip>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Keep building!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-eight': Eight,
  'sol1-nine': Nine,
  'sol1-eleven': Eleven,
  'sol1-build': Build,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): a few 0/1 tiles with "?" marks and a ÷ 792 badge. No answer, no choices.
const TT: React.FC<{ d: string }> = ({ d }) => {
  const one = d === '1';
  const q = d === '?';
  return (
    <div style={{ width: 130, height: 150, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900,
      background: one ? '#fff' : q ? 'rgba(123,97,255,0.14)' : ZERO_BG, color: one ? INK : q ? VIO : '#9aa1b2', border: `7px solid ${one ? INK : q ? VIO : '#cfd4e2'}`, fontStyle: q ? 'italic' : 'normal' }}>{d}</div>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="u"><span style={{ color: RED }}>12</span> Digits?</span>, 'Nope!']}>
    <div style={{ position: 'relative', width: 640, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <div style={{ display: 'flex', gap: 14 }}>{['1', '1', '0', '1'].map((d, i) => <TT key={i} d={d} />)}</div>
      <div style={{ display: 'flex', gap: 14 }}>{['0', '?', '?', '?'].map((d, i) => <TT key={i} d={d} />)}</div>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '6px 44px', fontSize: 96, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>÷ 792</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void fadeUp;
