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

export const SLUG = '2026-12-01-sofia-climbing-digits';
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
const VT = 'rgba(123, 97, 255, 0.16)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). `skip` = which word of the phrase, `nth` = which occurrence. */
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
/** Make a list of frames strictly increasing (whisper stamps run-together words alike). */
const stg = (a: number[], gap = 5) => a.reduce<number[]>((o, v, i) => (o.push(i ? Math.max(v, o[i - 1] + gap) : v), o), []);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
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
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, children,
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

/** A vertical bracket beside a group of rows with a count bubble. */
const Brk: React.FC<{ x: number; y0: number; y1: number; color: string; label: string; start: number; size?: number }> = ({ x, y0, y1, color, label, start, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  const mid = (y0 + y1) / 2;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y0, width: 8, height: (y1 - y0) * p, borderRadius: 4, background: color }} />
      <div style={{ position: 'absolute', left: x + 24, top: mid - 38, minWidth: 76, height: 76, padding: '0 18px', boxSizing: 'border-box', borderRadius: 999, background: color, color: '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${Math.min(1, pop(f, start + 4))})`, transformOrigin: '0 50%' }}>{label}</div>
    </>
  );
};

// ---------- the climbing staircase ----------
const TW = 130, SG = 56, STEP = 44;
const stairW = (n: number) => n * TW + (n - 1) * SG;
const stairH = (n: number) => TW + (n - 1) * STEP;
const tileC = (n: number, i: number, cx: number, top: number, scale = 1) => ({
  x: cx - (stairW(n) * scale) / 2 + (i * (TW + SG) + TW / 2) * scale,
  y: top + ((n - 1 - i) * STEP + TW / 2) * scale,
});
const Stair: React.FC<{ tiles: string[]; cx: number; top: number; scale?: number; start?: number; end?: number; popAt?: number[]; digitAt?: number[]; arrows?: boolean;
  outline?: (number | undefined)[]; ghost?: { i: number; text: string; from: number; to: number }; hide?: number }> = ({
  tiles, cx, top, scale = 1, start = 0, end = INF, popAt, digitAt, arrows = true, outline = [], ghost, hide = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = tiles.length;
  const left = cx - (stairW(n) * scale) / 2;
  return (
    <div style={{ position: 'absolute', left, top, width: stairW(n), height: stairH(n), transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * (1 - ease(f, hide, 10)) }}>
      {tiles.map((t, i) => {
        const ps = popAt ? popAt[i] : start;
        if (f < ps) return null;
        const q = !t || t === '?';
        const da = digitAt ? digitAt[i] : ps;
        const o = outline[i];
        const gh = ghost && ghost.i === i && f >= ghost.from && f < ghost.to;
        return (
          <div key={i}>
            {arrows && i < n - 1 && (!popAt || f >= popAt[i + 1]) && (
              <svg width={SG} height={80} style={{ position: 'absolute', left: i * (TW + SG) + TW, top: (n - 1 - i) * STEP + TW / 2 - STEP / 2 - 40, opacity: ease(f, popAt ? popAt[i + 1] : start, 8) }} viewBox="0 0 56 80">
                <path d="M12 56 L42 24" stroke={MET} strokeWidth={7} strokeLinecap="round" fill="none" />
                <path d="M26 22 L44 20 L46 38" stroke={MET} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            )}
            <div style={{ position: 'absolute', left: i * (TW + SG), top: (n - 1 - i) * STEP, width: TW, height: TW, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900,
              transform: `scale(${Math.min(1.05, pop(f, ps))})`, background: t === '?' ? VT : t ? NEU : '#fff', color: t === '?' ? VIO : C.ink, fontStyle: t === '?' ? 'italic' : 'normal',
              border: `${o ? 8 : 6}px ${t ? 'solid' : 'dashed'} ${o ? OK : t === '?' ? VIO : '#cfd4e2'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
              <span style={{ opacity: q ? 1 : ease(f, da, 8) }}>{t}</span>
              {gh && (
                <div style={{ position: 'absolute', inset: -6, borderRadius: 24, background: '#fff', border: `8px solid ${RED}`, color: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, ghost.from, 6) * (1 - ease(f, ghost.to - 14, 14)), transform: `translateY(${(1 - ease(f, ghost.from, 14)) * -70}px)` }}>{ghost.text}</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; fade?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, fade = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, fade, 8) }}>
      How many four-digit numbers have {mk(m1, 'each digit larger than the one before it')}, like {mk(m2, '1357')}, and are {mk(m3, 'divisible by 9')}?
    </div>
  );
};
const CHOICES = ['11', '12', '14', '15', '17'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- digit chips ----------
const DR = 32;
const DigRow: React.FC<{ x: number; y: number; digits: number[]; starts: number[]; color: string; end?: number; red?: boolean; dim?: number; badIdx?: number }> = ({ x, y, digits, starts, color, end = INF, red = false, dim = 1, badIdx }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {digits.map((d, i) => {
        if (f < starts[i]) return null;
        const p = pop(f, starts[i]);
        const bad = red || badIdx === i;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (2 * DR + 10), top: y, width: 2 * DR, height: 2 * DR, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, p)})`, opacity: ease(f, starts[i], 6) * (1 - ease(f, end - 7, 7)) * dim,
            background: bad ? '#fff' : color, border: bad ? `5px solid ${RED}` : 'none', color: bad ? RED : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
            {d}
          </div>
        );
      })}
    </>
  );
};
/** Chips of a set appear one by one from the frame the set starts being said (`first`), `gap` frames apart. */
const set = (first: number, n: number, gap = 4) => Array.from({ length: n }, (_, i) => first + i * gap);
/** Start frames for consecutive sets of size n, from the per-word frames of sq(). */
const sets = (fr: number[], n: number) => {
  const s = stg(fr, 3);
  return Array.from({ length: s.length / n }, (_, k) => s.slice(k * n, k * n + n));
};

const NumLine: React.FC<{ x0: number; x1: number; y: number; lo: number; hi: number; start: number; ends: [number, number]; marks?: [number, number][] }> = ({ x0, x1, y, lo, hi, start, ends, marks = [] }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const px = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const p = ease(f, start, 22);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: hi - lo + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: px(lo + k) - 2, top: y - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: px(lo + k) - x0 <= (x1 - x0) * p ? 1 : 0 }} />
      ))}
      {[lo, hi].map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, ends[i], 8) }}>{v}</div>
      ))}
      {marks.map(([v, s]) => (
        <div key={v}>
          <div style={{ position: 'absolute', left: px(v) - 17, top: y - 17, width: 34, height: 34, borderRadius: '50%', background: OK, transform: `scale(${pop(f, s)})`, boxShadow: '0 4px 12px rgba(33,196,93,0.4)' }} />
          <div style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: OK, opacity: ease(f, s, 8) }}>{v}</div>
        </div>
      ))}
    </div>
  );
};

/** Answer box: empty until `start`, then the value pops in. */
const AnsBox: React.FC<{ x: number; y: number; value: string; show: number; fill: number; size?: number }> = ({ x, y, value, show, fill, size = 76 }) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  const on = f >= fill;
  const p = on ? Math.min(1.15, pop(f, fill)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: 150, height: size + 28, boxSizing: 'border-box', padding: '0 24px', borderRadius: 22, border: `6px ${on ? 'solid' : 'dashed'} ${on ? OK : MET}`, background: on ? OK : '#fff', color: '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, show, 8), transform: `scale(${p})` }}>
      {on ? value : ''}
    </div>
  );
};

const Avatar: React.FC = () => (
  <svg width={150} height={150} viewBox="0 0 150 150">
    <circle cx={75} cy={75} r={72} fill={VT} />
    <circle cx={75} cy={58} r={26} fill={VIO} />
    <path d="M28 128 Q75 70 122 128 Z" fill={VIO} />
    <path d="M47 50 Q50 24 75 24 Q104 24 105 52 Q90 38 75 38 Q60 38 47 50 Z" fill="#4b3bb0" />
  </svg>
);

// ---------- intro ----------
const TR = 205; // intro: hand over to the question layout
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, TR, 24);
  const pops = stg([wf(scene, 0, 'digits'), wf(scene, 0, 'digits', 0, 8), wf(scene, 0, 'climb'), wf(scene, 0, 'climb', 0, 8)], 6);
  const dg = stg(sq(scene, 0, 'one three five seven'), 6);
  const out = 1 - ease(f, TR, 10);
  return (
    <>
      <Stair tiles={['1', '3', '5', '7']} cx={900 + (253 - 900) * k} top={300 + (130 - 300) * k} scale={1 - 0.44 * k} popAt={pops} digitAt={dg} />
      <div style={{ position: 'absolute', left: 120, top: 380, opacity: ease(f, 0, 10) * out, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <Avatar />
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 52, fontWeight: 900 }}>Sophia</div>
      </div>
      <div style={{ position: 'absolute', left: 1290, top: 300, opacity: ease(f, wf(scene, 0, 'multiples'), 10) * out, transform: `scale(${0.9 + 0.1 * ease(f, wf(scene, 0, 'multiples'), 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>÷ 9 ?</div>
      <QCard y={310} w={1800} sz={52} fade={TR + 14} />
      <ChoiceRow x={60} y={560} size={56} start={TR + 20} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 2, 'eleven'), wf(scene, 2, 'twelve'), wf(scene, 2, 'fourteen'), wf(scene, 2, 'fifteen'), wf(scene, 2, 'seventeen')];
  return (
    <>
      <Stair tiles={['1', '3', '5', '7']} cx={253} top={130} scale={0.56} />
      <QCard y={310} w={1800} sz={52} m1={wf(scene, 1, 'each digit larger')} m2={wf(scene, 1, 'like', 0, 6)} m3={wf(scene, 2, 'divisible by')} />
      <ChoiceRow x={60} y={560} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const zero = wf(scene, 0, 'zero');
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={345} size={48} />
      <Chip x={100} y={490} start={wf(scene, 0, 'repeats', 0, -6)} color={VIO} soft>Each digit bigger: no repeats</Chip>
      <Chip x={100} y={585} start={zero} color={VIO} soft>No 0: it would have to lead</Chip>
      <Stair tiles={['', '', '', '']} cx={1480} top={500} scale={0.56} start={zero - 6} ghost={{ i: 0, text: '0', from: zero + 10, to: zero + 90 }} />
      <Chip x={100} y={700} start={wf(scene, 1, 'test for nine')} color={GRN} soft>Test for 9:</Chip>
      <Chip x={470} y={700} start={wf(scene, 1, 'add')} color={GRN} soft>digits add up to a multiple of 9</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={430} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the key ----------
const LIGHT_V = '#ddd6ff', LIGHT_A = '#ffe7b3';
/** A small tile (digit); `bad` = red ✗ above it. */
const MiniTile: React.FC<{ x: number; y: number; s: number; d: string; start: number; bd?: string; bg?: string; dim?: number; bad?: number; end?: number }> = ({ x, y, s, d, start, bd = VIO, bg = NEU, dim = 1, bad, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.2, background: bg, border: `${Math.max(4, s * 0.06)}px solid ${bd}`, color: C.ink, fontSize: s * 0.7, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: ease(f, start, 6) * dim * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.05, pop(f, start))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {d}
      {bad !== undefined && f >= bad && <div style={{ position: 'absolute', top: -s * 0.62, left: 0, width: s, textAlign: 'center', color: RED, fontSize: s * 0.6, fontWeight: 900, opacity: ease(f, bad, 6) }}>✗</div>}
    </div>
  );
};
const Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  // L1: four loose chips, re-ordered in place
  const arrive = stg(sq(scene, 0, 'eight two five one', 'different'), 12);
  const ex = wf(scene, 0, 'ways');
  const slide = stg(sq(scene, 1, 'one two five eight', 'just one'), 6);
  const loose = [8, 2, 5, 1];
  const rank = [3, 1, 2, 0]; // sorted slot of 8, 2, 5, 1
  const when = [slide[3], slide[1], slide[2], slide[0]];
  const CX = 700, CY = 300, P = 130, CS = 112;
  // L3-L4: digit strip
  const SX = 300, SY = 330, SP = 150, SS = 130;
  const e1 = sq(scene, 2, 'one two three four ten', 'smallest digits');
  const e2 = sq(scene, 3, 'six seven eight nine thirty');
  // L5: x9 row
  const pc = (i: number) => 620 + i * 280;
  const mult = stg(sq(scene, 4, 'nine eighteen twenty-seven thirty-six', 'go'), 8);
  const only = wf(scene, 4, 'only');
  const fit = wf(scene, 4, 'fit');
  const t18 = wf(scene, 4, 'eighteen', 0, 0, 1), t27 = wf(scene, 4, 'twenty-seven', 0, 0, 1);
  return (
    <>
      <Win from={0} to={L3}>
        {loose.map((d, i) => {
          const a = arrive[i];
          if (f < a) return null;
          const q = ease(f, when[i], 20);
          const x = CX + (i + (rank[i] - i) * q) * P;
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: CY, width: CS, height: CS, boxSizing: 'border-box', borderRadius: 24, background: NEU, border: `${6 + 2 * q}px solid ${q > 0.98 ? OK : VIO}`, color: C.ink, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.05, pop(f, a))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{d}</div>
          );
        })}
        {/* dim example orders, each with a red x on its first downward step */}
        {[[2, 1, 5, 8], [5, 8, 1, 2]].map((row, r) => {
          const bi = r === 0 ? 1 : 2;
          return row.map((d, i) => (
            <MiniTile key={`${r}${i}`} x={CX + 90 + i * 100} y={480 + r * 140} s={84} d={String(d)} start={ex + r * 10} bd="#b9bfd0" dim={0.7} bad={i === bi ? ex + 24 + r * 10 : undefined} />
          ));
        })}
        <Chip x={CX + 250} y={730} center start={wf(scene, 1, 'one set')} color={OK} size={58}>1 set → 1 number</Chip>
      </Win>
      <Stair tiles={['?', '?', '?', '?']} cx={1560} top={115} scale={0.56} start={L3} />
      {/* digit strip 1..9 */}
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d, i) => {
        const small = i < 4, big = i >= 5;
        const st = wf(scene, 2, 'sets', 0, i * 3);
        return <MiniTile key={d} x={SX + i * SP} y={SY} s={SS} d={String(d)} start={st} bd={small ? VIO : big && f >= wf(scene, 3, 'biggest') ? AMB : '#b9bfd0'} bg={small ? LIGHT_V : big && f >= wf(scene, 3, 'biggest') ? LIGHT_A : NEU} />;
      })}
      <EqSplit x={SX} y={500} size={56} end={at(scene, 4)} parts={[[T`1`, e1[0]], [T`+ 2`, e1[1]], [T`+ 3`, e1[2]], [T`+ 4`, e1[3]], [T`= 10`, e1[4]]]} lastColor={GRN} />
      <EqSplit x={SX + 5 * SP - 40} y={500} size={56} end={at(scene, 4)} parts={[[T`6`, e2[0]], [T`+ 7`, e2[1]], [T`+ 8`, e2[2]], [T`+ 9`, e2[3]], [T`= 30`, e2[4]]]} lastColor={GRN} />
      {/* multiples of 9 */}
      <Win from={at(scene, 4) - 4}>
        <Label x={250} y={558} size={64} color={C.muted} weight={900} start={at(scene, 4)}>×9</Label>
        {[9, 18, 27, 36].map((v, i) => {
          const keep = i === 1 || i === 2;
          const g = keep ? 0 : ease(f, only, 10);
          return (
            <div key={v} style={{ opacity: 1 - 0.65 * g }}>
              <Chip x={pc(i)} y={540} center start={mult[i]} color={keep && f >= fit ? OK : MET} size={64}>{v}</Chip>
            </div>
          );
        })}
        {/* bracket round 18 and 27 */}
        <div style={{ position: 'absolute', left: pc(1) - 110, top: 648, width: (pc(2) - pc(1) + 220) * ease(f, fit, 14), height: 8, borderRadius: 4, background: OK }} />
        <Label x={(pc(1) + pc(2)) / 2} y={664} center size={48} color={OK} weight={900} start={fit + 8}>10 to 30</Label>
        <Chip x={pc(1)} y={745} center start={t18} color={GRN} size={50}>total 18</Chip>
        <Chip x={pc(2)} y={745} center start={t27} color={GRN} size={50}>total 27</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: total 18, by smallest digit ----------
const Eighteen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = (k: number) => 330 + k * 76;
  const s1a = sets(sq(scene, 1, 'one two six nine one two seven eight', 'seventeen'), 4);
  const s1b = sets(sq(scene, 2, 'one three five nine one three six eight one four five eight one four six seven'), 4);
  const s2a = sets(sq(scene, 3, 'two three four nine two three five eight', 'sixteen'), 4);
  const s2b = sets(sq(scene, 4, 'two three six seven two four five seven'), 4);
  const s3 = stg(sq(scene, 5, 'three four five six', 'only'), 3);
  const G1 = [[1, 2, 6, 9], [1, 2, 7, 8], [1, 3, 5, 9], [1, 3, 6, 8], [1, 4, 5, 8], [1, 4, 6, 7]];
  const G2 = [[2, 3, 4, 9], [2, 3, 5, 8], [2, 3, 6, 7], [2, 4, 5, 7]];
  const XA = 100, XB = 700, XC = 1270;
  const sevenAt = stg(sq(scene, 6, 'four five six seven twenty-two', 'then'), 5);
  const b = (a: number) => (f >= a ? 1 : 0);
  void b;
  return (
    <>
      <Stair tiles={['?', '?', '?', '?']} cx={1560} top={115} scale={0.56} />
      <Label x={100} y={160} size={56} color={GRN} weight={900} start={wf(scene, 0, 'eighteen')}>Total 18 · list by smallest digit</Label>
      {/* group 1 */}
      <Label x={XA} y={250} color={VIO} start={wf(scene, 1, 'smallest digit one')}>smallest 1:</Label>
      <Label x={XA + 300} y={250} color={VIO} start={wf(scene, 1, 'seventeen')}>rest = 17</Label>
      {G1.map((g, k) => <DigRow key={k} x={XA} y={y(k)} digits={g} starts={k < 2 ? s1a[k] : s1b[k - 2]} color={VIO} />)}
      <Brk x={XA + 320} y0={y(0)} y1={y(5) + 64} color={VIO} label="6" start={wf(scene, 2, 'that\'s six', 1)} />
      {/* group 2 */}
      <Label x={XB} y={250} color={GRN} start={wf(scene, 3, 'smallest digit two')}>smallest 2:</Label>
      <Label x={XB + 300} y={250} color={GRN} start={wf(scene, 3, 'sixteen')}>rest = 16</Label>
      {G2.map((g, k) => <DigRow key={k} x={XB} y={y(k)} digits={g} starts={k < 2 ? s2a[k] : s2b[k - 2]} color={GRN} />)}
      <Brk x={XB + 320} y0={y(0)} y1={y(3) + 64} color={GRN} label="4" start={wf(scene, 4, 'four more')} />
      {/* group 3 */}
      <Label x={XB} y={640} color={AMB} start={wf(scene, 5, 'smallest digit three')}>smallest 3:</Label>
      <Label x={XB + 300} y={640} color={AMB} start={wf(scene, 5, 'fifteen')}>rest = 15</Label>
      <DigRow x={XB} y={712} digits={[3, 4, 5, 6]} starts={s3} color={AMB} />
      {/* L7: smallest 4 is too big (a true sum) */}
      <Card x={XC - 30} y={290} w={600} h={200} start={sevenAt[0]} color={RED} />
      <EqSplit x={XC} y={308} size={56} parts={[[T`4`, sevenAt[0]], [T`+ 5`, sevenAt[1]], [T`+ 6`, sevenAt[2]], [T`+ 7`, sevenAt[3]], [T`= 22`, sevenAt[4]]]} />
      <Label x={XC} y={410} size={48} color={RED} start={wf(scene, 6, 'too big')}>22 &gt; 18, too big</Label>
      {/* L8 */}
      <EqSplit x={XC} y={540} size={56} parts={[[T`6`, wf(scene, 7, 'six')], [T`+ 4`, wf(scene, 7, 'four')], [T`+ 1`, wf(scene, 7, 'one')], [T`= 11`, wf(scene, 7, 'eleven')]]} lastColor={GRN} />
      <Chip x={XC} y={650} start={wf(scene, 7, 'sets')} color={OK} size={52}>11 sets · total 18</Chip>
    </>
  );
};

// ---------- solution 1: total 27 ----------
const Twenty7: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const XC = 1180;
  const r1 = stg(sq(scene, 1, 'three seven eight nine', 'only'), 3);
  const r2 = stg(sq(scene, 2, 'four six eight nine', 'only'), 3);
  const r3 = stg(sq(scene, 2, 'five six seven nine', 'only', ), 3);
  const q1 = wf(scene, 0, 'two plus', 0);
  void q1;
  const a2 = stg(sq(scene, 3, 'six seven eight nine thirty', 'smallest six'), 6);
  return (
    <>
      <Chip x={1180} y={120} start={0} color={C.muted} soft size={48}>Total 18 · 11 sets</Chip>
      <Label x={100} y={125} size={60} color={GRN} weight={900} start={wf(scene, 0, 'twenty-seven')}>Total 27</Label>
      {/* L1 */}
      <Label x={100} y={205} color={C.muted} start={wf(scene, 0, 'two or less')}>smallest 2 or less:</Label>
      <EqSplit x={100} y={280} size={56} parts={[[T`2`, wf(scene, 0, 'plus', 0, 0, 0)], [T`+ 7`, wf(scene, 0, 'seven')], [T`+ 8`, wf(scene, 0, 'eight')], [T`+ 9`, wf(scene, 0, 'nine')], [rc('= 26'), wf(scene, 0, 'twenty-six')]]} />
      <Label x={740} y={290} size={48} color={RED} start={wf(scene, 0, 'twenty-six')}>26 &lt; 27, too small</Label>
      {/* L2-L3 */}
      <Label x={100} y={378} color={AMB} start={wf(scene, 1, 'smallest digit three')}>smallest 3:</Label>
      <Label x={400} y={378} color={AMB} start={wf(scene, 1, 'twenty-four')}>rest = 24</Label>
      <DigRow x={730} y={376} digits={[3, 7, 8, 9]} starts={r1} color={AMB} />
      <Label x={100} y={463} color={GRN} start={wf(scene, 2, 'smallest four')}>smallest 4</Label>
      <DigRow x={730} y={461} digits={[4, 6, 8, 9]} starts={r2} color={GRN} />
      <Label x={100} y={548} color={VIO} start={wf(scene, 2, 'smallest five')}>smallest 5</Label>
      <DigRow x={730} y={546} digits={[5, 6, 7, 9]} starts={r3} color={VIO} />
      {/* L4 */}
      <EqSplit x={100} y={650} size={56} parts={[[T`6`, a2[0]], [T`+ 7`, a2[1]], [T`+ 8`, a2[2]], [T`+ 9`, a2[3]], [rc('= 30'), a2[4]]]} />
      <Label x={740} y={660} size={48} color={RED} start={wf(scene, 3, 'too big')}>too big</Label>
      <Brk x={1050} y0={376} y1={546 + 64} color={OK} label="3 sets" size={52} start={wf(scene, 3, 'three sets')} />
      {/* L5-L6 */}
      <EqSplit x={XC} y={650} size={72} parts={[[T`11`, wf(scene, 4, 'eleven')], [T`+ 3 =`, wf(scene, 4, 'three')]]} />
      <AnsBox x={XC + 420} y={640} value="14" show={wf(scene, 4, 'three sets')} fill={L6} />
      <ChoiceRow x={880} y={760} size={48} start={L5} greenAt={end} />
      <Confetti x={XC + 500} y={470} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: flip ----------
const Flip: React.FC<{ x: number; y: number; from: number; to: number; start: number; flipAt: number; color: string; toColor: string }> = ({ x, y, from, to, start, flipAt, color, toColor }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, flipAt, 16);
  const back = p > 0.5;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 2 * DR, height: 2 * DR, borderRadius: '50%', background: back ? toColor : color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, start))}) rotateY(${p * 180}deg)`, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
      <span style={{ transform: back ? 'rotateY(180deg)' : 'none' }}>{back ? to : from}</span>
    </div>
  );
};
const RULER_X = 340, RULER_W = 120, RULER_G = 20, RULER_Y = 430;
const rx = (d: number) => RULER_X + (d - 1) * (RULER_W + RULER_G) + RULER_W / 2;
const Arc: React.FC<{ a: number; b: number; h: number; below?: boolean; start: number; color: string }> = ({ a, b, h, below = false, start, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 18);
  const y0 = below ? RULER_Y + 110 + 6 : RULER_Y - 6;
  const dir = below ? 1 : -1;
  const xa = rx(a), xb = rx(b), m = (xa + xb) / 2;
  const d = `M ${xa} ${y0} Q ${m} ${y0 + dir * 2 * h} ${xb} ${y0}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={d} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <g opacity={p > 0.9 ? 1 : 0} fill={color}>
        <polygon points={`${xa},${y0 - dir * 4} ${xa - 14},${y0 + dir * 22} ${xa + 14},${y0 + dir * 22}`} transform={`rotate(0)`} />
        <polygon points={`${xb},${y0 - dir * 4} ${xb - 14},${y0 + dir * 22} ${xb + 14},${y0 + dir * 22}`} />
      </g>
    </svg>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const f = useCurrentFrame();
  const aL = sets(sq(scene, 3, 'one two three seven one two four six one three four five', 'thirteen'), 4);
  const bR = sets(sq(scene, 4, 'three seven eight nine four six eight nine five six seven nine', 'back'), 4);
  const LEFT: number[][] = [[1, 2, 3, 7], [1, 2, 4, 6], [1, 3, 4, 5]];
  const RIGHT: number[][] = [[3, 7, 8, 9], [4, 6, 8, 9], [5, 6, 7, 9]];
  const yy = (k: number) => 470 + k * 90;
  const flipAt = [bR[0][0] - 28, bR[1][0] - 28, bR[2][0] - 28];
  const one = wf(scene, 1, 'one becomes nine');
  const two = wf(scene, 1, 'two becomes eight');
  const rest = wf(scene, 1, 'and so on');
  return (
    <>
      <Win from={0} to={L3}>
        <Eq1 y={170} start={wf(scene, 0, 'ten minus', 0)} />
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
          const s = d === 1 || d === 9 ? one : d === 2 || d === 8 ? two : rest;
          return (
            <div key={d} style={{ position: 'absolute', left: rx(d) - RULER_W / 2, top: RULER_Y, width: RULER_W, height: 110, boxSizing: 'border-box', borderRadius: 22, background: NEU, border: `6px solid ${d === 5 ? '#cfd4e2' : [VIO, GRN, AMB, '#3c83f6'][Math.min(d, 10 - d) - 1]}`, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L2 - 6, 10) * (f >= L2 + 1000 ? 1 : 1), transform: `scale(${Math.min(1, pop(f, Math.min(L2, s) - 6))})` }}>{d}</div>
          );
        })}
        <Arc a={1} b={9} h={110} start={one} color={VIO} />
        <Arc a={2} b={8} h={78} start={two} color={GRN} />
        <Arc a={3} b={7} h={62} below start={rest} color={AMB} />
        <Arc a={4} b={6} h={36} below start={rest + 6} color="#3c83f6" />
        <Label x={960} y={680} center size={52} color={C.muted} start={wf(scene, 1, 'stay different')} >stay different, now falling</Label>
      </Win>
      <EqSplit x={100} y={170} end={L6} parts={[[T`\text{4 digits: }`, wf(scene, 2, 'four')], [T`\text{total} \rightarrow 40 - \text{total}`, wf(scene, 2, 'forty')]]} />
      <EqSplit x={100} y={268} end={L6} parts={[[T`40 - 27 =`, wf(scene, 2, 'twenty-seven')], [T`13`, wf(scene, 2, 'thirteen')]]} lastColor={GRN} />
      {/* L4-L5 */}
      <Label x={100} y={372} color={VIO} size={52} weight={900} start={wf(scene, 3, 'thirteen')} end={flipAt[0]}>Total 13</Label>
      <Label x={100} y={372} color={VIO} size={52} weight={900} start={flipAt[0]} end={L6}>flipped back</Label>
      {LEFT.map((g, k) => (
        <div key={k}>
          <DigRow x={100} y={yy(k)} digits={g} starts={aL[k]} color={VIO} end={L6} />
          <Win from={L5 - 1} to={L6}>
            {g.map((d, i) => (
              <Flip key={i} x={100 + i * (2 * DR + 10)} y={yy(k)} from={d} to={10 - d} start={L5 - 1} flipAt={flipAt[k]} color={VIO} toColor={GRN} />
            ))}
          </Win>
        </div>
      ))}
      <Label x={1000} y={372} color={GRN} size={52} weight={900} start={wf(scene, 4, 'back')} end={L6}>Total 27</Label>
      {RIGHT.map((g, k) => (
        <div key={k}>
          <DigRow x={1000} y={yy(k)} digits={g} starts={bR[k]} color={GRN} end={L6} />
          <Label x={1290} y={yy(k) - 4} color={OK} size={56} weight={900} start={bR[k][3] + 8} end={L6}>✓</Label>
        </div>
      ))}
      <Label x={1000} y={760} size={52} color={OK} start={wf(scene, 4, 'same three sets')} end={L6}>the same 3 sets!</Label>
      {/* L6 */}
      <Card x={300} y={230} w={1320} h={480} start={L6} color={VIO} />
      <Label x={960} y={275} center size={60} weight={900} start={L6 + 10}>When to use it</Label>
      <Label x={960} y={410} center size={68} weight={900} color={VIO} start={wf(scene, 5, 'near the top')}>Total near the top?</Label>
      <Label x={960} y={540} center size={68} weight={900} color={OK} start={wf(scene, 5, 'flip it')}>Flip it to the bottom.</Label>
    </>
  );
};
const Eq1: React.FC<{ y: number; start: number }> = ({ y, start }) => (
  <EqSplit x={100} y={y} size={64} parts={[[T`\text{digit} \rightarrow 10 - \text{digit}`, start]]} />
);

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const hdr = (val: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>
  );
  const s2 = stg(sq(scene, 1, 'three seven eight nine', 'first'), 4);
  const s3 = stg(sq(scene, 2, 'two two five nine', 'like'), 4);
  const z = [sets(sq(scene, 4, 'zero one two six zero one three five zero two three four'), 4)][0];
  return (
    <>
      <Card x={100} y={165} w={1700} h={660} start={0} />
      {hdr('A · 11', wf(scene, 0, 'choice a'), L1)}
      {hdr('B · 12', wf(scene, 1, 'choice b'), L2)}
      {hdr('D · 15', wf(scene, 2, 'choice d'), L3)}
      {hdr('E · 17', wf(scene, 3, 'choice e'), INF)}
      {/* A */}
      <Chip x={150} y={330} start={wf(scene, 0, 'total-eighteen')} end={L1} color={VIO} soft size={56}>Total 18 · 11 sets</Chip>
      <Chip x={150} y={450} start={wf(scene, 0, 'twenty-seven')} end={L1} color={OK} size={56}>Total 27: 3 sets left out</Chip>
      {/* B */}
      <EqSplit x={150} y={330} end={L2} parts={[[T`11 + 1 =`, wf(scene, 1, 'twelve', 0, -8)], [T`12`, wf(scene, 1, 'twelve')]]} />
      <DigRow x={150} y={470} digits={[3, 7, 8, 9]} starts={s2} color={AMB} end={L2} />
      <Chip x={520} y={466} start={wf(scene, 1, 'stopped')} end={L2} color={RED} soft size={50}>stopped here</Chip>
      {/* D */}
      <EqSplit x={150} y={330} end={L3} parts={[[T`14 + 1 =`, wf(scene, 2, 'fifteen', 0, -8)], [T`15`, wf(scene, 2, 'fifteen')]]} />
      <DigRow x={150} y={470} digits={[2, 2, 5, 9]} starts={s3} color={AMB} end={L3} badIdx={1} />
      <Label x={520} y={474} size={48} color={RED} start={wf(scene, 2, 'flat')} end={L3}>2 → 2: flat step</Label>
      {/* E */}
      <Label x={150} y={330} size={56} color={RED} weight={900} start={wf(scene, 3, 'total nine')}>+ total 9</Label>
      <Chip x={150} y={425} start={wf(scene, 3, 'zero')} color={RED} soft size={48}>needs a 0</Chip>
      {[0, 1, 2].map((k) => (
        <DigRow key={k} x={150} y={520 + k * 84} digits={[[0, 1, 2, 6], [0, 1, 3, 5], [0, 2, 3, 4]][k]} starts={z[k]} color={RED} red />
      ))}
      <EqSplit x={720} y={520} parts={[[T`14 + 3 =`, wf(scene, 4, 'three more')], [rc('17'), wf(scene, 4, 'more', 0, 6)]]} />
      <Stair tiles={['0', '?', '?', '?']} cx={1380} top={600} scale={0.56} start={wf(scene, 4, 'but zero')} />
      <Strike x={1240} y={686} w={100} start={wf(scene, 4, 'lead', 0, -6)} />
      <Label x={1100} y={560} size={48} color={RED} start={wf(scene, 4, 'lead', 0, -10)}>0 can't lead</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dg = stg(sq(scene, 0, 'one four seven', 'like'), 6);
  const pops = stg([wf(scene, 0, 'three-digit'), wf(scene, 0, 'three-digit', 0, 8), wf(scene, 0, 'climbing')], 6);
  const q = wf(scene, 0, 'multiples');
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Stair tiles={['1', '4', '7']} cx={700} top={260} popAt={pops} digitAt={dg} />
      <div style={{ position: 'absolute', left: 1130, top: 290, opacity: ease(f, q, 10), transform: `scale(${0.9 + 0.1 * ease(f, q, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>÷ 9 ?</div>
      <div style={{ position: 'absolute', left: 60, top: 600, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', fontSize: 52, fontWeight: 700, lineHeight: 1.4, textWrap: 'balance', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, wf(scene, 0, 'how many'), 8) }}>
        How many three-digit numbers with climbing digits are multiples of 9?
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 240, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', fontSize: 52, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      How many three-digit numbers with climbing digits are multiples of 9?
    </div>
    <Stair tiles={['1', '4', '7']} cx={520} top={500} scale={0.8} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const TEAL = '#14a8a0';
const VarAnswer: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 6);
  const end = lineEnd(scene, 6);
  const g9 = sets(sq(scene, 1, 'one two six one three five two three four', 'first'), 3);
  const sA = sets(sq(scene, 2, 'one eight nine two seven nine', 'or two'), 3);
  const sB = sets(sq(scene, 3, 'three six nine three seven eight four five nine four six eight five six seven'), 3);
  const D18 = [[1, 8, 9], [2, 7, 9], [3, 6, 9], [3, 7, 8], [4, 5, 9], [4, 6, 8], [5, 6, 7]];
  const COL = [VIO, VIO, OK, OK, AMB, AMB, TEAL];
  const st18 = [...sA, ...sB];
  const X9 = 100, X18 = 960;
  const y9 = (k: number) => 470 + k * 76;
  const y18 = (k: number) => 280 + k * 76;
  const last = (k: number) => st18[k][2] + 10;
  const tot = stg(sq(scene, 4, 'two two two one seven'), 6);
  return (
    <>
      <EqSplit x={100} y={180} size={56} parts={[[T`1 + 2 + 3 =`, wf(scene, 0, 'six')], [T`6`, wf(scene, 0, 'six', 0, 4)]]} />
      <EqSplit x={100} y={270} size={56} parts={[[T`7 + 8 + 9 =`, wf(scene, 0, 'twenty-four', 0, -10)], [T`24`, wf(scene, 0, 'twenty-four')]]} />
      <Label x={560} y={280} size={48} color={C.muted} start={wf(scene, 0, 'twenty-four')}>biggest</Label>
      <Label x={560} y={190} size={48} color={C.muted} start={wf(scene, 0, 'six')}>smallest</Label>
      {/* L2: total 9 */}
      <Chip x={X9} y={375} start={wf(scene, 1, 'nine')} color={GRN} soft>total 9</Chip>
      {[[1, 2, 6], [1, 3, 5], [2, 3, 4]].map((s, k) => <DigRow key={k} x={X9} y={y9(k)} digits={s} starts={g9[k]} color={GRN} />)}
      <Brk x={X9 + 240} y0={y9(0)} y1={y9(2) + 64} color={GRN} label="3" start={wf(scene, 1, 'three sets')} />
      {/* L3-L5: total 18, coloured by smallest digit */}
      <Chip x={X18} y={180} start={wf(scene, 1, 'eighteen')} color={VIO} soft>total 18</Chip>
      {D18.map((s, k) => <DigRow key={k} x={X18} y={y18(k)} digits={s} starts={st18[k]} color={COL[k]} />)}
      <Brk x={X18 + 240} y0={y18(0)} y1={y18(1) + 64} color={VIO} label="2" size={48} start={last(1)} />
      <Brk x={X18 + 240} y0={y18(2)} y1={y18(3) + 64} color={OK} label="2" size={48} start={last(3)} />
      <Brk x={X18 + 240} y0={y18(4)} y1={y18(5) + 64} color={AMB} label="2" size={48} start={last(5)} />
      <Brk x={X18 + 240} y0={y18(6)} y1={y18(6) + 64} color={TEAL} label="1" size={48} start={last(6)} />
      {/* L5: 2 + 2 + 2 + 1 = 7 */}
      <EqSplit x={1390} y={280} size={56} parts={[[T`2`, tot[0]], [T`+ 2`, tot[1]], [T`+ 2`, tot[2]], [T`+ 1`, tot[3]], [T`= 7`, tot[4]]]} lastColor={GRN} />
      {/* L6-L7 */}
      <EqSplit x={1390} y={470} size={72} parts={[[T`3 + 7 =`, wf(scene, 5, 'three plus seven')]]} />
      <AnsBox x={1690} y={460} value="10" show={wf(scene, 5, 'three plus seven')} fill={L6} />
      <Confetti x={1600} y={700} start={end} seed={9} />
      <Badge x={1600} y={700} value="10" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Stair tiles={['1', '3', '5', '7']} cx={960} top={140} scale={0.7} end={L3 + 400} />
      <Label x={960} y={420} center size={70} weight={900} start={wf(scene, 0, 'climbing')} end={L2}>Climbing digits:</Label>
      <Chip x={960} y={540} center start={wf(scene, 0, 'builds itself', 0, -8)} end={L2} color={GRN} size={64}>1 set → 1 number</Chip>
      <Label x={960} y={400} center size={66} weight={900} start={wf(scene, 1, 'find every total')} end={L3 + 400} color={GRN}>Find every reachable total,</Label>
      <Label x={960} y={500} center size={66} weight={900} start={wf(scene, 1, 'count the sets')} end={L3 + 400}>then count the sets for each.</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Catch you on the next climb!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-key': Key,
  'sol1-18': Eighteen,
  'sol1-27': Twenty7,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the climbing staircase with "?" tiles. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Up, Up,', 'Up…', <span key="u" style={{ color: RED }}>How Many?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: i * 160, top: 120 + (3 - i) * 62 - 100, width: 130, height: 130, boxSizing: 'border-box', borderRadius: 26, background: VT, border: `7px solid ${VIO}`, color: VIO, fontSize: 96, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>?</div>
      ))}
      {[0, 1, 2].map((i) => (
        <svg key={i} width={56} height={80} viewBox="0 0 56 80" style={{ position: 'absolute', left: i * 160 + 134, top: 120 + (3 - i) * 62 - 100 + 30 - 31 }}>
          <path d="M12 56 L42 24" stroke={MET} strokeWidth={8} strokeLinecap="round" fill="none" />
          <path d="M26 22 L44 20 L46 38" stroke={MET} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      ))}
      <div style={{ position: 'absolute', left: 150, top: 400, background: AMB, color: '#fff', borderRadius: 999, padding: '8px 52px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>÷ 9</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
